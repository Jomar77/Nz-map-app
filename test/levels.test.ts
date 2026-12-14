import { test } from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../src/levels.ts';

test('total adds every level', () => {
  assert.equal(total({}), 0);
  assert.equal(total({ '001': 5, '002': 3, '060': 0 }), 8);
});

test('total tops out at 5 per district', () => {
  const all = Object.fromEntries(Array.from({ length: 67 }, (_, i) => [String(i + 1).padStart(3, '0'), 5]));
  assert.equal(total(all), 335);
});
