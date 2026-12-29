import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP www.thecrucibleborn.com 127.0.0.1'] });
const URL0 = 'http://www.thecrucibleborn.com:8765/';
const GOOD = 'github_pat_' + 'A'.repeat(40), BAD = 'github_pat_' + 'B'.repeat(40);
const remote = { exists: false, sha: null, text: null, n: 0, puts: 0 };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,OPTIONS' };
async function gh(route) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  const auth = req.headers()['authorization'] || '';
  if (url.hostname === 'raw.githubusercontent.com') return remote.exists ? route.fulfill({ status: 200, headers: cors, body: remote.text }) : route.fulfill({ status: 404, headers: cors, body: '404' });
  if (auth && auth !== 'Bearer ' + GOOD) return route.fulfill({ status: 401, headers: cors, contentType: 'application/json', body: '{"message":"Bad credentials"}' });
  if (url.pathname.endsWith('/contents/progress.json')) {
    if (method === 'GET') {
      if (!remote.exists) return route.fulfill({ status: 404, headers: cors, contentType: 'application/json', body: '{"message":"Not Found"}' });
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ sha: remote.sha, content: Buffer.from(remote.text).toString('base64').replace(/(.{60})/g, '$1\n'), download_url: 'x' }) });
    }
    if (method === 'PUT') {
      if (!auth) return route.fulfill({ status: 401, headers: cors, body: '{}' });
      const body = JSON.parse(req.postData());
      if (remote.exists && body.sha !== remote.sha) return route.fulfill({ status: 409, headers: cors, contentType: 'application/json', body: '{"message":"does not match"}' });
      remote.exists = true; remote.n++; remote.sha = 'sha' + remote.n; remote.text = Buffer.from(body.content, 'base64').toString('utf8'); remote.puts++;
      return route.fulfill({ status: 200, headers: cors, contentType: 'application/json', body: JSON.stringify({ content: { sha: remote.sha } }) });
    }
  }
  return route.fulfill({ status: 404, headers: cors, body: '{}' });
}
const errs = [];
async function device(name, seed) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 2 });
  await ctx.route('https://api.github.com/**', gh);
  await ctx.route('https://raw.githubusercontent.com/**', gh);
  if (seed) await ctx.addInitScript(s => { if (!localStorage.getItem('crucibleborn-progress-v1')) localStorage.setItem('crucibleborn-progress-v1', s); }, seed);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
  page.on('dialog', d => { console.log(name, 'DIALOG:', d.message().slice(0, 80)); d.accept(); });
  return page;
}
const S = p => p.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const remoteState = () => JSON.parse(remote.text);
// seed: a v2-era save with Issue 1 at 21 pages
const seed = JSON.stringify({ v: 2, settings: { deadlines: false, hours: true, celebrate: true, copies: 50, mascot: 'book' }, issues: [{ n: 1, pages: 21, pg: Array.from({ length: 21 }, (_, k) => ({ d: k < 5 ? { thumbs: true } : {}, h: 0, note: '' })), colors: { cover: 'babyblue', story: 'babyblue', insert: 'yellow', match: true } }, { n: 2 }, { n: 3 }], log: [] });

// 1. visitor before anything is synced
const V = await device('V');
await V.goto(URL0); await V.waitForTimeout(600);
console.log('V viewOnly', await V.evaluate(() => window.__cbp.sync.viewOnly), 'status', await V.evaluate(() => window.__cbp.sync.status));
// 2. device A with local data connects
const A = await device('A', seed);
await A.goto(URL0 + '#/settings'); await A.waitForTimeout(500);
console.log('A viewOnly', await A.evaluate(() => window.__cbp.sync.viewOnly));
await A.fill('input[name="key"]', BAD); await A.locator('input[name="key"]').press('Enter'); await A.waitForTimeout(500);
console.log('A after bad key token?', await A.evaluate(() => !!window.__cbp.sync.token), 'remote exists', remote.exists);
await A.fill('input[name="key"]', GOOD); await A.locator('input[name="key"]').press('Enter'); await A.waitForTimeout(900);
console.log('A heart', await A.locator('.syncheart').getAttribute('class'));
console.log('A connected', await A.evaluate(() => window.__cbp.sync.status), 'remote pages', remote.exists && remoteState().projects[0].issues[0].pages, 'token in remote?', remote.text.includes(GOOD));
await A.locator('#main > section.card').first().screenshot({ path: 'shots/90-sync-connected.png' });
// 3. A edits; push after ~4s
await A.goto(URL0 + '#/p/crucibleborn/i/2'); await A.waitForTimeout(300);
await A.fill('input[data-f="pages"]', '22'); await A.locator('input[data-f="pages"]').press('Tab');
await A.waitForTimeout(16500);
console.log('after A edit: remote issue2 pages', remoteState().projects[0].issues[1].pages, 'puts', remote.puts, 'A status', await A.evaluate(() => window.__cbp.sync.status));
// 4. visitor reloads: sees it, cannot edit
await V.reload(); await V.waitForTimeout(700);
await V.goto(URL0 + '#/p/crucibleborn/i/2'); await V.waitForTimeout(400);
await V.locator('.tabbtn[data-t="print"]').tap(); await V.waitForTimeout(200);
console.log('V sees issue2 pages', (await S(V)).projects[0].issues[1].pages, 'input disabled', await V.locator('input[data-f="pages"]').isDisabled(), 'heart', await V.locator('.syncheart').getAttribute('class'));
await V.locator('.tabbtn[data-t="pages"]').tap(); await V.waitForTimeout(200);
await V.locator('.stagesbtn').tap(); await V.waitForTimeout(250);
console.log('V can open stage bars', await V.locator('.minibars').count(), 'undo hidden for viewer', await V.locator('#undo.show').count());
await V.locator('.stagesbtn').tap(); await V.waitForTimeout(200);
await V.locator('.pg[data-p="0"]').tap(); await V.waitForTimeout(300);
await V.locator('[data-a="stage-next"]').tap(); await V.waitForTimeout(300);
console.log('V page0 after tap', JSON.stringify((await S(V)).projects[0].issues[1].pg[0].d), 'V local saved?', await V.evaluate(() => !!localStorage.getItem('crucibleborn-progress-v1')));
await V.screenshot({ path: 'shots/91-viewer.png' });
await V.locator('[data-a="sheet-close"].round').tap();
await V.evaluate(() => window.scrollTo(0, 0)); await V.waitForTimeout(200);
await V.screenshot({ path: 'shots/92-viewer-top.png' });
// 5. device B, fresh, connects and gets A's data
const B = await device('B');
await B.goto(URL0 + '#/settings'); await B.waitForTimeout(600);
await B.screenshot({ path: 'shots/93-b-viewonly-settings.png' });
await B.fill('input[name="key"]', GOOD); await B.locator('input[name="key"]').press('Enter'); await B.waitForTimeout(900);
console.log('B viewOnly', await B.evaluate(() => window.__cbp.sync.viewOnly), 'B issue2 pages', (await S(B)).projects[0].issues[1].pages);
await B.goto(URL0 + '#/p/crucibleborn/i/3'); await B.waitForTimeout(300);
await B.fill('input[data-f="pages"]', '24'); await B.locator('input[data-f="pages"]').press('Tab');
await B.waitForTimeout(5500);
console.log('remote issue3 pages', remoteState().projects[0].issues[2].pages);
// 6. A pulls (like reopening the app)
await A.evaluate(() => window.__cbp.pull()); await A.waitForTimeout(600);
console.log('A issue3 pages after pull', (await S(A)).projects[0].issues[2].pages);
// 7. conflict: B edits, then A edits and pushes first
await B.goto(URL0 + '#/p/crucibleborn/i/1'); await B.waitForTimeout(300);
await B.locator('[data-a="tab"][data-t="list"]').tap(); await B.waitForTimeout(200);
await B.locator('[data-a="check"][data-c="script"]').tap(); await B.waitForTimeout(300);
await A.goto(URL0 + '#/p/crucibleborn/i/1'); await A.waitForTimeout(300);
await A.locator('[data-a="tab"][data-t="list"]').tap(); await A.waitForTimeout(200);
await A.locator('[data-a="check"][data-c="layout"]').tap(); await A.waitForTimeout(200);
await A.evaluate(() => window.__cbp.push()); await A.waitForTimeout(600);
await B.waitForTimeout(5000);
console.log('B status', await B.evaluate(() => window.__cbp.sync.status), 'sheet open', await B.locator('#sheet.open').count());
await B.screenshot({ path: 'shots/94-conflict.png' });
console.log('before keep: puts', remote.puts, 'remote sha', remote.sha, 'B meta', JSON.stringify(await B.evaluate(() => window.__cbp.sync.meta)), 'busy', await B.evaluate(() => window.__cbp.sync.busy));
await B.locator('[data-a="sync-keep-local"]').tap(); await B.waitForTimeout(1500);
console.log('after keep: puts', remote.puts, 'remote sha', remote.sha, 'B meta', JSON.stringify(await B.evaluate(() => window.__cbp.sync.meta)), 'status', await B.evaluate(() => window.__cbp.sync.status), 'sheet', await B.locator('#sheet.open').count());
const r = remoteState().projects[0].issues[0].ck;
console.log('after keep local: remote ck', JSON.stringify(r), 'B status', await B.evaluate(() => window.__cbp.sync.status));
console.log('ERR', JSON.stringify(errs));
await browser.close();
