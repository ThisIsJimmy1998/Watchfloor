#!/bin/bash
# Independent Metal pass for ground traffic, reconnaissance and an intercept.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/traffic-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/traffic-$width.log"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchTrafficQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
grep 'Traffic check completed with 32 frames and zero exposures' "$log"
id="$(cat Saved/QA/TrafficRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ ]]
run="Saved/QA/TrafficRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/traffic-frames.py "$run" "$@"
