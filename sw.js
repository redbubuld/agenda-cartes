// Service worker : fait marcher l'app hors ligne et reçoit les images partagées.
const CACHE = 'agenda-cartes-v21'; // change ce numéro à chaque mise à jour
const FICHIERS = [
  './', './index.html', './style.css', './app.js', './manifest.webmanifest',
  './lib/js-yaml.min.js', './lib/qrcode.js', './lib/jsQR.js', './lib/Sortable.min.js',
  './icons/icon-192.png', './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k !== CACHE && k !== 'partage').map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Image partagée depuis la galerie (menu "Partager" d'Android)
  if (e.request.method === 'POST' && url.pathname.endsWith('/partage')) {
    e.respondWith((async () => {
      const form = await e.request.formData();
      const fichiers = form.getAll('image').slice(0, 20);
      const c = await caches.open('partage');
      for (let i = 0; i < fichiers.length; i++) {
        await c.put(new URL('./image-partagee-' + i, self.registration.scope).href,
          new Response(fichiers[i], { headers: { 'content-type': fichiers[i].type || 'image/jpeg' } }));
      }
      return Response.redirect(new URL('./?partage=1', self.registration.scope).href, 303);
    })());
    return;
  }

  // Fichiers de l'app : on prend la version en ligne (mises à jour immédiates),
  // et la copie en cache si le réseau ne répond pas (hors ligne).
  if (e.request.method === 'GET' && url.origin === self.location.origin) {
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      try {
        const r = await Promise.race([
          fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }),
          new Promise((_, ko) => setTimeout(() => ko(new Error('lent')), 4000))
        ]);
        if (r.ok) c.put(e.request, r.clone());
        return r;
      } catch {
        const enCache = await c.match(e.request, { ignoreSearch: true });
        return enCache || Response.error();
      }
    })());
  }
});
