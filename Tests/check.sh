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
if ! git cat-file -e '4242bba:frontend/tests/fixtures/world-42.json' 2>/dev/null; then
    echo "The direct regression comparison needs the original Git history through 4242bba." >&2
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
"${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
    Tests/SimTests.cpp -framework JavaScriptCore -o "$qa/SimTests"
"$qa/SimTests" "$qa/Standard42.json" "$qa/Heavy14.json"

for check in FixGestureTests OutbriefFileTests RunwaySignTests MapWeatherTests WeatherStageTests ChartProjectionTests ChartLightTests ChartDetailTests NavigationLightTests TrackSelectionTests SteeringTests StandShadeTests; do
    "${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
        -ISource/Watchfloor "Tests/$check.cpp" -o "$qa/$check"
done
"$qa/FixGestureTests"
"$qa/RunwaySignTests"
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
node Tests/cue-projection.mjs
node Tests/cue-projection.mjs --generated
node Tests/chart-instrument.mjs "$qa/Standard42.json" "$qa/Heavy14.json"

"${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror \
    Tests/FrameStrip.cpp Source/Watchfloor/FrameStrip.cpp \
    -framework CoreFoundation -framework CoreGraphics -framework CoreText -o "$qa/FrameStrip"
"$qa/FrameStrip"
