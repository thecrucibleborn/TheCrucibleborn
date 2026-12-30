// ThumbThumb phase 2: pictures. A PDF and PNGs go onto the pages in order or as new pages, they stay in this
// browser's storage, crops apply to every single page or one page, and the project file can carry the pictures.
// Makes its own PDF and pictures, so it needs no private files.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const DIR = '/tmp/tt31';
fs.mkdirSync(DIR, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

// ---- made-up files: a 6-page PDF the shape of a page with bleed, a tall PNG, a wide PNG and two more tall ones ----
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const pages = [1, 2, 3, 4, 5, 6].map(n => `<section style="width:6.875in;height:10.5in;display:grid;place-items:center;break-after:page;background:hsl(${n * 50},80%,85%)"><b style="font:900 200px sans-serif">${n}</b></section>`).join('');
  await page.setContent(`<html><body style="margin:0">${pages}</body></html>`);
  await page.pdf({ path: DIR + '/thumbs.pdf', width: '6.875in', height: '10.5in', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  const png = async (name, w, h, label, color) => {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;display:grid;place-items:center;background:${color}"><b style="font:900 ${Math.round(h / 3)}px sans-serif">${label}</b></body></html>`);
    await page.screenshot({ path: `${DIR}/${name}`, type: name.endsWith('.jpg') ? 'jpeg' : 'png' });
  };
  await png('extra-1.png', 500, 774, 'A', '#ffd6e8');
  await png('extra-2.png', 1000, 774, 'WIDE', '#d6f0ff');
  await png('half-1.jpg', 400, 619, 'L', '#e6ffd6');
  await png('half-2.jpg', 400, 619, 'R', '#fff2c4');
  await ctx.close();
}

const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o || {});
const data = {
  v: 19, updatedAt: Date.UTC(2026, 11, 6, 8, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{
    id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false), stage('pencils', 'Pencils', 'pencil', '#ffe55c', true)],
    issues: [{ id: 'iss1', n: 1, pages: 6, inserts: true, colors: { story: 'babyblue', insert: 'yellow', match: true },
      pg: [pg('g1', { d: { thumbs: true } }), pg('g2', { big: true }), pg('g3'), pg('g4'), pg('g5'), pg('g6')] }]
  }],
  log: [], lastBackup: 0
};
async function context(dev) {
  const ctx = await browser.newContext(Object.assign({ acceptDownloads: true }, dev));
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);
const tab = async (page, t, tap) => { const b = page.locator(`#bar [data-a="bartab"][data-v="${t}"]`); if (await b.count()) { await (tap ? b.tap() : b.click()); await page.waitForTimeout(120); } };
const openSet = async (page, tap) => { const b = page.locator('[data-a="set-open"]'); await (tap ? b.tap() : b.click()); await page.waitForTimeout(450); };
const closeSet = async page => { const b = page.locator('#set [data-a="set-close"]'); if (await b.count()) { await b.click(); await page.waitForTimeout(200); } };
const board = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const keys = page => page.evaluate(() => window.__thumbthumb.picKeys());
async function pick(page, files, button) {
  // 'menu' means the Pictures choice under Add at the top.
  if (button === 'menu') { await page.locator('#hdr [data-a="add-menu"]').click(); await page.waitForTimeout(150); button = '.addmenu [data-a="pics-add"]'; }
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator(button).first().click().then(() => (/pics-add/.test(button) ? page.locator('#imp [data-a="imp-pick"]').click() : null))]);
  await chooser.setFiles(files);
}
async function waitDone(page, n) {
  for (let i = 0; i < 120; i++) { if (await page.locator('#imp').isHidden()) break; await W(page, 250); }
  if (!(await page.locator('#imp').isHidden())) return false;
  // Phase 12: the crop opens as step 2 of Add page art. These checks skip it.
  for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await W(page, 100);
  if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(page, 250); }
  return true;
}

{
  const { ctx, page } = await context({ viewport: { width: 1200, height: 900 } });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  ok('a board with no pictures says how to add them', await page.locator('.card.hello [data-a="pics-add"]').count() === 1);
  await page.locator('#hdr [data-a="add-menu"]').click(); await W(page, 150);
  ok('Add at the top has Page art too', await page.locator('.addmenu [data-a="pics-add"]').count() === 1);
  await page.keyboard.press('Escape'); await W(page, 150);
  await pick(page, DIR + '/thumbs.pdf', '.card.hello [data-a="pics-add"]');
  await W(page, 1500);
  ok('the PDF opens and its pages get counted', (await page.locator('#imp .impline').textContent()).includes('thumbs.pdf · 6 pages'), await page.locator('#imp').textContent());
  ok('they go on the pages in order, from page 1, to start', await page.locator('#imp input[name="impmode"][value="on"]:checked').count() === 1 && (await page.locator('#imp select[data-f="imp-on"]').inputValue()) === '0');
  await page.locator('#imp [data-a="imp-go"]').click();
  ok('the import finishes', await waitDone(page));
  let b = await board(page);
  ok('each page gets its picture, in order', b.items.length === 6 && b.items.every(it => /^[\w]+-\d-s$/.test(it.pic || '')) && b.items.map(it => +it.pic.split('-')[1]).join() === '1,2,3,4,5,6');
  ok('the pictures are stored on this device', (await keys(page)).length === 6);
  await W(page, 400);
  ok('the tiles show them', await page.locator('#board .tile.story.hasart .art img').count() === 6 && (await page.locator('#board .tile.story .art img').first().getAttribute('src')).startsWith('blob:'));
  ok('the hello card goes away', await page.locator('.card.hello').count() === 0);
  await openSet(page);
  ok('and Settings says how many files of page art are here', (await page.locator('#set .fine', { hasText: 'files on this device' }).textContent()).startsWith('6 files on this device'));
  await closeSet(page);
  // The same file again reuses the pictures.
  await pick(page, DIR + '/thumbs.pdf', 'menu');
  await W(page, 1200);
  const t0 = Date.now();
  await page.locator('#imp [data-a="imp-go"]').click();
  await waitDone(page);
  ok('bringing in the same PDF again reuses what is stored', (await keys(page)).length === 6 && Date.now() - t0 < 4000);
  // Crop every single page. (The import picks the first page it used, so start from nothing picked.)
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await tab(page, 'art');
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 500);
  ok('Crop opens the picture with a box', await page.locator('#crop .cropstage img').count() === 1 && await page.locator('#crop .cropbox').count() === 1);
  const before = await page.locator('#crop .cropbox').boundingBox();
  await page.locator('#crop input[data-f="cropsize"]').fill('900'); await page.locator('#crop input[data-f="cropsize"]').dispatchEvent('input'); await W(page);
  const grip = await page.locator('#crop .cropbox').boundingBox();
  await page.mouse.move(grip.x + grip.width / 2, grip.y + grip.height / 2); await page.mouse.down();
  await page.mouse.move(grip.x + grip.width / 2 + 8, grip.y + grip.height / 2 + 6, { steps: 4 }); await page.mouse.up(); await W(page);
  const after = await page.locator('#crop .cropbox').boundingBox();
  ok('the slider sizes the box and dragging moves it', after.width < before.width && Math.abs(after.width / after.height - 0.6463) < 0.02, { before, after });
  ok('a page with no crop of its own starts on Every single page', await page.locator('#crop [data-a="crop-mode"][data-v="all"].on').count() === 1);
  await page.locator('#crop [data-a="crop-save"]').click(); await W(page, 400);
  b = await board(page);
  ok('Crop every single page sets the crop for all of them', !!b.crops.single && b.crops.single.w > 0.85 && b.crops.single.w < 0.95 && b.items.every(it => !it.crop));
  const st = await page.locator('#board .tile.story[data-k="3"] .art img').getAttribute('style');
  ok('and every tile shows it', /width:1\d\d\.\d+%/.test(st), st);
  // One page's own crop, then the whole picture on another
  await page.locator('#board .tile.story[data-k="1"]').click(); await W(page);
  await tab(page, 'art');
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 400);
  ok('the crop box says the page uses the crop every single page shares', (await page.locator('#crop .cropbody > .fine').textContent()).startsWith('Page 2 uses the crop every single page shares.'), await page.locator('#crop .cropbody > .fine').textContent());
  await page.locator('#crop input[data-f="cropsize"]').fill('600'); await page.locator('#crop input[data-f="cropsize"]').dispatchEvent('input'); await W(page);
  await page.locator('#crop [data-a="crop-mode"][data-v="one"]').click(); await W(page, 200);
  await page.locator('#crop [data-a="crop-save"]').click(); await W(page, 300);
  b = await board(page);
  ok('Use on this page only gives that page its own crop', b.items[1].crop && b.items[1].crop.w > 0.55 && b.items[1].crop.w < 0.65 && !b.items[2].crop);
  await page.locator('#board .tile.story[data-k="2"]').click(); await W(page);
  await tab(page, 'art');
  await page.locator('#bar [data-a="crop-open"]').click(); await W(page, 300);
  await page.locator('#crop [data-a="crop-none"]').click(); await W(page, 300);
  ok('Show all of the page art works for one page', (await board(page)).items[2].crop === 'all');
  // New pages after page 6, one of them wide
  await page.locator('#board .tile.story[data-k="5"]').click(); await W(page);
  await pick(page, [DIR + '/extra-2.png', DIR + '/extra-1.png'], 'menu');
  await W(page, 900);
  ok('pictures come in by file name', (await page.locator('#imp .impline').textContent()).includes('2 files · 2 pages'));
  await page.locator('#imp input[name="impmode"][value="after"]').check(); await W(page);
  ok('As new pages starts after the picked page', (await page.locator('#imp select[data-f="imp-after"]').inputValue()) === '5');
  await page.locator('#imp [data-a="imp-go"]').click(); await waitDone(page);
  b = await board(page);
  ok('they become new pages after page 6, and the wide one is a spread', b.items.length === 8 && !b.items[6].ref && b.items[6].span === 1 && b.items[7].span === 2 && !!b.items[7].pic);
  await W(page, 300);
  ok('the wide picture shows across the spread', await page.locator(`#board .tile.story[data-id="${b.items[7].id}"] .art:not(.two) img`).count() === 1);
  // A spread of two tall pictures
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator('#board .tile.story[data-k="2"]').click(); await W(page);
  await tab(page, 'layout');
  await page.locator('#bar [data-a="join"]').click(); await W(page, 300);
  await tab(page, 'art');
  await pick(page, [DIR + '/half-1.jpg', DIR + '/half-2.jpg'], '#bar [data-a="pic-new"]');
  await W(page, 900);
  ok('a picked page starts the pictures there', (await page.locator('#imp select[data-f="imp-on"]').inputValue()) === '2');
  await page.locator('#imp [data-a="imp-go"]').click(); await waitDone(page);
  b = await board(page);
  const sp = b.items[2];
  ok('a spread takes two tall pictures, left and right', sp.span === 2 && !!sp.pic && !!sp.pic2 && sp.pic !== sp.pic2 && b.items[3].pic.endsWith('-5-s'));
  await W(page, 300);
  ok('and shows them side by side', await page.locator(`#board .tile.story[data-id="${sp.id}"] .art.two img`).count() === 2);
  // Take a picture off, then undo
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.locator(`#board .tile.story[data-id="${b.items[4].id}"]`).click(); await W(page);
  await tab(page, 'art');
  await page.locator('#bar [data-a="pic-off"]').click(); await W(page, 300);
  ok('Take the page art off works', !(await board(page)).items[4].pic);
  await page.keyboard.press('Control+z'); await W(page, 300);
  ok('and Undo puts it back', !!(await board(page)).items[4].pic);
  // Flip through uses the big pictures
  await page.locator('#hdr [data-a="flip-open"]').click(); await W(page, 500);
  ok('flipping through shows the pictures', await page.locator('#flip .tile.story .art img').count() >= 1);
  await page.keyboard.press('Escape'); await W(page, 300);
  // The project file carries the pictures
  await page.locator('#bar [data-a="desel"]').click().catch(() => {});
  await W(page, 200);
  await openSet(page);
  ok('the switch for pictures in the file is on', await page.locator('#set .tg[data-a="file-pics"].on').count() === 1);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.locator('#set [data-a="file-save"]').click()]);
  const path = DIR + '/board.json';
  await dl.saveAs(path);
  const file = JSON.parse(fs.readFileSync(path, 'utf8'));
  // PDF pages 3 and 4 came off when their spread got two new pictures, so 8 pictures are on the board's 7 items.
  ok('the file has the board and every picture on it', file.thumby === 1 && Array.isArray(file.pics) && file.pics.length === 8 && file.pics.every(x => x.full.startsWith('data:image/jpeg;base64,')), file.pics && file.pics.length);
  await ctx.close();

  // On another device: an empty browser opens the file and gets the pictures.
  const two = await context({ viewport: { width: 1200, height: 900 } });
  await two.page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(two.page, 900);
  ok('a fresh browser starts with no pictures', (await keys(two.page)).length === 0);
  await openSet(two.page);
  const [ch] = await Promise.all([two.page.waitForEvent('filechooser'), two.page.locator('#set [data-a="file-open"]').click()]);
  await ch.setFiles(path);
  for (let i = 0; i < 80 && (await board(two.page)).items.length !== 7; i++) await W(two.page, 250);
  const b2 = await board(two.page);
  ok('opening the file brings the board and its pictures', b2.items.length === 7 && (await keys(two.page)).length === 8 && !!b2.crops.single, { n: b2.items.length, k: (await keys(two.page)).length });
  await W(two.page, 500);
  ok('and the tiles show them', await two.page.locator('#board .tile.story .art img').count() === 8);
  // Clearing out unused pictures, in a new tab, since this one's Undo can still need them after a reload
  await two.page.locator('#board .tile.story[data-k="0"]').click(); await W(two.page);
  await tab(two.page, 'art');
  await two.page.locator('#bar [data-a="pic-off"]').click(); await W(two.page, 400);
  await two.page.reload(); await W(two.page, 1200);
  await openSet(two.page); await two.page.locator('#set [data-a="pics-clean"]').click(); await W(two.page, 800);
  ok('a picture Undo still needs stays, even after a reload', (await keys(two.page)).length === 8);
  await two.page.close(); two.page = await two.ctx.newPage(); two.page.on('dialog', d => d.accept()); await two.page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(two.page, 1200);
  await openSet(two.page);
  await two.page.locator('#set [data-a="pics-clean"]').click(); await W(two.page, 800);
  ok('Clear out removes the picture no board uses', (await keys(two.page)).length === 7);
  await two.ctx.close();
}

// ---- on a phone ----
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await pick(page, DIR + '/thumbs.pdf', '.card.hello [data-a="pics-add"]');
  await W(page, 1500);
  await page.screenshot({ path: DIR + '/phone-import.png' });
  await page.locator('#imp [data-a="imp-go"]').tap(); await waitDone(page);
  await W(page, 500);
  await page.screenshot({ path: DIR + '/phone-board.png' });
  await tab(page, 'art', true);
  ok('on a phone, the import picks page 1 and the bar has Crop', await page.locator('#bar [data-a="crop-open"]').count() === 1);
  await page.locator('#bar [data-a="crop-open"]').tap(); await W(page, 500);
  const box = await page.locator('#crop .cropbox').boundingBox(), stage = await page.locator('#crop .cropstage').boundingBox();
  ok('on a phone, the crop picture fits the screen', stage.width <= 390 && stage.y + stage.height < 844, stage);
  // A finger drags the box
  const cdp = await ctx.newCDPSession(page);
  const touch = async (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await page.locator('#crop input[data-f="cropsize"]').fill('800'); await page.locator('#crop input[data-f="cropsize"]').dispatchEvent('input'); await W(page);
  const b1 = await page.locator('#crop .cropbox').boundingBox();
  await touch('touchStart', b1.x + b1.width / 2, b1.y + b1.height / 2); await W(page, 60);
  for (let i = 1; i <= 5; i++) { await touch('touchMove', b1.x + b1.width / 2 - i * 4, b1.y + b1.height / 2 - i * 3); await W(page, 30); }
  await touch('touchEnd'); await W(page, 200);
  const b2 = await page.locator('#crop .cropbox').boundingBox();
  ok('a finger drags the crop box', b2.x < b1.x - 5 && b2.y < b1.y - 5, { b1, b2 });
  await page.screenshot({ path: DIR + '/phone-crop.png' });
  await page.locator('#crop [data-a="crop-save"]').tap(); await W(page, 300);
  ok('and the crop applies from a phone too', !!(await board(page)).crops.single);
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
