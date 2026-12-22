// Round six, phase 1 part one: safer sync. Each copy of ThumbThumb names itself (Safari and a Home Screen app on one
// iPad are two copies), the layout showing stays on each device, a note and Undo come with every board sync brings in,
// sync state from before keeps working, the sync history lists every version and brings one back, and ThumbThumb
// takes a GitHub key in its own Settings. A pretend GitHub keeps every version. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', PATH = 'boards/crucibleborn/issue-1.json';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
// A pretend private repo that keeps every version of every file, like git.
const files = new Map(), puts = [];
let shaN = 0, clock = Date.UTC(2026, 11, 10, 18, 0);
async function ghRoute(r) {
  const req = r.request(), u = new URL(req.url()), m = req.method(), pre = '/repos/thecrucibleborn/thumbthumb';
  const json = (status, o) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
  if (!u.pathname.startsWith(pre)) return json(404, { message: 'Not Found' });
  const rest = u.pathname.slice(pre.length);
  if (rest === '' && m === 'GET') return json(200, { name: 'thumbthumb', private: true, default_branch: 'main', permissions: { push: true } });
  if (rest === '/commits' && m === 'GET') {
    const vs = (files.get(u.searchParams.get('path')) || []).slice().reverse().slice(0, +u.searchParams.get('per_page') || 30);
    return json(200, vs.map(v => ({ sha: v.sha, commit: { message: v.message, committer: { date: new Date(v.at).toISOString() }, author: { date: new Date(v.at).toISOString() } } })));
  }
  if (!rest.startsWith('/contents/')) return json(404, {});
  const path = decodeURIComponent(rest.slice(10)), vs = files.get(path) || [], ref = u.searchParams.get('ref');
  const f = ref ? vs.find(v => v.sha === ref) : vs[vs.length - 1];
  if (m === 'GET') {
    if (!f) return json(404, { message: 'Not Found' });
    if (/raw/.test(req.headers().accept || '')) return r.fulfill({ status: 200, body: Buffer.from(f.content, 'base64') });
    return json(200, { sha: f.sha, encoding: 'base64', content: f.content });
  }
  if (m === 'PUT') {
    const body = JSON.parse(req.postData() || '{}'), cur = vs[vs.length - 1];
    if (cur && !body.sha) return json(422, { message: '"sha" wasn\'t supplied.' });
    if (cur && body.sha !== cur.sha) return json(409, { message: 'does not match' });
    const sha = 'sha' + (++shaN);
    clock += 60000;
    vs.push({ sha, content: body.content, message: body.message, at: clock });
    files.set(path, vs);
    puts.push(path);
    return json(cur ? 200 : 201, { content: { sha, path } });
  }
  return json(404, {});
}
async function device(dev, opts) {
  const o = opts || {};
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', ghRoute);
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, key, home]) => {
    if (location.protocol !== 'http:') return;
    if (home) Object.defineProperty(navigator, 'standalone', { get: () => true });
    if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); if (key) localStorage.setItem(k + '-github-key', 'github_pat_' + 'B'.repeat(70)); sessionStorage.setItem('seeded', '1'); }
  }, [KEY, JSON.stringify(data), o.key !== false, !!o.home]);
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
const remote = () => { const vs = files.get(PATH) || []; return vs.length ? JSON.parse(Buffer.from(vs[vs.length - 1].content, 'base64').toString('utf8')) : null; };
const layOf = (b, name) => (b.ln === name ? b : (b.lays || []).find(l => l.name === name));
async function openSet(page) { await click(page, '#hdr [data-a="set-open"]'); await W(page, 300); }
async function closeSet(page) { await click(page, '#set [data-a="set-close"]'); await W(page); }
async function turnOn(page) { await openSet(page); await click(page, '#set [data-a="sync-toggle"]'); await W(page, 1500); await closeSet(page); }
async function showLayout(page, name) {
  const b = await Bd(page), l = (b.lays || []).find(x => x.name === name);
  await click(page, '#hdr [data-a="pick-open"][data-v="lay"]'); await W(page, 400);
  await click(page, `#pick .pcard[data-v="${l.id}"] .pinfo b`); await W(page, 500);
}
const noteText = async page => ((await page.locator('#board').evaluate(el => { const n = el.parentElement.querySelector('.note'); return n ? n.textContent : ''; })) || '').trim();

// ---- Safari on the iPad: a board with two layouts, OG with marks and a drawing, and Plain ----
const A = await device({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 });
await A.page.evaluate(async () => {
  const B = window.__thumbthumb.board;
  B.items[1].st = 'keep'; B.items[2].st = 'fix'; B.items[3].ed = [{ id: 'e1', t: 'pen', c: '#000', s: 10, p: [100, 100, 500, 500] }];
  B.ln = 'OG';
  B.lays = [{ id: 'lzzzzzz', name: 'Plain', items: B.items.map(it => ({ id: it.id + 'p', ref: it.ref, ref2: null, span: 1, plan: '' })), cut: [], turns: [], links: [], bin: [], fixed: {}, sid: '' }];
  await window.__thumbthumb.saveNow();
});
await A.page.reload(); await W(A.page, 900);
await openSet(A.page);
ok('Settings names this copy Safari on the iPad', await A.page.locator('#set input[data-f="devname"]').getAttribute('placeholder') === 'Safari on the iPad');
await closeSet(A.page);
await turnOn(A.page); await sync(A.page);
let rb = remote();
ok('a push says which copy it came from', rb && rb.device === 'Safari on the iPad' && /, from Safari on the iPad$/.test(files.get(PATH).slice(-1)[0].message), rb && rb.device);
const ogId = (await Bd(A.page)).lid;
ok("GitHub's copy keeps the layout with the lowest id in front, whatever is showing", rb.board.lid === [ogId, 'lzzzzzz'].sort()[0]);

// ---- the iPad's Home Screen app: its own copy, its own name ----
const H = await device({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 }, { home: true });
await openSet(H.page);
ok("the Home Screen app calls itself the iPad's Home Screen app", await H.page.locator('#set input[data-f="devname"]').getAttribute('placeholder') === "the iPad's Home Screen app");
await closeSet(H.page);
await turnOn(H.page); await sync(H.page); await W(H.page, 800);
let bh = await Bd(H.page);
ok('a copy with a fresh board takes the synced one, with no Undo step to bring back the empty board', layOf(bh, 'OG') && layOf(bh, 'OG').items[1].st === 'keep' && !(await H.page.evaluate(() => document.querySelector('#hdr [data-a="undo"]') && !document.querySelector('#hdr [data-a="undo"]').disabled)));
// It switches to Plain. That isn't a change to the board, so nothing goes to GitHub.
await showLayout(H.page, 'Plain');
const putsBefore = puts.length;
await sync(H.page); await W(H.page, 300);
ok('switching layouts on one copy sends nothing', puts.length === putsBefore && (await Bd(H.page)).ln === 'Plain');

// ---- Safari changes OG. The Home Screen app takes it and keeps showing Plain, with a note and Undo ----
await A.page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[4].st = 'cut'; await window.__thumbthumb.saveNow(); });
await sync(A.page);
await sync(H.page); await W(H.page, 800);
bh = await Bd(H.page);
ok('the other copy takes the change and keeps showing its own layout', bh.ln === 'Plain' && layOf(bh, 'OG').items[4].st === 'cut', { ln: bh.ln });
const nt = await noteText(H.page);
ok('a note says who changed the board, what changed, and that Undo puts it back', /^Safari on the iPad changed this board: changes to OG\. Undo puts back what you had\.$/.test(nt), nt);
await click(H.page, '#hdr [data-a="undo"]'); await W(H.page, 500);
bh = await Bd(H.page);
ok('Undo puts back the board that copy had', !layOf(bh, 'OG').items[4].st && bh.ln === 'Plain', { st: layOf(bh, 'OG').items[4].st, ln: bh.ln });
await sync(H.page); await W(H.page, 300);
rb = remote();
ok('and that goes to GitHub like any change', !layOf(rb.board, 'OG').items[4].st && rb.device === "the iPad's Home Screen app");

// ---- a change on the layout this copy shows gets named in the note ----
await sync(A.page); await W(A.page, 600);
await showLayout(A.page, 'Plain');
await A.page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[0].st = 'move'; B.items[1].st = 'keep'; const t = B.items.splice(2, 1)[0]; B.items.push(t); await window.__thumbthumb.saveNow(); });
await sync(A.page);
await sync(H.page); await W(H.page, 800);
ok('the note names what changed on the layout this copy shows', /^Safari on the iPad changed this board: a new page order and 2 marks\. Undo puts back what you had\.$/.test(await noteText(H.page)), await noteText(H.page));

// ---- a layout deleted on the other copy ----
await showLayout(A.page, 'OG');
await A.page.evaluate(async () => { const B = window.__thumbthumb.board; B.lays = B.lays.filter(l => l.name !== 'Plain'); await window.__thumbthumb.saveNow(); });
await sync(A.page);
await sync(H.page); await W(H.page, 800);
bh = await Bd(H.page);
ok("when the layout a copy shows is gone, the note says so and the board shows what's left", bh.ln === 'OG' && /isn't on it anymore, so OG is showing\. Undo puts back what you had\.$/.test(await noteText(H.page)), await noteText(H.page));

// ---- a name typed in Settings ----
await openSet(H.page);
await H.page.locator('#set input[data-f="devname"]').fill('Studio iPad');
await H.page.locator('#set input[data-f="devname"]').press('Enter');
await H.page.locator('#set input[data-f="devname"]').evaluate(el => el.dispatchEvent(new Event('change', { bubbles: true })));
await W(H.page, 300);
await closeSet(H.page);
await H.page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[6].st = 'squeeze'; await window.__thumbthumb.saveNow(); });
await A.page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[7].st = 'script'; await window.__thumbthumb.saveNow(); });
await sync(H.page);
await sync(A.page); await W(A.page, 400);
ok('a typed name goes out with the board, and the sync card uses it', remote().device === 'Studio iPad' && /changed here and on Studio iPad/.test(await A.page.locator('.synccard').textContent()));
await click(A.page, '.synccard [data-a="sync-mine"]'); await W(A.page, 1200);

// ---- sync state saved before this round still works: an old fingerprint that matches means no question ----
await sync(H.page); await W(H.page, 600);
await H.page.evaluate(() => { const all = JSON.parse(localStorage.getItem('thumbthumb-sync-state')); const k = Object.keys(all)[0]; all[k].fp = window.__thumbthumb.fpOld(); delete all[k].fv; localStorage.setItem('thumbthumb-sync-state', JSON.stringify(all)); });
await A.page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[5].st = 'split'; await window.__thumbthumb.saveNow(); });
await sync(A.page);
const putsOld = puts.length;
await sync(H.page); await W(H.page, 700);
ok('old sync state with no new changes takes the other board without asking', !(await H.page.evaluate(() => window.__thumbthumb.sync.ask)) && layOf(await Bd(H.page), 'OG').items[5].st === 'split' && puts.length === putsOld);

// ---- the history ----
await openSet(H.page);
await click(H.page, '#set [data-a="sync-hist"]'); await W(H.page, 2500);
const rows = H.page.locator('#set .histlist li');
const nRows = await rows.count(), nVer = files.get(PATH).length;
ok('Sync history lists every version of the board, newest first', nRows === Math.min(nVer, 20) && /the one on GitHub now/.test(await rows.first().textContent()), { nRows, nVer });
ok('each version says which copy sent it and what was on it', /From Safari on the iPad/.test(await rows.first().textContent()) && /OG: 8 pages, \d+ marked, 1 with drawings/.test(await rows.first().textContent()), await rows.first().textContent());
// Bring back the very first version: OG with two marks and the drawing.
await rows.last().locator('[data-a="hist-back"]').click(); await W(H.page, 1500);
bh = await Bd(H.page);
const og = layOf(bh, 'OG');
ok('Bring this back puts that version on the board', og.items[1].st === 'keep' && og.items[2].wk === 'fix' && !og.items[4].st && !og.items[5].st && (bh.lays || []).some(l => l.name === 'Plain'), { sts: og.items.map(i => i.st || '') });
await closeSet(H.page);
ok('with a note and Undo', /^Brought back the board from .+\. Undo puts back what you had\.$/.test(await noteText(H.page)), await noteText(H.page));
await sync(H.page); await W(H.page, 400);
ok('and it goes to GitHub as a new version', remote() && layOf(remote().board, 'OG').items[2].wk === 'fix' && !layOf(remote().board, 'OG').items[5].st);
await click(H.page, '#hdr [data-a="undo"]'); await W(H.page, 400);
ok('Undo takes the board back to what it was before', layOf(await Bd(H.page), 'OG').items[5].st === 'split');

// ---- a copy with no key: ThumbThumb takes the key in its own Settings ----
const N = await device({ viewport: { width: 1280, height: 860 } }, { key: false });
await openSet(N.page);
ok('with no key, Settings shows a place to paste one, and the steps', await N.page.locator('#set form[data-form="ghkey"] input[name="key"]').isVisible() && /pick both TheCrucibleborn and thumbthumb/.test(await N.page.locator('#set .keyhow').textContent()));
await N.page.locator('#set form[data-form="ghkey"] input[name="key"]').fill('nope'); await click(N.page, '#set form[data-form="ghkey"] button[type="submit"]'); await W(N.page, 300);
ok("a key that isn't one gets a plain message", /doesn't look like a GitHub key/.test(await N.page.locator('#set .synccheck').textContent()));
await N.page.locator('#set form[data-form="ghkey"] input[name="key"]').fill('github_pat_' + 'C'.repeat(70)); await click(N.page, '#set form[data-form="ghkey"] button[type="submit"]'); await W(N.page, 1200);
ok('a real key gets saved and checked', await N.page.evaluate(k => localStorage.getItem(k), KEY + '-github-key') === 'github_pat_' + 'C'.repeat(70) && /can read and save to the thumbthumb repo/.test(await N.page.locator('#set .synccheck').textContent()) && !(await N.page.locator('#set [data-a="sync-toggle"]').isDisabled()));
await click(N.page, '#set [data-a="key-change"]'); await W(N.page, 200); await click(N.page, '#set [data-a="key-off"]'); await W(N.page, 300);
ok('Change the key has a button that takes it off this device', !(await N.page.evaluate(k => localStorage.getItem(k), KEY + '-github-key')) && await N.page.locator('#set form[data-form="ghkey"]').isVisible());
// Every new control explains itself.
const untitled = await N.page.evaluate(() => [...document.querySelectorAll('#set .keyform input, #set .keyform button, #set .keyhow summary, #set input[data-f="devname"], #set [data-a="sync-hist"]')].filter(e => !(e.title || '').trim()).map(e => e.outerHTML.slice(0, 80)));
ok('every new control in Settings has an explanation', untitled.length === 0, untitled);
await N.ctx.close();

// ---- holding Sync history on a touch screen explains it ----
await openSet(A.page);
await A.page.locator('#set [data-a="sync-hist"]').scrollIntoViewIfNeeded(); await W(A.page, 300);
const box = await A.page.locator('#set [data-a="sync-hist"]').boundingBox();
const cdp = await A.ctx.newCDPSession(A.page);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }] });
await W(A.page, 900);
const tip = await A.page.evaluate(() => { const h = document.querySelector('.holdtip'); return h ? h.textContent : ''; });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
ok('holding Sync history shows what it does', /every version of this board/.test(tip), tip);

await A.ctx.close(); await H.ctx.close();
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
