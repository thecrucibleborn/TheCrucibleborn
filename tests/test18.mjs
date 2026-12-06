// Version 10: three tabs (Pages, Print, Checklist), touch-ups on Checklist with a count on the tab,
// the Print tab's sheet by sheet layout, copier settings, trimming, guide link, and the wording pass.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const data = fs.readFileSync('/home/claude/cbp/old/her-data-live.json', 'utf8');
const KEY = 'crucibleborn-progress-v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
async function open(seed, extra) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.addInitScript(([k, d, x]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, d); for (const [a, b] of Object.entries(x || {})) localStorage.setItem(k + a, b); sessionStorage.setItem('seeded', '1'); } }, [KEY, seed, extra || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
const { ctx, page } = await open(data, { '-tab': 'book' });
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const I = async (n = 1) => (await S()).projects[0].issues[n - 1];
const W = ms => page.waitForTimeout(ms || 220);
const toastText = () => page.locator('#toast').textContent();
const tabOn = () => page.locator('.tabbtn.on').evaluate(e => e.childNodes[0].textContent);
const tab = async t => { await page.locator(`.tabbtn[data-t="${t}"]`).tap(); await W(); };
const openSec = async k => { if (await page.locator(`.sec[data-sec="${k}"].closed`).count()) { await page.locator(`.sec[data-sec="${k}"] [data-a="sec-toggle"]`).first().tap(); await W(400); } };
const labs = loc => loc.locator('.mp em').allTextContents();

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(400);
let st = await S();
ok('migrates to the newest version', st.v === 19, st.v);
ok('The Crucibleborn gets its trim size and guide link', st.projects[0].trimW === '6 5/8' && st.projects[0].trimH === '10 1/4' && st.projects[0].guide === 'https://www.thecrucibleborn.com/print-guide/');
ok('a saved Book tab opens Pages', (await tabOn()) === 'Pages');
ok('four tabs', (await page.locator('.tabbtn').evaluateAll(els => els.map(e => e.childNodes[0].textContent))).join(',') === 'Pages,Script,Print,Checklist');

// Pages tab: story pages, then cover, insert and extras
ok('Pages tab has story pages, the pages around them, and the whole-issue card', await page.locator('.tabbody > .sec').evaluateAll(els => els.map(e => e.dataset.sec).join(',')) === 'i-story,i-book,i-tools');
ok('no extras buttons on the Pages tab', await page.locator('.tabbody [data-a="xp-add"]').count() === 0);
await page.locator('.linkbtn[data-a="goto"]').tap(); await W(700);
ok('page count link opens Pages and sheets on the Print tab', (await tabOn()) === 'Print' && !(await page.locator('.sec[data-sec="i-count"]').evaluate(e => e.classList.contains('closed'))));
ok('and scrolls to it', Math.abs(await page.locator('.sec[data-sec="i-count"]').evaluate(e => e.getBoundingClientRect().top - document.querySelector('.tabs').getBoundingClientRect().bottom)) < 40);
ok('Print tab sections in order', await page.locator('.tabbody > .sec').evaluateAll(els => els.map(e => e.dataset.sec).join(',')) === 'i-count,i-sheets,i-paper,i-copier,i-trim');
ok('page count, sheet math and extras live together', await page.locator('.sec[data-sec="i-count"] input[data-f="pages"]').count() === 1 && await page.locator('.sec[data-sec="i-count"] [data-a="xp-step"]').count() === 2 && await page.locator('.sec[data-sec="i-count"] [data-a="inserts-toggle"]').count() === 1);
ok('guide link points at the print guide', (await page.locator('.guidelink a').getAttribute('href')) === 'https://www.thecrucibleborn.com/print-guide/' && (await page.locator('.guidelink a').getAttribute('target')) === '_blank');

// Sheet by sheet for Issue 1: 21 story pages + 3 compendium entries after the story
await openSec('i-sheets');
const runs = page.locator('.sec[data-sec="i-sheets"] .run');
ok('three print runs', await runs.count() === 3);
ok('cover run heading', (await runs.nth(0).locator('.xhead').textContent()).includes('Cover sheet · Baby blue card stock') && (await runs.nth(0).locator('.runn').textContent()) === '4 pages on 1 sheet');
ok('cover sheet front and back', (await labs(runs.nth(0).locator('.shrow:not(.head) .shside').nth(0))).join('|') === 'Back cover|Front cover' && (await labs(runs.nth(0).locator('.shrow:not(.head) .shside').nth(1))).join('|') === 'Inside front|Inside back');
ok('insert sheet front and back', (await labs(runs.nth(1).locator('.shrow:not(.head) .shside').nth(0))).join('|') === 'Pattern|Title' && (await labs(runs.nth(1).locator('.shrow:not(.head) .shside').nth(1))).join('|') === 'Pattern|Letter');
const story = runs.nth(2).locator('.shrow:not(.head)');
ok('story paper has 6 sheets', await story.count() === 6 && (await runs.nth(2).locator('.runn').textContent()) === '24 pages on 6 sheets');
ok('sheet 1: last page with page 1, then 2 with 23', (await labs(story.nth(0).locator('.shside').nth(0))).join('|') === 'comp 3|1' && (await labs(story.nth(0).locator('.shside').nth(1))).join('|') === '2|comp 2');
ok('sheet 2: comp 1 with 3, then 4 with 21', (await labs(story.nth(1).locator('.shside').nth(0))).join('|') === 'comp 1|3' && (await labs(story.nth(1).locator('.shside').nth(1))).join('|') === '4|21');
ok('sheet 6 back is the middle spread', (await labs(story.nth(5).locator('.shside').nth(1))).join('|') === '12|13' && await story.nth(5).locator('.shside.mid').count() === 1);
ok('PDF pages count up, front then back', (await runs.nth(2).locator('.shside small').allTextContents()).map(t => t.replace(', middle', '')).join(',') === Array.from({ length: 12 }, (_, k) => 'PDF page ' + (k + 1)).join(','));
const sbs = await page.locator('.sec[data-sec="i-sheets"]').textContent();
ok('spreads and middle explained', sbs.includes('Two-page spreads go on pages 2 and 3, 4 and 5 and so on.') && sbs.includes('Pages 12 and 13 face each other in the middle of the book'));
ok('sheets per copy', sbs.includes('Each copy takes 8 sheets: 1 of card stock for the cover, 1 for the insert and 6 of story paper.'));

// copier and trim
await openSec('i-copier'); await openSec('i-trim');
const cop = await page.locator('.sec[data-sec="i-copier"]').textContent();
ok('copier settings from the guide', ['11 × 17 drawer', 'Black & White', 'short edge', 'Calendar Type', '1200 dpi (Superfine)', 'Gradation', 'Match Paper Size, Fit to Page and Enlarge Print Area all off', '50 with Collate'].every(t => cop.includes(t)));
ok('test copy checks use this issue', cop.includes('Page 1 should be on the outside, with Compendium entry 3 on the back.') && cop.includes('Page 2 is behind page 1') && cop.includes('Pages 12 and 13 face each other in the middle.'));
const trim = await page.locator('.sec[data-sec="i-trim"]').textContent();
ok('trim steps carry the measurements', trim.includes('about 2 1/2 in from the top and bottom cut lines') && trim.includes('Cut 3, the open side: 6 5/8 in from the spine') && trim.includes('Set it to 10 1/4 in'));
ok('trim badge', (await page.locator('.sec[data-sec="i-trim"] .secbadge').textContent()) === '6 5/8 × 10 1/4 in');
ok('nesting order with the insert', trim.includes('wrap the insert around them, and the cover around the insert'));

// insert off changes the runs and the nesting step
await page.locator('[data-a="inserts-toggle"][data-i="1"]').tap(); await W();
ok('no insert run without an insert', await page.locator('.sec[data-sec="i-sheets"] .run').count() === 2 && (await page.locator('.sec[data-sec="i-sheets"]').textContent()).includes('Each copy takes 7 sheets'));
ok('nesting step skips the insert', (await page.locator('.sec[data-sec="i-trim"]').textContent()).includes('Then wrap the cover around them.'));
ok('paper card points to the switch on this tab', (await page.locator('.sec[data-sec="i-paper"]').textContent()).includes('under Pages and sheets, at the top of this tab'));
await page.locator('[data-a="inserts-toggle"][data-i="1"]').tap(); await W();

// sheet math wording and extras from the Print tab
// (version 16: with the fill switch off, extras stay put and the sum says what to do)
await page.locator('.sec[data-sec="i-count"] [data-a="fill-toggle"]').tap(); await W(300);
await page.fill('input[data-f="pages"]', '22'); await page.locator('input[data-f="pages"]').press('Tab'); await W(300);
ok('sheet math says what to do with open pages', (await page.locator('.calc.warn .st').textContent()).includes('7 sheets hold 28 pages, so 3 pages would print blank.'));
ok('the fix buttons keep sheets full', (await page.locator('.sec[data-sec="i-count"] .fixrow button').allTextContents())[0] === 'Add 3 extras pages');
await page.locator('.sec[data-sec="i-count"] .fixrow [data-a="xp-add"]').tap(); await W();
ok('adding extras says where they went', (await toastText()) === "Added 3 extras pages. They're on the Pages tab." && (await I()).xp.length === 6);
await page.locator('#undo').tap(); await W(300);
await page.fill('input[data-f="pages"]', '21'); await page.locator('input[data-f="pages"]').press('Tab'); await W(300);
await page.locator('.sec[data-sec="i-count"] [data-a="fill-toggle"]').tap(); await W(300);
ok('back to 21 pages and 3 extras', (await I()).pages === 21 && (await I()).xp.length === 3);

// Pages tab links
await tab('pages');
await page.locator('.sec[data-sec="i-book"] [data-a="goto"][data-t="print"]').tap(); await W(700);
ok('Add extras pages button opens the Print tab', (await tabOn()) === 'Print');
await tab('pages');
await page.locator('.storyrow').tap(); await W(700);
ok('story row scrolls up to Story pages', (await tabOn()) === 'Pages' && Math.abs(await page.locator('.sec[data-sec="i-story"]').evaluate(e => e.getBoundingClientRect().top - document.querySelector('.tabs').getBoundingClientRect().bottom)) < 40);

// Checklist tab: touch-ups live here, and the tab counts what's open
const count = async () => { const c = page.locator('.tabbtn[data-t="list"] .tabcount'); return (await c.count()) ? +(await c.textContent()) : 0; };
ok('tab counts the one open to-do', (await count()) === 1 && (await page.locator('.tabbtn[data-t="list"]').getAttribute('aria-label')) === 'Checklist, 1 to-do left');
await page.locator('.pg[data-p="0"]').tap(); await W(300);
await page.fill('#sheet input[name="ftext"]', 'Eye highlights'); await page.locator('#sheet input[name="ftext"]').press('Enter'); await W();
await page.locator('[data-a="sheet-close"].round').tap(); await W();
ok('a touch-up adds to the count', (await count()) === 2 && (await page.locator('.tabbtn[data-t="list"]').getAttribute('aria-label')) === 'Checklist, 1 touch-up and 1 to-do left');
ok('the page tile still shows its pink number', (await page.locator('.pg[data-p="0"] .fxbadge').textContent()) === '1');
await tab('list');
ok('Checklist tab sections', await page.locator('.tabbody > .sec').evaluateAll(els => els.map(e => e.dataset.sec).join(',')) === 'i-check,i-fx,i-notes');
await page.locator('.fxgroup [data-a="fx-group-done"]').tap(); await W();
ok('Done on all these pages clears the count', (await count()) === 1 && (await page.locator('[data-a="fx-group-done"]').count()) === 0);
await page.locator('[data-a="todo-toggle"]').first().tap(); await W();
ok('no count when nothing is open', (await count()) === 0);
await page.locator('#undo').tap(); await W(300);
await page.locator('#undo').tap(); await W(300);
await page.locator('#undo').tap(); await W(300);

// panel fill wording
await tab('pages');
await page.locator('[data-a="pview"][data-v="list"]').tap(); await W();
const fill = await page.locator('form[data-form="pnfill"]').textContent();
ok('panel fill says only empty pages change', fill.includes('Give each page with no panels this many') && /This only changes the \d+ pages that have no panels yet\. Pages that already have panels stay the way they are\./.test(fill), fill);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await W();

// settings: trim size and guide link
await page.goto('http://localhost:8765/index.html#/settings'); await W(300);
await openSec('s-project');
ok('trim fields show the guide size', (await page.inputValue('input[data-f="trimw"]')) === '6 5/8' && (await page.inputValue('input[data-f="trimh"]')) === '10 1/4');
await page.fill('input[data-f="trimw"]', '5 1/2'); await page.locator('input[data-f="trimw"]').press('Tab'); await W();
await page.fill('input[data-f="guide"]', 'not a link'); await page.locator('input[data-f="guide"]').press('Tab'); await W();
ok('a bad link is refused', (await toastText()).includes('needs to start with https://') && (await S()).projects[0].guide === 'https://www.thecrucibleborn.com/print-guide/');
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(300);
await tab('print');
ok('new width shows up in the cuts', (await page.locator('.sec[data-sec="i-trim"]').textContent()).includes('Cut 3, the open side: 5 1/2 in from the spine'));
await page.goto('http://localhost:8765/index.html#/settings'); await W(300);
await page.fill('input[data-f="trimw"]', '6 5/8'); await page.locator('input[data-f="trimw"]').press('Tab'); await W();
await page.fill('input[data-f="guide"]', ''); await page.locator('input[data-f="guide"]').press('Tab'); await W();
ok('the guide link can be cleared', (await S()).projects[0].guide === '');
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(300);
ok('no guide button without a link', await page.locator('.guidelink').count() === 0);

// extras moved before the story shift the spreads (Issue 2: 22 story pages + 2 compendium entries)
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(300);
await tab('pages');
await page.locator('[data-a="bk-toggle"][data-k^="row:x"]').first().tap(); await W(400);
await page.locator('.brow.open [data-a="pe-open"]').first().tap(); await W(300);
await page.locator('[data-a="xp-place"][data-v="before"]').tap(); await W();
await page.locator('[data-a="pe-done"]').tap(); await W(300);
await tab('print'); await openSec('i-sheets');
const s2 = await page.locator('.sec[data-sec="i-sheets"]').textContent();
ok('spreads shift by one with an extra up front', s2.includes('Two-page spreads go on pages 1 and 2, 3 and 4 and so on.') && s2.includes('Pages 11 and 12 face each other'), s2.slice(s2.indexOf('Two-page')).slice(0, 120));
const st2 = page.locator('.sec[data-sec="i-sheets"] .run').nth(2).locator('.shrow:not(.head)');
ok('sheet 1 starts with the extra', (await labs(st2.nth(0).locator('.shside').nth(0))).join('|') === 'comp 2|comp 1');

// a new project has no trim size or guide yet
await page.goto('http://localhost:8765/index.html#/'); await W(300);
await openSec('h-new');
await page.fill('input[name="projname"]', 'Zine'); await page.locator('input[name="projname"]').press('Enter'); await W(400);
const pid = (await S()).projects[1].id;
await page.goto(`http://localhost:8765/index.html#/p/${pid}/i/1`); await W(300);
await tab('print'); await openSec('i-trim');
ok('new project asks for its trim size', (await page.locator('.sec[data-sec="i-trim"]').textContent()).includes('Add the trimmed page size in Settings') && await page.locator('.sec[data-sec="i-trim"] .secbadge').count() === 0);
ok('new project has no guide button', await page.locator('.guidelink').count() === 0);
ok('sheets without a page count', (await page.locator('.sec[data-sec="i-sheets"]').textContent()).includes('Add the story page count to see these sheets.'));
await ctx.close();

// visitors can follow the links between tabs
{
  const v = await open(data);
  const vp = v.page;
  await vp.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await vp.waitForTimeout(400);
  await vp.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await vp.locator('.linkbtn[data-a="goto"]').tap(); await vp.waitForTimeout(500);
  ok('a visitor can follow the page count link', (await vp.locator('.tabbtn.on').evaluate(e => e.childNodes[0].textContent)) === 'Print');
  await vp.locator('.sec[data-sec="i-count"] [data-a="xp-step"][data-d="1"]').first().tap(); await vp.waitForTimeout(300);
  ok('but adding extras stays locked', (await vp.locator('#toast').textContent()) === 'This copy is view only');
  await v.ctx.close();
}
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
