// Version 15, part 2: lettering counts, finding words in the script, each panel's own lines, clearing cover and
// extras pages, going back to an earlier save (on the real mix-ups from December 4), and opening without signal.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP www.thecrucibleborn.com 127.0.0.1'] });
const SITE = 'http://www.thecrucibleborn.com:8765/';
const KEY = 'crucibleborn-progress-v1';
const GOOD = 'github_pat_' + 'C'.repeat(40);
const now = fs.readFileSync('/home/claude/cbp/old/her-data-1205.json', 'utf8');          // Dec 5: Issue 3 cleared and re-pasted
const before = fs.readFileSync('/home/claude/cbp/old/her-data-1204c.json', 'utf8');      // 9:01 PM Dec 4: Issue 3 still has its Thumbnails
const earlier = fs.readFileSync('/home/claude/cbp/old/her-data-1204a.json', 'utf8');     // 7:53 PM Dec 4: before the paste into Issue 2
const script = fs.readFileSync('/home/claude/cbp/fixtures/issue3-script.txt', 'utf8');
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const W = (pg, ms) => pg.waitForTimeout(ms || 250);
const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const iss = async (pg, n) => (await S(pg)).projects[0].issues[n - 1];
const head = pg => pg.locator('#sheet .sh-head h3').evaluate(e => e.childNodes[0].textContent.trim());

// ---- GitHub, with three saves in the history ----
const saves = [
  { sha: 'c3', date: '2026-12-05T05:52:54Z', text: now },
  { sha: 'c2', date: '2026-12-05T03:01:09Z', text: before },
  { sha: 'c1', date: '2026-12-05T01:53:40Z', text: earlier },
];
const log = [];
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS' };
const json = (route, status, obj) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(obj) });
async function gh(route) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  if (url.hostname === 'raw.githubusercontent.com') return route.fulfill({ status: 404, headers: cors, body: '' });
  const p = url.pathname.replace('/repos/thecrucibleborn/thecrucibleborn/', '');
  if (p === 'commits' && method === 'GET') { log.push('LIST ' + url.searchParams.get('page')); return json(route, 200, url.searchParams.get('page') === '1' ? saves.map(c => ({ sha: c.sha, commit: { committer: { date: c.date }, message: 'Update progress tracker data' } })) : []); }
  if (p === 'contents/progress.json' && method === 'GET') {
    const ref = url.searchParams.get('ref');
    if (ref && ref !== 'tracker-data') { const c = saves.find(x => x.sha === ref); log.push('AT ' + ref); return c ? route.fulfill({ status: 200, headers: cors, contentType: 'text/plain', body: c.text }) : json(route, 404, {}); }
    log.push('PULL');
    return json(route, 200, { sha: 'c3', content: Buffer.from(now).toString('base64') });
  }
  if (p === 'contents/progress.json' && method === 'PUT') { log.push('PUT'); const b = JSON.parse(req.postData()); saves[0].text = Buffer.from(b.content, 'base64').toString('utf8'); return json(route, 200, { content: { sha: 'c' + (log.length + 9) } }); }
  return json(route, 404, {});
}
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.route('https://api.github.com/**', gh);
await ctx.route('https://raw.githubusercontent.com/**', gh);
await ctx.addInitScript(([k, s, t]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem(k + '-github-key', t); localStorage.setItem(k + '-hero', 'map'); sessionStorage.setItem('seeded', '1'); } }, [KEY, now, GOOD]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('dialog', x => x.accept());
await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 900);

// ---- lettering counts ----
const lc = await page.evaluate(() => window.__cbp.letterCount('P1 RA\nPEMO: Hi there\nBaba: Oh, what\nSFX: BOOM\nCAPTION: Later that night\nPage 5, P2: not a balloon\nNote: skip this\nReverend Mother Laud: Quiet.\nPemo is behind them'));
ok('balloons, captions and sound effects are counted apart', lc.balloons === 3 && lc.captions === 1 && lc.sfx === 1 && lc.words === 8 && lc.who.PEMO === 1 && lc.who.BABA === 1 && lc.who['REVEREND MOTHER LAUD'] === 1, lc);
await page.locator('[data-a="tab"][data-t="script"]').tap(); await W(page, 300);
// Issue 3 was pasted before the whole script was kept, so paste it once more
await page.locator('#main .imptext').fill(script); await W(page, 300);
ok('pasting again only adds the issue notes', (await page.locator('#main .impsum').textContent()).includes("Your notes up top go in the issue's Notes.") && !(await page.locator('#main .impsum').textContent()).includes('Page notes'));
await page.locator('#main .impbox [data-a="imp-go"]').tap(); await W(page, 400);
let i3 = await iss(page, 3);
ok('so nothing on the pages doubled', i3.pg[19].note === 'When Pemo cries, Toll grows them a flower from the patch.' && i3.script && i3.notes.startsWith('NOTES'));
const letSum = await page.locator('#main .letfield .fine').first().textContent();
ok('the Script tab sums up the lettering', /^\d+ balloons, \d+ captions? and \d+ sound effects?, about [\d,]+ words\. The pink bars are the wordiest pages\.$|^\d+ balloons(, \d+ captions?)?( and \d+ sound effects?)?, about [\d,]+ words\. The pink bars are the wordiest pages\.$/.test(letSum.trim()), letSum);
ok('page by page starts closed', await page.locator('#main details.mini[data-pkey="letpages"]:not([open])').count() === 1);
await page.locator('#main details.mini[data-pkey="letpages"] > summary').tap(); await W(page, 250);
const rows = await page.locator('#main .letrow').count(), heavy = await page.locator('#main .letrow.heavy').count();
ok('every page with lines gets a bar, the wordiest quarter in pink', rows >= 20 && heavy === Math.max(1, Math.round(rows / 4)), [rows, heavy]);
await page.locator('#main .letrow').first().tap(); await W(page, 400);
ok('tapping a bar opens that page with its script', (await head(page)) === 'Page 1' && await page.locator('#sheet .ctab[data-t="script"].on').count() === 1);
const line1 = await page.locator('#sheet .letline').textContent();
ok("the page's Script tab says how much lettering it holds and who talks most", /^\d+ balloons?.*, [\d,]+ words?\. Most lines: [A-Z]+ \(\d+\)/.test(line1) && line1.includes('PATTY'), line1);

// ---- each panel's own lines ----
await page.locator('[data-a="sheet-next"]').tap(); await W(page, 300);
await page.evaluate(() => { const d = document.querySelector('#sheet details.psec[data-pkey="panels"]'); if (d) d.open = true; }); await W(page, 200);
const tags = await page.locator('#sheet .pnl .pntag').allTextContents();
ok('page 2 panels show their row from the script', JSON.stringify(tags.slice(0, 5)) === JSON.stringify(['RA', 'RA', 'RA', 'RB', 'RB']), tags);
await page.locator('#sheet .pnname[data-k="0"]').tap(); await W(page, 300);
const pn1 = await page.locator('#sheet .pnscript').textContent();
ok('an open panel shows its lines from the script', pn1.startsWith('P1 RA\nDudley is lost in thought') && !pn1.includes('P2 RA'), pn1.slice(0, 60));
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- find in the script (version 16: from the magnifier in the header) ----
await page.locator('#hdr [data-a="find-sheet"]').tap(); await W(page, 400);
await page.locator('#sheet input[data-f="sfind"]').fill('Toll'); await W(page, 300);
const res = await page.locator('#sheet .findres .fine').first().textContent();
ok('finding Toll lists the lines and pages', /^\d+ lines on \d+ pages\. Tap one to open the page\.$/.test(res), res);
ok('every result marks the word', await page.locator('#sheet .findlist li').count() > 3 && await page.locator('#sheet .findlist li').evaluateAll(lis => lis.every(li => li.querySelector('mark') && /toll/i.test(li.querySelector('mark').textContent))));
ok('typing keeps the cursor in the box', await page.evaluate(() => document.activeElement && document.activeElement.dataset.f === 'sfind'));
await page.locator('#sheet .findlist button').first().tap(); await W(page, 500);
ok('a result opens its page with the word marked', await page.locator('#sheet .ctabbody mark').count() > 0 && /toll/i.test(await page.locator('#sheet .ctabbody mark').first().textContent()));
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
await page.locator('#hdr [data-a="find-sheet"]').tap(); await W(page, 400);
ok('Issue 2 has scripts too, so you can look in every issue', await page.locator('#sheet .tg[data-a="find-all"]').count() === 1);
await page.locator('#sheet .tg[data-a="find-all"]').tap(); await W(page, 300);
ok('every issue brings in Issue 2 results', (await page.locator('#sheet .findlist b').allTextContents()).some(t => t.startsWith('Issue 2, page')));
await page.locator('#sheet input[data-f="sfind"]').fill('zzqx'); await W(page, 250);
ok('no match says so', (await page.locator('#sheet .findres').textContent()).includes('No "zzqx" in any script or page notes.'));
await page.locator('#sheet input[data-f="sfind"]').fill(''); await W(page, 200);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- clear a cover page and an extras page ----
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await W(page, 250);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W(page, 250);
await page.evaluate(() => {
  const st = window.__cbp.state, P = st.projects[0], is3 = P.issues[2], t = P.extras[0];
  is3.ex[t.id] = Object.assign(is3.ex[t.id] || {}, { s: 0, h: 1.5, note: 'Front cover idea', c: { [t.items[0].id]: true } });
  const x = is3.xp[0]; x.note = 'Compendium draft'; x.h = 2; if (!x.items.length) x.items.push({ id: 'it1', text: 'Write it', done: true }); else x.items[0].done = true;
});
await page.locator('#main [data-a="extra"]').first().tap(); await W(page, 400);
ok('cover pages have Edit page, then a red Clear this page', JSON.stringify(await page.locator('#sheet .pebtn button').allTextContents()) === JSON.stringify(['Edit page']) && JSON.stringify(await page.locator('#sheet .dangerrow button').allTextContents()) === JSON.stringify(['Clear this page']));
await page.locator('#sheet .dangerrow [data-a="clr-open"]').tap(); await W(page, 300);
const xt = await page.locator('#sheet .tg').evaluateAll(els => els.map(e => `${e.dataset.k}:${e.classList.contains('on') ? 'on' : 'off'}:${e.querySelector('small').textContent}`));
ok('the cover page clear lists checklist, notes and hours, all on', JSON.stringify(xt) === JSON.stringify(['list:on:1 of ' + (await page.evaluate(() => window.__cbp.state.projects[0].extras[0].items.length)) + ' steps checked off', "notes:on:This page's notes", 'hours:on:1.5 hours']), xt);
await page.locator('#sheet .tg[data-k="list"]').tap(); await page.locator('#sheet .tg[data-k="hours"]').tap();
await page.locator('#sheet input[data-f="clrword"]').fill('clear'); await W(page, 150);
await page.locator('#sheet [data-a="clr-go"]').tap(); await W(page, 400);
let e3 = (await iss(page, 3)).ex[(await S(page)).projects[0].extras[0].id];
ok('switched off, the checklist and hours stay, and you land back on the page', !e3.note && e3.h === 1.5 && Object.keys(e3.c).length === 1 && await page.locator('#sheet .pebtn').count() === 1);
await page.locator('#sheet .dangerrow [data-a="clr-open"]').tap(); await W(page, 300);
await page.locator('#sheet input[data-f="clrword"]').fill('CLEAR'); await W(page, 150);
await page.locator('#sheet [data-a="clr-go"]').tap(); await W(page, 400);
e3 = (await iss(page, 3)).ex[(await S(page)).projects[0].extras[0].id];
ok('switched on, the checklist and hours clear too', !e3.h && !Object.keys(e3.c).length && e3.s === 0);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
await page.evaluate(() => document.querySelector('#main [data-a="xp-open"]').click()); await W(page, 400);
await page.locator('#sheet .dangerrow [data-a="clr-open"]').tap(); await W(page, 300);
await page.locator('#sheet input[data-f="clrword"]').fill('CLEAR'); await W(page, 150);
await page.locator('#sheet [data-a="clr-go"]').tap(); await W(page, 400);
const x0 = (await iss(page, 3)).xp[0];
ok('an extras page clears the same way', !x0.note && !x0.h && x0.items.every(i => !i.done) && x0.s === 0 && x0.items.length >= 1);
await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);

// ---- go back in time ----
await page.evaluate(() => window.__cbp.push()); await W(page, 500);
ok('the Story section has Go back in time', await page.locator('#main [data-a="rs-open"][data-i="3"]').count() === 1);
await page.locator('#main [data-a="rs-open"]').tap(); await W(page, 600);
ok('it lists the saves by day, newest first', (await head(page)) === 'Go back in time' && await page.locator('#sheet [data-a="rs-pick"]').count() === 3 && (await page.locator('#sheet [data-a="rs-pick"]').first().textContent()).includes('(latest)') && log.includes('LIST 1'));
await page.locator('#sheet [data-a="rs-pick"][data-k="1"]').tap(); await W(page, 600);
const cmp = await page.locator('#sheet .rstable tbody tr').evaluateAll(trs => trs.map(tr => [...tr.cells].map(c => c.textContent).join('|') + (tr.classList.contains('diff') ? ' *' : '')));
ok('the 9 PM save shows Thumbnails on 19 pages then and 0 now', cmp.includes('Thumbnails|19 pages|0 pages *') && cmp.includes('Story pages|24|24') && cmp.some(r => r.startsWith('Scripts|0 pages|24 pages')), cmp);
ok('it opened that save straight from the API', log.includes('AT c2'));
await page.locator('#sheet [data-a="rs-stages"]').tap(); await W(page, 500);
i3 = await iss(page, 3);
ok('bringing back the stage checks puts Thumbnails on pages 1 to 19', i3.pg.map((p, k) => !!p.d.thumbs === k < 19).every(Boolean) && i3.pg.slice(0, 19).every(p => p.pn.every(x => x.d.thumbs)));
ok('and leaves the scripts, panels and notes alone', i3.pg.every(p => p.script) && i3.pg[1].pn.length === 9 && i3.pg[19].note && i3.notes.startsWith('NOTES'));
await page.locator('#undo').tap(); await W(page, 300);
ok('Undo takes it back', (await iss(page, 3)).pg.every(p => !p.d.thumbs));
await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 600);
await page.locator('#main [data-a="rs-open"]').tap(); await W(page, 600);
await page.locator('#sheet [data-a="rs-pick"][data-k="2"]').tap(); await W(page, 600);
const cmp2 = await page.locator('#sheet .rstable tbody tr').evaluateAll(trs => trs.map(tr => [...tr.cells].map(c => c.textContent).join('|')));
ok('the 7:53 PM save shows Issue 2 before the paste', cmp2.includes('Story pages|22|24') && cmp2.includes('Extras pages|2|4') && cmp2.some(r => r.startsWith('Scripts|0 pages|24 pages')), cmp2);
await page.locator('#sheet [data-a="rs-all"]').tap(); await W(page, 500);
const i2 = await iss(page, 2);
ok('bringing back all of Issue 2 undoes the mix-up', i2.pages === 22 && i2.pg.length === 22 && i2.pg.every(p => !p.script && !p.pn.length) && i2.pg.filter(p => p.d.thumbs).length === 22 && i2.xp.length === 2 && i2.n === 2);
ok('other issues are untouched', (await iss(page, 3)).pg.every(p => p.script) && (await iss(page, 1)).pages === 21);
ok('the toast says when it came from', (await page.locator('#toast').textContent()).includes('Issue 2 is back the way it was at'));

// ---- back online ----
const pulls = log.filter(l => l === 'PULL').length;
await page.evaluate(() => window.dispatchEvent(new Event('online'))); await W(page, 600);
ok('coming back online checks GitHub again', log.filter(l => l === 'PULL').length > pulls);
await ctx.close();

// ---- opening without signal ----
{
  const c2 = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await c2.route('https://api.github.com/**', r => r.fulfill({ status: 404, body: '{}' }));
  await c2.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); } }, [KEY, now]);
  const p2 = await c2.newPage();
  p2.on('pageerror', e => errs.push('offline pageerror: ' + e.message));
  await p2.goto('http://localhost:8765/index.html#/p/crucibleborn/i/3'); await W(p2, 600);
  const ready = await p2.evaluate(async () => { const r = await Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise(res => setTimeout(() => res(false), 5000))]); return r; });
  ok('the offline helper installs', ready);
  await p2.reload(); await W(p2, 600);
  ok('and looks after the page', await p2.evaluate(() => !!navigator.serviceWorker.controller));
  await c2.setOffline(true);
  await p2.reload(); await W(p2, 800);
  ok('with no signal the tracker still opens, with your progress', (await p2.locator('#main').textContent()).includes('Story') && (await p2.evaluate(() => window.__cbp.state.projects[0].issues[2].pages)) === 24);
  await c2.setOffline(false);
  await c2.close();
}
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
