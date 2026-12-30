// Nothing you do gets lost (phase 22). Each part does what an iPad, a weak signal or a second tab really does to the apps:
// GitHub takes a save and its answer never comes back, the browser drops its storage, the device runs out of room, two
// devices or two tabs change the same thing, or an app closes halfway through a send. It makes up its own data, and the
// pretend GitHub here works like the real one: saving over a file takes the name of what's there now.
import { createRequire } from 'node:module'; import crypto from 'node:crypto'; import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = process.env.SITE || 'http://localhost:8765/', DIST = new URL('../dist/', import.meta.url).pathname, KEY = 'crucibleborn-progress-v1', IPAD = devices['iPad Pro 11 landscape'], PHONE = devices['iPhone 13'], errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const W = (p, ms) => p.waitForTimeout(ms), only = process.argv[2] || '', on = k => !only || only.includes(k);

const pg = (id, more = {}) => ({ id, d: {}, h: 0, note: '', fx: [], pn: [{ id: id + 'p1', d: {} }, { id: id + 'p2', d: {} }], sk: {}, ...more });
const STAGES = [['thumbs', 'Thumbnails', 'thumbs', false], ['pencils', 'Pencils', 'pencil', true], ['inks', 'Inks', 'nib', true], ['bg', 'BG', 'scene', true]].map(([id, name, icon, panel]) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel }));
const run = (k, n, more) => Array.from({ length: n }, (_, i) => pg(k + (i + 1), more));
const DATA = { v: 23, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { celebrate: false, motion: false, mascot: 'book' }, log: [], projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', stages: STAGES,
  issues: [{ id: 'iss1', n: 1, pages: 8, pg: run('g', 8) }, { id: 'iss2', n: 2, pages: 4, pg: run('h', 4, { script: 'Panel 1. A made-up line for this test.' }) }] }] };
const P1 = 'thecrucibleborn/progress.json', BD = n => `thumbthumb/boards/crucibleborn/issue-${n}.json`;
// GitHub, kept in memory. rule() makes the next few calls to a file go wrong: fail (never gets there), lose (gets there and
// the answer doesn't come back) or just take ms longer.
function hub() {
  const f = new Map(), rules = []; let n = 0;
  const put = (k, b) => { const s = 's' + (++n) + crypto.createHash('sha1').update(b).digest('hex').slice(0, 6); f.set(k, { b: Buffer.from(b), s }); return s; };
  put(P1, JSON.stringify(DATA));
  const H = { f, offline: false, rule: (m, re, how, ms = 0, times = 1) => rules.push({ m, re, how, ms, times }), async route(r) {
    const q = r.request(), u = new URL(q.url()), m = q.method(), raw = u.hostname.startsWith('raw'), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }).catch(() => {}), drop = () => r.abort().catch(() => {});
    if (H.offline) return drop();
    const c = decodeURIComponent(u.pathname).match(/\/repos\/[^/]+\/([^/]+)\/contents\/(.*)$/), k = raw ? 'thecrucibleborn/' + decodeURIComponent(u.pathname).split('/').slice(4).join('/') : c ? c[1].toLowerCase() + '/' + c[2] : '';
    if (!k) return json(200, { private: true, permissions: { push: true }, object: { sha: 'x' } });
    const R = rules.find(x => x.times > 0 && x.m === m && x.re.test(k));
    if (R) { R.times--; if (R.how === 'fail') return drop(); if (R.ms) await new Promise(z => setTimeout(z, R.ms)); }
    const was = f.get(k);
    if (m === 'PUT') {
      const b = JSON.parse(q.postData());
      if (was && !b.sha) return json(422, { message: 'no sha' });
      if (was && b.sha !== was.s) return json(409, { message: 'does not match' });
      const s = put(k, Buffer.from(b.content, 'base64'));
      return R && R.how === 'lose' ? drop() : json(200, { content: { sha: s }, commit: { sha: crypto.randomBytes(20).toString('hex') } });
    }
    if (m === 'DELETE') { f.delete(k); return json(200, {}); }
    if (!was) { const dir = [...f.keys()].filter(x => x.startsWith(k + '/')); return dir.length ? json(200, dir.map(x => ({ name: x.split('/').pop(), sha: f.get(x).s, type: 'file' }))) : json(404, { message: 'Not Found' }); }
    return raw || /raw/.test(q.headers().accept || '') ? r.fulfill({ status: 200, body: was.b }).catch(() => {}) : json(200, { sha: was.s, size: was.b.length, encoding: 'base64', content: was.b.toString('base64') });
  } };
  return H;
}
async function device(H, { sync = true, fresh = false, ls = {}, on = IPAD } = {}) {
  const ctx = await browser.newContext({ ...on, serviceWorkers: 'block' });
  await ctx.route(SITE + 'progress/**', r => r.fulfill({ path: DIST + (new URL(r.request().url()).pathname.replace(/^.*\/progress\//, '') || 'index.html') }));
  await ctx.route('https://api.github.com/**', H.route); await ctx.route('https://raw.githubusercontent.com/**', H.route);
  await ctx.addInitScript(([k, s, sync, meta, ls]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); if (s) { localStorage.setItem(k, s); localStorage.setItem(k + '-sync', meta); } localStorage.setItem(k + '-github-key', 'FAKE'); localStorage.setItem('thumbthumb-key', '0'); if (sync) localStorage.setItem('thumbthumb-sync', '1'); localStorage.setItem('crucibleborn-skin', '{"look":""}'); for (const x in ls) localStorage.setItem(x, ls[x]); }, [KEY, fresh ? '' : JSON.stringify(DATA), sync, JSON.stringify({ sha: H.f.get(P1).s, syncedAt: Date.now() }), ls]);
  const D = { ctx, boxes: [], yes: true, async open(url, wait) { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => { D.boxes.push(d.message()); (D.yes ? d.accept() : d.dismiss()).catch(() => {}); }); await p.goto(SITE + url); await W(p, wait); return p; },
    board: (n = 1, more = '') => D.open(`thumbthumb/#/p/crucibleborn/i/${n}${more}`, 1100), tracker: (h = '#/p/crucibleborn/i/1') => D.open('progress/' + h, 1100), shut: () => ctx.close() };
  return D;
}
const see = (p, on) => p.evaluate(on => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => !on }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (on ? 'visible' : 'hidden') }); document.dispatchEvent(new Event('visibilitychange')); }, on);
const hide = p => see(p, false), show = p => see(p, true), toast = p => p.evaluate(() => (document.querySelector('#toast.show') || { innerText: '' }).innerText);
const sheet = p => p.evaluate(() => (document.querySelector('#sheet .panel') || { innerText: '' }).innerText.replace(/\s+/g, ' '));
const mark = (p, k, v = 'fix') => p.evaluate(([k, v]) => change(() => { B.items[k].wk = v; }, ''), [k, v]);
const draw = (p, k, id = 'mine') => p.evaluate(([k, id]) => change(() => { B.items[k].ed = [{ id, t: 'pen', c: '#3d2b56', s: 8, p: [100, 100, 400, 400] }]; }, ''), [k, id]);
const marks = b => b.items.map((x, i) => (x.wk ? i + 1 + x.wk : '') + (x.ed ? `${i + 1}drawn` : '')).filter(Boolean).join(' '), here = p => p.evaluate(() => JSON.parse(JSON.stringify(B))).then(marks);
const there = (H, n = 1) => { const f = H.f.get(BD(n)); return f ? marks(JSON.parse(f.b.toString()).board) : 'nothing'; }, listed = (H, n = 1) => Object.keys(JSON.parse(H.f.get(BD(n)).b.toString()).pics).sort().join();
const card = p => p.evaluate(() => !!document.querySelector('.synccard')), go = p => p.evaluate(() => syncNow());
// Checks off a panel in the tracker, on page n.
const check = async (p, n, s = 'inks') => { await p.evaluate(n => { location.hash = '#/p/crucibleborn/i/1/pg/' + n; }, n); await W(p, 450); await p.locator(`#sheet .pnl:first-child [data-s="${s}"]`).click(); await W(p, 250); await p.locator('#sheet button[data-a="sheet-close"]').first().click(); await W(p, 200); };
const steps = d => d.projects[0].issues[0].pg.map((g, i) => g.pn.map(x => Object.keys(x.d).map(s => i + 1 + s)).flat()).flat().join(' '), local = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), gh = H => JSON.parse(H.f.get(P1).b.toString());

if (on('A')) { // ================= the tracker =================
  let H = hub(), D = await device(H), p = await D.tracker();
  await check(p, 2); H.rule('PUT', /progress\.json/, 'lose'); await hide(p); await W(p, 600);
  ok('the tracker saves when you leave it, even when GitHub\'s answer gets lost', steps(gh(H)) === '2inks', steps(gh(H)));
  await W(p, 5100); await show(p); await W(p, 700);
  ok('its own save doesn\'t count as a second version', !/Two versions/.test(await sheet(p)), await sheet(p));
  await check(p, 3); await hide(p); await W(p, 700); ok('and the next change goes up', steps(gh(H)) === '2inks 3inks', steps(gh(H)));
  await show(p); await check(p, 4); H.rule('PUT', /progress\.json/, 'lose'); await hide(p); await W(p, 500); await p.close(); p = await D.tracker(); await W(p, 500);
  ok('the same after closing the app and opening it again', !/Two versions/.test(await sheet(p)) && steps(await local(p)) === '2inks 3inks 4inks', [await sheet(p), steps(await local(p))]);

  const q = await D.tracker(); await check(p, 5); await hide(p); await W(p, 700); await check(q, 6); await hide(q); await W(q, 900);
  ok('two tabs of the tracker keep each other\'s changes, without asking', steps(gh(H)) === '2inks 3inks 4inks 5inks 6inks' && !/Two versions/.test(await sheet(q)), [steps(gh(H)), (await sheet(q)).slice(0, 60)]);
  await D.shut();

  H = hub(); D = await device(H); const E = await device(H), a = await D.tracker(), b = await E.tracker();
  H.offline = true; await check(a, 2); H.offline = false; await check(b, 5, 'pencils'); await hide(b); await W(b, 600); await hide(a); await W(a, 5100); await show(a); await W(a, 700);
  ok('two devices that both changed still ask which one to keep', /Two versions/.test(await sheet(a)), await sheet(a));
  await a.click('[data-a="sync-use-remote"]'); await W(a, 500); const took = steps(await local(a)); await a.click('#undo'); await W(a, 500);
  ok('and Undo brings back this device\'s when you picked GitHub\'s', took === '5pencils' && steps(await local(a)) === '2inks', [took, steps(await local(a))]);
  await D.shut(); await E.shut();

  H = hub(); D = await device(H); p = await D.tracker(''); await p.evaluate(k => localStorage.setItem(k, '{"v":23,"projects":[{"id"'), KEY); await p.close(); p = await D.tracker(''); await W(p, 700);
  ok('a copy on the device that can\'t be read makes way for GitHub\'s', (await local(p)).projects[0].issues[0].pages === 8, (await local(p)).projects[0].issues.map(x => x.pages));

  // A send that ThumbThumb left here and nobody took in.
  const pkg = at => JSON.stringify({ v: 1, id: 'swait' + at, at: Date.now() - at, pid: 'crucibleborn', iid: 'iss1', n: 1, lay: 'Layout 1', parts: { order: true, flags: true }, order: ['g1', 'g3', 'g2', 'g4', 'g5', 'g6', 'g7', 'g8'], cut: [], art: [], big: [], pics: {}, open: null });
  const order = async () => (await local(p)).projects[0].issues[0].pg.map(x => x.id).join(' ');
  await p.evaluate(s => localStorage.setItem('thumbthumb-send', s), pkg(1000)); await p.close(); p = await D.tracker(); await W(p, 700);
  ok('a send from a moment ago is still ThumbThumb\'s to finish', (await order()).startsWith('g1 g2 g3'), await order());
  await p.evaluate(s => localStorage.setItem('thumbthumb-send', s), pkg(90000)); await p.close(); p = await D.tracker(); await W(p, 2500);
  ok('a send that ThumbThumb left waiting goes in when the tracker opens', (await order()).startsWith('g1 g3 g2') && /Sent from ThumbThumb/.test(await sheet(p)) && !(await p.evaluate(() => localStorage.getItem('thumbthumb-send'))), [await order(), await sheet(p)]);
  ok('it flags the two pages that moved', /2 pages are flagged/.test(await sheet(p)), await sheet(p));
  await p.evaluate(s => localStorage.setItem('thumbthumb-send', s), pkg(90001).replace('"g3","g2"', '"g2","g3"')); await p.close(); p = await D.tracker(); await W(p, 2500);
  ok('moving them back takes the flags off, and doesn\'t count them', !/flagged/.test(await sheet(p)) && (await local(p)).projects[0].issues[0].pg.every(x => !x.tt), await sheet(p));

  await p.evaluate(() => { location.hash = '#/p/crucibleborn/i/2/pg/2'; }); await W(p, 600); const arrow = () => p.evaluate(() => { const e = document.querySelector('#sheet .ctwirl'); e.dispatchEvent(new PointerEvent('pointerover', { bubbles: true })); return e.title; });
  await p.locator('#sheet .ctab[data-t="script"]').click(); await W(p, 300); await p.locator('#sheet .ctab[data-t="script"]').click(); await W(p, 300);
  const shutSays = await arrow(); await p.locator('#sheet .ctwirl').click(); await W(p, 400); ok('the arrow beside a page\'s tabs says what its tab does', shutSays === "Show this page's script." && (await arrow()) === "Fold up this page's script.", [shutSays, await arrow()]);
  await p.locator('#sheet button[data-a="sheet-close"]').first().click(); await W(p, 300); D.boxes.length = 0; D.yes = false;
  await p.evaluate(() => { const b = [...document.querySelectorAll('[data-a="pages-step"],[data-a="pg-step"],.stepper button')].find(x => /fewer|-1|One fewer/i.test((x.getAttribute('aria-label') || '') + x.dataset.d)); b.click(); }); await W(p, 400);
  ok('taking away a page that only has a script asks first', D.boxes.some(x => /a script or page art/.test(x)) && (await local(p)).projects[0].issues[1].pages === 4, [D.boxes, (await local(p)).projects[0].issues[1].pages]);
  await D.shut();
}
if (on('B')) { // ================= ThumbThumb, on one device =================
  let H = hub(), D = await device(H, { sync: false }), p = await D.board(); await mark(p, 0); await W(p, 450);
  await p.evaluate(async () => { (await idb()).close(); }); await mark(p, 1); await W(p, 500); await mark(p, 2); await W(p, 500); await p.reload(); await W(p, 1100);
  ok('what you do after the browser drops its storage is still there later', (await here(p)) === '1fix 2fix 3fix', await here(p));
  // Out of room: the storage takes a change back, and then localStorage is full too.
  await p.evaluate(() => { const real = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (v, k) { const r = real.call(this, v, k); if (window.full !== false) this.transaction.abort(); return r; }; }); await mark(p, 3); await W(p, 600);
  const held = await p.evaluate(() => !!localStorage.getItem('thumby:crucibleborn:iss1')); await p.reload(); await W(p, 1100); ok('a change the storage won\'t take waits somewhere else, and opens with the board', held && (await here(p)) === '1fix 2fix 3fix 4fix', [held, await here(p)]);
  await p.evaluate(() => { const real = IDBObjectStore.prototype.put, set = Storage.prototype.setItem; IDBObjectStore.prototype.put = function (v, k) { const r = real.call(this, v, k); if (window.full !== false) this.transaction.abort(); return r; }; Storage.prototype.setItem = function (k, v) { if (window.full !== false && k.startsWith('thumby:')) throw new Error('full'); return set.call(this, k, v); }; }); await mark(p, 4); await W(p, 600);
  ok('with no room anywhere, ThumbThumb says so, and keeps saying it', /out of room/.test(await toast(p)) && await p.evaluate(() => /out of room/.test((document.querySelector('.savewarn') || {}).innerText || '')), await toast(p));
  await p.evaluate(() => { window.full = false; }); await mark(p, 5); await W(p, 600); ok('until a save works again', await p.evaluate(() => !document.querySelector('.savewarn'))); await p.reload(); await W(p, 1100); ok('and then all of it is there', (await here(p)) === '1fix 2fix 3fix 4fix 5fix 6fix', await here(p));

  await p.evaluate(() => { change(() => { B.items[6].wk = 'fix'; }, ''); location.hash = '#/p/crucibleborn/i/2'; }); await W(p, 700); const two = await p.evaluate(() => [B.iid, B.items.length, B.items[0].ref]); await p.evaluate(() => { location.hash = '#/p/crucibleborn/i/1'; }); await W(p, 700);
  ok('a change right before you go to another issue stays with its own issue', two.join() === 'iss2,4,h1' && /7fix/.test(await here(p)), [two, await here(p)]);

  await draw(p, 3); await p.locator('#board .tile.story[data-k="3"]').click(); await W(p, 200); await p.evaluate(() => cutSel()); await W(p, 400); await p.reload(); await W(p, 1100);
  const tray = () => p.evaluate(() => [B.items.map(x => x.ref).join(' '), trayList().map(x => x.it && (x.it.ref + (x.it.ed ? ' drawn' : ''))).join()]);
  ok('a page you cut waits in Off the board, with its drawing, if the app closes before you paste it', (await tray()).join(' | ') === 'g1 g2 g3 g5 g6 g7 g8 | g4 drawn', await tray());
  await p.evaluate(() => { trayPutBack(trayList()[0].key); sel = { kind: 'item', id: B.items[3].id }; cutSel(); reconcile(); sel = { kind: 'item', id: B.items[5].id }; pasteSel(); }); await W(p, 300);
  ok('and Paste takes it back out, as the same page', (await tray()).join(' | ') === 'g1 g2 g3 g5 g6 g7 g4 g8 | ' && await p.evaluate(() => !!B.items[6].ed), await tray());
  D.boxes.length = 0; D.yes = false; await p.evaluate(() => { sel = { kind: 'item', id: B.items[6].id }; cutSel(); trayForget(trayList()[0].key); }); await W(p, 200);
  ok('deleting what a page in the tray holds asks first', D.boxes.length === 1 && /Delete the art and drawing/.test(D.boxes[0]) && (await tray())[1] !== '', D.boxes); D.yes = true;

  await p.evaluate(() => change(() => { B.items[1].ed = Array.from({ length: 3300 }, (_, i) => ({ id: 'q' + i, t: 'pen', c: '#3d2b56', s: 8, p: [i % 900, 10, i % 900 + 5, 60] })); }, '')); await W(p, 700); await p.reload(); await W(p, 1200);
  ok('a page with 3,300 marks on it keeps every one', (await p.evaluate(() => B.items[1].ed.length)) === 3300, await p.evaluate(() => B.items[1].ed.length));

  // Two tabs on one board.
  const q = await D.board(); await mark(p, 0, 'crowd'); await W(p, 700); ok('another tab shows what this one saved', /1crowd/.test(await here(q)), await here(q)); await mark(q, 1, 'crowd'); await W(q, 700);
  ok('and neither one puts its older copy over the other\'s work', /1crowd/.test(await here(p)) && /2crowd/.test(await here(p)), await here(p)); await q.close();

  // Sketch & Edit: Undo on another page says so, and holding a zoom button says what it does.
  await p.evaluate(() => { openEditor(B.items[2].id); }); await W(p, 400); await p.evaluate(() => { edAdd(edItem(), { t: 'pen', c: '#3d2b56', s: 8, p: [100, 100, 300, 300] }); edInk(); edGo(1); }); await W(p, 400); await p.locator('#ed [data-a="ed-undo"]').first().click(); await W(p, 300);
  ok('Undo in Sketch & Edit says when it went to another page', /on page 3/.test(await toast(p)), await toast(p));
  // Shading for a long time without lifting the pen.
  const long = await p.evaluate(() => {
    openEditor(B.items[5].id); edSetTool('pen'); const s = document.querySelector('#edstage'), b = ed.els.page.getBoundingClientRect(), w = b.width - 60, x = i => b.left + 30 + Math.abs(i * 3 % (2 * w) - w), y = i => b.top + 20 + i * (b.height - 60) / 5200;
    const ev = (t, i) => s.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'pen', isPrimary: true, clientX: x(i), clientY: y(i), button: t === 'pointermove' ? -1 : 0, buttons: t === 'pointerup' ? 0 : 1, pressure: .5 }));
    ev('pointerdown', 0); for (let i = 1; i < 5200; i++) ev('pointermove', i); ev('pointerup', 5199); const m = B.items[5].ed || []; return { n: m.length, low: Math.max(...m.flatMap(e => e.p.filter((v, i) => i % 2))), joined: m.length === 2 && m[0].p.slice(-2).join() === m[1].p.slice(0, 2).join() };
  });
  ok('a very long stroke carries on to the end', long.joined && long.low > 1400, long); await p.evaluate(() => { openEditor(B.items[2].id); }); await W(p, 300);
  const at = await p.locator('.edzoom [data-a="ed-fit"]').boundingBox(), cdp = await D.ctx.newCDPSession(p); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x + at.width / 2, y: at.y + at.height / 2 }] }); await W(p, 700); const tip = await p.evaluate(() => (document.querySelector('.holdtip') || { innerText: '' }).innerText); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  ok('holding a zoom button says what it does', /^Fit the whole page/.test(tip), tip); await D.shut();
}
if (on('C')) { // ================= ThumbThumb, through GitHub =================
  let H = hub(), D = await device(H), p = await D.board(); await W(p, 500); await mark(p, 0); await go(p); await W(p, 300); H.rule('PUT', /boards/, 'lose'); await mark(p, 1); await go(p); await W(p, 300); await mark(p, 2); await go(p); await W(p, 500);
  ok('a save whose answer got lost doesn\'t turn into another device\'s board', !(await card(p)) && there(H) === '1fix 2fix 3fix', [await card(p), there(H)]);

  const E = await device(H), b = await E.board(); await W(b, 700); ok('a second device gets the board', (await here(b)) === '1fix 2fix 3fix', await here(b));
  await mark(p, 3); await go(p); await W(p, 300); H.rule('GET', /boards/, '', 1200); await b.evaluate(() => { syncNow(); openEditor(B.items[4].id); }); await W(b, 500); await b.evaluate(() => { edAdd(edItem(), { t: 'pen', c: '#3d2b56', s: 8, p: [100, 100, 400, 400] }); edInk(); }); await W(b, 1500);
  ok('another device\'s board never comes in while you draw', (await here(b)) === '1fix 2fix 3fix 5drawn', await here(b)); await b.evaluate(() => { closeEditor(); }); await go(b); await W(b, 400); ok('it asks once you close Sketch & Edit', await card(b));

  // The card is about Issue 1, so Issue 2 goes on syncing.
  await b.evaluate(() => { location.hash = '#/p/crucibleborn/i/2'; }); await W(b, 700); await mark(b, 1); await go(b); await W(b, 400); ok('a card waiting on one issue doesn\'t stop another from syncing', there(H, 2) === '2fix' && !(await card(b)), there(H, 2));
  ok('and the dot on Settings goes by the issue that\'s showing', await b.evaluate(() => document.querySelector('.setbtn .syncdot').classList.contains('ok')));
  await b.evaluate(() => { location.hash = '#/p/crucibleborn/i/1'; }); await W(b, 700); await go(b); await W(b, 400); await b.evaluate(() => { for (let i = 0; i < 11; i++) B.lays.push({ id: 'lx' + i, name: 'Extra ' + i, items: [], cut: [], turns: [], links: [], bin: [], fixed: {}, sid: '' }); }); await b.locator('[data-a="sync-both"]').click(); await W(b, 300);
  ok('Keep both says when there\'s no room for the other layouts, and the card stays', /12 layouts/.test(await toast(b)) && await card(b), await toast(b)); await b.evaluate(() => { B.lays = []; }); await b.locator('[data-a="sync-both"]').click(); await W(b, 900);
  ok('and with room it keeps both', (await b.evaluate(() => B.lays.length)) === 1 && !(await card(b)), await b.evaluate(() => B.lays.length)); await D.shut(); await E.shut();

  H = hub(); D = await device(H); p = await D.board(); await mark(p, 0); await go(p); await W(p, 300); await p.evaluate(() => { openEditor(B.items[4].id); edAdd(edItem(), { t: 'pen', c: '#3d2b56', s: 8, p: [100, 100, 400, 400] }); edInk(); }); await W(p, 400); const before = there(H); await hide(p); await W(p, 600);
  ok('leaving the app from Sketch & Edit sends your drawing to GitHub', before === '1fix' && there(H) === '1fix 5drawn', [before, there(H)]); ok('and Sketch & Edit stays open on that page', await p.evaluate(() => !!ui.ed && ed.id === B.items[4].id)); await D.shut();

  // Pictures that don't make it down the first time.
  H = hub(); D = await device(H); p = await D.board();
  await p.evaluate(async () => { for (const k of [0, 1, 2]) { const c = document.createElement('canvas'); c.width = 60; c.height = 93; c.getContext('2d').fillRect(0, 0, 20 + k, 93); await storePicBlob('art' + k, await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), 'Page', 1); B.items[k].pic = 'art' + k; } save(); await saveNow(); }); await go(p); await W(p, 1500);
  H.rule('GET', /pictures\/art1/, 'fail', 0, 3); const F = await device(H), q = await F.board(1, '/pg/6'); await W(q, 900); const miss = () => q.evaluate(() => document.querySelectorAll('#board .missing').length), first = await miss();
  ok('a link to a page keeps it picked when the board comes in from GitHub', await q.evaluate(() => { const it = selItem(); return !!it && it.ref === 'g6'; }), await q.evaluate(() => JSON.stringify(sel)));
  await mark(q, 5); await go(q); await W(q, 700); ok('a picture that hasn\'t come down yet stays in the list on GitHub', listed(H) === 'art0,art1,art2', listed(H)); await go(q); await W(q, 700);
  ok('and the next sync tries it again', first === 1 && (await miss()) === 0, [first, await miss()]); await D.shut(); await F.shut();

  // Send puts new art on two pages whose old art in the tracker came from her. One of the old ones can't be copied first.
  const old = JSON.parse(JSON.stringify(DATA)), jpg = fs.readFileSync(new URL('fixtures/page.jpg', import.meta.url)); [3, 4].forEach(k => { old.projects[0].issues[0].pg[k].pic = { path: `pictures/crucibleborn/issue-1/mine-${k + 1}.jpg`, sha: 'x' + k, w: 900, h: 1391, at: 1 }; });
  H = hub(); H.f.set(P1, { b: Buffer.from(JSON.stringify(old)), s: 'old' }); [4, 5].forEach(k => H.f.set(`thecrucibleborn/pictures/crucibleborn/issue-1/mine-${k}.jpg`, { b: jpg, s: 'j' + k })); H.rule('GET', /mine-4/, 'fail'); D = await device(H, { ls: { [KEY]: JSON.stringify(old), 'thumbthumb-send-pics': '1' } }); p = await D.board();
  await p.evaluate(async () => { for (const k of [3, 4]) { const c = document.createElement('canvas'); c.width = 60; c.height = 93; c.getContext('2d').fillRect(0, 0, 20 + k, 93); await storePicBlob('art' + k, await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), 'Page', 1); B.items[k].pic = 'art' + k; } save(); await saveNow(); openSend(); }); await W(p, 400); await p.locator('#send [data-a="send-go"]').click(); await p.waitForSelector('#send [data-a="send-undo"]', { timeout: 20000 }).catch(() => {});
  const said = await p.evaluate(() => document.querySelector('#send').innerText), inTr = await p.evaluate(k => JSON.parse(localStorage.getItem(k)).projects[0].issues[0].pg.slice(3, 5).map(x => /thumbthumb/.test(x.pic.path)), KEY), kept = await p.evaluate(() => B.items.slice(3, 5).map(i => (i.vers || []).length));
  ok('old art that can\'t be copied first stays in the tracker, the rest of the send goes in, and the result says so', /Page 4 kept the art the tracker had/.test(said) && inTr.join() === 'false,true' && kept.join() === '0,1', [inTr, kept, said.slice(0, 300)]);
  ok('and Send offers that page again', await p.evaluate(() => sendPlan(false).shots.map(x => B.items.indexOf(x.it) + 1).join()) === '4'); await D.shut();
}
if (on('D')) { // ================= signs you can read, in YOUTOPIA =================
  const H = hub(), D = await device(H, { sync: false, ls: { 'crucibleborn-skin': '{"look":"g3"}' } }), p = await D.board(); await W(p, 900);
  await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 60; c.height = 93; await storePicBlob('art', await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), 'Page', 1); B.items.forEach(x => { x.pic = 'art'; }); B.links = [{ k: B.items[1].id + '>' + B.items[2].id, t: 'face' }, { k: B.items[3].id + '>' + B.items[6].id, t: 'face' }]; render(); }); await W(p, 700); await p.evaluate(() => render()); await W(p, 200);
  const r = await p.evaluate(() => { const b = s => document.querySelector(s).getBoundingClientRect(), o = document.querySelector('.linkchain.gut').closest('.open'), a = o.querySelector('.linkchain').getBoundingClientRect(), n = [...o.querySelectorAll('.tile .num')].pop().getBoundingClientRect(); return { over: a.right > n.left && a.left < n.right && a.bottom > n.top && a.top < n.bottom, broke: getComputedStyle(document.querySelector('.linkbroke')).color, chip: [getComputedStyle(document.querySelector('.statbtn.warn svg')).color, getComputedStyle(document.querySelector('.statbtn.warn')).color] }; });
  ok('the chain between two pages doesn\'t cover a page number', !r.over, r); ok('a broken link shows in red on the page, and in the color of its words at the top', r.broke === 'rgb(194, 42, 48)' && r.chip[0] === r.chip[1], r);
  await p.evaluate(() => openPick('lay')); await W(p, 400); ok('the small pages in the layouts picker show past their numbers', await p.evaluate(() => { const t = document.querySelector('.miniboard .tile.hasart'), n = t.querySelector('.num'); return n.offsetWidth < t.offsetWidth * .6 && n.offsetHeight < t.offsetHeight * .4; })); await D.shut();
}
if (on('F')) { // ================= one visit, then no internet; and a script whose pages moved =================
  const was = [], kept = [];
  for (const u of ['', 'thumbthumb/#/p/crucibleborn/i/1']) {
    const ctx = await browser.newContext({ ...IPAD, serviceWorkers: 'allow' }); await ctx.addInitScript(([k, s]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); localStorage.setItem(k, s); localStorage.setItem('crucibleborn-skin', '{"look":"g3"}'); }, [KEY, JSON.stringify(DATA)]);
    const p = await ctx.newPage(); await p.goto(SITE + u); await W(p, 2200); kept.push(await p.evaluate(async () => (await (await caches.open('cb-looks')).keys()).some(r => /looks\/g3\.js/.test(r.url)))); await ctx.setOffline(true); await p.goto('about:blank'); await p.goto(SITE + u).catch(() => {}); await W(p, 1400);
    was.push(await p.evaluate(() => (document.querySelector('#main,#board') ? document.documentElement.dataset.skin || 'no look' : 'nothing opened')).catch(() => 'nothing opened')); await ctx.close();
  }
  ok('each app opens with no internet after one visit, in the look you picked', was.join() === 'g3,g3' && kept.join() === 'true,true', [was, kept]);
  const words = ['PAGE 1', 'P1 A made-up opening.', '', 'PAGE 2', 'P1 A second made-up line.', '', 'PAGE 3', 'P1 A third one.'].join('\n'), hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + t.length.toString(36); };
  const say = async swap => { const d = JSON.parse(JSON.stringify(DATA)), g = d.projects[0].issues[0]; g.script = words; g.scriptSplit = hash(words); ['P1 A made-up opening.', 'P1 A second made-up line.', 'P1 A third one.'].forEach((t, i) => { g.pg[i].script = t; }); if (swap) [g.pg[1], g.pg[2]] = [g.pg[2], g.pg[1]]; const H = hub(); H.f.set(P1, { b: Buffer.from(JSON.stringify(d)), s: 'scr' }); const D = await device(H, { ls: { [KEY]: JSON.stringify(d) } }), t = await D.tracker(); await t.locator('.tabbtn[data-t="script"]').click(); await W(t, 400); const r = await t.evaluate(() => [...document.querySelectorAll('#main p')].map(e => e.innerText).filter(x => /pages match|pages moved/.test(x)).join()); await D.shut(); return r; };
  const same = await say(false), moved = await say(true); ok('the Script tab says when pages moved after the script came in', /^The pages match/.test(same) && /^Some pages moved/.test(moved), [same, moved]);
}
if (on('E')) { // ================= taps, and a phone's smaller screen =================
  const H = hub(), big = [['pg', 'g', 20]].map(([, k, n]) => ({ ...DATA, projects: [{ ...DATA.projects[0], issues: [{ id: 'iss1', n: 1, pages: 20, pg: run(k, n) }] }] }))[0]; H.f.set(P1, { b: Buffer.from(JSON.stringify(big)), s: 'big' });
  for (const [nm, dev] of [['iPad', IPAD], ['phone', PHONE]]) {
    const D = await device(H, { on: dev, ls: { [KEY]: JSON.stringify(big), 'crucibleborn-skin': '{"look":"g3"}' } }), p = await D.board(), T = p.viewportSize().height, down = nm === 'phone' ? 420 : 0;
    // Tap a page near the bottom twice, with each of the box's tabs the last one used. The box slides up under the second tap.
    const went = []; let n = 0;
    for (const tab of ['layout', 'art', 'outlines', 'notes']) {
      await p.locator('#board .tile.story').first().tap(); await W(p, 500); await p.locator(`#bar [data-v="${tab}"]`).first().tap(); await W(p, 150); await p.evaluate(y => { sel = null; lastTap = null; render(); scrollTo(0, y); }, down); await W(p, 400);
      for (const t of (await p.evaluate(T => [...document.querySelectorAll('#board .tile[data-id]')].map(t => { const r = t.getBoundingClientRect(); return { id: t.dataset.id, x: r.left + r.width / 2, y: r.top + r.height * .6 }; }).filter(t => t.y > T * .55 && t.y < T - 8), T)).slice(-3)) {
        const was = await p.evaluate(() => B.items.map(i => i.id).join()); n++;
        await p.touchscreen.tap(t.x, t.y); await W(p, 120); await p.touchscreen.tap(t.x, t.y); await W(p, 300);
        const r = await p.evaluate(() => [!!ui.ed && ed.id, typeof B !== 'undefined' && B.items.map(i => i.id).join()]).catch(() => [0, 0]); if (r[0] !== t.id || r[1] !== was) went.push([tab, r[0] === t.id, r[1] === was]);
        await p.evaluate(y => { if (ui.ed) closeEditor(); sel = null; lastTap = null; render(); scrollTo(0, y); }, down).catch(() => {}); await W(p, 400);
      }
    }
    ok(`two taps on a page low on the ${nm === 'iPad' ? 'iPad' : 'phone'} open Sketch & Edit and change nothing`, n > 5 && !went.length, [n, went]);
    await p.evaluate(() => { sel = { kind: 'item', id: B.items[3].id }; render(); }); await p.locator('#bar [data-v="outlines"]').first().tap(); await W(p, 200);
    const low = await p.evaluate(() => [...document.querySelectorAll('#bar button')].filter(b => { const a = getComputedStyle(b, '::after'), h = b.getBoundingClientRect().height; return h && Math.max(h, a.content !== 'none' && a.position === 'absolute' ? parseFloat(a.height) || 0 : 0) < 35; }).map(b => b.dataset.a + ' ' + b.getBoundingClientRect().height)); ok(`every button on the Marks tab gives a finger 36 points on the ${nm}`, !low.length, low);
    if (nm === 'phone') {
      await p.evaluate(() => { openEditor(B.items[8].id); }); await W(p, 500); const fit = () => p.evaluate(() => { const s = ed.els.stage.getBoundingClientRect(), g = ed.els.page.getBoundingClientRect(); return Math.round(Math.min(s.bottom - g.bottom, g.top - s.top)); }), f = [await fit()];
      await p.evaluate(() => edGo(1)); await W(p, 300); f.push(await fit()); for (const t of ['balloon', 'move', 'pen']) { await p.evaluate(t => edSetTool(t), t); await W(p, 200); f.push(await fit()); }
      ok('on a phone the whole page fits above the tools, whichever tool is picked', f.every(x => x >= 0), f); await p.evaluate(() => closeEditor());
      await p.evaluate(() => { sel = { kind: 'item', id: B.items[5].id }; cutSel(); openOver('tray'); renderTray(); }); await W(p, 300);
      const tray = await p.evaluate(() => { const t = document.querySelector('.traytext'); return t ? [t.getBoundingClientRect().width, t.innerText] : [0, '']; }); ok('Off the board has room for its words, and only counts art and drawings that are there', tray[0] > 150 && !/with its/.test(tray[1]), tray);
      const t = await D.tracker(); await t.evaluate(k => localStorage.setItem(k + '-heromore', '1'), KEY); await t.reload(); await W(t, 1100); const off = await t.evaluate(() => { const w = document.documentElement.clientWidth; return [document.documentElement.scrollWidth - w, ...[...document.querySelectorAll('.minibars small')].filter(e => { const r = e.getBoundingClientRect(), g = e.closest('.mb').querySelector('.mbgo'); return r.right > (g ? g.getBoundingClientRect().left + 2 : w); }).map(e => e.innerText)]; });
      ok('See each stage fits on a phone, with its words clear of the arrows', off[0] <= 0 && off.length === 1, off);
    } else {
      const t = await D.tracker(); await t.evaluate(() => 1); D.yes = false; const had = D.boxes.length; await t.evaluate(() => { const s = JSON.parse(localStorage.getItem('crucibleborn-progress-v1')); s.projects[0].issues[0].pg[19].script = 'Panel 1. A made-up line.'; localStorage.setItem('crucibleborn-progress-v1', JSON.stringify(s)); }); await t.reload(); await W(t, 1100);
await t.evaluate(() => { const b = document.createElement('button'); b.dataset.a = 'pages-step'; b.dataset.i = 1; b.dataset.d = -1; document.querySelector('#main').append(b); b.click(); }); await W(t, 400);
      ok('fewer pages asks first when the last one only has a script', D.boxes.length > had && /script/.test(D.boxes.at(-1)), D.boxes.slice(had));
    }
    await D.shut();
  }
}
ok('nothing threw an error', !errs.length, errs);
await browser.close();
console.log(fails ? `${fails} failed` : 'all good');
process.exit(fails ? 1 : 0);
