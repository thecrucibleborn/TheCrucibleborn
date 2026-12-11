// Round six, phase 3A: words. A words tool picks a balloon or text box you tap, the words box sits next to it with
// Enter for a new line and B and I, words never split, and balloons and boxes take a size, a color and no white
// behind. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }], log: [], lastBackup: 0 };
const SEED = [
  { id: 'b1', t: 'text', x: 500, y: 250, w: 200, h: 130, v: 'Hold still!', b: 1 },
  { id: 'c1', t: 'text', x: 100, y: 700, w: 400, h: 120, v: 'Meanwhile, back at the forge', b: 0 },
  { id: 'b2', t: 'text', x: 600, y: 1000, w: 220, h: 140, v: 'We never should have opened that door', b: 1 }
];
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
async function openEd(page) {
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
}
async function setUp(page) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  await openEd(page);
}
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const mark = async (page, id) => (await marks(page)).find(m => m.id === id);
const E = page => page.evaluate(() => { const e = window.__thumbthumb.ed; return { tool: e.tool, sel: e.sel, words: e.words && e.words.id }; });
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
const clickU = async (page, x, y) => { const q = await atU(page, x, y); await page.mouse.click(q.x, q.y); await W(page, 150); };
const dragU = async (page, a, b) => { const p = await atU(page, ...a), q = await atU(page, ...b); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up(); await W(page, 200); };
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 120); };
const opts = page => page.locator('#ed .edright .edopts');
const lay = (page, m) => page.evaluate(m => window.__thumbthumb.lay(m), m);
const svgOf = (page, id) => page.evaluate(id => {
  // The ink layer draws marks in order, and each text mark is a shape plus a <text>. This finds the text for a mark
  // by its words.
  const m = window.__thumbthumb.board.items[0].ed.find(x => x.id === id);
  // Words show in capitals, and Comic Neue shows an I inside a word as its l, so both sides are put the same way first.
  const norm = v => v.replace(/\s+/g, '').toUpperCase().replace(/I/g, 'L');
  const t = [...document.querySelectorAll('#ed .edink text')].find(x => norm(x.textContent) === norm(m.v));
  return t ? { html: t.outerHTML, prev: t.previousElementSibling ? t.previousElementSibling.tagName : '', lines: new Set([...t.querySelectorAll('tspan')].map(x => x.getAttribute('y'))).size, fill: t.getAttribute('fill') } : null;
}, id);

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await setUp(page);
  // a words tool picks what you tap
  await tool(page, 'balloon');
  await clickU(page, 600, 315);
  ok('the Balloon tool picks a balloon you tap', (await E(page)).sel === 'b1' && (await marks(page)).length === 3);
  ok('and shows its choices: words, size, color and white behind', /Balloon picked/.test(await opts(page).textContent()) && await opts(page).locator('[data-a="ed-words"]').count() === 1 && await opts(page).locator('[data-a="ed-tsize"]').count() === 1 && await opts(page).locator('input[data-f="ed-tpt"]').count() === 1 && await opts(page).locator('[data-a="ed-tcolor"]').count() === 8 && await opts(page).locator('[data-a="ed-twhite"]').count() === 1 && await opts(page).locator('[data-a="ed-del"]').count() === 1);
  await dragU(page, [600, 315], [650, 365]);
  let b1 = await mark(page, 'b1');
  ok('dragging it with the Balloon tool moves it, and adds no new balloon', Math.abs(b1.x - 550) < 1 && Math.abs(b1.y - 300) < 1 && (await marks(page)).length === 3, b1);
  await page.keyboard.press('Control+z'); await W(page, 100);
  await tool(page, 'text');
  await clickU(page, 300, 760);
  ok('the Text box tool picks a text box', (await E(page)).sel === 'c1' && /Text box picked/.test(await opts(page).textContent()));
  const hs = await page.evaluate(() => [...document.querySelectorAll('#ed .edink circle')].map(c => { const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
  const br = hs.reduce((a, b) => (a.x + a.y > b.x + b.y ? a : b));
  await page.mouse.move(br.x, br.y); await page.mouse.down(); await page.mouse.move(br.x + 40, br.y + 30, { steps: 5 }); await page.mouse.up(); await W(page, 150);
  const c1 = await mark(page, 'c1');
  ok('and its corner sizes it', c1.w > 400 && c1.h > 120 && c1.x === 100, c1);
  await page.keyboard.press('Control+z'); await W(page, 100);
  // tapping somewhere else lets go and starts a new one
  await tool(page, 'balloon');
  await clickU(page, 600, 315);
  await clickU(page, 300, 1300);
  let e = await E(page);
  ok('a tap on empty page lets go and makes a new balloon, with its words open', (await marks(page)).length === 4 && e.sel !== 'b1' && !!e.words && e.words === e.sel);
  // the words box sits next to the balloon
  const nb = await mark(page, e.sel), wb = await page.locator('#ed .edwords').boundingBox(), top = await atU(page, nb.x, nb.y + nb.h), bot = await atU(page, nb.x, nb.y);
  ok('the words box sits right next to the balloon', (wb.y >= top.y && wb.y - top.y < 40) || (bot.y >= wb.y + wb.height && bot.y - (wb.y + wb.height) < 40), { wb, top, bot });
  ok('it has B and I, and Done and Delete, each explained', await page.evaluate(() => ['ed-wbold', 'ed-witalic', 'ed-words-done', 'ed-del'].every(a => { const b = document.querySelector(`#ed .edwords [data-a="${a}"]`); return b && b.title.length > 20; })));
  await page.keyboard.type('Run'); await page.keyboard.press('Enter'); await page.keyboard.type('now'); await W(page, 200);
  let m = await mark(page, e.sel);
  ok('Enter starts a new line in the words', m.v === 'Run\nnow', m.v);
  ok('and the balloon shows two lines', (await svgOf(page, e.sel) || {}).lines === 2);
  ok('the words box is still open after Enter', !!(await E(page)).words);
  // bold and italic
  await page.keyboard.down('Shift'); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft'); await page.keyboard.up('Shift');
  await page.locator('#ed .edwords [data-a="ed-wbold"]').click(); await W(page, 200);
  m = await mark(page, e.sel);
  ok('B makes the selected word bold', JSON.stringify(m.rt) === JSON.stringify([['Run\n', 0], ['now', 1]]), m.rt);
  ok('and the B button shows it', await page.locator('#ed .edwords [data-a="ed-wbold"]').getAttribute('aria-pressed') === 'true');
  ok('the balloon draws it bold, with a stroke around the letters', /stroke-width="[^"]+"[^>]*>NOW</.test((await svgOf(page, e.sel)).html));
  await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
  await page.keyboard.down('Shift'); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowLeft'); await page.keyboard.up('Shift');
  await page.locator('#ed .edwords [data-a="ed-witalic"]').click(); await W(page, 200);
  m = await mark(page, e.sel);
  ok('I makes words italic', m.rt.some(r => r[1] & 2) && /font-style="italic"/.test((await svgOf(page, e.sel)).html), m.rt);
  await page.keyboard.press('Escape'); await W(page, 150);
  ok('Escape closes the words box', !(await E(page)).words && await page.locator('#ed .edwords').isHidden());
  await page.reload(); await W(page, 900); await openEd(page);
  m = await mark(page, m.id);
  ok('the bold and italic stay through a reload', m.rt && m.rt.some(r => r[1] & 1) && m.rt.some(r => r[1] & 2) && m.v === 'Run\nnow', m);

  // words stay whole
  let L = await lay(page, (await mark(page, 'b1')));
  ok('a small balloon keeps "still!" whole instead of leaving the ! alone', L.whole && L.lines.every(l => l.map(x => x[0]).join('').trim().length > 1) && L.lines.map(l => l.map(x => x[0]).join('')).join(' ') === 'HOLD STlLL!', L);
  L = await lay(page, { t: 'text', x: 0, y: 0, w: 120, h: 300, v: 'Antidisestablishmentarianism', b: 1 });
  ok('a word too long even at the smallest size splits, as a last resort', !L.whole && L.fs === 12 && L.lines.length > 1, L);
  L = await lay(page, (await mark(page, 'b2')));
  ok('a balloon full of words shrinks them until every word fits whole', L.whole && L.fs < 40, L);

  // size, color and white behind
  await tool(page, 'move');
  await clickU(page, 710, 1070);
  ok('Move shows the words choices for a picked balloon', (await E(page)).sel === 'b2' && await opts(page).locator('[data-a="ed-tsize"]').count() === 1 && await opts(page).locator('input[data-f="ed-tpt"]').count() === 1);
  const b2a = await mark(page, 'b2');
  await opts(page).locator('input[data-f="ed-tpt"]').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, 24); await W(page, 200);
  const b2b = await mark(page, 'b2');
  ok('24 pt sets the size, and the balloon grows from its middle to fit', Math.abs(b2b.fs * 6.625 * 72 / 1000 - 24) < 0.1 && b2b.w > b2a.w && Math.abs((b2b.x + b2b.w / 2) - (b2a.x + b2a.w / 2)) < 1 && Math.abs((b2b.y + b2b.h / 2) - (b2a.y + b2a.h / 2)) < 1, { b2a, b2b });
  L = await lay(page, b2b);
  ok('and every word fits whole at that size', L.whole && L.fs === b2b.fs);
  await opts(page).locator('[data-a="ed-tcolor"][data-v="#2f86e8"]').click(); await W(page, 200);
  ok('a color for the words', (await mark(page, 'b2')).c === '#2f86e8' && (await svgOf(page, 'b2')).fill === '#2f86e8');
  await opts(page).locator('[data-a="ed-twhite"]').click(); await W(page, 200);
  const b2c = await mark(page, 'b2');
  ok('White behind the words off leaves just the words', b2c.nw === 1 && (await svgOf(page, 'b2')).prev !== 'ellipse');
  await page.keyboard.press('Control+z'); await W(page, 100); await page.keyboard.press('Control+z'); await W(page, 100); await page.keyboard.press('Control+z'); await W(page, 100);
  const b2d = await mark(page, 'b2');
  ok('Undo takes the size, color and white back one at a time', !b2d.fs && !b2d.c && !b2d.nw && b2d.w === b2a.w, b2d);
  // a fixed size in a text box grows it downward
  await clickU(page, 300, 760);
  const c1a = await mark(page, 'c1');
  await opts(page).locator('input[data-f="ed-tpt"]').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, 24); await W(page, 200);
  const c1b = await mark(page, 'c1');
  ok('a text box at a bigger size grows downward and keeps its top', c1b.y === c1a.y && c1b.x === c1a.x && c1b.h > c1a.h, { c1a, c1b });
  await page.keyboard.press('Escape'); await W(page, 100);

  // the next balloon takes the choices made with nothing picked
  await tool(page, 'balloon');
  ok('with nothing picked, the Balloon tool offers the choices for the next one', /Drag out a balloon/.test(await opts(page).textContent()) && await opts(page).locator('[data-a="ed-tsize"]').count() === 1 && await opts(page).locator('input[data-f="ed-tpt"]').count() === 1);
  await opts(page).locator('input[data-f="ed-tpt"]').evaluate((el, v) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, 12); await W(page, 100);
  await opts(page).locator('[data-a="ed-tcolor"][data-v="#2fb45a"]').click(); await W(page, 100);
  await opts(page).locator('[data-a="ed-twhite"]').click(); await W(page, 100);
  const n0 = (await marks(page)).length;
  await dragU(page, [150, 150], [420, 300]);
  await page.keyboard.type('Psst'); await page.keyboard.press('Escape'); await W(page, 150);
  m = (await marks(page)).slice(-1)[0];
  ok('a new balloon comes with 12 pt, green words and no white', (await marks(page)).length === n0 + 1 && Math.abs(m.fs * 6.625 * 72 / 1000 - 12) < 0.1 && m.c === '#2fb45a' && m.nw === 1 && m.v === 'Psst', m);
  await page.reload(); await W(page, 900);
  ok('those choices stay through a reload', await page.evaluate(() => { const e = window.__thumbthumb.ed; return Math.round(e.tfs * 6.625 * 72 / 1000) === 12 && e.tc === '#2fb45a' && e.tnw === true; }));
  await openEd(page);
  // drawing the page on a canvas handles colored, bold words with no white
  await tool(page, 'sel');
  await dragU(page, [120, 120], [460, 340]);
  await page.locator('#ed .edundo [data-a="ed-copy"]').click(); await W(page, 800);
  ok('copying a part with those words works', !!(await page.evaluate(() => window.__thumbthumb.clip && window.__thumbthumb.clip.pic)));
  await page.screenshot({ path: '/tmp/tt51/ipad-final.png' });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await setUp(page);
  await page.locator('#ed [data-a="ed-tool"][data-v="move"]').click(); await W(page, 100);
  await clickU(page, 600, 315); await clickU(page, 600, 315);
  await page.locator('#ed .edopts [data-a="ed-words"]').click(); await W(page, 400);
  const wb = await page.locator('#ed .edwords').boundingBox(), st = await page.locator('#edstage').boundingBox();
  ok('on a phone the words box fits in the page area', wb && wb.x >= st.x && wb.x + wb.width <= st.x + st.width + 1 && wb.y >= st.y - 1, { wb, st });
  ok("on a phone the words' size and color fold up under one button", await page.locator('#ed .edopts details.tstyle').count() === 1 && await page.locator('#ed .edopts details.tstyle[open]').count() === 0 && await page.locator('#ed .edopts [data-a="ed-tsize"]').first().isHidden());
  const bar = await page.locator('#ed .edbar').first().boundingBox();
  ok('so the bar takes one row more at most with a balloon picked', bar.height < 340, bar.height);
  await page.locator('#ed .edopts details.tstyle summary').click(); await W(page, 150);
  ok('and open with a tap', await page.locator('#ed .edopts [data-a="ed-tsize"]').first().isVisible());
  await page.screenshot({ path: '/tmp/tt51/phone-words.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
