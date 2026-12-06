#!/bin/bash
# Double-click to start Watchfloor on a Mac. The first run sets up a private Python environment in this
# folder (a few minutes); later runs start in seconds. Close this window to stop the app.
cd "$(dirname "$0")" || exit 1

PY=""
for c in python3.13 python3.12 python3.11 python3.10 python3; do
  if command -v "$c" >/dev/null 2>&1 && "$c" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
    PY="$c"; break
  fi
done
if [ -z "$PY" ]; then
  echo "Watchfloor needs Python 3.10 or later. Install it from https://www.python.org/downloads/ and try again."
  read -r -p "Press Return to close." _; exit 1
fi

if [ ! -x .venv/bin/python ]; then
  echo "Setting up (first run only)..."
  "$PY" -m venv .venv || { read -r -p "Could not create the environment. Press Return to close." _; exit 1; }
fi
# install on first run, and again whenever requirements.txt has changed since the last install
if [ ! -f .venv/.installed ] || [ requirements.txt -nt .venv/.installed ] || [ ! -x .venv/bin/streamlit ]; then
  echo "Installing what Watchfloor needs..."
  .venv/bin/python -m pip install --quiet --upgrade pip
  .venv/bin/python -m pip install --quiet -r requirements.txt || { read -r -p "Install failed (see above). Press Return to close." _; exit 1; }
  touch .venv/.installed
fi

PORT="${PORT:-8501}"
echo "Starting Watchfloor at http://localhost:$PORT  (close this window to stop it)"
(sleep 4; open "http://localhost:$PORT") &
exec .venv/bin/python -m streamlit run watchfloor/app.py --server.port "$PORT" --server.headless true
