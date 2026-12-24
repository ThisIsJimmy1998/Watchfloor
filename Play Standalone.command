#!/bin/bash
# Keep the signed .app outside synced Desktop folders that add Finder metadata.
set -euo pipefail
cd "$(dirname "$0")"
archive="$PWD/dist/Watchfloor Native Mac.zip"
if [[ ! -f "$archive" ]]; then
    echo "No packaged game here yet. Run Package Mac.command first or use Play Watchfloor.command for the editor build."
    exit 1
fi
temp="${TMPDIR:-$(getconf DARWIN_USER_TEMP_DIR)}"
fingerprint="$(shasum -a 256 "$archive" | cut -d ' ' -f 1)"
root="${temp%/}/Watchfloor-$fingerprint"
app="$root/Watchfloor Native.app"
if [[ ! -d "$app" ]]; then
    work="$(mktemp -d "${temp%/}/WatchfloorExtract.XXXXXXXX")"
    ditto -xk "$archive" "$work"
    codesign --verify --deep --strict "$work/Watchfloor Native.app"
    if mkdir -m 700 "$root" 2>/dev/null; then
        mv "$work/Watchfloor Native.app" "$app"
    else
        # If another launch has just run, this independent copy is ready too.
        app="$work/Watchfloor Native.app"
    fi
fi
codesign --verify --deep --strict "$app"
if [[ "${1:-}" == "--verify-only" ]]; then
    echo "Verified $app"
    exit 0
fi
open "$app"
