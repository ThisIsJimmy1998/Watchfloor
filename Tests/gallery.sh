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
42 Farmland
46 Parcels
48 BasaRamp
08 Bautista
50 Terminal
43 Departure
10 Andersen
11 Apron
52 Terrace
44 Shore
45 Cliffs
22 Night
14 Channel
15 Reef
34 FlightLine
35 Lagoon
36 Harbour
23 Radar
27 Chart
02 Requirements
03 Tasking
16 Capture
17 Evidence
29 Hangar
FRAMES
# These clear-sky views use a QA-only camera. Keep them out of the player gallery.
mkdir -p Review/Overviews
cp "$run/QA-49.png" Review/Overviews/Basa.png
cp "$run/QA-51.png" Review/Overviews/Bautista.png
cp "$run/QA-53.png" Review/Overviews/Andersen.png
