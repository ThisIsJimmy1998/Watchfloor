#!/usr/bin/env bash
# Refresh the satellite element sets if they are more than a week old. Safe to run daily: it does nothing
# until the stored sets are seven days old, and never replaces good data with a bad download.
#   deploy/update_orbits.sh            # weekly refresh (use from cron; see deploy/orbit-update.cron)
#   deploy/update_orbits.sh --force    # refresh now
set -euo pipefail
cd "$(dirname "$0")/.."
PY=${PY:-.venv/bin/python}
mkdir -p runs
if [ "${1:-}" = "--force" ]; then
  "$PY" -m watchfloor.orbits update --force
else
  "$PY" -m watchfloor.orbits update --if-older-than 7
fi
