// Round six, phase 6B: covers, inserts and extras work like story pages. Each one takes a picture with its own crop,
// versions and the marks for the page itself, through Art and Marks tabs in the bar, and Add pictures can send a PDF to
// the cover, the insert or the extras: a 4-page insert splits itself, and two wide sheets become a cover's four pages.
// Makes its own data and its own PDFs.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DIR = '/tmp/tt59';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
// three PDFs: two wide sheets for a cover, four pages for an insert, three pages for the extras
if (!existsSync(`${DIR}/insert.pdf`)) {
  mkdirSync(DIR, { recursive: true });
  execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
def page(w, h, cols):
    im = Image.new('RGB', (w, h), 'white'); d = ImageDraw.Draw(im); n = len(cols)
    for i, c in enumerate(cols): d.rectangle([i * w // n + 20, 20, (i + 1) * w // n - 20, h - 20], fill=c)
    return im
s = [page(1700, 1100, ['#c8e6ff', '#ffd6e8']), page(1700, 1100, ['#fff3b0', '#d7f5c8'])]
s[0].save('${DIR}/cover-sheet.pdf', save_all=True, append_images=s[1:], resolution=100)
i = [page(660, 1020, [c]) for c in ['#ffe0a0', '#ffd0d0', '#d0ffd0', '#d0d0ff']]
i[0].save('${DIR}/insert.pdf', save_all=True, append_images=i[1:], resolution=100)
x = [page(660, 1020, [c]) for c in ['#eeeeee', '#dddddd', '#cccccc']]
x[0].save('${DIR}/extras.pdf', save_all=True, append_images=x[1:], resolution=100)
`]);
}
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
  const p0 = await ctx.newPage();
  await p0.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await p0.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); }, [KEY, JSON.stringify(data)]);
  await p0.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await page.waitForTimeout(1200);
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const F = (page, k) => page.evaluate(k => { const f = window.__thumbthumb.fixed; return f && f[k] ? JSON.parse(JSON.stringify(f[k])) : null; }, k);
const tile = (page, k) => page.locator(`#board .tile.fixed[data-k="${k}"]`);
const tab = async (page, t) => { await page.locator(`#bar [data-a="bartab"][data-v="${t}"]`).click(); await W(page, 200); };
const imp = async (page, file, open) => { const [fc] = await Promise.all([page.waitForEvent('filechooser'), open()]); await fc.setFiles(file); await W(page, 1500); };
// Phase 12: what went in is said in step 2 of Add pictures, which these checks then skip.
let said = '';
const go = async page => { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 60 && !(await page.locator('#imp').isHidden()); i++) await W(page, 250); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); said = ''; if (await page.locator('#crop:not([hidden]) .cropstep').count()) { said = await page.locator('#crop .cropstep').textContent(); await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } await W(page, 300); };
// Phase 12: the plan list became the strip, each picture named in its alt words with the page it lands on under it.
const planText = async page => { for (let i = 0; i < 40 && (await page.locator('#imp .impstrip img').count()) < Math.max(1, await page.locator('#imp .impstrip figure').count()); i++) await W(page, 200); return page.locator('#imp .impstrip figure').evaluateAll(fs => fs.map(f => `${f.querySelector('figcaption').textContent} gets ${((f.querySelector('img') || {}).alt || '').toLowerCase()}`).join('; ')); };

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await tile(page, 'w:fc').click(); await W(page, 250);
  const t = await page.evaluate(() => ({ tabs: [...document.querySelectorAll('#bar .bartab')].map(b => b.textContent.trim()), b: document.querySelector('#bar .barhead b').textContent, s: document.querySelector('#bar .barhead small').textContent }));
  ok('a picked cover gets an Art tab and a Marks tab', t.tabs.join('|') === 'Art|Marks', t);
  ok('the bar names it and says which page it is', t.b === 'Front cover' && t.s === 'Right-hand page', t);
  ok('Art has the versions, Sketch & Edit and Add page art', await page.locator('#bar select[data-f="ver-pick"]').count() === 1 && await page.locator('#bar [data-a="draw"]').count() === 1 && /Add page art/.test(await page.locator('#bar [data-a="pic-new"]').textContent()));
  ok('and says it stays where it is', /Covers, inserts and extras stay where they are, so they can't move or become spreads\./.test(await page.locator('#bar .barnote').textContent()));
  const untitled = await page.evaluate(() => [...document.querySelectorAll('#bar button, #bar select')].filter(b => { const t = b.closest('[title]'); return !(t && t.title.trim()); }).map(b => b.outerHTML.slice(0, 80)));
  ok('every control in the bar explains itself', untitled.length === 0, untitled);

  // marks: only the page itself
  await tab(page, 'outlines');
  const mk = await page.evaluate(() => [...document.querySelectorAll('#bar .outkey [data-a="mark"]')].map(b => b.dataset.v));
  ok('Marks offers only the Marks for Page Fixes', mk.join(',') === 'fix,script,crowd,follow,cont,redraw,show' && /take only Marks for Page Fixes/.test(await page.locator('#bar .fmarks').textContent()), mk);
  await page.locator('#bar [data-a="mark"][data-v="fix"]').click(); await W(page, 250);
  ok('Needs work goes on the cover', (await F(page, 'w:fc')).wk === 'fix');
  ok('its tile gets the ring and the sign', await tile(page, 'w:fc').evaluate(n => n.classList.contains('marked') && n.querySelectorAll('.mksign').length === 1));
  ok('and the Marks tab gets its dot', await page.locator('#bar .bartab[data-v="outlines"] .tabdot').count() === 1);
  await page.locator('#bar [data-a="mark-may"][data-k="page"][data-v="1"]').click(); await W(page, 200);
  ok('Maybe makes it a maybe', (await F(page, 'w:fc')).wmay === true && await tile(page, 'w:fc').locator('.mksign.maybe').count() === 1);
  await page.locator('#bar [data-a="mark"][data-v="fix"]').click(); await W(page, 200);
  ok('tapping it again takes it off, and the blank cover has nothing saved', (await F(page, 'w:fc')) === null && !(await tile(page, 'w:fc').evaluate(n => n.classList.contains('marked'))));
  await page.locator('#bar [data-a="mark"][data-v="script"]').click(); await W(page, 200);

  // versions
  await tab(page, 'art');
  await page.locator('#bar select[data-f="ver-pick"]').selectOption('__more'); await W(page, 300);
  ok('the versions panel opens for the front cover', /front cover/i.test(await page.locator('#pick').textContent()));
  await page.locator('#pick [data-a="pick-new"][data-v="blank"]').click(); await W(page, 300);
  if (await page.locator('#pick').isVisible()) { await page.keyboard.press('Escape'); await W(page, 200); }
  let f = await F(page, 'w:fc');
  ok('a new version on the cover keeps the first', f && f.vn === 'Version 2' && f.vers && f.vers.length === 1 && f.vers[0].name === 'Version 1' && f.wk === 'script', f);
  ok('the cover tile says which version it shows', (await tile(page, 'w:fc').locator('.verpill').textContent()).trim() === 'v2');

  // a cover from two wide sheets, from the bar
  await imp(page, `${DIR}/cover-sheet.pdf`, () => page.locator('#bar [data-a="pic-new"]').click());
  ok('Add page art on the cover starts on the cover', (await page.locator('#imp input[name="impmode"][value="fixed"]').isChecked()) && (await page.locator('#imp select[data-f="imp-fixed"]').inputValue()) === 'w:fc');
  for (let i = 0; i < 20 && !(await page.locator('#imp .impstrip figure').count()); i++) await W(page, 200);
  const plan = await planText(page);
  ok('the plan says the two wide sheets fold into the four cover pages', /Front cover gets page 1, right half/.test(plan) && /Inside front cover gets page 2, left half/.test(plan) && /Inside back cover gets page 2, right half/.test(plan) && /Back cover gets page 1, left half/.test(plan), plan);
  ok('and that each half goes on its own page', /A wide page holds two pages side by side/.test(await page.locator('#imp').textContent()));
  ok('the button counts the four pages that get page art', /Add 4 pages of art/.test(await page.locator('#imp [data-a="imp-go"]').textContent()));
  await go(page);
  const pics = {}; for (const k of ['w:fc', 'w:ifc', 'w:ibc', 'w:bc']) pics[k] = ((await F(page, k)) || {}).pic || '';
  ok('the halves land on the right cover pages', /-1-s-r$/.test(pics['w:fc']) && /-2-s-l$/.test(pics['w:ifc']) && /-2-s-r$/.test(pics['w:ibc']) && /-1-s-l$/.test(pics['w:bc']), pics);
  ok('and say so, with Undo', /4 pages of art went on the cover, and Undo takes them back\./.test(said), said);
  ok('the new picture shows on the cover tile', await tile(page, 'w:fc').locator('.art, img, svg image').count() > 0);
  const half = await page.evaluate(async id => { const p = await window.__thumbthumb.pic(id); return p ? p.w / p.h : 0; }, pics['w:fc']);
  ok('each half is a tall page, not the whole sheet', half > 0.6 && half < 1, half);
  f = await F(page, 'w:fc');
  ok('the cover keeps its mark and versions when its picture changes', f.wk === 'script' && f.vers.length === 1);

  // crop on the cover
  await tab(page, 'art');
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 500);
  ok('Crop opens for the front cover', /front cover/i.test(await page.locator('#crop').textContent()));
  await page.keyboard.press('Escape'); await W(page, 300);

  // the insert splits itself, from Add > Pictures
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('#hdr [data-a="add-menu"]').click(); await W(page, 200);
  await imp(page, `${DIR}/insert.pdf`, () => page.locator('#hdr [data-a="pics-add"]').click().then(() => page.locator('#imp [data-a="imp-pick"]').click()));
  await page.locator('#imp input[name="impmode"][value="fixed"]').check(); await W(page, 300);
  await page.locator('#imp select[data-f="imp-fixed"]').selectOption('w:title'); await W(page, 400);
  for (let i = 0; i < 20 && !(await page.locator('#imp .impstrip figure').count()); i++) await W(page, 200);
  const ip = await planText(page);
  ok('the insert plan puts the four pages in order', /Title page gets page 1/.test(ip) && /Pattern 1 gets page 2/.test(ip) && /Letter from the artist gets page 3/.test(ip) && /Pattern 2 gets page 4/.test(ip), ip);
  await go(page);
  const ins = {}; for (const k of ['w:title', 'w:blank', 'w:letter', 'w:ins4']) ins[k] = ((await F(page, k)) || {}).pic || '';
  ok('a 4-page insert splits itself: pages 1 and 2 in front, 3 and 4 at the end', /-1-s$/.test(ins['w:title']) && /-2-s$/.test(ins['w:blank']) && /-3-s$/.test(ins['w:letter']) && /-4-s$/.test(ins['w:ins4']), ins);
  const order = await page.evaluate(() => [...document.querySelectorAll('#board .tile')].map(t => (t.classList.contains('story') ? 'story' : t.dataset.k || '')).filter(Boolean));
  const firstStory = order.indexOf('story'), lastStory = order.lastIndexOf('story');
  ok('on the board, insert pages 1 and 2 sit before the story and 3 and 4 after it', order.indexOf('w:title') < firstStory && order.indexOf('w:blank') < firstStory && order.indexOf('w:letter') > lastStory && order.indexOf('w:ins4') > lastStory, order);

  // the extras, with one page too many
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('#hdr [data-a="add-menu"]').click(); await W(page, 200);
  await imp(page, `${DIR}/extras.pdf`, () => page.locator('#hdr [data-a="pics-add"]').click().then(() => page.locator('#imp [data-a="imp-pick"]').click()));
  await page.locator('#imp input[name="impmode"][value="fixed"]').check(); await W(page, 300);
  await page.locator('#imp select[data-f="imp-fixed"]').selectOption('x:c1'); await W(page, 400);
  for (let i = 0; i < 20 && !(await page.locator('#imp .impstrip figure').count()); i++) await W(page, 200);
  ok('the button counts only the two that fit', /Add 2 pages of art/.test(await page.locator('#imp [data-a="imp-go"]').textContent()));
  ok('the plan says the last page has nowhere to go', /The last one has no page to go on, since there are 2 extras pages\./.test(await page.locator('#imp').textContent()), await page.locator('#imp').textContent());
  await go(page);
  ok('two pictures go on the two extras pages', /-1-s$/.test(((await F(page, 'x:c1')) || {}).pic || '') && /-2-s$/.test(((await F(page, 'x:c2')) || {}).pic || ''));
  ok("and it says the last one didn't fit", /2 pages of art went on the extras, but the last one didn't fit\. Undo takes them back\./.test(said), said);
  await page.keyboard.press('Control+z'); await W(page, 400);
  ok('Undo takes them back', !(await F(page, 'x:c1')) && !(await F(page, 'x:c2')));

  // taking the picture off, and Sketch & Edit
  await tile(page, 'w:bc').click(); await W(page, 250); await tab(page, 'art');
  await page.locator('#bar [data-a="pic-off"]').click(); await W(page, 250);
  ok('Take the picture off empties the back cover', (await F(page, 'w:bc')) === null);
  await tile(page, 'w:fc').click(); await W(page, 250); await tab(page, 'art');
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 800);
  const edt = await page.evaluate(() => ({ sel: document.querySelectorAll('#ed select[data-f="ver-pick"]').length, top: (document.querySelector('#ed .edtop') || {}).textContent, mk: [...document.querySelectorAll('#ed [title]')].map(n => n.title).filter(t => /Check the script/.test(t)).length }));
  ok('Sketch & Edit on the cover shows its versions and its mark', edt.sel === 1 && /Marked as: Might not match the script/.test(edt.top), edt);
  await page.locator('#ed [data-a="ed-done"]').first().click(); await W(page, 500);
  ok('leaving Sketch & Edit keeps the cover as it was', (await F(page, 'w:fc')).pic === pics['w:fc']);
  await page.reload(); await W(page, 1200);
  f = await F(page, 'w:fc');
  ok('everything on the cover is still there after a reload', f && f.pic === pics['w:fc'] && f.wk === 'script' && f.vers.length === 1);
  await page.screenshot({ path: '/tmp/tt59-board-ipad.png' });
  await tile(page, 'w:title').click(); await W(page, 250);
  await page.screenshot({ path: '/tmp/tt59-bar-ipad.png' });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context(devices['iPhone 13']);
  await tile(page, 'w:fc').click(); await W(page, 250);
  const t = await page.evaluate(() => { const tabs = [...document.querySelectorAll('#bar .bartab')]; return { n: tabs.length, tops: [...new Set(tabs.map(b => Math.round(b.getBoundingClientRect().top)))].length, sw: document.documentElement.scrollWidth, vw: screen.width }; });
  ok('on a phone the cover bar has its two tabs in one row and nothing runs off the screen', t.n === 2 && t.tops === 1 && t.sw <= t.vw, t);
  await page.screenshot({ path: '/tmp/tt59-bar-phone.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
