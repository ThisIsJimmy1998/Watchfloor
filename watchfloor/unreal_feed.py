"""Serve the 2D Watchfloor interface and its required local Unreal renderer.

Run python -m watchfloor.unreal_feed --exchange DIR. The renderer publishes
frame.bin by atomic replacement and periodically refreshes ready.txt in DIR.
Use a fresh sequence number for each request, including after a timeout.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import stat
import struct
import tempfile
import threading
import time
from http import HTTPStatus
from pathlib import Path

from . import continuous_server as local

MAX_MESH = 24 * 1024 * 1024
MESH_BUDGET = 512 * 1024 * 1024
MESH = re.compile(r"/api/unreal/mesh/([0-9a-f]{64})")
MAX_VIEW = 1024 * 1024
MAX_FRAME = 64 * 1024 * 1024
# A cold Metal scene can span several ticks while large airfield buffers
# arrive. The client independently bounds the time it can use a preview.
TIMEOUT = 5.0
FRAME = "/api/unreal/frame"
READY = "/api/unreal/ready"


def _number(text):
    value = float(text)
    if not math.isfinite(value):
        raise ValueError("Nonfinite number")
    return value


def _object(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Duplicate key")
    return result


def _sequence(raw):
    # Reject overflow (1e999), NaN and duplicate keys at any depth. A JSON
    # boolean must not be mistaken for the integer 1.
    view = json.loads(raw.decode("utf-8"), parse_float=_number, parse_constant=_number,
                      object_pairs_hook=_object)
    seq = view.get("seq") if isinstance(view, dict) else None
    if type(seq) is not int or not 1 <= seq < 2**31:
        raise ValueError("Invalid frame sequence")
    return seq


def _atomic_write(target, raw):
    with tempfile.NamedTemporaryFile(dir=target.parent, prefix=".incoming-", delete=False) as stream:
        temporary = Path(stream.name)
        try:
            stream.write(raw)
            stream.close()
            temporary.replace(target)
        finally:
            temporary.unlink(missing_ok=True)


class Exchange:
    def __init__(self, directory):
        self.root = Path(directory).resolve()
        self.root.mkdir(parents=True, exist_ok=True, mode=0o700)
        self.lock = threading.Lock()
        self.mesh_lock = threading.Lock()
        # A paused camera can reference its uploaded sections again at any
        # time during this run. Only earlier runs' unclaimed cache may age out.
        self.pinned = set()
        self.started_ns = time.time_ns()

    def ready(self):
        try:
            path = self.root / "ready.txt"
            info = path.lstat()
            if not stat.S_ISREG(info.st_mode) or not 0 <= time.time() - info.st_mtime <= 10:
                return False
            # A legacy camera sends raw wave slopes and linear colour. Its
            # frames have a similar byte layout but cannot be presented.
            fd = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0))
            with os.fdopen(fd, "rb") as flag:
                return flag.read(32) == b"WatchCamera/2"
        except OSError:
            return False

    def store_mesh(self, digest, raw):
        # Only the computed digest can name a file. Serialize quota checks with
        # publication so two different uploads cannot both spend the same bytes.
        key = hashlib.sha256(raw).hexdigest()
        if digest != key:
            return HTTPStatus.BAD_REQUEST
        with self.mesh_lock:
            folder = self.root / "meshes"
            folder.mkdir(mode=0o700, exist_ok=True)
            if not stat.S_ISDIR(folder.lstat().st_mode):
                raise OSError("Invalid mesh directory")
            target = folder / (key + ".wfr")
            # A return to a wider lens can revive dozens of cached meshes.
            # Only an actual write needs to walk the directory for quota.
            try:
                info = target.lstat()
            except FileNotFoundError:
                pass
            else:
                if not stat.S_ISREG(info.st_mode):
                    raise OSError("Invalid mesh file")
                if info.st_size == len(raw):
                    fd = os.open(target, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0))
                    with os.fdopen(fd, "rb") as stream:
                        if stat.S_ISREG(os.fstat(fd).st_mode) and stream.read(len(raw) + 1) == raw:
                            self.pinned.add(key)
                            return HTTPStatus.NO_CONTENT
            used = 0
            cold = []
            for entry in folder.iterdir():
                if entry == target:
                    continue
                info = entry.lstat()
                if stat.S_ISREG(info.st_mode):
                    used += info.st_size
                    if (info.st_mtime_ns < self.started_ns and 12 <= info.st_size <= MAX_MESH
                            and re.fullmatch(r"[a-f0-9]{64}\.wfr", entry.name)
                            and entry.stem not in self.pinned):
                        cold.append((info.st_mtime_ns, entry, info.st_size))
            need = used + len(raw) - MESH_BUDGET
            if need > 0:
                # Only reclaim generated, digest-verified render copies in
                # Saved/Exchange. Never touch authored models or other files.
                replace = []
                for _, entry, size in sorted(cold):
                    with entry.open("rb") as stream:
                        if stream.read(4) != b"WFR1":
                            continue
                        stream.seek(0)
                        if hashlib.sha256(stream.read(MAX_MESH)).hexdigest() != entry.stem:
                            continue
                    replace.append(entry)
                    need -= size
                    if need <= 0:
                        break
                if need > 0:
                    return HTTPStatus.INSUFFICIENT_STORAGE
                for entry in replace:
                    entry.unlink()
            _atomic_write(target, raw)
            self.pinned.add(key)
        return HTTPStatus.NO_CONTENT

    def _read(self, seq):
        # Only read a regular file under our fixed exchange path. Opening a
        # descriptor before checking the header pins one frame across renames.
        path = self.root / "frame.bin"
        try:
            if not stat.S_ISREG(path.lstat().st_mode):
                return None
            fd = os.open(path, os.O_RDONLY | getattr(os, "O_NOFOLLOW", 0) | getattr(os, "O_NONBLOCK", 0))
        except FileNotFoundError:
            return None
        with os.fdopen(fd, "rb") as stream:
            info = os.fstat(fd)
            if not stat.S_ISREG(info.st_mode) or not 4 <= info.st_size <= MAX_FRAME:
                return None
            if stream.peek(4)[:4] != struct.pack("<I", seq):
                return None
            # Keep the header and pixels in one buffer for the HTTP reply.
            frame = stream.read(info.st_size)
            if len(frame) == info.st_size and not stream.read(1):
                return frame
        return None

    def render(self, raw, seq):
        deadline = time.monotonic() + TIMEOUT
        if not self.lock.acquire(timeout=TIMEOUT):
            return None
        try:
            # An old reply may have the same sequence after a new browser tab
            # starts. Do not accept it even if the renderer has exited.
            (self.root / "frame.bin").unlink(missing_ok=True)
            _atomic_write(self.root / "view.json", raw)
            while time.monotonic() < deadline:
                frame = self._read(seq)
                if frame is not None:
                    return frame
                time.sleep(0.003)
            return None
        finally:
            self.lock.release()


class Handler(local.Handler):
    def log_request(self, code="-", size="-"):
        # Avoid printing a request for every rendered frame.
        if not getattr(self, "path", "").startswith("/api/unreal/"):
            super().log_request(code, size)

    def do_GET(self):
        if self.path.partition("?")[0] != READY:
            return super().do_GET()
        if self._safe_request():
            self._reply(HTTPStatus.OK, local._json({"ready": self.server.exchange.ready(), "presentation": 2}))

    def do_POST(self):
        path = self.path.partition("?")[0]
        mesh = MESH.fullmatch(path)
        if path != FRAME and not mesh:
            return super().do_POST()
        if not self._safe_request():
            return
        lengths = self.headers.get_all("Content-Length", [])
        if "Transfer-Encoding" in self.headers or len(lengths) > 1:
            return self._error(HTTPStatus.BAD_REQUEST, "Unsupported request framing")
        if not lengths:
            return self._error(HTTPStatus.LENGTH_REQUIRED, "Content-Length is required")
        if not mesh and self.headers.get_content_type() != "application/json":
            return self._error(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "Expected application/json")
        try:
            if not lengths[0].isascii() or not lengths[0].isdigit():
                raise ValueError
            length = int(lengths[0])
            if not length:
                raise ValueError
            if length > (MAX_MESH if mesh else MAX_VIEW):
                return self._error(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, "Upload exceeds size limit")
            raw = self.rfile.read(length)
            if len(raw) != length:
                raise ValueError
            if not mesh:
                seq = _sequence(raw)
        except (ValueError, RecursionError):
            return self._error(HTTPStatus.BAD_REQUEST, "Invalid mesh body" if mesh else "Invalid frame request")
        except TimeoutError:
            return self._error(HTTPStatus.REQUEST_TIMEOUT, "Frame request timed out")
        try:
            if mesh:
                status = self.server.exchange.store_mesh(mesh.group(1), raw)
                if status == HTTPStatus.NO_CONTENT:
                    return self._reply(status)
                return self._error(status, "Mesh digest mismatch" if status == 400 else "Mesh cache full")
            if json.loads(raw).get("presentation") == 2 and not self.server.exchange.ready():
                return self._error(HTTPStatus.SERVICE_UNAVAILABLE, "Start the matching Unreal renderer")
            frame = self.server.exchange.render(raw, seq)
        except OSError:
            return self._error(HTTPStatus.SERVICE_UNAVAILABLE, "Frame exchange unavailable")
        # Leaving the sensor aborts its pending fetch. The simulation and
        # next request are independent of that client.
        try:
            if frame is None:
                return self._error(HTTPStatus.GATEWAY_TIMEOUT, "Renderer did not return this frame")
            self._reply(HTTPStatus.OK, frame, "application/octet-stream")
        except (BrokenPipeError, ConnectionResetError):
            self.close_connection = True


def make_server(port=8876, *, exchange, data_dir=local.SAVE_ROOT, **options):
    # Keep the application's bind, authentication, session and save policies.
    server = local.make_server("127.0.0.1", port, data_dir=data_dir, **options)
    try:
        server.exchange = Exchange(exchange)
        server.RequestHandlerClass = Handler
        return server
    except Exception:
        server.server_close()
        raise


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8876)
    parser.add_argument("--data-dir", type=Path, default=local.SAVE_ROOT)
    parser.add_argument("--exchange", type=Path, required=True)
    args = parser.parse_args(argv)
    try:
        server = make_server(**vars(args))
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    with server:
        print(f"Watchfloor with Unreal feed: http://127.0.0.1:{server.server_port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
