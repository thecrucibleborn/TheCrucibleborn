// Phase 20, part C: the code both apps share, in shared/both.html. Checks that nothing is written out in both apps, that a
// message stays up longer when it has more words in either one, that a visitor with no key can open More, change the look and
// hold a control to read about it at the live address, that both apps count a page the same way, and that a pasted script
// lands on the right pages. Makes its own data, and nothing goes to GitHub.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', LIVE = 'https://www.thecrucibleborn.com/', DIST = new URL('../dist/', import.meta.url).pathname, KEY = 'crucibleborn-progress-v1', errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 1200) : '')); };
const W = (p, ms) => p.waitForTimeout(ms || 250);
const IPAD = { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 };

// ================= written once =================
{
  const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), both = read('shared/both.html'), app = { 'The tracker': read('src/app.html'), ThumbThumb: read('thumbthumb/app.html') };
  const names = both.match(/\n  return \{\n([\s\S]*?)\n  \};\n/)[1].match(/[\w$]+/g);
  for (const k in app) {
    const again = names.filter(n => new RegExp(`^(?:const|let|var|(?:async )?function) ${n.replace('$', '\\$')}(?![\\w$])`, 'm').test(app[k]));
    ok(`${k} makes nothing of its own that has a name from shared/both.html`, names.length > 60 && !again.length, again);
    const used = names.filter(n => new RegExp(`(?<![\\w$.])${n.replace('$', '\\$')}(?![\\w$])|BOTH\\.${n.replace('$', '\\$')}(?![\\w$])`).test(app[k])); ok(`and it uses most of what's there`, used.length > names.length * .8, names.filter(n => !used.includes(n)));
  }
  // The style and the script of each app, line by line. A line that's in both belongs in shared/both.html.
  const lines = t => new Set([t.match(/<style>([\s\S]*?)<\/style>/)[1], t.slice(t.lastIndexOf('<script>')).replace(/const \{[^{}]*\} = BOTH;/, '')].join('\n').split('\n').map(l => l.trim()).filter(l => l.length > 56 && !/^(\/\/|\/\*|\*)/.test(l)));
  const [a, b] = Object.values(app).map(lines), twice = [...a].filter(l => b.has(l));
  ok('no long line of code is written out in both apps', !twice.length, twice);
  const built = ['index.html', 'thumbthumb/index.html'].map(f => fs.readFileSync(DIST + f, 'utf8')), css = both.match(/<style>\n([\s\S]*?)<\/style>/)[1].split('__FONT__')[1];
  ok('the build puts its style and its script in both', built.every(t => t.includes(css) && t.split('const BOTH = ').length === 2 && !/__(BOTH|BOTHCSS|FONT)__/.test(t)));
}

// ---- made-up data ----
const now = Date.now() - 3600e3, stage = (id, name, icon, panel) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: !!panel });
const pg = (id, o) => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {}, ...o }), pn = (...d) => d.map((x, i) => ({ id: 'n' + i, d: x ? { inks: true } : {} }));
const data = { v: 23, updatedAt: now, settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [], lastBackup: 0,
  projects: [{ id: 'crucibleborn', name: 'Bells', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', guide: '', extras: [], ptypes: [], checklist: [],
    stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib', true), stage('tones', 'Tones', 'tone')],
    issues: [{ id: 'iss1', n: 1, pages: 6, colors: { story: 'babyblue', match: true }, todos: [{ id: 't1', text: 'Buy staples', done: false }], xp: [],
      pg: [pg('g1', { d: { thumbs: true }, pn: pn(1, 0) }), pg('g2', { d: { thumbs: true, inks: true }, sk: { tones: true } }), pg('g3', { d: { thumbs: true }, pn: pn(1, 1, 0) }), pg('g4'), pg('g5', { d: { tones: true } }), pg('g6', { sk: { inks: true }, pn: pn(0, 0) })] },
      { id: 'iss2', n: 2, pages: 6, colors: { story: 'babyblue', match: true }, xp: [], pg: ['k1', 'k2', 'k3', 'k4', 'k5', 'k6'].map(id => pg(id)) }] }] };
async function open(url, { key = false, seed = true, dev = IPAD } = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' }), json = (r, s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  await ctx.route('https://api.github.com/**', r => { const u = r.request().url(), raw = /raw/.test(r.request().headers().accept || ''); if (r.request().method() === 'PUT') return json(r, 200, { content: { sha: 's1' }, commit: { sha: 'c1' } }); return !/progress\.json/.test(u) ? json(r, 404, {}) : raw ? r.fulfill({ status: 200, body: JSON.stringify(data) }) : json(r, 200, { sha: 's0', encoding: 'base64', content: Buffer.from(JSON.stringify(data)).toString('base64') }); });
  await ctx.route('https://raw.githubusercontent.com/**', r => (/progress\.json/.test(r.request().url()) ? json(r, 200, data) : r.fulfill({ status: 404, body: '' })));
  // The live address, with the build behind it: the tracker is at progress/, and ThumbThumb and the looks are next to it.
  await ctx.route(LIVE + '**', r => { let f = new URL(r.request().url()).pathname.slice(1).replace(/^progress\//, ''); if (!f || f.endsWith('/')) f += 'index.html'; return fs.existsSync(DIST + f) ? r.fulfill({ path: DIST + f }) : r.fulfill({ status: 404, body: '' }); });
  await ctx.addInitScript(([k, d, key]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); localStorage.setItem('thumbthumb-key', '0'); if (d) localStorage.setItem(k, d); if (key) localStorage.setItem(k + '-github-key', 'github_pat_' + 'S'.repeat(70)); }, [KEY, seed ? JSON.stringify(data) : '', key]);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(url); await W(p, 1800); return p;
}

// ================= messages =================
// Times each message from when it shows to when it goes.
const watch = p => p.evaluate(() => { const t = document.querySelector('#toast'); let at = 0, say = ''; window.__ups = []; new MutationObserver(() => { const on = t.classList.contains('show'); if (on && !at) { at = performance.now(); say = t.textContent.trim(); } if (!on && at) { window.__ups.push([say, Math.round(performance.now() - at)]); at = 0; } }).observe(t, { attributes: true, attributeFilter: ['class'] }); });
const last = async p => { await p.waitForFunction(() => window.__ups.length, null, { timeout: 12000 }); return p.evaluate(() => window.__ups.pop()); };
const due = (t, least = 0) => Math.max(least, Math.min(7000, Math.max(2400, 1800 + t.length * 45))), near = ([t, ms], least) => ms > due(t, least) - 40 && ms < due(t, least) + 700;
await Promise.all([(async () => {
  const p = await open(SITE + '#/p/crucibleborn/i/1'); await watch(p);
  await p.locator('.tabbtn[data-t="list"]').click(); await W(p); await p.locator('[data-a="todo-toggle"]').first().click(); const short = await last(p);
  ok("the tracker's shortest messages stay 2.4 seconds", short[0] === 'Crossed off' && near(short), short);
  await p.goto(SITE + '#/p/crucibleborn/i/1/pg/3'); await W(p, 600); await p.locator('#sheet [data-a="del-open"]').click(); await W(p); await p.locator('#sheet [data-f="delword"]').fill('DELETE'); await p.locator('#sheet [data-a="del-go"]').click(); const long = await last(p);
  ok('and a longer one stays longer', /^Page 3 is deleted/.test(long[0]) && long[0].length > 40 && near(long, 3200) && long[1] > 3400, long);
  await p.context().close();
})(), (async () => {
  const p = await open(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await watch(p);
  await p.evaluate(() => toast('Nothing to undo')); const short = await last(p); ok("ThumbThumb's go by the same rule", near(short), short);
  const say = 'This board has six pages, and the last two of them face each other at the staples.'; await p.evaluate(t => toast(t), say); const long = await last(p); ok('longer ones too', near(long) && long[1] > 5000, long);
  await p.context().close();
})()]);

// ================= a visitor with no key, at the live address =================
const hold = async (p, sel) => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await W(p, 100); const b = await l.boundingBox(), c = await p.context().newCDPSession(p), at = [{ x: b.x + b.width / 2, y: b.y + b.height / 2 }]; await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at }); await W(p, 750); const t = await p.evaluate(() => (document.querySelector('.holdtip') || {}).textContent || ''); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(p, 200); return [t, await l.getAttribute('title')]; };
{
  const p = await open(LIVE + 'progress/#/settings', { seed: false });
  ok('a visitor gets the view-only tracker', await p.locator('.viewnote').count() === 1);
  await p.evaluate(() => document.querySelectorAll('.setgrp-sum[aria-expanded="false"],[data-a="sec-toggle"][aria-expanded="false"]').forEach(e => e.click())); await W(p, 400);
  const more = await p.evaluate(async () => { const b = [...document.querySelectorAll('#main .morebtn')]; for (const x of b) x.click(); await new Promise(r => setTimeout(r, 200)); const open = b.filter(x => x.textContent === 'Less' && x.title === 'Fold the rest of this away.' && !x.closest('p').nextElementSibling.hidden).length; for (const x of b) x.click(); return [b.length, open, b.filter(x => x.textContent === 'More' && x.closest('p').nextElementSibling.hidden).length]; });
  ok('More opens and folds everywhere in its Settings', more[0] > 2 && more[1] === more[0] && more[2] === more[0], more);
  const [said, title] = await hold(p, '#main .morebtn'); ok('holding a button says what it does', said && said === title, [said, title]);
  ok('and letting go after that leaves it alone', await p.locator('#main .morebtn').first().textContent() === 'More');
  const was = await p.evaluate(() => SKIN.name()); await p.locator('[data-a="skin-look"][data-v="b"]').click(); await W(p, 900); ok('a look changes', was !== 'RISA' && await p.evaluate(() => SKIN.name()) === 'RISA');
  await p.goto(LIVE + 'progress/#/p/crucibleborn/i/1/pg/1'); await W(p, 600); ok("a page's card opens", await p.locator('#sheet .panel').isVisible());
  await p.context().close();
  const t = await open(LIVE + 'thumbthumb/#/p/crucibleborn/i/1', { seed: false });
  ok('and gets the board in ThumbThumb', await t.locator('#board .tile.story').count() === 6, await t.locator('#board .tile.story').count());
  await t.locator('[data-a="set-open"]').click(); await W(t, 500); await t.evaluate(() => document.querySelectorAll('#set .sethead[aria-expanded="false"]').forEach(e => e.click())); await W(t, 400);
  const b = t.locator('#set .morebtn').first(); await b.scrollIntoViewIfNeeded(); await b.click(); await W(t); ok('More opens there too', await b.textContent() === 'Less');
  const [say, tip] = await hold(t, '#set .morebtn'); ok('and holding works the same', say && say === tip && tip === 'Fold the rest of this away.' && await b.textContent() === 'Less', [say, tip]);
  await t.locator('#set [data-a="skin-look"][data-v="a"]').click(); await W(t, 900); ok('a look changes in ThumbThumb', await t.evaluate(() => SKIN.name()) === 'B&W');
  await t.context().close();
}

// ================= one way to count a page =================
{
  const p = await open(SITE + '#/p/crucibleborn/i/1'), t = await open(SITE + 'thumbthumb/#/p/crucibleborn/i/1');
  const said = (page, tile) => page.locator(tile).evaluateAll(a => a.map(e => (/(\d+)% done/.exec(e.getAttribute('aria-label')) || [])[1])), mine = await said(p, '.pg[data-a="page"]'), theirs = await said(t, '#board .tile.story');
  ok('both apps say the same percent for every page', JSON.stringify(mine) === JSON.stringify(theirs) && mine.join() === '50,100,55,0,33,33', [mine, theirs]);
  await p.context().close(); await t.context().close();
}

// ================= a pasted script =================
{
  const p = await open(SITE + '#/p/crucibleborn/i/2');
  const S = 'CHAPTER 2\nNOTES\nADD A MAP OF TOWN\nPage 5, P2: Mo starts to climb, and Bee holds the rope\nPages 2 to 4: The fog gets thicker on each page\nPage 6: The bell drops a feather in the yard\nBEV= Bird\n\nPAGE 1\nP1 FULL\nMo, Bee and Otis\nRing it twice, ring it twice!\nPAGE 2\nP1 RA\nOTIS: Who goes there?\nP2 RA\nP2 RB\nPAGE 3 & 4\n(TWO PAGE SPREAD)\nP1\nP3 thru p6 are tiny circles\nP2\nPAGE 5\nP1\nP3\nPAGE 6\nP1\nCAPTION: The next morning.';
  const r = await p.evaluate(t => { const r = window.__cbp.parseScript(t); return { heads: r.pages.map(b => `${b.nums.join('&')}:${b.panels}`), flags: r.pages.filter(b => b.flags.length).map(b => `${b.nums.join('&')} ${b.flags.join('; ')}`), notes: r.notes.map(n => [n.nums, n.text]), spread: r.pages[2].text, one: r.pages[0].text, chapter: r.chapter }; }, S);
  ok('each page heading starts a page, and a spread is one', r.heads.join() === '1:1,2:3,3&4:2,5:2,6:1', r.heads);
  ok('a doubled panel and a skipped one get flagged', r.flags.join() === '2 has P2 twice,5 skips P2', r.flags);
  ok('a line about a few panels is a note, so it adds no panel', r.spread.startsWith('PAGE 3 & 4\n(TWO PAGE SPREAD)') && r.spread.includes('P3 thru p6 are tiny circles'), r.spread);
  ok('a page loses its heading and keeps the rest', r.one === 'P1 FULL\nMo, Bee and Otis\nRing it twice, ring it twice!' && r.chapter === 2, r.one);
  ok('notes up top find their pages, their panel and their range', JSON.stringify(r.notes) === JSON.stringify([[[5], 'P2: Mo starts to climb, and Bee holds the rope'], [[2, 3, 4], 'Pages 2 to 4: The fog gets thicker on each page'], [[6], 'The bell drops a feather in the yard']]), r.notes);
  await p.context().close();
}

ok('no errors on the page', !errs.length, errs);
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); await browser.close(); process.exit(fails ? 1 : 0);
