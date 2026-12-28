// Phase 18, ThumbThumb's bigger changes: a first screen that says what's going on and how to bring your boards over (row 167),
// Rearrange picking the one panel you tap, with thin gutters or a balloon across one (row 171), and tails on balloons (row
// 175). Makes its own data, its own pages and its own GitHub.
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', TOKEN = 'github_pat_' + 'S'.repeat(70), errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const W = (p, ms) => p.waitForTimeout(ms || 250);
const until = async (p, fn, ms) => { for (let t = 0; t < (ms || 12000); t += 150) { if (await fn()) return true; await W(p, 150); } return false; };
const IPAD = { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 }, PHONE = { ...devices['iPhone 13'], deviceScaleFactor: 1 };
const stage = (id, name, icon) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: false });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 23, updatedAt: Date.now() - 3600e3, settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [], lastBackup: 0,
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs')], issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: ['g1', 'g2', 'g3', 'g4'].map(pg) }] }] };

// ---- a small GitHub: the tracker's copy for everybody, and the private repo for a key that works ----
function hub() {
  const files = new Map(), h = { files, off: false, slow: 0, bad: false, put: (k, o) => files.set(k, { b: Buffer.from(JSON.stringify(o)), sha: 's' + files.size }) };
  h.put('progress.json', data);
  h.raw = async r => { if (h.slow) await new Promise(q => setTimeout(q, h.slow)); return h.off ? r.abort() : /progress\.json/.test(r.request().url()) ? r.fulfill({ status: 200, body: files.get('progress.json').b }) : r.fulfill({ status: 404, body: '' }); };
  h.api = async r => {
    if (h.off) return r.abort();
    const q = r.request(), u = new URL(q.url()), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) }), c = /\/contents\/(.*)$/.exec(decodeURIComponent(u.pathname));
    if (h.bad) return json(401, { message: 'Bad credentials' });
    if (!c) return json(200, { private: true, permissions: { push: true } });
    if (q.method() === 'PUT') { files.set(c[1], { b: Buffer.from(JSON.parse(q.postData()).content, 'base64'), sha: 's' + files.size + Date.now() }); return json(200, { content: { sha: files.get(c[1]).sha } }); }
    const f = files.get(c[1]);
    return !f ? json(404, { message: 'Not Found' }) : /raw/.test(q.headers().accept || '') ? r.fulfill({ status: 200, body: f.b }) : json(200, { sha: f.sha, encoding: 'base64', content: f.b.toString('base64') });
  };
  return h;
}
async function device(dev, h, { local, home, key, fold } = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', h.api); await ctx.route('https://raw.githubusercontent.com/**', h.raw);
  if (home) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  await ctx.addInitScript(([k, d, key, fold]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); localStorage.setItem('thumbthumb-key', '0'); if (d) localStorage.setItem(k, d); if (key) localStorage.setItem(k + '-github-key', key); if (fold) localStorage.setItem('thumbthumb-setfold', fold); }, [KEY, local ? JSON.stringify(data) : '', key || '', fold || '']);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message)); page.on('dialog', d => d.accept());
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  return { ctx, page, open: async ms => { await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, ms || 900); } };
}
const words = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }, sel);
const tiles = p => p.locator('#board .tile.story').count();
const toastText = p => p.evaluate(() => { const t = document.querySelector('#toast'); return t && t.classList.contains('show') ? t.textContent : ''; });
const keyBox = p => p.evaluate(() => { const i = document.querySelector('#set form[data-form="ghkey"] input'), s = document.querySelector('#set'), r = i && i.getBoundingClientRect(), b = s && s.getBoundingClientRect(); return !!r && document.activeElement === i && r.top >= b.top && r.bottom <= b.bottom && r.height > 20; });
const LINE = 'Already use ThumbThumb on another device? Paste your GitHub key in Settings to bring your boards here.';

// ================= row 167: the first screen =================
{
  const h = hub(); h.slow = 1500;
  const { ctx, page, open } = await device(IPAD, h, { fold: '["sync"]' }); await open(500);
  ok('a new device says it is getting your pages', /Getting your pages from GitHub/.test(await words(page, '.card.first')), await words(page, '.card.first'));
  ok('then the board comes in by itself', await until(page, async () => await tiles(page) === 4));
  ok('the card for page art has the line about your key', (await words(page, '.card.hello')).endsWith(LINE), await words(page, '.card.hello'));
  await page.locator('.hello [data-a="key-go"]').click(); await W(page, 500);
  ok('its words open Settings with the pointer in the box for the key, even with that group folded shut', await keyBox(page));
  // The board this device should get: page 2 is off the board, and page 1 has a balloon.
  const board = await page.evaluate(() => { const b = JSON.parse(JSON.stringify(window.__thumbthumb.board)); b.items[0].ed = [{ id: 'x1', t: 'text', b: 1, x: 100, y: 100, w: 300, h: 180, v: 'Hello', tl: { k: 'wave', x: 300, y: 500, u: 200, v: 400 } }]; b.cut = [b.items[1].ref]; b.items.splice(1, 1); return b; });
  h.put('boards/crucibleborn/issue-1.json', { thumbthumb: 1, at: Date.now() - 60000, device: 'the iPad', project: 'crucibleborn', issue: 'iss1', n: 1, board, pics: {} });
  h.bad = true; await page.locator('#set form[data-form="ghkey"] input').fill(TOKEN); await page.keyboard.press('Enter'); await W(page, 700);
  ok("a key GitHub turns down doesn't turn sync on", await page.evaluate(() => localStorage.getItem('thumbthumb-sync')) !== '1' && /turned the key down/.test(await words(page, '#set .synccheck')), await words(page, '#set .synccheck'));
  h.bad = false; await page.evaluate(k => localStorage.removeItem(k + '-github-key'), KEY); await page.reload(); await until(page, async () => await tiles(page) === 4);
  await page.locator('.hello [data-a="key-go"]').click(); await W(page, 500); await page.locator('#set form[data-form="ghkey"] input').fill(TOKEN); await page.keyboard.press('Enter');
  ok('a key that works turns sync on, and your board comes in', await until(page, async () => await tiles(page) === 3) && await page.locator('#set [data-a="sync-toggle"]').getAttribute('aria-checked') === 'true', [await tiles(page), await words(page, '#set .synccheck')]);
  ok('and says so', /can read and save to the thumbthumb repo, and this device syncs now/.test(await words(page, '#set .synccheck')), await words(page, '#set .synccheck'));
  ok('the balloon it brought still has its tail', JSON.stringify(await page.evaluate(() => window.__thumbthumb.board.items[0].ed[0].tl)) === '{"k":"wave","x":300,"y":500,"u":200,"v":400}', await page.evaluate(() => window.__thumbthumb.board.items[0].ed));
  ok('the line about the key is gone', await page.locator('.keyline').count() === 0);
  await ctx.close();
}
{
  const h = hub(); h.off = true;
  const { ctx, page, open } = await device(IPAD, h); await open();
  ok('with no internet it says what to do, in three steps', await page.locator('.first .steps li').count() === 3 && /Check that this iPad is online, then tap Try again/.test(await words(page, '.card.first')) && /set its page count on the Print run tab/.test(await words(page, '.card.first')), await words(page, '.card.first'));
  ok('and the line about the key is there too', (await words(page, '.card.first')).endsWith(LINE));
  await page.locator('.first [data-a="key-go"]').click(); await W(page, 500);
  ok('its words open Settings there too, with only the key and sync in it', await keyBox(page) && await page.locator('#set .setgrp').count() === 1);
  h.off = false; await page.locator('#set form[data-form="ghkey"] input').fill(TOKEN); await page.keyboard.press('Enter');
  ok('a key saved there brings the pages in and turns sync on', await until(page, async () => await tiles(page) === 4) && await until(page, async () => await page.locator('#set [data-a="sync-toggle"]').getAttribute('aria-checked') === 'true'));
  await ctx.close();
}
{
  const h = hub(); h.off = true;
  const { ctx, page, open } = await device(PHONE, h, { home: true }); await open();
  ok("a Home Screen app doesn't send you to the tracker, since it can't get the pages that way", await page.locator('.first .steps').count() === 0 && await page.locator('.first a').count() === 0 && /Check that this iPhone is online/.test(await words(page, '.card.first')), await words(page, '.card.first'));
  h.off = false; await page.locator('.first [data-a="first-again"]').click();
  ok('Try again gets the pages', await until(page, async () => await tiles(page) === 4));
  await ctx.close();
}
{
  const h = hub(); h.slow = 11000;
  const { ctx, page, open } = await device(IPAD, h); await open(8000);
  const at8 = await words(page, '.card.first'); await W(page, 1700);
  ok('when GitHub takes too long, the steps come up', /Getting your pages/.test(at8) && await page.locator('.first .steps li').count() === 3, at8);
  ok('and the board still comes in when it answers', await until(page, async () => await tiles(page) === 4));
  await ctx.close();
}
{
  const { ctx, page, open } = await device(IPAD, hub(), { local: true, key: TOKEN }); await open();
  ok('a device with a key never sees the line', await page.locator('.card.hello').count() === 1 && await page.locator('.keyline').count() === 0);
  await ctx.close();
}

// ================= a page to work on =================
const { ctx, page, open } = await device(IPAD, hub(), { local: true }); await open();
const item = k => page.evaluate(k => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[k])), k || 0);
const rr = () => page.evaluate(() => { const r = window.__thumbthumb.ed.rr; return r ? JSON.parse(JSON.stringify(r)) : null; });
const at = (x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
const tap = async (x, y) => { const q = await at(x, y); await page.mouse.click(q.x, q.y); await W(page, 150); };
async function drag(pts, steps = 10) { const q = []; for (const p of pts) q.push(await at(...p)); await page.mouse.move(q[0].x, q[0].y); await page.mouse.down(); for (const p of q.slice(1)) await page.mouse.move(p.x, p.y, { steps }); await page.mouse.up(); await W(page, 200); }
const idle = async () => { await until(page, async () => { const r = await rr(); return !r || !r.busy; }); await W(page, 80); };
const near = (a, b, d) => Math.abs(a - b) <= d;
const box = p => { const x = p.filter((v, i) => i % 2 === 0), y = p.filter((v, i) => i % 2); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
const is = (p, want, d = 9) => !!p && box(p).every((v, i) => near(v, want[i], d));
async function art(k, draw) {
  await page.evaluate(async ([k, src]) => {
    const c = document.createElement('canvas'); c.width = 1000; c.height = 1547; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 1000, 1547); g.strokeStyle = '#111'; g.fillStyle = '#111'; g.lineWidth = 3; new Function('g', src)(g);
    await storePicBlob('made-' + k, await new Promise(r => c.toBlob(r, 'image/png')), 'made.png', 1); B.items[k].pic = 'made-' + k; save(); render();
  }, [k, draw]); await W(page, 500);
}
const edit = async k => { await page.evaluate(k => openEditor(B.items[k].id), k); await W(page, 800); };

// ================= row 171: one tap, one panel =================
// Two rows with gutters 7 units wide, like hers, and a third row with a slanted one. One balloon crosses the gutter in the
// top row, and one hangs over from the top row into the second. Dots fill two panels, the way a screentone does.
await art(0, `const R = (x, y, X, Y) => g.strokeRect(x, y, X - x, Y - y), dots = (x, y, X, Y) => { for (let j = y + 6; j < Y - 4; j += 7) for (let i = x + 6; i < X - 4; i += 7) g.fillRect(i, j, 3, 3); };
  R(17, 50, 528, 408); R(535, 50, 984, 408); R(17, 419, 334, 1017); R(341, 419, 659, 1017); R(666, 419, 984, 1017); dots(17, 419, 334, 1017); dots(535, 50, 984, 408);
  const P = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke(); }; P([[17, 1028], [480, 1028], [340, 1497], [17, 1497]]); P([[488, 1028], [984, 1028], [984, 1497], [348, 1497]]);
  const B = (x, y, w, h) => { g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = '#111'; }; B(530, 120, 120, 60); B(840, 400, 90, 55);`);
await edit(0); await page.locator('#ed [data-a="ed-rr"]').click(); await W(page, 500); await page.locator('#ed [data-a="rr-next"]').click(); await W(page, 300);
await tap(150, 300); await idle();
let r = await rr();
ok('a tap picks the one panel, with a gutter thinner than a pen stroke', r.picks.length === 1 && is(r.picks[0].poly, [17, 50, 531, 412]), r.picks.map(q => box(q.poly)));
ok('a note under its name says a balloon crosses its edge', /^1Panel 1Something crosses this panel's edge, like a balloon, so only the part on its side came along\. To leave it behind, go back to Clear and white it out\.$/.test(await words(page, '.rrlist li')), await words(page, '.rrlist li'));
ok('and nothing pops up at the bottom', await toastText(page) === '' || /Made Rearranged/.test(await toastText(page)), await toastText(page));
await tap(900, 700); await idle(); await tap(150, 700); await idle(); r = await rr();
ok('the panel under a balloon that hangs into it is one panel too', is(r.picks[1].poly, [666, 415, 984, 1017]) && r.picks[1].cross, r.picks.map(q => box(q.poly)));
ok('a panel nothing crosses gets no note', is(r.picks[2].poly, [17, 419, 334, 1017]) && !r.picks[2].cross && await page.locator('.rrlist li p').count() === 2, r.picks.map(q => [box(q.poly), q.cross]));
await tap(150, 1300); await idle(); await tap(800, 1300); await idle(); r = await rr();
ok('a slanted gutter works', is(r.picks[3].poly, [17, 1028, 480, 1497]) && is(r.picks[4].poly, [348, 1028, 984, 1497]) && !r.picks[3].cross && !r.picks[4].cross, r.picks.map(q => box(q.poly)));
await tap(337, 800); await idle();
ok("a tap in a gutter still says it isn't inside a border", (await rr()).picks.length === 5 && /isn't inside a closed border/.test(await toastText(page)), await toastText(page));
await page.locator('#ed [data-a="rr-tool"][data-v="sel"]').click(); await drag([[60, 100], [300, 380]]); r = await rr();
ok('a box inside a picked panel takes its place, with the same number and color', r.picks.length === 5 && r.picks[0].n === 1 && r.picks[0].c === '#ff4fa3' && is(r.picks[0].poly, [60, 100, 300, 380], 4) && !r.picks[0].cross, r.picks.map(q => box(q.poly)));
ok('and its note goes', await page.locator('.rrlist li').first().locator('p').count() === 0);
await page.locator('#ed [data-a="rr-back"]').click(); await W(page, 300); await page.locator('#ed [data-a="rr-tool"][data-v="wr"]').click(); await drag([[735, 335], [945, 470]]);
await page.locator('#ed [data-a="rr-next"]').click(); await W(page, 150); await idle(); r = await rr();
ok('after whiting out the balloon in Clear, some of the border too, the panel stays picked and its note goes', r.picks.length === 5 && is(r.picks[1].poly, [666, 419, 984, 1017]) && !r.picks[1].cross && await page.locator('.rrlist li p').count() === 0, r.picks.map(q => [box(q.poly), q.cross]));
ok('the box she drew stays the way it was', is(r.picks[0].poly, [60, 100, 300, 380], 4));
await page.locator('#ed [data-a="rr-next"]').click(); await W(page, 200); await idle();
ok('Next cuts all five out', (await rr()).step === 'move' && (await rr()).pieces.length === 5, (await rr()).pieces);
await page.locator('#ed [data-a="rr-done"]').click(); await W(page, 200); await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 300);
// Page 2: a border drawn by hand with small gaps in it, and somebody drawn on the open page.
await art(1, `g.lineWidth = 4; const L = (x, y, X, Y) => { const n = Math.hypot(X - x, Y - y) / 60 | 0; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n - 5 / Math.hypot(X - x, Y - y); g.beginPath(); g.moveTo(x + (X - x) * a, y + (Y - y) * a); g.lineTo(x + (X - x) * b, y + (Y - y) * b); g.stroke(); } };
  L(80, 80, 900, 80); L(900, 80, 900, 600); L(900, 600, 80, 600); L(80, 600, 80, 80); g.beginPath(); g.arc(300, 340, 90, 0, 7); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.arc(500, 900, 70, 0, 7); g.moveTo(500, 970); g.lineTo(500, 1250); g.lineTo(380, 1450); g.moveTo(500, 1250); g.lineTo(640, 1450); g.moveTo(330, 1060); g.lineTo(680, 1040); g.stroke();`);
await edit(1); await page.locator('#ed [data-a="ed-rr"]').click(); await W(page, 500); await page.locator('#ed [data-a="rr-next"]').click(); await W(page, 300);
await tap(700, 300); await idle(); r = await rr();
ok('a border drawn by hand with small gaps still counts as closed', r.picks.length === 1 && is(r.picks[0].poly, [78, 78, 902, 602], 12), r.picks.map(q => box(q.poly)));
await tap(500, 1100); await idle();
ok("somebody drawn on the open page isn't a panel", (await rr()).picks.length === 1 && /isn't inside a closed border/.test(await toastText(page)), (await rr()).picks.map(q => box(q.poly)));
await page.locator('#ed [data-a="rr-done"]').click(); await W(page, 300); await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 300);

// ================= row 175: tails =================
const marks = async k => (await item(k)).ed || [], mark = async () => page.evaluate(() => { const e = window.__thumbthumb.ed, it = window.__thumbthumb.board.items.find(i => i.id === e.id); return JSON.parse(JSON.stringify((it.ed || []).find(m => m.id === e.sel) || null)); });
const tool = async t => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 120); }, tail = async v => { await page.locator(`#ed .tails [data-v="${v}"]`).click(); await W(page, 120); };
const dots = () => page.evaluate(() => [...document.querySelectorAll('#ed .edink > circle')].map(c => ({ c: c.getAttribute('fill'), x: +c.getAttribute('cx'), y: +c.getAttribute('cy') })));
const dot = async c => (await dots()).find(d => d.c === c), done = async () => { const b = page.locator('#ed [data-a="ed-words-done"]'); if (await b.count()) await b.click(); await W(page, 120); };
// What's on the page, the way a print or a send draws it. A spot reads white, or dark where there's a line.
const seen = (k, spots) => page.evaluate(async ([k, spots]) => { const c = document.createElement('canvas'); c.width = 1000; c.height = 1547; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#9ad'; g.fillRect(0, 0, 1000, 1547); await window.__thumbthumb.drawPageInto(g, window.__thumbthumb.board.items[k], 'all'); return spots.map(([x, y]) => { const d = g.getImageData(Math.round(x), Math.round(y), 1, 1).data; return d[0] > 240 && d[1] > 240 ? 'white' : d[0] < 110 && d[1] < 90 ? 'dark' : 'paper'; }); }, [k, spots]);
await edit(2); await tool('balloon');
ok('the balloon tool has four kinds of tail to pick from, starting with a point', (await page.locator('#ed .tails button').allTextContents()).join('|') === 'No tail|Point|Wavy|Circles' && await page.locator('#ed .tails .on').textContent() === 'Point');
await drag([[200, 200], [520, 400]]);
let m = await mark();
ok('a new balloon comes with a tail that points down', m && m.b === 1 && m.tl && m.tl.k === 'point' && near(m.tl.y, 500, 4) && m.tl.x > 260 && m.tl.x < 400, m);
const clear = await page.evaluate(() => { const w = document.querySelector('#ed .edwords').getBoundingClientRect(), e = window.__thumbthumb.ed, s = e.els.stage.getBoundingClientRect(); return w.top - (s.top + e.view.ty + 500 * e.view.z); });
ok("the words box opens under the tail, so it doesn't cover it", clear > 0, clear);
await page.locator('#ed .edwtext').fill('Hey'); await done();
ok('the balloon and its tail are one outline', await page.evaluate(() => { const p = document.querySelectorAll('#ed .edink g path'); return p.length === 1 && /A160 100 0 1 0/.test(p[0].getAttribute('d')) && document.querySelectorAll('#ed .edink ellipse').length === 0; }));
ok('there is no line where the tail leaves the balloon, on a canvas too', JSON.stringify(await seen(2, [[338, 400], [338, 430], [250, 385]])) === '["white","white","dark"]' || (await seen(2, [[338, 400], [338, 430]])).join() === 'white,white', await seen(2, [[338, 400], [338, 430], [250, 385]]));
let d = await dot('#ffe55c'); await drag([[d.x, d.y], [700, 800]]); m = await mark();
ok('dragging the yellow dot aims it', near(m.tl.x, 700, 3) && near(m.tl.y, 800, 3) && near(m.x, 200, 2), m);
await page.locator('#ed [data-a="ed-undo"]').first().click(); await W(page, 120); ok('one Undo takes the whole drag back', near((await marks(2))[0].tl.y, 500, 4)); await page.locator('#ed [data-a="ed-redo"]').first().click(); await W(page, 120);
await tap(360, 300); await done(); d = await dot('#fff'); await drag([[d.x, d.y], [420, 700]]); m = await mark();
ok('dragging the white one bends it', near(m.tl.u, 420, 3) && near(m.tl.v, 700, 3) && near(m.tl.x, 700, 3), m);
d = await dot('#fff'); ok('and the bend goes through that spot', near(d.x, 420, 4) && near(d.y, 700, 4), d);
await drag([[360, 300], [460, 260]]); let n = await mark();
ok('moving the balloon leaves the tip where it was', near(n.x, 300, 3) && near(n.y, 160, 3) && n.tl.x === m.tl.x && n.tl.y === m.tl.y && n.tl.u !== m.tl.u, [m, n]);
d = (await dots()).filter(q => q.c === '#ff4fa3').sort((a, b) => b.x - a.x)[0]; await drag([[d.x, d.y], [680, 420]]); m = await mark();
ok('so does sizing it', near(m.x + m.w, 680, 3) && m.tl.x === n.tl.x && m.tl.y === n.tl.y, m);
{ const L = await page.evaluate(() => { const c = [...document.querySelectorAll('#ed .edink > circle')], y = c.find(q => q.getAttribute('fill') === '#ffe55c'); return [+y.getAttribute('cx'), +y.getAttribute('cy')]; }), b = [m.x + m.w / 2, m.y + m.h / 2]; d = await dot('#fff'); await drag([[d.x, d.y], [(L[0] + b[0]) / 2 + 30, (L[1] + b[1]) / 2 + 62]]); }
m = await mark();
ok('bent close to straight, it goes straight', m.tl.u === undefined && m.tl.v === undefined, m.tl);
await tool('move'); await tap(900, 1400); await tap(m.tl.x - 14, m.tl.y - 22);
ok('tapping the tail picks the balloon', (await mark() || {}).id === m.id && /Yellow aims its tail, and white bends it\./.test(await words(page, '#ed .edhint')), await words(page, '#ed .edhint'));
await page.locator('#ed [data-a="ed-dup"]').first().click(); await W(page, 200); n = await mark();
ok('a copy brings its whole tail', n.id !== m.id && near(n.tl.x - m.tl.x, n.x - m.x, 0.3) && near(n.tl.y - m.tl.y, n.y - m.y, 0.3), [m, n]);
await page.locator('#ed [data-a="ed-del"]').first().click(); await W(page, 150);
await tool('sel'); await drag([[270, 130], [720, 460]]); await drag([[480, 300], [420, 340]]); n = (await marks(2)).find(q => q.id === m.id);
ok('Box select moves the balloon with its whole tail', near(n.x - m.x, -60, 3) && near(n.tl.x - m.tl.x, -60, 3) && near(n.tl.y - m.tl.y, 40, 3), [m, n]);
await page.keyboard.press('Escape'); await tool('balloon'); await tap(n.x + n.w / 2, n.y + n.h / 2); await done();
await tail('wave'); const wavy = await page.evaluate(() => document.querySelector('#ed .edink g path').getAttribute('d')); m = await mark();
ok('Wavy ripples to the same tip', m.tl.k === 'wave' && m.tl.x === n.tl.x && wavy.split('L').length > 60, m.tl);
await tail('dots'); const trail = await page.evaluate(() => [...document.querySelectorAll('#ed .edink g circle')].map(c => +c.getAttribute('r'))); m = await mark();
ok('Circles is a trail that gets smaller, with a plain oval', m.tl.k === 'dots' && trail.length > 2 && trail.every((r, i) => !i || r < trail[i - 1]) && await page.locator('#ed .edink g ellipse').count() === 1, trail);
await page.locator('#ed [data-a="ed-twhite"]').click(); await W(page, 150);
ok('with no white behind the words there is no tail, and nothing to pick', await page.locator('#ed .edink g circle').count() === 0 && await page.locator('#ed .tails').count() === 0 && !(await dot('#ffe55c')));
await page.locator('#ed [data-a="ed-twhite"]').click(); await W(page, 150); ok('it comes back with the white', await page.locator('#ed .edink g circle').count() === trail.length);
await tail(''); m = await mark(); ok('No tail leaves the oval', m.tl === undefined && !(await dot('#ffe55c')), m);
await page.keyboard.press('Escape'); await drag([[600, 1330], [900, 1500]]); await done(); m = await mark();
ok('and the next balloon starts the way you left the last one', m && m.tl === undefined, m);
await tail('point'); m = await mark(); ok('at the bottom of the page, a new tail points up', m.tl.y < m.y, m);
await tool('text'); ok('a text box has no tails', await page.locator('#ed .tails').count() === 0);
await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 700); await page.reload(); await W(page, 1000);
ok('tails last through a reload', JSON.stringify((await marks(2)).find(q => q.id === m.id).tl) === JSON.stringify(m.tl), await marks(2));
await edit(2); await tool('balloon'); ok('and the kind you left picked is still picked', await page.locator('#ed .tails .on').textContent() === 'Point');
await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 300);

// ================= the eraser on a tail =================
await page.evaluate(() => { const t = window.__thumbthumb; t.board.items[3].ed = [{ id: 'q1', t: 'text', b: 1, x: 100, y: 100, w: 400, h: 240, v: '', tl: { k: 'point', x: 300, y: 1000 } }, { id: 'q2', t: 'text', b: 1, x: 600, y: 900, w: 300, h: 180, v: 'Plain' }, { id: 'q3', t: 'text', b: 0, x: 600, y: 1200, w: 300, h: 180, v: 'Box', tl: { k: 'point', x: 1, y: 1 } }, { id: 'q4', t: 'text', b: 1, x: 600, y: 300, w: 200, h: 120, v: '', tl: { k: 'star', x: 1, y: 1 } }]; t.saveNow(); }); await W(page, 300); await page.reload(); await W(page, 1000);
let l = await marks(3);
ok('a balloon with no tail stays plain, and a box or a kind nobody knows gets none', !!l[0].tl && !l[1].tl && !l[2].tl && !l[3].tl, l);
await edit(3); await tool('eraser');
ok('the tail is there', (await seen(3, [[300, 500], [300, 800]])).join() === 'white,white', await seen(3, [[300, 500], [300, 800]]));
await drag([[250, 600], [350, 600]]); l = await marks(3);
ok('the eraser carves a gap in it', l[0].er && l[0].er.length === 1 && (await seen(3, [[300, 600], [300, 500], [300, 720], [300, 220]])).join() === 'paper,white,white,white', [l[0].er, await seen(3, [[300, 600], [300, 500], [300, 720], [300, 220]])]);
await tool('move'); await tap(300, 220); await done(); d = await dot('#ffe55c'); await drag([[d.x, d.y], [900, 600]]); m = await mark();
const mid = m.er[0].p, gx = (mid[0] + mid[mid.length - 2]) / 2, gy = (mid[1] + mid[mid.length - 1]) / 2, t = ((gx - 300) * 600 + (gy - 220) * 380) / (600 * 600 + 380 * 380);
ok('aiming the tail somewhere else takes the gap along', near(t, 380 / 780, 0.04) && near(gx, 300 + 600 * t, 6) && near(gy, 220 + 380 * t, 6), [gx, gy, t]);
ok('and it shows there', (await seen(3, [[gx, gy]])).join() === 'paper', await seen(3, [[gx, gy]]));
// The page as SVG in Sketch & Edit and the page as a print or a send draws it have to match.
const off = await page.evaluate(async () => {
  const t = window.__thumbthumb, it = t.board.items[3]; it.ed = [{ id: 'w1', t: 'text', b: 1, x: 80, y: 120, w: 320, h: 200, v: '', tl: { k: 'point', x: 500, y: 620, u: 200, v: 560 } }, { id: 'w2', t: 'text', b: 1, x: 560, y: 100, w: 300, h: 180, v: '', tl: { k: 'wave', x: 900, y: 760, u: 640, v: 560 } }, { id: 'w3', t: 'text', b: 1, x: 100, y: 900, w: 300, h: 200, v: '', tl: { k: 'dots', x: 800, y: 1300 } }]; t.ed.sel = null; t.edInk();
  const svg = document.querySelector('#ed .edink').cloneNode(true); svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const im = new Image(); await new Promise(r => { im.onload = r; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.outerHTML); });
  const px = async f => { const c = document.createElement('canvas'); c.width = 1000; c.height = 1547; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#9ad'; g.fillRect(0, 0, 1000, 1547); await f(g); return g.getImageData(0, 0, 1000, 1547).data; };
  const a = await px(g => g.drawImage(im, 0, 0, 1000, 1547)), b = await px(g => t.drawPageInto(g, it, 'all')); let n = 0, ink = 0; for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) > 90) n++; if (b[i] < 110) ink++; } return { n, ink };
});
ok('every kind looks the same in Sketch & Edit and on a print or a send', off.ink > 3000 && off.n < off.ink * 0.02, off);
await ctx.close();
{
  const { ctx, page, open } = await device(PHONE, hub(), { local: true }); await open();
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page); await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150); await page.locator('#bar [data-a="draw"]').click(); await W(page, 700); await page.locator('#ed [data-a="ed-tool"][data-v="balloon"]').click(); await W(page, 200);
  const fit = await page.evaluate(() => [...document.querySelectorAll('#ed .tails button')].map(b => { const r = b.getBoundingClientRect(); return r.height >= 28 && r.left >= 0 && r.right <= innerWidth && b.scrollWidth <= b.clientWidth + 1; }));
  ok('the kinds of tail fit on a phone', fit.length === 4 && fit.every(Boolean), fit);
  await ctx.close();
}
ok('no errors along the way', errs.length === 0, errs);
await browser.close();
process.exit(fails ? 1 : 0);
