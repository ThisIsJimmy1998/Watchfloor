#!/bin/bash
# A separate Metal run, with no use of the player's saves or prior QA run.
set -euo pipefail
cd "$(dirname "$0")/.."
width=1600; height=900; frames=16
flags=(-WatchFollowQA)
for switch in "$@"; do
    case "$switch" in
        --uhd) width=3840; height=2160 ;;
        --fast) flags+=(-WatchFastFollowQA); frames=24 ;;
        *) echo 'Usage: Tests/follow-render.sh [--uhd] [--fast]' >&2; exit 2 ;;
    esac
done
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/follow-$width.log"
prior="$(cat Saved/QA/FollowRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game "${flags[@]}" -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
grep "Follow check completed with $frames frames" "$log"
id="$(cat Saved/QA/FollowRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]] || { echo "Invalid or stale test run ID" >&2; exit 1; }
run="Saved/QA/FollowRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
"${PYTHON:-python3}" -B Tests/follow-frames.py "$run" "$@"
