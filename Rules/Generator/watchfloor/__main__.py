"""Command-line boundary for the native client's offline watch compiler."""
import argparse
import json
import os
from pathlib import Path
import sys
from tempfile import NamedTemporaryFile


def write_world(world: dict, output: Path) -> None:
    """Publish complete JSON only, including when replacing a prior watch."""
    output.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(mode="w", encoding="utf-8", prefix=".watch-",
                            dir=output.parent, delete=False) as stream:
        temporary = Path(stream.name)
        try:
            json.dump(world, stream, allow_nan=False, ensure_ascii=False, separators=(",", ":"))
            stream.write("\n")
            stream.close()
            os.replace(temporary, output)
        finally:
            temporary.unlink(missing_ok=True)


def main() -> int:
    parser = argparse.ArgumentParser(description="Compile a deterministic 24-hour Watchfloor watch.")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--load", choices=("standard", "heavy"), default="standard")
    parser.add_argument("--epoch", help="UTC date or ISO datetime. Omit for the original seeded day.")
    action = parser.add_mutually_exclusive_group(required=True)
    action.add_argument("--output", type=Path, help="Destination JSON file")
    action.add_argument("--licenses", action="store_true", help="Show bundled notices")
    options = parser.parse_args()
    if options.licenses:
        notices = Path(__file__).with_name("ThirdParty.txt")
        if not notices.exists():
            parser.error("Run the packaged WatchWorld to display its bundled notices.")
        sys.stdout.write(notices.read_text(encoding="utf-8"))
        return 0
    from watchfloor.continuous import build_world
    try:
        world = build_world(seed=options.seed, load=options.load, epoch=options.epoch)
        write_world(world, options.output)
    except (ValueError, OverflowError, OSError) as error:
        parser.exit(1, f"WatchWorld: {error}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
