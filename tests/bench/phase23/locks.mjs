// Random moves on a board with locks, spreads and links. Made-up data. node locks.mjs <moves> <seed>
import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/'); const { chromium, devices } = require('playwright');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const pg = id => ({ id, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} });
const N = 16, data = { v: 24, updatedAt: Date.now(), settings: { hours: true, mascot: 'book' }, projects: [{ id: 'cb', name: 'Made-up comic', stages: [{ id: 'thumbs', name: 'Thumbs', icon: 'thumbs', color: '#ffe55c', on: true }], issues: [{ id: 'i1', n: 1, pages: N, colors: { story: 'white', match: true }, pg: Array.from({ length: N }, (_, i) => pg('g' + (i + 1))) }] }], log: [], lastBackup: 0 };
const ctx = await browser.newContext({ ...devices['iPad Pro 11 landscape'], serviceWorkers: 'block' });
await ctx.route('https://api.github.com/**', r => r.fulfill({ status: 404, body: '{}' })); await ctx.route('https://raw.githubusercontent.com/**', r => r.fulfill({ status: 404, body: '' }));
await ctx.addInitScript(([s]) => { localStorage.setItem('crucibleborn-progress-v1', s); }, [JSON.stringify(data)]);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('dialog', d => d.accept());
await p.goto('http://localhost:8765/thumbthumb/#/p/cb/i/1'); await p.waitForTimeout(900);
const out = await p.evaluate(([MOVES, seed]) => {
  let s = seed; const rnd = n => { s = (s * 1103515245 + 12345) & 0x7fffffff; return Math.floor(s / 0x7fffffff * n); };
  const bad = [], kinds = {}, says = {}; const T0 = toast; let said = ''; toast = m => { said = m; };
  const rr = render; render = () => {};   // only the order matters here
  const nums = () => { const m = slotMap(layout()); return B.items.map(x => `${x.lk ? '*' : ''}${x.ref || x.id.slice(0, 4)}${x.span === 2 ? '=' : ''}:${m.get(x.id).num}`).join(' '); };
  const t0 = performance.now();
  for (let n = 0; n < MOVES; n++) {
    if (n % 60 === 0) { B.items = pages.map(x => newItem(x.id)); B.links = []; B.cut = []; B.bin = []; B.turns = []; hist.undo = []; hist.redo = []; }
    const before = nums(), snap = snapItems(), ids = new Set(B.items.map(x => x.id)), L0 = layout(), k = rnd(B.items.length), it = B.items[k], hu = hist.undo.length;
    sel = { kind: 'item', id: it.id }; said = '';
    const act = ['lock', 'lock', 'move', 'move', 'move', 'drag', 'drag', 'add', 'dup', 'del', 'join', 'split', 'link', 'opens', 'ghost', 'back', 'pull', 'fix', 'paste'][rnd(19)];
    let note = act;
    if (act === 'lock') { if (B.items.filter(locked).length > 4 && !it.lk) continue; A.lock(); }
    else if (act === 'move') { const d = rnd(2) ? 1 : -1; note += d; A.move({ dataset: { d } }); }
    else if (act === 'drag') { const gid = linkGroups(linkState()), run = runOf(it.id, gid); if (B.items.slice(run.from, run.from + run.n).some(locked)) continue; const to = rnd(B.items.length + 1), front = !!rnd(2) && to < B.items.length; note += `${to}${front ? 'f' : ''}`; document.body.append(document.querySelector('#dropmark') ? '' : ''); drag = { id: it.id, ghost: document.createElement('i'), to, front }; endDrag(); }
    else if (act === 'add') { const d = rnd(2); note += d; A['add-near']({ dataset: { d } }); }
    else if (act === 'dup') dupSel();
    else if (act === 'del') { if (B.items.length < 6) continue; delSel(); }
    else if (act === 'join') A.join(); else if (act === 'split') A.split();
    else if (act === 'link') { const L = layout(), e = slotMap(L).get(it.id), c = linkChoices(L, e); if (!c.length) continue; const x = c[rnd(c.length)]; toggleLink(x.k, x.t); }
    else if (act === 'opens') setOpens(rnd(2) ? 'l' : 'r');
    else if (act === 'ghost') { const g = layout().slots.find(e => e.t === 'ghost'); if (!g) continue; sel = { kind: 'ghost', at: g.at, num: g.num }; A['ghost-fill'](); }
    else if (act === 'pull') { const g = layout().slots.find(e => e.t === 'ghost' && !e.lk); if (!g || g.at < 1 || locked(B.items[g.at - 1])) continue; sel = { kind: 'ghost', at: g.at, num: g.num }; A['ghost-pull'](); }
    else if (act === 'back') { const t = trayList()[0]; if (!t) continue; trayPutBack(t.key); }
    else if (act === 'fix') { const l = linkState().broken[0]; if (!l) continue; const f = linkFix(l.k); if (!f) continue; fixLink(l.k); if (linkHolds(l, slotMap(layout())) !== true) bad.push(['fix did not fix', before, nums()]); }
    else if (act === 'paste') { if (locked(it)) continue; cutSel(); sel = { kind: 'item', id: B.items[rnd(B.items.length)].id }; pasteSel(); }
    kinds[act] = (kinds[act] || 0) + 1; const key = said.replace(/\d+/g, 'N'); says[key] = says[key] || said;
    const L = layout(), off = L.slots.filter(e => e.t === 'story' && e.it.lk && e.num !== e.it.lk);
    if (off.length) bad.push(['lock slipped', note + ' on ' + (it.ref || it.id) + ' k' + k, before, nums(), said]);
    const wrong = L.slots.filter(e => e.span === 2 && e.side !== 'l'); if (wrong.length) bad.push(['spread on the right', note, before, nums()]);
    const now = B.items.map(x => x.id); if (new Set(now).size !== now.length) bad.push(['twice', note, before, nums()]);
    const lost = [...ids].filter(id => !now.includes(id) && !B.bin.some(x => x.it.id === id)); if (lost.length && !['join', 'split'].includes(act)) bad.push(['lost', note, lost, before, nums()]);
    // A page nobody touched keeps its place among the rest, unless a lock sent it over (then the words say so).
    if (['move', 'drag', 'add', 'dup', 'del', 'lock', 'back'].includes(act) && !/went after/.test(said)) { const o = JSON.parse(snap).items.map(x => x.id), gid = new Set(); const a = o.filter(id => now.includes(id) && id !== it.id), b = now.filter(id => a.includes(id)); if (a.join() !== b.join() && !/linked/.test(said)) bad.push(['order', note, said, before, nums()]); }
    if (hist.undo.length > hu) { const after = snapItems(); undoStep(); if (snapItems() !== snap && act !== 'paste') bad.push(['undo', note, before, nums()]); redoStep(); if (act !== 'paste' && snapItems() !== after) bad.push(['redo', note]); }
    if (bad.length > 6) break;
  }
  return { ms: Math.round(performance.now() - t0), kinds, bad: bad.slice(0, 6), says: Object.values(says).filter(x => /lock/.test(x)).slice(0, 60) };
}, [+process.argv[2] || 2000, +process.argv[3] || 7]);
console.log(JSON.stringify({ ms: out.ms, kinds: out.kinds, bad: out.bad }, null, 1)); if (process.argv[4]) console.log(out.says.join('\n'));
await browser.close();
