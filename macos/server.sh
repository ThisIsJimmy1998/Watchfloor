#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
export PYINSTALLER_CONFIG_DIR="$PWD/work/pyi-cache"
.venv/bin/python -m PyInstaller --noconfirm --clean --name WatchfloorService --onedir --target-arch arm64 \
  --distpath work/frozen --workpath work/freeze --specpath work --paths "$PWD" \
  --add-data "$PWD/watchfloor/web/geo.js:watchfloor/web" \
  --add-data "$PWD/watchfloor/data:watchfloor/data" --copy-metadata skyfield --collect-data skyfield \
  --exclude-module tkinter --exclude-module pytest --exclude-module matplotlib --exclude-module IPython \
  --exclude-module streamlit --exclude-module pandas --exclude-module scipy macos/service.py
work/frozen/WatchfloorService/WatchfloorService --check-world
