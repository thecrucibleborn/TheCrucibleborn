// Phase 13 part A: the tracker's quick wins. The ThumbThumb button on an issue's top bar and in a page's card (the blue
// card on the Pages tab is gone), and the tracker's icon on ThumbThumb's Tracker button. The Issues screen says what its
// numbers count, and an issue counts as started once anything in it is checked off. Stage bars show whole pages and a
// share of panels, never part of a page. A key under the page tiles. The Checklist tab counts checklist steps and to-dos.
// Suggested touch-ups leave out what the page has and start folded. The big button says Check off. Mark done for a
// touch-up on one page. Clears start with nothing picked. Start over asks for ERASE and Undo brings it back. The page
// count stays on the Pages tab, and new blank extras ask first. Makes its own data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color) => ({ id, name, icon, color, on: true, custom: false, panel: true });
const pg = (id, extra) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, extra || {});
const pn = (id, d) => ({ id, d: d || {} });
const fx = (id, text, o) => Object.assign({ id, text, done: false }, o || {});
const data = {
  v: 21, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c'), stage('pencils', 'Pencils', 'pencil', '#8fd6ff')],
    checklist: [{ id: 'script', name: 'Script written' }, { id: 'layout', name: 'Laid out' }, { id: 'print', name: 'Print run done' }],
    issues: [
      { id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', match: true }, xp: [], ck: { script: true }, todos: [{ id: 't1', text: 'Call the printer', done: false }],
        pg: [
          pg('g1', { pn: [pn('a', { thumbs: true }), pn('b'), pn('c'), pn('d')], fx: [fx('f1', 'Add sigils', { pl: 'a' }), fx('f2', 'Sun sunnier', { done: true })], note: 'watch the gutter' }),
          pg('g2', { d: { thumbs: true }, pn: [pn('e', { thumbs: true }), pn('f', { thumbs: true })] }),
          pg('g3', { d: { thumbs: true } }),
          pg('g4', { fx: [fx('f4', 'Add sigils')] }), pg('g5', { fx: [fx('f5', 'Fix hands')] }), pg('g6', { fx: [fx('f6', 'Sun sunnier')] }), pg('g7'), pg('g8')] },
      { id: 'iss2', n: 2, pages: 0, colors: { story: 'babyblue', match: true }, xp: [], ck: { script: true }, pg: [] },
      { id: 'iss3', n: 3, pages: 4, colors: { story: 'babyblue', match: true }, xp: [], pg: [pg('h1'), pg('h2'), pg('h3'), pg('h4')] },
      { id: 'iss4', n: 4, pages: 4, colors: { story: 'babyblue', match: true }, xp: [], ck: { layout: true }, pg: [pg('k1'), pg('k2'), pg('k3'), pg('k4')] },
      { id: 'iss5', n: 5, pages: 0, colors: { story: 'babyblue', match: true }, xp: [], pg: [] }
    ] }],
  log: [], lastBackup: 0
};
async function open(dev, o) {
  const ctx = await browser.newContext({ ...(dev || devices['iPad Pro 11 landscape']), serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  if (o && o.viewer) await ctx.route(/progress\.json/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) }));
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); }, [KEY, JSON.stringify(data)]);
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('dialog', d => { errs.push('dialog: ' + d.message()); d.dismiss(); });
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);
const text = (page, sel) => page.locator(sel).first().evaluate(e => e.textContent.replace(/\s+/g, ' ').trim());
const toastText = page => page.evaluate(() => { const t = document.querySelector('#toast'); return t ? t.textContent : ''; });
const iss = (page, n) => page.evaluate(n => JSON.parse(JSON.stringify(window.__cbp.state.projects[0].issues[n - 1])), n);

// ================= the Issues screen and Home =================
{
  const { ctx, page } = await open();
  await page.goto(SITE + '#/p/crucibleborn'); await W(page, 800);
  ok('the big percent says it covers every issue', /of all 5 issues/.test(await text(page, '.hero .pct-big')), await text(page, '.hero .pct-big'));
  const stats = await page.locator('.hero .stat').allTextContents();
  ok('the steps box counts the issues with pages', stats.some(s => /2 of 32/.test(s.replace(/\s+/g, ' ')) && /in the 3 issues with pages/.test(s)), stats);
  ok('an issue counts as started once anything in it is checked off', stats.some(s => /3 of 5/.test(s.replace(/\s+/g, ' ')) && /issues started/.test(s)), stats);
  const cards = await page.locator('.issues .icard .irow.sub > span:first-child').allTextContents();
  ok('a stage partway shows whole pages and a share of panels, never part of a page', cards.some(c => c === 'Thumbnails: 2 of 8 pages done, 33% of panels'), cards);
  ok('an issue with only its checklist started says no story pages are checked off', cards.includes('No story pages checked off yet') && cards.includes('Nothing checked off yet'), cards);
  const p4 = await text(page, '.issues a.icard[href$="/i/4"] .ipct');
  ok('a little progress shows as a small percent instead of 0%', /^\d\.\d%$/.test(p4), p4);
  ok('the shelf is called Not set up yet', /Not set up yet/.test(await text(page, '.sec[data-sec="pr-later"] .sectitle')));
  await page.locator('.hero [data-a="hero-more"].stagesbtn').click(); await W(page, 300);
  const mbs = (await page.locator('.minibars .mb .mbtop small').allTextContents());
  ok('the stage bars say whole pages too', mbs[0] === '2 of 16 pages done, 20% of panels' && mbs[1] === '0 of 16 pages done', mbs);
  ok('no stage bar shows part of a page', !mbs.some(t => /\d\.\d of/.test(t)), mbs);
  await page.goto(SITE + '#/'); await W(page, 600);
  ok('the home card says 0 of 5 issues done', (await text(page, '.pcard .pdone')) === '0 of 5 issues done');
  await ctx.close();
}

// ================= an issue: the ThumbThumb button, the key, the counts =================
{
  const { ctx, page } = await open();
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 800);
  const btn = page.locator('#hdr .hnav a.appbtn');
  ok('the top bar has a ThumbThumb button for this issue, before the search button', await btn.count() === 1 && (await btn.getAttribute('href')) === '../thumbthumb/#/p/crucibleborn/i/1' && await page.evaluate(() => document.querySelector('#hdr .hnav').firstElementChild.classList.contains('appbtn')));
  ok("it shows ThumbThumb's icon and name on the iPad", await btn.locator('.appic svg').count() === 1 && await btn.locator('.applab').isVisible() && (await btn.textContent()).trim() === 'ThumbThumb');
  ok('the big blue Open in ThumbThumb card is gone', await page.locator('a.ttlink').count() === 0);
  const badge = page.locator('.tabbtn[data-t="list"] .tabcount');
  ok('the Checklist tab counts open checklist steps and to-dos', (await badge.textContent()) === '3' && /2 checklist steps and 1 to-do left/.test(await page.locator('.tabbtn[data-t="list"]').getAttribute('aria-label')), await badge.textContent());
  const key = await page.locator('.tilekey').textContent();
  ok('a key under the tiles names the signs on them', /touch-ups left/.test(key) && /panels done in the stage the page is on/.test(key) && /a dot for each stage/.test(key) && /has notes/.test(key), key);
  ok("each tile's label says its touch-ups, panels and notes", /Page 1, \d+% done, 1 touch-up left, thumbnails on 1 of 4 panels, has notes/.test(await page.locator('.pg[data-p="0"]').getAttribute('aria-label')), await page.locator('.pg[data-p="0"]').getAttribute('aria-label'));
  ok('the page count stays on the Pages tab', await page.locator('.sec[data-sec="i-story"] .cntmini input[data-f="pages"]').count() === 1);
  ok('the Story badge says steps with of', /^2 of 16 steps$/.test((await text(page, '.sec[data-sec="i-story"] .secbadge'))), await text(page, '.sec[data-sec="i-story"] .secbadge'));
  // page 1's card
  await page.locator('.pg[data-p="0"]').click(); await W(page, 600);
  const pbtn = page.locator('#sheet .sh-head a.appbtn');
  ok("a page's card has the ThumbThumb button first in its top row, for that page", await pbtn.count() === 1 && (await pbtn.getAttribute('href')) === '../thumbthumb/#/p/crucibleborn/i/1/pg/1' && await page.evaluate(() => document.querySelector('#sheet .sh-head').firstElementChild.classList.contains('appbtn')));
  ok('the big button says what it does before you tap it', (await text(page, '#sheet [data-a="stage-next"]')) === 'Check off Panel 2: Thumbnails', await text(page, '#sheet [data-a="stage-next"]'));
  await page.locator('#sheet [data-a="stage-next"]').click(); await W(page, 300);
  ok('and the cheer comes after the tap', /Panel 2: Thumbnails done/.test(await toastText(page)), await toastText(page));
  ok('it moves on to the next panel', (await text(page, '#sheet [data-a="stage-next"]')) === 'Check off Panel 3: Thumbnails');
  // touch-ups on the page: suggestions leave out what the page has, and start folded with a count
  await page.evaluate(() => { const d = document.querySelector('#sheet details[data-pkey="fx"]'); if (d) d.open = true; });
  await W(page, 200);
  const sugg = page.locator('#sheet details[data-pkey="fx"] details[data-pkey="sugg"]');
  ok('Suggested touch-ups starts folded, with a count beside its name', await sugg.count() === 1 && !(await sugg.evaluate(d => d.open)) && (await sugg.locator('summary .cnt').textContent()) === '1');
  const chips = await sugg.locator('[data-a="fx-quick"]').allTextContents();
  ok("the page's suggestions leave out touch-ups it already has, on a panel or done", JSON.stringify(chips) === JSON.stringify(['+ Fix hands']), chips);
  await page.locator('#sheet [data-a="pn-open"][data-k="1"]').click(); await W(page, 300);
  const pchips = await page.locator('#sheet .pnl.open details[data-pkey="sugg"] [data-a="fx-quick"]').allTextContents();
  ok("a panel's suggestions still offer another panel's touch-up, but not the page's own", pchips.includes('+ Add sigils') && pchips.includes('+ Fix hands') && !pchips.includes('+ Sun sunnier'), pchips);
  // The screenshot section says who can see a screenshot, and has no button of its own for ThumbThumb.
  await page.evaluate(() => { const d = document.querySelector('#sheet details[data-pkey="pic"]'); if (d) d.open = true; });
  ok("a page card has no ThumbThumb buttons besides the one in its top row", await page.locator('#sheet a.ttpage').count() === 0);
  await page.keyboard.press('Escape'); await W(page, 300);
  // a cover or extras card opens the issue's board
  await page.evaluate(() => { const b = document.querySelector('[data-a="extra"]'); if (b) b.click(); });
  await W(page, 500);
  const cbtn = page.locator('#sheet .sh-head a.appbtn');
  ok("a cover page's card has the ThumbThumb button too, for that page", await cbtn.count() === 1 && /^\.\.\/thumbthumb\/#\/p\/crucibleborn\/i\/1\/(ex|xp)\/\w+$/.test(await cbtn.getAttribute('href')));
  await page.keyboard.press('Escape'); await W(page, 300);
  // Checklist tab: Mark done for a touch-up on one page
  await page.locator('.tabbtn[data-t="list"]').click(); await W(page, 400);
  const groups = [];
  for (const t of await page.locator('.fxname').allTextContents()) { await page.locator('.fxname', { hasText: t }).first().click(); await W(page, 120); groups.push([t, await page.locator('.fxgroup [data-a="fx-group-done"]').textContent()]); }
  ok('a touch-up on one page says Mark done, on several pages Done on all these pages', groups.some(([t, b]) => t === 'Fix hands' && b === 'Mark done') && groups.some(([t, b]) => t === 'Add sigils' && b === 'Done on all these pages'), groups);
  // Clear this issue starts with nothing picked
  await page.locator('.tabbtn[data-t="pages"]').click(); await W(page, 400);
  const tools = page.locator('.sec[data-sec="i-tools"]');
  if (await page.locator('.sec[data-sec="i-tools"].closed').count()) { await tools.locator('[data-a="sec-toggle"]').click(); await W(page, 300); }
  await tools.locator('[data-a="clr-open"][data-scope="issue"]').click(); await W(page, 400);
  ok('Clear this issue starts with every switch off', await page.locator('#sheet .tg[data-a="clr-tg"]').count() > 3 && await page.locator('#sheet .tg[data-a="clr-tg"].on').count() === 0);
  ok('and says to turn on what to clear', /^Turn on what you want to clear\./.test(await text(page, '#sheet p.fine')));
  await page.locator('#sheet input[data-f="clrword"]').fill('CLEAR'); await W(page, 200);
  ok('CLEAR alone, with nothing picked, leaves the button locked', await page.locator('#sheet [data-a="clr-go"]').isDisabled());
  await page.keyboard.press('Escape'); await W(page, 300);
  await page.locator('.pg[data-p="0"]').click(); await W(page, 500);
  await page.locator('#sheet [data-a="clr-open"][data-scope="page"]').click(); await W(page, 400);
  ok('Clear this page starts with every switch off too', await page.locator('#sheet .tg[data-a="clr-tg"]').count() > 2 && await page.locator('#sheet .tg[data-a="clr-tg"].on').count() === 0);
  await page.keyboard.press('Escape'); await W(page, 300);
  await ctx.close();
}

// ================= a new page count asks about the blank extras =================
{
  const { ctx, page } = await open();
  await page.goto(SITE + '#/p/crucibleborn/i/5'); await W(page, 700);
  await page.locator('.sec[data-sec="i-story"] input[data-f="pages"]').fill('7');
  await page.locator('.sec[data-sec="i-story"] input[data-f="pages"]').press('Enter'); await W(page, 600);
  let i5 = await iss(page, 5);
  ok('the pages come in, and one blank extras page fills the last sheet', i5.pages === 7 && i5.xp.length === 1);
  const ask = page.locator('.sec[data-sec="i-story"] .askbox');
  ok('the Pages tab asks whether to keep it', await ask.count() === 1 && /Added 1 blank extras page so the last printed sheet has no empty pages\./.test(await ask.textContent()));
  ok('the page count box is still on the Pages tab', await page.locator('.sec[data-sec="i-story"] .cntmini input[data-f="pages"]').count() === 1);
  await ask.locator('[data-a="fill-out"]').click(); await W(page, 400);
  i5 = await iss(page, 5);
  ok('Take them out takes it away and turns off the extras switch', i5.xp.length === 0 && i5.fill === false && await page.locator('.askbox').count() === 0);
  ok('and says so', /turned off Extras fill out the last sheet/.test(await toastText(page)), await toastText(page));
  await page.locator('#undo').click(); await W(page, 400);
  i5 = await iss(page, 5);
  ok('Undo puts the extras page back, without asking again', i5.xp.length === 1 && i5.fill !== false && await page.locator('.askbox').count() === 0);
  // Keep them, from the Print tab
  await page.locator('.tabbtn[data-t="print"]').click(); await W(page, 300);
  await page.locator('.sec[data-sec="i-count"] [data-a="pages-step"][data-d="1"]').click(); await W(page, 400);
  i5 = await iss(page, 5);
  ok('one more story page takes the extras page away again, with no question', i5.pages === 8 && i5.xp.length === 0 && await page.locator('.askbox').count() === 0);
  await page.locator('.sec[data-sec="i-count"] [data-a="pages-step"][data-d="1"]').click(); await W(page, 400);
  ok('one more after that asks on the Print tab', await page.locator('.sec[data-sec="i-count"] .askbox').count() === 1);
  await page.locator('.sec[data-sec="i-count"] [data-a="fill-keep"]').click(); await W(page, 300);
  i5 = await iss(page, 5);
  ok('Keep them keeps them and puts the question away', i5.xp.length === 3 && await page.locator('.askbox').count() === 0);
  await ctx.close();
}

// ================= Start over =================
{
  const { ctx, page } = await open();
  await page.goto(SITE + '#/settings'); await W(page, 700);
  const sec = page.locator('[data-sec="s-reset"]');
  if (await page.locator('[data-sec="s-reset"].closed').count()) { await sec.locator('[data-a="sec-toggle"]').click(); await W(page, 300); }
  await sec.locator('[data-a="reset"]').click(); await W(page, 400);
  ok('Erase all progress opens a box instead of a quick are-you-sure', await page.locator('#sheet.open').count() === 1 && /Erase all progress/.test(await text(page, '#sheet .sh-head h3')));
  ok('it offers a backup first', await page.locator('#sheet [data-a="backup-save"]').count() === 1 && /No backup saved yet/.test(await text(page, '#sheet')));
  const go = page.locator('#sheet [data-a="reset-go"]');
  ok('the button stays locked until you type ERASE', await go.isDisabled());
  await page.locator('#sheet input[data-f="eraseword"]').fill('eras'); await W(page, 100);
  ok('ERAS is not enough', await go.isDisabled());
  await page.locator('#sheet input[data-f="eraseword"]').fill('erase'); await W(page, 100);
  ok('erase unlocks it', !(await go.isDisabled()));
  await go.click(); await W(page, 700);
  const after = await page.evaluate(() => window.__cbp.state.projects.map(p => p.issues.length + ':' + p.issues[0].pages));
  ok('every project goes, and an empty Crucibleborn starts over', after.length === 1 && !/^5:/.test(after[0]), after);
  ok('it says Undo can bring it back', /Undo brings it all back/.test(await toastText(page)), await toastText(page));
  ok('and Undo is there', await page.locator('#undo.show').count() === 1);
  await page.locator('#undo').click(); await W(page, 600);
  ok('Undo brings every issue back', await page.evaluate(() => window.__cbp.state.projects[0].issues.length) === 5 && (await iss(page, 1)).pages === 8);
  await ctx.close();
}

// ================= Home Screen help folds, ThumbThumb's button for the tracker =================
{
  const { ctx, page } = await open();
  await page.goto(SITE + '#/settings'); await W(page, 700);
  const sec = page.locator('[data-sec="s-home"]');
  ok('the steps for a new icon sit in a folded help box', await sec.locator('details[data-pkey="newicon"]').count() === 1 && !(await sec.locator('details[data-pkey="newicon"]').evaluate(d => d.open)) && /optional/.test(await sec.locator('details[data-pkey="newicon"]').textContent()));
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1200);
  const tr = page.locator('#hdr a.hlink[href^="../progress/"]');
  ok("ThumbThumb's Tracker button carries the tracker's icon", await tr.count() === 1 && await tr.locator('.appic svg').count() === 1 && (await tr.textContent()).trim() === 'Tracker');
  await ctx.close();
}

// ================= a phone, and a visitor =================
{
  const { ctx, page } = await open({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 800);
  const btn = page.locator('#hdr .hnav a.appbtn');
  const box = await btn.boundingBox();
  ok("on a phone the top bar's ThumbThumb button is just the round icon", !!box && Math.abs(box.width - box.height) < 2 && !(await btn.locator('.applab').isVisible()), box);
  ok('and the top bar fits the screen', await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await ctx.close();
}
{
  const { ctx, page } = await open();
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 600);
  await page.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 500);
  ok('a visitor gets no ThumbThumb button and no page count box', await page.locator('a.appbtn').count() === 0 && await page.locator('.cntmini').count() === 0);
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
