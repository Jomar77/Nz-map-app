// #19: security headers and cache rules in vercel.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

type Rule = { source: string; headers: { key: string; value: string }[] };
const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const rules: Rule[] = config.headers ?? [];

// What Vercel would send for a path: every rule whose source matches, in order.
function headersFor(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const rule of rules) {
    if (new RegExp(`^${rule.source}$`).test(path)) {
      for (const h of rule.headers) out[h.key.toLowerCase()] = h.value;
    }
  }
  return out;
}

const csp = (path: string) =>
  Object.fromEntries(
    (headersFor(path)['content-security-policy'] ?? '')
      .split(';')
      .map((d) => d.trim().split(/\s+/))
      .filter((d) => d[0])
      .map(([name, ...values]) => [name, values]),
  );

test('pages get a strict policy: self only, data and blob images for the export', () => {
  const policy = csp('/');
  assert.deepEqual(policy['default-src'], ["'self'"]);
  assert.deepEqual(policy['img-src'], ["'self'", 'data:', 'blob:']);
  assert.deepEqual(policy['frame-ancestors'], ["'none'"]);
  assert.deepEqual(policy['object-src'], ["'none'"]);
  for (const sources of Object.values(policy)) {
    assert.ok(!sources.includes("'unsafe-inline'") && !sources.includes("'unsafe-eval'"));
    assert.ok(!sources.some((s) => s.startsWith('http')), 'no third-party hosts');
  }
});

test('every path gets the other security headers', () => {
  for (const path of ['/', '/index.html', '/assets/index-abc123.js', '/favicon.svg']) {
    const h = headersFor(path);
    assert.equal(h['x-content-type-options'], 'nosniff', path);
    assert.equal(h['referrer-policy'], 'strict-origin-when-cross-origin', path);
    assert.match(h['permissions-policy'] ?? '', /camera=\(\)/, path);
    assert.ok(h['content-security-policy'], path);
  }
});

test('hashed assets are cached for a year, the page is revalidated every time', () => {
  assert.equal(headersFor('/assets/index-abc123.js')['cache-control'], 'public, max-age=31536000, immutable');
  for (const path of ['/', '/index.html', '/manifest.json']) {
    assert.equal(headersFor(path)['cache-control'], 'no-cache', path);
  }
});

test('each header comes from one rule only, so no rule has to win over another', () => {
  for (const path of ['/', '/index.html', '/assets/index-abc123.js', '/favicon.svg']) {
    const keys = rules
      .filter((r) => new RegExp(`^${r.source}$`).test(path))
      .flatMap((r) => r.headers.map((h) => h.key.toLowerCase()));
    assert.equal(keys.length, new Set(keys).size, path);
  }
});

test('nothing in public/ sits under /assets, so only hashed files get the long cache', () => {
  assert.ok(!readdirSync(new URL('../public/', import.meta.url)).includes('assets'));
});
