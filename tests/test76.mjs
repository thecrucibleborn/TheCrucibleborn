// Phase 21, part B, first half: a new device starts in YOUTOPIA with Tutu and Mary and a device with a pick keeps it,
// ORIGINAL is CLASSIC, version 21 puts a BG stage after Spot blacks and checks it on every page with anything done (in
// both apps, before and after the tracker saves), YOUTOPIA's percentage sits on a cloud, and Send says what its number
// counts and drops the switch on a part with nothing to send (row 141). Makes its own data.
process.env.START_LOOK = '1';
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire('/opt/npm-tools/node_modules/')('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const SITE = 'http://localhost:8765/', KEY = 'crucibleborn-progress-v1', SK = 'crucibleborn-skin', errs = [];
let fails = 0;
const ok = (name, cond, extra) => { if (!cond) fails++; console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined && !cond ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); };
const stage = (id, name, icon, panel) => ({ id, name, icon, color: '#ffe55c', on: true, custom: false, panel: !!panel });
const pg = (id, o) => Object.assign({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }, o);
const SIX = () => [stage('thumbs', 'Thumbnails', 'thumbs'), stage('pencils', 'Pencils', 'pencil', 1), stage('letters', 'Lettering', 'bubble', 1), stage('inks', 'Inks', 'nib', 1), stage('blacks', 'Spot blacks', 'bottle', 1), stage('tones', 'Screen tones', 'tone', 1)];
const make = (stages, id = 'crucibleborn') => ({ id, name: 'The Crucibleborn', label: '', copies: 50, titles: false, stages, checklist: [], ptypes: [], issues: [{ id: 'iss1', n: 1, pages: 4, colors: { story: 'babyblue', match: true },
  pg: [pg('g1', { d: { thumbs: true, pencils: true } }), pg('g2', { pn: [{ id: 'a', d: { pencils: true } }, { id: 'b', d: {} }] }), pg('g3'), pg('g4', { pn: [{ id: 'c', d: {} }] })] }] });
const data = { v: 20, updatedAt: Date.UTC(2026, 11, 22, 8, 0), settings: { deadlines: false, hours: true, celebrate: false, motion: false, mascot: 'book' }, projects: [make(SIX())], log: [] };
async function device(dev, seed, ls = {}) {
  const ctx = await browser.newContext({ ...dev, serviceWorkers: 'block' });
  await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, contentType: 'application/json', body: '{"message":"Not Found"}' }));
  await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
  await ctx.addInitScript(([k, s, ls]) => { if (!localStorage.getItem('seeded')) { localStorage.setItem(k, s); localStorage.setItem('thumbthumb-key', '0'); localStorage.setItem('seeded', '1'); for (const x in ls) localStorage.setItem(x, ls[x]); } }, [KEY, JSON.stringify(seed), ls]);
  const open = async hash => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); await p.goto(SITE + hash); await p.waitForTimeout(1100); return p; };
  return { ctx, open };
}
const W = (p, ms) => p.waitForTimeout(ms || 300), worn = p => p.evaluate(() => [document.documentElement.dataset.skin || '', SKIN.name(), [...document.querySelectorAll('svg image')].length > 0]);
const pick = l => ({ [SK]: JSON.stringify({ look: l, icons: '', fit: 0 }) });
const IPAD = devices['iPad Pro 11 landscape'], TT = 'thumbthumb/#/p/crucibleborn/i/1', TR = '#/p/crucibleborn/i/1';

// ---- the look a device starts with ----
{
  const { ctx, open } = await device(IPAD, data), tr = await open(TR), tt = await open(TT);
  ok('a new device wears YOUTOPIA in both apps', JSON.stringify([await worn(tr), await worn(tt)]) === '[["g3","YOUTOPIA",true],["g3","YOUTOPIA",true]]', [await worn(tr), await worn(tt)]);
  ok('nothing gets saved until somebody picks', await tr.evaluate(k => localStorage.getItem(k), SK) === null);
  const tutu = await tr.evaluate(async () => { const a = document.querySelector('#nav .tab image').getAttribute('href'); await SKIN.set({ icons: 'tutu' }); await new Promise(r => setTimeout(r, 300)); const b = document.querySelector('#nav .tab image').getAttribute('href'); await SKIN.set({ icons: '' }); return a === b; });
  ok('its own icons are Tutu and Mary', tutu);
  ok('the percentage sits on a cloud', await tr.evaluate(() => { const h = document.querySelector('.pct-big .hcs'); return !!h && /^\d+(\.\d)?%$/.test(h.textContent) && getComputedStyle(h).backgroundImage.startsWith('url'); }));
  await tr.evaluate(() => SKIN.set({ look: '' })); await W(tr);
  ok('CLASSIC is a pick of its own, and the percentage goes back to plain text', (await worn(tr))[1] === 'CLASSIC' && await tr.locator('.pct-big .hcs,.pct-big .hc').count() === 0);
  await tr.reload(); await W(tr, 1000);
  ok('it stays after a reload', JSON.stringify(await worn(tr)) === '["","CLASSIC",false]', await worn(tr));
  await tr.goto(SITE + '#/settings'); await W(tr, 700);
  ok('Settings lists CLASSIC and no ORIGINAL', await tr.evaluate(() => { const t = SKIN.html()[0]; return t.includes('>CLASSIC<') && !t.includes('ORIGINAL'); }));
  await ctx.close();
}
for (const [l, n] of [['h', 'RPG'], ['', 'CLASSIC']]) { const { ctx, open } = await device(IPAD, data, pick(l)), p = await open(TR); ok(`a device that already picked ${n} keeps it`, (await worn(p))[1] === n, await worn(p)); await ctx.close(); }

// ---- BG ----
{
  const { ctx, open } = await device(IPAD, data, pick('')), tt = await open(TT);
  const shown = p => p.evaluate(() => [...document.querySelectorAll('#board .tile.story')].map(t => (t.getAttribute('aria-label').match(/(\d+)% done/) || [])[1]));
  const before = await shown(tt), tr = await open(TR), st = await tr.evaluate(() => JSON.parse(JSON.stringify(window.__cbp.state))), P = st.projects[0], g = P.issues[0].pg;
  ok('version 21 puts BG right after Spot blacks', st.v >= 21 && P.stages.map(s => s.id).join() === 'thumbs,pencils,letters,inks,blacks,bg,tones' && P.stages[5].name === 'BG' && P.stages[5].panel === true, P.stages.map(s => s.id));
  ok('a page with anything done counts as having its background, panels too', g[0].d.bg && g[1].d.bg && g[1].pn.every(x => x.d.bg), g);
  ok('a page nobody has touched starts without it', !g[2].d.bg && !g[3].d.bg && !g[3].pn[0].d.bg, g);
  ok('the week is not full of steps nobody did', st.log.length === 0, st.log);
  await tr.locator('#main .pages .pg[data-a="page"]').nth(2).click(); await W(tr, 400);
  await tr.locator('#sheet [data-a="stage-toggle"]').nth(5).click(); await W(tr, 300); await tr.keyboard.press('Escape'); await W(tr, 500);
  ok('checking it off works like any stage', await tr.evaluate(() => window.__cbp.state.projects[0].issues[0].pg[2].d.bg === true));
  await tr.locator('.chips .chip').nth(5).click(); await W(tr, 300);
  ok('BG stays in capitals inside a sentence', /Highlighting the page that still needs BG\./.test(await tr.locator('.filternote').textContent()), await tr.locator('.filternote').textContent());
  await tr.evaluate(() => { window.__cbp.state.projects[0].issues[0].pg[2].d = {}; }); await tt.reload(); await W(tt, 1300);
  const after = await shown(tt);
  ok('ThumbThumb shows the same percentages before and after the tracker saves', before.length === 4 && before[0] === '42' && before[1] === '21' && before[0] === after[0] && before[1] === after[1], { before, after });
  await ctx.close();
}
{
  const own = SIX(); own.splice(4, 0, { id: 'cx1', name: 'Backgrounds', icon: 'star', color: '#ffe55c', on: true, custom: true, panel: false });
  const { ctx, open } = await device(IPAD, { ...data, projects: [make(own)] }, pick('')), p = await open(TR), ids = await p.evaluate(() => window.__cbp.state.projects[0].stages.map(s => s.id).join());
  ok('a project with a Backgrounds stage of its own keeps that one', ids === 'thumbs,pencils,letters,inks,cx1,blacks,tones', ids); await ctx.close();
}

// ---- row 141 ----
{
  const { ctx, open } = await device(IPAD, data, pick('')), tt = await open(TT), send = tt.locator('#hdr .sendbtn');
  await W(tt, 900);
  ok('with nothing to send, Send only says what it does', /^Send this layout to the tracker/.test(await send.getAttribute('title')) && await send.locator('.sdot').count() === 0, await send.getAttribute('title'));
  await send.click(); await W(tt, 400);
  ok('and every part is a gray line with no switch', await tt.locator('#send .sendnone').count() === 3 && await tt.locator('#send [data-a="send-part"]').count() === 0 && await tt.locator('#send .sendsays').count() === 0, await tt.locator('#send').textContent());
  await tt.locator('#send [data-a="send-close"]').first().click(); await W(tt, 300);
  await tt.evaluate(() => { const t = window.__thumbthumb, b = t.board; b.items.push(b.items.shift()); t.saveNow && t.saveNow(); }); await tt.reload(); await W(tt, 2200);
  const n = await send.locator('.sdot').textContent();
  ok('Send says what its number counts when you hold it', new RegExp(`^${n} pages have changes the tracker doesn't have yet\\. Send this layout`).test(await send.getAttribute('title')), [n, await send.getAttribute('title')]);
  await send.click(); await W(tt, 400);
  ok('the top of the panel says it too', (await tt.locator('#send .sendsays').textContent()) === `${n} pages have changes the tracker doesn't have yet.`);
  ok('Page order gets its switch back once there is an order to send', await tt.locator('#send [data-a="send-part"][data-v="order"]').count() === 1);
  await ctx.close();
}
// ---- the boxes on a page's card ----
{
  const lists = { ...data, projects: data.projects.map(p => ({ ...p, checklist: [{ id: 'script', name: 'Script written' }, { id: 'print', name: 'Print run done' }] })) };
  const { ctx, open } = await device(IPAD, lists, pick('')), tr = await open(TR + '/pg/1'), bad = [], blank = [];
  // How many of the squares in the middle of a box stand out from the box. An empty one has none, and neither does a white check on a pale box.
  const show = async (p, q, n) => { const b = (await p.locator(q).nth(n).screenshot()).toString('base64'); return p.evaluate(async b => { const i = new Image(); i.src = 'data:image/png;base64,' + b; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d'); x.drawImage(i, 0, 0); const q = i.width >> 2, d = x.getImageData(q, q, q * 2, q * 2).data, lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = j => .2126 * lin(d[j]) + .7152 * lin(d[j + 1]) + .0722 * lin(d[j + 2]), z = L(0); let k = 0; for (let j = 0; j < d.length; j += 4) { const v = L(j); if ((Math.max(v, z) + .05) / (Math.min(v, z) + .05) > 1.6) k++; } return k; }, b); };
  const marks = n => show(tr, '#sheet [data-a="stage-toggle"] .box', n), list = await open(TR), bad2 = [];
  await list.locator('.tabbtn').last().click(); await W(list, 400); await list.locator('[data-a="check"]').first().click(); await W(list, 400);
  for (const l of ['', 'a', 'b', 'c', 'g', 'g2', 'g3', 'g4', 'h', 'i']) for (const w of l === 'g3' ? [0, 1, 2, 3] : l ? [0, 1, 2] : [0]) {
    await tr.evaluate(([l, w]) => SKIN.set({ look: l, icons: '', way: { [l]: w } }), [l, w]); await W(tr, 450);
    const one = [await marks(0), await marks(3)]; await tr.locator('#sheet [data-a="stage-toggle"]').nth(3).click(); await W(tr, 450); const two = await marks(3); await tr.locator('#sheet [data-a="stage-toggle"]').nth(3).click(); await W(tr, 450); const three = await marks(3);
    if (one[0] < 20 || one[1] || two < 20 || three) bad.push([l || 'CLASSIC', w, ...one, two, three]);
    await list.evaluate(([l, w]) => SKIN.set({ look: l, icons: '', way: { [l]: w } }), [l, w]); await W(list, 450);
    const done = await show(list, '[data-a="check"] .box', 0), not = await show(list, '[data-a="check"] .box', 1); if (done < 20 || not) bad2.push([l || 'CLASSIC', w, done, not]);
    blank.push(...await tr.evaluate(l => [...document.querySelectorAll('svg')].filter(s => !s.firstChild && !/^rgba\(.*, 0\)$/.test(getComputedStyle(s).color)).map(s => l + ' ' + (s.closest('[data-a]') || s.parentElement).outerHTML.slice(0, 90)), l || 'CLASSIC'));
  }
  ok('a checked stage has a check in its box and an unchecked one is empty, in every look and color way', !bad.length, bad);
  ok('the Checklist tab does the same', !bad2.length, bad2);
  ok('and no other icon goes missing', !blank.length, blank);
  await ctx.close();
}
ok('no errors on any page', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await browser.close(); process.exit(fails ? 1 : 0);
