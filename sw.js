const CACHE_NAME = 'volna-shell-v9';
const APP_SHELL = [
  './',
  './index.html',
  './my-soundcloud.html',
  './privacy.html',
  './assets/styles.css',
  './assets/app.js',
  './assets/my-soundcloud.js',
  './assets/icon.svg',
  './manifest.webmanifest',
  './catalog/tracks.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    const cacheUrl = new URL(request.url);
    const hasQuery = !!cacheUrl.search;
    cacheUrl.search = '';
    const cacheKey = cacheUrl.toString();
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok && !hasQuery) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(cacheKey, copy));
        }
        return response;
      }).catch(() => caches.match(cacheKey).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response.ok && url.pathname.includes('/catalog/')) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});
