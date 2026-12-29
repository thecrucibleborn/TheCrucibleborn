// Phase 9 part B: keys. Sketch & Edit's top bar has a Keys button that lists every key with what it does. Pressing a
// tool's key again switches to its other kind (W, T and M). And each key is checked against what it really does: the
// tools, undo and redo, delete, sizes and pages. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const OUT = process.env.SHOTS || '/tmp/';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#ffe55c', on: true, custom: false, panel: false }],
    issues: [{ id: 'iss1', n: 1, pages: 6, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 6 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1, serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
const seed = await ctx.newPage();
await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
await seed.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); }, [KEY, JSON.stringify(data)]);
await seed.close();
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
const W = ms => page.waitForTimeout(ms || 150);
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(900);
await page.locator('#board .tile.story[data-k="0"]').click(); await W(250);
await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(200);
await page.locator('#bar [data-a="draw"]').click(); await W(700);
const tool = () => page.evaluate(() => window.__thumbthumb.ed.tool);
const press = async k => { await page.keyboard.press(k); await W(120); };
// the Keys button and its list
const btn = page.locator('#ed .edtop [data-a="ed-keys"]');
ok('Sketch & Edit has a Keys button up top that explains itself', await btn.isVisible() && /every key you can press/.test(await btn.getAttribute('title')));
await btn.click(); await W(250);
const sheet = await page.evaluate(() => ({ heads: [...document.querySelectorAll('#ed .edsheet .kgrid h4')].map(h => h.textContent), rows: [...document.querySelectorAll('#ed .edsheet .kgrid li')].map(li => ({ name: li.querySelector('.kn b').textContent, say: li.querySelector('.kn small').textContent, keys: li.querySelector('.kk2').textContent })) }));
ok('it lists the keys in three groups', sheet.heads.join('|') === 'Tools|Changes|Size, zoom and pages', sheet.heads);
ok('every key is there with what it does', sheet.rows.length === 30 && sheet.rows.every(r => r.say.length > 12), sheet.rows.filter(r => r.say.length <= 12));
const row = n => sheet.rows.find(r => r.name === n) || {};
ok('with the keys this device uses', row('Pen').keys === 'P or B' && row('Whiteout brush').keys === 'W' && row('Undo').keys === 'Ctrl + Z' && row('Move around').keys === 'Hold Space', [row('Pen'), row('Undo')]);
ok('the tools with two kinds say which key switches', /or press W again for the white box\.$/.test(row('Whiteout brush').say) && /or press T again for a balloon\.$/.test(row('Text box').say) && /or press M again for the point lasso\.$/.test(row('Box select').say), [row('Whiteout brush').say, row('Text box').say]);
await page.screenshot({ path: OUT + 't63-keys.png' });
await press('Escape');
ok('Escape closes the list and stays in Sketch & Edit', await page.locator('#ed .edsheet').isHidden() && await page.locator('#ed').isVisible());
// a tool's key again switches its kind
const seq = async (k, n) => { const out = []; for (let i = 0; i < n; i++) { await press(k); out.push(await tool()); } return out.join(','); };
ok('W, W, W: the whiteout brush, the white box, the brush again', (await seq('w', 3)) === 'wb,wr,wb');
ok('T, T, T: a text box, a balloon, a text box again', (await seq('t', 3)) === 'text,balloon,text');
ok('M, M, M: box select, the point lasso, box select again', (await seq('m', 3)) === 'sel,lasso,sel');
ok('Shift + W still goes straight to the white box', (await press('p'), await press('Shift+W'), await tool()) === 'wr');
// the rest of the tools
const each = [['p', 'pen'], ['b', 'pen'], ['e', 'eraser'], ['u', 'box'], ['l', 'line'], ['o', 'move'], ['v', 'move'], ['h', 'hand']];
const got = [];
for (const [k, t] of each) { await press(k); got.push([k, await tool(), t]); }
ok('every tool key picks its tool', got.every(([, a, b]) => a === b), got.filter(([, a, b]) => a !== b));
// sizes
await press('p');
const size0 = await page.evaluate(() => window.__thumbthumb.ed.sizes.pen);
await press(']'); const size1 = await page.evaluate(() => window.__thumbthumb.ed.sizes.pen);
await press('['); await press('['); const size2 = await page.evaluate(() => window.__thumbthumb.ed.sizes.pen);
ok('] makes the pen bigger and [ smaller', size1 === size0 + 1 && size2 === size0 - 1, [size0, size1, size2]);
// undo, redo and delete, on a real stroke
const draw = () => page.evaluate(() => {
  const r = document.querySelector('#edstage .edpage').getBoundingClientRect(), st = document.querySelector('#edstage');
  const ev = (type, fx, fy) => st.dispatchEvent(new PointerEvent(type, { pointerId: 7, pointerType: 'mouse', clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, bubbles: true, cancelable: true, isPrimary: true, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1 }));
  ev('pointerdown', 0.3, 0.3); for (let i = 1; i <= 8; i++) ev('pointermove', 0.3 + i * 0.03, 0.3 + i * 0.02); ev('pointerup', 0.54, 0.46);
});
const n = () => page.evaluate(() => (window.__thumbthumb.board.items[0].ed || []).length);
await draw(); await W(200);
const n1 = await n();
await press('Control+z'); const n2 = await n();
await press('Control+Shift+z'); const n3 = await n();
await press('Control+z'); await press('Control+y'); const n4 = await n();
ok('Ctrl + Z takes the stroke back, and Ctrl + Shift + Z or Ctrl + Y puts it back', n1 === 1 && n2 === 0 && n3 === 1 && n4 === 1, [n1, n2, n3, n4]);
await press('o');
await page.evaluate(() => {
  const r = document.querySelector('#edstage .edpage').getBoundingClientRect(), st = document.querySelector('#edstage');
  const ev = (type, fx, fy) => st.dispatchEvent(new PointerEvent(type, { pointerId: 8, pointerType: 'mouse', clientX: r.left + r.width * fx, clientY: r.top + r.height * fy, bubbles: true, cancelable: true, isPrimary: true, button: 0, buttons: type === 'pointerup' ? 0 : 1 }));
  ev('pointerdown', 0.42, 0.38); ev('pointerup', 0.42, 0.38);
});
await W(200);
const picked = await page.evaluate(() => !!window.__thumbthumb.ed.sel);
await press('Delete');
ok('Move picks the stroke, and Delete takes it off', picked && (await n()) === 0, picked);
// pages
const id0 = await page.evaluate(() => window.__thumbthumb.ed.id);
await press('PageDown'); const id1 = await page.evaluate(() => window.__thumbthumb.ed.id);
await press('PageUp'); const id2 = await page.evaluate(() => window.__thumbthumb.ed.id);
await press('Alt+ArrowRight'); const id3 = await page.evaluate(() => window.__thumbthumb.ed.id);
ok('Page Down and Alt + Right go to the next page, Page Up comes back', id1 !== id0 && id2 === id0 && id3 === id1, [id0, id1, id2, id3]);
// the Key and Settings say what each key does too
await press('Escape'); await W(300);
if (await page.locator('#ed').isVisible()) { await press('Escape'); await W(300); }
await page.locator('.status .keychip').click(); await W(300);
const keyTips = await page.evaluate(() => [...document.querySelectorAll('#key .keykeys li[title]')].map(li => li.title));
ok('the Key says what each Sketch & Edit key does when you hover or hold it', keyTips.length === 27 && keyTips.every(t => t.length > 12), keyTips.length);
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
