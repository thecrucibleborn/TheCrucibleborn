// Keeps ThumbThumb opening without signal.
const CACHE = 'cb-thumbthumb-mxyt2790';
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./pdfjs/pdf.min.js","./pdfjs/pdf.worker.min.js"];
// The looks and icon sets, shared by both apps. Each address changes with its file, so a kept copy is always right.
const LOOKS = new URL('../looks/', self.location).href, NOW = ["a.js?v=140860a2","b.js?v=e7df24fd","c.js?v=78bf9ec0","g.js?v=e6e8d32e","g2.js?v=e83a59d2","g3.js?v=0087e324","g4.js?v=8e853f3c","h.js?v=c4ce9a00","i.js?v=f4e42b59","icons-tutu.js?v=ebb4a02c","icons-tutu-2.js?v=5754aafd","icons-g3b.js?v=ee4a1d33","icons-g3b-2.js?v=838b4588","icons-tab.js?v=d20960fd","icons-tab-2.js?v=1d00448d","icons-duo.js?v=414846fa","icons-duo-2.js?v=66e3599a","icons-g.js?v=52476fc8","icons-g-2.js?v=9b4d7ff9","icons-g3.js?v=70c75c0b","icons-g3-2.js?v=f0759871","icons-g2.js?v=70ac5d26","icons-g2-2.js?v=b9c2a3bb","icons-ham.js?v=c836ec68","icons-ham-2.js?v=5ccfd206","icons-bear.js?v=797c20e8","icons-bear-2.js?v=8b8c6d95","icons-peng.js?v=2ba19910","icons-peng-2.js?v=cd3addf9","icons-frog.js?v=e64695fc","icons-frog-2.js?v=1fc08bdc","icons-pop.js?v=57c722e6","icons-pop-2.js?v=ed72bc18","icons-party.js?v=5c5b652c","icons-party-2.js?v=ec03f6b7","icons-bots.js?v=3ece096d","icons-bots-2.js?v=8a5b2e0a","pick-looks.jpg?v=088d53c2","pick-icons.png?v=5263a095","LICENSES.txt?v=4d37f74f"].map(f => LOOKS + f);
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
