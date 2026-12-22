// Phase 5: sending a layout from ThumbThumb to the tracker. The page order with a new page, a needed blank page in front
// of a spread and a page off the board; update flags; screenshots, with the tracker's old ones kept here
// as versions; the opening page; a send that fails and then works; a second send that removes the page kept at the
// end; what the next send would do after one more drawing; a device with no GitHub key; and the panel on a phone.
// Makes its own data, so it needs no private files. The tracker is served at /progress/ here, like on the live site.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const DIST = new URL('../dist/', import.meta.url).pathname;
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const KEY = 'crucibleborn-progress-v1';
const SHOTS = process.env.SHOTS || '';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pic = (n, tag) => ({ path: `pictures/crucibleborn/issue-1/page-0${n}-${tag}.jpg`, sha: 'sha' + n, w: 900, h: 1400, at: 1 });
const pg = (id, extra) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, extra || {});
const TPL = [['fc', 'Front cover', 'cover'], ['ifc', 'Inside front cover', 'cover'], ['title', 'Title page', 'insert'], ['blank', 'Pattern', 'insert'], ['letter', 'Letter from the artist', 'insert'], ['ins4', 'Pattern', 'insert'], ['ibc', 'Inside back cover', 'cover'], ['bc', 'Back cover', 'cover']].map(([id, name, part]) => ({ id, name, part, items: [] }));
const data = {
  v: 20, updatedAt: Date.UTC(2026, 11, 8, 8, 0),
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, extras: TPL,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false), stage('pencils', 'Pencils', 'pencil', '#8fd6ff', false)],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true },
      xp: [{ id: 'xa', type: 'compendium', name: 'Compendium entry', place: 'after', items: [], s: 0, h: 0, note: '' }],
      pg: [pg('g1', { d: { thumbs: 1 } }), pg('g2', { pic: pic(2, 'old2'), note: 'watch the gutter' }), pg('g3'), pg('g4', { big: true }), pg('g5', { d: { thumbs: 1 } }),
        pg('g6', { pic: pic(6, 'thumbthumb-aa') }), pg('g7', { pic: pic(7, 'old7') }), pg('g8')] }] }],
  log: [], lastBackup: 0
};
async function context(dev, withKey) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  const gh = { puts: [], dels: [], fail: 0 };
  await ctx.route('https://api.github.com/**', r => {
    const req = r.request(), m = req.method(), u = req.url();
    if (m === 'DELETE') { gh.dels.push(u); return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); }
    if (m === 'PUT') {
      const body = JSON.parse(req.postData() || '{}'), path = decodeURIComponent((u.split('/contents/')[1] || '').split('?')[0]);
      if (/^pictures\//.test(path) && gh.fail) return r.fulfill({ status: gh.fail, contentType: 'application/json', body: '{"message":"Bad credentials"}' });
      gh.puts.push({ path, branch: body.branch || '', bytes: Math.round((body.content || '').length * 0.75) });
      return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ content: { sha: 'sha' + gh.puts.length }, commit: { sha: 'c' + gh.puts.length } }) });
    }
    if (/git\/ref/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ object: { sha: 'm1' } }) });
    return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
  // The tracker's old screenshots, for keeping them as versions.
  await ctx.route('https://raw.githubusercontent.com/**', r => (/\/tracker-pictures\/pictures\/.*-old\d\.jpg/.test(r.request().url()) ? r.fulfill({ path: FIX + 'page.jpg' }) : r.fulfill({ status: 404, body: '' })));
  await ctx.route(/^http:\/\/localhost:8765\/progress\//, r => { const rest = new URL(r.request().url()).pathname.replace(/^\/progress\/?/, ''); return r.fulfill({ path: DIST + (rest || 'index.html') }); });
  await ctx.addInitScript(([k, s, key]) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0');
    if (key) localStorage.setItem(k + '-github-key', 'github_pat_' + 'A'.repeat(70));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), withKey]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page, gh };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const click = async (page, sel) => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
const Bd = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
const trk = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state.projects[0].issues[0])));
const slots = page => page.evaluate(() => window.__thumbthumb.layout().slots.filter(s => s.t === 'story' || s.t === 'ghost' || s.part === 'open' || (s.t === 'extra' && s.pos < 6)).map(s => (s.t === 'story' ? `${s.num}:${s.it.ref || 'new'}${s.it.ref2 ? '+' + s.it.ref2 : ''}` : s.t === 'ghost' ? `${s.num}:ghost` : s.t === 'extra' ? `extra@${s.pos}` : `open@${s.pos}`)));
const panelText = async page => (await page.locator('#send').textContent()).replace(/\s+/g, ' ');
const until = async (page, fn, ms) => { for (let t = 0; t < (ms || 15000); t += 250) { if (await fn()) return true; await W(page, 250); } return false; };
// A board to send: page 5 first, page 4 off the board, a new page after page 3, pages 6 and 7 made into a spread (it
// lands on a right-hand spot, so a blank page has to go in front of it), drawings on pages 1, 2 and the spread's right
// page, a drawing on the front cover and on the opening page, and the story opening on the left.
async function setUp(page) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1000);
  await page.evaluate(async () => {
    const T = window.__thumbthumb, B = T.board, by = r => B.items.find(i => i.ref === r);
    const pen = (x0, y0, x1, y1) => ({ id: 'e' + Math.random().toString(36).slice(2, 8), t: 'pen', c: '#000', s: 12, p: [x0, y0, (x0 + x1) / 2, y1, x1, y0] });
    const i5 = by('g5'); B.items.splice(B.items.indexOf(i5), 1); B.items.unshift(i5);
    const i4 = by('g4'); B.items.splice(B.items.indexOf(i4), 1); B.cut.push('g4');
    const i7 = by('g7'); B.items.splice(B.items.indexOf(i7), 1);
    const i6 = by('g6'); i6.span = 2; i6.ref2 = 'g7';
    B.items.splice(B.items.indexOf(by('g3')) + 1, 0, { id: 'bnew1', ref: null, ref2: null, span: 1, plan: '' });
    by('g1').ed = [pen(100, 100, 600, 500)];
    by('g2').ed = [pen(200, 300, 700, 900)];
    i6.ed = [pen(1200, 200, 1700, 700)];
    by('g3').want = 'r';
    B.opens = 'l';
    B.fixed = { 'w:fc': { ed: [pen(100, 100, 800, 800)] }, 'w:open': { ed: [pen(300, 300, 600, 900)] } };
    await T.saveNow();
  });
  await page.reload(); await W(page, 1000);
}

// ================= the first send =================
{
  const { ctx, page, gh } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 }, true);
  await setUp(page);
  ok('the board is set up', JSON.stringify(await slots(page)) === '["open@4","1:g5","2:g1","3:g2","4:g3","5:new","6:ghost","7:g6+g7","9:g8"]', await slots(page));
  const btn = page.locator('#hdr [data-a="send-open"]');
  ok('the Send button sits in the header, with a full explanation', await btn.isVisible() && /page order, update flags/.test(await btn.getAttribute('title')));
  await btn.click(); await W(page, 300);
  const box = await page.locator('#send').boundingBox();
  ok('the panel opens on the right and leaves the board showing', box && box.width < 480 && box.x > 300, box);
  let t = await panelText(page);
  ok('page order counts the moves, the new pages and the page off the board', /7 pages move, 2 new pages, 1 off the board\./.test(t), t.slice(0, 400));
  ok('the order list shows six lines and a Show all', /Tracker page 5 becomes page 1\./.test(t) && /Show all 9/.test(t) && !/New page 5\./.test(t));
  await click(page, '#send [data-a="send-more"][data-v="order"]'); await W(page);
  t = await panelText(page);
  ok('Show all lists the new page and the blank page in front of the spread', /New page 5\./.test(t) && /New page 6, a blank page in front of a spread so the spread starts on a left-hand page\./.test(t), t);
  ok('the page off the board has Keep picked', await page.locator('#send .sendoff [data-a="send-cut"][data-v="1"]').getAttribute('aria-checked') === 'true' && /Tracker page 4/.test(t) && /Moves to the end of the issue with a Cut flag/.test(t));
  ok('update flags count pages, one line per page', /Flags 12 pages in the tracker/.test(t), t.match(/Flags \d+ pages?/));
  await click(page, '#send [data-a="send-more"][data-v="flags"]'); await W(page);
  t = await panelText(page);
  ok('a page that moved and was drawn on gets one line', /Page 2: moved from page 1, drawing changed\./.test(t) && /New page 6: new\./.test(t) && /Tracker page 4: off the board\./.test(t) && /Front cover: drawing changed\./.test(t) && /Opening page: drawing changed\./.test(t), t);
  ok('flags come in reading order', t.indexOf('Front cover: drawing') < t.indexOf('Opening page: drawing') && t.indexOf('Opening page: drawing') < t.indexOf('Page 1: moved') && t.indexOf('Page 9: moved') < t.indexOf('Tracker page 4: off'));
  ok('only the right page of the spread counts as drawn on', /Page 8: moved from page 7, drawing changed\./.test(t) && /Page 7: moved from page 6\./.test(t));
  ok('Send has no Big moments part anymore', !/Big moments/.test(t) && await page.locator('#send [data-a="send-part"][data-v="big"]').count() === 0);
  // Since phase 14 (row 170) Drawings starts off, and these covers are only drawn on, so turn it on to count them.
  ok('Drawings starts off', await page.locator('#send [data-a="send-part"][data-v="drw"]').getAttribute('aria-checked') === 'false');
  await click(page, '#send [data-a="send-part"][data-v="drw"]'); await W(page);
  t = await panelText(page);
  ok('five screenshots, covers and the opening page included', /Public: these 5 screenshots show on your progress page/.test(t), t.match(/Public: [^.]*\./));
  ok('the opening page is offered', /Adds an Opening page in front of page 1 in the tracker, as an extras page, so the story opens on a left-hand page there too\./.test(t));
  ok('Keep the old screenshots is on', await page.locator('#send [data-a="send-part"][data-v="keepOld"]').getAttribute('aria-checked') === 'true');
  if (SHOTS) await page.screenshot({ path: SHOTS + 'send-ipad-panel.png' });
  // A switch turns its part off and folds its list away.
  await click(page, '#send [data-a="send-part"][data-v="flags"]'); await W(page);
  ok('a part switched off folds away', !/drawing changed\./.test(await panelText(page)) && (await page.locator('#send .sendsec.off').count()) === 1);
  await click(page, '#send [data-a="send-part"][data-v="flags"]'); await W(page);
  // The board moves under the open panel, and the plan follows it.
  const before = (await panelText(page)).match(/(\d+) pages move/)[1];
  // GitHub turns the key down: nothing changes anywhere.
  gh.fail = 401;
  await click(page, '#send [data-a="send-go"]');
  ok('a failed upload says why', await until(page, async () => (await page.locator('#send .senderr').count()) > 0, 20000) && /GitHub didn't let your key save the screenshots/.test(await page.locator('#send .senderr').textContent()));
  let b = await Bd(page);
  ok('a failed send leaves the board as it was', !b.pend && b.items.length === 7 && !b.items.some(i => i.vers) && !(await page.evaluate(() => localStorage.getItem('thumbthumb-send'))), { pend: b.pend, n: b.items.length });
  ok('the panel is still there to try again', await page.locator('#send [data-a="send-go"]').isEnabled() && (await panelText(page)).includes(`${before} pages move`));
  // The second try works.
  gh.fail = 0;
  await click(page, '#send [data-a="send-go"]');
  const landed = await until(page, async () => /\/progress\//.test(page.url()) && (await page.locator('#sheet .ttsum').count()) > 0, 30000);
  ok('the tracker opens and takes the send in', landed, page.url());
  if (SHOTS) await page.screenshot({ path: SHOTS + 'send-ipad-tracker.png' });
  const pics = gh.puts.filter(p => p.path.startsWith('pictures/'));
  ok('five screenshots went up to the pictures branch', pics.length === 5 && pics.every(p => p.branch === 'tracker-pictures' && /-thumbthumb-\w+\.jpg$/.test(p.path)), pics);
  ok('they are named for their pages', ['page-02-', 'page-03-', 'page-08-', '/fc-', '/open-'].every(n => pics.some(p => p.path.includes(n))), pics.map(p => p.path));
  ok('each screenshot is a real JPEG of a sensible size', pics.every(p => p.bytes > 5000 && p.bytes < 600000), pics.map(p => p.bytes));
  ok('no old screenshot file was deleted', gh.dels.length === 0, gh.dels);
  let iss = await trk(page);
  const ids = iss.pg.map(p => p.id), nA = ids[4], nB = ids[5];
  ok('the tracker has the board order, with the kept page at the end', JSON.stringify(ids.filter(x => !/^g\w{6,}$/.test(x))) === '["g5","g1","g2","g3","g6","g7","g8","g4"]' && /^g\w{6,}$/.test(nA) && /^g\w{6,}$/.test(nB) && ids.length === 10, ids);
  const tt = Object.fromEntries(iss.pg.map(p => [p.id, p.tt || {}]));
  ok('moved pages are flagged with their old numbers', tt.g5.moved === 5 && tt.g1.moved === 1 && tt.g8.moved === 8 && tt.g6.moved === 6, tt);
  ok('drawn pages are flagged', tt.g1.art === 1 && tt.g2.art === 1 && tt.g7.art === 1 && !tt.g6.art && !tt.g3.art);
  ok('new pages and the kept page are flagged', tt[nA].new === 1 && tt[nB].new === 1 && tt.g4.cut === 1, [tt[nA], tt[nB], tt.g4]);
  ok('notes and checks moved with their pages', iss.pg[2].id === 'g2' && iss.pg[2].note === 'watch the gutter' && iss.pg[0].d.thumbs === true);
  const byid = id => iss.pg.find(p => p.id === id);
  ok('screenshots replaced the old ones, named for the new page numbers', /page-02-thumbthumb-/.test(byid('g1').pic.path) && /page-03-thumbthumb-/.test(byid('g2').pic.path) && /page-08-thumbthumb-/.test(byid('g7').pic.path), [byid('g1').pic, byid('g2').pic, byid('g7').pic]);
  ok('a page with no drawing keeps its screenshot', byid('g6').pic.path.endsWith('page-06-thumbthumb-aa.jpg'));
  const open = iss.xp.find(x => x.name === 'Opening page');
  ok('the opening page is an extras page in front of page 1, with its screenshot and flag', open && open.place === 'before' && /\/open-thumbthumb-/.test(open.pic.path) && open.tt && open.tt.art === 1, open);
  ok('the front cover has its screenshot and flag', iss.ex.fc && /\/fc-thumbthumb-/.test(iss.ex.fc.pic.path) && iss.ex.fc.tt.art === 1, iss.ex.fc);
  ok('the issue knows which send it took', /^s\w+$/.test(iss.ttSent || ''));
  const sum = (await page.locator('#sheet .ttsum').textContent()).replace(/\s+/g, ' ');
  ok('the summary says what changed', /pages moved/.test(sum) && /Added 2 new pages/.test(sum) && /Cut flag/.test(sum) && /opening page/.test(sum) && /5 new screenshots/.test(sum) && !/big moment/.test(sum), sum);
  await click(page, '#sheet .btnrow [data-a="sheet-close"]'); await W(page, 300);
  ok('the Pages tab lists all twelve pages to update', /12/.test(await page.locator('.ttcard .ttn').textContent()));
  ok('flagged pages carry the blue badge', await page.locator('.pg.flagged .ttflag').count() === 10, await page.locator('.pg.flagged .ttflag').count());
  // Back to ThumbThumb: new pages link up, and each page remembers what it sent.
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1200);
  b = await Bd(page);
  ok('the waiting send is done', !b.pend, b.pend);
  ok('the new page and the blank page link to their tracker pages', b.items.find(i => i.id === 'bnew1').ref === nA && b.items[5].ref === nB && !b.items[5].ed, b.items.map(i => i.ref));
  ok('the board order still matches', JSON.stringify(await slots(page)) === `["extra@4","1:g5","2:g1","3:g2","4:g3","5:${nA}","6:${nB}","7:g6+g7","9:g8"]`, await slots(page));
  ok('each drawn page remembers what it sent', b.items.find(i => i.ref === 'g1').tts && b.items.find(i => i.ref === 'g1').tts.shot && b.items.find(i => i.ref === 'g1').tts.ed && b.items.find(i => i.ref === 'g6').tts.ed2 && !b.items.find(i => i.ref === 'g6').tts.ed);
  const ok2 = Object.keys(b.fixed).sort();
  ok("the opening page's drawing moved onto the tracker's opening page", ok2.length === 2 && ok2.includes('w:fc') && ok2.includes('x:' + open.id) && b.fixed['x:' + open.id].tts.ed, ok2);
  ok('the page kept at the end is remembered', JSON.stringify(b.kept) === '["g4"]' && b.cut.includes('g4'), [b.kept, b.cut]);
  const v2 = b.items.find(i => i.ref === 'g2').vers || [], v6 = b.items.find(i => i.ref === 'g6').vers || [];
  ok("the tracker's old screenshot became a version", v2.length === 1 && /^Tracker screenshot, /.test(v2[0].name) && v2[0].pic && !v2[0].pic2, v2);
  ok('on a spread it sits on the right page', v6.length === 1 && v6[0].pic2 && !v6[0].pic, v6);
  ok("a screenshot ThumbThumb made isn't kept again", !(b.items.find(i => i.ref === 'g1').vers || []).length);
  const keys = await page.evaluate(() => window.__thumbthumb.picKeys());
  ok('the old screenshots are stored on this device', keys.includes(v2[0].pic) && keys.includes(v6[0].pic2), keys);
  // Nothing new to send now.
  await click(page, '#hdr [data-a="send-open"]'); await W(page, 300);
  t = await panelText(page);
  ok('a second look finds nothing to send', /The tracker already has these pages in this order\./.test(t) && /No page needs a flag right now\./.test(t) && /Every screenshot in the tracker already matches\./.test(t) && await page.locator('#send [data-a="send-go"]').isDisabled(), t);
  ok('the kept page is still listed, already at the end', /Stays at the end of the issue, where an earlier send put it\./.test(t));
  // Remove it now.
  await click(page, '#send .sendoff [data-a="send-cut"][data-v="0"]'); await W(page);
  ok('Remove explains itself and turns Send on', /Gets deleted from the tracker, checks and notes included\./.test(await panelText(page)) && await page.locator('#send [data-a="send-go"]').isEnabled());
  ok("an old kept page gets no new flag", /No page needs a flag right now\./.test(await panelText(page)));
  const putsBefore = gh.puts.length;
  await click(page, '#send [data-a="send-go"]');
  ok('the second send lands', await until(page, async () => /\/progress\//.test(page.url()) && (await page.locator('#sheet .ttsum').count()) > 0, 30000));
  ok('it uploaded no screenshots', gh.puts.slice(putsBefore).every(p => !p.path.startsWith('pictures/')));
  iss = await trk(page);
  ok('the removed page is gone and the order held', iss.pg.length === 9 && !iss.pg.some(p => p.id === 'g4') && iss.pg[0].id === 'g5', iss.pg.map(p => p.id));
  ok('the summary says it removed the page', /Removed 1 page/.test(await page.locator('#sheet .ttsum').textContent()));
  // One more drawing: the next send knows it's just that page.
  await click(page, '#sheet a.ttpage');
  ok('Back to ThumbThumb opens the same issue', await until(page, async () => /\/thumbthumb\/#\/p\/crucibleborn\/i\/1$/.test(page.url())), page.url());
  await W(page, 1200);
  b = await Bd(page);
  ok('the board forgot the removed page', !b.cut.includes('g4') && !(b.kept || []).length && !b.pend, [b.cut, b.kept]);
  await page.evaluate(async () => { const B = window.__thumbthumb.board; B.items.find(i => i.ref === 'g8').ed = [{ id: 'ez1', t: 'pen', c: '#000', s: 12, p: [100, 100, 500, 500] }]; await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 1000);
  await click(page, '#hdr [data-a="send-open"]'); await W(page, 300);
  t = await panelText(page);
  ok('after one more drawing, only that page is flagged and shot', /Flags 1 page in the tracker/.test(t) && /Page 9: drawing changed\./.test(t) && /Public: this screenshot shows on your progress page/.test(t), t);
  // Send it, then Undo the send in the tracker: ThumbThumb knows the tracker doesn't have it.
  await click(page, '#send [data-a="send-go"]');
  ok('the third send lands', await until(page, async () => /\/progress\//.test(page.url()) && (await page.locator('#sheet .ttsum').count()) > 0, 30000));
  await click(page, '#sheet [data-a="tt-undo"]'); await W(page, 500);
  iss = await trk(page);
  ok('Undo the send takes it back in the tracker', !(iss.pg.find(p => p.id === 'g8').tt || {}).art && iss.pg.find(p => p.id === 'g8').pic === undefined, iss.pg.find(p => p.id === 'g8'));
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1200);
  ok("the Send button says the last send isn't in the tracker", /waiting/.test(await page.locator('#hdr .sendbtn').getAttribute('class')) && /you undid it/.test(await page.locator('#hdr .sendbtn').getAttribute('title')));
  await click(page, '#hdr [data-a="send-open"]'); await W(page, 300);
  t = await panelText(page);
  ok('after the undo, the next send flags that page again and puts its screenshot back', /Flags 1 page in the tracker/.test(t) && /Page 9: drawing changed\./.test(t) && /Public: this screenshot shows on your progress page/.test(t), t);
  await click(page, '#send [data-a="send-go"]');
  ok('sending it again lands', await until(page, async () => /\/progress\//.test(page.url()) && (await page.locator('#sheet .ttsum').count()) > 0, 30000));
  await click(page, '#sheet a.ttpage'); await until(page, async () => /\/thumbthumb\//.test(page.url())); await W(page, 1200);
  ok('now the send is in, and the button is back to normal', !/waiting/.test(await page.locator('#hdr .sendbtn').getAttribute('class')) && !(await Bd(page)).pend);
  // A screenshot swapped in the tracker by hand gets put back on the next send.
  await page.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); const p = d.projects[0].issues[0].pg.find(x => x.id === 'g1'); p.pic = { path: 'pictures/crucibleborn/issue-1/page-02-byhand.jpg', sha: 'byhand', w: 900, h: 1400, at: 5 }; localStorage.setItem(k, JSON.stringify(d)); }, KEY);
  await page.reload(); await W(page, 1000);
  await click(page, '#hdr [data-a="send-open"]'); await W(page, 300);
  t = await panelText(page);
  ok('a screenshot changed in the tracker by hand gets replaced again', /Public: this screenshot shows on your progress page/.test(t) && /Page 2/.test(t.split('Screenshots')[1] || '') && /No page needs a flag right now\./.test(t), t);
  await click(page, '#send [data-a="send-close"]'); await W(page);
  // Going back in time in the tracker to before this layout's last send: every drawing gets flagged again.
  await page.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.projects[0].issues[0].ttSent = 'sOLDSEND'; localStorage.setItem(k, JSON.stringify(d)); }, KEY);
  await page.reload(); await W(page, 1000);
  await click(page, '#hdr [data-a="send-open"]'); await W(page, 300);
  t = await panelText(page);
  ok("when the tracker's last send isn't this layout's, every drawing gets flagged again", /Flags 6 pages in the tracker/.test(t), t.match(/Flags \d+ pages?/));
  await ctx.close();
}

// ================= a device with no GitHub key, and a phone =================
{
  const { ctx, page, gh } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 2 }, false);
  await setUp(page);
  const btn = page.locator('#hdr [data-a="send-open"]');
  ok('on a phone the Send button is just its icon', await btn.isVisible() && !(await page.locator('#hdr .sendbtn span').isVisible()));
  const hb = await page.locator('#hdr').boundingBox();
  ok('the header still fits the phone', hb && hb.width <= 391, hb);
  await btn.click(); await W(page, 300);
  const box = await page.locator('#send').boundingBox(), vh = page.viewportSize().height;
  ok('on a phone the panel comes up from the bottom', box && box.y > vh * 0.2 && box.x === 0, box);
  const t = await panelText(page);
  ok("with no key, Screenshots says why it's off, as a line with no switch", /This device isn't connected to GitHub, so screenshots can't go up\./.test(t) && await page.locator('#send [data-a="send-part"][data-v="pics"]').count() === 0 && await page.locator('#send .sendnone').count() >= 1);
  ok('Send stays at the bottom of the panel', await (async () => { const g = await page.locator('#send .sendgo').boundingBox(); return g && g.y + g.height <= vh + 1 && g.y > vh * 0.6; })());
  if (SHOTS) await page.screenshot({ path: SHOTS + 'send-phone-panel.png' });
  await click(page, '#send [data-a="send-go"]');
  ok('sending without screenshots still works', await until(page, async () => /\/progress\//.test(page.url()) && (await page.locator('#sheet .ttsum').count()) > 0, 30000));
  const iss = await trk(page);
  ok('the order went over, with no screenshots', iss.pg.length === 10 && iss.pg[0].id === 'g5' && !gh.puts.some(p => p.path.startsWith('pictures/')) && iss.pg.find(p => p.id === 'g2').pic.path.endsWith('page-02-old2.jpg'));
  if (SHOTS) await page.screenshot({ path: SHOTS + 'send-phone-tracker.png' });
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1200);
  await click(page, '#hdr [data-a="send-open"]'); await W(page, 300);
  ok('flags sent without screenshots are remembered too', /No page needs a flag right now\./.test(await panelText(page)), await panelText(page));
  await ctx.close();
}

// ================= the tracker on its own: a package with the pace log, script notes and an old kept page =================
{
  const own = JSON.parse(JSON.stringify(data));
  own.log = [{ t: 1, p: 'crucibleborn', i: 1, k: 'p:0:thumbs' }, { t: 2, p: 'crucibleborn', i: 1, k: 'p:3:thumbs' }, { t: 3, p: 'crucibleborn', i: 1, k: 'p:5:thumbs' }];
  const iss0 = own.projects[0].issues[0];
  iss0.scriptIns = { top: '', pages: { 1: 'note for page one', 4: 'note for page four' } };
  iss0.pg[7].tt = { cut: 1, at: 1, lay: 'Layout 1' };
  const pkg = { v: 1, id: 'sTEST1', at: Date.now(), pid: 'crucibleborn', iid: 'iss1', n: 1, lay: 'Layout 2', parts: { order: true, flags: true, big: true, pics: false, open: false },
    order: ['g2', 'g1', 'g3', 'gnewpage1', 'g5', 'g6', 'g7'], cut: [{ id: 'g4', keep: true }, { id: 'g8', keep: true, old: true }], art: ['g3', 'gnewpage1'], big: ['g5'], pics: {}, open: null };
  const ctx = await browser.newContext({ ...devices['iPad Pro 11'], deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, d, p]) => { if (location.protocol !== 'http:') return; if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, d); localStorage.setItem('thumbthumb-send', p); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(own), JSON.stringify(pkg)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.goto(SITE + '#/p/crucibleborn/i/1');
  await W(page, 1500);
  ok('the tracker leaves a package alone unless ThumbThumb opened it to send', await page.evaluate(() => !!localStorage.getItem('thumbthumb-send')) && (await trk(page)).pg[0].id === 'g1');
  await page.goto('about:blank'); await page.goto(SITE + '#/p/crucibleborn/i/1/send');
  ok('opened to send, it takes the package in', await until(page, async () => (await page.locator('#sheet .ttsum').count()) > 0, 15000));
  const st = await page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state))), iss = st.projects[0].issues[0];
  ok('pages in the board order, the kept pages at the end', JSON.stringify(iss.pg.map(p => p.id)) === '["g2","g1","g3","gnewpage1","g5","g6","g7","g4","g8"]', iss.pg.map(p => p.id));
  ok('the pace log follows the pages', JSON.stringify(st.log.map(e => e.k)) === '["p:1:thumbs","p:7:thumbs","p:5:thumbs"]', st.log.map(e => e.k));
  ok('script notes follow the pages', JSON.stringify(iss.scriptIns.pages) === '{"2":"note for page one","8":"note for page four"}', iss.scriptIns.pages);
  const tt = Object.fromEntries(iss.pg.map(p => [p.id, p.tt || null]));
  ok('a page newly off the board gets a Cut flag', tt.g4 && tt.g4.cut === 1 && !tt.g4.moved, tt.g4);
  ok('a page an earlier send kept keeps its flag as it was', tt.g8 && tt.g8.cut === 1 && tt.g8.at === 1, tt.g8);
  ok('a page in the same spot has no flag', !tt.g5 && !tt.g6, [tt.g5, tt.g6]);
  const sum = (await page.locator('#sheet .ttsum').textContent()).replace(/\s+/g, ' ');
  ok('the summary counts only the newly kept page', /1 page off the board waits at the end/.test(sum), sum);
  await page.locator('#sheet [data-a="tt-undo"]').click(); await W(page, 400);
  const back = await trk(page);
  ok('Undo the send puts every page back', JSON.stringify(back.pg.map(p => p.id)) === '["g1","g2","g3","g4","g5","g6","g7","g8"]' && !back.ttSent, back.pg.map(p => p.id));
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
