// Print, round six. PDF names carry the date, the comic, the issue and the kind. Covers, inserts and extras each have
// a switch, and old choices carry over. Wall pages print one page to a sheet. A title page comes first when the covers
// stay out, with a typed title or a logo picture. Big pacing cards fill the card with the page and put the details on a
// back that lines up for printing both sides. The dummy pads the book to a multiple of 4 and pairs the pages the way a
// folded, stapled stack reads. Makes its own data.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1';
const FIX = new URL('./fixtures/', import.meta.url).pathname;
const OUT = process.env.SHOTS || '/tmp/';
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color) => ({ id, name, icon, color, on: true, custom: false, panel: false });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const papers = [{ id: 'babyblue', name: 'Baby blue', hex: '#bfe4fa', builtin: true }, { id: 'yellow', name: 'Yellow', hex: '#fff07a', builtin: true }];
const extras = [['fc', 'Front cover', 'cover', []], ['ifc', 'Inside front cover', 'cover', ['Pattern']], ['title', 'Title page', 'insert', []], ['blank', 'Pattern', 'insert', ['Pattern']], ['letter', 'Letter from the artist', 'insert', []], ['ins4', 'Pattern', 'insert', ['Pattern']], ['ibc', 'Inside back cover', 'cover', []], ['bc', 'Back cover', 'cover', []]].map(([id, name, part, items]) => ({ id, name, part, items: items.map((t, k) => ({ id: 'e' + k, text: t })) }));
const data = { v: 20, updatedAt: Date.now() - 86400000, papers, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, extras, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c')],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', insert: 'yellow', match: true }, xp: [{ id: 'c1', type: 'other', name: 'Compendium', place: 'after', items: [], s: 0, h: 0, note: '' }], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
// Print choices saved before covers, inserts and extras had their own switches.
const OLD = JSON.stringify({ kind: 'sheet', covers: false, ccovers: true, cv: 2 });
async function context(dev) {
  const ctx = await browser.newContext({ ...devices[dev || 'iPad Pro 11 landscape'], deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: true, hasTouch: true });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  const seed = await ctx.newPage();
  await seed.goto(SITE + 'thumbthumb/manifest.webmanifest');
  await seed.evaluate(([k, s, o]) => { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('thumbthumb-print', o); }, [KEY, JSON.stringify(data), OLD]);
  await seed.close();
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);
const pdfInfo = buf => { const t = buf.toString('latin1'); const mb = t.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/); return { pdf: t.startsWith('%PDF-1.4'), pages: (t.match(/\/Type \/Page /g) || []).length, w: mb ? +mb[1] : 0, h: mb ? +mb[2] : 0 }; };
async function make(page) {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.locator('#print [data-a="print-go"]').click()]);
  const path = OUT + 't61-' + dl.suggestedFilename().replace(/ /g, '-');
  await dl.saveAs(path); await W(page, 300);
  return { name: dl.suggestedFilename(), path, info: pdfInfo(readFileSync(path)) };
}
const openPrint = async page => { await page.locator('#hdr [data-a="print-open"]').click(); await W(page, 300); };
const setKind = async (page, k) => { await page.locator(`#print [data-a="print-set"][data-k="kind"][data-v="${k}"]`).click(); await W(page, 200); };
const opt = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.print)));
const setOpts = async (page, o) => { await page.evaluate(o => { Object.assign(window.__thumbthumb.print, o); localStorage.setItem('thumbthumb-print', JSON.stringify(window.__thumbthumb.print)); }, o); };
{
  const { ctx, page } = await context();
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1000);
  let o = await opt(page);
  ok('old choices carry over: covers off leaves the inserts off, and cards with covers on get inserts and extras too', o.cv === 3 && o.covers === false && o.inserts === false && o.extras === true && o.ccovers === true && o.cinserts === true && o.cextras === true, o);
  await setOpts(page, { covers: true, inserts: true, extras: true, ccovers: false, cinserts: false, cextras: false });
  await openPrint(page);
  const kinds = await page.$$eval('#print .printkind button', bs => bs.map(b => [b.textContent.trim(), b.title]));
  ok('four things to print, each explained', kinds.map(k => k[0]).join() === 'Contact sheet,Pacing cards,Wall pages,Dummy' && kinds.every(k => k[1].length > 30), kinds);
  const sws = await page.$$eval('#print [data-a="print-opt"]', bs => bs.map(b => b.dataset.v));
  ok('covers, inserts and extras each get their own switch', ['covers', 'inserts', 'extras'].every(k => sws.includes(k)), sws);
  ok('with the covers printing, no title page section shows', !(await page.locator('#print [data-v="tpage"]').count()));
  // the PDF name: date, comic, issue and kind
  const today = await page.evaluate(() => { const d = new Date(), two = n => String(n).padStart(2, '0'); return `${two(d.getMonth() + 1)}_${two(d.getDate())}_${two(d.getFullYear() % 100)}`; });
  let r = await make(page);
  ok('the contact sheet is named by date, comic, issue and kind', r.name === `${today}_TheCrucibleborn_Issue_1_Contact Sheet.pdf` && r.info.pdf, r.name);
  const sheetsWith = (await page.evaluate(() => window.__thumbthumbLastPdf)).sheets;
  const withLay = await page.evaluate(() => { const B = window.__thumbthumb.board; B.lays.push({ id: 'lx', name: 'Layout 2' }); const n = window.__thumbthumb.pdfName('Dummy'); B.lays.pop(); return n; });
  ok("with more than one layout, the layout's name goes on the end", /^\d\d_\d\d_\d\d_TheCrucibleborn_Issue_1_Dummy_Layout 1\.pdf$/.test(withLay), withLay);
  // the book in order, and what each switch leaves out
  let book = await page.evaluate(() => window.__thumbthumb.book());
  ok('the book runs cover to cover in order', book.join() === 'Front cover,Inside front cover,Title page,Pattern 1,Page 1,Page 2,Page 3,Page 4,Page 5,Page 6,Page 7,Page 8,Compendium,Letter from the artist,Pattern 2,Inside back cover,Back cover', book);
  await setOpts(page, { covers: false, extras: false });
  book = await page.evaluate(() => window.__thumbthumb.book());
  ok('covers off leaves out the four cover pages, and extras off leaves out the compendium page, while the inserts stay', book.length === 12 && !book.some(b => /cover|Compendium/.test(b)) && book.includes('Title page') && book.includes('Pattern 2'), book);
  await setOpts(page, { extras: true, inserts: false });
  book = await page.evaluate(() => window.__thumbthumb.book());
  ok('inserts off leaves out the four insert pages', book.length === 9 && !book.some(b => /Title|Pattern|Letter/.test(b)), book);
  await setOpts(page, { inserts: true, tpage: false });
  // a title page comes first when the covers stay out
  await openPrint(page);
  ok('with the covers left out, the title page switch shows', await page.locator('#print [data-v="tpage"]').count() === 1);
  r = await make(page);
  const sheetsNoTitle = (await page.evaluate(() => window.__thumbthumbLastPdf)).sheets;
  await setOpts(page, { tpage: true });
  await openPrint(page);
  const fields = await page.$$eval('#print [data-f="print-text"]', els => els.map(e => [e.dataset.k, e.title.length > 20]));
  ok('the title page takes a title, who made it and the draft, each explained', fields.map(f => f[0]).join() === 'ttitle,tauthors,tdraft' && fields.every(f => f[1]), fields);
  await page.locator('#print [data-k="ttitle"]').fill('THE CRUCIBLEBORN');
  await page.locator('#print [data-k="tauthors"]').fill('Zachary Hutchinson');
  await page.locator('#print [data-k="tdraft"]').fill('Draft 2');
  await W(page, 200);
  o = await opt(page);
  ok('what she types is kept', o.ttitle === 'THE CRUCIBLEBORN' && o.tauthors === 'Zachary Hutchinson' && o.tdraft === 'Draft 2', o);
  r = await make(page);
  const sheetsTitle = (await page.evaluate(() => window.__thumbthumbLastPdf)).sheets;
  ok('the title page adds one sheet in front of the contact sheet', sheetsTitle === sheetsNoTitle + 1, [sheetsNoTitle, sheetsTitle, sheetsWith]);
  // a logo picture in place of the typed title
  await openPrint(page);
  const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.locator('#print [data-a="print-logo"]').click()]);
  await fc.setFiles(FIX + 'page.jpg'); await W(page, 900);
  o = await opt(page);
  ok('a logo picture can stand in for the typed title', /^logo/.test(o.tlogo || '') && await page.locator('#print [data-a="print-logo-off"]').count() === 1, o.tlogo);
  const unused = await page.evaluate(() => window.__thumbthumb.unusedPics());
  ok('clearing out unused pictures keeps the logo', !unused.includes(o.tlogo), unused);
  // wall pages
  await setKind(page, 'wall');
  ok('wall pages start on 11 × 17 paper', (await opt(page)).wpaper === 'tabloid' && await page.locator('#print [data-k="wpaper"][data-v="tabloid"].on').count() === 1);
  r = await make(page);
  ok('wall pages print one page to a sheet, the title page first: 13 pages and the title page', r.info.pages === 14 && r.info.w === 792 && r.info.h === 1224 && r.name.endsWith('_Issue_1_Wall Pages.pdf'), [r.info, r.name]);
  await page.screenshot({ path: OUT + 't61-wall-panel.png' });
  await setOpts(page, { covers: true });
  await openPrint(page); await setKind(page, 'wall');
  await page.locator('#print [data-a="print-set"][data-k="wpaper"][data-v="letter"]').click(); await W(page, 200);
  r = await make(page);
  ok('with the covers in, no title page, on Letter paper', r.info.pages === 17 && r.info.w === 612 && r.info.h === 792, r.info);
  // big cards
  await openPrint(page); await setKind(page, 'cards');
  const nCards = (await page.evaluate(() => window.__thumbthumb.cards())).length;
  r = await make(page);
  const plainSheets = r.info.pages;
  await openPrint(page);
  ok('lines for notes are there with small pages', await page.locator('#print [data-v="lines"]').count() === 1);
  await page.locator('#print [data-a="print-opt"][data-v="cbig"]').click(); await W(page, 200);
  ok('with the page as big as the card, the lines for notes go to the back and their switch steps aside', await page.locator('#print [data-v="lines"]').count() === 0);
  const fine = await page.locator('#print .fine').nth(1).textContent();
  ok('the panel says to print both sides, flipping on the long edge', /both sides/.test(fine) && /long edge/.test(fine), fine);
  r = await make(page);
  ok('3 by 5 big cards give each sheet a back', r.info.pages === plainSheets * 2 && plainSheets === Math.ceil(nCards / 4), [r.info, plainSheets, nCards]);
  const bigCardsPdf = r.path;
  await openPrint(page);
  await page.locator('#print [data-a="print-set"][data-k="csize"][data-v="4x6"]').click(); await W(page, 200);
  r = await make(page);
  ok('4 by 6 big cards alternate front and back', r.info.pages === nCards * 2 && r.info.w === 288 && r.name.endsWith('_Pacing Cards 4x6.pdf'), [r.info, r.name]);
  // the dummy
  await openPrint(page);
  await page.locator('#print [data-a="print-set"][data-k="csize"][data-v="3x5"]').click(); await W(page, 150);
  await page.locator('#print [data-a="print-opt"][data-v="cbig"]').click(); await W(page, 150);
  await setKind(page, 'dummy');
  const about = await page.locator('#print .fine').first().textContent();
  ok('the dummy says how many pages and sheets, and More says that blank pages fill out the last sheet', /20 pages, 3 of them blank, on 5 sheets/.test(about) && /short edge/.test(about) && /keep each page on the side/.test(await page.locator('#print .morerest').first().textContent()), about);
  const plan = await page.evaluate(() => window.__thumbthumb.dummy());
  const want = [[1, 'front', 'Back cover', 'Front cover'], [1, 'back', 'Inside front cover', 'Inside back cover'], [2, 'front', 'Pattern 2', 'Title page'], [2, 'back', 'Pattern 1', 'Letter from the artist'],
    [3, 'front', 'Blank page', 'Page 1'], [3, 'back', 'Page 2', 'Blank page'], [4, 'front', 'Blank page', 'Page 3'], [4, 'back', 'Page 4', 'Compendium'], [5, 'front', 'Page 8', 'Page 5'], [5, 'back', 'Page 6', 'Page 7']];
  ok('the pages pair up the way a folded stack reads, with the blank pages after the story and before the inserts at the back', JSON.stringify(plan) === JSON.stringify(want), plan);
  r = await make(page);
  ok('the dummy prints both sides of 5 sheets of 11 × 17, sideways', r.info.pages === 10 && r.info.w === 1224 && r.info.h === 792 && r.name.endsWith('_Issue_1_Dummy.pdf'), [r.info, r.name]);
  const dummyPdf = r.path;
  await setOpts(page, { covers: false });
  const plan2 = await page.evaluate(() => window.__thumbthumb.dummy());
  const seq2 = await page.evaluate(() => window.__thumbthumb.dummySeq());
  ok('with the covers out, the title page leads with a blank back, so page 1 still faces insert page 2 on the right', seq2.slice(0, 5).join() === 'Title page,Blank page,Title page,Pattern 1,Page 1' && seq2.length === 16 && seq2[13] === 'Blank page' && seq2[14] === 'Letter from the artist', seq2);
  ok('and the sheets pair up from there', plan2.length === 8 && plan2[0][2] === 'Pattern 2' && plan2[0][3] === 'Title page' && plan2[7][2] === 'Page 4' && plan2[7][3] === 'Page 5', plan2);
  await setOpts(page, { covers: true, inserts: false, tpage: false });
  const seq3 = await page.evaluate(() => window.__thumbthumb.dummySeq());
  ok('with the inserts out, page 1 still lands on the right, after the inside front cover', seq3.slice(0, 3).join() === 'Front cover,Inside front cover,Page 1' && seq3.length % 4 === 0, seq3);
  await page.evaluate(() => { window.__thumbthumb.board.opens = 'l'; });
  const seq4 = await page.evaluate(() => window.__thumbthumb.dummySeq());
  ok('and when the story opens on a left-hand page, page 1 lands on the left', seq4.indexOf('Page 1') % 2 === 1 && seq4.length % 4 === 0, seq4);
  await page.evaluate(() => { delete window.__thumbthumb.board.opens; });
  // a phone fits the four kinds in two rows
  await ctx.close();
  console.log('pdfs', bigCardsPdf, dummyPdf);
}
{
  const { ctx, page } = await context('iPhone 13');
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 1000);
  await openPrint(page);
  const rows = await page.$$eval('#print .printkind button', bs => new Set(bs.map(b => Math.round(b.getBoundingClientRect().top))).size);
  const over = await page.$$eval('#print .printkind button', bs => bs.filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent));
  ok('on a phone the four kinds sit in two rows without cutting off their names', rows === 2 && !over.length, [rows, over]);
  await setKind(page, 'dummy');
  await page.screenshot({ path: OUT + 't61-phone.png' });
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
process.exit(fails ? 1 : 0);
