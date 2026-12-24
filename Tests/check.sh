#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p Saved/QA
for test in SimTests FlightContinuity; do
    "${CXX:-clang++}" -std=c++20 -O2 -Wall -Wextra -Wpedantic -Werror -fno-exceptions -fno-rtti "Tests/$test.cpp" Source/Watchfloor/Simulation/WatchSim.cpp -o "Saved/QA/$test"
    "Saved/QA/$test"
done
