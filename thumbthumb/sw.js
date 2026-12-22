// Keeps ThumbThumb opening without signal.
const CACHE = 'cb-thumbthumb-mxypb5me';
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./pdfjs/pdf.min.js","./pdfjs/pdf.worker.min.js"];
// The looks and icon sets, shared by both apps. Each address changes with its file, so a kept copy is always right.
const LOOKS = new URL('../looks/', self.location).href, NOW = ["a.js?v=07c054d9","b.js?v=405a2462","c.js?v=626a779d","g.js?v=93ac3c0b","g2.js?v=1b8bb810","g3.js?v=5c43b5ac","g4.js?v=ba4be483","h.js?v=aea9969c","i.js?v=53640490","icons-tutu.js?v=9b756fbd","icons-tutu-2.js?v=a055c6de","icons-g3b.js?v=a81ddcf6","icons-g3b-2.js?v=856d5963","icons-tab.js?v=03ffe2cf","icons-tab-2.js?v=29fb5ac8","icons-duo.js?v=abe2d9a0","icons-duo-2.js?v=5884f598","icons-g.js?v=5a114c8f","icons-g-2.js?v=048748e7","icons-g3.js?v=9f04eafa","icons-g3-2.js?v=a81f4ed3","icons-g2.js?v=5b4629e9","icons-g2-2.js?v=f5eb4c61","icons-ham.js?v=323f4476","icons-ham-2.js?v=ebbaff9e","icons-bear.js?v=5688ec83","icons-bear-2.js?v=d0fa5ef4","icons-peng.js?v=3cb76cc2","icons-peng-2.js?v=6732b0ab","icons-frog.js?v=8c508f88","icons-frog-2.js?v=8be2bfb4","icons-pop.js?v=8439abc7","icons-pop-2.js?v=0c96788a","icons-party.js?v=9a6277ac","icons-party-2.js?v=a3c731eb","icons-bots.js?v=15808f40","icons-bots-2.js?v=71e87460","pick-looks.jpg?v=818a09a9","pick-icons.png?v=3f7324af","LICENSES.txt?v=4d37f74f"].map(f => LOOKS + f);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cb-thumbthumb-') && k !== CACHE).map(k => caches.delete(k))))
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
