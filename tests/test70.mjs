// Phase 11 (rows 124 to 127): a dot on the tracker's heart when this device has changes GitHub doesn't, with words
// that say how old GitHub's copy is; controls at least 36 points tall on touch screens; Settings groups that fold
// shut; and a soft eraser that fades pasted pieces in Sketch & Edit. Makes its own data.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = process.env.SITE || 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const SHOTS = '/tmp/tt70';
fs.mkdirSync(SHOTS, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const W = (page, ms) => page.waitForTimeout(ms || 250);

const T6 = Date.UTC(2026, 11, 6, 22, 10), T9 = Date.UTC(2026, 11, 9, 19, 0), T10 = Date.UTC(2026, 11, 10, 15, 0);
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, d) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const make = (at, d1) => ({ v: 20, updatedAt: at, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false), stage('pencils', 'Pencils', 'pencil', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { cover: 'babyblue', insert: 'yellow', story: 'babyblue', match: true }, pg: [pg('g1', d1), pg('g2'), pg('g3'), pg('g4')] },
      { id: 'iss2', n: 2, pages: 0, pg: [] }] }], log: [], lastBackup: 0 });
const BASE = make(T6), LOCAL_NEWER = make(T9, { thumbs: true }), GH_NEWER = make(T10, { thumbs: true, pencils: true });

// gh says what GitHub's copy is: a copy (JSON), 'none' for no copy, or 'down' when GitHub can't be reached.
async function tracker(dev, local, gh, seed) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  const seen = { raw: 0, auth: 0 };
  await ctx.route('https://raw.githubusercontent.com/**', r => {
    seen.raw++;
    if (r.request().headers().authorization) seen.auth++;
    if (gh === 'down') return r.abort('internetdisconnected');
    if (gh === 'none' || !/progress\.json/.test(r.request().url())) return r.fulfill({ status: 404, body: '' });
    return r.fulfill({ status: 200, contentType: 'text/plain', body: JSON.stringify(gh) });
  });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(([k, s, extra]) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s);
    Object.keys(extra).forEach(x => localStorage.setItem(k + x, extra[x]));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(local), seed || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page, seen };
}
const heart = async page => page.evaluate(() => { const h = document.querySelector('.syncheart'); return { cls: h.className, dot: !!h.querySelector('.sloose'), tip: h.title, label: h.getAttribute('aria-label') }; });
const syncOf = page => page.evaluate(() => { const s = window.__cbp.sync; return { ahead: !!s.ahead, same: !!s.same, loose: s.meta.loose || 0, gh: s.gh ? { at: s.gh.at, snap: s.gh.snap != null } : null }; });
const ISSUE = '#/p/crucibleborn/i/1';

// ================= row 124: the dot on the heart =================
{
  // Matching GitHub's copy: no dot, and the words say how old that copy is.
  const { ctx, page, seen } = await tracker(devices['iPad Pro 11 landscape'], BASE, BASE);
  await page.goto(SITE + ISSUE); await W(page, 2000);
  let h = await heart(page), s = await syncOf(page);
  ok('a device with sync off reads GitHub\'s copy without a key', seen.raw >= 1 && seen.auth === 0 && s.gh && s.gh.at === T6, { seen, s });
  ok('matching GitHub\'s copy, the heart has no dot', /s-off/.test(h.cls) && !h.dot && !s.ahead && s.same, { h, s });
  ok('its words say it matches GitHub\'s copy and when that is from', /Sync is off on this device, so changes stay here only\. Right now it matches GitHub's copy from Dec 6 at/.test(h.tip), h.tip);
  // A change made here puts a dot on the heart.
  await page.locator('.tabbtn[data-t="pages"]').click(); await W(page);
  await page.locator('#main .pages .pg[data-a="page"]').first().click(); await W(page, 400);
  await page.locator('#sheet [data-a="stage-toggle"]').first().click(); await W(page, 600);
  await page.keyboard.press('Escape'); await W(page, 400);
  h = await heart(page); s = await syncOf(page);
  ok('checking off a stage with sync off puts a yellow dot on the heart', h.dot && /loose/.test(h.cls) && s.ahead && s.loose > 0, { h, s });
  ok("the heart's words say this device has changes GitHub doesn't, and how old GitHub's copy is", /Sync is off on this device, and it has changes GitHub doesn't have\. GitHub's copy is from Dec 6 at .*, and the last change here was today at .*\. Tap to see how to send them up\./.test(h.tip), h.tip);
  ok('so does its label for screen readers', /and this device has changes GitHub doesn't have/.test(h.label), h.label);
  const dot = await page.locator('.syncheart .sloose').evaluate(e => { const c = getComputedStyle(e); return { bg: c.backgroundColor, w: e.getBoundingClientRect().width }; });
  ok('the dot is small and yellow, like the heart while changes wait', dot.bg === 'rgb(255, 229, 92)' && dot.w >= 12 && dot.w <= 16, dot);
  await page.locator('.crow').screenshot({ path: SHOTS + '/heart-dot-ipad.png' });
  // The sheet says what to do about it.
  await page.locator('.syncheart').click(); await W(page, 500);
  const sheet = await page.locator('#sheet').textContent();
  ok('the Sync sheet says the device has changes, how old GitHub\'s copy is, and how to send them up', /This device isn't syncing, and it has changes GitHub doesn't have\./.test(sheet) && /GitHub's copy is from Dec 6/.test(sheet) && /pick this device's/.test(sheet), sheet);
  await page.locator('#sheet').screenshot({ path: SHOTS + '/sync-sheet-ipad.png' });
  await page.keyboard.press('Escape'); await W(page, 300);
  // Undo back to GitHub's copy takes the dot away.
  await page.locator('#undo').click(); await W(page, 700);
  h = await heart(page); s = await syncOf(page);
  ok('undoing back to what GitHub has takes the dot away and forgets the loose change', !h.dot && !s.ahead && s.same && !s.loose, { h, s });
  // The Settings card says it too, and the badge carries the dot.
  await page.locator('#undo').evaluate(() => {});
  await page.goto(SITE + ISSUE); await W(page, 1800);
  await page.locator('.tabbtn[data-t="pages"]').click(); await W(page);
  await page.locator('#main .pages .pg[data-a="page"]').nth(1).click(); await W(page, 400);
  await page.locator('#sheet [data-a="stage-toggle"]').first().click(); await W(page, 600);
  await page.keyboard.press('Escape'); await W(page, 300);
  await page.goto(SITE + '#/settings'); await W(page, 800);
  const line = page.locator('[data-sec="s-sync"] .loosel');
  ok('the Sync card names the changes only this device has', await line.isVisible() && /This device has changes GitHub doesn't have\. GitHub's copy is from Dec 6/.test(await line.textContent()), await line.textContent());
  ok("the Sync card's badge carries the dot next to Off", await page.locator('[data-sec="s-sync"] .secbadge .syncdot.loose').count() === 1 && (await page.locator('[data-sec="s-sync"] .secbadge').textContent()).trim() === 'Off');
  await page.locator('[data-sec="s-sync"]').screenshot({ path: SHOTS + '/sync-card-ipad.png' });
  await ctx.close();
}
{
  // Changes made here before this version: newer than GitHub's copy and different, so the dot shows from the start.
  const { ctx, page } = await tracker(devices['iPhone 13'], LOCAL_NEWER, BASE);
  await page.goto(SITE + ISSUE); await W(page, 2000);
  const h = await heart(page), s = await syncOf(page);
  ok('older changes that never went up get a dot once the device reads GitHub\'s copy', h.dot && s.ahead && !s.same, { h, s });
  ok('its words name GitHub\'s copy from Dec 6 and the last change here on Dec 9', /GitHub's copy is from Dec 6 at .*, and the last change here was Dec 9 at/.test(h.tip), h.tip);
  await page.locator('.crow').screenshot({ path: SHOTS + '/heart-dot-phone.png' });
  await ctx.close();
}
{
  // GitHub has a newer copy and this device changed nothing: no dot, and the words say GitHub is newer.
  const { ctx, page } = await tracker({ viewport: { width: 1280, height: 900 } }, BASE, GH_NEWER);
  await page.goto(SITE + ISSUE); await W(page, 2000);
  const h = await heart(page);
  ok('when GitHub has a newer copy from another device, no dot, and the words say so', !h.dot && /GitHub has a newer copy, from Dec 10 at .*, that another device saved\./.test(h.tip), h);
  await ctx.close();
}
{
  // GitHub can't be reached, but this device remembers a change it made with sync off.
  const { ctx, page } = await tracker({ viewport: { width: 1280, height: 900 } }, LOCAL_NEWER, 'down', { '-sync': JSON.stringify({ loose: T9 }) });
  await page.goto(SITE + ISSUE); await W(page, 2000);
  const h = await heart(page), s = await syncOf(page);
  ok('without GitHub, a remembered loose change still shows the dot', h.dot && s.ahead && !s.gh, { h, s });
  ok('and its words say since when', /it has changes GitHub doesn't have, made since Dec 9 at/.test(h.tip), h.tip);
  await ctx.close();
}
{
  // No copy on GitHub at all.
  const { ctx, page } = await tracker({ viewport: { width: 1280, height: 900 } }, LOCAL_NEWER, 'none');
  await page.goto(SITE + ISSUE); await W(page, 2000);
  const h = await heart(page);
  ok('with no copy on GitHub, the dot shows and the words say it all lives here', h.dot && /GitHub has no copy of your progress yet, so it all lives here\. Tap to see how to connect it\./.test(h.tip), h);
  await ctx.close();
}
{
  // A connected device whose changes are stuck behind a sync problem.
  const { ctx, page } = await tracker({ viewport: { width: 1280, height: 900 } }, LOCAL_NEWER, BASE, { '-github-key': 'github_pat_' + 'x'.repeat(30), '-sync': JSON.stringify({ sha: 'abc', dirty: true, syncedAt: T6 }) });
  await page.goto(SITE + ISSUE); await W(page, 2000);
  const h = await heart(page);
  ok('a sync problem with changes waiting shows the red heart and the dot', /s-error/.test(h.cls) && h.dot, h);
  ok('its words say changes made since the last sync haven\'t reached GitHub', /Sync ran into a problem, so changes made here since Dec 6 at .* haven't reached GitHub yet\./.test(h.tip), h.tip);
  await page.locator('.syncheart').click(); await W(page, 400);
  ok('the Sync sheet says the same', /Changes made here since Dec 6 at .* haven't reached GitHub yet\./.test(await page.locator('#sheet').textContent()));
  await page.locator('.crow').screenshot({ path: SHOTS + '/heart-error-dot.png' });
  await ctx.close();
}
{
  // Disconnecting a device with changes that never went up keeps them loose.
  const { ctx, page } = await tracker({ viewport: { width: 1280, height: 900 } }, LOCAL_NEWER, BASE, { '-github-key': 'github_pat_' + 'x'.repeat(30), '-sync': JSON.stringify({ sha: 'abc', dirty: true, syncedAt: T6 }) });
  await page.goto(SITE + '#/settings'); await W(page, 1500);
  await page.locator('[data-a="sync-off"]').click(); await W(page, 1500);
  const s = await syncOf(page), h = await heart(page);
  ok('disconnecting with changes that never went up keeps them as loose changes, with the dot', s.loose > 0 && s.ahead && /s-off/.test(h.cls) && h.dot, { s, h });
  await ctx.close();
}

// ================= row 125: bigger controls on touch screens =================
async function sizes(page) {
  return page.evaluate(() => {
    const hs = sel => [...document.querySelectorAll(sel)].filter(e => e.offsetParent).map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
    return { coarse: matchMedia('(pointer: coarse)').matches, crumbs: hs('.crumb'), hero: hs('.heroseg button') };
  });
}
for (const [name, dev, touch] of [['iPad sideways', devices['iPad Pro 11 landscape'], true], ['phone', devices['iPhone 13'], true], ['computer', { viewport: { width: 1280, height: 900 } }, false]]) {
  const { ctx, page } = await tracker(dev, BASE, BASE, { '-sections': JSON.stringify({ 'pr-colors': true, 's-stages': true }), '-psec': JSON.stringify({ plib: true }) });
  await page.goto(SITE + ISSUE); await W(page, 1200);
  await page.locator('.tabbtn[data-t="pages"]').click(); await W(page);
  const a = await sizes(page);
  await page.goto(SITE + '#/p/crucibleborn'); await W(page, 700);
  const x = await page.locator('.ppill .x').evaluateAll(els => els.map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  const gap = await page.locator('.ppill').first().evaluate(p => { const x = p.querySelector('.x').getBoundingClientRect(), r = p.getBoundingClientRect(); return Math.round(r.right - x.right); });
  await page.goto(SITE + '#/settings'); await W(page, 700);
  const sw = await page.locator('[data-sec="s-stages"] .tg.mini').evaluateAll(els => els.map(e => Math.round(e.getBoundingClientRect().height)));
  const min = Math.min(...a.crumbs.map(v => v[1]), ...a.hero.map(v => v[1]), ...x.map(v => v[1]), ...x.map(v => v[0]), ...sw);
  if (touch) ok(`on the ${name} the crumbs, view switches, papers' × and stage switches are at least 36 tall`, a.coarse && a.crumbs.length === 3 && a.hero.length >= 4 && x.length > 3 && sw.length > 1 && min >= 36 && gap >= 3, { a, x, sw, gap });
  else ok('on a computer they stay their old sizes', !a.coarse && a.crumbs.every(v => v[1] < 32) && a.hero.every(v => v[1] < 32) && x.every(v => v[1] === 26) && sw.every(v => v === 28), { a, x, sw });
  if (touch) { await page.goto(SITE + ISSUE); await W(page, 900); await page.screenshot({ path: `${SHOTS}/touch-${name.replace(/\W+/g, '-')}.png` }); }
  ok(`on the ${name} nothing runs off the side`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
}

// ================= row 126: Settings groups fold =================
{
  const { ctx, page } = await tracker(devices['iPad Pro 11 landscape'], LOCAL_NEWER, BASE);
  await page.goto(SITE + '#/settings'); await W(page, 1800);
  const heads = page.locator('.setup-head[data-a="setgrp-fold"]');
  ok('each of the three groups has a heading that folds it', await heads.count() === 3 && JSON.stringify(await heads.allTextContents()) === JSON.stringify(['This device', 'This comic', 'All your comics']) && (await heads.evaluateAll(els => els.every(e => e.getAttribute('aria-expanded') === 'true'))));
  ok('a heading explains itself on hover and hold', /This comic: its name, issue count and page size.*Tap to fold the whole group up\. This device remembers which groups you keep open\./.test(await heads.nth(1).getAttribute('title')), await heads.nth(1).getAttribute('title'));
  const tall0 = await page.evaluate(() => document.documentElement.scrollHeight);
  await heads.nth(1).click(); await W(page, 300);
  const g = page.locator('.setgrp[data-g="comic"]');
  ok('tapping This comic folds its cards away', await g.evaluate(e => e.classList.contains('shut')) && await g.locator('.setgrp-in').isHidden() && await g.locator('[data-sec="s-stages"]').isHidden());
  ok('a shut group lists what is inside it', await g.locator('.setgrp-sum').isVisible() && /The Crucibleborn · Page stages · Cover and insert pages · Extras page types · Issue checklist/.test(await g.locator('.setgrp-sum').textContent()), await g.locator('.setgrp-sum').textContent());
  ok('its hover words now say it opens', /Tap to open the whole group\./.test(await heads.nth(1).getAttribute('title')));
  await heads.nth(0).click(); await W(page, 300);
  ok('a shut This device keeps the dot for changes only this device has', await page.locator('.setgrp[data-g="device"] .setup-head .syncdot.grp.waiting').count() === 1);
  await heads.nth(2).click(); await W(page, 300);
  const tall1 = await page.evaluate(() => document.documentElement.scrollHeight);
  ok('with all three shut, Settings fits on one screen', tall0 > 1600 && tall1 <= 834, { tall0, tall1 });
  await page.screenshot({ path: SHOTS + '/settings-shut-ipad.png' });
  ok('this device remembers which groups are shut', JSON.parse(await page.evaluate(k => localStorage.getItem(k + '-setfold'), KEY)).sort().join() === 'comic,device,every');
  await page.reload(); await W(page, 1500);
  ok('and they stay shut after a reload', await page.locator('.setgrp.shut').count() === 3 && await page.locator('.setgrp-in:visible').count() === 0);
  await page.locator('.setup-head[data-g="device"]').click(); await W(page, 300);
  ok('opening one shows its cards again', await page.locator('[data-sec="s-sync"]').isVisible() && await page.locator('.setgrp[data-g="device"] .setgrp-sum').isHidden() && await page.locator('.setgrp[data-g="device"] .setup-head .syncdot').count() === 0);
  await page.screenshot({ path: SHOTS + '/settings-device-open-ipad.png' });
  await ctx.close();
}
{
  // Phone, and a view-only visitor can fold them too.
  const { ctx, page } = await tracker(devices['iPhone 13'], BASE, BASE);
  await page.goto(SITE + '#/settings'); await W(page, 1200);
  await page.locator('.setup-head[data-g="every"]').click(); await W(page, 300);
  ok('on a phone a group folds the same way', await page.locator('.setgrp[data-g="every"].shut').count() === 1 && await page.locator('[data-sec="s-backup"]').isHidden());
  await page.screenshot({ path: SHOTS + '/settings-phone.png', fullPage: true });
  await ctx.close();
}

// ================= row 127: a soft eraser for pasted pieces =================
const SEED = [{ id: 'm0', t: 'pen', c: '#3d2b56', s: 9, p: [150, 300, 450, 300] }];
async function thumb(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(BASE)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async () => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 620; const g = c.getContext('2d'); g.fillStyle = '#ff3399'; g.fillRect(0, 0, 400, 620);
    const blob = await new Promise(r => c.toBlob(r, 'image/png'));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'one.png', { type: 'image/png' }));
    const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await W(page, 1200);
  if (await page.locator('#imp [data-a="imp-go"]').count()) { await page.locator('#imp [data-a="imp-go"]').click(); for (let i = 0; i < 40 && !(await page.locator('#imp').isHidden()); i++) await W(page, 200); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); } }
  await page.keyboard.press('Escape'); await W(page, 150);
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
  return { ctx, page };
}
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
async function dragU(page, pts, steps = 6) {
  const q = []; for (const [x, y] of pts) q.push(await atU(page, x, y));
  await page.mouse.move(q[0].x, q[0].y); await page.mouse.down();
  for (let i = 1; i < q.length; i++) await page.mouse.move(q[i].x, q[i].y, { steps });
  await page.mouse.up(); await W(page, 150);
}
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 120); };
const clip = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.clip || null)));
const pieceAt = (page, id, fx, fy) => page.evaluate(async ([id, fx, fy]) => {
  const p = await window.__thumbthumb.pic(id); if (!p) return null;
  const im = new Image(); im.src = p.full; await im.decode();
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  return [...g.getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data];
}, [id, fx, fy]);
// The color of one spot on the screen, read from a screenshot.
async function pixel(page, x, y) {
  const b64 = (await page.screenshot({ clip: { x: Math.round(x), y: Math.round(y), width: 1, height: 1 } })).toString('base64');
  return page.evaluate(async b64 => { const bm = await createImageBitmap(await (await fetch('data:image/png;base64,' + b64)).blob()); const c = document.createElement('canvas'); c.width = c.height = 1; const g = c.getContext('2d'); g.drawImage(bm, 0, 0); return [...g.getImageData(0, 0, 1, 1).data]; }, b64);
}
const setSlider = (page, sel, v) => page.locator(sel).evaluate((el, v) => { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }, v);
{
  const { ctx, page } = await thumb(devices['iPad Pro 11 landscape']);
  // a pasted piece to work on
  await tool(page, 'sel');
  await dragU(page, [[560, 120], [900, 420]]);
  await page.locator('#ed [data-a="ed-dup"]').click();
  for (let i = 0; i < 30 && (await page.evaluate(() => window.__thumbthumb.ed.tool)) !== 'move'; i++) await W(page, 100);
  const pc = (await marks(page)).slice(-1)[0];
  ok('a pink pasted piece to fade', pc && pc.t === 'img', pc);
  await tool(page, 'eraser');
  const eop = '#ed .edright .edopts input[data-f="ed-eop"]';
  ok("the eraser's choices have an Opacity slider, at 100% to start", await page.locator(eop).count() === 1 && await page.locator(eop).inputValue() === '100');
  const tip = await page.locator('#ed .edright .edopts label.slide:has(input[data-f="ed-eop"])').getAttribute('title');
  ok('the slider explains that it fades pasted pieces and leaves the rest alone', /How much the eraser takes off a pasted piece\. 100% rubs it out all the way, and lower fades it, a little more with each stroke\. Pen strokes, lines, boxes and balloons still come off whole\./.test(tip), tip);
  ok("the eraser's hint mentions fading", /or fades it when Opacity is under 100%/.test(await page.locator('#ed .edright .edopts .edhint').textContent()));
  const order = await page.locator('#ed .edright .edopts input[type="range"]').evaluateAll(els => els.map(e => e.dataset.f));
  ok('Opacity comes before Size, the way the pen has them', JSON.stringify(order) === '["ed-eop","ed-px"]', order);
  await setSlider(page, eop, 50); await W(page, 150);
  ok('sliding it sets the eraser to 50% and this device remembers it', await page.evaluate(() => window.__thumbthumb.ed.eop) === 0.5 && JSON.parse(await page.evaluate(() => localStorage.getItem('thumbthumb-editor'))).eop === 0.5);
  await page.screenshot({ path: SHOTS + '/eraser-options-ipad.png' });
  const cy = pc.y + pc.h / 2;
  await dragU(page, [[pc.x + 40, cy], [pc.x + pc.w - 40, cy]]);
  let pm = (await marks(page)).find(m => m.id === pc.id);
  ok('a stroke across the piece keeps the eraser\'s 50%', pm && pm.er && pm.er.length === 1 && pm.er[0].o === 0.5, pm && pm.er);
  ok('the page draws it as a half see-through stroke in the mask', await page.evaluate(() => [...document.querySelectorAll('#ed .edink mask path')].some(p => p.getAttribute('stroke-opacity') === '0.5')));
  // On screen, with the picture hidden so the page under the piece is white, the stroke shows the piece at half.
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 250);
  const mid = await atU(page, pc.x + pc.w / 2, cy), top = await atU(page, pc.x + pc.w / 2, pc.y + 25);
  const onScreen = [await pixel(page, mid.x, mid.y), await pixel(page, top.x, top.y)];
  ok('on screen the rubbed stroke shows the pink piece at half over the white page', Math.abs(onScreen[1][1] - 51) <= 8 && Math.abs(onScreen[0][1] - 153) <= 10 && Math.abs(onScreen[0][2] - 204) <= 10, onScreen);
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 200);
  const shown = await page.evaluate(([x, y]) => {
    const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect();
    return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z };
  }, [pc.x + pc.w / 2, cy]);
  await page.screenshot({ path: SHOTS + '/eraser-soft-ipad.png', clip: { x: shown.x - 160, y: shown.y - 140, width: 320, height: 280 } });
  // pen strokes still come off whole
  await dragU(page, [[300, 260], [300, 340]]);
  ok('a pen stroke still comes off whole at 50%', !(await marks(page)).some(m => m.id === 'm0'));
  // on a canvas: half gone where it was rubbed once, a quarter left where it was rubbed twice
  await dragU(page, [[pc.x + pc.w / 2 - 20, cy], [pc.x + pc.w / 2 + 20, cy]]);
  pm = (await marks(page)).find(m => m.id === pc.id);
  ok('a second stroke is a stroke of its own', pm.er.length === 2 && pm.er.every(q => q.o === 0.5), pm.er);
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 150);
  await tool(page, 'sel');
  await dragU(page, [[pc.x, pc.y], [pc.x + pc.w, pc.y + pc.h]]);
  await page.locator('#ed .edundo [data-a="ed-copy"]').click();
  for (let i = 0; i < 30 && !(await clip(page) || {}).pic; i++) await W(page, 100);
  const cid = (await clip(page)).pic;
  const once = await pieceAt(page, cid, 0.2, 0.5), twice = await pieceAt(page, cid, 0.5, 0.5), kept = await pieceAt(page, cid, 0.5, 0.15);
  ok('drawn on a canvas, a soft stroke leaves half the piece, and two leave a quarter', once && Math.abs(once[3] - 128) <= 6 && twice && Math.abs(twice[3] - 64) <= 6 && kept && kept[3] === 255, { once, twice, kept });
  await page.locator('#ed .edlaylist [data-a="ed-lay-hide"][data-v="pic"]').click(); await W(page, 150);
  // at 100% it cuts all the way, as before
  await tool(page, 'eraser');
  await setSlider(page, eop, 100); await W(page, 100);
  await dragU(page, [[pc.x + 40, pc.y + 50], [pc.x + pc.w - 40, pc.y + 50]]);
  pm = (await marks(page)).find(m => m.id === pc.id);
  ok('at 100% a stroke cuts through, with no opacity saved', pm.er.length === 3 && !('o' in pm.er[2]), pm.er[2]);
  // through a save and a reload
  await page.locator('#ed [data-a="ed-done"]').click(); await W(page, 600);
  ok('the board tile fades the piece too', await page.evaluate(() => [...document.querySelectorAll('#board .tile.story[data-k="0"] svg mask path')].some(p => p.getAttribute('stroke-opacity') === '0.5')));
  await page.reload(); await W(page, 900);
  pm = (await marks(page)).find(m => m.id === pc.id);
  ok('a reload keeps each stroke\'s opacity', pm.er.length === 3 && pm.er[0].o === 0.5 && pm.er[1].o === 0.5 && !('o' in pm.er[2]), pm.er);
  await ctx.close();
}
{
  // A phone gets the slider too, in its bar.
  const { ctx, page } = await thumb(devices['iPhone 13']);
  await tool(page, 'eraser');
  ok('a phone has the Opacity slider in its bar', await page.locator('#ed .edopts input[data-f="ed-eop"]').count() === 1);
  await page.screenshot({ path: SHOTS + '/eraser-phone.png' });
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
