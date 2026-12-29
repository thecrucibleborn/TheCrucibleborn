// Version 7: stage bars under the big bar, filters, list view, skipped stages, next-panel button,
// notes to touch-ups, undo, numbered extras, tappable map, titles switch, sync heart. Runs on her real (v6) data.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const data = fs.readFileSync('/home/claude/cbp/old/her-data-v6.json', 'utf8');
const KEY = 'crucibleborn-progress-v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.addInitScript(([k, d]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, d); localStorage.setItem(k + '-tab', 'panels'); sessionStorage.setItem('seeded', '1'); } }, [KEY, data]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('dialog', d => d.accept());
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const I = async (n = 1) => (await S()).projects[0].issues[n - 1];
const W = ms => page.waitForTimeout(ms || 200);
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const toastText = () => page.locator('#toast').textContent();

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(400);
let st = await S();
ok('migrates to the newest version', st.v === 19, st.v);
ok('titles off for her project', st.projects[0].titles === false);
ok('pages get an empty skip map', st.projects[0].issues[0].pg.every(p => p.sk && !Object.keys(p.sk).length));
ok('old Panels tab opens Pages in list view', await page.locator('.tabbtn.on').textContent() === 'Pages' && await page.locator('.plist').count() === 1);
ok('no title box when titles are off', await page.locator('input[data-f="title"]').count() === 0);
ok('four tabs', (await page.locator('.tabbtn').evaluateAll(els => els.map(e => e.childNodes[0].textContent))).join(',') === 'Pages,Script,Print,Checklist');

// big bar shows a decimal and opens stage bars
const pct = await page.locator('.card.hero .pct-big').textContent();
ok('issue percent has a decimal', /^\d+\.\d%$/.test(pct), pct);
await page.locator('.barbtn').tap(); await W(300);
ok('tapping the bar shows stage bars', await page.locator('.minibars .mb').count() === 8, await page.locator('.minibars .mbtop').allTextContents());
const inks = await page.locator('.minibars .mbtop').nth(3).textContent();
ok('inks bar counts half-inked page 1', inks.includes('2.5 of 21'), inks);
await page.reload(); await W(400);
ok('stage bars stay open after reload', await page.locator('.minibars').count() === 1);
await page.locator('.stagesbtn').tap(); await W(200);
ok('the text button closes them', await page.locator('.minibars').count() === 0);

// grid, filters
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W();
ok('grid view shows 21 tiles', await page.locator('.pages .pg[data-a="page"]').count() === 21);
const fill3 = await page.locator('.pg[data-p="2"] .pgfill').getAttribute('style');
ok('page 3 tile is filled to 4 of 6 stages', fill3.includes('66.7%'), fill3);
await page.locator('.chip[data-s="pencils"]').tap(); await W();
const hits = await page.locator('.pages .pg.hit').evaluateAll(els => els.map(e => +e.dataset.p + 1));
ok('pencils filter finds pages 18, 19 and 21', hits.join(',') === '18,19,21', hits);
ok('filter note says 3 pages', (await page.locator('.filternote').textContent()).includes('3 pages that still need pencils'));
await page.locator('.chip[data-s="pencils"]').tap(); await W();
ok('tapping the chip again clears it', await page.locator('.pages.filtering').count() === 0);
await page.locator('.chip[data-s="thumbs"]').tap(); await W(150);
ok('a finished stage just says so', (await toastText()).includes('Every page has thumbnails') && await page.locator('.filternote').count() === 0);

// list view panel counts
await page.locator('[data-a="pview"][data-v="list"]').tap(); await W();
await page.fill('input[data-f="pncount"][data-p="1"]', '3'); await page.locator('input[data-f="pncount"][data-p="1"]').press('Enter'); await W(300);
ok('panel count typed in the list', (await I()).pg[1].pn.length === 3);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W();
const badge = await page.locator('.pg[data-p="1"] .pncount').textContent();
ok('tile badge shows the stage it is on', badge.trim() === '3/3' || badge.trim() === '0/3', badge);

// next panel button and check marks
await page.locator('.pg[data-p="0"]').tap(); await W(300);
ok('big button names the next panel', (await page.locator('[data-a="stage-next"]').textContent()).includes('Panel 1: Inks done!'));
const onBtns = await page.locator('.pst.on').count(), checks = await page.locator('.pst.on .ok').count();
ok('every done panel button has a check', onBtns === checks && onBtns > 0, [onBtns, checks]);
await page.locator('[data-a="stage-next"]').tap(); await W(300);
let p1 = (await I()).pg[0];
ok('it checks off panel 1 only', p1.pn[0].d.inks === true && !p1.pn[2].d.inks);
ok('then moves to panel 3', (await page.locator('[data-a="stage-next"]').textContent()).includes('Panel 3: Inks done!'));
ok('undo button shows up', await page.locator('#undo.show').count() === 1);

// notes to touch-ups
await page.locator('[data-a="note-edit"]').tap(); await W(300);
ok('notes box grows to fit all four lines', await page.locator('textarea[data-f="pnote"]').evaluate(e => e.scrollHeight <= e.clientHeight + 4), await page.locator('textarea[data-f="pnote"]').evaluate(e => [e.scrollHeight, e.clientHeight]));
await page.locator('[data-a="note-fx"]').tap(); await W(300);
p1 = (await I()).pg[0];
ok('each line became a touch-up', p1.fx.map(f => f.text).join('|') === 'Add sigils|Add lines to Hymni habit|Sun sunnier|Aim eyelashes' && p1.note === '', [p1.fx.map(f => f.text), p1.note]);
ok('convert button goes away with the notes', await page.locator('[data-a="note-fx"]').count() === 0);
await page.locator('[data-a="note-done"]').tap(); await W(250);

// undo, twice
await page.locator('#undo').tap(); await W(300);
p1 = (await I()).pg[0];
ok('undo brings the notes back', p1.fx.length === 0 && p1.note.startsWith('Add sigils'));
await page.locator('#undo').tap(); await W(300);
p1 = (await I()).pg[0];
ok('second undo unchecks panel 1 inks', !p1.pn[0].d.inks);
await page.locator('#undo').tap(); await W(300);
ok('third undo takes back the panel count', (await I()).pg[1].pn.length === 0);
ok('undo button hides when nothing is left', await page.locator('#undo.show').count() === 0);
// typing is one undo step
await page.locator('[data-a="note-edit"]').tap(); await W(300);
await page.locator('textarea[data-f="pnote"]').click();
await page.locator('textarea[data-f="pnote"]').evaluate(e => e.setSelectionRange(e.value.length, e.value.length));
await page.keyboard.type('\nCheck the hands', { delay: 20 }); await W(400);
ok('typing saved', (await I()).pg[0].note.endsWith('Check the hands'));
await page.locator('#undo').tap(); await W(300);
ok('one undo takes back the whole bit of typing', (await I()).pg[0].note === 'Add sigils\nAdd lines to Hymni habit\nSun sunnier\nAim eyelashes', (await I()).pg[0].note);

// not needed on this page
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('.pg[data-p="17"]').tap(); await W(300);
await page.locator('details[data-pkey="skip"] summary').tap(); await W(200);
await page.locator('[data-a="skip-toggle"][data-s="pencils"]').tap(); await W(300);
let p18 = (await I()).pg[17];
ok('pencils marked not needed on page 18', p18.sk.pencils === true);
ok('page 18 is now 3 of 6 stages', (await page.locator('.pgbar-row .pgpct').textContent()) === '50%');
ok('stage row says not needed', (await page.locator('.srow.na').textContent()).includes('Not needed on this page'));
await page.locator('[data-a="stage-toggle"][data-s="pencils"]').evaluate(e => e.click()); await W(150);
ok('tapping a skipped stage leaves it alone', (await I()).pg[17].d.pencils !== true && (await toastText()).includes('not needed'));
await page.locator('[data-a="sheet-close"].round').tap(); await W();
ok('pencils chip counts it', (await page.locator('.chip[data-s="pencils"]').textContent()).includes('19/21'));
ok('tile dot shows the skip', await page.locator('.pg[data-p="17"] .dots i.na').count() === 1);

// Pages tab: numbered extras. The page count lives on the Print tab.
await page.locator('.tabbtn[data-t="pages"]').tap(); await W();
const names = await page.locator('.brow .xname').evaluateAll(els => els.map(e => e.childNodes[0].textContent.trim()).filter(t => t.startsWith('Compendium')));
ok('extras get numbers', names.join('|') === 'Compendium entry 1|Compendium entry 2|Compendium entry 3', names);
await page.locator('.brow [data-a="xp-open"]').first().evaluate(e => e.click()); await W(300);
ok('extras pop-up opens on its checklist', await page.locator('#sheet details[data-pkey="list"][open] ul.items').count() === 1 && await page.locator('#sheet [data-a="pe-open"]').count() === 1);
ok('pop-up title is numbered', (await page.locator('#sheet h3').evaluate(e => e.childNodes[0].textContent.trim())) === 'Compendium entry 1');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('.tabbtn[data-t="print"]').tap(); await W();
ok('page count is on the Print tab', await page.locator('input[data-f="pages"]').count() === 1 && await page.locator('.sec[data-sec="i-count"]').count() === 1);
ok('print tab has the paper card', await page.locator('.sec[data-sec="i-paper"]').count() === 1);

// map pages open
await page.locator('.tabbtn[data-t="pages"]').tap(); await W();
await page.locator('[data-a="hero-view"][data-v="map"]').tap(); await W(250);
await page.locator('button.mp[data-p="5"]').tap(); await W(300);
ok('tapping a map page opens it', (await page.locator('#sheet h3').evaluate(e => e.childNodes[0].textContent.trim())) === 'Page 6');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('button.mp[data-x="fc"]').tap(); await W(300);
ok('cover pages open from the map too', (await page.locator('#sheet h3').evaluate(e => e.childNodes[0].textContent.trim())) === 'Front cover');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('[data-a="hero-view"][data-v="bar"]').tap(); await W();

// sync heart
ok('heart shows sync is off here', (await page.locator('.syncheart').getAttribute('class')).includes('s-off'));
await page.locator('.syncheart').tap(); await W(300);
ok('heart opens the sync pop-up', (await page.locator('#sheet h3').textContent()) === 'Sync' && await page.locator('#sheet a[href="#/settings"]').count() === 1);
await page.locator('[data-a="sheet-close"].round').tap(); await W();

// volume screen
await page.goto('http://localhost:8765/index.html#/p/crucibleborn'); await W(400);
ok('volume shows steps done, not pages finished', (await page.locator('.stat').first().textContent()).includes('steps done on story pages'));
ok('three started issues get cards', await page.locator('.issues .icard').count() === 3);
ok('the rest wait on the shelf', await page.locator('.sec[data-sec="pr-later"] .book').count() === 17);
ok('volume stage bars open', (await page.locator('.barbtn').tap(), await W(300), await page.locator('.minibars .mb').count()) === 8);
await page.locator('.sec[data-sec="pr-later"] .book').first().tap(); await W(300);
ok('a shelf issue opens', (await page.evaluate(() => location.hash)) === '#/p/crucibleborn/i/4');

// titles switch
await page.goto('http://localhost:8765/index.html#/settings'); await W(300);
await page.locator('[data-a="titles-toggle"]').tap(); await W();
ok('titles can be turned on', (await S()).projects[0].titles === true);
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(300);
ok('title box is back', await page.locator('input[data-f="title"]').count() === 1);

// reload keeps everything
await page.reload(); await W(400);
st = await S();
ok('skip survives a reload', st.projects[0].issues[0].pg[17].sk.pencils === true && st.v === 19);
ok('undo starts empty after a reload', await page.locator('#undo.show').count() === 0);
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
