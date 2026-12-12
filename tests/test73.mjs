// Phase 14, row 176: opacity for Panels and Words in Sketch & Edit. Panel box and Panel line get an Opacity slider for
// the borders you draw, Text box and Balloon get one that fades the whole balloon or box, words included, and picking a
// panel border or a balloon with Pick and move shows the same slider. The board and the drawn page (prints and Send
// screenshots) show them see-through. Makes its own data.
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
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 12, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }], log: [], lastBackup: 0 };
const SEED = [
  { id: 'k1', t: 'box', x: 60, y: 60, w: 600, h: 500, s: 12 },
  { id: 'b1', t: 'text', x: 200, y: 700, w: 400, h: 260, v: 'Hi there', b: 1 }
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
async function setUp(page) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
}
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
const clickU = async (page, x, y) => { const q = await atU(page, x, y); await page.mouse.click(q.x, q.y); await W(page, 200); };
const dragU = async (page, a, b) => { const p = await atU(page, ...a), q = await atU(page, ...b); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up(); await W(page, 300); };
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).first().click(); await W(page, 150); };
const slide = async (page, f, v) => {
  const el = page.locator(`#ed input[data-f="${f}"]`).first();
  await el.evaluate((n, v) => { n.value = String(v); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await W(page, 200);
};
const has = (page, f) => page.locator(`#ed input[data-f="${f}"]`).count();
for (const [name, dev] of [['iPad held sideways', devices['iPad Pro 11 landscape']], ['computer', { viewport: { width: 1440, height: 900 } }]]) {
  const { ctx, page } = await context(dev);
  await setUp(page);
  // Panel box: a slider, and the box you draw takes it
  await tool(page, 'box');
  ok(`${name}: Panel box has an Opacity slider`, await has(page, 'ed-pop') === 1);
  await slide(page, 'ed-pop', 40);
  let before = (await marks(page)).length;
  await dragU(page, [700, 100], [1000, 400]);
  let all = await marks(page), made = all[all.length - 1];
  ok(`${name}: a box drawn at 40% saves as 0.4`, all.length === before + 1 && made.t === 'box' && made.o === 0.4, made);
  // Panel line shares it
  await tool(page, 'line');
  ok(`${name}: Panel line has the same slider, set where you left it`, await has(page, 'ed-pop') === 1 && (await page.locator('#ed input[data-f="ed-pop"]').first().inputValue()) === '40');
  before = (await marks(page)).length;
  await dragU(page, [700, 600], [1000, 600]);
  all = await marks(page); made = all[all.length - 1];
  ok(`${name}: a line drawn at 40% saves as 0.4`, all.length === before + 1 && made.t === 'line' && made.o === 0.4, made);
  // Balloon: its own slider, and the balloon fades whole
  await tool(page, 'balloon');
  ok(`${name}: Balloon has an Opacity slider`, await has(page, 'ed-top') === 1);
  await slide(page, 'ed-top', 60);
  before = (await marks(page)).length;
  await dragU(page, [100, 1100], [500, 1350]);
  await page.keyboard.press('Escape'); await W(page, 300);
  all = await marks(page); made = all.filter(m => m.t === 'text').pop();
  ok(`${name}: a balloon made at 60% saves as 0.6`, all.length === before + 1 && made.b === 1 && made.o === 0.6, made);
  // Pick and move: a picked panel border and a picked balloon get the slider
  await tool(page, 'move');
  await clickU(page, 60, 300);
  ok(`${name}: picking a panel border shows its Opacity slider`, await page.evaluate(() => window.__thumbthumb.ed.sel) === 'k1' && await has(page, 'ed-iop') === 1);
  await slide(page, 'ed-iop', 50);
  ok(`${name}: and sliding it changes that border`, (await marks(page)).find(m => m.id === 'k1').o === 0.5);
  await clickU(page, 400, 830);
  ok(`${name}: picking a balloon shows its Opacity slider with its words' choices`, await page.evaluate(() => window.__thumbthumb.ed.sel) === 'b1' && await has(page, 'ed-iop') === 1);
  await slide(page, 'ed-iop', 70);
  ok(`${name}: and sliding it fades that balloon`, (await marks(page)).find(m => m.id === 'b1').o === 0.7);
  await slide(page, 'ed-iop', 100);
  ok(`${name}: back at 100% it's solid again`, !('o' in (await marks(page)).find(m => m.id === 'b1')));
  await slide(page, 'ed-iop', 70);
  // the editor's page shows them see-through
  ok(`${name}: Sketch & Edit draws the faded border and balloon see-through`, await page.evaluate(() => { const ink = window.__thumbthumb.ed.els.ink.innerHTML; return /<rect[^>]*opacity="0\.5"/.test(ink) && /<g opacity="0\.7">/.test(ink); }));
  ok(`${name}: the slider choices stay on this device`, await page.evaluate(() => { const k = Object.keys(localStorage).find(x => /thumbthumb-ed/.test(x)); const o = k ? JSON.parse(localStorage.getItem(k)) : {}; return o.pop === 0.4 && o.top === 0.6; }));
  await ctx.close();
}
// the board and the drawn page, after a reload
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { const b = window.__thumbthumb.board; b.items[0].ed = seed.map(m => Object.assign({}, m, { o: m.t === 'box' ? 0.5 : 0.4 })); await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  const kept = await marks(page);
  ok('see-through panels and balloons keep their opacity after a reload', kept.find(m => m.id === 'k1').o === 0.5 && kept.find(m => m.id === 'b1').o === 0.4);
  const svg = await page.locator('#board .tile.story[data-k="0"] svg.ink').first().innerHTML();
  ok('the board shows them see-through', /<rect[^>]*opacity="0\.5"/.test(svg) && /<g opacity="0\.4">/.test(svg), svg.slice(0, 200));
  // The drawn page (what prints and Send screenshots use): the border is lighter than solid ink, and the balloon's
  // outline and its white come out as one faded piece.
  const px = await page.evaluate(async () => {
    const url = await window.__thumbthumb.pageInk(0), im = new Image();
    await new Promise(r => { im.onload = r; im.src = url; });
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const at = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data.slice(0, 3));
    return { border: at(60, 300), outside: at(30, 30), balloonEdge: at(200, 830) };
  });
  const lum = a => (a[0] + a[1] + a[2]) / 3;
  ok('the drawn page shows the border at half strength', lum(px.border) > 90 && lum(px.border) < 200, px);
  ok('and the balloon outline faded, not solid ink', lum(px.balloonEdge) > 110 && lum(px.balloonEdge) < 230, px);
  await ctx.close();
}
// a phone: the sliders are there too
{
  const { ctx, page } = await context({ ...devices['iPhone 13'] });
  await setUp(page);
  await tool(page, 'box');
  ok('on a phone Panel box has the Opacity slider', await has(page, 'ed-pop') === 1);
  ok('and the bar still fits the screen', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
