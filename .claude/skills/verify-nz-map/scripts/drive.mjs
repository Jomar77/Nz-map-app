// Journeys for verify-nz-map. Run through drive.sh, which sets BASE_URL and OUT.
// Each journey logs every action and check to OUT/<journey>/steps.json and exits non-zero on the first failed check.
import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.env.BASE_URL;
const OUT = process.env.OUT;
const KEY = 'nz-map-levels-v1';
const N = 67; // districts; one digit each in storage and share links

let dir, steps;
const log = (kind, text, extra = {}) => { steps.push({ kind, text, ...extra }); console.log(`${kind.padEnd(6)} ${text}`); };
const check = (text, ok, got) => { log(ok ? 'PASS' : 'FAIL', text, { got }); if (!ok) throw new Error(`check failed: ${text} (got ${JSON.stringify(got)})`); };
const shot = async (page, name) => { await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true }); log('shot', `${name}.png`); };
const aria = async (page, name) => { fs.writeFileSync(`${dir}/${name}.aria.txt`, await page.locator('body').ariaSnapshot()); log('aria', `${name}.aria.txt`); };

const region = (page, name) => page.getByRole('button', { name: new RegExp(`^${name}, `) });
const labelOf = (page, name) => region(page, name).getAttribute('aria-label');
const score = async (page) => (await page.getByText(/^New Zealand Level \d+$/).textContent()).trim();
const stored = (page) => page.evaluate((k) => localStorage.getItem(k), KEY);

async function markByClick(page, name, levelLabel) {
  log('act', `click region ${name}`);
  await region(page, name).click();
  const menu = page.getByRole('radiogroup', { name });
  await menu.waitFor();
  log('act', `choose "${levelLabel}"`);
  await menu.getByRole('radio', { name: levelLabel }).click();
  await menu.waitFor({ state: 'detached' });
}

const journeys = {
  async 'mark-level'(browser) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    log('act', `open ${BASE}/ with empty storage`);
    await page.goto(`${BASE}/`);
    check('starts at level 0', (await score(page)) === 'New Zealand Level 0', await score(page));
    check('Waikato starts unvisited', (await labelOf(page, 'Waikato')) === 'Waikato, never been there', await labelOf(page, 'Waikato'));
    await shot(page, '01-empty');
    log('act', 'click region Waikato');
    await region(page, 'Waikato').click();
    const menu = page.getByRole('radiogroup', { name: 'Waikato' });
    await menu.waitFor();
    const checked = await menu.getByRole('radio', { checked: true }).textContent();
    check('menu opens on Waikato with current level checked', checked === 'Never been there', checked);
    await shot(page, '02-menu-open');
    await aria(page, '02-menu-open');
    log('act', 'choose "Visited there"');
    await menu.getByRole('radio', { name: 'Visited there' }).click();
    await menu.waitFor({ state: 'detached' });
    check('region label updates', (await labelOf(page, 'Waikato')) === 'Waikato, visited there', await labelOf(page, 'Waikato'));
    const fill = await region(page, 'Waikato').getAttribute('fill');
    check('region coloured yellow (#f3c218)', fill === '#f3c218', fill);
    check('score is 3', (await score(page)) === 'New Zealand Level 3', await score(page));
    const s = await stored(page);
    check('saved to localStorage: 67 digits, one 3', /^[0-5]{67}$/.test(s) && s.replace(/0/g, '') === '3', s);
    await shot(page, '03-marked');
    log('act', 'reload page');
    await page.reload();
    check('level survives reload', (await labelOf(page, 'Waikato')) === 'Waikato, visited there' && (await score(page)) === 'New Zealand Level 3', await score(page));
    await aria(page, '04-after-reload');
    await page.setViewportSize({ width: 390, height: 844 });
    await shot(page, '05-after-reload-390px');
    await page.setViewportSize({ width: 1280, height: 900 });
    await shot(page, '05-after-reload-1280px');
  },

  async keyboard(browser) {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    await page.goto(`${BASE}/`);
    log('act', 'press Tab');
    await page.keyboard.press('Tab');
    const first = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
    check('first Tab lands on the first region', first === 'Far North, never been there', first);
    check('focus ring drawn', await page.locator('g.focus-ring').count() === 1, await page.locator('g.focus-ring').count());
    await shot(page, '01-focus');
    log('act', 'press Enter');
    await page.keyboard.press('Enter');
    const menu = page.getByRole('radiogroup', { name: 'Far North' });
    await menu.waitFor();
    const focused = await page.evaluate(() => document.activeElement?.textContent);
    check('menu opens with the current level focused', focused === 'Never been there', focused);
    log('act', 'press ArrowUp');
    await page.keyboard.press('ArrowUp');
    check('ArrowUp chooses "Passed there"', (await menu.getByRole('radio', { checked: true }).textContent()) === 'Passed there');
    await aria(page, '02-menu');
    log('act', 'press Escape');
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'detached' });
    const back = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
    check('Escape closes menu, focus back on region with new label', back === 'Far North, passed there', back);
    check('score is 1', (await score(page)) === 'New Zealand Level 1', await score(page));
    log('act', 'press Space, Home, Enter');
    await page.keyboard.press(' ');
    await menu.waitFor();
    await page.keyboard.press('Home');
    await page.keyboard.press('Enter');
    await menu.waitFor({ state: 'detached' });
    check('Home picks "Lived there"', (await labelOf(page, 'Far North')) === 'Far North, lived there', await labelOf(page, 'Far North'));
    log('act', 'open menu, then Tab out');
    await page.keyboard.press('Enter');
    await menu.waitFor();
    await page.keyboard.press('Tab');
    await menu.waitFor({ state: 'detached' });
    check('Tab closes the menu', true);
    await shot(page, '03-after');
  },

  async 'share-link'(browser) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: BASE });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/`);
    await markByClick(page, 'Waikato', 'Visited there');
    log('act', 'click "Copy link"');
    await page.getByRole('button', { name: 'Copy link' }).click();
    const status = await page.getByRole('status').textContent();
    check('status says link copied', status === 'Link copied. Anyone who opens it sees this map.', status);
    const link = await page.evaluate(() => navigator.clipboard.readText());
    fs.writeFileSync(`${dir}/link.txt`, link + '\n');
    check('clipboard holds ?v=1&l=<67 digits>', new RegExp(`^${BASE}/\\?v=1&l=[0-5]{${N}}$`).test(link), link);
    await shot(page, '01-copied');
    log('act', 'open the link in a fresh browser (no saved map)');
    const page2 = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    await page2.goto(link);
    check('recipient sees the same map', (await labelOf(page2, 'Waikato')) === 'Waikato, visited there' && (await score(page2)) === 'New Zealand Level 3', await score(page2));
    check('no shared-map banner when recipient has no map', await page2.getByRole('region', { name: 'Shared map' }).count() === 0);
    await page2.waitForURL(`${BASE}/`);
    check('share code leaves the address bar once saved', page2.url() === `${BASE}/`, page2.url());
    await shot(page2, '02-recipient');
    log('act', 'copy link with the clipboard refused (stubbed writeText rejects)');
    const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await ctx3.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
    const page3 = await ctx3.newPage();
    await page3.goto(link);
    await page3.getByRole('button', { name: 'Copy link' }).click();
    const field = page3.getByRole('textbox', { name: 'Link to your map' });
    check('fallback shows the link to copy by hand', (await field.inputValue()) === link, await field.inputValue());
    await shot(page3, '03-fallback');
  },

  async 'shared-view'(browser) {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    await page.goto(`${BASE}/`);
    await markByClick(page, 'Far North', 'Lived there');
    const own = await stored(page);
    const theirs = `${BASE}/?v=1&l=0${'2'}${'0'.repeat(N - 2)}`; // second district (Whangarei) alighted
    log('act', `open someone else's link ${theirs}`);
    await page.goto(theirs);
    const banner = page.getByRole('region', { name: 'Shared map' });
    check('shared-map banner shows', await banner.count() === 1);
    check('shows their map', (await score(page)) === 'New Zealand Level 2', await score(page));
    check('own map not overwritten while viewing', (await stored(page)) === own, await stored(page));
    await shot(page, '01-banner');
    await aria(page, '01-banner');
    log('act', 'click "Keep my own map"');
    await banner.getByRole('button', { name: 'Keep my own map' }).click();
    check('back to own map', (await score(page)) === 'New Zealand Level 5' && await banner.count() === 0, await score(page));
    await page.waitForURL(`${BASE}/`);
    log('act', 'open the link again, click "Use this map"');
    await page.goto(theirs);
    await banner.getByRole('button', { name: 'Use this map' }).click();
    check('their map is now saved', (await stored(page)) === theirs.split('l=')[1] && (await score(page)) === 'New Zealand Level 2', await stored(page));
    await shot(page, '02-adopted');
  },

  async 'save-image'(browser) {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true })).newPage();
    await page.goto(`${BASE}/`);
    await markByClick(page, 'Waikato', 'Visited there');
    log('act', 'click "Save Image"');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save Image' }).click()]);
    check('download named NZMap.jpg', dl.suggestedFilename() === 'NZMap.jpg', dl.suggestedFilename());
    const file = `${dir}/NZMap.jpg`;
    await dl.saveAs(file);
    const buf = fs.readFileSync(file);
    check('file is a JPEG over 10 KB', buf[0] === 0xff && buf[1] === 0xd8 && buf.length > 10_000, buf.length);
    log('file', 'NZMap.jpg (open it: the map with Waikato yellow and "New Zealand Level 3")');
  },

  async reset(browser) {
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
    await page.goto(`${BASE}/`);
    await markByClick(page, 'Waikato', 'Visited there');
    log('act', 'click "Reset map", dismiss the confirm');
    page.once('dialog', (d) => { log('dialog', d.message()); d.dismiss(); });
    await page.getByRole('button', { name: 'Reset map' }).click();
    check('cancel keeps the map', (await score(page)) === 'New Zealand Level 3', await score(page));
    log('act', 'click "Reset map", accept');
    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Reset map' }).click();
    await page.getByText('New Zealand Level 0').waitFor();
    check('map cleared and saved as empty', (await stored(page)) === '0'.repeat(N), await stored(page));
    await page.reload();
    check('still empty after reload', (await score(page)) === 'New Zealand Level 0', await score(page));
    await shot(page, '01-reset');
  },
};

const wanted = process.argv[2] === 'all' ? Object.keys(journeys) : [process.argv[2]];
// VERIFY_CHROMIUM: an existing Chromium binary, for boxes with no Docker and no Playwright browser download.
const exe = process.env.VERIFY_CHROMIUM;
const browser = await chromium.launch(exe ? { executablePath: exe, args: ['--no-sandbox'] } : {});
let failed = 0;
for (const name of wanted) {
  if (!journeys[name]) { console.error(`unknown journey ${name}; have: ${Object.keys(journeys).join(' ')} all`); process.exit(2); }
  dir = `${OUT}/${name}`; steps = []; fs.mkdirSync(dir, { recursive: true });
  console.log(`== ${name}`);
  try { await journeys[name](browser); log('RESULT', `${name} PASS`); }
  catch (e) { failed++; log('RESULT', `${name} FAIL: ${e.message}`); }
  fs.writeFileSync(`${dir}/steps.json`, JSON.stringify({ journey: name, base: BASE, at: new Date().toISOString(), steps }, null, 2));
}
await browser.close();
process.exit(failed ? 1 : 0);
