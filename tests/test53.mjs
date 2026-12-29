// Round six, phase 4: layers and the look of Sketch & Edit. A line on the page names hidden layers, Clear takes one
// kind of mark off a page, a white background, marks hanging off the page fade to gray, and guides set in Crop and
// turned on by the zoom buttons. Makes its own data and picture.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DIR = '/tmp/tt53';
fs.mkdirSync(DIR, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }], log: [], lastBackup: 0 };
const SEED = [
  { id: 'p1', t: 'pen', c: '#3d2b56', s: 6, p: [100, 100, 300, 200] },
  { id: 'p2', t: 'pen', c: '#e23b3b', s: 8, p: [800, 600, 1150, 650] },
  { id: 'w1', t: 'wr', x: 100, y: 900, w: 200, h: 100 },
  { id: 'w2', t: 'wr', x: 400, y: 900, w: 200, h: 100 },
  { id: 'k1', t: 'box', x: 50, y: 50, w: 900, h: 700, s: 6 }
];
// a tall picture to crop
{
  const ctx = await browser.newContext(), page = await ctx.newPage();
  await page.setViewportSize({ width: 500, height: 774 });
  await page.setContent('<html><body style="margin:0;width:500px;height:774px;display:grid;place-items:center;background:#ffd6e8"><b style="font:900 200px sans-serif">A</b></body></html>');
  await page.screenshot({ path: `${DIR}/tall.png` });
  await ctx.close();
}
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
async function openEd(page, k = 0) {
  await page.locator(`#board .tile.story[data-k="${k}"]`).click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
}
async function setUp(page, more) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async ([seed, more]) => { const b = window.__thumbthumb.board; b.items[0].ed = seed; b.items[0].st = 'fix'; if (more) b.items[1].span = 2; await window.__thumbthumb.saveNow(); }, [SEED, !!more]);
  await page.reload(); await W(page, 900);
  await openEd(page);
}
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const toastText = page => page.evaluate(() => { const t = document.querySelector('#toast'); return t ? t.textContent : ''; });
const row = (page, k) => page.locator(`#ed .edlaylist [data-a="ed-lay-hide"][data-v="${k}"]`).locator('xpath=..');

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await setUp(page, true);
  // Since phase 14 (row 168) a touch screen gets 256, so names fit beside three 36 point layer buttons.
  ok('the right column is wider now', Math.round(await page.evaluate(() => document.querySelector('#ed .edright').getBoundingClientRect().width)) === (await page.evaluate(() => matchMedia('(pointer: coarse)').matches) ? 256 : 240));

  // 37: what hangs off the page fades to gray
  ok('a stroke hanging off the page gets a faded gray copy', await page.locator('#ed .edink g.offpage > *').count() === 1 && await page.locator('#ed .edink g.offpage').getAttribute('filter') === 'url(#edgray)');
  ok('and every mark draws in full color inside the page', await page.locator('#ed .edink g[clip-path="url(#edon)"] > *').count() === 5);
  await page.locator('#ed .edstage').screenshot({ path: `${DIR}/offpage.png` });

  // 34: a hidden layer says so, on every page
  ok('nothing hidden, no line on the page', await page.locator('#ed .edhidden').isHidden());
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pen"]').click(); await W(page, 150);
  ok('hiding Drawing puts a line on the page', await page.locator('#ed .edhidden').isVisible() && (await page.locator('#ed .edhidden span').textContent()) === 'Hidden on every page: drawing');
  const showBtn = page.locator('#ed .edhidden [data-a="ed-lay-showall"]');
  ok('with a button that says what it does', (await showBtn.textContent()) === 'Show it' && /^Show the drawing again, on every page\./.test(await showBtn.getAttribute('title')));
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="white"]').click(); await W(page, 150);
  ok('two hidden layers are both named', (await page.locator('#ed .edhidden span').textContent()) === 'Hidden on every page: drawing and whiteout' && (await showBtn.textContent()) === 'Show them');
  await page.locator('#ed [data-a="ed-next"]').click(); await W(page, 500);
  ok('the line is still there on the next page', await page.locator('#ed .edhidden').isVisible() && /drawing and whiteout/.test(await page.locator('#ed .edhidden span').textContent()));
  await page.locator('#ed [data-a="ed-prev"]').click(); await W(page, 500);
  await page.locator('#ed .edstage').screenshot({ path: `${DIR}/hidden-line.png` });
  await showBtn.click(); await W(page, 150);
  ok('Show them brings every layer back', await page.locator('#ed .edhidden').isHidden() && await page.evaluate(() => JSON.parse(localStorage.getItem('thumbthumb-layers')).hide.length === 0));

  // 35: Clear for each kind of mark
  const clr = k => page.locator(`#ed .edlaylist [data-a="ed-lay-clear"][data-v="${k}"]`);
  ok('every row but Picture has a Clear button', await page.locator('#ed .edlaylist [data-a="ed-lay-clear"]').count() === 5 && await page.locator('#ed .edlaylist li .lgap').count() === 1);
  const tips = await page.locator('#ed .edlaylist [data-a="ed-lay-clear"]').evaluateAll(bs => bs.map(b => b.title));
  ok('each Clear explains itself', tips.every(t => /^Take all the .* off this page at once\.$|^There('s| are) no .* on this page\.$/.test(t)), tips);
  ok('Clear for whiteout says what it takes', /^Take all the whiteout off this page at once\.$/.test(await clr('white').getAttribute('title')));
  const rows = await page.evaluate(() => [...document.querySelectorAll('#ed .edlaylist li')].map(li => Math.round(li.getBoundingClientRect().height)));
  ok('the rows stay one line tall with three buttons', rows.every(h => h <= 46) && new Set(rows).size === 1, rows);
  const names = await page.evaluate(() => [...document.querySelectorAll('#ed .edlaylist .lname b')].map(b => b.scrollWidth <= b.clientWidth + 1 && b.getBoundingClientRect().height < 22));
  ok('every layer name fits on its line', names.every(Boolean), names);
  await clr('white').click(); await W(page, 150);
  let m = await marks(page);
  ok('Clear takes every whiteout off the page and leaves the rest', !m.some(x => x.t === 'wr') && m.length === 3, m.map(x => x.id));
  ok('and says so', /^Cleared whiteout off this page: 2 marks\. Undo brings them back\.$/.test(await toastText(page)), await toastText(page));
  await page.keyboard.press('Control+z'); await W(page, 150);
  ok('Undo brings them back', (await marks(page)).length === 5);
  ok('Clear for a kind with none is grayed and says why', await clr('words').getAttribute('aria-disabled') === 'true' && /^There are no words on this page\.$/.test(await clr('words').getAttribute('title')));
  await clr('words').click({ force: true }); await W(page, 150);
  ok('tapping it anyway only explains', /There are no words on this page\./.test(await toastText(page)) && (await marks(page)).length === 5);
  await page.locator('#ed .edlaylist [data-a="ed-lay-lock"][data-v="panel"]').click(); await W(page, 150);
  ok('a locked kind can\'t be cleared', await clr('panel').getAttribute('aria-disabled') === 'true' && /^The panels are locked, so unlock them before you clear them\.$/.test(await clr('panel').getAttribute('title')));
  await clr('panel').click({ force: true }); await W(page, 150);
  ok('and tapping it leaves the panels alone', (await marks(page)).some(x => x.t === 'box'));
  await page.locator('#ed .edlaylist [data-a="ed-lay-lock"][data-v="panel"]').click(); await W(page, 150);
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pen"]').click(); await W(page, 150);
  ok('a hidden kind asks to be shown first', await clr('pen').getAttribute('aria-disabled') === 'true' && /^The drawing is hidden, so show it before you clear it\.$/.test(await clr('pen').getAttribute('title')));
  await showBtn.click(); await W(page, 150);

  // 38: guides
  const gb = page.locator('#ed .edzoom [data-a="ed-guides"]');
  ok('the zoom buttons have a guides button, off to start', await gb.count() === 1 && await gb.getAttribute('aria-pressed') === 'false' && (await gb.getAttribute('title')).length > 80 && await page.locator('#ed .edink g.guides').count() === 0);
  await gb.click(); await W(page, 150);
  ok('it turns the guides on, and remembers on this device', await gb.getAttribute('aria-pressed') === 'true' && /^Hide the safe area/.test(await gb.getAttribute('title')) && await page.evaluate(() => localStorage.getItem('thumbthumb-guides')) === '1');
  const g1 = await page.evaluate(() => [...document.querySelectorAll('#ed .edink g.guides > *')].map(e => ({ tag: e.tagName, x: +e.getAttribute('x'), stroke: e.getAttribute('stroke') })));
  ok('a page gets the bleed in pink and the safe area in blue', g1.length === 2 && g1[0].stroke === '#ff4fa3' && Math.abs(g1[0].x + 0.125 * 1000 / 6.625) < 0.01 && g1[1].stroke === '#2f86e8' && Math.abs(g1[1].x - 0.25 * 1000 / 6.625) < 0.01, g1);
  await page.locator('#ed .edstage').screenshot({ path: `${DIR}/guides.png` });
  await page.locator('#ed [data-a="ed-next"]').click(); await W(page, 500);
  const g2 = await page.evaluate(() => [...document.querySelectorAll('#ed .edink g.guides > *')].map(e => ({ tag: e.tagName, x: +(e.getAttribute('x') || e.getAttribute('x1')) })));
  ok('a spread gets a safe area on each page and a line down the middle', g2.length === 4 && g2.filter(e => e.tag === 'rect').length === 3 && g2.some(e => e.tag === 'line' && e.x === 1000), g2);
  await page.locator('#ed .edstage').screenshot({ path: `${DIR}/guides-spread.png` });
  await page.locator('#ed [data-a="ed-prev"]').click(); await W(page, 500);
  await page.evaluate(async () => { window.__thumbthumb.board.guides = { safe: 0.5, bleed: 0.2 }; await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 900);
  ok('guide sizes stay with the board', await page.evaluate(() => JSON.stringify(window.__thumbthumb.board.guides)) === '{"safe":0.5,"bleed":0.2}');
  await page.evaluate(async () => { window.__thumbthumb.board.guides = { safe: 9, bleed: 'x' }; await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 900);
  ok('sizes that make no sense are dropped', await page.evaluate(() => window.__thumbthumb.board.guides === undefined));

  // the words choices still fit with the wider column
  await openEd(page);
  await page.evaluate(async () => { const it = window.__thumbthumb.board.items[0]; it.ed = (it.ed || []).concat([{ id: 'b1', t: 'text', x: 300, y: 1100, w: 400, h: 220, v: 'Hey!', b: 1 }]); await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 900); await openEd(page);
  await page.locator('#ed [data-a="ed-tool"][data-v="balloon"]').click(); await W(page, 150);
  const q = await page.evaluate(() => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + 500 * e.view.z, y: r.top + e.view.ty + 1210 * e.view.z }; });
  await page.mouse.click(q.x, q.y); await W(page, 250);
  const fit = await page.evaluate(() => { const sw = document.querySelector('#ed .edopts2 [data-a="ed-twhite"]'), box = document.querySelector('#ed .edopts2'); if (!sw || !box) return null; const a = sw.getBoundingClientRect(), b = box.getBoundingClientRect(); return { sw: a.bottom, box: b.bottom }; });
  ok('White behind the words still shows without scrolling', fit && fit.sw <= fit.box + 1, fit);
  await page.screenshot({ path: `${DIR}/ipad-words.png` });
  await ctx.close();
}

// ================= a computer: White, and guides in Crop =================
{
  const { ctx, page } = await context({ viewport: { width: 1440, height: 900 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { const b = window.__thumbthumb.board; b.items[0].ed = seed; b.items[0].st = 'fix'; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  // 36: a white background
  await page.locator('[data-a="set-open"]').click(); await W(page, 450);
  const wb = page.locator('#set [data-a="pat"][data-v="white"]');
  ok('Settings offers a White background', await wb.count() === 1 && /plain white/.test(await wb.getAttribute('title')));
  const prev = await page.evaluate(() => ['plain', 'white'].map(v => getComputedStyle(document.querySelector(`#set [data-a="pat"][data-v="${v}"] .pat`)).backgroundColor));
  ok('and its swatch looks different from Plain', prev[0] !== prev[1] && prev[1] === 'rgb(255, 255, 255)', prev);
  await wb.click(); await W(page, 200);
  ok('picking it makes the background white', await page.evaluate(() => document.documentElement.dataset.pat === 'white' && getComputedStyle(document.body).backgroundColor === 'rgb(255, 255, 255)' && getComputedStyle(document.body).backgroundImage === 'none'));
  await page.locator('#set [data-a="set-close"]').click(); await W(page, 200);
  await openEd(page);
  const st = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#ed .edstage')); return { bg: s.backgroundColor, img: s.backgroundImage, frame: s.boxShadow }; });
  ok('Sketch & Edit is all white around the page too', st.bg === 'rgb(255, 255, 255)' && st.img === 'none', st);
  ok('and a marked page keeps its colored frame', /inset/.test(st.frame), st);
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pen"]').click(); await W(page, 150);
  await page.locator('#ed .edzoom [data-a="ed-guides"]').click(); await W(page, 150);
  await page.screenshot({ path: `${DIR}/mac-white.png` });
  await page.locator('#ed .edhidden [data-a="ed-lay-showall"]').click(); await W(page, 150);
  await page.locator('#ed [data-a="ed-done"]').first().click().catch(() => {}); await W(page, 400);
  if (await page.locator('#ed').isVisible().catch(() => false)) { await page.keyboard.press('Escape'); await W(page, 300); }
  // guides in Crop
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#hdr [data-a="add-menu"]').click().then(() => page.locator('.addmenu [data-a="pics-add"]').click()).then(() => page.locator('#imp [data-a="imp-pick"]').click())]);
  await chooser.setFiles(`${DIR}/tall.png`); await W(page, 1200);
  if (await page.locator('#imp [data-a="imp-go"]').count()) { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 60 && !(await page.locator('#imp').isHidden()); i++) await W(page, 250); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } }
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 500);
  const gsum = page.locator('#crop .cropguides > summary');
  ok('Crop has a place for the guides', await gsum.count() === 1 && /safe area/.test(await gsum.getAttribute('title')));
  await gsum.click(); await W(page, 150);
  ok('it shows the safe area and bleed, with the usual sizes', await page.locator('#crop input[data-f="guide-safe"]').inputValue() === '0.25' && await page.locator('#crop input[data-f="guide-bleed"]').inputValue() === '0.125');
  ok('each size explains itself', (await page.locator('#crop .guideset input').evaluateAll(xs => xs.map(x => x.title))).every(t => t.length > 40));
  await page.locator('#crop input[data-f="guide-safe"]').fill('0.375'); await W(page, 400);
  await page.locator('#crop input[data-f="guide-bleed"]').fill('0.25'); await W(page, 400);
  ok('typing a size sets it for the board', await page.evaluate(() => JSON.stringify(window.__thumbthumb.board.guides)) === '{"safe":0.375,"bleed":0.25}');
  await page.locator('#crop').screenshot({ path: `${DIR}/crop-guides.png` });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context(devices['iPhone 13']);
  await setUp(page);
  const zoomW = await page.evaluate(() => { const z = document.querySelector('#ed .edzoom').getBoundingClientRect(); return { right: z.right, left: z.left, vw: innerWidth }; });
  ok('the guides button fits in the zoom buttons on a phone', await page.locator('#ed .edzoom [data-a="ed-guides"]').isVisible() && zoomW.left >= 0 && zoomW.right <= zoomW.vw, zoomW);
  await page.locator('#ed [data-a="ed-layers"]').first().click(); await W(page, 200);
  ok('the phone\'s Layers has Clear buttons too', await page.locator('#ed .edlayers [data-a="ed-lay-clear"]').count() === 5);
  await page.locator('#ed .edlayers [data-a="ed-lay-hide"][data-v="pen"]').click(); await W(page, 150);
  await page.locator('#ed .edlayers [data-a="ed-layers"]').first().click().catch(() => {}); await W(page, 150);
  const hb = await page.evaluate(() => { const h = document.querySelector('#ed .edhidden'), s = document.querySelector('#ed .edstage'); if (!h || h.hidden) return null; const a = h.getBoundingClientRect(), b = s.getBoundingClientRect(); return { top: a.top, bottom: a.bottom, left: a.left, right: a.right, sb: b.bottom, sl: b.left, sr: b.right }; });
  ok('the hidden line sits low on a phone, inside the page area', hb && hb.bottom < hb.sb && hb.top > (hb.sb - 160) && hb.left >= hb.sl && hb.right <= hb.sr, hb);
  await page.screenshot({ path: `${DIR}/phone.png` });
  await ctx.close();
}

ok('no page errors', errs.length === 0, errs);
console.log(`fails: ${fails}`);
await browser.close();
process.exit(fails ? 1 : 0);
