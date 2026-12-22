// bodYBhai service worker: offline-capable app shell.
// Strategy:
//  - Navigations: network first, fall back to the cached shell when offline.
//  - Other GETs: stale-while-revalidate, strictly same-origin only.
const CACHE_NAME = 'bodybhai-shell-v55';

// Relative to this file so the app works from any sub-path.
const SHELL = [
  './',
  './index.html',
  './gate.js',
  './main.html',
  './login.css',
  './login.js',
  './index-restore.js',
  './styles.css',
  './styles.tailwind.css',
  './theme-lime.css',
  './print.css',
  './actions.js',
  './vendor/lucide.min.js',
  './vendor/chart.umd.js',
  './app.js',
  './nutrition.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(SHELL.map(url => cache.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);

    const network = fetch(request)
      .then(response => {
        if (response && response.ok && response.type === 'basic') {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
      .catch(() => null);

    if (request.mode === 'navigate') {
      const fresh = await network;
      if (fresh) return fresh;
      // Offline: serve the cached shell, never a generic browser error page.
      return (await cache.match(request, { ignoreSearch: true })) || (await cache.match('./index.html')) || Response.error();
    }

    if (cached) {
      event.waitUntil(network);   // refresh in the background
      return cached;
    }
    const fresh = await network;
    return fresh || Response.error();
  })());
});