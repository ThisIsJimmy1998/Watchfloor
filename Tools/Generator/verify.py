"""Exercise the packaged helper outside its project folder against the source compiler."""
from pathlib import Path
import argparse
import json
import os
import subprocess
import sys
import tempfile
import time

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_EXECUTABLE = ROOT / "Binaries" / "Generator" / "WatchWorld"


def verify(executable: Path, work: Path) -> None:
    from watchfloor.continuous import build_world
    # Match how the app calls the helper with no developer Python environment.
    env = {k: v for k, v in os.environ.items() if not k.startswith(("PYTHON", "VIRTUAL_ENV"))}
    dst = work / "Saved Games" / "Active watch.json"
    command = [str(executable), "--output", str(dst)]
    for seed, load, epoch, expected_count in [
        (42, "standard", None, 8),
        (14, "heavy", None, 8),
        (2, "standard", "2026-12-22T06:35:00+08:00", 8),
        (42, "heavy", "2028-01-01", 0),
    ]:
        args = command + ["--seed", str(seed), "--load", load]
        if epoch is not None:
            args.extend(["--epoch", epoch])
        start = time.monotonic()
        subprocess.run(args, cwd=work, env=env, check=True, timeout=90)
        elapsed = time.monotonic() - start
        data = json.loads(dst.read_text(encoding="utf-8"))
        expected = json.loads(json.dumps(build_world(seed=seed, load=load, epoch=epoch), allow_nan=False))
        if data != expected:
            diff = [key for key in data.keys() | expected.keys() if data.get(key) != expected.get(key)]
            raise AssertionError(f"World mismatch for {args}, differing fields: {sorted(diff)}")
        routes = [satellite["route"] for satellite in data["satellites"]]
        if len(routes) != expected_count or any(len(route) != 1441 for route in routes):
            raise AssertionError(data["meta"]["orbit_exclusions"])
        if len(data["meta"]["orbit_exclusions"]) != 8 - expected_count:
            raise AssertionError("Missing satellite exclusions")
        print(f"{seed} {load} {data['epoch']} {data['id']} {len(routes)} tracks in {elapsed:.2f}s", flush=True)
    previous = dst.read_bytes()
    for bad in [["--epoch", "bad"], ["--load", "bad"], ["--seed", "3.5"]]:
        result = subprocess.run(command + bad, cwd=work, env=env, capture_output=True, timeout=90)
        if result.returncode == 0 or not result.stderr or dst.read_bytes() != previous:
            raise AssertionError(f"Invalid arguments must preserve the prior watch: {bad}")
    if set(dst.parent.iterdir()) != {dst}:
        raise AssertionError("Partial files left beside the published world")
    print("All compiled fields matched. Invalid inputs left the last watch intact.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--executable", type=Path, default=DEFAULT_EXECUTABLE)
    parser.add_argument("--reference", type=Path, default=ROOT / "Rules" / "Generator",
                        help="Python source directory containing the reference watchfloor package")
    args = parser.parse_args()
    sys.path.insert(0, str(args.reference.resolve()))
    with tempfile.TemporaryDirectory(prefix="WatchWorld QA ") as directory:
        verify(args.executable.resolve(), Path(directory))
