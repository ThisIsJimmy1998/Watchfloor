#!/bin/bash
# Unpack the actual player archive and exercise a watch without the editor.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p Saved/QA
width=1600; height=900; label=PackageTest; last=53
for option in "$@"; do
    case "$option" in
        --uhd) width=3840; height=2160; label=PackageTest4K ;;
        --variants) last=97 ;;
        *) echo 'Usage: Tests/shipping.sh [--uhd] [--variants]' >&2; exit 2 ;;
    esac
done
set --
if ((last>53)); then set -- -WatchVariants; fi
root="$(mktemp -d /private/tmp/WatchfloorShipping.XXXXXXXX)"
ditto -xk "${WATCHFLOOR_ARCHIVE:-dist/Watchfloor Native Mac.zip}" "$root"
app="$root/Watchfloor Native.app"
codesign --verify --deep --strict "$app"
echo "$root" >"Saved/QA/$label.txt"
"$app/Contents/MacOS/Watchfloor-Mac-Shipping" -WatchQA "$@" -RenderOffscreen -ResX="$width" -ResY="$height" -ForceRes -windowed -NoSound -NoAnalytics -nosplash -unattended -userdir="$root/Player" >"Saved/QA/$label.log" 2>&1
current="$(find "$root/Player" -name Current.txt -print -quit)"
if ! test -s "$current" || [[ -s "$root/Player/Saved/QA/Run/Failure.txt" ]]; then
    find "$root/Player" \( -name Failure.txt -o -name GeneratorFailure.txt \) -exec cat {} \;
    exit 1
fi
run="$(dirname "$current")"
slot="$run/$(cat "$current")"
test ! -s "$run/Failure.txt"
for ((n=1;n<=last;n++)); do
    frame="$(printf '%02d' "$n")"
    test -s "$run/QA-$frame.png"
    if ((n>53)); then test -s "$run/QA-$frame.json"; fi
done
test -s "$slot/Frame-0001.png"
test -s "$slot/Frame-0001.png.view"
test -s "$slot/Debrief.txt"
grep -q '"time":86400' "$slot/Watch.txt"
printf 'Verified the standalone archive. Review frames at %s\n' "$run"
