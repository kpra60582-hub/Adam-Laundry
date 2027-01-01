const CACHE = 'adam-v1';
const FILES = ['./', 'index.html', 'manifest.json',
  'icon-192.png', 'icon-512.png', 'maskable-192.png', 'maskable-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())
));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('adam-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

// Ambil dari server dulu, pakai simpanan kalau offline
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
