// The eraser carves: only the part it goes over comes off a drawing, a panel line or whiteout. What it cut has to survive
// undo, moving, sizing, a reload, a sync to another device, the board, printing and a Send. Then YOUTOPIA: its background
// stays put while the page moves, its bar fades into the page, and its pink field. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const W = (page, ms) => page.waitForTimeout(ms || 200);
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 22, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { celebrate: false, motion: false, mascot: 'book' }, log: [], projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#ffe55c', on: true }], issues: [{ id: 'iss1', n: 1, pages: 24, pg: Array.from({ length: 24 }, (_, i) => pg('g' + (i + 1))) }] }] };
// GitHub, kept in memory, so two devices can sync through it.
const files = new Map(); let sha = 0;
async function gh(r) {
  const q = r.request(), u = new URL(q.url()), m = q.method(), c = decodeURIComponent(u.pathname).toLowerCase().match(/\/repos\/[^/]+\/([^/]+)\/contents\/(.*)$/), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  if (!c) return json(200, { private: true, permissions: { push: true } });
  const k = c[1] + '/' + c[2];
  if (m === 'PUT') { const f = { b: Buffer.from(JSON.parse(q.postData()).content, 'base64'), s: 's' + ++sha }; files.set(k, f); return json(200, { content: { sha: f.s } }); }
  if (m === 'DELETE') { files.delete(k); return json(200, {}); }
  const f = files.get(k); if (!f) return json(404, { message: 'Not Found' });
  return /raw/.test(q.headers().accept || '') ? r.fulfill({ status: 200, body: f.b }) : json(200, { sha: f.s, encoding: 'base64', content: f.b.toString('base64') });
}
async function device(dev, ls = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', gh); await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, JSON.stringify(data), ls]);
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  return { ctx, page };
}
const edit = async (page, seed) => { await page.evaluate(async seed => { const T = window.__thumbthumb; T.board.items[0].ed = seed; await T.saveNow(); }, seed); await page.reload(); await W(page, 900); await page.locator('#board .tile.story[data-k="0"]').click(); await W(page); await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150); await page.locator('#bar [data-a="draw"]').click(); await W(page, 700); };
const put = async (page, seed) => { await page.evaluate(seed => { const T = window.__thumbthumb; T.board.items[0].ed = JSON.parse(JSON.stringify(seed)); T.ed.rubbed = null; T.edInk(); }, seed); await W(page, 60); };
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const at = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
async function rub(page, pts, steps = 8) { const q = []; for (const [x, y] of pts) q.push(await at(page, x, y)); await page.mouse.move(q[0].x, q[0].y); await page.mouse.down(); for (let i = 1; i < q.length; i++) await page.mouse.move(q[i].x, q[i].y, { steps }); await page.mouse.up(); await W(page, 120); }
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 100); };
const slide = (page, f, v) => page.locator(`#ed .edopts input[data-f="${f}"]`).evaluate((el, v) => { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
// What the page shows on screen at spots given in the page's own units, and what a canvas draws there (that's what printing, a Send and a copy use).
const onScreen = async (page, spots) => { const q = []; for (const s of spots) q.push(await at(page, ...s)); await page.mouse.move(5, 5); await W(page, 60); const b = (await page.screenshot()).toString('base64'), dpr = await page.evaluate(() => devicePixelRatio); return page.evaluate(async ([b, q, d]) => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return q.map(s => [...g.getImageData(Math.round(s.x * d), Math.round(s.y * d), 1, 1).data].slice(0, 3)); }, [b, q, dpr]); };
const onCanvas = (page, spots) => page.evaluate(async spots => { const T = window.__thumbthumb, c = document.createElement('canvas'); c.width = 800; c.height = 1238; const g = c.getContext('2d'); g.fillStyle = '#0a0'; g.fillRect(0, 0, 800, 1238); g.scale(.8, .8); await T.drawPageInto(g, T.board.items[0], 'all'); return spots.map(([x, y]) => [...g.getImageData(Math.round(x * .8), Math.round(y * .8), 1, 1).data].slice(0, 3)); }, spots);
const near = (a, b, d = 12) => a.every((v, i) => Math.abs(v - b[i]) <= d), INK = [61, 43, 86], WHITE = [255, 255, 255], GREEN = [0, 170, 0];
const pen = (id, p, s = 9, more = {}) => ({ id, t: 'pen', c: '#3d2b56', s, p, ...more });

const { ctx, page } = await device(devices['iPad Pro 11 landscape'], { 'crucibleborn-skin': '{"look":""}' });
await edit(page, [pen('a', [200, 300, 800, 300])]);
await tool(page, 'eraser'); await slide(page, 'ed-px', 40); await slide(page, 'ed-eop', 100);

// ================= a drawing =================
await rub(page, [[500, 240], [500, 360]]);
let m = await marks(page);
ok('rubbing across a line leaves both ends of it', m.length === 2 && m.every(x => x.t === 'pen' && x.s === 9 && !x.er), m);
ok('and only takes the part under the eraser', m.length === 2 && Math.abs(m[0].p.slice(-2)[0] - 475.5) < 2 && Math.abs(m[1].p[0] - 524.5) < 2 && m[0].p[0] === 200 && m[1].p.slice(-2)[0] === 800, m.map(x => x.p));
ok('it looks that way on the page and on a canvas', near((await onCanvas(page, [[300, 300]]))[0], INK) && near((await onCanvas(page, [[500, 300]]))[0], GREEN), await onCanvas(page, [[300, 300], [500, 300]]));
await page.keyboard.press('Control+z'); await W(page, 100);
ok('one Undo brings the whole line back', JSON.stringify((await marks(page)).map(x => [x.id, x.p])) === '[["a",[200,300,800,300]]]', await marks(page));
await page.keyboard.press('Control+Shift+z'); await W(page, 100);
ok('and Redo cuts it again', (await marks(page)).length === 2);
await rub(page, [[180, 300], [820, 300]], 20);
ok('rubbing out all of it leaves nothing behind', (await marks(page)).length === 0, await marks(page));
await put(page, [pen('a', [200, 300, 800, 300]), pen('b', [200, 340, 800, 340]), pen('c', [200, 700, 800, 700])]);
await rub(page, [[500, 200], [500, 500]], 1);
m = await marks(page);
ok('a quick swipe cuts every line on its way, and no others', m.length === 5 && m.filter(x => x.p[1] === 700).length === 1, m.map(x => x.p));
await put(page, [pen('a', [200, 300, 500, 300, 500, 600, 200, 600])]);
await rub(page, [[440, 450], [560, 450]]);
m = await marks(page);
ok('a bent line keeps its corners', m.length === 2 && JSON.stringify(m[0].p.slice(0, 4)) === '[200,300,500,300]' && JSON.stringify(m[1].p.slice(-4)) === '[500,600,200,600]', m.map(x => x.p));
await put(page, [pen('a', [200, 300, 800, 300], 50)]);
await rub(page, [[300, 285], [700, 285]], 20);
m = await marks(page);
let px = await onCanvas(page, [[500, 285], [500, 318], [250, 300]]);
ok('a line wider than the eraser loses just the strip that got rubbed', m.length === 1 && m[0].er.length === 1 && near(px[0], GREEN) && near(px[1], INK) && near(px[2], INK), [m, px]);
px = await onScreen(page, [[500, 285], [500, 318], [250, 300]]);
ok('and shows it on the page', near(px[0], WHITE) && near(px[1], INK) && near(px[2], INK), px);
await put(page, [{ id: 'l', t: 'line', s: 8, p: [100, 500, 900, 500] }, { id: 'x', t: 'box', s: 8, x: 200, y: 600, w: 600, h: 500 }]);
await rub(page, [[400, 440], [400, 660]], 12);
m = await marks(page); px = await onCanvas(page, [[400, 600], [300, 600], [200, 800]]);
ok('a panel line gets a gap, and so does a panel border', m.filter(x => x.t === 'line').length === 2 && m.filter(x => x.t === 'box').length === 1 && near(px[0], GREEN) && near(px[1], INK) && near(px[2], INK), [m, px]);

// ================= whiteout =================
const box = { id: 'w', t: 'wr', x: 200, y: 200, w: 600, h: 400 };
await put(page, [box]);
await rub(page, [[300, 400], [700, 400]], 14);
m = await marks(page); px = await onCanvas(page, [[500, 400], [500, 300], [500, 418], [500, 425]]);
ok('rubbing a white box takes a strip out of it and leaves the rest', m.length === 1 && m[0].t === 'wr' && m[0].er.length === 1 && near(px[0], GREEN) && near(px[1], WHITE) && near(px[2], GREEN) && near(px[3], WHITE), [m, px]);
await rub(page, [[500, 230], [500, 570]], 14);
ok('a second stroke crosses the first', (await marks(page))[0].er.length > 1);
await page.keyboard.press('Control+z'); await W(page, 100);
ok('Undo takes back only the last one', (await marks(page))[0].er.length === 1);
await put(page, [{ id: 'b', t: 'wb', s: 80, p: [200, 400, 800, 400] }]);
await rub(page, [[500, 330], [500, 470]]);
px = await onCanvas(page, [[500, 400], [450, 400], [560, 400]]);
ok('the whiteout brush carves too', near(px[0], GREEN) && near(px[1], WHITE) && near(px[2], WHITE), px);
await put(page, [{ id: 'p', t: 'wpoly', p: [200, 200, 800, 200, 500, 700] }]);
await rub(page, [[420, 300], [580, 300]]);
px = await onCanvas(page, [[500, 300], [500, 500]]);
ok('and a shape that got whited out', near(px[0], GREEN) && near(px[1], WHITE), px);
await put(page, [{ id: 'b', t: 'wb', s: 60, p: [400, 400, 600, 400] }]);
await slide(page, 'ed-px', 140); await rub(page, [[340, 400], [660, 400]], 12);
ok('whiteout with nothing left to see is gone from the page', (await marks(page)).length === 0, await marks(page));
await slide(page, 'ed-px', 40);

// ================= what it starts on =================
const sketch = [{ ...box }, pen('a', [300, 300, 700, 300]), pen('b', [300, 500, 700, 500])];
await put(page, sketch);
await rub(page, [[500, 300], [500, 400]]);
m = await marks(page);
ok('starting on a line drawn over whiteout takes the line and leaves the whiteout', m.length === 4 && !m[0].er, m);
await rub(page, [[500, 400], [420, 420]]);
m = await marks(page);
ok('going on where the line is gone already leaves the whiteout too', m.length === 4 && !m[0].er, m[0]);
await rub(page, [[500, 400], [420, 420]]);
ok('but a stroke that found no line lets go, and the next one takes the whiteout', !!(await marks(page))[0].er, (await marks(page))[0]);
await put(page, sketch);
await rub(page, [[500, 265], [500, 330]], 10);
m = await marks(page);
ok('starting on the whiteout right beside a line still means the line', m.length === 4 && !m[0].er, m);
await put(page, sketch);
await rub(page, [[240, 400], [760, 400]], 16);
m = await marks(page);
ok('starting on bare whiteout carves it, and the drawing stays', m.length === 3 && m[0].er && m[0].er.length === 1, m.map(x => [x.id, x.er && x.er.length]));
await put(page, [pen('under', [300, 300, 700, 300]), { ...box }, pen('over', [300, 500, 700, 500])]);
await rub(page, [[500, 540], [500, 260]], 16);
m = await marks(page);
ok("a line the whiteout hides doesn't get cut", m.some(x => x.id === 'under' && x.p[2] === 700) && m.filter(x => x.p && x.p[1] === 500).length === 2, m);
await put(page, [pen('a', [300, 300, 700, 300]), { id: 't', t: 'text', x: 600, y: 700, w: 300, h: 200, v: 'Hey', b: 1 }]);
await rub(page, [[750, 800], [760, 810]]);
m = await marks(page); ok('a balloon gets carved too, and the drawing stays whole', m.map(x => x.id).join() === 'a,t' && m[1].er && m[1].er.length === 1 && !m[0].er, m);
await put(page, sketch); await page.locator('#ed .edlaylist [data-a="ed-lay-lock"][data-v="white"]').click(); await W(page, 100);
await rub(page, [[240, 400], [760, 400]], 12);
ok('locked whiteout stays whole', !(await marks(page))[0].er);
await page.locator('#ed .edlaylist [data-a="ed-lay-lock"][data-v="white"]').click(); await W(page, 100);

// ================= a soft eraser =================
await put(page, [pen('a', [200, 300, 800, 300], 30), { ...box, y: 600 }]);
await slide(page, 'ed-eop', 50); await rub(page, [[500, 240], [500, 360]]);
m = await marks(page); px = await onCanvas(page, [[500, 300]]);
ok('at 50% it fades a line instead of cutting it', m.length === 2 && m[0].er[0].o === 0.5 && near(px[0], [31, 107, 43], 8), [m, px]);
await rub(page, [[300, 800], [700, 800]]); px = await onCanvas(page, [[500, 800]]);
ok('and whiteout too', near(px[0], [128, 213, 128], 8), px);
await slide(page, 'ed-eop', 100);
const tip = await page.locator('#ed .edopts label.slide:has(input[data-f="ed-eop"])').getAttribute('title');
ok('the slider says what it does', /^Opacity|^How much the eraser takes off\. /.test(tip) && !/off whole/.test(tip), tip);

// ================= moving and sizing =================
await put(page, [{ ...box }]); await rub(page, [[300, 400], [700, 400]], 14);
await tool(page, 'move'); await rub(page, [[260, 260], [360, 460]]);
m = await marks(page); px = await onCanvas(page, [[600, 600], [600, 500], [600, 400]]);
ok('a carved box takes its gap along when it moves', m[0].x === 300 && near(px[0], GREEN) && near(px[1], WHITE), [m[0], px]);
await rub(page, [[900, 800], [600, 600]]);
m = await marks(page); const mid = [m[0].x + m[0].w / 2, m[0].y + m[0].h / 2]; px = await onCanvas(page, [mid, [mid[0], m[0].y + 20]]);
ok('and when it gets smaller', m[0].w < 400 && near(px[0], GREEN) && near(px[1], WHITE), [m[0], px]);
await page.keyboard.press('Escape'); await put(page, [{ ...box }]); await tool(page, 'eraser'); await rub(page, [[300, 400], [700, 400]], 14); await tool(page, 'move');
await page.mouse.click(...Object.values(await at(page, 500, 400))); await W(page, 100);
ok("tapping a gap doesn't pick what's gone", !(await page.evaluate(() => window.__thumbthumb.ed.sel)));

// ================= keeping it =================
await put(page, [{ ...box }, pen('a', [200, 800, 800, 800])]); await tool(page, 'eraser');
await rub(page, [[300, 400], [700, 400]], 14); await rub(page, [[500, 740], [500, 860]]); m = await marks(page);
await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 700);
ok("the board's tile shows the gap", await page.evaluate(() => !!document.querySelector('#board .tile.story[data-k="0"] svg mask path')));
await page.reload(); await W(page, 900);
ok('a reload keeps every cut', JSON.stringify(await marks(page)) === JSON.stringify(m), await marks(page));
{ const many = Array.from({ length: 400 }, (_, i) => ({ w: 20, p: [100 + i, 100, 100 + i, 400] })), keep = await marks(page); await put(page, [{ id: 'w', t: 'wr', x: 100, y: 100, w: 800, h: 400, er: many }]); await page.evaluate(() => window.__thumbthumb.saveNow()); await page.reload(); await W(page, 900); ok('and so does whiteout that got rubbed hundreds of times', (await marks(page))[0].er.length === 400); await page.evaluate(async k => { const T = window.__thumbthumb; T.board.items[0].ed = k; await T.saveNow(); }, keep); await page.reload(); await W(page, 900); }
px = await onCanvas(page, [[500, 400], [500, 300], [500, 800], [300, 800]]);
ok('what printing and a Send draw has them too', near(px[0], GREEN) && near(px[1], WHITE) && near(px[2], GREEN) && near(px[3], INK), px);
await ctx.close();
{
  // Two devices, through a pretend GitHub.
  const LS = { [KEY + '-github-key']: 'FAKE', 'thumbthumb-sync': '1', 'crucibleborn-skin': '{"look":""}' };
  const one = await device(devices['iPad Pro 11 landscape'], LS); await W(one.page, 2500);
  await one.page.evaluate(async m => { const T = window.__thumbthumb; T.board.items[0].ed = m; T.save ? T.save() : await T.saveNow(); }, m); await one.page.reload();
  const has = () => [...files].find(([k, f]) => /issue-1\.json$/.test(k) && /"er"/.test(f.b.toString()));
  for (let i = 0; i < 60 && !has(); i++) await W(one.page, 250);
  ok('the carved page goes up to GitHub', !!has(), [...files.keys()]);
  const two = await device({ viewport: { width: 1280, height: 800 } }, LS);
  for (let i = 0; i < 60 && !(await marks(two.page)).length; i++) await W(two.page, 250);
  ok('and comes down on another device with every cut', JSON.stringify(await marks(two.page)) === JSON.stringify(m), await marks(two.page));
  await one.ctx.close(); await two.ctx.close();
}

// ================= YOUTOPIA =================
{
  const { ctx, page } = await device({ ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 }, { 'crucibleborn-skin': '{"look":"g3"}' });
  const strip = async () => { await W(page, 250); return (await page.screenshot({ clip: { x: 0, y: 420, width: 24, height: 380 } })).toString('base64'); };
  const top = await strip(), y0 = await page.evaluate(() => document.querySelector('#board .tile.story').getBoundingClientRect().top);
  await page.evaluate(() => scrollTo(0, 600)); const moved = y0 - await page.evaluate(() => document.querySelector('#board .tile.story').getBoundingClientRect().top);
  ok('the background stays put while the pages move over it', moved > 300 && await strip() === top, moved);
  const css = await page.evaluate(() => { const b = getComputedStyle(document.body, '::before'); return [b.position, b.zIndex, b.backgroundRepeat, [...document.querySelectorAll('body, body *')].some(e => /fixed/.test(getComputedStyle(e).backgroundAttachment))]; });
  ok('without background-attachment, which iPads ignore', css[0] === 'fixed' && css[1] === '-1' && css[3] === false, css);
  await page.setViewportSize({ width: 1400, height: 1300 }); await page.evaluate(() => scrollTo(0, 0)); await W(page, 300);
  const sky = await page.evaluate(async b => { const im = new Image(); im.src = 'data:image/png;base64,' + b; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [140, 200, 230].map(y => [...g.getImageData(6, y, 1, 1).data]); }, (await page.screenshot()).toString('base64'));
  ok('a tall window gets more sky on top, never grass', sky.every(c => c[2] > c[1] && c[2] > c[0]), sky);
  await page.setViewportSize({ width: 1194, height: 834 });
  const bar = await page.evaluate(() => { const h = document.querySelector('#hdr'), b = getComputedStyle(h, '::before'), first = document.querySelector('.status > span, .statbtn').getBoundingClientRect(); return { mask: b.webkitMaskImage || b.maskImage, cloud: getComputedStyle(h, '::after').content, under: h.getBoundingClientRect().bottom - parseFloat(b.bottom), first: first.top, line: getComputedStyle(h).borderBottomWidth }; });
  ok('the bar fades out before the first thing on the page, with no cloud border', /linear-gradient/.test(bar.mask) && bar.cloud === 'none' && bar.line === '0px' && bar.under <= bar.first + 0.5, bar);
  const color = w => page.evaluate(async w => { await SKIN.set({ look: 'g3', icons: '', way: { g3: w } }); await new Promise(r => setTimeout(r, 400)); const v = document.querySelector('.zoomctl'); return getComputedStyle(v).backgroundColor; }, w);
  ok('its boxes are the pink Zach picked, in Noon and Cotton Candy', await color(0) === 'rgb(252, 172, 238)' && await color(3) === 'rgb(252, 172, 238)');
  ok('Sunset and Night keep their own', await color(1) === 'rgb(255, 241, 236)' && await color(2) === 'rgb(241, 244, 255)', [await color(1), await color(2)]);
  await ctx.close();
}
ok('no errors', !errs.length, errs);
await browser.close();
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
