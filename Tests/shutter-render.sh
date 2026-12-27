#!/bin/bash
set -euo pipefail
exec bash "$(dirname "$0")/planning-render.sh" --check-shutter "$@"
