// Phase 23. Two devices that both changed the tracker keep both sets of changes, and only a thing they both changed gets
// asked about. Then the lock that holds a page's number, Send's switches, number and Undo, and the small ones. It makes up
// its own data. The pretend GitHub keeps every save under its name, the way the real one does, since that's where the
// tracker finds the last copy both devices had.
import { createRequire } from 'node:module'; import crypto from 'node:crypto';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = process.env.SITE || 'http://localhost:8765/', DIST = new URL('../dist/', import.meta.url).pathname, KEY = 'crucibleborn-progress-v1', IPAD = devices['iPad Pro 11 landscape'], PHONE = devices['iPhone 13'], errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 900) : '')); };
const W = (p, ms) => p.waitForTimeout(ms), only = process.argv[2] || '', on = k => !only || only.includes(k), cl = x => JSON.parse(JSON.stringify(x));

const pg = (id, more = {}) => ({ id, d: {}, h: 0, note: '', fx: [], pn: [{ id: id + 'p1', d: {} }, { id: id + 'p2', d: {} }], sk: {}, ...more });
const STAGES = [['thumbs', 'Thumbnails', 'thumbs', false], ['pencils', 'Pencils', 'pencil', true], ['inks', 'Inks', 'nib', true], ['bg', 'BG', 'scene', true]].map(([id, name, icon, panel]) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel }));
const run = (k, n, more) => Array.from({ length: n }, (_, i) => pg(k + (i + 1), more));
const DATA = { v: 24, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { celebrate: false, motion: false, mascot: 'book' }, log: [], projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', stages: STAGES,
  issues: [{ id: 'iss1', n: 1, pages: 8, pg: run('g', 8) }, { id: 'iss2', n: 2, pages: 4, pg: run('h', 4) }] }] };
const P1 = 'thecrucibleborn/progress.json', BD = n => `thumbthumb/boards/crucibleborn/issue-${n}.json`;
// GitHub, kept in memory, with every save it ever had by name. rule() makes the next few calls to a file fail (never gets
// there), lose (gets there and the answer doesn't come back) or take ms longer. seen counts them.
function hub(data = DATA) {
  const f = new Map(), blobs = new Map(), commits = new Map(), rules = [], log = []; let n = 0;
  const put = (k, b) => { const s = 's' + (++n) + crypto.createHash('sha1').update(b).digest('hex').slice(0, 6), c = crypto.randomBytes(20).toString('hex'); f.set(k, { b: Buffer.from(b), s, c }); blobs.set(s, Buffer.from(b)); commits.set(c, new Map([...f].map(([k, v]) => [k, v.b]))); return s; };
  if (data) put(P1, JSON.stringify(data));
  const H = { f, blobs, commits, log, put, offline: false, noBlobs: false, rule: (m, re, how, ms = 0, times = 1) => rules.push({ m, re, how, ms, times }), async route(r) {
    const q = r.request(), u = new URL(q.url()), m = q.method(), raw = u.hostname.startsWith('raw'), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {}), drop = () => r.abort().catch(() => {});
    if (H.offline) return drop();
    const at = decodeURIComponent(u.pathname), c = at.match(/\/repos\/[^/]+\/([^/]+)\/contents\/(.*)$/), bl = at.match(/\/repos\/[^/]+\/([^/]+)\/git\/blobs\/(.*)$/), k = raw ? 'thecrucibleborn/' + at.split('/').slice(4).join('/') : c ? c[1].toLowerCase() + '/' + c[2] : bl ? 'blob/' + bl[2] : '';
    if (!k) return json(200, { private: true, permissions: { push: true }, object: { sha: 'x' } });
    log.push(m + ' ' + k);
    const R = rules.find(x => x.times > 0 && x.m === m && x.re.test(k));
    if (R) { R.times--; if (R.how === 'fail') return drop(); if (R.ms) await new Promise(z => setTimeout(z, R.ms)); }
    if (bl) { const b = !H.noBlobs && blobs.get(bl[2]); return b ? json(200, { sha: bl[2], encoding: 'base64', content: b.toString('base64').replace(/(.{60})/g, '$1\n') }) : json(404, { message: 'Not Found' }); }
    const was = f.get(k);
    if (m === 'PUT') {
      const b = JSON.parse(q.postData());
      if (was && !b.sha) return json(422, { message: 'no sha' });
      if (was && b.sha !== was.s) return json(409, { message: 'does not match' });
      const s = put(k, Buffer.from(b.content, 'base64'));
      return R && R.how === 'lose' ? drop() : json(200, { content: { sha: s }, commit: { sha: f.get(k).c } });
    }
    if (m === 'DELETE') { f.delete(k); return json(200, {}); }
    const ref = u.searchParams.get('ref'), then = ref && commits.has(ref) ? commits.get(ref).get(k) : null;
    if (then) return r.fulfill({ status: 200, body: then }).catch(() => {});
    if (!was) { const dir = [...f.keys()].filter(x => x.startsWith(k + '/')); return dir.length ? json(200, dir.map(x => ({ name: x.split('/').pop(), sha: f.get(x).s, type: 'file' }))) : json(404, { message: 'Not Found' }); }
    return raw || /raw/.test(q.headers().accept || '') ? r.fulfill({ status: 200, body: was.b }).catch(() => {}) : json(200, { sha: was.s, size: was.b.length, encoding: 'base64', content: was.b.toString('base64') });
  } };
  return H;
}
// A device starts out synced with what's on GitHub right then.
async function device(H, { sync = true, data = JSON.parse(H.f.get(P1).b.toString()), ls = {}, on = IPAD, home = false } = {}) {
  const ctx = await browser.newContext({ ...on, serviceWorkers: 'block' });
  await ctx.route(SITE + 'progress/**', r => r.fulfill({ path: DIST + (new URL(r.request().url()).pathname.replace(/^.*\/progress\//, '') || 'index.html') }));
  await ctx.route('https://api.github.com/**', H.route); await ctx.route('https://raw.githubusercontent.com/**', H.route);
  if (home) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await ctx.addInitScript(([k, s, sync, meta, ls]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); if (s) { localStorage.setItem(k, s); localStorage.setItem(k + '-sync', meta); } localStorage.setItem(k + '-github-key', 'FAKE'); localStorage.setItem('thumbthumb-key', '0'); if (sync) localStorage.setItem('thumbthumb-sync', '1'); localStorage.setItem('crucibleborn-skin', '{"look":""}'); for (const x in ls) localStorage.setItem(x, ls[x]); }, [KEY, data && !home ? JSON.stringify(data) : '', sync, JSON.stringify({ sha: (H.f.get(P1) || {}).s, syncedAt: Date.now() }), ls]);
  const D = { ctx, boxes: [], yes: true, async open(url, wait) { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { D.boxes.push(d.message()); (D.yes ? d.accept() : d.dismiss()).catch(() => {}); }); await p.goto(SITE + url); await W(p, wait); return p; },
    board: (n = 1, more = '') => D.open(`thumbthumb/#/p/crucibleborn/i/${n}${more}`, 1100), tracker: (h = '#/p/crucibleborn/i/1') => D.open('progress/' + h, 1100), shut: () => ctx.close() };
  return D;
}
const see = (p, on) => p.evaluate(on => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => !on }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (on ? 'visible' : 'hidden') }); document.dispatchEvent(new Event('visibilitychange')); }, on);
const hide = p => see(p, false), toast = p => p.evaluate(() => (document.querySelector('#toast.show') || { innerText: '' }).innerText);
const sheet = p => p.evaluate(() => (document.querySelector('#sheet .panel') || { innerText: '' }).innerText.replace(/\s+/g, ' '));
const local = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), gh = H => JSON.parse(H.f.get(P1).b.toString()), one = d => d.projects[0].issues[0], page1 = (d, id) => one(d).pg.find(g => g.id === id);
const steps = d => one(d).pg.map((g, i) => g.pn.map(x => Object.keys(x.d).map(s => i + 1 + s)).flat()).flat().join(' ');
// What a tracker does when you change something there, without the taps: fn gets its data, and it saves and syncs like always.
const edit = async (p, fn, arg) => { await p.evaluate(([src, arg]) => { const s = __cbp.state; (0, eval)('(' + src + ')')(s, s.projects[0].issues[0], arg); __cbp.commit(); }, [fn.toString(), arg]); await W(p, 250); };
// Checks off a panel the way a finger does.
const check = async (p, n, s = 'inks') => { await p.evaluate(n => { location.hash = '#/p/crucibleborn/i/1/pg/' + n; }, n); await W(p, 450); await p.locator(`#sheet .pnl:first-child [data-s="${s}"]`).click(); await W(p, 250); await p.locator('#sheet button[data-a="sheet-close"]').first().click(); await W(p, 200); };
const push = async p => { await p.evaluate(() => __cbp.push()); await W(p, 700); }, pull = async p => { await p.evaluate(() => __cbp.pull()); await W(p, 700); };
// Two devices that start from the same save. Each does its own thing, theirs reaches GitHub first, and then mine syncs.
async function two(mine, theirs, opts = {}) {
  const H = hub(opts.data), D = await device(H), E = await device(H), a = await D.tracker(), b = await E.tracker();
  if (theirs) { await edit(b, theirs, opts.arg); await push(b); }
  if (mine) await edit(a, mine, opts.arg);
  if (opts.before) await opts.before(H, a, b);
  await push(a);
  return { H, a, b, D, E, shut: async () => { await D.shut(); await E.shut(); } };
}
const kept = H => [...H.f.keys()].filter(k => /\/kept\//.test(k));

if (on('A')) { // ================= two devices, without a question =================
  let H = hub(), D = await device(H), E = await device(H), a = await D.tracker(), b = await E.tracker();
  H.offline = true; await check(a, 2); H.offline = false; await check(b, 5, 'pencils'); await push(b); await push(a);
  ok('two devices that changed different pages both keep their changes', steps(gh(H)) === '2inks 5pencils' && steps(await local(a)) === '2inks 5pencils', [steps(gh(H)), steps(await local(a))]);
  ok('without asking, and it says what happened', !/Pick which|Two versions/.test(await sheet(a)) && /both sets of changes are together/.test(await toast(a)), [await sheet(a), await toast(a)]);
  await pull(b); ok('the other device gets them too', steps(await local(b)) === '2inks 5pencils', steps(await local(b)));
  const cps = (await local(a)).checkpoints, mineWas = kept(H).map(k => JSON.parse(H.f.get(k).b.toString()));
  ok('this device\'s own copy goes up first, as a checkpoint', cps.length === 1 && cps[0].f === 1 && /^[0-9a-f]{40}$/.test(cps[0].sha) && mineWas.length === 1 && steps(mineWas[0]) === '2inks', [cps, mineWas.map(steps)]);
  await a.evaluate(() => document.querySelector('[data-a="rs-open"]').click()); await W(a, 500); await a.locator('#sheet .cp').first().click(); await W(a, 600);
  ok('Go back in time opens it', /Before two devices' changes went together/.test(await sheet(a)) && /Bring back/.test(await sheet(a)), await sheet(a));
  await a.locator('#sheet button[data-a="sheet-close"]').first().click(); await W(a, 200);
  await a.click('#undo'); await W(a, 300); await push(a);
  ok('Undo takes back what this device did, and leaves what the other one did', steps(await local(a)) === '5pencils' && steps(gh(H)) === '5pencils', [steps(await local(a)), steps(gh(H))]);
  await D.shut(); await E.shut();

  // The same page, down to the panel, and the things that hang off each other.
  let t = await two((s, i) => { i.pg[2].pn[0].d.inks = true; i.pg[2].note = 'Mine on page 3'; i.todos.push({ id: 'ta', text: 'Buy staples', done: false }); i.colors.cover = 'mint'; }, (s, i) => { i.pg[2].pn[1].d.inks = true; i.pg[2].fx.push({ id: 'fb', text: 'Add petals', done: false, pl: i.pg[2].pn[1].id }); i.pg[3].note = 'Theirs on page 4'; i.colors.insert = 'pink'; });
  let g = gh(t.H), x = page1(g, 'g3');
  ok('two devices can do half of one page each, and the page counts as inked', x.pn.every(p => p.d.inks) && x.d.inks === true && x.fx.length === 1 && x.note === 'Mine on page 3' && page1(g, 'g4').note === 'Theirs on page 4', x);
  ok('and the rest of the issue has both', one(g).todos.length === 1 && one(g).colors.cover === 'mint' && one(g).colors.insert === 'pink', [one(g).todos, one(g).colors]);
  await t.shut();

  // Lines in the same notes, and the same new thing on both.
  const notes = cl(DATA); notes.projects[0].issues[0].notes = 'First line\nSecond line\nThird line'; notes.projects[0].issues[0].pg[0].fx = [{ id: 'f0', text: 'Old one', done: false, pl: null }];
  t = await two((s, i) => { i.notes = 'First line, mine\nSecond line\nThird line\nAdded by me'; i.pg[0].fx.push({ id: 'fa', text: 'Fix the hand', done: false, pl: null }); i.pg[0].fx[0].done = true; }, (s, i) => { i.notes = 'First line\nSecond line\nThird line, theirs\nAdded by them'; i.pg[0].fx.push({ id: 'fb', text: 'fix the hand ', done: true, pl: null }); i.pg[0].fx.splice(0, 1); }, { data: notes });
  g = gh(t.H); ok('different lines of the same notes both stay', one(g).notes === 'First line, mine\nSecond line\nThird line, theirs\nAdded by them\nAdded by me', one(g).notes);
  ok('the same touch-up added on both is one touch-up, and one that came off stays off', page1(g, 'g1').fx.map(f => f.id + f.done).join() === 'fatrue', page1(g, 'g1').fx); await t.shut();

  // Counting pages and panels up on both, with the app's own buttons.
  H = hub(); D = await device(H); E = await device(H); a = await D.tracker(); b = await E.tracker(); H.offline = true;
  const more = async (p, n) => { for (let k = 0; k < n; k++) { await p.evaluate(() => document.querySelector('[data-a="pages-step"][data-d="1"]').click()); await W(p, 120); } }, pns = async (p, n, to) => { await p.evaluate(n => { location.hash = '#/p/crucibleborn/i/1/pg/' + n; }, n); await W(p, 400); for (let k = 0; k < to; k++) { await p.evaluate(() => document.querySelector('#sheet [data-a="pn-step"][data-d="1"], #sheet [data-a="pn-add"]').click()); await W(p, 120); } await p.locator('#sheet button[data-a="sheet-close"]').first().click(); await W(p, 150); };
  await more(a, 2); await more(b, 3); await pns(a, 1, 2); await pns(b, 1, 1); H.offline = false; await push(b); await push(a); g = gh(H);
  ok('two devices that both count up to more pages don\'t get them twice', one(g).pages === 11 && new Set(one(g).pg.map(q => q.id)).size === 11, one(g).pg.map(q => q.id));
  ok('and the same goes for panels, and the extras that fill out the sheet', page1(g, 'g1').pn.length === 4 && (one(g).pages + one(g).xp.length) % 4 === 0, [page1(g, 'g1').pn.map(q => q.id), one(g).pages, one(g).xp.length]);
  await D.shut(); await E.shut();

  // Both added a page at the end, and only one of them has done something with it.
  H = hub(); D = await device(H); E = await device(H); a = await D.tracker(); b = await E.tracker(); H.offline = true; await more(a, 1); await more(b, 1); await edit(b, (s, i) => { i.pg[8].note = 'The last splash'; i.pg[8].d.inks = true; }); H.offline = false; await push(a); await push(b); await pull(a); g = gh(H);
  ok('and a new page with work on it takes the place of the blank one', [g, await local(a)].every(d => one(d).pages === 9 && one(d).pg.length === 9 && one(d).pg[8].note === 'The last splash' && one(d).pg[8].d.inks), [one(g).pages, one(g).pg[8], one(await local(a)).pg.length]);
  await D.shut(); await E.shut();

  // A send moved the pages on one device while the other one worked on them.
  const inked = cl(DATA); inked.log = [{ t: 1700000000000, p: 'crucibleborn', i: 1, k: 'p:1:inks' }]; inked.projects[0].issues[0].pg[1].d.inks = true; inked.projects[0].issues[0].pg[1].pn.forEach(q => { q.d.inks = true; });
  t = await two((s, i) => { const [q] = i.pg.splice(1, 1); i.pg.splice(5, 0, q); q.tt = { moved: 2, at: 5, lay: 'Layout 1' }; s.log[0].k = 'p:5:inks'; i.ttSent = 'send1'; }, (s, i) => { i.pg[1].pn[0].d.pencils = true; i.pg[1].h = 2; i.pg[6].note = 'Page 7, theirs'; s.log.push({ t: 1700000000500, p: 'crucibleborn', i: 1, k: 'p:6:bg' }); }, { data: inked });
  g = gh(t.H); ok('pages that moved on one device take the other device\'s work with them', one(g).pg.map(q => q.id).join(' ') === 'g1 g3 g4 g5 g6 g2 g7 g8' && page1(g, 'g2').pn[0].d.pencils && page1(g, 'g2').h === 2 && page1(g, 'g2').tt.moved === 2 && page1(g, 'g7').note === 'Page 7, theirs', one(g).pg.map(q => q.id));
  ok('and so does the pace log', g.log.map(e => e.k).join(' ') === 'p:5:inks p:6:bg', g.log); await t.shut();
}
if (on('B')) { // ================= two devices, with something to pick =================
  let t = await two((s, i) => { i.pg[3].note = 'Make the hand bigger'; i.pg[1].pn[0].d.inks = true; }, (s, i) => { i.pg[3].note = 'Redraw the hand'; i.pg[4].h = 3; }), { H, a, b } = t;
  let s = await sheet(a);
  ok('a note both devices changed gets a card with both versions', /Pick which to keep/.test(s) && /The note on page 4 Issue 1/.test(s) && /This device Make the hand bigger/.test(s) && /The other one Redraw the hand/.test(s) && /Keep both/.test(s), s);
  ok('only that one thing is on it', await a.locator('#sheet .bothone').count() === 1 && await a.locator('#sheet [data-a="both-go"]').isDisabled(), s);
  await push(a); ok('nothing goes up before the pick', page1(gh(H), 'g4').note === 'Redraw the hand' && steps(gh(H)) === '' && steps(await local(a)) === '2inks', [page1(gh(H), 'g4').note, steps(gh(H))]);
  await a.locator('#sheet button[data-a="sheet-close"]').first().click(); await W(a, 250); await check(a, 6, 'bg'); await a.locator('[data-a="sync-info"]').first().click(); await W(a, 300);
  ok('closing the card doesn\'t lose it, since the heart opens it again', /Pick which to keep/.test(await sheet(a)), await sheet(a));
  await a.locator('[data-a="both-pick"][data-v="both"]').click(); await W(a, 150); await a.screenshot({ path: '/tmp/89-card.png' }); await a.locator('[data-a="both-go"]').click(); await W(a, 900);
  ok('Keep both keeps the two notes, one after the other', page1(gh(H), 'g4').note === 'Make the hand bigger\nRedraw the hand', page1(gh(H), 'g4').note);
  ok('and everything else from both is in, what you did while the card waited too', steps(gh(H)) === '2inks 6bg' && page1(gh(H), 'g5').h === 3 && /Kept what you picked/.test(await toast(a)), [steps(gh(H)), page1(gh(H), 'g5').h, await toast(a)]); await t.shut();

  // Which one you pick is the one that stays, and a page one of them took out.
  const pics = cl(DATA); pics.projects[0].issues[0].pg[2].fx = [{ id: 'f1', text: 'Add goo', done: false, pl: null }];
  t = await two((s, i) => { i.pg.splice(7, 1); i.pages = 7; i.colors.story = 'pink'; i.pg[2].fx[0].text = 'Add more goo'; i.pg[0].h = 1; }, (s, i) => { i.pg[7].note = 'Theirs on the last page'; i.colors.story = 'yellow'; i.pg[2].fx[0].text = 'Add green goo'; i.pg[0].h = 2; }, { data: pics }); ({ H, a, b } = t); s = await sheet(a);
  ok('a page one device took out and the other one changed is a pick too', /Page 8 Issue 1 This device Took it out The other one Changed something on it/.test(s), s);
  ok('so are a paper color, hours and a touch-up\'s words', /The story pages' paper color/.test(s) && /Pink/.test(s) && /Yellow/.test(s) && /The hours on page 1/.test(s) && /A touch-up on page 3/.test(s) && /these 4 things/.test(s), s);
  await a.locator('[data-a="both-all"][data-v="theirs"]').click(); await W(a, 150); ok('one button takes the other device\'s for all of them', await a.locator('#sheet .bothpicks .on').count() === 4 && await a.locator('#sheet .bothpicks .on[data-v="theirs"]').count() === 4);
  const pick = (what, v) => a.evaluate(([what, v]) => { [...document.querySelectorAll('#sheet .bothone')].find(x => x.innerText.includes(what)).querySelector(`[data-v="${v}"]`).click(); }, [what, v]);
  await pick('Page 8', 'mine'); await pick('A touch-up', 'both'); await W(a, 150); await a.locator('[data-a="both-go"]').click(); await W(a, 900); let g = gh(H);
  ok('each thing goes the way you picked it', one(g).pages === 7 && one(g).colors.story === 'yellow' && page1(g, 'g1').h === 2 && page1(g, 'g3').fx.map(f => f.text).join() === 'Add more goo,Add green goo', [one(g).pages, one(g).colors.story, page1(g, 'g1').h, page1(g, 'g3').fx]); await t.shut();

  // Picking the other device's for everything still keeps this one's copy, the way the card says.
  t = await two((s, i) => { i.pg[3].note = 'Mine'; }, (s, i) => { i.pg[3].note = 'Theirs'; }); ({ H, a, b } = t); await a.locator('[data-a="both-pick"][data-v="theirs"]').click(); await W(a, 150); await a.locator('[data-a="both-go"]').click(); await W(a, 900);
  ok('this device\'s copy is a checkpoint even when nothing of it stays', page1(gh(H), 'g4').note === 'Theirs' && kept(H).length === 1 && page1(JSON.parse(H.f.get(kept(H)[0]).b.toString()), 'g4').note === 'Mine' && gh(H).checkpoints.length === 1, [page1(gh(H), 'g4').note, kept(H)]); await t.shut();

  // Without the last copy both had, there's nothing to compare with.
  t = await two((s, i) => { i.pg[1].pn[0].d.inks = true; }, (s, i) => { i.pg[4].pn[0].d.pencils = true; }, { before: H => { H.noBlobs = true; } }); ({ H, a, b } = t);
  ok('without the last copy they both had, it asks which whole version to keep', /Two versions/.test(await sheet(a)), await sheet(a));
  await a.click('[data-a="sync-use-remote"]'); await W(a, 500); const took = steps(await local(a)); await a.click('#undo'); await W(a, 500);
  ok('and Undo brings back this device\'s when you picked GitHub\'s', took === '5pencils' && steps(await local(a)) === '2inks', [took, steps(await local(a))]); await t.shut();
}
if (on('C')) { // ================= two devices on a weak signal =================
  const mine = (s, i) => { i.pg[1].pn[0].d.inks = true; }, theirs = (s, i) => { i.pg[4].pn[0].d.pencils = true; }, both = '2inks 5pencils';
  for (const [name, m, re, how] of [['the last copy they shared can\'t be read', 'GET', /^blob/, 'fail'], ['this device\'s copy doesn\'t go up', 'PUT', /kept/, 'fail'], ['the answer to that gets lost', 'PUT', /kept/, 'lose'], ['the answer to the last save gets lost', 'PUT', /progress\.json/, 'lose']]) {
    const t = await two(mine, theirs, { before: H => { if (/last save/.test(name)) H.rule('GET', /^blob/, '', 0); H.rule(m, re, how, 0, 1); } }), first = steps(await local(t.a)), sent = steps(gh(t.H));
    if (/last save/.test(name)) { /* the first PUT is the one GitHub turns down, so lose the one after */ t.H.rule('PUT', /progress\.json/, 'lose'); }
    for (let k = 0; k < 3 && steps(gh(t.H)) !== both; k++) await push(t.a); await push(t.a); await pull(t.b);
    ok(`when ${name}, nothing is lost and the next try finishes`, first.includes('2inks') && sent.includes('5pencils') && steps(gh(t.H)) === both && steps(await local(t.a)) === both && steps(await local(t.b)) === both && !/Pick which|Two versions/.test(await sheet(t.a)), [first, sent, steps(gh(t.H)), steps(await local(t.a)), steps(await local(t.b)), await sheet(t.a)]); await t.shut();
  }
  // Something you do while the two go together.
  let t = await two(mine, theirs, { before: H => H.rule('PUT', /kept/, '', 1500) }); await edit(t.a, (s, i) => { i.pg[6].pn[0].d.bg = true; }); await W(t.a, 1700); await push(t.a);
  ok('what you do while that goes on is in there too', steps(gh(t.H)) === both + ' 7bg', steps(gh(t.H))); await t.shut();
  // A third device, and one that comes back after being disconnected.
  t = await two(mine, theirs); const F = await device(t.H), c = await F.tracker(); await W(c, 500); await edit(c, (s, i) => { i.pg[7].pn[1].d.inks = true; }); await edit(t.b, (s, i) => { i.pg[0].pn[1].d.inks = true; }); await push(c); await push(t.b); await pull(c); await pull(t.a);
  ok('a third one works the same way', steps(gh(t.H)) === '1inks 2inks 5pencils 8inks' && steps(await local(t.a)) === steps(gh(t.H)) && steps(await local(c)) === steps(gh(t.H)), [steps(gh(t.H)), steps(await local(t.a)), steps(await local(c))]);
  await c.evaluate(() => { location.hash = '#/settings'; }); await W(c, 500); await c.evaluate(() => document.querySelector('[data-a="sync-off"]').click()); await W(c, 400); await edit(c, (s, i) => { i.pg[2].pn[0].d.bg = true; }); await edit(t.a, (s, i) => { i.pg[3].pn[0].d.bg = true; }); await push(t.a);
  await c.locator('#main input[name="key"], #main [data-form="key"] input, #main input[type="password"]').first().fill('github_pat_' + 'A'.repeat(40)); await c.keyboard.press('Enter'); await W(c, 1500);
  ok('a device you disconnect and connect again joins in too, without asking', /3bg/.test(steps(gh(t.H))) && /4bg/.test(steps(gh(t.H))) && !/already has progress|Two versions/.test(await sheet(c)), [steps(gh(t.H)), await sheet(c)]); await F.shut(); await t.shut();
}

// Things for ThumbThumb's board: a drawing on a page, made-up page art, and the parts of Send.
const draw = (p, ks) => p.evaluate(ks => { ks.forEach(k => { B.items[k].ed = [{ id: 'e' + k, t: 'pen', c: '#000', s: 12, p: [100, 100, 500, 500] }]; }); save(); return saveNow(); }, ks);
const artOn = (p, ks) => p.evaluate(async ks => { for (const k of ks) { const c = document.createElement('canvas'); c.width = 60; c.height = 93; c.getContext('2d').fillRect(0, 0, 20 + k, 93); await storePicBlob('art' + k, await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), 'Page', 1); B.items[k].pic = 'art' + k; } save(); await saveNow(); render(); }, ks);
const send = p => p.evaluate(() => ({ text: document.querySelector('#send').innerText.replace(/\s+/g, ' '), on: [...document.querySelectorAll('#send [data-a="send-part"]')].filter(b => b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.v).join(), n: (document.querySelector('#hdr .sdot') || { textContent: '0' }).textContent }));
const openS = async p => { await p.evaluate(() => { openSend(); render(); }); await W(p, 350); return send(p); }, shutS = async p => { await p.evaluate(() => closeOver()); await W(p, 900); };
const goS = async (p, a = 'send-go') => { await p.locator(`#send [data-a="${a}"]`).click(); await p.waitForFunction(() => ui.send && !ui.send.busy && (ui.send.done || ui.send.err || !document.querySelector('.trkframe')), null, { timeout: 30000 }).catch(() => {}); await W(p, 300); return send(p); };
const order = d => one(d).pg.map(g => g.id).join(), flags = d => one(d).pg.filter(g => g.tt).map(g => g.id).join();
const rec = p => p.evaluate(() => JSON.stringify([B.sid || '', B.back ? 1 : 0, B.pend ? 1 : 0, B.kept, B.cut, B.items.map(i => [i.ref, i.tts || 0])]));

const nums = p => p.evaluate(() => { const L = layout(); return L.slots.filter(e => e.t === 'story' || e.t === 'ghost').map(e => (e.t === 'ghost' ? 'open' : (e.it.lk ? '*' : '') + (e.it.ref || 'new') + (e.span === 2 ? '+' : ''))).join(' '); });
const pick = async (p, ref, tab = 'layout') => { await p.evaluate(([ref, tab]) => { sel = { kind: 'item', id: B.items.find(i => i.ref === ref).id }; barTab = tab; barFold = false; render(); }, [ref, tab]); await W(p, 200); }, bar = async (p, a) => { await p.locator(`#bar [data-a="${a}"]`).first().click(); await W(p, 250); };
const drop = async (p, ref, on, side) => { const q = await p.evaluate(([ref, on]) => { const r = x => { const b = document.querySelector(`#board .tile.story[data-id="${B.items.find(i => i.ref === x).id}"]`).getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }; sel = null; render(); return [r(ref), r(on)]; }, [ref, on]); const [a, b] = q, x = b[0] + b[2] * (side === 'left' ? .25 : .75), y = b[1] + b[3] / 2;
  await p.mouse.move(a[0] + a[2] / 2, a[1] + a[3] / 2); await p.mouse.down(); await p.mouse.move(a[0] + a[2] / 2 + 12, a[1] + a[3] / 2 + 4, { steps: 3 }); await p.mouse.move(x, y, { steps: 6 }); await p.mouse.up(); await W(p, 500); };

if (on('D')) { // ================= Perfect is a mark, and the lock holds a page's number =================
  const H = hub(), D = await device(H, { on: { viewport: { width: 1440, height: 1000 } } }), p = await D.board();
  await pick(p, 'g5', 'outlines'); const mk = await p.evaluate(() => { const b = document.querySelector('#bar [data-a="mark"][data-v="keep"]'); return [b.querySelector('b').textContent, b.querySelector('small').textContent, b.title, b.querySelector('svg path').getAttribute('fill'), b.querySelector('svg path').getAttribute('stroke')]; });
  ok('Perfect says the page needs no editing, with a white check that has a black line', mk.join('|') === 'Perfect|Page needs no editing.|This page needs no editing.|white|black', mk);
  await p.locator('#bar [data-a="mark"][data-v="keep"]').click(); await W(p, 250); await pick(p, 'g5'); ok('and it doesn\'t lock the page anymore', await p.locator('#bar [data-a="move"][data-d="1"]').isEnabled() && await toast(p) === 'Marked Perfect' && !await p.locator('.tile.lk').count(), await toast(p)); await p.evaluate(() => { undoStep(); });
  // The lock, on the Layout tab beside Earlier and Later.
  await pick(p, 'g6'); const lb = await p.evaluate(() => { const g = document.querySelector('#bar .lgrp'); return [g.querySelector('h5').textContent, [...g.querySelectorAll('button')].map(b => b.textContent.trim()).join()]; }); await bar(p, 'lock');
  ok('Lock it here sits with Earlier and Later', lb.join('|') === 'Move this page|Earlier,Later,Lock it here', lb);
  const look = await p.evaluate(() => { const t = document.querySelector('.tile.lk'); return [t.querySelector('.num').textContent, t.querySelectorAll('.num svg').length, getComputedStyle(t, '::after').backgroundImage.includes('34, 163, 90'), t.getAttribute('aria-label'), t.title]; });
  ok('a locked page shows a padlock by its number and green lines', look[0].trim() === '6' && look[1] === 1 && look[2] && /locked/.test(look[3]) && /can't move while it's locked/.test(look[4]) && /Page 6 is locked/.test(await toast(p)), look);
  ok('and it can\'t be moved or cut until you unlock it', await p.locator('#bar [data-a="move"][data-d="1"]').isDisabled() && await p.locator('#bar [data-a="cut-page"]').isDisabled() && (await p.locator('#bar [data-a="lock"]').textContent()).trim() === 'Unlock it');
  await drop(p, 'g6', 'g2', 'left'); ok('dragging it only says why it stays', await nums(p) === 'g1 g2 g3 g4 g5 *g6 g7 g8' && /Page 6 is locked\. Unlock it on the Layout tab/.test(await toast(p)), [await nums(p), await toast(p)]);
  // Too few in front.
  await drop(p, 'g3', 'g7', 'right'); ok('a page that leaves from in front leaves the spot before the lock open', await nums(p) === 'g1 g2 g4 g5 open *g6 g7 g3 g8' && /Page 6 is locked, so the spot in front of it stays open/.test(await toast(p)), [await nums(p), await toast(p)]);
  const gh1 = await p.evaluate(() => { const t = document.querySelector('.tile.ghost'); t.click(); return [t.innerText.replace(/\s+/g, ' '), t.title, document.querySelector('#bar .barhead').innerText.replace(/\s+/g, ' '), [...document.querySelectorAll('#bar .acts button')].map(b => b.textContent.trim()).join()]; });
  ok('the open spot says why, and offers a page or the lock', /5\s*Page needed/.test(gh1[0]) && /Page 6 is locked, so this spot stays open/.test(gh1[1]) && /Page 5 is needed here Page 6 is locked, so this spot stays open until you put a page here/.test(gh1[2]) && gh1[3] === 'Add a page here,Unlock page 6', gh1);
  await drop(p, 'g8', 'g5', 'right'); ok('another page can fill it', await nums(p) === 'g1 g2 g4 g5 g8 *g6 g7 g3', await nums(p));
  // Too many in front.
  await drop(p, 'g3', 'g2', 'left'); ok('one too many in front sends the page before the lock after it', await nums(p) === 'g1 g3 g2 g4 g5 *g6 g8 g7' && /Page 6 is locked, so page 5 went after it and is page 7 now/.test(await toast(p)), [await nums(p), await toast(p)]);
  await p.evaluate(() => undoStep()); await W(p, 200); ok('Undo puts all of it back', await nums(p) === 'g1 g2 g4 g5 g8 *g6 g7 g3', await nums(p));
  await pick(p, 'g6'); await p.locator('#bar [data-a="add-near"][data-d="0"]').click(); await W(p, 250); ok('New page before a locked page goes right before it', await nums(p) === 'g1 g2 g4 g5 new *g6 g8 g7 g3', await nums(p)); await p.evaluate(() => undoStep());
  await pick(p, 'g8'); await p.locator('#bar [data-a="add-near"][data-d="1"]').click(); await W(p, 250); ok('New page after the one before it goes past the lock', await nums(p) === 'g1 g2 g4 g5 g8 *g6 new g7 g3' && /so the new page went after it and is page 7 now/.test(await toast(p)), [await nums(p), await toast(p)]); await p.evaluate(() => undoStep());
  await pick(p, 'g7'); await p.locator('#bar [data-a="move"][data-d="-1"]').click(); await W(p, 250); ok('Earlier swaps a page past the lock', await nums(p) === 'g1 g2 g4 g5 g7 *g6 g8 g3', await nums(p));
  // Linked pages stay together, spreads count as two, and two locks in a row have no room between them.
  await p.evaluate(() => { B.items = pages.map(x => newItem(x.id)); B.links = []; B.items[5].lk = 6; const [a, b] = [B.items[3], B.items[4]]; B.links = [{ k: a.id + '>' + b.id, t: layout().slots.find(e => e.it === a).side === 'l' ? 'face' : 'turn' }]; render(); change(() => { const it = B.items.pop(); B.items.unshift(it); }, 'Moved'); }); await W(p, 200);
  ok('linked pages in front of a lock keep their link, and the page before them goes', await nums(p) === 'g8 g1 g2 g4 g5 *g6 g3 g7' && await p.evaluate(() => linkState().ok.length) === 1, [await nums(p), await toast(p)]);
  await p.evaluate(() => { B.items = pages.map(x => newItem(x.id)); B.links = []; B.items[3].lk = 4; B.items[4].lk = 5; sel = { kind: 'item', id: B.items[5].id }; render(); moveBy(-1); }); ok('Earlier goes past two locks in a row', await nums(p) === 'g1 g2 g6 *g4 *g5 g3 g7 g8', await nums(p));
  await p.evaluate(() => { B.items = pages.map(x => newItem(x.id)); sel = { kind: 'item', id: B.items[1].id }; B.items[4].lk = 5; render(); A.join(); }); const sp = await nums(p); await p.evaluate(() => { sel = { kind: 'item', id: B.items[1].id }; lockSel(); A.split(); }); ok('a page joined into a spread doesn\'t move the lock, and a locked spread splits into two locked pages', /\*g5/.test(sp) && sp.replace(/\+/g, ' +').split(' ').indexOf('*g5') === 4 && /^(open )?g1 (open )?\*g2 \*g3/.test(await nums(p)), [sp, await nums(p)]);
  // Off the board and back, a copy, a new layout, and saving.
  await p.evaluate(() => { B.items = pages.map(x => newItem(x.id)); B.bin = []; B.cut = []; B.items[5].lk = 6; sel = { kind: 'item', id: B.items[5].id }; render(); delSel(); }); await W(p, 200); const offN = await nums(p); await p.evaluate(() => { moveBy(-1); trayPutBack(trayList()[0].key); }); ok('a locked page comes back from Off the board on its number', offN === 'g1 g2 g3 g4 g5 g7 g8' && /^(\S+ ){5}\*g6/.test(await nums(p)), [offN, await nums(p)]);
  await p.evaluate(() => { sel = { kind: 'item', id: B.items.find(i => i.lk).id }; dupSel(); }); ok('a copy of a locked page isn\'t locked', (await nums(p)).split('*').length === 2, await nums(p)); await p.evaluate(() => undoStep());
  await p.evaluate(async () => { save(); await saveNow(); }); await p.reload(); await W(p, 1500); ok('the lock is still there after closing ThumbThumb', /^(\S+ ){5}\*g6/.test(await nums(p)), await nums(p)); await W(p, 5500);
  const X = await device(H), x = await X.board(); await W(x, 2500); ok('and on another device', /^(\S+ ){5}\*g6/.test(await nums(x)) && JSON.parse(H.f.get(BD(1)).b.toString()).thumbthumb === 2, await nums(x)); await X.shut();
  // Send fills the open spots, so the tracker's numbers match the board's.
  await p.evaluate(() => { B.items = pages.map(x => newItem(x.id)); B.links = []; B.items[5].lk = 6; change(() => { const [a, b] = B.items.splice(1, 2); B.items.push(a, b); }, ''); }); await W(p, 300); const s0 = await nums(p), s = await openS(p); const rows = await p.evaluate(() => [...document.querySelectorAll('#send .sendlist li')].map(l => l.textContent)); await goS(p); const d = await local(p), refs = await p.evaluate(() => B.items.map(i => i.ref).join());
  ok('Send puts blank pages in the open spots, in the right order', s0 === 'g1 g4 g5 open open *g6 g7 g8 g2 g3' && rows.some(r => /New page 4, a blank page for the open spot in front of page 6, which is locked/.test(r)) && one(d).pg[5].id === 'g6' && order(d) === refs, [s0, rows, order(d), refs]); await D.shut();
}

if (on('E')) { // ================= Send: its switches, its number, and Undo the send =================
  let H = hub(), D = await device(H, { sync: false }), p = await D.board(); await draw(p, [2]); await artOn(p, [4, 5, 6]); await W(p, 900);
  let s = await openS(p); const drwOn = s.on;
  ok('Page art starts Off, and the number on Send only counts what\'s turned on', !/pics/.test(s.on) && s.n === '1' && /1 page has changes to send/.test(s.text), s);
  ok('it says turning it on puts the art where anyone can see it', /Public: turn this on to show the art for these 3 pages on your progress page/.test(s.text), s.text);
  await p.locator('#send [data-a="send-part"][data-v="pics"]').click(); await W(p, 250); s = await send(p); ok('turning it on counts those pages too', /pics/.test(s.on) && s.n === '4' && /4 pages have changes to send/.test(s.text) && /Public: the art for these 3 pages shows/.test(s.text), s);
  await p.locator('#send [data-a="send-part"][data-v="flags"]').click(); await W(p, 250); s = await send(p); ok('and turning the flags off leaves theirs out', s.n === '3', s);
  await shutS(p); await p.reload(); await W(p, 1500); s = await openS(p); ok('Page art stays the way you left it, and the flags are back on', /pics/.test(s.on) && /flags/.test(s.on) && s.n === '4', [drwOn, s]);
  await p.locator('#send [data-a="send-part"][data-v="pics"]').click(); await W(p, 200); await shutS(p);

  // A send with a page moved and a new page, then other changes in the tracker, then Undo the send from the top of the panel.
  await p.evaluate(() => { const it = B.items[1]; change(() => { B.items.splice(1, 1); B.items.splice(4, 0, it); }, ''); addAt(3, ''); }); await W(p, 400); const before = await rec(p); s = await openS(p); const count = s.n;
  s = await goS(p); let d = await local(p); const sentOrder = order(d);
  ok('the send goes in without the page art', /is in the tracker now/.test(s.text) && one(d).pages === 9 && flags(d).split(',').length > 2 && one(d).pg.every(g => !g.pic), [s.text.slice(0, 200), sentOrder, flags(d)]);
  ok('and it says Undo the send stays', /It stays at the top of this panel until your next send/.test(s.text), s.text); await shutS(p); await W(p, 2500);
  ok('what the send changed is in this browser, and on GitHub for other devices', await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('thumbthumb-back'))).join()) === 'crucibleborn:iss1' && [...H.f.keys()].some(k => /thumbthumb\/contents|thumbthumb\/sends\/back-crucibleborn\.iss1\.json/.test(k)), [...H.f.keys()]);
  await p.reload(); await W(p, 1500); s = await openS(p); ok('the last send is at the top of the panel, with Undo the send', /^Send to the tracker Your last send was Layout 1, (just now|1 minute ago)\. Undo the send/.test(s.text), s.text.slice(0, 200)); await shutS(p);
  const q = await D.tracker(); await W(q, 700); await edit(q, (s, i) => { i.pg[5].pn[0].d.inks = true; i.pg[0].note = 'After the send'; s.projects[0].issues[1].pg[0].note = 'Another issue'; s.log.push({ t: Date.now(), p: 'crucibleborn', i: 1, k: 'p:5:inks' }); }); await push(q); const worked = one(await local(q)).pg[5].id; await q.close();
  await p.reload(); await W(p, 1500); await openS(p); D.yes = false; D.boxes.length = 0; await p.locator('#send [data-a="send-undo"]').click(); await W(p, 900);
  ok('when the issue changed in the tracker since, it asks first', D.boxes.length === 1 && /Issue 1 changed in the tracker after this send\. Undo the send anyway\?/.test(D.boxes[0]) && order(await local(p)) === sentOrder, D.boxes); D.yes = true;
  s = await goS(p, 'send-undo'); await W(p, 400); d = await local(p);
  ok('Undo the send puts the pages back the way they were', /The send is undone/.test(s.text) && order(d) === 'g1,g2,g3,g4,g5,g6,g7,g8' && one(d).pages === 8 && !flags(d) && !one(d).ttSent, [s.text, order(d), flags(d), one(d).ttSent]);
  ok('and keeps what you did after it', /what you did in the tracker since then is still there/.test(s.text) && page1(d, worked).pn[0].d.inks === true && page1(d, 'g1').note === 'After the send' && d.projects[0].issues[1].pg[0].note === 'Another issue', [s.text, steps(d)]);
  ok('the pace log follows its page', d.log.some(e => e.k === `p:${one(d).pg.findIndex(g => g.id === worked)}:inks`), d.log);
  ok('the board knows it isn\'t in the tracker anymore', await rec(p) === before, [before, await rec(p)]); await shutS(p); s = await openS(p);
  ok('and Send counts the same pages again, with nothing to undo', s.n === count && !/Your last send/.test(s.text), [count, s]); await shutS(p); await W(p, 2500);
  ok('the tracker saved a checkpoint first, both times', gh(H).checkpoints.map(c => c.name).join('|') === 'Before ThumbThumb\'s Layout 1|Before undoing ThumbThumb\'s Layout 1' && order(gh(H)) === 'g1,g2,g3,g4,g5,g6,g7,g8', gh(H).checkpoints);

  // With nothing changed since, it doesn't ask. A page the send added that you worked on after stays.
  await openS(p); await goS(p); await shutS(p); await W(p, 1500); D.boxes.length = 0; await openS(p); s = await goS(p, 'send-undo'); ok('it doesn\'t ask when nothing changed', !D.boxes.length && /back the way it was/.test(s.text) && order(await local(p)) === 'g1,g2,g3,g4,g5,g6,g7,g8', [D.boxes, s.text]); await shutS(p); await W(p, 1200);
  await openS(p); await goS(p); await shutS(p); await W(p, 1500); const r = await D.tracker(); await W(r, 600); const added = one(await local(r)).pg.find(g => !/^g[1-8]$/.test(g.id)).id; await edit(r, (s, i, id) => { i.pg.find(g => g.id === id).note = 'Drew this one'; }, added); await push(r); await r.close();
  await p.reload(); await W(p, 1500); await openS(p); s = await goS(p, 'send-undo'); d = await local(p); ok('a page the send added stays once you worked on it', page1(d, added) && page1(d, added).note === 'Drew this one' && one(d).pages === 9 && /That includes 1 page it added/.test(s.text) && await p.evaluate(id => B.items.some(i => i.ref === id), added), [order(d), s.text]);
  await D.shut();

  // Home Screen apps: a send waits on GitHub, and so does undoing it.
  H = hub(); D = await device(H, { home: true }); const T = await device(H, { home: true }); p = await D.board(); await draw(p, [2]); await p.evaluate(() => addAt(3, '')); await W(p, 600); const was = await rec(p);
  const box = () => JSON.parse(H.f.get('thumbthumb/sends/pending.json').b.toString()).packs, packs = () => Object.values(box());
  await openS(p); await goS(p); await shutS(p); s = await openS(p); ok('a send that waits for the tracker can still be undone', packs().length === 1 && /Your last send, Layout 1, is waiting for the tracker\. Undo the send/.test(s.text), s.text);
  s = await goS(p, 'send-undo'); ok('undoing it takes it out of the file, and nothing changes in the tracker', !packs().length && /hadn't taken it in yet/.test(s.text) && await rec(p) === was, [packs(), s.text, await rec(p)]); await shutS(p);
  await openS(p); await goS(p); await shutS(p); let k = await T.tracker(); await W(k, 2500); await push(k); ok('the tracker takes a send in when it opens', one(gh(H)).pages === 9 && !packs().length, [order(gh(H)), packs()]); await hide(k); await k.close();
  await p.evaluate(() => refreshRemote(true)); await W(p, 900); s = await openS(p); ok('then the panel says when it went', /Your last send was Layout 1, just now/.test(s.text), s.text);
  s = await goS(p, 'send-undo'); ok('undoing that one leaves the tracker a request', /One more step Open the tracker app now, and it takes the send back/.test(s.text) && packs().length === 1 && packs()[0].undo && order(gh(H)).split(',').length === 9, [s.text, packs()]); await shutS(p);
  s = await openS(p); ok('and the panel says it\'s waiting', /The tracker takes your last send back the next time you open it\./.test(s.text) && !/Undo the send/.test(s.text), s.text); await shutS(p);
  k = await T.tracker(); await W(k, 2500); const told = await toast(k); await push(k); ok('the tracker takes it back when it opens, and says so', order(gh(H)) === 'g1,g2,g3,g4,g5,g6,g7,g8' && !packs().length && /Took back ThumbThumb's send of Layout 1/.test(told), [order(gh(H)), packs(), told]);
  await p.evaluate(() => refreshRemote(true)); await W(p, 1200); ok('and the board forgets the send', await rec(p) === was, [was, await rec(p)]);
  await D.shut(); await T.shut();

  // Another device that has the board can undo it too.
  H = hub(); D = await device(H); const X = await device(H); p = await D.board(); await p.evaluate(() => addAt(2, '')); await W(p, 600); await openS(p); await goS(p); await shutS(p); await W(p, 1500); await p.evaluate(() => syncNow()); await W(p, 1500);
  const x = await X.board(); await W(x, 2500); s = await openS(x); ok('another device with the board shows the last send', /Your last send was Layout 1/.test(s.text), s.text); s = await goS(x, 'send-undo'); await shutS(x); await W(x, 3000);
  ok('and can undo it', /The send is undone/.test(s.text) && order(gh(H)) === 'g1,g2,g3,g4,g5,g6,g7,g8', [s.text, order(gh(H))]); await X.shut(); await D.shut();
}

if (on('F')) { // ================= the small ones =================
  const H = hub(), D = await device(H, { sync: false }); let p = await D.board();
  // Names (row 205).
  await pick(p, 'g3'); ok('Delete page is Take it off now', (await p.locator('#bar .lgrp.del button').textContent()).trim() === 'Take it off'); D.boxes.length = 0; await bar(p, 'del');
  ok('and it says where the page went', /Take page 3 off the board\?/.test(D.boxes[0]) && /Took it off\. It waits in Off the board/.test(await toast(p)), [D.boxes, await toast(p)]);
  await p.evaluate(() => A['tray-open']()); await W(p, 300); ok('Forget it is Delete for good', (await p.locator('#tray [data-a="tray-forget"]').textContent()).trim() === 'Delete for good'); await p.locator('#tray [data-a="tray-forget"]').click(); await W(p, 300); ok('and its words say delete too', /Deleted its art and drawing/.test(await toast(p)), await toast(p)); await p.evaluate(() => { closeOver(); undoStep(); undoStep(); });
  // Undo after a trip to the tracker (small thing 1).
  await p.evaluate(() => { sel = { kind: 'item', id: B.items[1].id }; moveBy(1); sel = { kind: 'item', id: B.items[4].id }; selItem().st = 'fix'; delete selItem().st; change(() => { selItem().want = 'l'; }, ''); }); await W(p, 500); const at = await nums(p);
  await p.goto(SITE + 'progress/#/p/crucibleborn/i/1'); await W(p, 900); await p.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(p, 1300);
  ok('a trip to the tracker and back keeps Undo', await nums(p) === at && await p.evaluate(() => hist.undo.length) >= 2 && await p.locator('#hdr [data-a="undo"]').isEnabled(), await p.evaluate(() => hist.undo.length));
  await p.evaluate(() => { undoStep(); undoStep(); }); ok('and it still takes back what you did before', await nums(p) === 'g1 g2 g3 g4 g5 g6 g7 g8', await nums(p)); await p.evaluate(() => { redoStep(); redoStep(); }); ok('Redo too', await nums(p) === at, await nums(p)); await W(p, 500);
  await p.goto(SITE + 'progress/#/p/crucibleborn/i/1'); await W(p, 700); const o = await D.board(); await o.evaluate(async () => { change(() => { B.items[0].st = 'move'; }, ''); await saveNow(); }); await W(o, 400); await o.close(); await p.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(p, 1300);
  ok('it starts over when the board changed somewhere else in between', await p.evaluate(() => hist.undo.length) === 0 && await p.evaluate(() => B.items[0].st) === 'move', await p.evaluate(() => [hist.undo.length, B.items[0].st]));
  await p.evaluate(() => openEditor(B.items[2].id)); await W(p, 500); await p.evaluate(() => { const it = edItem(); edPush(it); it.ed = [{ id: 'q1', t: 'pen', c: '#000', s: 12, p: [100, 100, 500, 500] }]; edSave(); }); await W(p, 500); await p.goto(SITE + 'progress/#/p/crucibleborn/i/1'); await W(p, 700); await p.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(p, 1300);
  await p.evaluate(() => undoStep()); ok('a drawing you left open is one step', await p.evaluate(() => !(B.items[2].ed || []).length));
  // The zoom buttons in a column (row 208), on both.
  const col = async q => q.evaluate(() => { const z = document.querySelector('.edzoom').getBoundingClientRect(), s = document.querySelector('#edstage').getBoundingClientRect(), bs = [...document.querySelectorAll('.edzoom > *')].map(b => b.getBoundingClientRect()); return { right: Math.round(s.right - z.right), bottom: Math.round(s.bottom - z.bottom), one: bs.every((b, i) => !i || b.top >= bs[i - 1].bottom - 1), tall: z.height > z.width * 2, inside: z.top >= s.top, first: document.querySelector('.edzoom button').dataset.a }; });
  await p.evaluate(() => openEditor(B.items[2].id)); await W(p, 600); let c = await col(p); ok('the zoom buttons stack along the right edge on the iPad', c.one && c.tall && c.inside && Math.abs(c.right - 8) <= 3 && Math.abs(c.bottom - 14) <= 3 && c.first === 'ed-zin', c); await D.shut();
  const E = await device(H, { sync: false, on: PHONE }), q = await E.board(); await draw(q, [2]); await q.evaluate(() => openEditor(B.items[2].id)); await W(q, 700); c = await col(q); ok('and on the phone', c.one && c.tall && c.inside && Math.abs(c.right - 8) <= 3, c);
  // Rearrange on the phone (small thing 9).
  const rr = await q.evaluate(() => { const b = document.querySelector('#ed .edrrbtn'), g = b.closest('.edgroup'), s = b.querySelector('span'); return [g.getAttribute('aria-label'), [...g.querySelectorAll('.edtool')].map(x => x.textContent.trim()).join(), s.getBoundingClientRect().width > 30, document.querySelectorAll('#ed .edrrbtn').length]; });
  ok('Rearrange stands with the panel tools there, with its name', rr.join('|') === 'Panels|Panel box,Panel line,Rearrange|true|1', rr); await q.locator('#ed .edrrbtn').scrollIntoViewIfNeeded(); await q.locator('#ed .edrrbtn').click(); await W(q, 500); ok('and it opens', await q.evaluate(() => !!ed.rr), await toast(q)); await E.shut();
  // Page turn is off the tracker's cards, and Colors and background shows only in CLASSIC (row 209).
  for (const look of ['', 'g3']) { const G = await device(H, { sync: false, ls: { 'crucibleborn-skin': JSON.stringify({ look }) } }), k = await G.tracker('#/p/crucibleborn/i/1/pg/2'); await W(k, 500);
    const has = await k.evaluate(() => [...document.querySelectorAll('#sheet .psec')].map(x => x.dataset.pkey).join()); await k.evaluate(() => { location.hash = '#/settings'; }); await W(k, 600); const secs = await k.evaluate(() => [document.querySelectorAll('[data-sec="s-look"]').length, document.querySelector('.setgrp[data-g="device"] .setgrp-sum').textContent]);
    const b = await G.board(); await b.evaluate(() => A['set-open']()); await W(b, 500); const grp = await b.locator('#set [data-g="colors"]').count();
    if (!look) ok('a page\'s card has no Page turn anymore', /stages/.test(has) && !/turn/.test(has), has);
    ok(look ? 'Colors and background is out of both Settings while another look is on' : 'CLASSIC keeps Colors and background in both Settings', look ? !secs[0] && !/Colors/.test(secs[1]) && !grp : secs[0] === 1 && /Colors and background/.test(secs[1]) && grp === 1, [secs, grp]); await G.shut(); }
}

ok('no page errors', !errs.length, errs);
await browser.close();
if (fails) { console.log(`${fails} failed`); process.exit(1); }
console.log('all good');
