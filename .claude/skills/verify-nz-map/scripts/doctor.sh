#!/usr/bin/env bash
# Read-only: is the instance on $VERIFY_PORT ours, current and worth driving? Exit 0 = yes.
set -uo pipefail
source "$(dirname "$0")/env.sh"
fail() { echo "DOCTOR FAIL: $*"; exit 1; }
[ -f "$STATE/pid" ] || fail "no launch state in $STATE (run launch.sh)"
pid=$(cat "$STATE/pid"); kill -0 "$pid" 2>/dev/null || fail "pid $pid not running"
served=$(curl -fsS "$BASE_URL/verify-run.txt" 2>/dev/null) || fail "$BASE_URL not answering"
[ "${served%% *}" = "$(cat "$STATE/run_id")" ] || fail "port $PORT serves another run: $served"
head=$(git -C "$REPO_DIR" rev-parse --short HEAD)
[ "${served##* }" = "$head" ] || echo "WARN: built from ${served##* }, checkout is at $head (relaunch to test current code)"
html=$(curl -fsS "$BASE_URL/") || fail "index not served"
grep -q '<title>My New Zealand Travel Level</title>' <<<"$html" || fail "wrong page title"
asset=$(grep -o '/assets/index-[^"]*\.js' <<<"$html" | head -1); [ -n "$asset" ] || fail "no JS bundle in index"
curl -fsS "$BASE_URL$asset" | grep -q 'New Zealand Level' || fail "bundle $asset missing app code"
echo "DOCTOR OK: $BASE_URL pid=$pid run=${served}"
