#!/bin/bash
# Run separately from the 53/97-frame watch. Airfield review uses the real
# title-screen controls with simulated controller events and no saved watch.
set -euo pipefail
cd "$(dirname "$0")/.."
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log=Saved/QA/menu-check.log
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchMenuQA -RenderOffscreen -ResX=1600 -ResY=900 -NoAnalytics -NoSound \
    -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Watchfloor exercise |WatchWorld .* exited' "$log"; then exit 1; fi
grep 'Airfield menu check completed with 47 frames and no active watch' "$log"
id="$(cat Saved/QA/MenuRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ ]]
run="Saved/QA/MenuRun/$id"
test -d "$run"
"${PYTHON:-python3}" -B Tests/menu-frames.py "$run"
