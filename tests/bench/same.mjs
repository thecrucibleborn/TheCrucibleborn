// Shows whether a change moved or recolored anything. It reads every element on a screen (what it is, its words and all of its
// computed style) in two builds, and lists what's different. Good for work that nobody should be able to see.
//   1. Build the one that's live into a folder of its own and serve it on 8767, and serve dist/ on 8765.
//   2. SITE=http://localhost:8767/ DIST=/a/folder/ node same.mjs save /tmp/was plain,card o,g3     and the same for the new one, without SITE and DIST
//   3. node same.mjs diff /tmp/was /tmp/now
// The screens are the ones in screens.mjs, and the looks are the names live.mjs takes. Leave the screens out for all of them.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
// The address, the names pictures get while a page is open, and how the code is indented don't count. A margin is read as it's
// written, because Chrome gives one that says auto a different size from one reading to the next.
const tidy = x => x.replace(/blob:[^")\s]+/g, 'blob').replace(/localhost:\d+/g, '').replace(/\s+/g, ' ').trim();
const [, , what, a, b, c] = process.argv, md5 = s => crypto.createHash('md5').update(s).digest('hex');
if (what === 'save') {
  process.env.FIXED = '1';
  const { S, still, wear } = await import('./screens.mjs'), { browser } = await import('./harness.mjs'); fs.mkdirSync(a, { recursive: true });
  const names = (b && b !== 'all' ? b.split(',') : Object.keys(S)).filter(n => S[n]), looks = (c || 'o,g3').split(','); let next = 0;
  const read = () => {
    const skip = new Set(['SCRIPT', 'STYLE', 'LINK', 'META', 'TITLE', 'NOSCRIPT']), out = [], where = e => { const p = []; for (; e && e !== document.documentElement; e = e.parentElement) p.unshift((e.id ? '#' + e.id : e.localName + '.' + [...e.classList].join('.')) + ':' + [...(e.parentElement || e).children].indexOf(e)); return p.slice(-5).join(' > '); };
    const css = (e, ps) => { const s = getComputedStyle(e, ps), m = ps ? null : e.computedStyleMap(); if (ps && s.content === 'none') return ''; return [...s].sort().map(k => k + ':' + (m && k.startsWith('margin') ? m.get(k) : s.getPropertyValue(k))).join(';'); };
    for (const e of document.querySelectorAll('html, body, body *')) { if (skip.has(e.tagName)) continue; if (e.closest('svg') && e.localName !== 'svg') continue;
      out.push([where(e), e.localName + ' ' + [...e.attributes].filter(x => !/^(src|href)$/.test(x.name) || !x.value.startsWith('blob:')).map(x => x.name + '=' + x.value).sort().join(' '), e.localName === 'svg' ? e.innerHTML : [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('|') + ('value' in e ? e.value : ''), css(e), css(e, '::before'), css(e, '::after')]); }
    return out;
  };
  await Promise.all([0, 1].map(async () => { while (next < names.length) { const n = names[next++]; let p; try { p = await S[n](); await still(p); for (const l of looks) { await wear(p, l); await p.waitForTimeout(250); const rows = await p.evaluate(read); fs.writeFileSync(path.join(a, `${n}.${l}.json`), JSON.stringify(rows.map(r => [r[0], tidy(r[1]), tidy(r[2]), ...r.slice(3).map(x => md5(tidy(x)))]))); if (process.env.FULL) fs.writeFileSync(path.join(a, `${n}.${l}.full.json`), JSON.stringify(rows)); fs.writeFileSync(path.join(a, `${n}.${l}.png`), await p.screenshot()); } console.log('read', n); } catch (e) { console.log('FAILED', n, e.message.split('\n')[0]); } if (p) await p.context().close(); } }));
  await browser.close(); process.exit(0);
}
let bad = 0; const files = fs.readdirSync(b).filter(f => f.endsWith('.json') && !f.endsWith('.full.json')).sort();
for (const f of files) {
  if (!fs.existsSync(path.join(a, f))) { console.log(f, 'is only in', b); bad++; continue; }
  const A = JSON.parse(fs.readFileSync(path.join(a, f))), B = JSON.parse(fs.readFileSync(path.join(b, f))), out = [], pic = ['png'].map(x => f.replace('json', x)).map(x => fs.readFileSync(path.join(a, x)).equals(fs.readFileSync(path.join(b, x))))[0];
  if (A.length !== B.length) out.push(`${A.length} things, now ${B.length}`);
  for (let i = 0; i < Math.min(A.length, B.length); i++) for (const [k, say] of [[0, 'place'], [1, 'attributes'], [2, 'words or drawing'], [3, 'style'], [4, 'style before'], [5, 'style after']]) if (A[i][k] !== B[i][k]) out.push(`${say}: ${B[i][0]}${k < 3 ? `\n      was ${A[i][k].slice(0, 200)}\n      now ${B[i][k].slice(0, 200)}` : ''}`);
  if (out.length || !pic) { bad++; console.log(`${f} (${B.length} things)${pic ? '' : ', and the picture is different'}\n   ${out.slice(0, 12).join('\n   ')}${out.length > 12 ? `\n   and ${out.length - 12} more` : ''}`); }
}
console.log(bad ? `${bad} of ${files.length} screens changed` : `all ${files.length} screens are the same`); process.exit(bad ? 1 : 0);
