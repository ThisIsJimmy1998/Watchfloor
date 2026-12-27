#!/bin/bash
# Editor-only four-image paired diagnostic. Never included in the normal release suite.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: bash Tests/smoke-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
test -s Content/Art/M_CounterSmoke.uasset || { echo 'Bake Tools/Art/smoke.py first.' >&2; exit 1; }
mkdir -p Saved/QA
log="Saved/QA/smoke-$width.log"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchSmokeQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
grep 'Smoke check completed with 4 frames, radar clear and zero exposures' "$log"
id="$(cat Saved/QA/SmokeRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ ]]
run="Saved/QA/SmokeRun/$id"
test -d "$run"
echo "$run"
"${PYTHON:-python3}" -B Tests/smoke-frames.py "$run" "$@"
