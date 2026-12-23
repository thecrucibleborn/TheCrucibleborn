// Phase 5: printing from ThumbThumb. The Print panel next to Send, a contact sheet PDF on each paper size with each
// label a yes or no, and pacing cards (3 by 5 inches, four to a sheet, cut lines; test44 covers how they match her
// Issue 1 sheets). Checks the PDFs
// themselves: page count, page size, and that they open as PDFs. Makes its own data.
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
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = (id, d) => ({ id, d: d || {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 8, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 10, colors: { story: 'babyblue', match: true }, xp: [], pg: Array.from({ length: 10 }, (_, i) => pg('g' + (i + 1), i < 4 ? { thumbs: 1 } : {})) }] }], log: [], lastBackup: 0 };
const ctx = await browser.newContext({ ...devices['iPad Pro 11'], deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: true });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([k, s]) => { if (location.protocol !== 'http:') return; if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
const page = await ctx.newPage();
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
page.on('dialog', d => d.accept());
const W = ms => page.waitForTimeout(ms || 200);
const click = async sel => { const l = page.locator(sel).first(); await l.scrollIntoViewIfNeeded(); await l.click(); };
await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(900);
const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.card.hello [data-a="pics-add"]').click().then(() => page.locator('#imp [data-a="imp-pick"]').click())]);
await chooser.setFiles([FIX + 'page.jpg', FIX + 'page-crop.jpg', FIX + 'page.jpg']); await W(800);
await page.locator('#imp [data-a="imp-go"]').click();
for (let i = 0; i < 80 && !(await page.locator('#imp').isHidden()); i++) await W(250); for (let j = 0; j < 60 && !(await page.locator('#crop:not([hidden]) .cropstep').count()); j++) await page.waitForTimeout(100); if (await page.locator('#crop:not([hidden]) .cropstep').count()) { await page.locator('#crop .cropbtns [data-a="crop-close"]').click(); await page.waitForTimeout(250); }
await page.keyboard.press('Escape'); await W(200);
await page.evaluate(async () => { const B = window.__thumbthumb.board; B.items[1].st = 'keep'; B.items[2].st = 'cut'; B.items[2].may = true; B.items[0].ed = [{ id: 'e1', t: 'pen', c: '#000', s: 14, p: [100, 100, 500, 700, 900, 200] }]; await window.__thumbthumb.saveNow(); });
await page.reload(); await W(900);
// PDF checks: it opens as a PDF, its page count, and its page size in points
const pdfInfo = buf => { const t = buf.toString('latin1'); const mb = t.match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/); return { pdf: t.startsWith('%PDF-1.4'), eof: t.trimEnd().endsWith('%%EOF'), pages: (t.match(/\/Type \/Page /g) || []).length, w: mb ? +mb[1] : 0, h: mb ? +mb[2] : 0, xref: /startxref\n\d+\n%%EOF/.test(t) }; };
async function make() {
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), click('#print [data-a="print-go"]')]);
  const path = OUT + dl.suggestedFilename().replace(/ /g, '-');
  await dl.saveAs(path);
  await W(300);
  return { name: dl.suggestedFilename(), path, info: pdfInfo(readFileSync(path)) };
}
const btn = page.locator('#hdr [data-a="print-open"]');
ok('Print sits next to Send, with a full explanation', await btn.isVisible() && /pacing cards/.test(await btn.getAttribute('title')) && (await page.locator('#hdr .sendbtn + .printbtn').count()) === 1);
await btn.click(); await W(300);
const t = (await page.locator('#print').textContent()).replace(/\s+/g, ' ');
ok('the panel offers a contact sheet and pacing cards', /Contact sheet/.test(t) && /Pacing cards/.test(t) && await page.locator('#print [data-k="kind"][data-v="sheet"]').getAttribute('aria-checked') === 'true');
ok('the contact sheet has four paper sizes and a switch for each label, covers and inserts each with their own', await page.locator('#print [data-k="paper"]').count() === 4 && await page.locator('#print [data-a="print-opt"]').count() === 8 && await page.locator('#print [data-a="print-opt"][data-v="inserts"]').count() === 1);
let r = await make();
ok('the contact sheet comes out as a PDF named by date, comic, issue and kind', /^\d\d_\d\d_\d\d_TheCrucibleborn_Issue_1_Contact Sheet\.pdf$/.test(r.name) && r.info.pdf && r.info.eof && r.info.xref, r);
ok('on Letter turned sideways', r.info.w === 792 && r.info.h === 612 && r.info.pages >= 1, r.info);
const sheetPdf = r.path;
ok('it says what it made', /Made the contact sheet/.test(await page.locator('#toast').textContent()) && await page.locator('#print').isHidden());
// Tabloid, upright, with some labels off
await btn.click(); await W(300);
await click('#print [data-k="paper"][data-v="tabloid"]'); await W();
await click('#print [data-a="print-opt"][data-v="side"]'); await W();
await click('#print [data-a="print-opt"][data-v="pct"]'); await W();
r = await make();
ok('Tabloid upright is 11 by 17 inches', r.info.w === 792 && r.info.h === 1224, r.info);
ok('the choices are remembered on this device', await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('thumbthumb-print')); return o.paper === 'tabloid' && o.side === false && o.pct === false; }));
// pacing cards
await btn.click(); await W(300);
await click('#print [data-k="kind"][data-v="cards"]'); await W();
const ct = (await page.locator('#print').textContent()).replace(/\s+/g, ' ');
ok('pacing cards say how many cards and sheets: the insert page across from page 1, ten pages and six blanks', /17 cards, so 5 sheets/.test(ct), ct.slice(0, 300));
ok('each card has a switch for each thing on it, and the notes lines start off', await page.locator('#print [data-a="print-opt"]').count() === 9 && await page.locator('#print [data-a="print-opt"][data-v="lines"]').getAttribute('aria-checked') === 'false');
r = await make();
ok('the cards come out on Letter, four to a sheet', /_Issue_1_Pacing Cards\.pdf$/.test(r.name) && r.info.w === 612 && r.info.h === 792 && r.info.pages === 5, r.info);
const cardPdf = r.path;
await btn.click(); await W(300);
await click('#print [data-a="print-opt"][data-v="ccovers"]'); await W();
await click('#print [data-a="print-opt"][data-v="cinserts"]'); await W();
ok('with covers and inserts there are more cards', /24 cards, so 6 sheets/.test((await page.locator('#print').textContent()).replace(/\s+/g, ' ')));
await click('#print [data-k="cpaper"][data-v="a4"]'); await W();
r = await make();
ok('and A4 works too', Math.round(r.info.w) === 595 && Math.round(r.info.h) === 842 && r.info.pages === 6, r.info);
// a phone
await page.setViewportSize({ width: 390, height: 664 }); await W(400);
await btn.click(); await W(300);
const pb = await page.locator('#print').boundingBox();
ok('on a phone the panel comes up from the bottom', pb && pb.x === 0 && pb.y > 100, pb);
await click('#print [data-a="print-close"]'); await W();
ok('no errors', errs.length === 0, errs);
console.log('PDFS', sheetPdf, cardPdf);
await browser.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);
