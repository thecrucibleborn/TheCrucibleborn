// Thumby moved to thumbthumb/. This takes the old offline copy away.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('cb-thumby-')).map(k => caches.delete(k)))).then(() => self.registration.unregister()));
});
