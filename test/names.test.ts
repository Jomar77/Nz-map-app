import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shortName } from '../src/names.ts';

test('shortName drops a trailing City or District', () => {
  assert.equal(shortName('Christchurch City'), 'Christchurch');
  assert.equal(shortName('Waimakariri District'), 'Waimakariri');
  assert.equal(shortName("Central Hawke's Bay District"), "Central Hawke's Bay");
});

test('shortName leaves other names alone', () => {
  assert.equal(shortName('Auckland'), 'Auckland');
  assert.equal(shortName('Chatham Islands Territory'), 'Chatham Islands Territory');
  assert.equal(shortName('District City Park'), 'District City Park');
});

test('every map district keeps a unique, non-empty short name', () => {
  const { districts } = JSON.parse(readFileSync(new URL('../src/districts.json', import.meta.url), 'utf8'));
  const names = districts.map((d: { name: string }) => shortName(d.name));
  assert.equal(names.filter((n: string) => / (City|District)$/.test(n)).length, 0);
  assert.equal(new Set(names).size, districts.length);
  assert.ok(names.every((n: string) => n.length > 0));
});
