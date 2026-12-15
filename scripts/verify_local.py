"""Compare the local game with this checkout. No cookies, redirects or remote hosts.

    .venv/bin/python scripts/verify_local.py http://127.0.0.1:8783 --live-world

By default the roster comes from an in-memory local build. Use --live-world on
a disposable server only. Its GET /api/world creates one new game save.
"""
from __future__ import annotations

import argparse
from http.client import HTTPConnection, HTTPException
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "watchfloor" / "web"
FILES = {"/": "live.html", "/continuous.js": "continuous.js", "/continuous.css": "continuous.css",
         "/geo.js": "geo.js"}


def local_port(origin: str) -> int:
    match = re.fullmatch(r"http://(?:127\.0\.0\.1|localhost):([0-9]{1,5})/?", origin)
    if not match or not 1 <= int(match[1]) <= 65535:
        raise ValueError("Expected a loopback URL such as http://127.0.0.1:8765")
    return int(match[1])


def read_local(port: int, path: str, limit: int) -> bytes:
    conn = HTTPConnection("127.0.0.1", port, timeout=10)
    try:
        conn.request("GET", path)
        with conn.getresponse() as response:
            if response.status != 200:
                raise ValueError(f"{path} returned HTTP {response.status}")
            return response.read(limit + 1)
    finally:
        conn.close()


def verify_world(world: dict) -> None:
    if world.get("view") != "continuous" or world["meta"].get("fictional") is not True:
        raise ValueError("Expected the fictional continuous game")
    assets = world["assets"]
    blue = [a for a in assets if a["side"] == "blue"]
    if __package__ in (None, ""):
        sys.path.insert(0, str(ROOT))
    from watchfloor.sentry import LOW_OBSERVABLE
    # the trainer's five aircraft from its scenario file, and the two the watch adds
    manifest = json.loads((ROOT / "watchfloor/data/scenario_scs.json").read_text())["airborne_assets"] + LOW_OBSERVABLE
    expected = {a["id"]: (a["type"], a["class"]) for a in manifest}
    if len(blue) != 7 or len({a["id"] for a in blue}) != 7:
        raise ValueError("Expected seven distinct Blue aircraft")
    seen = set()
    for asset in blue:
        entry = asset.get("roster") or {}
        key = entry.get("id")
        if (asset.get("kind") != "aircraft" or not asset.get("home") or not asset.get("route")
                or entry.get("unmanned") is not True or entry.get("class") not in {"MALE", "HALE", "LO", "LO HALE"}
                or expected.get(key) != (entry.get("type"), entry["class"]) or key in seen):
            raise ValueError("Blue aircraft does not match the unmanned roster")
        seen.add(key)
    satellites = world["satellites"]
    if (len(satellites) != 8 or len({a["id"] for a in satellites + blue}) != 15
            or any(a["kind"] != "satellite" or a["side"] != "blue" or not a.get("route") for a in satellites)):
        raise ValueError("Expected eight distinct Blue satellites")
    if len(world.get("pirs") or []) < 6 or any(not p.get("truth") or not p.get("reading") for p in world["pirs"]):
        raise ValueError("Missing requirements or their ground truth")
    if not world.get("threats") or not world.get("asat") or not world.get("doctrine", {}).get("moves"):
        raise ValueError("Missing the OPFOR order of battle or doctrine")


def verify(origin: str, *, live_world: bool = False) -> None:
    port = local_port(origin)
    for path, filename in FILES.items():
        expected = (WEB / filename).read_bytes()
        if not expected or read_local(port, path, len(expected)) != expected:
            raise ValueError(f"Stale or mismatched local build at {path}")
    if live_world:
        world = json.loads(read_local(port, "/api/world", 16 * 1024 * 1024))
    else:
        if __package__ in (None, ""):
            sys.path.insert(0, str(ROOT))
        from watchfloor.continuous import build_world
        world = build_world()
    verify_world(world)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin", nargs="?", default="http://127.0.0.1:8765")
    parser.add_argument("--live-world", action="store_true",
                        help="Check /api/world on an ephemeral server. This GET creates one fresh save.")
    args = parser.parse_args()
    try:
        verify(args.origin, live_world=args.live_world)
    except (KeyError, AttributeError, TypeError):
        print("Malformed game roster", file=sys.stderr)
        return 1
    except (OSError, HTTPException, ValueError) as exc:
        print(f"Local build check failed. {exc}", file=sys.stderr)
        return 1
    source = "served" if args.live_world else "in-memory"
    print(f"Local files match. Verified {source} exercise: 7 aircraft, 8 satellites, requirements and OPFOR.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
