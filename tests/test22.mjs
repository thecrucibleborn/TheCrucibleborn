// Version 13: paste a whole issue's script (pages, panel counts, switches), swipe between pages, and the print guide on the site.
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
ok('newest version', st.v === 13, st.v);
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
const other = await page.evaluate(() => {
  const P = window.__cbp.parseScript;
  const a = P('PAGE ONE\nPANEL 1\nWide shot\nPANEL 2\n\nPage Two\nPanel 1\nPAGE TWENTY-ONE (3 panels)\nP1\nP2\nP3');
  const b = P('Pages 6-8\nP1\nP2\nPAGE 9 and 10\nP1 thru P4 are small\nP1\nPage 5, P2: a note, not a heading\nPage break');
  return [a.pages.map(x => x.nums.join('&') + ':' + x.panels), b.pages.map(x => x.nums.join('&') + ':' + x.panels), a.pre, b.pre];
});
ok('PAGE ONE, Panel 1 and ranges work too', JSON.stringify(other) === JSON.stringify([['1:2', '2:1', '21:3'], ['6&7&8:2', '9&10:1'], false, false]), other);

// Paste the whole script into Issue 3 from the Pages tab
ok('Pages tab has the button', await page.locator('#main [data-a="imp-open"][data-i="3"]').count() === 1);
await page.locator('#main [data-a="imp-open"][data-i="3"]').tap(); await W(350);
ok('the sheet opens', (await head()) === 'Paste the whole script');
ok('before pasting: both switches on, the button waits', await page.locator('#sheet .tg[data-k="script"].on').count() === 1 && await page.locator('#sheet .tg[data-k="panels"].on').count() === 1 && await page.locator('#sheet .tg[data-k="grow"]').count() === 0 && await page.locator('#sheet [data-a="imp-go"]').isDisabled());
await page.evaluate(t => navigator.clipboard.writeText(t), script.replace(/\n/g, '\r\n'));
await page.locator('#sheet [data-a="imp-paste"]').tap(); await W(400);
const sum = await page.locator('#sheet .impsum').textContent();
ok('the preview counts the pages and the spread', sum === 'Found 24 pages in the script, with 16 & 17 as a spread. The notes above the first page stay out.', sum);
ok('one chip per heading, four flagged', await page.locator('#sheet .impc').count() === 23 && await page.locator('#sheet .impc.flag').count() === 4);
const chip = async n => (await page.locator('#sheet .impc').nth(n).allTextContents())[0];
ok('chips read like "2 · 9 panels" and the spread says so', (await chip(1)) === '29 panels' && (await chip(15)) === '16 & 17spread', [await chip(1), await chip(15)]);
const looks = await page.locator('#sheet .impcheck li').allTextContents();
ok('Worth a look lists the four', JSON.stringify(looks) === JSON.stringify(['Page 2 has P5 twice.', 'Page 8 skips P3.', 'Page 19 skips P2.', 'Page 23 has P3 twice.']), looks);
ok('the box holds the script with plain line breaks', (await page.locator('#sheet .imptext').inputValue()) === script);
ok('the spread note sits under the panel switch', (await page.locator('#sheet .tg[data-k="panels"] small').textContent()).includes('Spreads like 16 & 17 stay at 0'));
await page.locator('#sheet .tg[data-k="panels"]').tap(); await W();
ok('turning panels off says so and is remembered', (await page.locator('#sheet .tg[data-k="panels"] small').textContent()) === 'Panel counts stay the way they are.' && JSON.parse(await page.evaluate(k => localStorage.getItem(k + '-imp'), KEY)).panels === false);
ok('the box keeps its text when a switch flips', (await page.locator('#sheet .imptext').inputValue()) === script);
await page.locator('#sheet .tg[data-k="panels"]').tap(); await W();
await page.locator('#sheet [data-a="imp-go"]').tap(); await W(400);
let i3 = await iss(3);
ok('every page gets its script', i3.pg.every(p => p.script) && i3.pg[0].script.startsWith('P1 FULL') && i3.pg[23].script.startsWith('P1 RA\nLATER THAT NIGHT'));
ok('both spread pages get the spread', i3.pg[15].script === i3.pg[16].script && i3.pg[15].script.startsWith('PAGE 16 & 17'));
ok('panel counts land, spreads stay at 0', JSON.stringify(i3.pg.map(p => p.pn.length)) === JSON.stringify([4, 9, 10, 6, 10, 6, 4, 5, 6, 4, 8, 5, 3, 6, 6, 0, 0, 4, 5, 6, 7, 6, 9, 8]), i3.pg.map(p => p.pn.length));
ok('new panels start with the stages the page already had', i3.pg.every(p => p.pn.every(x => JSON.stringify(Object.keys(x.d).sort()) === JSON.stringify(Object.keys(p.d).filter(k => st.projects[0].stages.find(s => s.id === k && s.panel)).sort()))));
ok('the toast says what happened', (await toastText()).includes('Script on 24 pages, panels on 22. Undo takes it back.'), await toastText());
ok('the sheet closes', await page.locator('#sheet.open').count() === 0);
await page.locator('#undo').tap(); await W(300);
i3 = await iss(3);
ok('one Undo takes it all back', i3.pg.every(p => !p.script && !p.pn.length));

// Typing or pasting into the box works the same, and switches can leave scripts alone
await page.locator('#main [data-a="imp-open"][data-i="3"]').tap(); await W(350);
await page.locator('#sheet .imptext').fill(script); await W(300);
ok('the preview follows the box', await page.locator('#sheet .impc').count() === 23 && !(await page.locator('#sheet [data-a="imp-go"]').isDisabled()));
await page.locator('#sheet .tg[data-k="script"]').tap(); await W();
await page.locator('#sheet [data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('scripts off: only panel counts change', i3.pg.every(p => !p.script) && i3.pg[1].pn.length === 9);
ok('and the toast only mentions panels', (await toastText()).includes('Panels on 22.'), await toastText());

// Pages that already have panels: kept unless you say so, with a check before losing progress
await page.evaluate(() => { const p = window.__cbp.state.projects[0].issues[2].pg[0]; while (p.pn.length < 6) p.pn.push({ id: 'n' + p.pn.length + 'x', d: {} }); p.pn[5].d = { ink: true }; });
await page.locator('#main [data-a="imp-open"][data-i="3"]').tap(); await W(350);
await page.locator('#sheet .imptext').fill(script); await W(300);
ok('the script switch stays off from last time', await page.locator('#sheet .tg[data-k="script"]:not(.on)').count() === 1);
await page.locator('#sheet .tg[data-k="script"]').tap(); await W();
ok('a page with a different count shows "keeps 6" and a new switch appears', (await chip(0)) === '1keeps 6' && await page.locator('#sheet .impc.keep').count() === 1 && await page.locator('#sheet .tg[data-k="redo"]').count() === 1, await chip(0));
ok('the new switch explains itself', (await page.locator('#sheet .tg[data-k="redo"] small').textContent()) === '1 page has a different number now. Panels with progress get a check first.');
await page.locator('#sheet .tg[data-k="redo"]').tap(); await W();
ok('with it on, page 1 would go to 4', (await chip(0)) === '14 panels');
answer = false; dialogs = [];
await page.locator('#sheet [data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('one check before losing a panel with progress', dialogs.length === 1 && dialogs[0] === 'Page 1 would lose panels that have progress or touch-ups. Change it anyway?', dialogs);
ok('saying no keeps that page, the rest still happen', i3.pg[0].pn.length === 6 && i3.pg[0].script && i3.pg[1].script);
answer = true;
await page.locator('#main [data-a="imp-open"][data-i="3"]').tap(); await W(350);
await page.locator('#sheet .imptext').fill(script); await W(300);
ok('the change-them-too switch was remembered', await page.locator('#sheet .tg[data-k="redo"].on').count() === 1);
ok('scripts that match already are not counted as replaced', (await page.locator('#sheet .tg[data-k="script"] small').textContent()) === 'It goes on the Script tab of each page.');
await page.locator('#sheet [data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('saying yes changes it', i3.pg[0].pn.length === 4);

// An issue with no pages yet takes its page count from the script
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/4'); await W(500);
ok('an empty issue offers the paste too', await page.locator('#main [data-a="imp-open"][data-i="4"]').count() === 1);
await page.locator('#main [data-a="imp-open"][data-i="4"]').tap(); await W(350);
await page.locator('#sheet .imptext').fill(script); await W(300);
ok('it offers to make the pages', (await page.locator('#sheet .tg[data-k="grow"].on b').textContent()) === 'Give this issue 24 pages');
await page.locator('#sheet .tg[data-k="grow"]').tap(); await W();
ok('without them everything is past the end and nothing can be added', await page.locator('#sheet .impc.past').count() === 23 && await page.locator('#sheet [data-a="imp-go"]').isDisabled());
await page.locator('#sheet .tg[data-k="grow"]').tap(); await W();
await page.locator('#sheet [data-a="imp-go"]').tap(); await W(400);
let i4 = await iss(4);
ok('Issue 4 now has 24 pages with scripts and panels', i4.pages === 24 && i4.pg.length === 24 && i4.pg.every(p => p.script) && i4.pg[4].pn.length === 10);
ok('the toast counts the new pages', (await toastText()).includes('24 new pages, script on 24 pages, panels on 22.'), await toastText());

// A shorter issue gets an offer to add pages; a partial script lists what's missing
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(500);
await page.locator('.pg[data-p="4"]').tap(); await W(400);
await page.locator('#sheet .ctab[data-t="script"]').tap(); await W(300);
ok('an empty Script tab offers the whole-issue paste', await page.locator('#sheet .ctabbody [data-a="imp-open"][data-i="2"]').count() === 1);
await page.locator('#sheet .ctabbody [data-a="imp-open"]').tap(); await W(350);
ok('it opens with a way back to the page', (await head()) === 'Paste the whole script' && await page.locator('#sheet [data-a="imp-close"]').count() === 1);
await page.locator('#sheet [data-a="imp-close"]').tap(); await W(300);
ok('back goes to page 5', (await head()) === 'Page 5');
await page.locator('#sheet .ctabbody [data-a="imp-open"]').tap(); await W(350);
await page.locator('#sheet .imptext').fill(script); await W(300);
ok('Issue 2 is 22 pages, so it offers 2 more', (await page.locator('#sheet .tg[data-k="grow"] b').textContent()) === 'Add 2 pages so this issue has 24' && (await page.locator('#sheet .tg[data-k="grow"] small').textContent()) === 'The script goes up to page 24 and this issue has 22 now.');
await page.locator('#sheet .tg[data-k="grow"]').tap(); await W();
const looks2 = await page.locator('#sheet .impcheck li').allTextContents();
ok('with that off, the extra pages are noted', looks2.includes('Pages 23 and 24 are past the end of this issue, so they stay out.') && await page.locator('#sheet .impc.past').count() === 2, looks2);
await page.locator('#sheet .imptext').fill('PAGE 5\nP1\nAim waits.\nP2\nPemo yells.\n\nPAGE 6\nP1'); await W(300);
const looks3 = await page.locator('#sheet .impcheck li').allTextContents();
ok('a short paste lists how many pages it skips', looks3.includes('The script has nothing for 20 pages.'), looks3);
await page.locator('#sheet [data-a="imp-go"]').tap(); await W(400);
ok('after adding, you land back on page 5 with its script', (await head()) === 'Page 5' && (await page.locator('#sheet .noteview.script').textContent()) === 'P1\nAim waits.\nP2\nPemo yells.');
const i2 = await iss(2);
ok('page 5 got 2 panels and page 6 got 1, nothing else changed', i2.pages === 22 && i2.pg[4].pn.length === 2 && i2.pg[5].pn.length === 1 && i2.pg.filter(p => p.script).length === 2);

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
  await page.locator('#main [data-a="imp-open"]').first().tap(); await W(300);
  ok('a visitor can not paste a script', await page.locator('#sheet.open').count() === 0 && (await toastText()).includes('view only'));
  await page.locator('.pg[data-p="4"]').tap(); await W(400);
  await swipe(320, (await mid('#sheet .pgbar-row')).y, 110, (await mid('#sheet .pgbar-row')).y);
  ok('a visitor can swipe pages', (await head()) === 'Page 6');
}
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
