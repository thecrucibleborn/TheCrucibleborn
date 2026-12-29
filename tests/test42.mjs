// ThumbThumb, round four: Big moment is gone (old ones become pages that want a left-hand page, in ThumbThumb and in the
// tracker's page card), one page count in the status line with Off the board only when something's there, What the
// signs mean at the end of the status line instead of Key in the header, a dot on Send for pages with changes the
// tracker doesn't have, a sync dot on Settings, and holding a button on a touch screen to see what it does, in both
// apps. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color) => ({ id, name, icon, color, on: true, custom: false, panel: false });
const pg = (id, big) => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {}, big: !!big });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 8, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c')],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1), i === 1)) }] }], log: [], lastBackup: 0 };
async function context(dev, extra) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block', hasTouch: true });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, x]) => { if (location.protocol !== 'http:') return; if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); Object.entries(x || {}).forEach(([a, b]) => localStorage.setItem(a, b)); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data), extra || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const Bd = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
async function hold(page, sel, ms) {
  const b = await page.locator(sel).first().boundingBox(), cdp = await page.context().newCDPSession(page);
  const pt = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] });
  await W(page, ms);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await W(page, 150);
}

{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const b = await Bd(page);
  ok("the tracker's old big moment became a page that wants a left-hand page", b.items[1].want === 'l' && b.bigMoved === 1 && b.items.every(i => i.big === undefined));
  ok('no burst on any page', await page.locator('#board .tile .star').count() === 0);
  const status = (await page.locator('.status').textContent()).replace(/\s+/g, ' ').trim();
  ok('one page count, and no Off the board with nothing off it', /^8 pages/.test(status) && !/off the board/.test(status) && !/in the tracker/.test(status), status);
  ok('What the signs mean ends the status line, and Key left the header', await page.locator('.status .keychip').isVisible() && await page.locator('#hdr [data-a="key-toggle"]').count() === 0);
  await page.locator('.status .keychip').click(); await W(page, 300);
  ok('it opens the key, which explains the ! without big moments', await page.locator('#key').isVisible() && /reveal, right for a cliffhanger/.test(await page.locator('#key').textContent()) && !/big moment/i.test(await page.locator('#key').textContent()));
  await page.locator('#key [data-a="key-toggle"]').click(); await W(page, 300);
  // a page taken off the board shows the chip
  await page.evaluate(async () => { const B = window.__thumbthumb.board; const it = B.items.splice(7, 1)[0]; B.cut.push(it.ref); B.bin.unshift({ it, at: 7, t: Date.now() }); await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 900);
  const st2 = (await page.locator('.status').textContent()).replace(/\s+/g, ' ');
  ok('when the counts differ, the line says so, and Off the board shows', /7 pages · the tracker has 8/.test(st2) && /1 off the board/.test(st2), st2);
  ok('Send counts the pages with changes the tracker does not have', /^\d+$/.test((await page.locator('#hdr .sendbtn .sdot').textContent()).trim()) && /changes the tracker doesn't have yet/.test(await page.locator('#hdr .sendbtn .sdot').getAttribute('title')));
  ok('with sync off, Settings has no dot', await page.locator('#hdr .setbtn .syncdot').count() === 0);
  // the Marks tab: no Big moment, the side explains reveals and cliffhangers
  await page.locator(`#board .tile.story[data-id="${b.items[1].id}"]`).click(); await W(page, 300);
  await page.locator('#bar [data-a="bartab"][data-v="outlines"]').click(); await W(page, 200);
  ok('the Marks tab has no Big moment, and Side says what each side suits', await page.locator('#bar [data-a="big-toggle"]').count() === 0 && /reveal/.test(await page.locator('#bar .mside .mrow .mlab').last().getAttribute('title')));
  // Settings has no big moment switch
  await page.locator('#hdr [data-a="set-open"]').click(); await W(page, 300);
  ok('Settings has no big moment switch', await page.locator('#set [data-a="show-big"]').count() === 0 && !/Big moments/.test(await page.locator('#set').textContent()));
  await page.locator('#set [data-a="set-close"]').click(); await W(page);
  // hold to explain
  await hold(page, '#hdr [data-a="flip-open"]', 700);
  ok('holding a button shows what it does', await page.locator('.holdtip').isVisible() && /Flip through the issue/.test(await page.locator('.holdtip').textContent()));
  ok("and letting go doesn't press it", await page.locator('#flip').isHidden());
  await W(page, 2700);
  ok('the explanation goes away by itself', await page.locator('.holdtip').count() === 0);
  await hold(page, '#hdr [data-a="flip-open"]', 120);
  ok('a quick tap still presses the button', await page.locator('#flip').isVisible() && await page.locator('.holdtip').count() === 0);
  await page.keyboard.press('Escape'); await W(page, 300);
  await ctx.close();
}
// Sketch & Edit: picked things come to the front, front and back with a shape, Deselect at the bottom middle, Layers fold,
// Make it a spread by the version, and the mark says Marked as. Plus a bigger Sketch & Edit button in the bar.
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async () => { const B = window.__thumbthumb.board, it = B.items[2]; it.st = 'fix'; it.ed = [0, 1, 2].map(i => ({ id: 'm' + i, t: 'pen', c: '#000', s: 14, p: [150 + i * 250, 300, 250 + i * 250, 500, 300 + i * 250, 320] })); await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 900);
  await page.locator(`#board .tile.story[data-id="${(await Bd(page)).items[2].id}"]`).click(); await W(page, 300);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 200);
  const big = await page.locator('#bar [data-a="draw"]').boundingBox(), small = await page.locator('#bar [data-a="new-pic"], #bar [data-a="pic-add"], #bar .act:not(.draw)').first().boundingBox();
  ok("the bar's Sketch & Edit button is the biggest one", big.height > small.height + 6 && big.width > small.width, { big, small });
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 900);
  ok('the mark says Marked as', /^Marked as: Needs work$/.test((await page.locator('#ed .edtop .edmark > span').first().textContent()).trim()));
  // Since phase 14 (row 146) it sits on its own, centered between Rearrange and Keys.
  ok('Make it a spread sits up top, between Rearrange and Keys', await page.locator('#ed .edtop [data-a="ed-rr"] + .edgap + [data-a="ed-spread"] + .edgap + [data-a="ed-keys"]').count() === 1);
  const at = (x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
  const marks = () => page.evaluate(() => (window.__thumbthumb.board.items.find(i => i.id === window.__thumbthumb.ed.id).ed || []).map(m => m.id).join(','));
  await page.locator('#ed [data-a="ed-tool"][data-v="move"]').click(); await W(page);
  const a = await at(150, 300); await page.mouse.click(a.x, a.y); await W(page, 200);
  ok('picking a mark brings it to the front', await marks() === 'm1,m2,m0');
  // Since round six Deselect sits in the bottom left corner of the page area, clear of the zoom buttons.
  ok('Deselect shows in the bottom left of the page area while something is picked', await page.locator('#ed .eddesel').isVisible() && await (async () => { const b = await page.locator('#ed .eddesel').boundingBox(), st = await page.locator('#edstage').boundingBox(), z = await page.locator('#ed .edzoom').boundingBox(); return b.x - st.x < 20 && st.y + st.height - (b.y + b.height) < 20 && b.x + b.width < z.x; })());
  await page.locator('#ed [data-a="ed-undo"]').click(); await W(page, 200);
  ok('Undo puts the order back', await marks() === 'm0,m1,m2');
  await page.locator('#ed .eddesel').click(); await W(page, 200);
  ok('Deselect lets go, and hides itself', await page.evaluate(() => !window.__thumbthumb.ed.sel) && await page.locator('#ed .eddesel').isHidden());
  // a box around the first two strokes
  await page.locator('#ed [data-a="ed-tool"][data-v="sel"]').click(); await W(page);
  const b0 = await at(100, 250), b1 = await at(580, 560);
  await page.mouse.move(b0.x, b0.y); await page.mouse.down(); await page.mouse.move(b1.x, b1.y, { steps: 6 }); await page.mouse.up(); await W(page, 400);
  ok('a shape around marks brings them to the front, in their own order', await marks() === 'm2,m0,m1');
  ok('the shape has To the front and To the back, and no Let go button in the list', await page.locator('#ed .edright [data-a="ed-front"]').isVisible() && await page.locator('#ed .edright [data-a="ed-back"]').isVisible() && !/Let go of the shape/.test(await page.locator('#ed .edright').textContent()));
  await page.locator('#ed .edright [data-a="ed-back"]').click(); await W(page, 200);
  ok('To the back sends everything in the shape behind', await marks() === 'm0,m1,m2');
  await page.locator('#ed [data-a="ed-tool"][data-v="move"]').click(); await W(page);
  ok('the Move tool keeps the shape, with front and back still there', await page.locator('#ed .edright [data-a="ed-front"]').isVisible() && await page.locator('#ed .eddesel').isVisible());
  await page.locator('#ed .edright [data-a="ed-front"]').click(); await W(page, 200);
  ok('To the front works while moving', await marks() === 'm2,m0,m1');
  // Layers fold up, and stay folded
  await page.locator('#ed [data-a="ed-layfold"]').click(); await W(page, 200);
  ok('Layers fold up', await page.locator('#ed .edlaylist').isHidden() && await page.locator('#ed [data-a="ed-layfold"]').getAttribute('aria-expanded') === 'false');
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 400);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 800);
  ok('and stay folded next time', await page.locator('#ed .edlaylist').isHidden());
  await page.locator('#ed [data-a="ed-layfold"]').click(); await W(page, 200);
  ok('and open again', await page.locator('#ed .edlaylist li').count() === 6);
  await ctx.close();
}
// sync dot
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 }, { [KEY + '-github-key']: 'github_pat_' + 'C'.repeat(70), 'thumbthumb-sync': '1' });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(() => window.__thumbthumb.syncNow()); await W(page, 300);
  ok('with sync on and something wrong, Settings shows a pink dot that says why', /need/.test(await page.locator('#hdr .setbtn .syncdot').getAttribute('class')) && /^[A-Z].{15,}\.$/.test(await page.locator('#hdr .setbtn .syncdot').getAttribute('title')), await page.locator('#hdr .setbtn .syncdot').getAttribute('title'));
  await ctx.close();
}
// the tracker: no Big moment switch, and holding a button explains it
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('.pg[data-p="1"]').click(); await W(page, 400);
  const sheet = await page.locator('#sheet').textContent();
  ok("the tracker's page card has no Big moment switch and points to ThumbThumb for sides", !/Big moment/.test(sheet) && await page.locator('#sheet [data-a="big-toggle"]').count() === 0 && /ThumbThumb's Marks tab/.test(sheet));
  ok('the tracker has the same hold-to-explain', await page.evaluate(() => [...document.scripts].some(sc => sc.textContent.includes("bubble.className = 'holdtip'"))));
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
