// Builds dist/looks/: one file for each look, two for each icon set (its own colors, and the two inks of the zine),
// and the small pictures Settings shows. build.mjs in the folder above runs it and puts skin.js in both apps.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
import { LOOKS, SETS } from './list.mjs'; import { png } from './kit.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
export async function buildLooks(out) {
  fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const names = [], put = (name, data) => { fs.writeFileSync(path.join(out, name), data); const f = `${name}?v=${crypto.createHash('sha1').update(data).digest('hex').slice(0, 8)}`; names.push(f); return f; };
  // A picture used more than once in a look goes in one variable, so the file holds it once.
  const once = css => { const n = {}; (css.match(/url\(data:image[^)]+\)/g) || []).forEach(u => { n[u] = (n[u] || 0) + 1; }); let k = 0, vars = ''; for (const u in n) if (n[u] > 1 && u.length > 400) { vars += `--sk${k}:${u};`; css = css.split(u).join(`var(--sk${k++})`); } return (vars ? `:root{${vars}}` : '') + css.replace(/\n/g, ''); };
  const looks = [];
  for (const [id, name, set] of LOOKS) {
    if (!id) { looks.push(['', name, '', '', 0]); continue; }
    const L = (await import(`./${id}.mjs`)).default, { pxface, ...cfg } = L.cfg;
    const url = n => png(n).slice(4, -1);
    const code = `SKIN.data[${JSON.stringify(id)}]={bar:${JSON.stringify(L.bar)},css:${JSON.stringify(once(L.css))},cfg:${JSON.stringify(cfg)}` + (L.face ? `,face:${L.face.toString()}` : '') + (pxface ? `,pxface:function(px,cx,cy,s,n,ink){${pxface}}` : '') + (L.pal ? `,pal:${JSON.stringify(L.pal.map(url))}` : '') + '};\n';
    looks.push([id, name, set, put(`${id}.js`, code), L.two ? 1 : 0]);
  }
  const icons = (id, two) => put(`icons-${id}${two ? '-2' : ''}.js`, `SKIN.icons[${JSON.stringify(id + (two ? '-b' : ''))}]=${fs.readFileSync(path.join(here, `icons/${id}${two ? '_b' : ''}.json`), 'utf8')};\n`);
  const sets = SETS.map(([id, name, say]) => [id, name, say, icons(id, false), icons(id, true)]);
  const picks = ['pick-looks.jpg', 'pick-icons.png'].map(f => put(f, fs.readFileSync(path.join(here, 'img', f))));
  put('LICENSES.txt', fs.readFileSync(path.join(here, 'fonts/LICENSES.txt')));
  const js = fs.readFileSync(path.join(here, 'skin.js'), 'utf8').replace('__LOOKS__', () => JSON.stringify(looks)).replace('__SETS__', () => JSON.stringify(sets)).replace('__PICKS__', () => JSON.stringify(picks));
  return { js, names, picks };
}
