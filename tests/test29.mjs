// Version 19's new layout: the script gets its own tab, the whole-issue buttons share a card at the bottom of Pages,
// Open in ThumbThumb sits at the top, the Paper screen folds into Issues, Settings come in three groups, and "Not
// needed on this page" moves inside Stages. Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

const T0 = Date.UTC(2026, 11, 6, 3, 0);
const pg = o => Object.assign({ d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const data = {
  v: 18,
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{
    id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false), stage('pencils', 'Pencils', 'pencil', '#ffe55c', true),
      stage('letters', 'Lettering', 'bubble', '#8fd6ff', true), stage('inks', 'Inks', 'nib', '#c4ebff', true)],
    issues: [
      { n: 1, id: 'iss1', pages: 4, colors: { cover: 'babyblue', insert: 'yellow', story: 'babyblue', match: true },
        pg: [pg({ id: 'a1', d: { thumbs: true }, script: 'P1\nAIM: Hi there.' }), pg({ id: 'a2' }), pg({ id: 'a3' }), pg({ id: 'a4' })] },
      { n: 2, id: 'iss2', pages: 0, pg: [] },
      { n: 3, id: 'iss3', pages: 2, colors: { tentative: true }, pg: [pg({ id: 'c1' }), pg({ id: 'c2' })] }]
  }],
  log: [], lastBackup: 0, updatedAt: T0
};

async function context(opts, seed) {
  const ctx = await browser.newContext(opts);
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, extra]) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s);
    Object.keys(extra).forEach(x => localStorage.setItem(k + x, extra[x]));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), seed || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);

// ================= the issue's tabs =================
{
  // Someone who last left Story on its Script view lands on the new Script tab.
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, { '-tab': 'pages', '-pview': 'script' });
  const M = sel => page.locator('#main ' + sel);
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 800);
  ok('four tabs: Pages, Script, Print run and Checklist', JSON.stringify((await page.locator('.tabs .tabbtn').allTextContents()).map(t => t.replace(/\d+$/, ''))) === JSON.stringify(['Pages', 'Script', 'Print run', 'Checklist']));
  ok('the Script view you left open becomes the Script tab', await page.locator('.tabbtn[data-t="script"].on').count() === 1 && await M('.sec[data-sec="i-script"]').count() === 1);
  ok('the Script tab has the whole script tools and the format key', await M('.imptext[data-i="1"]').count() === 1 && await M('details.mini[data-pkey="fmtkey"]').count() === 1 && await M('.pickgrid [data-a="script-page"]').count() === 4);
  ok('its badge counts the pages with a script', (await M('.sec[data-sec="i-script"] .secbadge').textContent()) === '1/4 pages');
  await page.locator('.tabbtn[data-t="pages"]').tap(); await W(page, 300);
  const order = await page.evaluate(() => [...document.querySelector('.tabbody').children].map(e => e.dataset.sec || e.className));
  ok('the Pages tab goes Story, Cover and extras, then the whole-issue card', JSON.stringify(order) === JSON.stringify(['i-story', 'i-book', 'i-tools']), order);
  ok('Story switches between Pages and Panels only', JSON.stringify(await M('.sec[data-sec="i-story"] .heroseg button').allTextContents()) === JSON.stringify(['Pages', 'Panels']));
  ok('Story has no whole-issue buttons anymore', await M('.sec[data-sec="i-story"] [data-a="bulk"], .sec[data-sec="i-story"] [data-a="clr-open"]').count() === 0);
  const tools = M('.sec[data-sec="i-tools"]');
  ok('the card is called For the whole issue', (await tools.locator('.sectitle').textContent()).trim() === 'For the whole issue');
  ok('it has Catch up and Clear, and no Go back in time without a GitHub key', await tools.locator('[data-a="bulk"]').count() === 1 && await tools.locator('[data-a="clr-open"][data-scope="issue"]').count() === 1 && await tools.locator('[data-a="rs-open"]').count() === 0);
  await tools.locator('[data-a="bulk"]').tap(); await W(page, 400);
  ok('Catch up still opens its sheet', await page.locator('#sheet.open').count() === 1);
  await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
  // An issue with no pages: the paste button goes to the Script tab.
  await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 500);
  ok('an issue with no pages has no ThumbThumb button', await page.locator('a.appbtn').count() === 0);
  await M('.sec[data-sec="i-story"] [data-a="goto"][data-t="script"]').tap(); await W(page, 400);
  ok('Or paste the whole script opens the Script tab', await page.locator('.tabbtn[data-t="script"].on').count() === 1 && await M('.imptext[data-i="2"]').count() === 1);
  // A page's empty Script tab points to the issue's Script tab.
  await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 500);
  await page.locator('.tabbtn[data-t="pages"]').tap(); await W(page, 300);
  await page.locator('.pg[data-p="1"]').tap(); await W(page, 400);
  await page.locator('#sheet .ctab[data-t="script"]').tap(); await W(page, 300);
  await page.locator('#sheet .ctabbody [data-a="script-view"]').tap(); await W(page, 400);
  ok("Paste it all at once goes to the issue's Script tab", await page.locator('#sheet.open').count() === 0 && await page.locator('.tabbtn[data-t="script"].on').count() === 1 && await M('.imptext[data-i="3"]').count() === 1);
  // Not needed on this page lives inside Stages now.
  await page.locator('.tabbtn[data-t="pages"]').tap(); await W(page, 300);
  await page.locator('.pg[data-p="0"]').tap(); await W(page, 400);
  ok('there is no separate Not needed section', await page.locator('#sheet details.psec[data-pkey="skip"]').count() === 0);
  const twirl = page.locator('#sheet details.psec[data-pkey="stages"] details.mini[data-pkey="skip"]');
  ok('it sits inside Stages, under the list', await twirl.count() === 1 && (await twirl.locator('summary').textContent()).trim() === 'Not needed on this page');
  await page.evaluate(() => { document.querySelector('#sheet details.mini[data-pkey="skip"]').open = true; }); await W(page, 150);
  await twirl.locator('[data-a="skip-toggle"][data-s="letters"]').tap(); await W(page, 400);
  let st = await page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
  ok('tapping a stage there still marks it not needed', st.projects[0].issues[2].pg[0].sk.letters === true);
  ok('the twirl counts it, and the stage row says so', (await page.locator('#sheet details.mini[data-pkey="skip"] summary').textContent()).trim() === 'Not needed on this page (1)' && await page.locator('#sheet .srow.na[data-s="letters"]').count() === 1);
  await page.locator('#sheet .sh-head .close').tap(); await W(page, 300);
  await ctx.close();
}

// ================= paper colors on the Issues screen =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await page.goto(SITE + '#/p/crucibleborn'); await W(page, 700);
  ok('the bottom bar is Home, Issues and Settings', JSON.stringify(await page.locator('#nav .tab').allTextContents()) === JSON.stringify(['Home', 'Issues', 'Settings']));
  const sec = page.locator('#main .sec[data-sec="pr-colors"]');
  ok('Issues ends with Colors by issue, closed to start', await sec.count() === 1 && await page.locator('#main .sec[data-sec="pr-colors"].closed').count() === 1 && await page.evaluate(() => document.querySelector('#main').lastElementChild.dataset.sec === 'pr-colors'));
  ok('its badge says how many issues are still a maybe', (await sec.locator('.secbadge').textContent()) === '1 still a maybe');
  await page.goto(SITE + '#/p/crucibleborn/paper'); await W(page, 800);
  ok("the Paper screen's old address opens the section on Issues", (await page.evaluate(() => location.hash)) === '#/p/crucibleborn' && await page.locator('#main .sec[data-sec="pr-colors"]:not(.closed)').count() === 1);
  ok('and scrolls down to it', await page.evaluate(() => { const r = document.querySelector('#main .sec[data-sec="pr-colors"]').getBoundingClientRect(); return r.top < innerHeight && r.top > 0; }));
  ok('every issue gets a row, with No insert where there is none', await sec.locator('.prow:not(.head)').count() === 3 && await sec.locator('.prows').count() === 1);
  await sec.locator('[data-a="color-pick"][data-i="3"][data-part="cover"]').tap(); await W(page, 400);
  await page.locator('#sheet [data-a="color-set"][data-paper="pink"]').tap(); await W(page, 400);
  const st = await page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
  ok('tapping a color there still changes it', st.projects[0].issues[2].colors.cover === 'pink');
  if (await page.locator('#sheet.open').count()) { await page.locator('#sheet .sh-head .close').tap(); await W(page, 300); }
  await page.evaluate(() => { document.querySelector('#main details.mini[data-pkey="plib"]').open = true; }); await W(page, 150);
  await sec.locator('input[name="pname"]').fill('Astrobrights Pink'); await sec.locator('form[data-form="paper"] button').tap(); await W(page, 400);
  ok('Your papers can take a new paper', (await page.evaluate(() => window.__cbp.state.papers.some(p => p.name === 'Astrobrights Pink'))));
  await ctx.close();
}

// ================= Settings in three groups =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await page.goto(SITE + '#/settings'); await W(page, 700);
  const heads = () => page.locator('.setup-head').allTextContents();
  ok('a device with no GitHub key gets This device first', JSON.stringify(await heads()) === JSON.stringify(['This device', 'This comic', 'All your comics']), await heads());
  const secs = await page.evaluate(() => [...document.querySelectorAll('#main .sec, #main .setup-head')].map(e => e.dataset.sec || e.textContent.trim()));
  ok('each group holds the right sections', JSON.stringify(secs) === JSON.stringify(['This device', 's-sync', 's-skin', 's-look', 's-home', 'This comic', 's-project', 's-stages', 's-tpl', 's-ptypes', 's-check', 'All your comics', 's-features', 's-buddy', 's-backup', 's-reset']), secs);
  await ctx.close();
}
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, { '-github-key': 'github_pat_test' });
  await page.goto(SITE + '#/settings'); await W(page, 700);
  ok('a connected device gets This device last', JSON.stringify(await page.locator('.setup-head').allTextContents()) === JSON.stringify(['This comic', 'All your comics', 'This device']));
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 600);
  ok('with a key, the whole-issue card has Go back in time too', await page.locator('#main .sec[data-sec="i-tools"] [data-a="rs-open"]').count() === 1);
  await ctx.close();
}

// ================= visitors =================
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, { '-tab': 'script' });
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 600);
  await page.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 500);
  ok('a visitor gets three tabs and lands on Pages', JSON.stringify((await page.locator('.tabs .tabbtn').allTextContents()).map(t => t.replace(/\d+$/, ''))) === JSON.stringify(['Pages', 'Print run', 'Checklist']) && await page.locator('.tabbtn[data-t="pages"].on').count() === 1);
  ok('and no ThumbThumb button or whole-issue card', await page.locator('a.appbtn').count() === 0 && await page.locator('#main .sec[data-sec="i-tools"]').count() === 0);
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
