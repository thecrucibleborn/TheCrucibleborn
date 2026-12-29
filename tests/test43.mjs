// The tracker explains every control: a title in plain words on each button, link, switch, field and fold, so a mouse
// shows it on hover and holding it on a touch screen shows it in a bubble. Walks the home screen, the Issues screen,
// Settings, all four issue tabs, a page card and the sheets that open from them, on an iPad held upright, then the
// main screens on an iPad held sideways, a phone and a computer. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel: !!panel });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o || {});
const now = Date.UTC(2026, 11, 9, 8, 0);
const data = { v: 20, updatedAt: now, settings: { deadlines: true, hours: true, celebrate: false, motion: false, mascot: 'book' },
  papers: [{ id: 'babyblue', name: 'Baby blue', hex: '#bfe4fa', builtin: true }, { id: 'yellow', name: 'Yellow', hex: '#fff07a', builtin: true }, { id: 'mine', name: 'Astrobrights Pink', hex: '#ff6fae' }],
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: true, wordLimit: 150,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c'), stage('pencils', 'Pencils', 'pencil', '#9ad0ff'), stage('inks', 'Inks', 'ink', '#c5a3ff', true)],
    checklist: [{ id: 'c1', name: 'Script written' }, { id: 'c2', name: 'Test print checked' }],
    ptypes: [{ id: 'comp', name: 'Compendium entry', items: ['Draft', 'Lettered'] }],
    issues: [
      { id: 'iss1', n: 1, title: 'The Birth', pages: 6, target: '2027-02-01', colors: { story: 'babyblue', insert: 'yellow', match: true }, copies: 50, notes: 'Remember the insert.',
        todos: [{ id: 't1', text: 'Buy staples', done: false }], ck: { c1: true },
        script: 'PAGE 1\nP1 The convent at dawn.\nCAPTION: Long ago.\nPAGE 2\nP1 Aim runs.\n',
        xp: [{ id: 'x1', type: 'comp', place: 'after', name: 'Compendium entry', items: [{ id: 'i1', text: 'Draft', done: false }], s: 0 }],
        pg: [pg('g1', { d: { thumbs: 1 }, note: 'Fix the sky', script: 'P1 The convent at dawn.\nCAPTION: Long ago.', fx: [{ id: 'f1', text: 'Add Hymni chin', done: false }, { id: 'f2', text: 'Eye highlights', done: true }], pn: [{ id: 'n1', d: {} }, { id: 'n2', d: {} }] }),
          pg('g2', { tt: { moved: 3 } }), pg('g3', { sk: { pencils: true } }), pg('g4'), pg('g5'), pg('g6')] },
      { id: 'iss2', n: 2, pages: 0, colors: { match: true }, xp: [], pg: [] }] }],
  checkpoints: [{ id: 'cp1', name: 'Before the paste', at: now - 3600e3, sha: 'abc123' }], log: [], lastBackup: 0 };

async function context(dev, withKey) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block', hasTouch: !!dev.hasTouch || !!dev.isMobile });
  await ctx.route('https://api.github.com/**', r => {
    const u = r.request().url(), m = r.request().method();
    if (m === 'PUT') return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ content: { sha: 's1' }, commit: { sha: 'c1' } }) });
    if (/\/commits/.test(u)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([{ sha: 'abc123', commit: { message: 'Checkpoint: Before the paste', author: { date: new Date(now - 3600e3).toISOString() } } }, { sha: 'def456', commit: { message: 'Update progress tracker data', author: { date: new Date(now - 7200e3).toISOString() } } }]) });
    return r.fulfill({ status: 404, contentType: 'application/json', body: '{}' });
  });
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, key]) => {
    if (location.protocol !== 'http:' || sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s);
    if (key) localStorage.setItem(k + '-github-key', 'github_pat_' + 'A'.repeat(70));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), withKey]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', d => d.dismiss());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);
const missing = new Map(), weak = new Map();
let seen = 0;
// Every visible control needs words of its own, or the words of the button, link or label around it. Words that end in
// an ellipsis are cut short, and dashes or leftovers from code don't belong in them.
async function scan(page, where) {
  const rows = await page.evaluate(() => {
    const vis = el => { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; const s = getComputedStyle(el); return s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden], [aria-hidden="true"]:not([data-a])'); };
    const CTRL = 'button, a[href], [data-a], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab]';
    return [...document.querySelectorAll(CTRL)].filter(el => vis(el) || (el.matches('input[type=file]') && vis(el.closest('label') || el))).filter(el => !(el.parentElement && el.parentElement.closest(CTRL) && !el.matches('input, select, textarea'))).map(el => {
      const host = el.title ? el : el.closest('[title]');
      const good = !!host && (host === el || host.matches('label, button, a, summary, [data-a], [role=button], [role=tab]'));
      return { id: `${el.tagName.toLowerCase()} ${el.getAttribute('data-a') || el.getAttribute('data-f') || el.getAttribute('name') || ''} "${(el.getAttribute('aria-label') || el.textContent || el.placeholder || '').replace(/\s+/g, ' ').trim().slice(0, 40)}"`, tip: good ? host.title : '' };
    });
  });
  for (const r of rows) {
    seen++;
    if (!r.tip) { if (!missing.has(r.id)) missing.set(r.id, where); continue; }
    const bad = /[–—]|(\.\.\.|…)$|undefined|NaN|\[object|\$\{|\bnull\b/.test(r.tip) ? 'odd words' : r.tip.trim().split(/\s+/).length < 3 ? 'too short' : '';
    if (bad && !weak.has(r.id)) weak.set(r.id, `${where}: ${bad}: ${r.tip}`);
  }
}
const click = async (page, sel, ms) => { const l = page.locator(sel).first(); if (!(await l.count()) || !(await l.isVisible())) return false; await l.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); try { await l.click({ timeout: 4000 }); } catch (e) { return false; } await W(page, ms); return true; };
// Opens every folded section and fold on the screen, so their insides get checked too.
async function openAll(page) {
  for (let k = 0; k < 3; k++) {
    await page.evaluate(() => { document.querySelectorAll('details:not([open])').forEach(d => { d.open = true; }); });
    const shut = page.locator('#main .sechead[aria-expanded="false"], #main .sectog:not(.end)[aria-expanded="false"]');
    const n = await shut.count();
    if (!n) break;
    for (let i = 0; i < n; i++) { const l = shut.first(); if (await l.isVisible().catch(() => false)) { await l.click(); await W(page, 120); } }
  }
  await W(page, 200);
}
const closeSheet = async page => { await click(page, '#sheet button[data-a="sheet-close"]', 300); if (await page.locator('#sheet .panel').isVisible().catch(() => false)) await page.keyboard.press('Escape'); await W(page, 250); };

// ---- the full walk, on an iPad held upright ----
{
  const { ctx, page } = await context({ ...devices['iPad Pro 11'], deviceScaleFactor: 1 }, true);
  await page.goto(SITE + '#/'); await W(page, 900);
  await openAll(page); await scan(page, 'home');
  await page.goto(SITE + '#/p/crucibleborn'); await W(page, 700);
  await openAll(page); await scan(page, 'Issues screen');
  await page.goto(SITE + '#/settings'); await W(page, 700);
  await openAll(page); await scan(page, 'Settings');
  if (await click(page, '[data-a="stg-style"]', 400)) { await scan(page, 'stage icon and color'); await closeSheet(page); }
  if (await click(page, '[data-a="sync-info"]', 400)) { await scan(page, 'sync details'); await closeSheet(page); }
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 900);
  for (const t of ['pages', 'script', 'print', 'list']) {
    await click(page, `[data-a="tab"][data-t="${t}"]`, 400);
    await openAll(page);
    await page.evaluate(() => { const n = document.querySelector('#main .fxname[aria-expanded="false"]'); if (n) n.click(); });
    await W(page, 200);
    await scan(page, 'issue tab ' + t);
  }
  await click(page, '[data-a="tab"][data-t="pages"]', 400);
  await click(page, '[data-a="hero-view"][data-v="map"]', 300); await openAll(page); await scan(page, 'book map');
  await click(page, '[data-a="hero-view"][data-v="bar"]', 300);
  if (await click(page, 'button[data-a="hero-more"]', 300)) await scan(page, 'stage bars');
  if (await click(page, '#main .chip[data-a="chip-filter"]', 300)) { await scan(page, 'highlighting'); await click(page, '#main .btn[data-a="chip-filter"]', 300); }
  if (await click(page, '[data-a="pview"][data-v="list"]', 300)) { await scan(page, 'panels view'); await click(page, '[data-a="pview"][data-v="grid"]', 300); }
  // the page card, with everything open
  await click(page, '.pg[data-p="0"]', 500);
  await page.evaluate(() => document.querySelectorAll('#sheet details:not([open])').forEach(d => { d.open = true; }));
  for (const t of ['script', 'pic']) { const b = page.locator(`#sheet [data-a="ptab"][data-t="${t}"]:not(.on)`).first(); if (await b.count()) { await b.click(); await W(page, 250); } await scan(page, 'page card ' + t); }
  if (await click(page, '#sheet [data-a="note-edit"]', 300)) { await scan(page, 'editing notes'); await click(page, '#sheet [data-a="note-done"]', 300); }
  if (await click(page, '#sheet [data-a="fx-edit"]', 300)) { await scan(page, 'changing touch-up words'); await click(page, '#sheet [data-a="fx-edit-cancel"]', 300); }
  if (await click(page, '#sheet [data-a="clr-open"]', 400)) { await scan(page, 'clear this page'); await click(page, '#sheet [data-a="clr-back"]', 300); }
  if (await click(page, '#sheet [data-a="del-open"]', 400)) { await scan(page, 'delete this page'); await click(page, '#sheet [data-a="clr-back"]', 300); }
  await click(page, '#sheet [data-a="sheet-next"]', 400); await scan(page, 'page card 2');
  await closeSheet(page);
  // sheets that open from the issue
  await click(page, '[data-a="tab"][data-t="pages"]', 400); await openAll(page);
  for (const [sel, name] of [['[data-a="bulk"]', 'catch up'], ['[data-a="rs-open"]', 'go back in time'], ['[data-a="clr-open"][data-scope="issue"]', 'clear this issue'], ['[data-a="xp-open"]', 'extras page'], ['#main [data-a="extra"]', 'cover or insert page'], ['[data-a="find-sheet"]', 'find']]) {
    if (!(await click(page, sel, 600))) { ok(`${name} opens`, false); continue; }
    if (name === 'find') { await page.locator('#sheet [data-f="sfind"]').fill('convent'); await W(page, 400); }
    if (name === 'go back in time') { await W(page, 600); await scan(page, name); if (await click(page, '#sheet [data-a="rs-pick"]', 700)) await scan(page, 'a save'); }
    await page.evaluate(() => document.querySelectorAll('#sheet details:not([open])').forEach(d => { d.open = true; }));
    await scan(page, name);
    if (name === 'cover or insert page') { ok('edit a page opens', await click(page, '#sheet [data-a="pe-open"]', 500)); await scan(page, 'edit a page'); }
    await closeSheet(page);
  }
  await click(page, '[data-a="tab"][data-t="list"]', 400); await openAll(page);
  if (await click(page, '[data-a="fx-bulk"]', 400)) { await scan(page, 'touch-up on several pages'); await closeSheet(page); }
  if (await click(page, '#main [data-a="fx-rename"]', 400)) { await scan(page, 'rename a touch-up'); await closeSheet(page); }
  await click(page, '[data-a="tab"][data-t="print"]', 400); await openAll(page);
  if (await click(page, '#main [data-a="color-pick"]', 400)) { await scan(page, 'paper picker'); await closeSheet(page); }
  await click(page, '[data-a="tab"][data-t="script"]', 400); await openAll(page);
  const box = page.locator('#main textarea[data-f="imptext"]').first();
  if (await box.count() && await box.isVisible()) { await box.fill('PAGE 1\nP1 Dawn.\nPAGE 2\nP1 Run.\nP2 Fall.\nPAGE 3\nP1 Stop.'); await W(page, 500); await scan(page, 'script paste preview'); }
  else if (await click(page, '#main [data-a="imp-new"]', 400)) await scan(page, 'new script version');
  // hold to explain, on a page tile and a tab
  const hold = async sel => {
    const b = await page.locator(sel).first().boundingBox(), cdp = await page.context().newCDPSession(page), pt = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [pt] }); await W(page, 700);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await W(page, 150);
  };
  await click(page, '[data-a="tab"][data-t="pages"]', 400);
  await hold('[data-a="tab"][data-t="print"]');
  ok('holding a tab shows its explanation', /Plan the print run, with page counts/.test(await page.locator('.holdtip').textContent().catch(() => '')));
  ok("and letting go doesn't switch tabs", await page.locator('[data-a="tab"][data-t="pages"]').getAttribute('aria-selected') === 'true');
  await W(page, 2700);
  await hold('.pg[data-p="2"]');
  ok('holding a page tile shows what it is and what tapping does', /^Open page 3's card \(/.test(await page.locator('.holdtip').textContent().catch(() => '')));
  ok("and letting go doesn't open the page", !(await page.locator('#sheet .panel').isVisible().catch(() => false)));
  await ctx.close();
}
// ---- the main screens on an iPad held sideways, a phone and a computer ----
for (const [dev, name] of [[devices['iPad Pro 11 landscape'], 'iPad sideways'], [devices['iPhone 13'], 'phone'], [{ viewport: { width: 1366, height: 900 } }, 'computer']]) {
  const { ctx, page } = await context({ ...dev, deviceScaleFactor: 1 }, true);
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 900);
  await openAll(page); await scan(page, name + ', Pages tab');
  await click(page, '.pg[data-p="0"]', 500); await scan(page, name + ', page card'); await closeSheet(page);
  await page.goto(SITE + '#/settings'); await W(page, 700); await openAll(page); await scan(page, name + ', Settings');
  if (name === 'computer') {
    const tip = await page.locator('[data-a="backup-save"]').getAttribute('title');
    ok('on a computer, hovering shows the full words', /^Save everything in the tracker to a backup file/.test(tip || ''), tip);
  }
  await ctx.close();
}
// ---- someone viewing her shared tracker sees explanations too ----
{
  const ctx = await browser.newContext({ ...devices['iPad Pro 11'], deviceScaleFactor: 1, serviceWorkers: 'block', hasTouch: true });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => (/progress\.json/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) }) : r.fulfill({ status: 404, body: '' })));
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 1500);
  await openAll(page); await scan(page, 'viewer, Pages tab');
  await click(page, '.pg[data-p="0"]', 500); await scan(page, 'viewer, page card');
  await ctx.close();
}
ok(`every control has words of its own (${seen} looked at)`, missing.size === 0, [...missing].map(([k, v]) => `${v}: ${k}`));
ok('none of the words are cut short, odd or too short', weak.size === 0, [...weak.values()]);
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
