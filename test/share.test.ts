import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readShare, removeShare, shareQuery, shareUrl, startState } from '../src/levels.ts';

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

const mine = { '001': 3 };
const theirs = { '002': 5 };

test('no share link: start from the saved map, or an empty one', () => {
  assert.deepEqual(startState(null, mine), { levels: mine, viewingShared: false });
  assert.deepEqual(startState(null, null), { levels: {}, viewingShared: false });
});

test('a share link with nothing saved becomes your map', () => {
  assert.deepEqual(startState(theirs, null), { levels: theirs, viewingShared: false });
});

test('an all-empty saved map counts as nothing saved', () => {
  assert.deepEqual(startState(theirs, {}), { levels: theirs, viewingShared: false });
});

test('a share link of your own map needs no choice', () => {
  assert.deepEqual(startState({ ...mine }, mine), { levels: mine, viewingShared: false });
});

test('a different saved map: show the shared one and ask', () => {
  assert.deepEqual(startState(theirs, mine), { levels: theirs, viewingShared: true });
});

test('removeShare drops only the share parameters', () => {
  assert.equal(removeShare('?fbclid=abc&v=1&l=500&x=2'), '?fbclid=abc&x=2');
  assert.equal(removeShare('?v=1&l=500'), '');
});

test('shareUrl builds a link that readShare reads back, dropping old query and hash', () => {
  const url = shareUrl('https://nz-map.jncrd.dev/?v=1&l=000#top', { '002': 4 }, ids);
  assert.equal(url, 'https://nz-map.jncrd.dev/?v=1&l=040');
  assert.deepEqual(readShare(new URL(url).search, ids), { '002': 4 });
});
