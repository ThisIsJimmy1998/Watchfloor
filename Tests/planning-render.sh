#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
variant=()
task=planning
expect='Planning check completed with 47 frames'
case "${1:-}" in
    --check-shutter) variant=(-WatchShutterQA); shift ;;
    --operations) variant=(-WatchOperationsLinksQA); task=operations; expect='Operations links check completed with 12 frames'; shift ;;
    --boundary) variant=(-WatchOrderBoundaryQA); task=boundary; expect='Order boundary check completed with 3 frames'; shift ;;
esac
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/planning-render.sh [--check-shutter|--operations|--boundary] [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/$task-$width.log"
prior="$(cat Saved/QA/PlanRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchPlanningQA ${variant[@]+"${variant[@]}"} -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material|Set new viewmode: ShaderComplexity' "$log"; then exit 1; fi
grep -F "$expect" "$log"
id="$(cat Saved/QA/PlanRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || { echo "Invalid or stale planning run ID" >&2; exit 1; }
run="Saved/QA/PlanRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
if [[ "$task" != planning ]]; then
    "${PYTHON:-python3}" -B Tests/tasking-frames.py "$run" "$task" "$@"
    exit 0
fi
"${PYTHON:-python3}" -B Tests/planning-frames.py "$run" "$@"
if (( ${#variant[@]} )); then
    "${PYTHON:-python3}" -B Tests/shutter-frames.py "$run" "$@"
fi
