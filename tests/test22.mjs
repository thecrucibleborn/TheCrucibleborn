// Versions 13 to 15: paste a whole issue's script on the Script tab of Story (pages, panel counts, notes, switches), keep
// it in a box you can edit and update the pages from, swipe between pages, and the print guide on the site.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const KEY = 'crucibleborn-progress-v1';
const d = JSON.parse(fs.readFileSync('/home/claude/cbp/old/her-data-1204.json', 'utf8'));
d.projects[0].guide = 'https://claude.ai/artifact/AC2TNs2dDewm76DLAwpfo7';
const script = fs.readFileSync('/home/claude/cbp/fixtures/issue3-script.txt', 'utf8');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
let fails = 0, dialogs = [], answer = true;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:8765' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem(k + '-hero', 'map'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(d)]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('dialog', x => { dialogs.push(x.message()); if (answer) x.accept(); else x.dismiss(); });
const cdp = await ctx.newCDPSession(page);
const W = ms => page.waitForTimeout(ms || 220);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const iss = async n => (await S()).projects[0].issues[n - 1];
const head = () => page.locator('#sheet .sh-head h3').evaluate(e => e.childNodes[0].textContent.trim());
const toastText = () => page.locator('#toast').textContent();
async function swipe(x0, y0, x1, y1, ms = 160) {
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
  for (let k = 1; k <= 6; k++) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * k / 6, y: y0 + (y1 - y0) * k / 6 }] });
    await page.waitForTimeout(ms / 6);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await W(120);
}
const mid = async sel => { const b = await page.locator(sel).first().boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/3'); await W(500);
let st = await S();
ok('newest version', st.v === 19, st.v);
ok('the old guide link moves to the site', st.projects[0].guide === 'https://www.thecrucibleborn.com/print-guide/', st.projects[0].guide);

// The parser on her Issue 3 script
const parsed = await page.evaluate(t => window.__cbp.parseScript(t), script);
const want = { 1: 4, 2: 9, 3: 10, 4: 6, 5: 10, 6: 6, 7: 4, 8: 5, 9: 6, 10: 4, 11: 8, 12: 5, 13: 3, 14: 6, 15: 6, '16&17': 4, 18: 4, 19: 5, 20: 6, 21: 7, 22: 6, 23: 9, 24: 8 };
const got = Object.fromEntries(parsed.pages.map(b => [b.nums.join('&'), b.panels]));
ok('23 page headings, with 16 & 17 as one', parsed.pages.length === 23 && JSON.stringify(Object.keys(got)) === JSON.stringify(Object.keys(want)), Object.keys(got));
ok('panel counts come from the P lines', JSON.stringify(got) === JSON.stringify(want), got);
ok('the notes and key above PAGE 1 stay out', parsed.pre && !parsed.pages.some(b => b.text.includes('ADD CONTENT WARNING') || b.text.includes('XCU= Extreme')));
const flags = Object.fromEntries(parsed.pages.filter(b => b.flags.length).map(b => [b.nums.join('&'), b.flags.join('; ')]));
ok('it spots the doubled and skipped panel numbers', JSON.stringify(flags) === JSON.stringify({ 2: 'has P5 twice', 8: 'skips P3', 19: 'skips P2', 23: 'has P3 twice' }), flags);
ok('"P3 thru p6 a small squares" is a note, not a panel', parsed.pages.find(b => b.nums[0] === 16).text.includes('P3 thru p6 a small squares'));
ok('a spread keeps its heading, single pages lose theirs', parsed.pages.find(b => b.nums[0] === 16).text.startsWith('PAGE 16 & 17\n(TWO PAGE SPREAD') && parsed.pages[0].text.startsWith('P1 FULL\nScarlet, Dudley and Patty'));
ok('the rhymes after page 1 stay with page 1', parsed.pages[0].text.includes('NAME IT') && parsed.pages[0].text.endsWith('You name it, you name it!'));
ok('it reads CHAPTER 3 from the top', parsed.chapter === 3 && parsed.chapterLine === 'CHAPTER 3');
ok('page notes up top are found, with their pages', JSON.stringify(parsed.notes.map(n => n.nums)) === JSON.stringify([[5], [6, 7, 8], [20], [21], [23]]), parsed.notes.map(n => n.nums));
ok('a note keeps its panel, a range keeps its pages', parsed.notes[0].text.startsWith('P2: As Aim starts to rise') && parsed.notes[1].text.startsWith('Pages 6 to 8: In the panels where') && parsed.notes[2].text === 'When Pemo cries, Toll grows them a flower from the patch.');
const other = await page.evaluate(() => {
  const P = window.__cbp.parseScript;
  const a = P('PAGE ONE\nPANEL 1\nWide shot\nPANEL 2\n\nPage Two\nPanel 1\nPAGE TWENTY-ONE (3 panels)\nP1\nP2\nP3');
  const b = P('Pages 6-8\nP1\nP2\nPAGE 9 and 10\nP1 thru P4 are small\nP1\nPage 5, P2: a note, not a heading\nPage break');
  return [a.pages.map(x => x.nums.join('&') + ':' + x.panels), b.pages.map(x => x.nums.join('&') + ':' + x.panels), a.pre, b.pre];
});
ok('PAGE ONE, Panel 1 and ranges work too', JSON.stringify(other) === JSON.stringify([['1:2', '2:1', '21:3'], ['6&7&8:2', '9&10:1'], false, false]), other);

// Paste the whole script into Issue 3 from the Script tab of Story
const M = sel => page.locator('#main ' + sel);
const B = sel => page.locator('#main .impbox ' + sel);
const chip = async n => (await M('.impc').nth(n).allTextContents())[0];
const whole = script.replace(/\s+$/, '');
const storyName = await page.locator('.sec[data-sec="i-story"] .sectitle').first().textContent();
ok('the section is called Story', storyName.trim() === 'Story', storyName);
ok('Story has two views', JSON.stringify(await page.locator('.sec[data-sec="i-story"] .heroseg button').allTextContents()) === JSON.stringify(['Pages', 'Panels']));
ok('and the issue has four tabs, with Script second', JSON.stringify(await page.locator('.tabs .tabbtn').allTextContents()) === JSON.stringify(['Pages', 'Script', 'Print', 'Checklist']));
await page.locator('[data-a="tab"][data-t="script"]').tap(); await W(350);
ok('the Script tab has the paste box', await M('.imptext[data-i="3"]').count() === 1 && await M('[data-a="imp-paste"][data-i="3"]').count() === 1);
ok('before pasting: switches on, the button waits, no pages yet', await B('.tg[data-k="script"].on').count() === 1 && await B('.tg[data-k="panels"].on').count() === 1 && await B('.tg[data-k="grow"]').count() === 0 && await B('[data-a="imp-go"]').isDisabled() && (await M('.field > span').allTextContents()).some(t => t.includes('No pages have a script yet')));
await page.evaluate(t => navigator.clipboard.writeText(t), script.replace(/\n/g, '\r\n'));
await M('[data-a="imp-paste"]').tap(); await W(400);
const sum = await M('.impsum').textContent();
ok('the preview counts the pages, the spread and the notes', sum === "Found 24 pages in the script, with 16 & 17 as a spread. Your notes up top go in the issue's Notes. Page notes go on pages 5, 6, 7, 8, 20, 21 and 23.", sum);
ok('it is the right issue, so no warning', await M('.impwarn').count() === 0);
ok('one chip per heading, four flagged', await M('.impc').count() === 23 && await M('.impc.flag').count() === 4);
ok('chips read like "2 · 9 panels" and the spread says so', (await chip(1)) === '29 panels' && (await chip(15)) === '16 & 17spread', [await chip(1), await chip(15)]);
const looks = await M('.impcheck li').allTextContents();
ok('Worth a look lists the four', JSON.stringify(looks) === JSON.stringify(['Page 2 has P5 twice.', 'Page 8 skips P3.', 'Page 19 skips P2.', 'Page 23 has P3 twice.']), looks);
ok('the box holds the script with plain line breaks', (await M('.imptext').inputValue()) === script);
ok('the spread note sits under the panel switch', (await B('.tg[data-k="panels"] small').textContent()).includes('Spreads like 16 & 17 stay at 0'));
ok('a switch for the issue Notes, on', (await B('.tg[data-k="inotes"].on b').textContent()) === "Put the notes up top in the issue's Notes");
ok('the page notes switch shows an example from the script', (await B('.tg[data-k="notes"].on small').textContent()) === 'Lines up top like "Page 5, P2: As Aim starts to rise…" also go in that page\'s Notes.', await B('.tg[data-k="notes"] small').textContent());
await B('.tg[data-k="panels"]').tap(); await W();
ok('turning panels off says so and is remembered', (await B('.tg[data-k="panels"] small').textContent()) === 'Panel counts stay the way they are.' && JSON.parse(await page.evaluate(k => localStorage.getItem(k + '-imp'), KEY)).panels === false);
ok('the box keeps its text when a switch flips', (await M('.imptext').inputValue()) === script);
await B('.tg[data-k="panels"]').tap(); await W();
await B('[data-a="imp-go"]').tap(); await W(400);
let i3 = await iss(3);
ok('every page gets its script', i3.pg.every(p => p.script) && i3.pg[0].script.startsWith('P1 FULL') && i3.pg[23].script.startsWith('P1 RA\nLATER THAT NIGHT'));
ok('both spread pages get the spread', i3.pg[15].script === i3.pg[16].script && i3.pg[15].script.startsWith('PAGE 16 & 17'));
ok('panel counts land, spreads stay at 0', JSON.stringify(i3.pg.map(p => p.pn.length)) === JSON.stringify([4, 9, 10, 6, 10, 6, 4, 5, 6, 4, 8, 5, 3, 6, 6, 0, 0, 4, 5, 6, 7, 6, 9, 8]), i3.pg.map(p => p.pn.length));
ok('new panels start with the stages the page already had', i3.pg.every(p => p.pn.every(x => JSON.stringify(Object.keys(x.d).sort()) === JSON.stringify(Object.keys(p.d).filter(k => st.projects[0].stages.find(s => s.id === k && s.panel)).sort()))));
ok('the page notes land on their pages', i3.pg[4].note.startsWith('P2: As Aim starts to rise, Toll reaches down') && [5, 6, 7].every(k => i3.pg[k].note.startsWith('Pages 6 to 8: In the panels where Aim and Pemo')) && i3.pg[19].note === 'When Pemo cries, Toll grows them a flower from the patch.' && i3.pg[20].note.startsWith('Toll watches the sibling argument') && i3.pg[22].note.startsWith('When Pik copies') && i3.pg.filter(p => p.note).length === 7);
ok("the notes up top land in the issue's Notes", i3.notes === parsed.top && i3.notes.startsWith('NOTES') && i3.notes.includes('ADD CONTENT WARNING') && i3.notes.includes('Page 20: When Pemo cries') && i3.notes.includes('KEY') && !i3.notes.includes('CHAPTER 3'), i3.notes.slice(0, 80));
ok('the whole script is saved with the issue', i3.script === whole && typeof i3.scriptSplit === 'string');
ok('the toast says it went in', (await toastText()).includes('Added to Issue 3, and Undo takes it back.'), await toastText());
ok('the Script tab now shows the whole script in a box', (await M('.noteblock.fixedbox > span').textContent()) === 'The whole script' && (await M('.noteview.whole').textContent()) === whole && await M('.imptext').count() === 0);
ok('the box scrolls instead of running down the page', await M('.noteview.whole').evaluate(e => e.scrollHeight > e.clientHeight + 100 && getComputedStyle(e).overflowY === 'auto'));
ok('it says the pages match, with Edit and Paste a new version', (await M('.scriptpane, .sec[data-sec="i-story"]').first().textContent()).includes('The pages match this script.') && await M('.fixedbox [data-a="note-edit"]').count() === 1 && await M('[data-a="imp-new"][data-i="3"]').count() === 1);
ok('and the page list fills in', await M('.pickgrid .pgchip.on').count() === 24 && (await M('.field > span').allTextContents()).includes('Pages with a script: 24 of 24'));
await page.locator('[data-a="tab"][data-t="list"]').first().tap(); await W(300);
ok("the Checklist tab's Notes show them", (await page.locator('.sec[data-sec="i-notes"] .noteview').first().textContent()).startsWith('NOTES'));
await page.locator('[data-a="tab"][data-t="pages"]').first().tap(); await W(300);
await page.locator('#undo').tap(); await W(300);
i3 = await iss(3);
ok('one Undo takes it all back', i3.pg.every(p => !p.script && !p.pn.length && !p.note) && !i3.notes && !i3.script && await M('.imptext').count() === 1);

// Typing into the box works the same, and switches can leave things alone
await M('.imptext').fill(script); await W(300);
ok('the preview follows the box', await M('.impc').count() === 23 && !(await B('[data-a="imp-go"]').isDisabled()));
await B('.tg[data-k="script"]').tap(); await W();
await B('[data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('scripts off: panel counts and notes change, the whole script is still kept', i3.pg.every(p => !p.script) && i3.pg[1].pn.length === 9 && i3.pg[19].note && i3.notes && i3.script === whole);
ok('and the toast says so', (await toastText()).includes('Added to Issue 3.'), await toastText());

// Editing the whole script like notes, then updating the pages from it
await page.evaluate(() => { const p = window.__cbp.state.projects[0].issues[2].pg[0]; while (p.pn.length < 6) p.pn.push({ id: 'n' + p.pn.length + 'x', d: {} }); p.pn[5].d = { ink: true }; });
await M('.fixedbox [data-a="note-edit"]').tap(); await W(300);
ok('Edit opens the whole script in a box, at the top', (await M('textarea.fixed[data-f="wscript"]').inputValue()) === whole && await M('textarea.fixed').evaluate(t => t.scrollTop === 0 && t.selectionStart === 0));
ok('no update box while you type', await M('.impupd').count() === 0);
const edited = whole.replace('Dudley is lost in thought', 'Dudley is lost in thought again').replace('Page 20: When Pemo cries, Toll grows them a flower from the patch.', 'Page 20: When Pemo cries, Toll grows them a pink flower from the patch.');
await M('textarea.fixed').fill(edited); await W(300);
ok('typing saves as you go', (await iss(3)).script === edited);
await M('.fixedbox [data-a="note-done"]').tap(); await W(300);
ok('after Done the pages show as out of date', (await M('.impupd > b').textContent()) === "The pages don't match this script yet." && await M('.impupd [data-a="imp-go"][data-src="saved"]').count() === 1);
ok('the script switch stays off from last time', await B('.tg[data-k="script"]:not(.on)').count() === 1);
await B('.tg[data-k="script"]').tap(); await W();
ok('a page with a different count shows "keeps 6" and a new switch appears', (await chip(0)) === '1keeps 6' && await M('.impc.keep').count() === 1 && await B('.tg[data-k="redo"]').count() === 1, await chip(0));
ok('the new switch explains itself', (await B('.tg[data-k="redo"] small').textContent()) === '1 page has a different number now. Panels with progress get a check first.');
const sum2 = await M('.impsum').textContent();
ok('only the edited notes change', sum2.includes("Your notes up top replace the ones they put in the issue's Notes last time.") && sum2.includes('Page notes change on page 20.'), sum2);
await B('.tg[data-k="redo"]').tap(); await W();
ok('with it on, page 1 would go to 4', (await chip(0)) === '14 panels');
answer = false; dialogs = [];
await M('.impupd [data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('one check before losing a panel with progress', dialogs.length === 1 && dialogs[0] === 'Page 1 would lose panels that have progress or touch-ups. Change it anyway?', dialogs);
ok('saying no keeps that page, the rest still happen', i3.pg[0].pn.length === 6 && i3.pg[1].script.includes('Dudley is lost in thought again') && (await toastText()).includes('Pages updated, and Undo takes it back.'));
ok('the page 20 note is swapped, not doubled', i3.pg[19].note === 'When Pemo cries, Toll grows them a pink flower from the patch.', i3.pg[19].note);
ok("the issue's Notes are swapped too", i3.notes.includes('a pink flower') && !i3.notes.includes('grows them a flower') && (i3.notes.match(/ADD CONTENT WARNING/g) || []).length === 1);
ok('after updating, the pages match again', await M('.impupd').count() === 0 && (await M('.sec[data-sec="i-story"]').textContent()).includes('The pages match this script.'));
answer = true;
await M('.fixedbox [data-a="note-edit"]').tap(); await W(300);
await M('textarea.fixed').fill(edited + '\n'); await W(200);
await M('.fixedbox [data-a="note-done"]').tap(); await W(300);
ok('the change-them-too switch was remembered', await B('.tg[data-k="redo"].on').count() === 1);
ok('scripts that match already are not counted as replaced', (await B('.tg[data-k="script"] small').textContent()) === 'It goes on the Script tab of each page.');
await M('.impupd [data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('saying yes changes it', i3.pg[0].pn.length === 4);
ok('notes still only once', i3.pg[19].note === 'When Pemo cries, Toll grows them a pink flower from the patch.' && (i3.notes.match(/ADD CONTENT WARNING/g) || []).length === 1);
await page.evaluate(k => localStorage.setItem(k + '-imp', JSON.stringify({ script: true, panels: true, redo: false, notes: true, inotes: true })), KEY);

// Paste a new version: it goes through the paste box and replaces the saved script only when added
await page.evaluate(t => navigator.clipboard.writeText(t), whole);
await M('[data-a="imp-new"]').tap(); await W(400);
ok('a new version opens in the paste box with a heads-up', (await M('.imptext').inputValue()) === whole && (await M('.impwarn b').first().textContent()) === 'This issue already has a script.' && (await M('[data-a="imp-clear"]').textContent()) === 'Keep the script I have');
await M('[data-a="imp-clear"]').tap(); await W(300);
ok('Keep the script I have goes back to it', await M('.noteview.whole').count() === 1 && (await iss(3)).script === edited + '\n');

// An issue with no pages yet takes its page count from the script
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/4'); await W(500);
ok('an empty issue shows the paste box on the Script tab', await M('.scriptpane .imptext[data-i="4"]').count() === 1);
await M('.imptext').fill(script); await W(300);
ok('it notices the script says CHAPTER 3', (await M('.impwarn b').textContent()) === 'This script says CHAPTER 3, and this is Issue 4.' && await M('.impwarn [data-a="imp-move"][data-to="3"]').count() === 1);
ok('it offers to make the pages, switched on', (await B('.tg[data-k="grow"].on b').textContent()) === 'Give this issue 24 pages');
await B('.tg[data-k="grow"]').tap(); await W();
ok('without them everything is past the end', await M('.impc.past').count() === 23);
await B('.tg[data-k="grow"]').tap(); await W();
await B('[data-a="imp-go"]').tap(); await W(400);
let i4 = await iss(4);
ok('Issue 4 now has 24 pages with scripts, panels and notes', i4.pages === 24 && i4.pg.length === 24 && i4.pg.every(p => p.script) && i4.pg[4].pn.length === 10 && i4.pg[19].note && i4.notes);
ok('the toast says it went in', (await toastText()).includes('Added to Issue 4.'), await toastText());

// From a page's empty Script tab to the issue's Script tab; the wrong issue gets a warning and a way over
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(500);
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await W(300);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(300);
await page.locator('.pg[data-p="4"]').tap(); await W(400);
await page.locator('#sheet .ctab[data-t="script"]').tap(); await W(300);
ok('an empty Script tab offers the whole-issue paste', await page.locator('#sheet .ctabbody [data-a="script-view"][data-i="2"]').count() === 1);
await page.locator('#sheet .ctabbody [data-a="script-view"]').tap(); await W(400);
ok("it goes to the issue's Script tab", await page.locator('#sheet.open').count() === 0 && await M('.imptext[data-i="2"]').count() === 1 && await page.locator('.tabbtn[data-t="script"].on').count() === 1);
await M('.imptext').fill(script); await W(300);
ok('Issue 2 gets the CHAPTER 3 warning', (await M('.impwarn b').textContent()) === 'This script says CHAPTER 3, and this is Issue 2.');
ok('Issue 2 is 22 pages, and adding 2 starts off', (await B('.tg[data-k="grow"]:not(.on) b').textContent()) === 'Add 2 pages so this issue has 24' && (await B('.tg[data-k="grow"] small').textContent()) === 'The script goes up to page 24 and this issue has 22 now.');
const looks2 = await M('.impcheck li').allTextContents();
ok('so the extra pages are noted', looks2.includes('Pages 23 and 24 are past the end of this issue, so they stay out.') && await M('.impc.past').count() === 2, looks2);
await M('.impwarn [data-a="imp-move"]').tap(); await W(500);
ok('Go to Issue 3 takes the script along, even though Issue 3 has one', (await page.evaluate(() => location.hash)) === '#/p/crucibleborn/i/3' && (await M('.imptext[data-i="3"]').inputValue()) === script && (await M('.impwarn b').first().textContent()) === 'This issue already has a script.');
await M('[data-a="imp-clear"]').tap(); await W(300);
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(500);
ok('and Issue 2 is left with an empty box', (await M('.imptext[data-i="2"]').inputValue()) === '');
await M('.imptext').fill('PAGE 5\nP1\nAim waits.\nP2\nPemo yells.\n\nPAGE 6\nP1'); await W(300);
const looks3 = await M('.impcheck li').allTextContents();
ok('a short paste lists how many pages it skips', looks3.includes('The script has nothing for 20 pages.'), looks3);
await B('[data-a="imp-go"]').tap(); await W(400);
const i2 = await iss(2);
ok('page 5 got 2 panels and page 6 got 1, nothing else changed', i2.pages === 22 && i2.pg[4].pn.length === 2 && i2.pg[5].pn.length === 1 && i2.pg.filter(p => p.script).length === 2 && i2.pg[4].script === 'P1\nAim waits.\nP2\nPemo yells.');
await M('.pickgrid [data-a="script-page"][data-p="4"]').tap(); await W(400);
ok('a page number on the Script tab opens that page with its script', (await head()) === 'Page 5' && (await page.locator('#sheet .noteview.script').textContent()) === 'P1\nAim waits.\nP2\nPemo yells.');
await page.locator('#sheet .sh-head .close').tap(); await W(300);
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await W(300);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(300);

// Swiping between pages
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/3'); await W(500);
await page.locator('.pg[data-p="2"]').tap(); await W(400);
let c = await mid('#sheet .pgbar-row');
await swipe(320, c.y, 110, c.y + 10);
ok('swipe left goes to the next page', (await head()) === 'Page 4');
await swipe(110, c.y, 320, c.y - 8);
ok('swipe right goes back', (await head()) === 'Page 3');
await swipe(150, c.y, 240, c.y + 160);
ok('a mostly up-and-down drag does nothing', (await head()) === 'Page 3');
await page.evaluate(() => { document.querySelector('#sheet .panel').scrollTop = 0; }); await W(150);
c = await mid('#sheet .pgbar-row');
await swipe(320, c.y, 110, c.y, 1200);
ok('a slow drag does nothing', (await head()) === 'Page 3');
await swipe(8, c.y, 260, c.y);
ok('the edge swipe is not taken as Back either', (await page.evaluate(() => location.hash)) === '#/p/crucibleborn/i/3');
ok('a swipe from the screen edge is left alone', (await head()) === 'Page 3');
await page.locator('[data-a="sheet-prev"]').tap(); await page.locator('[data-a="sheet-prev"]').tap();
ok('the arrows still work and slide too', (await head()) === 'Page 1' && await page.locator('#sheet .panel.slide-r').count() === 1);
await W(400);
c = await mid('#sheet .pgbar-row');
await swipe(110, c.y, 320, c.y);
ok('swiping back from page 1 nudges instead', (await head()) === 'Page 1' && await page.locator('#sheet .panel.bump-r').count() === 1);
await page.evaluate(() => { document.querySelector('#sheet details.psec[data-pkey="notes"]').open = true; }); await W(250);
await page.locator('#sheet details.psec[data-pkey="notes"] [data-a="note-edit"]').tap(); await W(250);
const ta = await mid('#sheet details.psec[data-pkey="notes"] textarea');
await swipe(330, ta.y, 100, ta.y);
ok('a swipe that starts in a text box is for the text', (await head()) === 'Page 1');
await page.locator('#sheet details.psec[data-pkey="notes"] [data-a="note-done"]').tap(); await W(250);
await page.evaluate(() => { document.querySelector('#sheet .panel').scrollTop = 0; }); await W(150);
c = await mid('#sheet .pgbar-row');
await swipe(320, c.y, 110, c.y);
ok('swipes still work after that', (await head()) === 'Page 2' && await page.locator('#sheet .panel.slide-l').count() === 1);
// Chrome swallows a tap that lands right after a fling, like a phone does, so give it a moment.
await W(700);
await page.locator('#sheet .sh-head .close').tap(); await W(300);
await page.locator('.pg[data-p="23"]').tap(); await W(400);
await swipe(320, c.y, 110, c.y);
ok('the last page nudges the other way', (await head()) === 'Page 24' && await page.locator('#sheet .panel.bump-l').count() === 1);
await W(700);
await page.locator('#sheet .sh-head .close').tap(); await W(300);
// cover and extras pages
await page.locator('#main [data-a="extra"]').first().tap(); await W(400);
const t1 = await head();
c = await mid('#sheet .pgbar-row');
await swipe(320, c.y, 110, c.y);
const t2 = await head();
ok('cover and extras pages swipe too', t1 !== t2, [t1, t2]);
await swipe(110, c.y, 320, c.y);
ok('and back', (await head()) === t1);
await W(700);
await page.locator('#sheet .sh-head .close').tap(); await W(300);

// The Print tab links to the guide on the site
await page.locator('[data-a="tab"][data-t="print"]').first().tap(); await W(300);
ok('the Print tab links to the new guide page', await page.locator('a[href="https://www.thecrucibleborn.com/print-guide/"]').count() === 1);

// Visitors
{
  await page.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(300);
  await page.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await page.locator('[data-a="tab"][data-t="pages"]').first().tap(); await W(300);
  ok('a visitor gets no Script tab and no Clear button', await page.locator('[data-a="tab"][data-t="script"]').count() === 0 && await page.locator('.tabs .tabbtn').count() === 3 && await M('.imptext').count() === 0 && await page.locator('[data-a="clr-open"]').count() === 0);
  await page.locator('.pg[data-p="4"]').tap(); await W(400);
  await swipe(320, (await mid('#sheet .pgbar-row')).y, 110, (await mid('#sheet .pgbar-row')).y);
  ok('a visitor can swipe pages', (await head()) === 'Page 6');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
