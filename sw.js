const CACHE = 'rapimex-v3';
const FILES = [
  './', 'index.html', 'manifest.json', 'html2canvas.min.js', 'tailwindcss.js',
  'icon-192.png', 'icon-512.png', 'maskable-192.png', 'maskable-512.png'
];

// Simpan semua file sejak awal supaya langsung bisa offline
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE)
    .then(c => c.addAll(FILES))
    .then(() => self.skipWaiting())
));

// Hapus cache lama (data nota di localStorage tidak ikut terhapus)
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('rapimex-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

// Ambil dari server dulu; pakai cache hanya kalau server mati / offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
