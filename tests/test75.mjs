// Phase 21, looks and icon sets: Settings in both apps has a Look and icons group, a pick changes both apps on this
// device and stays after a reload, the original look comes back untouched, any icon set goes on any look, no words
// change, the pop star changes outfits, the two color settings step aside while a look is on, and a view only copy can
// pick one too. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SK = 'crucibleborn-skin';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color) => ({ id, name, icon, color, on: true, custom: false, panel: false });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c'), stage('inks', 'Inks', 'nib', '#c4ebff')], checklist: [], ptypes: [], issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')], ck: {}, sp: {} }] }], cur: 'crucibleborn' };
const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{"message":"Not Found"}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([k, s]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
const open = async hash => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(SITE + hash); await p.waitForTimeout(1100); return p; };
const W = (p, ms) => p.waitForTimeout(ms || 250), tap = async (p, s) => { await p.locator(s).first().click(); await W(p, 300); };
const words = p => p.evaluate(() => { const a = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (!n.parentElement.closest('script,style,#skinpal,.skins,#toast,.looks') && n.data.trim()) a.push(n.data.trim()); return a.join('').replace(/\s+/g, ''); });
const svgs = p => p.evaluate(() => [...document.querySelectorAll('#hdr svg,#main svg,#nav svg')].map(s => s.innerHTML).join('|'));

const tt = await open('thumbthumb/#/p/crucibleborn/i/1'), tr = await open('#/p/crucibleborn/i/1');
const first = { tt: await svgs(tt), tr: await svgs(tr), ttw: await words(tt), trw: await words(tr) };
ok('CLASSIC is the apps as they came, with nothing added', await tt.evaluate(() => !document.documentElement.dataset.skin && !document.getElementById('skincss').textContent && !document.getElementById('skinpal')) && await tr.evaluate(() => !document.documentElement.dataset.skin));

await tap(tt, '[data-a="set-open"]');
ok('ThumbThumb Settings has ten looks and sixteen icon choices, each with its explanation', await tt.locator('#set [data-a="skin-look"]').count() === 10 && await tt.locator('#set [data-a="skin-icons"]').count() === 16 && await tt.evaluate(() => [...document.querySelectorAll('#set [data-a^="skin-"]')].every(b => b.title.length > 20)));
await tt.locator('#set [data-a="skin-look"][data-v="g4"]').click(); await W(tt, 900);
ok('picking one puts it on right there, with Settings still open', await tt.evaluate(() => document.documentElement.dataset.skin === 'g4' && document.getElementById('skincss').textContent.length > 9000 && !document.getElementById('set').hidden) && await tt.locator('#set [data-v="g4"].on').count() === 1);
ok('the tracker, open in another tab, follows', await tr.evaluate(() => document.documentElement.dataset.skin) === 'g4');
ok('the colors of the original look step aside, and say how to get them back', await tt.locator('#set [data-a="look"]').count() === 0 && /Yours come back when you pick CLASSIC/.test(await tt.locator('#set [data-g="colors"]').textContent()));
ok('the top bar logo is a drawing from the icon set', await tt.evaluate(() => { const i = document.querySelector('#hdr .logo svg image'); return !!i && /^data:image\/png/.test(i.getAttribute('href')); }));
await tap(tt, '[data-a="set-close"]');
ok('no words change in ThumbThumb', await words(tt) === first.ttw);
ok('no words change in the tracker', await words(tr) === first.trw);

ok('the pop star stands in the corner', await tt.locator('#skinpal').isVisible() && await tr.locator('#skinpal').isVisible());
const face = () => tt.locator('#skinpal img').getAttribute('src'), one = await face();
await tt.locator('#skinpal').click(); await W(tt, 600);
const two = await face();
ok('tapping him changes his outfit', one !== two && await tt.evaluate(k => JSON.parse(localStorage.getItem(k)).fit, SK) === 1);
await tt.reload(); await W(tt, 1100);
ok('a reload keeps the look, the icons and the outfit', await tt.evaluate(() => document.documentElement.dataset.skin) === 'g4' && await face() === two);
ok('the look is on before the page draws', await tt.evaluate(async () => { const t = await (await fetch(location.pathname)).text(); return t.indexOf('SKIN.start()') < t.indexOf('</head>') && document.getElementById('skincss').parentElement === document.head; }));
await tt.setViewportSize({ width: 820, height: 1180 }); await W(tt);
ok('he stays out of the way on a narrow screen', !(await tt.locator('#skinpal').isVisible()));
await tt.setViewportSize({ width: 1194, height: 834 }); await W(tt);

// every look, with an icon set that isn't its own
for (const [l, i] of [['a', 'frog'], ['b', 'tutu'], ['c', 'bear'], ['g', 'peng'], ['g2', 'tab'], ['g3', 'pop'], ['h', 'g3b'], ['i', 'ham'], ['g4', 'none']]) {
  const r = await tr.evaluate(async ([l, i]) => { const done = await SKIN.set({ look: l, icons: i }); await new Promise(r => setTimeout(r, 350)); const pics = [...document.querySelectorAll('#main svg image')].filter(e => (e.getAttribute('href') || '').length > 900).length; return { done, on: document.documentElement.dataset.skin, pics }; }, [l, i]);
  ok(`${l} with ${i}`, r.done && r.on === l && (i === 'none' ? r.pics === 0 : r.pics > 0) && await words(tr) === first.trw, r);
}
// What's picked, marked, shut, wrong or a warning has to look different in every look, the way it does in the original.
// This finds those classes in each app's own CSS, flips every one that's on the page and compares how it's drawn.
const states = p => p.evaluate(() => {
  const P = ['color', 'backgroundColor', 'backgroundImage', 'borderTopColor', 'borderTopWidth', 'borderTopStyle', 'borderBottomColor', 'borderBottomWidth', 'outlineStyle', 'outlineColor', 'outlineWidth', 'boxShadow', 'opacity', 'filter', 'fontWeight', 'textDecorationLine', 'fill', 'stroke', 'visibility', 'display', 'transform', 'borderImageSource', 'content'];
  const one = (e, ps) => { const c = getComputedStyle(e, ps); return P.map(k => c[k]).join('~'); }, sig = e => [e, ...[...e.querySelectorAll('*')].slice(0, 60)].map(x => one(x) + one(x, '::before') + one(x, '::after')).join('|');
  const sels = new Set(), walk = rs => { for (const r of rs) { if (r.selectorText) r.selectorText.split(',').forEach(x => sels.add(x.trim())); else if (r.cssRules && (!r.media || matchMedia(r.media.mediaText).matches)) walk(r.cssRules); } };
  for (const x of document.styleSheets) if (!/^skin/.test((x.ownerNode && x.ownerNode.id) || '')) walk(x.cssRules);
  const NAMES = /^(on|maybe|off|done|sel|marked|broke|cur|hid|na|gone|opening|bad|busy|need|saving|error|conflict|ok|wrong|warn|part|locked|lock|open)$/, out = {};
  for (const s0 of sels) {
    const parts = s0.replace(/::?(before|after|hover|focus-visible|focus-within|focus|active|first-child|last-child|disabled|placeholder|-webkit-[\w-]+|-moz-[\w-]+)/g, '').split(/(\s*[>+~]\s*|\s+)/); let pre = '';
    for (const c of parts) {
      for (const [, k] of c.matchAll(/\.([\w-]+)/g)) if (NAMES.test(k)) {
        const base = pre + c.split('.' + k).join(''), key = base + ' ' + k; if (!base.trim() || /[>+~\s]$/.test(base) || key in out) continue;
        let t; try { t = [...document.querySelectorAll(base)].find(e => e.getBoundingClientRect().width > 0); } catch (e) { continue; } if (!t) continue;
        const mk = t.style.getPropertyValue('--mk'); t.style.setProperty('--mk', '#e01060');
        const a = sig(t); t.classList.toggle(k); const b = sig(t); t.classList.toggle(k);
        if (mk) t.style.setProperty('--mk', mk); else t.style.removeProperty('--mk');
        out[key] = a !== b;
      }
      pre += c;
    }
  }
  return out;
});
await tt.evaluate(() => SKIN.set({ look: '', icons: '' })); await W(tt, 400); await W(tr, 500);
// with a page picked on the board and a page's card open in the tracker, so what they hold gets checked too
await tt.locator('#board .tile.story').first().click(); await W(tt, 500); await tt.locator('#bar [data-v="outlines"]').first().click(); await W(tt, 400); await tr.locator('#main .pages .pg').first().click(); await W(tr, 600);
const plain = { tt: await states(tt), tr: await states(tr) }, flat = [], papers = [];   // YOUTOPIA's background is a layer of its own, so it can stay put
const WAYS = l => (l === 'g3' ? [0, 1, 2, 3] : l ? [0, 1, 2] : [0]);   // YOUTOPIA has a fourth color way, Cotton Candy
for (const l of ['a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) for (const w of WAYS(l)) {
  await tt.evaluate(([l, w]) => SKIN.set({ look: l, icons: '', way: { [l]: w } }), [l, w]); await W(tt, 450); await W(tr, 450);
  for (const [n, p] of [['tt', tt], ['tr', tr]]) { const now = await states(p); for (const k in now) if (!now[k] && plain[n][k]) flat.push(`${l}-${w + 1} ${n} ${k}`); papers.push([l, n, await p.evaluate(() => [getComputedStyle(document.body), getComputedStyle(document.body, '::before')].map(c => c.backgroundImage).find(b => b !== 'none') || 'none').then(b => b.slice(0, 60))]); }
}
ok('picked, marked, wrong and warning things still stand out in every look and color way', Object.keys(plain.tt).length > 9 && Object.keys(plain.tr).length > 5 && !flat.length, flat);
await tr.keyboard.press('Escape'); await W(tr, 300); if (await tr.locator('#sheet.open').count()) { await tr.locator('#sheet [data-a="sheet-close"]').last().click(); await W(tr, 300); } await tt.keyboard.press('Escape'); await W(tt, 400);
ok('three looks sit on the red graph paper in both apps, and the rest bring a background', papers.every(([l, , b]) => (/^linear-gradient\(rgba\(214, 48, 49/.test(b)) === 'abc'.includes(l) && b !== 'none'), papers);
ok('an icon set works on the original look too', await tr.evaluate(async () => { await SKIN.set({ look: '', icons: 'tutu' }); await new Promise(r => setTimeout(r, 200)); return !document.documentElement.dataset.skin && document.querySelectorAll('#main svg image').length > 0; }));
await tr.evaluate(() => SKIN.set({ look: '', icons: '' })); await W(tr, 400); await W(tt, 500);
ok('going back to Original puts every drawing back the way it was', await svgs(tr) === first.tr && await svgs(tt) === first.tt);
ok('and takes the pop star and the colors away', await tr.evaluate(() => !document.getElementById('skinpal') && !document.getElementById('skincss').textContent && !!document.documentElement.style.getPropertyValue('--hdr-c')));

await tr.goto(SITE + '#/settings'); await tr.reload(); await W(tr, 900);
await tap(tr, '[data-sec="s-skin"] .sechead');
ok("the tracker's Settings has the same two lists", await tr.locator('[data-sec="s-skin"] [data-a="skin-look"]').count() === 10 && await tr.locator('[data-sec="s-skin"] [data-a="skin-icons"]').count() === 16);
const plainPick = [], faint = [];
for (const l of ['', 'a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) for (const w of WAYS(l)) {
  await tr.evaluate(([l, w]) => SKIN.set({ look: l, icons: '', way: { [l]: w } }), [l, w]); await W(tr, 500);
  if (!(await tr.evaluate(l => { const b = v => { const c = getComputedStyle(document.querySelector(`[data-a="skin-look"][data-v="${v}"]`)); return c.backgroundColor + c.borderImageSource; }; return b(l) !== b(l === 'a' ? 'b' : 'a'); }, l))) plainPick.push([l, w]);
  const c = await tr.evaluate(() => { const L = s => { const [r, g, b] = s.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; }; return Math.min(...[...document.querySelectorAll('.skins button')].filter(b => getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)').map(b => { const k = getComputedStyle(b), x = L(k.color), y = L(k.backgroundColor); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); })); });
  if (c < 3) faint.push([l, w, c]);
}
ok('and every name on it can be read', !faint.length, faint);
ok('the picked look stands out in the list, in every look', !plainPick.length, plainPick);
await tr.evaluate(() => SKIN.set({ look: '', icons: '' })); await W(tr, 400);
await tr.reload(); await W(tr, 900);
await ctx.route('**/looks/h.js*', r => r.abort());
await tr.locator('[data-a="skin-look"][data-v="h"]').click(); await W(tr, 500);
ok("a look that can't load says so and leaves everything alone", /didn't load/.test(await tr.locator('#toast').textContent()) && !(await tr.evaluate(() => document.documentElement.dataset.skin)));
// A copy with no key can wear a look too. The rest of a visitor's Settings stays shut.
await tr.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
await tr.locator('[data-a="skin-look"][data-v="i"]').click(); await W(tr, 900);
ok('a view only copy can pick a look', await tr.evaluate(() => document.documentElement.dataset.skin) === 'i');
ok('no errors in the console', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await browser.close(); process.exit(fails ? 1 : 0);
