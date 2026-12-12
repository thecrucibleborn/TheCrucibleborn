// Round six, phase 2B: Copy and Paste at the top of the left column, copies of picked marks that paste as themselves,
// keys and the browser's own copy and paste commands from any tool, copies that leave a hidden picture out, corners
// to size drawings, the far corner staying put, Duplicate, and one Deselect in the page's bottom left corner. Makes
// its own data.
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
  { id: 'm0', t: 'pen', c: '#3d2b56', s: 9, p: [150, 300, 250, 330, 350, 300, 450, 340] },
  { id: 'm1', t: 'text', x: 550, y: 250, w: 300, h: 180, v: 'Hold still!', b: 1 },
  { id: 'm2', t: 'wb', s: 30, p: [150, 700, 400, 720] },
  { id: 'm3', t: 'wpoly', p: [600, 700, 800, 700, 800, 900, 600, 900] }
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
// A pink picture for page 1, and four marks on it.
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
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
}
const marks = (page, k = 0) => page.evaluate(k => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[k].ed || [])), k);
const E = page => page.evaluate(() => { const e = window.__thumbthumb.ed; return { tool: e.tool, sel: e.sel, id: e.id, area: !!e.area }; });
const clip = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.clip || null)));
const toastSays = page => page.evaluate(() => { const t = document.querySelector('#toast'); return t && t.classList.contains('show') ? t.textContent : ''; });
// A point on the page in its own units (1000 across), on the screen.
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
const clickU = async (page, x, y) => { const q = await atU(page, x, y); await page.mouse.click(q.x, q.y); await W(page, 120); };
const dragPx = async (page, a, b, steps = 8) => { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps }); await page.mouse.up(); await W(page, 150); };
const handles = page => page.evaluate(() => [...document.querySelectorAll('#ed .edink circle')].filter(c => c.getAttribute('stroke-width') === '2.5').map(c => { const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, fill: c.getAttribute('fill') }; }));
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 100); };
const bbox = p => { const xs = p.filter((v, i) => i % 2 === 0), ys = p.filter((v, i) => i % 2 === 1); return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }; };
// What a copied piece looks like in its middle: its color and how see-through it is.
const pieceMiddle = (page, id) => page.evaluate(async id => {
  const p = await window.__thumbthumb.pic(id); if (!p) return null;
  const im = new Image(); im.src = p.full; await im.decode();
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(Math.floor(c.width / 2), Math.floor(c.height / 2), 1, 1).data; return [...d];
}, id);

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await setUp(page, true);
  const top = page.locator('#ed .edside:not(.edright) .edundo');
  ok('the top of the left column has Undo, Redo, Copy and Paste', JSON.stringify(await top.locator('button').allTextContents()) === JSON.stringify(['Undo', 'Redo', 'Copy', 'Paste']));
  const [u, c, p] = [await top.locator('[data-a="ed-undo"]').boundingBox(), await top.locator('[data-a="ed-copy"]').boundingBox(), await top.locator('[data-a="ed-paste"]').boundingBox()];
  ok('Copy and Paste sit under Undo and Redo, side by side', c.y > u.y + u.height - 1 && Math.abs(c.y - p.y) < 1 && Math.abs(c.x - u.x) < 1 && p.x > c.x);
  ok('Copy and Paste wait, greyed out, with nothing picked or copied', await top.locator('[data-a="ed-copy"]').isDisabled() && await top.locator('[data-a="ed-paste"]').isDisabled());
  const ct = await top.locator('[data-a="ed-copy"]').getAttribute('title'), pt = await top.locator('[data-a="ed-paste"]').getAttribute('title');
  ok('Copy explains itself in full', /\((Cmd|Ctrl) \+ C\)/.test(ct) && /picked with Move copies as itself/.test(ct) && /Box select or Point lasso/.test(ct), ct);
  ok('Paste explains itself in full', /\((Cmd|Ctrl) \+ V\)/.test(pt) && /a little down and to the right/.test(pt), pt);
  ok('the tool options hold no Copy or Paste of their own on an iPad', await page.locator('#ed .edopts [data-a="ed-copy"], #ed .edopts [data-a="ed-paste"]').count() === 0);

  // a balloon picked with Move copies as a balloon, and pastes on another page in the same spot
  await tool(page, 'move');
  await clickU(page, 700, 340);
  ok('Move picks the balloon', (await E(page)).sel === 'm1');
  ok('picking something lights up Copy', !(await top.locator('[data-a="ed-copy"]').isDisabled()));
  await top.locator('[data-a="ed-copy"]').click(); await W(page, 150);
  let cl = await clip(page);
  ok('Copy keeps the balloon itself, words and all', cl && cl.marks && cl.marks.length === 1 && cl.marks[0].t === 'text' && cl.marks[0].v === 'Hold still!' && cl.marks[0].b === 1, cl);
  ok('and says so', /^Copied\./.test(await toastSays(page)));
  ok('Paste lights up, in blue', !(await top.locator('[data-a="ed-paste"]').isDisabled()) && /blue/.test(await top.locator('[data-a="ed-paste"]').getAttribute('class')));
  await page.locator('#ed [data-a="ed-next"]').click(); await W(page, 400);
  await tool(page, 'pen');
  await top.locator('[data-a="ed-paste"]').click(); await W(page, 200);
  let m2 = await marks(page, 1), e = await E(page);
  ok('Paste works from the pen tool, on another page, in the same spot', m2.length === 1 && m2[0].t === 'text' && m2[0].v === 'Hold still!' && m2[0].x === 550 && m2[0].y === 250, m2);
  ok('and the pasted balloon comes in picked, with Move', e.tool === 'move' && e.sel === m2[0].id && m2[0].id !== 'm1');
  // back on page 1, a paste lands a little down and to the right
  await page.locator('#ed [data-a="ed-prev"]').click(); await W(page, 400);
  await top.locator('[data-a="ed-paste"]').click(); await W(page, 200);
  let m = await marks(page, 0), last = m[m.length - 1];
  ok('on its own page the copy lands 40 down and 40 to the right', last.t === 'text' && last.x === 590 && last.y === 290, last);
  await page.keyboard.press('Control+z'); await W(page, 150);
  ok('one Undo takes the paste back', (await marks(page, 0)).length === 4);

  // the keys copy a picked stroke and paste it from any tool
  await tool(page, 'move');
  await clickU(page, 250, 330);
  ok('Move picks the pen stroke', (await E(page)).sel === 'm0');
  await page.keyboard.press('Control+c'); await W(page, 150);
  cl = await clip(page);
  ok('Ctrl or Cmd + C copies a picked stroke', cl && cl.marks && cl.marks[0].t === 'pen' && cl.marks[0].id === 'm0', cl);
  await page.keyboard.press('p'); await W(page, 100);
  await page.keyboard.press('Meta+v'); await W(page, 200);
  m = await marks(page, 0); last = m[m.length - 1];
  ok('Cmd + V pastes it while the pen is picked', m.length === 5 && last.t === 'pen' && last.p[0] === 190 && last.p[1] === 340 && (await E(page)).tool === 'move', last);
  // cut a picked mark, then paste it back in place
  await page.keyboard.press('Control+x'); await W(page, 150);
  m = await marks(page, 0);
  ok('Ctrl or Cmd + X cuts a picked mark', m.length === 4 && /^Cut\./.test(await toastSays(page)));
  await page.keyboard.press('Control+v'); await W(page, 200);
  m = await marks(page, 0); last = m[m.length - 1];
  ok('the first paste after a cut puts it back where it was', m.length === 5 && last.p[0] === 190 && last.p[1] === 340, last);
  // the browser's own copy and paste commands work too
  await clickU(page, 700, 340);
  await page.evaluate(() => document.dispatchEvent(new ClipboardEvent('copy', { bubbles: true, cancelable: true })));
  await W(page, 100);
  cl = await clip(page);
  ok("the browser's own Copy command copies what's picked", cl && cl.marks && cl.marks[0].id === 'm1');
  await page.evaluate(() => document.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true })));
  await W(page, 150);
  m = await marks(page, 0);
  ok("and its Paste command pastes", m.length === 6 && m[5].t === 'text');
  await page.keyboard.press('Control+z'); await W(page, 100);
  await page.keyboard.press('Control+z'); await W(page, 100);
  await page.keyboard.press('Control+z'); await W(page, 100);
  ok('Undo takes all of that back', (await marks(page, 0)).length === 4);

  // Duplicate
  await tool(page, 'move');
  await clickU(page, 700, 340);
  const dupBtn = page.locator('#ed [data-a="ed-dup"]');
  ok('a picked mark has Duplicate, first in its list', await dupBtn.count() === 1 && await dupBtn.isVisible() && /a little down and to the right/.test(await dupBtn.getAttribute('title')));
  const before = await clip(page);
  await dupBtn.click(); await W(page, 200);
  m = await marks(page, 0); last = m[m.length - 1];
  ok('Duplicate puts a copy 40 down and 40 to the right', m.length === 5 && last.t === 'text' && last.x === 590 && last.y === 290 && last.v === 'Hold still!', last);
  ok('and picks the copy, leaving Copy alone', (await E(page)).sel === last.id && JSON.stringify(await clip(page)) === JSON.stringify(before));
  // Duplicate while the Pencil is still dragging: the copy stays behind and the drag goes on
  const p0 = await atU(page, 740, 380), p1 = await atU(page, 800, 420), p2 = await atU(page, 860, 460);
  const pen = (type, q) => page.evaluate(([type, x, y]) => { const el = document.elementFromPoint(x, y); el.dispatchEvent(new PointerEvent(type, { pointerId: 77, pointerType: 'pen', clientX: x, clientY: y, bubbles: true, cancelable: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, pressure: 0.5 })); }, [type, q.x, q.y]);
  await pen('pointerdown', p0); for (let i = 1; i <= 4; i++) await pen('pointermove', { x: p0.x + (p1.x - p0.x) * i / 4, y: p0.y + (p1.y - p0.y) * i / 4 });
  await dupBtn.click(); await W(page, 100);
  for (let i = 1; i <= 4; i++) await pen('pointermove', { x: p1.x + (p2.x - p1.x) * i / 4, y: p1.y + (p2.y - p1.y) * i / 4 });
  await pen('pointerup', p2); await W(page, 150);
  m = await marks(page, 0);
  const moved = m.find(x => x.id === last.id), left = m[m.length - 1];
  ok('a copy made mid-drag stays behind while the first one keeps moving', m.length === 6 && left.id !== last.id && Math.abs(left.x - (590 + 60 + 40)) < 2 && Math.abs(moved.x - (590 + 120)) < 2 && (await E(page)).sel === last.id, { moved, left });
  ok('and says so', /keep moving the first one/.test(await toastSays(page)));
  await page.keyboard.press('Control+z'); await W(page, 100); await page.keyboard.press('Control+z'); await W(page, 100); await page.keyboard.press('Control+z'); await W(page, 100);
  ok('Undo takes the copies and the drag back', (await marks(page, 0)).length === 4, (await marks(page, 0)).length);

  // corners to size a pen stroke: the far corner stays put, and the line grows with it
  await clickU(page, 250, 330);
  let hs = await handles(page);
  ok('a picked pen stroke has two pink corners', hs.length === 2 && hs.every(h => h.fill === '#ff4fa3'), hs);
  const o0 = (await marks(page, 0)).find(x => x.id === 'm0'), b0 = bbox(o0.p);
  const br = hs.reduce((a, b) => (a.x + a.y > b.x + b.y ? a : b)), tl = hs.reduce((a, b) => (a.x + a.y < b.x + b.y ? a : b));
  await dragPx(page, br, { x: br.x + 90, y: br.y + 20 });
  let o1 = (await marks(page, 0)).find(x => x.id === 'm0'), b1 = bbox(o1.p);
  const k1 = (b1.x1 - b1.x0) / (b0.x1 - b0.x0);
  ok('dragging the bottom right corner makes the stroke bigger', k1 > 1.2, k1);
  ok('it keeps its shape', Math.abs((b1.y1 - b1.y0) / (b1.x1 - b1.x0) - (b0.y1 - b0.y0) / (b0.x1 - b0.x0)) < 0.01);
  ok('the top left stays put', Math.abs((b1.x0 - o1.s / 2) - (b0.x0 - o0.s / 2)) < 0.6 && Math.abs((b1.y0 - o1.s / 2) - (b0.y0 - o0.s / 2)) < 0.6, { b0, b1, s0: o0.s, s1: o1.s });
  ok('and the line gets thicker with it', Math.abs(o1.s - o0.s * k1) < 0.3, [o0.s, o1.s, k1]);
  hs = await handles(page);
  const tl2 = hs.reduce((a, b) => (a.x + a.y < b.x + b.y ? a : b));
  await dragPx(page, tl2, { x: tl2.x + 40, y: tl2.y + 10 });
  const o2 = (await marks(page, 0)).find(x => x.id === 'm0'), b2 = bbox(o2.p);
  ok('dragging the top left corner keeps the bottom right still', (b2.x1 + o2.s / 2) - (b1.x1 + o1.s / 2) < 0.6 && Math.abs((b2.y1 + o2.s / 2) - (b1.y1 + o1.s / 2)) < 0.6 && b2.x1 - b2.x0 < b1.x1 - b1.x0, { b1, b2 });
  await page.keyboard.press('Control+z'); await W(page, 100); await page.keyboard.press('Control+z'); await W(page, 100);
  ok('Undo puts the stroke back as it was', JSON.stringify((await marks(page, 0)).find(x => x.id === 'm0').p) === JSON.stringify(SEED[0].p));
  // whiteout strokes and white shapes size the same way
  await clickU(page, 275, 710);
  ok('a picked whiteout stroke has corners too', (await E(page)).sel === 'm2' && (await handles(page)).length === 2);
  await clickU(page, 700, 800);
  hs = await handles(page);
  ok('so does a white shape', (await E(page)).sel === 'm3' && hs.length === 2);
  const brw = hs.reduce((a, b) => (a.x + a.y > b.x + b.y ? a : b));
  await dragPx(page, brw, { x: brw.x + 50, y: brw.y + 50 });
  const w3 = bbox((await marks(page, 0)).find(x => x.id === 'm3').p);
  ok('a white shape grows from its top left corner', w3.x0 === 600 && w3.y0 === 700 && w3.x1 > 830 && Math.abs((w3.x1 - w3.x0) - (w3.y1 - w3.y0)) < 0.5, w3);
  await page.keyboard.press('Control+z'); await W(page, 100);

  // a pasted piece: the far corner stays put, even turned
  await page.locator('#ed .eddesel').click(); await W(page, 100);
  await tool(page, 'sel');
  { const a = await atU(page, 100, 1000), b = await atU(page, 400, 1300); await dragPx(page, a, b); }
  ok('a box select shows Duplicate too, and no Clear', await page.locator('#ed [data-a="ed-dup"]').count() === 1 && !/\bClear\b/.test(await page.locator('#ed .edright').textContent()));
  await page.locator('#ed [data-a="ed-dup"]').click();
  for (let i = 0; i < 30 && (await E(page)).tool !== 'move'; i++) await W(page, 100);
  m = await marks(page, 0); last = m[m.length - 1];
  ok('Duplicate on a shape makes a pasted piece 40 down and to the right, picked', last.t === 'img' && Math.abs(last.x - 140) < 1 && Math.abs(last.y - 1040) < 1 && (await E(page)).sel === last.id, last);
  const corners = o => { const cx = o.x + o.w / 2, cy = o.y + o.h / 2, a = (o.r || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => ({ x: cx + u * o.w / 2 * c - v * o.h / 2 * s, y: cy + u * o.w / 2 * s + v * o.h / 2 * c })); };
  hs = await handles(page);
  ok('a pasted piece has two pink corners and the white turning handle', hs.filter(h => h.fill === '#ff4fa3').length === 2 && hs.filter(h => h.fill === '#fff').length === 1, hs);
  let pc0 = last, pink = hs.filter(h => h.fill === '#ff4fa3'), pbr = pink.reduce((a, b) => (a.x + a.y > b.x + b.y ? a : b));
  await dragPx(page, pbr, { x: pbr.x + 60, y: pbr.y + 60 });
  let pc1 = (await marks(page, 0)).find(x => x.id === pc0.id), c0 = corners(pc0), c1 = corners(pc1);
  ok('the bottom right corner sizes a piece and the top left stays put', pc1.w > pc0.w + 20 && Math.hypot(c1[0].x - c0[0].x, c1[0].y - c0[0].y) < 1 && Math.abs(pc1.w / pc1.h - pc0.w / pc0.h) < 0.01, { pc0, pc1 });
  hs = await handles(page); pink = hs.filter(h => h.fill === '#ff4fa3');
  const ptl = pink.reduce((a, b) => (a.x + a.y < b.x + b.y ? a : b));
  await dragPx(page, ptl, { x: ptl.x + 40, y: ptl.y + 40 });
  const pc2 = (await marks(page, 0)).find(x => x.id === pc0.id), c2 = corners(pc2);
  ok('the top left corner sizes it and the bottom right stays put', pc2.w < pc1.w - 10 && Math.hypot(c2[2].x - c1[2].x, c2[2].y - c1[2].y) < 1, { pc1, pc2 });
  // turned a quarter of the way round, the far corner still stays put
  await page.evaluate(async id => { const it = window.__thumbthumb.board.items[0]; const e = it.ed.find(x => x.id === id); e.r = 30; await window.__thumbthumb.saveNow(); }, pc0.id);
  await page.locator('#ed .eddesel').click(); await W(page, 100);
  await clickU(page, pc2.x + pc2.w / 2, pc2.y + pc2.h / 2);
  const pc3 = (await marks(page, 0)).find(x => x.id === pc0.id), c3 = corners(pc3);
  const hand = await atU(page, c3[2].x, c3[2].y);
  await dragPx(page, hand, { x: hand.x + 50, y: hand.y + 30 });
  const pc4 = (await marks(page, 0)).find(x => x.id === pc0.id), c4 = corners(pc4);
  ok('a turned piece keeps its far corner too', pc4.w > pc3.w + 10 && Math.hypot(c4[0].x - c3[0].x, c4[0].y - c3[0].y) < 1 && pc4.r === 30, { pc3, pc4 });
  await page.keyboard.press('Delete'); await W(page, 150);
  ok('Delete takes the piece off', !(await marks(page, 0)).some(x => x.id === pc0.id));

  // Deselect sits in the page's bottom left corner, clear of the zoom buttons
  await clickU(page, 700, 340);
  const ds = await page.locator('#ed .eddesel').boundingBox(), st = await page.locator('#edstage').boundingBox(), zm = await page.locator('#ed .edzoom').boundingBox();
  ok('Deselect sits in the bottom left of the page area', ds.x - st.x < 20 && st.y + st.height - (ds.y + ds.height) < 20 && ds.x + ds.width < zm.x, { ds, st, zm });
  await page.locator('#ed .eddesel').click(); await W(page, 150);
  ok('and lets go of what was picked', !(await E(page)).sel && await page.locator('#ed .eddesel').isHidden());
  await tool(page, 'lasso');
  for (const [x, y] of [[200, 200], [400, 220], [380, 400]]) await clickU(page, x, y);
  ok('an open lasso has Cancel, and no Deselect', await page.locator('#ed .edopts [data-a="ed-unselect"]').count() === 1 && await page.locator('#ed .eddesel').isHidden());
  await page.keyboard.press('Escape'); await W(page, 100);

  // a copy leaves a hidden picture out
  await tool(page, 'sel');
  const sa = await atU(page, 120, 1380), sb = await atU(page, 380, 1500);
  await dragPx(page, sa, sb);
  await page.locator('#ed .edundo [data-a="ed-copy"]').click();
  for (let i = 0; i < 30 && !(await clip(page) || {}).pic; i++) await W(page, 100);
  const shown = await pieceMiddle(page, (await clip(page)).pic);
  ok('with the picture showing, a copy has the picture in it', shown && shown[3] === 255 && shown[0] > 200 && shown[1] < 120, shown);
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 200);
  await dragPx(page, sa, sb);
  const firstPic = (await clip(page)).pic;
  await page.locator('#ed .edundo [data-a="ed-copy"]').click();
  for (let i = 0; i < 30 && (await clip(page)).pic === firstPic; i++) await W(page, 100);
  const hidden = await pieceMiddle(page, (await clip(page)).pic);
  ok('with the picture hidden, the copy leaves it out', hidden && hidden[3] === 0, hidden);
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 200);
  await page.screenshot({ path: '/tmp/tt48/ipad-sideways.png' });
  // a closed shape with Move: Duplicate, and no Let go button
  await dragPx(page, sa, sb);
  await tool(page, 'move');
  ok('Move with a shape has Duplicate and no Let go button', await page.locator('#ed [data-a="ed-dup"]').count() === 1 && !/Let go of the shape/.test(await page.locator('#ed .edright').textContent()));
  await page.screenshot({ path: '/tmp/tt48/ipad-shape-move.png' });
  await ctx.close();
}

// ================= the iPad held upright =================
{
  const { ctx, page } = await context(devices['iPad Pro 11']);
  await setUp(page, false);
  await tool(page, 'move');
  await clickU(page, 700, 340);
  const ds = await page.locator('#ed .eddesel').boundingBox(), zm = await page.locator('#ed .edzoom').boundingBox();
  ok('held upright, Deselect no longer covers the zoom buttons', ds.x + ds.width < zm.x && ds.y + ds.height > zm.y, { ds, zm });
  await page.screenshot({ path: '/tmp/tt48/ipad-upright.png' });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await setUp(page, false);
  ok('a phone has no Copy and Paste at the top', await page.locator('#ed .edundo').count() === 0);
  await page.locator('#ed [data-a="ed-tool"][data-v="move"]').click(); await W(page, 100);
  await clickU(page, 700, 340);
  ok('on a phone a picked mark has Duplicate and Copy', await page.locator('#ed .edopts [data-a="ed-dup"]').count() === 1 && await page.locator('#ed .edopts [data-a="ed-copy"]').count() === 1);
  await page.locator('#ed .edopts [data-a="ed-copy"]').click(); await W(page, 150);
  await page.locator('#ed [data-a="ed-tool"][data-v="pen"]').click(); await W(page, 100);
  ok('Paste joins the pen tool once something is copied', await page.locator('#ed .edopts [data-a="ed-paste"]').count() === 1);
  await page.locator('#ed .edopts [data-a="ed-paste"]').click(); await W(page, 200);
  const m = await marks(page, 0);
  ok('and pastes', m.length === 5 && m[4].t === 'text' && m[4].x === 590);
  const ds = await page.locator('#ed .eddesel').boundingBox(), zm = await page.locator('#ed .edzoom').boundingBox();
  ok('Deselect sits left of the zoom buttons on a phone', ds.x + ds.width < zm.x, { ds, zm });
  await page.screenshot({ path: '/tmp/tt48/phone.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
