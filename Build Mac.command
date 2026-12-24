#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -x Binaries/Generator/WatchWorld || -n "$(find Rules/Generator/watchfloor Tools/Generator/notices.py Tools/Generator/requirements.txt -type f \( -name '*.py' -o -name '*.json' -o -name requirements.txt \) -newer Binaries/Generator/WatchWorld -print -quit)" ]]; then
    ./Tools/Generator/build.sh
fi
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
"$engine/Build/BatchFiles/Mac/Build.sh" WatchfloorEditor Mac Development -Project="$PWD/Watchfloor.uproject" -architecture=arm64 -NoHotReloadFromIDE -MaxParallelActions=5
