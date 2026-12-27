#!/bin/bash
# Independent Metal pass for five Blue companions at two airfields.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/blue-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/blue-$width.log"
extra=()
label='Blue check completed with 24 frames and zero exposures'
checker=Tests/blue-frames.py
if [[ "${WATCHFLOOR_BLUE_THERMAL:-0}" = 1 ]];then
    extra=(-WatchBlueThermalQA)
    log="Saved/QA/blue-thermal-$width.log"
    label='Blue thermal check completed with 10 frames and zero exposures'
    checker=Tests/blue-thermal.py
fi
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchBlueQA ${extra[@]+"${extra[@]}"} -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material|Missing flight surface' "$log"; then exit 1; fi
grep "$label" "$log"
id="$(cat Saved/QA/BlueRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ ]]
run="Saved/QA/BlueRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B "$checker" "$run" "$@"
