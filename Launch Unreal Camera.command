#!/bin/bash
# Double-click in Finder. Keep Terminal open while the Unreal renderer is in use.
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
export DEVELOPER_DIR="${DEVELOPER_DIR:-/Applications/Xcode.app/Contents/Developer}"

ROOT="$(cd "$(dirname "$0")" && pwd -P)"
cd "$ROOT"
UE="${UE_ROOT:-/Users/Shared/Epic Games/UE_5.9}"
BUILD="$UE/Engine/Build/BatchFiles/Mac/Build.sh"
EDITOR="$UE/Engine/Binaries/Mac/UnrealEditor.app/Contents/MacOS/UnrealEditor"
PROJECT="$ROOT/Unreal/WatchCamera.uproject"
EXCHANGE="$ROOT/Unreal/Saved/Exchange"
URL="http://127.0.0.1:8876"
SERVER_PID=""
CAMERA_PID=""
STAMP=""

fail() {
    echo "Launch failed. $*" >&2
    exit 1
}

cleanup() {
    trap - EXIT INT TERM HUP
    for pid in "$SERVER_PID" "$CAMERA_PID"; do
        if [[ -n "$pid" ]]; then kill -TERM "$pid" 2>/dev/null || true; fi
    done
    for pid in "$SERVER_PID" "$CAMERA_PID"; do
        [[ -n "$pid" ]] || continue
        for ((n=0; n<50; n++)); do
            kill -0 "$pid" 2>/dev/null || break
            sleep .1
        done
        if kill -0 "$pid" 2>/dev/null; then kill -KILL "$pid" 2>/dev/null || true; fi
        wait "$pid" 2>/dev/null || true
    done
    if [[ -n "$STAMP" ]]; then unlink "$STAMP" 2>/dev/null || true; fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM HUP

[[ -x "$BUILD" && -x "$EDITOR" ]] || fail "Install Unreal Engine 5.9 or set UE_ROOT. See Unreal/README.md."
[[ -f "$PROJECT" ]] || fail "Cannot find $PROJECT"
[[ -d "$DEVELOPER_DIR" ]] || fail "Install Xcode or set DEVELOPER_DIR."
if curl --noproxy '*' -s --max-time 2 "$URL/api/unreal/ready" >/dev/null; then
    # A different branch or an installed copy can have the same heartbeat.
    # Only reuse the running source player when this exact bundle is served.
    if [[ -f "$EXCHANGE/ready.txt" ]] && grep -qx 'WatchCamera/2' "$EXCHANGE/ready.txt" &&
       [[ -n "$(find "$EXCHANGE/ready.txt" -mmin -1 -print)" ]] &&
       curl --noproxy '*' -fs --max-time 2 "$URL/api/unreal/ready" | grep -q '"ready":true,"presentation":2}' &&
       curl --noproxy '*' -fs --max-time 5 "$URL/continuous.js" | cmp -s - "$ROOT/watchfloor/web/continuous.js"; then
        echo "Watchfloor is already running at $URL/"
        if [[ "${WATCHFLOOR_OPEN:-1}" == "1" ]]; then open "$URL/"; fi
        exit 0
    fi
    fail "Port 8876 is already serving an application. Stop that instance first."
fi

# Prefer a working local environment. Never modify the sibling checkout.
PY=""
for candidate in "$ROOT/.venv/bin/python" "$ROOT/../Watchfloor/.venv/bin/python"; do
    if [[ -x "$candidate" ]] && "$candidate" -c 'import watchfloor.unreal_feed' 2>/dev/null; then
        PY="$candidate"
        break
    fi
done
if [[ -z "$PY" ]]; then
    PY="$ROOT/.venv/bin/python"
    if [[ ! -x "$PY" ]]; then
        for cmd in python3.13 python3.12 python3.11 python3.10 python3; do
            if command -v "$cmd" >/dev/null && "$cmd" -c 'import sys; sys.exit(sys.version_info < (3,10))'; then
                echo "Creating a local Python environment..."
                "$cmd" -m venv "$ROOT/.venv"
                break
            fi
        done
    fi
    [[ -x "$PY" ]] || fail "Install Python 3.10 or newer."
    echo "Installing Watchfloor dependencies..."
    "$PY" -m pip install -r "$ROOT/requirements.txt"
    "$PY" -c 'import watchfloor.unreal_feed'
fi

# A fresh checkout or stale web bundle must never re-enable browser rendering.
command -v npm >/dev/null || fail "Install Node and npm. See Unreal/README.md."
if [[ ! -x node_modules/.bin/esbuild || ! -d node_modules/acorn ]]; then npm ci; fi
npm run build

echo "Building WatchCameraEditor for Mac..."
cd "$ROOT/Unreal"
"$BUILD" WatchCameraEditor Mac Development -Project="$PROJECT" -NoHotReloadFromIDE -MaxParallelActions=4
mkdir -p "$EXCHANGE" "$ROOT/Unreal/Saved/Logs"
cd "$ROOT"
"$PY" -m watchfloor.unreal_feed --port 8876 --data-dir "${WATCHFLOOR_DATA_DIR:-$ROOT/runs/continuous}" --exchange "$EXCHANGE" &
SERVER_PID=$!
cd "$ROOT/Unreal"
STAMP="$(mktemp "$EXCHANGE/.launch.XXXXXXXX")"
"$EDITOR" "$PROJECT" -game "-EarthAssets=$ROOT/watchfloor/web/assets" -RenderOffscreen -windowed -ResX=160 -ResY=90 \
    -nosplash -unattended -nosound -nosync -nop4 -NoCrashDialog -NoAnalytics \
    -abslog="$ROOT/Unreal/Saved/Logs/WatchCamera.log" &
CAMERA_PID=$!

echo "Waiting for the camera. The first launch may compile shaders."
deadline=$((SECONDS + 600))
while true; do
    kill -0 "$SERVER_PID" 2>/dev/null || fail "The local server exited. Check Terminal above."
    kill -0 "$CAMERA_PID" 2>/dev/null || fail "Unreal exited. See Unreal/Saved/Logs/WatchCamera.log."
    if [[ "$EXCHANGE/ready.txt" -nt "$STAMP" ]] &&
       curl --noproxy '*' -fs --max-time 2 "$URL/api/unreal/ready" | grep -q '"ready":true'; then
        break
    fi
    (( SECONDS < deadline )) || fail "Camera startup timed out. See Unreal/Saved/Logs/WatchCamera.log."
    sleep 1
done

echo "Watchfloor is ready at $URL/"
echo "Keep this Terminal window open. Press Control-C to stop both processes."
if [[ "${WATCHFLOOR_OPEN:-1}" == "1" ]]; then open "$URL/"; fi
while kill -0 "$SERVER_PID" 2>/dev/null && kill -0 "$CAMERA_PID" 2>/dev/null; do
    sleep 1
done
fail "A camera or server process exited. See the output above and Unreal/Saved/Logs/WatchCamera.log."
