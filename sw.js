/* Service Worker: hält die App offline verfügbar. Daten von GitHub werden nie zwischengespeichert. */
const CACHE = 'mausi-1.8.0';
const DATEIEN = [
  './', 'index.html', 'style.css', 'app.js', 'inhalt.js', 'bilder.js', 'vendor/qrcode.js', 'fonts/fraunces.woff2',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(DATEIEN.map((d) => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

/* Nur eigene alte Versionen löschen: Der Vorratsplaner liegt unter derselben Adresse und hat hier auch seinen Speicher. */
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('mausi-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Erst vom Gerät (startet sofort, auch bei schlechtem Netz), sonst aus dem Netz.
   Updates: Der Browser prüft beim Öffnen sw.js. Steht dort eine neue Version, lädt er alles im Hintergrund,
   und beim nächsten Öffnen ist sie da. Ohne neue Versionsnummer kommt eine Änderung nie auf den Handys an. */
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const da = await cache.match(e.request, { ignoreSearch: true });
    if (da) return da;
    try {
      const r = await fetch(e.request);
      if (r.ok) cache.put(e.request, r.clone()).catch(() => {});
      return r;
    } catch {
      return (e.request.mode === 'navigate' && await cache.match('index.html')) || Response.error();
    }
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((cs) => (cs.length ? cs[0].focus() : self.clients.openWindow('./'))));
});
