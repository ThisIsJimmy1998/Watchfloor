#!/bin/bash
# Run a scripted watch using Metal and the same viewport and controls as the player.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') last=53; set -- ;;
    --variants) last=97; set -- -WatchVariants ;;
    *) echo 'Usage: Tests/render.sh [--variants]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" -game -WatchQA "$@" -RenderOffscreen -ResX=1600 -ResY=900 -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >Saved/QA/play.log 2>&1
grep 'Watchfloor QA completed. Captures 1 reports 1' Saved/QA/play.log
for ((n=1;n<=last;n++)); do
    step="$(printf '%02d' "$n")"
    test -s "Saved/QA/Run/QA-$step.png"
    if ((n>53)); then test -s "Saved/QA/Run/QA-$step.json"; fi
    grep -q "Watchfloor QA saved .*QA-$step.png" Saved/QA/play.log
done
for scene in 0 1 2 3 4 5 8; do
    grep -q "Watchfloor live scene $scene at " Saved/QA/play.log
    if ((scene<3)); then
        grep -q "Watchfloor canopy shade $scene uses " Saved/QA/play.log
        grep -Eq "Watchfloor streets field $scene, [1-9][0-9]+ triangles" Saved/QA/play.log
    fi
done
for mission in FIGHTERS RADARS SUBS SORTIE AMPHIB DREDGE MILITIA SAG BARRIER COMBATANTS; do
    grep -q "Watchfloor scene $mission," Saved/QA/play.log
done
for place in fiery-cross yulin yulin-west scarborough; do
    grep -q "Watchfloor mapped coast $place " Saved/QA/play.log
    grep -q "Watchfloor survey $place " Saved/QA/play.log
done
for field in Basa Bautista Andersen; do
    grep -q "Watchfloor terrain $field.wft" Saved/QA/play.log
    grep -q "Watchfloor canopy $field.wfc" Saved/QA/play.log
    grep -q "Watchfloor survey $field " Saved/QA/play.log
done
for field in 0 1; do
    grep -q "Watchfloor secondary roofs 8200 at field $field" Saved/QA/play.log
done
grep -q 'Watchfloor inland water 5487 triangles' Saved/QA/play.log
grep -q 'Watchfloor lidar 7000 detailed coastal cells' Saved/QA/play.log
if grep -E 'Error:|Failed to compile Material|Ensure condition failed' Saved/QA/play.log; then exit 1; fi
