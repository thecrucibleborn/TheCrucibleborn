// Version 12: Picture and Script tabs on the progress card, a script per story page, cropping pictures to the trim line,
// Not needed at the bottom, and twirls that all sit at the right edge.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const KEY = 'crucibleborn-progress-v1';
const d = JSON.parse(fs.readFileSync('/home/claude/cbp/old/her-data-1130.json', 'utf8'));
const pg = d.projects[0].issues[1].pg;
pg[0].pic = { path: 'pictures/crucibleborn/issue-2/page-01-aaa.jpg', sha: 's1', w: 1000, h: 1450, at: Date.UTC(2026, 11, 4, 18) };
pg[1].pic = { path: 'pictures/crucibleborn/issue-2/page-02-bbb.jpg', sha: 's2', w: 1000, h: 1450, at: Date.UTC(2026, 11, 4, 18) };
pg[2].pic = { path: 'pictures/crucibleborn/issue-2/page-03-ccc.jpg', sha: 's3', w: 1000, h: 1450, at: 1, crop: { x: 0.5, y: 0.5, w: 0.9, h: 0.9 } };
pg[3].script = '   ';
pg[4].script = 'PAGE FIVE\nPANEL 1\nAim waits.';
const jpg = fs.readFileSync('/home/claude/cbp/fixtures/page-crop.jpg');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + JSON.stringify(extra) : '')); };
async function device(seed, token) {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: 'http://localhost:8765' });
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 200, contentType: 'image/jpeg', body: jpg }));
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.addInitScript(([k, s, t]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); if (t) localStorage.setItem(k + '-github-key', t); localStorage.setItem(k + '-hero', 'map'); sessionStorage.setItem('seeded', '1'); } }, [KEY, seed, token || '']);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const { ctx, page } = await device(JSON.stringify(d), 'github_pat_x');
const W = ms => page.waitForTimeout(ms || 220);
const S = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state)));
const P2 = async (i = 0) => (await S()).projects[0].issues[1].pg[i];
const tab = async t => { await page.locator(`#sheet .ctab[data-t="${t}"]`).tap(); await W(300); };
const onTab = () => page.locator('#sheet .ctab.on').evaluateAll(els => els.map(e => e.dataset.t).join(','));
await page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await W(500);

let st = await S();
ok('newest version', st.v === 19, st.v);
ok('a blank script is dropped and a real one kept', !('script' in st.projects[0].issues[1].pg[3]) && st.projects[0].issues[1].pg[4].script === 'PAGE FIVE\nPANEL 1\nAim waits.');
ok('a crop that runs off the picture is dropped', !st.projects[0].issues[1].pg[2].pic.crop && st.projects[0].issues[1].pg[2].pic.path.endsWith('ccc.jpg'));

// tabs
await page.locator('.pg[data-p="0"]').tap(); await W(400);
ok('tabs start closed, Picture has a dot', (await onTab()) === '' && await page.locator('#sheet .ctab[data-t="pic"] .cdot').count() === 1 && await page.locator('#sheet .ctab[data-t="script"] .cdot').count() === 0);
await tab('pic');
ok('Picture opens and fills the box', (await onTab()) === 'pic' && await page.locator('#sheet .ctabbody .picbox img').evaluate(i => Math.abs(i.getBoundingClientRect().width - i.closest('.picbox').clientWidth) <= 1));
await tab('pic');
ok('tapping it again closes it', (await onTab()) === '' && await page.locator('#sheet .ctabbody').count() === 0);
await tab('script');
ok('Script opens with a way to paste', (await onTab()) === 'script' && (await page.locator('#sheet .ctabbody').textContent()).includes('No script for this page yet.') && await page.locator('#sheet [data-a="script-paste"]').count() === 1);

// one-tap paste from the clipboard
await page.evaluate(() => navigator.clipboard.writeText('PAGE ONE\r\n\r\nPANEL 1\r\nWide shot of the convent garden.\r\n\r\nHYMNI: You came back.'));
await page.locator('#sheet [data-a="script-paste"]').tap(); await W(400);
ok('Paste the script saves it to the page', (await P2(0)).script === 'PAGE ONE\n\nPANEL 1\nWide shot of the convent garden.\n\nHYMNI: You came back.', (await P2(0)).script);
ok('the script shows with its line breaks, and the tab gets a dot', (await page.locator('#sheet .noteview.script').evaluate(e => getComputedStyle(e).whiteSpace)) === 'pre-wrap' && await page.locator('#sheet .ctab[data-t="script"] .cdot').count() === 1);
// editing by hand
await page.locator('#sheet .ctabbody [data-a="note-edit"]').tap(); await W();
await page.locator('#sheet .ctabbody textarea[data-f="pscript"]').fill('PAGE ONE\nPANEL 1\nRevised.'); await W(300);
await page.locator('#sheet .ctabbody [data-a="note-done"]').tap(); await W();
ok('editing the script saves it', (await P2(0)).script === 'PAGE ONE\nPANEL 1\nRevised.');
// the open tab follows you to the next page and stays after a reload
await page.locator('[data-a="sheet-next"]').tap(); await W(300);
ok('Script stays open on the next page', (await onTab()) === 'script');
await page.evaluate(() => navigator.clipboard.writeText(''));
await page.locator('#sheet [data-a="script-paste"]').tap(); await W(400);
ok('an empty clipboard opens the box to type or paste', await page.locator('#sheet .ctabbody textarea[data-f="pscript"]').count() === 1 && !('script' in (await P2(1))));
await page.locator('#sheet .ctabbody textarea[data-f="pscript"]').fill('Typed in.'); await W(300);
await page.locator('#sheet .ctabbody [data-a="note-done"]').tap(); await W();
ok('typing it in saves it', (await P2(1)).script === 'Typed in.');
await page.locator('#sheet .ctabbody [data-a="note-edit"]').tap(); await W();
await page.locator('#sheet .ctabbody [data-a="note-clear"]').tap(); await W(300);
ok('Clear empties the script', !('script' in (await P2(1))));
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.reload(); await W(500);
await page.locator('.pg[data-p="4"]').tap(); await W(400);
ok('after a reload the Script tab is still open', (await onTab()) === 'script' && (await page.locator('#sheet .noteview.script').textContent()).startsWith('PAGE FIVE'));

// cover and extras pages only get a Picture tab
await page.locator('[data-a="sheet-close"].round').tap(); await W();
await page.locator('.mp[data-a="extra"][data-x="fc"]').tap(); await W(400);
ok('cover page has only a Page screenshot tab', (await page.locator('#sheet .ctab').allTextContents()).join(',') === 'Page screenshot');
await page.locator('[data-a="sheet-close"].round').tap(); await W();

// cropping to the trim line
await page.locator('.pg[data-p="0"]').tap(); await W(400);
await tab('pic');
ok('a picture without a crop shows whole', await page.locator('#sheet .picbox.cropped').count() === 0);
await page.locator('#sheet [data-a="crop-open"]').tap(); await W(400);
ok('crop screen opens with a frame in the page shape', await page.locator('#sheet .cropframe').count() === 1 && (await page.locator('#sheet h3').textContent()).startsWith('Crop the screenshot'));
const fb = await page.locator('#sheet .cropframe').boundingBox(), ib = await page.locator('#sheet .cropwrap img').boundingBox();
ok('frame has the trimmed page shape', Math.abs((fb.width / fb.height) - 6.625 / 10.25) < 0.01, fb.width / fb.height);
// drag it to the top left corner, then size it
await page.mouse.move(fb.x + fb.width / 2, fb.y + fb.height / 2); await page.mouse.down();
await page.mouse.move(fb.x - 200, fb.y - 200, { steps: 6 }); await page.mouse.up(); await W();
const fb2 = await page.locator('#sheet .cropframe').boundingBox();
ok('dragging moves the frame and keeps it on the picture', Math.abs(fb2.x - ib.x) < 2 && Math.abs(fb2.y - ib.y) < 2);
await page.locator('#sheet input[data-f="cropsize"]').evaluate(e => { e.value = 800; e.dispatchEvent(new Event('input', { bubbles: true })); }); await W();
const fb3 = await page.locator('#sheet .cropframe').boundingBox();
ok('the slider resizes around the middle', Math.abs(fb3.width - ib.width * 0.8) < 2 && fb3.x > ib.x + 2);
await page.mouse.move(fb3.x + 10, fb3.y + 10); await page.mouse.down(); await page.mouse.move(fb3.x - 300, fb3.y - 300, { steps: 6 }); await page.mouse.up(); await W();
await page.mouse.move(fb2.x + 20, fb2.y + 20); await page.mouse.down(); await page.mouse.move(fb2.x + 20 + ib.width * 0.1, fb2.y + 20 + ib.height * 0.0731, { steps: 6 }); await page.mouse.up(); await W();
await page.locator('#sheet [data-a="crop-save"]:not([data-all])').tap(); await W(400);
const c1 = (await P2(0)).pic.crop;
ok('Use on this page saves the crop', c1 && Math.abs(c1.w - 0.8) < 0.005 && Math.abs(c1.x - 0.1) < 0.01 && Math.abs(c1.y - 0.0731) < 0.01 && Math.abs((c1.w * 1000) / (c1.h * 1450) - 6.625 / 10.25) < 0.005, c1);
ok('back on the page, the picture shows only the cropped part', await page.locator('#sheet .picbox.cropped').count() === 1 && Math.abs(await page.locator('#sheet .picbox.cropped').evaluate(b => b.clientWidth / b.clientHeight) - 6.625 / 10.25) < 0.01);
ok('the box is still full width', await page.locator('#sheet .picbox.cropped').evaluate(b => b.clientWidth > 300));
ok('tapping still opens the whole picture', (await page.locator('#sheet .picbox a').getAttribute('href')).endsWith('page-01-aaa.jpg') && (await page.locator('#sheet .ctabbody .picbox + .fine').textContent()).includes('past the crop line'));
ok('the other pictures are untouched', !(await P2(1)).pic.crop);
// every page in the issue
await page.locator('#sheet [data-a="crop-open"]').tap(); await W(400);
await page.locator('#sheet [data-a="crop-save"][data-all]').tap(); await W(400);
st = await S();
const is2 = st.projects[0].issues[1];
ok('Use on every page sets the issue crop and every picture', is2.crop && is2.pg[1].pic.crop && is2.pg[2].pic.crop && Math.abs(is2.pg[1].pic.crop.x - c1.x) < 0.001 && (await page.locator('#toast').textContent()) === 'Every screenshot in Issue 2 uses this crop now');
await page.locator('#sheet [data-a="crop-open"]').tap(); await W(400);
await page.locator('#sheet [data-a="crop-none"]').tap(); await W(400);
ok('Show the whole picture removes this page\'s crop only', !(await P2(0)).pic.crop && !!(await P2(1)).pic.crop && await page.locator('#sheet .picbox.cropped').count() === 0);
await page.locator('#sheet [data-a="crop-open"]').tap(); await W(400);
await page.locator('#sheet [data-a="crop-cancel"]').tap(); await W(300);
ok('Back leaves the crop alone', !(await P2(0)).pic.crop && await page.locator('#sheet .ctabbody .picbox').count() === 1);

// Not needed at the bottom, and every twirl's title stretches so the twirl circle sits at the right edge
ok('Not needed on this page is inside Stages', await page.locator('#sheet details.psec[data-pkey="stages"] details.mini[data-pkey="skip"]').count() === 1 && await page.locator('#sheet .panel > details.psec[data-pkey="skip"]').count() === 0);
ok('every twirl title stretches to push the circle right', await page.locator('#sheet details > summary').evaluateAll(els => els.every(s => { const t = [...s.children].find(c => !c.classList.contains('cnt') && !c.classList.contains('sw')); return t && getComputedStyle(t).flexGrow === '1'; })));
ok('every twirl circle is the same size', (await page.locator('#sheet details > summary').evaluateAll(els => [...new Set(els.map(s => getComputedStyle(s, '::after').width))])).join() === '30px');
await page.locator('[data-a="sheet-close"].round').tap(); await W();
ok('book map key twirl matches', (await page.locator('.hero details[data-pkey="mapkey"] > summary').evaluate(s => getComputedStyle(s, '::after').width)) === '30px');

// a visitor sees the script and the picture but can't change them
await ctx.close();
{
  const seed = JSON.parse(JSON.stringify(d));
  seed.projects[0].issues[1].pg[0].script = 'PAGE ONE\nPANEL 1';
  const v = await device(JSON.stringify(seed));
  await v.page.goto('http://localhost:8765/index.html#/p/crucibleborn/i/2'); await v.page.waitForTimeout(500);
  await v.page.evaluate(() => { window.__cbp.sync.viewOnly = true; window.__cbp.sync.loaded = true; });
  await v.page.locator('.pg[data-p="0"]').tap(); await v.page.waitForTimeout(400);
  ok('a visitor does not get the Script tab, so the script stays private', await v.page.locator('#sheet .ctab[data-t="script"]').count() === 0 && await v.page.locator('#sheet .noteview.script').count() === 0);
  await v.page.locator('#sheet .ctab[data-t="pic"]').tap(); await v.page.waitForTimeout(300);
  ok('and see the picture without Crop', await v.page.locator('#sheet .ctabbody .picbox').count() === 1 && await v.page.locator('#sheet [data-a="crop-open"]').count() === 0);
  await v.page.locator('[data-a="sheet-next"]').tap(); await v.page.waitForTimeout(300);
  ok('a page with only a picture shows only that tab to a visitor', (await v.page.locator('#sheet .ctab').allTextContents()).join(',') === 'Page screenshot');
  await v.ctx.close();
}
console.log(fails ? `${fails} FAILED` : 'ALL PASSED', 'ERR', JSON.stringify(errs));
await browser.close();
