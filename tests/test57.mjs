// Round six, phase 5D: the Tracker & Notes tab. It shows the page's stages and touch-ups from the tracker, and its
// notes go both ways: through this browser's storage when both apps share a browser, and through GitHub when each is
// its own Home Screen app. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const DIST = new URL('../dist/', import.meta.url).pathname;
const KEY = 'crucibleborn-progress-v1', NOTES = 'thumbthumb-notes', TOKEN = 'github_pat_' + 'N'.repeat(70);
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o || {});
const data = { v: 21, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false), stage('pencils', 'Pencils', 'pencil', '#8fd6ff', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1), i === 1 ? { d: { thumbs: 1 }, note: 'Check the hands', fx: [{ id: 'f1', text: 'eye highlights', done: false, pl: null }, { id: 'f2', text: 'robe sigils', done: true, pl: null }] } : null)) }] }],
  log: [], lastBackup: 0 };
// One pretend GitHub for both apps: the tracker's progress.json and the thumbthumb repo's sends/pending.json.
const store = { progress: JSON.stringify(data), progSha: 'p1', pending: null, pendSha: null, n: 0, puts: [] };
async function gh(r) {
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
async function context(o) {
  const ctx = await browser.newContext({ ...(o.dev || devices['iPad Pro 11 landscape']), serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', o.gh ? gh : r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.route(/^http:\/\/localhost:8765\/progress\//, r => { const rest = new URL(r.request().url()).pathname.replace(/^\/progress\/?/, ''); return r.fulfill({ path: DIST + (rest || 'index.html') }); });
  if (o.standalone) await ctx.addInitScript(() => Object.defineProperty(navigator, 'standalone', { get: () => true }));
  // Seeds this browser's storage once, from a plain page, so a second tab of the same browser doesn't wipe it.
  const p0 = await ctx.newPage();
  await p0.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await p0.evaluate(([k, s, tok, o]) => { localStorage.clear(); if (o.tracker) localStorage.setItem(k, s); if (o.key) localStorage.setItem(k + '-github-key', tok); }, [KEY, JSON.stringify(data), TOKEN, o]);
  await p0.close();
  return ctx;
}
async function open(ctx, path, ms) {
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  await page.goto(SITE + path); await page.waitForTimeout(ms || 1200);
  return page;
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const until = async (page, fn, ms) => { for (let t = 0; t < (ms || 15000); t += 250) { if (await fn()) return true; await W(page, 250); } return false; };
const pick = async (page, k) => { await page.locator(`#board .tile.story[data-k="${k}"]`).click(); await W(page, 250); };
const notesTab = async page => { await page.locator('#bar [data-a="bartab"][data-v="notes"]').click(); await W(page, 250); };
const box = page => page.evaluate(k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }, NOTES);
const entry = async (page, id) => { const b = await box(page); return (b && b.notes && b.notes['crucibleborn:iss1'] && b.notes['crucibleborn:iss1'][id]) || null; };
const say = page => page.locator('#bar .tnsay').first().textContent();
const tnote = (page, id) => page.evaluate(i => window.__cbp.state.projects[0].issues[0].pg.find(p => p.id === i).note, id);

// ================= both apps in one browser, on the iPad held sideways =================
{
  const ctx = await context({ tracker: true });
  const tt = await open(ctx, 'thumbthumb/#/p/crucibleborn/i/1');
  await pick(tt, 1);
  const tab = tt.locator('#bar [data-a="bartab"][data-v="notes"]');
  ok('the bar has a Tracker & Notes tab that explains itself', (await tab.locator('.tlong').textContent()) === 'Tracker & Notes' && await tab.locator('.tlong').isVisible() && /progress in the tracker, and read or write its notes/.test(await tab.getAttribute('title')));
  await notesTab(tt);
  const head = await tt.evaluate(() => ({ n: document.querySelectorAll('#bar .tnote').length, heads: document.querySelectorAll('#bar .tnhead').length, top: document.querySelector('#bar .barhead small').textContent }));
  ok("one page, with the bar's top line naming its tracker page and how far along it is", head.n === 1 && head.heads === 0 && /tracker page 2 · 50% done/.test(head.top), head);
  const st = await tt.evaluate(() => [...document.querySelectorAll('#bar .tsbar')].map(a => ({ t: a.querySelector('.tbl span').textContent, n: a.querySelector('.tbl small').textContent, w: a.querySelector('.pbar i').style.width, tip: a.title })));
  ok('each stage has its own bar, with words of its own', st.length === 2 && st[0].t === 'Thumbnails' && st[0].n === '100%' && st[0].w === '100%' && st[0].tip === 'This stage is done, and tapping it opens the page in the tracker.' && st[1].w === '0%' && st[1].tip === "This stage hasn't started, and tapping it opens the page in the tracker.", st);
  const fxl = await tt.evaluate(() => ({ head: document.querySelector('#bar .tfx b').textContent, items: [...document.querySelectorAll('#bar .tfx li')].map(li => li.textContent), below: !!(document.querySelector('#bar textarea[data-f="tnote"]').compareDocumentPosition(document.querySelector('#bar .tfx')) & Node.DOCUMENT_POSITION_FOLLOWING) }));
  ok('the touch-ups still to do are listed under the notes, the done one left out', fxl.head === 'Touch-up to do' && fxl.items.join() === 'eye highlights' && fxl.below, fxl);
  const ta = tt.locator('#bar textarea[data-f="tnote"]');
  const look = await ta.evaluate(n => ({ v: n.value, fs: getComputedStyle(n).fontSize, tip: n.title, ph: n.placeholder, lab: document.querySelector(`label[for="${n.id}"]`).textContent }));
  ok("the notes box holds the tracker's note, in 16px text so the iPad doesn't zoom", look.v === 'Check the hands' && look.fs === '16px' && look.lab === 'Notes', look);
  ok('and it explains itself', /^Write notes here that show up in the tracker too\.$/.test(look.tip));
  // Since phase 14 (Going ahead 4) the line under the box stays empty while the note matches, since the box says it.
  ok('with the note the same as in the tracker, the line under the box stays out of the way', (await say(tt)) === '' && await tt.locator('#bar .tnsay').isHidden());
  const fit = await tt.evaluate(() => { const b = document.querySelector('#bar .barbody').getBoundingClientRect(), s = document.querySelector('#bar textarea[data-f="tnote"]').getBoundingClientRect(); return { sb: Math.round(s.bottom), bb: Math.round(b.bottom) }; });
  ok('on the iPad held sideways, the whole tab shows without scrolling', fit.sb <= fit.bb, fit);
  await tt.screenshot({ path: '/tmp/tt57-notes-ipad.png' });

  // writing a note
  await ta.click(); await tt.keyboard.press('End'); await tt.keyboard.type(' and feet'); await W(tt, 300);
  let e = await entry(tt, 'g2');
  ok('a note written here waits in this browser for the tracker, with the note it started from', e && e.text === 'Check the hands and feet' && e.was === 'Check the hands' && !(await box(tt)).dirty['crucibleborn:iss1|g2'], e);
  ok('it says so', /^Saved in this browser, and the tracker takes it in the next time you open it here\./.test(await say(tt)));

  // the tracker opens in the same browser and takes it in
  const tr = await open(ctx, 'progress/#/p/crucibleborn/i/1', 1500);
  ok('the tracker takes the note in when it opens', await until(tr, async () => (await tnote(tr, 'g2')) === 'Check the hands and feet', 8000));
  ok('and says so, with Undo', /Took in ThumbThumb's note for Issue 1, page 2, and Undo takes it back\./.test(await tr.locator('#toast').textContent()), await tr.locator('#toast').textContent());
  ok('ThumbThumb hears it and clears the note it was holding', await until(tt, async () => !(await entry(tt, 'g2')), 6000), await box(tt));
  ok('the line under the notes box empties once it matches again', await until(tt, async () => (await say(tt)) === '', 4000), await say(tt));

  // both open: typing in ThumbThumb reaches the tracker a moment after the typing stops
  await ta.click(); await tt.keyboard.press('End'); await tt.keyboard.type(' today', { delay: 40 });
  ok('with both open, the tracker takes the note in a moment after the typing stops', await until(tr, async () => (await tnote(tr, 'g2')) === 'Check the hands and feet today', 8000));
  await W(tt, 1200);
  const kept = await tt.evaluate(() => { const n = document.activeElement; return { f: !!(n && n.dataset && n.dataset.f === 'tnote'), v: n && n.value, s: n && n.selectionStart }; });
  ok('the notes box keeps its place and the cursor while the board catches up', kept.f && kept.v === 'Check the hands and feet today' && kept.s === kept.v.length, kept);
  ok('and the tracker offers Undo for it', await tr.evaluate(() => document.querySelector('#undo').classList.contains('show')));
  await tr.close();

  // a clash: the tracker's note changes while ThumbThumb holds one
  await ta.fill('Redo panel 3'); await W(tt, 300);
  const side = await open(ctx, 'thumbthumb/manifest.webmanifest', 300);
  await side.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.projects[0].issues[0].pg[1].note = 'Ink by Friday'; d.updatedAt = Date.now(); localStorage.setItem(k, JSON.stringify(d)); }, KEY);
  await side.close();
  ok("when the tracker's note changed meanwhile, ThumbThumb says the tracker will keep both", await until(tt, async () => /The tracker's note changed since you started this one, so the tracker will keep both\.$/.test(await say(tt)), 5000), await say(tt));
  ok('and the notes box still shows what you wrote', (await ta.inputValue()) === 'Redo panel 3');
  const tr2 = await open(ctx, 'progress/#/p/crucibleborn/i/1', 1500);
  ok('the tracker keeps both notes, the new words after From ThumbThumb', await until(tr2, async () => (await tnote(tr2, 'g2')) === 'Ink by Friday\n\nFrom ThumbThumb: Redo panel 3', 8000), await tnote(tr2, 'g2'));
  ok('and says the page keeps both', /, and Undo takes it back\. Its note here had changed too, so the page keeps both\./.test(await tr2.locator('#toast').textContent()), await tr2.locator('#toast').textContent());
  ok('ThumbThumb then shows the two together, so nothing gets typed over', await until(tt, async () => (await ta.inputValue()) === 'Ink by Friday\n\nFrom ThumbThumb: Redo panel 3', 6000), await ta.inputValue());
  await tr2.locator('#undo').click(); await W(tr2, 600);
  ok('Undo in the tracker takes it back', (await tnote(tr2, 'g2')) === 'Ink by Friday');
  await W(tr2, 3200);
  ok("and it doesn't come back in", (await tnote(tr2, 'g2')) === 'Ink by Friday');
  await tr2.close();

  // a page the tracker doesn't have yet
  await tt.locator('#bar [data-a="bartab"][data-v="layout"]').click(); await W(tt, 200);
  await tt.locator('#bar [data-a="add-near"][data-d="1"]').click(); await W(tt, 400);
  const picked = await tt.evaluate(() => { const s = window.__thumbthumb.sel, it = s && window.__thumbthumb.board.items.find(x => x.id === s.id); return it ? !!it.ref : null; });
  if (picked !== false) await pick(tt, 2);
  await notesTab(tt);
  const fresh = await tt.locator('#bar .barbody').textContent();
  ok('a new page says the tracker gets it once Send puts it there', /This page is new here, so the tracker doesn't have it yet\. Once Send puts it there/.test(fresh) && !(await tt.locator('#bar textarea[data-f="tnote"]').count()), fresh);
  await ctx.close();
}

// ================= a phone =================
{
  const ctx = await context({ tracker: true, dev: devices['iPhone 13'] });
  const p = await open(ctx, 'thumbthumb/#/p/crucibleborn/i/1');
  await pick(p, 1); await notesTab(p);
  const t = await p.evaluate(() => { const tabs = [...document.querySelectorAll('#bar .bartab')]; const n = document.querySelector('#bar .bartab[data-v="notes"]'); return { tops: [...new Set(tabs.map(b => Math.round(b.getBoundingClientRect().top)))].length, hs: tabs.map(b => Math.round(b.getBoundingClientRect().height)), short: getComputedStyle(n.querySelector('.tshort')).display, long: getComputedStyle(n.querySelector('.tlong')).display, bar: document.querySelector('#bar').getBoundingClientRect().height, vh: innerHeight }; });
  ok('on a phone the tab is called Notes, and the four tabs sit in one row', t.short !== 'none' && t.long === 'none' && t.tops === 1 && Math.max(...t.hs) < 48, t);
  ok('the bar stays under about half the screen', t.bar <= t.vh * 0.56, t);
  await p.screenshot({ path: '/tmp/tt57-notes-phone.png' });
  await ctx.close();
}

// ================= each app on its own Home Screen, through GitHub =================
{
  // with no GitHub key, the Home Screen app says what to do
  const nk = await context({ tracker: true, standalone: true });
  const n = await open(nk, 'thumbthumb/#/p/crucibleborn/i/1');
  await pick(n, 1); await notesTab(n);
  ok('a Home Screen ThumbThumb with no GitHub key says its notes need one', (await say(n)) === "This copy of ThumbThumb has no GitHub key, so its notes can't reach the tracker. Paste your key in Settings, under Syncing your devices.");
  await nk.close();

  const hc = await context({ gh: true, key: true, standalone: true });
  const h = await open(hc, 'thumbthumb/#/p/crucibleborn/i/1', 2000);
  await pick(h, 2); await notesTab(h);
  await h.locator('#bar textarea[data-f="tnote"]').fill('Darker sky'); await W(h, 300);
  ok('with a key, it says the note goes through GitHub in a few seconds', /^Saved, and it goes to the tracker through GitHub in a few seconds\./.test(await say(h)), await say(h));
  ok('then the note waits in sends/pending.json, next to the sends', await until(h, async () => { const b = store.pending && JSON.parse(store.pending); const e = b && b.notes && b.notes['crucibleborn:iss1'] && b.notes['crucibleborn:iss1'].g3; return !!(e && e.text === 'Darker sky' && e.was === '' && b.packs && typeof b.packs === 'object'); }, 8000), store.pending);
  ok('and the notes box says it was sent', await until(h, async () => (await say(h)) === 'Sent, and the tracker takes it in the next time it opens.', 3000), await say(h));
  const putsBefore = store.puts.filter(x => x === 'pending').length;

  const rc = await context({ gh: true, key: true, tracker: true, standalone: true });
  const r = await open(rc, 'progress/#/p/crucibleborn/i/1', 1500);
  ok('the Home Screen tracker finds the note on GitHub and takes it in', await until(r, async () => (await tnote(r, 'g3')) === 'Darker sky', 20000));
  ok('and says so', /Took in ThumbThumb's note for Issue 1, page 3, and Undo/.test(await r.locator('#toast').textContent()), await r.locator('#toast').textContent());
  ok('then takes it out of the file and leaves the sends alone', await until(r, async () => { const b = JSON.parse(store.pending); return !b.notes && b.packs && typeof b.packs === 'object'; }, 8000), store.pending);
  ok('and saves the note to GitHub as usual', await until(r, async () => JSON.parse(store.progress).projects[0].issues[0].pg[2].note === 'Darker sky', 15000));
  await rc.close();

  await h.reload(); await W(h, 4500);
  ok('back in ThumbThumb, the note is done waiting', !(await entry(h, 'g3')), await box(h));
  await pick(h, 2); await notesTab(h);
  ok("the notes box shows the tracker's note, the same as before", (await h.locator('#bar textarea[data-f="tnote"]').inputValue()) === 'Darker sky' && (await say(h)) === '', await say(h));
  ok("and it doesn't write the file again for nothing", store.puts.filter(x => x === 'pending').length === putsBefore + 1, store.puts);
  await hc.close();
}

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
