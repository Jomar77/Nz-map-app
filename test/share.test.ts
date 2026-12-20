import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readShare, shareQuery } from '../src/levels.ts';

const ids = ['001', '002', '003'];

test('a share query round-trips through readShare', () => {
  const levels = { '001': 5, '003': 2 };
  const query = shareQuery(levels, ids);
  assert.equal(query, 'v=1&l=502');
  assert.deepEqual(readShare(`?${query}`, ids), levels);
});

test('an all-zero map shares as an empty map, not as no link', () => {
  assert.deepEqual(readShare('?v=1&l=000', ids), {});
});

test('readShare ignores pages without a share code', () => {
  for (const search of ['', '?', '?utm_source=x', '?l=502']) assert.equal(readShare(search, ids), null);
});

test('readShare refuses a wrong version, length or digit', () => {
  for (const search of ['?v=2&l=502', '?v=1&l=50', '?v=1&l=5020', '?v=1&l=5a2', '?v=1&l=506', '?v=x&l=502'])
    assert.equal(readShare(search, ids), null, search);
});

test('readShare tolerates other parameters around the code', () => {
  assert.deepEqual(readShare('?fbclid=abc&v=1&l=500', ids), { '001': 5 });
});
