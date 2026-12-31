const CACHE = 'scienze-irene-v7';

const ASSETS = [
  './',
  './acqua.html',
  './macromolecole.html',
  './piano-biologia-novembre.html',
  './alert.js',
  './allenamento.js',
  './app.js',
  './biomi-allenamento.html',
  './biomi.html',
  './ecosistemi-allenamento.html',
  './ecosistemi.html',
  './energia-allenamento.html',
  './energia.html',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './atomo-allenamento.html',
  './atomo.html',
  './piano-chimica.html',
  './teorie-atomiche-allenamento.html',
  './teorie-atomiche.html',
  './index.html',
  './piano-scienze-motorie.html',
  './interazioni-allenamento.html',
  './interazioni.html',
  './manifest.json',
  './piano-biologia.html',
  './popolazioni-allenamento.html',
  './popolazioni.html',
  './evoluzione.html',
  './cellula.html',
  './style.css',
  './viventi-allenamento.html',
  './viventi.html',
];

// Installazione: pre-carica tutte le pagine locali
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

// Attivazione: elimina le cache vecchie
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: cache-first per i font Google, network-first per le pagine HTML,
// stale-while-revalidate per il resto.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);

  // Font Google: cache-first (raramente cambiano)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(e.request).then(cached => {
          const network = fetch(e.request).then(res => {
            cache.put(e.request, res.clone());
            return res;
          });
          return cached || network;
        })
      )
    );
    return;
  }

  // Pagine HTML: network-first → prende sempre l'ultima versione se online,
  // ricade sulla cache solo offline. Evita di servire codice vecchio.
  const isHTML = e.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  if (url.origin === self.location.origin && isHTML) {
    e.respondWith(
      caches.open(CACHE).then(cache =>
        fetch(e.request).then(res => {
          cache.put(e.request, res.clone());
          return res;
        }).catch(() => cache.match(e.request))
      )
    );
    return;
  }

  // Altre risorse locali (immagini, css, js): stale-while-revalidate
  if (url.origin === self.location.origin) {
    e.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(e.request).then(cached => {
          const network = fetch(e.request).then(res => {
            cache.put(e.request, res.clone());
            return res;
          }).catch(() => {});
          return cached || network;
        })
      )
    );
  }
});
