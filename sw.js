/**
 * sw.js
 * Service Worker with:
 *  - Cache-First for heavy static ML assets (TensorFlow.js + model weights)
 *  - Network-First (with offline fallback) for HTML, CSS, and app JS
 *    so mobile users always get the latest styles and code automatically.
 */
const CACHE_NAME = 'magic-writing-v2';
const HEAVY_STATIC_ASSETS = [
  './assets/vendor/tensorflowjs/tf.min.js',
  './assets/models/digits/model.json',
  './assets/models/digits/weights.bin',
  './assets/models/digits/labels.json',
  './assets/models/alphabets/model.json',
  './assets/models/alphabets/weights.bin',
  './assets/models/alphabets/labels.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(HEAVY_STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isHeavyStatic =
    url.pathname.includes('/assets/models/') ||
    url.pathname.includes('/assets/vendor/');

  if (isHeavyStatic) {
    // Cache-First for ML models and TensorFlow.js
    event.respondWith(
      caches.match(event.request).then((cached) => {
        return (
          cached ||
          fetch(event.request).then((response) => {
            if (response && response.status === 200) {
              const copy = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
            }
            return response;
          })
        );
      })
    );
    return;
  }

  // Network-First for index.php, CSS, and JS so mobile always gets latest updates
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
