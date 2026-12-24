// Round six, phase 2C: every tool in the left column with the picked tool's choices above Layers on the right, Layers
// staying put, one Whiteout tool with Brush and Box, a hint for every tool, Snap straight for panel lines, 15 degree
// steps for turning pieces, see-through lasso dots, and an eraser that takes what it starts on, rubbing out bits of
// pasted pieces and, since test 81, of everything else but words. Makes its own data.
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
  { id: 'm0', t: 'pen', c: '#3d2b56', s: 9, p: [150, 300, 450, 300] },
  { id: 'm1', t: 'line', s: 8, p: [100, 500, 900, 500] },
  { id: 'm2', t: 'box', s: 8, x: 100, y: 600, w: 800, h: 400 },
  { id: 'm3', t: 'text', x: 550, y: 1100, w: 300, h: 200, v: 'Hey', b: 1 },
  { id: 'm4', t: 'wr', x: 100, y: 1100, w: 300, h: 200 },
  { id: 'm5', t: 'pen', c: '#e8343b', s: 9, p: [150, 1200, 350, 1200] }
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
async function setUp(page, withPic) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  if (withPic) {
    await page.evaluate(async () => {
      const c = document.createElement('canvas'); c.width = 400; c.height = 620; const g = c.getContext('2d'); g.fillStyle = '#ff3399'; g.fillRect(0, 0, 400, 620);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      const dt = new DataTransfer(); dt.items.add(new File([blob], 'one.png', { type: 'image/png' }));
      const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await W(page, 1200);
    if (await page.locator('#imp [data-a="imp-go"]').count()) { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 40 && !(await page.locator('#imp').isHidden()); i++) await W(page, 200); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } }
    await page.keyboard.press('Escape'); await W(page, 150);
  }
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  await openEd(page);
}
const marks = (page, k = 0) => page.evaluate(k => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[k].ed || [])), k);
const ids = async page => (await marks(page)).map(m => m.id).sort().join(',');
const E = page => page.evaluate(() => { const e = window.__thumbthumb.ed; return { tool: e.tool, sel: e.sel, wbox: e.wbox, snap: e.snap, turn15: e.turn15 }; });
const clip = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.clip || null)));
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
// A drag in the page's own units, through several points.
async function dragU(page, pts, steps = 6) {
  const q = []; for (const [x, y] of pts) q.push(await atU(page, x, y));
  await page.mouse.move(q[0].x, q[0].y); await page.mouse.down();
  for (let i = 1; i < q.length; i++) await page.mouse.move(q[i].x, q[i].y, { steps });
  await page.mouse.up(); await W(page, 150);
}
const clickU = async (page, x, y) => { const q = await atU(page, x, y); await page.mouse.click(q.x, q.y); await W(page, 120); };
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 120); };
const opts = page => page.locator('#ed .edright .edopts');
const pieceAt = (page, id, fx, fy) => page.evaluate(async ([id, fx, fy]) => {
  const p = await window.__thumbthumb.pic(id); if (!p) return null;
  const im = new Image(); im.src = p.full; await im.decode();
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  return [...g.getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data];
}, [id, fx, fy]);

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await setUp(page, true);
  // the columns
  ok('every tool group is in the left column', JSON.stringify(await page.locator('#ed .edside:not(.edright) .edghead span').allTextContents()) === '["Draw","Panels","Words","Pick and move"]' && await page.locator('#ed .edright .edgroup').count() === 0);
  ok('the left column fits without scrolling', await page.evaluate(() => { const c = document.querySelector('#ed .edside:not(.edright)'); return c.scrollHeight <= c.clientHeight + 1; }));
  const col = await page.locator('#ed .edright').boundingBox();
  let lay = await page.locator('#ed .edright .edbox').boundingBox();
  ok('Layers sits at the bottom of the right column', col.y + col.height - (lay.y + lay.height) < 20, { col, lay });
  ok("the pen's choices sit at the top of the right column", (await page.locator('#ed .edright [data-a="ed-color"]').first().boundingBox()).y < col.y + 120);
  const lay0 = lay.y;
  await tool(page, 'sel');
  await dragU(page, [[120, 120], [480, 380]]);
  ok('Layers stays put with a shape picked', Math.abs((await page.locator('#ed .edright .edbox').boundingBox()).y - lay0) < 1);
  await tool(page, 'move');
  await clickU(page, 700, 1200);
  ok('and with a balloon picked in Move', (await E(page)).sel === 'm3' && Math.abs((await page.locator('#ed .edright .edbox').boundingBox()).y - lay0) < 1);
  await page.locator('#ed .eddesel').click(); await W(page, 100);

  // one Whiteout tool
  ok('Draw has three tools: Pen, Eraser and Whiteout', JSON.stringify(await page.locator('#ed .edgroup[aria-label="Draw"] .edtool span').allTextContents()) === '["Pen","Eraser","Whiteout"]' && await page.locator('#ed [data-a="ed-tool"][data-v="wr"]').count() === 0);
  const wt = await page.locator('#ed [data-a="ed-tool"][data-v="wb"]').getAttribute('title');
  ok('the Whiteout tool explains Brush and Box', /Brush/.test(wt) && /Box/.test(wt) && /^Whiteout \(W\)/.test(wt), wt);
  await tool(page, 'wb');
  ok('Whiteout starts as a brush, with Brush and Box under it', (await E(page)).tool === 'wb' && await opts(page).locator('[data-a="ed-wmode"]').count() === 2 && await opts(page).locator('[data-a="ed-wmode"][data-v="wb"].on').count() === 1 && await opts(page).locator('input[data-f="ed-px"]').count() === 1 && await opts(page).locator('input[data-f="ed-wop"]').count() === 1);
  await opts(page).locator('[data-a="ed-wmode"][data-v="wr"]').click(); await W(page, 120);
  ok('Box turns it into the white box, and Whiteout stays lit', (await E(page)).tool === 'wr' && await page.locator('#ed .edtool.on[data-v="wb"]').count() === 1 && await opts(page).locator('[data-a="ed-size"]').count() === 0);
  const mb = (await marks(page)).length;
  await dragU(page, [[600, 150], [800, 250]]);
  ok('a drag with Box makes a white box', (await marks(page)).length === mb + 1 && (await marks(page)).slice(-1)[0].t === 'wr');
  await page.keyboard.press('Control+z'); await W(page, 100);
  await tool(page, 'pen'); await tool(page, 'wb');
  ok('Whiteout comes back the way it was last used', (await E(page)).tool === 'wr');
  await page.keyboard.press('w'); await W(page, 100);
  ok('W picks the brush', (await E(page)).tool === 'wb' && !(await E(page)).wbox);
  await page.keyboard.press('Shift+W'); await W(page, 100);
  ok('Shift + W picks the box', (await E(page)).tool === 'wr');
  ok('the Brush and Box buttons explain themselves, keys and all', /^Brush \(W\): paint white/.test(await opts(page).locator('[data-v="wb"]').getAttribute('title')) && /^Box \(Shift \+ W\): drag out a box of white/.test(await opts(page).locator('[data-v="wr"]').getAttribute('title')));

  // a hint for every tool
  const hints = {};
  for (const t of ['pen', 'eraser', 'wb', 'box', 'line', 'text', 'balloon']) {
    if (t === 'wb') { await tool(page, 'wb'); await opts(page).locator('[data-a="ed-wmode"][data-v="wb"]').click(); await W(page, 100); } else await tool(page, t);
    hints[t] = (await opts(page).locator('.edhint').first().textContent()) || '';
  }
  await opts(page).locator('[data-a="ed-wmode"]').count();
  await tool(page, 'wb'); await opts(page).locator('[data-a="ed-wmode"][data-v="wr"]').click(); await W(page, 100);
  hints.wr = await opts(page).locator('.edhint').first().textContent();
  ok('every tool has a hint, and Whiteout and Box say different things', Object.values(hints).every(h => h.length > 15) && hints.wb !== hints.wr && /white/.test(hints.wb) && /box/i.test(hints.wr), hints);

  // Snap straight
  await tool(page, 'line');
  const sw = opts(page).locator('[data-a="ed-snap"]');
  ok('Panel line has Snap straight, on to start', await sw.count() === 1 && await sw.getAttribute('aria-checked') === 'true');
  ok('its explanation names the Shift key too', /Shift/.test(await sw.getAttribute('title')) && /It is on now/.test(await sw.getAttribute('title')), await sw.getAttribute('title'));
  let n0 = (await marks(page)).length;
  await dragU(page, [[150, 400], [850, 430]]);
  let ln = (await marks(page)).slice(-1)[0];
  ok('a nearly level line snaps level', (await marks(page)).length === n0 + 1 && ln.t === 'line' && ln.p[1] === ln.p[3], ln && ln.p);
  await sw.click(); await W(page, 120);
  await dragU(page, [[150, 450], [850, 480]]);
  ln = (await marks(page)).slice(-1)[0];
  ok('with Snap straight off, it keeps its tilt', ln.t === 'line' && ln.p[3] - ln.p[1] > 20 && (await E(page)).snap === false, ln && ln.p);
  await page.keyboard.press('Control+z'); await W(page, 100); await page.keyboard.press('Control+z'); await W(page, 100);
  await opts(page).locator('[data-a="ed-snap"]').click(); await W(page, 100);

  // see-through lasso dots
  await tool(page, 'lasso');
  for (const [x, y] of [[200, 160], [420, 180], [400, 260]]) await clickU(page, x, y);
  const dots = await page.evaluate(() => [...document.querySelectorAll('#ed .edink circle')].map(c => c.getAttribute('fill-opacity')));
  ok('the lasso dots are see-through', dots.length === 2 && dots.every(o => +o > 0 && +o < 0.5), dots);
  await page.keyboard.press('Escape'); await W(page, 100);

  // the eraser takes what it starts on
  const et = await page.locator('#ed [data-a="ed-tool"][data-v="eraser"]').getAttribute('title');
  ok('the Eraser explains what it takes', /never the page art/.test(et) && /What you start on decides/.test(et) && /pasted piece/.test(et) && /skips locked layers/.test(et), et);
  await tool(page, 'eraser');
  await dragU(page, [[300, 220], [300, 380]]);
  const kinds = async () => { const m = await marks(page); return m.map(x => (x.id.length === 2 ? x.id : x.t) + (x.er ? '*' : '')).sort().join(','); };   // a star has a part rubbed out, and a bare kind is what a cut left on the far side
  ok('starting on nothing, it cuts the stroke it crosses', (await kinds()) === 'm0,m1,m2,m3,m4,m5,pen', await kinds());
  await dragU(page, [[500, 440], [500, 560]]);
  ok('and a panel line', (await kinds()) === 'line,m0,m1,m2,m3,m4,m5,pen', await kinds());
  await dragU(page, [[500, 800], [40, 800]]);
  ok('and a panel border, starting inside the panel', (await kinds()) === 'line,m0,m1,m2*,m3,m4,m5,pen', await kinds());
  await dragU(page, [[250, 1190], [250, 1215]]);
  ok('starting on a stroke drawn over a white box cuts the stroke and leaves the box', (await kinds()) === 'line,m0,m1,m2*,m3,m4,m5,pen,pen', await kinds());
  await page.evaluate(() => { window.__thumbthumb.ed.rubbed = null; });
  await dragU(page, [[130, 1130], [370, 1130]]);
  ok('starting on the white box carves the white box', (await kinds()) === 'line,m0,m1,m2*,m3,m4*,m5,pen,pen', await kinds());
  await dragU(page, [[700, 1200], [720, 1210]]);
  ok('and starting on a balloon carves the balloon', (await kinds()) === 'line,m0,m1,m2*,m3*,m4*,m5,pen,pen', await kinds());
  for (let i = 0; i < 6; i++) { await page.keyboard.press('Control+z'); await W(page, 80); }
  ok('Undo brings each of them back', (await kinds()) === 'm0,m1,m2,m3,m4,m5', await kinds());
  await page.locator('#ed .edlaylist [data-a="ed-lay-lock"][data-v="panel"]').click(); await W(page, 120);
  await dragU(page, [[500, 440], [500, 560]]);
  ok('a locked layer stays safe from the eraser', (await ids(page)) === 'm0,m1,m2,m3,m4,m5');
  await page.locator('#ed .edlaylist [data-a="ed-lay-lock"][data-v="panel"]').click(); await W(page, 120);

  // a pasted piece rubs out bit by bit
  await tool(page, 'sel');
  await dragU(page, [[560, 120], [900, 420]]);
  await page.locator('#ed [data-a="ed-dup"]').click();
  for (let i = 0; i < 30 && (await E(page)).tool !== 'move'; i++) await W(page, 100);
  const pc = (await marks(page)).slice(-1)[0];
  ok('a pink pasted piece to rub out', pc.t === 'img' && Math.abs(pc.x - 600) < 1 && Math.abs(pc.y - 160) < 1, pc);
  await tool(page, 'eraser');
  const cy = pc.y + pc.h / 2;
  await dragU(page, [[pc.x + 40, cy], [pc.x + pc.w - 40, cy]]);
  let pm = (await marks(page)).find(m => m.id === pc.id);
  ok('the eraser rubs out a stroke across the piece and keeps the piece', !!pm && Array.isArray(pm.er) && pm.er.length === 1 && pm.er[0].p.length >= 4 && pm.er[0].p.every(v => v >= -0.1 && v <= 1.1), pm && pm.er);
  ok('the stroke is a share of the piece, so it moves and sizes with it', pm.er[0].w > 0.01 && pm.er[0].w < 0.5 && Math.abs(pm.er[0].p[1] - 0.5) < 0.02, pm.er[0]);
  ok('the page shows it as a mask on the piece', await page.evaluate(() => !!document.querySelector('#ed .edink mask path') && !!document.querySelector('#ed .edink image[mask]')));
  await dragU(page, [[pc.x + 60, pc.y + 60], [pc.x - 80, pc.y + 60], [pc.x - 80, pc.y + pc.h - 60], [pc.x + 60, pc.y + pc.h - 60]]);
  pm = (await marks(page)).find(m => m.id === pc.id);
  ok('leaving the piece and coming back starts a new stroke, so nothing in between gets rubbed', pm.er.length === 3, pm.er.length);
  ok('a stroke the eraser started on the piece never takes anything else', (await ids(page)).split(',').length === 7);
  await page.keyboard.press('Control+z'); await W(page, 100);
  ok('Undo takes the last rubbing back', (await marks(page)).find(m => m.id === pc.id).er.length === 1);
  // the copy of a rubbed piece leaves the rubbed spot empty, so drawing the page on a canvas does it too
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 150);
  await tool(page, 'sel');
  await dragU(page, [[pc.x, pc.y], [pc.x + pc.w, pc.y + pc.h]]);
  await page.locator('#ed .edundo [data-a="ed-copy"]').click();
  for (let i = 0; i < 30 && !(await clip(page) || {}).pic; i++) await W(page, 100);
  const cid = (await clip(page)).pic, rubbed = await pieceAt(page, cid, 0.5, 0.5), kept = await pieceAt(page, cid, 0.5, 0.15);
  ok('drawn on a canvas, the rubbed part is empty and the rest is still pink', rubbed && rubbed[3] === 0 && kept && kept[3] === 255 && kept[0] > 200, { rubbed, kept });
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 150);
  // the board's tile shows the rubbed piece too
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 500);
  ok('the board tile shows the piece with its rubbed out part', await page.evaluate(() => !!document.querySelector('#board .tile.story[data-k="0"] svg mask path') && !!document.querySelector('#board .tile.story[data-k="0"] svg image[mask]')));
  // the piece keeps what was rubbed out through a reload
  await page.reload(); await W(page, 900);
  ok('a reload keeps the rubbed out part', (await marks(page)).find(m => m.id === pc.id).er.length === 1);
  await openEd(page);
  // Turn in 15 degree steps
  await tool(page, 'move');
  await clickU(page, pc.x + 20, pc.y + 20);
  const t15 = opts(page).locator('[data-a="ed-turn15"]');
  ok('a picked piece has Turn in 15° steps, off to start', (await E(page)).sel === pc.id && await t15.count() === 1 && await t15.getAttribute('aria-checked') === 'false');
  const rot = async deg => {
    const hs = await page.evaluate(() => [...document.querySelectorAll('#ed .edink circle')].filter(c => c.getAttribute('fill') === '#fff').map(c => { const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }));
    const m = (await marks(page)).find(x => x.id === pc.id), c = await atU(page, m.x + m.w / 2, m.y + m.h / 2), a = deg * Math.PI / 180, d = 200;
    await page.mouse.move(hs[0].x, hs[0].y); await page.mouse.down();
    await page.mouse.move(c.x + Math.sin(a) * d, c.y - Math.cos(a) * d, { steps: 6 }); await page.mouse.up(); await W(page, 150);
    return (await marks(page)).find(x => x.id === pc.id).r;
  };
  let r1 = await rot(37);
  ok('with it off, a turn to 37 degrees stays at 37', Math.abs(r1 - 37) < 1.5, r1);
  await t15.click(); await W(page, 120);
  r1 = await rot(37);
  ok('with it on, the same turn snaps to 30', r1 === 30 && (await E(page)).turn15 === true, r1);
  await page.screenshot({ path: '/tmp/tt49/ipad-piece.png' });
  // the choices stay through a reload
  await page.reload(); await W(page, 900);
  ok('Snap straight, 15 degree steps and the whiteout way stay through a reload', await page.evaluate(() => { const e = window.__thumbthumb.ed; return e.snap === true && e.turn15 === true && e.wbox === true; }));
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await setUp(page, false);
  for (const t of ['pen', 'eraser', 'wb', 'line']) {
    await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 120);
    const b = await page.locator('#ed .edbar').first().boundingBox();
    // Since row 176, Panel line has an Opacity slider too, which takes one more row beside Snap straight.
    ok(`on a phone the bar stays short with ${t}`, b.height < (t === 'line' ? 215 : 170), b.height);
  }
  ok("on a phone Snap straight leaves its line of explanation for hover and hold", await page.locator('#ed .edopts [data-a="ed-snap"] small').isHidden() && /level or upright/.test(await page.locator('#ed .edopts [data-a="ed-snap"]').getAttribute('title')));
  await page.locator('#ed [data-a="ed-tool"][data-v="eraser"]').click(); await W(page, 120);
  ok('the phone keeps a short eraser hint', (await page.locator('#ed .edopts .edhint').textContent()) === 'Rubs out the part you go over, never the page art.');
  await page.screenshot({ path: '/tmp/tt49/phone-eraser-final.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
