import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !m.text().includes('404')) errs.push(m.text()); });
page.on('dialog', d => d.accept());
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
// old v5 data: issue 1 with 21 pages, 2 extras (one 'Lay out' checked), fc fully checked
await page.goto('http://localhost:8766/old/v5.html#/p/crucibleborn/i/1'); await page.waitForTimeout(400);
await page.fill('input[data-f="pages"]', '21'); await page.locator('input[data-f="pages"]').press('Tab'); await page.waitForTimeout(200);
await page.locator('.tabbtn[data-t="book"]').tap(); await page.waitForTimeout(200);
await page.locator('[data-a="xp-add"]').first().tap(); await page.waitForTimeout(200);
await page.locator('[data-a="xp-open"]').first().tap(); await page.waitForTimeout(200);
for (let k = 0; k < 4; k++) await page.locator('[data-a="xp-item"]').nth(k).tap();
await page.locator('[data-a="sheet-close"].round').tap();
await page.locator('[data-a="extra"][data-x="fc"]').tap(); await page.waitForTimeout(200);
for (let k = 0; k < 5; k++) await page.locator('[data-a="tp-item"]').nth(k).tap();
await page.locator('[data-a="sheet-close"].round').tap();
let st = await S();
console.log('v5 xp0 items', JSON.stringify(st.projects[0].issues[0].xp[0].items.map(i => i.text + (i.done ? '✓' : ''))));
// new version
await page.goto('http://localhost:8766/dist/index.html#/p/crucibleborn/i/1'); await page.waitForTimeout(500);
st = await S();
const iss = st.projects[0].issues[0];
console.log('v', st.v, 'xp0 items', JSON.stringify(iss.xp[0].items.map(i => i.text + (i.done ? '✓' : ''))));
console.log('fc tpl items', st.projects[0].extras.find(e => e.id === 'fc').items.map(i => i.text).join('|'));
console.log('letter tpl', st.projects[0].extras.find(e => e.id === 'letter').items.map(i => i.text).join('|'), 'ifc', st.projects[0].extras.find(e => e.id === 'ifc').items.map(i => i.text).join('|'));
console.log('pinup type', st.projects[0].ptypes.find(t => t.id === 'pinup').items.join('|'), 'compendium', st.projects[0].ptypes.find(t => t.id === 'compendium').items.join('|'));
// progress some story pages
await page.locator('.tabbtn[data-t="pages"]').tap(); await page.waitForTimeout(200);
for (const [k, n] of [[0, 5], [1, 3], [2, 2], [3, 1]]) { await page.locator(`.pg[data-p="${k}"]`).tap(); await page.waitForTimeout(120); for (let j = 0; j < n; j++) await page.locator('[data-a="stage-next"]').tap(); if (k === 1) await page.screenshot({ path: 'shots/140-page-sheet-bar.png' }); await page.locator('[data-a="sheet-close"].round').tap(); }
// hero map
await page.locator('[data-a="hero-view"][data-v="map"]').tap(); await page.waitForTimeout(300);
await page.locator('.card.hero').screenshot({ path: 'shots/141-hero-map.png' });
// book tab: inline twirl
await page.locator('.tabbtn[data-t="pages"]').tap(); await page.waitForTimeout(250);
await page.locator('[data-a="bk-toggle"][data-k="row:ifc"]').tap(); await page.waitForTimeout(350);
await page.locator('[data-a="bk-item"][data-x="ifc"]').first().tap(); await page.waitForTimeout(250);
console.log('ifc row still open', await page.locator('[data-a="bk-toggle"][data-k="row:ifc"]').evaluate(e => e.closest('.brow').classList.contains('open')));
st = await S();
console.log('ifc checks', JSON.stringify(st.projects[0].issues[0].ex.ifc));
await page.locator('.sec[data-sec="i-book"]').screenshot({ path: 'shots/142-book-rows.png' });
// sheet arrows through book order
await page.locator('.brow [data-a="extra"][data-x="ifc"]').tap(); await page.waitForTimeout(250);
const seen = [];
for (let k = 0; k < 9; k++) { seen.push(await page.locator('#sheet .sh-head h3').evaluate(e => e.childNodes[0].textContent.trim())); const nx = page.locator('[data-a="bk-step"][data-d="1"]'); if (await nx.isDisabled()) break; await nx.tap(); await page.waitForTimeout(120); }
console.log('order', seen.join(' > '));
await page.screenshot({ path: 'shots/143-extra-sheet.png' });
console.log('ERR', JSON.stringify(errs));
await browser.close();
