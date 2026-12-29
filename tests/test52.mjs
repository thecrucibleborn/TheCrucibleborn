// Round six, phase 3B: lettering. Comic Neue is the main font for words, a balloon or box can pick Architects Daughter
// or Gochi Hand, and words show in capitals with the crossbar rule. Makes its own data.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SHOTS = '/tmp/tt52';
fs.mkdirSync(SHOTS, { recursive: true });
const errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra) : '')); };
const stage = (id, name, icon, color, panel) => ({ id, name, icon, color, on: true, custom: false, panel });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 10, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' },
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: 'Volume One', copies: 50, titles: false, stages: [stage('thumbs', 'Thumbnails', 'thumbs', '#ffe55c', false)],
    issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true }, pg: [pg('g1'), pg('g2'), pg('g3'), pg('g4')] }] }], log: [], lastBackup: 0 };
const LINE = "I think I'm in trouble. It's not ideal, is it? I'll fix it. I promise!";
const SEED = [
  { id: 'b1', t: 'text', x: 60, y: 80, w: 420, h: 260, v: LINE, b: 1 },
  { id: 'b2', t: 'text', x: 520, y: 80, w: 420, h: 260, v: LINE, b: 1, ff: 'arch' },
  { id: 'b3', t: 'text', x: 60, y: 420, w: 420, h: 260, v: LINE, b: 1, ff: 'gochi' },
  { id: 'b4', t: 'text', x: 520, y: 420, w: 300, h: 160, v: 'I’ll go', rt: [['I’ll', 2], [' go', 0]], b: 1, ff: 'gochi' },
  { id: 'c1', t: 'text', x: 60, y: 760, w: 400, h: 120, v: 'Not ME, you!', rt: [['Not ', 0], ['ME', 1], [', you!', 0]], b: 0 },
  { id: 'x1', t: 'text', x: 600, y: 800, w: 150, h: 80, v: 'hi', b: 0, ff: 'bogus' },
  { id: 'x2', t: 'text', x: 600, y: 950, w: 150, h: 80, v: 'hi', b: 0, ff: 'neue' }
];
async function context(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s]) => { if (!sessionStorage.getItem('seeded')) { localStorage.clear(); localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); sessionStorage.setItem('seeded', '1'); } }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
  page.on('dialog', x => x.accept());
  return { ctx, page };
}
const W = (page, ms) => page.waitForTimeout(ms || 200);
async function openEd(page) {
  await page.locator('#board .tile.story[data-k="0"]').click(); await W(page);
  await page.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(page, 150);
  await page.locator('#bar [data-a="draw"]').click(); await W(page, 700);
}
async function setUp(page) {
  await page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(page, 900);
  await page.evaluate(async seed => { window.__thumbthumb.board.items[0].ed = seed; await window.__thumbthumb.saveNow(); }, SEED);
  await page.reload(); await W(page, 900);
  await openEd(page);
}
const marks = page => page.evaluate(() => JSON.parse(JSON.stringify(window.__thumbthumb.board.items[0].ed || [])));
const mark = async (page, id) => (await marks(page)).find(m => m.id === id);
const atU = (page, x, y) => page.evaluate(([x, y]) => { const e = window.__thumbthumb.ed, r = e.els.stage.getBoundingClientRect(); return { x: r.left + e.view.tx + x * e.view.z, y: r.top + e.view.ty + y * e.view.z }; }, [x, y]);
const clickU = async (page, x, y) => { const q = await atU(page, x, y); await page.mouse.click(q.x, q.y); await W(page, 150); };
const dragU = async (page, a, b) => { const p = await atU(page, ...a), q = await atU(page, ...b); await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(q.x, q.y, { steps: 6 }); await page.mouse.up(); await W(page, 250); };
const tool = async (page, t) => { await page.locator(`#ed [data-a="ed-tool"][data-v="${t}"]`).click(); await W(page, 120); };
const opts = page => page.locator('#ed .edright .edopts');
// The words as laid out, line by line, and the pieces the page draws.
const layOf = (page, id) => page.evaluate(id => { const m = window.__thumbthumb.board.items[0].ed.find(x => x.id === id), L = window.__thumbthumb.lay(m); return { lines: L.lines.map(l => l.map(s => s[0]).join('')), flags: L.lines.flat().map(s => s[1]), segs: L.lines.flat() }; }, id);
const placedOf = (page, id) => page.evaluate(id => { const m = window.__thumbthumb.board.items[0].ed.find(x => x.id === id), P = window.__thumbthumb.placed(m); return { bars: P.bars, pieces: P.pieces, fam: P.F.name }; }, id);

// ================= the iPad held sideways =================
{
  const { ctx, page } = await context(devices['iPad Pro 11 landscape']);
  await setUp(page);
  await page.evaluate(() => document.fonts.ready); await W(page, 300);
  const faces = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => `${f.family.replace(/"/g, '')} ${f.weight} ${f.style}`));
  ok('the three lettering fonts are built in and loaded', ['Comic Neue 700 normal', 'Comic Neue 700 italic', 'Architects Daughter 400 normal', 'Gochi Hand 400 normal'].every(f => faces.includes(f)), faces);

  // the crossbar rule in Comic Neue: its own I for the word I, its l for an I inside a word
  const L1 = await layOf(page, 'b1'), words1 = L1.lines.join(' ').split(/\s+/);
  ok('words show in capitals', !/[a-km-z]/.test(L1.lines.join('')), L1.lines);
  ok('Comic Neue keeps its own crossbar I for the word I, I\'M and I\'LL', ['I', "I'M", "I'LL"].every(w => words1.includes(w)), words1);
  ok('and an I inside a word becomes its plain l', ['lN', "lT'S", 'lDEAL,', 'FlX', 'PROMlSE!'].every(w => words1.includes(w)) && !words1.some(w => /I/.test(w) && !/^I('(M|LL))?$/.test(w)), words1);
  ok('Comic Neue draws no extra bars', (await placedOf(page, 'b1')).bars.length === 0);

  // Architects Daughter and Gochi Hand: bars drawn on the word I, room around it
  const L2 = await layOf(page, 'b2'), P2 = await placedOf(page, 'b2');
  ok('Architects Daughter keeps every I a plain I', !/l/.test(L2.lines.join('')) && /IDEAL/.test(L2.lines.join('')), L2.lines);
  ok('the word I gets drawn bars, four times in that balloon', L2.flags.filter(f => f & 4).length === 4 && P2.bars.length === 4, { flags: L2.flags, bars: P2.bars.length });
  ok('each pair of bars is centered on its I and reaches past it', P2.bars.every(b => b.half > b.sw && b.y2 > b.y1), P2.bars[0]);
  const I1 = P2.pieces.find(p => p.t === 'I'), after = P2.pieces[P2.pieces.indexOf(I1) + 1];
  ok('and the word next to it starts clear of the bars', I1 && after && after.x >= P2.bars[0].mid + P2.bars[0].half - 0.5, { I1, after, bar: P2.bars[0] });
  const P3 = await placedOf(page, 'b3');
  ok('Gochi Hand gets the same bars', P3.bars.length === 4 && P3.fam === 'Gochi Hand');
  const P4 = await placedOf(page, 'b4');
  ok('a curly apostrophe still counts: I’LL gets its bars', P4.bars.length === 1, P4);
  ok('an italic I leans its top bar with it', P4.bars[0] && P4.bars[0].s1 > P4.bars[0].s2 && P4.bars[0].s2 >= 0, P4.bars[0]);
  const P5 = await placedOf(page, 'c1');
  ok('bold words are drawn heavier with a stroke', P5.pieces.some(p => p.f & 1 && p.t === 'ME'));

  // the page as SVG
  const svg = await page.evaluate(() => [...document.querySelectorAll('#ed .edink text')].map(t => ({ fam: t.getAttribute('font-family'), w: t.getAttribute('font-weight'), txt: t.textContent, stroke: !!t.querySelector('tspan[stroke]') })));
  ok('the page sets each balloon in its own font', svg.filter(t => /Comic Neue/.test(t.fam)).length === 4 && svg.filter(t => /Architects Daughter/.test(t.fam)).length === 1 && svg.filter(t => /Gochi Hand/.test(t.fam)).length === 2, svg.map(t => t.fam));
  ok('Comic Neue is set bold, the way you saw it', svg.filter(t => /Comic Neue/.test(t.fam)).every(t => t.w === '700'));
  ok('the bold ME has its stroke on the page', svg.some(t => t.txt.includes('ME') && t.stroke));
  ok('the bars are on the page too: nine of them', await page.locator('#ed .edink path[stroke-linecap="round"]').count() === 9, await page.locator('#ed .edink path[stroke-linecap="round"]').count());
  ok('an unknown font name is dropped and the main one is never stored', !(await mark(page, 'x1')).ff && !(await mark(page, 'x2')).ff);
  await page.locator('#ed .edstage').screenshot({ path: `${SHOTS}/stage.png` });

  // a canvas draws the same words, for copies and anything printed
  const url = await page.evaluate(() => window.__thumbthumb.pageInk(0));
  fs.writeFileSync(`${SHOTS}/page-ink.png`, Buffer.from(url.split(',')[1], 'base64'));
  const ink = await page.evaluate(async url => {
    const im = new Image(); im.src = url; await im.decode();
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const dark = (x, y, w, h) => { const d = g.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 120 && d[i + 1] < 120) n++; return n; };
    const m = window.__thumbthumb.board.items[0].ed.find(x => x.id === 'b2'), b = window.__thumbthumb.placed(m).bars[0];
    return { words: dark(140, 150, 260, 120), bar: dark(Math.round(b.mid - b.half), Math.round(b.y1 - b.sw / 2), Math.round(b.half * 2), Math.max(2, Math.round(b.sw))) };
  }, url);
  ok('on a canvas the words draw in ink', ink.words > 400, ink);
  ok('and so do the bars', ink.bar > 6, ink);

  // picking a font for a balloon
  await tool(page, 'balloon');
  await clickU(page, 270, 210);
  const fb = opts(page).locator('.tfonts [data-a="ed-tfont"]');
  ok('a picked balloon offers the three fonts', await fb.count() === 3 && (await fb.allTextContents()).join('|') === 'Comic Neue|Architects Daughter|Gochi Hand', await fb.allTextContents());
  const titles = await fb.evaluateAll(bs => bs.map(b => b.title));
  // Row 101 took the fonts' descriptions out, so each button now just says which font letters the words.
  ok('each font button says which font letters the words', titles.length === 3 && ['Comic Neue', 'Architects Daughter', 'Gochi Hand'].every((f, i) => titles[i].includes(f) && /^Use .+ for the words in /.test(titles[i]) && /\.$/.test(titles[i])), titles);
  ok('each button shows its name in its own font', (await fb.evaluateAll(bs => bs.map(b => getComputedStyle(b).fontFamily))).every((f, i) => f.includes(['Comic Neue', 'Architects Daughter', 'Gochi Hand'][i])));
  ok('the main font is the one on for this balloon', await opts(page).locator('.tfonts .on').textContent() === 'Comic Neue');
  await opts(page).locator('.fontnow').click(); await W(page, 100);
  await opts(page).locator('.tfonts [data-v="gochi"]').click(); await W(page, 150);
  ok('picking Gochi Hand changes this balloon', (await mark(page, 'b1')).ff === 'gochi' && await opts(page).locator('.tfonts .on').textContent() === 'Gochi Hand');
  await page.keyboard.press('Control+z'); await W(page, 150);
  ok('and Undo puts Comic Neue back', !(await mark(page, 'b1')).ff);

  // the font for the next balloon
  await page.locator('#ed .eddesel').click(); await W(page, 150);
  await opts(page).locator('.fontnow').click(); await W(page, 100);
  await opts(page).locator('.tfonts [data-v="arch"]').click(); await W(page, 150);
  ok('with nothing picked, the font is kept for the next balloon', await page.evaluate(() => JSON.parse(localStorage.getItem('thumbthumb-editor')).tff) === 'arch');
  const before = (await marks(page)).length;
  await dragU(page, [300, 1200], [700, 1420]);
  const made = (await marks(page)).slice(before)[0];
  ok('a new balloon comes out in that font', made && made.ff === 'arch' && made.b === 1, made);
  await page.keyboard.type('i did it'); await W(page, 150);
  await page.keyboard.press('Escape'); await W(page, 200);
  const nm = await mark(page, made.id), nl = await layOf(page, made.id);
  ok('its words show in capitals with bars on the word I', nm.v === 'i did it' && nl.lines.join(' ') === 'I DID IT' && nl.flags.filter(f => f & 4).length === 1, { v: nm.v, nl });
  await page.locator('#ed .edstage').screenshot({ path: `${SHOTS}/stage-after.png` });
  await ctx.close();
}

// ================= a phone =================
{
  const { ctx, page } = await context(devices['iPhone 13']);
  await setUp(page);
  await page.locator('#ed [data-a="ed-tool"][data-v="balloon"]').click(); await W(page, 150);
  await clickU(page, 270, 210);
  const sum = page.locator('#ed .tstyle > summary');
  ok('on a phone the font folds up with the size, the color and the tail', await sum.count() === 1 && (await sum.textContent()) === 'Size, font, color and tail' && /how the words look/.test(await sum.getAttribute('title')));
  const barH = await page.evaluate(() => document.querySelector('#ed .edbar') ? document.querySelector('#ed .edbar').getBoundingClientRect().height : 0);
  ok('and the bar stays short while it is folded', barH > 0 && barH < 340, barH);
  await sum.click(); await W(page, 150);
  ok('opening it shows the three fonts', await page.locator('#ed .tstyle .tfonts [data-a="ed-tfont"]').count() === 3);
  await ctx.close();
}

ok('no page errors', errs.length === 0, errs);
console.log(`fails: ${fails}`);
await browser.close();
process.exit(fails ? 1 : 0);
