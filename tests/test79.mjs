// Phase 15, bringing pages in (rows 150, 151 and 172): the tracker's Add pages from a PDF button, the screen Add page art
// opens on, big PDFs read a piece at a time, and the crop screen in every look. Makes its own data and its own PDFs, laid
// out the way Clip Studio lays out an export. The pages are plain colors.
process.env.START_LOOK = '1';
import { createRequire } from 'node:module'; import fs from 'node:fs'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SK = 'crucibleborn-skin', DIR = '/tmp/t79', errs = [];
fs.mkdirSync(DIR, { recursive: true });
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); };
const stage = (id, name, icon) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: id !== 'thumbs' });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o), iss = (id, n, pgs) => ({ id, n, pages: pgs.length, colors: { story: 'babyblue', match: true }, pg: pgs });
const shot = { path: 'pictures/crucibleborn/issue-1/page-02-x.jpg', sha: 's', w: 900, h: 1400, at: 1 };
const data = { v: 22, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { deadlines: false, hours: false, celebrate: false, motion: false, mascot: 'book' }, log: [],
  projects: [{ id: 'crucibleborn', name: 'The Crucibleborn', label: '', copies: 50, titles: false, trimW: '6 5/8', trimH: '10 1/4', stages: [stage('thumbs', 'Thumbnails', 'thumbs'), stage('inks', 'Inks', 'nib')], checklist: [], ptypes: [],
    issues: [iss('i1', 1, [pg('p-1'), pg('p-2', { pic: shot }), pg('p-3')]), iss('i2', 2, [pg('q-1'), pg('q-2'), pg('q-3')]), iss('i3', 3, [])] }] };

// ---- a small GitHub, and devices ----
const repo = new Map(), PX = 'data';
async function gh(r) {
  const q = r.request(), u = new URL(q.url()), m = q.method(), c = /\/thumbthumb\/contents\/(.*)$/.exec(u.pathname), json = (s, o) => r.fulfill({ status: s, contentType: 'application/json', body: JSON.stringify(o) });
  if (!c || m !== 'GET') return json(c ? 201 : 404, c ? { content: { sha: 'x' } } : { message: 'Not Found' });
  const f = decodeURIComponent(c[1]); if (repo.has(f)) return r.fulfill({ status: 200, contentType: 'image/jpeg', body: repo.get(f) });
  const kids = [...repo.keys()].filter(k => k.startsWith(f + '/')); return kids.length ? json(200, kids.map(k => ({ name: k.slice(f.length + 1), sha: 's', type: 'file' }))) : json(404, { message: 'Not Found' });
}
const IPAD = devices['iPad Pro 11 landscape'], PHONE = devices['iPhone 13'], COMP = { viewport: { width: 1440, height: 900 } }, GH = { [KEY + '-github-key']: 'github_pat_fake' };
async function device(dev, ls = {}, init) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' }); await ctx.route('https://api.github.com/**', gh); await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { if (!ls.visitor) localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('seeded', '1'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, JSON.stringify(data), Object.assign({ [SK]: JSON.stringify({ look: '', icons: '' }) }, ls)]);
  if (init) await ctx.addInitScript(init);
  return { ctx, open: async (hash, ms) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(SITE + hash); await p.waitForTimeout(ms || 1500); return p; } };
}
const W = (p, ms) => p.waitForTimeout(ms || 350);

// ---- the tracker's button (row 151) ----
{
  const { ctx, open } = await device(IPAD, GH), p = await open('#/p/crucibleborn/i/1', 1800), btn = p.locator('.hero .pdfbtn');
  ok('an issue with a page that has no image has the button, in the progress card', await btn.count() === 1 && await btn.textContent() === 'Add pages from a PDF', await btn.count());
  ok("it goes to ThumbThumb's Add page art on that issue", await btn.getAttribute('href') === '../thumbthumb/#/p/crucibleborn/i/1/add');
  ok('it says what it does, and that it goes away', await btn.getAttribute('title') === 'Open Add page art in ThumbThumb for this whole issue (the button goes away once every story page has art).', await btn.getAttribute('title'));
  const still = l => p.evaluate(async l => { await SKIN.set({ look: l, icons: '', way: {} }); await new Promise(r => setTimeout(r, 250)); const b = document.querySelector('.pdfbtn'), y = () => document.querySelector('.tabs').getBoundingClientRect().top, a = y(), h = b.getBoundingClientRect().height; b.style.display = 'none'; const z = y(); b.style.display = ''; return { by: Math.abs(a - z), h }; }, l), bad = [];
  for (const l of ['', 'a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) { const r = await still(l); if (r.by > .5 || r.h < 36) bad.push([l, r]); }
  ok('nothing under it moves when it comes and goes, and it is tall enough to tap, in every look', !bad.length, bad);
  ok('an issue with no story pages has no button', await (async () => { await p.goto(SITE + '#/p/crucibleborn/i/3'); await W(p, 700); return btn.count(); })() === 0);
  for (const id of ['p-1', 'p-3']) for (const e of ['', '-s']) repo.set(`pages/crucibleborn/issue-1/${id}.aaa.bbb${e}.jpg`, Buffer.from(PX));
  await ctx.close();
  const d2 = await device(IPAD, GH), p2 = await d2.open('#/p/crucibleborn/i/1', 2500);
  ok('once every page has an image, from ThumbThumb or added on its card, it is gone', await p2.locator('.pdfbtn').count() === 0 && await p2.locator('.hero .heroseg').count() === 1);
  await d2.ctx.close();
  const d3 = await device(COMP, {}), p3 = await d3.open('#/p/crucibleborn/i/2'); ok('a device with no GitHub key has no button', await p3.locator('.pdfbtn').count() === 0); await d3.ctx.close();
  const d4 = await device(IPAD, GH, () => Object.defineProperty(navigator, 'standalone', { get: () => true })), p4 = await d4.open('#/p/crucibleborn/i/2', 1800);
  await p4.locator('.pdfbtn').click(); await W(p4, 500);
  ok('from the Home Screen app it says where to go in ThumbThumb', /\/i\/2$/.test(p4.url()) && await p4.evaluate(() => document.body.textContent.includes('Swipe up from the bottom edge and tap ThumbThumb in the Dock, or open it from the Home Screen. It opens Add page art on Issue 2.')));
  await d4.ctx.close();
}
// ---- the tracker's own picture says what works best (row 150) ----
{
  const { ctx, open } = await device(PHONE, GH), p = await open('#/p/crucibleborn/i/2/pg/1', 1800); await p.locator('#sheet .ctab[data-t="pic"]').click(); await W(p);
  const say = p.locator('#sheet .notebar + .fine').first(), rest = p.locator('#sheet .notebar ~ .morerest').first(); await say.locator('.morebtn').click(); await W(p); const t = await say.textContent(), more = await rest.isVisible() ? await rest.textContent() : '';
  ok('Add page art says which files work and what size is plenty', more === 'A JPEG or PNG works best, and 1,400 pixels tall is plenty, since the tracker shrinks anything bigger to that.' && t.startsWith("Pick an image or photo of this page. It's saved to GitHub"), [t, more]);
  await ctx.close();
}

// ---- PDFs like Clip Studio's: one JPEG a page, and 36 MB of nothing in the middle for the big ones ----
const tp = await browser.newPage(), jpg = (c, w, h) => tp.evaluate(([c, w, h]) => { const v = document.createElement('canvas'); v.width = w; v.height = h; const g = v.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, w, h); return v.toDataURL('image/jpeg', .9).split(',')[1]; }, [c, w, h]).then(b => Buffer.from(b, 'base64'));
function pdf(jpgs, o = {}) {
  const [bw, bh] = o.box || [728.52, 1031.76], parts = [], off = {}; let at = 0; const w = b => { b = Buffer.isBuffer(b) ? b : Buffer.from(b, 'latin1'); parts.push(b); at += b.length; }, obj = (n, s) => { off[n] = at; w(`${n} 0 obj\r\n${s}`); }, end = '\r\nendobj\r\n';
  w('%PDF-1.5\r\n'); obj(1, `<</CreationDate(D)/Creator(a test)>>${end}`); obj(2, `[/ICCBased 3 0 R]${end}`); const icc = zlib.deflateSync(Buffer.alloc(300)); obj(3, `<</Filter/FlateDecode/Length ${icc.length}/N 3>>stream\r\n`); w(icc); w('\r\nendstream' + end);
  obj(4, `<</PageLayout/SinglePage/Pages 5 0 R/Type/Catalog>>${end}`); obj(5, `<</Count ${jpgs.length}/Kids[${jpgs.map((_, k) => `${6 + 3 * k} 0 R`).join(' ')}]/Type/Pages>>${end}`);
  jpgs.forEach((j, k) => {
    const a = 6 + 3 * k, c = `q\r\n${bw} 0 0 ${bh} 0 0 cm\r\n/Im${a + 1} Do\r\nQ`, z = o.flate ? zlib.deflateSync(Buffer.from(c)) : Buffer.from(c);
    obj(a, `<</Contents ${a + 2} 0 R/MediaBox[0 0 ${bw} ${bh}]/Parent 5 0 R/Resources<</ProcSet[/ImageC/PDF]/XObject<</Im${a + 1} ${a + 1} 0 R>>>>/Type/Page>>${end}`);
    obj(a + 1, `<</BitsPerComponent 8/ColorSpace ${o.flate ? '/DeviceRGB' : '2 0 R'}/Filter[/DCTDecode]/Height ${j.h}/Length ${j.length}/Subtype/Image/Type/XObject/Width ${j.w}>>stream\r\n`); w(j); w('\r\nendstream' + end);
    obj(a + 2, `<<${o.flate ? '/Filter/FlateDecode' : ''}/Length ${z.length}>>stream\r\n`); w(z); w('\r\nendstream' + end);
    if (o.pad && k === 0) { obj(6 + 3 * jpgs.length, `<</Length ${o.pad}>>stream\r\n`); w(Buffer.alloc(o.pad, 7)); w('\r\nendstream' + end); }
  });
  const n = 6 + 3 * jpgs.length + (o.pad ? 1 : 0), x = at; w(`xref\r\n0 ${n}\r\n0000000000 65535 f\r\n` + Array.from({ length: n - 1 }, (_, k) => `${String(off[k + 1]).padStart(10, '0')} 00000 n\r\n`).join('') + `trailer\r\n<</ID[<00><00>]/Info 1 0 R/Root 4 0 R/Size ${n}>>\r\nstartxref\r\n${x}\r\n%%EOF`);
  return Buffer.concat(parts);
}
const sized = async (c, w, h) => Object.assign(await jpg(c, w, h), { w, h }), RED = [200, 40, 40], GREEN = [40, 160, 60], BLUE = [40, 80, 200], css = c => `rgb(${c})`, near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 14);
const three = [await sized(css(RED), 1214, 1720), await sized(css(GREEN), 1214, 1720), await sized(css(BLUE), 1214, 1720)], save = (n, b) => { fs.writeFileSync(`${DIR}/${n}`, b); return `${DIR}/${n}`; };
const BIG = save('big.pdf', pdf(three, { pad: 36e6 })), BIG2 = save('big again.pdf', pdf([three[0], three[1], three[0]], { pad: 36e6 })), OTHER = save('other.pdf', pdf(three, { pad: 36e6, flate: true })), SMALL = save('small.pdf', pdf(three)), WIDE = save('wide.pdf', pdf([await sized(css(RED), 2000, 1400)], { box: [1000, 700] })), JUNK = save('junk.pdf', Buffer.from('%PDF-1.5 nothing in here'));
// The biggest piece anything reads into memory, and every read added up.
const count = () => { const real = Blob.prototype.arrayBuffer; window.READ = []; Blob.prototype.arrayBuffer = function () { window.READ.push(this.size); return real.call(this); }; };

// ---- the screen Add pictures opens on, and big PDFs ----
{
  const { ctx, open } = await device(IPAD, { ...GH, 'thumbthumb-sync': '0' }, count), p = await open('thumbthumb/#/p/crucibleborn/i/2/add'), asked = []; p.on('request', r => asked.push(r.url()));
  const body = () => p.locator('#imp .overbody').textContent(), note = await p.locator('#imp .impbest').textContent();
  ok("the tracker's link opens Add page art on that issue, before any file is picked", (await body()).startsWith('Issue 2 · 3 pages on the board') && await p.locator('#imp .impstrip').count() === 0, await body());
  ok('the address goes back to the board, so a reload opens the board', /#\/p\/crucibleborn\/i\/2$/.test(p.url()), p.url());
  ok('it says which files work, the size that comes in with its crop ready, and how many pixels are plenty', ['One PDF of the whole issue, or a PNG or JPEG for each page.', 'Pages that are 6 7/8 × 10 1/2 inches, which is your trim plus 1/8 inch of bleed on every side, have the crop ready in step 2.', '300 ppi is plenty, since the board keeps pages 1,600 pixels tall, or 2,400 with Most detail.'].every(s => note.includes(s)), note);
  ok("with sync off it says the tracker won't get the pages", (await body()).includes("Sync is off on this device, so the tracker won't get these pages. You can turn it on in Settings, under Syncing your devices."));
  await p.locator('#imp [data-a="imp-close"]').click(); await W(p); ok('closing it shows the board', await p.locator('#imp').isHidden() && await p.locator('#board .tile.story').count() === 3);
  await p.locator('#hdr [data-a="add-menu"]').click(); await W(p, 150); await p.locator('.addmenu [data-a="pics-add"]').click(); await W(p);
  ok('Add, then Page art, opens the same screen and closes the menu', await p.locator('#imp .impbest').count() === 1 && await p.locator('.addmenu').count() === 0);
  const pick = async f => { const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('#imp [data-a="imp-pick"]').click()]); await fc.setFiles(f); await p.waitForFunction(() => document.querySelector('#imp .impstrip, #imp .note'), null, { timeout: 30000 }).catch(() => {}); };
  const thumbs = n => p.waitForFunction(n => document.querySelectorAll('#imp .impstrip img').length >= n && [...document.querySelectorAll('#imp .lookopts i')].every(i => i.style.backgroundImage), n, { timeout: 30000 }).then(() => true, () => false);
  const go = async () => { await p.locator('#imp [data-a="imp-go"]').click(); await p.waitForSelector('#crop .cropstage', { timeout: 60000 }).catch(() => {}); await W(p); };
  const colors = () => p.evaluate(async () => { const out = []; for (const im of document.querySelectorAll('#board .tile.story .art img')) { const i = new Image(); i.src = im.src; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.drawImage(i, 0, 0); out.push([...g.getImageData(c.width >> 1, c.height >> 1, 1, 1).data].slice(0, 3)); } return out; });
  const keys = () => p.evaluate(() => window.__thumbthumb.picKeys()), reads = () => p.evaluate(() => { const r = { most: Math.max(...READ), all: READ.reduce((a, b) => a + b, 0) }; READ.length = 0; return r; });

  await p.evaluate(() => { READ.length = 0; }); await pick(BIG);
  ok('a big PDF shows its pages as they come', await thumbs(3) && await p.locator('#imp .impstrip figure').count() === 3);
  await go(); let r = await reads(); const first = await keys();
  ok('it never holds more than a small piece of the file, and never reads all of it', r.most < 3e6 && r.all < 12e6, r);
  ok("Clip Studio's pages come straight out of the file, with no need for pdf.js", !asked.some(u => /pdf\.min\.js/.test(u)), asked.filter(u => /pdfjs/.test(u)));
  ok('each page lands on its own page of the board', (await colors()).length === 3 && [RED, GREEN, BLUE].every((c, i) => near([c][0], [RED, GREEN, BLUE][i])) && await colors().then(v => near(v[0], RED) && near(v[1], GREEN) && near(v[2], BLUE)), await colors());
  ok('the pictures are 1,600 pixels tall', await p.evaluate(async () => { const t = window.__thumbthumb, k = await t.picKeys(); return k.every(id => /^[0-9a-f]{20}-[123]-s$/.test(id)); }) && await p.locator('#crop .cropstage img').evaluate(i => i.naturalHeight) === 1600, first);

  // ---- the crop screen (row 172) ----
  const step = await p.locator('#crop .cropstep').textContent(), sentences = s => s.split(/[.!?](?:\s|$)/).filter(x => x.trim()).length;
  ok('step 2 says the trim size in two sentences', step === "3 pages of art went in, and Undo takes them back. Now line the box up with the trim on page 1, which is 6 5/8 × 10 1/4 inches, with the bleed in pink dashes and the safe area in blue." && sentences(step) === 2, step);
  await p.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(p);
  await p.locator('#hdr [data-a="add-menu"]').click(); await p.locator('.addmenu [data-a="pics-add"]').click(); await W(p); await pick(BIG); await thumbs(3); await go(); await p.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(p);
  ok('the same file again finds the pictures it made before', JSON.stringify((await keys()).sort()) === JSON.stringify(first.sort()));
  await p.locator('#hdr [data-a="add-menu"]').click(); await p.locator('.addmenu [data-a="pics-add"]').click(); await W(p); await pick(BIG2); await thumbs(3); await go(); await p.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(p);
  ok('a new export with one page changed is a new file', (await keys()).length === 6 && near((await colors())[2], RED), await keys());

  await reads(); await p.locator('#hdr [data-a="add-menu"]').click(); await p.locator('.addmenu [data-a="pics-add"]').click(); await W(p); await pick(OTHER); const came = await thumbs(3); await go(); r = await reads(); const c3 = await colors();
  ok('a PDF built some other way goes through pdf.js, which asks for the parts it needs', came && asked.some(u => /pdf\.min\.js/.test(u)) && r.most < 3e6 && r.all < 24e6 && near(c3[0], RED) && near(c3[1], GREEN) && near(c3[2], BLUE), { r, c3 });
  await p.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(p);

  await p.locator('#board .tile.story[data-k="1"]').click(); await W(p, 200); await p.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(p, 200);
  const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 4000 }).catch(() => null), p.locator('#bar [data-a="pic-new"]').click()].slice(0, 2)).then(v => [v[0]]);
  ok('a new picture for one page still goes straight to the file picker', !!fc);
  await fc.setFiles(SMALL); await thumbs(3); await p.locator('#imp [data-a="imp-close"]').click(); await W(p);
  ok('a small file keeps the name it always had', await p.evaluate(async b => { const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)); return fileHash(new File([u], 'small.pdf')); }, fs.readFileSync(SMALL).toString('base64')) === crypto.createHash('sha256').update(fs.readFileSync(SMALL)).digest('hex').slice(0, 20));
  await p.locator('#hdr [data-a="add-menu"]').click(); await p.locator('.addmenu [data-a="pics-add"]').click(); await W(p); await pick(JUNK); await p.waitForSelector('#imp .note', { timeout: 15000 }).catch(() => {});
  ok("a PDF that won't open says so", (await body()).startsWith("That PDF wouldn't open."), await body());
  await p.locator('#imp [data-a="imp-close"]').first().click(); await W(p);

  // A slow device takes a moment to open the first picture. Step 2 waits for it.
  await p.evaluate(() => { const real = loadPics; window.loadPics = () => setTimeout(real, 1200); }); await p.locator('#hdr [data-a="add-menu"]').click(); await p.locator('.addmenu [data-a="pics-add"]').click(); await W(p); await pick(WIDE); await thumbs(1);
  await p.locator('#imp [data-a="imp-go"]').click(); ok("step 2 waits for a picture that's slow to open", await p.waitForSelector('#crop .cropstep', { timeout: 12000 }).then(() => true, () => false));
  await p.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(p);
  await ctx.close();
}
// ---- the crop in the Art tab, in every look and color way ----
{
  const { ctx, open } = await device(IPAD, { 'thumbthumb-sync': '0' }), p = await open('thumbthumb/#/p/crucibleborn/i/2/add'); await p.locator('#picfile').setInputFiles(SMALL); await p.waitForSelector('#imp [data-a="imp-go"]'); await W(p, 1500); await p.locator('#imp [data-a="imp-go"]').click(); await p.waitForSelector('#crop .cropstage'); await p.locator('#crop .cropbtns [data-a="crop-close"]').click(); await W(p);
  await p.locator('#board .tile.story[data-k="1"]').click(); await W(p, 200); await p.locator('#bar [data-a="bartab"][data-v="art"]').click(); await W(p, 200); await p.locator('#bar [data-a="crop-open"]').click(); await W(p, 600);
  const t = await p.locator('#crop .cropbody > .fine').first().textContent();
  ok('two sentences, with the trim size and nothing about Shift', t === "There's no crop yet, so page 2 shows all of its art. Drag the box onto the trim, which is 6 5/8 × 10 1/4 inches, and size it with the corner handle or the slider.", t);
  await p.locator('#crop input[data-f="cropsize"]').evaluate(e => { e.value = 600; e.dispatchEvent(new Event('input', { bubbles: true })); }); await W(p);
  const g = await p.evaluate(() => { const r = s => document.querySelector(s).getBoundingClientRect(), b = r('#crop .cropbox'), s = r('#crop .gsafe'), l = r('#crop .gbleed'), i = b.width / 6.625; return { safe: (s.left - b.left) / i, safeB: (b.bottom - s.bottom) / i, bleed: (b.left - l.left) / i, bleedT: (b.top - l.top) / i }; });
  ok('the safe area is a quarter inch inside the trim and the bleed an eighth outside it', Math.abs(g.safe - .25) < .012 && Math.abs(g.safeB - .25) < .012 && Math.abs(g.bleed - .125) < .012 && Math.abs(g.bleedT - .125) < .012, g);
  const bad = [];
  for (const l of ['', 'a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) for (const w of l === 'g3' ? [0, 1, 2, 3] : l ? [0, 1, 2] : [0]) {
    await p.evaluate(([l, w]) => SKIN.set({ look: l, icons: '', way: { [l]: w } }), [l, w]); await W(p, 200);
    const s = await p.evaluate(() => { const c = q => getComputedStyle(document.querySelector(q)); return { dim: /9999px/.test(c('#crop .cropbox').boxShadow), edge: [c('#crop .gsafe').filter, c('#crop .gbleed').filter].every(f => (f.match(/drop-shadow\(rgb\(255, 255, 255\)/g) || []).length === 4), dash: c('#crop .gsafe').borderTopStyle }; });
    if (!s.dim || !s.edge || s.dash !== 'dashed') bad.push([l, w, s]);
  }
  ok('every look dims the art outside the box and gives the dashes a white edge', !bad.length, bad);
  await ctx.close();
}
ok('no errors on any page', !errs.length, errs);
await browser.close(); fs.rmSync(DIR, { recursive: true, force: true });
console.log(fails ? `${fails} FAILED` : 'ALL PASS'); process.exit(fails ? 1 : 0);
