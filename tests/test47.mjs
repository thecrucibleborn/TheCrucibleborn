// Round six, phase 2A: the Pencil always wins over a palm or finger, a two-finger tap undoes and a three-finger tap
// redoes, Undo and Redo sit at the top of the left column on an iPad or a computer, and touch screens have no Hand
// tool. Runs on made-up data, so it needs no private files.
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
async function context(dev, extra) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, more]) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0');
    for (const [a, b] of Object.entries(more || {})) localStorage.setItem(a, b);
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), extra || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
async function openEd(page, tap) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const t = page.locator('#board .tile.story[data-k="0"]');
  await (tap ? t.tap() : t.click()); await W(page);
  const b = page.locator('#bar [data-a="bartab"][data-v="art"]'); await (tap ? b.tap() : b.click()); await W(page, 150);
  const d = page.locator('#bar [data-a="draw"]'); await (tap ? d.tap() : d.click()); await W(page, 600);
}
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const count = async page => (await marks(page)).length;
const view = page => page.evaluate(() => Object.assign({}, window.__thumbthumb.ed.view));
const sameView = (a, b) => Math.abs(a.tx - b.tx) < 0.5 && Math.abs(a.ty - b.ty) < 0.5 && Math.abs(a.z - b.z) < 1e-6;
const toastSays = page => page.evaluate(() => { const t = document.querySelector('#toast'); return t && t.classList.contains('show') ? t.textContent : ''; });
// Pointer events the way an iPad sends them: every finger, palm and pencil has its own pointer id and type. Points go
// from 0 to 1 across and down the page.
const send = (page, list) => page.evaluate(list => {
  const r = document.querySelector('#edstage .edpage').getBoundingClientRect();
  for (const [type, pid, kind, fx, fy] of list) {
    const x = r.left + r.width * fx, y = r.top + r.height * fy;
    const el = document.elementFromPoint(x, y) || document.querySelector('#edstage');
    el.dispatchEvent(new PointerEvent(type, { pointerId: pid, pointerType: kind, clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: false, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1, pressure: 0.5 }));
  }
}, list);
const stroke = (pid, x0, y0, x1, y1, kind = 'pen') => {
  const l = [['pointerdown', pid, kind, x0, y0]];
  for (let i = 1; i <= 10; i++) l.push(['pointermove', pid, kind, x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10]);
  l.push(['pointerup', pid, kind, x1, y1]);
  return l;
};
const tapWith = (ids, fx, fy, nudge = 0) => [
  ...ids.map((id, i) => ['pointerdown', id, 'touch', fx + i * 0.08, fy]),
  ...ids.map((id, i) => ['pointermove', id, 'touch', fx + i * 0.08 + nudge, fy + nudge]),
  ...ids.map((id, i) => ['pointerup', id, 'touch', fx + i * 0.08 + nudge, fy + nudge])
];
let pid = 100;
const next = () => ++pid;

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await openEd(page, true);
  ok('the iPad reports a touch screen', await page.evaluate(() => matchMedia('(pointer: coarse)').matches));
  ok('no Hand tool on the iPad', await page.locator('#ed [data-a="ed-tool"][data-v="hand"]').count() === 0 && await page.locator('#ed [data-a="ed-tool"][data-v="move"]').count() === 1);
  const pickTip = await page.locator('#ed .edghead[data-v="pick"]').getAttribute('title');
  ok('Pick and move no longer talks about moving around the page', !/move around/.test(pickTip) && /move what you drew/.test(pickTip), pickTip);
  ok('Undo and Redo sit in the left column, not the top bar', await page.locator('#ed .edside:not(.edright) .edundo [data-a="ed-undo"]').count() === 1 && await page.locator('#ed .edside:not(.edright) .edundo [data-a="ed-redo"]').count() === 1 && await page.locator('#ed .edtop [data-a="ed-undo"], #ed .edtop [data-a="ed-redo"]').count() === 0);
  const col = await page.locator('#ed .edside:not(.edright)').boundingBox(), ub = await page.locator('#ed .edundo [data-a="ed-undo"]').boundingBox(), rb = await page.locator('#ed .edundo [data-a="ed-redo"]').boundingBox(), tg = await page.locator('#ed .edside:not(.edright) .edgroup').first().boundingBox();
  ok('they come first in the column, side by side', ub.y - col.y < 20 && Math.abs(ub.y - rb.y) < 1 && ub.x >= col.x && rb.x + rb.width <= col.x + col.width && ub.y + ub.height < tg.y, { col, ub, rb, tg });
  ok('they are big enough for a finger', ub.height >= 36 && ub.width >= 70, ub);
  const ut = await page.locator('#ed .edundo [data-a="ed-undo"]').getAttribute('title'), rt = await page.locator('#ed .edundo [data-a="ed-redo"]').getAttribute('title');
  ok('Undo explains itself and the two-finger tap', /takes back the last thing you did/.test(ut) && /another page/.test(ut) && /two fingers/.test(ut) && /\((Cmd|Ctrl) \+ Z\)/.test(ut), ut);
  ok('Redo explains itself and the three-finger tap', /puts back what you just undid/.test(rt) && /three fingers/.test(rt), rt);
  ok('both start greyed out with nothing to undo', await page.locator('#ed .edundo [data-a="ed-undo"]').isDisabled() && await page.locator('#ed .edundo [data-a="ed-redo"]').isDisabled());

  // the Pencil alone
  let n = await count(page);
  await send(page, stroke(next(), 0.2, 0.15, 0.5, 0.2)); await W(page, 150);
  ok('the Pencil draws', await count(page) === n + 1);
  ok('Undo lights up once there is something to undo', !(await page.locator('#ed .edundo [data-a="ed-undo"]').isDisabled()));
  // a palm lands first, slides, and then the Pencil comes down
  n = await count(page);
  let v0 = await view(page), palm = next(), pen = next();
  await send(page, [['pointerdown', palm, 'touch', 0.8, 0.7], ['pointermove', palm, 'touch', 0.78, 0.66], ['pointermove', palm, 'touch', 0.76, 0.62]]);
  const slid = await view(page);
  await send(page, stroke(pen, 0.2, 0.3, 0.5, 0.35).flatMap((e, i) => i % 3 === 1 ? [e, ['pointermove', palm, 'touch', 0.74 - i * 0.004, 0.6 - i * 0.004]] : [e]).concat([['pointerup', palm, 'touch', 0.7, 0.55]]));
  await W(page, 150);
  ok('a palm that lands first used to slide the page (the test does slide it)', !sameView(v0, slid), { v0, slid });
  ok('then the Pencil draws anyway', await count(page) === n + 1);
  ok('and the page goes back to where it was before the palm landed', sameView(v0, await view(page)), { v0, now: await view(page) });
  // the Pencil first, then the palm lands with two spots of skin and wanders
  n = await count(page); v0 = await view(page);
  const p1 = next(), p2 = next(), pen2 = next(), ps = stroke(pen2, 0.2, 0.45, 0.6, 0.5);
  ps.splice(3, 0, ['pointerdown', p1, 'touch', 0.8, 0.8], ['pointerdown', p2, 'touch', 0.9, 0.85]);
  ps.splice(7, 0, ['pointermove', p1, 'touch', 0.7, 0.7], ['pointermove', p2, 'touch', 0.95, 0.95]);
  ps.push(['pointermove', p1, 'touch', 0.6, 0.6], ['pointerup', p1, 'touch', 0.6, 0.6], ['pointerup', p2, 'touch', 0.95, 0.95]);
  await send(page, ps); await W(page, 150);
  const m = await marks(page);
  ok('a palm landing mid-stroke neither stops the stroke nor pinches', await count(page) === n + 1 && m[m.length - 1].p.length >= 16, m[m.length - 1] && m[m.length - 1].p.length);
  ok('and the page stays put', sameView(v0, await view(page)), { v0, now: await view(page) });
  ok('and that quick palm is not taken for a two-finger tap', !/Undone/.test(await toastSays(page)) && await count(page) === n + 1);
  // two spots of palm start a pinch, then the Pencil lands while they are still down
  n = await count(page); v0 = await view(page);
  const q1 = next(), q2 = next(), pen3 = next();
  await send(page, [['pointerdown', q1, 'touch', 0.6, 0.8], ['pointerdown', q2, 'touch', 0.8, 0.8], ['pointermove', q1, 'touch', 0.5, 0.8], ['pointermove', q2, 'touch', 0.9, 0.8]]);
  const pinched = await view(page);
  await send(page, stroke(pen3, 0.2, 0.6, 0.45, 0.62).concat([['pointermove', q1, 'touch', 0.3, 0.8], ['pointermove', q2, 'touch', 0.99, 0.8], ['pointerup', q1, 'touch', 0.3, 0.8], ['pointerup', q2, 'touch', 0.99, 0.8]]));
  await W(page, 150);
  ok('a pinch from the palm stops when the Pencil lands, and the page goes back', !sameView(v0, pinched) && sameView(v0, await view(page)) && await count(page) === n + 1, { v0, pinched, now: await view(page) });

  // finger taps
  n = await count(page); v0 = await view(page);
  await send(page, tapWith([next(), next()], 0.4, 0.75)); await W(page, 120);
  ok('a two-finger tap undoes', await count(page) === n - 1);
  ok('and says so', await toastSays(page) === 'Undone', await toastSays(page));
  ok('and leaves the page where it was', sameView(v0, await view(page)));
  await send(page, tapWith([next(), next(), next()], 0.3, 0.75)); await W(page, 120);
  ok('a three-finger tap redoes', await count(page) === n && await toastSays(page) === 'Redone', await toastSays(page));
  await send(page, tapWith([next(), next()], 0.4, 0.75, 0.008)); await W(page, 120);
  ok('fingers that wiggle a little still tap, and the page goes back to where it was', await count(page) === n - 1 && sameView(v0, await view(page)), { v0, now: await view(page) });
  await send(page, tapWith([next(), next(), next()], 0.3, 0.75)); await W(page, 120);
  n = await count(page);
  await send(page, tapWith([next(), next()], 0.4, 0.75, 0.05)); await W(page, 120);
  ok('two fingers that slide are a pinch, not an undo', await count(page) === n && !sameView(v0, await view(page)));
  await page.locator('#ed [data-a="ed-fit"]').tap(); await W(page, 150);
  const h1 = next(), h2 = next();
  await send(page, [['pointerdown', h1, 'touch', 0.4, 0.75], ['pointerdown', h2, 'touch', 0.5, 0.75]]); await W(page, 650);
  await send(page, [['pointerup', h1, 'touch', 0.4, 0.75], ['pointerup', h2, 'touch', 0.5, 0.75]]); await W(page, 120);
  ok('two fingers held down a while are not a tap', await count(page) === n);
  // a tap through the browser's own touch handling
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
  const pb = await page.locator('#edstage .edpage').boundingBox(), c = { x: pb.x + pb.width * 0.5, y: pb.y + pb.height * 0.5 };
  await touch('touchStart', [c]); await W(page, 30);
  await touch('touchStart', [c, { x: c.x + 90, y: c.y + 10 }]); await W(page, 60);
  await touch('touchEnd', []); await W(page, 150);
  ok('a real two-finger tap undoes too', await count(page) === n - 1, { before: n, now: await count(page) });
  await touch('touchStart', [c]); await W(page, 20);
  await touch('touchStart', [c, { x: c.x + 90, y: c.y }]); await W(page, 20);
  await touch('touchStart', [c, { x: c.x + 90, y: c.y }, { x: c.x + 170, y: c.y + 20 }]); await W(page, 60);
  await touch('touchEnd', []); await W(page, 150);
  ok('and a real three-finger tap redoes', await count(page) === n);
  // nothing left to redo
  await send(page, tapWith([next(), next(), next()], 0.3, 0.75)); await W(page, 120);
  ok('a three-finger tap with nothing to redo says so', await toastSays(page) === 'Nothing to redo' && await count(page) === n, await toastSays(page));

  // holding Undo explains it and doesn't undo
  n = await count(page);
  const hb = await page.locator('#ed .edundo [data-a="ed-undo"]').boundingBox();
  await touch('touchStart', [{ x: hb.x + hb.width / 2, y: hb.y + hb.height / 2 }]); await W(page, 900);
  const tip = await page.evaluate(() => { const h = document.querySelector('.holdtip'); return h ? h.textContent : ''; });
  await touch('touchEnd', []); await W(page, 300);
  ok('holding Undo shows what it does', /two fingers/.test(tip), tip);
  ok('and holding it does not undo anything', await count(page) === n, { before: n, now: await count(page) });
  // a tap on Undo works
  await page.locator('#ed .edundo [data-a="ed-undo"]').tap(); await W(page, 150);
  ok('tapping Undo in the column undoes', await count(page) === n - 1);
  await page.locator('#ed .edundo [data-a="ed-redo"]').tap(); await W(page, 150);
  ok('tapping Redo puts it back', await count(page) === n);
  await page.keyboard.press('h'); await W(page, 100);
  ok('the H key does not pick a hidden Hand', await page.evaluate(() => window.__thumbthumb.ed.tool) !== 'hand');
  await page.screenshot({ path: '/tmp/tt47/ipad-sideways.png' });
  await ctx.close();
}

// ================= the iPad remembers Hand from before =================
{
  const { ctx, page } = await context(devices['iPad Pro 11'], { 'thumbthumb-editor': JSON.stringify({ tool: 'hand', color: '#3d2b56', sizes: { pen: 0, wb: 1, eraser: 1, box: 1, line: 1 }, opac: 0 }) });
  await openEd(page, true);
  ok('a Hand saved from before turns into the pen on the iPad', await page.evaluate(() => window.__thumbthumb.ed.tool) === 'pen' && await page.locator('#ed .edtool.on[data-v="pen"]').count() === 1);
  const ub = await page.locator('#ed .edundo [data-a="ed-undo"]').boundingBox();
  ok('held upright, Undo and Redo are at the top of the left column too', !!ub && ub.y < 140, ub);
  await page.screenshot({ path: '/tmp/tt47/ipad-upright.png' });
  await ctx.close();
}

// ================= a computer =================
{
  const { ctx, page } = await context({ viewport: { width: 1280, height: 800 } });
  await openEd(page);
  ok('a computer keeps Hand, and H picks it', await page.locator('#ed [data-a="ed-tool"][data-v="hand"]').count() === 1 && /move around/.test(await page.locator('#ed .edghead[data-v="pick"]').getAttribute('title')));
  await page.keyboard.press('h'); await W(page, 100);
  ok('the H key picks Hand', await page.evaluate(() => window.__thumbthumb.ed.tool) === 'hand');
  await page.keyboard.press('p'); await W(page, 100);
  ok('Undo and Redo are in the left column on a computer too', await page.locator('#ed .edside:not(.edright) .edundo [data-a="ed-undo"]').count() === 1 && await page.locator('#ed .edtop [data-a="ed-undo"]').count() === 0);
  const ut = await page.locator('#ed .edundo [data-a="ed-undo"]').getAttribute('title');
  ok('with no touch screen, the explanation leaves out finger taps', !/finger/.test(ut) && /\((Cmd|Ctrl) \+ Z\)/.test(ut), ut);
  const pb = await page.locator('#edstage .edpage').boundingBox();
  await page.mouse.move(pb.x + pb.width * 0.2, pb.y + pb.height * 0.2); await page.mouse.down();
  await page.mouse.move(pb.x + pb.width * 0.5, pb.y + pb.height * 0.3, { steps: 8 }); await page.mouse.up(); await W(page, 120);
  const n = await count(page);
  await page.locator('#ed .edundo [data-a="ed-undo"]').click(); await W(page, 120);
  ok('clicking Undo undoes', await count(page) === n - 1);
  await page.keyboard.press('Control+Shift+z'); await W(page, 120);
  ok('and the keys still redo', await count(page) === n);
  await page.screenshot({ path: '/tmp/tt47/computer.png' });
  await ctx.close();
}

// ================= a phone with fingers only =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
  await openEd(page, true);
  ok('on a phone Undo and Redo stay in the top bar', await page.locator('#ed .edtop [data-a="ed-undo"]').count() === 1 && await page.locator('#ed .edtop [data-a="ed-redo"]').count() === 1 && await page.locator('#ed .edundo').count() === 0);
  ok('no Hand tool on the phone', await page.locator('#ed [data-a="ed-tool"][data-v="hand"]').count() === 0);
  ok('the top bar Undo explains the two-finger tap', /two fingers/.test(await page.locator('#ed .edtop [data-a="ed-undo"]').getAttribute('title')));
  const pb = await page.locator('#edstage .edpage').boundingBox(), P = (fx, fy) => ({ x: pb.x + pb.width * fx, y: pb.y + pb.height * fy });
  const line = async (a, b) => { await touch('touchStart', [a]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8 }]); await W(page, 16); } await touch('touchEnd', []); await W(page, 150); };
  await line(P(0.15, 0.2), P(0.85, 0.2));
  await line(P(0.15, 0.6), P(0.85, 0.6));
  const two = await marks(page);
  ok('one finger draws on a phone', two.length === 2);
  // the first finger of the tap lands on a stroke with the pen picked: no dot is left behind
  const c = P(0.5, 0.4);
  await touch('touchStart', [c]); await W(page, 30);
  await touch('touchStart', [c, { x: c.x + 60, y: c.y }]); await W(page, 60);
  await touch('touchEnd', []); await W(page, 150);
  let m = await marks(page);
  ok('a two-finger tap undoes the last stroke and draws no dot', m.length === 1 && m[0].p[1] === two[0].p[1], m.map(x => x.p.slice(0, 2)));
  await touch('touchStart', [c]); await W(page, 20); await touch('touchStart', [c, { x: c.x + 60, y: c.y }]); await W(page, 20);
  await touch('touchStart', [c, { x: c.x + 60, y: c.y }, { x: c.x + 110, y: c.y + 30 }]); await W(page, 60);
  await touch('touchEnd', []); await W(page, 150);
  ok('a three-finger tap brings it back', (await marks(page)).length === 2);
  // with the eraser, the first finger lands right on the top stroke: it comes back, and the tap undoes the last stroke
  await page.locator('#ed [data-a="ed-tool"][data-v="eraser"]').tap(); await W(page, 120);
  const e = P(0.5, 0.2);
  await touch('touchStart', [e]); await W(page, 30);
  await touch('touchStart', [e, { x: e.x + 60, y: e.y + 80 }]); await W(page, 60);
  await touch('touchEnd', []); await W(page, 150);
  m = await marks(page);
  ok('the eraser finger of a tap gives back what it touched, and the tap undoes', m.length === 1 && m[0].p[1] === two[0].p[1], m.map(x => x.p.slice(0, 2)));
  await page.screenshot({ path: '/tmp/tt47/phone.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
