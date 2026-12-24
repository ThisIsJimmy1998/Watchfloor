#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -x Binaries/Generator/WatchWorld || -n "$(find Rules/Generator/watchfloor Tools/Generator/notices.py Tools/Generator/requirements.txt -type f \( -name '*.py' -o -name '*.json' -o -name requirements.txt \) -newer Binaries/Generator/WatchWorld -print -quit)" ]]; then
    ./Tools/Generator/build.sh
fi
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
module=Binaries/Mac/libUnrealEditor-Watchfloor.dylib
if [[ ! -f "$module" || -n "$(find Source -type f -newer "$module" -print -quit)" ]]; then
    "./Build Mac.command"
fi
exec "$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" -game -windowed -ResX=1600 -ResY=900 -nosplash -nop4 -NoAnalytics "$@"
