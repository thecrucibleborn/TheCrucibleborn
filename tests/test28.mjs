// Version 18 and ThumbThumb: every story page gets an id that moves with it, and ThumbThumb (the pacing board, once
// called Thumby) lays an issue
// out as a book from the tracker's pages. Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

// ---- a version 17 save: no page ids yet ----
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = o => Object.assign({ d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const v17 = {
  v: 17, updatedAt: Date.UTC(2026, 11, 5, 23, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  papers: [{ id: 'white', name: 'White', hex: '#ffffff', builtin: true }, { id: 'babyblue', name: 'Baby blue', hex: '#bfe4fa', builtin: true }, { id: 'yellow', name: 'Yellow', hex: '#fff07a', builtin: true }],
  projects: [{
    id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false), stage('pencils', 'Pencils', 'pencil', '#ffe55c', true),
      stage('letters', 'Lettering', 'bubble', '#8fd6ff', true), stage('inks', 'Inks', 'nib', '#c4ebff', true),
      stage('blacks', 'Spot blacks', 'bottle', '#d9d0f5', true), stage('tones', 'Screen tones', 'tone', '#ffc2de', true)],
    ptypes: [{ id: 'compendium', name: 'Compendium entry', short: 'comp', items: ['Write the entry'] }],
    issues: [
      { id: 'iss1', n: 1, pages: 6, inserts: true, colors: { cover: null, story: 'babyblue', insert: 'yellow', match: true, tentative: false },
        xp: [{ id: 'xcomp', type: 'compendium', name: 'Compendium entry', place: 'after', items: [], s: 0, h: 0, note: '' }],
        pg: [pg({ d: { thumbs: true, pencils: true } }), pg({ big: true }), pg({ pn: [{ id: 'pa', d: { pencils: true } }, { id: 'pb', d: {} }] }),
          pg({ d: { thumbs: true, pencils: true, letters: true, inks: true, blacks: true, tones: true } }), pg({}), pg({})] },
      { id: 'iss2', n: 2, pages: 2, pg: [pg({}), pg({})] }]
  }],
  log: [], lastBackup: 0
};

async function context(dev, seed) {
  const ctx = await browser.newContext(dev);
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem(k + '-tab', 'pages'); localStorage.setItem(k + '-pview', 'grid'); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(seed)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (pg, ms) => pg.waitForTimeout(ms || 250);
const tab = async (page, t, tap) => { const b = page.locator(`#bar [data-a="bartab"][data-v="${t}"]`); if (await b.count()) { await (tap ? b.tap() : b.click()); await page.waitForTimeout(120); } };
const openSet = async (page, tap) => { const b = page.locator('[data-a="set-open"]'); await (tap ? b.tap() : b.click()); await page.waitForTimeout(450); };
const closeSet = async page => { const b = page.locator('#set [data-a="set-close"]'); if (await b.count()) { await b.click(); await page.waitForTimeout(200); } };

// ================= the tracker gives pages ids =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, v17);
  const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 900);
  let st = await S();
  ok('the tracker moves up to version 23', st.v === 23, st.v);
  ok('pages saved before ids get ones made from the issue and their place', JSON.stringify(st.projects[0].issues[0].pg.map(p => p.id)) === JSON.stringify(['giss1-1', 'giss1-2', 'giss1-3', 'giss1-4', 'giss1-5', 'giss1-6']) && JSON.stringify(st.projects[0].issues[1].pg.map(p => p.id)) === '["giss2-1","giss2-2"]', st.projects[0].issues[0].pg.map(p => p.id));
  ok('an issue with pages has a ThumbThumb button on the top bar', (await page.locator('#hdr .hnav a.appbtn').getAttribute('href')) === '../thumbthumb/#/p/crucibleborn/i/1');
  ok("it carries ThumbThumb's icon, and the Pages tab has no big blue card", await page.locator('#hdr a.appbtn .appic svg').count() === 1 && await page.locator('#main a.ttlink').count() === 0);
  ok('and there is no Page turns view anymore', await page.locator('[data-a="pview"][data-v="turns"]').count() === 0);
  await page.locator('.pg[data-p="1"]').tap(); await W(page, 400);
  await page.locator('#sheet [data-a="del-open"]').tap(); await W(page, 300);
  await page.locator('#sheet input[data-f="delword"]').fill('delete'); await W(page, 150);
  await page.locator('#sheet [data-a="del-go"]').tap(); await W(page, 500);
  st = await S();
  ok('deleting page 2 leaves the other ids where they were', JSON.stringify(st.projects[0].issues[0].pg.map(p => p.id)) === JSON.stringify(['giss1-1', 'giss1-3', 'giss1-4', 'giss1-5', 'giss1-6']), st.projects[0].issues[0].pg.map(p => p.id));
  await page.locator('#undo').tap(); await W(page, 400);
  st = await S();
  ok('and undo brings page 2 back with its id', st.projects[0].issues[0].pg[1].id === 'giss1-2');
  await page.locator('.tabbtn[data-t="print"]').tap(); await W(page, 300);
  await page.evaluate(() => { const b = document.querySelector('[data-a="pages-step"][data-d="1"]'); if (b) b.scrollIntoView(); });
  await page.locator('[data-a="pages-step"][data-d="1"]').first().tap(); await W(page, 400);
  st = await S();
  const added = st.projects[0].issues[0].pg[6];
  ok('a new page gets an id of its own', st.projects[0].issues[0].pages === 7 && added && /^g[a-z0-9]{7}$/.test(added.id) && !added.id.startsWith('giss1'), added && added.id);
  await page.reload(); await W(page, 700);
  st = await S();
  ok('ids stay the same after a reload', st.projects[0].issues[0].pg[0].id === 'giss1-1' && st.projects[0].issues[0].pg[6].id === added.id);
  await ctx.close();
}

// ================= ThumbThumb on a computer =================
{
  const { ctx, page } = await context({ viewport: { width: 1280, height: 900 } }, v17);
  const TB = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
  const nums = () => page.locator('#board .tile.story .num').allTextContents();
  const tileOf = n => page.locator('.tile.story').filter({ has: page.locator('.num', { hasText: new RegExp('^' + n + '$') }) });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  ok('ThumbThumb opens on Issue 1', (await page.locator('#hdr .htitle b').textContent()) === 'ThumbThumb' && (await page.locator('#hdr select[data-f="issue"]').inputValue()) === '1');
  ok('the Tracker button goes back to this issue', (await page.locator('#hdr a.hlink').getAttribute('href')) === '../progress/#/p/crucibleborn/i/1');
  let b = await TB();
  ok('the board starts with the tracker pages in order, with the same ids the tracker makes', JSON.stringify(b.items.map(i => i.ref)) === JSON.stringify(['giss1-1', 'giss1-2', 'giss1-3', 'giss1-4', 'giss1-5', 'giss1-6']), b.items.map(i => i.ref));
  ok('six story pages, the cover and insert, and the compendium page', JSON.stringify(await nums()) === '["1","2","3","4","5","6"]' && await page.locator('#board .tile.fixed').count() === 9);
  const firstOpen = page.locator('#board .open').filter({ has: tileOf(1) });
  ok('page 1 is on the right, across from insert page 2', (await firstOpen.locator('.tile').nth(0).textContent()).trim() === 'Pattern 1' && (await firstOpen.locator('.tile').nth(1).getAttribute('data-k')) === '0');
  ok('facing pages share a box, so the gaps are page turns', JSON.stringify(await page.locator('#board .open').evaluateAll(els => els.map(o => [...o.querySelectorAll('.tile')].map(t => (t.querySelector('.num') || t).textContent.trim()).join('|')))).startsWith('["|Front cover","Inside front cover|Title page","Pattern 1|1","2|3","4|5","6|Compendium entry"'), await page.locator('#board .open').evaluateAll(els => els.map(o => [...o.querySelectorAll('.tile')].map(t => (t.querySelector('.num') || t).textContent.trim()).join('|'))));
  ok("each page shows its tracker progress", (await tileOf(1).getAttribute('aria-label')).includes('42% done') && (await tileOf(4).getAttribute('aria-label')).includes('100% done') && (await tileOf(3).getAttribute('aria-label')).includes('21% done'));
  ok('the dots are its stages', await tileOf(4).locator('.dots i.on').count() === 7 && await tileOf(3).locator('.dots i.part').count() === 1);
  ok("the tracker's old big moment comes in as wanting a left-hand page, and page 2 is one", await tileOf(2).locator('.star').count() === 0 && await tileOf(2).locator('.side:not(.wrong)').count() === 1 && await tileOf(2).locator('.side.wrong').count() === 0);
  ok('tiles wear the story paper color', (await tileOf(1).getAttribute('style')).includes('#bfe4fa'));

  // pick a page and use the buttons
  await tileOf(2).click(); await W(page);
  ok('tapping a page picks it and brings up its buttons', (await page.locator('#bar .barhead b').textContent()) === 'Page 2' && (await page.locator('#bar .barhead small').textContent()).includes('tracker page 2'));
  await page.locator('#bar [data-a="move"][data-d="1"]').click(); await W(page);
  b = await TB();
  ok('Later moves it one page on', b.items[2].ref === 'giss1-2' && (await page.locator('#bar .barhead b').textContent()) === 'Page 3');
  ok('on a right-hand page the big moment gets a warning', await tileOf(3).locator('.side.wrong').count() === 1);
  await page.locator('#bar [data-a="move"][data-d="-1"]').click(); await W(page);
  await page.locator('#bar [data-a="add-near"][data-d="1"]').click(); await W(page);
  b = await TB();
  ok('Page after adds a new page after it', b.items.length === 7 && !b.items[2].ref && (await tileOf(3).getAttribute('class')).includes('isnew') && (await page.locator('#bar .barhead b').textContent()) === 'Page 3');
  await page.locator('#bar .kinds [data-v="splash"]').click(); await W(page);
  ok('a new page can be a splash', (await TB()).items[2].plan === 'splash' && (await tileOf(3).locator('.lab').textContent()) === 'Splash');
  await page.locator('#bar [data-a="dup"]').click(); await W(page);
  b = await TB();
  ok('Duplicate makes another new page right after', b.items.length === 8 && b.items[3].plan === 'splash' && !b.items[3].ref);
  await page.keyboard.press('Control+z'); await W(page);
  ok('Ctrl+Z undoes it', (await TB()).items.length === 7);
  await page.keyboard.press('Control+Shift+z'); await W(page);
  ok('Ctrl+Shift+Z redoes it', (await TB()).items.length === 8);
  await page.locator('#hdr [data-a="undo"]').click(); await W(page);
  ok('so do the buttons', (await TB()).items.length === 7);

  // delete a tracker page
  await tileOf(5).click(); await W(page);
  await page.locator('#bar [data-a="del"]').click(); await W(page);
  b = await TB();
  ok('Delete takes a tracker page off the board and remembers it', b.items.length === 6 && JSON.stringify(b.cut) === '["giss1-4"]', b.cut);
  ok('the status line counts it as off the board', (await page.locator('#main .status').textContent()).includes('1 off the board'));
  await page.evaluate(() => window.__thumbthumb.saveNow()); await W(page, 300);
  await page.reload(); await W(page, 900);
  b = await TB();
  ok('after a reload the order and the deleted page stay as they were', b.items.length === 6 && !b.items.some(i => i.ref === 'giss1-4') && b.items[2].plan === 'splash');
  await page.keyboard.press('ArrowRight'); await W(page);
  ok('an arrow key picks a page', (await page.locator('#bar .barhead b').textContent()) === 'Page 1');
  await page.keyboard.press('Shift+ArrowRight'); await W(page);
  ok('Shift + arrow moves it', (await TB()).items[1].ref === 'giss1-1');
  await page.keyboard.press('Shift+ArrowLeft'); await W(page);
  await page.keyboard.press('Escape'); await W(page);
  ok('Escape lets go of it', await page.locator('#bar .barhead').count() === 0);

  // drag with a mouse: page 5 onto the left half of page 1
  const t5 = await tileOf(5).boundingBox(), t1 = await tileOf(1).boundingBox();
  await page.mouse.move(t5.x + t5.width / 2, t5.y + t5.height / 2); await page.mouse.down();
  await page.mouse.move(t5.x + t5.width / 2 - 20, t5.y + t5.height / 2, { steps: 3 });
  await page.mouse.move(t1.x + 8, t1.y + t1.height / 2, { steps: 8 }); await W(page, 150);
  ok('dragging shows where it will land', await page.locator('#dropmark').evaluate(e => getComputedStyle(e).display) === 'block' && await page.locator('.tile.dragging').count() === 1);
  await page.mouse.up(); await W(page, 300);
  b = await TB();
  ok('dropping moves the page there', b.items[0].ref === 'giss1-5' && b.items[1].ref === 'giss1-1', b.items.map(i => i.ref || 'new'));
  ok('and the drop does not count as a tap, so no page is picked and the bar stays shut', await page.locator('#bar .barhead').count() === 0);
  await page.keyboard.press('Control+z'); await W(page);

  // spreads and the page a spread needs
  await tileOf(1).click(); await W(page);
  await page.locator('#bar [data-a="join"]').click(); await W(page);
  b = await TB();
  ok('page 1 and 2 become one spread that keeps both tracker pages', b.items[0].span === 2 && b.items[0].ref === 'giss1-1' && b.items[0].ref2 === 'giss1-2' && b.items.length === 5);
  ok('a spread cannot start on a right-hand page, so a page is needed in front of it', await page.locator('#board .tile.ghost').count() === 1 && (await page.locator('#board .tile.ghost .num').textContent()) === '1' && await page.locator('#board .tile.story.wide').count() === 1 && (await page.locator('#board .tile.story.wide .num').textContent()) === '2 & 3');
  ok('the status line mentions it', (await page.locator('#main .status').textContent()).includes('1 spot needs a page'));
  await page.locator('#board .tile.ghost').click(); await W(page);
  ok('tapping it explains why', (await page.locator('#bar .barhead b').textContent()) === 'Page 1 is needed here');
  await page.locator('#bar [data-a="ghost-fill"]').click(); await W(page);
  b = await TB();
  ok('Add a page here fills it with a new page', await page.locator('#board .tile.ghost').count() === 0 && !b.items[0].ref && b.items[1].span === 2);
  await tileOf('2 & 3').click(); await W(page);
  await page.locator('#bar [data-a="split"]').click(); await W(page);
  b = await TB();
  ok('Split turns the spread back into two pages', b.items[1].span === 1 && b.items[1].ref === 'giss1-1' && b.items[2].ref === 'giss1-2');

  // cover and insert, size
  await openSet(page);
  await page.locator('#set [data-a="cover-toggle"]').click(); await W(page);
  await page.locator('#set [data-a="inserts-toggle"]').click(); await W(page);
  const op1 = page.locator('#board .open').filter({ has: tileOf(2) });
  ok('hiding the cover and insert keeps page 1 on the right', await page.locator('#board .tile.fixed').count() === 1 && (await page.locator('#board .open').first().locator('.tile').nth(0).getAttribute('class')).includes('none'));
  await page.locator('#set [data-a="cover-toggle"]').click(); await W(page);
  await page.locator('#set [data-a="inserts-toggle"]').click(); await W(page);
  await closeSet(page);
  const w0 = (await tileOf(2).boundingBox()).width;
  await page.locator('#zoomctl input[data-f="zoom"]').fill('80'); await W(page);
  const w1 = (await tileOf(2).boundingBox()).width;
  ok('the size control on the right makes the pages bigger', w1 > w0 + 100, [w0, w1]);
  await page.keyboard.press('Control+0'); await W(page);
  ok('Ctrl+0 goes back to the usual size', Math.abs((await tileOf(2).boundingBox()).width - w0) < 2);

  // flip through
  await tileOf(4).click(); await W(page);
  await page.locator('#hdr [data-a="flip-open"]').click(); await W(page, 400);
  ok('Flip through opens on the spread with the picked page', !(await page.locator('#flip').isHidden()) && (await page.locator('#flip .fliphead b').textContent()) === 'Page 4 and Page 5');
  await page.keyboard.press('ArrowRight'); await W(page, 400);
  ok('the arrow key turns the page', (await page.locator('#flip .fliphead b').textContent()).startsWith('Page 6'));
  await page.locator('#flip [data-a="flip-prev"]').click(); await W(page, 400);
  ok('Back turns it back', (await page.locator('#flip .fliphead b').textContent()) === 'Page 4 and Page 5');
  await page.keyboard.press('Escape'); await W(page, 300);
  ok('Escape closes it', await page.locator('#flip').isHidden());

  // project file
  const dlP = page.waitForEvent('download');
  await openSet(page);
  await page.locator('#set [data-a="file-save"]').click();
  const dl = await dlP;
  const path = '/tmp/thumby-board.json';
  await dl.saveAs(path);
  const fs = await import('node:fs');
  const saved = JSON.parse(fs.readFileSync(path, 'utf8'));
  ok('Download saves the board as a file', saved.thumby === 1 && saved.issue === 'iss1' && saved.board.items.length === (await TB()).items.length && /^ThumbThumb Issue 1 \d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()), dl.suggestedFilename());
  await page.locator('#set [data-a="restart-all"]').click(); await W(page, 300);
  b = await TB();
  ok('Start the whole board over goes back to the tracker order', JSON.stringify(b.items.map(i => i.ref)) === JSON.stringify(['giss1-1', 'giss1-2', 'giss1-3', 'giss1-4', 'giss1-5', 'giss1-6']) && b.cut.length === 0);
  await page.setInputFiles('#openfile', path); await W(page, 500);
  b = await TB();
  ok('Open brings the saved board back', b.items.length === saved.board.items.length && JSON.stringify(b.cut) === '["giss1-4"]');

  // the tracker changes underneath
  await page.evaluate(([k]) => { const d = JSON.parse(localStorage.getItem(k)); const is = d.projects[0].issues[0]; is.pages = 7; is.pg.push({ id: 'gnewpage', d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }); is.pg.forEach((p, i) => { if (!p.id) p.id = `giss1-${i + 1}`; }); is.pg.splice(5, 1); is.pages = 6; d.updatedAt = Date.now(); localStorage.setItem(k, JSON.stringify(d)); }, [KEY]); await W(page, 100);
  await page.reload(); await W(page, 900);
  b = await TB();
  ok('a page new in the tracker goes on the end, with a note', b.items[b.items.length - 1].ref === 'gnewpage' && (await page.locator('#main .note').textContent()).includes('1 page new in the tracker went on the end'));
  ok('a page the tracker no longer has stays, marked', (await page.locator('#board .tile.story.gone').count()) === 1 && (await page.locator('#board .tile.story.gone .lab').textContent()) === 'Not in the tracker');
  await page.locator('#hdr select[data-f="issue"]').selectOption('2'); await W(page, 600);
  ok('the issue picker opens Issue 2', JSON.stringify(await nums()) === '["1","2"]' && (await page.locator('#hdr a.hlink').getAttribute('href')) === '../progress/#/p/crucibleborn/i/2');
  await ctx.close();
}

// ================= ThumbThumb on a phone, with a finger =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, v17);
  const cdp = await ctx.newCDPSession(page);
  const TB = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
  const tileOf = n => page.locator('.tile.story').filter({ has: page.locator('.num', { hasText: new RegExp('^' + n + '$') }) });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  ok('the phone fits two openings across', await page.locator('#board .open').evaluateAll(els => { const tops = els.slice(2, 4).map(e => Math.round(e.getBoundingClientRect().top)); return tops[0] === tops[1]; }));
  await tileOf(5).scrollIntoViewIfNeeded(); await W(page, 200);
  const a = await tileOf(5).boundingBox(), c = await tileOf(2).boundingBox();
  const at = (x, y) => ({ x: Math.round(x), y: Math.round(y) });
  const p0 = at(a.x + a.width / 2, a.y + a.height / 2), p1 = at(c.x + 6, c.y + c.height / 2);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p0] });
  await W(page, 450);
  for (let k = 1; k <= 8; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(p0.x + (p1.x - p0.x) * k / 8, p0.y + (p1.y - p0.y) * k / 8)] }); await W(page, 30); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(page, 400);
  const b = await TB();
  ok('holding a page, then dragging it, moves it', b.items[1].ref === 'giss1-5', b.items.map(i => i.ref));
  await tileOf(3).tap(); await W(page);
  ok('a quick tap still just picks the page', (await page.locator('#bar .barhead b').textContent()) === 'Page 3' && JSON.stringify((await TB()).items.map(i => i.ref)) === JSON.stringify(b.items.map(i => i.ref)));
  const sy = await page.evaluate(() => window.scrollY);
  // The swipe starts on the board, above the bar (the bar's own body scrolls on its own).
  const barTop = (await page.locator('#bar .in').boundingBox()).y, q0 = at(195, Math.min(600, barTop - 20));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [q0] });
  for (let k = 1; k <= 6; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(q0.x, q0.y - 40 * k)] }); await W(page, 16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(page, 500);
  ok('a quick swipe still scrolls the board instead of dragging', await page.evaluate(() => window.scrollY) > sy && JSON.stringify((await TB()).items.map(i => i.ref)) === JSON.stringify(b.items.map(i => i.ref)));
  await page.locator('#hdr [data-a="flip-open"]').tap(); await W(page, 400);
  const before = await page.locator('#flip .fliphead b').textContent();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at(320, 400)] });
  for (let k = 1; k <= 6; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [at(320 - 40 * k, 400)] }); await W(page, 20); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(page, 450);
  ok('in Flip through, a swipe turns the page', (await page.locator('#flip .fliphead b').textContent()) !== before, [before, await page.locator('#flip .fliphead b').textContent()]);
  await page.locator('#flip [data-a="flip-close"]').tap(); await W(page);
  await page.goto(SITE + 'thumby/#/p/crucibleborn/i/2'); await W(page, 1500);
  ok('the old Thumby address forwards to ThumbThumb, issue and all', page.url() === SITE + 'thumbthumb/#/p/crucibleborn/i/2', page.url());
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
