#!/bin/bash
# Unpack the actual player archive and exercise a watch without the editor.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p Saved/QA
root="$(mktemp -d /private/tmp/WatchfloorShipping.XXXXXXXX)"
ditto -xk "dist/Watchfloor Native Mac.zip" "$root"
app="$root/Watchfloor Native.app"
codesign --verify --deep --strict "$app"
echo "$root" >Saved/QA/PackageTest.txt
"$app/Contents/MacOS/Watchfloor-Mac-Shipping" -WatchQA -RenderOffscreen -ResX=1600 -ResY=900 -windowed -NoSound -NoAnalytics -nosplash -unattended -userdir="$root/Player" >Saved/QA/shipping.log 2>&1
current="$(find "$root/Player" -name Current.txt -print -quit)"
if ! test -s "$current" || [[ -s "$root/Player/Saved/QA/Run/Failure.txt" ]]; then
    find "$root/Player" \( -name Failure.txt -o -name GeneratorFailure.txt \) -exec cat {} \;
    exit 1
fi
run="$(dirname "$current")"
slot="$run/$(cat "$current")"
for n in {1..41}; do
    frame="$(printf '%02d' "$n")"
    test -s "$run/QA-$frame.png"
done
test -s "$slot/Frame-0001.png"
test -s "$slot/Frame-0001.png.view"
test -s "$slot/Debrief.txt"
grep -q '"time":86400' "$slot/Watch.txt"
printf 'Verified the standalone archive. Review frames at %s\n' "$run"
