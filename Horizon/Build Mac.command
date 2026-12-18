#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/Unreal"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
UE="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
xcrun metal -v
"$UE/Build/BatchFiles/Mac/Build.sh" HorizonEditor Mac Development -Project="$PWD/Horizon.uproject" -NoHotReloadFromIDE -MaxParallelActions=4
