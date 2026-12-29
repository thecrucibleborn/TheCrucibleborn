// Version 19's Google Doc link: paste the Apps Script web app link on the Script tab, each issue gets a tab of the
// doc, and changes show up with a preview before anything changes. The web app is played by a route here. (Google
// answers through a redirect, which the browser follows on its own; Playwright can't route the redirected request,
// so the route answers directly.) Runs on made-up data, so it needs no private files.
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/';
const KEY = 'crucibleborn-progress-v1';
const APP = 'https://script.google.com/macros/s/AKfycbz1234567890abcdefghijklmnopqrstuv/exec';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };

const T0 = Date.UTC(2026, 11, 6, 3, 0);
const pg = o => Object.assign({ d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const issue2 = 'CHAPTER 2\n\nPG 1\nP1\nAIM: First words.\nP2\nPEMO: Hello.\n\nPG 2\nP1\nCAPTION: Later.\n\nPG 3\nP1\nAIM: The end.';
const data = {
  v: 18,
  settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{
    id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false,
    stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false), stage('pencils', 'Pencils', 'pencil', '#ffe55c', true)],
    issues: [
      { n: 1, id: 'iss1', pages: 0, pg: [] },
      { n: 2, id: 'iss2', pages: 3, script: issue2, pg: [pg({ id: 'b1', script: 'P1\nAIM: First words.\nP2\nPEMO: Hello.', pn: [{ id: 'x1', d: {} }, { id: 'x2', d: {} }] }), pg({ id: 'b2', script: 'P1\nCAPTION: Later.', pn: [{ id: 'x3', d: {} }] }), pg({ id: 'b3', script: 'P1\nAIM: The end.', pn: [{ id: 'x4', d: {} }] })] },
      { n: 3, id: 'iss3', pages: 2, pg: [pg({ id: 'c1' }), pg({ id: 'c2' })] }]
  }],
  log: [], lastBackup: 0, updatedAt: T0
};
data.projects[0].issues[1].scriptSplit = (t => { let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + t.length.toString(36); })(issue2);

// What the doc says. Tests change it between checks, the way she'd edit the Google Doc.
const doc = {
  name: 'Crucibleborn Master Script',
  tabs: [
    { id: 't.notes', title: 'Notes', text: 'Ideas and such' },
    { id: 't.one', title: 'Chapter 1', text: 'CHAPTER 1\n\nPAGE 1\nP1\nAIM: Wake up.\n\nPAGE 2\nP1\nP2\n\nPAGE 3\nP1 FULL\nSFX: BOOM' },
    { id: 't.two', title: 'Chapter 2', text: issue2.replace(/\n/g, '\r\n') + '  \n\n' },
    { id: 't.3a', title: 'Chapter 3', text: 'CHAPTER 3\n\nPAGE 1\nP1\nPAGE 2\nP1' },
    { id: 't.3b', title: 'Chapter 3', text: 'CHAPTER 3\n\nPAGE 1\nP1\nP2\nPAGE 2\nP1' }
  ]
};
let calls = 0, mode = 'ok';
async function context(opts, seed) {
  const ctx = await browser.newContext(opts);
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.route('https://script.google.com/**', r => {
    calls++;
    if (mode === 'down') return r.abort('failed');
    if (mode === 'login') return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'text/html', body: '<html>Sign in</html>' });
    return r.fulfill({ status: 200, headers: { 'Access-Control-Allow-Origin': '*' }, contentType: 'application/json', body: JSON.stringify(Object.assign({ read: new Date().toISOString() }, doc)) });
  });
  await ctx.addInitScript(([k, s, extra]) => {
    if (sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s);
    Object.keys(extra).forEach(x => localStorage.setItem(k + x, extra[x]));
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), seed || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);

{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, { '-tab': 'script' });
  const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
  const card = page.locator('#main .sec[data-sec="i-gdoc"]');
  const badge = () => card.locator('.secbadge').textContent();
  await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 700);
  ok('the Script tab starts with a Google Doc card, closed, saying Not linked', await card.count() === 1 && await page.locator('#main .sec[data-sec="i-gdoc"].closed').count() === 1 && (await badge()) === 'Not linked');
  ok('it comes before the Script card', await page.evaluate(() => [...document.querySelector('.tabbody').children].map(e => e.dataset.sec).join(',')) === 'i-gdoc,i-script');
  ok('nothing gets fetched without a link', calls === 0);
  await card.locator('.sechead').tap(); await W(page, 300);
  ok('it links to the steps for making the web app', (await card.locator('a[target="_blank"]').getAttribute('href')) === 'https://claude.ai/artifact/17iNkPgiKDfZrJvt1xNhNs');
  await card.locator('input[name="gdocurl"]').fill('https://script.google.com/macros/s/AKfycbz1234567890abcdefghijklmnopqrstuv/dev');
  await card.locator('form[data-form="gdoc"] button').tap(); await W(page, 300);
  ok('the test link (/dev) gets turned away, with why', (await page.locator('#toast').textContent()).includes('ends in /exec') && !(await page.evaluate(k => localStorage.getItem(k + '-gdoc'), KEY)));
  await card.locator('input[name="gdocurl"]').fill('https://docs.google.com/document/d/1abcDEFghiJKL/edit');
  await card.locator('form[data-form="gdoc"] button').tap(); await W(page, 300);
  ok("so does the doc's own address", (await page.locator('#toast').textContent()).includes('script.google.com'));
  await card.locator('input[name="gdocurl"]').fill(APP);
  await card.locator('form[data-form="gdoc"] button').tap(); await W(page, 900);
  const kept = JSON.parse(await page.evaluate(k => localStorage.getItem(k + '-gdoc'), KEY) || '{}');
  ok('the link is kept on this device', kept.url === APP);
  ok('and it never goes into the progress data', !JSON.stringify(await S()).includes('script.google.com'));
  ok('Connect reads the doc', calls === 1 && (await card.locator('.gdline b').textContent()) === 'Crucibleborn Master Script');
  ok('Issue 2 gets the Chapter 2 tab without asking', (await card.locator('select[data-f="gdoctab"] option:checked').textContent()) === 'Chapter 2' && JSON.parse(await page.evaluate(k => localStorage.getItem(k + '-gdoc'), KEY)).tabs['crucibleborn:2'] === 't.two');
  ok('Windows line breaks and stray spaces in the doc still match the script here', (await badge()) === 'Up to date' && await card.locator('.gdok').count() === 1, await badge());
  ok('the Script tab has no dot when nothing is new', await page.locator('.tabbtn[data-t="script"] .tabdot').count() === 0);
  // She edits page 2 and adds a page in the doc.
  doc.tabs[2].text = issue2.replace('CAPTION: Later.', 'CAPTION: Much later.') + '\n\nPG 4\nP1\nAIM: More.\nP2';
  await card.locator('[data-a="gdoc-check"]').tap(); await W(page, 900);
  ok('Check again reads it again', calls === 2);
  ok('the card says the doc has changes', (await badge()) === 'Has changes' && (await card.locator('.impupd > b').textContent()) === 'The Google Doc has changes.');
  ok('the preview says which page gets new words', (await card.locator('.impsum').textContent()).includes('The words change on page 2.'), await card.locator('.impsum').textContent());
  ok('and offers to add the page the script has now', (await card.locator('.tg[data-k="grow"] b').textContent()) === 'Add 1 page so this issue has 4');
  ok('the Script tab gets a dot', await page.locator('.tabbtn[data-t="script"] .tabdot').count() === 1);
  let st = await S();
  ok('nothing has changed yet', st.projects[0].issues[1].pages === 3 && st.projects[0].issues[1].pg[1].script === 'P1\nCAPTION: Later.');
  await card.locator('.tg[data-k="grow"]').tap(); await W(page, 300);
  await card.locator('[data-a="imp-go"][data-src="gdoc"]').tap(); await W(page, 600);
  st = await S();
  const i2 = st.projects[0].issues[1];
  ok('Update the pages takes the new words and the new page', i2.pages === 4 && i2.pg[1].script === 'P1\nCAPTION: Much later.' && i2.pg[3].script === 'P1\nAIM: More.\nP2' && i2.pg[3].pn.length === 2);
  ok('the script here is the doc now', i2.script.includes('CAPTION: Much later.') && i2.script.endsWith('P2'));
  ok('the toast says where it came from', (await page.locator('#toast').textContent()).startsWith('Pages updated from the Google Doc, and Undo takes it back.'));
  ok('and the card is up to date again', (await badge()) === 'Up to date' && await page.locator('.tabbtn[data-t="script"] .tabdot').count() === 0);
  await page.locator('#undo').tap(); await W(page, 500);
  ok('Undo takes it back', (await S()).projects[0].issues[1].pages === 3);
  // Issue 1 has no script and no pages yet; Issue 3 has two tabs called Chapter 3.
  await page.goto(SITE + '#/p/crucibleborn/i/1'); await W(page, 700);
  ok('opening another issue within two minutes uses the same read', calls === 2);
  ok('Issue 1 gets Chapter 1 and offers to add it', (await card.locator('select[data-f="gdoctab"] option:checked').textContent()) === 'Chapter 1' && (await badge()) === 'New script' && (await card.locator('[data-a="imp-go"][data-src="gdoc"]').textContent()) === 'Add it to Issue 1');
  await card.locator('[data-a="imp-go"][data-src="gdoc"]').tap(); await W(page, 600);
  st = await S();
  ok('adding it makes the pages, with their scripts and panels', st.projects[0].issues[0].pages === 3 && st.projects[0].issues[0].pg[1].pn.length === 2 && st.projects[0].issues[0].script.startsWith('CHAPTER 1'));
  await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 700);
  ok('Issue 3 has two tabs that could be it, so it asks', (await badge()) === 'Pick a tab' && (await card.locator('.fine').first().textContent()).includes('2 tabs look like it could be Issue 3'));
  await card.locator('select[data-f="gdoctab"]').selectOption('t.3b'); await W(page, 500);
  ok('picking one shows its preview', (await badge()) === 'New script' && await card.locator('.impbox[data-mode="gdoc"]').count() === 1);
  ok('and warns that two tabs share its name', (await card.locator('.fine').first().textContent()).includes('2 tabs are called Chapter 3'));
  const kept2 = JSON.parse(await page.evaluate(k => localStorage.getItem(k + '-gdoc'), KEY));
  ok('the picks are kept on this device', kept2.tabs['crucibleborn:3'] === 't.3b' && kept2.tabs['crucibleborn:1'] === 't.one' && kept2.tabs['crucibleborn:2'] === 't.two');
  // The wrong tab for an issue gets the CHAPTER warning.
  await card.locator('select[data-f="gdoctab"]').selectOption('t.one'); await W(page, 500);
  ok("a tab for the wrong issue says so", (await card.locator('.impwarn b').first().textContent()) === 'This script says CHAPTER 1, and this is Issue 3.' && (await card.locator('.impwarn p').first().textContent()).includes('pick another one above'));
  await card.locator('select[data-f="gdoctab"]').selectOption('t.3b'); await W(page, 300);
  // When the doc can't be reached
  mode = 'down';
  await card.locator('[data-a="gdoc-check"]').tap(); await W(page, 900);
  ok("a failed check says what to look at, and keeps what it had", (await card.locator('.impwarn b').first().textContent()).startsWith("Couldn't reach the Google Doc.") && (await card.locator('.impwarn p').first().textContent()).includes('last check that worked') && await card.locator('select[data-f="gdoctab"]').count() === 1);
  mode = 'login';
  await card.locator('[data-a="gdoc-check"]').tap(); await W(page, 900);
  ok('a sign-in page instead of the script gets its own message', (await card.locator('.impwarn b').first().textContent()).startsWith('The link answered, but not with your script.'));
  mode = 'ok';
  // Coming back from Google Docs checks again, unless it just did.
  const just = calls;
  await page.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await W(page, 500);
  ok('coming back right after a check leaves it be', calls === just);
  const before = calls;
  await page.evaluate(() => { window.__cbp.gdoc.at -= 20000; Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await W(page, 900);
  ok('coming back to the tracker checks the doc again', calls === before + 1 && (await badge()) === 'New script');
  // Unlink
  await card.locator('[data-a="gdoc-off"]').tap(); await W(page, 400);
  ok('Unlink forgets the link on this device', !(await page.evaluate(k => localStorage.getItem(k + '-gdoc'), KEY)) && (await badge()) === 'Not linked');
  ok('and the scripts already here stay', !!(await S()).projects[0].issues[0].script);
  await ctx.close();
}
// Visitors never see it
{
  const { ctx, page } = await context({ ...devices['iPhone 13'], deviceScaleFactor: 1 }, { '-gdoc': JSON.stringify({ url: APP, tabs: {} }) });
  const before = calls;
  await page.goto(SITE + '#/p/crucibleborn/i/2'); await W(page, 500);
  await page.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await page.goto(SITE + '#/p/crucibleborn/i/3'); await W(page, 600);
  ok('a visitor gets no Google Doc card and no check', await page.locator('#main .sec[data-sec="i-gdoc"]').count() === 0 && calls <= before + 1);
  await ctx.close();
}

ok('no errors', errs.length === 0, errs);
console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
await browser.close();
process.exit(fails ? 1 : 0);
