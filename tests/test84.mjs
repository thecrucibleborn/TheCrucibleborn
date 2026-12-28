// Phase 19, the phone (row 158): each panel's name, tag, touch-ups left and arrow on a line over its stage icons in the
// tracker, words beside the icons in ThumbThumb's top bar, a page bar that comes up folded, whole names at the top of
// Sketch & Edit, and half the screen for the page there. Makes its own data and nothing goes to GitHub.
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const W = (p, ms) => p.waitForTimeout(ms || 250);
const one = d => ({ ...d, deviceScaleFactor: 1 }), at = (d, width, height) => ({ ...one(d), viewport: { width, height } });
const IPAD = one(devices['iPad Pro 11 landscape']), UPRIGHT = at(devices['iPad Pro 11 landscape'], 834, 1194), PHONE = one(devices['iPhone 13']), SIDE = at(devices['iPhone 13'], 750, 342), COMP = { viewport: { width: 1440, height: 900 } };
// Seven stages counted panel by panel, like hers since the BG stage.
const stages = [['thumbs', 'Thumbnails', 'thumbs'], ['pencils', 'Pencils', 'pencil'], ['letters', 'Lettering', 'letters'], ['inks', 'Inks', 'inks'], ['blacks', 'Spot blacks', 'blacks'], ['bg', 'BG', 'bg'], ['tones', 'Screen tones', 'tones']].map(([id, name, icon]) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: true }));
const TAGS = ['RA (1/2)', 'RA (1/2)', 'RB (1/2)', 'RB (1/2)', 'RC FULL', 'RD', 'RD', 'RE', 'RE', 'RF (1/3) TALLEST'];
const pg = (id, n) => ({ id, d: {}, h: 0, note: '', sk: {}, script: Array.from({ length: n }, (_, k) => `P${k + 1} ${TAGS[k]}\nA door opens.`).join('\n'), pn: Array.from({ length: n }, (_, k) => ({ id: `${id}p${k}`, d: { thumbs: true } })), fx: Array.from({ length: n }, (_, k) => ({ id: `${id}f${k}`, text: `Fix ${k}`, done: false, pl: `${id}p${k}` })) });
const data = { v: 23, updatedAt: Date.now() - 3600e3, settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [], lastBackup: 0,
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, stages, issues: [{ id: 'iss1', n: 1, pages: 12, colors: { story: 'babyblue', match: true }, pg: Array.from({ length: 12 }, (_, i) => pg('g' + (i + 1), i ? 5 : 10)) }] }] };
async function device(dev) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.abort()); await ctx.route('https://raw.githubusercontent.com/**', r => r.abort());
  await ctx.addInitScript(([k, d]) => { if (localStorage.getItem('seeded')) return; localStorage.setItem('seeded', '1'); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem(k, d); localStorage.setItem(k + '-github-key', 'FAKE'); }, [KEY, JSON.stringify(data)]);
  const page = await ctx.newPage();
  page.on('pageerror', e => errs.push('pageerror: ' + e.message)); page.on('dialog', d => d.accept());
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  return { ctx, page };
}
const wear = (p, look) => p.evaluate(async l => { await SKIN.set({ look: l, icons: '', way: {} }); await document.fonts.ready; }, look).then(() => W(p, 350));

// ================= the panels on a page's card in the tracker =================
// What shows on each row: whether every piece is whole, whether a tap on its middle would land on it, and where the icons are.
const rows = p => p.evaluate(() => [...document.querySelectorAll('#sheet .pnrow')].map(row => {
  row.scrollIntoView({ block: 'center' });
  const nm = row.querySelector('.pnname'), R = row.getBoundingClientRect(), box = e => e.getBoundingClientRect(), mid = e => { const r = box(e), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h)); };
  const parts = [...nm.children], icons = [...row.querySelectorAll('.pst')], tag = nm.querySelector('.pntag'), st = box(row.querySelector('.pnst')), last = box(parts[parts.length - 1]);
  return { n: parts.length, whole: parts.every(e => box(e).width > 5 && box(e).right <= R.right && mid(e)), tag: tag.textContent, tagcut: tag.scrollWidth > tag.clientWidth, icons: icons.length, iconw: Math.round(box(icons[0]).width), iconok: icons.every(e => mid(e) && box(e).right <= R.right), under: st.top >= last.bottom - 6, beside: st.left >= last.right - 1 && st.top < last.bottom };
}));
for (const [name, dev] of [['a phone', PHONE], ['a narrow phone', at(devices['iPhone 13'], 360, 640)], ['a big phone', at(devices['iPhone 13'], 430, 740)]]) {
  const { ctx, page } = await device(dev); await page.goto(SITE + '#/p/crucibleborn/i/1/pg/2'); await W(page, 700);
  const r = await rows(page);
  ok(`${name}: every panel shows its name, tag, touch-ups left and arrow`, r.length === 5 && r.every(x => x.n === 4 && x.whole && !x.tagcut), r);
  ok(`${name}: the seven icons sit under them, whole and big enough to tap`, r.every(x => x.icons === 7 && x.under && x.iconok && x.iconw >= 34), r);
  if (dev === PHONE) {
    await page.locator('#sheet .pst[data-k="4"][data-s="bg"]').tap(); await W(page);
    ok('a tap on an icon checks off that stage for that panel', await page.evaluate(k => { const g = JSON.parse(localStorage.getItem(k)).projects[0].issues[0].pg[1].pn; return !!g[4].d.bg && !g[3].d.bg && !g[4].d.tones; }, KEY));
    await page.locator('#sheet .pnl').nth(4).locator('.pnchev').tap(); await W(page);
    ok('a tap on the arrow opens the panel', await page.locator('#sheet .pnl.open .pnbody').count() === 1 && /Touch-ups for panel 5/.test(await page.locator('#sheet .pnl.open .pnbody').textContent()));
    const d = await device(PHONE); await d.page.goto(SITE + '#/p/crucibleborn/i/1/pg/1'); await W(d.page, 700); const t = await rows(d.page); await d.ctx.close();
    ok('Panel 10 with a long tag still shows all of it but the end of the tag', t.length === 10 && t[9].whole && t[9].iconok && t[9].n === 4, t);
  }
  await ctx.close();
}
for (const [name, dev] of [['an iPad held sideways', IPAD], ['a computer', COMP], ['an iPad held upright', UPRIGHT], ['a phone held sideways', SIDE]]) {
  const { ctx, page } = await device(dev); await page.goto(SITE + '#/p/crucibleborn/i/1/pg/1'); await W(page, 700);
  const r = await rows(page);
  ok(`${name}: the rows stay on one line, and a long tag never pushes the arrow under the icons`, r.length === 10 && r.every(x => x.beside && x.whole && x.iconok && x.iconw >= 30), r.filter(x => !(x.beside && x.whole && x.iconok)));
  ok(`${name}: the usual tags show whole`, r.slice(0, 9).every(x => !x.tagcut), r.map(x => [x.tag, x.tagcut]));
  await ctx.close();
}

// ================= ThumbThumb's top bar =================
const board = async dev => { const d = await device(dev); await d.page.goto(SITE + 'thumbthumb/#/p/crucibleborn/i/1'); await W(d.page, 900); return d; };
const bar = p => p.evaluate(() => { const q = s => document.querySelector('#hdr .tools ' + s), r = ['.addbtn', '.flipbtn', '.sendbtn', '.printbtn'].map(s => { const e = q(s), b = e.getBoundingClientRect(), w = e.querySelector('span').getBoundingClientRect(); return { say: e.querySelector('span').innerText.trim(), top: b.top, right: Math.round(b.right), word: w.width > 10 && w.right <= b.right }; }); return { r, line: Math.max(...r.slice(1).map(x => x.top)) - Math.min(...r.slice(1).map(x => x.top)) < 12, fits: r.every(x => x.right <= innerWidth), wide: document.documentElement.scrollWidth <= innerWidth, title: (t => t.scrollWidth <= t.clientWidth)(document.querySelector('.htitle b')) }; });
{
  const { ctx, page } = await board(PHONE);
  for (const w of [390, 375, 360]) {
    await page.setViewportSize({ width: w, height: 664 }); await W(page, 200); const b = await bar(page);
    ok(`${w} wide: Add, Flip, Send and Print each show their word, the last three on one line`, b.r.map(x => x.say).join() === 'Add,Flip,Send,Print' && b.line && b.fits && b.wide && b.r.every(x => x.word), b);
    ok(`${w} wide: ThumbThumb's name isn't cut off`, b.title);
  }
  await ctx.close(); const i = await board(IPAD);
  ok('an iPad still says Flip through', (await bar(i.page)).r[1].say === 'Flip through'); await i.ctx.close();
}

// ================= the bar under a picked page =================
const folded = p => p.locator('#bar .in.folded').count().then(n => n === 1);
const pick = async (p, k) => { await p.locator(`#board .tile.story[data-k="${k}"]`).click({ position: { x: 20, y: 40 } }); await W(p, 400); };
{
  const { ctx, page } = await board(PHONE);
  await pick(page, 1);
  ok('on a phone the bar comes up folded down to its tabs', await folded(page) && await page.locator('#bar .bartab').count() === 4 && await page.locator('#bar .barbody').count() === 0);
  ok('and leaves most of the screen to the board', await page.evaluate(() => document.querySelector('#bar').getBoundingClientRect().height < innerHeight * .3));
  await page.locator('#bar [data-v="outlines"]').tap(); await W(page);
  ok('a tab opens it', !(await folded(page)) && await page.locator('#bar .bartab.on').getAttribute('data-v') === 'outlines' && await page.locator('#bar .mkgroup').count() === 2);
  await pick(page, 2);
  ok('it stays open on the next page', !(await folded(page)) && /Page 3/.test(await page.locator('#bar .barhead b').textContent()), await page.locator('#bar').textContent());
  await page.locator('#bar [data-a="bar-fold"]').tap(); await W(page); await pick(page, 4);
  ok('folding it holds on the next page too', await folded(page));
  await page.locator('#bar [data-v="art"]').tap(); await W(page); await page.locator('#bar [data-a="desel"]').tap(); await W(page); await pick(page, 1);
  ok('closing it means the next page you pick starts folded', await folded(page));
  await page.locator('#bar [data-v="art"]').tap(); await W(page); await page.reload(); await W(page, 900); await pick(page, 1);
  ok('and so does opening ThumbThumb again', await folded(page));
  await page.locator('#bar [data-a="desel"]').tap(); await W(page); await page.locator('#board .tile.fixed[data-k="w:fc"]').tap(); await W(page, 400);
  ok('a cover starts folded too', await folded(page) && await page.locator('#bar .bartab').count() === 2);
  await ctx.close();
  const s = await board(SIDE); await pick(s.page, 1);
  ok('a phone held sideways starts folded', await folded(s.page)); await s.ctx.close();
  for (const [name, dev] of [['an iPad', IPAD], ['a computer', COMP]]) {
    const d = await board(dev); await pick(d.page, 1); const open = !(await folded(d.page));
    await d.page.locator('#bar [data-a="bar-fold"]').click(); await W(d.page); await d.page.locator('#bar [data-a="desel"]').click(); await W(d.page); await pick(d.page, 2);
    ok(`${name} opens the bar the way you left it, as before`, open && await folded(d.page)); await d.ctx.close();
  }
}

// ================= Sketch & Edit =================
// Every name it can show, a made up long one included. A name is whole when none of it hangs out of its box.
const names = p => p.evaluate(() => { const out = []; for (const e of edStory()) { openEditor(e.it.id); const t = document.querySelector('#ed .edtitle'), top = document.querySelector('#ed .edtop'); out.push({ say: t.innerText.trim(), size: parseFloat(getComputedStyle(t).fontSize), cut: t.scrollWidth > t.clientWidth || (t.classList.contains('two') && t.scrollHeight > t.clientHeight + 2), tall: top.offsetHeight, out: [...top.children].some(b => b.getBoundingClientRect().right > innerWidth) || (v => [...v.querySelectorAll('svg')].some(i => { const r = i.getBoundingClientRect(), b = v.getBoundingClientRect(); return r.width && (r.left < b.left + 1 || r.right > b.right - 1); }))(top.querySelector('.verpick')) }); } closeEditor(); return out; });
{
  const { ctx, page } = await board(PHONE);
  for (const look of ['', 'a', 'b', 'g2', 'g3', 'g4', 'h']) {
    await wear(page, look);
    for (const w of [390, 375, 360]) {
      await page.setViewportSize({ width: w, height: 664 }); await W(page, 150); const n = await names(page), bad = n.filter(x => x.cut || x.out || x.tall > 64);
      if (w === 390) ok(`${look || 'CLASSIC'}: a page's name keeps its size on most phones`, new Set(n.filter(x => /^Page \d+$/.test(x.say)).map(x => x.size)).size === 1, n);
      if (bad.length || w === 360) ok(`${look || 'CLASSIC'}: no name in Sketch & Edit gets cut off, down to 360 wide`, !bad.length && n.length > 12 && n.some(x => x.say === 'Inside front cover'), bad.length ? [w, bad] : n.map(x => x.say));
      if (bad.length) break;
    }
  }
  await wear(page, ''); await page.setViewportSize({ width: 390, height: 664 });
  // Rearrange, with a few panels picked: the page keeps half the screen, and the buttons scroll in the other half.
  await page.evaluate(() => { B.items[0].ed = [{ id: 'x1', t: 'box', x: 60, y: 60, w: 400, h: 400, s: 12 }]; save(); openEditor(B.items[0].id); }); await W(page, 500); await page.locator('#ed [data-a="ed-rr"]').click(); await W(page, 500); await page.locator('#ed [data-a="rr-next"]').click(); await W(page, 300);
  await page.evaluate(() => { const q = (x, y, X, Y) => [x, y, X, y, X, Y, x, Y]; [q(20, 20, 480, 500), q(520, 20, 980, 500), q(20, 540, 480, 1000), q(520, 540, 980, 1000)].forEach(poly => rrAddPick(poly, { cross: 1 })); }); await W(page, 300);
  const half = () => page.evaluate(() => { const s = document.querySelector('#edstage').getBoundingClientRect(), b = document.querySelector('#ed .edbar'), r = b.getBoundingClientRect(), g = document.querySelector('#ed .edpage').getBoundingClientRect(); return { stage: Math.round(s.height), page: Math.round(g.height), bar: Math.round(r.height), more: b.scrollHeight > b.clientHeight + 40, win: innerHeight, end: Math.round(r.bottom) }; });
  const h = await half();
  ok('with four panels picked in Rearrange, the page still has half the screen', h.stage >= h.win * .43 && h.bar <= h.win * .5 && h.end === h.win, h);
  ok('and the list of panels scrolls under it', h.more && await page.locator('.rrlist li').count() === 4, h);
  const lastX = page.locator('.rrlist [data-a="rr-unpick"]').last(); await lastX.scrollIntoViewIfNeeded(); const kept = await page.evaluate(() => document.querySelector('#ed .edbar').scrollTop); await lastX.tap(); await W(page, 300);
  ok('letting a panel go keeps your place in the list', await page.locator('.rrlist li').count() === 3 && kept > 60 && await page.evaluate(() => document.querySelector('#ed .edbar').scrollTop) > 40, kept);
  await page.evaluate(() => { rrDrop(true); ed.tool = 'pen'; edBuild(); }); await W(page, 300);
  const small = await page.evaluate(() => { const out = []; for (const t of ['pen', 'wb', 'box', 'line', 'text', 'balloon']) { ed.tool = t; edTools(); document.querySelectorAll('#ed .edbar button,#ed .edbar summary,#ed .edzoom button').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.height && r.height < 35.5) out.push([t, e.dataset.a || e.tagName, Math.round(r.height)]); }); } return out; });
  ok("every button in the phone's tools gives 36 points or more to tap", !small.length, small);
  await ctx.close();
}
ok('no errors on any page', !errs.length, errs);
await browser.close();
if (fails) { console.log(`${fails} failed`); process.exit(1); }
