// Phase 9 part D: the lettering fonts in one dropdown that shows the font in use, with each name in capitals and in its
// own lettering, and Settings in groups with plain names that fold shut and stay shut on this device. Makes its own data.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const OUT = process.env.SHOTS || '/tmp/';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#ffe55c', on: true, custom: false, panel: false }],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 4 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], deviceScaleFactor: 1, hasTouch: false, isMobile: false, serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
const seed = await ctx.newPage();
await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
await seed.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); }, [KEY, JSON.stringify(data)]);
await seed.close();
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
const W = ms => page.waitForTimeout(ms || 150);
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(900);
// the font dropdown
await page.locator('#board .tile.story[data-k="0"]').click(); await W(250);
await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(200);
await page.locator('#bar [data-a="draw"]').click(); await W(700);
await page.locator('#ed [data-a="ed-tool"][data-v="balloon"]').click(); await W();
const opts = page.locator('#ed .edright .edopts');
const now = opts.locator('.fontnow');
const shut = await page.evaluate(() => { const b = document.querySelector('#ed .edright .fontnow'), l = document.querySelector('#ed .edright .fontlist'); return { text: b.textContent.trim(), tt: getComputedStyle(b).textTransform, ff: getComputedStyle(b).fontFamily, listHidden: l.hidden && getComputedStyle(l).display === 'none', tip: b.title }; });
ok('the fonts are one dropdown that shows the font in use, in capitals and in its own lettering', shut.text === 'Comic Neue' && shut.tt === 'uppercase' && /Comic Neue/.test(shut.ff) && shut.listHidden && /^Pick a font for the words/.test(shut.tip), shut);
await now.click(); await W();
const open = await page.evaluate(() => [...document.querySelectorAll('#ed .edright .fontlist .tfont')].map(b => ({ t: b.textContent, ff: getComputedStyle(b).fontFamily, tt: getComputedStyle(b).textTransform, vis: b.getBoundingClientRect().height > 0 })));
ok('opening it lists the three fonts, each in capitals and in its own lettering', open.length === 3 && open.every(o => o.vis && o.tt === 'uppercase') && ['Comic Neue', 'Architects Daughter', 'Gochi Hand'].every((n, i) => open[i].t === n && open[i].ff.includes(n)), open);
await page.screenshot({ path: OUT + 't65-fonts.png' });
await opts.locator('.tfont[data-v="gochi"]').click(); await W();
const after = await page.evaluate(() => ({ ff: window.__thumbthumb.ed.tff, text: document.querySelector('#ed .edright .fontnow').textContent.trim(), listHidden: document.querySelector('#ed .edright .fontlist').hidden }));
ok('picking one closes the list and shows it as the font in use', after.ff === 'gochi' && after.text === 'Gochi Hand' && after.listHidden, after);
await page.locator('#ed [data-a="ed-done"]').click(); await W(400);
await page.keyboard.press('Escape'); await W(150);
// Settings groups
await page.locator('#hdr [data-a="set-open"]').click(); await W(400);
const groups = await page.evaluate(() => [...document.querySelectorAll('#set .setgrp')].map(g => ({ g: g.dataset.g, h: g.querySelector('.sethead h3').textContent, open: g.querySelector('.sethead').getAttribute('aria-expanded'), tip: g.querySelector('.sethead').title })));
ok('Settings come in seven groups with plain names', groups.map(g => g.h).join('|') === 'What the board shows|Look and icons|Colors and background|Syncing your devices|Keyboard keys|Backups and page art|Start over', groups.map(g => g.h));
ok('each group starts open and says it can fold', groups.every(g => g.open === 'true' && /^Fold this group up\.$/.test(g.tip)), groups);
await page.locator('#set .setgrp[data-g="keys"] .sethead').click(); await W(200);
await page.locator('#set .setgrp[data-g="backup"] .sethead').click(); await W(200);
const folded = await page.evaluate(() => ({ keys: document.querySelector('#set .setgrp[data-g="keys"] .setin').hidden, backup: document.querySelector('#set .setgrp[data-g="backup"] .setin').hidden, board: document.querySelector('#set .setgrp[data-g="board"] .setin').hidden, exp: document.querySelector('#set .setgrp[data-g="keys"] .sethead').getAttribute('aria-expanded') }));
ok('tapping a group name folds it shut', folded.keys && folded.backup && !folded.board && folded.exp === 'false', folded);
await page.screenshot({ path: OUT + 't65-settings.png' });
await page.reload(); await W(900);
await page.locator('#hdr [data-a="set-open"]').click(); await W(400);
const kept = await page.evaluate(() => ({ keys: document.querySelector('#set .setgrp[data-g="keys"] .setin').hidden, sync: document.querySelector('#set .setgrp[data-g="sync"] .setin').hidden }));
ok('and this device remembers which groups are shut', kept.keys && !kept.sync, kept);
await page.locator('#set .setgrp[data-g="keys"] .sethead').click(); await W(200);
ok('tapping it again opens it', await page.locator('#set .setgrp[data-g="keys"] .setin').isVisible());
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
