#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
install="${WATCHFLOOR_STAGE:-work}/install"
image="${1:-work/Watchfloor Mac.dmg}"
test -d "$install/Watchfloor.app"
test -L "$install/Applications"
test ! -e "$image"
codesign --verify --deep --strict "$install/Watchfloor.app"
hdiutil create -volname Watchfloor -srcfolder "$install" -format UDZO -o "$image"
hdiutil verify "$image"
