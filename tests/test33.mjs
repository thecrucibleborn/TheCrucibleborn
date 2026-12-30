// ThumbThumb phase 4: colors and backgrounds, hiding the extras, page marks and the lock,
// good-turn stars, page versions, the tools on the left on an iPad or computer, box select and point lasso with
// copy, cut, white out and paste onto another page, and moving, sizing and turning a pasted piece.
// Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
import fs from 'node:fs';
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
    issues: [{ id: 'iss1', n: 1, pages: 6, colors: { story: 'babyblue', match: true }, xp: [{ id: 'x1', name: 'Compendium', place: 'after' }],
      pg: [1, 2, 3, 4, 5, 6].map(i => pg('g' + i)) }] }],
  log: [], lastBackup: 0
};
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, acceptDownloads: true });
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
// The picker took the place of the version menus: open it from where the button is, then pick an action.
// The versions button is a dropdown now; its last choice opens the panel. The layouts button still opens it.
const openPicker = async (page, where) => { const s = page.locator(`${where} select[data-f="ver-pick"]`); if (await s.count()) await s.first().selectOption('__more'); else await page.locator(`${where} [data-a="pick-open"]`).first().click(); };
const pickDo = async (page, where, a, v) => { await openPicker(page, where); await page.waitForTimeout(250); await page.locator(a === 'pick-show' ? `#pick .pcard[data-v="${v}"] .pinfo b` : `#pick [data-a="${a}"][data-v="${v}"]`).click(); await page.waitForTimeout(300); if (await page.locator('#pick').isVisible()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); } };
const tab = async (page, t, tap) => { const b = page.locator(`#bar [data-a="bartab"][data-v="${t}"]`); if (await b.count()) { await (tap ? b.tap() : b.click()); await page.waitForTimeout(120); } };
const openSet = async (page, tap) => { const b = page.locator('[data-a="set-open"]'); await (tap ? b.tap() : b.click()); await page.waitForTimeout(450); };
const closeSet = async page => { const b = page.locator('#set [data-a="set-close"]'); if (await b.count()) { await b.click(); await page.waitForTimeout(200); } };
const items = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items)));
const marks = (page, k = 0) => page.evaluate(k => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[k].ed || [])), k);
async function at(page, fx, fy) { const b = await page.locator('#edstage .edpage').boundingBox(); return { x: b.x + b.width * fx, y: b.y + b.height * fy }; }
// A point on the page in its own units (1,000 across a page, 1,547 down).
async function atU(page, x, y, wide) { return at(page, x / (wide ? 2000 : 1000), y / 1547); }
async function drag(page, a, b, steps = 10) {
  const p = await at(page, ...a), q = await at(page, ...b);
  await page.mouse.move(p.x, p.y); await page.mouse.down();
  await page.mouse.move(q.x, q.y, { steps }); await page.mouse.up(); await W(page, 120);
}
async function dragPx(page, p, q, steps = 10) { await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps }); await page.mouse.up(); await W(page, 150); }
const until = async (page, fn, arg, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg)) return true; await W(page, 60); } return false; };
const handles = page => page.evaluate(() => [...document.querySelectorAll('#ed .edink circle')].map(c => { const r = c.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, fill: c.getAttribute('fill') }; }));

// ================= the board on a computer =================
{
  const { ctx, page } = await context({ viewport: { width: 1200, height: 860 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const lookNow = () => page.evaluate(() => [document.documentElement.dataset.look, document.documentElement.dataset.pat]);
  ok('the colors start red, on Red on pink', JSON.stringify(await lookNow()) === '["red","redpink"]' && /214, 48, 49/.test(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)), await lookNow());
  const hdr = await page.evaluate(() => getComputedStyle(document.querySelector('#hdr')).backgroundImage);
  ok('the header has a grid too', /linear-gradient/.test(hdr));
  await openSet(page);
  await page.locator('#set [data-a="look"][data-v="mint"]').click(); await W(page);
  await page.locator('#set [data-a="pat"][data-v="dots"]').click(); await W(page);
  ok('picking Mint and Dots changes the page', JSON.stringify(await lookNow()) === '["mint","dots"]' && /radial-gradient/.test(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)));
  await page.reload(); await W(page, 900);
  ok('and the choice keeps after a reload', JSON.stringify(await lookNow()) === '["mint","dots"]');
  await openSet(page);
  await page.locator('#set [data-a="pat"][data-v="plain"]').click(); await W(page);
  ok('Plain takes the background pattern away', await page.evaluate(() => getComputedStyle(document.body).backgroundImage) === 'none');
  await page.locator('#set [data-a="look"][data-v="blue"]').click(); await page.locator('#set [data-a="pat"][data-v="lines"]').click(); await W(page);

  // extras
  const boardText = () => page.locator('#board').textContent();
  ok('extras pages show to start', (await boardText()).includes('Compendium'));
  const side0 = await page.evaluate(() => window.__thumbthumb.layout().slots.filter(e => e.t === 'story').map(e => e.side).join(''));
  await page.locator('#set [data-a="extras-toggle"]').click(); await W(page);
  ok('the extras switch hides them', !(await boardText()).includes('Compendium') && await page.evaluate(() => window.__thumbthumb.board.showExtras === false));
  const side1 = await page.evaluate(() => window.__thumbthumb.layout().slots.filter(e => e.t === 'story').map(e => e.side).join(''));
  ok('hiding them keeps every page on the same side', side0 === side1, [side0, side1]);
  ok('the cover switch is separate', await page.evaluate(() => window.__thumbthumb.board.showWrap !== false) && (await boardText()).includes('Front cover'));
  await page.locator('#set [data-a="extras-toggle"]').click(); await W(page);
  await closeSet(page);

  // marks
  await page.locator('#board .tile.story[data-k="1"]').click(); await W(page);
  await tab(page, 'outlines');
  ok('the Marks tab has all thirteen marks', await page.locator('#bar [data-a="mark"]').count() === 13);
  await page.locator('#bar [data-a="mark"][data-v="fix"]').click(); await W(page);
  let it = (await items(page))[1];
  ok('Needs work marks the page with an orange ring and a sign', it.wk === 'fix' && !it.st && await page.locator('#board .tile.story.marked[data-k="1"] .mksign').count() === 1);
  await page.locator('#bar [data-a="mark"][data-v="keep"]').click(); await W(page);
  it = (await items(page))[1];
  ok('a page has one mark of each kind, so Perfect sits beside Needs work', it.st === 'keep' && it.wk === 'fix' && await page.locator('#board .tile.story.marked[data-k="1"] .mksign').count() === 2);
  await tab(page, 'layout');
  ok('Perfect leaves Earlier and Later on', !(await page.locator('#bar [data-a="move"][data-d="-1"]').isDisabled()) && !(await page.locator('#bar [data-a="move"][data-d="1"]').isDisabled()));
  await page.locator('#bar [data-a="lock"]').click(); await W(page);
  ok('Lock it here turns them off', await page.locator('#bar [data-a="move"][data-d="-1"]').isDisabled() && await page.locator('#bar [data-a="move"][data-d="1"]').isDisabled());
  const order0 = (await items(page)).map(x => x.id).join();
  await page.keyboard.press('Shift+ArrowRight'); await W(page);
  ok('and Shift + arrow leaves it where it is', (await items(page)).map(x => x.id).join() === order0 && (await page.locator('#toast').textContent()).includes('Page 2 is locked'));
  const tA = await page.locator('#board .tile.story[data-k="1"]').boundingBox(), tB = await page.locator('#board .tile.story[data-k="3"]').boundingBox();
  await dragPx(page, { x: tA.x + tA.width / 2, y: tA.y + tA.height / 2 }, { x: tB.x + tB.width / 2, y: tB.y + tB.height / 2 }, 14);
  ok('dragging it does nothing too', (await items(page)).map(x => x.id).join() === order0);
  await page.locator('#bar [data-a="lock"]').click(); await W(page);
  ok('Unlock it turns them back on', !(await items(page))[1].lk && !(await page.locator('#bar [data-a="move"][data-d="1"]').isDisabled()));
  await tab(page, 'outlines');
  await page.locator('#bar [data-a="mark"][data-v="keep"]').click(); await W(page);
  await tab(page, 'layout');
  ok('tapping the same mark takes it off', !(await items(page))[1].st);

  // good-turn stars
  const stars = page.locator('#board .turnstar.turn');
  ok('a faint star sits between openings', await stars.count() >= 3);
  await stars.nth(1).click(); await W(page);
  let turns = await page.evaluate(() => window.__thumbthumb.board.turns.slice());
  ok('tapping one marks that page turn', turns.length === 1 && /^[\w-]+>[\w-]+$/.test(turns[0]) && await page.locator('#board .turnstar.on').count() === 1, turns);
  await page.keyboard.press('Control+z'); await W(page);
  ok('undo takes the star off', (await page.evaluate(() => window.__thumbthumb.board.turns.length)) === 0);
  await page.keyboard.press('Control+Shift+z'); await W(page);

  // versions from the bar
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.evaluate(() => { const it = window.__thumbthumb.board.items[0]; it.ed = [{ id: 'e1', t: 'pen', c: '#3d2b56', s: 9, p: [100, 100, 300, 300] }]; window.__thumbthumb.saveNow(); });
  await tab(page, 'art');
  await pickDo(page, '#bar', 'pick-new', 'blank');
  it = (await items(page))[0];
  ok('New version, blank keeps the old one and starts clean', it.vn === 'Version 2' && it.vers.length === 1 && it.vers[0].name === 'Version 1' && it.vers[0].ed.length === 1 && !it.ed);
  ok('the tile shows which version it is on', (await page.locator('#board .tile.story[data-k="0"] .verpill').textContent()).trim() === 'v2');
  await pickDo(page, '#bar', 'pick-show', it.vers[0].id);
  it = (await items(page))[0];
  ok('switching back brings the drawing back', it.vn === 'Version 1' && it.ed && it.ed.length === 1 && it.vers[0].name === 'Version 2');
  ok('the versions button says what it does', (await page.locator('#bar .verpick').getAttribute('title')).includes('another version of this page'));
  await pickDo(page, '#bar', 'pick-del', 'cur');
  it = (await items(page))[0];
  ok('Delete this version takes the one on show away', it.vn === 'Version 2' && !(it.vers && it.vers.length), it);
  await ctx.close();
}

// ================= the editor on an iPad =================
let fileJSON = null;
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await tab(page, 'art');
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 500);
  const side = await page.locator('#ed .edside').first().boundingBox(), st = await page.locator('#edstage').boundingBox(), right = await page.locator('#ed .edright').boundingBox();
  ok('the tools stand on the left on an iPad, with Pick and move, Layers and Page on the right', side.x === 0 && side.width >= 140 && side.width < 210 && side.height > 900 && st.x >= side.width - 2 && right && right.x >= st.x + st.width - 2 && right.x + right.width <= 835, { side, st, right });
  ok('in color-coded groups of two columns, with Page on the right', await page.locator('#ed .edside .edgroup').count() === 4 && await page.locator('#ed .edright .edbox').last().getAttribute('aria-label') === 'Layers' && await page.locator('#ed .edtop [data-a="ed-spread"]').count() === 1 && await page.evaluate(() => getComputedStyle(document.querySelector('#ed .edside .edgtools')).display) === 'grid');
  ok('with Box select and Point lasso among them', await page.locator('#ed .edtool[data-v="sel"]').count() === 1 && await page.locator('#ed .edtool[data-v="lasso"]').count() === 1);
  ok('the versions button sits in the top bar', await page.locator('#ed .edtop .verpick').isVisible());
  for (const [key, tool] of [['m', 'sel'], ['Shift+M', 'lasso'], ['o', 'move'], ['v', 'move'], ['p', 'pen']]) {
    await page.keyboard.press(key); await W(page, 60);
    ok(`${key} picks ${tool}`, await page.locator(`#ed .edtool.on[data-v="${tool}"]`).count() === 1);
  }
  // something to copy
  await drag(page, [0.2, 0.2], [0.4, 0.3]); await drag(page, [0.4, 0.2], [0.2, 0.3]);
  await page.keyboard.press('m');
  await drag(page, [0.15, 0.15], [0.45, 0.35]);
  // Copy sits at the top of the left column on an iPad since round six, and lights up once something is picked.
  ok('a box drag selects an area', await page.locator('#ed .edundo [data-a="ed-copy"]:not([disabled])').count() === 1 && await page.locator('#ed .edink .ants').count() >= 1);
  const keys0 = await page.evaluate(() => window.__thumbthumb.picKeys());
  await page.keyboard.press('Control+c');
  ok('Ctrl + C copies it', await until(page, () => !!window.__thumbthumb.clip));
  const clip = await page.evaluate(() => window.__thumbthumb.clip), keys1 = await page.evaluate(() => window.__thumbthumb.picKeys());
  ok('as a picture kept on this device', /^pc/.test(clip.pic) && keys1.includes(clip.pic) && keys1.length === keys0.length + 1);
  ok('the size of the box', Math.abs(clip.x - 150) < 4 && Math.abs(clip.y - 232) < 4 && Math.abs(clip.w - 300) < 5 && Math.abs(clip.h - 309) < 5, clip);
  ok('and copying leaves the page as it was', (await marks(page, 0)).length === 2);
  ok('the copy has the drawing in it', await page.evaluate(async id => {
    const b = await (await fetch(window.__thumbthumb.pic(id).full)).blob(), im = await createImageBitmap(b), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d');
    g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, im.width, im.height).data; let ink = 0, clear = 0;
    for (let i = 3; i < d.length; i += 4) { if (d[i] > 200) ink++; else if (d[i] === 0) clear++; }
    return ink > 500 && clear > ink;
  }, clip.pic));

  // paste on the next page
  await page.keyboard.press('PageDown'); await W(page, 400);
  ok('the next page opens with nothing on it', (await page.locator('#ed .edtitle').textContent()) === 'Page 2' && (await marks(page, 1)).length === 0);
  await page.keyboard.press('Control+v'); await W(page, 300);
  let m = await marks(page, 1);
  ok('Ctrl + V pastes it in the same spot on this page', m.length === 1 && m[0].t === 'img' && m[0].pic === clip.pic && Math.abs(m[0].x - clip.x) < 1 && Math.abs(m[0].y - clip.y) < 1 && m[0].r === 0, m[0]);
  ok('and switches to Move with the piece picked', await page.locator('#ed .edtool.on[data-v="move"]').count() === 1 && (await page.locator('#ed .edopts:not(:empty)').textContent()).includes('Pasted piece picked.'));
  ok('the piece shows on the page', await page.locator('#ed .edink image').count() === 1);
  // move it
  let p0 = m[0];
  await dragPx(page, await atU(page, p0.x + p0.w / 2, p0.y + p0.h / 2), await atU(page, p0.x + p0.w / 2 + 100, p0.y + p0.h / 2 + 50));
  m = await marks(page, 1);
  ok('dragging moves it', Math.abs(m[0].x - (p0.x + 100)) < 3 && Math.abs(m[0].y - (p0.y + 50)) < 3 && m[0].w === p0.w, m[0]);
  // size it with the pink handle
  p0 = m[0];
  let hs = await handles(page);
  const pink = hs.find(h => h.fill === '#ff4fa3'), white = hs.find(h => h.fill === '#fff');
  ok('a picked piece has a pink handle and a white one', !!pink && !!white);
  await dragPx(page, pink, { x: pink.x + 60, y: pink.y + 20 });
  m = await marks(page, 1);
  // Since round six the corner across from the one you hold stays put, instead of the middle.
  ok('the pink handle sizes it and keeps its shape, and the far corner stays put', m[0].w > p0.w + 20 && Math.abs(m[0].w / m[0].h - p0.w / p0.h) < 0.02 && Math.abs(m[0].x - p0.x) < 1 && Math.abs(m[0].y - p0.y) < 1, { now: m[0], was: p0 });
  // turn it with the white one: to the right of the middle is a quarter turn
  p0 = m[0];
  hs = await handles(page);
  const mid = await atU(page, p0.x + p0.w / 2, p0.y + p0.h / 2), wh = hs.find(h => h.fill === '#fff');
  await dragPx(page, wh, { x: mid.x + 120, y: mid.y + 3 });
  m = await marks(page, 1);
  ok('the white handle turns it, snapping to a quarter turn when close', m[0].r === 90, m[0].r);
  await dragPx(page, (await handles(page)).find(h => h.fill === '#fff'), { x: mid.x + 80, y: mid.y - 80 });
  ok('and turns freely in between', Math.abs((await marks(page, 1))[0].r - 45) < 3, (await marks(page, 1))[0].r);
  await page.keyboard.press('Control+z'); await W(page, 100);
  ok('undo goes back one step', (await marks(page, 1))[0].r === 90);
  ok('the turned piece is picked by its own shape', await page.evaluate(() => {
    const it = window.__thumbthumb.board.items[1], e = it.ed[0], b = document.querySelector('#ed .edink image');
    return !!b && e.r === 90;
  }));

  // cut on page 1: the spot goes white, and the first paste lands back in place
  await page.keyboard.press('PageUp'); await W(page, 400);
  await page.keyboard.press('m');
  await drag(page, [0.18, 0.18], [0.3, 0.32]);
  await page.locator('#ed .edopts [data-a="ed-cut"]').click();
  ok('Cut copies the part', await until(page, id => window.__thumbthumb.clip && window.__thumbthumb.clip.pic !== id, clip.pic));
  m = await marks(page, 0);
  const wr = m.find(x => x.t === 'wr');
  ok('and whites out the spot it came from', m.length === 3 && !!wr && Math.abs(wr.w - 120) < 4, m.map(x => x.t));
  await page.locator('#ed .edundo [data-a="ed-paste"]').click(); await W(page, 300);
  m = await marks(page, 0);
  const pc = m.find(x => x.t === 'img');
  ok('pasting a cut on the same page puts it back in place', !!pc && Math.abs(pc.x - wr.x) < 1 && Math.abs(pc.y - wr.y) < 1);
  await page.locator('#ed .edtool[data-v="sel"]').click(); await W(page, 60);
  await page.locator('#ed .edundo [data-a="ed-paste"]').click(); await W(page, 300);
  const pcs = (await marks(page, 0)).filter(x => x.t === 'img');
  ok('the next paste lands a little down and over, so it shows', pcs.length === 2 && pcs[1].x > pcs[0].x + 30);
  await page.keyboard.press('Control+z'); await W(page, 100);

  // point lasso: tap points, tap the first one to close, Delete whites it out
  await page.keyboard.press('Shift+M');
  const pts = [[0.55, 0.6], [0.85, 0.62], [0.8, 0.85], [0.6, 0.9]];
  for (const [x, y] of pts) { const q = await at(page, x, y); await page.mouse.click(q.x, q.y); await W(page, 60); }
  ok('tapping points draws an open shape', await page.locator('#ed .edopts [data-a="ed-close-lasso"]').count() === 1 && await page.locator('#ed .edink polyline.ants').count() === 1);
  { const q = await at(page, ...pts[0]); await page.mouse.click(q.x, q.y); await W(page, 100); }
  ok('tapping the first point closes it', await page.locator('#ed .edundo [data-a="ed-copy"]:not([disabled])').count() === 1 && await page.locator('#ed .edink polygon.ants').count() === 1);
  const n0 = (await marks(page, 0)).length;
  await page.keyboard.press('Delete'); await W(page, 150);
  m = await marks(page, 0);
  const wp = m[m.length - 1];
  ok('Delete whites out the lasso shape', m.length === n0 + 1 && wp.t === 'wpoly' && wp.p.length === 8, wp && wp.t);
  // a free-drawn lasso closes on its own when it ends near its start
  await page.keyboard.press('Shift+M');
  { const c = await at(page, 0.5, 0.5), r = 90; await page.mouse.move(c.x + r, c.y); await page.mouse.down();
    for (let i = 1; i <= 24; i++) { const a = i / 24 * Math.PI * 2 * 0.97; await page.mouse.move(c.x + r * Math.cos(a), c.y + r * Math.sin(a)); }
    await page.mouse.up(); await W(page, 120); }
  ok('a free-drawn loop closes by itself', await page.locator('#ed .edundo [data-a="ed-copy"]:not([disabled])').count() === 1);
  await page.keyboard.press('Escape'); await W(page, 100);
  ok('Escape clears the selection and keeps the editor open', await page.locator('#ed .edink .ants').count() === 0 && await page.locator('#ed').isVisible());

  // versions in the editor
  await pickDo(page, '#ed .edtop', 'pick-new', 'new');
  let it0 = (await items(page))[0];
  ok('the editor can make a new version as a copy', it0.vn === 'Version 2' && it0.vers.length === 1 && it0.ed.length === it0.vers[0].ed.length);
  ok('on an iPad the button says which version', (await page.locator('#ed .edtop .verpick .pkname').textContent()).startsWith('Version 2'));
  await page.keyboard.press('p'); await drag(page, [0.6, 0.2], [0.8, 0.25]);
  it0 = (await items(page))[0];
  await pickDo(page, '#ed .edtop', 'pick-show', it0.vers[0].id);
  const it1 = (await items(page))[0];
  ok('switching versions in the editor swaps the drawing', it1.vn === 'Version 1' && it1.ed.length === it0.ed.length - 1 && it1.vers[0].ed.length === it0.ed.length);

  // pictures in use stay, and the project file carries the pieces
  const unused = await page.evaluate(() => window.__thumbthumb.unusedPics());
  ok('pieces in use, in other versions, or waiting to paste are never cleared out', unused.length === 0, unused);
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 500);
  await page.keyboard.press('Escape'); await W(page);
  ok('the board shows the pasted piece on its tile', await page.locator('#board .tile.story[data-k="1"] svg.ink image').count() === 1);
  const dl = page.waitForEvent('download');
  await openSet(page);
  await page.locator('#set [data-a="file-save"]').click();
  const file = await (await dl).path();
  fileJSON = JSON.parse(fs.readFileSync(file, 'utf8'));
  const ids = (fileJSON.pics || []).map(x => x.id);
  ok('the project file carries the pasted pieces', ids.length === 2 && ids.every(id => /^pc/.test(id)) && fileJSON.pics.every(x => x.full.startsWith('data:image/png')), ids);
  await page.screenshot({ path: '/tmp/tt31/ipad-board-pieces.png' });
  await ctx.close();
}

// ================= the file opens on another device =================
{
  const { ctx, page } = await context({ viewport: { width: 1100, height: 820 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  fs.writeFileSync('/tmp/tt31/pieces.json', JSON.stringify(fileJSON));
  await openSet(page);
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#set [data-a="file-open"]').click()]);
  await chooser.setFiles('/tmp/tt31/pieces.json');
  ok('opening the file brings the pieces along', await until(page, () => { const it = window.__thumbthumb.board.items[1]; return it && it.ed && it.ed.some(e => e.t === 'img'); }, null, 6000));
  await W(page, 600);
  const keys = await page.evaluate(() => window.__thumbthumb.picKeys());
  ok('they land in this device\'s pictures', fileJSON.pics.every(x => keys.includes(x.id)));
  ok('and show on the tile', await until(page, () => !!document.querySelector('#board .tile.story[data-k="1"] svg.ink image')));
  ok('the toast only counts real pictures', !/\d+ pictures?/.test(await page.locator('#toast').textContent()));
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  const cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: i })) });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').tap(); await W(page);
  await tab(page, 'art', true);
  await page.locator('#bar [data-a="draw"]').tap(); await W(page, 500);
  const bar = await page.locator('#ed .edbar').boundingBox();
  const vh = page.viewportSize().height;
  ok('on a phone the tools stay at the bottom', Math.abs(bar.y + bar.height - vh) < 2 && bar.width > 380, { bar, vh });
  const vp = await page.locator('#ed .edtop .verpick').boundingBox(), title = await page.locator('#ed .edtitle').boundingBox();
  ok('the version menu shrinks to an icon, and the page name fits', vp.width <= 46 && title.width >= 40, { vp: vp.width, title: title.width });
  // a finger drags out a box
  const a = await at(page, 0.2, 0.2), b = await at(page, 0.6, 0.4);
  await page.locator('#ed .edtool[data-v="sel"]').tap(); await W(page, 80);
  await touch('touchStart', [a]); for (let i = 1; i <= 8; i++) { await touch('touchMove', [{ x: a.x + (b.x - a.x) * i / 8, y: a.y + (b.y - a.y) * i / 8 }]); await W(page, 16); }
  await touch('touchEnd', []); await W(page, 150);
  ok('a finger drags out a box select', await page.locator('#ed .edopts [data-a="ed-copy"]').count() === 1);
  await page.locator('#ed .edopts [data-a="ed-whiteout"]').tap(); await W(page, 150);
  ok('White it out works from the button', (await marks(page, 0)).some(x => x.t === 'wr'));
  await page.screenshot({ path: '/tmp/tt31/phone-select.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
