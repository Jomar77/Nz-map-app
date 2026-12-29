# Shared settings for the verify-nz-map helpers. Sourced, not run.
SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO_DIR="$(cd "$SKILL_DIR/../../.." && pwd)"
PORT="${VERIFY_PORT:-5200}"
STATE="${VERIFY_STATE:-/tmp/verify-nz-map-state/$PORT}"   # scratch: removed by cleanup.sh
OUT_ROOT="${VERIFY_OUT:-/tmp/verify-nz-map}"              # evidence: never removed
PW_DIR="${VERIFY_PW_DIR:-/tmp/verify-nz-map-pw}"          # cached playwright install
PW_VERSION=1.49.0
PW_IMAGE="mcr.microsoft.com/playwright:v$PW_VERSION-noble"
BASE_URL="http://127.0.0.1:$PORT"
