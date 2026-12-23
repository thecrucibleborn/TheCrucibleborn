// Round six, phase 6A: the sheet calculator, at the top of Layouts of this board since phase 14 (row 147). A story page count gives the sheets and the room left for
// extras, with the tracker's own math, and a full set of sheets says what one more page would make room for.
// Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const DIST = new URL('../dist/', import.meta.url).pathname;
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const xp = id => ({ id, type: 'other', name: 'Compendium', place: 'after', items: [], s: 0, h: 0, note: '' });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [xp('c1'), xp('c2')], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.route(/^http:\/\/localhost:8765\/progress\//, r => { const rest = new URL(r.request().url()).pathname.replace(/^\/progress\/?/, ''); return r.fulfill({ path: DIST + (rest || 'index.html') }); });
  const p0 = await ctx.newPage();
  await p0.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await p0.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); }, [KEY, JSON.stringify(data)]);
  await p0.close();
  return ctx;
}
async function open(ctx, path) {
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  await page.goto(SITE + path); await page.waitForTimeout(1200);
  return page;
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
// Since phase 14 (row 147) the calculator sits at the very top of Layouts of this board, not in the Add menu.
const say = page => page.locator('#pick .pcalc .pcsay').textContent();
const typeIn = async (page, v) => { const i = page.locator('#pick [data-f="pcalc"]'); await i.fill(String(v)); await W(page, 120); return say(page); };

// ================= the iPad held sideways =================
{
  const ctx = await context(devices['iPad Pro 11 landscape']);
  const p = await open(ctx, 'thumbthumb/#/p/crucibleborn/i/1');
  await p.locator('#hdr [data-a="pick-open"][data-v="lay"]').click(); await W(p, 300);
  const box = p.locator('#pick .pcalc');
  ok('Layouts of this board starts with the sheet calculator', await box.count() === 1 && await p.locator('#pick .overbody > .pcalc:first-child').count() === 1 && /Count the sheets/.test(await box.textContent()));
  const inp = p.locator('#pick [data-f="pcalc"]');
  ok("it starts on the issue's story page count", (await inp.inputValue()) === '8');
  ok('and explains itself', /how many 11 by 17 sheets they take and how many extras pages fit on the last sheet\. It's the same math as the tracker's Print run tab/.test(await inp.getAttribute('title')));
  ok('8 pages fill 2 sheets exactly, so it says what one more page would make room for', (await say(p)) === "8 story pages fill 2 sheets exactly, so there's no room for extras. One more story page would start a 3rd sheet, with room for 3 extras.", await say(p));
  ok('it names what the tracker has now, extras and blank pages too', /In the tracker, Issue 1 has 8 story pages and 2 extras pages, on 3 sheets, with 2 pages that would print blank\./.test(await box.textContent()), await box.textContent());
  ok('21 pages take 6 sheets with room for 3 extras', (await typeIn(p, 21)) === '21 story pages take 6 sheets, which leaves room for 3 extras pages.');
  ok('one page takes one sheet', (await typeIn(p, 1)) === '1 story page takes 1 sheet, which leaves room for 3 extras pages.');
  ok('22 pages leave room for 2', (await typeIn(p, 22)) === '22 story pages take 6 sheets, which leaves room for 2 extras pages.');
  ok('23 pages leave room for 1', (await typeIn(p, 23)) === '23 story pages take 6 sheets, which leaves room for 1 extras page.');
  ok('24 pages fill 6 sheets, and one more would start a 7th', /fill 6 sheets exactly, so there's no room for extras\. One more story page would start a 7th sheet, with room for 3 extras\./.test(await typeIn(p, 24)));
  ok('the 11th, 12th and 13th sheets read right', /start a 11th sheet/.test(await typeIn(p, 40)) && /start a 12th sheet/.test(await typeIn(p, 44)) && /start a 13th sheet/.test(await typeIn(p, 48)) && /start a 22nd sheet/.test(await typeIn(p, 84)));
  ok('an empty box explains the groups of 4', (await typeIn(p, '')) === 'Each 11 × 17 sheet folds into 4 pages, so the story and its extras print in groups of 4.');
  ok('a number past 400 asks for a smaller one', (await typeIn(p, 401)) === 'Try a number up to 400.');
  await typeIn(p, 21);
  ok('typing keeps the panel open', await p.locator('#pick').isVisible());
  // the board redraws while the box has the cursor
  const side = await ctx.newPage(); await side.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await side.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.updatedAt = Date.now(); d.projects[0].issues[0].pg[0].note = 'touched'; localStorage.setItem(k, JSON.stringify(d)); }, KEY);
  await side.close(); await W(p, 700);
  const kept = await p.evaluate(() => { const n = document.activeElement; return { f: !!(n && n.dataset && n.dataset.f === 'pcalc'), v: n && n.value, s: document.querySelector('#pick .pcalc .pcsay').textContent }; });
  ok('when the board redraws, the box keeps the number and the cursor', kept.f && kept.v === '21' && /^21 story pages take 6 sheets/.test(kept.s), kept);
  await p.screenshot({ path: '/tmp/tt58-calc-ipad.png' });
  // the tracker's Print tab agrees
  const tr = await open(ctx, 'progress/#/p/crucibleborn/i/1');
  await tr.locator('[data-a="tab"][data-t="print"]').click(); await W(tr, 400);
  const calc = await tr.locator('.calc').first().textContent();
  ok("the tracker's Print tab counts the same 3 sheets and 2 blank pages", /8 story \+ 2 extras = 10 pages/.test(calc) && /3 sheets hold 12 pages, so 2 pages would print blank/.test(calc), calc);
  await ctx.close();
}

// ================= a phone =================
{
  const ctx = await context(devices['iPhone 13']);
  const p = await open(ctx, 'thumbthumb/#/p/crucibleborn/i/1');
  await p.locator('#hdr [data-a="pick-open"][data-v="lay"]').click(); await W(p, 300);
  const r = await p.evaluate(() => { const m = document.querySelector('#pick .pcalc').getBoundingClientRect(), i = document.querySelector('#pick [data-f="pcalc"]'); return { l: Math.round(m.left), r: Math.round(m.right), vw: screen.width, fs: getComputedStyle(i).fontSize, sw: document.documentElement.scrollWidth }; });
  ok('on a phone the calculator fits the screen, and the box has 16px text so the phone doesn\'t zoom', r.l >= 0 && r.r <= r.vw && r.sw <= r.vw && r.fs === '16px', r);
  const top = await p.evaluate(() => { const i = document.querySelector('#pick [data-f="pcalc"]').getBoundingClientRect(), x = i.left + i.width - 4, y = i.top + i.height / 2, el = document.elementFromPoint(x, y); return !!(el && el.closest('.pcalc')); });
  ok('nothing else sits on top of the box', top);
  await p.screenshot({ path: '/tmp/tt58-calc-phone.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
