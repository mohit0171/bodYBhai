// bodYBhai service worker: offline-capable app shell.
// Strategy:
//  - Navigations: network first, fall back to the cached shell when offline.
//  - Other GETs: stale-while-revalidate, strictly same-origin only.
const CACHE_NAME = 'bodybhai-shell-v119';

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
  './refine.css',
  './redesign.css',
  './refine.js',
  './enhancements.js',
  './print.css',
  './actions.js',
  './notifications.js',
  './vault-crypto.js',
  './storage-manager.js',
  './vendor/lucide.min.js',
  './vendor/chart.umd.js',
  './app.js',
  './nutrition.js',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './assets/hero-athlete.webp',
  './assets/hero-plan.webp',
  './assets/hero-log.webp',
  './assets/hero-library.webp',
  './assets/hero-progress.webp'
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

self.addEventListener('push', event => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch (_) {
    payload = { body: event.data ? event.data.text() : '' };
  }

  const title = typeof payload.title === 'string' && payload.title.trim()
    ? payload.title.trim().slice(0, 120)
    : 'BodyBhai — Time to Train!';
  const body = typeof payload.body === 'string' && payload.body.trim()
    ? payload.body.trim().slice(0, 240)
    : 'Your scheduled workout is waiting. Let’s get moving.';
  const tag = typeof payload.tag === 'string' ? payload.tag.slice(0, 120) : 'bodybhai-push';
  const tab = typeof payload.tab === 'string' ? payload.tab.slice(0, 30) : 'dashboard';

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-192.png',
      tag,
      renotify: false,
      data: { url: './main.html', tab },
      actions: Array.isArray(payload.actions) ? payload.actions.slice(0, 2) : [
        { action: 'open_app', title: 'Open bodYBhai' }
      ]
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const targetTab = event.notification?.data?.tab || 'dashboard';
  const targetUrl = new URL('./main.html', self.location.origin).href;

  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windowClients) {
      if (client.url.startsWith(self.location.origin) && 'focus' in client) {
        await client.focus();
        client.postMessage({ type: 'NOTIFICATION_NAVIGATE', tab: targetTab });
        return;
      }
    }
    if (self.clients.openWindow) {
      const opened = await self.clients.openWindow(targetUrl);
      if (opened) {
        setTimeout(() => opened.postMessage({ type: 'NOTIFICATION_NAVIGATE', tab: targetTab }), 600);
      }
    }
  })());
});

self.addEventListener('pushsubscriptionchange', event => {
  event.waitUntil((async () => {
    const windowClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    windowClients.forEach(client => client.postMessage({ type: 'PUSH_SUBSCRIPTION_CHANGED' }));
  })());
});