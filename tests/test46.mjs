// Round six, phase 1 part two: ThumbThumb as its own Home Screen app. It has its own manifest and icon, gets the
// tracker's pages from GitHub and keeps a copy for when it's offline, never writes the tracker's own save, sends
// through the thumbthumb repo, and the tracker (a Home Screen app too) takes the send in once. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const DIST = new URL('../dist/', import.meta.url).pathname;
const KEY = 'crucibleborn-progress-v1', TOKEN = 'github_pat_' + 'H'.repeat(70);
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
// One pretend GitHub for both apps: the tracker's progress.json and the thumbthumb repo's sends/pending.json.
const store = { progress: JSON.stringify(data), progSha: 'p1', pending: null, pendSha: null, n: 0, puts: [] };
let offline = false;
async function gh(r) {
  if (offline) return r.abort();
  const req = r.request(), u = new URL(req.url()), m = req.method();
  const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
  const raw = /raw/.test(req.headers().accept || '');
  if (u.pathname === '/repos/thecrucibleborn/thecrucibleborn/contents/progress.json') {
    if (m === 'GET') return raw ? r.fulfill({ status: 200, body: store.progress }) : json(200, { sha: store.progSha, content: Buffer.from(store.progress).toString('base64'), encoding: 'base64' });
    if (m === 'PUT') { const b = JSON.parse(req.postData()); store.progress = Buffer.from(b.content, 'base64').toString('utf8'); store.progSha = 'p' + (++store.n); store.puts.push('progress'); return json(200, { content: { sha: store.progSha } }); }
  }
  if (u.pathname === '/repos/thecrucibleborn/thumbthumb/contents/sends/pending.json') {
    if (m === 'GET') return store.pending ? json(200, { sha: store.pendSha, content: Buffer.from(store.pending).toString('base64'), encoding: 'base64' }) : json(404, { message: 'Not Found' });
    if (m === 'PUT') {
      const b = JSON.parse(req.postData());
      if (store.pending && b.sha !== store.pendSha) return json(409, { message: 'does not match' });
      store.pending = Buffer.from(b.content, 'base64').toString('utf8'); store.pendSha = 's' + (++store.n); store.puts.push('pending');
      return json(200, { content: { sha: store.pendSha } });
    }
  }
  return json(404, { message: 'Not Found' });
}
async function app(path, opts) {
  const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', gh);
  await ctx.route('https://raw.githubusercontent.com/**', r => (offline ? r.abort() : r.fulfill({ status: 404, body: '' })));
  await ctx.route(/^http:\/\/localhost:8765\/progress\//, r => { const rest = new URL(r.request().url()).pathname.replace(/^\/progress\/?/, ''); return r.fulfill({ path: DIST + (rest || 'index.html') }); });
  await ctx.addInitScript(([k, s, tok, o]) => {
    Object.defineProperty(navigator, 'standalone', { get: () => true });
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem('thumbthumb-key', '0');
    if (o.tracker) localStorage.setItem(k, s);
    if (o.key) localStorage.setItem(k + '-github-key', tok);
    if (o.done) localStorage.setItem('thumbthumb-sends-done', JSON.stringify(o.done));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), TOKEN, opts]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', msg => { if (msg.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(msg.text())) errs.push(msg.text()); });
  page.on('dialog', d => d.accept());
  await page.goto(SITE + path); await page.waitForTimeout(1500);
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const click = async (page, sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
const until = async (page, fn, ms) => { for (let t = 0; t < (ms || 15000); t += 250) { if (await fn()) return true; await W(page, 250); } return false; };

// ---- what makes ThumbThumb its own Home Screen app ----
const probe = await browser.newPage();
const man = await (await probe.request.get(SITE + 'thumbthumb/manifest.webmanifest')).json();
ok("ThumbThumb has its own manifest, scoped to its folder", man.name === 'ThumbThumb' && man.scope === './' && man.start_url === './' && man.display === 'standalone' && man.icons.length === 2);
const heads = await (await probe.request.get(SITE + 'thumbthumb/')).text();
ok('its page links the manifest and its own Home Screen icon', /<link rel="manifest" href="manifest.webmanifest">/.test(heads) && /<link rel="apple-touch-icon" href="apple-touch-icon.png">/.test(heads) && /apple-mobile-web-app-title" content="ThumbThumb"/.test(heads));
const icons = await Promise.all(['apple-touch-icon.png', 'icon-192.png', 'icon-512.png'].map(f => probe.request.get(SITE + 'thumbthumb/' + f)));
ok('its icons are there', icons.every(r => r.ok() && /png/.test(r.headers()['content-type'] || '')));
const sw = await (await probe.request.get(SITE + 'thumbthumb/sw.js')).text();
ok('and its offline copy keeps them', /manifest\.webmanifest/.test(sw) && /apple-touch-icon\.png/.test(sw));
await probe.close();

// ---- ThumbThumb from the Home Screen: no tracker save here, so the pages come from GitHub ----
const T = await app('thumbthumb/#/p/crucibleborn/i/1', { key: true, tracker: false });
const tiles = () => T.page.locator('#board .tile.story').count();
ok('the Home Screen app gets the pages from GitHub', await until(T.page, async () => (await tiles()) === 8, 8000), await tiles());
const kept = await T.page.evaluate(k => ({ copy: !!localStorage.getItem('thumbthumb-tracker-copy'), own: localStorage.getItem(k) }), KEY);
ok("it keeps a copy of its own and never writes the tracker's save", kept.copy && kept.own === null, kept);
offline = true;
await T.page.reload(); await W(T.page, 1500);
ok('with no signal it opens from that copy', (await tiles()) === 8);
offline = false;

// ---- Send goes through the thumbthumb repo ----
await T.page.evaluate(async () => { const B = window.__thumbthumb.board; const a = B.items.splice(4, 1)[0]; B.items.unshift(a); await window.__thumbthumb.saveNow(); });
await T.page.reload(); await W(T.page, 1500);
await click(T.page, '#hdr [data-a="send-open"]'); await W(T.page, 500);
ok('the Send panel says it goes through GitHub', /in the tracker through GitHub\. The tracker takes it in the next time you open it/.test(await T.page.locator('#send').textContent()));
await click(T.page, '#send [data-a="send-go"]');
ok('sending ends on a plain "sent" panel, without leaving ThumbThumb', await until(T.page, async () => /Sent through GitHub/.test(await T.page.locator('#send').textContent()), 15000) && /thumbthumb\//.test(T.page.url()));
const box = store.pending ? JSON.parse(store.pending) : null, pkg = box && box.packs && box.packs['crucibleborn:iss1'];
ok('the package waits in sends/pending.json, one per issue', !!pkg && pkg.v === 1 && pkg.order[0] === 'g5', box);
const done = T.page.locator('#send [data-a="send-close"]').last();
ok('its Done button explains itself', !!(await done.getAttribute('title')));
await done.click(); await W(T.page);

// ---- no key in the Home Screen app: Send says what to do ----
const N = await app('thumbthumb/#/p/crucibleborn/i/1', { key: false, tracker: true });
await N.page.evaluate(async () => { const B = window.__thumbthumb.board; const a = B.items.splice(2, 1)[0]; B.items.unshift(a); await window.__thumbthumb.saveNow(); });
await N.page.reload(); await W(N.page, 1200);
await click(N.page, '#hdr [data-a="send-open"]'); await W(N.page, 400);
await click(N.page, '#send [data-a="send-go"]'); await W(N.page, 600);
ok('with no GitHub key, Send says to paste one in Settings', /no GitHub key, so it can't reach the tracker\. Paste your key in Settings/.test(await N.page.locator('#send').textContent()));
await N.ctx.close();

// ---- the tracker from its own Home Screen icon takes the send in ----
const R = await app('progress/#/p/crucibleborn/i/1', { key: true, tracker: true });
const sheetText = page => page.evaluate(() => { const el = document.querySelector('#sheet'); if (!el) return ''; const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.height > 0 && cs.display !== 'none' && cs.visibility !== 'hidden' ? el.textContent : ''; });
const took = await until(R.page, async () => /Sent from ThumbThumb/.test(await sheetText(R.page)) && /moved to match/.test(await sheetText(R.page)), 20000);
ok('the tracker finds the send on GitHub and takes it in, with the usual summary', took);
const iss = await R.page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state.projects[0].issues[0])));
ok('the pages are in the order ThumbThumb sent', iss.pg.map(p => p.id).join(',') === 'g5,g1,g2,g3,g4,g6,g7,g8' && iss.ttSent === pkg.id, iss.pg.map(p => p.id));
ok('then takes it out of sends/pending.json', await until(R.page, async () => { const b = store.pending && JSON.parse(store.pending); return b && !b.packs['crucibleborn:iss1']; }, 8000));
ok("in the Home Screen tracker there's no link back into ThumbThumb's window", !(await R.page.locator('a.ttpage').count()));
ok('and the tracker saves the new order to GitHub as usual', await until(R.page, async () => JSON.parse(store.progress).projects[0].issues[0].ttSent === pkg.id, 15000));
await R.ctx.close();

// ---- the same package left behind gets cleared, not taken in twice ----
store.pending = JSON.stringify({ v: 1, packs: { 'crucibleborn:iss1': pkg } }); store.pendSha = 'again';
const R2 = await app('progress/#/p/crucibleborn/i/1', { key: true, tracker: true, done: [pkg.id] });
await W(R2.page, 4000);
ok('a send it already took in is cleared from the file without a second summary', !/Sent from ThumbThumb/.test(await sheetText(R2.page)) && !JSON.parse(store.pending).packs['crucibleborn:iss1']);
await R2.ctx.close();

// ---- back in ThumbThumb, the board hears the send went through ----
await T.page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' }); });
await T.page.reload(); await W(T.page, 2500);
const pend = await T.page.evaluate(() => window.__thumbthumb.board.pend || null);
ok('ThumbThumb picks up that the tracker took it, from the newer copy on GitHub', !pend || pend.done, pend);
await T.ctx.close();

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
