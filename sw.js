const CACHE = 'lo2ma-20261211h';
const ASSETS = ['./', './index.html', './assets/css/app.css', './assets/js/app.js', './assets/js/data.js',
  './assets/js/i18n.js', './assets/js/store.js', './assets/js/online.js', './assets/js/bank-a.js',
  './assets/js/bank-b.js', './assets/js/bank-gen.js', './assets/js/bank-gen2.js',
  './assets/js/bank-extra.js', './assets/js/bank-players.js', './assets/img/favicon.svg', './assets/img/icon-192.png', './assets/img/icon-512.png', './assets/img/icon-512-maskable.png', './manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.indexOf('lo2ma-') === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

// Network first, and always ask the network for a fresh copy: the game changes often.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-store' })
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
