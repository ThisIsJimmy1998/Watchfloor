#!/bin/bash
# Separate controller run. Do not start it alongside another renderer.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --narrow) width=1440; height=900 ;;
    --handheld) width=1280; height=800 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/red-orders-render.sh [--narrow|--handheld|--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/red-orders-$width.log"
prior="$(cat Saved/QA/PlanRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchPlanningQA -WatchRedOrdersQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
test -s "$log"
grep -q 'OPFOR decisions completed with 8 frames' "$log"
if grep -E 'Error:|Fatal error:|Ensure condition failed|Failed to compile Material|Set new viewmode: ShaderComplexity' "$log"; then exit 1; fi
id="$(cat Saved/QA/PlanRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || { echo "Invalid or stale test run ID" >&2; exit 1; }
run="Saved/QA/PlanRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/red-orders-frames.py "$run" "$@"
