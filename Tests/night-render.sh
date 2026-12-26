#!/bin/bash
# Render paired, isolated night views using the same camera and exercise.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: bash Tests/night-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
render_night_view() {
    local name="$1" log="Saved/QA/night-$width-$1.log" prior id
    shift
    prior="$(cat Saved/QA/TransitionRun.txt 2>/dev/null || true)"
    "$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
        -game -WatchTransitionQA -WatchNightQA "$@" -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
        -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
    if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
    grep 'Night lights verified with 12 frames' "$log"
    id="$(cat Saved/QA/TransitionRun.txt)"
    [[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]]
    run="Saved/QA/TransitionRun/$id"
    test -d "$run"
    test ! -e "$run/Failure.txt"
    printf '%s\n' "$run" > "$log.path"
    echo "$name  $run"
}
render_night_view fallback -WatchLightsFallback
before="$run"
render_night_view full
"${PYTHON:-python3}" -B Tests/night-frames.py "$run" --before "$before" "$@"
