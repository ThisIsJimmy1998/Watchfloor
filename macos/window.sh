#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p work/Watchfloor.iconset
swiftc -parse-as-library -module-cache-path work/swiftcache -target arm64-apple-macos14.0 -O macos/Watchfloor.swift -o work/Watchfloor
swift -module-cache-path work/swiftcache macos/Icon.swift
iconutil --convert icns work/Watchfloor.iconset -o work/Watchfloor.icns
