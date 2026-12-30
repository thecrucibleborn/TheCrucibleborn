// Round six, phase 5A: the board's quick wins. One header row on a wide screen, the version menu switches on its own,
// Flip through shows clean pages on a solid background with a star that explains itself, a double tap opens Sketch &
// Edit, New page before and after, and one count of new pages. Makes its own data.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DIR = '/tmp/tt54';
fs.mkdirSync(DIR, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, d) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [1, 2].map(n => ({ id: 'iss' + n, n, pages: 6, colors: { story: 'babyblue', match: true }, pg: [1, 2, 3, 4, 5, 6].map(i => pg('g' + n + i, { thumbs: i < 3 ? 1 : 0 })) })) }], log: [], lastBackup: 0 };
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const board = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const hdr = page => page.evaluate(() => { const h = document.querySelector('#hdr'), row = h.querySelector('.hrow'); const r = s => { const e = h.querySelector(s); return e ? e.getBoundingClientRect() : null; }; return { h: Math.round(h.getBoundingClientRect().height), over: row.scrollWidth > row.clientWidth + 1, tools: r('.tools'), set: r('.setbtn'), title: r('.htitle') }; });

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  let h = await hdr(page);
  ok('sideways, the header is one row', h.h < 70 && !h.over && Math.abs(h.tools.top - h.set.top) < 12 && h.tools.left > h.title.right && h.tools.right < h.set.left, h);

  // set up versions, a marked page, and new pages
  await page.evaluate(async () => {
    const b = window.__thumbthumb.board;
    b.items[0].vn = 'Version 2'; b.items[0].vers = [{ id: 'va', name: 'Version 1' }];
    b.items[1].st = 'keep';
    b.items.push({ id: 'nw1', span: 2 });
    const half = b.items[5]; half.span = 2; delete half.ref2;
    await window.__thumbthumb.saveNow();
  });
  await page.reload(); await W(page, 900);

  // 47: one count of new pages
  const chip = await page.evaluate(() => [...document.querySelectorAll('.status span')].map(s => s.textContent).find(t => / new$/.test(t)) || '');
  ok('the line above the board counts each new half of a spread', chip === '3 new', chip);

  // 46: New page before and New page after
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="layout"]').click().catch(() => {}); await W(page, 150);
  const near = await page.locator('#bar [data-a="add-near"]').allTextContents();
  ok('the buttons say they make a new page', near.join('|') === 'New page before|New page after', near);

  // 41: the version menu switches on its own
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  const vs = page.locator('#bar select[data-f="ver-pick"]');
  ok('the version button is a dropdown', await vs.count() === 1 && (await vs.locator('option').allTextContents()).join('|') === 'Version 1|Version 2|New version, rename or compare…');
  ok('and explains itself', /^Switch to another version of this page, or make a new one\.$/.test(await page.locator('#bar .verpick').getAttribute('title')));
  await vs.selectOption('va'); await W(page, 300);
  let b = await board(page);
  ok('picking a version switches to it right there', b.items[0].vn === 'Version 1' && b.items[0].vers[0].name === 'Version 2');
  ok('with no panel in the way', await page.evaluate(() => !document.querySelector('#pick') || document.querySelector('#pick').hidden || !document.querySelector('#pick').innerHTML.trim()));
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  ok('the last choice opens the panel for the rest', await page.locator('#pick [data-a="pick-new"]').count() > 0);
  await page.locator('#pick [data-a="pick-close"]').click(); await W(page, 200);

  // 44 and 48: Flip through
  await page.locator('#hdr [data-a="flip-open"]').click(); await W(page, 400);
  const fl = await page.evaluate(() => {
    const f = document.querySelector('#flip'), bg = getComputedStyle(f).backgroundColor;
    const shown = sel => [...f.querySelectorAll(sel)].filter(e => getComputedStyle(e).display !== 'none').length;
    return { bg, rcol: shown('.tile .rcol'), pbar: shown('.tile .pbar'), dots: shown('.tile .dots'), pct: shown('.tile .pct') };
  });
  ok('Flip through covers the board completely', !/rgba\(.*, 0\.\d+\)$/.test(fl.bg), fl);
  ok('and its pages leave off the marks and how far along they are', fl.rcol === 0 && fl.pbar === 0 && fl.dots === 0 && fl.pct === 0, fl);
  for (let i = 0; i < 8 && !(await page.locator('#flip .tile.marked').count()); i++) { await page.locator('#flip [data-a="flip-next"]').click(); await W(page, 350); }
  const marked = await page.evaluate(() => { const t = document.querySelector('#flip .tile.marked'); return t ? { shadow: getComputedStyle(t).boxShadow, lines: getComputedStyle(t, '::after').content === 'none' ? 'none' : getComputedStyle(t, '::after').display, pad: t.querySelectorAll('.num svg').length } : null; });
  ok('a Perfect page shows no ring there, and a locked one no green lines or padlock', marked && !/rgb\(34, 163, 90\)/.test(marked.shadow) && marked.lines === 'none' && !marked.pad, marked);
  const star = page.locator('#flip .flipturn[data-a="turn"]');
  ok('the star explains itself', await star.count() === 1 && /^Mark this as a good page turn\.$/.test(await star.getAttribute('title')));
  await page.screenshot({ path: `${DIR}/flip.png` });
  await page.locator('#flip [data-a="flip-close"]').click(); await W(page, 300);

  // 45: a double tap opens Sketch & Edit
  await page.keyboard.press('Escape'); await W(page, 150);
  const tile = page.locator('#board .tile.story[data-k="2"]');
  await tile.click(); await W(page, 650); await tile.click(); await W(page, 300);
  ok('two slow taps pick a page and let it go, as before', await page.evaluate(() => !window.__thumbthumb.sel) && await page.locator('#ed').isHidden());
  await W(page, 600);
  await tile.click(); await W(page, 120); await tile.click(); await W(page, 800);
  ok('a quick double tap opens it in Sketch & Edit', await page.locator('#ed').isVisible() && await page.evaluate(() => window.__thumbthumb.ed.id) === (await board(page)).items[2].id);
  const ev = page.locator('#ed select[data-f="ver-pick"]');
  ok('Sketch & Edit has the same version dropdown', await ev.count() === 1);
  await page.screenshot({ path: `${DIR}/ed-ver.png` });
  await page.locator('#ed [data-a="ed-done"]').first().click(); await W(page, 400);
  await ctx.close();
}

// ================= other screens: the header =================
for (const [name, dev, one] of [['the iPad upright', devices['iPad Pro 11'], false], ['a computer', { viewport: { width: 1440, height: 900 } }, true], ['a phone', devices['iPhone 13'], false]]) {
  const { ctx, page } = await context(dev);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const h = await hdr(page);
  ok(`on ${name} the header is ${one ? 'one row' : 'two rows, as before'} and nothing spills over`, !h.over && (one ? h.h < 70 : h.h > 90 && h.tools.top > h.set.bottom - 4), h);
  await page.screenshot({ path: `${DIR}/hdr-${name.replace(/\W+/g, '-')}.png`, clip: { x: 0, y: 0, width: page.viewportSize().width, height: Math.min(240, page.viewportSize().height) } });
  await ctx.close();
}

ok('no page errors', errs.length === 0, errs);
console.log(`fails: ${fails}`);
await browser.close();
process.exit(fails ? 1 : 0);
