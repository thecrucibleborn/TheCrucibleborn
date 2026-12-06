// Version 16: extras that follow the story page count, Delete page, a clear that takes everything, touch-up
// suggestions per issue, Find in the header, checkpoints, page turns, the word limit and Spot blacks. (Version 16 also
// added a Step-back check stage, and version 17 took it back out.)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP www.thecrucibleborn.com 127.0.0.1'] });
const SITE = 'http://www.thecrucibleborn.com:8765/';
const KEY = 'crucibleborn-progress-v1';
const GOOD = 'github_pat_' + 'D'.repeat(40);
const now = fs.readFileSync('/home/claude/cbp/old/her-data-1205b.json', 'utf8');   // Dec 5 evening, version 15
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const W = (pg, ms) => pg.waitForTimeout(ms || 250);
const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const iss = async (pg, n) => (await S(pg)).projects[0].issues[n - 1];
const head = pg => pg.locator('#sheet .sh-head h3').evaluate(e => e.childNodes[0].textContent.trim());

// ---- GitHub ----
const saves = [{ sha: 'a'.repeat(40), date: '2026-12-06T00:10:09Z', text: now, msg: 'Update progress tracker data' }];
const log = [];
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS' };
const json = (route, status, obj) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(obj) });
let puts = 0;
async function gh(route) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  if (url.hostname === 'raw.githubusercontent.com') return route.fulfill({ status: 404, headers: cors, body: '' });
  const p = url.pathname.replace('/repos/thecrucibleborn/thecrucibleborn/', '');
  if (p === 'commits' && method === 'GET') { log.push('LIST'); return json(route, 200, url.searchParams.get('page') === '1' ? saves.map(c => ({ sha: c.sha, commit: { committer: { date: c.date }, message: c.msg } })) : []); }
  if (p === 'contents/progress.json' && method === 'GET') {
    const ref = url.searchParams.get('ref');
    if (ref && ref !== 'tracker-data') { const c = saves.find(x => x.sha === ref); log.push('AT ' + ref.slice(0, 6)); return c ? route.fulfill({ status: 200, headers: cors, contentType: 'text/plain', body: c.text }) : json(route, 404, {}); }
    log.push('PULL');
    return json(route, 200, { sha: 'blob0', content: Buffer.from(saves[0].text).toString('base64') });
  }
  if (p === 'contents/progress.json' && method === 'PUT') {
    const b = JSON.parse(req.postData()), sha = String(++puts).padStart(40, 'c');
    log.push('PUT ' + b.message);
    saves.unshift({ sha, date: new Date().toISOString(), text: Buffer.from(b.content, 'base64').toString('utf8'), msg: b.message });
    return json(route, 200, { content: { sha: 'blob' + puts }, commit: { sha } });
  }
  return json(route, 404, {});
}
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.route('https://api.github.com/**', gh);
await ctx.route('https://raw.githubusercontent.com/**', gh);
await ctx.addInitScript(([k, s, t]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem(k + '-github-key', t); localStorage.setItem(k + '-tab', 'print'); sessionStorage.setItem('seeded', '1'); } }, [KEY, now, GOOD]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('dialog', x => x.accept());
await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 1000);

// ---- version 16 brings Spot blacks (version 17 took its Step-back check back out) ----
let st = await S(page);
ok('Spot blacks goes in after Inks, and there is no Step-back check', JSON.stringify(st.projects[0].stages.map(s => s.id)) === JSON.stringify(['thumbs', 'pencils', 'letters', 'inks', 'blacks', 'tones']) && st.projects[0].stages.every(s => s.on), st.projects[0].stages.map(s => s.id));
ok('Spot blacks can go panel by panel', st.projects[0].stages.find(s => s.id === 'blacks').panel === true);
ok('the progress bar buddy is bigger', await page.locator('.bar .mascot').first().evaluate(e => e.getBoundingClientRect().width) === 60);

// ---- the calculator ----
ok('Pages and sheets has two counters, story and extras', JSON.stringify(await page.locator('#main .cntrow label').allTextContents()) === JSON.stringify(['Story pages', 'Extras pages']) && await page.locator('#main input[data-f="pages"]').inputValue() === '22' && await page.locator('#main input[data-f="xpcount"]').inputValue() === '6');
ok('the sum reads as one line, with a little sheet for each sheet', (await page.locator('#main .calc .eq').textContent()) === '22 story + 6 extras = 28 pages' && await page.locator('#main .sheetdots i').count() === 7 && await page.locator('#main .calc.ok').count() === 1);
const plusY = await page.locator('#main [data-a="xp-step"][data-d="1"]').evaluate(e => e.getBoundingClientRect().top + window.scrollY);
await page.locator('#main [data-a="xp-step"][data-d="-1"]').tap(); await W(page, 300);
await page.locator('#main [data-a="xp-step"][data-d="-1"]').tap(); await W(page, 300);
let i2 = await iss(page, 2);
ok('one fewer extra takes away the last blank one', i2.xp.length === 4 && i2.pages === 22);
ok('the counters stay put while the sum changes below them', Math.abs(await page.locator('#main [data-a="xp-step"][data-d="1"]').evaluate(e => e.getBoundingClientRect().top + window.scrollY) - plusY) < 1);
ok('two open pages show as a half-empty last sheet and a warning', await page.locator('#main .sheetdots i.part').count() === 1 && (await page.locator('#main .calc .st').textContent()).includes('7 sheets hold 28 pages, so 2 pages would print blank.'));
ok('three ways to fill them', JSON.stringify(await page.locator('#main .fixrow button').allTextContents()) === JSON.stringify(['Add 2 extras pages', 'Make it 24 story pages', 'Take away 2 blank extras']));
await page.locator('#main .fixrow [data-a="xp-add"]').tap(); await W(page, 300);
ok('Add 2 extras fills the sheet again', (await iss(page, 2)).xp.length === 6 && await page.locator('#main .fixrow').count() === 0);
// the story count changes and the extras follow
await page.locator('#main [data-a="pages-step"][data-d="1"]').tap(); await W(page, 400);
i2 = await iss(page, 2);
ok('one more story page takes away one blank extra', i2.pages === 23 && i2.xp.length === 5 && (await page.locator('#toast').textContent()).includes('Took away 1 blank extras page so every sheet stays full.'), [i2.pages, i2.xp.length]);
await page.locator('#main input[data-f="pages"]').fill('20'); await page.locator('#main input[data-f="pages"]').press('Enter'); await page.locator('#main input[data-f="pages"]').blur(); await W(page, 400);
i2 = await iss(page, 2);
ok('20 story pages adds blank extras back up to 28', i2.pages === 20 && i2.xp.length === 8, [i2.pages, i2.xp.length]);
await page.locator('#main input[data-f="pages"]').fill('10'); await page.locator('#main input[data-f="pages"]').blur(); await W(page, 400);
i2 = await iss(page, 2);
ok('a big cut keeps about as many extras and drops sheets instead', i2.pages === 10 && i2.xp.length === 6 && (i2.pages + i2.xp.length) % 4 === 0, [i2.pages, i2.xp.length]);
await page.evaluate(() => window.__cbp.state.projects[0].issues[1].xp[0].note = 'Aereth history');
await page.locator('#main input[data-f="pages"]').fill('22'); await page.locator('#main input[data-f="pages"]').blur(); await W(page, 400);
i2 = await iss(page, 2);
ok('an extra with notes never gets taken away', i2.pages === 22 && i2.xp.length === 6 && i2.xp.some(x => x.note === 'Aereth history'), [i2.pages, i2.xp.length]);
await page.locator('#main .tg[data-a="fill-toggle"]').tap(); await W(page, 300);
await page.locator('#main [data-a="pages-step"][data-d="-1"]').tap(); await W(page, 300);
i2 = await iss(page, 2);
ok('with the switch off, extras stay put', i2.fill === false && i2.pages === 21 && i2.xp.length === 6 && await page.locator('#main .fixrow').count() === 1);
await page.locator('#main .tg[data-a="fill-toggle"]').tap(); await W(page, 300);
await page.locator('#main [data-a="pages-step"][data-d="1"]').tap(); await W(page, 300);
ok('back on, the switch keeps every sheet full again', (await iss(page, 2)).fill === undefined && (await iss(page, 2)).pages + (await iss(page, 2)).xp.length === 28);

// ---- delete a story page ----
await page.locator('.tabs [data-a="tab"][data-t="pages"], [data-a="tab"][data-t="pages"]').first().tap(); await W(page, 400);
await page.evaluate(() => { const p = window.__cbp.state.projects[0].issues[1]; p.pg[4].note = 'PAGE FIVE NOTE'; p.pg[5].note = 'PAGE SIX NOTE'; p.scriptIns = { top: '', pages: { 5: 'five', 6: 'six', 7: 'seven' } }; });
await page.locator('.pg[data-p="4"]').tap(); await W(page, 500);
await page.evaluate(() => { const pn = document.querySelector('#sheet .panel'); pn.scrollTop = pn.scrollHeight; }); await W(page, 200);
ok('a story page ends with Clear and Delete, both red', JSON.stringify(await page.locator('#sheet .dangerrow button').allTextContents()) === JSON.stringify(['Clear this page', 'Delete this page']) && await page.locator('#sheet .dangerrow .btn.warn').count() === 2);
ok('the line under them says how they differ', (await page.locator('#sheet .dangerfine').textContent()) === 'Clear empties this page and keeps it in the book. Delete takes the page out of the book.');
await page.locator('#sheet [data-a="del-open"]').tap(); await W(page, 400);
ok('Delete page 5 explains what moves', (await head(page)) === 'Delete page 5' && (await page.locator('#sheet .lead').textContent()).includes('Pages 6 to 22 move up one, so page 6 becomes page 5.'));
ok('and says a blank extra keeps the sheets full, and that the script keeps its numbers', (await page.locator('#sheet').textContent()).includes('To keep every sheet full, 1 blank extras page gets added.') && (await page.locator('#sheet').textContent()).includes('still has the old page numbers'));
ok('the button waits for DELETE', await page.locator('#sheet [data-a="del-go"]').isDisabled());
await page.locator('#sheet input[data-f="delword"]').fill('delete'); await W(page, 150);
ok('typing it turns the button on', !(await page.locator('#sheet [data-a="del-go"]').isDisabled()));
await page.locator('#sheet [data-a="del-go"]').tap(); await W(page, 500);
i2 = await iss(page, 2);
ok('page 5 is gone and page 6 moved up', i2.pages === 21 && i2.pg[4].note === 'PAGE SIX NOTE' && !i2.pg.some(p => p.note === 'PAGE FIVE NOTE'));
ok('a blank extra filled the gap', i2.xp.length === 7 && i2.pages + i2.xp.length === 28);
ok('the script notes record moved with the pages', JSON.stringify(i2.scriptIns.pages) === JSON.stringify({ 5: 'six', 6: 'seven' }), i2.scriptIns && i2.scriptIns.pages);
ok('the toast says so', (await page.locator('#toast').textContent()).includes('Page 5 is deleted. Added 1 blank extras page so every sheet stays full.'));
await page.locator('#undo').tap(); await W(page, 500);
i2 = await iss(page, 2);
ok('Undo brings page 5 back', i2.pages === 22 && i2.xp.length === 6);

// ---- delete an extras page ----
await page.evaluate(() => document.querySelectorAll('#main [data-a="xp-open"]')[1].click()); await W(page, 500);
await page.evaluate(() => { const pn = document.querySelector('#sheet .panel'); pn.scrollTop = pn.scrollHeight; }); await W(page, 200);
ok('an extras page has Edit page, then red Clear and Delete', JSON.stringify(await page.locator('#sheet .pebtn button').allTextContents()) === JSON.stringify(['Edit page']) && JSON.stringify(await page.locator('#sheet .dangerrow button').allTextContents()) === JSON.stringify(['Clear this page', 'Delete this page']));
await page.locator('#sheet [data-a="del-open"]').tap(); await W(page, 300);
ok('it names the page', (await page.locator('#sheet .lead').textContent()) === 'Compendium entry 2 comes out of the book with its checklist and notes.');
await page.locator('#sheet input[data-f="delword"]').fill('DELETE'); await W(page, 100);
await page.locator('#sheet [data-a="del-go"]').tap(); await W(page, 400);
ok('the extras page is gone', (await iss(page, 2)).xp.length === 5);
await page.locator('#undo').tap(); await W(page, 400);
await page.evaluate(() => document.querySelector('#main [data-a="extra"]').click()); await W(page, 400);
await page.evaluate(() => { const pn = document.querySelector('#sheet .panel'); pn.scrollTop = pn.scrollHeight; }); await W(page, 200);
ok('cover pages get Clear only', JSON.stringify(await page.locator('#sheet .dangerrow button').allTextContents()) === JSON.stringify(['Clear this page']) && (await page.locator('#sheet .dangerfine').textContent()) === 'Clear empties this page. It stays in the book.');
await page.locator('#sheet [data-a="clr-open"]').tap(); await W(page, 300);
ok('the cover page clear starts with everything on', await page.locator('#sheet .tg:not(.on)').count() === 0);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- clearing a page starts with everything on ----
await page.evaluate(() => { const p = window.__cbp.state.projects[0].issues[0].pg[0]; p.h = 2; });
await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 600);
await page.locator('.pg[data-p="0"]').tap(); await W(page, 400);
await page.locator('#sheet [data-a="clr-open"]').tap(); await W(page, 300);
ok('Clear page 1 starts with every switch on, stage checks too', await page.locator('#sheet .tg').count() >= 3 && await page.locator('#sheet .tg:not(.on)').count() === 0 && await page.locator('#sheet .tg[data-k="stages"].on').count() === 1);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- touch-up suggestions stay with their issue ----
await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 600);
await page.locator('.pg[data-p="0"]').tap(); await W(page, 400);
await page.evaluate(() => document.querySelectorAll('#sheet details.psec[data-pkey="fx"]').forEach(d => { d.open = true; })); await W(page, 200);
const sugg2 = await page.locator('#sheet details.mini[data-pkey="sugg"] .chipbtn').allTextContents();
const other2 = await page.locator('#sheet details.mini[data-pkey="sugg-other"] .chipbtn').allTextContents();
ok("Issue 2 has no touch-ups yet, so Issue 1's wait under From other issues", sugg2.length === 0 && other2.some(t => t.includes('Add Hymni chin')) && other2.some(t => t.includes('Add sigils')), [sugg2.length, other2.length]);
await page.evaluate(() => { document.querySelector('#sheet details.mini[data-pkey="sugg-other"]').open = true; });
await page.locator('#sheet details.mini[data-pkey="sugg-other"] .chipbtn', { hasText: 'Add sigils' }).first().tap(); await W(page, 400);
ok('picking one adds it to this page', (await iss(page, 2)).pg[0].fx.some(f => f.text === 'Add sigils'));
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 600);
await page.locator('.pg[data-p="0"]').tap(); await W(page, 400);
await page.evaluate(() => document.querySelectorAll('#sheet details.psec[data-pkey="fx"]').forEach(d => { d.open = true; })); await W(page, 200);
const sugg3 = await page.locator('#sheet details.mini[data-pkey="sugg"] .chipbtn').allTextContents();
const other3 = await page.locator('#sheet details.mini[data-pkey="sugg-other"] .chipbtn').allTextContents();
ok('used in two issues now, Add sigils is a regular in Issue 3; Hymni chin is not', sugg3.some(t => t.includes('Add sigils')) && !sugg3.some(t => t.includes('Hymni')) && other3.some(t => t.includes('Add Hymni chin')), [sugg3, other3.length]);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- Find lives in the issue header ----
ok('the magnifier sits next to the issue arrows', await page.locator('#hdr .hnav [data-a="find-sheet"]').count() === 1);
await page.locator('[data-a="pview"][data-v="script"]').tap(); await W(page, 300);
ok('the Script tab has no find box anymore', await page.locator('#main input[data-f="sfind"]').count() === 0);
await page.locator('#hdr [data-a="find-sheet"]').tap(); await W(page, 400);
ok('the Find sheet opens on the box', (await head(page)) === 'Find' && await page.evaluate(() => document.activeElement && document.activeElement.dataset.f === 'sfind'));
await page.locator('#sheet input[data-f="sfind"]').fill('Pemo'); await W(page, 300);
ok('it lists lines from scripts and notes', /^\d+ lines on \d+ pages\. Tap one to open the page\.$/.test(await page.locator('#sheet .findres .fine').first().textContent()) && await page.locator('#sheet .findlist li').count() > 3);
await page.locator('#sheet .findlist button').first().tap(); await W(page, 500);
ok('a result opens the page with the word marked', (await head(page)).startsWith('Page') && await page.locator('#sheet mark').count() > 0);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
await page.locator('#hdr [data-a="find-sheet"]').tap(); await W(page, 300);
ok('the words are still there when you come back', await page.locator('#sheet input[data-f="sfind"]').inputValue() === 'Pemo');
await page.locator('#sheet .tg[data-a="find-all"]').tap(); await W(page, 300);
ok('every issue brings in Issue 2', (await page.locator('#sheet .findlist b').allTextContents()).some(t => t.startsWith('Issue 2, page')));
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- page turns ----
await page.locator('[data-a="pview"][data-v="turns"]').tap(); await W(page, 300);
ok('Story has a Page turns tab', await page.locator('#main .trow').count() > 10);
const firstRow = await page.locator('#main .trow').first().locator('.tp').allTextContents();
ok('page 1 is a right-hand page, across from the insert', firstRow[0] === 'Insert' && firstRow[1].replace(/\s/g, '') === 'R1', firstRow);
await page.locator('#main [data-a="turn-toggle"][data-p="5"]').tap(); await W(page, 300);
await page.locator('#main [data-a="turn-toggle"][data-p="8"]').tap(); await W(page, 300);
const sums = await page.locator('#main .turnsum li').allTextContents();
ok('page 6 lands after a turn, page 9 can get spotted early', sums.length === 2 && sums[0].startsWith('Page 6 is a left-hand page') && sums[1].startsWith('Page 9 is a right-hand page, so readers can spot it while they read page 8'), sums);
await page.evaluate(() => { window.__cbp.state.projects[0].issues[2].xp[0].place = 'before'; });
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(page, 200);
await page.locator('[data-a="pview"][data-v="turns"]').tap(); await W(page, 300);
ok('an extra up front flips the sides', (await page.locator('#main .turnsum li').first().textContent()).startsWith('Page 6 is a right-hand page'));
await page.evaluate(() => { window.__cbp.state.projects[0].issues[2].xp[0].place = 'after'; });
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(page, 200);
await page.locator('.pg[data-p="5"]').tap(); await W(page, 400);
await page.evaluate(() => { document.querySelector('#sheet details.psec[data-pkey="turn"]').open = true; }); await W(page, 150);
ok("the page's own sheet says which side it's on", (await page.locator('#sheet details.psec[data-pkey="turn"] .cnt').textContent()) === 'Big moment' && (await page.locator('#sheet details.psec[data-pkey="turn"] .fine').textContent()).startsWith('Page 6 is a left-hand page.'));
await page.locator('#sheet .tg[data-a="big-toggle"]').tap(); await W(page, 300);
ok('and can unmark the big moment', !(await iss(page, 3)).pg[5].big);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- the word limit ----
await page.locator('[data-a="pview"][data-v="script"]').tap(); await W(page, 300);
await page.evaluate(() => { document.querySelector('#main details.mini[data-pkey="letpages"]').open = true; }); await W(page, 150);
ok('no limit yet, so the wordiest quarter is pink', await page.locator('#main .letrow.over').count() === 0 && await page.locator('#main .letrow.heavy').count() > 0);
await page.locator('#main input[data-f="wordlimit"]').fill('150'); await page.locator('#main input[data-f="wordlimit"]').blur(); await W(page, 400);
const overRows = await page.locator('#main .letrow.over b').allTextContents();
ok('a 150-word limit flags the pages over it', (await S(page)).projects[0].wordLimit === 150 && overRows.length >= 1 && await page.locator('#main .letrow.heavy').count() === 0 && (await page.locator('#main .letfield > .fine').first().textContent()).includes('over your 150-word limit'), overRows);
const pOver = +overRows[0] - 1;
await page.evaluate(() => { document.querySelector('#main details.mini[data-pkey="letpages"]').open = true; });
await page.locator('#main .letrow.over').first().tap(); await W(page, 500);
ok("that page's Script tab says how far over it is", /^\d+ words, which is \d+ over your 150-word limit\.$/.test(await page.locator('#sheet .overnote span').textContent()));
await page.locator('#sheet [data-a="nowc-toggle"]').tap(); await W(page, 300);
ok("Don't flag this page turns it off for that page only", (await iss(page, 3)).pg[pOver].nowc === true && (await page.locator('#sheet .overnote.off').count()) === 1);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
await page.evaluate(() => { document.querySelector('#main details.mini[data-pkey="letpages"]').open = true; }); await W(page, 150);
ok('the bar for that page is not red anymore', !(await page.locator('#main .letrow.over b').allTextContents()).includes(String(pOver + 1)));
await page.locator('#main input[data-f="wordlimit"]').fill(''); await page.locator('#main input[data-f="wordlimit"]').blur(); await W(page, 300);
ok('emptying the box turns it off', (await S(page)).projects[0].wordLimit === 0);

// ---- clear an issue takes everything ----
await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 600);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(page, 300);
await page.evaluate(() => { const p = window.__cbp.state.projects[0].issues[1]; p.todos.push({ id: 't1', text: 'Order paper', done: false }); p.otherHours = 3; });
await page.locator('#main [data-a="clr-open"][data-scope="issue"]').tap(); await W(page, 400);
const keys = await page.locator('#sheet .tg').evaluateAll(els => els.map(e => e.dataset.k + (e.classList.contains('on') ? '' : ':off')));
ok('Clear Issue 2 lists the pages, extras, script, notes and checklist, all on', JSON.stringify(keys) === JSON.stringify(['pages', 'xp', 'whole', 'inotes', 'ck', 'ohours']), keys);
ok('with Story pages on, the page switches stay hidden', await page.locator('#sheet .tg[data-k="script"]').count() === 0 && (await page.locator('#sheet').textContent()).includes('Turn off Story pages to keep the pages'));
await page.locator('#sheet .tg[data-k="pages"]').tap(); await W(page, 250);
ok('turning it off shows what is on the pages', await page.locator('#sheet .tg[data-k="script"].on').count() === 1);
await page.locator('#sheet .tg[data-k="pages"]').tap(); await W(page, 250);
await page.locator('#sheet input[data-f="clrword"]').fill('CLEAR'); await W(page, 150);
await page.locator('#sheet [data-a="clr-go"]').tap(); await W(page, 500);
i2 = await iss(page, 2);
ok('Issue 2 is empty: no pages, extras, script, notes or checklist', i2.pages === 0 && i2.pg.length === 0 && i2.xp.length === 0 && !i2.script && !i2.notes && !Object.keys(i2.ck).length && !i2.todos.length && !i2.otherHours);
ok('the title, colors and insert stay', i2.colors.story === 'yellow' && i2.colors.insert === 'pink' && i2.inserts !== false);
ok('and the Story section starts over with the page counter', await page.locator('#main .sec[data-sec="i-story"] input[data-f="pages"]').count() === 1);
await page.locator('#undo').tap(); await W(page, 500);
i2 = await iss(page, 2);
ok('Undo brings it all back', i2.pages === 22 && i2.xp.length === 6 && !!i2.script);

// ---- checkpoints ----
await page.evaluate(() => window.__cbp.push()); await W(page, 800);
const putsBefore = log.filter(l => l.startsWith('PUT')).length;
await page.locator('.pg[data-p="3"]').tap(); await W(page, 400);
await page.locator('#sheet [data-a="stage-next"]').tap(); await W(page, 300);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 6000);
ok('a change waits a while before it saves, so there are fewer saves', log.filter(l => l.startsWith('PUT')).length === putsBefore, log.slice(-3));
await page.evaluate(() => window.__cbp.push()); await W(page, 800);
await page.locator('#main [data-a="rs-open"]').tap(); await W(page, 800);
ok('Go back in time starts with Checkpoints and a box to name one', (await page.locator('#sheet .rsdayh').first().textContent()) === 'Checkpoints' && await page.locator('#sheet form[data-form="checkpoint"]').count() === 1);
await page.locator('#sheet input[name="cpname"]').fill('Before the reorganize'); await page.locator('#sheet form[data-form="checkpoint"] button').tap(); await W(page, 1200);
ok('the checkpoint goes to GitHub with its name in the message', log.some(l => l === 'PUT Checkpoint: Before the reorganize'), log.slice(-4));
st = await S(page);
ok('the checkpoint remembers its save', st.checkpoints.length === 1 && st.checkpoints[0].name === 'Before the reorganize' && /^[0-9a-f]{40}$/.test(st.checkpoints[0].sha));
ok('and shows at the top of the list', (await page.locator('#sheet .chipbtn.cp').first().textContent()).startsWith('Before the reorganize'));
await page.locator('#sheet .chipbtn.cp').first().tap(); await W(page, 800);
ok('opening it loads that save', log.some(l => l === 'AT ' + st.checkpoints[0].sha.slice(0, 6)) && (await page.locator('#sheet .fine').first().textContent()).includes('at the checkpoint Before the reorganize'));
await page.locator('#sheet [data-a="rs-back"]').tap(); await W(page, 300);
await page.locator("#sheet .sh-head .close").tap(); await W(page, 300);
await page.evaluate(() => window.__cbp.push()); await W(page, 800);
const saved = JSON.parse(saves[0].text);
ok('the save on GitHub is version 18 and keeps the checkpoint', saved.v === 18 && saved.checkpoints.length === 1 && saved.checkpoints[0].sha === st.checkpoints[0].sha);

// ---- the page screenshot tab ----
await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 600);
await page.locator('.pg[data-p="1"]').tap(); await W(page, 400);
const tabs = await page.locator('#sheet .ctab').allTextContents();
ok('the first tab says Page screenshot', tabs[0].startsWith('Page screenshot') && tabs[1].startsWith('Script'), tabs);
const tw = page.locator('#sheet .ctwirl');
const was = await tw.getAttribute('aria-expanded');
await tw.tap(); await W(page, 300);
ok('the twirl at the end of the row opens and closes the tabs', (await page.locator('#sheet .ctwirl').getAttribute('aria-expanded')) !== was && (await page.locator('#sheet .ctabbody').count()) === (was === 'true' ? 0 : 1));
await page.locator('#sheet .ctwirl').tap(); await W(page, 300);
ok('and back again', (await page.locator('#sheet .ctwirl').getAttribute('aria-expanded')) === was);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
