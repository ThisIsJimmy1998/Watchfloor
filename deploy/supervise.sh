#!/usr/bin/env bash
# Keep the app and the public tunnel alive (simple watchdog; no root, no systemd).
#   nohup deploy/supervise.sh > runs/supervise.log 2>&1 &
# The current public URL is always written to runs/public_url.txt.
# Only the instance on this PORT is touched, so several copies can run side by side.
cd "$(dirname "$0")/.."
[ -f .env ] && set -a && . ./.env && set +a
PY=${PY:-.venv/bin/python}; PORT=${PORT:-8501}; CF=${CLOUDFLARED:-cloudflared}
mkdir -p runs
start_app() {
  nohup "$PY" -m streamlit run watchfloor/app.py --server.port "$PORT" --server.address 0.0.0.0 \
        --server.headless true >> runs/streamlit.log 2>&1 &
}
start_tunnel() {
  : > runs/tunnel.log
  nohup "$CF" tunnel --no-autoupdate --url "http://127.0.0.1:$PORT" >> runs/tunnel.log 2>&1 &
}
while true; do
  if ! curl -fs -m 5 "http://127.0.0.1:$PORT/_stcore/health" >/dev/null; then
    echo "$(date -u +%FT%TZ) app on port $PORT down -> restarting"
    pkill -f "streamlit run watchfloor/app.py --server.port $PORT "; start_app; sleep 8
  fi
  if ! pgrep -f "cloudflared tunnel --no-autoupdate --url http://127.0.0.1:$PORT\$" >/dev/null; then
    echo "$(date -u +%FT%TZ) tunnel down -> restarting (URL will change)"; start_tunnel; sleep 10
  fi
  URL=$(grep -oE "https://[a-z0-9-]+\.trycloudflare\.com" runs/tunnel.log | head -1)
  [ -n "$URL" ] && [ "$URL" != "$(cat runs/public_url.txt 2>/dev/null)" ] && echo "$URL" > runs/public_url.txt \
     && echo "$(date -u +%FT%TZ) public URL $URL"
  sleep 30
done
