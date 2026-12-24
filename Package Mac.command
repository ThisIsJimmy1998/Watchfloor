#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
"./Build Mac.command"
"$engine/Build/BatchFiles/RunUAT.sh" BuildCookRun -project="$PWD/Watchfloor.uproject" -nop4 -utf8output -nocompileeditor -skipbuildeditor -unattended -platform=Mac -clientconfig=Shipping -architecture=arm64 -build -cook -map=/Engine/Maps/Entry -ubtargs="-MaxParallelActions=3" -stage -pak -package -archive -archivedirectory="$PWD/dist" -nodebuginfo -nosign -AdditionalCookerOptions="-nullrhi -NoSound"
mkdir -p Saved/QA
./Tools/ArchiveMac.sh
