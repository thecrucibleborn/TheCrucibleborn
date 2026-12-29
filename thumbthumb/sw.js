// Keeps ThumbThumb opening without signal.
const CACHE = 'cb-thumbthumb-my99g9iu';
const FILES = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./pdfjs/pdf.min.js","./pdfjs/pdf.worker.min.js"];
// The looks and icon sets, shared by both apps. Each address changes with its file, so a kept copy is always right.
const LOOKS = new URL('../looks/', self.location).href, NOW = ["a.js?v=8bdae9d2","a-2.js?v=5f02a5b6","a-3.js?v=52e0f7d1","b.js?v=90512b9a","b-2.js?v=18f0659c","b-3.js?v=06fd42d4","c.js?v=16b20451","c-2.js?v=1f89cdd2","c-3.js?v=3b288306","g.js?v=ce1d8bc1","g-2.js?v=10095eee","g-3.js?v=29ae7556","g2.js?v=984ca111","g2-2.js?v=165fb6d3","g2-3.js?v=53744d70","g3.js?v=cbaea2ac","g3-2.js?v=5b7f7e5b","g3-3.js?v=8dc8c236","g3-4.js?v=eadce5a6","g4.js?v=393b18e5","g4-2.js?v=4dac1950","g4-3.js?v=55d7dfd0","h.js?v=7424aa92","h-2.js?v=470c96c7","h-3.js?v=fa6f8ebb","i.js?v=f751c742","i-2.js?v=373a7c3a","i-3.js?v=a280da1c","icons-tutu.js?v=492489fe","icons-tutu-2.js?v=adf98133","icons-tutu-22.js?v=535043f9","icons-tutu-23.js?v=2509c620","icons-g3b.js?v=2b181448","icons-g3b-2.js?v=2ca37870","icons-g3b-22.js?v=29ad1ddd","icons-g3b-23.js?v=cacdc391","icons-tab.js?v=8d14eb19","icons-tab-2.js?v=ddb918f1","icons-tab-22.js?v=8eca4a44","icons-tab-23.js?v=2efa5b26","icons-duo.js?v=805c2a94","icons-duo-2.js?v=bd45ad68","icons-duo-22.js?v=5e652dc1","icons-duo-23.js?v=4ca27c35","icons-g.js?v=4f0534d3","icons-g-2.js?v=7b891785","icons-g-22.js?v=3f75b883","icons-g-23.js?v=e8a79c84","icons-g3.js?v=92a9b3c9","icons-g3-2.js?v=c57432f4","icons-g3-22.js?v=4b0f464b","icons-g3-23.js?v=14fe11ed","icons-g2.js?v=38aa0013","icons-g2-2.js?v=83d3159f","icons-g2-22.js?v=d7bd53f1","icons-g2-23.js?v=286192ce","icons-ham.js?v=3d8b2a1a","icons-ham-2.js?v=1903e45a","icons-ham-22.js?v=d7a163d0","icons-ham-23.js?v=ced64f54","icons-bear.js?v=8868fa8a","icons-bear-2.js?v=f6b76e11","icons-bear-22.js?v=26eba2e9","icons-bear-23.js?v=2273c7eb","icons-peng.js?v=f4db4041","icons-peng-2.js?v=d4a8eaf9","icons-peng-22.js?v=711d2dee","icons-peng-23.js?v=db95063b","icons-frog.js?v=a3ea1bc7","icons-frog-2.js?v=4e3581fa","icons-frog-22.js?v=8c75d313","icons-frog-23.js?v=2b1d5c96","icons-pop.js?v=898c36af","icons-pop-2.js?v=08401270","icons-pop-22.js?v=64132257","icons-pop-23.js?v=7178a091","icons-party.js?v=59dee799","icons-party-2.js?v=8dbd687e","icons-party-22.js?v=3707df1b","icons-party-23.js?v=d34f183e","icons-bots.js?v=25167846","icons-bots-2.js?v=24ea848e","icons-bots-22.js?v=2d3d6ed3","icons-bots-23.js?v=b4470304","pick-looks.jpg?v=db2460c0","pick-icons.png?v=472753e7","pick-ways.jpg?v=b174e694","LICENSES.txt?v=9f0fd9ee"].map(f => LOOKS + f);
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
