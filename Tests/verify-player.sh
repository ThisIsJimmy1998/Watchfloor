#!/bin/bash
# Exercise the current Mac editor build with separate test profiles.
# Run sequentially so the tests do not contend for Metal resources.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHON="${PYTHON:-python3}"
"$PYTHON" -c 'import numpy, PIL'
mkdir -p Saved/QA
out="$(mktemp -d Saved/QA/PlayerCheck.XXXXXXXX)"
echo "$out" > Saved/QA/LatestPlayerCheck.txt
echo "Run logs: $out"
run_step() {
    local name="$1"
    shift
    local start=$SECONDS
    printf '%s  %s\n' "$(date -u '+%F %T UTC')" "$name" | tee -a "$out/progress.log"
    if "$@" >"$out/$name.log" 2>&1; then
        printf '%s passed in %d s\n' "$name" "$((SECONDS-start))" | tee -a "$out/progress.log"
        tail -n 2 "$out/$name.log"
    else
        printf '%s failed after %d s\n' "$name" "$((SECONDS-start))" | tee -a "$out/progress.log" >&2
        tail -n 16 "$out/$name.log" >&2
        return 1
    fi
}
if (( $# == 0 )); then set -- map blue menu traffic radio contact sensor track night clock retask feed-orders footprint transition library planning gallery beam watch; fi
for pass in "$@"; do
    case "$pass" in
        map|blue|traffic|contact|sensor|track|night|clock|retask|feed-orders|transition|library|planning|gallery|beam)
            run_step "$pass" "Tests/$pass-render.sh" ;;
        footprint)
            run_step footprint Tests/footprint-render.sh
            run_step footprint-narrow Tests/footprint-render.sh --narrow ;;
        radio)
            run_step radio Tests/radio-render.sh
            run_step radio-hd Tests/radio-render.sh --hd ;;
        menu)
            run_step menu Tests/menu-check.sh ;;
        watch)
            run_step variants Tests/render.sh --variants
            run_step frames "$PYTHON" -B Tests/frames.py --variants Saved/QA/Run
            run_step scenes "$PYTHON" -B Tests/pir_smoke.py Saved/QA/Run --output "$out/signatures.json"
            run_step faults "$PYTHON" -B Tests/pir_negative.py Saved/QA/Run ;;
        *)
            echo "Unknown check $pass. Choose map, blue, menu, traffic, radio, contact, sensor, track, night, clock, retask, feed-orders, footprint, transition, library, planning, gallery, beam or watch." >&2
            exit 2 ;;
    esac
done
