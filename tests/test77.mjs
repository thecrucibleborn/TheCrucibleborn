// Phase 21, part B: every look but CLASSIC has three color ways, and YOUTOPIA has four, picked in Settings in either app. Each look remembers
// its own, both apps change together, nothing moves and no words change, and RISA's icons follow its inks. test75 and
// test76 check that what's picked, marked, done or wrong stands out in all of them. Makes its own data.
process.env.START_LOOK = '1';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SK = 'crucibleborn-skin', errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const stage = (id, name, icon) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: false }), pg = (id, d) => ({ id, d, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 21, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' }, log: [],
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib'), stage('bg', 'BG', 'bg')], checklist: [], ptypes: [], issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1', { thumbs: true, inks: true }), pg('g2', { thumbs: true }), pg('g3', {}), pg('g4', {})] }] }] };
const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{"message":"Not Found"}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([k, s]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
const open = async hash => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(SITE + hash); await p.waitForTimeout(1100); return p; };
const W = (p, ms) => p.waitForTimeout(ms || 300), css = p => p.evaluate(() => document.getElementById('skincss').textContent), saved = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), SK);
const ALL = ['a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i'];

const tt = await open('thumbthumb/#/p/crucibleborn/i/1'), tr = await open('#/p/crucibleborn/i/1');
await tt.locator('[data-a="set-open"]').first().click(); await W(tt, 500);
const list = p => p.evaluate(() => [...document.querySelectorAll('[data-a="skin-way"]')].map(b => [b.textContent, b.classList.contains('on'), b.title.length > 20]));
ok("ThumbThumb's Settings lists YOUTOPIA's four color ways, the first one picked", JSON.stringify(await list(tt)) === '[["Noon",true,true],["Sunset",false,true],["Night",false,true],["Cotton Candy",false,true]]', await list(tt));
const noon = await css(tt); await tt.locator('[data-a="skin-way"][data-v="2"]').click(); await W(tt, 900); await W(tr, 500);
ok('a pick changes the colors in both apps, with Settings still open', await css(tt) !== noon && await css(tr) === await css(tt) && JSON.stringify((await list(tt)).map(x => x[1])) === '[false,false,true,false]' && !(await tt.evaluate(() => document.getElementById('set').hidden)));
await tt.reload(); await W(tt, 1200);
ok('and stays after a reload', await css(tt) === await css(tr) && (await saved(tt)).way.g3 === 2, await saved(tt));

await tr.goto(SITE + '#/settings'); await W(tr, 800);
if (await tr.locator('[data-sec="s-skin"].closed').count()) { await tr.locator('[data-sec="s-skin"] .sechead').click(); await W(tr, 400); }
const night = await css(tr); await tr.locator('[data-a="skin-look"][data-v="h"]').click(); await W(tr, 900);
ok('a new look starts in its own colors, and its list has its own names', JSON.stringify((await list(tr)).map(x => x.slice(0, 2))) === '[["Spring",true],["Fall",false],["Winter",false]]', await list(tr));
await tr.locator('[data-a="skin-way"][data-v="1"]').click(); await W(tr, 900); await tr.locator('[data-a="skin-look"][data-v="g3"]').click(); await W(tr, 900);
ok('each look remembers its color way', await css(tr) === night && JSON.stringify((await saved(tr)).way) === '{"g3":2,"h":1}', await saved(tr));
await tr.locator('[data-a="skin-look"][data-v=""]').click(); await W(tr, 700);
ok('CLASSIC has none, and no heading for them', await tr.locator('[data-a="skin-way"]').count() === 0 && !/Color way/.test(await tr.locator('[data-sec="s-skin"]').textContent()));

// Every color way: its colors are its own, and everything stays where it is.
await tr.goto(SITE + '#/p/crucibleborn/i/1'); await W(tr, 700);
const spots = p => p.evaluate(() => [...document.querySelectorAll('#hdr *,#main *,#nav *,#board .tile,#board .tile *')].filter(e => !e.closest('svg') && e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }));
const words = p => p.evaluate(() => [...document.querySelectorAll('#hdr,#main,#nav,#board')].map(e => e.textContent).join('').replace(/\s+/g, ''));
const moved = [], same = [], said = [], pal = [];
for (const l of ALL) {
  const seen = [], first = {};
  for (const n of l === 'g3' ? [0, 1, 2, 3] : [0, 1, 2]) {
    const done = await tt.evaluate(([l, n]) => SKIN.set({ look: l, icons: '', way: { [l]: n } }), [l, n]); await tt.evaluate(() => document.fonts.ready.then(() => 0)); await W(tt, 450); await W(tr, 450);
    if (!done) same.push([l, n, 'did not load']);
    seen.push(await css(tr));
    for (const [k, p] of [['tt', tt], ['tr', tr]]) {
      const s = await spots(p), w = await words(p);
      if (!n) { first[k] = s; first[k + 'w'] = w; continue; }
      const off = s.filter((x, i) => { const y = (first[k][i] || '').split(','); return x.split(',').some((v, j) => Math.abs(v - y[j]) > 1 || y[j] === undefined); });
      if (s.length !== first[k].length || off.length) moved.push([l, n, k, s.length - first[k].length, off.slice(0, 3)]);
      if (w !== first[k + 'w']) said.push([l, n, k]);
    }
    if (l === 'g4') { const a = await tt.locator('#skinpal img').getAttribute('src'); await tt.locator('#skinpal').click(); await W(tt, 400); pal.push(a !== await tt.locator('#skinpal img').getAttribute('src')); await tt.locator('#skinpal').click(); await W(tt, 300); }
  }
  if (new Set(seen).size !== seen.length) same.push(l);
}
ok('every color way has its own set of colors', !same.length, same);
ok('nothing moves from one color way to the next', !moved.length, moved);
ok('and no words change', !said.length, said);
ok('the pop star still changes outfits in each of his', pal.length === 3 && pal.every(Boolean), pal);

// RISA prints in two inks, icons included.
const inks = async (n, icons) => { await tr.evaluate(([n, icons]) => SKIN.set({ look: 'b', icons, way: { b: n } }), [n, icons]); await W(tr, 600); return tr.evaluate(async () => {
  const im = new Image(); im.src = document.querySelector('#nav .tab image').getAttribute('href'); await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let r = 255, g = 255, b = 255; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 250 && d[i] + d[i + 1] + d[i + 2] < r + g + b) [r, g, b] = [d[i], d[i + 1], d[i + 2]]; return [r, g, b]; }); };
const cat = [await inks(0, 'ham'), await inks(1, 'ham'), await inks(2, 'ham')], dark = c => c.indexOf(Math.max(...c)), want = [0, 2, 1];
ok("its icons are printed in the color way's darker ink: burgundy, violet and pine", cat.every((c, i) => dark(c) === want[i]), cat);

// A saved pick that makes no sense, and a file that can't load.
await tr.evaluate(k => localStorage.setItem(k, JSON.stringify({ look: 'g3', icons: '', fit: 0, way: { g3: 9, zz: 1, h: 'x' } })), SK); await tr.reload(); await W(tr, 1000);
ok('a color way that does not exist falls back to the first', await css(tr) === noon && JSON.stringify(await tr.evaluate(() => SKIN.pick.way)) === '{}', await tr.evaluate(() => SKIN.pick));
await ctx.route('**/looks/i-2.js*', r => r.abort()); await tr.goto(SITE + '#/settings'); await W(tr, 700);
await tr.locator('[data-a="skin-look"][data-v="i"]').click(); await W(tr, 900); const before = await css(tr); await tr.locator('[data-a="skin-way"][data-v="1"]').click(); await W(tr, 700);
ok("one that can't load says so and leaves everything alone", /didn't load/.test(await tr.locator('#toast').textContent()) && await css(tr) === before && (await list(tr))[0][1]);
await tr.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
await tr.locator('[data-a="skin-way"][data-v="2"]').click(); await W(tr, 900);
ok('a view only copy can pick one too', await css(tr) !== before && (await saved(tr)).way.i === 2, await saved(tr));
ok('no errors on any page', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await browser.close(); process.exit(fails ? 1 : 0);
