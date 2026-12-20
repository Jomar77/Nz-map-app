import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

type District = { id: string; name: string; d: string };
const { districts }: { districts: District[] } = JSON.parse(
  readFileSync(new URL('../src/districts.json', import.meta.url), 'utf8'),
);

test('the map has all 67 territorial authorities, Chatham Islands included', () => {
  assert.equal(districts.length, 67);
  assert.ok(districts.some((d) => d.name === 'Chatham Islands Territory'));
});

test('ids are unique three-digit Stats NZ codes in ascending order', () => {
  // Share and saved codes store one digit per district in this order, so a reorder breaks old links.
  const ids = districts.map((d) => d.id);
  assert.ok(ids.every((id) => /^\d{3}$/.test(id)));
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, [...ids].sort());
});

test('names are unique and non-empty', () => {
  const names = districts.map((d) => d.name);
  assert.ok(names.every((n) => n.trim().length > 0));
  assert.equal(new Set(names).size, names.length);
});

test('every district has a path of SVG move, line and close commands', () => {
  for (const { id, d } of districts) assert.match(d, /^M\d[\d.,\- MLZmlz]*$/, `district ${id}`);
});

test('path data stays small enough to load fast on phones', () => {
  const size = districts.reduce((sum, { d }) => sum + d.length, 0);
  assert.ok(size < 120_000, `path data is ${size} characters`);
});
