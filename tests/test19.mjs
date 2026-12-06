// Version 11: page pop-up sections twirl and remember it, suggested touch-ups fold away and show new ones right away,
// and the book map's key folds away.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const data = fs.readFileSync('/home/claude/cbp/old/her-data-1130.json', 'utf8');
const KEY = 'crucibleborn-progress-v1';
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
await ctx.addInitScript(([k, d]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, d); localStorage.setItem(k + '-hero', 'map'); sessionStorage.setItem('seeded', '1'); } }, [KEY, data]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('dialog', d => d.accept());
const W = ms => page.waitForTimeout(ms || 220);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const secs = () => page.locator('#sheet .panel > details.psec').evaluateAll(els => els.map(e => e.dataset.pkey + (e.open ? '' : '(closed)')).join(','));
const isOpen = k => page.locator(`#sheet details[data-pkey="${k}"]`).first().evaluate(e => e.open);
const twirl = async k => { await page.locator(`#sheet details[data-pkey="${k}"] > summary`).first().tap(); await W(250); };
const chips = sel => page.locator(`${sel} details[data-pkey="sugg"] .chipbtn`).allTextContents();
const openPage = async n => { await page.locator(`.pg[data-p="${n}"]`).tap(); await W(400); };

await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(400);

// the book map's key folds away and stays folded
ok('map key starts open', await page.locator('.hero details[data-pkey="mapkey"]').evaluate(e => e.open) && await page.locator('.hero details[data-pkey="mapkey"] .legend').isVisible());
await page.locator('.hero details[data-pkey="mapkey"] > summary').tap(); await W();
ok('map key folds', !(await page.locator('.hero .legend').isVisible()) && !(await page.locator('.hero details[data-pkey="mapkey"] .fine').isVisible()));
await page.reload(); await W(400);
ok('map key stays folded after a reload', !(await page.locator('.hero details[data-pkey="mapkey"]').evaluate(e => e.open)));

// page pop-up sections
await openPage(0);
ok('page pop-up sections, with Not needed inside Stages now', (await secs()) === 'stages,panels,fx,notes,turn(closed)' && await page.locator('#sheet details.psec[data-pkey="stages"] details.mini[data-pkey="skip"]').count() === 1, await secs());
ok('the big done button sits inside Stages', await page.locator('#sheet details[data-pkey="stages"] [data-a="stage-next"]').count() === 1 && await page.locator('#sheet .panel > [data-a="stage-next"]').count() === 0);
ok('progress card has no label and the percentage beside the bar', await page.locator('#sheet .pgbar-top').count() === 0 && /^\d+(\.\d)?%$/.test(await page.locator('#sheet .pgbar-row > .pgpct').textContent()) && !(await page.locator('#sheet .pgbar').textContent()).includes('This page'));
ok('Picture and Script tabs live in the progress card, closed at first', (await page.locator('#sheet .pgbar .ctab').allTextContents()).join(',') === 'Page screenshot,Script' && await page.locator('#sheet .pgbar .ctab.on, #sheet .ctabbody').count() === 0);
ok('closed sections still say what is inside', (await page.locator('#sheet details[data-pkey="panels"] .cnt').textContent()) === '4 panels · 8 touch-ups' && /^\d of 6 done$/.test(await page.locator('#sheet details[data-pkey="stages"] .cnt').textContent()));
await twirl('panels');
ok('Panels folds', !(await isOpen('panels')) && !(await page.locator('#sheet .pnstep').isVisible()));
await page.locator('[data-a="sheet-next"]').tap(); await W(300);
ok('it stays folded on the next page', !(await isOpen('panels')) && (await page.locator('#sheet h3').textContent()).startsWith('Page 2'));
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.reload(); await W(400);
await openPage(2);
ok('and after a reload', !(await isOpen('panels')));
await twirl('panels');
ok('Panels opens again', await isOpen('panels') && await page.locator('#sheet .pnstep').isVisible());
await page.locator('[data-a="sheet-close"].round').tap(); await W();

// a touch-up added to one panel is suggested on the next panel right away
await openPage(0);
await page.locator('[data-a="pn-open"][data-k="0"]').tap(); await W();
await page.fill('#sheet form[data-form="fx"][data-k="0"] input', 'Fix halo'); await page.locator('#sheet form[data-form="fx"][data-k="0"] input').press('Enter'); await W();
await page.locator('[data-a="pn-open"][data-k="1"]').tap(); await W();
const p2 = await chips('#sheet .pnl.open');
ok('the next panel suggests it first', p2[0] === '+ Fix halo', p2.slice(0, 4));
ok('a panel is never offered what it already has', !p2.includes('+ Aim eyelashes'));
await page.locator('#sheet .pnl.open details[data-pkey="sugg"] .chipbtn', { hasText: 'Fix halo' }).tap(); await W();
const pg0 = (await S()).projects[0].issues[0].pg[0];
ok('tapping it adds it to that panel', pg0.fx.filter(f => f.text === 'Fix halo').map(f => pg0.pn.findIndex(x => x.id === f.pl)).join(',') === '0,1');
await page.locator('[data-a="sheet-next"]').tap(); await W(300);
const wp = await chips('#sheet details[data-pkey="fx"]');
ok('the next page suggests it first too', wp[0] === '+ Fix halo', wp.slice(0, 6));
// a typo you delete stops being suggested
await page.fill('#sheet form[data-form="fx"]:not([data-k]) input', 'Fix hallo typo'); await page.locator('#sheet form[data-form="fx"]:not([data-k]) input').press('Enter'); await W();
await page.locator('#sheet details[data-pkey="fx"] [data-a="fx-del"]').last().tap(); await W();
await page.locator('[data-a="sheet-next"]').tap(); await W(300);
ok('a deleted touch-up is not suggested', !(await chips('#sheet details[data-pkey="fx"]')).includes('+ Fix hallo typo'));

// suggestions fold away everywhere at once and stay folded
await page.locator('#sheet details[data-pkey="fx"] details[data-pkey="sugg"] > summary').tap(); await W();
ok('suggestions fold', !(await page.locator('#sheet details[data-pkey="fx"] .fxsugg').isVisible()));
await page.locator('[data-a="pn-open"][data-k="0"]').tap(); await W();
ok('panel suggestions are folded too', !(await page.locator('#sheet .pnl.open details[data-pkey="sugg"]').evaluate(e => e.open)));
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.reload(); await W(400);
await openPage(4);
ok('suggestions stay folded after a reload', !(await page.locator('#sheet details[data-pkey="fx"] details[data-pkey="sugg"]').evaluate(e => e.open)));
await page.locator('#sheet details[data-pkey="fx"] details[data-pkey="sugg"] > summary').tap(); await W();

// Notes twirl is shared with the cover, insert and extras pop-ups
await twirl('notes');
ok('Notes folds', !(await isOpen('notes')));
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('.mp[data-a="extra"][data-x="fc"]').tap(); await W(400);
ok('cover pop-up has a Checklist and Notes, and only a Picture tab', (await secs()) === 'list,notes(closed)' && (await page.locator('#sheet .pgbar .ctab').allTextContents()).join(',') === 'Page screenshot', await secs());
ok('closed checklist count', /^\d+ of \d+ done$/.test(await page.locator('#sheet details[data-pkey="list"] .cnt').textContent()));
await twirl('notes');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('.mp[data-a="xp-open"]').first().tap(); await W(400);
ok('extras pop-up keeps its add-a-step box in the checklist', await page.locator('#sheet details[data-pkey="list"] form[data-form="xpitem"]').count() === 1 && (await secs()) === 'list,notes');

// hours get their own twirl when hour tracking is on
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.evaluate(() => { window.__cbp.state.settings.hours = true; });
await openPage(0);
ok('hours section with hour tracking on', (await secs()) === 'stages,panels,fx,hours,notes,turn(closed)', await secs());
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
