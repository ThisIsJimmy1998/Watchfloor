#!/bin/bash
# Match pavement and light sampling across the occlusion control pair.
# Use fresh editor save roots. Never touch the operator's current exercise.
set -euo pipefail
cd "$(dirname "$0")/.."
case "${1:-}" in
    blue) mode=Blue ;;
    traffic) mode=Traffic ;;
    *) echo 'Usage: Tests/ramp-pair.sh blue|traffic [--uhd]' >&2; exit 2 ;;
esac
suite="$1"
shift
case "$*" in
    '') width=1600; height=900 ;;
    --uhd) width=3840; height=2160 ;;
    *) exit 2 ;;
esac
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"
engine="${UE_ENGINE_DIR:-/Users/Shared/Epic Games/UE_5.9/Engine}"
mkdir -p Saved/QA
pointer="Saved/QA/${mode}Run.txt"
previous="$(cat "$pointer" 2>/dev/null || true)"
log="Saved/QA/$suite-ramp-control-$width.log"
# Optional inspection of the same paired run. The existing ramp check
# covers the visitor windows. Red flybys use the later, separate windows.
canopy=()
if [[ "$suite" = traffic && "${WATCHFLOOR_CANOPY:-0}" = 1 ]];then
    canopy=(-WatchCanopyBaselineQA)
fi
patrol=()
if [[ "$suite" = traffic && "${WATCHFLOOR_PATROL_LIGHTS:-0}" = 1 ]];then
    patrol=(-WatchPatrolBaselineQA)
fi
"$engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor" "$PWD/Watchfloor.uproject" \
    -game "-Watch${mode}QA" -WatchRampBaselineQA ${canopy[@]+"${canopy[@]}"} ${patrol[@]+"${patrol[@]}"} -RenderOffscreen \
    -ResX="$width" -ResY="$height" -ForceRes -windowed \
    -NoAnalytics -NoSound -nosplash -nop4 -unattended -stdout -FullStdOutLogOutput > "$log" 2>&1
if grep -E 'Error:|Ensure condition failed|Failed to compile Material' "$log"; then exit 1; fi
before="$(cat "$pointer")"
[[ "$before" =~ ^[a-fA-F0-9]{32}$ && "$before" != "$previous" ]]
folder="Saved/QA/${mode}Run"
test -d "$folder/$before"
test ! -e "$folder/$before/Failure.txt"
echo "Paired $mode reference $folder/$before"
bash "Tests/$suite-render.sh" "$@"
after="$(cat "$pointer")"
[[ "$after" =~ ^[a-fA-F0-9]{32}$ && "$after" != "$before" && "$after" != "$previous" ]]
printf '%s\n' "$folder/$before" > "Saved/QA/${mode}RampControl.txt"
set -- "$folder/$before" "$folder/$after" --graded
if [[ -n "${WATCHFLOOR_RAMP_REFERENCE:-}" ]]; then
    set -- "$@" --legacy-poses "$WATCHFLOOR_RAMP_REFERENCE"
fi
"${PYTHON:-python3}" -B Tests/ramp-frames.py "$@"

if [[ ${#canopy[@]} -gt 0 ]]; then
    "${PYTHON:-python3}" -B Tests/canopy-frames.py "$folder/$before" "$folder/$after"
fi
if [[ ${#patrol[@]} -gt 0 ]]; then
    "${PYTHON:-python3}" -B Tests/patrol-frames.py "$folder/$before" "$folder/$after"
fi
