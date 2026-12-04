const CACHE = 'gozadera-v1';
const FILES = [
  './', './index.html', './logo.jpg', './manifest.webmanifest',
  './icon-180.png', './icon-192.png', './icon-512.png',
  './oswald-latin-500-normal.woff2', './oswald-latin-600-normal.woff2',
  './montserrat-latin-400-normal.woff2', './montserrat-latin-500-normal.woff2',
  './montserrat-latin-600-normal.woff2', './montserrat-latin-700-normal.woff2'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Network first for the page (so updates arrive), cache first for everything else.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const isPage = e.request.mode === 'navigate';
  if (isPage) {
    e.respondWith(fetch(e.request)
      .then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return r; })
      .catch(() => caches.match('./index.html')));
  } else {
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
  }
});
