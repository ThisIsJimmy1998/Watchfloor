"""Local continuous-exercise app: ``python -m watchfloor.continuous_server``.

This is a loopback-only development/application server, not a production or
multi-user deployment. Exercises are isolated by opaque HttpOnly cookies and
saved atomically under runs/continuous. It deliberately refuses to start when
APP_PASSCODE is configured: use the authenticated Streamlit application instead.
"""
from __future__ import annotations

import argparse
import copy
import json
import math
import mimetypes
import os
import re
import secrets
import tempfile
import threading
from contextlib import contextmanager
from dataclasses import dataclass, field
from datetime import datetime, timezone
from http import HTTPStatus
from http.cookies import SimpleCookie
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

from . import config
from .continuous import DURATION, VERSION, build_world

WEB_ROOT = Path(__file__).resolve().parent / "web"
SAVE_ROOT = Path(__file__).resolve().parent.parent / "runs" / "continuous"
COOKIE_NAME = "watchfloor_session"
SESSION_PATTERN = re.compile(r"[A-Za-z0-9_-]{43}")
MAX_BODY = 64 * 1024
MAX_SAVE = 16 * 1024 * 1024
SAVE_FORMAT = "watchfloor-continuous-session-v1"


def _json(data) -> bytes:
    return json.dumps(data, separators=(",", ":"), ensure_ascii=False, allow_nan=False).encode("utf-8")


def _decode(data: bytes):
    def invalid_constant(value):
        raise ValueError(f"Nonfinite JSON value: {value}")
    try:
        return json.loads(data.decode("utf-8"), parse_constant=invalid_constant)
    except (UnicodeError, json.JSONDecodeError, RecursionError) as exc:
        raise ValueError("Malformed JSON") from exc


def _time(world: dict, value, label="time") -> float:
    if type(value) not in (int, float) or (isinstance(value, float) and not math.isfinite(value)):
        raise ValueError(f"{label} must be a finite number")
    if not 0 <= value <= world["duration"]:
        raise ValueError(f"{label} must be within the 24-hour exercise")
    return float(value)


def _seed(value) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or not -(2**31) <= value < 2**31:
        raise ValueError("seed must be a 32-bit integer")
    return value


# The playback speeds the transport offers (frontend/src/timeline.js). A speed kept by an earlier build
# (30, 120, 600 or 3600 times) is brought to the nearest of these by ratio, in its own direction.
RATES = (1, 10, 50, 100, 1000)
OLD_MAX_RATE = 3600


def nearest_rate(rate: float) -> float:
    speed = abs(rate)
    best = RATES[0]
    for candidate in RATES:
        if abs(math.log(speed / candidate)) < abs(math.log(speed / best)) - 1e-9:
            best = candidate
    return math.copysign(float(best), rate)


def _checkpoint(world: dict, command: dict, *, restore: bool = False) -> dict:
    """Return playback metadata; the furthest visited time never moves backward.

    The one exception is ``restore``: a save the player loads puts the watch back at the save's own
    time, so the furthest visited time becomes the save's.
    """
    meta = world["meta"]
    cursor = _time(world, meta.get("playback_time", 0), "saved cursor")
    t = _time(world, command.get("t", cursor))
    committed = _time(world, meta.get("committed_time", 0), "committed time")
    if restore:
        high = max(t, _time(world, command.get("high_water", t), "high water"), committed)
    else:
        high = max(cursor, _time(world, meta.get("playback_high_water", 0), "saved high water"),
                   _time(world, command.get("high_water", t), "high water"), t, committed)
    values = {"playback_time": t, "playback_high_water": high}
    if "rate" in command:
        rate = command["rate"]
        if isinstance(rate, bool) or not isinstance(rate, (int, float)) or not 1 <= abs(rate) <= OLD_MAX_RATE:
            raise ValueError("playback speed must be between 1 and %d in either direction" % RATES[-1])
        values["playback_rate"] = nearest_rate(rate)
    play = command.get("play", command.get("playing"))
    if "play" in command or "playing" in command:
        if not isinstance(play, bool):
            raise ValueError("play must be a boolean")
        values["playback_playing"] = play
    return values


def new_watch(world: dict) -> dict:
    """Give browser records a new namespace without changing the replay or ledger ID."""
    watch_id = f"{world['id']}.watch.{secrets.token_hex(12)}"
    return {**world, "meta": {**world["meta"], "watch_id": watch_id}}


def browser_world(world: dict) -> dict:
    """Keep legacy watches attached to their original browser records."""
    return {**world, "id": world["meta"].get("watch_id", world["id"])}


def draw_new_game(world: dict, load: str) -> dict:
    """Draw a contrasting exercise without changing deterministic seed replay."""
    def lineup(w, opening=False):
        return {p["key"] for p in w["pirs"] if not opening or not p["issued"]}

    for _ in range(16):
        seed = 1 + secrets.randbelow(2147483646)
        if seed == world["seed"]:
            continue
        candidate = build_world(seed=seed, load=load)
        if (candidate["weather"]["pattern"] != world["weather"]["pattern"]
                and candidate["weather"]["noise_seed"] != world["weather"]["noise_seed"]
                and lineup(candidate) != lineup(world)
                and lineup(candidate, True) != lineup(world, True)):
            return candidate
    raise ValueError("Could not draw a different exercise. Please try New Game again.")


def handle_command(world: dict, command: dict) -> dict:
    """Shared server/Streamlit command boundary; errors leave the input untouched.

    The browser adjudicates the watch and keeps the player's decisions. The server holds the compiled
    exercise and the playback checkpoint, and starts a new exercise on request.
    """
    if not isinstance(command, dict) or not isinstance(command.get("type"), str):
        raise ValueError("Command must be an object with a type")
    kind = command["type"]
    if kind == "reset":
        load = command.get("load", world["meta"].get("load", "standard"))
        if load not in ("standard", "heavy"):
            raise ValueError("load must be 'standard' or 'heavy'")
        if command.get("new_game") is True:
            out = new_watch(draw_new_game(world, load))
        else:
            out = new_watch(build_world(seed=_seed(command.get("seed", world.get("seed", 42))), load=load))
        out["meta"].update(playback_time=0, playback_high_water=0, playback_rate=1,
                           playback_playing=False, briefed=False, command_message="New exercise ready")
        return out
    if kind not in {"continuous_briefed", "checkpoint", "restore"}:
        raise ValueError("Unknown continuous command type")
    if kind == "restore" and "t" not in command:
        raise ValueError("A restored watch needs its time")
    checkpoint = _checkpoint(world, command, restore=kind == "restore")
    out = copy.deepcopy(world)
    if kind == "continuous_briefed":
        out["meta"]["briefed"] = True
    else:
        out["meta"].update(checkpoint)
        if kind == "restore":
            # a save is loaded into a watch that is under way: it has been briefed, and it is held
            out["meta"].update(briefed=True, playback_playing=False)
    out["meta"].pop("command_error", None)
    return out


def save_world(world: dict, path: str | Path) -> None:
    """Atomic, private JSON save. Never truncate the existing save on failure."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    data = _json({"format": SAVE_FORMAT, "saved_at": datetime.now(timezone.utc).isoformat(), "world": world})
    if len(data) > MAX_SAVE:
        raise ValueError("Exercise save exceeds the local size limit")
    temporary = None
    try:
        with tempfile.NamedTemporaryFile(mode="wb", prefix="." + path.name + ".", suffix=".tmp",
                                         dir=path.parent, delete=False) as stream:
            temporary = Path(stream.name)
            os.chmod(temporary, 0o600)
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, path)
    finally:
        if temporary is not None and temporary.exists():
            temporary.unlink()


def load_world(path: str | Path) -> dict:
    """Restore a JSON world only when its edition and playback checkpoint validate."""
    path = Path(path)
    if path.stat().st_size > MAX_SAVE:
        raise ValueError("Exercise save exceeds the local size limit")
    document = _decode(path.read_bytes())
    try:
        if not isinstance(document, dict) or document.get("format") != SAVE_FORMAT:
            raise ValueError("Unrecognized exercise save format")
        world = document["world"]
        if not isinstance(world, dict) or world.get("view") != "continuous" or world.get("duration") != DURATION:
            raise ValueError("Invalid continuous exercise save")
        _seed(world["seed"])
        meta = world["meta"]
        if meta.get("version") != VERSION:
            raise ValueError("This save is from an earlier edition of the continuous watch")
        for key in ("pirs", "assets", "satellites", "sectors", "threats", "weather"):
            if not world[key]:
                raise ValueError("Incomplete continuous exercise save")
        meta.update(_checkpoint(world, {}))
        # A broken display preference should not discard a valid replay.
        # Old server versions allowed speeds beyond the clock's range.
        for name in ("briefed", "playback_playing"):
            if not isinstance(meta.get(name), bool):
                meta.pop(name, None)
        rate = meta.pop("playback_rate", None)
        if type(rate) in (float, int) and 0 < abs(rate) <= 100000:
            meta["playback_rate"] = nearest_rate(math.copysign(min(OLD_MAX_RATE, max(1, abs(rate))), rate))
        return world
    except (KeyError, TypeError) as exc:
        raise ValueError("Incomplete continuous exercise save") from exc


@dataclass
class _Session:
    world: dict
    lock: threading.RLock = field(default_factory=threading.RLock)


class SessionStore:
    """Bounded local sessions; one transaction lock per independently saved world."""
    def __init__(self, data_dir=SAVE_ROOT, *, max_sessions=64, world_factory=None):
        self.data_dir = Path(data_dir).resolve()
        self.data_dir.mkdir(parents=True, exist_ok=True)
        self.max_sessions = max_sessions
        self.world_factory = world_factory or build_world
        self.sessions: dict[str, _Session] = {}
        self.lock = threading.RLock()

    def _path(self, sid: str) -> Path:
        if not SESSION_PATTERN.fullmatch(sid):
            raise ValueError("Invalid session identifier")
        path = self.data_dir / (sid + ".json")
        if path.resolve().parent != self.data_dir:
            raise ValueError("Invalid session save location")
        return path

    @contextmanager
    def acquire(self, cookie: str | None):
        with self.lock:
            sid = cookie if isinstance(cookie, str) and SESSION_PATTERN.fullmatch(cookie) else None
            created = False
            if sid not in self.sessions:
                if len(self.sessions) >= self.max_sessions:
                    raise OverflowError("Local session limit reached; restart the server to release inactive sessions")
                path = self._path(sid) if sid else None
                world = None
                if path is not None and path.is_file():
                    try:
                        world = load_world(path)
                    except ValueError:
                        # A save from an earlier edition is kept on disk; this browser starts a new watch.
                        world = None
                if world is None:
                    if sum(1 for p in self.data_dir.iterdir()
                           if p.suffix == ".json" and SESSION_PATTERN.fullmatch(p.stem)) >= self.max_sessions * 4:
                        raise OverflowError("Local save limit reached; archive old exercises before starting another")
                    sid = secrets.token_urlsafe(32)
                    world = new_watch(self.world_factory())
                    world["meta"].setdefault("playback_time", 0)
                    world["meta"].setdefault("playback_high_water", world["meta"].get("committed_time", 0))
                    world["meta"].setdefault("playback_rate", 1)
                    world["meta"].setdefault("playback_playing", False)
                    save_world(world, self._path(sid))
                    created = True
                self.sessions[sid] = _Session(world)
            session = self.sessions[sid]
        with session.lock:
            yield sid, session, created

    def commit(self, sid: str, session: _Session, world: dict):
        # Write first: a full disk or an invalid payload cannot advance memory
        # while leaving the persistent exercise at an earlier command.
        save_world(world, self._path(sid))
        session.world = world


class LocalServer(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 16
    allow_reuse_address = True

    def __init__(self, address, handler, *, store, web_root):
        self.store = store
        self.web_root = Path(web_root).resolve()
        self.slots = threading.BoundedSemaphore(16)
        super().__init__(address, handler)

    def process_request(self, request, client_address):
        if not self.slots.acquire(blocking=False):
            try:
                request.sendall(b"HTTP/1.1 503 Service Unavailable\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
            finally:
                self.shutdown_request(request)
            return
        try:
            super().process_request(request, client_address)
        except Exception:
            self.slots.release()
            raise

    def process_request_thread(self, request, client_address):
        try:
            request.settimeout(10)
            super().process_request_thread(request, client_address)
        finally:
            self.slots.release()


class Handler(BaseHTTPRequestHandler):
    server_version = "WatchfloorLocal/1"
    protocol_version = "HTTP/1.1"

    def _reply(self, status, body=b"", content_type="application/json; charset=utf-8", *, sid=None):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "same-origin")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Connection", "close")
        if sid:
            self.send_header("Set-Cookie", f"{COOKIE_NAME}={sid}; Path=/; HttpOnly; SameSite=Strict; Max-Age=2592000")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)
        self.close_connection = True

    def _error(self, status, message):
        self._reply(status, _json({"error": message}))

    def _safe_request(self) -> bool:
        try:
            host = urlsplit("http://" + self.headers.get("Host", ""))
            if (host.hostname not in {"127.0.0.1", "localhost"} or (host.port or 80) != self.server.server_port
                    or host.username or host.path or host.query or host.fragment):
                raise ValueError
            origin = self.headers.get("Origin")
            if origin:
                parsed = urlsplit(origin)
                if (parsed.scheme != "http" or parsed.hostname not in {"127.0.0.1", "localhost"}
                        or (parsed.port or 80) != self.server.server_port or parsed.username or parsed.path):
                    raise ValueError
            if self.headers.get("Sec-Fetch-Site") == "cross-site":
                raise ValueError
            return True
        except ValueError:
            self._error(HTTPStatus.FORBIDDEN, "This local application accepts same-origin loopback requests only")
            return False

    def _path(self):
        parsed = urlsplit(self.path)
        if parsed.scheme or parsed.netloc:
            raise ValueError("Invalid request path")
        path = unquote(parsed.path, errors="strict")
        if "\x00" in path or "\\" in path or any(p == ".." for p in path.split("/")):
            raise ValueError("Invalid request path")
        return path

    def _cookie(self):
        try:
            cookie = SimpleCookie(self.headers.get("Cookie", ""))
            return cookie[COOKIE_NAME].value if COOKIE_NAME in cookie else None
        except Exception:
            return None

    def do_GET(self):
        if not self._safe_request():
            return
        try:
            path = self._path()
            if path == "/api/world":
                with self.server.store.acquire(self._cookie()) as (sid, session, created):
                    self._reply(HTTPStatus.OK, _json(browser_world(session.world)), sid=sid if created else None)
                return
            if path.startswith("/api/"):
                self._error(HTTPStatus.NOT_FOUND, "Unknown API route")
                return
            candidate = (self.server.web_root / ("live.html" if path == "/" else path.lstrip("/"))).resolve()
            if not candidate.is_relative_to(self.server.web_root):
                self._error(HTTPStatus.FORBIDDEN, "File is outside the web root")
                return
            if not candidate.is_file():
                self._error(HTTPStatus.NOT_FOUND, "File not found")
                return
            content_type = mimetypes.guess_type(candidate.name)[0] or "application/octet-stream"
            if content_type.startswith("text/") or content_type in ("application/javascript", "application/json"):
                content_type += "; charset=utf-8"
            self._reply(HTTPStatus.OK, candidate.read_bytes(), content_type)
        except (ValueError, UnicodeError) as exc:
            self._error(HTTPStatus.BAD_REQUEST, str(exc))
        except OverflowError as exc:
            self._error(HTTPStatus.SERVICE_UNAVAILABLE, str(exc))
        except OSError:
            self._error(HTTPStatus.INTERNAL_SERVER_ERROR, "The local exercise file could not be read")

    def do_HEAD(self):
        self.do_GET()

    def do_POST(self):
        if not self._safe_request():
            return
        try:
            if self._path() != "/api/command":
                self._error(HTTPStatus.NOT_FOUND, "Unknown API route")
                return
            lengths = self.headers.get_all("Content-Length", [])
            if self.headers.get("Transfer-Encoding") or len(lengths) > 1:
                self._error(HTTPStatus.BAD_REQUEST, "Unsupported request framing")
                return
            if not lengths:
                self._error(HTTPStatus.LENGTH_REQUIRED, "Content-Length is required")
                return
            length = int(lengths[0])
            if not 0 < length <= MAX_BODY:
                self._error(HTTPStatus.REQUEST_ENTITY_TOO_LARGE if length > MAX_BODY else HTTPStatus.BAD_REQUEST,
                            "Command body must contain 1–65536 bytes")
                return
            if self.headers.get("Content-Type", "").split(";", 1)[0].strip().lower() != "application/json":
                self._error(HTTPStatus.UNSUPPORTED_MEDIA_TYPE, "Commands must use application/json")
                return
            raw = self.rfile.read(length)
            if len(raw) != length:
                raise ValueError("Incomplete command body")
            command = _decode(raw)
            with self.server.store.acquire(self._cookie()) as (sid, session, created):
                current = browser_world(session.world)
                # A different tab may have reset the watch since this command was queued.
                if isinstance(command, dict) and command.get("watchId", current["id"]) != current["id"]:
                    self._reply(HTTPStatus.OK, _json(current), sid=sid if created else None)
                    return
                updated = handle_command(session.world, command)
                self.server.store.commit(sid, session, updated)
                self._reply(HTTPStatus.OK, _json(browser_world(updated)), sid=sid if created else None)
        except (ValueError, UnicodeError) as exc:
            self._error(HTTPStatus.BAD_REQUEST, str(exc))
        except OverflowError as exc:
            self._error(HTTPStatus.SERVICE_UNAVAILABLE, str(exc))
        except TimeoutError:
            self._error(HTTPStatus.REQUEST_TIMEOUT, "Command body was not received in time")
        except OSError:
            self._error(HTTPStatus.INTERNAL_SERVER_ERROR, "The local exercise could not be saved")


def make_server(host="127.0.0.1", port=8765, *, data_dir=SAVE_ROOT, web_root=WEB_ROOT,
                max_sessions=64, world_factory=None) -> LocalServer:
    config.ensure_loaded()
    if os.environ.get("APP_PASSCODE", "").strip():
        raise ValueError("APP_PASSCODE is configured. Use the authenticated Streamlit application; local preview is disabled.")
    if host not in {"127.0.0.1", "localhost"}:
        raise ValueError("The local continuous server can bind only to 127.0.0.1 or localhost")
    if isinstance(port, bool) or not isinstance(port, int) or not 0 <= port <= 65535:
        raise ValueError("port must be an integer from 0 to 65535")
    store = SessionStore(data_dir, max_sessions=max_sessions, world_factory=world_factory)
    return LocalServer(("127.0.0.1", port), Handler, store=store, web_root=web_root)


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--host", default="127.0.0.1", choices=["127.0.0.1", "localhost"])
    parser.add_argument("--port", default=8765, type=int)
    parser.add_argument("--data-dir", type=Path, default=SAVE_ROOT)
    args = parser.parse_args(argv)
    try:
        server = make_server(args.host, args.port, data_dir=args.data_dir)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    print(f"Watchfloor local application: http://127.0.0.1:{server.server_port}", flush=True)
    print(f"Exercises persist in {server.store.data_dir}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
