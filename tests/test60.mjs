// Round six, phase 6C: a selection moves what you see in it. A shape drawn over part of a pasted piece cuts that piece:
// the part inside moves with the picture under it, white is left behind, and the rest of the piece stays. Locked marks
// stay just as they are, and Copy takes what you see too. Makes its own data.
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
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }], log: [], lastBackup: 0 };
// a dark block of thick strokes, and one long stroke lower down
const SEED = [];
for (let y = 110; y <= 390; y += 20) SEED.push({ id: 'b' + y, t: 'pen', c: '#3d2b56', s: 24, p: [110, y, 490, y] });
SEED.push({ id: 'long', t: 'pen', c: '#3d2b56', s: 12, p: [100, 1300, 900, 1300] });
const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
const p0 = await ctx.newPage();
await p0.goto(SITE + 'thumbthumb/manifest.webmanifest');
await p0.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); }, [KEY, JSON.stringify(data)]);
await p0.close();
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
const W = ms => page.waitForTimeout(ms || 200);
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(900);
// a pink picture on page 1
await page.evaluate(async () => {
  const c = document.createElement('canvas'); c.width = 400; c.height = 620; const g = c.getContext('2d'); g.fillStyle = '#ff3399'; g.fillRect(0, 0, 400, 620);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const dt = new DataTransfer(); dt.items.add(new File([blob], 'one.png', { type: 'image/png' }));
  const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
});
await W(1200);
if (await page.locator('#imp [data-a="imp-go"]').count()) { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 40 && !(await page.locator('#imp').isHidden()); i++) await W(200); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } }
await page.keyboard.press('Escape'); await W(150);
await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
await page.reload(); await W(900);
await page.locator('#board .tile.story[data-k="0"]').click(); await W();
await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(150);
await page.locator('#bar [data-a="draw"]').click(); await W(700);
const atU = (x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
async function dragU(pts, steps = 6) { const q = []; for (const [x, y] of pts) q.push(await atU(x, y)); await page.mouse.move(q[0].x, q[0].y); await page.mouse.down(); for (let i = 1; i < q.length; i++) await page.mouse.move(q[i].x, q[i].y, { steps }); await page.mouse.up(); await W(150); }
const tool = async t => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(120); };
const marks = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const pieceAt = (id, fx, fy) => page.evaluate(async ([id, fx, fy]) => { const p = await window.__thumbthumb.pic(id); if (!p) return null; const im = new Image(); im.src = p.full; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [...g.getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data]; }, [id, fx, fy]);
const isInk = px => px && px[0] < 110 && px[1] < 90 && px[2] < 130;
const isPink = px => px && px[0] > 230 && px[1] < 90 && px[2] > 120;

// a pasted piece of the dark block, moved down onto the pink
await tool('sel'); await dragU([[100, 100], [500, 400]]); await W(400);
await page.locator('#ed [data-a="ed-copy"]').first().click(); await W(600);
await page.locator('#ed [data-a="ed-paste"]').first().click(); await W(600);
let m = await marks();
const piece = m.filter(x => x.t === 'img').pop();
await tool('move'); await dragU([[piece.x + piece.w / 2, piece.y + piece.h / 2], [700, 850]]); await W(300);
m = await marks();
const pp = m.find(x => x.id === piece.id);
ok('a pasted piece of the dark block sits on the pink', pp && Math.abs(pp.x - 500) < 2 && Math.abs(pp.y - 700) < 2, pp);
await page.keyboard.press('Escape'); await W(150);

// the left half of the pasted piece, moved down
await tool('sel');
const x0 = pp.x - 20, x1 = pp.x + pp.w / 2, y0 = pp.y - 20, y1 = pp.y + pp.h + 20;
await dragU([[x0, y0], [x1, y1]]); await W(500);
const prep = await page.evaluate(() => { const a = window.__thumbthumb.ed.area; return a && a.prep && { state: a.prep.state, cut: a.prep.cut }; });
ok('the shape over half the pasted piece gets ready to cut it', prep && prep.state === 'ready' && prep.cut.includes(piece.id), prep);
const before = (await marks()).map(x => x.id);
await dragU([[(x0 + x1) / 2, (y0 + y1) / 2], [(x0 + x1) / 2, (y0 + y1) / 2 + 300]]); await W(500);
m = await marks();
const added = m.filter(x => !before.includes(x.id)), cover = added.find(x => x.t === 'wr'), moved = added.find(x => x.t === 'img');
ok('moving it leaves white behind and makes a new piece', !!cover && !!moved && Math.abs(moved.y - (cover.y + 300)) < 2, added);
const mid = await pieceAt(moved.pic, 0.75, 0.5), edge = await pieceAt(moved.pic, 0.05, 0.5);
ok('the piece that moved holds the pasted piece, not the pink picture under it', isInk(mid), mid);
ok('and the pink beside it, where the shape went past the piece', isPink(edge), edge);
const orig = m.find(x => x.id === piece.id), ids = m.map(x => x.id);
ok('the rest of the pasted piece stays where it was', orig && orig.x === pp.x && orig.y === pp.y);
ok('the white goes over the pasted piece, so the cut part is gone from there', ids.indexOf(cover.id) > ids.indexOf(piece.id) && ids.indexOf(moved.id) === ids.indexOf(cover.id) + 1, ids);
await page.screenshot({ path: '/tmp/tt60-cut.png' });
await page.keyboard.press('Control+z'); await W(400);
ok('one Undo puts it all back', (await marks()).map(x => x.id).join(',') === before.join(','));
await page.keyboard.press('Escape'); await W(150);

// a locked drawing stays just as it is
await page.evaluate(() => { const b = document.querySelector('#ed [data-a="ed-lay-lock"][data-v="pen"]'); if (b) b.click(); });
await W(200);
const locked = await page.evaluate(() => window.__thumbthumb.ed && document.querySelector('#ed [data-a="ed-lay-lock"][data-v="pen"]') && document.querySelector('#ed [data-a="ed-lay-lock"][data-v="pen"]').getAttribute('aria-pressed'));
await tool('sel'); await dragU([[300, 1200], [500, 1400]]); await W(500);
const before2 = (await marks()).map(x => x.id), long0 = (await marks()).find(x => x.id === 'long');
await dragU([[400, 1250], [400, 1550]]); await W(500);
m = await marks();
const ids2 = m.map(x => x.id), cov2 = m.find(x => !before2.includes(x.id) && x.t === 'wr'), long1 = m.find(x => x.id === 'long');
ok('with Drawing locked, the long stroke the shape crosses stays whole and in place', locked === 'true' && JSON.stringify(long1.p) === JSON.stringify(long0.p), { locked, long1 });
ok('and it sits above the white, so none of it gets covered', cov2 && ids2.indexOf('long') > ids2.indexOf(cov2.id), ids2);
const mv2 = m.find(x => !before2.includes(x.id) && x.t === 'img'), px2 = mv2 && await pieceAt(mv2.pic, 0.5, 0.5);
ok('only the pink picture moved', isPink(px2), px2);
await page.keyboard.press('Control+z'); await W(300);
await page.evaluate(() => { const b = document.querySelector('#ed [data-a="ed-lay-lock"][data-v="pen"]'); if (b) b.click(); });
await page.keyboard.press('Escape'); await W(150);

// Copy takes what you see
await tool('sel'); await dragU([[pp.x + 20, pp.y + 20], [pp.x + 180, pp.y + 200]]); await W(400);
await page.locator('#ed [data-a="ed-copy"]').first().click(); await W(700);
await page.locator('#ed [data-a="ed-paste"]').first().click(); await W(700);
m = await marks();
const cp = m.filter(x => x.t === 'img').pop(), cpx = cp && await pieceAt(cp.pic, 0.5, 0.5);
ok('Copy and Paste over the pasted piece copy the pasted piece, not the picture under it', cp && cp.id !== piece.id && isInk(cpx), cpx);

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
