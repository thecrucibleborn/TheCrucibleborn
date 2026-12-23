// Phase 5: ThumbThumb boards sync between devices (device names updated in round six) through the private thumbthumb repo. Two browser contexts play two
// devices, sharing a pretend GitHub. Covers turning sync on, pushing a board with its pictures, a new device taking the
// board without asking, both devices changing (Keep both, Keep this device's), Check access, a device with no key and
// a key GitHub turns down. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 8, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
// A pretend private repo, shared by both devices.
const repo = new Map(), puts = [];
let shaN = 0, deny = 0;
async function ghRoute(r) {
  const req = r.request(), u = new URL(req.url()), m = req.method(), pre = '/repos/thecrucibleborn/thumbthumb';
  const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
  if (!u.pathname.startsWith(pre)) return json(404, { message: 'Not Found' });
  if (deny) return json(deny, { message: 'Bad credentials' });
  const rest = u.pathname.slice(pre.length);
  if (rest === '' && m === 'GET') return json(200, { name: 'thumbthumb', private: true, default_branch: 'main', permissions: { push: true } });
  if (rest.startsWith('/git/blobs/')) { const f = [...repo.values()].find(x => x.sha === rest.slice(11)); return f ? json(200, { sha: f.sha, encoding: 'base64', content: f.content }) : json(404, {}); }
  if (!rest.startsWith('/contents/')) return json(404, {});
  const path = decodeURIComponent(rest.slice(10)), f = repo.get(path);
  if (m === 'GET') {
    if (!f) return json(404, { message: 'Not Found' });
    if (/raw/.test(req.headers().accept || '')) return r.fulfill({ status: 200, body: Buffer.from(f.content, 'base64') });
    return json(200, { sha: f.sha, encoding: 'base64', content: f.content });
  }
  if (m === 'PUT') {
    const body = JSON.parse(req.postData() || '{}');
    if (f && !body.sha) return json(422, { message: '"sha" wasn\'t supplied.' });
    if (f && body.sha !== f.sha) return json(409, { message: 'does not match' });
    const sha = 'sha' + (++shaN);
    repo.set(path, { sha, content: body.content });
    puts.push(path);
    return json(f ? 200 : 201, { content: { sha, path } });
  }
  return json(404, {});
}
async function device(dev, withKey) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', ghRoute);
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, key]) => { if (location.protocol !== 'http:') return; if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); if (key) localStorage.setItem(k + '-github-key', 'github_pat_' + 'B'.repeat(70)); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data), withKey]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', msg => { if (msg.type() === 'error' && !/Failed to load resource/.test(msg.text())) errs.push(msg.text()); });
  page.on('dialog', d => d.accept());
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await page.waitForTimeout(900);
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const click = async (page, sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
const Bd = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const sync = page => page.evaluate(() => window.__thumbthumb.syncNow());
const remoteBoard = () => { const f = repo.get('boards/crucibleborn/issue-1.json'); return f ? JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) : null; };
async function turnOn(page) {
  await click(page, '#hdr [data-a="set-open"]'); await W(page, 300);
  await click(page, '#set [data-a="sync-toggle"]'); await W(page, 1500);
  await click(page, '#set [data-a="set-close"]'); await W(page);
}

// ---- the iPad: sync on, a board with pictures, marks and a drawing ----
const A = await device({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 }, true);
await click(A.page, '#hdr [data-a="set-open"]'); await W(A.page, 300);
ok('Settings has a sync section, off to start', /Syncing your devices/.test(await A.page.locator('#set').textContent()) && await A.page.locator('#set [data-a="sync-toggle"]').getAttribute('aria-checked') === 'false' && /Off on this device/.test(await A.page.locator('#set .syncstat').textContent()));
await click(A.page, '#set [data-a="sync-check"]'); await W(A.page, 800);
ok('Check access saves a tiny file and says sync is ready', /can read and save to the thumbthumb repo/.test(await A.page.locator('#set .synccheck').textContent()) && repo.has('sync-check.txt'));
await click(A.page, '#set [data-a="set-close"]'); await W(A.page);
const [chooser] = await Promise.all([A.page.waitForEvent('filechooser'), A.page.locator('.card.hello [data-a="pics-add"]').click().then(() => A.page.locator('#imp [data-a="imp-pick"]').click())]);
await chooser.setFiles([FIX + 'page.jpg', FIX + 'page-crop.jpg']); await W(A.page, 800);
await A.page.locator('#imp [data-a="imp-go"]').click();
for (let i = 0; i < 80 && !(await A.page.locator('#imp').isHidden()); i++) await W(A.page, 250); for (let j = 0; j < 60 && !(await A.page.locator('#crop:not([hidden]) .cropstep').count()); j++) await A.page.waitForTimeout(100); if (await A.page.locator('#crop:not([hidden]) .cropstep').count()) { await A.page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await A.page.waitForTimeout(250); }
await A.page.keyboard.press('Escape'); await W(A.page, 200);
await A.page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[1].st = 'keep'; B.items[2].ed = [{ id: 'e1', t: 'pen', c: '#000', s: 10, p: [100, 100, 500, 500] }]; B.zoom = 0.9; await window.__thumbthumb.saveNow(); });
await A.page.reload(); await W(A.page, 900);
await turnOn(A.page);
await sync(A.page);
let rb = remoteBoard();
const picIds = (await Bd(A.page)).items.map(i => i.pic).filter(Boolean);
ok('turning sync on sends the board to the repo', rb && rb.thumbthumb === 1 && rb.board.items.length === 8 && rb.board.items[1].st === 'keep' && rb.device === 'Safari on the iPad', rb && { n: rb.board.items.length, dev: rb.device });
ok("the board's pictures go up too, once each", picIds.length === 2 && picIds.every(id => repo.has(`pictures/${id}.jpg`)) && Object.keys(rb.pics).length === 2);
ok("this device's zoom stays here", rb.board.zoom === undefined && rb.board.pend === undefined);
await click(A.page, '#hdr [data-a="set-open"]'); await W(A.page, 200);
ok('Settings says when the board synced', /This board synced just now/.test(await A.page.locator('#set .syncstat').textContent()));
await click(A.page, '#set [data-a="set-close"]'); await W(A.page);
const putsAfter = puts.length;
await sync(A.page);
ok('syncing again with no change sends nothing', puts.length === putsAfter);

// ---- the computer: a new device takes the board without asking, pictures included ----
const C = await device({ viewport: { width: 1280, height: 860 } }, true);
await turnOn(C.page);
await sync(C.page); await W(C.page, 1500);
let bc = await Bd(C.page);
ok('a device with a fresh board takes the synced one without asking', bc.items[1].st === 'keep' && bc.items[2].ed && bc.items[2].ed.length === 1 && !(await C.page.evaluate(() => window.__thumbthumb.sync.ask)));
const keysC = await C.page.evaluate(() => window.__thumbthumb.picKeys());
ok('and downloads its pictures', picIds.every(id => keysC.includes(id)), keysC);
ok('the pictures show on its board', await C.page.locator('#board .tile.story .half img, #board .tile.story img').count() >= 2);

// ---- both change: the computer gets asked ----
await A.page.evaluate(async () => { window.__thumbthumb.board.items[4].st = 'cut'; await window.__thumbthumb.saveNow(); });
await sync(A.page);
await C.page.evaluate(async () => { window.__thumbthumb.board.items[5].st = 'move'; await window.__thumbthumb.saveNow(); });
await sync(C.page); await W(C.page, 300);
ok('when both changed, the board asks what to keep', await C.page.locator('.synccard').isVisible() && /changed here and on Safari on the iPad/.test(await C.page.locator('.synccard').textContent()));
await click(C.page, '.synccard [data-a="sync-both"]'); await W(C.page, 1500);
bc = await Bd(C.page);
ok("Keep both adds the other device's layout as an extra layout", bc.lays.length === 1 && /\(other device\)/.test(bc.lays[0].name) && bc.items[5].st === 'move' && bc.lays[0].items[4].st === 'cut', { lays: bc.lays.map(l => l.name) });
rb = remoteBoard();
ok('and sends the result, so both devices end up with both', rb.board.lays.length === 1 && /^Chrome on the (computer|Mac|Windows computer)$/.test(rb.device), { dev: rb.device });
await sync(A.page); await W(A.page, 600);
const ba = await Bd(A.page);
ok('the iPad takes it, since it had no new changes', ba.lays.length === 1 && ba.items[5].st === 'move' && !(await A.page.evaluate(() => window.__thumbthumb.sync.ask)));
// Keep this device's
await A.page.evaluate(async () => { window.__thumbthumb.board.items[6].st = 'squeeze'; await window.__thumbthumb.saveNow(); });
await sync(A.page);
await C.page.evaluate(async () => { window.__thumbthumb.board.items[7].st = 'script'; await window.__thumbthumb.saveNow(); });
await sync(C.page); await W(C.page, 300);
ok('asked again when both changed again', await C.page.locator('.synccard').isVisible());
await click(C.page, '.synccard [data-a="sync-mine"]'); await W(C.page, 1200);
rb = remoteBoard();
// GitHub's copy keeps its layouts in a fixed order, so find the one the computer shows.
const cLid = (await Bd(C.page)).lid, rl = rb.board.lid === cLid ? rb.board : rb.board.lays.find(l => l.id === cLid);
ok("Keep this device's sends this board as it is", rl.items[7].wk === 'script' && !rl.items[6].st && !(await C.page.locator('.synccard').count()), { i6: rl.items[6].st, i7: rl.items[7].st, card: await C.page.locator('.synccard').count(), sync: await C.page.evaluate(() => window.__thumbthumb.sync) });
await ctx_close(A); await ctx_close(C);
async function ctx_close(d) { await d.ctx.close(); }

// ---- a phone with no key ----
const N = await device({ ...devices['iPhone 13'], deviceScaleFactor: 2 }, false);
await click(N.page, '#hdr [data-a="set-open"]'); await W(N.page, 300);
ok("with no GitHub key, sync can't turn on and says why", await N.page.locator('#set [data-a="sync-toggle"]').isDisabled() && /no GitHub key yet/.test(await N.page.locator('#set .syncstat').textContent()));
await N.ctx.close();

// ---- a key GitHub turns down ----
const D = await device({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 }, true);
deny = 401;
await turnOn(D.page);
await sync(D.page);
await click(D.page, '#hdr [data-a="set-open"]'); await W(D.page, 300);
ok('a key GitHub turns down gets a clear message', /didn't let your key into the thumbthumb repo/.test(await D.page.locator('#set .syncstat').textContent()));
await click(D.page, '#set [data-a="sync-check"]'); await W(D.page, 600);
ok('and Check access says what to fix', /turned the key down/.test(await D.page.locator('#set .synccheck').textContent()));
deny = 0;
await D.ctx.close();

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
