/* ============================================================
   Service Worker — Sekber PMVBI (Pemuda Buddhayana) Provinsi Sumatera Utara
   - Halaman: ambil dari internet dulu, kalau offline pakai salinan terakhir
   - File statis (_next/static, gambar, font): pakai cache, diperbarui di belakang
   - Request ke domain lain (Firebase, Google, dll.) TIDAK disentuh
   Naikkan VERSION setiap kali file ini diubah.
   ============================================================ */
const VERSION = 'sekber-v1';
const PAGE_CACHE = `${VERSION}-pages`;
const ASSET_CACHE = `${VERSION}-assets`;
const OFFLINE_URL = '/offline.html';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(PAGE_CACHE)
      .then((cache) => cache.addAll([OFFLINE_URL, '/icons/icon-192.png', '/sekber_logo.png']))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;          // Firebase dkk. lewat langsung
  if (url.pathname.startsWith('/api/')) return;

  // Navigasi halaman: network-first
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGE_CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match(OFFLINE_URL))),
    );
    return;
  }

  // Aset statis: stale-while-revalidate
  const isAsset =
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/icons/') ||
    /\.(?:png|jpe?g|webp|svg|gif|ico|woff2?|ttf|css|js|mp3)$/.test(url.pathname);
  if (isAsset) {
    event.respondWith(
      caches.open(ASSET_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        const network = fetch(req)
          .then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })
          .catch(() => cached);
        return cached || network;
      }),
    );
  }
});
