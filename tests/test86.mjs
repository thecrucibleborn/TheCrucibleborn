// Phase 20, part B: shorter words in the tracker. Walks every screen and checks that each explanation you see when you
// hover or hold is one short sentence, that no paragraph is over two, that every switch says what it does, that a fold
// says what a tap does now, and that More opens the rest of a longer paragraph. Makes its own data and nothing goes to
// GitHub. To put two versions side by side, serve each build on its own port and run this on both, with DUMP=/tmp/a.json
// to save every sentence it read, SITE=http://localhost:8766/ for the other port, and OLD=1 for a build with no More button.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = process.env.SITE || 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', DIST = process.env.DIST || new URL('../dist/', import.meta.url).pathname, errs = [], dump = [];
let fails = 0, read = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 1200) : '')); };
const W = (p, ms) => p.waitForTimeout(ms || 250);
const IPAD = { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 }, PHONE = { ...devices['iPhone 13'], deviceScaleFactor: 1 };

// ---- made-up data ----
const now = Date.now() - 3600e3, stage = (id, name, icon, panel, o) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: !!panel, ...o });
const pg = (id, o) => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {}, ...o }), pn = n => Array.from({ length: n }, (_, i) => ({ id: 'n' + i + Math.random().toString(36).slice(2, 6), d: i ? {} : { inks: true } }));
const SHA = i => 'abc' + String(i).padStart(37, '0'), PIC = { path: 'pictures/a.jpg', w: 660, h: 1020, at: now, crop: { x: .1, y: .1, w: .8, h: .8 } };
const SCRIPT = 'CHAPTER 1\nPage 2: draw the bell\nPAGE 1\nP1 The hill at dawn.\nCAPTION: Long ago.\nPAGE 2\nP1 Mo runs.\nMO: Wait for me!\nP2 She trips.\nPAGE 3 & 4\nP1 The bell falls.\n';
const long = Array.from({ length: 30 }, () => 'MO: Come on, keep up with me now!').join('\n');
const data = { v: 23, updatedAt: now, settings: { deadlines: true, hours: true, celebrate: false, motion: false, mascot: 'book', comic: true }, log: [], lastBackup: 0,
  papers: [{ id: 'babyblue', name: 'Baby blue', hex: '#bfe4fa', builtin: true }, { id: 'yellow', name: 'Yellow', hex: '#fff07a', builtin: true }, { id: 'mine', name: 'Rocket Red', hex: '#ff6f6f' }],
  checkpoints: [{ id: 'cp1', name: 'Before the paste', at: now - 3600e3, sha: SHA(0) }],
  projects: [{ id: 'bells', name: 'Bells', label: 'Volume One', copies: 50, titles: true, wordLimit: 150, trimW: '6 5/8', trimH: '10 1/4', guide: 'https://example.com/guide',
    stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib', true), stage('flats', 'Flats', 'brush', false, { custom: true })],
    checklist: [{ id: 'c1', name: 'Script written' }, { id: 'c2', name: 'Test print checked' }], ptypes: [{ id: 'comp', name: 'Compendium entry', items: ['Draft', 'Lettered'] }, { id: 'map', name: 'Map', items: [] }],
    issues: [
      { id: 'iss1', n: 1, title: 'The Hill', pages: 14, target: '2027-08-01', otherHours: 2, colors: { story: 'babyblue', insert: 'yellow', match: true }, copies: 50, notes: 'Order paper', script: SCRIPT,
        todos: [{ id: 't1', text: 'Buy staples', done: false }, { id: 't2', text: 'Find the long stapler', done: true }], ck: { c1: true }, ex: { letter: { tt: { art: true } } },
        xp: [{ id: 'x1', type: 'comp', place: 'after', name: 'Compendium entry', items: [{ id: 'i1', text: 'Draft', done: false }, { id: 'i2', text: 'Lettered', done: true }], s: 0 }, { id: 'x2', type: 'map', place: 'after', name: 'Map', items: [], s: 1 }],
        pg: [pg('g1', { d: { thumbs: true }, h: 1.5, note: 'Fix the sky\nMore hills', script: 'P1 The hill at dawn.\nCAPTION: Long ago.', pic: PIC, fx: [{ id: 'f1', text: 'Eye highlights', done: false }, { id: 'f2', text: 'Darken the bell', done: true }, { id: 'f3', text: 'Shade the hat', done: false, pl: 'pa' }], pn: [{ id: 'pa', d: { inks: true } }, { id: 'pb', d: {} }] }),
          pg('g2', { d: { thumbs: true, flats: true }, tt: { moved: 3, art: true }, pn: pn(3), script: long + '\n' + long }), pg('g3', { d: { thumbs: true }, sk: { flats: true }, fx: [{ id: 'f4', text: 'Eye highlights', done: false }] }), pg('g4', { d: { thumbs: true }, tt: { new: true } }), ...Array.from({ length: 10 }, (_, i) => pg('h' + i, { d: i === 9 ? {} : { thumbs: true } }))] },
      { id: 'iss2', n: 2, pages: 5, colors: { story: 'yellow', tentative: true }, inserts: false, fill: false, xp: [], pg: Array.from({ length: 5 }, (_, i) => pg('k' + i, i ? {} : { fx: [{ id: 'f9', text: 'Eye highlights', done: false }] })) },
      { id: 'iss3', n: 3, pages: 0, colors: { match: true }, xp: [], pg: [] }] },
    { id: 'zine', name: 'A Zine', label: '', copies: 10, issues: [{ id: 'z1', n: 1, pages: 0, colors: {}, xp: [], pg: [] }] }] };
const older = JSON.parse(JSON.stringify(data)); older.projects[0].issues[0].pg[0].d = {}; older.projects[0].issues[0].notes = 'Older';
const bytes = o => Buffer.from(JSON.stringify(o)).toString('base64');
async function open(dev, hash, { key = true, remote = null, home = false, live = false, ls = {}, seed = true, fail = 0, skin } = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' }), json = (r, s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  await ctx.route('https://api.github.com/**', r => {
    const u = r.request().url(), m = r.request().method(), raw = /raw/.test(r.request().headers().accept || '');
    if (fail) return json(r, fail, {});
    if (m === 'PUT') return json(r, 200, { content: { sha: 's1' }, commit: { sha: 'c1' } });
    if (/\/commits/.test(u)) return json(r, 200, /page=1\b/.test(u) || !/page=/.test(u) ? Array.from({ length: 30 }, (_, i) => ({ sha: SHA(i), commit: { message: i ? 'Update progress tracker data' : 'Checkpoint: Before the paste', author: { date: new Date(now - i * 7200e3).toISOString() }, committer: { date: new Date(now - i * 7200e3).toISOString() } } })) : []);
    if (/progress\.json\?ref=abc/.test(u)) return raw ? r.fulfill({ status: 200, body: JSON.stringify(older) }) : json(r, 200, { sha: 'old', content: bytes(older), encoding: 'base64' });
    if (/progress\.json/.test(u) && remote) return raw ? r.fulfill({ status: 200, body: JSON.stringify(remote) }) : json(r, 200, { sha: 'other', content: bytes(remote), encoding: 'base64' });
    return json(r, 404, {});
  });
  await ctx.route('https://raw.githubusercontent.com/**', r => (/progress\.json/.test(r.request().url()) && remote ? json(r, 200, remote) : r.fulfill({ status: 404, body: '' })));
  await ctx.route('https://script.google.com/**', r => r.abort());
  if (live) await ctx.route('https://www.thecrucibleborn.com/**', r => { const f = new URL(r.request().url()).pathname.replace(/^\/progress\//, '/').slice(1); return fs.existsSync(DIST + f) ? r.fulfill({ path: DIST + (f.endsWith('/') || !f ? f + 'index.html' : f) }) : r.fulfill({ status: 404, body: '' }); });
  if (home) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await ctx.addInitScript(([k, d, key, ls, skin]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); if (d) localStorage.setItem(k, d); if (key) localStorage.setItem(k + '-github-key', 'github_pat_' + 'S'.repeat(70)); if (skin) localStorage.setItem('crucibleborn-skin', skin); for (const x in ls) localStorage.setItem(x, ls[x]); }, [KEY, seed ? JSON.stringify(data) : '', key, ls, skin || '']);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('dialog', d => d.accept());
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
  await p.goto((live ? 'https://www.thecrucibleborn.com/progress/' : SITE) + hash); await W(p, live ? 1600 : 900); return p;
}

// ---- the rules ----
const bare = t => t.replace(/\([^)]*\)/g, '').replace(/\b(p|v)\. /g, '$1 ');
const sents = t => (bare(t).match(/[.!?](?=["”]?(?:\s|$))/g) || []).length, words = t => bare(t).trim().split(/\s+/).length;
// What's wrong with an explanation, or nothing. A second sentence is only for something you can't undo.
const wrong = ({ t, n }) => [sents(t) === 1 || (sents(t) === 2 && /This can't be undone\.$/.test(t)) ? '' : 'not one sentence', words(t) <= 23 ? '' : 'long', /\.$/.test(t) ? '' : 'no period', n && t.startsWith(n + ':') ? 'says its name again' : '',
  /It is o(n|ff)|Tap to|This device remembers|the way you leave it|asks first|so you can|undefined|NaN|\[object|\$\{|[\u2013\u2014]| - |!| {2}| \.|\(\)|\bnull\b/.test(t) && !/so tap to pick which version/.test(t) ? 'old wording' : ''].filter(Boolean).join(', ');
const look = (p, root) => p.evaluate(root => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const R = [...document.querySelectorAll(root)].filter(vis), all = s => R.flatMap(r => [...(r.matches(s) ? [r] : []), ...r.querySelectorAll(s)]).filter((e, i, a) => a.indexOf(e) === i && vis(e));
  const say = e => { const c = e.cloneNode(true); c.querySelectorAll('.morebtn').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  const key = e => `${e.tagName} ${e.className} ${['a', 'f', 'k', 'v', 'd', 's', 'p', 'x', 'c', 'n', 't', 'g', 'it', 'part', 'paper', 'm', 'h', 'scope', 'kind', 'form'].map(k => (e.dataset[k] != null ? `${k}=${e.dataset[k]}` : '')).filter(Boolean).join(' ')} ${(e.closest('[data-form]') || { dataset: {} }).dataset.form || ''}`.replace(/\b[a-z0-9]{7,}\b(?==)/g, '');
  return { tips: all('[title]').map(e => ({ t: e.title, k: key(e), n: (e.getAttribute('aria-label') || (e.querySelector('b') || e).textContent || '').replace(/\s+/g, ' ').trim() })), dumb: all('.tg').filter(e => !e.title || e.title === e.textContent.trim()).length,
    // A fold has to say what a tap does now, so its words change when it opens or closes.
    folds: all('summary,[data-a="sec-toggle"],[data-a="setgrp-fold"]').filter(e => { const open = e.tagName === 'SUMMARY' ? e.parentElement.open : e.getAttribute('aria-expanded') === 'true'; return !e.title.startsWith(open ? 'Fold up ' : 'Open '); }).map(e => e.title),
    paras: all('p,small,.hint,.filternote,.viewnote span,.savewarn,.syncline span,ol li,.dotlist li,.ttsum li,.fmtkey td').filter(e => !(e.tagName === 'SMALL' && e.closest('.stat,.pct-big'))).map(say).filter(Boolean) };
}, root);
async function check(p, where, least = 1, root = '#sheet .panel') {
  const r = await look(p, root), bad = r.tips.map(x => [wrong(x), x.t]).filter(x => x[0]), over = r.paras.filter(t => sents(t) > 2); read += r.tips.length;
  r.tips.forEach(x => dump.push({ where, k: x.k, n: x.n.slice(0, 50), t: x.t })); r.paras.forEach(t => dump.push({ where, k: 'para', t }));
  ok(`${where}: every explanation is one short sentence`, r.tips.length >= least && !bad.length, bad.length ? bad : r.tips.length);
  ok(`${where}: every paragraph is two sentences at most`, !over.length, over); if (r.dumb) ok(`${where}: every switch says what it does`, false, r.dumb); if (r.folds.length) ok(`${where}: every fold says what a tap does now`, false, r.folds);
}
const ALL = '#app,#main,header,.crow,.hrow,nav,.tabbar,#undo,body>*:not(#sheet)';
const tap = async (p, s, ms = 350) => { const l = p.locator(s).first(); await l.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(() => {}); await l.click({ timeout: 6000 }); await W(p, ms); };
const go = async (p, hash) => { await p.evaluate(h => { location.hash = h; }, hash); await W(p, 600); };
const shut = async p => { await p.keyboard.press('Escape'); await W(p, 250); if (await p.locator('#sheet .panel').isVisible().catch(() => false)) { await p.keyboard.press('Escape'); await W(p, 250); } };
// Opens every folded card, group and fold on the screen, the way a tap would.
const unfold = async p => { for (let k = 0; k < 4; k++) { const n = await p.evaluate(() => { const R = [...document.querySelectorAll('#main .sechead[aria-expanded="false"],#main .sectog:not(.end)[aria-expanded="false"],#main .setup-head[aria-expanded="false"]')].filter(e => e.offsetParent); R.forEach(e => e.click()); const D = [...document.querySelectorAll('details:not([open])')]; D.forEach(d => { d.open = true; }); return R.length + D.length; }); await W(p, 250); if (!n) break; } };
const tab = async (p, t) => { await tap(p, `.tabbtn[data-t="${t}"]`); await unfold(p); };

// ================= Home, the Issues screen and an issue =================
let p = await open(IPAD, '#/'); await unfold(p); await check(p, 'Home', 8, ALL); await go(p, '#/p/bells'); await check(p, 'the Issues screen, folded', 10, ALL); await unfold(p); await check(p, 'the Issues screen', 20, ALL);
await tap(p, 'button[data-a="hero-more"]'); await check(p, 'the Issues screen, each stage', 20, ALL);
await go(p, '#/p/bells/i/1'); await check(p, 'the Pages tab', 40, ALL); await unfold(p); await check(p, 'the Pages tab, all open', 50, ALL);
await tap(p, '[data-a="hero-view"][data-v="map"]'); await unfold(p); await check(p, 'the book map', 28, '#main .hero'); await tap(p, '[data-a="hero-view"][data-v="bar"]');
await tap(p, '#main .chip:nth-child(2)'); await check(p, 'highlighting a stage', 40, '#main'); await tap(p, '#main .chip:nth-child(2)'); await tap(p, '[data-a="pview"][data-v="list"]'); await check(p, 'the Panels view', 20, '#main'); await tap(p, '[data-a="pview"][data-v="grid"]');
await tab(p, 'print'); await check(p, 'the Print run tab', 25, '#main'); await tab(p, 'list'); await check(p, 'the Checklist tab', 15, '#main'); await tap(p, '#main .fxname'); await check(p, 'a touch-up with its buttons', 15, '#main');
await tab(p, 'script'); await check(p, 'the Script tab', 10, '#main'); await tap(p, '#main [data-a="note-edit"]'); await check(p, 'the whole script, open to change', 4, '#main'); await tap(p, '#main [data-a="note-done"]');
await tap(p, '#main [data-a="imp-new"]'); const NEW = 'CHAPTER 2\nPage 2: draw the bell\nPage 1: more hills\nPAGE 1\nP1 A new hill.\nP2 And a tree.\nPAGE 2\nP1 Mo runs again.\nPAGE 3 & 4\nP1 The bell falls.\nPAGE 5\nP1 New here.\nPAGE 5\nP1 Twice.\nPAGE 16\nP1 Too far.';
await p.locator('#main textarea.imptext').fill(NEW); await W(p, 500); await check(p, 'a pasted script', 12, '#main'); await p.evaluate(() => document.querySelector('#main [data-a="imp-clear"]').click()); await W(p, 300);
for (const [where, set] of [['matches', t => [{ id: 'a', title: 'Issue 1', text: t }]], ['changed', () => [{ id: 'a', title: 'Issue 1', text: 'PAGE 1\nP1 Another hill.\nPAGE 7\nP1 Brand new.' }, { id: 'b', title: 'Issue 1', text: '' }]], ['no tab picked', () => [{ id: 'q', title: 'Chapter A', text: '' }, { id: 'r', title: 'Chapter B', text: '' }]]]) {
  await p.evaluate(tabs => { const g = window.__cbp.gdoc; g.url = 'https://script.google.com/macros/s/x/exec'; g.tabs = {}; g.data = { name: 'Bells script', tabs }; g.err = ''; g.at = Date.now(); }, set(SCRIPT)); await tab(p, 'pages'); await check(p, `the tabs, Google Doc ${where}`, 4, '#main .tabs'); await tab(p, 'script'); await check(p, `the Google Doc card, ${where}`, 3, '#main [data-sec="i-gdoc"]');
}
await p.evaluate(() => { const g = window.__cbp.gdoc; g.err = 'reach'; }); await tab(p, 'script'); await check(p, 'the Google Doc card, not reachable', 3, '#main [data-sec="i-gdoc"]'); await p.evaluate(() => { const g = window.__cbp.gdoc; g.url = ''; g.data = null; g.err = ''; });
await go(p, '#/p/bells/i/2'); await unfold(p); await check(p, 'Issue 2, Pages tab', 15, '#main'); await tab(p, 'print'); await check(p, 'Issue 2, sheets with room left', 15, '#main'); await tab(p, 'list'); await check(p, 'Issue 2, Checklist tab', 5, '#main'); await tab(p, 'script'); await check(p, 'Issue 2, Script tab', 5, '#main'); await tap(p, '.tabbtn[data-t="pages"]'); await tap(p, '[data-a="hero-view"][data-v="map"]'); await check(p, 'the book map with room left', 10, '#main .hero'); await tap(p, '[data-a="hero-view"][data-v="bar"]');
await go(p, '#/p/bells/i/3'); for (const t of ['pages', 'print', 'list', 'script']) { await tab(p, t); await check(p, `an empty issue, ${t}`, 2, '#main'); }

// ================= a page's card, and what opens from it =================
await go(p, '#/p/bells/i/1'); await tap(p, '.tabbtn[data-t="pages"]'); await tap(p, '.pg[data-p="0"]', 500); await check(p, "a page's card, as it opens", 15); await p.evaluate(() => document.querySelectorAll('#sheet details').forEach(d => { d.open = true; })); await W(p, 300); await check(p, "a page's card, all open", 40);
await tap(p, '#sheet .pnl .pnname'); await check(p, "a page's card, panel 1", 40); for (const t of ['script', 'pic']) { await tap(p, `#sheet [data-a="ptab"][data-t="${t}"]:not(.on)`); await check(p, `a page's card, ${t}`, 40); }
await tap(p, '#sheet [data-a="crop-open"]', 600); await check(p, 'the crop', 5); await tap(p, '#sheet [data-a="crop-cancel"]'); await p.evaluate(() => { [...document.querySelectorAll('#sheet [data-a="note-edit"]')].pop().click(); }); await W(p); await check(p, 'notes, open to change', 40); await p.evaluate(() => document.querySelector('#sheet [data-a="note-done"]').click()); await W(p); await p.evaluate(() => document.querySelector('#sheet [data-a="fx-edit"]').click()); await W(p); await check(p, "a touch-up's words, open to change", 40); await p.evaluate(() => document.querySelector('#sheet [data-a="fx-edit-cancel"]').click()); await W(p);
await tap(p, '#sheet [data-a="clr-open"]'); await check(p, 'Clear this page', 6); await tap(p, '#sheet [data-a="clr-back"]'); await tap(p, '#sheet [data-a="del-open"]'); await check(p, 'Delete this page', 3); await tap(p, '#sheet [data-a="clr-back"]');
await tap(p, '#sheet [data-a="sheet-next"]', 500); await check(p, 'page 2, flagged by ThumbThumb', 15); await p.evaluate(() => { const b = document.querySelector('#sheet [data-a="ptab"][data-t="script"]:not(.on)'); if (b) b.click(); }); await W(p); await check(p, 'page 2, over the word limit', 15); await p.evaluate(() => { const b = document.querySelector('#sheet [data-a="nowc-toggle"]'); if (b) b.click(); }); await W(p); await check(p, 'page 2, not flagged for words', 15); await tap(p, '#sheet [data-a="sheet-next"]', 500); await check(p, 'page 3, with a stage it skips', 15); await shut(p);
for (const [s, n, least] of [['#main [data-a="extra"][data-x="fc"]', "the front cover's card", 8], ['#main [data-a="extra"][data-x="letter"]', "an insert page's card", 8], ['#main [data-a="xp-open"][data-x="x1"]', "an extras page's card", 8], ['#main [data-a="xp-open"][data-x="x2"]', 'an extras page with no steps', 8]]) {
  await tap(p, s, 500); await p.evaluate(() => document.querySelectorAll('#sheet details').forEach(d => { d.open = true; })); await W(p, 300); await check(p, n, least); await tap(p, '#sheet [data-a="pe-open"]'); await check(p, `${n}, Edit page`, 4); await tap(p, '#sheet [data-a="pe-back"]'); await tap(p, '#sheet [data-a="clr-open"]').then(() => check(p, `${n}, Clear`, 1)).catch(() => {}); if (await p.locator('#sheet [data-a="clr-back"]').count()) await tap(p, '#sheet [data-a="clr-back"]'); if (await p.locator('#sheet [data-a="del-open"]').count()) { await tap(p, '#sheet [data-a="del-open"]'); await check(p, `${n}, Delete`, 3); } await shut(p); await shut(p);
}
for (const [s, n, least] of [['#main [data-a="bulk"]', 'Catch up', 5], ['#main [data-a="clr-open"][data-scope="issue"]', 'Clear this issue', 10], ['[data-a="find-sheet"]', 'Find', 3], ['#main [data-a="rs-open"]', 'Go back in time', 8]]) {
  await tap(p, s, 900); if (n === 'Find') { await p.locator('#sheet [data-f="sfind"]').fill('hill'); await W(p, 400); } await check(p, n, least);
  if (n === 'Clear this issue') { await p.evaluate(() => { const t = document.querySelector('#sheet .tg[data-k="pages"]'); if (t) t.click(); }); await W(p); await check(p, `${n}, keeping its pages`, 8); }
  if (n === 'Go back in time') { await tap(p, '#sheet [data-a="rs-pick"]', 900); await check(p, 'an earlier save', 4); await tap(p, '#sheet [data-a="rs-back"]'); await tap(p, '#sheet [data-a="rs-cp"]', 900); await check(p, 'a checkpoint', 4); } await shut(p);
}
await tab(p, 'list'); await tap(p, '#main [data-a="fx-bulk"]'); await tap(p, '#sheet [data-a="fx-pick"]'); await check(p, 'Add a touch-up to several pages', 15); await shut(p); if (!(await p.locator('#main .fxgroup [data-a="fx-rename"]').count())) await tap(p, '#main .fxname'); await tap(p, '#main .fxgroup [data-a="fx-rename"]'); await check(p, 'Rename a touch-up', 4); await shut(p);
await tab(p, 'print'); for (const part of ['cover', 'story', 'insert']) { await tap(p, `#main [data-a="color-pick"][data-part="${part}"]`); await check(p, `the paper for the ${part}`, 5); await shut(p); }

// ================= Settings, More, and the sync card =================
await go(p, '#/settings'); await check(p, 'Settings, as it opens', 25, ALL); await p.evaluate(() => document.querySelectorAll('#main .setup-head').forEach(e => e.click())); await W(p); await check(p, 'Settings, every group folded', 3, ALL); await p.evaluate(() => document.querySelectorAll('#main .setup-head').forEach(e => e.click())); await unfold(p); await check(p, 'Settings, all open', 110, ALL);
if (!process.env.OLD) {
  const at = '#main .sec[data-sec="s-stages"]', B = p.locator(`${at} .morebtn`), rest = p.locator(`${at} .morerest`), tip = () => B.getAttribute('title');
  ok('a longer paragraph shows two sentences and a More button', await B.count() === 1 && await B.textContent() === 'More' && !(await rest.isVisible()) && await tip() === 'Read the rest of this.', await tip());
  ok('a finger can find it: the tap area is at least 40 points high', await p.evaluate(at => { const b = document.querySelector(`${at} .morebtn`); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return [-20, 20].every(d => document.elementFromPoint(x, y + d) === b) && document.elementFromPoint(r.right + 8, y) === b; }, at));
  await B.click(); await W(p); ok('More opens the rest right under it', await rest.isVisible() && await B.textContent() === 'Less' && await B.getAttribute('aria-expanded') === 'true' && await tip() === 'Fold the rest of this away.', await tip());
  await tap(p, `${at} [data-a="stg-down"]`); ok('it stays open when Settings draws again', await rest.isVisible()); await B.click(); await W(p); ok('Less folds it away', !(await rest.isVisible()) && await B.textContent() === 'More');
}
await tap(p, '#main [data-a="stg-style"]'); await check(p, "a stage's icon and color", 10); await shut(p); await tap(p, '#main [data-a="reset"]'); await check(p, 'Erase all progress', 3); await shut(p); await tap(p, '[data-a="sync-info"]'); await check(p, 'the Sync card', 2);
await p.evaluate(() => { const s = window.__cbp.sync; s.status = 'error'; s.error = 'It broke.'; s.meta.dirty = true; }); await shut(p); await go(p, '#/'); await check(p, 'the heart, with a problem', 1, '[data-a="sync-info"]'); await tap(p, '[data-a="sync-info"]'); await check(p, 'the Sync card, with a problem', 2); await p.context().close();
p = await open(IPAD, '#/settings', { skin: '{"look":"","icons":"","fit":0}' }); await unfold(p); await check(p, 'Settings in CLASSIC', 125, ALL); await p.context().close();

// ================= other devices: a phone, the Home Screen, no key, a newer copy, view only =================
p = await open(PHONE, '#/p/bells/i/1'); await unfold(p); await check(p, 'the Pages tab on a phone', 50, ALL); await tap(p, '.pg[data-p="0"]', 500); await check(p, "a page's card on a phone", 15); await p.context().close();
p = await open(IPAD, '#/p/bells/i/1', { home: true }); await check(p, 'the Home Screen app', 20, ALL); await tap(p, '.pg[data-p="1"]', 500); await check(p, "a page's card in the Home Screen app", 15); await p.context().close();
p = await open(IPAD, '#/p/bells/i/1', { key: false }); await W(p, 1500); await check(p, 'with no key', 20, ALL); await tap(p, '[data-a="sync-info"]'); await check(p, 'the Sync card with no key', 2); await shut(p); await tap(p, '.pg[data-p="4"]', 500); await p.evaluate(() => document.querySelector('#sheet [data-a="ptab"][data-t="pic"]').click()); await W(p); await check(p, 'page art with no key', 15); await shut(p); await go(p, '#/settings'); await unfold(p); await check(p, 'Settings with no key', 110, ALL); await p.context().close();
{ const newer = { ...older, updatedAt: Date.now() + 60e3 }; p = await open(IPAD, '#/', { key: false, remote: newer }); await W(p, 1800); await check(p, 'with a newer copy on GitHub', 1, ALL); const heart = await p.locator('[data-a="sync-info"]').getAttribute('title'); ok('the heart says GitHub has a newer copy, and when it was saved', /^GitHub has a newer copy from another device \(saved .+\), and a tap shows how to connect this one\.$/.test(heart), heart); await tap(p, '[data-a="sync-info"]'); await check(p, 'the Sync card, with a newer copy', 2); await p.context().close(); }
{ const o = { ...older, updatedAt: now - 9e6 }; p = await open(IPAD, '#/', { key: false, remote: o, ls: { [KEY + '-sync']: JSON.stringify({ loose: now }) } }); await W(p, 1800); await check(p, "with changes GitHub doesn't have", 1, ALL); await tap(p, '[data-a="sync-info"]'); await check(p, "the Sync card, with changes GitHub doesn't have", 2); await p.context().close(); }
{ p = await open(IPAD, '#/', { remote: { ...older, updatedAt: Date.now() }, ls: { [KEY + '-sync']: JSON.stringify({ sha: 'before', dirty: true }) } }); await W(p, 1500); if (!(await p.locator('#sheet [data-a="sync-use-remote"]').count())) await tap(p, '[data-a="sync-info"]', 500); await check(p, 'two versions to pick from', 3); await p.context().close(); }
p = await open(IPAD, '#/p/bells/i/1', { key: false, seed: false, live: true, remote: data }); await unfold(p); await check(p, 'a visitor, Pages tab', 15, ALL); ok('a visitor sees that the copy is view only', /view-only copy/.test(await p.locator('.viewnote').textContent())); await tap(p, '.pg[data-p="0"]', 500); await check(p, "a visitor, a page's card", 5); await shut(p); await tap(p, '[data-a="sync-info"]'); await check(p, 'a visitor, the Sync card', 2); await shut(p); await go(p, '#/settings'); await unfold(p); await check(p, 'a visitor, Settings', 10, ALL); await shut(p);
if (!process.env.OLD) { await go(p, '#/settings'); await unfold(p); const more = await p.evaluate(async () => { const b = [...document.querySelectorAll('#main .morebtn')]; for (const x of b) x.click(); await new Promise(r => setTimeout(r, 200)); return [b.length, b.filter(x => x.textContent === 'Less' && !x.closest('p').nextElementSibling.hidden).length, document.querySelector('#toast').textContent]; }); ok('a visitor can open More too', more[0] > 2 && more[1] === more[0] && !/view only/.test(more[2]), more); }
await p.context().close();

// ================= the ones she saw first, word for word, and a fold that changes its words =================
if (!process.env.OLD) {
  const src = fs.readFileSync(new URL('../src/app.html', import.meta.url), 'utf8');
  for (const t of ['Everything on this device is saved to GitHub, and a tap shows the details.', 'See the whole book in spreads, colored like its paper and filling up as pages get done.', 'Pick what to clear from this issue, like stage checks, scripts or notes, then type CLEAR.', 'Add or take away blank extras as the story page count changes, so no page prints blank.', 'These are the stages every story page goes through, and you can do them in any order. Tap an icon to change its look or to check it off panel by panel.']) ok(`the words Zach saw: ${t.slice(0, 44)}`, src.includes(t));
}
p = await open(IPAD, '#/p/bells/i/1'); const title = s => p.locator(s).first().getAttribute('title');
ok('a stage says how many pages still need it', await title('.chip:nth-child(1)') === 'Highlight the page that still needs Thumbnails.' && await title('.chip:nth-child(2)') === 'Highlight the 14 pages that still need Inks.', [await title('.chip:nth-child(1)'), await title('.chip:nth-child(2)')]);
ok("a page's tile says where it stands", await title('.pg[data-p="0"]') === "Open page 1's card (50% done, 2 touch-ups left, inks on 1 of 2 panels, has notes).", await title('.pg[data-p="0"]'));
await tap(p, '.pg[data-p="0"]', 500); ok('a stage says it checks off every panel', await title('#sheet [data-a="stage-toggle"][data-s="inks"]') === 'Check off Inks on both panels of this page.', await title('#sheet [data-a="stage-toggle"][data-s="inks"]'));
const F = '#sheet details[data-pkey="stages"] > summary', was = await title(F); await tap(p, F); const isNow = await title(F); ok('folding a part of the card changes what its heading says', was.startsWith('Fold up ') && isNow === was.replace('Fold up', 'Open'), [was, isNow]); await tap(p, F); await p.context().close();
ok('it read the explanations on every screen', read > 1500, read); ok('no errors on the page', !errs.length, errs);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(dump));
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); await browser.close(); process.exit(fails ? 1 : 0);
