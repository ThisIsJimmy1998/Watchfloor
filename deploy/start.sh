#!/usr/bin/env bash
# Start the app and (optionally) a public Cloudflare quick tunnel.  Usage:
#   deploy/start.sh            # local only: http://localhost:$PORT (default 8501)
#   deploy/start.sh --public   # also prints a public https://*.trycloudflare.com URL
# Only the instance on this PORT is touched, so several copies can run side by side.
set -euo pipefail
cd "$(dirname "$0")/.."
[ -f .env ] && set -a && . ./.env && set +a
PY=${PY:-.venv/bin/python}
PORT=${PORT:-8501}
mkdir -p runs
pkill -f "streamlit run watchfloor/app.py --server.port $PORT " 2>/dev/null || true
nohup "$PY" -m streamlit run watchfloor/app.py --server.port "$PORT" --server.address 0.0.0.0 \
      --server.headless true > runs/streamlit.log 2>&1 &
UP=""
for i in $(seq 1 60); do
  # wait for the NEW process: the old one may still answer for a moment after it is told to stop
  if curl -fs -m 3 "http://127.0.0.1:$PORT/_stcore/health" >/dev/null && sleep 2 && \
     curl -fs -m 3 "http://127.0.0.1:$PORT/_stcore/health" >/dev/null; then UP=1; break; fi
  sleep 1
done
if [ -z "$UP" ]; then echo "App did NOT come up on port $PORT; see runs/streamlit.log" >&2; exit 1; fi
echo "App up: http://localhost:$PORT"
if [ "${1:-}" = "--public" ]; then
  CF=${CLOUDFLARED:-cloudflared}
  pkill -f "cloudflared tunnel --no-autoupdate --url http://127.0.0.1:$PORT\$" 2>/dev/null || true
  nohup "$CF" tunnel --no-autoupdate --url "http://127.0.0.1:$PORT" > runs/tunnel.log 2>&1 &
  for i in $(seq 1 40); do
    URL=$(grep -oE "https://[a-z0-9-]+\.trycloudflare\.com" runs/tunnel.log | head -1 || true)
    [ -n "$URL" ] && break; sleep 1
  done
  echo "${URL:-}" > runs/public_url.txt
  echo "Public URL: ${URL:-<not ready; see runs/tunnel.log>}"
fi
