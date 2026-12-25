// #16: axe finds no serious or critical issues on the map page.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);

test('the map page has no serious or critical axe violations', async () => {
  const dom = new JSDOM('<!doctype html><html lang="en"><head><title>NZ map</title></head><body><main id="root"></main></body></html>', {
    url: 'https://nz-map.example/',
    runScripts: 'outside-only',
    // jsdom has no canvas; axe's colour checks report "incomplete" without it, which is fine here.
    virtualConsole: new VirtualConsole(),
  });
  const g = globalThis as Record<string, unknown>;
  for (const key of ['window', 'document', 'localStorage', 'navigator', 'HTMLElement', 'Node']) {
    Object.defineProperty(g, key, { value: (dom.window as unknown as Record<string, unknown>)[key], configurable: true, writable: true });
  }
  g.IS_REACT_ACT_ENVIRONMENT = true;

  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: MapPage } = await vite.ssrLoadModule('/src/pages/MapPage.jsx');
    const React = require('react');
    const { createRoot } = require('react-dom/client');
    const { act } = require('react-dom/test-utils');
    const root = createRoot(dom.window.document.getElementById('root'));
    await act(async () => root.render(React.createElement(MapPage)));

    // Guard against a vacuous pass: the map itself must have rendered.
    assert.ok(dom.window.document.querySelectorAll('#root svg path').length > 10, 'map did not render');

    dom.window.eval(readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'));
    const axe = (dom.window as unknown as { axe: { run: (ctx: unknown, opts: unknown) => Promise<{ violations: { id: string; impact: string; help: string; nodes: unknown[] }[] }> } }).axe;
    const serious = async () => {
      const { violations } = await axe.run(dom.window.document, { resultTypes: ['violations'] });
      return Array.from(violations, (v) => v)
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id} (${v.impact}): ${v.help}, ${v.nodes.length} element(s)`);
    };
    assert.deepEqual(await serious(), [], 'map with the level menu closed');

    // Open the level menu from the keyboard and check that state too.
    const region = dom.window.document.querySelector('#root path[role="button"]')!;
    await act(async () => {
      region.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    assert.ok(dom.window.document.getElementById('level-menu'), 'Enter did not open the level menu');
    assert.deepEqual(await serious(), [], 'map with the level menu open');
    await act(async () => root.unmount());
  } finally {
    await vite.close();
  }
});
