"""Private desktop service. Keep all writable data outside the signed app."""
import argparse
import os
from pathlib import Path
import signal
import subprocess
import sys
import threading
import time

from watchfloor.unreal_feed import make_server


def serve():
    os.umask(0o077)
    parser = argparse.ArgumentParser()
    parser.add_argument("--session", type=Path, required=True)
    parser.add_argument("--saves", type=Path, required=True)
    parser.add_argument("--port", type=int, default=18876)
    args = parser.parse_args()
    root = Path(sys.executable).resolve().parent.parent
    camera, = (root / "Camera").glob("*.app/Contents/MacOS/WatchCamera*")
    session = args.session.resolve()
    exchange = session / "Exchange"
    stop = threading.Event()
    signal.signal(signal.SIGTERM, lambda *_: stop.set())
    signal.signal(signal.SIGINT, lambda *_: stop.set())

    # EOF also arrives if the parent app crashes or is force-quit.
    def parent_closed():
        try:
            os.read(0, 1)
        finally:
            stop.set()

    threading.Thread(target=parent_closed, daemon=True).start()
    with make_server(args.port, exchange=exchange, data_dir=args.saves,
                     web_root=root / "web") as server:
        if stop.is_set():
            return
        flags = ["-RenderOffscreen", "-windowed", "-ResX=160", "-ResY=90",
                 "-NoSplash", "-unattended", "-nosound", "-nosync", "-nop4",
                 "-NoCrashDialog", "-NoAnalytics", "-NoSteam", "-NoScreenMessages",
                 "-EarthAssets=" + str(root / "web" / "assets"), "-Exchange=" + str(exchange)]
        env = {k: v for k, v in os.environ.items() if not k.startswith(("_PYI", "DYLD_", "PYTHON"))}
        with subprocess.Popen([str(camera), *flags], cwd=camera.parent,
                              env=env, stdin=subprocess.DEVNULL) as child:
            try:
                server.timeout = 0.25
                start = time.monotonic()
                announced = False
                while not stop.is_set():
                    if child.poll() is not None:
                        raise RuntimeError(f"Camera exited with status {child.returncode}")
                    if not announced:
                        if server.exchange.ready():
                            (session / "port.tmp").write_text(str(server.server_port))
                            (session / "port.tmp").replace(session / "port")
                            announced = True
                        elif time.monotonic() - start > 180:
                            raise TimeoutError("Camera did not start within three minutes")
                    server.handle_request()
            finally:
                if child.poll() is None:
                    child.terminate()
                    try:
                        child.wait(timeout=5)
                    except subprocess.TimeoutExpired:
                        child.kill()
                        child.wait()


if __name__ == "__main__":
    if sys.argv[1:] == ["--check-world"]:
        from watchfloor.continuous import build_world
        world = build_world()
        if not world["pirs"] or not world["satellites"]:
            raise RuntimeError("Missing exercise data")
        print("Offline exercise verified", len(world["pirs"]), len(world["satellites"]))
    else:
        serve()
