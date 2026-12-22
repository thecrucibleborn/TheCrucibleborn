// Keeps ThumbThumb opening without signal.
const CACHE = 'cb-thumbthumb-mxz0j9y4';
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./pdfjs/pdf.min.js","./pdfjs/pdf.worker.min.js"];
// The looks and icon sets, shared by both apps. Each address changes with its file, so a kept copy is always right.
const LOOKS = new URL('../looks/', self.location).href, NOW = ["a.js?v=0fecb06d","a-2.js?v=2ad893ae","a-3.js?v=f1ca8518","b.js?v=ffbd1ddc","b-2.js?v=3fe9964c","b-3.js?v=53b4c046","c.js?v=67a60469","c-2.js?v=8ebb9b55","c-3.js?v=99348319","g.js?v=0ca8d571","g-2.js?v=bce05597","g-3.js?v=06f2514d","g2.js?v=24a68e80","g2-2.js?v=88a3d09f","g2-3.js?v=05471200","g3.js?v=8bedc5b5","g3-2.js?v=f12bd997","g3-3.js?v=fd6dc298","g4.js?v=7b71e6c4","g4-2.js?v=306b5451","g4-3.js?v=d8d920a9","h.js?v=60c0fe14","h-2.js?v=7a80d26b","h-3.js?v=d769f53a","i.js?v=b6ed6f8d","i-2.js?v=00cd699a","i-3.js?v=63da28cc","icons-tutu.js?v=ebb4a02c","icons-tutu-2.js?v=5754aafd","icons-tutu-22.js?v=4f8736b7","icons-tutu-23.js?v=fd5bc25b","icons-g3b.js?v=ee4a1d33","icons-g3b-2.js?v=838b4588","icons-g3b-22.js?v=3ae28c09","icons-g3b-23.js?v=975db963","icons-tab.js?v=d20960fd","icons-tab-2.js?v=1d00448d","icons-tab-22.js?v=ad565977","icons-tab-23.js?v=6eea1d2a","icons-duo.js?v=414846fa","icons-duo-2.js?v=66e3599a","icons-duo-22.js?v=41fba731","icons-duo-23.js?v=2de3cc72","icons-g.js?v=52476fc8","icons-g-2.js?v=9b4d7ff9","icons-g-22.js?v=2ad8aaf6","icons-g-23.js?v=86689767","icons-g3.js?v=70c75c0b","icons-g3-2.js?v=f0759871","icons-g3-22.js?v=df7d49fe","icons-g3-23.js?v=6b3192f4","icons-g2.js?v=70ac5d26","icons-g2-2.js?v=b9c2a3bb","icons-g2-22.js?v=20dd15b1","icons-g2-23.js?v=c7e5ea85","icons-ham.js?v=c836ec68","icons-ham-2.js?v=5ccfd206","icons-ham-22.js?v=21c9305b","icons-ham-23.js?v=664eace3","icons-bear.js?v=797c20e8","icons-bear-2.js?v=8b8c6d95","icons-bear-22.js?v=62ecb7b2","icons-bear-23.js?v=c8c0f9f7","icons-peng.js?v=2ba19910","icons-peng-2.js?v=cd3addf9","icons-peng-22.js?v=2bff3812","icons-peng-23.js?v=80bace27","icons-frog.js?v=e64695fc","icons-frog-2.js?v=1fc08bdc","icons-frog-22.js?v=358dc33a","icons-frog-23.js?v=5ce203b5","icons-pop.js?v=57c722e6","icons-pop-2.js?v=ed72bc18","icons-pop-22.js?v=1b14b1d5","icons-pop-23.js?v=8c39df88","icons-party.js?v=5c5b652c","icons-party-2.js?v=ec03f6b7","icons-party-22.js?v=8fbf524c","icons-party-23.js?v=b8b7a67a","icons-bots.js?v=3ece096d","icons-bots-2.js?v=8a5b2e0a","icons-bots-22.js?v=e9938f41","icons-bots-23.js?v=b1e40b35","pick-looks.jpg?v=088d53c2","pick-icons.png?v=472753e7","pick-ways.jpg?v=6b1aac49","LICENSES.txt?v=4d37f74f"].map(f => LOOKS + f);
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
