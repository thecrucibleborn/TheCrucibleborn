// Pacing cards match her Issue 1 card sheets: the insert page that sits left of page 1 comes first as a yellow pattern
// card, each page says p. 5 in the bottom left with two short lines on the right (its mark, then page turns, a heart,
// the side it wants or the other half of its spread), a new page planned as a splash says so, and six blank new page
// cards close the set. 3 by 5 cards come four to a Letter or A4 sheet; 4 by 6 cards come one to a page. Old print
// choices with note lines on get them turned off once, since her sheets had none. Makes its own data.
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
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 9, 8, 0), papers, settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, extras, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c')],
    issues: [{ id: 'iss1', n: 1, pages: 8, colors: { story: 'babyblue', insert: 'yellow', match: true }, xp: [], pg: Array.from({ length: 8 }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
async function context(oldOpts) {
  const ctx = await browser.newContext({ ...devices['iPad Pro 11'], deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: true, hasTouch: true });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, o]) => {
    if (location.protocol !== 'http:' || sessionStorage.getItem('seeded')) return;
    localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0');
    if (o) localStorage.setItem('thumbthumb-print', o);
    sessionStorage.setItem('seeded', '1');
  }, [KEY, JSON.stringify(data), oldOpts || '']);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 250);
const pdfInfo = buf => { const t = buf.toString('latin1'); const mb = t.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/); return { pdf: t.startsWith('%PDF-1.4'), pages: (t.match(/\/Type \/Page /g) || []).length, w: mb ? +mb[1] : 0, h: mb ? +mb[2] : 0 }; };
async function make(page) {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.locator('#print [data-a="print-go"]').click()]);
  const path = OUT + dl.suggestedFilename().replace(/ /g, '-');
  await dl.saveAs(path); await W(page, 300);
  return { name: dl.suggestedFilename(), info: pdfInfo(readFileSync(path)) };
}
const cards = page => page.evaluate(() => window.__thumbthumb.cards());
{
  const { ctx, page } = await context();
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  // marks, a starred page turn into page 4, a heart between pages 6 and 7, page 6 wants a left-hand page,
  // pages 2 and 3 as one spread, and a new page planned as a splash at the end
  await page.evaluate(async () => {
    const B = window.__thumbthumb.board, it = B.items;
    it[1].st = 'fix'; it[4].st = 'cut'; it[4].may = true; it[5].want = 'l';
    it.push({ id: 'n1', plan: 'splash' });
    await window.__thumbthumb.saveNow();
  });
  await page.reload(); await W(page, 900);
  await page.evaluate(async () => {
    const B = window.__thumbthumb.board, id = k => B.items[k].id;
    B.turns = [`${id(2)}>${id(3)}`, `${id(5)}>${id(6)}`];
    await window.__thumbthumb.saveNow();
  });
  await page.reload(); await W(page, 900);
  let c = await cards(page);
  ok('the first card is the insert page that sits left of page 1, in yellow with the pattern', c[0].kind === 'fixed' && c[0].big === 'insert p. 2' && c[0].line1 === 'yellow pattern page' && c[0].line2 === 'sits left of page 1' && c[0].paper === '#fff07a' && c[0].pattern, c[0]);
  ok('then a card for each page, labeled p. 1 and on', c.slice(1, 10).map(x => x.big).join() === 'p. 1,p. 2,p. 3,p. 4,p. 5,p. 6,p. 7,p. 8,p. 9', c.slice(1, 10).map(x => x.big));
  ok("a page's mark is its first line, maybes included", c[2].line1 === 'Needs work' && c[5].line1 === 'Might cut', [c[2], c[5]]);
  ok('a starred page turn says so on the page it opens onto', c[4].line2 === 'good page turn', c[4]);
  ok('a heart says which page it reads across with, and a page can say the side it wants', c[6].line2 === 'reads across with p. 7 · wants a left-hand page' && c[7].line2 === 'reads across with p. 6', [c[6], c[7]]);
  ok('a new page planned as a splash says splash', c[9].line1 === 'splash', c[9]);
  ok('six blank new page cards close the set, like her Issue 1 sheets', c.length === 16 && c.slice(10).every(x => x.kind === 'blank' && x.big === 'new page' && x.line1 === 'goes after p. ____' && x.line2 === ''), c.slice(10));
  // a spread gives two cards, and each half says which page it goes with
  await page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[2].span = 2; B.items[2].ref2 = B.items[3].ref; B.items.splice(3, 1); B.turns = []; await window.__thumbthumb.saveNow(); });
  await page.reload(); await W(page, 900);
  c = await cards(page);
  const halves = c.filter(x => /spread with/.test(x.line2));
  ok('the two halves of a spread say which page they go with', halves.length === 2 && halves[0].big === 'p. 4' && halves[0].line2 === 'spread with p. 5' && halves[1].line2 === 'spread with p. 4', halves);
  ok('and a spot that needs a page in front of the spread gets a card that says so', c.some(x => x.kind === 'ghost' && x.big === 'p. 3' && x.line1 === 'page needed here'), c.filter(x => x.kind === 'ghost'));
  // the panel
  await page.locator('#hdr [data-a="print-open"]').click(); await W(page, 300);
  await page.locator('#print [data-k="kind"][data-v="cards"]').click(); await W(page);
  const sw = k => page.locator(`#print [data-a="print-opt"][data-v="${k}"]`);
  ok('the panel has a card size, and switches for page turns and blank cards', await page.locator('#print [data-k="csize"]').count() === 2 && await sw('cturns').getAttribute('aria-checked') === 'true' && await sw('cblanks').getAttribute('aria-checked') === 'true' && await sw('lines').getAttribute('aria-checked') === 'false');
  for (const k of ['cturns', 'cblanks', 'cnums']) { await sw(k).click(); await W(page, 200); }
  c = await cards(page);
  ok('with those off, the cards drop the page turn words, the blank cards and the page numbers', !c.some(x => x.kind === 'blank') && !c.some(x => /page turn|reads across|wants/.test(x.line2)) && c.filter(x => x.kind === 'page').every(x => x.big === ''), c.slice(0, 4));
  for (const k of ['cturns', 'cblanks', 'cnums']) { await sw(k).click(); await W(page, 200); }
  await sw('ccovers').click(); await sw('cinserts').click(); await W(page, 200);
  c = await cards(page);
  ok('Covers and inserts adds every cover and insert page, each in its paper and named from the tracker', c[0].big === 'cover' && c[0].line1 === 'baby blue front cover' && c.find(x => x.big === 'insert p. 1').line1 === 'yellow title page' && c.filter(x => x.big === 'insert p. 2').length === 1 && c.find(x => x.big === 'insert p. 3').line1 === 'yellow letter from the artist' && c.find(x => x.big === 'inside cover').pattern, c.slice(0, 5));
  await sw('ccovers').click(); await sw('cinserts').click(); await W(page, 200);
  const n = (await cards(page)).length;
  ok('the panel counts the cards and sheets', new RegExp(`${n} cards, so ${Math.ceil(n / 4)} sheets`).test((await page.locator('#print').textContent()).replace(/\s+/g, ' ')));
  let r = await make(page);
  ok('3 by 5 cards come four to a Letter sheet', /^\d\d_\d\d_\d\d_TheCrucibleborn_Issue_1_Pacing Cards\.pdf$/.test(r.name) && r.info.pdf && r.info.w === 612 && r.info.h === 792 && r.info.pages === Math.ceil(n / 4), r);
  await page.locator('#hdr [data-a="print-open"]').click(); await W(page, 300);
  await page.locator('#print [data-k="csize"][data-v="4x6"]').click(); await W(page);
  ok('4 by 6 cards hide the paper size and say they come one to a page', await page.locator('#print [data-k="cpaper"]').count() === 0 && /one on each page/.test(await page.locator('#print').textContent()));
  r = await make(page);
  ok('4 by 6 cards come one to a page, 4 by 6 inches', /^\d\d_\d\d_\d\d_TheCrucibleborn_Issue_1_Pacing Cards 4x6\.pdf$/.test(r.name) && r.info.w === 288 && r.info.h === 432 && r.info.pages === n, r);
  ok('it says what it made', /one on each page/.test(await page.locator('#toast').textContent()));
  // the panel on a phone, and every control there explains itself
  await page.setViewportSize({ width: 390, height: 664 }); await W(page, 300);
  await page.locator('#hdr [data-a="print-open"]').click(); await W(page, 300);
  ok('on a phone every control in the panel has its explanation', await page.evaluate(() => [...document.querySelectorAll('#print button')].every(b => (b.title || '').split(' ').length >= 3)));
  await ctx.close();
}
// print choices saved before this round had note lines on; they start off once, and her own choice sticks after that
{
  const { ctx, page } = await context(JSON.stringify({ kind: 'cards', lines: true, cnums: true, cpaper: 'a4' }));
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.locator('#hdr [data-a="print-open"]').click(); await W(page, 300);
  ok("older choices keep the paper but lose the note lines once", await page.locator('#print [data-k="cpaper"][data-v="a4"]').getAttribute('aria-checked') === 'true' && await page.locator('#print [data-a="print-opt"][data-v="lines"]').getAttribute('aria-checked') === 'false');
  await page.locator('#print [data-a="print-opt"][data-v="lines"]').click(); await W(page, 200);
  await page.reload(); await W(page, 900);
  await page.locator('#hdr [data-a="print-open"]').click(); await W(page, 300);
  ok('turning them back on sticks', await page.locator('#print [data-a="print-opt"][data-v="lines"]').getAttribute('aria-checked') === 'true');
  await ctx.close();
}
ok('no errors', errs.length === 0, errs);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
