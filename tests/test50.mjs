// Round six, phase 2D: Sketch & Edit's keys in one list that starts like Clip Studio Paint's with P for the pen,
// changeable in Settings on each device, listed in the Key, and named in every explanation. Makes its own data.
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
const SEED = [{ id: 'm1', t: 'text', x: 550, y: 250, w: 300, h: 180, v: 'Hold still!', b: 1 }];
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
const tool = page => page.evaluate(() => window.__thumbthumb.ed.tool);
const row = (page, name) => page.locator('#set .keyrows li', { has: page.locator('.kname', { hasText: new RegExp(`^${name}$`) }) });
const chips = async (page, name) => (await row(page, name).locator('.kk').allTextContents());
const note = page => page.locator('#set .keynote').textContent();
async function openSet(page) { await page.locator('[data-a="set-open"]').click(); await W(page, 450); }
// The list of keys keeps itself open or folded while the app is open, so this only opens it when it's folded.
async function openKeys(page) { if (!(await page.locator('#set .keyset details[open]').count())) { await page.locator('#set [data-a="keys-fold"]').click(); await W(page, 150); } }
async function openEd(page) {
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
}
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);

// ================= the iPad held sideways, with a keyboard =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  await openSet(page);
  const card = page.locator('#set .keyset');
  ok('Settings has Keys in Sketch & Edit', await card.count() === 1 && /Clip Studio Paint/.test(await card.textContent()) && /P for the pen/.test(await card.textContent()));
  ok('the list starts folded', !(await page.locator('#set .keyset details').getAttribute('open') !== null));
  await page.locator('#set [data-a="keys-fold"]').click(); await W(page, 150);
  ok('Every key opens the list, one row for each thing', await page.locator('#set .keyset details[open]').count() === 1 && await page.locator('#set .keyrows li').count() === 27);
  ok('the pen starts on P and B, and Undo on Cmd + Z', JSON.stringify(await chips(page, 'Pen')) === '["P","B"]' && JSON.stringify(await chips(page, 'Undo')) === '["Cmd + Z"]' && JSON.stringify(await chips(page, 'Redo')) === '["Cmd + Shift + Z","Cmd + Y"]');
  ok('Duplicate starts with no key', /No key/.test(await row(page, 'Duplicate').textContent()));
  ok('every button explains itself', await page.evaluate(() => [...document.querySelectorAll('#set .keyset button')].every(b => (b.title || '').length > 25)));
  // tap the pen's P and press Q
  await row(page, 'Pen').locator('[data-a="key-set"][data-k="P"]').click(); await W(page, 150);
  ok('tapping a key waits for the new one', /Press the new key now/.test(await row(page, 'Pen').textContent()) && await row(page, 'Pen').locator('[data-a="key-stop"]').count() === 1);
  await page.keyboard.press('q'); await W(page, 200);
  ok('pressing Q puts Q where P was, and B stays', JSON.stringify(await chips(page, 'Pen')) === '["Q","B"]' && /Pen is Q or B now/.test(await note(page)), await note(page));
  ok('and the change stays on this device', JSON.parse(await page.evaluate(() => localStorage.getItem('thumbthumb-keys'))).pen[0] === 'Q');
  ok('the note sits with the row it is about', await row(page, 'Pen').locator('.keynote').count() === 1);
  // the eraser takes Q from the pen
  await row(page, 'Eraser').locator('[data-a="key-set"][data-k="E"]').click(); await W(page, 150);
  await page.keyboard.press('q'); await W(page, 200);
  ok('giving Q to the eraser takes it off the pen, and says so', JSON.stringify(await chips(page, 'Eraser')) === '["Q"]' && JSON.stringify(await chips(page, 'Pen')) === '["B"]' && /Q was Pen's, so Pen has B now/.test(await note(page)), await note(page));
  await row(page, 'Pen').locator('[data-a="key-set"][data-k="B"]').click(); await W(page, 150);
  await page.keyboard.press('p'); await W(page, 200);
  await row(page, 'Pen').locator('[data-a="key-add"]').click(); await W(page, 150);
  ok('the + waits for one more key', /Press the key you want now/.test(await row(page, 'Pen').textContent()));
  await page.keyboard.press('Shift+P'); await W(page, 200);
  ok('it keeps P and adds Shift + P', JSON.stringify(await chips(page, 'Pen')) === '["P","Shift + P"]');
  // take V off Move
  await row(page, 'Move').locator('[data-a="key-del"][data-k="V"]').click(); await W(page, 150);
  ok('the little x takes a key off', JSON.stringify(await chips(page, 'Move')) === '["O"]' && /V is off Move/.test(await note(page)));
  // keys that stay as they are
  await row(page, 'Hand').locator('[data-a="key-set"][data-k="H"]').click(); await W(page, 150);
  await page.keyboard.press('Enter'); await W(page, 150);
  ok('Enter stays as it is, and Change keeps waiting', /Enter stays as it is/.test(await note(page)) && /Press the new key now/.test(await row(page, 'Hand').textContent()));
  await page.keyboard.press('Escape'); await W(page, 150);
  ok('Escape stops waiting and keeps the old key, with Settings still open', JSON.stringify(await chips(page, 'Hand')) === '["H"]' && await page.locator('#set .keyset').count() === 1);
  // a key with Cmd for Duplicate
  await row(page, 'Duplicate').locator('[data-a="key-add"]').click(); await W(page, 150);
  await page.keyboard.press('Meta+j'); await W(page, 200);
  ok('Duplicate can get Cmd + J', JSON.stringify(await chips(page, 'Duplicate')) === '["Cmd + J"]');
  await page.screenshot({ path: '/tmp/tt50/ipad-settings-keys.png' });
  await page.locator('#set [data-a="set-close"]').click(); await W(page, 300);

  // the Key lists them
  await page.locator('.status [data-a="key-toggle"]').click(); await W(page, 300);
  const kk = page.locator('.keycard .keykeys');
  ok('the Key has Keyboard keys, folded', await kk.count() === 1 && await kk.getAttribute('open') === null);
  await kk.locator('summary').click(); await W(page, 150);
  const pairs = await page.evaluate(() => [...document.querySelectorAll('.keycard .kkeys')].map(ul => Object.fromEntries([...ul.querySelectorAll('li')].map(li => [li.querySelector('span').textContent, li.querySelector('b').textContent]))));
  ok("the Key lists Sketch & Edit's keys as they are now", pairs[0].Eraser === 'Q' && pairs[0].Pen === 'P or Shift + P' && pairs[0].Duplicate === 'Cmd + J' && pairs[0].Move === 'O' && pairs[0].Undo === 'Cmd + Z', pairs[0]);
  ok("and the board's own keys", pairs[1].Undo === 'Cmd + Z' && pairs[1]['Move the picked page'] === 'Shift + Right arrow or Shift + Left arrow' && /Change these keys in Settings/.test(await kk.textContent()), pairs[1]);
  await page.locator('.status [data-a="key-toggle"]').click(); await W(page, 200);

  // Sketch & Edit goes by them
  await openEd(page);
  const et = await page.locator('#ed [data-a="ed-tool"][data-v="eraser"]').getAttribute('title'), pt = await page.locator('#ed [data-a="ed-tool"][data-v="pen"]').getAttribute('title');
  ok('the tools name their keys as they are now', /^Eraser \(Q\):/.test(et) && /^Pen \(P\):/.test(pt), [et, pt]);
  ok('so do Undo and Copy', /^Undo \(Cmd \+ Z\)/.test(await page.locator('#ed .edundo [data-a="ed-undo"]').getAttribute('title')) && /^Copy \(Cmd \+ C\)/.test(await page.locator('#ed .edundo [data-a="ed-copy"]').getAttribute('title')));
  await page.keyboard.press('q'); await W(page, 100);
  ok('Q picks the eraser', await tool(page) === 'eraser');
  await page.keyboard.press('e'); await W(page, 100);
  ok('E does nothing now', await tool(page) === 'eraser');
  await page.keyboard.press('Shift+P'); await W(page, 100);
  ok('Shift + P picks the pen', await tool(page) === 'pen');
  await page.keyboard.press('v'); await W(page, 100);
  ok('V no longer picks Move', await tool(page) === 'pen');
  await page.keyboard.press('o'); await W(page, 100);
  ok('O still does', await tool(page) === 'move');
  { const q = await atU(page, 700, 340); await page.mouse.click(q.x, q.y); await W(page, 150); }
  ok('Duplicate names its key', /^Duplicate \(Cmd \+ J\)/.test(await page.locator('#ed [data-a="ed-dup"]').getAttribute('title')));
  await page.keyboard.press('Meta+j'); await W(page, 200);
  let m = await page.evaluate(() => window.__thumbthumb.board.items[0].ed.length);
  ok('Cmd + J duplicates the picked balloon', m === 2);
  await page.keyboard.press('Delete'); await W(page, 150);
  ok('Delete still deletes what is picked', await page.evaluate(() => window.__thumbthumb.board.items[0].ed.length) === 1);
  await page.keyboard.press('Meta+z'); await W(page, 150);
  ok('Cmd + Z still undoes', await page.evaluate(() => window.__thumbthumb.board.items[0].ed.length) === 2);
  await page.keyboard.press('p'); await W(page, 100);
  const s0 = await page.evaluate(() => window.__thumbthumb.ed.sizes.pen);
  await page.keyboard.press(']'); await W(page, 100);
  ok('] still makes the pen bigger', await page.evaluate(() => window.__thumbthumb.ed.sizes.pen) === Math.min(2, s0 + 1));
  await page.keyboard.press('PageDown'); await W(page, 400);
  ok('Page Down still goes to the next page', /Page 2/.test(await page.locator('#ed .edtitle').textContent()));
  await page.keyboard.press('Meta+Shift+Equal'); await W(page, 100);
  await page.keyboard.press('Escape'); await W(page, 300);
  ok('Escape still closes Sketch & Edit with nothing picked', await page.locator('#ed').isHidden());

  // put back the starting keys
  await openSet(page);
  await openKeys(page);
  await page.locator('#set [data-a="key-reset"]').click(); await W(page, 200);
  ok('Put back the starting keys does that', JSON.stringify(await chips(page, 'Pen')) === '["P","B"]' && JSON.stringify(await chips(page, 'Eraser')) === '["E"]' && await page.evaluate(() => localStorage.getItem('thumbthumb-keys')) === null);
  await page.locator('#set [data-a="set-close"]').click(); await W(page, 300);
  await openEd(page);
  await page.keyboard.press('Shift+W'); await W(page, 100);
  ok('Shift + W picks the white box again', await tool(page) === 'wr');
  await page.keyboard.press('e'); await W(page, 100);
  ok('and E the eraser', await tool(page) === 'eraser');
  await ctx.close();
}

// ================= a computer that isn't a Mac =================
{
  const { ctx, page } = await context({ viewport: { width: 1280, height: 800 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await openEd(page);
  ok('off a Mac the keys say Ctrl', /^Undo \(Ctrl \+ Z\)/.test(await page.locator('#ed .edundo [data-a="ed-undo"]').getAttribute('title')) && /Ctrl \+ =/.test(await page.locator('#ed [data-a="ed-zin"]').getAttribute('title')));
  await page.keyboard.press('Control+Shift+z'); await W(page, 100);
  await page.keyboard.press('Escape'); await W(page, 300);
  await openSet(page);
  await openKeys(page);
  ok('and so does the list in Settings', JSON.stringify(await chips(page, 'Undo')) === '["Ctrl + Z"]');
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
