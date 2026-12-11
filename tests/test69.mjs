// Phase 10 part A, rows 118 to 120: red as the main color. Both apps start on red with red graph paper (ThumbThumb on
// Red on pink, the tracker on Red graph), with red top bars. In ThumbThumb, Red also turns Sketch & Edit's top bar and
// the main buttons red, while the tab colors and the hot pink ring around a picked page stay. In the tracker, Red
// turns the buttons, tabs, switches and checks red. Warning buttons go deep red under Red. Picking a red graph paper
// turns the colors red and a background without red brings the old colors back, unless colors got picked in between.
// A device on an old starting look moves over once, and anything picked stays through reloads. Checked on an iPad
// held sideways, a phone and a computer. Makes its own data.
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
const RED = 'rgb(255, 107, 107)', HOT_RED = 'rgb(229, 72, 77)', DEEP = 'rgb(179, 38, 30)', HOT_PINK = 'rgb(255, 92, 168)';
const TT = SITE + 'thumbthumb/#/p/crucibleborn/i/1', TT_KEY = 'thumbthumb-look', TR_KEY = KEY + '-look';
async function open(looks, view) {
  const v = view || { width: 1180, height: 820, touch: true };
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, hasTouch: !!v.touch, isMobile: !!v.touch && v.width < 700, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(([k, s, looks]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); Object.entries(looks).forEach(([a, b]) => localStorage.setItem(a, JSON.stringify(b))); }, [KEY, JSON.stringify(data), looks || {}]);
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);
const bg = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return e ? getComputedStyle(e).backgroundColor : null; }, sel);
const now = page => page.evaluate(() => [document.documentElement.dataset.look, document.documentElement.dataset.pat]);
const saved = (page, k) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
const theme = page => page.evaluate(() => document.querySelector('meta[name="theme-color"]').getAttribute('content'));
const ttSet = async page => { await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 400); };
const ttPick = async (page, a, v) => { await page.locator(`#set [data-a="${a}"][data-v="${v}"]`).click(); await W(page); };
const trSet = async page => {
  await page.goto(SITE + '#/settings'); await W(page, 700);
  if (await page.locator('[data-sec="s-look"].closed').count()) { await page.locator('[data-sec="s-look"] [data-a="sec-toggle"]').click(); await W(page, 300); }
};
const trPick = async (page, a, v) => { await page.locator(`[data-a="${a}"][data-v="${v}"]`).click(); await W(page); };

{
  // A fresh device on an iPad held sideways
  const { ctx, page } = await open();
  await page.goto(TT); await W(page, 900);
  ok('ThumbThumb starts on red colors with Red on pink', (await now(page)).join() === 'red,redpink', await now(page));
  ok('its top bar is red, on pink paper, and the phone bar matches', (await bg(page, '#hdr')) === RED && (await bg(page, 'body')) === 'rgb(255, 240, 243)' && (await theme(page)) === '#ff6b6b', [await bg(page, '#hdr'), await bg(page, 'body'), await theme(page)]);
  ok('a fresh device saves no look until something gets picked', (await saved(page, TT_KEY)) === null);
  await ttSet(page);
  const firsts = await page.evaluate(() => [...['look', 'pat']].map(a => { const b = document.querySelector(`#set [data-a="${a}"]`); return [b.dataset.v, b.classList.contains('on'), b.title]; }));
  ok('Settings lists Red first among the colors and Red on pink first among the backgrounds, both picked', firsts[0][0] === 'red' && firsts[0][1] && firsts[1][0] === 'redpink' && firsts[1][1], firsts.map(f => f.slice(0, 2)));
  ok("Red's explanation names both top bars and the buttons, and the red papers say what happens to the colors", /Sketch & Edit's top bar/.test(firsts[0][2]) && /buttons/.test(firsts[0][2]) && /turn red to match/.test(firsts[1][2]) && /come back/.test(firsts[1][2]), firsts.map(f => f[2]));
  ok('every color and background button has a full explanation', await page.evaluate(() => [...document.querySelectorAll('#set [data-a="look"], #set [data-a="pat"]')].every(b => b.title.length > 50)));
  const warn = await page.evaluate(() => { const b = document.querySelector('#set [data-a="restart-all"]'); const s = getComputedStyle(b); return [s.backgroundColor, s.color]; });
  ok('Start the whole board over turns deep red with white words, so it never looks calmer than a red button', warn[0] === DEEP && warn[1] === 'rgb(255, 255, 255)', warn);
  await page.locator('#set [data-a="set-close"]').click(); await W(page, 400);
  await page.locator('#board .tile.story').nth(1).click(); await W(page);
  ok('the ring around a picked page stays hot pink, apart from the red of Cut it', await page.evaluate(() => getComputedStyle(document.querySelector('.tile.sel')).outlineColor) === HOT_PINK);
  const tabs = {};
  for (const t of ['layout', 'art', 'outlines', 'notes']) { await page.locator(`#bar .bartab[data-v="${t}"]`).click(); await W(page, 200); tabs[t] = await bg(page, `#bar .bartab[data-v="${t}"]`); }
  ok('the four tabs keep their own colors: Layout blue, Art yellow, Marks purple, Tracker & Notes mint', tabs.layout === 'rgb(223, 243, 255)' && tabs.art === 'rgb(255, 243, 184)' && tabs.outlines === 'rgb(239, 230, 255)' && tabs.notes === 'rgb(217, 246, 230)', tabs);
  await page.locator('#bar .bartab[data-v="art"]').click(); await W(page, 200);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 800);
  ok("Sketch & Edit's top bar is red too", (await bg(page, '.edtop')) === RED, await bg(page, '.edtop'));
  await page.keyboard.press('Escape'); await W(page, 500);
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 900);
  ok('the tracker starts on red colors with Red graph', (await now(page)).join() === 'red,redgrid', await now(page));
  ok('its top bar and the open tab are red, and the phone bar matches', (await bg(page, '#hdr')) === RED && (await bg(page, '.tabbtn.on')) === RED && (await theme(page)) === '#ff6b6b', [await bg(page, '#hdr'), await bg(page, '.tabbtn.on'), await theme(page)]);
  await page.locator('.pg').first().click(); await W(page, 600);
  const clr = await page.evaluate(() => { const b = [...document.querySelectorAll('.dangerrow .btn.warn')][0]; const s = b && getComputedStyle(b); return s ? [s.backgroundColor, s.color] : null; });
  ok("a page's Clear this page turns deep red with white words", clr && clr[0] === DEEP && clr[1] === 'rgb(255, 255, 255)', clr);
  await trSet(page);
  ok("the tracker's switches turn red", (await bg(page, '.tg.on .track')) === HOT_RED, await bg(page, '.tg.on .track'));
  const tips = await page.evaluate(() => [...document.querySelectorAll('[data-a="look-c"], [data-a="look-p"]')].map(b => [b.dataset.v, b.title || b.getAttribute('aria-label') || '']));
  ok("the tracker lists Red first, and its explanation names the buttons, switches and checks", tips[0][0] === 'red' && /switches/.test(tips[0][1]) && /checks/.test(tips[0][1]), tips[0]);
  ok("the tracker's red papers say what happens to the colors", tips.filter(t => /^red/.test(t[0]) && t[0] !== 'red').every(t => /turn red to match/.test(t[1])), tips.filter(t => /^red/.test(t[0])));
  ok('a fresh tracker saves no look either', (await saved(page, TR_KEY)) === null);
  await ctx.close();
}
{
  // Picks stay, in ThumbThumb
  const { ctx, page } = await open();
  await page.goto(TT); await W(page, 900);
  await ttSet(page);
  await ttPick(page, 'pat', 'dots');
  ok('picking Dots keeps the red colors', (await now(page)).join() === 'red,dots', await now(page));
  await page.reload(); await W(page, 900);
  ok('and Dots stays after a reload, saved as a pick of your own', (await now(page)).join() === 'red,dots' && (await saved(page, TT_KEY)).mine === 1, await saved(page, TT_KEY));
  await ttSet(page);
  await ttPick(page, 'look', 'blue');
  await ttPick(page, 'pat', 'redfine');
  ok('picking a red graph paper turns the colors red to match', (await now(page)).join() === 'red,redfine' && (await saved(page, TT_KEY)).before === 'blue', await saved(page, TT_KEY));
  await ttPick(page, 'pat', 'redbig');
  ok('moving to another red paper keeps them red', (await now(page)).join() === 'red,redbig');
  await ttPick(page, 'pat', 'plain');
  ok('a background without red brings the blue back', (await now(page)).join() === 'blue,plain' && (await saved(page, TT_KEY)).before === undefined, await saved(page, TT_KEY));
  await ttPick(page, 'pat', 'redpink');
  await ttPick(page, 'look', 'mint');
  await ttPick(page, 'pat', 'grid');
  ok('colors picked on red paper stay when the paper changes', (await now(page)).join() === 'mint,grid', await now(page));
  await page.reload(); await W(page, 900);
  ok('and the picks stay after a reload', (await now(page)).join() === 'mint,grid');
  await ctx.close();
}
{
  // Picks stay, in the tracker
  const { ctx, page } = await open();
  await trSet(page);
  await trPick(page, 'look-p', 'waves');
  ok('picking Waves keeps the red colors in the tracker', (await now(page)).join() === 'red,waves', await now(page));
  await trPick(page, 'look-c', 'teal');
  await trPick(page, 'look-p', 'redmargin');
  ok('a red graph paper turns the colors red, buttons and switches too', (await now(page)).join() === 'red,redmargin' && (await bg(page, '.tg.on .track')) === HOT_RED, [await now(page), await bg(page, '.tg.on .track')]);
  await trPick(page, 'look-p', 'checks');
  ok('and a background without red brings teal back, with the pinks from before on the switches', (await now(page)).join() === 'teal,checks' && (await bg(page, '.tg.on .track')) === HOT_PINK, [await now(page), await bg(page, '.tg.on .track')]);
  await page.reload(); await W(page, 900);
  ok('the picks stay after a reload', (await now(page)).join() === 'teal,checks' && (await saved(page, TR_KEY)).mine === 1);
  await ctx.close();
}
{
  // The one-time move from the old starting looks
  const cases = [
    [{ look: 'blue', pat: 'redfine', lv: 2 }, { c: 'pink', p: 'redgrid', lv: 2 }, 'red,redpink', 'red,redgrid', 'the old starting looks move to red'],
    [{ look: 'mint', pat: 'lines' }, { c: 'teal', p: 'hearts' }, 'mint,redpink', 'teal,redgrid', 'the oldest first backgrounds move to red paper and keep picked colors'],
    [{ look: 'blue', pat: 'redbig', lv: 2 }, { c: 'pink', p: 'redsmall', lv: 2 }, 'red,redbig', 'red,redsmall', 'a red paper someone picked stays, and the old first colors turn red'],
    [{ look: 'mint', pat: 'redfine', lv: 2 }, { c: 'lime', p: 'redmargin', lv: 2 }, 'mint,redfine', 'lime,redmargin', 'picked colors on red paper stay'],
    [{ look: 'yellow', pat: 'dots', lv: 2 }, { c: 'pink', p: 'waves', lv: 2 }, 'yellow,dots', 'pink,waves', 'a look without red paper stays as it was'],
    [{ look: 'blue', pat: 'redfine', lv: 3, mine: 1 }, { c: 'pink', p: 'redgrid', lv: 3, mine: 1 }, 'blue,redfine', 'pink,redgrid', 'a look picked since the move never moves again']
  ];
  for (const [tt, tr, wantTT, wantTR, name] of cases) {
    const { ctx, page } = await open({ [TT_KEY]: tt, [TR_KEY]: tr });
    await page.goto(TT); await W(page, 800);
    const a = (await now(page)).join(), sa = await saved(page, TT_KEY);
    await page.goto(SITE); await W(page, 800);
    const b = (await now(page)).join(), sb = await saved(page, TR_KEY);
    await page.goto(TT); await W(page, 700);
    const a2 = (await now(page)).join();
    ok(name, a === wantTT && b === wantTR && sa.lv === 3 && sb.lv === 3 && a2 === wantTT, [a, b, sa, sb, a2]);
    await ctx.close();
  }
}
for (const view of [{ width: 390, height: 844, touch: true, name: 'a phone' }, { width: 1440, height: 900, name: 'a computer' }]) {
  const { ctx, page } = await open({}, view);
  await page.goto(TT); await W(page, 900);
  const a = [await bg(page, '#hdr'), await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)];
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 900);
  const b = [await bg(page, '#hdr'), await bg(page, '.tabbtn.on'), await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)];
  ok(`on ${view.name} both top bars are red and nothing runs off the side`, a[0] === RED && a[1] && b[0] === RED && b[1] === RED && b[2], [a, b]);
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
