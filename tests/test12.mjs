import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('dialog', d => { console.log('DIALOG:', d.message().slice(0, 90)); d.accept(); });
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
await page.goto('http://localhost:8765/#/p/crucibleborn/i/1'); await page.waitForTimeout(300);
await page.fill('input[data-f="pages"]', '22'); await page.locator('input[data-f="pages"]').press('Tab'); await page.waitForTimeout(200);
await page.screenshot({ path: 'shots/120-issue-top.png' });
// make some progress
for (const k of [0, 1, 2]) { await page.locator(`.pg[data-p="${k}"]`).tap(); await page.waitForTimeout(150); await page.locator('[data-a="stage-next"]').tap(); await page.locator('[data-a="sheet-close"].round').tap(); }
// Panels tab
await page.locator('[data-a="pview"][data-v="list"]').tap(); await page.waitForTimeout(250);
await page.fill('input[data-f="pncount"][data-p="0"]', '5'); await page.locator('input[data-f="pncount"][data-p="0"]').press('Tab'); await page.waitForTimeout(200);
console.log('focus after typing p0:', await page.evaluate(() => document.activeElement && document.activeElement.dataset && document.activeElement.dataset.p));
await page.fill('input[data-f="pncount"][data-p="1"]', '3'); await page.locator('input[data-f="pncount"][data-p="1"]').press('Tab'); await page.waitForTimeout(200);
await page.fill('form[data-form="pnfill"] input', '4'); await page.locator('form[data-form="pnfill"] input').press('Enter'); await page.waitForTimeout(300);
let st = await S();
console.log('panel counts', st.projects[0].issues[0].pg.map(p => p.pn.length).join(','));
await page.screenshot({ path: 'shots/121-panels-tab.png' });
// open page 1 from list, finish pencils on 4 of 5 panels... do pencils+inks+letters+tones on panels 0-3
await page.locator('.plnum').first().tap(); await page.waitForTimeout(250);
for (let k = 0; k < 4; k++) for (const sid of ['pencils', 'inks', 'letters', 'tones']) await page.locator(`[data-a="pn-stage"][data-k="${k}"][data-s="${sid}"]`).tap();
await page.locator('[data-a="sheet-close"].round').tap(); await page.waitForTimeout(200);
await page.locator('.tabbtn[data-t="pages"]').tap(); await page.waitForTimeout(250);
await page.locator('[data-a="pview"][data-v="grid"]').tap(); await page.waitForTimeout(250);
await page.locator('.pages').screenshot({ path: 'shots/122-tiles.png' });
// collapse story section, check persistence
await page.locator('.tabbtn[data-t="list"]').tap(); await page.waitForTimeout(200); await page.locator('[data-a="sec-toggle"][data-k="i-fx"]').tap(); await page.waitForTimeout(400);
await page.screenshot({ path: 'shots/123-collapsed.png' });
await page.reload(); await page.waitForTimeout(400);
console.log('fx closed after reload', await page.locator('.sec[data-sec="i-fx"]').evaluate(e => e.classList.contains('closed')), 'tab', await page.locator('.tabbtn.on').evaluate(e => e.childNodes[0].textContent));
// Book tab
await page.locator('[data-a="tab"][data-t="pages"]').tap(); await page.waitForTimeout(250);
await page.screenshot({ path: 'shots/124-book-tab.png' });
await page.locator('.sec[data-sec="i-book"]').screenshot({ path: 'shots/125-book-list.png' });
await page.locator('.tabbtn[data-t="print"]').tap(); await page.waitForTimeout(200);
await page.locator('[data-a="xp-step"][data-d="1"]').first().tap(); await page.waitForTimeout(200);
await page.locator('.tabbtn[data-t="pages"]').tap(); await page.waitForTimeout(200);
await page.locator('.sec[data-sec="i-book"]').screenshot({ path: 'shots/126-book-list2.png' });
// Checklist tab
await page.locator('[data-a="tab"][data-t="list"]').tap(); await page.waitForTimeout(250);
await page.screenshot({ path: 'shots/127-check-tab.png' });
// Settings collapsed
await page.goto('http://localhost:8765/#/settings'); await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/128-settings.png', fullPage: false });
await page.locator('[data-a="sec-toggle"][data-k="s-stages"]').tap(); await page.waitForTimeout(400);
await page.locator('.sec[data-sec="s-stages"]').screenshot({ path: 'shots/129-settings-stages.png' });
// sticky tabs check while scrolled
await page.goto('http://localhost:8765/#/p/crucibleborn/i/1'); await page.waitForTimeout(300);
await page.locator('.tabbtn[data-t="pages"]').tap();
await page.evaluate(() => window.scrollTo(0, 900)); await page.waitForTimeout(300);
await page.screenshot({ path: 'shots/130-sticky.png' });
console.log('ERR', JSON.stringify(errs));
await browser.close();
