// Phase 9 part E: red graph paper. Each app has three red graph paper styles of its own, listed first, and starts on
// one. A device still on the old first background moves to red graph paper once, and any other pick stays. Makes its
// own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#ffe55c', on: true, custom: false, panel: false }],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 4 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
async function open(looks) {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 800 }, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(([k, s, looks]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); Object.entries(looks).forEach(([a, b]) => localStorage.setItem(a, JSON.stringify(b))); }, [KEY, JSON.stringify(data), looks || {}]);
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const now = page => page.evaluate(() => [document.documentElement.dataset.look, document.documentElement.dataset.pat, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.body).backgroundImage]);
{
  const { ctx, page } = await open();
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  let n = await now(page);
  ok('ThumbThumb starts on Red on pink, with the red colors (phase 10)', n[0] === 'red' && n[1] === 'redpink' && n[2] === 'rgb(255, 240, 243)' && /214, 48, 49/.test(n[3]), n.slice(0, 3));
  await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 400);
  const pats = await page.evaluate(() => [...document.querySelectorAll('#set [data-a="pat"]')].map(b => [b.dataset.v, b.textContent.trim(), getComputedStyle(b.querySelector('.pat')).backgroundImage !== 'none', b.title.length]));
  ok('its three red graph paper styles come first, each with a preview and an explanation', pats.slice(0, 3).map(p => p[1]).join('|') === 'Red on pink|Red graph|Big red squares' && pats.slice(0, 3).every(p => p[2] && p[3] > 20), pats);
  await page.locator('#set [data-a="pat"][data-v="redfine"]').click(); await W(page);
  n = await now(page);
  ok('Red graph puts the red grid on cream paper', n[1] === 'redfine' && n[2] === 'rgb(255, 252, 241)', n.slice(0, 3));
  await page.reload(); await W(page, 900);
  ok('and the device remembers it', (await now(page))[1] === 'redfine');
  await page.goto(SITE); await W(page, 900);
  n = await now(page);
  ok('the tracker starts on red graph paper of its own, on white, with the red colors', n[0] === 'red' && n[1] === 'redgrid' && n[2] === 'rgb(255, 255, 255)' && /214, 48, 49/.test(n[3]), n.slice(0, 3));
  await page.goto(SITE + '#/settings'); await W(page, 700);
  if (await page.locator('[data-sec="s-look"].closed').count()) { await page.locator('[data-sec="s-look"] [data-a="sec-toggle"]').click(); await W(page, 300); }
  const tp = await page.evaluate(() => [...document.querySelectorAll('[data-a="look-p"]')].map(b => [b.dataset.v, b.textContent.trim(), getComputedStyle(b.querySelector('.pat')).backgroundSize]));
  ok("the tracker's three are different from ThumbThumb's, and their previews keep each layer", tp.slice(0, 3).map(p => p[1]).join('|') === 'Red graph|Small red squares|Red margin' && tp.slice(0, 3).every(p => !/NaN/.test(p[2])) && tp[2][2].split(',').length === 3, tp.slice(0, 3));
  await page.locator('[data-a="look-p"][data-v="redmargin"]').click(); await W(page);
  n = await now(page);
  ok('Red margin draws a margin line over small squares', n[1] === 'redmargin' && (n[3].match(/linear-gradient/g) || []).length === 3, n[3].slice(0, 120));
  await ctx.close();
}
{
  // a device on the old first backgrounds moves once, and any other pick stays
  const { ctx, page } = await open({ 'thumbthumb-look': { look: 'mint', pat: 'lines' }, [KEY + '-look']: { c: 'teal', p: 'hearts' } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  let n = await now(page);
  ok('ThumbThumb on diagonal lines moves to Red on pink and keeps its colors', n[0] === 'mint' && n[1] === 'redpink', n.slice(0, 2));
  await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 400);
  await page.locator('#set [data-a="pat"][data-v="lines"]').click(); await W(page);
  await page.reload(); await W(page, 900);
  ok('picking diagonal lines again after that sticks', (await now(page))[1] === 'lines');
  await page.goto(SITE); await W(page, 900);
  n = await now(page);
  ok('the tracker on hearts and stars moves to red graph paper and keeps its colors', n[0] === 'teal' && n[1] === 'redgrid', n.slice(0, 2));
  await ctx.close();
}
{
  const { ctx, page } = await open({ 'thumbthumb-look': { look: 'yellow', pat: 'dots' }, [KEY + '-look']: { c: 'lime', p: 'waves' } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  ok('a device that picked something else keeps it in ThumbThumb', (await now(page)).slice(0, 2).join() === 'yellow,dots');
  await page.goto(SITE); await W(page, 900);
  ok('and in the tracker', (await now(page)).slice(0, 2).join() === 'lime,waves');
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
