#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/review-keys-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/review-keys-$width.log"
prior="$(cat Saved/QA/PlanRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchPlanningQA -WatchReviewKeysQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
# -RenderOffscreen has a real Slate editor but no Cocoa text view.
# Check typed characters, cancellation and save/reload below. Host IME
# activation is outside this run. Surface its precise diagnostic, and
# fail on every other engine error, including IME registration failures.
test -s "$log"
awk '
    /LogMacTextInputMethodSystem: Error: (A|Dea)ctivating a context failed when its window couldn\047t be found\.$/ {
        print
        if (/Error: Activating/) activate++; else deactivate++
        next
    }
    /Error:|Fatal error:|Ensure condition failed|Failed to compile Material|Set new viewmode: ShaderComplexity/ {
        print
        bad=1
    }
    END {
        if(activate || deactivate) {
            print "Offscreen Slate input only. Cocoa input method unavailable."
            if(activate!=2 || deactivate!=1) bad=1
        }
        exit bad+0
    }
' "$log"
id="$(cat Saved/QA/PlanRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || { echo "Invalid or stale test run ID" >&2; exit 1; }
run="Saved/QA/PlanRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/review-keys-frames.py "$run" "$@"
