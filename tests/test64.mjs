// Phase 9 part C: sliders and colors in Sketch & Edit. Size is a slider for the pen, eraser, whiteout and panels, with
// a small window showing the size as you slide, and the words get one too. Opacity is a slider for the pen, the
// whiteout and a picked pasted piece. Panel boxes and lines take the pen colors. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const OUT = process.env.SHOTS || '/tmp/';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#ffe55c', on: true, custom: false, panel: false }],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 4 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1, hasTouch: false, isMobile: false, serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
const seed = await ctx.newPage();
await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
await seed.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); }, [KEY, JSON.stringify(data)]);
await seed.close();
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
const W = ms => page.waitForTimeout(ms || 150);
const E = () => page.evaluate(() => { const e = window.__thumbthumb.ed; return { tool: e.tool, px: Object.assign({}, e.px), op: e.op, wop: e.wop, pc: e.pc, tfs: e.tfs, sel: e.sel, sizes: Object.assign({}, e.sizes) }; });
const marks = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const opts = '#ed .edright .edopts';
const slide = (k, v, done = true) => page.locator(`${opts} input[data-f="ed-${k}"]`).evaluate((el, [v, done]) => { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); if (done) el.dispatchEvent(new Event('change', { bubbles: true })); }, [v, done]);
const ptr = (list, id = 7) => page.evaluate(([list, id]) => {
  const r = document.querySelector('#edstage .edpage').getBoundingClientRect(), st = document.querySelector('#edstage');
  for (const [type, fx, fy] of list) st.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'mouse', clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, bubbles: true, cancelable: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1 }));
}, [list, id]);
const drag = (x0, y0, x1, y1, id) => ptr([['pointerdown', x0, y0], ...Array.from({ length: 8 }, (_, i) => ['pointermove', x0 + (x1 - x0) * (i + 1) / 8, y0 + (y1 - y0) * (i + 1) / 8]), ['pointerup', x1, y1]], id);
const tool = async t => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(); };
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(900);
await page.locator('#board .tile.story[data-k="0"]').click(); await W(250);
await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(200);
await page.locator('#bar [data-a="draw"]').click(); await W(700);
// the pen
await tool('pen');
const penOpts = await page.evaluate(o => ({ size: !!document.querySelector(`${o} input[data-f="ed-px"]`), op: !!document.querySelector(`${o} input[data-f="ed-op"]`), old: document.querySelectorAll(`${o} .sizebtn, ${o} [data-a="ed-opac"]`).length, range: [document.querySelector(`${o} input[data-f="ed-px"]`).min, document.querySelector(`${o} input[data-f="ed-px"]`).max], tips: [...document.querySelectorAll(`${o} .slide`)].map(l => l.title.length) }), opts);
ok('the pen has a Size slider and an Opacity slider in place of the buttons', penOpts.size && penOpts.op && penOpts.old === 0 && penOpts.range.join() === '1,60' && penOpts.tips.every(n => n > 50), penOpts);
await slide('px', 30, false);
const win = await page.evaluate(() => { const w = document.getElementById('sizewin'); if (!w || w.hidden) return null; const i = w.querySelector('i').getBoundingClientRect(); return { n: w.querySelector('b').textContent, d: Math.round(i.width) }; });
const z = await page.evaluate(() => window.__thumbthumb.ed.view.z);
ok('sliding the size shows a small window with the size, drawn at the zoom you see', win && win.n === '30' && Math.abs(win.d - Math.min(150, 30 * z)) <= 2, { win, z });
await page.screenshot({ path: OUT + 't64-size.png' });
await slide('px', 30); await slide('op', 40);
let e = await E();
ok('the pen keeps the size and opacity you slide to', e.px.pen === 30 && e.op === 0.4, e);
await drag(0.2, 0.2, 0.5, 0.3);
let m = await marks();
ok('and draws with them', m.length === 1 && m[0].t === 'pen' && m[0].s === 30 && m[0].o === 0.4, m[0]);
await slide('px', 9); await page.keyboard.press(']'); await W(); e = await E();
ok('] steps up to the next of the three sizes', e.px.pen === 18 && e.sizes.pen === 2, e);
await page.keyboard.press('['); await page.keyboard.press('['); await W(); e = await E();
ok('and [ steps down', e.px.pen === 4 && e.sizes.pen === 0, e);
// the whiteout
await tool('wb');
ok('the whiteout has its own Size and Opacity sliders', await page.locator(`${opts} input[data-f="ed-px"]`).count() === 1 && await page.locator(`${opts} input[data-f="ed-wop"]`).count() === 1 && await page.locator(`${opts} input[data-f="ed-px"]`).getAttribute('max') === '200');
await slide('wop', 50);
await drag(0.2, 0.5, 0.5, 0.55, 8);
await page.locator(`${opts} [data-a="ed-wmode"][data-v="wr"]`).click(); await W();
await drag(0.55, 0.6, 0.75, 0.75, 9);
m = await marks();
const wb = m.find(x => x.t === 'wb'), wr = m.find(x => x.t === 'wr');
ok('whiteout strokes and white boxes keep the opacity', wb && wb.o === 0.5 && wr && wr.o === 0.5, [wb, wr]);
ok('and show see-through on the page', await page.locator('#ed .edink rect[fill-opacity="0.5"]').count() >= 1 && await page.locator('#ed .edink path[stroke="#fff"][stroke-opacity="0.5"]').count() >= 1);
// the eraser has a size slider too
await tool('eraser');
ok('the eraser has a Size slider', await page.locator(`${opts} input[data-f="ed-px"]`).count() === 1 && await page.locator(`${opts} input[data-f="ed-wop"], ${opts} input[data-f="ed-op"]`).count() === 0);
// panels in color
await tool('box');
ok('panel tools have the eight colors', await page.locator(`${opts} [data-a="ed-pcolor"]`).count() === 8 && await page.locator(`${opts} input[data-f="ed-px"]`).getAttribute('max') === '30');
await page.locator(`${opts} [data-a="ed-pcolor"][data-v="#e8343b"]`).click(); await W();
await drag(0.1, 0.8, 0.3, 0.92, 10);
await tool('line');
await drag(0.35, 0.82, 0.6, 0.82, 11);
m = await marks();
const bx = m.find(x => x.t === 'box'), ln = m.find(x => x.t === 'line');
ok('a red panel box and a red panel line', bx && bx.c === '#e8343b' && ln && ln.c === '#e8343b' && await page.locator('#ed .edink rect[stroke="#e8343b"]').count() === 1 && await page.locator('#ed .edink line[stroke="#e8343b"]').count() === 1, [bx, ln]);
// a pasted piece
await tool('sel');
await drag(0.15, 0.15, 0.55, 0.35, 12); await W(200);
await page.keyboard.press('Control+c'); await W(300);
await page.keyboard.press('Control+v'); await W(600);
e = await E(); m = await marks();
const piece = m.find(x => x.t === 'img');
ok('a pasted piece comes in picked', piece && e.sel === piece.id, { sel: e.sel, piece: piece && piece.id });
if (await page.locator(`${opts} input[data-f="ed-iop"]`).count() === 0) { await tool('move'); }
ok('a picked pasted piece has an Opacity slider', await page.locator(`${opts} input[data-f="ed-iop"]`).count() === 1);
const before = (await marks()).length;
await slide('iop', 60, false); await slide('iop', 50);
m = await marks();
ok('sliding it makes the piece see-through', m.find(x => x.t === 'img').o === 0.5 && m.length === before && await page.locator('#ed .edink image[opacity="0.5"]').count() === 1);
await page.keyboard.press('Control+z'); await W(200);
m = await marks();
ok('one undo takes the whole slide back', m.find(x => x.t === 'img') && m.find(x => x.t === 'img').o === undefined, m.find(x => x.t === 'img'));
// words
await page.keyboard.press('Escape'); await W(100);
await tool('text');
ok('the words have a Size slider in points', await page.locator(`${opts} input[data-f="ed-tpt"]`).count() === 1 && await page.locator(`${opts} input[data-f="ed-tpt"]`).getAttribute('min') === '6');
await slide('tpt', 20);
e = await E();
ok('it sets the size for the next text box', Math.abs(e.tfs - Math.round(20 / (6.625 * 72 / 1000) * 10) / 10) < 0.11, e.tfs);
await page.screenshot({ path: OUT + 't64-words.png' });
// kept on this device
await page.reload(); await W(1000);
e = await E();
ok('the sizes, opacities and panel color are remembered on this device', e.px.pen === 4 && e.wop === 0.5 && e.op === 0.4 && e.pc === '#e8343b', e);
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
