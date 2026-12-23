// Builds dist/: index.html with the font embedded, plus home-screen icons and the manifest.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { buildLooks } from './looks/build.mjs';
const require = createRequire('/opt/npm-tools/node_modules/');
const sharp = require('sharp');

const root = path.dirname(new URL(import.meta.url).pathname);
const dist = path.resolve(root, process.env.DIST || 'dist');   // DIST=folder builds a copy to try things in while the tests use dist/
fs.mkdirSync(dist, { recursive: true });

const fontPath = [path.join(root, 'fonts/fredoka-latin-wght-normal.woff2'), '/home/claude/fontdl/package/files/fredoka-latin-wght-normal.woff2'].find(f => fs.existsSync(f));
const font = fs.readFileSync(fontPath).toString('base64');
const html = fs.readFileSync(path.join(root, 'src/app.html'), 'utf8').replace('__FONT__', font);
// The looks and icon sets go in dist/looks/, next to both apps, and skin.js goes in each app's page.
const looks = await buildLooks(path.join(dist, 'looks'));
const skin = h => { if (h.split('__SKIN__').length !== 2) throw new Error('__SKIN__ should show up once'); return h.replace('__SKIN__', () => looks.js); };
// shared/both.js goes in both pages too: page names, page sizes, and switching between the two Home Screen apps.
const bothJs = fs.readFileSync(path.join(root, 'shared/both.js'), 'utf8');
const both = h => { if (h.split('__BOTH__').length !== 2) throw new Error('__BOTH__ should show up once'); return h.replace('__BOTH__', () => bothJs); };
// index.html gets written further down, once the icons are drawn, since its ThumbThumb button carries ThumbThumb's icon.
// ThumbThumb, the pacing board, builds into dist/thumbthumb/ and goes in thumbthumb/ on main.
const ttDist = path.join(dist, 'thumbthumb');
fs.mkdirSync(ttDist, { recursive: true });
// It also carries the lettering fonts for words on the pages (all under the SIL Open Font License, in fonts/).
let ttHtml = fs.readFileSync(path.join(root, 'thumbthumb/app.html'), 'utf8');
for (const [k, f] of [['__FONT_CN__', 'comic-neue-latin-700-normal.woff2'], ['__FONT_CNI__', 'comic-neue-latin-700-italic.woff2'], ['__FONT_AD__', 'architects-daughter-latin-400-normal.woff2'], ['__FONT_GH__', 'gochi-hand-latin-400-normal.woff2']]) ttHtml = ttHtml.replace(k, fs.readFileSync(path.join(root, 'fonts', f)).toString('base64'));
// Its index.html also waits for the icons, for the tracker's icon on its Tracker button.
// It used to be Thumby, at thumby/. That address now forwards to the new one (with the issue in the link) and clears
// the old offline copy, so a bookmark or a home-screen icon still works.
const oldDist = path.join(dist, 'thumby');
fs.mkdirSync(oldDist, { recursive: true });
fs.writeFileSync(path.join(oldDist, 'index.html'), `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>ThumbThumb</title>
<script>
(function () {
  var done = false, go = function () { if (done) return; done = true; location.replace('../thumbthumb/' + location.hash); };
  setTimeout(go, 1500);
  var jobs = [];
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
      return Promise.all(rs.filter(function (r) { return /\\/thumby\\/$/.test(r.scope); }).map(function (r) { return r.unregister(); }));
    }));
    if (window.caches && caches.keys) jobs.push(caches.keys().then(function (ks) {
      return Promise.all(ks.filter(function (k) { return k.indexOf('cb-thumby-') === 0; }).map(function (k) { return caches.delete(k); }));
    }));
  } catch (e) {}
  Promise.all(jobs).then(go, go);
})();
</script>
</head>
<body style="font-family:system-ui,sans-serif;padding:24px;color:#3d2b56;background:#fffbea">
<p>Thumby is called ThumbThumb now, and it has a new address.</p>
<p><a href="../thumbthumb/">Open ThumbThumb</a></p>
</body>
</html>
`);
fs.writeFileSync(path.join(oldDist, 'sw.js'), `// Thumby moved to thumbthumb/. This takes the old offline copy away.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cb-thumby-')).map(k => caches.delete(k)))).then(() => self.registration.unregister()));
});
`);

// ---- icon art (same ink bottle mascot as the app) ----
const INK = '#3d2b56';
const f2 = n => Math.round(n * 100) / 100;
const sw = w => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const SW = sw(2.6);
function face(cx, cy, s = 1) {
  const e = 4 * s, r = f2(1.75 * s), hl = f2(.6 * s);
  return `<circle cx="${f2(cx - e)}" cy="${cy}" r="${r}" fill="${INK}"/><circle cx="${f2(cx + e)}" cy="${cy}" r="${r}" fill="${INK}"/>` +
    `<circle cx="${f2(cx - e - .55 * s)}" cy="${f2(cy - .6 * s)}" r="${hl}" fill="#fff"/><circle cx="${f2(cx + e - .55 * s)}" cy="${f2(cy - .6 * s)}" r="${hl}" fill="#fff"/>` +
    `<path d="M${f2(cx - 1.9 * s)} ${f2(cy + 2.3 * s)} Q${cx} ${f2(cy + 4.3 * s)} ${f2(cx + 1.9 * s)} ${f2(cy + 2.3 * s)}" fill="none" ${sw(f2(1.6 * s))}/>` +
    `<ellipse cx="${f2(cx - 7.2 * s)}" cy="${f2(cy + 2.7 * s)}" rx="${f2(2.3 * s)}" ry="${f2(1.45 * s)}" fill="#ff7fb6" opacity=".55"/>` +
    `<ellipse cx="${f2(cx + 7.2 * s)}" cy="${f2(cy + 2.7 * s)}" rx="${f2(2.3 * s)}" ry="${f2(1.45 * s)}" fill="#ff7fb6" opacity=".55"/>`;
}
function starPts(cx, cy, R, r) {
  const p = [];
  for (let k = 0; k < 10; k++) { const a = (-90 + k * 36) * Math.PI / 180, d = k % 2 ? r : R; p.push(f2(cx + d * Math.cos(a)) + ',' + f2(cy + d * Math.sin(a))); }
  return p.join(' ');
}
const bottle = `<rect x="17" y="3" width="14" height="7.5" rx="3" fill="#ffe55c" ${SW}/><rect x="19.5" y="10" width="9" height="5.5" fill="#e6f6ff" ${SW}/><rect x="8" y="14.5" width="32" height="29.5" rx="10" fill="#8fd6ff"/><path d="M8 34q8-3.5 16 0t16 0a10 10 0 0 1-10 10H18A10 10 0 0 1 8 34Z" fill="${INK}"/><rect x="8" y="14.5" width="32" height="29.5" rx="10" fill="none" ${SW}/>${face(24, 24.5, 1)}<path d="M12.5 21.5q0-3 3-3.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;

let dots = '';
for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
  const cx = 28 + x * 57 + (y % 2 ? 28 : 0), cy = 28 + y * 57;
  dots += `<circle cx="${cx}" cy="${cy}" r="7" fill="#fff" opacity=".28"/>`;
}
// A star by its middle, size and turn, for the icons.
const starAt = (cx, cy, R, fill, rot, w) => `<polygon points="${starPts(cx, cy, R, R * .48)}" fill="${fill}" ${sw(w)} transform="rotate(${rot} ${cx} ${cy})"/>`;
// The tracker: the pink balloon in the middle of blue, with three yellow stars: top left, top right and bottom right.
// ThumbThumb's three zigzag down its sides instead, so the two icons never look like mirror images.
const trackerArt = `<g transform="translate(66 74) scale(7.9)"><path d="M24 6c12.5 0 19 6.5 19 14.5S36 35 25.5 35L17 42.5l1.5-9C10.5 31.5 5 26.5 5 20.5 5 12.5 11.5 6 24 6Z" fill="#ffc2de" ${sw(2.2)}/>${face(24, 19.5, 1)}</g>
${starAt(82, 68, 28, '#ffe55c', 22, 11)}${starAt(432, 92, 44, '#ffe55c', 14, 13)}${starAt(442, 412, 30, '#ffe55c', -12, 12)}`;
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#8fd6ff"/>${dots}
${trackerArt}
</svg>`;
fs.writeFileSync(path.join(root, 'icon.svg'), iconSvg);
const buf = Buffer.from(iconSvg);
await sharp(buf, { density: 300 }).resize(180, 180).flatten({ background: '#8fd6ff' }).png().toFile(path.join(dist, 'apple-touch-icon.png'));
await sharp(buf, { density: 300 }).resize(192, 192).flatten({ background: '#8fd6ff' }).png().toFile(path.join(dist, 'icon-192.png'));
await sharp(buf, { density: 300 }).resize(512, 512).flatten({ background: '#8fd6ff' }).png().toFile(path.join(dist, 'icon-512.png'));

fs.writeFileSync(path.join(dist, 'manifest.webmanifest'), JSON.stringify({
  name: 'Progress Tracker',
  short_name: 'Progress',
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#fffbea',
  theme_color: '#ff8fc1',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }
  ]
}, null, 2) + '\n');
// ThumbThumb's own Home Screen app: the page from its header, tipped left on yellow, with three blue stars.
const ttArt = `<g transform="rotate(-7 256 262)"><rect x="128" y="62" width="256" height="352" rx="36" fill="#fff" ${sw(18)}/><rect x="162" y="98" width="88" height="82" rx="16" fill="#8fd6ff" ${sw(12)}/><rect x="262" y="98" width="88" height="82" rx="16" fill="#ff8fc1" ${sw(12)}/><rect x="162" y="192" width="188" height="62" rx="16" fill="#9be8c4" ${sw(12)}/>${face(256, 318, 7)}</g>
${starAt(74, 86, 36, '#8fd6ff', -14, 12)}${starAt(450, 250, 30, '#8fd6ff', 10, 11)}${starAt(88, 432, 26, '#8fd6ff', 18, 10)}`;
const ttIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<rect width="512" height="512" fill="#ffe55c"/>${dots}
${ttArt}
</svg>`;
fs.writeFileSync(path.join(root, 'thumbthumb/icon.svg'), ttIconSvg);
const ttBuf = Buffer.from(ttIconSvg);
await sharp(ttBuf, { density: 300 }).resize(180, 180).flatten({ background: '#ffe55c' }).png().toFile(path.join(ttDist, 'apple-touch-icon.png'));
await sharp(ttBuf, { density: 300 }).resize(192, 192).flatten({ background: '#ffe55c' }).png().toFile(path.join(ttDist, 'icon-192.png'));
await sharp(ttBuf, { density: 300 }).resize(512, 512).flatten({ background: '#ffe55c' }).png().toFile(path.join(ttDist, 'icon-512.png'));
// Each app's button for the other one carries a small copy of the other app's Home Screen icon, without the dots.
const miniIcon = (bg, art) => `<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><rect width="512" height="512" fill="${bg}"/>${art}</svg>`.replace(/\s*\n\s*/g, '');
for (const [k, h] of [['TT', html], ['TRACKER', ttHtml]]) if (h.split(`__APPICON_${k}__`).length !== 2) throw new Error(`__APPICON_${k}__ should show up once`);
fs.writeFileSync(path.join(dist, 'index.html'), both(skin(html)).replace('__APPICON_TT__', miniIcon('#ffe55c', ttArt)));
fs.writeFileSync(path.join(ttDist, 'index.html'), both(skin(ttHtml)).replace('__FONT__', font).replace('__APPICON_TRACKER__', miniIcon('#8fd6ff', trackerArt)));
fs.writeFileSync(path.join(ttDist, 'manifest.webmanifest'), JSON.stringify({
  name: 'ThumbThumb',
  short_name: 'ThumbThumb',
  start_url: './',
  scope: './',
  display: 'standalone',
  background_color: '#fffbea',
  theme_color: '#ff8fc1',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }
  ]
}, null, 2) + '\n');
// ---- offline copy ----
// The service worker tries the network first, so a new version shows up as soon as there's signal, and falls back to
// the last copy it kept. It only handles the tracker's own files; GitHub requests go straight through. The cache name
// changes with every build, so old copies get cleared out.
const stamp = Date.now().toString(36);
const swFor = (what, prefix, files) => `// Keeps ${what} opening without signal.
const CACHE = '${prefix}-${stamp}';
const FILES = ${JSON.stringify(files)};
// The looks and icon sets, shared by both apps. Each address changes with its file, so a kept copy is always right.
const LOOKS = new URL('../looks/', self.location).href, NOW = ${JSON.stringify(looks.names)}.map(f => LOOKS + f);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('${prefix}-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => caches.open('cb-looks')).then(c => c.keys().then(ks => Promise.all(ks.filter(r => !NOW.includes(r.url)).map(r => c.delete(r))))).catch(() => {}).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.href.startsWith(LOOKS)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open('cb-looks').then(c => c.put(req, copy)); }
      return res;
    })));
    return;
  }
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL('./', self.location).pathname)) return;
  e.respondWith(fetch(req).then(res => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
`;
fs.writeFileSync(path.join(dist, 'sw.js'), swFor('the progress tracker', 'cb-tracker', ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png']));
// pdf.js (Mozilla, Apache license) for reading PDFs, kept in thumbthumb/pdfjs/ so imports work offline.
fs.mkdirSync(path.join(ttDist, 'pdfjs'), { recursive: true });
for (const f of ['pdf.min.js', 'pdf.worker.min.js', 'LICENSE.txt']) fs.copyFileSync(path.join(root, 'thumbthumb/pdfjs', f), path.join(ttDist, 'pdfjs', f));
fs.writeFileSync(path.join(ttDist, 'sw.js'), swFor('ThumbThumb', 'cb-thumbthumb', ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './pdfjs/pdf.min.js', './pdfjs/pdf.worker.min.js']));
const sizes = dir => fs.readdirSync(dir).filter(f => fs.statSync(path.join(dir, f)).isFile()).map(f => f + ' ' + fs.statSync(path.join(dir, f)).size).join(', ');
console.log('looks:', sizes(path.join(dist, 'looks')));
console.log('built', sizes(dist), '| thumbthumb:', sizes(ttDist), '| thumby:', sizes(oldDist));
