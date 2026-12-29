// ThumbThumb, round three of the audit: the bar keeps one size on every tab and sits higher, the Marks tab in two
// columns, calmer grouped buttons, Sketch & Edit in two columns on an iPad (Pick and move, Layers always open and Make
// it a spread on the right; the left column fits an iPad held sideways), the phone keeping its one row of tools, and
// Undo for the side the story opens on and for page turn stars in Flip through. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const SHOTS = process.env.SHOTS || '';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, d, big) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {}, big: !!big });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 8, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false), stage('pencils', 'Pencils', 'pencil', '#8fd6ff', false)],
    issues: [{ id: 'iss1', n: 1, pages: 12, colors: { story: 'babyblue', match: true }, xp: [],
      pg: Array.from({ length: 12 }, (_, i) => pg('g' + (i + 1), i < 6 ? { thumbs: 1 } : {}, i === 4)) }] }], log: [], lastBackup: 0 };
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (location.protocol !== 'http:') return; if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
// Since phase 14 (row 174) Flip through can start at the front cover: step on until a page turn asks its question.
async function toTurn(page) { for (let i = 0; i < 6; i++) { const t = await page.locator('#flip .flipturn').first().textContent().catch(() => ''); if (t && t.trim()) return; await page.locator('#flip [data-a="flip-next"]').click(); await page.waitForTimeout(350); } }
const W = (page, ms) => page.waitForTimeout(ms || 200);
const click = async (page, sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
const Bd = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const idOf = (page, n) => page.evaluate(n => window.__thumbthumb.layout().slots.find(s => s.t === 'story' && s.num === n).it.id, n);
const pickNum = async (page, n) => { const id = await idOf(page, n); await click(page, `#board .tile.story[data-id="${id}"]`); await W(page, 250); return id; };
const tab = async (page, t) => { await click(page, `#bar [data-a="bartab"][data-v="${t}"]`); await W(page, 200); };
const box = (page, sel) => page.locator(sel).first().boundingBox();
async function addPictures(page) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.card.hello [data-a="pics-add"]').click().then(() => page.locator('#imp [data-a="imp-pick"]').click())]);
  await chooser.setFiles([FIX + 'page.jpg', FIX + 'page.jpg']); await W(page, 800);
  await page.locator('#imp [data-a="imp-go"]').click();
  for (let i = 0; i < 80 && !(await page.locator('#imp').isHidden()); i++) await W(page, 250); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); }
  await page.keyboard.press('Escape'); await W(page, 200);
}

// ================= the bar on an iPad, upright and sideways =================
for (const [tag, dev] of [['upright', devices['iPad Pro 11']], ['sideways', devices['iPad Pro 11 landscape']]]) {
  const { ctx, page } = await context({ ...dev, deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await addPictures(page);
  await pickNum(page, 3);
  const vh = page.viewportSize().height, hs = {};
  for (const t of ['layout', 'art', 'outlines']) { await tab(page, t); hs[t] = Math.round((await box(page, '#bar .in')).height); }
  // Since phase 14 (row 169) the bar takes only the room its tab needs, up to a cap.
  ok(`${tag}: the bar fits each tab, and none runs past half the screen`, hs.art < hs.layout && Object.values(hs).every(h => h <= vh / 2), hs);
  const inb = await box(page, '#bar .in');
  ok(`${tag}: the bar sits above the bottom edge`, vh - (inb.y + inb.height) >= 19, vh - (inb.y + inb.height));
  await tab(page, 'outlines');
  const mk = await box(page, '#bar .mkgroup.sit'), sd = await box(page, '#bar .mside');
  ok(`${tag}: the marks sit on the left and the page turn controls on the right`, mk && sd && sd.x > mk.x + mk.width - 2 && Math.abs(sd.y - mk.y) < 6, { mk, sd });
  const over = await page.evaluate(() => { const b = document.querySelector('#bar .barbody'); return { sh: b.scrollHeight, ch: b.clientHeight, kids: [...b.querySelectorAll('.mkgroup, .mrow, .linkrow')].map(e => [e.className, Math.round(e.getBoundingClientRect().bottom)]), bb: Math.round(b.getBoundingClientRect().bottom) }; });
  // Thirteen marks fit without scrolling with the iPad sideways. Upright isn't a priority, so the bar scrolls there.
  if (tag === 'sideways') ok(`${tag}: everything in the Marks tab fits without scrolling`, over.sh <= over.ch + 1, over);
  else ok(`${tag}: the Marks tab scrolls inside the bar`, over.sh > over.ch && await page.evaluate(() => getComputedStyle(document.querySelector('#bar .barbody')).overflowY === 'auto'), over);
  ok(`${tag}: the side choices are short, with the full words in their explanations`, JSON.stringify(await page.locator('#bar [data-a="want"]').allTextContents()) === '["Either","Left","Right"]' && /should land on the right/.test(await page.locator('#bar [data-a="want"][data-v="r"]').getAttribute('title')));
  ok(`${tag}: link chips are short too`, /^Facing page 2$/.test((await page.locator('#bar .lchip').first().textContent()).trim()) && /^Keep this page and page 2 facing each other\.$/.test(await page.locator('#bar .lchip').first().getAttribute('title')));
  await tab(page, 'layout');
  // Since phase 14 (row 148) the Layout tab's buttons sit in labeled boxes, each its own color.
  ok(`${tag}: the Layout tab has its buttons in five colored groups`, await page.locator('#bar .lgroups .lgrp').count() === 5 && await page.evaluate(() => getComputedStyle(document.querySelector('#bar .lgrp')).backgroundColor) === 'rgb(223, 243, 255)');
  await tab(page, 'art');
  ok(`${tag}: the Art tab says what the page has`, /^No page art yet, nothing drawn\.$/.test((await page.locator('#bar .barnote').textContent()).trim()));
  if (SHOTS) await page.screenshot({ path: SHOTS + `r3-${tag}-bar.png` });
  // ---- Sketch & Edit ----
  await click(page, '#bar [data-a="draw"]'); await W(page, 900);
  const left = await box(page, '#ed .edside'), right = await box(page, '#ed .edright'), st = await box(page, '#edstage');
  ok(`${tag}: Sketch & Edit has a column on each side of the page`, left.x === 0 && right && Math.abs(right.x + right.width - page.viewportSize().width) < 2 && st.x >= left.width - 2 && st.x + st.width <= right.x + 2, { left, right, st });
  // Since round six every tool is on the left, and the right column holds the picked tool's choices above Layers.
  ok(`${tag}: every tool group on the left, none on the right`, JSON.stringify(await page.locator('#ed .edside:not(.edright) .edghead span').allTextContents()) === '["Draw","Panels","Words","Pick and move"]' && await page.locator('#ed .edright .edghead').count() === 0);
  ok(`${tag}: Layers are open on the right, and Make it a spread is up by the version`, await page.locator('#ed .edright .edlaylist li').count() === 6 && await page.locator('#ed .edtop [data-a="ed-spread"]').isVisible() && await page.locator('#ed [data-a="ed-layers"]').count() === 0);
  await click(page, '#ed [data-a="ed-tool"][data-v="pen"]'); await W(page);
  ok(`${tag}: the left column fits every tool without scrolling, and the pen's sizes show on the right`, await page.evaluate(() => { const c = document.querySelector('#ed .edside'); return c.scrollHeight <= c.clientHeight + 1; }) && await page.locator('#ed .edright input[data-f="ed-px"]').isVisible());
  const sizeBox = await box(page, '#ed .edright .slide:has(input[data-f="ed-px"])'), opBox = await box(page, '#ed .edright .slide:has(input[data-f="ed-op"])');
  ok(`${tag}: the pen's options sit inside the right column`, sizeBox.x >= right.x && sizeBox.x + sizeBox.width <= right.x + right.width && opBox.x >= right.x && opBox.x + opBox.width <= right.x + right.width, { sizeBox, opBox, right });
  await click(page, '#ed [data-a="ed-tool"][data-v="sel"]'); await W(page);
  ok(`${tag}: Pick and move's options show on the right`, /Drag a box around/.test(await page.locator('#ed .edright .edopts').textContent()) && (await page.locator('#ed .edside:not(.edright) .edopts').textContent()).trim() === '');
  await click(page, '#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]'); await W(page);
  ok(`${tag}: hiding the picture from the right column works`, await page.locator('#edstage.nopic').count() === 1 && /hid/.test(await page.locator('#ed .edlaylist li').last().getAttribute('class')));
  await click(page, '#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]'); await W(page);
  if (SHOTS) await page.screenshot({ path: SHOTS + `r3-${tag}-editor.png` });
  if (tag === 'upright') {
    // Narrow the window past the line: the editor goes back to one row of tools, with its Layers button.
    await page.setViewportSize({ width: 600, height: 900 }); await W(page, 500);
    ok('a narrow window gets one row of tools with the Layers button again', await page.locator('#ed .edright').count() === 0 && await page.locator('#ed [data-a="ed-layers"]').count() === 1 && JSON.stringify(await page.locator('#ed .edghead span').allTextContents()) === '["Draw","Panels","Words","Pick and move","Page"]');
    await page.setViewportSize({ width: 834, height: 1194 }); await W(page, 500);
    ok('and widening it brings the right column back', await page.locator('#ed .edright .edlaylist li').count() === 6);
  }
  await click(page, '#ed [data-a="ed-done"]'); await W(page, 400);
  await ctx.close();
}

// ================= Undo for page turns =================
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await click(page, '#hdr [data-a="set-open"]'); await W(page, 300);
  await click(page, '#set [data-a="opens"][data-v="l"]'); await W(page, 300);
  ok('picking the side the story opens on changes it', (await Bd(page)).opens === 'l' && /Undo switches them back/.test(await page.locator('#toast').textContent()));
  await click(page, '#set [data-a="set-close"]'); await W(page);
  await click(page, '#hdr [data-a="undo"]'); await W(page, 300);
  ok('Undo puts the opening side back', (await Bd(page)).opens === '' && await page.evaluate(() => !window.__thumbthumb.layout().slots.some(s => s.part === 'open')));
  await click(page, '#hdr [data-a="redo"]'); await W(page, 300);
  ok('and Redo switches it again', (await Bd(page)).opens === 'l');
  await click(page, '#hdr [data-a="undo"]'); await W(page, 300);
  // Flip through
  await click(page, '#hdr [data-a="flip-open"]'); await W(page, 500);
  ok('Flip through has Undo and Redo, both off with nothing to undo there yet', await page.locator('#flip [data-a="undo"]').isVisible() && await page.locator('#flip [data-a="redo"]').isVisible());
  await toTurn(page);
  const star = page.locator('#flip .flipturn').first();
  await star.click(); await W(page, 300);
  const t1 = (await Bd(page)).turns.length;
  ok('a star put on in Flip through counts', t1 === 1);
  await page.keyboard.press('Control+z'); await W(page, 300);
  ok('Ctrl + Z takes the star back without leaving Flip through', (await Bd(page)).turns.length === 0 && await page.locator('#flip').isVisible() && !(await page.locator('#flip .flipturn').first().getAttribute('class')).includes(' on'));
  await click(page, '#flip [data-a="redo"]'); await W(page, 300);
  ok('Redo in Flip through puts it back', (await Bd(page)).turns.length === 1);
  await click(page, '#flip [data-a="undo"]'); await W(page, 300);
  ok('and the Undo button takes it off again', (await Bd(page)).turns.length === 0);
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await pickNum(page, 3);
  const hs = {};
  for (const t of ['layout', 'art', 'outlines']) { await tab(page, t); hs[t] = Math.round((await box(page, '#bar .in')).height); }
  // Since phase 14 (row 169) the bar fits its tab, on a phone too, and still stays under about half the screen.
  ok('on a phone the bar fits each tab and stays short', hs.art <= hs.layout && Object.values(hs).every(h => h < page.viewportSize().height * 0.55), hs);
  ok('on a phone the Marks tab stacks, and scrolls inside', await page.evaluate(() => { const o = document.querySelector('#bar .outkey').getBoundingClientRect(), s = document.querySelector('#bar .mside').getBoundingClientRect(); return s.top >= o.bottom - 1; }));
  await tab(page, 'layout');
  ok("on a phone the moved-page tip isn't hidden anymore", await page.evaluate(() => !document.querySelector('style').textContent.includes('#bar .barbody>.bartip{display:none}')));
  await tab(page, 'art');
  await click(page, '#bar [data-a="draw"]'); await W(page, 900);
  ok('on a phone Sketch & Edit keeps one row of tools with Pick and move and the Page group', await page.locator('#ed .edright').count() === 0 && JSON.stringify(await page.locator('#ed .edghead span').allTextContents()) === '["Draw","Panels","Words","Pick and move","Page"]' && await page.locator('#ed [data-a="ed-layers"]').count() === 1);
  await click(page, '#ed [data-a="ed-layers"]'); await W(page);
  ok('and its Layers button opens the panel over the page', await page.locator('#ed .edlayers li').count() === 6);
  if (SHOTS) await page.screenshot({ path: SHOTS + 'r3-phone-editor.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
