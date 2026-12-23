// Builds dist/looks/: one file for each look, two for each icon set (its own colors, and the two inks of the zine),
// and the small pictures Settings shows. build.mjs in the folder above runs it and puts skin.js in both apps.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { LOOKS, SETS } from './list.mjs'; import { png } from './kit.mjs'; import { WAYS, PAIRS, recolor, inks } from './ways.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
export async function buildLooks(out) {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const names = [], put = (name, data) => { fs.writeFileSync(path.join(out, name), data); const f = `${name}?v=${crypto.createHash('sha1').update(data).digest('hex').slice(0, 8)}`; names.push(f); return f; };
  // A picture used more than once in a look goes in one variable, so the file holds it once.
  const once = css => { const n = {}; (css.match(/url\(data:image[^)]+\)/g) || []).forEach(u => { n[u] = (n[u] || 0) + 1; }); let k = 0, vars = ''; for (const u in n) if (n[u] > 1 && u.length > 400) { vars += `--sk${k}:${u};`; css = css.split(u).join(`var(--sk${k++})`); } return (vars ? `:root{${vars}}` : '') + css.replace(/\n/g, ''); };
  const looks = [], url = n => png(n).slice(4, -1);
  const pack = (key, L) => { const { pxface, ...cfg } = L.cfg; return put(`${key}.js`, `SKIN.data[${JSON.stringify(key)}]={bar:${JSON.stringify(L.bar)},css:${JSON.stringify(once(L.css))},cfg:${JSON.stringify(cfg)}` + (L.face ? `,face:${L.face.toString()}` : '') + (pxface ? `,pxface:function(px,cx,cy,s,n,ink){${pxface}}` : '') + (L.pal ? `,pal:${JSON.stringify(L.pal.map(url))}` : '') + '};\n'); };
  // Each look, and the same look in its other color ways (ways.mjs): a.js, a-2.js and a-3.js.
  for (const [id, name, set] of LOOKS) {
    if (!id) { looks.push(['', name, '', '', 0, []]); continue; }
    const M = await import(`./${id}.mjs`), L = M.default, ways = [[(WAYS[id] || { first: PAIRS[0][0] }).first, pack(id, L)]];
    if (L.two) for (const [k, [n, pair]] of PAIRS.entries()) { if (pair) ways.push([n, pack(`${id}-${k + 1}`, M.make(pair))]); }
    else for (const [k, w] of WAYS[id].more.entries()) ways.push([w.name, pack(`${id}-${k + 2}`, await recolor(w.base ? M.make(w.base) : L, k + 2, w))]);
    looks.push([id, name, set, ways[0][1], L.two ? 1 : 0, ways]);
  }
  const icons = (id, two) => put(`icons-${id}${two ? '-2' : ''}.js`, `SKIN.icons[${JSON.stringify(id + (two ? '-b' : ''))}]=${fs.readFileSync(path.join(here, `icons/${id}${two ? '_b' : ''}.json`), 'utf8')};\n`);
  // RISA prints in two inks, so each of its color ways needs the icons in its own pair.
  const inked = async (id, k, pair) => put(`icons-${id}-2${k}.js`, `SKIN.icons[${JSON.stringify(`${id}-b${k}`)}]=${JSON.stringify(await inks(JSON.parse(fs.readFileSync(path.join(here, `icons/${id}_b.json`), 'utf8')), pair))};\n`);
  const sets = [];
  for (const [id, name, say] of SETS) sets.push([id, name, say, icons(id, false), [icons(id, true), await inked(id, 2, PAIRS[1][1]), await inked(id, 3, PAIRS[2][1])]]);
  const picks = ['pick-looks.jpg', 'pick-icons.png', 'pick-ways.jpg'].map(f => put(f, fs.readFileSync(path.join(here, 'img', f))));
  put('LICENSES.txt', fs.readFileSync(path.join(here, 'fonts/LICENSES.txt')));
  const js = fs.readFileSync(path.join(here, 'skin.js'), 'utf8').replace('__LOOKS__', () => JSON.stringify(looks)).replace('__SETS__', () => JSON.stringify(sets)).replace('__PICKS__', () => JSON.stringify(picks));
  return { js, names, picks };
}
