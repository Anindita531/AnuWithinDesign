const CACHE_NAME = 'anwithin-v2'; 
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg', // ✅ এটা Add কর

];

// Install Service Worker
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('✅ Cache Opened');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting(); // ✅ Force Update
});

// Activate Service Worker - Old Cache Delete
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim(); // ✅ Immediately Control
});

// Fetch - Network First for HTML, Cache First for Assets
self.addEventListener('fetch', (event) => {
  // ✅ HTML এর জন্য Network First - Always Latest
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index.html'))
    );
    return;
  }

  // ✅ Assets এর জন্য Cache First
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        return response || fetch(event.request);
      })
  );
});