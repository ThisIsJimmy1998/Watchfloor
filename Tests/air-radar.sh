#!/bin/bash
# Check two delivered radar exposures, the live aircraft fleet, or Yulin terrain.
set -euo pipefail
cd "$(dirname "$0")/.."
width=1600; height=900
suite=air-radar
flags=(-WatchRadarQA)
verified='Radar footprint verified, two delivered exposures and no reports'
for option in "$@"; do
    case "$option" in
        --uhd) width=3840; height=2160 ;;
        --narrow) width=1440; height=900 ;;
        --retina) width=3456; height=2168 ;;
        --alignment|--yulin-only)
            suite=alignment
            flags=(-WatchAlignmentQA)
            verified='Airborne alignment verified, 12 live frames'
            if [[ "$option" == --yulin-only ]]; then
                flags+=(-WatchYulinOnly)
                verified='Airborne alignment verified, 1 live frames'
            fi ;;
        *) echo 'Usage: Tests/air-radar.sh [--alignment | --yulin-only] [--uhd | --narrow | --retina]' >&2; exit 2 ;;
    esac
done
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/$suite-$width.log"
prior="$(cat Saved/QA/FootprintRun.txt 2>/dev/null || true)"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchFootprintQA "${flags[@]}" -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
grep "$verified" "$log"
id="$(cat Saved/QA/FootprintRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ && "$id" != "$prior" ]]
run="Saved/QA/FootprintRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
echo "$run"
check=("Tests/$suite-frames.py" "$run")
if [[ ${#flags[@]} -gt 1 ]]; then check+=(--yulin-only); fi
"${PYTHON:-python3}" -B "${check[@]}"
