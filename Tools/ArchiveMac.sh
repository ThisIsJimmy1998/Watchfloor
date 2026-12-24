#!/bin/bash
# The Desktop can attach FinderInfo to application bundles. Sign in a private,
# non-synced directory and preserve the resulting bundle inside the zip.
set -euo pipefail
cd "$(dirname "$0")/.."
built="$PWD/dist/Mac/Watchfloor-Mac-Shipping.app"
test -x "$built/Contents/MacOS/Watchfloor-Mac-Shipping"
stage="$(mktemp -d /private/tmp/WatchfloorNative.XXXXXXXX)"
app="$stage/Watchfloor Native.app"
ditto --norsrc --noextattr "$built" "$app"
cp ATTRIBUTION.md "$app/Contents/Resources/SceneryCredits.md"
codesign --force --sign - --timestamp=none "$app"
codesign --verify --deep --strict "$app"
ditto -c -k --keepParent --norsrc "$app" "$stage/Watchfloor Native Mac.zip"
mv "$stage/Watchfloor Native Mac.zip" "$PWD/dist/Watchfloor Native Mac.zip"
printf '%s\n' "$app" > Saved/QA/LocalApp.txt
printf 'Verified standalone build at %s\n' "$app"
