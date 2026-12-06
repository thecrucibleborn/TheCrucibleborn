// Version 8: confetti on finished stage bars, paper color under tiles, framed map pages, Edit page,
// notes with Edit/Done/Clear, highlight wording, panel counts, header switch, insert switch, every bar buddy.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const data = fs.readFileSync('/home/claude/cbp/old/her-data-v6.json', 'utf8');
const KEY = 'crucibleborn-progress-v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.addInitScript(([k, d]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, d); localStorage.setItem(k + '-heromore', '1'); sessionStorage.setItem('seeded', '1'); } }, [KEY, data]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('dialog', d => d.accept());
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const I = async (n = 1) => (await S()).projects[0].issues[n - 1];
const W = ms => page.waitForTimeout(ms || 220);
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const h3 = () => page.locator('#sheet h3').evaluate(e => e.childNodes[0].textContent.trim());

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(400);
ok('newest version with inserts on each issue', (await S()).v === 16 && (await I()).inserts === true);
// A: finished stages get confetti
const done = await page.locator('.minibars .mb.done .mbtop span').allTextContents();
ok('finished stage bars get confetti', done.join(',') === 'Thumbnails,Lettering' && await page.locator('.mb.done .burst svg').count() === 2, done);
ok('finished stage says All 21 pages!', (await page.locator('.mb.done .mbtop small').first().textContent()) === 'All 21 pages!');
// B: tiles sit on the story paper color
ok('tiles use the story paper color', (await page.locator('.pg[data-p="1"]').getAttribute('style')).includes('--paper:#bfe4fa'));
// H: the switch sits in the Story pages header and hides when it's closed
ok('switch is in the header', await page.locator('.sec[data-sec="i-story"] .sechead .sectools [data-a="pview"]').count() === 4);
ok('switch says Pages, Panels, Script and Page turns', (await page.locator('.sectools button').allTextContents()).join('|') === 'Pages|Panels|Script|Page turns');
await page.locator('.sec[data-sec="i-story"] .sectog').first().tap(); await W(400);
ok('switch hides when the section is closed', await page.locator('.sec[data-sec="i-story"] .sectools').isHidden());
ok('closed section turns pink', (await page.locator('.sec[data-sec="i-story"]').evaluate(e => getComputedStyle(e).backgroundColor)) === 'rgb(255, 225, 239)');
await page.locator('.sec[data-sec="i-story"] .sectog').first().tap(); await W(400);
// F: highlight wording and the off button at the bottom
ok('hint explains the stage chips', (await page.locator('.sec[data-sec="i-story"] .hint').first().textContent()).includes('to highlight the pages that still need it'));
await page.locator('.chip[data-s="pencils"]').tap(); await W();
ok('note says what is highlighted', (await page.locator('.filternote').textContent()).includes('Highlighting the 3 pages that still need pencils'));
ok('the off button sits under the pages', await page.locator('.pages ~ .btnrow [data-a="chip-filter"]').textContent() === 'Stop highlighting');
await page.locator('.pages ~ .btnrow [data-a="chip-filter"]').tap(); await W();
ok('Stop highlighting turns it off', await page.locator('.pages.filtering').count() === 0);
// G: panel counts, fill row under the list
await page.locator('.sectools [data-a="pview"][data-v="list"]').tap(); await W();
ok('fill row comes after the list', await page.locator('.plist ~ form[data-form="pnfill"]').count() === 1);
ok('fill row says what it does', (await page.locator('form[data-form="pnfill"]').textContent()).includes('Give each page with no panels this many') && (await page.locator('form[data-form="pnfill"]').textContent()).includes('Pages that already have panels stay the way they are'));
await page.locator('.sectools [data-a="pview"][data-v="grid"]').tap(); await W();
// C: map pages keep a frame of their paper color
await page.locator('[data-a="hero-view"][data-v="map"]').tap(); await W();
const st3 = await page.locator('button.mp[data-p="2"]').getAttribute('style');
ok('map page carries its fill amount', st3.includes('--fr:0.571') && st3.includes('--c:#bfe4fa'), st3);
ok('untouched map pages show no fill', (await page.locator('button.mp[data-x="fc"]').getAttribute('class')).includes('zero'));
await page.locator('[data-a="hero-view"][data-v="bar"]').tap(); await W();

// E: notes read as text, Edit and Done swap, Clear empties them
await page.locator('.pg[data-p="0"]').tap(); await W(300);
ok('notes start as text', await page.locator('#sheet .noteview').count() === 1 && await page.locator('#sheet textarea[data-f="pnote"]').count() === 0);
ok('no touch-up button outside edit mode', await page.locator('[data-a="note-fx"]').count() === 0);
await page.locator('#sheet [data-a="note-edit"]').tap(); await W(300);
ok('Edit opens the text box with focus', await page.evaluate(() => document.activeElement && document.activeElement.dataset.f) === 'pnote');
ok('edit mode has the touch-up, Clear and Done buttons', await page.locator('[data-a="note-fx"]').count() === 1 && await page.locator('[data-a="note-clear"]').count() === 1 && await page.locator('[data-a="note-done"]').textContent() === 'Done');
await page.keyboard.type(' (check)'); await W(300);
await page.locator('[data-a="note-done"]').tap(); await W(300);
ok('Done turns it back into text', await page.locator('#sheet .noteview').count() === 1 && (await page.locator('#sheet .noteview').textContent()).endsWith('(check)'));
ok('the button says Edit again', (await page.locator('#sheet [data-a="note-edit"]').textContent()) === 'Edit');
await page.locator('#sheet [data-a="note-edit"]').tap(); await W(300);
await page.locator('[data-a="note-clear"]').tap(); await W(300);
ok('Clear empties the notes', (await I()).pg[0].note === '');
ok('only Done is left after clearing', await page.locator('[data-a="note-clear"]').count() === 0 && await page.locator('[data-a="note-done"]').count() === 1);
await page.locator('#undo').tap(); await W(300);
ok('Undo brings cleared notes back', (await I()).pg[0].note.startsWith('Add sigils') && (await I()).pg[0].note.endsWith('(check)'));
await page.locator('[data-a="sheet-close"].round').tap(); await W();

// D: Edit page on a cover or insert page, from the row and from the pop-up
await page.locator('.tabbtn[data-t="pages"]').tap(); await W();
await page.locator('[data-a="bk-toggle"][data-k="row:letter"]').tap(); await W(400);
await page.locator('[data-a="bk-item"][data-x="letter"]').first().tap(); await W();
await page.locator('[data-a="pe-open"][data-x="letter"]').tap(); await W(300);
ok('Edit page opens for the letter', (await h3()) === 'Edit page');
await page.locator('[data-a="pe-type"][data-t="feedback"]').tap(); await W(300);
let ex = (await I()).ex.letter;
ok('letter becomes a Feedback page in this issue', ex.ov && ex.ov.type === 'feedback' && ex.ov.name === 'Feedback questions' && ex.c['letter-0'] === true, ex);
ok('other issues keep their letter', !(await I(2)).ex.letter || !(await I(2)).ex.letter.ov);
await page.locator('[data-a="pe-done"]').tap(); await W(300);
ok('row shows the new page', (await page.locator('[data-k="row:letter"] .xname').evaluate(e => e.childNodes[0].textContent.trim())) === 'Feedback questions');
await page.locator('[data-a="bk-item"][data-x="letter"]').first().tap(); await W();
ok('its checklist checks off', (await I()).ex.letter.ov.items[0].done === true);
// map label follows
await page.locator('[data-a="hero-view"][data-v="map"]').tap(); await W();
ok('map shows the new page', (await page.locator('button.mp[data-x="letter"] em').textContent()) === 'ask');
await page.locator('[data-a="hero-view"][data-v="bar"]').tap(); await W();
// from the pop-up, with a back arrow
await page.locator('.brow [data-a="extra"][data-x="letter"]').tap(); await W(300);
ok('pop-up title follows the change', (await h3()) === 'Feedback questions');
await page.locator('#sheet [data-a="pe-open"]').tap(); await W(300);
ok('pop-up has Edit page too', (await h3()) === 'Edit page' && await page.locator('[data-a="pe-back"]').count() === 1);
await page.locator('[data-a="pe-type"][data-t=""]').first().tap(); await W(300);
ex = (await I()).ex.letter;
ok('back to the usual letter, old checks kept', !ex.ov && ex.c['letter-0'] === true, ex);
await page.locator('input[data-f="pename"]').fill('Letter to readers'); await page.locator('input[data-f="pename"]').press('Tab'); await W(300);
ex = (await I()).ex.letter;
ok('renaming just this issue keeps the checklist', ex.ov && ex.ov.type === null && ex.ov.name === 'Letter to readers' && ex.ov.items[0].done === true, ex);
await page.locator('[data-a="pe-back"]').tap(); await W(300);
ok('back arrow returns to the page', (await h3()) === 'Letter to readers');
await page.locator('#sheet [data-a="pe-open"]').tap(); await W(300);
await page.locator('.btnrow [data-a="pe-type"][data-t=""]').tap(); await W(300);
ex = (await I()).ex.letter;
ok('going back after a rename keeps checks', !ex.ov && ex.c['letter-0'] === true, ex);
await page.locator('[data-a="pe-done"]').tap(); await W(300);
ok('Done goes back to the pop-up', (await h3()) === 'Letter from the artist');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
// extras pages edit
await page.locator('[data-a="bk-toggle"][data-k^="row:x"]').first().tap(); await W(400);
await page.locator('.brow.open [data-a="pe-open"]').first().tap(); await W(300);
await page.locator('[data-a="xp-place"][data-v="before"]').tap(); await W();
await page.locator('[data-a="xp-type"][data-t="recap"]').tap(); await W();
const xp0 = (await I()).xp.find(x => x.place === 'before');
ok('extras page type and spot change from Edit page', xp0 && xp0.type === 'recap', xp0 && [xp0.type, xp0.place]);
await page.locator('[data-a="pe-done"]').tap(); await W(300);
ok('Done from a row closes the sheet', await page.locator('#sheet.open').count() === 0);

// J: insert pages off and on, one issue at a time
await page.locator('.tabbtn[data-t="print"]').tap(); await W();
await page.locator('[data-a="inserts-toggle"][data-i="1"]').tap(); await W();
ok('insert switch is per issue', (await I()).inserts === false && (await I(2)).inserts === true);
ok('book math leaves out the insert', (await page.locator('.sec[data-sec="i-count"]').textContent()).includes('Cover sheet (4) + story paper (24) = 28 pages'));
await page.locator('.tabbtn[data-t="pages"]').tap(); await W();
ok('no insert rows on the Pages tab', await page.locator('[data-k="row:title"], [data-k="row:letter"]').count() === 0 && await page.locator('[data-k="row:fc"]').count() === 1);
await page.locator('[data-a="hero-view"][data-v="map"]').tap(); await W();
ok('map has 28 pages', await page.locator('.map .mp:not(.spacer)').count() === 28);
await page.locator('[data-a="hero-view"][data-v="bar"]').tap(); await W();
await page.locator('.tabbtn[data-t="print"]').tap(); await W();
ok('print tab picks two colors', await page.locator('.swrow [data-a="color-pick"]').count() === 2);
await page.goto('http://localhost:8765/index.html#/p/crucibleborn'); await W(300);
ok('issue 1 card shows two colors, issue 2 shows three', await page.locator('.icard').nth(0).locator('.trio .sw').count() === 2 && await page.locator('.icard').nth(1).locator('.trio .sw').count() === 3);
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/paper'); await W(300);
ok('paper screen says no insert for issue 1', (await page.locator('.prow').nth(1).textContent()).includes('No insert'));
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(300);
await page.locator('.tabbtn[data-t="print"]').tap(); await W();
await page.locator('[data-a="inserts-toggle"][data-i="1"]').tap(); await W();
await page.locator('.tabbtn[data-t="pages"]').tap(); await W();
ok('insert rows come back', await page.locator('[data-k="row:title"]').count() === 1);

// K: every icon can be the bar buddy
await page.goto('http://localhost:8765/index.html#/settings'); await W(300);
ok('19 bar buddies', await page.locator('[data-a="set-mascot"]').count() === 19);
await page.locator('[data-a="set-mascot"][data-m="tone"]').evaluate(e => e.click()); await W();
await page.reload(); await W(400);
ok('a new buddy sticks after reload', (await S()).settings.mascot === 'tone');
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
