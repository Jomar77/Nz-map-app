#!/usr/bin/env bash
# Drive one journey in headless Chromium and write evidence.
# Usage: drive.sh <journey>      journeys: mark-level keyboard share-link shared-view save-image reset all
# Browser: Docker image $PW_IMAGE by default (boxes with no browser);
#          VERIFY_BROWSER=local uses a local Playwright install in $PW_DIR (npx playwright install chromium),
#          or the binary in VERIFY_CHROMIUM when set.
set -euo pipefail
source "$(dirname "$0")/env.sh"
journey="${1:?usage: drive.sh <journey>}"
"$(dirname "$0")/doctor.sh" >/dev/null || { "$(dirname "$0")/doctor.sh"; exit 1; }
ts=$(date -u +%Y%m%dT%H%M%SZ)
out="$OUT_ROOT/$ts"; mkdir -p "$out" "$PW_DIR"
cp "$SKILL_DIR/scripts/drive.mjs" "$PW_DIR/drive.mjs"
[ -f "$PW_DIR/package.json" ] || echo '{"private":true,"type":"module"}' > "$PW_DIR/package.json"
set +e
# Install the playwright JS package with the host's npm (works behind proxies); Docker only supplies the browser.
[ -d "$PW_DIR/node_modules/playwright" ] || (cd "$PW_DIR" && npm i -s --no-audit --no-fund "playwright@$PW_VERSION")
if [ "${VERIFY_BROWSER:-docker}" = local ]; then
  [ -n "${VERIFY_CHROMIUM:-}" ] || (cd "$PW_DIR" && npx playwright install chromium >/dev/null)
  (cd "$PW_DIR" && BASE_URL="$BASE_URL" OUT="$out" node drive.mjs "$journey")
else
  docker run --rm --name "verify-nz-map-drive-$PORT-$$" --network host \
    -v "$PW_DIR:/work" -v "$out:/out" -w /work -e BASE_URL="$BASE_URL" -e OUT=/out "$PW_IMAGE" \
    node drive.mjs "$journey"
fi
status=$?
echo "evidence: $out"; exit $status
