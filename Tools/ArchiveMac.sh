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
mkdir -p "$app/Contents/Helpers"
ditto --norsrc --noextattr Binaries/Generator/WatchWorld "$app/Contents/Helpers/WatchWorld"
codesign --verify --strict "$app/Contents/Helpers/WatchWorld"
cp ATTRIBUTION.md "$app/Contents/Resources/SceneryCredits.md"
cp Binaries/Generator/work/ThirdParty.txt "$app/Contents/Resources/WatchWorldNotices.txt"
# Keep the radio credit linked from SceneryCredits readable outside the pak.
mkdir -p "$app/Contents/Resources/Content/Rules"
cp Content/Rules/Radio-Attribution.txt "$app/Contents/Resources/Content/Rules/"
# Use the game release in Finder. Retain Unreal's build number and bundle ID.
version="$(sed -n 's/^ProjectVersion=//p' Config/DefaultGame.ini)"
[[ "$version" =~ ^[0-9]+[.][0-9]+[.][0-9]+$ ]]
/usr/bin/plutil -replace CFBundleShortVersionString -string "$version" "$app/Contents/Info.plist"
test "$(/usr/bin/plutil -extract CFBundleShortVersionString raw "$app/Contents/Info.plist")" = "$version"
# Pair the Retina backing surface with bAllowHighDPIInGameMode in DefaultEngine.ini.
/usr/bin/plutil -replace NSHighResolutionCapable -bool true "$app/Contents/Info.plist"
test "$(/usr/bin/plutil -extract NSHighResolutionCapable raw "$app/Contents/Info.plist")" = true
codesign --force --sign - --timestamp=none "$app"
codesign --verify --deep --strict "$app"
ditto -c -k --keepParent --norsrc "$app" "$stage/Watchfloor Native Mac.zip"
mv "$stage/Watchfloor Native Mac.zip" "$PWD/dist/Watchfloor Native Mac.zip"
printf '%s\n' "$app" > Saved/QA/LocalApp.txt
printf 'Verified standalone build at %s\n' "$app"
