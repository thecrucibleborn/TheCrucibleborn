// Phase 20, part A: shorter words in ThumbThumb. Walks every screen and checks that each explanation you see when you
// hover or hold is one short sentence, that no paragraph is over two, that every switch says what it does, and that More
// opens the rest of a longer paragraph. Makes its own pages and nothing goes to GitHub.
import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = process.env.SITE || 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', errs = [];
let fails = 0, read = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 900) : '')); };
const W = (p, ms) => p.waitForTimeout(ms || 250);
const IPAD = { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 }, PHONE = { ...devices['iPhone 13'], deviceScaleFactor: 1 };

// ---- made-up data ----
const stage = (id, name, icon) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: false });
const pg = id => ({ id, d: id === 'g1' ? { thumbs: true } : {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const TPL = [['fc', 'Front cover', 'cover'], ['ifc', 'Inside front cover', 'cover'], ['title', 'Title page', 'insert'], ['blank', 'Pattern', 'insert'], ['letter', 'Letter from the artist', 'insert'], ['ins4', 'Pattern', 'insert'], ['ibc', 'Inside back cover', 'cover'], ['bc', 'Back cover', 'cover']]
  .map(([id, name, part]) => ({ id, name, part, items: [{ id: id + '1', text: 'Art' }] }));
const ids = Array.from({ length: 12 }, (_, i) => 'g' + (i + 1));
const data = { v: 23, updatedAt: Date.now() - 3600e3, settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [], lastBackup: 0,
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', extras: TPL, checklist: [], ptypes: [{ id: 'compendium', name: 'Compendium entry', short: 'comp', items: [] }],
    stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib')],
    issues: [{ id: 'iss1', n: 1, pages: 12, colors: { story: 'babyblue', match: true }, xp: [{ id: 'xa', type: 'compendium', name: 'Compendium entry', place: 'after', items: [], s: 0, h: 0, note: '' }], pg: ids.map(pg) }] }] };
async function open(dev, sync) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' })); await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, d, sync]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem(k, d); if (sync) localStorage.setItem(k + '-github-key', 'github_pat_' + 'S'.repeat(70)); else localStorage.setItem('thumbthumb-sync', '0'); }, [KEY, JSON.stringify(data), !!sync]);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push('pageerror: ' + e.message)); p.on('dialog', d => d.accept());
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::/.test(m.text())) errs.push(m.text()); });
  await p.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(p, 1000); return p;
}
// Two pages with closed panels, drawn here, so Crop and Rearrange have something to work with.
const feed = p => p.evaluate(async () => {
  const dt = new DataTransfer();
  for (let i = 1; i <= 2; i++) {
    const c = document.createElement('canvas'); c.width = 825; c.height = 1260; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 825, 1260); g.lineWidth = 8; g.strokeRect(60, 60, 705, 520); g.strokeRect(60, 620, 340, 580); g.strokeRect(425, 620, 340, 580);
    dt.items.add(new File([await new Promise(r => c.toBlob(r, 'image/png'))], `page ${i}.png`, { type: 'image/png' }));
  }
  const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
});

// ---- the rules ----
const bare = t => t.replace(/\([^)]*\)/g, '').replace(/\b(p|v)\. /g, '$1 ');
const sents = t => (bare(t).match(/[.!?](?=\s|$)/g) || []).length;
const words = t => bare(t).trim().split(/\s+/).length;
// What's wrong with an explanation, or nothing. A second sentence is only for something you can't undo.
const wrong = ({ t, n }) => [sents(t) === 1 || (sents(t) === 2 && /This can't be undone\.$/.test(t)) ? '' : 'not one sentence', words(t) <= 23 ? '' : 'long', /\.$/.test(t) ? '' : 'no period', n && t.startsWith(n + ':') ? 'says its name again' : '', /It is o(n|ff) now|Tap to turn it|, no matter|[\u2013\u2014]| - |!/.test(t.replace(/Cmd \+ -/, '')) ? 'old wording' : ''].filter(Boolean).join(', ');
const look = (p, root) => p.evaluate(root => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  const R = [...document.querySelectorAll(root)].filter(vis), all = s => R.flatMap(r => [...(r.matches(s) ? [r] : []), ...r.querySelectorAll(s)]).filter((e, i, a) => a.indexOf(e) === i && vis(e));
  const say = e => { const c = e.cloneNode(true); c.querySelectorAll('button,a.linkbtn').forEach(x => { if (x.classList.contains('morebtn')) x.remove(); }); return c.textContent.replace(/\s+/g, ' ').trim(); };
  return { tips: all('[title]').map(e => ({ t: e.title, n: (e.getAttribute('aria-label') || (e.querySelector('b') || e).textContent || '').replace(/\s+/g, ' ').trim() })), dumb: all('.tg').filter(e => !e.title || e.title === e.textContent.trim()).length,
    paras: all('p,small,.edhint,.keylist li>span').filter(e => !e.closest('.tile') && !(e.tagName === 'SMALL' && e.closest('.keylist'))).map(say).filter(Boolean) };
}, root);
async function check(p, where, root, least) {
  const r = await look(p, root), bad = r.tips.map(x => [wrong(x), x.t]).filter(x => x[0]), long = r.paras.filter(t => sents(t) > 2); read += r.tips.length;
  ok(`${where}: every explanation is one short sentence`, r.tips.length >= (least || 1) && !bad.length, bad.length ? bad : r.tips.length);
  ok(`${where}: every paragraph is two sentences at most`, !long.length, long); if (r.dumb) ok(`${where}: every switch says what it does`, false, r.dumb);
}
const js = async (p, f, ms, a) => { const r = await p.evaluate(f, a); await W(p, ms || 300); return r; };
const tap = async (p, s, ms) => { await p.locator(s).first().click({ timeout: 8000 }); await W(p, ms || 350); };

// ================= the board and the page bar =================
let p = await open(IPAD);
await js(p, () => A['pics-add'](), 600); await check(p, 'Add page art', '#imp', 2);
await feed(p); await p.waitForSelector('#imp [data-a="imp-go"]'); await W(p, 600); await check(p, 'Add page art, step 1', '#imp', 8);
await tap(p, '#imp [data-a="imp-go"]', 1500); await p.waitForSelector('#imp .cropbox,#crop .cropbox'); await check(p, 'Add page art, step 2', '.over', 6); await js(p, () => closeOver(), 500);
await check(p, 'the board', '#hdr,#main,#zoomctl', 40);
await tap(p, '[data-a="add-menu"]'); await check(p, 'the Add menu', '.addmenu', 2); await tap(p, '[data-a="add-menu"]');
await js(p, () => { B.items[4].marks = undefined; sel = { kind: 'item', id: B.items[1].id }; barFold = false; barTab = 'layout'; render(); });
for (const [t, n] of [['layout', 'Layout'], ['art', 'Art'], ['outlines', 'Marks'], ['notes', 'Tracker & Notes']]) { await js(p, t => { barTab = t; render(); }, 250, t); await check(p, `the page bar, ${n}`, '#bar', 6); }
await js(p, () => { sel = { kind: 'fixed', key: 'w:fc' }; barTab = 'art'; render(); }); await check(p, 'the bar on a cover', '#bar', 4);
await js(p, () => { const a = B.items[3], b = B.items.splice(4, 1)[0]; a.span = 2; a.ref2 = b.ref; const it = newItem(null); B.items.splice(8, 0, it); const [m] = B.items.splice(1, 1); B.items.splice(6, 0, m); sel = { kind: 'item', id: m.id }; barTab = 'layout'; note = ''; reconcile(); render(); }, 500);
await check(p, 'a board with a spread, a new page and a moved one', '#hdr,#main,#bar', 40);

// ================= two and three finger taps =================
{
  const cdp = await p.context().newCDPSession(p), T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  // Fingers land one after another, stay down for a moment, and slide if asked to.
  const fingers = async (n, at, o = {}) => { const pts = Array.from({ length: n }, (_, i) => [at[0] + i * 95, at[1] + i * 8]); for (let i = 1; i <= n; i++) { await T('touchStart', pts.slice(0, i)); await W(p, 15); } if (o.slide) for (let i = 1; i <= 4; i++) await T('touchMove', pts.map(([x, y], j) => [x + (j ? 1 : -1) * o.slide * i / 4, y])); await W(p, o.hold || 50); await T('touchEnd', []); await W(p, 300); };
  const now = () => p.evaluate(() => ({ n: B.items.length, zoom: B.zoom, k: ui.flip && ui.flip.k, sel: !!sel, says: document.querySelector('#toast').textContent }));
  await js(p, () => { sel = null; hist.undo.length = 0; hist.redo.length = 0; B.zoom = 0.4; render(); change(() => { B.items.push(newItem(null)); }, 'Added a page'); window.scrollTo(0, 0); }, 500);
  const b = await p.locator('#board .tile.story').nth(2).boundingBox(), at = [b.x + 20, b.y + 40], a = await now();
  await fingers(2, at); const u = await now(); ok('two fingers tapped on the board undo', u.n === a.n - 1 && u.says === 'Undone', [a, u]); ok('and pick nothing, and leave the size alone', !u.sel && u.zoom === a.zoom, u);
  await fingers(3, at); const r = await now(); ok('three fingers redo', r.n === a.n && r.says === 'Redone', r);
  await fingers(3, at); ok('with nothing left to redo, it says so', (await now()).says === 'Nothing to redo');
  await fingers(2, at, { slide: 60 }); const z = await now(); ok('fingers that slide change the size and undo nothing', z.n === a.n && z.zoom !== a.zoom, z);
  await fingers(2, at, { hold: 700 }); ok('fingers held down a while undo nothing', (await now()).n === a.n);
  await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'pen', bubbles: true }))); await fingers(2, at); ok('a hand that rests while the Pencil is down undoes nothing', (await now()).n === a.n);
  await p.evaluate(() => document.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'pen', bubbles: true }))); await fingers(2, at); ok('once the Pencil lifts, two fingers undo again', (await now()).n === a.n - 1); await fingers(3, at);
  await js(p, () => { sel = null; render(); A['flip-open'](); ui.flip.k = 3; renderFlip(); }, 500); const f = await p.locator('#flip .flipbook').boundingBox(), mid = [f.x + f.width / 2 - 60, f.y + f.height / 2];
  await fingers(2, mid); const g = await now(); ok('two fingers undo in Flip through too, and the page stays put', g.n === a.n - 1 && g.k === 3, g);
  await fingers(3, mid); const h = await now(); ok('and three redo there', h.n === a.n && h.k === 3, h);
  await js(p, () => { closeFlip(); undoStep(); }, 400); await js(p, () => A['send-open'](), 1000); const s0 = (await now()).n; await js(p, () => { const x = document.querySelector('#toast'); x.textContent = ''; }); await fingers(2, [500, 400]); ok('with a panel open over the board, they do nothing', (await now()).n === s0 && (await now()).says === ''); await js(p, () => closeOver(), 400);
}

// ================= Layouts, the key, Off the board, Versions =================
await tap(p, '[data-a="pick-open"]', 600); await check(p, 'Layouts', '#pick', 5); await js(p, () => { layAction('new'); renderPick(); }, 700); await check(p, 'Layouts, with two', '#pick', 8);
await js(p, () => document.querySelector('#pick [data-a="pick-cmp"]').click(), 900); await check(p, 'two layouts side by side', '#pick', 5); await js(p, () => closeOver());
await tap(p, '[data-a="key-toggle"]', 500); await check(p, 'What the signs mean', '#key', 10); await js(p, () => closeOver());
await js(p, () => { const i = B.items.findIndex(x => x.ref), x = B.items[i]; B.bin.unshift({ it: Object.assign({}, x), t: Date.now(), at: i }); B.cut = (B.cut || []).concat(x.ref); B.items.splice(i, 1); sel = null; render(); A['tray-open'](); }, 600);
await check(p, 'Off the board', '#tray', 3); await js(p, () => closeOver());

// ================= Send and Print =================
await tap(p, '[data-a="send-open"]', 1200); await check(p, 'Send', '#send', 4); await js(p, () => closeOver());
await tap(p, '[data-a="print-open"]', 900); for (const [k, n] of [['sheet', 'Contact sheet'], ['cards', 'Pacing cards'], ['wall', 'Wall pages'], ['dummy', 'Dummy']]) { await js(p, k => { printOpts.kind = k; renderPrint(); }, 400, k); await check(p, `Print, ${n}`, '#print', 8); } await js(p, () => closeOver());

// ================= Settings, and More =================
await js(p, () => { ['board', 'look', 'colors', 'sync', 'keys', 'backup', 'restart'].forEach(g => setShut.delete(g)); keysUI.open = true; A['set-open'](); }, 900); await check(p, 'Settings', '#set', 80);
{
  const at = '#set .setgrp[data-g="look"]', B = p.locator(`${at} .morebtn`), rest = p.locator(`${at} .morerest`), tip = () => B.getAttribute('title');
  ok('a longer paragraph shows two sentences and a More button', await B.count() === 1 && await B.textContent() === 'More' && !(await rest.isVisible()) && await tip() === 'Read the rest of this.');
  ok('a finger can find it: the tap area is at least 40 points high', await p.evaluate(at => { const b = document.querySelector(`${at} .morebtn`); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; return [-20, 20].every(d => document.elementFromPoint(x, y + d) === b) && document.elementFromPoint(r.right + 8, y) === b; }, at));
  await B.click(); await W(p); ok('More opens the rest right under it', await rest.isVisible() && await B.textContent() === 'Less' && await B.getAttribute('aria-expanded') === 'true' && await tip() === 'Fold the rest of this away.');
  ok('and the rest sits under the first two sentences', await p.evaluate(at => { const a = document.querySelector(`${at} .morebtn`).getBoundingClientRect(), b = document.querySelector(`${at} .morerest`).getBoundingClientRect(); return b.top >= a.bottom - 4 && b.height > 10; }, at));
  await js(p, () => renderSet(), 400); ok('it stays open when Settings draws again', await rest.isVisible());
  await B.click(); await W(p); ok('Less folds it away', !(await rest.isVisible()) && await B.textContent() === 'More');
}
await js(p, async () => { await SKIN.set({ look: '' }); renderSet(); }, 700); await check(p, 'Settings in CLASSIC', '#set', 90); await js(p, async () => { await SKIN.set({ look: 'g3' }); closeOver(); }, 500);

// ================= Crop, Flip through, Sketch & Edit, Rearrange =================
await js(p, () => { sel = { kind: 'item', id: B.items.find(x => x.pic).id }; barTab = 'art'; render(); }); await tap(p, '#bar [data-a="crop-open"]', 900); await js(p, () => { document.querySelector('#crop .cropguides').open = true; }); await check(p, 'Crop', '#crop', 14); await js(p, () => closeOver());
await tap(p, '[data-a="flip-open"]', 900); await js(p, () => { ui.flip.k = 4; renderFlip(); }); await check(p, 'Flip through', '#flip', 5); await js(p, () => A['flip-close'] && A['flip-close']());
await js(p, () => openEditor(B.items.find(x => x.pic).id), 1200); await check(p, 'Sketch & Edit', '#ed', 40);
for (const t of ['eraser', 'wb', 'box', 'line', 'text', 'balloon', 'sel', 'lasso', 'move']) { await js(p, t => { ed.sel = null; ed.area = null; ed.tool = t; edTools(); }, 150, t); await check(p, `Sketch & Edit, ${t}`, '#ed .edright', 6); }
await js(p, () => { edItem().ed = normEdits([{ id: 'tt0', t: 'text', b: 1, x: 120, y: 320, w: 260, h: 140, v: 'HEY', tl: { k: 'point', x: 90, y: 520 } }, { id: 'tt1', t: 'box', x: 60, y: 700, w: 400, h: 300, w2: 7, s: 7, c: '#3d2b56' }]); ed.tool = 'move'; ed.sel = 'tt0'; edInk(); edTools(); edLayers(); }, 300); await check(p, 'a picked balloon', '#ed .edright', 20);
await js(p, () => { edLay.hide.add('words'); edLay.lock.add('panel'); edLayers(); }); await check(p, 'layers, hidden and locked', '#ed .edright,#ed .edhidden', 20); await js(p, () => { edLay.hide.clear(); edLay.lock.clear(); edLaySave(); edLayers(); });
await js(p, () => { ed.sel = null; ed.sheet = 'keys'; edSheet(); }); await check(p, 'the Keys list', '#ed .edsheet', 1); await js(p, () => { ed.sheet = 'spread'; edSheet(); }); await check(p, 'Make it a spread', '#ed .edsheet', 3); await js(p, () => { ed.sheet = ''; edSheet(); edItem().ed = []; edInk(); edLayers(); });
await tap(p, '#ed [data-a="ed-rr"]', 900); await check(p, 'Rearrange, Clear', '#ed', 20); await tap(p, '#ed [data-a="rr-next"]', 600); await js(p, async () => { for (const [x, y] of [[400, 300], [230, 900]]) await rrTapAt(edItem(), x, y); }, 700); await check(p, 'Rearrange, Pick', '#ed', 20);
ok('Pick has a picked panel to explain', await p.locator('#ed .edopts [title="Let go of panel 1, and leave it where it is."]').count() === 1); await p.context().close();

// ================= a phone, and a device with a key =================
p = await open(PHONE); await check(p, 'the board on a phone', '#hdr,#main,#zoomctl', 20); await js(p, () => openEditor(B.items[1].id), 1000); await js(p, () => { edShut.delete('page'); edBuild(); ed.layersOpen = true; edLayers(); }, 500); await check(p, 'Sketch & Edit on a phone', '#ed', 20); await p.context().close();
p = await open(IPAD, true); await js(p, () => { setShut.delete('sync'); keyChange = { open: true, busy: false, say: '' }; A['set-open'](); }, 900); await check(p, 'Syncing your devices, with a key', '#set .setgrp[data-g="sync"]', 6); await p.context().close();

// ================= the longest ones, word for word =================
const src = fs.readFileSync(new URL('../thumbthumb/app.html', import.meta.url), 'utf8');
for (const t of ['Make a contact sheet, pacing cards, wall pages or a dummy to print.', 'Switch to another order for your pages, or make a new one.', 'Move panels around in three steps, on a copy of this page, while the original stays in the version list.', "Lock a kind of mark so it can't be picked, moved or rubbed out, or hide it while you work on the rest."]) ok(`the words Zach picked: ${t.slice(0, 40)}`, src.includes(t) || src.includes(t.replace(/'/g, "\\'")));
ok('Undo, Redo and the size buttons say what fingers do', ['two-finger tap', 'three-finger tap', 'pinch out with two fingers', 'pinch in with two fingers'].every(t => src.includes(t)));
ok('it read the explanations on every screen', read > 700, read);
ok('no errors on the page', !errs.length, errs);
console.log(fails ? `\n${fails} FAILED` : '\nall passed'); await browser.close(); process.exit(fails ? 1 : 0);
