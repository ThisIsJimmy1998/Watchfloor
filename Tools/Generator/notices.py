"""Collect license texts directly from the build environment for the frozen helper."""
from importlib.metadata import distribution
from pathlib import Path
import sys
import sysconfig


def collect(output: Path) -> None:
    texts = [
        "WatchWorld uses Natural Earth 1:50m public domain land polygons,\n"
        "public orbital elements from CelesTrak and the following bundled software.",
        "Python " + sys.version,
        (Path(sysconfig.get_path("stdlib")) / "LICENSE.txt").read_text(encoding="utf-8"),
    ]
    requirements = Path(__file__).with_name("requirements.txt")
    for line in requirements.read_text().splitlines():
        if not line or line.startswith("#"):
            continue
        package = distribution(line.split("==")[0])
        licenses = [path for path in package.files
                    if path.name.lower().startswith(("license", "copying", "notice"))]
        if not licenses:
            raise RuntimeError(f"Missing notices for {line}")
        for path in licenses:
            texts.extend([f"{line}  {path}", path.read_text(encoding="utf-8")])
    output.write_text("\n\n".join(texts), encoding="utf-8")


if __name__ == "__main__":
    collect(Path(sys.argv[1]))
