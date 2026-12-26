#!/bin/bash
# Isolated hangar and exhibit interaction pass. Uses real stages and a private watch.
set -euo pipefail
cd "$(dirname "$0")/.."
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) echo 'Usage: Tests/gallery-render.sh [--uhd]' >&2; exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
log="Saved/QA/gallery-$width.log"
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game -WatchGalleryQA -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput >"$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material|Missing flight surface' "$log"; then exit 1; fi
grep 'Gallery check completed with 34 frames and zero exposures' "$log"
id="$(cat Saved/QA/GalleryRun.txt)"
[[ "$id" =~ ^[a-fA-F0-9]{32}$ ]]
run="Saved/QA/GalleryRun/$id"
test -d "$run"
test ! -e "$run/Failure.txt"
sed -nE 's/^.*Gallery (QA-[0-9]{2} [a-z0-9-]+).*$/\1/p' "$log" > "$run/frames.txt"
"${PYTHON:-python3}" -B Tests/gallery-frames.py "$run" "$@"
