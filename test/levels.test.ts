import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decode, encode, total } from '../src/levels.ts';

test('total adds every level', () => {
  assert.equal(total({}), 0);
  assert.equal(total({ '001': 5, '002': 3, '060': 0 }), 8);
});

test('total tops out at 5 per district', () => {
  const all = Object.fromEntries(Array.from({ length: 67 }, (_, i) => [String(i + 1).padStart(3, '0'), 5]));
  assert.equal(total(all), 335);
});

const ids = ['001', '002', '003'];

test('encode and decode round-trip', () => {
  const levels = { '001': 5, '003': 2 };
  assert.equal(encode(levels, ids), '502');
  assert.deepEqual(decode('502', ids), levels);
  assert.deepEqual(decode('000', ids), {});
});

test('decode rejects bad codes', () => {
  for (const bad of [null, '', '50', '5020', '506', '5a2', ' 02']) assert.equal(decode(bad, ids), null);
});
