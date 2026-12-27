#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    --narrow) width=1440; height=900 ;;
    *) echo 'Usage: Tests/footprint-render.sh [--uhd | --narrow]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/footprint-$width.log"
prior="$(cat Saved/QA/FootprintRun.txt 2>/dev/null || true)"
pair=()
if [[ "${WATCHFLOOR_PAIR_LENS:-0}" == 1 ]];then pair=(-WatchPairLensQA);fi
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchFootprintQA ${pair[@]+"${pair[@]}"} -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
if [[ ${#pair[@]} -gt 0 ]];then grep 'Reference zoom, drag, cycle and relink verified' "$log";fi
grep 'Footprint verified, four delivered exposures and no reports' "$log"
id="$(cat Saved/QA/FootprintRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]]
run="Saved/QA/FootprintRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/footprint-frames.py "$run" "$@"
"${PYTHON:-python3}" -B Tests/reef-dome.py "$run"
