/* Service Worker: hält die App offline verfügbar. Daten von GitHub werden nie zwischengespeichert. */
const CACHE = 'mausi-1.7.0';
const DATEIEN = [
  './', 'index.html', 'style.css', 'app.js', 'inhalt.js', 'bilder.js', 'vendor/qrcode.js', 'fonts/fraunces.woff2',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Erst Netzwerk (damit Updates sofort ankommen), nach 4 Sekunden oder offline aus dem Cache. */
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const netz = fetch(e.request).then((r) => {
      if (r.ok) cache.put(e.request, r.clone()).catch(() => {});
      return r;
    });
    netz.catch(() => {});
    const zeit = new Promise((ok) => setTimeout(ok, 4000));
    try {
      const r = await Promise.race([netz, zeit.then(() => null)]);
      if (r) return r;
    } catch {}
    const alt = await cache.match(e.request, { ignoreSearch: true });
    if (alt) return alt;
    try { return await netz; } catch {}
    return (await cache.match('index.html')) || Response.error();
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => (cs.length ? cs[0].focus() : self.clients.openWindow('./'))));
});
