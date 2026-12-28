#!/bin/bash
# Headless deterministic checks. Build WatchWorld with Tools/Generator/build.sh first.
# No Unreal installation, browser, network connection or display is needed.
set -euo pipefail
cd "$(dirname "$0")/.."
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
generator="$PWD/Binaries/Generator/WatchWorld"
python="$PWD/Binaries/Generator/work/venv/bin/python"
if [[ ! -x "$generator" || ! -x "$python" ]]; then
    echo "Run Tools/Generator/build.sh before testing the packaged generator." >&2
    exit 1
fi
if ! git cat-file -e '4242bba:frontend/tests/fixtures/world-42.json' 2>/dev/null ||
   ! git cat-file -e '98f2c95:frontend/src/blue-sight.js' 2>/dev/null; then
    echo "The direct regression comparisons need the original 4242bba and 98f2c95 revisions." >&2
    exit 1
fi

# Check the actual runtime paths. Unreal's own UCanvas is used by the native HUD.
if grep -nEi 'webgl|webbrowser|webview|three\.js|document\.createElement|HTMLCanvasElement' \
    Watchfloor.uproject Config/*.ini Source/Watchfloor/*.Build.cs Content/Rules/watch.js; then
    echo 'A browser rendering dependency appeared in the native player.' >&2
    exit 1
fi
node --test Rules/Engine/test/*.test.mjs

# Includes out-of-window orbital element rejection and invalid argument handling.
"$python" Tools/Generator/verify.py
# Verify the active release cache independently of pytest's frozen orbital fixture.
"$python" -B Rules/Generator/scripts/verify_display_orbits.py

mkdir -p Saved/QA
qa="$PWD/Saved/QA"
"$generator" --seed 42 --load standard --output "$qa/Standard42.json"
"$generator" --seed 14 --load heavy --output "$qa/Heavy14.json"
node Tests/intercept-replay.mjs "$qa/Standard42.json"
# Exercise the packaged watch with scripted model replies. No key or network.
node Rules/Engine/test/agent-day.mjs "$qa/Standard42.json" "$qa/Heavy14.json"
node Rules/Engine/test/command-day.mjs "$qa/Standard42.json" "$qa/Heavy14.json"
node Rules/Engine/test/command-effects.mjs
node Rules/Engine/test/command-variation.mjs "$qa/Standard42.json" "$qa/Heavy14.json"
for check in RecentDrawTests FeedAssignmentsTests; do
    "${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
        -ISource/Watchfloor "Tests/$check.cpp" -o "$qa/$check"
    "$qa/$check"
done
node Tests/mission-sequence.mjs
"${CXX:-clang++}" -std=c++20 -fobjc-arc -framework Foundation \
    Tests/CellClientTests.mm -o "$qa/CellClientTests"
"$qa/CellClientTests"
"$python" -B Tests/pir-draw.py

"${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
    Tests/SimTests.cpp -framework JavaScriptCore -o "$qa/SimTests"
"$qa/SimTests" "$qa/Standard42.json" "$qa/Heavy14.json"

for check in FixGestureTests OutbriefFileTests RunwaySignTests LaunchLineTests MapWeatherTests WeatherStageTests ChartProjectionTests ChartLightTests ChartDetailTests NavigationLightTests TrackSelectionTests SteeringTests StandShadeTests; do
    "${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
        -ISource/Watchfloor "Tests/$check.cpp" -o "$qa/$check"
done
"$qa/FixGestureTests"
"$qa/RunwaySignTests"
"$qa/LaunchLineTests"
"$qa/MapWeatherTests"
"$qa/WeatherStageTests"
"$qa/ChartProjectionTests"
"$qa/ChartLightTests"
"$qa/ChartDetailTests"
"$qa/NavigationLightTests"
"$qa/TrackSelectionTests"
"$qa/SteeringTests"
"$qa/StandShadeTests"
scratch="$(mktemp -d "$qa/History.XXXXXXXX")"
"$qa/OutbriefFileTests" "$scratch/Fresh"
rmdir "$scratch"
"${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
    Tests/ChartAircraftTests.cpp Source/Watchfloor/ChartAircraft.cpp \
    -framework CoreGraphics -framework CoreFoundation -o "$qa/ChartAircraftTests"
"$qa/ChartAircraftTests"
"${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
    -ISource/Watchfloor Tests/FieldTrackTests.cpp -lz -o "$qa/FieldTrackTests"
"$qa/FieldTrackTests" Content/Art/Relief/Basa.wft
"$python" -B Tests/validate_basa.py --source-colour
for check in inland turnouts terrace stand_equipment; do
    "$python" -B "Tests/validate_$check.py"
done
node Tests/yard-vehicle.mjs

# Exercise production steering, airborne weather, traffic and the launch
# camera on both historical data and a fresh native watch.
node Tests/flight-controls.mjs "$qa/Standard42.json"
node Tests/stand-support.mjs "$qa/Standard42.json"
node Tests/peer-taxi.mjs "$qa/Standard42.json"
node Tests/aborted-flight.mjs "$qa/Standard42.json"
node Tests/traffic.mjs
node Tests/traffic.mjs --bundle --generated
for check in air-weather ground-track; do
    node "Tests/$check.mjs"
    node "Tests/$check.mjs" --generated
done
# The packet comparison scans all numbered files. Give it only the two
# intended watches, then fill out the other four heavy free-look cases.
flights="$(mktemp -d "$qa/Flight.XXXXXXXX")"
trap 'rm -rf "$flights"' EXIT
ln -s "$qa/Standard42.json" "$flights/42.json"
node Tests/field-motion.mjs "$flights"
"$generator" --seed 12 --load heavy --output "$flights/12.json"
node Tests/field-packets.mjs "$flights"
for seed in 61 38 60 76; do
    "$generator" --seed "$seed" --load heavy --output "$flights/$seed.json"
done
node Tests/free-mask.mjs "$flights"

# Replaying the original offline mesh authoring tools also requires the
# legacy checkout's local dependencies. Never install them during QA.
if [[ -d ../Watchfloor/node_modules/three ]]; then
    node Tests/afterburners.mjs ../Watchfloor
    node Tests/airframes.mjs ../Watchfloor "$flights"
else
    echo "Optional airframe rebake and nozzle checks skipped (legacy Three.js dependency absent)."
fi
node Tests/cue-projection.mjs
node Tests/cue-projection.mjs --generated
node Tests/chart-instrument.mjs "$qa/Standard42.json" "$qa/Heavy14.json"

"${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
    Tests/FrameStrip.cpp Source/Watchfloor/FrameStrip.cpp \
    -framework CoreFoundation -framework CoreGraphics -framework CoreText -o "$qa/FrameStrip"
"$qa/FrameStrip"
