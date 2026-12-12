// ThumbThumb, round two of the audit: maybe marks and Perfect lines, which side a page wants and the ! when it lands
// on the other one, big moments set here, which side the story opens on, the percent on each page, Settings as a side
// panel with separate cover and insert switches, the picker's tap to pick and tap again to open, one size for both
// layouts in Compare, Sketch & Edit (pink, see-through pens, layers with lock and hide, to the front and to the back,
// moving a picked shape, making a spread), drawing on the covers, inserts and extras per layout, and the tracker's
// Open in ThumbThumb button on a page. Makes its own data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, d, big) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {}, big: !!big });
const data = {
  v: 19, updatedAt: Date.UTC(2026, 11, 6, 8, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false), stage('pencils', 'Pencils', 'pencil', '#8fd6ff', false)],
    issues: [{ id: 'iss1', n: 1, pages: 12, colors: { story: 'babyblue', match: true }, xp: [{ id: 'xa', place: 'after', kind: 'compendium', n: 2 }],
      pg: Array.from({ length: 12 }, (_, i) => pg('g' + (i + 1), i < 6 ? { thumbs: 1 } : {}, i === 4)) }] }],
  log: [], lastBackup: 0
};
async function context(dev) {
  const ctx = await browser.newContext({ ...dev });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const Bd = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const click = async (page, sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
const tab = async (page, t) => { await click(page, `#bar [data-a="bartab"][data-v="${t}"]`); await W(page, 120); };
const idOf = (page, n) => page.evaluate(n => window.__thumbthumb.layout().slots.find(s => s.t === 'story' && s.num === n).it.id, n);
const pickNum = async (page, n) => { await page.keyboard.press('Escape'); await W(page, 60); const id = await idOf(page, n); await click(page, `#board .tile.story[data-id="${id}"]`); await W(page, 150); return id; };
const tileOf = async (page, n) => page.locator(`#board .tile.story[data-id="${await idOf(page, n)}"]`);
const toastText = async page => (await page.locator('#toast').textContent()).trim();
async function addPictures(page, files) {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.card.hello [data-a="pics-add"]').click()]);
  await chooser.setFiles(files.map(f => FIX + f)); await W(page, 800);
  await page.locator('#imp [data-a="imp-go"]').click();
  for (let i = 0; i < 80 && !(await page.locator('#imp').isHidden()); i++) await W(page, 250); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); }
  await page.keyboard.press('Escape'); await W(page, 200);
}

// ================= marks, sides, big moments, the percent, Settings =================
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await pickNum(page, 2); await tab(page, 'outlines');
  ok('the Marks tab has the links, the side and how sure, and no Big moment', await page.locator('#bar .linkrow').count() > 0 && await page.locator('#bar [data-a="want"]').count() === 3 && await page.locator('#bar [data-a="big-toggle"]').count() === 0 && await page.locator('#bar [data-a="mark-may"]').count() === 4);
  ok('the Layout tab has no links now', await (async () => { await tab(page, 'layout'); const n = await page.locator('#bar .linkrow').count(); await tab(page, 'outlines'); return n === 0; })());
  ok('Move it and Cut it, with their maybes', /Move it/.test((await page.locator('#bar .outkey').allTextContents()).join(' ')) && /Cut it/.test((await page.locator('#bar .outkey').allTextContents()).join(' ')));
  await click(page, '#bar [data-a="mark"][data-v="keep"]'); await W(page, 200);
  let t2 = await tileOf(page, 2);
  ok('a sure Perfect gets the green lines and locks', (await t2.getAttribute('class')).includes('perfect') && /can't move/.test(await toastText(page)));
  await pickNum(page, 3);
  await click(page, '#bar [data-a="mark-may"][data-v="1"]'); await W(page);
  ok('Maybe names the marks as maybes', /Might move/.test((await page.locator('#bar .outkey').allTextContents()).join(' ')) && /Maybe perfect/.test((await page.locator('#bar .outkey').allTextContents()).join(' ')));
  await click(page, '#bar [data-a="mark"][data-v="keep"]'); await W(page, 200);
  let b = await Bd(page);
  const it3 = b.items.find(i => i.id === (b.items[2] || {}).id);
  ok('a maybe Perfect is saved as a maybe and does not lock', it3.st === 'keep' && it3.may === true && !(await (await tileOf(page, 3)).getAttribute('class')).includes('perfect'));
  await tab(page, 'layout');
  ok('a maybe Perfect page can still move', !(await page.locator('#bar [data-a="move"][data-d="1"]').isDisabled()));
  await tab(page, 'outlines');
  await click(page, '#bar [data-a="mark-may"][data-v="0"]'); await W(page);
  ok('Sure turns the maybe into a sure mark', (await Bd(page)).items[2].may === undefined);
  await click(page, '#bar [data-a="mark"][data-v="keep"]'); await W(page);
  // sides
  await pickNum(page, 4);
  await click(page, '#bar [data-a="want"][data-v="r"]'); await W(page, 200);
  ok('a page that wants a right-hand page shows a ! on the left', await (await tileOf(page, 4)).locator('.side.wrong').count() === 1 && /right-hand page/.test(await toastText(page)));
  ok('the status line counts it', /on the wrong side/.test(await page.locator('#main .status').textContent()));
  await pickNum(page, 5);
  ok("the tracker's old big moment came in as a page that wants a left-hand page", (await Bd(page)).items[4].want === 'l' && await page.locator('#bar [data-a="want"][data-v="l"]').getAttribute('aria-checked') === 'true' && await (await tileOf(page, 5)).locator('.side.wrong').count() === 1 && await (await tileOf(page, 5)).locator('.star').count() === 0);
  await pickNum(page, 8);
  await click(page, '#bar [data-a="want"][data-v="l"]'); await W(page, 200);
  ok('a page on the side it wants shows an arrow, not a !', await (await tileOf(page, 8)).locator('.side:not(.wrong)').count() === 1);
  // the percent
  await page.keyboard.press('Escape'); await W(page);
  const pct = (await tileOf(page, 1)).locator('.pctg');
  ok('each page shows its percent at the bottom, in gray until picked', await pct.count() === 1 && /%/.test(await pct.textContent()) && await page.evaluate(() => getComputedStyle(document.querySelector('#board .tile.story .pctg')).color) === 'rgb(139, 130, 153)');
  await pickNum(page, 1);
  ok('the picked page shows its percent in color, as a link to the tracker', await page.evaluate(() => getComputedStyle(document.querySelector('#board .tile.story.sel .pctg')).color) !== 'rgb(139, 130, 153)' && /\/pg\/1$/.test(await (await tileOf(page, 1)).locator('.pctg').getAttribute('data-go')));
  ok('no stage bar on board pages', await page.locator('#board .tile.story .pbar').count() === 0);
  // Settings: a side panel, with separate switches and the opening side
  await click(page, '[data-a="set-open"]'); await W(page, 400);
  const sb = await page.locator('#set').boundingBox(), vw = await page.evaluate(() => innerWidth);
  ok('Settings opens as a side panel, so the board shows beside it', sb.width < vw * 0.6 && sb.x > vw * 0.4, { sb, vw });
  ok('the covers and the inserts have their own switches', await page.locator('#set [data-a="cover-toggle"]').count() === 1 && await page.locator('#set [data-a="inserts-toggle"]').count() === 1);
  await click(page, '#set [data-a="inserts-toggle"]'); await W(page);
  ok('hiding the inserts keeps the covers', (await Bd(page)).showInserts === false && await page.locator('#board .tile.fixed[data-k="w:title"]').count() === 0 && await page.locator('#board .tile.fixed[data-k="w:fc"]').count() === 1);
  await click(page, '#set [data-a="inserts-toggle"]'); await W(page);
  await click(page, '#set [data-a="look"][data-v="pink"]'); await W(page);
  ok('a look changes the board right away, with Settings still open', await page.locator('#set').isVisible() && await page.evaluate(() => document.documentElement.dataset.look || document.body.className) !== '');
  await click(page, '#set [data-a="opens"][data-v="l"]'); await W(page, 300);
  ok('the story can open on a left-hand page, with an opening page in front', (await Bd(page)).opens === 'l' && await page.locator('#board .tile.fixed.opening').count() === 1 && /opens on a left-hand page/.test(await toastText(page)));
  ok('the opening side says which pages landed on the wrong side', /wants a left-hand page/.test(await toastText(page)) || /side they don't want/.test(await toastText(page)));
  await click(page, '#set [data-a="opens"][data-v="r"]'); await W(page, 300);
  await click(page, '#set [data-a="look"][data-v="blue"]'); await W(page);
  await page.keyboard.press('Escape'); await W(page, 200);
  // the board centers itself
  const gap = await page.evaluate(() => { const bd = document.querySelector('#board').getBoundingClientRect(), tiles = [...document.querySelectorAll('#board .open')].map(o => o.getBoundingClientRect()); const l = Math.min(...tiles.map(r => r.left)) - bd.left, r = bd.right - Math.max(...tiles.map(r => r.right)); return [Math.round(l), Math.round(r)]; });
  ok('the board sits in the middle, with no gap on one side', Math.abs(gap[0] - gap[1]) <= 3, gap);
  await ctx.close();
}

// ================= the picker and Compare =================
{
  const { ctx, page } = await context({ viewport: { width: 1180, height: 860 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await click(page, '[data-a="pick-open"][data-v="lay"]'); await W(page, 300);
  await click(page, '#pick [data-a="pick-new"][data-v="new"]'); await W(page, 400);
  await click(page, '[data-a="pick-open"][data-v="lay"]'); await W(page, 300);
  await click(page, '#pick .pcard:not(.cur) .pinfo b'); await W(page, 200);
  ok('one tap picks a layout without switching', await page.locator('#pick .pcard.picked:not(.cur)').count() === 1 && await page.locator('#pick').isVisible() && /Tap it again/.test(await page.locator('#pick .phint').textContent()));
  const was = (await Bd(page)).ln;
  await click(page, '#pick .pcard.picked .pprev'); await W(page, 400);
  ok('a second tap shows it and closes the picker', (await Bd(page)).ln !== was && await page.locator('#pick').isHidden());
  await click(page, '[data-a="pick-open"][data-v="lay"]'); await W(page, 300);
  await click(page, '#pick [data-a="pick-cmp"]'); await W(page, 400);
  const perRow = () => page.evaluate(() => [...document.querySelectorAll('#pick .cmppane .miniboard')].map(mb => { const tops = [...mb.querySelectorAll('.mop')].map(m => Math.round(m.getBoundingClientRect().top)); return tops.filter(t => t === tops[0]).length; }));
  await page.locator('#pick input[data-f="cmp-size"]').fill('100'); await W(page, 300);
  const r1 = await perRow();
  ok('at the biggest, each side of Compare shows two spreads in a row', r1.length === 2 && r1.every(n => n === 2), r1);
  await page.locator('#pick input[data-f="cmp-size"]').fill('0'); await W(page, 300);
  const r0 = await perRow();
  ok('smaller fits more spreads, on both sides together', r0.every(n => n > 2) && r0[0] === r0[1], r0);
  await click(page, '#pick [data-a="cmp-size"][data-d="1"]'); await W(page);
  ok('the + button sizes both and the size is remembered', await page.locator('#pick input[data-f="cmp-size"]').inputValue() === '10' && await page.evaluate(() => localStorage.getItem('thumbthumb-cmpsize')) === '0.1');
  await ctx.close();
}

// ================= Sketch & Edit =================
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1, hasTouch: false, isMobile: false });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await addPictures(page, ['page.jpg', 'page-crop.jpg', 'page.jpg']);
  await pickNum(page, 2); await tab(page, 'art');
  ok('Draw is called Sketch & Edit now', (await page.locator('#bar [data-a="draw"]').textContent()).trim() === 'Sketch & Edit');
  await click(page, '#bar [data-a="draw"]'); await W(page, 500);
  const at = (x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
  const drag = async (pts, steps = 6) => { const a = await at(...pts[0]); await page.mouse.move(a.x, a.y); await page.mouse.down(); for (let i = 1; i < pts.length; i++) { const q = await at(...pts[i]); await page.mouse.move(q.x, q.y, { steps }); } await page.mouse.up(); await W(page, 150); };
  const tap = async (x, y) => { const a = await at(x, y); await page.mouse.click(a.x, a.y); await W(page, 150); };
  const marks = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items.find(i => i.id === window.__thumbthumb.ed.id).ed || [])));
  ok('the editor says Sketch & Edit over the page name', (await page.locator('#ed .edname').textContent()) === 'Sketch & Edit');
  await click(page, '#ed [data-a="ed-tool"][data-v="pen"]'); await W(page);
  await click(page, '#ed [data-a="ed-color"][data-v="#ff5ca8"]'); await W(page);
  const opSlide = v => page.locator('#ed input[data-f="ed-op"]').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await opSlide(30); await W(page);
  await drag([[200, 300], [500, 320], [700, 420]]);
  let m = await marks();
  ok('a pink pen, faint', m.length === 1 && m[0].c === '#ff5ca8' && m[0].o === 0.3 && await page.locator('#ed .edink path[stroke-opacity="0.3"]').count() === 1, m);
  await opSlide(100); await W(page);
  await click(page, '#ed [data-a="ed-color"][data-v="#3d2b56"]'); await W(page);
  await drag([[200, 700], [600, 720]]);
  ok('a solid stroke saves no see-through value', (await marks())[1].o === undefined);
  // layers
  ok('Layers stay open on the right, six kinds with hide and lock', await page.locator('#ed .edright .edlaylist li').count() === 6 && await page.locator('#ed .edlaylist [data-a="ed-lay-hide"]').count() === 6 && await page.locator('#ed .edlaylist [data-a="ed-lay-lock"]').count() === 6 && await page.locator('#ed [data-a="ed-layers"]').count() === 0);
  await click(page, '#ed .edlaylist [data-a="ed-lay-lock"][data-v="pen"]'); await W(page);
  await click(page, '#ed [data-a="ed-tool"][data-v="eraser"]'); await W(page);
  await drag([[180, 300], [720, 420]]);
  ok('a locked drawing stays when rubbed', (await marks()).length === 2);
  await click(page, '#ed [data-a="ed-tool"][data-v="move"]'); await W(page);
  await tap(400, 710);
  ok('a locked drawing cannot be picked', await page.evaluate(() => window.__thumbthumb.ed.sel) === null);
  await click(page, '#ed [data-a="ed-tool"][data-v="pen"]'); await W(page);
  await drag([[300, 900], [500, 950]]);
  ok('the pen waits while the drawing is locked, and says so', (await marks()).length === 2 && /Drawing is locked/.test(await toastText(page)));
  await click(page, '#ed .edlaylist [data-a="ed-lay-lock"][data-v="pen"]'); await W(page);
  await click(page, '#ed .edlaylist [data-a="ed-lay-hide"][data-v="pen"]'); await W(page);
  ok('hidden strokes leave the editor but stay on the page', await page.locator('#ed .edink path').count() === 0 && (await marks()).length === 2);
  await drag([[300, 900], [500, 950]]);
  ok('drawing on a hidden kind shows it again', (await marks()).length === 3 && await page.locator('#ed .edink path').count() === 3);
  // front and back
  await click(page, '#ed [data-a="ed-tool"][data-v="move"]'); await W(page);
  const firstId = (await marks())[0].id;
  await tap(500, 318);
  m = await marks();
  ok('picking a mark brings it to the front', m[m.length - 1].id === firstId);
  await click(page, '#ed [data-a="ed-front"]'); await W(page);
  m = await marks();
  ok('To the front keeps it on top', m[m.length - 1].id === firstId);
  await click(page, '#ed [data-a="ed-back"]'); await W(page);
  ok('To the back puts it underneath', (await marks())[0].id === firstId);
  await page.keyboard.press('Escape'); await W(page);
  // pick a box, then drag what's in it
  await click(page, '#ed [data-a="ed-tool"][data-v="sel"]'); await W(page);
  await drag([[150, 650], [650, 1000]]);
  await W(page, 700);
  const before = await marks();
  const inBox = before.filter(x => x.p && x.p.every((v, i) => (i % 2 ? v >= 650 && v <= 1000 : v >= 150 && v <= 650))).map(x => x.id);
  await drag([[400, 800], [480, 880], [500, 900]], 8);
  const after = await marks();
  ok('dragging inside a picked box moves the marks in it together', inBox.length === 2 && inBox.every(id => { const a = before.find(x => x.id === id), z = after.find(x => x.id === id); return Math.abs(z.p[0] - a.p[0] - 100) < 2 && Math.abs(z.p[1] - a.p[1] - 100) < 2; }));
  const piece = after.find(m => m.t === 'img');
  ok('the picture in the box comes along as a piece, over the white it leaves behind and under what moves', piece && after[after.indexOf(piece) - 1].t === 'wr' && inBox.every(id => after.findIndex(x => x.id === id) > after.indexOf(piece)) && Math.abs(piece.x - 250) < 2, after.map(m => m.t));
  await page.keyboard.press('Control+z'); await W(page, 300);
  ok('one undo puts it all back', JSON.stringify((await marks()).map(x => x.id)) === JSON.stringify(before.map(x => x.id)));
  await page.keyboard.press('Escape'); await W(page);
  // make page 3 a spread with itself on the right
  await page.keyboard.press('PageDown'); await W(page, 400);
  const id3 = await page.evaluate(() => window.__thumbthumb.ed.id);
  const b3 = await page.evaluate(id => JSON.parse(JSON.stringify(window.__thumbthumb.board.items.find(i => i.id === id))), id3);
  await click(page, '#ed [data-a="ed-tool"][data-v="pen"]'); await W(page);
  await drag([[100, 100], [300, 200]]);
  await click(page, '#ed [data-a="ed-spread"]'); await W(page);
  ok('Make it a spread asks which side the page goes on', await page.locator('#ed .edsheet [data-a="ed-spread-go"]').count() === 2);
  await click(page, '#ed [data-a="ed-spread-go"][data-v="r"]'); await W(page, 500);
  const s3 = await page.evaluate(id => JSON.parse(JSON.stringify(window.__thumbthumb.board.items.find(i => i.id === id))), id3);
  ok('the page goes on the right half, picture and drawing both', s3.span === 2 && !s3.pic && s3.pic2 === b3.pic && s3.ed[0].p[0] === 1100, s3);
  await page.keyboard.press('Control+z'); await W(page, 500);
  ok('undo makes it one page again', await page.evaluate(id => { const it = window.__thumbthumb.board.items.find(i => i.id === id); return it.span === 1 && !!it.pic && it.ed[0].p[0] === 100; }, id3));
  await page.keyboard.press('Control+Shift+z'); await W(page, 500);
  await click(page, '#ed [data-a="ed-done"]'); await W(page, 400);
  ok('the board shows the picture on the right half of the spread', await page.evaluate(id => { const h = document.querySelectorAll(`#board .tile.story[data-id="${id}"] .art.two .half`); return h.length === 2 && !h[0].querySelector('img') && !!h[1].querySelector('img'); }, id3));
  await page.reload(); await W(page, 1200);
  ok('a spread with its picture on the right survives a reload', await page.evaluate(id => { const it = window.__thumbthumb.board.items.find(i => i.id === id); return it.span === 2 && !it.pic && !!it.pic2; }, id3));
  // the covers, inserts and extras
  await click(page, '#board .tile.fixed[data-k="w:fc"]'); await W(page);
  ok('the cover can be picked', (await page.locator('#bar .barhead b').textContent()) === 'Cover');
  await click(page, '#bar [data-a="draw"]'); await W(page, 500);
  ok('Sketch & Edit opens on the cover, with versions now but no spreads', (await page.locator('#ed .edtitle').textContent()).trim() === 'Cover' && await page.locator('#ed .verpick').count() === 1 && await page.locator('#ed [data-a="ed-spread"]').isDisabled());
  await click(page, '#ed [data-a="ed-tool"][data-v="pen"]'); await W(page);
  await drag([[200, 400], [800, 500]]);
  await page.keyboard.press('PageDown'); await W(page, 400);
  ok('Page Down goes on to the inside cover', (await page.locator('#ed .edtitle').textContent()).trim() === 'Inside cover');
  await click(page, '#ed [data-a="ed-done"]'); await W(page, 400);
  let fx = (await Bd(page)).fixed;
  ok('the cover keeps its drawing and the empty inside cover keeps nothing', fx['w:fc'] && fx['w:fc'].ed.length === 1 && !fx['w:ifc']);
  ok('the cover tile shows the drawing', await page.locator('#board .tile.fixed.hasart[data-k="w:fc"] svg.ink path').count() === 1);
  await page.keyboard.press('Escape'); await W(page);
  await page.keyboard.press('Control+z'); await W(page, 300);
  ok('one board undo takes it off', !(await Bd(page)).fixed['w:fc']);
  await page.keyboard.press('Control+Shift+z'); await W(page, 300);
  await click(page, '[data-a="pick-open"][data-v="lay"]'); await W(page, 300);
  await click(page, '#pick [data-a="pick-new"][data-v="new"]'); await W(page, 400);
  ok('a copied layout keeps the cover drawing', !!(await Bd(page)).fixed['w:fc']);
  await click(page, '#board .tile.fixed[data-k="w:fc"]'); await W(page);
  await click(page, '#bar [data-a="fixed-clear"]'); await W(page, 300);
  await page.keyboard.press('Escape'); await W(page);
  await click(page, '[data-a="pick-open"][data-v="lay"]'); await W(page, 300);
  await click(page, '#pick .pcard:not(.cur)'); await W(page, 200);
  await click(page, '#pick .pcard.picked'); await W(page, 400);
  ok('each layout keeps its own cover drawing', !!(await Bd(page)).fixed['w:fc'] && (await Bd(page)).lays.some(l => !l.fixed['w:fc']));
  await ctx.close();
}

// ================= the tracker's Open in ThumbThumb =================
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  await page.goto(SITE + '#/p/crucibleborn/i/1/pg/9'); await W(page, 1200);
  const tabBtn = page.locator('#sheet [data-a="ptab"][data-t="pic"]');
  if (await tabBtn.count()) { await tabBtn.first().click(); await W(page, 300); }
  const btn = page.locator('#sheet a.ttpage');
  ok('a page in the tracker offers Open in ThumbThumb by its screenshot', await btn.count() === 1 && /thumbthumb\/#\/p\/crucibleborn\/i\/1\/pg\/9$/.test(await btn.getAttribute('href')));
  await btn.click(); await W(page, 1500);
  ok('ThumbThumb opens with that page picked', await page.evaluate(() => { const t = window.__thumbthumb, s = t.sel, it = s && t.board.items.find(i => i.id === s.id); return !!it && it.ref === 'g9'; }));
  ok('and the address goes back to the issue', /#\/p\/crucibleborn\/i\/1$/.test(page.url()));
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').tap(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="outlines"]').tap(); await W(page, 700);
  const bar = await page.locator('#bar .in').boundingBox(), vh = await page.evaluate(() => innerHeight);
  ok('on a phone the Marks tab stops at about half the screen', bar.height <= vh * 0.53, [bar.height, vh]);
  const seen = await page.evaluate(() => { const t = document.querySelector('#board .tile.story.sel').getBoundingClientRect(), b = document.querySelector('#bar .in').getBoundingClientRect(), h = document.querySelector('#hdr').getBoundingClientRect(); return { t: [Math.round(t.top), Math.round(t.bottom)], bar: Math.round(b.top), hdr: Math.round(h.bottom) }; });
  ok('the picked page scrolls up into sight above the bar', seen.t[1] <= seen.bar && seen.t[0] >= seen.hdr - 2, seen);
  await page.locator('[data-a="set-open"]').tap(); await W(page, 400);
  const sb = await page.locator('#set').boundingBox();
  ok('Settings is a sheet from the bottom on a phone', sb.y > 80 && sb.y + sb.height >= vh - 2, sb);
  await ctx.close();
}
console.log('errors', JSON.stringify(errs));
ok('no errors', errs.length === 0, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await browser.close();
