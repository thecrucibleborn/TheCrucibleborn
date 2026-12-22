async function (b64) {
  // Reads every bit of text on the screen: is there enough contrast behind it, and does it still fit its box?
  const im = new Image(); im.src = 'data:image/png;base64,' + b64; await im.decode(); const k = im.width / innerWidth, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }, L = p => .2126 * lin(p[0]) + .7152 * lin(p[1]) + .0722 * lin(p[2]), cr = (a, b) => { const p = L(a), q = L(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); }, nums = s => { const m = (s.match(/[\d.]+/g) || []).map(Number); return /^color\(/.test(s) ? m.slice(0, 3).map(v => v * 255) : m; };
  const out = new Map(), w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  const say = (t, e, txt) => { const id = e.closest('[class]'); const key = t + (id ? '.' + [...id.classList].join('.') : e.tagName); if (!out.has(key)) out.set(key, [t, key.slice(t.length), txt.slice(0, 34), 1]); else out.get(key)[3]++; };
  while ((n = w.nextNode())) {
    const txt = n.data.trim(), e = n.parentElement; if (!txt || !e || e.closest('script,style,noscript,option,#toast,.holdtip,svg')) continue;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity < .3) continue;
    const g = document.createRange(); g.selectNodeContents(n); const rs = [...g.getClientRects()].filter(r => r.width > 3 && r.height > 5); if (!rs.length) continue;
    const r = rs[0]; if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) continue;
    // A shut section keeps its words on the page with no room for them, so what cuts them off counts.
    let shut = false; for (let a = e; a && a !== document.body && !shut; a = a.parentElement) if (getComputedStyle(a).overflowY !== 'visible') { const q = a.getBoundingClientRect(); shut = r.top < q.top - 2 || r.bottom > q.bottom + 2; } if (shut) continue;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2, mine = (u, v) => { const h = document.elementFromPoint(u, v); return h && (h === e || e.contains(h) || h.contains(e)); }; if (!mine(cx, cy) || !mine(r.left + 2, r.top + 2) || !mine(r.right - 2, r.bottom - 2)) continue;
    const X = Math.floor(r.left * k), Y = Math.floor(r.top * k), W = Math.max(1, Math.floor(r.width * k)), H = Math.max(1, Math.floor(r.height * k)), d = x.getImageData(X, Y, W, H).data, m = new Map();
    for (let i = 0; i < d.length; i += 4) { const q = (d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4), a = m.get(q); if (a) a[0]++; else m.set(q, [1, d[i], d[i + 1], d[i + 2]]); }
    const col = nums(cs.color).slice(0, 3), bgs = [...m.values()].sort((a, b) => b[0] - a[0]).filter(v => Math.abs(v[1] - col[0]) + Math.abs(v[2] - col[1]) + Math.abs(v[3] - col[2]) > 60), bg = bgs[0];
    if (!bg) say('NO CONTRAST ', e, txt); else { const v = cr(col, bg.slice(1)); if (v < 3 && !e.closest(':disabled,[aria-disabled=true]')) say(`LOW ${v.toFixed(1)} `, e, txt + ` [${col.map(Math.round)}|${bg.slice(1)}]`); }
    const box = e; if ((cs.overflow !== 'visible' || cs.textOverflow === 'ellipsis') && box.scrollWidth > box.clientWidth + 2 && cs.display !== 'inline') say('CUT ', e, txt);
  }
  document.querySelectorAll('button,a,input,select,.tile').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).position !== 'absolute' && r.top < innerHeight && r.bottom > 0 && !e.closest('[hidden]')) say('OFF ', e, (e.textContent || '').trim()); });
  return [...out.values()].map(v => v[0] + v[1] + '  "' + v[2] + '"' + (v[3] > 1 ? ' x' + v[3] : ''));
}
