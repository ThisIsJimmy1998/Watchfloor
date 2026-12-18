#!/bin/bash
# Run the native game with the Unreal editor runtime. No web server is involved.
set -euo pipefail
cd "$(dirname "$0")"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
UE="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
EDITOR="$UE/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
if [ ! -x "$EDITOR" ]; then
    printf 'Set UE_ENGINE_DIR to the Engine folder of your Unreal 5.9 installation.\n' >&2
    exit 1
fi
LIB=Unreal/Binaries/Mac/libUnrealEditor-Horizon.dylib
if [[ ! -f "$LIB" || -n "$(find Unreal/Source -type f -newer "$LIB" -print -quit)" ]]; then
    "./Build Mac.command"
fi
exec "$EDITOR" "$PWD/Unreal/Horizon.uproject" -game -windowed -ResX=1440 -ResY=900 -nosplash -nop4 -NoAnalytics "$@"
