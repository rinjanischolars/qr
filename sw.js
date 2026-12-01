/* Rinjani QR Studio — Offline Service Worker (HTTPS / localhost only) */
var CACHE_NAME = 'rinjani-qr-v1';
var PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './assets/logo.ico',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/rinjani-academy.png',
  './assets/rinjani-scholars-r.png',
  './js/app.js',
  './js/i18n.js',
  './js/logo-assets.js',
  './js/payloads.js',
  './js/presets-storage.js',
  './js/qr-renderer.js',
  './js/zip-builder.js',
  './lib/jsqr.js',
  './lib/qrcode-generator.js',
  './lib/qrcode-utf8.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) {
          return k.indexOf('rinjani-qr-') === 0 && k !== CACHE_NAME;
        }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, clone);
          });
        }
        return res;
      }).catch(function () {
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
      });
    })
  );
});
