#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=960; height=540 ;;
    --hd) width=1600; height=900 ;;
    *) echo 'Usage: Tests/radio-render.sh [--hd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/radio-$width.log"
prior="$(cat Saved/QA/RadioRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchRadioQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
grep 'Radio check completed with 9 frames and 3 silent PCM queues' "$log"
id="$(cat Saved/QA/RadioRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]]
run="Saved/QA/RadioRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/radio-frames.py "$run" "$@"
