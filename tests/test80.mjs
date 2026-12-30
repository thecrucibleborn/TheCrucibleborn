// Phase 16, the two apps working together (rows 152 to 157): switching apps on the Home Screen lands on the same page,
// both apps use the same names for covers, inserts and extras, the bar says how old the tracker's info is, page art and
// Print run have one name, the page size is a dropdown both apps follow, and a Send in the browser stays in ThumbThumb.
// Makes its own data and its own GitHub. The tracker is served at /progress/ here too, like on the live site.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', DIST = new URL('../dist/', import.meta.url).pathname, KEY = 'crucibleborn-progress-v1', TOKEN = 'github_pat_' + 'S'.repeat(70), errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 900) : '')); };
const W = (p, ms) => p.waitForTimeout(ms || 250);
const until = async (p, fn, ms) => { for (let t = 0; t < (ms || 12000); t += 150) { if (await fn()) return true; await W(p, 150); } return false; };
const click = async (p, sel) => { const l = p.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };

// ---- made-up data ----
const stage = (id, name, icon) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: false });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const TPL = [['fc', 'Front cover', 'cover'], ['ifc', 'Inside front cover', 'cover'], ['title', 'Title page', 'insert'], ['blank', 'Pattern', 'insert'], ['letter', 'Letter from the artist', 'insert'], ['ins4', 'Pattern', 'insert'], ['ibc', 'Inside back cover', 'cover'], ['bc', 'Back cover', 'cover']]
  .map(([id, name, part]) => ({ id, name, part, items: [{ id: id + '1', text: 'Art' }] }));
const xp = (id, name) => ({ id, type: 'compendium', name, place: 'after', items: [], s: 0, h: 0, note: '' });
const make = (over = {}) => ({ v: 22, updatedAt: Date.now() - 3600e3, settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [], lastBackup: 0,
  projects: [Object.assign({ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', extras: TPL, checklist: [], ptypes: [{ id: 'compendium', name: 'Compendium entry', short: 'comp', items: [] }],
    stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib')],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [xp('xa', 'Compendium entry'), xp('xb', 'Compendium entry')], pg: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7', 'g8'].map(id => pg(id)) },
      { id: 'iss2', n: 2, pages: 2, colors: { story: 'babyblue', match: true }, xp: [], pg: [pg('h1'), pg('h2')] }] }, over)] });

// ---- a small GitHub, which keeps what gets saved ----
function hub(progress) {
  const files = new Map(), log = [];
  let n = 0;
  const put = (k, text) => files.set(k, { b: Buffer.from(text), sha: 's' + (++n) });
  if (progress) put('TheCrucibleborn/progress.json'.toLowerCase(), JSON.stringify(progress));
  const h = { files, log, put, off: false, text: k => { const f = files.get(k.toLowerCase()); return f ? f.b.toString() : ''; } };
  h.route = async r => {
    if (h.off) return r.abort();
    const q = r.request(), u = new URL(q.url()), m = q.method(), c = /^\/repos\/[^/]+\/([^/]+)\/contents\/(.*)$/.exec(decodeURIComponent(u.pathname)), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
    if (!c) return json(/\/repos\/[^/]+\/[^/]+$/.test(u.pathname) ? 200 : 404, { private: true, permissions: { push: true } });
    const k = (c[1] + '/' + c[2]).toLowerCase(), f = files.get(k);
    if (m === 'PUT') {
      const b = JSON.parse(q.postData());
      if (f && b.sha && b.sha !== f.sha) return json(409, { message: 'does not match' });
      if (f && !b.sha) return json(422, { message: "sha wasn't supplied" });
      put(k, Buffer.from(b.content, 'base64')); log.push(k); return json(200, { content: { sha: files.get(k).sha } });
    }
    if (m === 'DELETE') { files.delete(k); return json(200, {}); }
    if (!f) return json(404, { message: 'Not Found' });
    return /raw/.test(q.headers().accept || '') ? r.fulfill({ status: 200, body: f.b }) : json(200, { sha: f.sha, encoding: 'base64', content: f.b.toString('base64') });
  };
  return h;
}
const IPAD = { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 }, PHONE = { ...devices['iPhone 13'], deviceScaleFactor: 1 }, COMP = { viewport: { width: 1440, height: 900 } };
// opts: home runs it as a Home Screen app, data is the tracker's own save here, key is a GitHub key.
async function device(dev, h, opts = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', h.route);
  await ctx.route('https://raw.githubusercontent.com/**', r => { const f = !h.off && /progress\.json/.test(r.request().url()) && h.files.get('thecrucibleborn/progress.json'); return f ? r.fulfill({ status: 200, body: f.b }) : r.fulfill({ status: 404, body: '' }); });
  await ctx.route(SITE + 'progress/**', r => r.fulfill({ path: DIST + (new URL(r.request().url()).pathname.replace(/^\/progress\//, '') || 'index.html') }));
  if (opts.home) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await ctx.addInitScript(([k, d, key]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('thumbthumb-send-pics', '1'); if (d) localStorage.setItem(k, d); if (key) localStorage.setItem(k + '-github-key', key); }, [KEY, opts.data ? JSON.stringify(opts.data) : '', opts.key === undefined ? TOKEN : opts.key]);
  return { ctx, open: async (hash, ms) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(SITE + hash); await W(p, ms || 1500); return p; } };
}
const text = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
// Whether a button's words stay inside it, in as many lines as h points hold.
const fits = (p, sel, lab, h) => p.evaluate(([sel, lab, h]) => { const a = document.querySelector(sel).getBoundingClientRect(), l = document.querySelector(`${sel} ${lab}`).getBoundingClientRect(); return l.left >= a.left && l.right <= a.right && l.top >= a.top && l.bottom <= a.bottom && l.height < h; }, [sel, lab, h]);
const saved = p => p.evaluate(k => JSON.parse(localStorage.getItem(k)).projects[0], KEY);
const front = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const note = h => JSON.parse(h.text('thumbthumb/sends/switch.json') || 'null');

// ================= one name for each thing (row 155) =================
{
  const both = ['index.html', 'thumbthumb/index.html'].map(f => fs.readFileSync(DIST + f, 'utf8'));
  ok('neither app says screenshot anymore', !both.some(t => /screenshot/i.test(t)));
  ok('nothing points at a Print tab anymore', !both.some(t => /Print tab/.test(t)));
  ok('both apps carry the same shared code once', both.every(t => t.split('const BOTH =').length === 2 && !t.includes('__BOTH__')));
  const h = hub(make()), { ctx, open } = await device(IPAD, h, { data: make() }), t = await open('#/p/crucibleborn/i/1');
  ok("the tracker's tabs are Pages, Script, Print run and Checklist", (await t.locator('.tabs .tabbtn').allTextContents()).map(x => x.replace(/\d+$/, '').trim()).join() === 'Pages,Script,Print run,Checklist', await t.locator('.tabs .tabbtn').allTextContents());
  await t.goto(SITE + '#/p/crucibleborn/i/1/pg/2'); await W(t, 500);
  ok("a page's card has Page art and Script", (await t.locator('#sheet .ctab').allTextContents()).join().startsWith('Page art,Script'), await t.locator('#sheet .ctab').allTextContents());
  await click(t, '#sheet .ctab[data-t="pic"]'); await W(t);
  ok('its button says Add page art', /^Add page art/.test(await text(t, '#sheet .notebar')) && /Pick an image or photo of this page\./.test(await text(t, '#sheet')), await text(t, '#sheet .notebar'));
  const p = await open('thumbthumb/#/p/crucibleborn/i/1');
  ok("ThumbThumb's empty board says Add page art", await p.locator('.hello .btn').first().textContent() === 'Add page art');
  await click(p, '[data-a="add-menu"]'); await W(p);
  ok('and so does its Add menu', (await p.locator('.addmenu b').allTextContents()).join() === 'A page at the end,Page art', await p.locator('.addmenu b').allTextContents());
  await click(p, '[data-a="set-open"]'); await W(p);
  ok('its color settings are Colors and background, and say where paper colors are', (await text(p, '#set [data-g="colors"] h3')) === 'Colors and background' && /Paper colors are on the tracker's Print run tab\./.test(await text(p, '#set [data-g="colors"]')), await text(p, '#set [data-g="colors"]'));
  await ctx.close();
}

// ================= the same names in both apps (row 153) =================
{
  const h = hub(make()), { ctx, open } = await device(IPAD, h, { data: make() }), p = await open('thumbthumb/#/p/crucibleborn/i/1');
  const labs = async () => Object.fromEntries(await p.evaluate(() => [...document.querySelectorAll('#board .tile.fixed .lab')].map(l => [l.closest('.tile').dataset.k, l.textContent])));
  const zoom = z => p.evaluate(async z => { const r = document.querySelector('#zoomctl input[type="range"]'); r.value = String(z); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(s => setTimeout(s, 300)); }, z);
  await zoom(await p.evaluate(() => document.querySelector('#zoomctl input[type="range"]').max));
  let l = await labs();
  const full = { 'w:fc': 'Front cover', 'w:ifc': 'Inside front cover', 'w:title': 'Title page', 'w:blank': 'Pattern 1', 'x:xa': 'Compendium entry 1', 'x:xb': 'Compendium entry 2', 'w:letter': 'Letter from the artist', 'w:ins4': 'Pattern 2', 'w:ibc': 'Inside back cover', 'w:bc': 'Back cover' };
  ok("ThumbThumb's board has the tracker's names, whole, with the two Patterns numbered", JSON.stringify(Object.entries(l).sort()) === JSON.stringify(Object.entries(full).sort()), l);
  await zoom(await p.evaluate(() => document.querySelector('#zoomctl input[type="range"]').min));
  l = await labs();
  const shown = await p.evaluate(() => [...document.querySelectorAll('#board .tile.fixed .lab')].every(x => { const r = x.getBoundingClientRect(), t = x.closest('.tile').getBoundingClientRect(); return r.width > 0 && r.left >= t.left - 1 && r.right <= t.right + 1 && r.bottom <= t.bottom + 1; }));
  ok('on the smallest tiles every name still shows, inside its page', shown, l);
  const t = await open('#/p/crucibleborn/i/1'); await click(t, '[data-a="hero-view"][data-v="map"]'); await W(t, 400);
  const map = (await t.locator('.mp:not(.spacer) em').allTextContents()).filter(x => !/^[\d+]+$/.test(x));
  const short = { 'w:fc': 'Front', 'w:ifc': 'Inside front', 'w:title': 'Title', 'w:blank': 'Pattern 1', 'x:xa': 'Comp 1', 'x:xb': 'Comp 2', 'w:letter': 'Letter', 'w:ins4': 'Pattern 2', 'w:ibc': 'Inside back', 'w:bc': 'Back' };
  ok("the tracker's book map uses the short names", Object.values(short).every(s => map.includes(s)) && map.length === 10, map);
  ok('and a small tile in ThumbThumb uses the same short one', Object.entries(l).every(([k, v]) => v === short[k] || v === full[k]) && l['x:xa'] === 'Comp 1' && l['x:xb'] === 'Comp 2', l);
  await click(t, '[data-a="hero-view"][data-v="bar"]');
  ok("the tracker's own list numbers them too", ['Pattern 1', 'Pattern 2', 'Compendium entry 1'].every(async n => (await text(t, '#main')).includes(n)) && /Pattern 1.*Pattern 2/.test(await text(t, '#main')));
  await t.goto(SITE + '#/p/crucibleborn/i/1/ex/ins4'); await W(t, 500);
  ok('the card for insert page 4 is called Pattern 2', /^Pattern 2/.test(await text(t, '#sheet h3')), await text(t, '#sheet h3'));
  // A name changed in the tracker's Settings shows up in ThumbThumb.
  await t.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.projects[0].extras.find(x => x.id === 'ins4').name = 'Back pattern'; d.updatedAt = Date.now() + 1000; localStorage.setItem(k, JSON.stringify(d)); }, KEY);
  await p.reload(); await W(p, 1200); await zoom(1);
  l = await labs();
  ok('a new name from the tracker shows on the board, and the other Pattern loses its number', l['w:ins4'] === 'Back pattern' && l['w:blank'] === 'Pattern', l);
  await ctx.close();
}

// ================= the page size (row 156) =================
{
  const h = hub(make()), { ctx, open } = await device(IPAD, h, { data: make() }), t = await open('#/settings');
  const opts = await t.locator('[data-f="pagesize"] option').allTextContents();
  ok('the page size is a dropdown of eight sizes, then Custom', opts.join('|') === 'US comic, 6 5/8 × 10 1/4 in|Graphic novel, 6 × 9 in|Digest, 5 1/2 × 8 1/2 in|Manga, 5 × 7 1/2 in|Mini comic, 4 1/4 × 5 1/2 in|Golden Age comic, 7 3/4 × 10 1/2 in|Magazine, 8 1/2 × 11 in|European album, 8 1/4 × 11 11/16 in|Custom', opts);
  const at = () => t.locator('[data-f="pagesize"]').evaluate(s => s.selectedOptions[0].textContent);
  ok('it starts on the size you had, with no boxes to type in', /^US comic/.test(await at()) && await t.locator('[data-f="trimw"]').count() === 0, await at());
  ok('it has an arrow, so it looks like a dropdown in every look', await t.locator('.pickbox svg').count() >= 1);
  await t.locator('[data-f="pagesize"]').selectOption({ label: 'Manga, 5 × 7 1/2 in' }); await W(t, 700);
  let P = await saved(t);
  ok('picking Manga saves its size', P.trimW === '5' && P.trimH === '7 1/2' && /^Manga/.test(await at()), [P.trimW, P.trimH]);
  const p = await open('thumbthumb/#/p/crucibleborn/i/1'), shape = () => p.evaluate(() => { const r = document.querySelector('#board .tile.story').getBoundingClientRect(); return +(r.width / r.height).toFixed(2); });
  ok("ThumbThumb's pages take that shape", Math.abs(await shape() - 5 / 7.5) < 0.015, await shape());
  await t.locator('[data-f="pagesize"]').selectOption('own'); await W(t, 500);
  ok('Custom opens two boxes with the size it has now', await t.locator('[data-f="trimw"]').inputValue() === '5' && await t.locator('[data-f="trimh"]').inputValue() === '7 1/2');
  await t.locator('[data-f="trimw"]').fill('7'); await t.locator('[data-f="trimh"]').fill('10'); await t.locator('[data-f="trimh"]').blur(); await W(t, 800);
  P = await saved(t);
  ok('a size of your own saves, and stays Custom', P.trimW === '7' && P.trimH === '10' && await at() === 'Custom', [P.trimW, P.trimH, await at()]);
  ok('ThumbThumb, open in another tab, changes shape right away', await until(p, async () => Math.abs(await shape() - .7) < 0.015, 4000), await shape());
  await t.locator('[data-f="trimh"]').fill('ten'); await t.locator('[data-f="trimh"]').blur(); await W(t, 800);
  ok("a size it can't read says so", /That size is hard to read, so type it in inches, like 6 5\/8 or 6\.625\./.test(await text(t, '#main')));
  await t.locator('[data-f="pagesize"]').selectOption({ label: 'Magazine, 8 1/2 × 11 in' }); await W(t, 700);
  await until(p, async () => Math.abs(await shape() - 8.5 / 11) < 0.015, 4000);
  // The crop screen and the drawing page follow it.
  const png = Buffer.from(await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = 850; c.height = 1300; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 850, 1300); g.fillStyle = '#c33'; g.fillRect(90, 90, 670, 1100); const b = await new Promise(r => c.toBlob(r, 'image/png')); return [...new Uint8Array(await b.arrayBuffer())]; }));
  await click(p, '#board .tile.story[data-id]'); await W(p); await click(p, '#bar [data-v="art"]'); await W(p);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('#bar [data-a="pic-new"]').click()]);
  await fc.setFiles({ name: 'page-01.png', mimeType: 'image/png', buffer: png });
  await p.locator('#imp [data-a="imp-go"]:not([disabled])').waitFor({ timeout: 15000 }); await W(p, 400); await click(p, '#imp [data-a="imp-go"]');
  await until(p, async () => /inches/.test(await text(p, '#crop')), 12000);
  ok('the crop screen says the size it uses', /8 1\/2 × 11 inches/.test(await text(p, '#crop')), (await text(p, '#crop')).slice(0, 500));
  await ctx.close();
}

// ================= how old the tracker's info is (row 154) =================
{
  const day = t => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), old = make(); old.updatedAt = Date.now() - 3 * 864e5;
  const bar = async (dev, h, opts) => { const { ctx, open } = await device(dev, h, opts), p = await open('thumbthumb/#/p/crucibleborn/i/1', 2000); await click(p, '#board .tile.story[data-id]'); await W(p); const t = await text(p, '#bar .barhead small'), tip = await p.evaluate(() => { const e = document.querySelector('#bar .infofrom'); return e ? e.title : ''; }); await ctx.close(); return [t, tip]; };
  const [a, tip] = await bar(IPAD, hub(old), { home: true });
  ok('a Home Screen app with info from three days ago says the date, under the picked page', a.endsWith(`· Tracker info from ${day(old.updatedAt)}`), a);
  ok('and explains it', /^This page's progress is from .*, so open the tracker to get newer numbers\.$/.test(tip), tip);
  const [b] = await bar(IPAD, hub(make()), { home: true });
  ok('info from an hour ago says nothing', b && !/Tracker info/.test(b), b);
  const [c] = await bar(COMP, hub(old), { data: old });
  ok("in the tracker's own browser it says nothing, however old it is", c && !/Tracker info/.test(c), c);
  const newer = make(); newer.updatedAt = Date.now() - 2 * 864e5;
  const [d] = await bar(COMP, hub(newer), { data: old });
  ok("a browser where GitHub's copy is the newer one says that one's date", d.endsWith(`· Tracker info from ${day(newer.updatedAt)}`), d);
}

// ================= switching apps on the Home Screen (row 152) =================
{
  const h = hub(make()), TT = await device(IPAD, h, { home: true }), TR = await device(IPAD, h, { home: true, data: make() });
  let p = await TT.open('thumbthumb/#/p/crucibleborn/i/1', 4500), t = await TR.open('#/p/crucibleborn/i/2', 4500);
  ok("ThumbThumb's top button says Switch to the tracker, and fits", await text(p, '#hdr .applink') === 'Switch tothe tracker' && await p.evaluate(() => { const r = document.querySelector('#hdr .applink').getBoundingClientRect(); return r.right <= innerWidth && r.bottom < 70; }) && await fits(p, '#hdr .applink', '.swlab', 40), await text(p, '#hdr .applink'));
  await click(p, '#board .tile.story[data-id]:nth-of-type(1)'); await W(p);
  await p.evaluate(() => { const T = window.__thumbthumb, it = T.board.items[2]; document.querySelector(`#board .tile[data-id="${it.id}"]`).click(); }); await W(p, 400);
  ok('the bar has it too', await text(p, '#bar .golink') === 'Switch to the tracker' && /^Open page 3 in the tracker\.$/.test(await p.locator('#bar .golink').getAttribute('title')), await text(p, '#bar .golink'));
  await click(p, '#bar .golink'); await W(p, 300);
  ok('tapping it stays in ThumbThumb and says how to switch, and what opens', /thumbthumb/.test(p.url()) && await text(p, '#toast') === 'Swipe up from the bottom edge and tap the tracker in the Dock, or open it from the Home Screen. It opens on Issue 1, page 3.', await text(p, '#toast'));
  ok('the page goes to GitHub, and nothing else does', await until(p, async () => !!note(h)) && note(h).to === 'tracker' && note(h).go === '#/p/crucibleborn/i/1/pg/3' && Object.keys(note(h)).sort().join() === 'at,dev,go,to,v', note(h));
  await front(t);
  ok('the tracker opens on that page', await until(t, async () => /^Page 3/.test(await text(t, '#sheet h3')), 5000), [t.url(), await text(t, '#sheet h3')]);
  await click(t, '#sheet .panel [data-a="sheet-close"]'); await W(t, 300); await t.goto(SITE + '#/'); await W(t, 200); await front(t); await W(t, 4500);
  ok('it does that once', !(await t.locator('#sheet h3').count()) && /#\/$/.test(t.url()), t.url());
  // A cover, an insert and an extras page, both ways.
  await p.evaluate(() => document.querySelector('#board .tile.fixed[data-k="x:xb"]').click()); await W(p, 400);
  await click(p, '#hdr .applink'); await until(p, async () => /xp\/xb$/.test(note(h).go));
  ok('the top button takes a picked extras page along', note(h).go === '#/p/crucibleborn/i/1/xp/xb' && / It opens on Issue 1, Compendium entry 2\.$/.test(await text(p, '#toast')), [note(h).go, await text(p, '#toast')]);
  await front(t);
  ok('the tracker opens its card', await until(t, async () => /^Compendium entry 2/.test(await text(t, '#sheet h3')), 5000), await text(t, '#sheet h3'));
  ok('a card in the tracker says Switch to ThumbThumb', await text(t, '#sheet .appbtn') === 'Switch to ThumbThumb' && await t.locator('#sheet .appbtn .applab').isVisible() && await fits(t, '#sheet .appbtn', '.applab', 40));
  await t.goto(SITE + '#/p/crucibleborn/i/1/ex/blank'); await W(t, 400); await click(t, '#sheet .appbtn');
  ok('from an insert page it says what ThumbThumb opens', await until(t, async () => (await text(t, '#toast')) === 'Swipe up from the bottom edge and tap ThumbThumb in the Dock, or open it from the Home Screen. It opens on Issue 1, Pattern 1.', 2000), await text(t, '#toast'));
  await until(t, async () => note(h).to === 'thumbthumb'); await front(p);
  ok('and ThumbThumb picks that page', await until(p, async () => await text(p, '#bar .barhead b') === 'Pattern 1', 6000), await text(p, '#bar .barhead b'));
  await t.goto(SITE + '#/p/crucibleborn/i/2/pg/2'); await W(t, 400); await click(t, '#sheet .appbtn'); await until(t, async () => /i\/2\/pg\/2$/.test(note(h).go)); await front(p);
  ok("a page in another issue opens that issue's board with the page picked", await until(p, async () => /Issue 2/.test(await p.title()) && await text(p, '#bar .barhead b') === 'Page 2', 6000), [await p.title(), await text(p, '#bar .barhead b')]);
  await t.goto(SITE + '#/p/crucibleborn/i/2'); await W(t, 400);
  ok("the button at the top of an issue says it too, and the issue's own link goes along", await text(t, '#hdr .appbtn') === 'Switch to ThumbThumb' && await fits(t, '#hdr .appbtn', '.applab', 26), await text(t, '#hdr .appbtn'));
  // Touching the screen first calls it off, and so does a note that's old or from another kind of device.
  const put = o => h.put('thumbthumb/sends/switch.json', JSON.stringify(Object.assign({ v: 1, to: 'thumbthumb', go: '#/p/crucibleborn/i/1/pg/5', at: Date.now(), dev: 'iPad' }, o)));
  put({ at: Date.now() - 11 * 60000 }); await front(p); await W(p, 4300);
  ok('a note from over ten minutes ago does nothing', /Issue 2/.test(await p.title()));
  put({ dev: 'iPhone' }); await front(p); await W(p, 4300);
  ok("one from the phone doesn't move the iPad", /Issue 2/.test(await p.title()));
  h.files.delete('thumbthumb/sends/switch.json'); await front(p); await W(p, 200); await p.evaluate(() => window.dispatchEvent(new PointerEvent('pointerdown'))); put({}); await W(p, 4300);
  ok('touching the screen first calls it off', /Issue 2/.test(await p.title()));
  h.off = true; await click(p, '#hdr .applink');
  ok("with no connection it says the tracker opens where you left it", await until(p, async () => (await text(p, '#toast')) === "Couldn't reach GitHub, so the tracker will open where you left it.", 4000), await text(p, '#toast'));
  h.off = false; await TT.ctx.close(); await TR.ctx.close();
  // With no key there's no way to pass the page along, so it only says how to switch.
  const h2 = hub(make()), d2 = await device(IPAD, h2, { home: true, key: '' }), p2 = await d2.open('thumbthumb/#/p/crucibleborn/i/1', 2000); await click(p2, '#hdr .applink'); await W(p2, 600);
  ok("without a key it doesn't promise the page", await text(p2, '#toast') === 'Swipe up from the bottom edge and tap the tracker in the Dock, or open it from the Home Screen.' && !h2.log.length, await text(p2, '#toast')); await d2.ctx.close();
  // In a browser the two apps still open each other.
  const d3 = await device(COMP, hub(make()), { data: make() }), p3 = await d3.open('thumbthumb/#/p/crucibleborn/i/1');
  ok('in a browser the buttons stay Tracker and Open in the tracker', await text(p3, '#hdr .applink') === 'Tracker' && (await click(p3, '#board .tile.story[data-id]'), await W(p3), await text(p3, '#bar .golink')) === 'Open in the tracker');
  await click(p3, '#bar .golink'); ok('and open it', await until(p3, async () => /\/progress\/#\/p\/crucibleborn\/i\/1/.test(p3.url())), p3.url()); await d3.ctx.close();
}

// ================= a Send in the browser stays put (row 157) =================
const board = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const drawOn = p => p.evaluate(async () => {
  const T = window.__thumbthumb, B = T.board, by = r => B.items.find(i => i.ref === r), pen = () => ({ id: 'e' + Math.random().toString(36).slice(2, 8), t: 'pen', c: '#000', s: 12, p: [100, 100, 400, 600, 800, 100] });
  B.items.unshift(B.items.splice(B.items.indexOf(by('g3')), 1)[0]); B.items.splice(B.items.indexOf(by('g8')), 1); B.cut.push('g8');
  B.items.splice(2, 0, { id: 'bnew', ref: null, ref2: null, span: 1, plan: '' }); by('g2').ed = [pen()];
  B.opens = 'l'; B.fixed = { 'w:blank': { ed: [pen()] }, 'w:open': { ed: [pen()] } }; await T.saveNow();
});
for (const [dev, name] of [[IPAD, 'an iPad'], [PHONE, 'a phone'], [COMP, 'a computer']]) {
  const h = hub(make()), { ctx, open } = await device(dev, h, { data: make() }), p = await open('thumbthumb/#/p/crucibleborn/i/1'); await drawOn(p); await p.reload(); await W(p, 1200);
  const was = await saved(p), b0 = await board(p);
  await click(p, '[data-a="send-open"]'); await W(p); await click(p, '#send [data-a="send-part"][data-v="drw"]'); await W(p);
  if (dev === IPAD) ok('the list of flags calls the insert page Pattern 1', /Pattern 1: drawing changed\./.test(await text(p, '#send')), await text(p, '#send'));
  await click(p, '#send .sendoff [data-a="send-cut"][data-v="0"]'); await W(p);
  await click(p, '#send [data-a="send-go"]');
  ok(`on ${name}, the summary shows in ThumbThumb`, await until(p, async () => /Layout 1 is in the tracker now\./.test(await text(p, '#send')), 30000) && /thumbthumb\/#\/p\/crucibleborn\/i\/1$/.test(p.url()), [p.url(), await text(p, '#send')]);
  const lines = await p.locator('#send .sendlist li').allTextContents();
  ok('it says what changed', ['Added 1 new page.', 'Removed 1 page that was off the board.', 'Added an opening page in front of page 1, as an extras page.', 'New page art on 3 pages.'].every(x => lines.includes(x)) && lines.some(x => /pages moved to match Layout 1\.$/.test(x)) && lines.some(x => /listed at the top of the tracker's Pages tab\.$/.test(x)), lines);
  let P = await saved(p), b = await board(p);
  ok('the tracker has it all, saved', P.issues[0].pg.length === 8 && P.issues[0].pg[0].id === 'g3' && !P.issues[0].pg.some(x => x.id === 'g8') && P.issues[0].xp.some(x => x.name === 'Opening page') && P.issues[0].ex.blank.pic && P.issues[0].ex.blank.tt.art === 1, P.issues[0].pg.map(x => x.id));
  ok('the board knows it went in', !b.pend && b.items[2].ref === P.issues[0].pg[2].id && b.sid === P.issues[0].ttSent, [b.pend, b.items.map(i => i.ref)]);
  ok('the tracker it used is out of sight and out of the way', await p.evaluate(() => { const f = document.querySelector('.trkframe'), r = f.getBoundingClientRect(); return r.right < 0 && getComputedStyle(f).visibility === 'hidden' && f.tabIndex === -1 && f.getAttribute('aria-hidden') === 'true' && document.documentElement.scrollWidth <= innerWidth; }));
  ok('it offers Undo the send, Open in the tracker and Done, all in view', await p.evaluate(() => { const bs = [...document.querySelectorAll('#send .sendgo > *')]; return bs.map(x => x.textContent.trim()).join() === 'Undo the send,Open in the tracker,Done' && bs.every(x => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height > 30; }); }), await text(p, '#send .sendgo'));
  await click(p, '#send [data-a="send-undo"]');
  ok('Undo the send takes it back from right there', await until(p, async () => /The send is undone/.test(await text(p, '#send')), 5000), await text(p, '#send'));
  await W(p, 500); P = await saved(p); b = await board(p);
  ok("the tracker's issue is back the way it was", JSON.stringify(P.issues[0].pg.map(x => [x.id, x.pic, x.tt])) === JSON.stringify(was.issues[0].pg.map(x => [x.id, x.pic, x.tt])) && P.issues[0].xp.length === 2 && !P.issues[0].ttSent, P.issues[0].pg.map(x => x.id));
  ok('and so is what the board remembers', JSON.stringify([b.items.map(i => [i.id, i.ref, i.tts]), b.cut, b.kept, b.sid || '', Object.keys(b.fixed).sort(), b.pend]) === JSON.stringify([b0.items.map(i => [i.id, i.ref, i.tts]), b0.cut, b0.kept, b0.sid || '', Object.keys(b0.fixed).sort(), undefined]), [b.items.map(i => [i.id, i.ref, i.tts]), b.cut, b.kept, b.sid, Object.keys(b.fixed)]);
  await click(p, '#send [data-a="send-close"]');
  ok('closing the panel lets the hidden tracker go once it has saved', await until(p, async () => !(await p.locator('.trkframe').count()), 15000));
  ok('the undo reached GitHub', JSON.parse(h.text('TheCrucibleborn/progress.json')).projects[0].issues[0].pg.length === 8 && !JSON.parse(h.text('TheCrucibleborn/progress.json')).projects[0].issues[0].ttSent);
  // Send again, then open the tracker from the panel.
  await click(p, '[data-a="send-open"]'); await W(p); await click(p, '#send [data-a="send-go"]');
  ok('sending again works', await until(p, async () => /is in the tracker now/.test(await text(p, '#send')), 30000), await text(p, '#send'));
  await click(p, '#send .sendgo a');
  ok('Open in the tracker opens that issue', await until(p, async () => /\/progress\/#\/p\/crucibleborn\/i\/1$/.test(p.url()) && await p.locator('.hero').count() > 0, 8000), p.url());
  await ctx.close();
}
// ---- when the tracker can't take it ----
{
  const gone = make(); gone.updatedAt -= 1000; gone.projects[0].issues[0].id = 'other';
  const tryIt = async (h, ls) => {
    const { ctx, open } = await device(IPAD, h, { data: make() }), p = await open('thumbthumb/#/p/crucibleborn/i/1'); await drawOn(p); await p.reload(); await W(p, 1200);
    if (ls) await p.evaluate(ls => { for (const k in ls) localStorage.setItem(k, ls[k]); }, ls);
    await click(p, '[data-a="send-open"]'); await W(p); await click(p, '#send [data-a="send-go"]'); await until(p, async () => await text(p, '#send .senderr') || /in the tracker now/.test(await text(p, '#send')), 20000);
    const r = [await text(p, '#send .senderr'), await p.locator('#send .senderr a').count() ? await p.locator('#send .senderr a').getAttribute('href') : '', await p.locator('#send [data-a="send-go"]').count(), await p.locator('.trkframe').count(), (await saved(p)).issues[0].pg.map(x => x.id).join()];
    await ctx.close(); return r;
  };
  let r = await tryIt(hub(gone));
  ok("an issue that's gone from the tracker says so, and leaves the panel up to try again", r[0] === "This issue isn't in the tracker anymore, so nothing changed." && r[2] === 1 && r[3] === 0, r);
  r = await tryIt(hub(gone), { [KEY + '-sync']: JSON.stringify({ sha: 'before', dirty: true }) });
  ok('two versions of the progress: it says to pick one, links to the tracker, and changes nothing', r[0] === 'Your devices both changed the same thing in the tracker. Open it and pick which to keep, then try again. Open the tracker' && r[1] === '../progress/#/p/crucibleborn/i/1' && r[2] === 1 && r[4] === 'g1,g2,g3,g4,g5,g6,g7,g8', r);
}
// ---- a visitor's copy, with no key and no progress of its own ----
// Only the live address makes the tracker view only, so both apps are served from it here.
{
  const LIVE = 'https://www.thecrucibleborn.com/', h = hub(make());
  for (const [dev, name] of [[IPAD, 'an iPad'], [PHONE, 'a phone']]) {
    const { ctx, open } = await device(dev, h, { key: '' });
    await ctx.route(LIVE + '**', r => { const f = new URL(r.request().url()).pathname.replace(/^\/progress\//, '/').slice(1); return r.fulfill({ path: DIST + (f.endsWith('/') || !f ? f + 'index.html' : f) }); });
    const p = await open('manifest.webmanifest', 100); await p.goto(LIVE + 'thumbthumb/#/p/crucibleborn/i/1');
    await until(p, async () => await p.locator('#board .tile.story[data-id]').count() === 8);
    // Taking a page out of the middle moves the rest, so the panel is long enough to scroll.
    await p.evaluate(async () => { const T = window.__thumbthumb; T.board.items.push(T.board.items.shift()); await T.saveNow(); }); await p.reload(); await W(p, 1500);
    await click(p, '[data-a="send-open"]'); await W(p); await p.evaluate(() => { document.querySelector('#send').scrollTop = 0; });
    const t0 = Date.now(); await p.evaluate(() => document.querySelector('#send [data-a="send-go"]').click());
    await until(p, async () => !!await text(p, '#send .senderr'), 20000); const took = Date.now() - t0;
    ok(`on ${name}, a view-only copy says so right away`, await text(p, '#send .senderr') === 'The tracker in this browser is a view-only copy. Connect it with your GitHub key in its Settings, then try again. Open the tracker' && took < 9000, [took, await text(p, '#send .senderr')]);
    ok('and the panel scrolls to it', await p.evaluate(() => { const r = document.querySelector('#send .senderr').getBoundingClientRect(); return [r.top + 6, r.bottom - 6].every(y => { const e = document.elementFromPoint(r.left + 12, y); return !!e && !!e.closest('.senderr'); }); }), await p.evaluate(() => { const r = document.querySelector('#send .senderr').getBoundingClientRect(), s = document.querySelector('#send'); return [r.top, r.bottom, innerHeight, s.scrollTop, s.scrollHeight, s.clientHeight]; }));
    ok("its link is the color of the words around it", await p.evaluate(() => { const e = document.querySelector('#send .senderr'); return getComputedStyle(e.querySelector('a')).color === getComputedStyle(e).color; }));
    ok('the send is gone from the browser, and so is the hidden tracker', await until(p, async () => !await p.evaluate(() => localStorage.getItem('thumbthumb-send')) && !await p.locator('.trkframe').count(), 5000));
    await ctx.close();
  }
  ok('nothing went to GitHub', !h.log.length, h.log);
}
// ---- a Send from the Home Screen, then the switch ----
{
  const h = hub(make()), TT = await device(IPAD, h, { home: true }), TR = await device(IPAD, h, { home: true, data: make() }), p = await TT.open('thumbthumb/#/p/crucibleborn/i/1', 2500);
  await drawOn(p); await p.reload(); await W(p, 2500); await click(p, '[data-a="send-open"]'); await W(p); await click(p, '#send [data-a="send-go"]');
  ok('on the Home Screen it still goes through GitHub', await until(p, async () => /Sent through GitHub/.test(await text(p, '#send')), 20000), await text(p, '#send'));
  ok('and offers Switch to the tracker', await text(p, '#send .sendgo') === 'Switch to the trackerDone', await text(p, '#send .sendgo'));
  await click(p, '#send .sendgo a'); await until(p, async () => !!note(h));
  const t = await TR.open('#/p/crucibleborn/i/2', 5000);
  ok('the tracker takes the send in and shows what changed, on that issue', await until(t, async () => await t.locator('#sheet .ttsum').count() > 0, 9000) && /i\/1$/.test(t.url()), [t.url(), await text(t, '#sheet')]);
  await TT.ctx.close(); await TR.ctx.close();
}

ok('no errors in either app', !errs.length, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
