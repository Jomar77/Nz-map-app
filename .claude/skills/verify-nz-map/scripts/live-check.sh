#!/usr/bin/env bash
# Read-only checks of the live site. Never signs in or submits anything.
# Usage: live-check.sh [url]   (default https://nz-map.jncrd.dev)
set -uo pipefail
URL="${1:-https://nz-map.jncrd.dev}"; bad=0
check() { if eval "$2"; then echo "ok   $1"; else echo "FAIL $1"; bad=1; fi; }
hdr=$(curl -sS -D - -o /tmp/verify-nz-map-live.html "$URL/" 2>&1) || { echo "FAIL cannot reach $URL: $hdr"; exit 1; }
check "status 200"            'grep -q "^HTTP/[0-9.]* 200" <<<"$hdr"'
check "page title"            'grep -q "<title>My New Zealand Travel Level</title>" /tmp/verify-nz-map-live.html'
check "CSP header present"    'grep -qi "^content-security-policy: default-src .self." <<<"$hdr"'
check "nosniff header"        'grep -qi "^x-content-type-options: nosniff" <<<"$hdr"'
asset=$(grep -o '/assets/index-[^"]*\.js' /tmp/verify-nz-map-live.html | head -1)
check "JS bundle has app code" '[ -n "$asset" ] && curl -fsS "$URL$asset" | grep -q "New Zealand Level"'
check "manifest.json served"  'curl -fsS "$URL/manifest.json" | grep -q "name"'
check "share link loads page" 'curl -fsS -o /dev/null -w "%{http_code}" "$URL/?v=1&l=$(printf "%067d" 0)" | grep -q 200'
rm -f /tmp/verify-nz-map-live.html; exit $bad
