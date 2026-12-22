// The tracker's colors and backgrounds: five color sets and five backgrounds, a different set from ThumbThumb's,
// kept on this device only (never in progress.json). Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

const pg = o => Object.assign({ d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const data = {
  v: 19,
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false)],
    issues: [{ n: 1, id: 'iss1', pages: 2, colors: { story: 'babyblue', match: true }, pg: [pg({ id: 'a1' }), pg({ id: 'a2' })] }] }],
  log: [], lastBackup: 0, updatedAt: Date.UTC(2026, 11, 6, 9, 0)
};
async function context(dev) {
  const ctx = await browser.newContext(dev);
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const looks = page => page.evaluate(() => ({ hdr: getComputedStyle(document.querySelector('#hdr')).backgroundColor, hdrImg: getComputedStyle(document.querySelector('#hdr')).backgroundImage, body: getComputedStyle(document.body).backgroundColor, img: getComputedStyle(document.body).backgroundImage, meta: document.querySelector('meta[name="theme-color"]').getAttribute('content') }));
async function openLook(page) {
  await page.goto(SITE + '#/settings'); await W(page, 700);
  if (await page.locator('[data-sec="s-look"].closed').count()) { await page.locator('[data-sec="s-look"] [data-a="sec-toggle"]').click(); await W(page, 300); }
}

{
  const { ctx, page } = await context({ viewport: { width: 1100, height: 900 } });
  await page.goto(SITE); await W(page, 800);
  let l = await looks(page);
  ok('the tracker starts red, on red graph paper', l.hdr === 'rgb(255, 107, 107)' && l.body === 'rgb(255, 255, 255)' && /linear-gradient/.test(l.img) && /214, 48, 49/.test(l.img) && /linear-gradient/.test(l.hdrImg) && l.meta === '#ff6b6b', l);
  await openLook(page);
  ok('Settings has Colors and background under This device', await page.locator('[data-sec="s-look"]').count() === 1 && await page.locator('[data-sec="s-look"] [data-a="look-c"]').count() === 6 && await page.locator('[data-sec="s-look"] [data-a="look-p"]').count() === 8);
  const order = await page.evaluate(() => [...document.querySelectorAll('.setup-head, [data-sec]')].map(e => e.dataset.sec || e.textContent.trim()));
  ok('it sits with the sync card and Look and icons, in This device', order.indexOf('s-skin') === order.indexOf('s-sync') + 1 && order.indexOf('s-look') === order.indexOf('s-skin') + 1 && order.indexOf('This device') < order.indexOf('s-look'), order);
  const names = await page.locator('[data-sec="s-look"] [data-a="look-c"]').allTextContents();
  const pats = await page.locator('[data-sec="s-look"] [data-a="look-p"]').allTextContents();
  ok("its colors and backgrounds aren't ThumbThumb's", JSON.stringify(names.map(s => s.trim())) === '["Red","Pink","Peach","Lime","Teal","Grape"]' && JSON.stringify(pats.map(s => s.trim())) === '["Red graph","Small red squares","Red margin","Hearts and stars","Checks","Waves","Confetti","Plain"]', { names, pats });
  ok('each background shows in the picked colors', (await page.locator('[data-sec="s-look"] [data-a="look-p"] .pat').evaluateAll(els => els.map(e => getComputedStyle(e).backgroundImage))).filter(x => x !== 'none').length === 7);
  await page.locator('[data-a="look-c"][data-v="grape"]').click(); await W(page);
  l = await looks(page);
  ok('Grape changes the header and the phone bar color, and red graph paper keeps its own paper', l.hdr === 'rgb(198, 168, 255)' && l.body === 'rgb(255, 255, 255)' && l.meta === '#c6a8ff' && /214, 48, 49/.test(l.img), l);
  await page.locator('[data-a="look-p"][data-v="checks"]').click(); await W(page);
  l = await looks(page);
  ok('Checks makes gingham on the page and the header', /linear-gradient/.test(l.img) && /linear-gradient/.test(l.hdrImg), l.img.slice(0, 80));
  await page.locator('[data-a="look-p"][data-v="waves"]').click(); await W(page);
  l = await looks(page);
  ok('Waves draws wavy lines in the picked colors', /svg/.test(l.img) && decodeURIComponent(l.img).includes("M0 8c6-6 18-6 24 0") && decodeURIComponent(l.img).includes('#e2d4ff'));
  await page.locator('[data-a="look-p"][data-v="confetti"]').click(); await W(page);
  ok('Confetti too', decodeURIComponent((await looks(page)).img).includes("rotate(25 10.5 10.2)"));
  await page.locator('[data-a="look-p"][data-v="plain"]').click(); await W(page);
  l = await looks(page);
  ok('Plain takes the pattern away and keeps the colors', l.img === 'none' && l.hdrImg === 'none' && l.hdr === 'rgb(198, 168, 255)');
  ok('the section says which colors are on', (await page.locator('[data-sec="s-look"] .secbadge').textContent()).includes('Grape'));
  await page.locator('[data-a="look-p"][data-v="waves"]').click(); await W(page);
  await page.reload(); await W(page, 800);
  l = await looks(page);
  ok('the choice keeps after a reload', l.hdr === 'rgb(198, 168, 255)' && decodeURIComponent(l.img).includes("M0 8c6-6 18-6 24 0"));
  const kept = await page.evaluate(k => ({ mine: JSON.parse(localStorage.getItem(k + '-look')), saved: JSON.parse(localStorage.getItem(k)).settings }), KEY);
  ok('it stays on this device and out of the saved progress', kept.mine.c === 'grape' && kept.mine.p === 'waves' && !('look' in kept.saved) && !('c' in kept.saved), kept);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  ok("ThumbThumb keeps its own look", await page.evaluate(() => document.documentElement.dataset.look) === 'red' && await page.evaluate(() => getComputedStyle(document.querySelector('#hdr')).backgroundColor) === 'rgb(255, 107, 107)');
  await page.goto(SITE); await W(page, 700);
  await page.screenshot({ path: '/tmp/tt34/tracker-grape-waves.png' });
  await ctx.close();
}

// a phone
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await openLook(page);
  await page.locator('[data-a="look-c"][data-v="teal"]').tap(); await W(page);
  await page.locator('[data-a="look-p"][data-v="confetti"]').tap(); await W(page);
  const l = await looks(page);
  ok('on a phone too', l.hdr === 'rgb(127, 214, 204)' && l.meta === '#7fd6cc');
  const sec = await page.locator('[data-sec="s-look"]').boundingBox();
  ok('the buttons wrap to fit a phone', sec.width <= 390);
  await page.goto(SITE); await W(page, 700);
  await page.screenshot({ path: '/tmp/tt34/tracker-phone-teal.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
