/* ================= looks and icons ================= */
// What both apps wear on this device, picked in Settings. A look is one file (colors, fonts and pictures) and so is an
// icon set. They load before the page draws, so nothing flashes, and they swap in place when another one gets picked.
// The tracker and ThumbThumb share the pick through localStorage (crucibleborn-skin). A device where nobody has picked
// starts in YOUTOPIA. With CLASSIC and its own icons, none of this touches the page. looks/ in the source has the
// looks, the sets and how to add one.
(function () {
  'use strict';
  const KEY = 'crucibleborn-skin', DIR = '../looks/', NS = 'http://www.w3.org/2000/svg';
  const LOOKS = __LOOKS__;   // id, name, its own icon set, file, two inks, its color ways (name, file)
  const SETS = __SETS__;     // id, name, how a sentence says it, file, files in each pair of RISA's inks
  const PICKS = __PICKS__;   // the small pictures in Settings
  const MOST = Math.max(...LOOKS.map(l => l[5].length));   // the most color ways a look has, which is how many the picture of them has in a row
  const START = 'g3';        // the look a device wears until somebody picks one there
  const root = document.documentElement, find = (a, id) => a.find(x => x[0] === id);
  function read() {
    let o = null;
    try { o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!o || typeof o !== 'object') o = { look: START };
    // way holds the color way picked for each look, so going back to a look brings its colors back too.
    const way = {}; LOOKS.forEach(l => { const n = o.way && typeof o.way === 'object' ? o.way[l[0]] : 0; if (n > 0 && l[5][n]) way[l[0]] = n; });
    return { look: o.look && find(LOOKS, o.look) ? o.look : '', icons: o.icons === 'none' || find(SETS, o.icons) ? o.icons : '', fit: o.fit ? 1 : 0, way };
  }
  const S = window.SKIN = { data: {}, icons: {}, on: [], bar: '', pick: read() };
  const lookOf = p => (p.look ? find(LOOKS, p.look) : null);
  const setOf = p => (p.icons === 'none' ? null : find(SETS, p.icons || (lookOf(p) || [])[2]) || null);
  const wayOf = p => (p.way || {})[p.look] || 0, dataKey = p => p.look + (wayOf(p) ? '-' + (wayOf(p) + 1) : ''), end = p => (wayOf(p) ? wayOf(p) + 1 : '');
  const setKey = (p, s) => s[0] + ((lookOf(p) || [])[4] ? '-b' + end(p) : '');
  function files(p) {
    const l = lookOf(p), s = setOf(p), out = [];
    if (l && !S.data[dataKey(p)]) out.push(l[5][wayOf(p)][1]);
    if (s && !S.icons[setKey(p, s)]) out.push(l && l[4] ? s[4][wayOf(p)] : s[3]);
    return out;
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S.pick)); } catch (e) {} };

  /* ---- icons ---- */
  // The apps draw their icons as small square svgs. A look redraws each one in its own ink, and an icon set swaps the
  // ones it has a drawing for. Under 20 pixels the simple drawing stays, since a pet turns to mush that small.
  const names = new Map(), memo = new WeakMap(), done = new Map(), wait = new Map();
  let now = null;
  const norm = t => t.replace(/fill="#[0-9a-fA-F]{3,6}"/g, '').replace(/\s+/g, ' ').trim();
  S.names = o => { for (const k in o) { const d = document.createElement('div'); d.innerHTML = o[k]; const s = d.querySelector('svg'); if (s) names.set(norm(s.innerHTML), k); } };
  const nums = c => { const m = (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number); return /^color\(/.test(c) ? m.map(v => Math.round(v * 255)) : m; };
  const lum = m => .3 * m[0] + .59 * m[1] + .11 * m[2];
  const long = h => { h = (h || '').trim().toLowerCase(); return /^#[0-9a-f]{3}$/.test(h) ? '#' + [...h.slice(1)].map(c => c + c).join('') : h; };
  // Which family a color belongs to: white, violet, pink, orange, yellow, green or blue. A look has one color for each.
  function family(h) {
    const n = parseInt(h.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const a = (d ? mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4 : 0) * 60, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    if (l > .975 || (s < .08 && l > .9)) return 'w';
    if (s < .12) return 'v';
    return a < 18 || a >= 295 ? 'p' : a < 40 ? 'o' : a < 70 ? 'y' : a < 170 ? 'g' : a < 245 ? 'b' : 'v';
  }
  const hash = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; };
  function redraw(old, vb, big, on, col, key) {
    const c = now.cfg, nm = names.get(norm(old));
    if (nm && big && now.set) {
      const app = nm.startsWith('app:'), pic = now.set[app ? (nm === 'app:tracker' ? 'bubble' : 'thumbs') : nm], q = vb[2], i = app ? q * .06 : 0;
      if (pic) return (app ? `<rect width="${q}" height="${q}" fill="${(c.tile || ['#cfe9fb', '#ffe98a'])[nm === 'app:tracker' ? 0 : 1]}"/>` : '') + `<image x="${i}" y="${i}" width="${q - 2 * i}" height="${q - 2 * i}" href="${pic}"/>`;
    }
    if (c.keep) return null;
    const ink = on ? c.inkOn : c.ink, C = on ? Object.assign({}, c.c, c.cOn) : c.c || {}, s = document.createElementNS(NS, 'svg'), faces = [];
    const map = v => { const h = long(v); if (!/^#[0-9a-f]{6}$/.test(h)) return v; if (h === '#3d2b56') return ink || h; const k = family(h); return C[k] !== undefined ? C[k] : h; };
    s.innerHTML = old;
    // A face is a pair of pink cheeks and the five shapes before them. It comes out, and the look's own face goes in.
    const cheeks = [...s.querySelectorAll('ellipse[fill="#ff7fb6"]')];
    for (let i = 0; i + 1 < cheeks.length; i += 2) {
      const a = cheeks[i], b = cheeks[i + 1], g = (e, k) => parseFloat(e.getAttribute(k)), sc = g(a, 'rx') / 2.3, cut = [b, a], mark = document.createElementNS(NS, 'g');
      for (let e = a.previousElementSibling, k = 0; e && k < 5; k++) { cut.push(e); e = e.previousElementSibling; }
      b.after(mark);
      faces.push({ mark, cx: (g(a, 'cx') + g(b, 'cx')) / 2, cy: g(a, 'cy') - 2.7 * sc, s: sc, n: (hash(old) >> 3) + i });
      cut.forEach(x => x.remove());
    }
    s.querySelectorAll('*').forEach(e => {
      if (e.tagName === 'g' && !e.hasAttribute('fill') && !e.hasAttribute('stroke')) return;
      const f = e.getAttribute('fill'), k = e.getAttribute('stroke'), w = parseFloat(e.getAttribute('stroke-width') || 0);
      if (f && f !== 'none') e.setAttribute('fill', map(f));
      if (k && k !== 'none' && k !== 'currentColor') e.setAttribute('stroke', map(k));
      const up = e.closest('g[transform*=scale]'), sc = parseFloat(((up && up.getAttribute('transform')) || '').split('scale(')[1]) || 1, x = vb[2] / sc / 48;
      if (w && c.sw) e.setAttribute('stroke-width', x > 3 ? c.sw[0] * x * (w >= 16 ? .85 : .6) : w > 8 ? c.sw[1] + c.sw[0] * 2 : w >= 4 ? c.sw[1] : w >= 2.3 ? c.sw[0] : c.sw[0] * .72);
      if (e.hasAttribute('stroke-linejoin')) { e.setAttribute('stroke-linejoin', c.join || 'miter'); e.setAttribute('stroke-linecap', c.cap || 'butt'); }
      if (e.tagName === 'rect') { e.removeAttribute('rx'); e.removeAttribute('ry'); }
    });
    // Two ink printing: the color lands a little off from the line.
    if (c.off) s.querySelectorAll('rect,polygon,circle,ellipse,path').forEach(e => {
      const f = e.getAttribute('fill'), w = C.w || '#ffffff';
      if (!f || f === 'none' || f === w || f === '#fff' || f === ink || !e.getAttribute('stroke')) return;
      const col2 = e.cloneNode(), bg = e.cloneNode();
      col2.removeAttribute('stroke'); col2.setAttribute('transform', `translate(${c.off[0]} ${c.off[1]}) ${e.getAttribute('transform') || ''}`); col2.setAttribute('style', 'mix-blend-mode:multiply');
      e.setAttribute('fill', 'none'); bg.setAttribute('fill', w); bg.removeAttribute('stroke'); e.before(bg, col2);
    });
    if (now.face && !c.pixel) faces.forEach(x => { x.mark.innerHTML = now.face(x.cx, x.cy, x.s, x.n); });
    const html = s.innerHTML;
    if (c.pixel) boil(html, vb, on, nums(col), faces, key, now);
    return html;
  }
  // Pixel looks: each icon gets drawn big, then boiled down to a small grid with one flat color a square.
  function boil(html, vb, on, rgb, faces, key, mine) {
    const c = mine.cfg, N = c.pixel, K = 8, M = N * K, ink = on ? c.inkOn : c.ink, li = on ? [1, 3, 5].map(i => parseInt(ink.slice(i, i + 2), 16)) : null, col = `rgb(${rgb})`, im = new Image();
    wait.set(key, new Set());
    im.onload = () => {
      if (now !== mine) return;
      const a = document.createElement('canvas'), o = document.createElement('canvas'); a.width = a.height = M; o.width = o.height = N;
      const x = a.getContext('2d', { willReadFrequently: true }), y = o.getContext('2d');
      x.drawImage(im, 0, 0, M, M);
      const d = x.getImageData(0, 0, M, M).data;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const cnt = {}; let op = 0, dk = 0, dkc = null;
        for (let q = 0; q < K * K; q++) {
          const p = ((j * K + (q / K | 0)) * M + i * K + q % K) * 4;
          if (d[p + 3] < 128) continue;
          op++;
          const k = (d[p] >> 4) * 256 + (d[p + 1] >> 4) * 16 + (d[p + 2] >> 4);
          (cnt[k] = cnt[k] || [0, d[p], d[p + 1], d[p + 2]])[0]++;
          if (li ? Math.abs(d[p] - li[0]) + Math.abs(d[p + 1] - li[1]) + Math.abs(d[p + 2] - li[2]) < 45 : lum([d[p], d[p + 1], d[p + 2]]) < 110) { dk++; dkc = [d[p], d[p + 1], d[p + 2]]; }
        }
        if (dk >= K * K * .3 && dkc) y.fillStyle = `rgb(${dkc})`;
        else if (op >= K * K * .5) { const b = Object.values(cnt).sort((p, q) => q[0] - p[0])[0]; y.fillStyle = `rgb(${b[1]},${b[2]},${b[3]})`; }
        else continue;
        y.fillRect(i, j, 1, 1);
      }
      if (mine.pxface) { const px = (a, b, f, w, h) => { y.fillStyle = f; y.fillRect(Math.round(a), Math.round(b), w || 1, h || 1); }, u = N / vb[2]; faces.forEach(f => mine.pxface(px, (f.cx - vb[0]) * u, (f.cy - vb[1]) * u, f.s * u * 2, f.n, ink)); }
      const out = `<image x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" style="image-rendering:pixelated" href="${o.toDataURL()}"/>`, w = wait.get(key);
      done.set(key, out); wait.delete(key);
      if (w) w.forEach(s => { const m = memo.get(s); if (m && m.key === key && m.first === s.firstChild) put(s, out, m.old, key); });
      seen.takeRecords();
    };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="${NS}" viewBox="${vb.join(' ')}" width="${M}" height="${M}" color="${col}">${html.replace(/currentColor/g, col)}</svg>`);
  }
  function put(s, html, old, key) { s.innerHTML = html; s.style.overflow = 'visible'; memo.set(s, { old, key, first: s.firstChild }); }
  // Measures every icon first and writes them after, so the page lays itself out once.
  function draw(list) {
    const c = now && now.cfg, jobs = [];
    if (!c) return;
    for (const s of list) {
      if (!s.isConnected || s.classList.contains('ink') || s.closest('#edstage,.art,#skindefs')) continue;
      const vb = (s.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
      if (vb.length !== 4 || vb[2] !== vb[3]) continue;
      const m = memo.get(s), old = m && m.first === s.firstChild ? m.old : s.innerHTML;
      let w = s.getBoundingClientRect().width;
      const cs = !w || c.inkOn || c.pixel ? getComputedStyle(s) : null;
      if (!w) w = parseFloat(cs.width) || 24;
      jobs.push([s, old, vb, w >= 20, cs ? cs.color : '']);
    }
    for (const [s, old, vb, big, col] of jobs) {
      if (c.pixel && /^rgba\(.*, 0\)$/.test(col)) { put(s, '', old, 'none|' + old); continue; }   // an unchecked box hides its check by making it see-through
      const on = !!c.inkOn && lum(nums(col)) > 165, key = (big ? 'b' : 's') + (on ? 'l' : 'd') + (c.pixel ? col : '') + '|' + old, m = memo.get(s);
      if (m && m.key === key && m.first === s.firstChild) continue;
      let out = done.get(key);
      if (out === undefined) { out = redraw(old, vb, big, on, col, key); done.set(key, out); }
      if (out === null) continue;
      put(s, out, old, key);
      if (wait.has(key)) wait.get(key).add(s);
    }
  }
  // The big percent gets a box of its own on the fan pages (hcs), with one for each digit inside it (hc).
  function digits() {
    document.querySelectorAll('.pct-big').forEach(el => [...el.childNodes].forEach(x => {
      if (x.nodeType !== 3 || !x.data.trim()) return;
      const f = document.createElement('span'); f.className = 'hcs';
      [...x.data.trim()].forEach(ch => { const s = document.createElement('span'); s.className = 'hc' + (ch === '%' ? ' p' : ch === '.' ? ' d' : ''); s.textContent = ch; f.append(s); });
      x.replaceWith(f);
    }));
  }
  const gather = (n, to) => { if (n.localName === 'svg') to.add(n); else n.querySelectorAll('svg').forEach(s => to.add(s)); };
  const seen = new MutationObserver(list => {
    if (!now) return;
    const to = new Set();
    for (const m of list) {
      if (m.type === 'attributes') { gather(m.target, to); continue; }
      m.addedNodes.forEach(n => { if (n.nodeType === 1) gather(n, to); });
    }
    if (to.size) draw(to);
    if (now.cfg.count) digits();
    seen.takeRecords();
  });

  /* ---- putting a look on ---- */
  const css = document.createElement('style'), base = document.createElement('style');
  css.id = 'skincss'; css.media = 'screen';
  base.id = 'skinbase';
  base.textContent = `.skins{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px;margin:8px 0 4px}.skins.ic{grid-template-columns:repeat(auto-fill,minmax(86px,1fr))}.skins button{display:flex;flex-direction:column;min-width:0;padding:0;font:inherit;font-size:13px;font-weight:600;line-height:1.2;color:var(--ink);text-align:center;background:#fff;border:2px solid var(--ink);border-radius:10px;overflow:hidden;cursor:pointer}.skins button span{display:grid;place-items:center;flex:1;width:100%;padding:5px 4px 6px}.skins button.on{background:var(--yellow);box-shadow:0 0 0 2px var(--ink)}.skins i{display:block;width:100%;aspect-ratio:132/80;background:url(${DIR}${PICKS[0]}) 0 0/${LOOKS.length * 100}% 100% no-repeat;border-bottom:2px solid var(--ink)}.skins.wy i{background:url(${DIR}${PICKS[2]}) 0 0/${MOST * 100}% ${(LOOKS.length - 1) * 100}% no-repeat}.skins.ic i{width:48px;height:48px;aspect-ratio:auto;margin:7px auto 0;border:0;background:url(${DIR}${PICKS[1]}) 0 0/${(SETS.length + 2) * 48}px 48px no-repeat}
#skinpal{--z:1;position:fixed;z-index:30;right:0;bottom:2px;width:calc(90px*var(--z));height:calc(206px*var(--z));margin:0;padding:0;background:none!important;border:0!important;outline:0;box-shadow:none!important;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}#skinpal img{position:absolute;right:0;bottom:0;width:calc(112px*var(--z));max-width:none;height:100%;image-rendering:pixelated;pointer-events:none;-webkit-user-drag:none}#skinpal:focus-visible{outline:2px dashed #ff5fb4}
#skinpal::after{content:"";position:absolute;inset:-6px -4px 0;pointer-events:none;opacity:0;background:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 64" shape-rendering="crispEdges"><path d="M5 6h1v3h3v1H6v3H5v-3H2V9h3zM24 14h1v3h3v1h-3v3h-1v-3h-3v-1h3zM3 30h1v2h2v1H4v2H3v-2H1v-1h2zM22 38h1v3h3v1h-3v3h-1v-3h-3v-1h3zM8 50h1v2h2v1H9v2H8v-2H6v-1h2z" fill="#fff"/><path d="M14 3h1v2h2v1h-2v2h-1V6h-2V5h2zM12 24h1v3h3v1h-3v3h-1v-3H9v-1h3zM25 28h1v2h2v1h-2v2h-1v-2h-2v-1h2zM16 55h1v2h2v1h-2v2h-1v-2h-2v-1h2z" fill="#ff8fd0"/><path d="M18 10h1v2h2v1h-2v2h-1v-2h-2v-1h2zM4 42h1v3h3v1H5v3H4v-3H1v-1h3zM16 34h1v2h2v1h-2v2h-1v-2h-2v-1h2z" fill="#fff27a"/></svg>')}") 0 0/100% 100% no-repeat}
#skinpal.pop img{animation:palpop .34s steps(5) both}#skinpal.pop::after{animation:palstar .5s steps(5) both}@keyframes palpop{0%{transform:scale(1.12,.86);transform-origin:50% 100%}45%{transform:scale(.95,1.05);transform-origin:50% 100%}100%{transform:none;transform-origin:50% 100%}}@keyframes palstar{0%{opacity:1;transform:scale(.7)}70%{opacity:1}100%{opacity:0;transform:scale(1.16)}}
@media (prefers-reduced-motion:reduce){#skinpal.pop img,#skinpal.pop::after{animation:none}}@media (max-width:1099px),(max-height:559px){#skinpal{display:none}}@media print{#skinpal{display:none}}`;
  document.head.append(base, css);
  const ready = f => (document.body ? f() : document.addEventListener('DOMContentLoaded', f, { once: true }));
  function off() {
    seen.disconnect();
    document.querySelectorAll('svg').forEach(s => { const m = memo.get(s); if (!m) return; if (m.first === s.firstChild) s.innerHTML = m.old; s.style.overflow = ''; memo.delete(s); });
    document.querySelectorAll('.pct-big').forEach(el => { const h = el.querySelector('.hcs'); if (h) { h.replaceWith(h.textContent); el.normalize(); } });
    const d = document.getElementById('skindefs'); if (d) d.remove();
    done.clear(); wait.clear(); now = null;
  }
  function wear() {
    const l = lookOf(S.pick), D = (l && S.data[dataKey(S.pick)]) || null, s = setOf(S.pick), I = (s && S.icons[setKey(S.pick, s)]) || null;
    off();
    css.textContent = D ? D.css : '';
    if (D) root.dataset.skin = l[0]; else delete root.dataset.skin;
    S.bar = D ? D.bar : '';
    if (D || I) {
      now = { cfg: D ? D.cfg : { keep: true, tile: ['#8fd6ff', '#ffe55c'] }, face: D && D.face, pxface: D && D.pxface, set: I };
      const mine = now;
      ready(() => {
        if (now !== mine) return;
        if (now.cfg.defs) { const d = document.createElementNS(NS, 'svg'); d.id = 'skindefs'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = 'position:absolute;width:0;height:0'; d.innerHTML = now.cfg.defs; document.body.append(d); }
        draw(document.querySelectorAll('svg'));
        if (now.cfg.count) digits();
        seen.takeRecords();
      });
      const w = { childList: true, subtree: true };
      if (now.cfg.inkOn) Object.assign(w, { attributes: true, attributeFilter: ['class', 'disabled'] });
      seen.observe(root, w);
    }
    ready(() => pal(D));
    if (D && document.fonts) document.fonts.ready.then(() => { if (S.data[dataKey(S.pick)] === D) dispatchEvent(new Event('resize')); });
  }
  // Someone to keep you company in the corner. Tap him and he changes outfits.
  function pal(D) {
    let el = document.getElementById('skinpal');
    if (!D || !D.pal) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('button'); el.id = 'skinpal'; el.type = 'button';
      el.title = 'Tap him and he changes outfits. This device remembers which one he has on.';
      el.setAttribute('aria-label', 'Change his outfit');
      el.append(new Image());
      el.firstChild.alt = '';
      el.addEventListener('click', e => { e.stopPropagation(); S.pick.fit = S.pick.fit ? 0 : 1; save(); el.firstChild.src = S.data[dataKey(S.pick)].pal[S.pick.fit]; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); });
      document.body.append(el);
    }
    el.firstChild.src = D.pal[S.pick.fit];
  }

  /* ---- picking ---- */
  let turn = 0;
  const load = fs => Promise.all(fs.map(f => new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + f; s.onload = () => { s.remove(); ok(); }; s.onerror = () => { s.remove(); no(); }; document.head.append(s); })));
  function change(p, keep) {
    const t = ++turn;
    return load(files(p)).then(() => { if (t !== turn) return true; S.pick = p; if (keep) save(); wear(); S.on.forEach(f => f()); return true; }, () => false);
  }
  S.set = o => change(Object.assign({}, S.pick, o), true);
  S.way = n => S.set({ way: Object.assign({}, S.pick.way, { [S.pick.look]: n }) });
  addEventListener('storage', e => { if (e.key === KEY) change(read(), false); });
  // The lists in Settings: looks, icons, and the picked look's color ways. Each app puts them in a group of its own.
  S.html = () => {
    const p = S.pick, esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const one = (k, id, name, tip, at) => `<button type="button" data-a="skin-${k}" data-v="${id}" class="${p[k] === id ? 'on' : ''}" aria-pressed="${p[k] === id}" title="${esc(tip + (p[k] === id ? ' It is on now.' : ''))}"><i style="background-position:${at}"></i><span>${esc(name)}</span></button>`;
    const looks = LOOKS.map(([id, name], i) => one('look', id, name, id ? `Use the ${name} look for ThumbThumb and the tracker on this device. Everything stays where it is.` : 'Go back to the look both apps started with, in the colors and background you picked.', `${i * 100 / (LOOKS.length - 1)}% 0`)).join('');
    const pets = [['', 'Match the look', 'Let the look you picked choose the icons.'], ['none', 'No characters', 'Use the simple icons, with nobody holding them.']].concat(SETS.map(([id, name, say]) => [id, name, `Draw the icons with ${say}, whatever look is on.`])).map(([id, name, tip], i) => one('icons', id, name, tip, `-${i * 48}px 0`)).join('');
    const mine = lookOf(p), row = LOOKS.indexOf(mine) - 1, now = wayOf(p);
    const ways = mine ? mine[5].map(([name], n) => `<button type="button" data-a="skin-way" data-v="${n}" class="${n === now ? 'on' : ''}" aria-pressed="${n === now}" title="${esc(`${name}: ${n ? `the ${mine[1]} look in other colors` : `the colors the ${mine[1]} look came with`}. Everything stays where it is.${n === now ? ' It is on now.' : ''}`)}"><i style="background-position:${n * 100 / (MOST - 1)}% ${row * 100 / (LOOKS.length - 2)}%"></i><span>${esc(name)}</span></button>`).join('') : '';
    return [`<div class="skins" role="group" aria-label="Look">${looks}</div>`, `<div class="skins ic" role="group" aria-label="Icons">${pets}</div>`, ways && `<div class="skins wy" role="group" aria-label="Color way">${ways}</div>`];
  };
  S.counts = () => LOOKS.map(l => [l[0], l[5].length]);   // for the tests and draw/picks.mjs
  S.name = () => (lookOf(S.pick) || LOOKS[0])[1];
  S.start = wear;
  files(S.pick).forEach(f => document.write(`<script src="${DIR}${f}"><\/script>`));
  document.write('<script>SKIN.start()<\/script>');
})();
