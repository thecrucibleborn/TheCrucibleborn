async function (b64) {
  // How much of each icon you can see: the share of its box that stands out from what's behind it.
  const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const k = im.width / innerWidth, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = p => .2126 * lin(p[0]) + .7152 * lin(p[1]) + .0722 * lin(p[2]), cr = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  return [...document.querySelectorAll('svg')].filter(s => !s.parentElement.closest('svg')).map((s, n) => {
    const r = s.getBoundingClientRect(); if (r.width < 9 || r.width > 80 || r.height < 9 || r.left < 3 || r.top < 3 || r.right > innerWidth - 3 || r.bottom > innerHeight - 3) return null;
    const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (!h || !(s.contains(h) || h.contains(s))) return null;
    const X = Math.round(r.left * k), Y = Math.round(r.top * k), W = Math.round(r.width * k), H = Math.round(r.height * k), d = x.getImageData(X, Y, W, H).data, e = x.getImageData(X - 3, Y - 3, W + 6, H + 6).data, m = new Map();
    for (let j = 0; j < H + 6; j++) for (let i = 0; i < W + 6; i++) if (i < 2 || j < 2 || i > W + 3 || j > H + 3) { const p = (j * (W + 6) + i) * 4, q = (e[p] >> 3) + ',' + (e[p + 1] >> 3) + ',' + (e[p + 2] >> 3), a = m.get(q); if (a) a[0]++; else m.set(q, [1, e[p], e[p + 1], e[p + 2]]); }
    const bg = L([...m.values()].sort((a, b) => b[0] - a[0])[0].slice(1)); let on = 0; for (let i = 0; i < d.length; i += 4) if (cr(L([d[i], d[i + 1], d[i + 2]]), bg) > 1.35) on++;
    const b = s.closest('button,a,label,li,[class]') || s.parentElement; return [n, on / (W * H), (b.dataset && (b.dataset.a || b.dataset.v) ? '[' + [b.dataset.a, b.dataset.v].filter(Boolean).join(' ') + ']' : '.' + (b.getAttribute('class') || b.tagName)) + (b.disabled ? ' off' : '') + '  "' + (b.textContent || '').trim().slice(0, 26) + '"', Math.round(r.left) + ',' + Math.round(r.top)];
  }).filter(Boolean);
}
