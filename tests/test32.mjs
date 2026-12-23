// ThumbThumb phase 3: the page editor. Pen strokes in eight colors and three sizes, an eraser that only takes
// strokes, whiteout, panel boxes and lines, text boxes and balloons, moving and resizing marks, zoom and pan, undo,
// and the pencil-or-finger rules. Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = {
  v: 19, updatedAt: Date.UTC(2026, 11, 6, 8, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }],
  log: [], lastBackup: 0
};
async function context(dev) {
  const ctx = await browser.newContext(dev);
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
const tab = async (page, t, tap) => { const b = page.locator(`#bar [data-a="bartab"][data-v="${t}"]`); if (await b.count()) { await (tap ? b.tap() : b.click()); await page.waitForTimeout(120); } };
const openSet = async (page, tap) => { const b = page.locator('[data-a="set-open"]'); await (tap ? b.tap() : b.click()); await page.waitForTimeout(450); };
const closeSet = async page => { const b = page.locator('#set [data-a="set-close"]'); if (await b.count()) { await b.click(); await page.waitForTimeout(200); } };
const marks = (page, k = 0) => page.evaluate(k => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[k].ed || [])), k);
// A point on the page, from 0 to 1 across and down.
async function at(page, fx, fy) { const b = await page.locator('#edstage .edpage').boundingBox(); return { x: b.x + b.width * fx, y: b.y + b.height * fy }; }
async function drag(page, a, b, steps = 8) {
  const p = await at(page, ...a), q = await at(page, ...b);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(q.x, q.y, { steps }); await page.mouse.up(); await W(page, 120);
}

// ================= with a mouse and keys =================
{
  const { ctx, page } = await context({ viewport: { width: 1200, height: 860 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await tab(page, 'art');
  ok('a picked page has Draw, even with no picture', await page.locator('#bar [data-a="draw"]').count() === 1);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 500);
  ok('Draw opens the page editor on that page', await page.locator('#ed:not([hidden]) .edtitle').textContent() === 'Page 1');
  ok('the pen is picked to start, in black', await page.locator('#ed .edtool.on[data-v="pen"]').count() === 1 && await page.locator('#ed .swatch.on').getAttribute('data-v') === '#3d2b56');
  ok('eight colors with pink, and a size slider', await page.locator('#ed .swatch').count() === 8 && await page.locator('#ed .swatch[data-v="#ff5ca8"]').count() === 1 && await page.locator('#ed input[data-f="ed-px"]').count() === 1);
  await drag(page, [0.2, 0.2], [0.5, 0.25], 14);
  let m = await marks(page);
  ok('a drag draws a pen stroke in the page\'s units', m.length === 1 && m[0].t === 'pen' && m[0].s === 9 && m[0].p.length >= 10 && m[0].p[0] > 150 && m[0].p[0] < 250, m[0] && m[0].p.slice(0, 4));
  await page.locator('#ed .swatch[data-v="#2f86e8"]').click();
  await page.keyboard.press(']'); await W(page, 80);
  await drag(page, [0.2, 0.4], [0.6, 0.42]);
  m = await marks(page);
  ok('color and ] for a bigger size', m[1].c === '#2f86e8' && m[1].s === 18);
  // shapes
  await page.keyboard.press('u'); await drag(page, [0.1, 0.55], [0.9, 0.9]);
  await page.keyboard.press('l'); await drag(page, [0.5, 0.56], [0.52, 0.89]);
  await page.keyboard.press('Shift+W'); await drag(page, [0.6, 0.05], [0.8, 0.12]);
  await page.keyboard.press('w'); await drag(page, [0.15, 0.3], [0.3, 0.32]);
  m = await marks(page);
  const ln = m.find(x => x.t === 'line');
  ok('U draws a panel box, L a panel line, Shift + W a white box, W a whiteout stroke', ['box', 'line', 'wr', 'wb'].every(t => m.some(x => x.t === t)));
  ok('a nearly upright panel line snaps straight', ln && ln.p[0] === ln.p[2], ln && ln.p);
  await page.keyboard.press('t'); await drag(page, [0.15, 0.6], [0.45, 0.7]);
  // Since round six the words box is a small box next to the text, and Enter starts a new line, so Escape finishes.
  ok('a text box asks for its words', await page.locator('#ed .edwords:not([hidden]) .edwtext[contenteditable="true"]').count() === 1);
  await page.keyboard.type('Hymni wakes up');
  await page.keyboard.press('Escape'); await W(page);
  await page.keyboard.press('Shift+T');
  const tap = await at(page, 0.7, 0.3);
  await page.mouse.click(tap.x, tap.y); await W(page, 200);
  await page.keyboard.type('Hello?'); await page.keyboard.press('Escape'); await W(page);
  m = await marks(page);
  const words = m.filter(x => x.t === 'text');
  ok('text boxes and balloons keep their words', words.length === 2 && words[0].v === 'Hymni wakes up' && words[0].b === 0 && words[1].v === 'Hello?' && words[1].b === 1);
  ok('a tap makes a balloon of a usual size', words[1].w === 320 && words[1].h === 200);
  ok('the words show on the page', (await page.locator('#ed .edink text tspan').allTextContents()).join(' ').toUpperCase().replace(/I/g, 'L').includes('HYMNL WAKES UP'));
  // the eraser cuts strokes where it crosses them, and panel lines and borders too (test 81 covers it)
  const before = (await marks(page)).length;
  await page.keyboard.press('e'); await drag(page, [0.35, 0.15], [0.35, 0.3]);
  m = await marks(page);
  ok('the eraser cuts a stroke it crosses', m.length === before + 1 && m.filter(x => x.t === 'pen' && x.c === '#3d2b56').length === 2, m.map(x => [x.t, x.c]));
  await drag(page, [0.12, 0.57], [0.85, 0.57]);
  m = await marks(page);
  const cut = m.filter(x => x.t === 'line').slice(-1)[0];
  ok('and the end of a panel line, leaving the box it started inside', cut && cut.p[1] > ln.p[1] + 15 && cut.p[3] === ln.p[3] && m.some(x => x.t === 'box' && !x.er), [ln && ln.p, cut && cut.p]);
  await page.keyboard.press('Control+z'); await W(page, 100);
  ok('Ctrl + Z in the editor brings the line back', (await marks(page)).some(x => x.t === 'line' && x.p[1] === ln.p[1]) && (await marks(page)).length === before + 1);
  await page.keyboard.press('Control+z'); await W(page, 100);
  ok('and again brings the stroke back', (await marks(page)).length === before);
  await page.keyboard.press('Control+Shift+z'); await W(page, 100);
  ok('and Ctrl + Shift + Z cuts it again', (await marks(page)).length === before + 1);
  await page.keyboard.press('Control+z'); await W(page, 100);
  // moving and resizing
  await page.keyboard.press('o');
  const box0 = (await marks(page)).find(x => x.t === 'box');
  const edge = await at(page, 0.1, 0.7);
  await page.mouse.click(edge.x, edge.y); await W(page);
  ok('Move picks a panel box by its edge', (await page.locator('#ed .edopts:not(:empty)').textContent()).includes('Panel box picked.'));
  await drag(page, [0.1, 0.7], [0.15, 0.72]);
  const box1 = (await marks(page)).find(x => x.t === 'box');
  ok('and drags it', box1.x > box0.x + 30 && box1.w === box0.w);
  const corner = await at(page, (box1.x + box1.w) / 1000, (box1.y + box1.h) / 1547);
  await page.mouse.move(corner.x, corner.y); await page.mouse.down(); await page.mouse.move(corner.x - 40, corner.y - 30, { steps: 5 }); await page.mouse.up(); await W(page);
  const box2 = (await marks(page)).find(x => x.t === 'box');
  ok('its handle resizes it', box2.w < box1.w - 50 && box2.x === box1.x);
  await page.keyboard.press('Delete'); await W(page);
  ok('Delete takes the picked mark', !(await marks(page)).some(x => x.t === 'box'));
  // zoom and pan
  const pct0 = await page.locator('#ed .edpct').textContent();
  await page.keyboard.press('Control+='); await page.keyboard.press('Control+='); await W(page);
  const pct1 = await page.locator('#ed .edpct').textContent();
  ok('Ctrl + plus zooms in', pct0 === '100%' && parseInt(pct1) > 140, [pct0, pct1]);
  const p0 = await page.locator('#edstage .edpage').boundingBox();
  await page.keyboard.down(' ');
  await page.mouse.move(600, 400); await page.mouse.down(); await page.mouse.move(500, 350, { steps: 5 }); await page.mouse.up();
  await page.keyboard.up(' '); await W(page);
  const p1 = await page.locator('#edstage .edpage').boundingBox();
  const n0 = (await marks(page)).length;
  ok('Space and a drag move around without drawing', Math.round(p0.x - p1.x) === 100 && Math.round(p0.y - p1.y) === 50 && n0 === (await marks(page)).length);
  await page.keyboard.press('Control+0'); await W(page);
  ok('Ctrl + 0 fits the page again', (await page.locator('#ed .edpct').textContent()) === '100%');
  // next page, then Done
  await page.keyboard.press('PageDown'); await W(page, 300);
  ok('Page Down goes to the next page', (await page.locator('#ed .edtitle').textContent()) === 'Page 2');
  await page.keyboard.press('p'); await drag(page, [0.3, 0.3], [0.6, 0.6]);
  ok('drawing there goes on page 2', (await marks(page, 1)).length === 1);
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 300);
  ok('Done closes the editor', await page.locator('#ed').isHidden());
  ok('the board shows the drawings on their tiles', await page.locator('#board .tile.story[data-k="0"] svg.ink').count() === 1 && await page.locator('#board .tile.story[data-k="1"] svg.ink').count() === 1);
  await page.evaluate(() => window.__thumbthumb.saveNow()); await W(page, 300);
  await page.reload(); await W(page, 900);
  ok('drawings stay after a reload', (await marks(page)).length >= 6 && (await marks(page, 1)).length === 1);
  ok('the editor remembers the pen color', await page.evaluate(() => JSON.parse(localStorage.getItem('thumbthumb-editor')).color) === '#2f86e8');
  await ctx.close();
}
// The whole session is one undo step on the board
{
  const { ctx, page } = await context({ viewport: { width: 1200, height: 860 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#board .tile.story[data-k="2"]').click(); await W(page);
  await tab(page, 'art');
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 400);
  await drag(page, [0.2, 0.2], [0.4, 0.3]); await drag(page, [0.2, 0.5], [0.4, 0.6]);
  await page.keyboard.press('Escape'); await W(page, 300);
  ok('Escape closes the editor when nothing is picked', await page.locator('#ed').isHidden() && (await marks(page, 2)).length === 2);
  await page.keyboard.press('Control+z'); await W(page, 300);
  ok("the board's Undo takes the whole drawing session back", (await marks(page, 2)).length === 0);
  await ctx.close();
}

// ================= a finger on a phone, and a pencil =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').tap(); await W(page);
  await tab(page, 'art', true);
  await page.locator('#bar [data-a="draw"]').tap(); await W(page, 500);
  const tb = await page.locator('#ed .edbar').boundingBox();
  ok('on a phone the tools fit at the bottom', tb.y + tb.height <= 844 && tb.height < 170, tb);
  await page.screenshot({ path: '/tmp/tt31/phone-editor.png' });
  // one finger draws
  let a = await at(page, 0.3, 0.3), b = await at(page, 0.6, 0.4);
  await touch('touchStart', [a]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8 }]); await W(page, 16); }
  await touch('touchEnd', []); await W(page, 150);
  ok('one finger draws', (await marks(page)).length === 1);
  // two fingers pinch
  const pct0 = await page.locator('#ed .edpct').textContent();
  const c = await at(page, 0.5, 0.5);
  await touch('touchStart', [{ x: c.x - 30, y: c.y }]); await W(page, 20);
  await touch('touchStart', [{ x: c.x - 30, y: c.y }, { x: c.x + 30, y: c.y }]); await W(page, 20);
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: c.x - 30 - i * 10, y: c.y }, { x: c.x + 30 + i * 10, y: c.y }]); await W(page, 16); }
  await touch('touchEnd', []); await W(page, 150);
  const pct1 = await page.locator('#ed .edpct').textContent();
  ok('two fingers pinch to zoom, and draw nothing', parseInt(pct1) > parseInt(pct0) + 50 && (await marks(page)).length === 1, [pct0, pct1]);
  await page.locator('#ed [data-a="ed-fit"]').tap(); await W(page);
  // a pencil draws, and after that a finger moves the page
  a = await at(page, 0.3, 0.6); b = await at(page, 0.6, 0.65);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: a.x, y: a.y, button: 'left', buttons: 1, clickCount: 1, pointerType: 'pen' });
  for (let i = 1; i <= 8; i++) await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8, button: 'left', buttons: 1, pointerType: 'pen' });
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: b.x, y: b.y, button: 'left', buttons: 0, clickCount: 1, pointerType: 'pen' });
  await W(page, 150);
  ok('the pencil draws', (await marks(page)).length === 2);
  const before = await page.locator('#edstage .edpage').boundingBox();
  a = await at(page, 0.5, 0.5);
  await touch('touchStart', [a]); for (let i = 1; i <= 6; i++) { await touch('touchMove', [{ x: a.x - i * 8, y: a.y - i * 5 }]); await W(page, 16); }
  await touch('touchEnd', []); await W(page, 150);
  const after = await page.locator('#edstage .edpage').boundingBox();
  ok('once the pencil has drawn, a finger moves the page instead', (await marks(page)).length === 2 && before.x - after.x > 30, { before: before.x, after: after.x });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
