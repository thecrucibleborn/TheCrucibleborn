// Versions 14 to 16: Clear page and Clear issue (pick what goes, type CLEAR), tested on the real mix-up from December 4,
// when the Issue 3 script went into Issue 2. Then the script goes where it belongs, notes and all. Since version 16
// every switch starts on, and clearing an issue can take its pages and extras too.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const KEY = 'crucibleborn-progress-v1';
const d = JSON.parse(fs.readFileSync('/home/claude/cbp/old/her-data-1204b.json', 'utf8'));
const script = fs.readFileSync('/home/claude/cbp/fixtures/issue3-script.txt', 'utf8');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
let fails = 0, dialogs = [];
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(d)]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('dialog', x => { dialogs.push(x.message()); x.accept(); });
const W = ms => page.waitForTimeout(ms || 220);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const iss = async n => (await S()).projects[0].issues[n - 1];
const head = () => page.locator('#sheet .sh-head h3').evaluate(e => e.childNodes[0].textContent.trim());
const toastText = () => page.locator('#toast').textContent();
const tgs = () => page.locator('#sheet .tg').evaluateAll(els => els.map(e => `${e.dataset.k}:${e.classList.contains('on') ? 'on' : 'off'}:${e.querySelector('small') ? e.querySelector('small').textContent : ''}`));
const go = () => page.locator('#sheet [data-a="clr-go"]');
const type = async t => { await page.locator('#sheet input[data-f="clrword"]').fill(t); await W(150); };

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(500);
let st = await S();
ok('newest version', st.v === 19, st.v);
let i2 = await iss(2);
ok('starting point: Issue 2 holds the Issue 3 script', i2.pages === 24 && i2.pg.filter(p => p.script).length === 24 && i2.pg.reduce((a, p) => a + p.pn.length, 0) === 137 && i2.pg.filter(p => p.d.thumbs).length === 22);
const thumbs0 = JSON.stringify(i2.pg.map(p => !!p.d.thumbs));

// Clear Issue 2, keeping the Thumbnails checks
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(250);
ok('the Pages view has Clear this issue', await page.locator('#main [data-a="clr-open"][data-scope="issue"][data-i="2"]').count() === 1);
await page.locator('#main [data-a="clr-open"][data-scope="issue"]').tap(); await W(350);
ok('the sheet says what it covers', (await head()) === 'Clear Issue 2' && (await page.locator('#sheet .sh-head h3 small').textContent()) === '24 story pages and 4 extras');
const t1 = await tgs();
ok('everything starts on, the pages and extras too', JSON.stringify(t1) === JSON.stringify(['pages:on:All 24 go, with everything on them, and the page count goes to 0', 'xp:on:4 extras pages, with their checklists and notes', 'ck:on:1 checked off']), t1);
// keep the pages, extras and checklist, and clear what's on the pages
for (const k of ['pages', 'xp', 'ck']) { await page.locator(`#sheet .tg[data-k="${k}"]`).tap(); await W(150); }
const t1b = await tgs();
ok('with Story pages off, what is on the pages shows up, all on', JSON.stringify(t1b) === JSON.stringify(['pages:off:All 24 go, with everything on them, and the page count goes to 0', 'xp:off:4 extras pages, with their checklists and notes', 'ck:off:1 checked off', 'script:on:On 24 pages', 'panels:on:137 panels on 22 pages, with their checks and touch-ups', 'stages:on:Thumbnails on 22 pages']), t1b);
await page.locator('#sheet .tg[data-k="stages"]').tap(); await W(150);
ok('the button waits for CLEAR', await go().isDisabled());
await type('clea');
ok('a partial word does nothing', await go().isDisabled());
await type('clear');
ok('lowercase counts', !(await go().isDisabled()));
await page.locator('#sheet .tg[data-k="script"]').tap(); await page.locator('#sheet .tg[data-k="panels"]').tap(); await W(200);
ok('with every switch off, CLEAR alone does nothing', await go().isDisabled() && (await page.locator('#sheet input[data-f="clrword"]').inputValue()) === 'clear');
await page.locator('#sheet .tg[data-k="script"]').tap(); await page.locator('#sheet .tg[data-k="panels"]').tap(); await W(200);
await type('CLEAR');
await go().tap(); await W(400);
i2 = await iss(2);
ok('scripts and panels are gone', i2.pg.every(p => !p.script && !p.pn.length));
ok('the Thumbnails checks are still there', JSON.stringify(i2.pg.map(p => !!p.d.thumbs)) === thumbs0);
ok('pages and extras stay', i2.pages === 24 && i2.xp.length === 4);
ok('the sheet closes and the toast says so', await page.locator('#sheet.open').count() === 0 && (await toastText()).includes('Issue 2 is cleared. Undo brings it back.'));
await page.locator('#undo').tap(); await W(300);
i2 = await iss(2);
ok('Undo brings it all back', i2.pg.filter(p => p.script).length === 24 && i2.pg.reduce((a, p) => a + p.pn.length, 0) === 137);
await page.locator('#main [data-a="clr-open"][data-scope="issue"]').tap(); await W(350);
ok('the switches start fresh each time', JSON.stringify((await tgs()).map(t => t.split(':').slice(0, 2).join(':'))) === JSON.stringify(['pages:on', 'xp:on', 'ck:on']) && (await page.locator('#sheet input[data-f="clrword"]').inputValue()) === '');
for (const k of ['pages', 'xp', 'ck']) { await page.locator(`#sheet .tg[data-k="${k}"]`).tap(); await W(150); }
await page.locator('#sheet .tg[data-k="stages"]').tap(); await W(150);
await type('CLEAR'); await go().tap(); await W(400);
// back to 22 pages, the way Issue 2 was
await page.locator('[data-a="tab"][data-t="print"]').first().tap(); await W(300);
await page.locator('#cnt-story-2').fill('22'); await page.locator('#cnt-story-2').press('Tab'); await W(400);
i2 = await iss(2);
ok('Issue 2 goes back to 22 pages without a question', i2.pages === 22 && dialogs.length === 0 && i2.pg.filter(p => p.d.thumbs).length === 22, [i2.pages, dialogs]);
ok('and 2 blank extras fill the sheet, the way she did it by hand', i2.xp.length === 6 && i2.pages + i2.xp.length === 28, i2.xp.length);
await page.locator('[data-a="tab"][data-t="pages"]').first().tap(); await W(300);

// Now Issue 3 gets its script
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/3'); await W(500);
await page.locator('[data-a="tab"][data-t="script"]').tap(); await W(300);
await page.locator('#main .imptext').fill(script); await W(300);
ok('no warning in Issue 3', await page.locator('#main .impwarn').count() === 0);
await page.locator('#main .impbox [data-a="imp-go"]').tap(); await W(400);
let i3 = await iss(3);
ok('Issue 3 has its script, panels and notes, and keeps its Thumbnails', i3.pg.every(p => p.script) && i3.pg[1].pn.length === 9 && i3.pg[19].note && i3.pg.filter(p => p.d.thumbs).length === 19);
ok("and the issue's Notes and the whole script", i3.notes.startsWith('NOTES') && i3.script && i3.scriptIns && i3.scriptIns.top === i3.notes);
// Clearing the issue covers the whole script and the issue notes too. Here the pages, extras, issue notes and stage checks stay.
// Clear this issue is at the bottom of the Pages tab now.
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await W(300);
await page.locator('#main [data-a="clr-open"][data-scope="issue"]').tap(); await W(350);
await page.locator('#sheet .tg[data-k="pages"]').tap(); await W(150);
const t0 = await tgs();
ok('Clear Issue 3 lists the whole script and the issue notes', JSON.stringify(t0.map(t => t.split(':').slice(0, 2).join(':'))) === JSON.stringify(['pages:off', 'xp:on', 'whole:on', 'inotes:on', 'ck:on', 'script:on', 'panels:on', 'notes:on', 'stages:on']) && t0[2] === 'whole:on:The pasted script on the Script tab' && t0[3] === 'inotes:on:The Notes on the Checklist tab', t0);
ok('page things are named as page things', JSON.stringify(await page.locator('#sheet .tg b').allTextContents()) === JSON.stringify(['Story pages', 'Extras pages', 'The whole script', 'Issue notes', 'Checklist and to-dos', 'Page scripts', 'Panels', 'Page notes', 'Stage checks']));
for (const k of ['xp', 'inotes', 'ck', 'stages']) { await page.locator(`#sheet .tg[data-k="${k}"]`).tap(); await W(120); }
await type('CLEAR'); await go().tap(); await W(400);
i3 = await iss(3);
ok('the whole script, page scripts, panels and page notes go; issue notes and Thumbnails stay', !i3.script && i3.pg.every(p => !p.script && !p.pn.length && !p.note) && i3.notes.startsWith('NOTES') && i3.pg.filter(p => p.d.thumbs).length === 19 && !(i3.scriptIns && Object.keys(i3.scriptIns.pages).length));
await page.locator('[data-a="tab"][data-t="script"]').tap(); await W(300);
ok('the Script tab is back to the paste box', await page.locator('#main .imptext[data-i="3"]').count() === 1);
await page.locator('#main .imptext').fill(script); await W(300);
ok('pasting again finds the issue notes already there', (await page.locator('#main .impsum').textContent()).includes("Your notes up top are already in the issue's Notes."));
await page.locator('#main .impbox [data-a="imp-go"]').tap(); await W(400);
i3 = await iss(3);
ok('so they are not doubled', (i3.notes.match(/ADD CONTENT WARNING/g) || []).length === 1 && i3.pg[19].note === 'When Pemo cries, Toll grows them a flower from the patch.');

// Clear one page: what it has shows up, the work stays unless switched on
await page.evaluate(() => { const p = window.__cbp.state.projects[0].issues[2].pg[4]; p.fx.push({ id: 'fxa', text: 'eye highlights', done: false, pl: null }, { id: 'fxb', text: 'sigils', done: false, pl: p.pn[1].id }); p.h = 2.5; p.sk = { letters: true }; p.pn[0].d.pencils = true; });
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await W(300);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(300);
await page.locator('.pg[data-p="4"]').tap(); await W(400);
ok('the page has Clear this page at the bottom', await page.locator('#sheet .dangerrow [data-a="clr-open"][data-scope="page"]').count() === 1);
await page.locator('#sheet [data-a="clr-open"]').tap(); await W(350);
ok('Clear page 5, with a way back', (await head()) === 'Clear page 5' && await page.locator('#sheet [data-a="clr-back"]').count() === 1);
const t2 = await tgs();
ok('page switches read for one page, all on', JSON.stringify(t2) === JSON.stringify(["script:on:This page's script", 'panels:on:10 panels, with their checks and touch-ups', 'fx:on:2 touch-ups', "notes:on:This page's notes", 'stages:on:Thumbnails and Pencils', 'skips:on:Lettering', 'hours:on:2.5 hours']), t2);
await page.locator('#sheet [data-a="clr-back"]').tap(); await W(300);
ok('back goes to the page', (await head()) === 'Page 5');
await page.locator('#sheet [data-a="clr-open"]').tap(); await W(350);
for (const k of ['stages', 'skips', 'hours']) await page.locator(`#sheet .tg[data-k="${k}"]`).tap();
await type('CLEAR'); await go().tap(); await W(400);
i3 = await iss(3);
const p5 = i3.pg[4];
ok('you land back on the page', (await head()) === 'Page 5');
ok('script, panels, touch-ups and notes are gone', !p5.script && !p5.pn.length && !p5.fx.length && !p5.note);
ok('switched off, stage checks, the Not needed mark and hours stay', p5.d.thumbs === true && p5.sk.letters === true && p5.h === 2.5);
ok('other pages are untouched', i3.pg[3].script && i3.pg[5].pn.length === 6 && i3.pg[5].note);
await page.locator('#sheet [data-a="clr-open"]').tap(); await W(350);
const t3 = await tgs();
ok('what is left shows up, all on again', JSON.stringify(t3.map(t => t.split(':').slice(0, 2).join(':'))) === JSON.stringify(['stages:on', 'skips:on', 'hours:on']), t3);
await type('Clear'); await go().tap(); await W(400);
i3 = await iss(3);
ok('switched on, they clear too', !Object.keys(i3.pg[4].d).length && !Object.keys(i3.pg[4].sk).length && !i3.pg[4].h);
await page.locator('#sheet [data-a="clr-open"]').tap(); await W(350);
ok('an empty page says so', (await page.locator('#sheet .empty').textContent()) === 'This page is already empty.' && await go().count() === 0);
await page.locator('#sheet .sh-head .close').tap(); await W(300);

// Pictures only go when asked, and Undo brings them back
// (saved the way a real picture would be, so Undo knows about it)
await W(400);
await page.evaluate(k => { const s = JSON.parse(localStorage.getItem(k)); s.projects[0].issues[2].pg[6].pic = { path: 'pictures/crucibleborn/issue-3/page-07-aaa.jpg', sha: 's1', w: 1000, h: 1450, at: 1 }; localStorage.setItem(k, JSON.stringify(s)); }, KEY);
await page.reload(); await W(600);
await page.locator('#main [data-a="clr-open"][data-scope="issue"]').tap(); await W(350);
await page.locator('#sheet .tg[data-k="pages"]').tap(); await W(150);
ok('screenshots show up, saying the GitHub copy stays', (await tgs()).includes('pics:on:On 1 page. The copies on GitHub stay, so Undo can bring them back.'));
for (const k of ['xp', 'whole', 'inotes', 'ck', 'script', 'panels', 'notes', 'stages']) if (await page.locator(`#sheet .tg[data-k="${k}"].on`).count()) await page.locator(`#sheet .tg[data-k="${k}"]`).tap();
await type('CLEAR'); await go().tap(); await W(400);
i3 = await iss(3);
ok('only the picture went', !i3.pg[6].pic && i3.pg[6].script && i3.pg[6].pn.length === 4 && i3.script && i3.pg[6].note);
await page.locator('#undo').tap(); await W(300);
ok('Undo puts the picture back', (await iss(3)).pg[6].pic.path.endsWith('page-07-aaa.jpg'));

console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
