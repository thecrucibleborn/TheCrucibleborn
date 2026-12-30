// Throws random changes at two pretend devices and checks nothing gets lost. Her real saves stay on this machine.
import fs from 'node:fs'; import { createRequire } from 'node:module';
const require = createRequire('/opt/npm-tools/node_modules/'), { chromium } = require('playwright');
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), p = await (await b.newContext({ serviceWorkers: 'block' })).newPage();
p.on('pageerror', e => console.log('PAGE', e.message)); p.on('console', m => console.log(m.text()));
await p.goto('http://localhost:8765/'); await p.waitForTimeout(800);
const real = JSON.parse(fs.readFileSync('/home/claude/work/progress.json', 'utf8')), N = +process.argv[2] || 200, seed = +process.argv[3] || 1;
const r = await p.evaluate(([real, N, seed, small]) => {
  const { together, normalize } = __cbp, cl = x => JSON.parse(JSON.stringify(x));
  let a = seed; const rnd = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, R = n => Math.floor(rnd() * n), pick = l => l[R(l.length)], id = () => 'r' + Math.floor(rnd() * 1e12).toString(36);
  const canon = x => JSON.stringify(x, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(q => [q, v[q]])) : v));
  const strip = s => { const o = cl(s); o.updatedAt = 0; o.log = o.log.slice().sort((x, y) => x.t - y.t || (canon(x) < canon(y) ? -1 : 1)); return o; }, eq = (x, y) => canon(strip(x)) === canon(strip(y));
  let clock = 1.8e12;
  const words = ['add petals', 'fix the hand', 'line weight', 'bigger font', 'move the balloon', 'more goo', 'darker sky', 'check the bow'];
  const ops = {
    panel(s, st) { const i = pick(st.iss.filter(x => x.pg.some(g => g.pn.length))), k = i.pg.map((g, n) => n).filter(n => i.pg[n].pn.length), n = pick(k), g = i.pg[n], x = pick(g.pn), sid = pick(st.stages.filter(z => z.panel)).id, was = g.pn.every(y => y.d[sid]); if (x.d[sid]) delete x.d[sid]; else x.d[sid] = true; const now = g.pn.every(y => y.d[sid]); if (now) g.d[sid] = true; else delete g.d[sid]; if (now && !was) s.log.push({ t: clock++, p: st.p.id, i: i.n, k: `p:${n}:${sid}` }); if (!now && was) { const j = s.log.findIndex(e => e.p === st.p.id && e.i === i.n && e.k === `p:${n}:${sid}`); if (j >= 0) s.log.splice(j, 1); } },
    whole(s, st) { const i = pick(st.iss), g = pick(i.pg), z = pick(st.stages).id, v = !g.d[z]; if (v) g.d[z] = true; else delete g.d[z]; g.pn.forEach(x => { if (v) x.d[z] = true; else delete x.d[z]; }); },
    fxadd(s, st) { const g = pick(pick(st.iss).pg); g.fx.push({ id: id(), text: pick(words), done: false, pl: g.pn.length && rnd() < .7 ? pick(g.pn).id : null, t: clock++ }); },
    fxdone(s, st) { const g = pick(pick(st.iss).pg.filter(g => g.fx.length)) ; if (g) { const f = pick(g.fx); f.done = !f.done; } },
    fxdel(s, st) { const g = pick(pick(st.iss).pg.filter(g => g.fx.length)); if (g) g.fx.splice(R(g.fx.length), 1); },
    fxname(s, st) { const g = pick(pick(st.iss).pg.filter(g => g.fx.length)); if (g) pick(g.fx).text = pick(words) + ' ' + R(1000); },
    note(s, st) { const g = pick(pick(st.iss).pg); g.note = rnd() < .5 ? (g.note ? g.note + '\n' : '') + 'line ' + R(1e6) : 'all new ' + R(1e6); },
    inote(s, st) { const i = pick(st.iss), l = (i.notes || '').split('\n'); l.splice(R(l.length + 1), rnd() < .3 ? 1 : 0, 'issue line ' + R(1e6)); i.notes = l.join('\n'); },
    script(s, st) { const i = pick(st.iss.filter(x => x.script)); if (!i) return; const g = pick(i.pg.filter(x => x.script)); if (!g) return; const l = g.script.split('\n'); l.splice(R(l.length + 1), rnd() < .5 ? 1 : 0, 'AIM: new words ' + R(1e6)); g.script = l.join('\n'); },
    panels(s, st) { const i = pick(st.iss), g = pick(i.pg), n = Math.max(0, Math.min(12, g.pn.length + pick([-1, 1, 1, 2]))); if (n < g.pn.length) { const gone = new Set(g.pn.slice(n).map(x => x.id)); g.pn.length = n; g.fx = g.fx.filter(f => !gone.has(f.pl)); } else { const base = {}; st.stages.forEach(z => { if (z.panel && g.d[z.id]) base[z.id] = true; }); while (g.pn.length < n) { let x = 'n' + (g.pn.length + 1), k = 1; while (g.pn.some(y => y.id === x)) x = `n${g.pn.length + 1}-${++k}`; g.pn.push({ id: x, d: cl(base) }); } } st.stages.forEach(z => { if (z.panel && g.pn.length) { if (g.pn.every(x => x.d[z.id])) g.d[z.id] = true; else delete g.d[z.id]; } }); },
    pages(s, st) { const i = pick(st.iss), n = Math.max(1, i.pg.length + pick([-2, -1, 1, 1, 2, 4])); if (n < i.pg.length) i.pg.length = n; else while (i.pg.length < n) { let x = `g${i.id}-${i.pg.length + 1}`, k = 0; while (i.pg.some(y => y.id === x)) x = `g${i.id}-${i.pg.length + 1}` + 'abcdefgh'[k++]; i.pg.push({ id: x, d: {}, h: 0, note: '', fx: [], pn: [], sk: {} }); } i.pages = i.pg.length; },
    move(s, st) { const i = pick(st.iss); if (i.pg.length < 3) return; const was = i.pg.slice(), [g] = i.pg.splice(R(i.pg.length), 1); i.pg.splice(R(i.pg.length + 1), 0, g); s.log.forEach(e => { if (e.p !== st.p.id || e.i !== i.n) return; const m = /^p:(\d+):(.*)$/.exec(e.k); if (m) e.k = `p:${i.pg.indexOf(was[+m[1]])}:${m[2]}`; }); g.tt = { moved: was.indexOf(g) + 1, at: clock++, lay: 'Layout 1' }; },
    todo(s, st) { const i = pick(st.iss); if (rnd() < .6 || !i.todos.length) i.todos.push({ id: id(), text: 'to do ' + R(1e6), done: false }); else { const t = pick(i.todos); t.done = !t.done; } },
    color(s, st) { const i = pick(st.iss); i.colors[pick(['cover', 'story', 'insert'])] = pick(s.papers).id; },
    hours(s, st) { const g = pick(pick(st.iss).pg); g.h = Math.round((g.h + .25 * (1 + R(8))) * 100) / 100; },
    check(s, st) { const i = pick(st.iss), c = pick(st.p.checklist).id; if (i.ck[c]) delete i.ck[c]; else i.ck[c] = true; },
    wrap(s, st) { const i = pick(st.iss), t = pick(st.p.extras), e = i.ex[t.id] || (i.ex[t.id] = { s: 0, h: 0, note: '', c: {} }), it = t.items.length && pick(t.items); if (it) { if (e.c[it.id]) delete e.c[it.id]; else e.c[it.id] = true; } },
    stage(s, st) { const z = pick(st.p.stages); if (rnd() < .5) z.color = '#' + (0x100000 + R(0xefffff)).toString(16).slice(0, 6); else z.name = 'Stage ' + R(1000); },
    tt(s, st) { const g = pick(pick(st.iss).pg); if (g.tt) delete g.tt; else g.tt = { art: 1, at: clock++, lay: 'Layout 1' }; }
  };
  const act = (base, n) => { let s = cl(base); const did = []; for (let k = 0; k < n; k++) { const st = { p: s.projects[0] }; st.iss = st.p.issues.filter(i => i.pg.length); st.stages = st.p.stages.filter(z => z.on); const o = pick(Object.keys(ops)); did.push(o); ops[o](s, st); s = normalize(s); } return [s, did]; };
  const bad = [], count = {}; let soft = 0, asked = 0, clean = 0, ms = 0, most = 0; const kinds = {};
  const diff = (a, b, at = '') => { if (canon(a) === canon(b)) return []; if (a && b && typeof a === 'object' && typeof b === 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diff(a[k], b[k], at + '/' + k)).slice(0, 4); return [at + ': ' + canon(a) + ' is not ' + canon(b)]; };
  const fail = (why, info) => { count[why] = (count[why] || 0) + 1; if (bad.length < 12) bad.push([why, info]); };
  let base0 = normalize(real);
  if (small) { const pr = base0.projects[0]; pr.issues = pr.issues.slice(0, 2); pr.issues.forEach(i => { i.pg = i.pg.slice(0, 4); i.pages = 4; i.pg.forEach(g => { g.pn = g.pn.slice(0, 3); const ids = new Set(g.pn.map(x => x.id)); g.fx = g.fx.filter(f => !f.pl || ids.has(f.pl)).slice(0, 4); pr.stages.forEach(z => { if (z.panel && g.pn.length) { if (g.pn.every(x => x.d[z.id])) g.d[z.id] = true; else delete g.d[z.id]; } }); }); }); base0 = normalize(base0); }
  for (let k = 0; k < N; k++) {
    const base = k % 3 ? act(base0, R(6))[0] : base0, [m, dm] = act(base, 1 + R(7)), [t, dt] = act(base, 1 + R(7)), t0 = performance.now(), J = together(base, m, t), dtm = performance.now() - t0; ms += dtm; most = Math.max(most, dtm);
    const x = J.state;
    if (!eq(together(base, m, base).state, m)) fail('only mine changed', [k, dm, diff(strip(together(base, m, base).state), strip(m))]);
    if (!eq(together(base, base, t).state, t)) fail('only theirs changed', [k, dt, diff(strip(together(base, base, t).state), strip(t))]);
    if (!eq(together(base, m, m).state, m)) fail('both the same', [k, dm, diff(strip(together(base, m, m).state), strip(m))]);
    if (!eq(normalize(x), x)) fail('not clean', [k]);
    if (together(base, m, t).asks.length !== J.asks.length) fail('not steady', [k]);
    // The other device takes it in, and the next round changes nothing.
    if (!eq(together(t, x, t).state, x)) fail('next round', [k, dm, dt]);
    J.asks.length ? asked++ : clean++; J.asks.forEach(q => { kinds[q.what] = (kinds[q.what] || 0) + 1; });
    // Every small thing one device changed is there, unless it's in the asks.
    const F = s => { const o = new Map(); s.projects.forEach(p => { p.stages.forEach(z => { o.set('stage ' + z.id + ' color', z.color); o.set('stage ' + z.id + ' name', z.name); }); p.issues.forEach(i => { const I = 'i' + i.id + ' '; ['cover', 'story', 'insert'].forEach(c => o.set(I + c, i.colors[c])); Object.keys(i.ck).forEach(c => o.set(I + 'ck ' + c, 1)); i.todos.forEach(z => o.set(I + 'todo ' + z.id, z.text + z.done)); Object.keys(i.ex).forEach(e => Object.keys(i.ex[e].c).forEach(c => o.set(I + 'ex ' + e + ' ' + c, 1))); i.pg.forEach(g => { const G = I + 'g' + g.id + ' '; o.set(G, 1); o.set(G + 'h', g.h); o.set(G + 'note', g.note); o.set(G + 'script', g.script || ''); o.set(G + 'tt', canon(g.tt || null)); g.fx.forEach(z => o.set(G + 'fx ' + z.id, z.text + '|' + z.done)); g.pn.forEach(z => { o.set(G + 'pn ' + z.id, 1); Object.keys(z.d).forEach(d => o.set(G + 'pn ' + z.id + ' ' + d, 1)); }); if (!g.pn.length) Object.keys(g.d).forEach(d => o.set(G + 'd ' + d, 1)); Object.keys(g.sk).forEach(d => o.set(G + 'sk ' + d, 1)); }); }); }); return o; };
    const [fb, fm, ft, fx] = [base, m, t, x].map(F), keys = new Set([...fb.keys(), ...fm.keys(), ...ft.keys(), ...fx.keys()]);
    for (const q of keys) {
      const [vb, vm, vt, vx] = [fb, fm, ft, fx].map(f => f.get(q)), cm = vm !== vb, ct = vt !== vb;
      if (!cm && !ct) { if (vx !== vb && !/ (pn|d) /.test(q)) fail('changed by itself', [k, q, vb, vx, dm, dt]); continue; }
      if (cm && ct && vm !== vt) continue;
      const want = cm ? vm : vt;
      if (vx !== want) {
        // Fine when the page, panel or touch-up it's on went away, as long as only the side that took it away changed it.
        const up = q.replace(/^(i\S+ g\S+ ).*$/, '$1'), pn = q.replace(/^(i\S+ g\S+ pn \S+).*$/, '$1');
        const took = u => fb.has(u) && !fx.has(u) && (!fm.has(u) || !ft.has(u)), other = u => (fm.has(u) ? cm : ct);
        if (J.asks.some(a => a.gone && ((a.what === 'page' && up.endsWith(' g' + a.page + ' ')) || (a.what === 'panel' && up.endsWith(' g' + a.page + ' ') && (q.includes(' pn ' + a.panel) || / fx | d /.test(q)))))) continue;
        if (took(up) && !other(up)) continue;
        if (took(pn) && !other(pn)) continue;
        // A stage checked for the whole page goes for panels only the other device has.
        if (/ (pn \S+|d) \S+$/.test(q)) { soft++; continue; }
        if (/ (note|script)$/.test(q)) { fail('text', [k, q, vb, vm, vt, vx]); continue; }
        if (/ fx /.test(q) && vm === undefined !== (vt === undefined) && vx === undefined) { soft++; continue; }
        fail('lost a change', [k, q, vb, vm, vt, vx, dm, dt]);
      }
    }
  }
  return { N, soft, asked, clean, kinds, count, bad, ms: (ms / N).toFixed(1), most: most.toFixed(0) };
}, [real, N, seed, process.argv[4] === 'small']);
console.log(JSON.stringify({ ...r, bad: undefined }, null, 1)); r.bad.forEach(x => console.log(JSON.stringify(x).slice(0, 600))); await b.close();
