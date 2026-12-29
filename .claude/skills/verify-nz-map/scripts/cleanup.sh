#!/usr/bin/env bash
# Stop the server this skill started on $VERIFY_PORT and remove its scratch state. Evidence in $VERIFY_OUT is kept.
set -uo pipefail
source "$(dirname "$0")/env.sh"
if [ -f "$STATE/pid" ]; then
  pid=$(cat "$STATE/pid")
  kill "$pid" 2>/dev/null   # launch.sh records vite's own pid, so this is the server itself
  for _ in $(seq 1 10); do kill -0 "$pid" 2>/dev/null || break; sleep 0.3; done
fi
docker ps -q --filter "name=^verify-nz-map-drive-$PORT-" | xargs -r docker rm -f >/dev/null
rm -rf "$STATE"
curl -fsS "$BASE_URL/verify-run.txt" >/dev/null 2>&1 && echo "WARN: something still answers on $PORT (not ours to kill)" || echo "cleaned: port $PORT free, evidence kept in $OUT_ROOT"
