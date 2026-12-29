// Round six, phase 5B: the Key opens in a panel beside the board, the way Settings does, in three rows (the marks, the
// signs, and the keyboard keys, always open), and the Marks tab gives each mark one short line. Makes its own data.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DIR = '/tmp/tt55';
fs.mkdirSync(DIR, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, pg: [1, 2, 3, 4, 5, 6, 7, 8].map(i => pg('g' + i)) }] }], log: [], lastBackup: 0 };
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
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
const box = (page, sel) => page.evaluate(sel => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; }, sel);

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  ok('the Key starts closed, even on a first visit', await page.locator('#key').isHidden() && await page.locator('.keycard').count() === 0);
  const chip = page.locator('.status .keychip');
  ok('its button explains what it opens', /^See what every mark, ring and tag on the board means, and which keys you can press\.$/.test(await chip.getAttribute('title')) && (await chip.textContent()).trim() === 'What the signs mean');
  await chip.click(); await W(page, 300);
  const kb = await box(page, '#key'), first = await box(page, '#board .tile.story');
  ok('it opens as a panel on the right, like Settings', await page.locator('#key').isVisible() && kb.r >= 1193 && kb.w <= 431 && kb.y <= 1, kb);
  ok('and the board stays in view beside it', first && first.r < kb.x, { first, kb });
  const rows = await page.locator('#key .keyrow > h3').allTextContents();
  ok('it has three rows: the marks, the signs and the keyboard keys', rows.join('|') === 'Marks|Signs|Keyboard keys', rows);
  ok('the keyboard keys are always open', await page.locator('#key details').count() === 0 && await page.locator('#key .kkeys li').count() > 30);
  ok('the line about closing it from above is gone', !/at the end of the line above/.test(await page.locator('#key').textContent()));
  ok('its close button explains itself', (await page.locator('#key .overhead [data-a="key-toggle"]').getAttribute('title')).length > 30);
  await page.screenshot({ path: `${DIR}/key-panel.png` });
  await page.locator('#board .tile.story[data-k="1"]').click(); await W(page, 300);
  ok('you can pick a page with the Key open, and it stays open', await page.locator('#key').isVisible() && await page.evaluate(() => !!window.__thumbthumb.sel));
  await page.keyboard.press('Escape'); await W(page, 300);
  ok('Escape closes it, and the button shows it closed', await page.locator('#key').isHidden() && await chip.getAttribute('aria-pressed') === 'false');

  // 43: one short line per mark
  await page.locator('#board .tile.story[data-k="2"]').click(); await W(page, 300);
  await page.locator('#bar [data-a="bartab"][data-v="outlines"]').click().catch(async () => { await page.locator('#bar [data-a="bartab"]').nth(2).click(); }); await W(page, 250);
  const marks = await page.evaluate(() => [...document.querySelectorAll('#bar .outkey button')].map(b => { const r = b.getBoundingClientRect(), s = b.querySelector('small'); return { short: s ? s.textContent : '', title: b.title, bottom: r.bottom, h: r.height }; }));
  const bar = await box(page, '#bar');
  ok('each mark has one short line', marks.length === 13 && marks.every(m => m.short && m.short.length <= 30), marks.map(m => m.short));
  ok('and every mark fits in the bar, nothing cut off', marks.every(m => m.bottom <= bar.b + 1) && await page.evaluate(() => { const o = document.querySelector('#bar .outkey'); return o.scrollHeight <= o.clientHeight + 1; }), { bar, bottoms: marks.map(m => m.bottom) });
  ok('hover or hold still says what a mark means', marks.every(m => m.title.length > 20));
  await page.screenshot({ path: `${DIR}/marks-tab.png` });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context(devices['iPhone 13']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('.status .keychip').click(); await W(page, 300);
  const kb = await box(page, '#key'), vw = await page.evaluate(() => innerWidth);
  ok('on a phone the Key comes up from the bottom', kb && kb.x <= 1 && Math.abs(kb.w - vw) < 2 && kb.y > 100, { kb, vw });
  await page.screenshot({ path: `${DIR}/key-phone.png` });
  await ctx.close();
}

ok('no page errors', errs.length === 0, errs);
console.log(`fails: ${fails}`);
await browser.close();
process.exit(fails ? 1 : 0);
