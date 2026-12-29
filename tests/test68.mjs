// Phase 8: Rearrange. A Rearrange button on Sketch & Edit's top bar copies the page into a new version and walks
// through Clear, Pick and Move. Pick finds a panel with a closed border from one tap, and a Box picks one it can't
// find. Move cuts the picked panels out as pasted pieces over white, snaps them to each other and to the margins,
// and Swap trades two. Undo and Back go back to Pick, and Done leaves the pieces on the page. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', OUT = process.env.OUT || '/tmp/t68';
const fs = await import('node:fs');
fs.mkdirSync(OUT, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }], log: [], lastBackup: 0 };
// The picture: 662 by 1024, the page's shape, so 1 pixel is about 1.51 page units. Five panels with black borders.
// Panel 4's top border has a gap, so it isn't closed.
const PX = 1000 / 662;
const PANELS = [[40, 40, 320, 300], [342, 40, 622, 300], [40, 322, 622, 640], [40, 662, 320, 984], [342, 662, 622, 984]];
const toPage = ([x0, y0, x1, y1]) => [x0 * PX, y0 * PX, x1 * PX, y1 * PX];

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
page.on('dialog', d => d.accept());
const W = ms => page.waitForTimeout(ms || 200);
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(900);
await page.evaluate(async P => {
  const c = document.createElement('canvas'); c.width = 662; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, 662, 1024);
  g.strokeStyle = '#111'; g.lineWidth = 5;
  P.forEach(([x0, y0, x1, y1], i) => {
    if (i === 3) { g.beginPath(); g.moveTo(x0 + 60, y0); g.lineTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.lineTo(x1, y0); g.lineTo(x0 + 120, y0); g.stroke(); }
    else g.strokeRect(x0, y0, x1 - x0, y1 - y0);
  });
  // something inside each panel, touching nothing outside it
  g.fillStyle = '#e02020'; g.beginPath(); g.arc(180, 170, 60, 0, 7); g.fill();
  g.fillStyle = '#2050e0'; g.fillRect(400, 90, 150, 150);
  g.strokeStyle = '#20a040'; g.lineWidth = 9; g.beginPath(); g.moveTo(80, 600); g.lineTo(580, 360); g.stroke();
  g.fillStyle = '#909090'; g.fillRect(100, 760, 160, 120);
  g.fillStyle = '#8a4fd8'; g.fillRect(400, 720, 160, 200);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const dt = new DataTransfer(); dt.items.add(new File([blob], 'panels.png', { type: 'image/png' }));
  const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
}, PANELS);
await W(1200);
if (await page.locator('#imp [data-a="imp-go"]').count()) { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 40 && !(await page.locator('#imp').isHidden()); i++) await W(200); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } }
await page.keyboard.press('Escape'); await W(150);
await page.locator('#board .tile.story[data-k="0"]').click(); await W();
await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(150);
await page.locator('#bar [data-a="draw"]').click(); await W(800);
const it0 = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0])));
const rr = () => page.evaluate(() => { const r = window.__thumbthumb.ed.rr; return r ? JSON.parse(JSON.stringify(r)) : null; });
const edTool = () => page.evaluate(() => window.__thumbthumb.ed.tool);
const atU = (x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
const tapU = async (x, y) => { const q = await atU(x, y); await page.mouse.click(q.x, q.y); };
async function dragU(pts, steps = 8) { const q = []; for (const [x, y] of pts) q.push(await atU(x, y)); await page.mouse.move(q[0].x, q[0].y); await page.mouse.down(); for (let i = 1; i < q.length; i++) await page.mouse.move(q[i].x, q[i].y, { steps }); await page.mouse.up(); await W(250); }
const toastText = () => page.evaluate(() => { const t = document.querySelector('#toast'); return t ? t.textContent : ''; });
const waitIdle = async () => { for (let i = 0; i < 50; i++) { const r = await rr(); if (!r || !r.busy) return; await W(100); } };
const near = (a, b, d) => Math.abs(a - b) <= d;

// the button
const btn = page.locator('#ed .edtop [data-a="ed-rr"]');
ok('Sketch & Edit has a Rearrange button on its top bar', await btn.count() === 1 && /Rearrange/.test(await btn.textContent()));
ok('its hover text says it takes three steps, on a copy', /three steps/.test(await btn.getAttribute('title')) && /on a copy of this page/.test(await btn.getAttribute('title')));
const before = await it0();
const origEd = JSON.stringify(before.ed || []);
await btn.click(); await W(500);
let r = await rr(), it = await it0();
ok('Rearrange starts on a new version named Rearranged', it.vn === 'Rearranged' && (it.vers || []).length === 1 && it.vers[0].name === 'Version 1', { vn: it.vn, vers: (it.vers || []).map(v => v.name) });
ok('the page as it was stays in that version, picture and all', it.vers[0].pic === before.pic && JSON.stringify(it.vers[0].ed || []) === origEd && it.pic === before.pic);
ok('it starts on step 1, Clear, with the Whiteout brush', r && r.step === 'clear' && (await edTool()) === 'wb');
let tools = await page.locator('#ed .rrpanel [data-a="rr-tool"]').evaluateAll(els => els.map(e => e.dataset.v));
ok('Clear shows only the Whiteout brush, the White box and the Eraser', JSON.stringify(tools) === '["wb","wr","eraser"]' && await page.locator('#ed [data-a="ed-tool"]').count() === 0, tools);
const navY = await page.locator('#ed .rrpanel [data-a="rr-next"]').boundingBox(), toolY = await page.locator('#ed .rrpanel [data-a="rr-tool"]').first().boundingBox();
ok('with Next at the top, above the tools', navY && toolY && navY.y < toolY.y);
ok('the button on top shows Rearrange is on', await page.locator('#ed .edtop [data-a="ed-rr"].on').count() === 1);
ok('Make it a spread waits until Rearrange is done', await page.locator('#ed .edtop [data-a="ed-spread"]').isDisabled());
const titles = await page.locator('#ed .rrpanel button').evaluateAll(els => els.map(e => e.getAttribute('title') || ''));
ok('every Rearrange button explains itself on hover', titles.length >= 4 && titles.every(t => t.length > 20), titles);
const topOver = await page.evaluate(() => { const t = document.querySelector('#ed .edtop'); return t.scrollWidth - t.clientWidth; });
ok('the top bar still fits with the iPad sideways', topOver <= 1, topOver);
await page.screenshot({ path: OUT + '/clear.png' });
// keys: P doesn't leave the step's tools, E goes to the eraser
await page.keyboard.press('p'); await W(120);
ok("a tool key from outside the step does nothing", (await edTool()) === 'wb');
await page.keyboard.press('e'); await W(120);
ok("the eraser's key picks the eraser", (await edTool()) === 'eraser');
// a whiteout in Clear
await page.locator('#ed .rrpanel [data-a="rr-tool"][data-v="wr"]').click(); await W(120);
await dragU([[700, 1150], [760, 1200]]);
ok('Clear whites things out the usual way', ((await it0()).ed || []).some(m => m.t === 'wr'));

// Pick
await page.keyboard.press('Enter'); await W(400);
r = await rr();
ok('Enter goes on to step 2, Pick, with Tap a panel', r.step === 'pick' && (await edTool()) === 'rrtap');
tools = await page.locator('#ed .rrpanel [data-a="rr-tool"]').evaluateAll(els => els.map(e => e.dataset.v));
ok('Pick shows Tap a panel, Box and Lasso', JSON.stringify(tools) === '["rrtap","sel","lasso"]', tools);
const P1 = toPage(PANELS[0]), P2 = toPage(PANELS[1]), P3 = toPage(PANELS[2]), P4 = toPage(PANELS[3]), P5 = toPage(PANELS[4]);
await tapU(P1[0] + 40, P1[1] + 40); await W(300); await waitIdle();
r = await rr();
const bb = p => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); } return [x0, y0, x1, y1]; };
let b1 = r.picks[0] && bb(r.picks[0].poly);
ok('one tap inside a closed border picks that panel', r.picks.length === 1 && b1 && near(b1[0], P1[0], 14) && near(b1[1], P1[1], 14) && near(b1[2], P1[2], 14) && near(b1[3], P1[3], 14), { b1, P1 });
ok('even though the tap landed on white, away from the art', r.picks[0].n === 1);
await tapU((P2[0] + P2[2]) / 2, (P2[1] + P2[3]) / 2); await W(300); await waitIdle();
r = await rr();
ok('a tap on the art inside a panel picks it too, as panel 2 in a color of its own', r.picks.length === 2 && r.picks[1].n === 2 && r.picks[1].c !== r.picks[0].c);
await tapU((P1[2] + P2[0]) / 2, 200); await W(300); await waitIdle();
ok('a tap in the gutter says it is not inside a closed border', /isn't inside a closed border/.test(await toastText()) && (await rr()).picks.length === 2, await toastText());
await tapU(P4[0] + 60, P4[1] + 60); await W(300); await waitIdle();
ok('a panel with a gap in its border asks for a Box or a Lasso', /Box or a Lasso/.test(await toastText()) && (await rr()).picks.length === 2);
await page.locator('#ed .rrpanel [data-a="rr-tool"][data-v="sel"]').click(); await W(120);
await dragU([[P4[0] - 6, P4[1] - 6], [P4[2] + 6, P4[3] + 6]]);
r = await rr();
ok('a Box around it picks it as panel 3', r.picks.length === 3 && r.picks[2].n === 3 && !(await page.evaluate(() => !!window.__thumbthumb.ed.area)));
await page.locator('#ed .rrpanel [data-a="rr-tool"][data-v="rrtap"]').click(); await W(120);
await tapU(P1[0] + 40, P1[1] + 40); await W(300);
r = await rr();
ok('tapping a picked panel lets it go', r.picks.length === 2 && !r.picks.some(q => q.n === 1));
await tapU(P1[0] + 40, P1[1] + 40); await W(300); await waitIdle();
r = await rr();
ok('picked again, it takes back the lowest free number', r.picks.length === 3 && r.picks[0].n === 1);
await tapU(P3[0] + 30, P3[1] + 30); await W(300); await waitIdle();
await tapU(P5[0] + 30, P5[1] + 30); await W(300); await waitIdle();
r = await rr();
ok('five panels picked, numbered 1 to 5', r.picks.map(q => q.n).join() === '1,2,3,4,5', r.picks.map(q => q.n));
ok('the right column lists them, each with a way to let go', await page.locator('#ed .rrlist li').count() === 5 && await page.locator('#ed .rrlist [data-a="rr-unpick"]').count() === 5);
await page.screenshot({ path: OUT + '/pick.png' });

// Move
await page.locator('#ed .rrpanel [data-a="rr-next"]').click(); await W(400); await waitIdle(); await W(300);
r = await rr(); it = await it0();
const imgs = (it.ed || []).filter(m => m.t === 'img'), covers = (it.ed || []).filter(m => m.t === 'wpoly');
ok('Next cuts each picked panel out as a pasted piece', r.step === 'move' && r.pieces.length === 5 && imgs.length === 5 && r.pieces.every(q => imgs.some(m => m.id === q.id)), { step: r.step, n: imgs.length });
ok('over a white cover where each one was', covers.length === 5);
ok('the pieces sit right where the panels were', (() => { const m = imgs.find(x => x.id === r.pieces[0].id); return m && near(m.x, P1[0], 14) && near(m.y, P1[1], 14); })());
ok('step 3 has Move and Swap', JSON.stringify(await page.locator('#ed .rrpanel [data-a="rr-tool"]').evaluateAll(els => els.map(e => e.dataset.v))) === '["move","swap"]' && (await edTool()) === 'move');
ok('and the gutter it keeps is the one the page had', r.gut > 12 && r.gut < 26, r.gut);
await page.screenshot({ path: OUT + '/move.png' });
// undo takes the cut back to Pick, redo brings it back
await page.locator('#ed .edundo [data-a="ed-undo"]').click(); await W(500);
r = await rr(); it = await it0();
ok('Undo takes the cut away and goes back to Pick', r.step === 'pick' && !(it.ed || []).some(m => m.t === 'img') && r.picks.length === 5);
await page.locator('#ed .edundo [data-a="ed-redo"]').click(); await W(500);
r = await rr();
ok('Redo brings it back to Move', r.step === 'move' && ((await it0()).ed || []).filter(m => m.t === 'img').length === 5);
// only the pieces move: a drag that starts on the white box from Clear moves nothing
const wrBefore = JSON.stringify(((await it0()).ed || []).find(m => m.t === 'wr'));
await dragU([[730, 1175], [830, 1175]]);
ok('the rest of the page stays put', JSON.stringify(((await it0()).ed || []).find(m => m.t === 'wr')) === wrBefore);
// snapping: panel 2 dragged 8 down snaps back level with panel 1
const pid = n => r.pieces.find(q => q.n === n).id;
const piece = async n => ((await it0()).ed || []).find(m => m.id === pid(n));
const p2 = await piece(2), p1 = await piece(1);
{
  const q0 = await atU(p2.x + 100, p2.y + 100), q1 = await atU(p2.x + 100, p2.y + 108);
  await page.mouse.move(q0.x, q0.y); await page.mouse.down(); await page.mouse.move(q1.x, q1.y, { steps: 8 }); await W(100);
  const lines = await page.evaluate(() => ({ n: (window.__thumbthumb.ed.rr.lines || []).length, svg: document.querySelectorAll('#ed .edink .rrmarks line').length }));
  ok('while it moves, a pink line shows where it snaps', lines.n >= 1 && lines.svg >= 1, lines);
  await page.mouse.up(); await W(250);
}
let p2b = await piece(2);
ok('a panel moved a little snaps back into line with its neighbor', near(p2b.y, p1.y, 0.6), { p1: p1.y, now: p2b.y });
ok('and the line goes away when it lands', await page.locator('#ed .edink .rrmarks line').count() === 0);
await page.locator('#ed .edundo [data-a="ed-undo"]').click(); await W(300);
const p3 = await piece(3);
let p3b;
await page.locator('#ed [data-a="rr-snap"]').click(); await W(150);
const p3c = await piece(3);
await dragU([[p3c.x + 100, p3c.y + 100], [p3c.x + 100, p3c.y + 108]]);
p3b = await piece(3);
ok('with Snap to edges off, it stays where it lands', p3b.y > p3c.y + 4, { was: p3c.y, now: p3b.y });
await page.locator('#ed [data-a="rr-snap"]').click(); await W(150);
// panel 5 dragged next to panel 4 sits one gutter away
const p4 = await piece(4), p5 = await piece(5);
const tx = p4.x + p4.w + r.gut + 9;
await dragU([[p5.x + 60, p5.y + 60], [tx + 60, p5.y + 60]]);
const p5b = await piece(5);
ok('a panel dropped near another sits one gutter from it', near(p5b.x, p4.x + p4.w + r.gut, 0.6), { x: p5b.x, want: p4.x + p4.w + r.gut });
// Swap
await page.locator('#ed .rrpanel [data-a="rr-tool"][data-v="swap"]').click(); await W(120);
const a1 = await piece(1), a2 = await piece(2);
await tapU(a1.x + a1.w / 2, a1.y + a1.h / 2); await W(200);
ok('Swap marks the first panel and asks for the second', (await rr()).swapFirst === pid(1) && /panel to swap with panel 1/.test(await page.locator('#ed .edopts2').textContent()));
await tapU(a2.x + a2.w / 2, a2.y + a2.h / 2); await W(300);
const s1 = await piece(1), s2 = await piece(2);
const cen = m => [m.x + m.w / 2, m.y + m.h / 2];
ok('the two panels trade places', near(cen(s1)[0], cen(a2)[0], 1) && near(cen(s1)[1], cen(a2)[1], 1) && near(cen(s2)[0], cen(a1)[0], 1));
ok("each fits inside the other's spot", s1.w <= a2.w + 0.2 && s1.h <= a2.h + 0.2 && s2.w <= a1.w + 0.2 && s2.h <= a1.h + 0.2);
await page.locator('#ed .edundo [data-a="ed-undo"]').click(); await W(400);
const u1 = await piece(1);
ok('Undo swaps them back', near(u1.x, a1.x, 0.2) && near(u1.y, a1.y, 0.2));
// Back to Pick puts the panels back where they started
await page.locator('#ed .rrpanel [data-a="rr-back"]').click(); await W(500);
r = await rr(); it = await it0();
ok('Back goes to Pick and puts the panels back', r.step === 'pick' && !(it.ed || []).some(m => m.t === 'img' || m.t === 'wpoly') && r.picks.length === 5);
await page.locator('#ed .rrpanel [data-a="rr-next"]').click(); await W(400); await waitIdle(); await W(300);
r = await rr();
ok('and Next cuts them out again', r.step === 'move' && ((await it0()).ed || []).filter(m => m.t === 'img').length === 5);
// Done
const q2 = await piece(2);
await page.locator('#ed .rrpanel [data-a="rr-done"]').click(); await W(500);
it = await it0();
ok('Done leaves Rearrange and puts back the tool from before', !(await rr()) && (await edTool()) !== 'rrtap' && await page.locator('#ed .rrpanel').count() === 0 && await page.locator('#ed [data-a="ed-tool"]').count() > 5);
ok('the panels stay on the page as pasted pieces', (it.ed || []).filter(m => m.t === 'img').length === 5);
ok('which Move can still shift', await (async () => { await page.locator('#ed [data-a="ed-tool"][data-v="move"]').click(); await W(120); await dragU([[q2.x + 50, q2.y + 50], [q2.x + 90, q2.y + 50]]); const m = ((await it0()).ed || []).find(x => x.id === q2.id); return m && m.x > q2.x + 20; })());
ok('Version 1 is still the page as it was', JSON.stringify((await it0()).vers[0].ed || []) === origEd);
// a second Rearrange makes Rearranged 2
await page.locator('#ed .edtop [data-a="ed-rr"]').click(); await W(500);
it = await it0();
ok('a second Rearrange makes Rearranged 2', it.vn === 'Rearranged 2' && it.vers.length === 2);
await page.locator('#ed .rrpanel [data-a="rr-done"]').click(); await W(300);
// Since phase 14 (row 139), leaving with nothing changed takes the copy back, so Rearranged shows again.
ok('Stop leaves without cutting anything, and takes back the copy it made', !(await rr()) && (await it0()).vn === 'Rearranged' && (await it0()).vers.length === 1);
const was2 = (await it0()).vn;
await page.locator('#ed .edtop [data-a="ed-rr"]').click(); await W(500);
await page.keyboard.press('Escape'); await W(300);
ok('Escape leaves Rearrange instead of closing Sketch & Edit', !(await rr()) && await page.locator('#ed .edtop').count() === 1 && (await it0()).vn === was2 && was2 === 'Rearranged');

// upright and on a phone, the top bar still fits
await page.setViewportSize({ width: 834, height: 1194 }); await W(600);
const upOver = await page.evaluate(() => { const t = document.querySelector('#ed .edtop'); return t.scrollWidth - t.clientWidth; });
ok('the top bar fits with the iPad upright', upOver <= 1, upOver);
await page.locator('#ed .edtop [data-a="ed-rr"]').click(); await W(500);
await page.screenshot({ path: OUT + '/upright.png' });
const colOver = await page.evaluate(() => { const c = document.querySelector('#ed .edside'), pn = document.querySelector('#ed .rrpanel').getBoundingClientRect(); const inside = [...document.querySelectorAll('#ed .rrpanel button, #ed .rrpanel li')].every(b => { const r = b.getBoundingClientRect(); return r.left >= pn.left - 0.5 && r.right <= pn.right + 0.5; }); return { over: c.scrollWidth - c.clientWidth, inside }; });
ok('the steps fit the slimmer upright column', colOver.over <= 1 && colOver.inside, colOver);
await page.locator('#ed .rrpanel [data-a="rr-done"]').click(); await W(300);
await page.setViewportSize({ width: 390, height: 844 }); await W(600);
const phOver = await page.evaluate(() => { const t = document.querySelector('#ed .edtop'), n = document.querySelector('#ed .edtitle'); return { over: t.scrollWidth - t.clientWidth, title: n.scrollWidth <= n.clientWidth + 1 }; });
ok('on a phone the top bar fits with the page name showing in full', phOver.over <= 1 && phOver.title, phOver);
ok('and Rearrange sits with Make it a spread among the tools', await page.locator('#ed .edtools [data-a="ed-rr"]').count() === 1 && await page.locator('#ed .edtop [data-a="ed-rr"]').count() === 0);
await page.locator('#ed .edtools [data-a="ed-rr"]').click(); await W(500);
await page.screenshot({ path: OUT + '/phone.png' });
ok('Rearrange works on a phone too', (await rr()).step === 'clear' && await page.locator('#ed .rrpanel [data-a="rr-next"]').isVisible());
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
