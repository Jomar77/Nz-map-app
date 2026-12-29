#!/usr/bin/env bash
# Build the app into a scratch dir and serve it with `vite preview` on $VERIFY_PORT (default 5200).
# Usage: launch.sh            -> prints BASE_URL when the page and its JS bundle are served
set -euo pipefail
source "$(dirname "$0")/env.sh"
cd "$REPO_DIR"
if [ -f "$STATE/pid" ] && kill -0 "$(cat "$STATE/pid")" 2>/dev/null; then
  echo "already running: pid $(cat "$STATE/pid") on $BASE_URL (run cleanup.sh first)" >&2; exit 1
fi
mkdir -p "$STATE"
[ -d node_modules ] || npm ci
# Isolated build: never touches the repo's own dist/. Skips `npm test` (run it separately).
./node_modules/.bin/vite build --outDir "$STATE/dist" --emptyOutDir >"$STATE/build.log" 2>&1 || { tail -20 "$STATE/build.log"; exit 1; }
RUN_ID="nz-map-$(date +%s)-$$"
echo "$RUN_ID $(git rev-parse --short HEAD)" > "$STATE/dist/verify-run.txt"  # lets doctor.sh prove the port is ours
echo "$RUN_ID" > "$STATE/run_id"
nohup ./node_modules/.bin/vite preview --outDir "$STATE/dist" --host 127.0.0.1 --port "$PORT" --strictPort >"$STATE/server.log" 2>&1 &
echo $! > "$STATE/pid"
for _ in $(seq 1 40); do
  if curl -fsS "$BASE_URL/verify-run.txt" 2>/dev/null | grep -q "$RUN_ID"; then
    asset=$(curl -fsS "$BASE_URL/" | grep -o '/assets/index-[^"]*\.js' | head -1)
    curl -fsS "$BASE_URL$asset" | grep -q 'New Zealand Level' && { echo "ready: $BASE_URL (pid $(cat "$STATE/pid"))"; exit 0; }
  fi
  kill -0 "$(cat "$STATE/pid")" 2>/dev/null || { echo "server exited:"; cat "$STATE/server.log"; exit 1; }
  sleep 0.5
done
echo "not ready after 20s:"; cat "$STATE/server.log"; exit 1
