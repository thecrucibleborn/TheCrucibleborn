// Phase 21, part B, rows 186 to 188: ThumbThumb puts a picture of each page in the private repo after a board syncs, and
// the tracker shows them on its tiles, beside a page's card on a wide screen, and at the top of Home. Visitors never ask
// for them. GitHub is faked and the pages are gray boxes. Makes its own data.
process.env.START_LOOK = '1';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SK = 'crucibleborn-skin', errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const stage = (id, name, icon) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: id !== 'thumbs' });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o), panels = n => Array.from({ length: n }, (_, k) => ({ id: 'n' + k, d: { inks: k < 2 } }));
const iss = (id, n, pgs) => ({ id, n, pages: pgs.length, colors: { story: 'babyblue', match: true }, pg: pgs });
const data = { v: 21, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [],
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib'), stage('bg', 'BG', 'scene')], checklist: [], ptypes: [],
    issues: [iss('i1', 1, [pg('p-1', { d: { thumbs: true }, pn: panels(4), fx: [{ id: 'f', text: 'Eyes', done: false }] }), pg('p-2', { note: 'A note' }), pg('p-3'), pg('p-4')])] }, { id: 'zine', name: 'A zine', label: '', copies: 10, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs')], checklist: [], ptypes: [], issues: [iss('z1', 1, [])] }] };

// ---- a small GitHub: files by path, and what got asked ----
const t0 = await browser.newPage(), box = c => t0.evaluate(c => { const v = document.createElement('canvas'); v.width = 300; v.height = 464; const g = v.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 300, 464); return v.toDataURL('image/jpeg', .8).split(',')[1]; }, c);
const PIC = { a: await box('#888'), b: await box('#ddd') }, repo = new Map(), asked = []; await t0.close();
const item = (n, o) => Object.assign({ id: 'b' + n, ref: 'p-' + n, ref2: null, span: 1, plan: '' }, o);
const board = { v: 1, pid: 'crucibleborn', iid: 'i1', items: [item(1, { pic: 'pica' }), item(2, { pic: 'picb', ed: [{ id: 'e1', t: 'box', x: 100, y: 100, w: 300, h: 300, s: 9, c: '#3d2b56' }] }), item(3, { pic: 'pica' }), item(4)], cut: [], crops: {}, turns: [], links: [], bin: [], fixed: {}, sid: '', kept: [], lays: [], ln: '', lid: 'l1' };
const enc = o => Buffer.from(JSON.stringify(o)).toString('base64');
repo.set('boards/crucibleborn/issue-1.json', enc({ thumbthumb: 1, at: Date.now(), device: 'a test', project: 'crucibleborn', issue: 'i1', n: 1, board, pics: { pica: { ext: 'jpg', name: 'a', page: 1 }, picb: { ext: 'jpg', name: 'b', page: 1 } } }));
repo.set('pictures/pica.jpg', PIC.a); repo.set('pictures/picb.jpg', PIC.b);
let sha = 0; const shas = new Map(), shaOf = k => { if (!shas.has(k)) shas.set(k, 's' + ++sha); return shas.get(k); };
async function gh(r) {
  const q = r.request(), u = new URL(q.url()), m = q.method(), c = /\/thumbthumb\/contents\/(.*)$/.exec(u.pathname), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  if (!c) return json(404, { message: 'Not Found' });
  const f = decodeURIComponent(c[1]); asked.push(m + ' ' + f);
  if (m === 'PUT') { repo.set(f, JSON.parse(q.postData()).content); shas.delete(f); return json(201, { content: { sha: shaOf(f) } }); }
  if (m === 'DELETE') { const had = repo.delete(f); shas.delete(f); return json(had ? 200 : 404, {}); }
  if (repo.has(f)) return /raw/.test(q.headers().accept) ? r.fulfill({ status: 200, contentType: 'application/octet-stream', body: Buffer.from(repo.get(f), 'base64') }) : json(200, { sha: shaOf(f), encoding: 'base64', content: repo.get(f) });
  const kids = [...repo.keys()].filter(k => k.startsWith(f + '/')); return kids.length ? json(200, kids.map(k => ({ name: k.slice(f.length + 1), sha: shaOf(k), type: 'file' }))) : json(404, { message: 'Not Found' });
}
async function device(dev, ls = {}, seed = data) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' }); await ctx.route('https://api.github.com/**', gh); await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('seeded', '1'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, JSON.stringify(seed), Object.assign({ [SK]: JSON.stringify({ look: '', icons: '', fit: 0 }) }, ls)]);
  return { ctx, open: async (hash, ms) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(SITE + hash); await p.waitForTimeout(ms || 1500); return p; } };
}
const W = (p, ms) => p.waitForTimeout(ms || 350), GH = { [KEY + '-github-key']: 'github_pat_fake' }, IPAD = devices['iPad Pro 11 landscape'], PHONE = devices['iPhone 13'], COMP = { viewport: { width: 1440, height: 900 } };
const pages = () => [...repo.keys()].filter(k => k.startsWith('pages/')).map(k => k.replace('pages/crucibleborn/issue-1/', '')).sort(), until = async (p, f, n = 40) => { for (let i = 0; i < n && !f(); i++) await W(p, 500); return f(); };

// ---- ThumbThumb puts them up ----
{
  const { ctx, open } = await device(IPAD, { ...GH, 'thumbthumb-sync': '1' }), tt = await open('thumbthumb/#/p/crucibleborn/i/1');
  await until(tt, () => pages().length >= 6); await W(tt, 1500);
  const one = pages();
  ok('each page with a picture gets two, a small one and a big one', one.length === 6 && ['p-1', 'p-2', 'p-3'].every(id => one.filter(f => f.startsWith(id + '.')).length === 2 && one.some(f => f.startsWith(id + '.') && f.endsWith('-s.jpg'))), one);
  const size = async f => { const b = repo.get('pages/crucibleborn/issue-1/' + f); return tt.evaluate(async b => { const i = new Image(); i.src = 'data:image/jpeg;base64,' + b; await i.decode(); return i.naturalHeight; }, b); };
  ok('1,400 pixels tall for the card and 372 for the tile', await size(one.find(f => f.startsWith('p-1.') && !f.endsWith('-s.jpg'))) === 1400 && await size(one.find(f => /^p-1.*-s\.jpg$/.test(f))) === 372);
  asked.length = 0; await tt.reload(); await W(tt, 4000);
  ok('opening it again puts nothing up', !asked.some(a => /^(PUT|DELETE) pages/.test(a)), asked);
  await tt.evaluate(() => { const t = window.__thumbthumb; t.board.items[1].ed[0].x = 150; t.board.items[2].pic = null; delete t.board.items[2].pic; t.saveNow && t.saveNow(); }); await tt.reload(); await W(tt, 1000);
  await until(tt, () => pages().length === 4 && !pages().some(f => one.includes(f) && f.startsWith('p-2')));
  const two = pages();
  ok('a page that changed goes up again and its old pictures come down, and a page with no picture loses its own', two.length === 4 && two.filter(f => f.startsWith('p-1.')).every(f => one.includes(f)) && two.filter(f => f.startsWith('p-2.')).length === 2 && !two.filter(f => f.startsWith('p-2.')).some(f => one.includes(f)), two);
  await ctx.close();
}

// ---- the tiles ----
{
  const { ctx, open } = await device(IPAD, GH), tr = await open('#/p/crucibleborn/i/1', 2500);
  const tile = k => tr.evaluate(k => { const t = document.querySelectorAll('#main .pages .pg')[k], q = s => t.querySelector(s), r = e => e && e.getBoundingClientRect(), b = r(t), n = r(q('.num')); return { art: !!q('.pgart img'), fill: !!q('.pgfill'), num: q('.num').textContent, corner: n.right > b.right - 14 && n.top < b.top + 12, fx: (q('.fxbadge') || {}).textContent, count: (q('.pncount') || {}).textContent, dots: t.querySelectorAll('.dots i').length, note: !!q('.notedot') }; }, k);
  const a = await tile(0), b = await tile(1), c = await tile(3);
  ok('a tile shows its page, with the number in the corner and the touch-ups, panels and stage dots on top', a.art && !a.fill && a.num === '1' && a.corner && a.fx === '1' && a.count === '2/4' && a.dots === 3, a);
  ok('notes keep their dot, and a page with no picture keeps its plain tile', b.art && b.note && !c.art && c.fill, [b, c]);
  asked.length = 0; await tr.reload(); await W(tr, 1500);
  ok('the pictures are kept here, so the next visit downloads none', (await tile(0)).art && !asked.some(x => /\.jpg$/.test(x)), asked);
  ok('they still show with no connection', await (async () => { await ctx.route('https://api.github.com/**', r => r.abort()); await tr.reload(); await W(tr, 1300); const t = await tile(0); await ctx.unroute('https://api.github.com/**'); await ctx.route('https://api.github.com/**', gh); return t.art; })());

  // ---- Fill, Page art or Both ----
  const sw = () => tr.evaluate(() => [...document.querySelectorAll('[data-a="tshow"]')].map(b => b.textContent + (b.getAttribute('aria-pressed') === 'true' ? '*' : '')).join()), pick = async v => { await tr.locator(`[data-a="tshow"][data-v="${v}"]`).click(); await W(tr, 500); }, mine = () => tr.evaluate(() => window.__cbp.state.settings.tiles);
  ok('the switch sits right above the tiles, on Page art', await sw() === 'Fill,Page art*,Both' && await tr.evaluate(() => { const s = document.querySelector('.tshow').getBoundingClientRect(), t = document.querySelector('.pages').getBoundingClientRect(); return t.top - s.bottom > 0 && t.top - s.bottom < 40; }), await sw());
  await pick('fill'); const f1 = await tile(0);
  ok('Fill puts the plain tiles back', !f1.art && f1.fill && !f1.corner && f1.count === '2/4' && await sw() === 'Fill*,Page art,Both', f1);
  await pick('both'); const b1 = await tile(0), b4 = await tile(3), see = k => tr.evaluate(k => { const f = document.querySelectorAll('.pg')[k].querySelector('.pgfill'); return +getComputedStyle(f).opacity; }, k);
  ok('Both puts the fill over the art, see-through, and leaves a page with no picture alone', b1.art && b1.fill && b1.corner && await see(0) > .3 && await see(0) < .8 && !b4.art && b4.fill && await see(3) === 1, [b1, b4]);
  await tr.reload(); await W(tr, 1500);
  ok('this device remembers it, and nothing about it syncs', await sw() === 'Fill,Page art,Both*' && (await tile(0)).fill && await mine() === true);
  await tr.locator('[data-a="pview"][data-v="list"]').click(); await W(tr, 400); const inPanels = await sw(); await tr.locator('[data-a="pview"][data-v="grid"]').click(); await W(tr, 400);
  ok('Panels has no tiles, so it has no switch', inPanels === '');
  await tr.goto(SITE + '#/settings'); await W(tr, 700); if (await tr.locator('[data-sec="s-features"].closed').count()) { await tr.locator('[data-sec="s-features"] .sechead').click(); await W(tr); }
  const set = tr.locator('[data-a="set-toggle"][data-k="tiles"]'), on = async () => (await set.getAttribute('aria-checked')) === 'true', was = await on(); await set.click(); await W(tr); const off = [await on(), await mine()]; await set.click(); await W(tr);
  await tr.goto(SITE + '#/p/crucibleborn/i/1'); await W(tr, 900);
  ok('Pages on the tiles in Settings turns the art off and on again here', was && !off[0] && off[1] === false && await mine() === true && await sw() === 'Fill,Page art*,Both', [was, off, await sw()]);

  // ---- the card ----
  await tr.locator('#main .pages .pg').first().click(); await W(tr, 700);
  const card = () => tr.evaluate(() => { const p = document.querySelector('#sheet .panel'), r = p.getBoundingClientRect(), a = document.querySelector('.pgpic img'), s = document.querySelector('.pgside'), q = a && a.getBoundingClientRect(), z = s && s.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), wide: p.classList.contains('wide'), tall: q ? Math.round(q.height) : 0, sharp: a ? a.naturalHeight : 0, left: q && z ? q.right <= z.left : false, title: p.querySelector('h3').textContent, over: s ? s.scrollHeight > s.clientHeight : false }; });
  const d = await card();
  ok('on the iPad held sideways the card fills the screen, with the page on the left and the rest on the right', d.wide && d.w > 1100 && d.h > 750 && d.left && d.tall > 600 && d.sharp === 1400, d);
  ok('nothing about the page is missing from the right side', await tr.evaluate(() => ['Stages', 'Panels', 'Touch-ups', 'Notes', 'Page turn'].every(t => document.querySelector('.pgside').textContent.includes(t))));
  await tr.evaluate(() => { window.im = document.querySelector('.pgpic img'); document.querySelector('.pgside').scrollTop = 200; });
  await tr.locator('#sheet [data-a="stage-toggle"]').nth(2).click(); await W(tr, 400);
  ok('checking off a stage leaves the picture alone and keeps your place', await tr.evaluate(() => window.im === document.querySelector('.pgpic img') && Math.abs(document.querySelector('.pgside').scrollTop - 200) < 3 && window.__cbp.state.projects[0].issues[0].pg[0].d.bg === true));
  await tr.locator('#sheet [data-a="sheet-next"]').click(); await W(tr, 700); const e = await card();
  ok('the arrow goes to the next page and back to the top', /Page 2/.test(e.title) && e.wide && e.sharp === 1400 && await tr.evaluate(() => document.querySelector('.pgside').scrollTop === 0 && window.im !== document.querySelector('.pgpic img')), e);
  await tr.locator('#sheet [data-a="sheet-next"]').click(); await W(tr, 500); await tr.locator('#sheet [data-a="sheet-next"]').click(); await W(tr, 500); const n = await card();
  ok('a page with no picture keeps the card it had', /Page 4/.test(n.title) && !n.wide && n.w < 600, n);
  await tr.setViewportSize({ width: 834, height: 1194 }); await W(tr, 400); await tr.locator('#sheet [data-a="sheet-prev"]').click(); await tr.locator('#sheet [data-a="sheet-prev"]').click(); await W(tr, 500);
  ok('held upright the card is one column again', await tr.evaluate(() => document.querySelector('#sheet .panel').getBoundingClientRect().width < 600 && getComputedStyle(document.querySelector('.pgpic')).display === 'none'));
  await tr.keyboard.press('Escape'); await tr.setViewportSize({ width: 1194, height: 834 }); await W(tr, 300);

  // ---- the switches ----
  await tr.goto(SITE + '#/settings'); await W(tr, 700); if (await tr.locator('[data-sec="s-features"].closed').count()) { await tr.locator('[data-sec="s-features"] .sechead').click(); await W(tr); }
  ok('both switches start on', await tr.evaluate(() => ['tiles', 'comic'].every(k => document.querySelector(`[data-a="set-toggle"][data-k="${k}"]`).getAttribute('aria-checked') === 'true') && window.__cbp.state.v === 23));
  const same = await tr.evaluate(async () => { const bad = [], icon = k => document.querySelector(`[data-sec="${k}"] .sectitle svg`).innerHTML, heart = document.createElement('div');
    for (const look of ['', 'a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) { await SKIN.set({ look }); await new Promise(r => setTimeout(r, 500)); const set = ['s-sync', 's-tpl', 's-reset'].map(icon); if (new Set(set).size < 3 || set.some(x => x.length < 60) || set.includes(document.querySelector('.syncheart svg').innerHTML)) bad.push(look || 'CLASSIC'); } await SKIN.set({ look: '' }); return bad; });
  ok('Sync, Cover and insert pages and Start over each have an icon of their own, in every look', !same.length, same);
  await tr.goto(SITE + '#/'); await W(tr, 900);
  const home = p => p.evaluate(() => { const y = s => { const e = document.querySelector('#main ' + s); return e ? Math.round(e.getBoundingClientRect().top) : -1; }, hi = [...document.querySelectorAll('#main h2')].find(h => h.textContent === 'Hi there!').closest('section'); return { comic: y('.pcard.comic'), pic: !!document.querySelector('.cpic img'), hi: Math.round(hi.getBoundingClientRect().top), hih: Math.round(hi.getBoundingClientRect().height), words: hi.textContent.replace(/\s+/g, ' ').trim(), cards: document.querySelectorAll('#main .pcard').length, zine: y('.projects .pcard') }; });
  const h = await home(tr);
  ok('Home opens on the comic with a piece of a page, then the other project, then the greeting on one line', h.pic && h.comic >= 0 && h.comic < h.zine && h.zine < h.hi && h.hih < 90 && h.cards === 2, h);
  await tr.evaluate(() => { document.querySelectorAll('.pcard')[0].click(); }); await W(tr, 500);
  ok('its card opens the comic', (await tr.evaluate(() => location.hash)) === '#/p/crucibleborn');
  await tr.goto(SITE + '#/settings'); await W(tr, 600); for (const k of ['tiles', 'comic']) { await tr.locator(`[data-a="set-toggle"][data-k="${k}"]`).click(); await W(tr); }
  await tr.goto(SITE + '#/'); await W(tr, 600); const old = await home(tr);
  ok("switched off, Home is the one from before, with the same words", old.comic === -1 && !old.pic && old.hi < old.zine && old.words === h.words && old.hih > 100, old);
  await tr.goto(SITE + '#/p/crucibleborn/i/1'); await tr.reload(); await W(tr, 1300);
  ok('and the tiles are plain, after a reload too', !(await tile(0)).art && (await tile(0)).fill && await tr.evaluate(() => window.__cbp.state.settings.tiles === false && window.__cbp.state.settings.comic === false));
  await ctx.close();
}

// ---- the phone, and a visitor ----
{
  const { ctx, open } = await device(PHONE, GH); asked.length = 0; const ph = await open('#/p/crucibleborn/i/1', 2500);
  await ph.locator('#main .pages .pg').first().click(); await W(ph, 700);
  ok('on the phone the tiles show pages and the card keeps its one column, with no big picture downloaded', await ph.evaluate(() => document.querySelectorAll('.pgart img').length === 2 && getComputedStyle(document.querySelector('.pgpic')).display === 'none') && !asked.some(x => /\.jpg$/.test(x) && !/-s\.jpg$/.test(x)), asked);
  ok('a plain tile keeps its number clear of the panel count', await ph.evaluate(async () => { document.querySelector('#sheet [data-a="sheet-close"]').click(); document.querySelector('[data-a="tshow"][data-v="fill"]').click(); await new Promise(r => setTimeout(r, 400)); const t = document.querySelector('.pg'), n = t.querySelector('.num').getBoundingClientRect(), c = t.querySelector('.pncount').getBoundingClientRect(); return n.top >= c.bottom - 1; }));
  ok('the stage dots fit on one row', await ph.evaluate(() => { const t = [...document.querySelectorAll('.pg .dots')][0], y = [...t.children].map(i => Math.round(i.getBoundingClientRect().top)); return new Set(y).size === 1; }));
  await ctx.close();
}
{
  const { ctx, open } = await device(COMP, {}); asked.length = 0; const v = await open('#/p/crucibleborn/i/1', 2000);
  await v.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; localStorage.setItem('crucibleborn-progress-v1-pages', JSON.stringify({ 'crucibleborn:1': { 'p-1': 'x' } })); location.hash = '#/'; }); await W(v, 500); await v.evaluate(() => { location.hash = '#/p/crucibleborn/i/1'; }); await W(v, 700);
  ok('a visitor sees the plain tiles with no switch, and nothing gets asked of the private repo', await v.evaluate(() => document.querySelectorAll('.pg').length === 4 && !document.querySelector('.pgart') && !document.querySelector('.tshow') && document.querySelectorAll('.pgfill').length === 4) && !asked.length, asked);
  await v.locator('#main .pages .pg').first().click(); await W(v, 500);
  ok('and the card and Home they had', await v.evaluate(() => { const w = document.querySelector('#sheet .panel').getBoundingClientRect().width; location.hash = '#/'; return w < 600; }) && (await W(v, 600), await v.evaluate(() => !document.querySelector('.pcard.comic') && !!document.querySelector('.hero'))));
  await ctx.close();
}
ok('no errors on any page', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await browser.close(); process.exit(fails ? 1 : 0);
