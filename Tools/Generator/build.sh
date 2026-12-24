#!/bin/bash
# Build a self-contained arm64 helper on macOS. Run from any directory.
set -euo pipefail
cd "$(dirname "$0")/../.."
src="$PWD/Rules/Generator"
tools="$PWD/Tools/Generator"
out="$PWD/Binaries/Generator"
work="$out/work"
python="$work/venv/bin/python"
mkdir -p "$work"
if [[ ! -x "$python" ]]; then
    "${WATCHWORLD_PYTHON:-python3.13}" -m venv "$work/venv"
fi
export PYINSTALLER_CONFIG_DIR="$work/pyinstaller-cache"
export PYTHONDONTWRITEBYTECODE=1
unset PYTHONPATH PYTHONHOME
"$python" -m pip install --disable-pip-version-check --only-binary=:all: -r "$tools/requirements.txt"
"$python" "$tools/notices.py" "$work/ThirdParty.txt"
"$python" -m PyInstaller --noconfirm --clean --onefile --console --target-arch arm64 \
    --name WatchWorld --workpath "$work/build" --specpath "$work" --distpath "$out" \
    --paths "$src" --collect-data skyfield --copy-metadata skyfield \
    --add-data "$src/watchfloor/data:watchfloor/data" --add-data "$work/ThirdParty.txt:." \
    "$src/watchfloor/__main__.py"
codesign --verify --strict "$out/WatchWorld"
