// Phase 9 part A: the bar. Five more marks for the page, the two kinds called Marks for Page Placement and Marks for
// Page Fixes with big headings, three columns in the Marks tab on a wide screen, a color for each tab on its icon, the
// open tab and its buttons, the version picker beside the page name in Sketch & Edit, Flip through asking "Was that a
// good page turn?" from the left, and Tracker & Notes with a big bar and a bar per stage that open the page in the
// tracker. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const OUT = process.env.SHOTS || '/tmp/';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color) => ({ id, name, icon, color, on: true, custom: false, panel: false });
const pg = (id, d) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 21, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c'), stage('pencils', 'Pencils', 'pencil', '#9fd8ff'), stage('inks', 'Inks', 'ink', '#c9b8ff')],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1), i === 3 ? { thumbs: 1, pencils: 1 } : {})) }] }], log: [], lastBackup: 0 };
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, deviceScaleFactor: 1, serviceWorkers: 'block', hasTouch: true });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); }, [KEY, JSON.stringify(data)]);
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await page.waitForTimeout(900);
  return { ctx, page };
}
// Since phase 14 (row 174) Flip through can start at the front cover: step on until a page turn asks its question.
async function toTurn(page) { for (let i = 0; i < 6; i++) { const t = await page.locator('#flip .flipturn').first().textContent().catch(() => ''); if (t && t.trim()) return; await page.locator('#flip [data-a="flip-next"]').click(); await page.waitForTimeout(350); } }
const W = (page, ms) => page.waitForTimeout(ms || 250);
const pick = async (page, k) => { await page.locator(`#board .tile.story[data-k="${k}"]`).click(); await W(page); };
const tab = async (page, t) => { await page.locator(`#bar [data-a="bartab"][data-v="${t}"]`).click(); await W(page, 200); };
const bg = (page, sel) => page.locator(sel).first().evaluate(n => getComputedStyle(n).backgroundColor);
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await pick(page, 3); await tab(page, 'outlines');
  const groups = await page.evaluate(() => [...document.querySelectorAll('#bar .mkgroup')].map(g => ({ head: g.querySelector('.mkhead b').textContent, fs: getComputedStyle(g.querySelector('.mkhead b')).fontSize, marks: [...g.querySelectorAll('[data-a="mark"]')].map(b => ({ name: b.querySelector('b').textContent, short: (b.querySelector('small') || {}).textContent || '', sign: !!b.querySelector('i svg'), tip: b.title })) })));
  ok('the two kinds are Marks for Page Placement and Marks for Page Fixes, in big headings', groups.map(g => g.head).join('|') === 'Marks for Page Placement|Marks for Page Fixes' && groups.every(g => g.fs === '17px'), groups.map(g => [g.head, g.fs]));
  ok('Marks for Page Fixes has the five new marks after Needs work and Check the script', groups[1].marks.map(m => m.name).join('|') === 'Needs work|Check the script|Too crowded|Hard to follow|Check the continuity|Redraw it|Show someone', groups[1].marks.map(m => m.name));
  const all = groups.flatMap(g => g.marks);
  ok('every mark has a sign, a short line and a full explanation', all.length === 13 && all.every(m => m.sign && m.short && m.short.length <= 30 && m.tip.length > 30), all.filter(m => !(m.sign && m.short && m.tip.length > 30)));
  const cols = await page.evaluate(() => ['.mkgroup.sit', '.mkgroup.page', '.mside'].map(s => { const r = document.querySelector('#bar ' + s).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.right)]; }));
  ok('held sideways, the Marks tab has three columns: placement, fixes, then side and links', cols[0][2] <= cols[1][0] && cols[1][2] <= cols[2][0] && Math.abs(cols[0][1] - cols[1][1]) < 4 && Math.abs(cols[0][1] - cols[2][1]) < 4, cols);
  const fit = await page.evaluate(() => { const b = document.querySelector('#bar .barbody'); return { sh: b.scrollHeight, ch: b.clientHeight }; });
  ok('and all of it shows without scrolling', fit.sh <= fit.ch + 1, fit);
  const subs = await page.evaluate(() => [...document.querySelectorAll('#bar .outkey button small')].filter(s => s.scrollWidth > s.clientWidth + 1).map(s => s.textContent));
  ok('no short line is cut off', subs.length === 0, subs);
  await page.screenshot({ path: OUT + 't62-marks.png' });
  // a new mark on a page
  await page.locator('#bar [data-a="mark"][data-v="crowd"]').click(); await W(page);
  let it = await page.evaluate(() => { const x = window.__thumbthumb.board.items[3]; return { wk: x.wk, wmay: !!x.wmay }; });
  const ring = await page.locator('#board .tile.story[data-k="3"]').getAttribute('style');
  ok('Too crowded goes on the page as a page fix, with its brown ring', it.wk === 'crowd' && !it.wmay && /#8d5a2b/i.test(ring || ''), [it, ring]);
  await page.locator('#bar [data-a="mark-may"][data-k="page"][data-v="1"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="mark"][data-v="show"]').click(); await W(page);
  it = await page.evaluate(() => { const x = window.__thumbthumb.board.items[3]; return { wk: x.wk, wmay: !!x.wmay }; });
  ok('and Show someone can go on as a maybe in its place', it.wk === 'show' && it.wmay && /Maybe show someone/.test(await page.locator('#bar .tabdot').getAttribute('title')), it);
  // the tabs' colors
  const want = { layout: 'rgb(220, 239, 255)', art: 'rgb(255, 243, 184)', outlines: 'rgb(239, 230, 255)', notes: 'rgb(217, 246, 230)' };
  const seen = {}, heights = {};
  for (const t of ['layout', 'art', 'outlines', 'notes']) { await tab(page, t); seen[t] = [await bg(page, `#bar .bartab[data-v="${t}"]`), await page.locator('#bar').getAttribute('data-tab')]; heights[t] = Math.round((await page.locator('#bar .in').boundingBox()).height); }
  ok('each tab has its own color when it is open', seen.art[0] === want.art && seen.outlines[0] === want.outlines && seen.notes[0] === want.notes && Object.entries(seen).every(([t, v]) => v[1] === t), seen);
  // Since phase 14 (row 169) the bar fits its tab instead of keeping one size.
  ok('and the bar fits each tab, never taller than its cap', heights.notes !== heights.layout && Object.values(heights).every(h => h < 340), heights);
  await tab(page, 'art');
  ok("the Art tab's buttons are yellow, Sketch & Edit the brightest", (await bg(page, '#bar .barbody .act:not(.draw)')) === want.art && (await bg(page, '#bar .barbody .act.draw')) === 'rgb(255, 229, 92)');
  await tab(page, 'layout');
  // Since phase 14 (row 148) the Layout tab's buttons are white inside colored group boxes, and Delete stays pink.
  const lay = [await bg(page, '#bar .barbody .act[data-a="add-near"]'), await bg(page, '#bar .barbody .act.warn'), await bg(page, '#bar .lgrp')];
  ok("the Layout tab's buttons sit in colored boxes, and Delete stays pink", lay[0] === 'rgb(255, 255, 255)' && lay[1] === 'rgb(255, 224, 224)' && lay[2] === 'rgb(223, 243, 255)', lay);
  const icons = await page.evaluate(() => ['layout', 'notes'].map(t => document.querySelector(`#bar .bartab[data-v="${t}"] svg`).innerHTML));
  ok('the Layout and Tracker & Notes icons have colors of their own', /#bfe4fa/.test(icons[0]) && /#ffc9e3/.test(icons[0]) && /#bff0d4/.test(icons[1]), icons);
  // Tracker & Notes
  await tab(page, 'notes');
  const tn = await page.evaluate(() => ({ big: document.querySelector('#bar .tbig .tbl').textContent, bigW: document.querySelector('#bar .tbig .pbar i').style.width, href: document.querySelector('#bar .tbig').getAttribute('href'), go: document.querySelector('#bar .golink').getAttribute('href'), stages: [...document.querySelectorAll('#bar .tsbar')].map(a => [a.querySelector('.tbl span').textContent, a.querySelector('.pbar i').style.width, a.getAttribute('href')]), sideBySide: (() => { const a = document.querySelector('#bar .tnbars').getBoundingClientRect(), b = document.querySelector('#bar .tnbox').getBoundingClientRect(); return b.left >= a.right - 1 && Math.abs(a.top - b.top) < 4; })() }));
  ok('Tracker & Notes has one big bar for the whole page', /All stages/.test(tn.big) && /66% done/.test(tn.big) && tn.bigW === '66%', tn);
  ok('and a bar for each stage', JSON.stringify(tn.stages.map(s => [s[0], s[1]])) === JSON.stringify([['Thumbnails', '100%'], ['Pencils', '100%'], ['Inks', '0%']]), tn.stages);
  ok('tapping any bar opens this page in the tracker', tn.href === tn.go && tn.stages.every(s => s[2] === tn.go) && /\/pg\/4$/.test(tn.go), tn);
  ok('held sideways, the bars sit beside the notes', tn.sideBySide);
  await page.screenshot({ path: OUT + 't62-notes.png' });
  // the Key lists every mark
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('.status .keychip').click(); await W(page, 300);
  ok('the Key lists all thirteen marks under the two new headings', await page.locator('#key .keylist .kring:not(.maybe)').count() === 13 && (await page.locator('#key .keylist .khead').allTextContents()).join('|') === 'Marks for Page Placement|Marks for Page Fixes');
  await page.locator('#key [data-a="key-toggle"]').click(); await W(page, 200);
  // Sketch & Edit: versions beside the page name
  await pick(page, 2); await tab(page, 'art');
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
  const after = await page.evaluate(() => { const n = document.querySelector('#ed .edtop [data-a="ed-next"]').nextElementSibling; return n ? n.outerHTML.slice(0, 120) : ''; });
  // Since phase 14 (row 146) Make it a spread sits on its own between Rearrange and Keys.
  const spread = await page.evaluate(() => !!document.querySelector('#ed .edtop [data-a="ed-rr"] + .edgap + [data-a="ed-spread"]'));
  ok('in Sketch & Edit the version picker sits right beside the page name and arrows, and Make it a spread stands apart', /verpick/.test(after) && spread, after);
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 400);
  // Flip through
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('#hdr [data-a="flip-open"]').first().click(); await W(page, 500);
  await toTurn(page);
  const fl = await page.evaluate(() => { const t = document.querySelector('#flip .flipturn'), b = document.querySelector('#flip .flipbook'); return { text: t.textContent.trim(), dl: Math.round(t.getBoundingClientRect().left - b.getBoundingClientRect().left), tip: t.title }; });
  ok('Flip through asks "Was that a good page turn?" from the left edge of the pages', fl.text === 'Was that a good page turn?' && Math.abs(fl.dl) <= 4 && /Did the turn to the next page work\?/.test(fl.tip), fl);
  await page.locator('#flip .flipturn').click(); await W(page, 300);
  ok('tapping it marks a good page turn', (await page.locator('#flip .flipturn').textContent()).trim() === 'Good page turn' && (await page.evaluate(() => window.__thumbthumb.board.turns.length)) === 1);
  await page.screenshot({ path: OUT + 't62-flip.png' });
  await ctx.close();
}
{
  // a cover page takes the page fixes too
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await page.locator('#board .tile.fixed').first().click(); await W(page);
  await tab(page, 'outlines');
  ok('a cover takes the thirteen marks\' page fixes: all seven, under the new name', (await page.locator('#bar .mkgroup .mkhead b').allTextContents()).join() === 'Marks for Page Fixes' && await page.locator('#bar [data-a="mark"]').count() === 7 && /Marks for Page Fixes/.test(await page.locator('#bar .fmarks .fine').textContent()));
  await ctx.close();
}
{
  // upright: the marks stack on the left, the side and links stay on the right, and the bar scrolls
  const { ctx, page } = await context(devices['iPad Pro 11']);
  await pick(page, 3); await tab(page, 'outlines');
  const r = await page.evaluate(() => ['.mkgroup.sit', '.mkgroup.page', '.mside'].map(s => { const b = document.querySelector('#bar ' + s).getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.right), Math.round(b.bottom)]; }));
  ok('upright, the two kinds stack on the left with the side and links on the right', r[1][1] >= r[0][3] - 1 && r[2][0] >= r[0][2] - 1 && Math.abs(r[2][1] - r[0][1]) < 4, r);
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
