import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, menuKey, opensMenu, regionLabel } from '../src/keyboard.ts';

test('a region is read out with its name and level', () => {
  assert.equal(regionLabel('Waikato', 3), 'Waikato, visited there');
  assert.equal(regionLabel('Chatham Islands', 0), 'Chatham Islands, never been there');
  assert.equal(regionLabel('Kaikōura', 5), 'Kaikōura, lived there');
});

test('every level has a text label, not only a colour', () => {
  assert.deepEqual(LEVELS.map((l) => l.level), [5, 4, 3, 2, 1, 0]);
  for (const l of LEVELS) assert.ok(l.label.length > 0);
});

test('Enter and Space open the level menu; other keys do not', () => {
  assert.equal(opensMenu('Enter'), true);
  assert.equal(opensMenu(' '), true);
  assert.equal(opensMenu('Tab'), false);
  assert.equal(opensMenu('a'), false);
});

test('arrow keys move through the levels and wrap around', () => {
  // LEVELS order: index 0 is "Lived there" (5), index 5 is "Never been there" (0).
  assert.deepEqual(menuKey('ArrowDown', 0), { move: 1 });
  assert.deepEqual(menuKey('ArrowRight', 2), { move: 3 });
  assert.deepEqual(menuKey('ArrowDown', 5), { move: 0 });
  assert.deepEqual(menuKey('ArrowUp', 0), { move: 5 });
  assert.deepEqual(menuKey('ArrowLeft', 3), { move: 2 });
  assert.deepEqual(menuKey('Home', 4), { move: 0 });
  assert.deepEqual(menuKey('End', 1), { move: 5 });
});

test('Escape, Tab, Enter and Space close the menu; other keys do nothing', () => {
  assert.deepEqual(menuKey('Escape', 2), { close: true });
  assert.deepEqual(menuKey('Tab', 2), { close: true });
  assert.deepEqual(menuKey('Enter', 2), { close: true });
  assert.deepEqual(menuKey(' ', 2), { close: true });
  assert.equal(menuKey('a', 2), null);
  assert.equal(menuKey('Shift', 2), null);
});
