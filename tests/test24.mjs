// Version 15: the buddy sits on the progress bar where the rainbow stops, and saved progress past GitHub's 1 MB limit
// still loads fresh (straight from the API, not from the download link, which can be a few minutes behind).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP www.thecrucibleborn.com 127.0.0.1'] });
const SITE = 'http://www.thecrucibleborn.com:8765/';
const KEY = 'crucibleborn-progress-v1';
const GOOD = 'github_pat_' + 'B'.repeat(40);
const base = JSON.parse(fs.readFileSync('/home/claude/cbp/old/her-data-1204.json', 'utf8'));
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
const W = (pg, ms) => pg.waitForTimeout(ms || 250);
const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));

// ---- the buddy on the bar ----
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, body: '{}' }));
  const d = JSON.parse(JSON.stringify(base));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem(k + '-hero', 'bar'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(d)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  const where = () => page.evaluate(() => {
    const bar = document.querySelector('.bar.big'), m = bar.querySelector('.mascot'), fill = bar.querySelector('.fill');
    const b = bar.getBoundingClientRect(), r = m.getBoundingClientRect(), f = fill.getBoundingClientRect();
    return { draw: m.classList.contains('draw'), cx: r.left + r.width / 2, cy: r.top + r.height / 2, left: r.left, top: r.top, barL: b.left, barR: b.right, barMid: b.top + b.height / 2, fillEnd: getComputedStyle(fill).display === 'none' ? b.left : f.right, p: bar.style.getPropertyValue('--p') };
  });
  for (const n of [1, 2]) {
    await page.goto(`http://localhost:8765/index.html#/p/crucibleborn/i/${n}`); await W(page, 600);
    const w = await where();
    ok(`Issue ${n}: the buddy sits on the bar, at the end of the rainbow (${w.p})`, Math.abs(w.cy - w.barMid) <= 1.5 && Math.abs(w.cx - Math.max(w.barL + 14, Math.min(w.barR - 14, w.fillEnd))) <= 3, w);
  }
  await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/5'); await W(page, 600);
  const z = await where();
  ok('at 0% it waits at the start of the bar', Math.abs(z.cx - (z.barL + 18)) <= 3 && Math.abs(z.cy - z.barMid) <= 1.5, z);
  // the pen and pencil buddies touch the bar with their tip instead
  await page.evaluate(() => { window.__cbp.state.settings.mascot = 'nib'; });
  await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(page, 300);
  await page.evaluate(() => window.dispatchEvent(new HashChangeEvent('hashchange'))); await W(page, 400);
  const nib = await where();
  ok('the nib draws right at the end of the rainbow, halfway up the bar', nib.draw && Math.abs(nib.left + 14 - nib.fillEnd) <= 3 && Math.abs(nib.top + 51 - nib.barMid) <= 1.5, nib);
  const hero = await page.locator('.bar.big').evaluate(b => { const r = b.getBoundingClientRect(), m = b.querySelector('.mascot').getBoundingClientRect(), next = b.closest('.barbtn').nextElementSibling.getBoundingClientRect(); return { gapAbove: r.top - m.top, below: next.top - m.bottom }; });
  ok('nothing overlaps the button under the bar', hero.below >= 0, hero);
  await ctx.close();
}

// ---- big saved progress ----
const fresh = JSON.parse(JSON.stringify(base));
fresh.projects[0].issues[0].title = 'FRESH FROM THE API';
fresh.updatedAt = Date.now();
const stale = JSON.parse(JSON.stringify(base));
stale.projects[0].issues[0].title = 'OLD COPY FROM THE DOWNLOAD LINK';
const remote = { sha: 'big1', text: JSON.stringify(fresh), n: 1 };
const log = [];
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS' };
const json = (route, status, obj) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(obj) });
async function gh(route) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  if (url.hostname === 'raw.githubusercontent.com') { log.push('DOWNLOAD LINK'); return route.fulfill({ status: 200, headers: cors, body: JSON.stringify(stale) }); }
  const p = url.pathname.replace('/repos/thecrucibleborn/thecrucibleborn/', '');
  if (p === 'contents/progress.json') {
    const accept = req.headers()['accept'] || '';
    if (method === 'GET' && accept.includes('vnd.github.raw')) { log.push('RAW ' + remote.sha); return route.fulfill({ status: 200, headers: cors, contentType: 'text/plain', body: remote.text }); }
    if (method === 'GET') { log.push('META ' + remote.sha); return json(route, 200, { sha: remote.sha, size: 1500000, content: '', encoding: 'none', download_url: 'https://raw.githubusercontent.com/thecrucibleborn/thecrucibleborn/tracker-data/progress.json' }); }
    if (method === 'PUT') {
      const body = JSON.parse(req.postData());
      log.push('PUT ' + body.sha);
      if (body.sha !== remote.sha) return json(route, 409, { message: 'does not match' });
      remote.n++; remote.sha = 'big' + remote.n; remote.text = Buffer.from(body.content, 'base64').toString('utf8');
      return json(route, 200, { content: { sha: remote.sha } });
    }
  }
  return json(route, 404, {});
}
{
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.route('https://api.github.com/**', gh);
  await ctx.route('https://raw.githubusercontent.com/**', gh);
  await ctx.addInitScript(([k, t]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k + '-github-key', t); sessionStorage.setItem('seeded', '1'); } }, [KEY, GOOD]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(m.text()); });
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 1200);
  let st = await S(page);
  ok('a big save loads the fresh copy from the API', st.projects[0].issues[0].title === 'FRESH FROM THE API', st.projects[0].issues[0].title);
  ok('the download link is never used', !log.includes('DOWNLOAD LINK') && log.includes('META big1') && log.includes('RAW big1'), log);
  await page.locator('[data-a="tab"][data-t="list"]').first().tap(); await W(page, 300);
  await page.locator('.sec[data-sec="i-notes"] [data-a="note-edit"]').tap(); await W(page, 200);
  await page.locator('.sec[data-sec="i-notes"] textarea').fill('CHANGED HERE'); await W(page, 400);
  await page.evaluate(() => window.__cbp.push()); await W(page, 800);
  ok('saving afterwards goes through with the matching sha', log.includes('PUT big1') && JSON.parse(remote.text).projects[0].issues[0].notes === 'CHANGED HERE' && JSON.parse(remote.text).projects[0].issues[0].title === 'FRESH FROM THE API', log.slice(-3));
  await ctx.close();
}
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
