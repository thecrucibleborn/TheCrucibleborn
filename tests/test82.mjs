// Phase 17. Touch-ups fold to one line each on the Checklist tab, sort by page or by newest, and turn up in the search
// (rows 136 and 161). Covers, inserts and extras open a card like a story page's, a cover only offers kinds of cover, and
// art on one in ThumbThumb shows on its card (row 165). The eraser carves balloons and text boxes, and BOI POP and MULTI-PASS
// hold their background still. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', errs = [], IPAD = { ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1 };
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const W = (page, ms) => page.waitForTimeout(ms || 200);
const pn = (p, n) => Array.from({ length: n }, (_, k) => ({ id: `n${p}${k + 1}`, d: {} }));
const fx = (p, list) => list.map(([text, pl, done], k) => ({ id: `f${p}${k}`, text, done: !!done, pl: pl ? `n${p}${pl}` : null }));
const pg = (id, n, list = [], more = {}) => ({ id: 'aaaaaaa-' + id, d: {}, h: 0, note: '', fx: fx(id, list), pn: pn(id, n), sk: {}, ...more });
const X = { fc: 'Front cover', ifc: 'Inside front cover', title: 'Title page', blank: 'Pattern', letter: 'Letter from the artist', ins4: 'Pattern', ibc: 'Inside back cover', bc: 'Back cover' };
const issue = (n, id, pages, more = {}) => ({ id, n, title: '', pages: pages.length, pg: pages, xp: [], ex: {}, ck: {}, todos: [], colors: { cover: 'blue', story: 'white', insert: 'yel', match: false, tentative: false }, notes: '', inserts: true, fill: false, ...more });
const data = () => ({ v: 22, updatedAt: Date.UTC(2026, 11, 23, 8, 0), settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [], lastBackup: 0,
  papers: [{ id: 'blue', name: 'Baby blue', hex: '#bfe4fa' }, { id: 'yel', name: 'Yellow', hex: '#fff07a' }, { id: 'white', name: 'White', hex: '#ffffff' }],
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4',
    stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#fff07a', on: true }], checklist: [{ id: 'k1', name: 'Proofread' }],
    extras: Object.keys(X).map(id => ({ id, name: X[id], part: ['fc', 'ifc', 'ibc', 'bc'].includes(id) ? 'cover' : 'insert', items: [{ id: id + '-0', text: 'Cover art' }, { id: id + '-1', text: 'Formatted for InDesign' }] })),
    ptypes: [{ id: 'compendium', name: 'Compendium entry', items: ['Write the entry'] }, { id: 'map', name: 'Map', items: ['Draw the map'] }, { id: 'pinup', name: 'Pinup', items: ['Sketch'] }],
    issues: [
      issue(1, 'aaaaaaa', [
        pg(1, 4, [['Darken the door', 1, 1], ['Fix the lanterns', 4], ['Fix the lanterns', 1], ['Thicker rain', 2]]),
        pg(2, 5, [['Fix the lanterns', 5], ['Lighten the hill', 3], ['Shade the stairs', 2], ['Shade the stairs', 4]]),
        pg(3, 6, [['Add a kite?!', 6], ['Fix the lanterns', 2]], { script: 'P1\nSomeone walks in.\nP2\nGUARD: The lanterns are out.', note: 'Check the lanterns against page 1' }),
        pg(4, 5, [['Redraw the gate', 1], ['Add clouds', 5], ['Add clouds', 3]]), pg(5, 0, [['Whole page glow']]), pg(6, 3)],
      { xp: [{ id: 'xone', type: 'compendium', name: 'Monster list', place: 'after', items: [{ id: 'i1', text: 'Write the entry', done: false }], s: 0, h: 0, note: '' }], ex: { ibc: { s: 0, h: 0, note: '', c: {} } } }),
      issue(2, 'bbbbbbb', [pg(1, 2, [['Lanterns on the door', 1]])].map(p => ({ ...p, id: 'bbbbbbb-1' })), { ex: { bc: { s: 0, h: 0, note: '', c: {}, ov: { type: 'map', name: 'Map', items: [{ id: 'm1', text: 'Draw the map', done: false }] } } } })] }] });
// GitHub, kept in memory, so ThumbThumb and the tracker can share pages through it.
const files = new Map(); let sha = 0;
async function gh(r) {
  const q = r.request(), u = new URL(q.url()), m = q.method(), c = decodeURIComponent(u.pathname).toLowerCase().match(/\/repos\/[^/]+\/([^/]+)\/contents\/(.*)$/), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  if (!c) return json(200, { private: true, permissions: { push: true } });
  const k = c[1] + '/' + c[2];
  if (m === 'PUT') { const f = { b: Buffer.from(JSON.parse(q.postData()).content, 'base64'), s: 's' + ++sha }; files.set(k, f); return json(200, { content: { sha: f.s } }); }
  if (m === 'DELETE') { files.delete(k); return json(200, {}); }
  const dir = [...files.keys()].filter(x => x.startsWith(k + '/')); if (dir.length) return json(200, dir.map(x => ({ name: x.split('/').pop(), sha: files.get(x).s, type: 'file' })));
  const f = files.get(k); if (!f) return json(404, { message: 'Not Found' });
  return /raw/.test(q.headers().accept || '') ? r.fulfill({ status: 200, contentType: /jpg$/.test(k) ? 'image/jpeg' : 'application/json', body: f.b }) : json(200, { sha: f.s, encoding: 'base64', content: f.b.toString('base64') });
}
async function device(dev, url, ls = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', gh); await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, JSON.stringify(data()), ls]);
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
  await page.goto(SITE + url); await W(page, 900);
  return { ctx, page };
}
const saved = page => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY), list = async page => { await page.locator('.tabbtn[data-t="list"]').click(); await W(page, 300); };
const names = page => page.locator('.fxname').allTextContents(), chips = (page, t) => page.locator('.fxgroup', { has: page.locator('.fxname', { hasText: t }) }).locator('.pgchip').allTextContents();

// ================= the list on the Checklist tab =================
{
  const { ctx, page } = await device(IPAD, '#/p/crucibleborn/i/1'); await list(page);
  ok('it starts by page, going by the first page and panel that still needs each one', (await names(page)).join('|') === 'Fix the lanterns|Thicker rain|Shade the stairs|Lighten the hill|Add a kite?!|Redraw the gate|Add clouds|Whole page glow', await names(page));
  ok("a touch-up's pages go in order, and a whole page has no panel number", (await chips(page, 'Fix the lanterns')).join() === '1.1,1.4,2.5,3.2' && (await chips(page, 'Whole page glow')).join() === '5', await chips(page, 'Fix the lanterns'));
  const line = await page.locator('.fxgroup').evaluateAll(gs => gs.map(g => { const r = g.getBoundingClientRect(); return [Math.round(r.height), g.querySelector('.fxleft').textContent, !!g.querySelector('.btnrow')]; }));
  ok('each one is one line that says how many are left, with no buttons yet', line.every(l => l[0] <= 44 && !l[2]) && line[0][1] === '4 left' && line[1][1] === '1 left', line);
  const above = await page.evaluate(() => { const n = [...document.querySelectorAll('[data-sec="i-fx"] .fine')].find(e => e.textContent === 'A number like 4.2 means page 4, panel 2.'); return n && n.getBoundingClientRect().bottom <= document.querySelector('.fxlist').getBoundingClientRect().top; });
  ok('the note about the numbers sits above the list', above === true);
  await page.locator('.fxname', { hasText: 'Shade the stairs' }).click(); await W(page, 150);
  ok('tapping one shows its three buttons', (await page.locator('.fxgroup .btnrow .btn').allTextContents()).join('|') === 'Done on all these pages|Rename|Remove');
  const top = () => page.evaluate(() => [...document.querySelectorAll('.fxgroup')].find(g => /kite/.test(g.textContent)).getBoundingClientRect().top);
  await page.evaluate(() => { [...document.querySelectorAll('.fxgroup')].find(g => /kite/.test(g.textContent)).scrollIntoView({ block: 'center' }); }); const was = await top();
  await page.locator('.fxgroup', { hasText: 'kite' }).locator('.fxleft').click(); await W(page, 150);
  ok('tapping anywhere on another line opens it, closes the first, and it stays under your finger', await page.locator('.fxgroup .btnrow').count() === 1 && await page.locator('.fxname[aria-expanded="true"]').textContent() === 'Add a kite?!' && Math.abs(await top() - was) < 2, [was, await top()]);
  ok('one on a single page says Mark done', await page.locator('[data-a="fx-group-done"]').textContent() === 'Mark done');
  await page.locator('.fxname[aria-expanded="true"]').click(); await W(page, 150);
  ok('tapping it again folds it', await page.locator('.fxgroup .btnrow').count() === 0);
  await page.locator('.fxgroup', { hasText: 'Fix the lanterns' }).locator('.pgchip', { hasText: '2.5' }).click(); await W(page, 300);
  ok('a page number still opens that page, with its panel open', /Page 2/.test(await page.locator('#sheet h3').textContent()) && await page.locator('#sheet .pnl.open .pnname').textContent().then(t => /Panel 5/.test(t)) && await page.locator('.fxgroup .btnrow').count() === 0);
  await page.keyboard.press('Escape'); await W(page, 200);

  // ================= newest =================
  await page.locator('[data-a="fx-sort"][data-v="new"]').click(); await W(page, 150);
  ok('Newest puts the ones with no date in order from the last page back', (await names(page)).join('|') === 'Whole page glow|Add clouds|Redraw the gate|Fix the lanterns|Add a kite?!|Shade the stairs|Lighten the hill|Thicker rain', await names(page));
  const t0 = Date.now(); await page.locator('.tabbtn[data-t="pages"]').click(); await page.locator('.pg[data-p="0"]').click(); await W(page, 300);
  await page.locator('#sheet form[data-form="fx"] input').last().fill('Fix the moon'); await page.keyboard.press('Enter'); await W(page, 300); await page.keyboard.press('Escape'); await W(page, 900);
  const s = await saved(page), f = s.projects[0].issues[0].pg[0].fx.find(x => x.text === 'Fix the moon');
  ok('a new touch-up remembers when it was added, in version 23', s.v === 23 && f.t >= t0 && f.t <= Date.now() && !s.projects[0].issues[0].pg[1].fx[0].t, [s.v, f]);
  await page.reload(); await W(page, 900); await list(page);
  ok('it goes on top, and the pick of order lasts through a reload', (await names(page))[0] === 'Fix the moon' && await page.locator('[data-a="fx-sort"].on').textContent() === 'Newest', await names(page));
  await page.locator('[data-a="fx-sort"][data-v="page"]').click(); await W(page, 150);
  ok('By page puts it with its page', (await names(page)).indexOf('Fix the moon') === 1 || (await names(page))[0] === 'Fix the moon', await names(page));

  // ================= the search =================
  await page.locator('[data-a="find-sheet"]').click(); await W(page, 200); await page.locator('#sheet [data-f="sfind"]').fill('lanterns'); await W(page, 200);
  const hits = await page.locator('#sheet .findlist button').evaluateAll(b => b.map(x => x.querySelector('b').textContent + ': ' + x.querySelector('span').textContent));
  ok('the search finds touch-ups next to scripts and notes, one line for each page', hits.join('|') === 'Page 1 · P1, P4, touch-up: Fix the lanterns|Page 2 · P5, touch-up: Fix the lanterns|Page 3 · P2: GUARD: The lanterns are out.|Page 3 · notes: Check the lanterns against page 1|Page 3 · P2, touch-up: Fix the lanterns', hits);
  ok('and counts them', /^5 matches on 3 pages\./.test(await page.locator('#sheet .findres .fine').textContent()), await page.locator('#sheet .findres .fine').textContent());
  await page.locator('#sheet .findlist button').nth(1).click(); await W(page, 400);
  ok('tapping one opens its panel, with the words marked', /Page 2/.test(await page.locator('#sheet h3').textContent()) && /Panel 5/.test(await page.locator('#sheet .pnl.open .pnname').textContent()) && await page.locator('#sheet .pnl.open .fxwords mark').textContent() === 'lanterns');
  await page.keyboard.press('Escape'); await W(page, 200);
  await page.locator('[data-a="find-sheet"]').click(); await W(page, 200); await page.locator('#sheet [data-f="sfind"]').fill('glow'); await W(page, 200);
  ok("a whole page's touch-up says so, with no panel", (await page.locator('#sheet .findlist b').textContent()) === 'Page 5 · touch-up'); await page.locator('#sheet .findlist button').click(); await W(page, 400);
  ok("and opens the page's own touch-ups", await page.locator('#sheet details[data-pkey="fx"]').evaluate(d => d.open) && await page.locator('#sheet .fxwords mark').isVisible());
  await page.keyboard.press('Escape'); await W(page, 200);
  await page.locator('[data-a="find-sheet"]').click(); await W(page, 200); await page.locator('#sheet [data-f="sfind"]').fill('door'); await W(page, 200);
  ok('a finished one is marked done', (await page.locator('#sheet .findlist b').textContent()) === 'Page 1 · P1, touch-up, done');
  await page.locator('#sheet [data-a="find-all"]').click(); await page.locator('#sheet [data-f="sfind"]').fill('lanterns on'); await W(page, 200);
  ok('Look in every issue finds the ones in other issues', (await page.locator('#sheet .findlist b').textContent()) === 'Issue 2, page 1 · P1, touch-up');
  await page.locator('#sheet [data-f="sfind"]').fill('nothing here'); await W(page, 150);
  ok('and it says where it looked', (await page.locator('#sheet .findres').textContent()).trim() === 'No "nothing here" in any script, page notes or touch-ups.');
  await ctx.close();
}
{
  // Eighteen of them, like Issue 1, on the iPad held sideways.
  const { ctx, page } = await device(IPAD, '#/p/crucibleborn/i/1'); await page.evaluate(k => { const d = JSON.parse(localStorage.getItem(k)); d.projects[0].issues[0].pg.forEach((p, i) => { p.fx = Array.from({ length: 3 }, (_, j) => ({ id: `z${i}${j}`, text: `Touch-up number ${i * 3 + j + 1}`, done: false, pl: p.pn[j] ? p.pn[j].id : null })); }); localStorage.setItem(k, JSON.stringify(d)); }, KEY);
  await page.reload(); await W(page, 900); await list(page);
  const h = await page.locator('.fxlist').evaluate(e => e.getBoundingClientRect().height);
  ok('eighteen touch-ups fit on about one screen of the iPad held sideways', await page.locator('.fxgroup').count() === 18 && h < 720, h);
  await ctx.close();
}

// ================= covers, inserts and extras =================
{
  const { ctx, page } = await device(IPAD, '#/p/crucibleborn/i/1');
  const card = page.locator('#sheet .panel'), kinds = () => page.locator('#sheet .typechips button').allTextContents(), shut = async () => { await page.keyboard.press('Escape'); await W(page, 250); };
  await page.locator('.xrow[data-x="fc"]').click(); await W(page, 300);
  ok('tapping the front cover opens its card', await page.locator('#sheet h3').textContent().then(t => /^Front cover/.test(t)) && await page.locator('.browbody').count() === 0);
  ok('with its checklist first', await page.locator('#sheet .pgside details.psec').first().getAttribute('data-pkey') === 'list' && await page.locator('#sheet .items .check').count() === 2);
  const half = await page.evaluate(() => { const b = document.querySelector('#sheet .panel').getBoundingClientRect(), s = document.querySelector('#sheet .noart'), r = s.getBoundingClientRect(); return { wide: b.width > 1100, color: getComputedStyle(s).backgroundColor, says: s.textContent, left: r.right < document.querySelector('#sheet .pgside').getBoundingClientRect().left, shape: r.width / r.height }; });
  ok("it's as big as a story page's, with a blank sheet of the cover's paper on the left", half.wide && half.color === 'rgb(191, 228, 250)' && half.says === 'Front cover' && half.left && Math.abs(half.shape - 6.625 / 10.25) < 0.02, half);
  await page.locator('#sheet .items .check').first().click(); await W(page, 200);
  ok('checking a step off there counts', (await page.locator('.xrow[data-x="fc"] .pill').textContent()) === '1/2');
  await page.locator('#sheet [data-a="pe-open"]').click(); await W(page, 200);
  ok('a front cover only offers kinds of cover', (await kinds()).join('|') === 'Front cover (usual)|Wraparound cover|Variant cover|Sketch cover', await kinds());
  await page.locator('#sheet .typechips button', { hasText: 'Wraparound' }).click(); await W(page, 250);
  ok('picking one says so without calling it a page', (await page.locator('#toast').textContent()).trim() === 'Now a Wraparound cover', await page.locator('#toast').textContent());
  await page.locator('#sheet [data-a="pe-done"]').click(); await W(page, 250);
  ok('it brings its own checklist, for this issue only', (await page.locator('#sheet .items .ctext').allTextContents()).includes('Art across the back and front') && /changed for Issue 1/.test(await page.locator('.xrow[data-x="fc"]').textContent()) && !(await saved(page)).projects[0].issues[1].ex.fc, await page.locator('#sheet .items .ctext').allTextContents());
  await page.locator('#sheet [data-a="pe-open"]').click(); await W(page, 200); await page.locator('#sheet .typechips button').first().click(); await W(page, 250);
  ok('and it can go back to the usual cover', (await page.locator('.xrow[data-x="fc"] .xname').textContent()).startsWith('Front cover')); await shut();
  for (const [id, name, first] of [['ifc', 'an inside cover', 'Inside front cover (usual)'], ['title', 'an insert page', 'Title page (usual)']]) {
    await page.locator(`.xrow[data-x="${id}"]`).click(); await W(page, 250); await page.locator('#sheet [data-a="pe-open"]').click(); await W(page, 200);
    ok(`${name} keeps the extras kinds`, (await kinds()).join('|') === `${first}|Compendium entry|Map|Pinup`, await kinds()); await shut();
  }
  await page.locator('.xrow[data-x="xone"]').click(); await W(page, 250);
  ok('an extras page opens the same kind of card, on story paper', await page.locator('#sheet .noart').textContent() === 'Monster list' && await page.locator('#sheet .pgside details.psec').first().getAttribute('data-pkey') === 'list'); await shut();
  await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 500); await page.locator('.xrow[data-x="bc"]').click(); await W(page, 250); await page.locator('#sheet [data-a="pe-open"]').click(); await W(page, 200);
  ok("a back cover that was already a Map still shows it's one", (await kinds()).join('|') === 'Back cover (usual)|Wraparound cover|Variant cover|Sketch cover|Map' && await page.locator('#sheet .typechips .on').textContent() === 'Map', await kinds());

  // The arrows make one walk through the book, the way the book map shows it.
  const BOOK = ['Front cover', 'Inside front cover', 'Title page', 'Pattern 1', ...[1, 2, 3, 4, 5, 6].map(n => 'Page ' + n), 'Monster list', 'Letter from the artist', 'Pattern 2', 'Inside back cover', 'Back cover'];
  const title = p => p.locator('#sheet h3').evaluate(e => e.childNodes[0].textContent), arrow = d => page.locator(`#sheet [data-a="sheet-${d}"]`), says = d => arrow(d).getAttribute('title');
  const walk = async d => { const seen = [await title(page)]; while (seen.length < 30 && await arrow(d).isEnabled()) { await arrow(d).click(); await W(page, 80); seen.push(await title(page)); } return seen; };
  await shut(); await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 500); await page.locator('.xrow[data-x="fc"]').click(); await W(page, 250);
  const there = await walk('next'); ok('the arrows go from the front cover through the story to the back cover', there.join('|') === BOOK.join('|'), there);
  ok('and stop there, and say so', /^There is no page after this one/.test(await says('next')), await says('next'));
  const back = await walk('prev'); ok('and all the way back again', back.join('|') === BOOK.slice().reverse().join('|'), back);
  for (let i = 0; i < 3; i++) await arrow('next').click(); await W(page, 150);
  ok('the last page before the story says page 1 comes next', (await says('next')) === "Go to page 1's card. Swiping left does the same.", await says('next'));
  await page.locator('#sheet .pgside').evaluate(e => { e.scrollTop = 400; }); await arrow('next').click(); await W(page, 150);
  ok('page 1 says what comes before it, and opens at its top', (await says('prev')) === 'Go to the Pattern 1 card. Swiping right does the same.' && await page.evaluate(() => { const s = document.querySelector('#sheet .pgside'); return (s ? s.scrollTop : 0) + document.querySelector('#sheet .panel').scrollTop; }) === 0, await says('prev'));
  await ctx.close();
  const phone = await device(devices['iPhone 13'], '#/p/crucibleborn/i/1/ex/fc');
  const swipe = dx => phone.page.evaluate(dx => { const el = document.querySelector('#sheet .panel h3'), r = el.getBoundingClientRect(), at = x => new Touch({ identifier: 1, target: el, clientX: x, clientY: r.top + 5 }), x = innerWidth / 2 - dx / 2; el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [at(x)] })); el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [at(x + dx)] })); }, dx).then(() => W(phone.page, 150));
  for (let i = 0; i < 4; i++) await swipe(-160); const at = await title(phone.page); await swipe(160);
  ok('swiping on a phone goes the same way, from the cover into page 1 and back out', at === 'Page 1' && await title(phone.page) === 'Pattern 1', [at, await title(phone.page)]);
  for (let i = 0; i < 3; i++) await swipe(160);
  ok('on a phone the card has no blank sheet to scroll past', !(await phone.page.locator('#sheet .pgpic').isVisible()) && await phone.page.locator('#sheet .items .check').first().isVisible());
  await phone.ctx.close();
}

// ================= a cover's art, from ThumbThumb's board =================
const words = (id, x, y, b, v = 'Hey you') => ({ id, t: 'text', x, y, w: 300, h: 200, v, b });
{
  const LS = { [KEY + '-github-key']: 'FAKE', 'thumbthumb-sync': '1' }, art = () => [...files.keys()].filter(k => /pages\/crucibleborn\/issue-1\/fc\./.test(k));
  const tt = await device(IPAD, 'thumbthumb/#/p/crucibleborn/i/1', LS); await W(tt.page, 2500);
  await tt.page.evaluate(async m => { const T = window.__thumbthumb; T.board.fixed = { 'w:fc': { id: 'f:w:fc', span: 1, ed: m } }; await T.saveNow(); }, [{ id: 'w', t: 'wr', x: 0, y: 0, w: 1000, h: 500 }]); await tt.page.reload();
  for (let i = 0; i < 80 && art().length < 2; i++) await W(tt.page, 250);
  ok('art on the front cover goes up for the tracker, small and big', art().length === 2, [...files.keys()]);
  const tr = await device(IPAD, '#/p/crucibleborn/i/1/ex/fc', { [KEY + '-github-key']: 'FAKE' }); await tr.page.locator('#sheet .pgpic [data-art] img').waitFor({ timeout: 15000 }).catch(() => {}); await W(tr.page, 500);
  const px = await tr.page.evaluate(() => { const im = document.querySelector('#sheet .pgpic img'); if (!im) return null; const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0); return [.2, .8].map(v => [...g.getImageData(c.width / 2, c.height * v, 1, 1).data].slice(0, 3)); });
  ok("its card shows it, with the paper's color around it", px && px[0].every(v => v > 248) && Math.abs(px[1][0] - 191) < 6 && Math.abs(px[1][2] - 250) < 6, px);
  await tt.page.evaluate(async () => { const T = window.__thumbthumb; T.board.fixed = {}; await T.saveNow(); }); await tt.page.reload();
  for (let i = 0; i < 80 && art().length; i++) await W(tt.page, 250);
  ok('taking the art off the board takes it down', !art().length, art());
  await tt.ctx.close(); await tr.ctx.close();
}

// ================= the eraser on words =================
{
  const { ctx, page } = await device(IPAD, 'thumbthumb/#/p/crucibleborn/i/1');
  const marks = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
  const put = async seed => { await page.evaluate(seed => { const T = window.__thumbthumb; T.board.items[0].ed = JSON.parse(JSON.stringify(seed)); T.ed.rubbed = null; T.edInk(); }, seed); await W(page, 80); };
  const at = (x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
  const rub = async (pts, steps = 10) => { const q = []; for (const [x, y] of pts) q.push(await at(x, y)); await page.mouse.move(q[0].x, q[0].y); await page.mouse.down(); for (let i = 1; i < q.length; i++) await page.mouse.move(q[i].x, q[i].y, { steps }); await page.mouse.up(); await W(page, 150); };
  const canvas = spots => page.evaluate(async spots => { const T = window.__thumbthumb, c = document.createElement('canvas'); c.width = 800; c.height = 1238; const g = c.getContext('2d'); g.fillStyle = '#0a0'; g.fillRect(0, 0, 800, 1238); g.scale(.8, .8); await T.drawPageInto(g, T.board.items[0], 'all'); return spots.map(([x, y]) => [...g.getImageData(Math.round(x * .8), Math.round(y * .8), 1, 1).data].slice(0, 3)); }, spots);
  const near = (a, b, d = 14) => a.every((v, i) => Math.abs(v - b[i]) <= d), WHITE = [255, 255, 255], GREEN = [0, 170, 0];
  const slide = (f, v) => page.locator(`#ed .edopts input[data-f="${f}"]`).evaluate((el, v) => { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page, 300); await page.locator('#bar [data-v="art"]').click(); await W(page, 200); await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
  await page.locator('#ed [data-a="ed-tool"][data-v="eraser"]').click(); await W(page, 150); await slide('ed-px', 40); await slide('ed-eop', 100);
  for (const [b, name] of [[1, 'balloon'], [0, 'text box']]) {
    await put([words('t', 300, 300, b)]); await rub([[550, 300], [550, 500]]);
    const m = await marks(), px = await canvas([[550, 400], [400, 350]]);
    ok(`the eraser carves a ${name} and keeps the rest, words and all`, m.length === 1 && m[0].v === 'Hey you' && m[0].er.length === 1 && near(px[0], GREEN) && near(px[1], WHITE), [m, px]);
  }
  await page.keyboard.press('Control+z'); await W(page, 100);
  ok('one Undo brings it back whole', !(await marks())[0].er);
  await page.keyboard.press('Control+Shift+z'); await W(page, 100);
  await page.evaluate(() => { const T = window.__thumbthumb; T.board.items[0].ed[0].v = 'New words'; T.edInk(); }); let px = await canvas([[550, 400]]);
  ok('changing the words leaves what got rubbed off', (await marks())[0].er.length === 1 && near(px[0], GREEN), px);
  await put([words('under', 300, 300, 1), words('over', 320, 320, 1)]); await rub([[470, 380], [480, 460]]);
  let m = await marks();
  ok('only the balloon on top gets rubbed, not the one it covers', !m[0].er && m[1].er && m[1].er.length === 1, m);
  await put([{ id: 'w', t: 'wr', x: 200, y: 200, w: 600, h: 500 }, words('t', 300, 300, 1)]); await rub([[450, 330], [450, 470]]);
  m = await marks(); ok('starting on a balloon never takes the whiteout under it', !m[0].er && m[1].er, m);
  await put([words('t', 300, 300, 0)]); await slide('ed-eop', 50); await rub([[550, 320], [550, 480]]); m = await marks(); px = await canvas([[550, 400]]);
  ok('at 50% it fades the box', m[0].er[0].o === 0.5 && near(px[0], [128, 213, 128]), [m, px]); await slide('ed-eop', 100);
  await put([{ ...words('t', 300, 300, 0), w: 60, h: 40, v: 'Oh' }]); await slide('ed-px', 120); await rub([[300, 320], [360, 320]]);
  ok('one rubbed out all the way is gone', !(await marks()).length, await marks()); await slide('ed-px', 40);
  await put([words('t', 300, 300, 1)]); await rub([[550, 300], [550, 500]]); m = await marks(); await page.locator('#ed [data-a="ed-tool"][data-v="move"]').click(); await W(page, 100); await rub([[400, 400], [500, 600]]);
  px = await canvas([[650, 600], [500, 560]]); ok('moving it takes the gap along', near(px[0], GREEN) && near(px[1], WHITE), [await marks(), px]);
  m = await marks(); await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 700); await page.reload(); await W(page, 900);
  ok('and a reload keeps it', JSON.stringify(await marks()) === JSON.stringify(m), await marks());
  await ctx.close();
}

// ================= two looks that hold still =================
for (const look of ['g4', 'i']) for (const url of ['thumbthumb/#/p/crucibleborn/i/1', '#/p/crucibleborn/i/1']) {
  const { ctx, page } = await device(IPAD, url, { 'crucibleborn-skin': JSON.stringify({ look }) }), app = /^thumb/.test(url) ? 'ThumbThumb' : 'the tracker'; await W(page, 600);
  const css = await page.evaluate(() => { const b = getComputedStyle(document.body, '::before'); return { pos: b.position, z: b.zIndex, art: /url/.test(b.backgroundImage), body: getComputedStyle(document.body).backgroundAttachment }; });
  ok(`${look === 'i' ? 'MULTI-PASS' : 'BOI POP'} keeps its picture on a layer that stays put in ${app}, without the setting iPads ignore`, css.pos === 'fixed' && css.z === '-1' && css.art && !/fixed/.test(css.body), css);
  await ctx.close();
}
ok('no errors', !errs.length, errs);
await browser.close();
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED'); process.exit(fails ? 1 : 0);
