#!/bin/bash
# Local Apple Silicon Development package, signed for this Mac.
set -euo pipefail
cd "$(dirname "$0")"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
UE="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
"./Build Mac.command"
cd Unreal
"$UE/Build/BatchFiles/RunUAT.sh" BuildCookRun -project="$PWD/Horizon.uproject" \
    -nop4 -utf8output -nocompileeditor -skipbuildeditor -unattended -platform=Mac \
    -clientconfig=Development -architecture=arm64 -build -cook -map=/Engine/Maps/Entry \
    -stage -pak -package -archive -archivedirectory="$PWD/../../dist/Watchfloor"
printf '\nGame is in %s/dist/Watchfloor/Mac/Horizon.app\n' "$(cd ../.. && pwd)"
