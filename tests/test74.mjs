// Phase 14, ThumbThumb's quick wins: Stop takes back an unchanged Rearrange copy (row 139), touch-ups by panel in
// Tracker & Notes (140), one tap shows a layout or a version and Compare waits for two (142, Going ahead 8), Make it a
// spread centered in Sketch & Edit's top bar (146), Count the sheets at the top of Layouts of this board (147), the
// Layout tab in colored groups (148), 36 point touch targets (168), a bar that fits its tab and stays shut after a drag
// (169), a Drawings switch in Send (170), Change the key that checks first (173), Flip through from the front cover
// (174), the version tag counting in made order (Going ahead 6), As a maybe (Going ahead 3), and no second notes line
// (Going ahead 4). Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, extra) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, extra || {});
const P1 = { id: 'pa', d: {} }, P2 = { id: 'pb', d: {} };
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 12, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false), stage('inks', 'Inks', 'inks', '#9ad', true)],
    issues: [{ id: 'iss1', n: 1, pages: 6, colors: { story: 'babyblue', match: true },
      pg: [pg('g1', { pn: [P1, P2], fx: [{ id: 'f1', text: 'Add petals', pl: 'pb' }, { id: 'f2', text: 'Fix the hand', pl: 'pa' }, { id: 'f3', text: 'Darken the sky' }, { id: 'f4', text: 'Line weight', pl: 'pb' }, { id: 'f5', text: 'Old one', pl: 'pa', done: true }] }), pg('g2'), pg('g3'), pg('g4'), pg('g5'), pg('g6')] }] }], log: [], lastBackup: 0 };
const SEED = [{ id: 'k1', t: 'box', x: 60, y: 60, w: 600, h: 500, s: 12 }, { id: 'k2', t: 'box', x: 60, y: 600, w: 600, h: 500, s: 12 }];
let ghMode = 'none';
async function gh(r) {
  const u = new URL(r.request().url()), m = r.request().method(), auth = r.request().headers().authorization || '';
  const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
  if (ghMode === 'bad' && /NEWBAD/.test(auth)) return json(401, { message: 'Bad credentials' });
  if (/\/repos\/thecrucibleborn\/thumbthumb$/.test(u.pathname) && m === 'GET') return json(200, { private: true, permissions: { push: true } });
  if (/sync-check\.txt$/.test(u.pathname)) return m === 'PUT' ? json(201, { content: { sha: 's' } }) : json(404, {});
  return json(404, { message: 'Not Found' });
}
async function context(dev, key) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', gh);
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, key]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); if (key) localStorage.setItem(k + '-github-key', key); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data), key || '']);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const tap = async (page, sel) => { await page.locator(sel).first().click(); await W(page, 250); };
const item = (page, k) => page.evaluate(k => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[k])), k);
async function setUp(page) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
}
async function pick(page, k) {
  const on = await page.evaluate(k => { const t = window.__thumbthumb, s = t.sel; return !!s && s.kind === 'item' && t.board.items[k] && s.id === t.board.items[k].id; }, k);
  if (!on) { await page.locator(`#board .tile.story[data-k="${k}"]`).click(); await W(page); }
}
async function openEd(page, k) {
  await pick(page, k);
  await tap(page, '#bar [data-a="bartab"][data-v="art"]');
  await tap(page, '#bar [data-a="draw"]'); await W(page, 500);
}
const IPAD = devices['iPad Pro 11 landscape'], COMPUTER = { viewport: { width: 1440, height: 900 } }, PHONE = devices['iPhone 13'];

for (const [name, dev] of [['iPad held sideways', IPAD], ['computer', COMPUTER]]) {
  const { ctx, page } = await context(dev);
  await setUp(page);
  const before = await item(page, 0);
  // Row 139: Stop with nothing changed takes the copy back.
  await openEd(page, 0);
  await tap(page, '#ed [data-a="ed-rr"]');
  let it = await item(page, 0);
  ok(`${name}: Rearrange makes a copy called Rearranged`, it.vn === 'Rearranged' && (it.vers || []).length === 1, { vn: it.vn });
  await tap(page, '#ed [data-a="rr-done"]'); await W(page, 300);
  it = await item(page, 0);
  ok(`${name}: Stop with nothing changed takes the copy back`, !it.vers && !it.vn && JSON.stringify(it.ed) === JSON.stringify(before.ed), { vn: it.vn, vers: (it.vers || []).length });
  ok(`${name}: and says so`, /Nothing changed, so the Rearranged copy is gone and Version 1 is showing again/.test(await page.locator('#toast').textContent()));
  // Closing Sketch & Edit from Rearrange does the same.
  await tap(page, '#ed [data-a="ed-rr"]');
  await tap(page, '#ed [data-a="ed-done"]'); await W(page, 300);
  it = await item(page, 0);
  ok(`${name}: Done from an unchanged Rearrange takes the copy back too`, !it.vers && !it.vn);
  // A change keeps the copy.
  await openEd(page, 0);
  await tap(page, '#ed [data-a="ed-rr"]');
  await page.evaluate(() => { const t = window.__thumbthumb, b = t.board.items[0]; b.ed = b.ed.concat([{ id: 'wz', t: 'box', x: 700, y: 100, w: 200, h: 200, s: 12 }]); });
  await tap(page, '#ed [data-a="rr-done"]'); await W(page, 300);
  it = await item(page, 0);
  ok(`${name}: Stop after a change keeps the copy`, it.vn === 'Rearranged' && (it.vers || []).length === 1 && it.vers[0].name === 'Version 1');
  await tap(page, '#ed [data-a="ed-done"]'); await W(page, 300);
  // Going ahead 6: the tag counts in the order the versions were made.
  ok(`${name}: the tile says v2 while Rearranged shows`, (await page.locator('#board .tile.story[data-k="0"] .verpill').textContent()).trim() === 'v2');
  // Going ahead 8 and row 142: one tap shows a version.
  await pick(page, 0);
  await tap(page, '#bar [data-a="bartab"][data-v="art"]');
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  ok(`${name}: the versions list keeps the order they were made`, JSON.stringify(await page.locator('#pick .pcard b').evaluateAll(els => els.map(e => e.textContent.trim()).filter(t => /Version|Rearranged/.test(t)))) === JSON.stringify(['Version 1', 'Rearranged']));
  await tap(page, '#pick .pcard:not(.cur)'); await W(page, 300);
  it = await item(page, 0);
  ok(`${name}: one tap shows Version 1 and closes the list`, it.vn === 'Version 1' && await page.locator('#pick').isHidden());
  ok(`${name}: the tile says v1 now`, (await page.locator('#board .tile.story[data-k="0"] .verpill').textContent()).trim() === 'v1');
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  ok(`${name}: the list stays in made order after switching`, JSON.stringify(await page.locator('#pick .pcard').evaluateAll(els => els.map(e => e.classList.contains('cur')))) === '[true,false]');
  await page.keyboard.press('Escape'); await W(page, 300);
  // Row 147 and row 142: Count the sheets at the top of the layouts, and Compare only with two.
  await tap(page, '#hdr .laypick');
  ok(`${name}: Count the sheets is the first thing in Layouts of this board`, await page.locator('#pick .overbody > .pcalc.top:first-child').count() === 1);
  ok(`${name}: Compare stays hidden with one layout`, await page.locator('#pick [data-a="pick-cmp"]').count() === 0);
  await tap(page, '#pick [data-a="pick-new"][data-v="new"]'); await W(page, 300);
  const lays = await page.evaluate(() => window.__thumbthumb.board.lays.length);
  if (await page.locator('#pick').isHidden()) await tap(page, '#hdr .laypick');
  ok(`${name}: Compare shows up with two layouts`, lays === 1 && await page.locator('#pick [data-a="pick-cmp"]').count() === 1);
  const showing = await page.evaluate(() => window.__thumbthumb.board.ln);
  await tap(page, '#pick .pcard:not(.cur)'); await W(page, 400);
  ok(`${name}: one tap on the other layout shows it and closes the panel`, (await page.evaluate(() => window.__thumbthumb.board.ln)) !== showing && await page.locator('#pick').isHidden());
  await tap(page, '#hdr [data-a="add-menu"]');
  ok(`${name}: Count the sheets is out of the Add menu`, await page.locator('#hdr .pcalc').count() === 0);
  await page.keyboard.press('Escape'); await W(page, 200);
  // Row 146: Make it a spread sits centered between Rearrange and Keys.
  await openEd(page, 1);
  const pos = await page.evaluate(() => { const b = s => document.querySelector('#ed .edtop ' + s).getBoundingClientRect(); const rr = b('[data-a="ed-rr"]'), sp = b('[data-a="ed-spread"]'), k = b('[data-a="ed-keys"]'); return { gapL: sp.left - rr.right, gapR: k.left - sp.right }; });
  ok(`${name}: Make it a spread is centered between Rearrange and Keys`, Math.abs(pos.gapL - pos.gapR) <= 2 && pos.gapL > 8, pos);
  await tap(page, '#ed [data-a="ed-done"]'); await W(page, 300);
  // Row 148: the Layout tab in labeled, colored groups.
  await pick(page, 1);
  await tap(page, '#bar [data-a="bartab"][data-v="layout"]');
  const grps = await page.locator('#bar .lgrp').evaluateAll(els => els.map(e => ({ h: e.querySelector('h5').textContent, bg: getComputedStyle(e).backgroundColor, del: !!e.querySelector('[data-a="del"]') })));
  ok(`${name}: the Layout tab has five labeled groups`, JSON.stringify(grps.map(g => g.h)) === JSON.stringify(['Move this page', 'Add a page', 'Join', 'Copy and cut', 'Off the board']), grps);
  ok(`${name}: each group has its own color`, new Set(grps.map(g => g.bg)).size === 5);
  ok(`${name}: Take it off sits alone in the last group`, grps[4].del && grps.slice(0, 4).every(g => !g.del) && await page.locator('#bar .lgrp.del button').count() === 1);
  // Row 169: the bar fits its tab.
  const hLay = await page.locator('#bar .barbody').evaluate(e => e.getBoundingClientRect().height);
  await tap(page, '#bar [data-a="bartab"][data-v="notes"]');
  // Row 140 and Going ahead 4: touch-ups by panel, and one line about notes, not two.
  await pick(page, 0);
  const fx = await page.locator('#bar .tfx li').evaluateAll(els => els.map(e => e.textContent.trim()));
  ok(`${name}: touch-ups say their panel, whole page first, the same panel together`, JSON.stringify(fx) === JSON.stringify(['Whole page: Darken the sky', 'Panel 1: Fix the hand', 'Panel 2: Add petals', 'Panel 2: Line weight']), fx);
  ok(`${name}: the line under the notes box is gone`, await page.locator('#bar .tnsay:visible').count() === 0 && !/Same as in the tracker/.test(await page.locator('#bar').textContent()));
  const hNotes = await page.locator('#bar .barbody').evaluate(e => e.getBoundingClientRect().height);
  ok(`${name}: the bar takes only the room its tab needs`, Math.abs(hLay - hNotes) > 4, { hLay, hNotes });
  // Going ahead 3
  await tap(page, '[data-a="key-toggle"]');
  ok(`${name}: What the signs mean says As a maybe`, /As a maybe: /.test(await page.locator('body').textContent()) && !/Its maybe/.test(await page.locator('body').textContent()));
  await tap(page, '[data-a="key-toggle"]');
  // Row 174: Flip through starts at the front cover while the covers show, and at page 1 while they're hidden.
  await tap(page, '#bar [data-a="desel"]');
  await page.evaluate(() => { window.__thumbthumb.board.showCover = true; });
  await tap(page, '#hdr [data-a="flip-open"]'); await W(page, 300);
  ok(`${name}: with the covers showing, Flip through starts at the front cover`, /cover/i.test(await page.locator('#flip .fliphead b').textContent()), await page.locator('#flip .fliphead b').textContent());
  await page.keyboard.press('Escape'); await W(page, 300);
  await page.evaluate(() => { window.__thumbthumb.board.showCover = false; });
  await tap(page, '#hdr [data-a="flip-open"]'); await W(page, 300);
  ok(`${name}: with the covers hidden, it starts at page 1`, /Page 1\b/.test(await page.locator('#flip .fliphead b').textContent()), await page.locator('#flip .fliphead b').textContent());
  await page.keyboard.press('Escape'); await W(page, 300);
  await ctx.close();
}

// Row 168: on a touch screen every control gives at least 36 points; a computer keeps its sizes.
{
  const { ctx, page } = await context(IPAD);
  await setUp(page);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  const sz = await page.evaluate(() => { const h = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return Math.min(b.width, b.height); }; return { tab: h('#bar .bartab'), zoom: h('.zbtn'), key: h('.statbtn'), fold: h('#bar .x') }; });
  ok('iPad: bar tabs, zoom, What the signs mean and the bar buttons are 36 or more', Object.values(sz).every(v => v === null || v >= 36), sz);
  const star = await page.evaluate(() => { const s = document.querySelector('#board .turnstar'); if (!s) return null; const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; const at = (dx, dy) => { const e = document.elementFromPoint(x + dx, y + dy); return !!e && !!e.closest('.turnstar'); }; return { w: b.width, ring: at(17, 0) && at(-17, 0) && at(0, -17) }; });
  ok('iPad: a page turn star keeps its size with a tap ring around it', !star || (star.w < 36 && star.ring), star);
  await tap(page, '#bar [data-a="bartab"][data-v="art"]');
  await tap(page, '#bar [data-a="draw"]'); await W(page, 500);
  const edsz = await page.evaluate(() => { const m = s => Math.min(...[...document.querySelectorAll(s)].filter(e => e.offsetParent).map(e => { const b = e.getBoundingClientRect(); return Math.min(b.width, b.height); })); return { head: m('#ed .edghead'), layer: m('#ed .lbtn'), swatch: m('#ed .swatch') }; });
  ok('iPad: Sketch & Edit fold headers, layer buttons and color dots are 36 or more', Object.values(edsz).every(v => v >= 36 || v === Infinity), edsz);
  await ctx.close();
  const c2 = await context(COMPUTER);
  await setUp(c2.page);
  ok('computer: the zoom buttons keep their size', (await c2.page.locator('.zbtn').first().evaluate(e => e.getBoundingClientRect().width)) === 30);
  // Row 169: a drag doesn't open the bar, and the bar remembers being folded.
  const a = await c2.page.locator('#board .tile.story[data-k="3"]').boundingBox(), b = await c2.page.locator('#board .tile.story[data-k="0"]').boundingBox();
  await c2.page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await c2.page.mouse.down();
  await c2.page.mouse.move(a.x + a.width / 2 + 20, a.y + a.height / 2, { steps: 4 });
  await c2.page.mouse.move(b.x + 8, b.y + b.height / 2, { steps: 12 }); await c2.page.mouse.up(); await W(c2.page, 500);
  const moved = await c2.page.evaluate(() => window.__thumbthumb.board.items.map(i => i.ref).join(','));
  ok('computer: the drag moved the page', moved.startsWith('g4,'), moved);
  ok('computer: and the bar stayed shut', (await c2.page.evaluate(() => window.__thumbthumb.sel)) === null && await c2.page.locator('#bar .barbody').count() === 0);
  await c2.page.locator('#board .tile.story[data-k="1"]').click(); await W(c2.page);
  await tap(c2.page, '#bar [data-a="bar-fold"]');
  await c2.page.reload(); await W(c2.page, 900);
  await c2.page.locator('#board .tile.story[data-k="2"]').click(); await W(c2.page);
  ok('computer: a folded bar stays folded on the next page and after a reload', await c2.page.locator('#bar .in.folded').count() === 1);
  await c2.ctx.close();
}

// Row 170: Send's Drawings switch, off to start, with the word Public first.
{
  const { ctx, page } = await context(COMPUTER, 'github_pat_' + 'B'.repeat(70));
  await setUp(page);
  await page.evaluate(async () => { const b = window.__thumbthumb.board; b.items[1].pic = 'pfake'; await window.__thumbthumb.saveNow(); });
  const off = await page.evaluate(() => window.__thumbthumb.sendPlan(false)), on = await page.evaluate(() => window.__thumbthumb.sendPlan(true));
  ok('Drawings off: a page with only a drawing needs no screenshot', !off.shots.includes('Page 1') && off.shots.includes('Page 2'), off);
  ok('Drawings on: it does', on.shots.includes('Page 1') && on.shots.includes('Page 2'), on);
  await tap(page, '#hdr [data-a="send-open"]'); await W(page, 400);
  ok('Page art starts off', await page.locator('#send [data-a="send-part"][data-v="pics"]').getAttribute('aria-checked') === 'false' && /Public: turn this on to show the art for this page/.test(await page.locator('#send').textContent()));
  await page.locator('#send [data-a="send-part"][data-v="pics"]').click(); await W(page, 200);
  const sw = page.locator('#send [data-a="send-part"][data-v="drw"]');
  ok('Send has a Drawings switch under Screenshots, off to start', await sw.count() === 1 && await sw.getAttribute('aria-checked') === 'false');
  ok('the Page art line starts with Public', /Public: this page art shows on your progress page/.test(await page.locator('#send').textContent()));
  await sw.click(); await W(page, 300);
  ok('turning Drawings on counts the drawn page too', /Public: the art for these 2 pages/.test(await page.locator('#send').textContent()));
  await ctx.close();
}

// Row 173: Change the key checks the new key before it swaps.
{
  const OLD = 'github_pat_' + 'B'.repeat(70);
  const { ctx, page } = await context(COMPUTER, OLD);
  await setUp(page);
  await tap(page, '#hdr [data-a="set-open"]'); await W(page, 300);
  const sec = page.locator('#set [data-a="key-change"]');
  if (!(await sec.isVisible())) await page.locator('#set [data-sec] summary, #set .sethead').filter({ hasText: /Sync/ }).first().click().catch(() => {});
  await tap(page, '#set [data-a="key-change"]');
  ok('Change the key opens a box to paste the new key', await page.locator('#set form[data-form="ghkey2"] input[name="key"]').isVisible());
  await page.locator('#ghkey2').fill('nope'); await tap(page, '#set form[data-form="ghkey2"] button[type="submit"]');
  ok('a key that looks wrong is turned down and the old one stays', /doesn't look like a GitHub key/.test(await page.locator('#set .keysay').textContent()) && (await page.evaluate(k => localStorage.getItem(k), KEY + '-github-key')) === OLD);
  ghMode = 'bad';
  await page.locator('#ghkey2').fill('github_pat_NEWBAD' + 'C'.repeat(60)); await tap(page, '#set form[data-form="ghkey2"] button[type="submit"]'); await W(page, 800);
  ok('a key GitHub turns down keeps the old key in use', /turned that key down/.test(await page.locator('#set .keysay').textContent()) && /old key is still in use/.test(await page.locator('#set .keysay').textContent()) && (await page.evaluate(k => localStorage.getItem(k), KEY + '-github-key')) === OLD);
  ghMode = 'none';
  const NEW = 'github_pat_' + 'D'.repeat(70);
  await page.locator('#ghkey2').fill(NEW); await tap(page, '#set form[data-form="ghkey2"] button[type="submit"]'); await W(page, 800);
  ok('a key that works takes the old one\'s place', (await page.evaluate(k => localStorage.getItem(k), KEY + '-github-key')) === NEW && await page.locator('#set form[data-form="ghkey2"]').count() === 0);
  await tap(page, '#set [data-a="key-change"]');
  await tap(page, '#set [data-a="key-off"]'); await W(page, 300);
  ok('Take the key off is still there, inside Change the key', !(await page.evaluate(k => localStorage.getItem(k), KEY + '-github-key')));
  await ctx.close();
}

// The phone still opens everything.
{
  const { ctx, page } = await context(PHONE);
  await setUp(page);
  await page.locator('#board .tile.story[data-k="0"]').tap(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="layout"]').tap(); await W(page);
  ok('phone: the Layout tab shows its groups', await page.locator('#bar .lgrp').count() === 5);
  await ctx.close();
}

ok('no errors', errs.length === 0, errs.slice(0, 5));
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
