#!/bin/bash
# Copy original, unedited player frames only after verifying the complete run.
set -euo pipefail
cd "$(dirname "$0")/.."
run="$(cat Saved/QA/PackageTest.txt)/Player/Saved/QA/Run"
"${PYTHON:-python3}" Tests/frames.py "$run"
mkdir -p Review
while read -r step name; do
    cp "$run/QA-$step.png" "Review/$name.png"
done <<'FRAMES'
05 Basa
06 Climb
08 Bautista
10 Andersen
11 Apron
22 Night
14 Channel
15 Reef
35 Lagoon
36 Harbour
23 Radar
27 Chart
17 Evidence
29 Hangar
FRAMES
