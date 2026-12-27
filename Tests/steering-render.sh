#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    --ultrawide) width=3440; height=1440 ;;
    --narrow) width=1440; height=900 ;;
    *) echo 'Usage: Tests/steering-render.sh [--uhd|--ultrawide|--narrow]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/steering-$width.log"
prior="$(cat Saved/QA/SensorRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchSensorQA -WatchSteeringQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
id="$(cat Saved/QA/SensorRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || { echo "Invalid or stale test run ID" >&2; exit 1; }
run="Saved/QA/SensorRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/steering-frames.py "$run" "$@"
