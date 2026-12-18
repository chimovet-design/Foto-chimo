// Service worker de FOTO-AVA: guarda la app para que funcione sin cobertura
// y comprueba siempre si hay una versión nueva en GitHub.
const CACHE = 'foto-ava-v5';
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './lib/piexif.js', './lib/jszip.min.js',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png', './portada.jpg', './logo-ava.png'
];

self.addEventListener('install', (e) => {
  // cache: 'reload' obliga a bajar los archivos nuevos y no la copia vieja del navegador
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(FILES.map((u) => fetch(new Request(u, { cache: 'reload' })).then((r) => r.ok && c.put(u, r)).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Primero la copia guardada (arranca al instante aunque no haya cobertura)
// y en segundo plano se baja la versión nueva, saltándose la caché del navegador.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cached) => {
      const net = fetch(e.request.url, { cache: 'no-cache' })
        .then((resp) => {
          if (resp && resp.ok) { const copy = resp.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
          return resp;
        })
        .catch(() => cached);
      return cached || net;
    })
  );
});
