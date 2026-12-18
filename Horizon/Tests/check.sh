#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
mkdir -p Unreal/Intermediate/Checks
for suite in ReefWatchTests FullDay TheatreTests DebriefTests FlightlineTests; do
    xcrun clang++ -std=c++20 -fno-rtti -fno-exceptions -Wall -Wextra -Werror -O2 \
        "Tests/$suite.cpp" Unreal/Source/Horizon/Simulation/ReefWatch.cpp -o "Unreal/Intermediate/Checks/$suite"
    "Unreal/Intermediate/Checks/$suite"
done
python3 Tests/test_meshes.py
