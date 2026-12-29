// Round six, phase 5C: two kinds of marks. One for where the page sits and one for the page itself, each with its own
// Sure or Maybe, so a page can be Perfect where it sits and still Need work inside. Makes its own data.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DIR = '/tmp/tt56';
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
const items = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items)));
const pick = async (page, k) => { await page.locator(`#board .tile.story[data-k="${k}"]`).click(); await W(page, 250); };
const marksTab = async page => { await page.locator('#bar [data-a="bartab"][data-v="outlines"]').click(); await W(page, 200); };
const tap = async (page, m) => { await page.locator(`#bar [data-a="mark"][data-v="${m}"]`).click(); await W(page, 200); };

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  // marks saved before there were two kinds
  await page.evaluate(async () => {
    const b = window.__thumbthumb.board;
    b.items[0].st = 'fix';
    b.items[1].st = 'script'; b.items[1].may = true;
    b.items[2].st = 'keep'; b.items[2].wk = 'fix';
    await window.__thumbthumb.saveNow();
  });
  await page.reload(); await W(page, 900);
  let it = await items(page);
  ok('an old Needs work moves over to the page itself', !it[0].st && it[0].wk === 'fix' && !it[0].wmay, it[0]);
  ok('and an old maybe Check the script keeps its maybe', !it[1].st && it[1].wk === 'script' && it[1].wmay === true, it[1]);
  ok('a page can be Perfect where it sits and still Need work', it[2].st === 'keep' && it[2].wk === 'fix');

  // on the board
  const t2 = await page.evaluate(() => { const t = document.querySelectorAll('#board .tile.story')[2]; return { cls: t.className, signs: [...t.querySelectorAll('.mksign')].map(s => s.getAttribute('style')), says: [...t.querySelectorAll('.mksign')].map(s => s.title), read: t.getAttribute('aria-label'), ring: getComputedStyle(t).getPropertyValue('--mk').trim(), title: t.title }; });
  ok('that page shows both signs', t2.signs.length === 2 && /#22a35a/.test(t2.signs[0]) && /#ff8a1f/.test(t2.signs[1]), t2);
  ok('its ring is Perfect\'s green, with the green lines', t2.ring === '#22a35a' && /marked/.test(t2.cls) && /perfect/.test(t2.cls), t2);
  ok('each sign says its mark, and a screen reader hears both', t2.says.join('|') === 'This page is marked Perfect, so it stays where it is.|This page is marked Needs work.' && /Perfect, don't move and Needs work/.test(t2.read), t2);
  ok('and the page says what a tap does, and that Perfect holds it still', /^Tap page 3 to see what you can do with it, but it can't move while it's marked Perfect\.$/.test(t2.title), t2.title);
  const t0 = await page.evaluate(() => { const t = document.querySelectorAll('#board .tile.story')[0]; return { ring: getComputedStyle(t).getPropertyValue('--mk').trim(), signs: t.querySelectorAll('.mksign').length }; });
  ok('a page with only Needs work still gets its orange ring', t0.ring === '#ff8a1f' && t0.signs === 1, t0);

  // the Marks tab
  await pick(page, 3); await marksTab(page);
  const groups = await page.evaluate(() => [...document.querySelectorAll('#bar .mkgroup')].map(g => ({ head: g.querySelector('.mkhead b').textContent, marks: g.querySelectorAll('[data-a="mark"]').length, sure: g.querySelectorAll('[data-a="mark-may"]').length })));
  ok('the Marks tab has two groups, each with its own Sure and Maybe', JSON.stringify(groups) === JSON.stringify([{ head: 'Marks for Page Placement', marks: 6, sure: 2 }, { head: 'Marks for Page Fixes', marks: 7, sure: 2 }]), groups);
  ok('every mark and switch explains itself', await page.evaluate(() => [...document.querySelectorAll('#bar .mkgroup button')].every(b => b.title.length > 20)));
  const bar = await page.evaluate(() => document.querySelector('#bar').getBoundingClientRect().bottom);
  const bottoms = await page.evaluate(() => [...document.querySelectorAll('#bar .mkgroup button, #bar .mside .mrow, #bar .mside .linkrow')].map(b => b.getBoundingClientRect().bottom));
  ok('everything in the Marks tab fits in the bar', bottoms.every(b => b <= bar + 1), { bar, worst: Math.max(...bottoms) });
  await page.screenshot({ path: `${DIR}/marks-tab.png` });
  await tap(page, 'keep'); await tap(page, 'fix');
  it = await items(page);
  ok('Needs work goes on next to Perfect', it[3].st === 'keep' && it[3].wk === 'fix', it[3]);
  await tap(page, 'move');
  it = await items(page);
  ok('another mark for where it sits takes Perfect\'s place, and Needs work stays', it[3].st === 'move' && it[3].wk === 'fix', it[3]);
  await page.locator('#bar .mkgroup.page [data-a="mark-may"][data-v="1"]').click(); await W(page, 200);
  it = await items(page);
  ok('Maybe for the page itself changes only that mark', it[3].wmay === true && !it[3].may, it[3]);
  ok('and its button shows the maybe name', (await page.locator('#bar [data-a="mark"][data-v="fix"]').textContent()).includes('Might need work'));
  await tap(page, 'fix');
  it = await items(page);
  ok('tapping a mark again takes just that one off', it[3].st === 'move' && !it[3].wk && !it[3].wmay, it[3]);
  await page.keyboard.press('Control+z'); await W(page, 200);
  it = await items(page);
  ok('Undo puts it back', it[3].wk === 'fix');

  // a locked page stays locked with a page mark on it
  ok('a page that is Perfect for sure still can\'t move, with Needs work on it too', await page.evaluate(() => { const b = window.__thumbthumb.board; return b.items[2].st === 'keep' && !b.items[2].may; }));

  // the Key and Sketch & Edit
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('.status .keychip').click(); await W(page, 300);
  const kh = await page.locator('#key .keylist .khead').allTextContents();
  ok('the Key lists the marks in their two kinds', kh.join('|') === 'Marks for Page Placement|Marks for Page Fixes', kh);
  ok('and says a page can have one of each', /one Mark for Page Placement and one Mark for Page Fixes/.test(await page.locator('#key').textContent()));
  await page.locator('#key [data-a="key-toggle"]').click(); await W(page, 200);
  await page.locator('#board .tile.story[data-k="2"]').click(); await W(page, 120); await page.locator('#board .tile.story[data-k="2"]').click(); await W(page, 900);
  const em = await page.evaluate(() => { const e = document.querySelector('#ed .edmark'); return e ? { text: e.textContent, signs: e.querySelectorAll('i').length, title: e.title } : null; });
  ok('Sketch & Edit names both marks up top', em && /Marked as: Perfect, don't move and Needs work/.test(em.text) && em.signs === 2 && em.title === "This page is marked Perfect and Needs work.", em);
  await page.screenshot({ path: `${DIR}/ed-marks.png` });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context(devices['iPhone 13']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await pick(page, 1); await marksTab(page);
  ok('on a phone both groups are there too', await page.locator('#bar .mkgroup').count() === 2 && await page.locator('#bar [data-a="mark"]').count() === 13);
  await page.screenshot({ path: `${DIR}/phone-marks.png` });
  await ctx.close();
}

ok('no page errors', errs.length === 0, errs);
console.log(`fails: ${fails}`);
await browser.close();
process.exit(fails ? 1 : 0);
