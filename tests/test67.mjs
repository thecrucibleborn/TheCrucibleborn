// Phase 9 part F: the Home Screen apps. The tracker's Settings have steps for adding each app and, folded away since
// phase 13, for adding one again after a new icon. Its Home Screen app says once that the icon is new and that getting
// it is optional. From a Home Screen app, a link to the other
// app says how to switch apps instead of opening it on top. In a browser tab the links still go. Makes its own data.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.now() - 86400000, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [{ id: 'thumbs', name: 'Thumbnails', icon: 'thumbs', color: '#ffe55c', on: true, custom: false, panel: false }],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 4 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
async function open(home) {
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 820 }, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  if (home) await ctx.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(([k, s]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); }, [KEY, JSON.stringify(data)]);
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
const toastText = page => page.evaluate(() => { const t = document.querySelector('#toast'); return t ? t.textContent : ''; });
{
  // in a browser tab
  const { ctx, page } = await open(false);
  await page.goto(SITE + '#/settings'); await W(page, 800);
  const sec = page.locator('[data-sec="s-home"]');
  ok('the tracker\'s Settings have Home Screen apps under This device', await sec.count() === 1 && /Home Screen apps/.test(await sec.locator('.sectitle').textContent()));
  if (await page.locator('[data-sec="s-home"].closed').count()) { await sec.locator('[data-a="sec-toggle"]').click(); await W(page, 300); }
  const text = (await sec.textContent()).replace(/\s+/g, ' ');
  ok('with steps for adding each app', /thecrucibleborn\.com\/progress/.test(text) && /thecrucibleborn\.com\/thumbthumb/.test(text) && (await sec.locator('ol.steps').count()) === 3 && /Add to Home Screen/.test(text));
  ok('and for adding one again after a new icon, saying what to save first', /Remove App/.test(text) && /GitHub key/.test(text) && /web app link/.test(text) && /page art stays only on the device/.test(text));
  const help = sec.locator('details[data-pkey="newicon"]');
  ok('those steps sit in a folded help box that says they are optional', await help.count() === 1 && !(await help.evaluate(d => d.open)) && /This is optional/.test(await help.textContent()));
  ok('no new icon note in a browser tab', !/New icon/.test(text));
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 800);
  const link = page.locator('a[href^="../thumbthumb/"]').first();
  ok('the ThumbThumb link is there', await link.count() === 1);
  const prevented = await link.evaluate(a => { let p = null; const f = e => { p = e.defaultPrevented; e.preventDefault(); }; document.addEventListener('click', f); a.click(); document.removeEventListener('click', f); return p; });
  ok('in a browser tab it still opens ThumbThumb', prevented === false, prevented);
  await ctx.close();
}
{
  // in the tracker's Home Screen app
  const { ctx, page } = await open(true);
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 2400);
  ok('the Home Screen app says once that the icon is new, and that getting it is optional', /new icon/.test(await toastText(page)) && /optional/.test(await toastText(page)), await toastText(page));
  ok('saying so once is enough: it counts as seen', await page.evaluate(k => localStorage.getItem(k + '-iconseen'), KEY) === '2');
  const url = page.url();
  await page.locator('a[href^="../thumbthumb/"]').first().click(); await W(page, 400);
  ok('a link to ThumbThumb says how to switch apps and stays put', page.url() === url && /^Swipe up from the bottom edge and tap ThumbThumb/.test(await toastText(page)) && /Dock/.test(await toastText(page)));
  await page.goto(SITE + '#/settings'); await W(page, 800);
  const sec = page.locator('[data-sec="s-home"]');
  ok('Settings has no badge pushing you to do it', !/New icon/.test(await sec.textContent()) && await sec.locator('[data-a="icon-seen"]').count() === 0);
  await page.reload(); await W(page, 2400);
  ok('and the next start says nothing about the icon', !/new icon/i.test(await toastText(page)), await toastText(page));
  await ctx.close();
}
{
  // in ThumbThumb's Home Screen app
  const { ctx, page } = await open(true);
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  const url = page.url();
  const hl = page.locator('#hdr a.hlink[href^="../progress/"]');
  ok('the header link to the tracker explains itself as a Home Screen app', /^Switch to the tracker\. It opens on the same issue/.test(await hl.getAttribute('title')));
  await hl.click(); await W(page, 400);
  ok('and tapping it says how to switch apps instead of leaving', page.url() === url && /^Swipe up from the bottom edge and tap the tracker in the Dock/.test(await toastText(page)));
  await ctx.close();
}
const svg = readFileSync(new URL('../icon.svg', import.meta.url), 'utf8');
{
  // a Home Screen app added again after the new icon starts with nothing saved, and its icon is already the new one
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 820 }, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(() => { Object.defineProperty(navigator, 'standalone', { get: () => true }); });
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(() => localStorage.clear());
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  await page.goto(SITE + '#/settings'); await W(page, 2600);
  ok('a freshly added Home Screen app has no new icon note', !/new icon/i.test(await toastText(page)) && !/New icon/.test(await page.locator('[data-sec="s-home"]').textContent()), await toastText(page));
  await ctx.close();
}
ok("the tracker's icon has three stars", (svg.match(/<polygon/g) || []).length === 3, (svg.match(/<polygon/g) || []).length);
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
