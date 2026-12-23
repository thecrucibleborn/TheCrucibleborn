// Phase 12, part A: Add pictures with a look choice against screentone moiré (Smooth, Graphic, Most detail), a strip
// showing where each picture lands, shorter words, the buttons kept in view, a note that says whether sync carries the
// pictures, and the crop with the guides as step 2. Makes its own pages.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = process.env.SITE || 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SHOTS = '/tmp/tt71';
fs.mkdirSync(SHOTS, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const W = (page, ms) => page.waitForTimeout(ms || 250);
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 6, 8, 7), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#fff3b0', false)],
    issues: [{ id: 'iss1', n: 1, pages: 6, colors: { cover: 'babyblue', insert: 'yellow', story: 'babyblue', match: true }, pg: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'].map(pg) }] }], log: [], lastBackup: 0 };

async function open(dev, seed) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, extra]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); Object.keys(extra).forEach(x => localStorage.setItem(x, extra[x])); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data), seed || {}]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1000);
  return { ctx, page };
}
// Pages the size of the trim plus a 1/8 inch bleed at 240 dpi, with dot screentones fine enough to make moiré on the
// board, a black frame and a gray band. Files are named so they sort in order.
async function feed(page, count, names) {
  await page.evaluate(async ([count, names]) => {
    const dt = new DataTransfer();
    for (let i = 1; i <= count; i++) {
      const W = 1650, H = 2520, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
      g.save(); g.beginPath(); g.rect(120, 120, 1410, 960); g.clip(); g.translate(825, 600); g.rotate(Math.PI / 4); g.fillStyle = '#000';
      for (let y = -1200; y < 1200; y += 4) for (let x = -1200; x < 1200; x += 4) { g.beginPath(); g.arc(x, y, 1.25, 0, Math.PI * 2); g.fill(); }
      g.restore();
      g.lineWidth = 10; g.strokeRect(120, 120, 1410, 960); g.strokeRect(120, 1160, 1410, 1240);
      const blob = await new Promise(r => c.toBlob(r, 'image/png'));
      dt.items.add(new File([blob], (names && names[i - 1]) || `page ${i}.png`, { type: 'image/png' }));
    }
    const inp = document.querySelector('#picfile'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  }, [count, names || null]);
  for (let i = 0; i < 40 && !(await page.locator('#imp .impfoot').count()); i++) await W(page, 200);
}
const board = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board)));
// How even the board copy's screentone is, and the same with the browser's one-jump shrink, from the big copy.
const tone = (page, id) => page.evaluate(async id => {
  let p = null; for (let i = 0; i < 50; i++) { p = window.__thumbthumb.pic(id); if (p && p.thumb) break; await new Promise(r => setTimeout(r, 100)); }
  const load = async u => { const im = new Image(); im.src = u; await im.decode(); return im; };
  const thumb = await load(p.thumb), full = await load(p.full);
  const sd = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); const d = g.getImageData(Math.round(w * .25), Math.round(h * .12), Math.round(w * .4), Math.round(h * .2)).data; let s = 0, s2 = 0, n = 0; for (let k = 0; k < d.length; k += 4) { s += d[k]; s2 += d[k] * d[k]; n++; } const m = s / n; return { mean: Math.round(m), sd: Math.round(Math.sqrt(Math.max(0, s2 / n - m * m)) * 10) / 10 }; };
  return { now: sd(full, thumb.naturalWidth, thumb.naturalHeight), soft: sd(thumb, thumb.naturalWidth, thumb.naturalHeight), full: [full.naturalWidth, full.naturalHeight], thumb: [thumb.naturalWidth, thumb.naturalHeight] };
}, id);
const picOf = (b, k) => (b.items[k] || {}).pic;

// ================= the panel =================
{
  const { ctx, page } = await open(devices['iPad Pro 11 landscape']);
  await feed(page, 3);
  ok('Add page art says it is step 1 of 2, with cropping next', /Step 1 of 2: where the page art goes and how it looks\. Cropping comes next\./.test(await page.locator('#imp .impstep').textContent()));
  const caps = async () => page.locator('#imp .impstrip figcaption').allTextContents();
  for (let i = 0; i < 30 && (await caps()).length < 3; i++) await W(page, 200);
  ok('a strip shows each picture with the page it lands on', JSON.stringify(await caps()) === '["Page 1","Page 2","Page 3"]', await caps());
  const alts = async () => JSON.stringify(await page.locator('#imp .impstrip [role="listitem"] img').evaluateAll(es => es.map(e => e.alt)));
  for (let i = 0; i < 30 && !/the page art","[^"]+the page art","[^"]+the page art/.test(await alts()); i++) await W(page, 200);
  ok('each picture in the strip is named for screen readers', await alts() === '["Page 1.png, the page art","Page 2.png, the page art","Page 3.png, the page art"]');
  for (let i = 0; i < 30 && (await page.locator('#imp .impstrip img').count()) < 3; i++) await W(page, 200);
  ok('each one is a small picture of the page coming in', await page.locator('#imp .impstrip img').count() === 3);
  await page.locator('#imp input[value="after"]').check(); await W(page, 300);
  ok('as new pages, they say so', JSON.stringify(await caps()) === '["New page","New page","New page"]', await caps());
  await page.locator('#imp input[value="fixed"]').check(); await W(page, 300);
  ok('on the cover, they name the cover pages they fill', JSON.stringify(await caps()) === '["Front cover","Inside front cover","Inside back cover"]', await caps());
  await page.locator('#imp select[data-f="imp-after"]').selectOption('2'); await W(page, 300);
  await page.locator('#imp input[value="on"]').check(); await W(page, 300);
  ok("switching between the choices keeps each one's own page", await page.locator('#imp select[data-f="imp-on"]').inputValue() === '0' && await page.locator('#imp select[data-f="imp-after"]').inputValue() === '2' && JSON.stringify(await caps()) === '["Page 1","Page 2","Page 3"]', [await page.locator('#imp select[data-f="imp-on"]').inputValue(), await caps()]);
  // shorter words, the long ones kept for hover and hold
  const smalls = await page.locator('#imp label.radio small').allTextContents();
  ok('each choice has one short line under it', smalls[0] === 'A page that already has art gets the new art.' && smalls[1] === 'A wide one becomes a spread.' && smalls[2] === 'Fills the cover, then the insert, in the order they sit in the book.', smalls);
  ok('the cover choice keeps its whole explanation for hover and hold', /the cover goes front, inside front, inside back, back, and the insert's first two pages go in front of the story/.test(await page.locator('#imp label.radio:has(input[value="fixed"])').getAttribute('title')));
  // the look choice
  const look = page.locator('#imp .implook');
  ok('the look choice names screentone moiré as the reason for it', /How the pages look on the board/.test(await look.textContent()) && /Shrinking a page to fit the board can turn screentones into a wavy pattern called moiré\./.test(await look.textContent()));
  ok('three looks, with Smooth picked to start', JSON.stringify(await look.locator('button b').allTextContents()) === '["Smooth","Graphic","Most detail"]' && await look.locator('button.on[data-v="smooth"]').count() === 1);
  const tips = await look.locator('button').evaluateAll(els => els.map(e => e.title));
  ok("each look's hover words mention moiré", tips.length === 3 && tips.every(t => /moiré/.test(t) && t.length > 80), tips);
  for (let i = 0; i < 50 && (await look.locator('i[style*="background-image"]').count()) < 3; i++) await W(page, 200);
  ok('each look shows a little preview made from the first page', await look.locator('i[style*="background-image"]').count() === 3);
  await look.locator('button[data-v="graphic"]').click(); await W(page, 200);
  ok('picking a look marks it and this device remembers it', await look.locator('button.on[data-v="graphic"]').count() === 1 && await page.evaluate(() => localStorage.getItem('thumbthumb-piclook')) === 'graphic');
  await look.locator('button[data-v="smooth"]').click(); await W(page, 200);
  // the note and the buttons
  ok('with sync off, the note says the page art stays on this device', /^Sync is off on this device, so this page art stays here\./.test(await page.locator('#imp .impfoot .fine').textContent()));
  ok('the Add button sits in a footer that stays at the bottom', await page.locator('#imp .impfoot [data-a="imp-go"]').count() === 1 && await page.locator('#imp .impfoot').evaluate(e => getComputedStyle(e).position) === 'sticky');
  await page.screenshot({ path: SHOTS + '/ipad-panel.png' });
  // step 2: the crop and the guides
  await page.locator('#imp [data-a="imp-go"]').click();
  for (let i = 0; i < 60 && !(await page.locator('#crop:not([hidden])').count()); i++) await W(page, 200);
  await W(page, 300);
  ok('after the pictures go in, the crop opens as step 2 of 2', (await page.locator('#crop .overhead b').textContent()) === 'Add page art, step 2 of 2' && await page.locator('#imp:not([hidden])').count() === 0);
  const step = await page.locator('#crop .cropstep').textContent();
  ok('it says what went in and what to check, on the first page', step === '3 pages of art went in, and Undo takes them back. Now line the box up with the trim on page 1, which is 6 5/8 × 10 1/4 inches, with the bleed in pink dashes and the safe area in blue.', step);
  ok('the guides are open, drawn on the box, and every single page is picked', await page.locator('#crop details.cropguides[open]').count() === 1 && await page.locator('#crop .cropbox .gsafe').count() === 1 && await page.locator('#crop .cropbox .gbleed').count() === 1 && await page.locator('#crop [data-a="crop-mode"][data-v="all"].on').count() === 1);
  const box = await page.locator('#crop .cropbox').evaluate(e => ({ l: parseFloat(e.style.left), t: parseFloat(e.style.top), w: parseFloat(e.style.width), h: parseFloat(e.style.height) }));
  ok('a page that came in with its bleed starts with the box on the trim', Math.abs(box.l - 0.125 / 6.875 * 100) < 0.2 && Math.abs(box.t - 0.125 / 10.5 * 100) < 0.2 && Math.abs(box.w - 6.625 / 6.875 * 100) < 0.2, box);
  const inFrom = e => { const a = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); return (a.left - b.left) / b.width * 100; };
  const safe = await page.locator('#crop .cropbox .gsafe').evaluate(inFrom), bleed = await page.locator('#crop .cropbox .gbleed').evaluate(inFrom);
  ok('the safe area sits inside the box and the bleed outside it, by the inches set', Math.abs(safe - 0.25 / 6.625 * 100) < 0.1 && Math.abs(bleed + 0.125 / 6.625 * 100) < 0.1, { safe, bleed });
  await page.locator('#g-bleed').fill('0.25'); await page.locator('#g-bleed').dispatchEvent('input'); await W(page, 200);
  ok('changing the bleed moves its dashes right away', Math.abs((await page.locator('#crop .cropbox .gbleed').evaluate(inFrom)) + 0.25 / 6.625 * 100) < 0.1);
  await page.locator('#g-bleed').fill('0.125'); await page.locator('#g-bleed').dispatchEvent('input'); await W(page, 200);
  ok('there is a way to skip the step', await page.locator('#crop .cropbtns [data-a="crop-close"]').textContent() === 'Skip this step' && await page.locator('#crop [data-a="crop-none"]').count() === 0);
  await page.screenshot({ path: SHOTS + '/ipad-step2.png' });
  await page.locator('#crop [data-a="crop-save"]').click(); await W(page, 400);
  let b = await board(page);
  ok('saving it gives every single page that crop', b.crops && b.crops.single && Math.abs(b.crops.single.w - 6.625 / 6.875) < 0.002, b.crops);
  // the board copy is smooth, and the picture's id names its look
  ok("the pictures' ids end in the look's letter", /-s$/.test(picOf(b, 0)) && /-s$/.test(picOf(b, 2)), [picOf(b, 0), picOf(b, 2)]);
  const t = await tone(page, picOf(b, 0));
  ok('Smooth: the screentone on the board copy is even, where a one-jump shrink makes moiré', t.soft.sd < 6 && t.now.sd > t.soft.sd * 3, t);
  await ctx.close();
}
// ================= the other looks, skipping step 2, and a phone =================
{
  const { ctx, page } = await open(devices['iPhone 13'], { 'thumbthumb-piclook': 'graphic' });
  await feed(page, 1, ['one.png']);
  ok('on a phone the looks stack and this device starts on its last pick', await page.locator('#imp .implook button.on[data-v="graphic"]').count() === 1 && await page.locator('#imp .lookopts').evaluate(e => getComputedStyle(e).gridTemplateColumns.split(' ').length) === 1);
  let foot = null; for (let i = 0; i < 20 && !foot; i++) { foot = await page.locator('#imp .impfoot [data-a="imp-go"]').boundingBox(); if (!foot) await W(page, 200); }
  const vh = page.viewportSize().height;
  ok('the Add button is on screen without scrolling', foot && foot.y + foot.height <= vh, { foot, vh });
  await page.screenshot({ path: SHOTS + '/phone-panel.png' });
  await page.locator('#imp [data-a="imp-go"]').click();
  for (let i = 0; i < 60 && !(await page.locator('#crop:not([hidden])').count()); i++) await W(page, 200);
  await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(page, 300);
  let b = await board(page);
  ok('skipping step 2 leaves the crops alone', !b.crops || !b.crops.single);
  ok('Graphic gives the picture its own id', /-g$/.test(picOf(b, 0)), picOf(b, 0));
  const g = await tone(page, picOf(b, 0));
  ok('Graphic: the screentone is one flat gray', g.soft.sd < 6 && [136, 204].some(v => Math.abs(g.soft.mean - v) < 12), g);
  // the same file again, as Most detail, makes a new picture with a bigger copy
  await page.evaluate(() => localStorage.setItem('thumbthumb-piclook', 'detail'));
  await page.reload(); await W(page, 900);
  await feed(page, 1, ['one.png']);
  await page.locator('#imp [data-a="imp-go"]').click();
  for (let i = 0; i < 60 && !(await page.locator('#crop:not([hidden])').count()); i++) await W(page, 200);
  await page.keyboard.press('Escape'); await W(page, 300);
  b = await board(page);
  const d = await tone(page, picOf(b, 0));
  ok('Most detail: the same file comes in again as a new picture with a copy 2,400 pixels long', /-d$/.test(picOf(b, 0)) && Math.max(...d.full) === 2400 && d.soft.sd < 6, { id: picOf(b, 0), d });
  await ctx.close();
}
// ================= sync on =================
{
  const { ctx, page } = await open({ viewport: { width: 1280, height: 900 } }, { 'thumbthumb-sync': '1', [KEY + '-github-key']: 'github_pat_' + 'x'.repeat(30) });
  await feed(page, 2);
  ok('with sync on, the note says the page art reaches your other devices', (await page.locator('#imp .impfoot .fine').textContent()) === 'Sync is on, so this page art reaches your other devices too.');
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
