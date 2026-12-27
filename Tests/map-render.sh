#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/map-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/map-$width.log"
prior="$(cat Saved/QA/MapRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchMapQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
grep 'Map check completed with 28 frames' "$log"
id="$(cat Saved/QA/MapRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || { echo "Invalid or stale test run ID" >&2; exit 1; }
run="Saved/QA/MapRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/map-frames.py "$run" "$@"
"${PYTHON:-python3}" -B Tests/chart-visibility.py "$run" "$@"
