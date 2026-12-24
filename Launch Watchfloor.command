#!/bin/bash
# Both Finder shortcuts start the same native renderer and the same save directory.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd -P)"
exec /bin/bash "$ROOT/Launch Unreal Camera.command"
