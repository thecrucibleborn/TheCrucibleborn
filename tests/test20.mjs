// Version 11: a picture on any page, saved to the tracker-pictures branch and shown on every device.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--host-resolver-rules=MAP www.thecrucibleborn.com 127.0.0.1'] });
const SITE = 'http://www.thecrucibleborn.com:8765/';
const KEY = 'crucibleborn-progress-v1';
const GOOD = 'github_pat_' + 'A'.repeat(40);
const seed = fs.readFileSync('/home/claude/cbp/old/her-data-1130.json', 'utf8');
const remote = { exists: false, sha: null, text: null, n: 0 };
const files = {};            // path on tracker-pictures -> { sha, bytes }
const log = [];              // every picture request: method path
let branchGone = false, branchMade = 0, rawBroken = false;
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,PUT,POST,DELETE,OPTIONS' };
const json = (route, status, obj) => route.fulfill({ status, headers: cors, contentType: 'application/json', body: JSON.stringify(obj) });
async function gh(route) {
  const req = route.request(), url = new URL(req.url()), method = req.method();
  if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
  const auth = req.headers()['authorization'] || '';
  if (url.hostname === 'raw.githubusercontent.com') {
    const m = url.pathname.match(/^\/thecrucibleborn\/thecrucibleborn\/tracker-pictures\/(.+)$/);
    if (m) { const f = files[decodeURIComponent(m[1])]; log.push('RAW ' + decodeURIComponent(m[1])); return f && !rawBroken ? route.fulfill({ status: 200, headers: Object.assign({ 'Content-Type': 'image/jpeg' }, cors), body: f.bytes }) : route.fulfill({ status: 404, headers: cors, body: '404' }); }
    return remote.exists ? route.fulfill({ status: 200, headers: cors, body: remote.text }) : route.fulfill({ status: 404, headers: cors, body: '404' });
  }
  if (auth && auth !== 'Bearer ' + GOOD) return json(route, 401, { message: 'Bad credentials' });
  const p = url.pathname.replace('/repos/thecrucibleborn/thecrucibleborn/', '');
  if (p === 'contents/progress.json') {
    if (method === 'GET') return remote.exists ? json(route, 200, { sha: remote.sha, content: Buffer.from(remote.text).toString('base64') }) : json(route, 404, { message: 'Not Found' });
    if (method === 'PUT') {
      const body = JSON.parse(req.postData());
      if (remote.exists && body.sha !== remote.sha) return json(route, 409, { message: 'does not match' });
      remote.exists = true; remote.n++; remote.sha = 'sha' + remote.n; remote.text = Buffer.from(body.content, 'base64').toString('utf8');
      return json(route, 200, { content: { sha: remote.sha } });
    }
  }
  if (p === 'git/ref/heads/main' && method === 'GET') return json(route, 200, { object: { sha: 'mainsha' } });
  if (p === 'git/refs' && method === 'POST') { const b = JSON.parse(req.postData()); if (b.ref === 'refs/heads/tracker-pictures') { branchGone = false; branchMade++; } return json(route, 201, {}); }
  const m = p.match(/^contents\/(pictures\/.+)$/);
  if (m) {
    const path = decodeURIComponent(m[1]);
    if (method === 'PUT') {
      if (!auth) return json(route, 401, {});
      const b = JSON.parse(req.postData());
      log.push('PUT ' + path + ' ' + b.branch);
      if (branchGone) return json(route, 404, { message: 'Branch tracker-pictures not found' });
      const sha = 'pic' + Object.keys(files).length + 'x' + log.length;
      files[path] = { sha, bytes: Buffer.from(b.content, 'base64'), branch: b.branch, message: b.message };
      return json(route, 201, { content: { sha, path } });
    }
    if (method === 'DELETE') {
      const b = JSON.parse(req.postData());
      log.push('DELETE ' + path + ' ' + b.sha + ' ' + b.branch);
      if (!files[path] || files[path].sha !== b.sha) return json(route, 409, { message: 'sha does not match' });
      delete files[path];
      return json(route, 200, {});
    }
    if (method === 'GET') return files[path] ? json(route, 200, { sha: files[path].sha }) : json(route, 404, {});
  }
  return json(route, 404, {});
}
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
async function device(name, init) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.route('https://api.github.com/**', gh);
  await ctx.route('https://raw.githubusercontent.com/**', gh);
  if (init) await ctx.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { for (const [a, b] of Object.entries(v)) localStorage.setItem(k + a, b); sessionStorage.setItem('seeded', '1'); } }, [KEY, init]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push(name + ' pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text())) errs.push(name + ': ' + m.text()); });
  page.on('dialog', d => d.accept());
  return { ctx, page };
}
const W = (pg, ms) => pg.waitForTimeout(ms || 250);
const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const pic = async (pg, i = 0) => (await S(pg)).projects[0].issues[0].pg[i].pic || null;
const waitFor = async (fn, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await new Promise(r => setTimeout(r, 100)); } return false; };

// Device A: her data, connected to GitHub
const A = await device('A', { '': seed, '-github-key': GOOD });
await A.page.goto(SITE + '#/p/crucibleborn/i/1'); await W(A.page, 600);
await A.page.evaluate(() => window.__cbp.push()); await W(A.page, 400);
ok('A pushed its progress', remote.exists && JSON.parse(remote.text).v === 11, remote.exists && JSON.parse(remote.text).v);
await A.page.locator('.pg[data-p="0"]').tap(); await W(A.page, 400);
ok('the picture twirl is in the progress card, closed at first', await A.page.locator('#sheet .pgbar > details[data-pkey="pic"]:not([open])').count() === 1 && (await A.page.locator('#sheet .panel > details.psec').evaluateAll(els => els.map(e => e.dataset.pkey).join(','))) === 'stages,skip,panels,fx,notes');
await A.page.locator('#sheet details[data-pkey="pic"] > summary').tap(); await W(A.page);
ok('empty picture section offers to add one', (await A.page.locator('#sheet details[data-pkey="pic"]').textContent()).includes('Add a picture'));
await A.page.locator('#sheet input[data-pic]').setInputFiles('/home/claude/cbp/fixtures/page-big.png');
ok('picture saved on the page', await waitFor(async () => !!(await pic(A.page))));
let p1 = await pic(A.page);
ok('saved to the pictures branch with a page name', /^pictures\/crucibleborn\/issue-1\/page-01-\w+\.jpg$/.test(p1.path) && files[p1.path] && files[p1.path].branch === 'tracker-pictures' && files[p1.path].message === 'Add a picture for Issue 1, page 1', p1.path);
ok('shrunk to 1400 on the long side and saved as a JPEG', p1.w === 933 && p1.h === 1400 && files[p1.path].bytes[0] === 0xff && files[p1.path].bytes[1] === 0xd8, [p1.w, p1.h]);
ok('small enough', files[p1.path].bytes.length < 450000, files[p1.path].bytes.length);
ok('the page keeps GitHub\'s id for the file', p1.sha === files[p1.path].sha);
ok('this device shows it right away', (await A.page.locator('#sheet .picbox img').getAttribute('src')).startsWith('data:image/jpeg'));
ok('tapping it opens the full picture', (await A.page.locator('#sheet .picbox a').getAttribute('href')) === `https://raw.githubusercontent.com/thecrucibleborn/thecrucibleborn/tracker-pictures/${p1.path}` && (await A.page.locator('#sheet .picbox a').getAttribute('target')) === '_blank');
ok('closed section says when it was added', /^Added \w{3} \d{1,2}$/.test(await A.page.locator('#sheet details[data-pkey="pic"] .cnt').textContent()));
await A.page.evaluate(() => window.__cbp.push()); await W(A.page, 400);
ok('progress on GitHub points to the picture', JSON.parse(remote.text).projects[0].issues[0].pg[0].pic.path === p1.path);

// Device B: the same key, nothing saved yet, so it loads from GitHub
const B = await device('B', { '-github-key': GOOD });
await B.page.goto(SITE + '#/p/crucibleborn/i/1'); await W(B.page, 900);
await B.page.locator('.pg[data-p="0"]').tap(); await W(B.page, 600);
ok('closed twirl shows the date', /^Added \w{3} \d{1,2}$/.test(await B.page.locator('#sheet details[data-pkey="pic"] .cnt').textContent()));
await B.page.locator('#sheet details[data-pkey="pic"] > summary').tap(); await W(B.page, 600);
ok('the other device shows it from GitHub', (await B.page.locator('#sheet .picbox img').getAttribute('src')).startsWith('https://raw.githubusercontent.com/') && await B.page.locator('#sheet .picbox img').evaluate(i => i.complete && i.naturalWidth === 933));
ok('and can replace or remove it', await B.page.locator('#sheet .picbox ~ .notebar label.filebtn').count() === 1 && await B.page.locator('#sheet [data-a="pic-del"]').count() === 1);

// replacing deletes the old file
await A.page.locator('#sheet input[data-pic]').setInputFiles('/home/claude/cbp/fixtures/page-wide.png');
ok('replaced', await waitFor(async () => { const q = await pic(A.page); return q && q.path !== p1.path; }));
const p2 = await pic(A.page);
ok('old file deleted with its id', log.includes(`DELETE ${p1.path} ${p1.sha} tracker-pictures`) && !files[p1.path] && !!files[p2.path]);
ok('a wide picture keeps its shape, white behind see-through parts', p2.w === 900 && p2.h === 600);
// removing
await A.page.locator('#sheet [data-a="pic-del"]').tap(); await W(A.page, 400);
ok('removed from the page and from GitHub', !(await pic(A.page)) && !files[p2.path] && log.some(l => l.startsWith('DELETE ' + p2.path)));
ok('back to Add a picture', await A.page.locator('#sheet details[data-pkey="pic"] label.filebtn').textContent() === 'Add a picture');
// a file that isn't a picture
await A.page.locator('#sheet input[data-pic]').setInputFiles('/home/claude/cbp/fixtures/not-a-picture.png'); await W(A.page, 600);
ok('a file that isn\'t a picture gets a clear message', (await A.page.locator('#toast').textContent()) === "That file didn't open as a picture" && !(await pic(A.page)));
await A.page.locator('[data-a="sheet-close"].round').tap(); await W(A.page);

// cover and extras pages take pictures too, and a missing branch gets made
branchGone = true;
await A.page.locator('.tabbtn[data-t="pages"]').tap(); await W(A.page);
await A.page.locator('.brow [data-a="xp-open"]').first().evaluate(e => e.click()); await W(A.page, 400);
ok('extras pop-up has the picture twirl in its progress card', (await A.page.locator('#sheet .panel > details.psec').evaluateAll(els => els.map(e => e.dataset.pkey).join(','))) === 'list,notes' && await A.page.locator('#sheet .pgbar > details[data-pkey="pic"][open]').count() === 1);
await A.page.locator('#sheet input[data-pic]').setInputFiles('/home/claude/cbp/fixtures/page-wide.png');
ok('extras page picture saved after making the branch', await waitFor(async () => !!(await S(A.page)).projects[0].issues[0].xp[0].pic) && branchMade === 1);
const xpic = (await S(A.page)).projects[0].issues[0].xp[0].pic;
ok('named after the extras page', /^pictures\/crucibleborn\/issue-1\/compendium-entry-1-\w+\.jpg$/.test(xpic.path), xpic.path);
await A.page.locator('[data-a="sheet-close"].round').tap(); await W(A.page);
await A.page.locator('.brow [data-a="bk-toggle"][data-k="row:fc"]').tap(); await W(A.page, 300);
await A.page.locator('.brow.open [data-a="extra"]').first().tap(); await W(A.page, 400);
await A.page.locator('#sheet input[data-pic]').setInputFiles('/home/claude/cbp/fixtures/page-wide.png');
ok('cover page picture saved', await waitFor(async () => !!((await S(A.page)).projects[0].issues[0].ex.fc || {}).pic));
ok('named after the cover page', /^pictures\/crucibleborn\/issue-1\/front-cover-\w+\.jpg$/.test((await S(A.page)).projects[0].issues[0].ex.fc.pic.path));
await A.page.evaluate(() => window.__cbp.push()); await W(A.page, 400);

// a picture that won't load says so
rawBroken = true;
await B.page.evaluate(() => window.__cbp.pull()); await W(B.page, 600);
await B.page.locator('[data-a="sheet-close"].round').tap(); await W(B.page);
await B.page.locator('.tabbtn[data-t="pages"]').tap(); await W(B.page);
await B.page.locator('.brow [data-a="bk-toggle"][data-k="row:fc"]').tap(); await W(B.page, 300);
await B.page.locator('.brow.open [data-a="extra"]').first().tap(); await W(B.page, 600);
ok('a missing picture shows a note', await B.page.locator('#sheet .picbox.gone .picgone').isVisible());
rawBroken = false;

// visitors see pictures but can't change them
const V = await device('V');
await V.page.goto(SITE + '#/p/crucibleborn/i/1'); await W(V.page, 900);
await V.page.locator('.tabbtn[data-t="pages"]').tap(); await W(V.page);
await V.page.locator('.brow [data-a="bk-toggle"][data-k="row:fc"]').tap(); await W(V.page, 300);
await V.page.locator('.brow.open [data-a="extra"]').first().tap(); await W(V.page, 600);
await V.page.locator('#sheet details[data-pkey="pic"] > summary').tap(); await W(V.page, 600);
ok('a visitor sees the picture', await V.page.evaluate(() => window.__cbp.sync.viewOnly) && await V.page.locator('#sheet .picbox img').evaluate(i => i.complete && i.naturalWidth > 0));
ok('without the buttons', await V.page.locator('#sheet input[data-pic], #sheet [data-a="pic-del"]').count() === 0);
await V.page.locator('[data-a="sheet-close"].round').tap(); await W(V.page);
await V.page.locator('.pg[data-p="1"]').tap(); await W(V.page, 400);
ok('and no empty picture section', await V.page.locator('#sheet details[data-pkey="pic"]').count() === 0);

// a device that isn't connected is told how to add pictures
const L = await device('L', { '': seed });
await L.page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(L.page, 500);
await L.page.locator('.pg[data-p="0"]').tap(); await W(L.page, 400);
ok('unconnected device points to Settings', (await L.page.locator('#sheet details[data-pkey="pic"]').textContent()).includes('connect this device to GitHub in Settings first') && await L.page.locator('#sheet input[data-pic]').count() === 0);

// bad picture paths in saved data are dropped
const bad = JSON.parse(seed);
bad.projects[0].issues[0].pg[0].pic = { path: '../../evil.jpg', sha: 'x' };
bad.projects[0].issues[0].pg[1].pic = { path: 'https://example.com/a.jpg', sha: 'x' };
bad.projects[0].issues[0].pg[2].pic = { path: 'pictures/crucibleborn/issue-1/page-03-abc.jpg', sha: 'y', w: 10, h: 20, at: 5 };
const Q = await device('Q', { '': JSON.stringify(bad) });
await Q.page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/1'); await W(Q.page, 500);
const qg = (await S(Q.page)).projects[0].issues[0].pg;
ok('bad picture paths are dropped, good ones kept', !qg[0].pic && !qg[1].pic && qg[2].pic.path === 'pictures/crucibleborn/issue-1/page-03-abc.jpg');

console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
