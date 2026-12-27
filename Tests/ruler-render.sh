#!/bin/bash
# Opt in separately. Run using bash Tests/ruler-render.sh [--uhd].
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') w=1600; h=900 ;;
    --uhd) w=3840; h=2160 ;;
    *) echo 'Usage: bash Tests/ruler-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/ruler-$w.log"
prior="$(cat Saved/QA/PlanRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchPlanningQA -WatchReviewKeysQA -WatchRulerQA -RenderOffscreen \
    -ResX="$w" -ResY="$h" -ForceRes -windowed -NoAnalytics -NoSound -nosplash \
    -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
test -s "$log"
if grep -E 'Error:|Fatal error:|Ensure condition failed|Failed to compile Material|Set new viewmode: ShaderComplexity' "$log"; then exit 1; fi
id="$(cat Saved/QA/PlanRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || exit 1
"${PYTHON:-python3}" -B Tests/ruler-frames.py "Saved/QA/PlanRun/$id" "$@"
