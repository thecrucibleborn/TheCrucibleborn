// Version 9: stage bars jump to the work, animations switch, map fill, confetti on top, insert switch per issue,
// stage and step wording, order-free status line, big button finishes started work, catch-up button, Notes & more.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const data = fs.readFileSync('/home/claude/cbp/old/her-data-v6.json', 'utf8');
// a copy of her data as a version 8 file with inserts turned off for the whole project
const v8 = JSON.parse(data); v8.v = 8; v8.projects[0].inserts = false;
const KEY = 'crucibleborn-progress-v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
async function open(seed) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.addInitScript(([k, d]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, d); localStorage.setItem(k + '-heromore', '1'); sessionStorage.setItem('seeded', '1'); } }, [KEY, seed]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
// migration: a project that had inserts off keeps them off on every issue
{
  const { ctx, page } = await open(JSON.stringify(v8));
  await page.goto('http://localhost:8765/index.html#/p/crucibleborn'); await page.waitForTimeout(400);
  const st = await page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
  ok('inserts that were off stay off on every issue', st.v === 15 && st.projects[0].issues.every(i => i.inserts === false) && !('inserts' in st.projects[0]));
  await ctx.close();
}
const { ctx, page } = await open(data);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const I = async (n = 1) => (await S()).projects[0].issues[n - 1];
const W = ms => page.waitForTimeout(ms || 220);
const toastText = () => page.locator('#toast').textContent();
const hash = () => page.evaluate(() => location.hash);
const tabOn = () => page.locator('.tabbtn.on').evaluate(e => e.childNodes[0].textContent);

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(400);
// status line: no set order
ok('issue 1 line shows the stage closest to done', (await page.locator('.card.hero .status').textContent()) === 'Pencils: 18 of 21 pages');
await page.goto('http://localhost:8765/index.html#/p/crucibleborn'); await W(400);
const subs = await page.locator('.icard .irow.sub > span:first-child').allTextContents();
ok('issue 2 says thumbnails are done', subs[1] === 'Thumbnails done on every page', subs);
ok('issue 3 shows its closest stage', subs[2] === 'Thumbnails: 19 of 24 pages', subs);
ok('volume tile says steps', (await page.locator('.stat').first().textContent()).includes('steps done on story pages'));
// volume bars jump to the first issue that still needs the work
await page.locator('[data-a="mb-go"][data-s="thumbs"]').tap(); await W(900);
ok('volume thumbnails bar opens Issue 3', (await hash()) === '#/p/crucibleborn/i/3' && (await tabOn()) === 'Pages');
ok('with the 5 pages that need thumbnails highlighted', await page.locator('.pages .pg.hit').count() === 5);
ok('and scrolled down to the pages', await page.evaluate(() => window.scrollY) > 100);
await page.goto('http://localhost:8765/index.html#/p/crucibleborn'); await W(400);
await page.locator('[data-a="mb-go"][data-go="list"]').tap(); await W(600);
ok('volume checklist bar opens Issue 1 checklist', (await hash()) === '#/p/crucibleborn/i/1' && (await tabOn()) === 'Checklist');
// issue bars
await page.locator('[data-a="mb-go"][data-s="pencils"]').tap(); await W(700);
ok('pencils bar opens Pages with 3 pages highlighted', (await tabOn()) === 'Pages' && await page.locator('.pages .pg.hit').count() === 3);
await page.locator('[data-a="mb-go"][data-s="thumbs"]').tap(); await W(200);
ok('a finished stage bar just cheers', (await toastText()).includes('Every page has thumbnails') && await page.locator('.pages .pg.hit').count() === 3);
await page.locator('[data-a="mb-go"][data-go="book"]').tap(); await W(600);
ok('extras bar opens Pages at Cover, insert and extras', (await tabOn()) === 'Pages' && !(await page.locator('.sec[data-sec="i-book"]').evaluate(e => e.classList.contains('closed'))));
ok('scrolled to that section', Math.abs(await page.locator('.sec[data-sec="i-book"]').evaluate(e => e.getBoundingClientRect().top - document.querySelector('.tabs').getBoundingClientRect().bottom)) < 40);
await page.locator('[data-a="mb-go"][data-go="list"]').tap(); await W(600);
ok('checklist bar opens the Checklist tab', (await tabOn()) === 'Checklist');
// confetti sits on top of the icon
const z = await page.locator('.mb.done .burst').first().evaluate(e => [getComputedStyle(e).zIndex, e.getBoundingClientRect().height]);
ok('confetti is on top and close to the icon', z[0] === '2' && z[1] <= 47, z);
// wording on the Pages tab
await page.locator('.tabbtn[data-t="pages"]').tap(); await W();
ok('catch-up button says what it is for', (await page.locator('[data-a="bulk"]').textContent()).startsWith('Catch up on past work'));
await page.locator('[data-a="bulk"]').tap(); await W(300);
ok('catch-up sheet title', (await page.locator('#sheet h3').evaluate(e => e.childNodes[0].textContent.trim())) === 'Catch up');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
ok('story badge counts steps', (await page.locator('.sec[data-sec="i-story"] .secbadge').textContent()).endsWith('steps'));
// big button finishes what's started on the page first
await page.locator('.pg[data-p="1"]').tap(); await W(300);
await page.locator('[data-a="pn-step"][data-d="1"]').tap(); await W(150);
await page.locator('[data-a="pn-step"][data-d="1"]').tap(); await W(150);
await page.locator('[data-a="pn-stage"][data-k="0"][data-s="tones"]').tap(); await W(250);
ok('big button picks the stage already started', (await page.locator('[data-a="stage-next"]').textContent()).includes('Panel 2: Screen tones done!'));
await page.locator('[data-a="sheet-close"].round').tap(); await W();
// Pages tab rows say Notes & more; the insert switch is per issue, on the Print tab
ok('rows say Notes & more', (await page.locator('.brow [data-a="extra"]').first().textContent()) === 'Notes & more');
await page.locator('.tabbtn[data-t="print"]').tap(); await W();
await page.locator('[data-a="inserts-toggle"][data-i="1"]').tap(); await W();
ok('insert switch turns off just this issue', (await I()).inserts === false && (await I(2)).inserts === true);
await page.locator('[data-a="inserts-toggle"][data-i="1"]').tap(); await W();
// map fill reaches the edges again and lets the paper show through
await page.locator('[data-a="hero-view"][data-v="map"]').tap(); await W();
const mf = await page.locator('button.mp[data-p="2"]').evaluate(e => { const c = getComputedStyle(e, '::before'); return [c.left, c.right, c.bottom, c.opacity]; });
ok('map fill runs edge to edge, a little see-through', mf[0] === '0px' && mf[1] === '0px' && mf[2] === '0px' && +mf[3] < 1, mf);
await page.locator('[data-a="hero-view"][data-v="bar"]').tap(); await W();
// animations switch
await page.goto('http://localhost:8765/index.html#/settings'); await W(300);
await page.locator('[data-a="sec-toggle"][data-k="s-features"]').first().tap(); await W(400);
await page.locator('[data-a="set-toggle"][data-k="motion"]').tap(); await W();
ok('animations switch turns motion off', (await S()).settings.motion === false && await page.evaluate(() => document.body.classList.contains('still')));
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(300);
const anim = await page.locator('.bar.big .fill').evaluate(e => getComputedStyle(e).animationName);
ok('the big bar stops moving', anim === 'none', anim);
await page.reload(); await W(400);
ok('still off after a reload', (await S()).settings.motion === false && await page.evaluate(() => document.body.classList.contains('still')));
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
