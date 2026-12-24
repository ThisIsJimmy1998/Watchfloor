#!/bin/bash
# Build only the camera. The game remains in its original web UI.
set -euo pipefail
cd "$(dirname "$0")/.."
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
ue="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.9}/Engine/Build/BatchFiles"
project="$PWD/Unreal/WatchCamera.uproject"
case "${1:-all}" in
    compile|all)
        for spec in 'WatchCamera Shipping' 'WatchCameraEditor Development'; do
            "$ue/Mac/Build.sh" "${spec% *}" Mac "${spec#* }" -Project="$project" -architecture=arm64 -NoHotReloadFromIDE -MaxParallelActions=3
        done
        ;;
    cook) ;;
    *) exit 2 ;;
esac
if [[ "${1:-all}" != compile ]]; then
    "$ue/RunUAT.sh" BuildCookRun -project="$project" -noP4 -unattended -utf8output -platform=Mac -architecture=arm64 \
        -clientconfig=Shipping -skipbuild -skipbuildeditor -nocompileeditor -cook -map=/Engine/Maps/Entry \
        -stage -pak -compressed -package -nodebuginfo -nosign -AdditionalCookerOptions="-nullrhi -NoSound -NoAssetRegistryCacheRead -NumCookersToSpawn=0"
fi
