#!/bin/bash
# Run real player input and render tests against the signed, packaged game.
# Each invocation unpacks one archive and uses a private save root.
set -euo pipefail
cd "$(dirname "$0")/.."
export PYTHON="${PYTHON:-python3}"
"$PYTHON" -c 'import numpy, PIL'
suffix=
if [[ "${1:-}" == --uhd ]]; then suffix=4K; shift; fi
if (( $# == 0 )); then
    set -- traffic blue sensor map planning gallery beam clock night track retask footprint feed-orders transition
    if [[ -z "$suffix" ]]; then set -- "$@" radio radio-hd menu; fi
fi
for suite in "$@"; do
    case "$suite" in
        traffic|blue|sensor|transition|map|gallery|planning|beam|clock|night|track|retask|footprint|feed-orders) ;;
        radio|radio-hd|menu|track-narrow|track-handheld)
            if [[ -n "$suffix" ]]; then echo "$suite has a fixed resolution" >&2; exit 2; fi ;;
        *) echo "Unknown suite $suite" >&2; exit 2 ;;
    esac
done
mkdir -p Saved/QA
root="$(mktemp -d /private/tmp/WatchfloorSuites.XXXXXXXX)"
archive="${WATCHFLOOR_ARCHIVE:-dist/Watchfloor Native Mac.zip}"
ditto -xk "$archive" "$root"
app="$root/Watchfloor Native.app"
codesign --verify --deep --strict "$app"
qa="$root/Player/Saved/QA"
printf '%s\n' "$root" > "Saved/QA/ShippingSuites$suffix.txt"
shasum -a 256 "$archive" > "$root/archive.sha256"
echo "Packaged player test files in $root"
run_suite() {
    local name="$1" type="$2" width="$3" height="$4" id run
    shift 4
    local prior store="$type"
    local flags=("-Watch${type}QA")
    case "$name" in
        night|night-base)
            store=Transition
            flags=(-WatchTransitionQA -WatchNightQA)
            if [[ "$name" == night-base ]]; then flags+=(-WatchLightsFallback); fi ;;
        clock|retask) store=Transition; flags+=(-WatchTransitionQA) ;;
        feed-orders) store=Orders; flags=(-WatchFeedOrdersQA) ;;
    esac
    if [[ "$type" == Planning ]]; then store=Plan; fi
    prior="$(cat "$qa/${store}Run.txt" 2>/dev/null || true)"
    echo "$(date -u '+%F %T UTC')  $name  ${width}x${height}" | tee -a "$root/progress.log"
    "$app/Contents/MacOS/Watchfloor-Mac-Shipping" "${flags[@]}" -RenderOffscreen \
        -ResX="$width" -ResY="$height" -ForceRes -windowed -NoAnalytics -NoSound \
        -nosplash -unattended -userdir="$root/Player" >"$root/$name-$width.log" 2>&1 || {
        tail -15 "$root/$name-$width.log" >&2
        find "$root/Player" \( -name Failure.txt -o -name GeneratorFailure.txt \) -exec cat {} \;
        return 1
    }
    id="$(cat "$qa/${store}Run.txt")"
    [[ "$id" =~ ^[A-Fa-f0-9]{32}$ && "$id" != "$prior" ]]
    run="$qa/${store}Run/$id"
    test -d "$run"
    printf '%s\n' "$run" >"$root/$name-$width.path"
    if [[ -e "$run/Failure.txt" ]]; then cat "$run/Failure.txt"; return 1; fi
    if [[ "$name" = gallery ]]; then set -- "$@" --shipping; fi
    local verify="$name"
    if [[ "$name" == night-base ]]; then verify=night; set -- "$@" --expect fallback; fi
    if [[ "$name" == night ]]; then set -- "$@" --before "$(cat "$root/night-base-$width.path")"; fi
    "$PYTHON" -B "Tests/$verify-frames.py" "$run" "$@" > "$root/$name-$width.check" 2>&1 || {
        tail -18 "$root/$name-$width.check" >&2
        return 1
    }
    if [[ "$name" == footprint ]]; then
        "$PYTHON" -B Tests/reef-dome.py "$run" | tee -a "$root/progress.log"
    fi
    if [[ "$name" == traffic ]]; then
        "$PYTHON" -B Tests/afterburner-frames.py "$run" "$@" | tee -a "$root/progress.log"
    fi
    tail -1 "$root/$name-$width.check" | tee -a "$root/progress.log"
}
for suite in "$@"; do
    case "$suite" in
        night)
            if [[ -n "$suffix" ]]; then
                run_suite night-base Night 3840 2160 --uhd
                run_suite night Night 3840 2160 --uhd
            else
                run_suite night-base Night 1600 900
                run_suite night Night 1600 900
            fi ;;
        track-narrow) run_suite track Track 1440 900 --narrow ;;
        track-handheld) run_suite track Track 1280 800 --handheld ;;
        radio) run_suite radio Radio 960 540 ;;
        radio-hd) run_suite radio Radio 1600 900 --hd ;;
        menu) run_suite menu Menu 1600 900 ;;
        *)
            type="$(printf '%s' "$suite" | awk '{print toupper(substr($0,1,1)) substr($0,2)}')"
            if [[ -n "$suffix" ]]; then run_suite "$suite" "$type" 3840 2160 --uhd
            else run_suite "$suite" "$type" 1600 900; fi ;;
    esac
done
if [[ -s "$root/transition-1600.path" && -s "$qa/MapRun.txt" ]]; then
    transition="$(basename "$(cat "$root/transition-1600.path")")"
    WATCHFLOOR_TEST_QA="$qa" node Tests/save-history.mjs "$transition" > "$root/history.log"
    tail -1 "$root/history.log" | tee -a "$root/progress.log"
fi
echo "Passed $* in the standalone app" | tee -a "$root/progress.log"
