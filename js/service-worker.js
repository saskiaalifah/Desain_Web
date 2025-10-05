const CACHE_NAME = 'portfolio-pwa-v2';
const OFFLINE_URL = '/offline.html';

// List of core assets to precache
const PRECACHE_ASSETS = [
    '/',
    '/index.html',
    '/about.html',
    '/contact.html',
    '/offline.html',
    '/styles/index.css',
    '/styles/about.css',
    '/styles/contact.css',
    '/js/script.js',
    '/manifest.json',
    '/icons/pink.svg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(PRECACHE_ASSETS);
        })
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => Promise.all(
            keys.map((key) => {
                if (key !== CACHE_NAME) {
                    return caches.delete(key);
                }
            })
        ))
    );
    self.clients.claim();
});

// Network-first for navigation requests, cache-first for static assets
self.addEventListener('fetch', (event) => {
    const { request } = event;

    if (request.mode === 'navigate') {
        // HTML pages: try network first, fall back to cache, then offline page
        event.respondWith(
            fetch(request)
                .then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    return response;
                })
                .catch(async () => {
                    const cached = await caches.match(request);
                    return cached || caches.match(OFFLINE_URL);
                })
        );
        return;
    }

    // For static assets: cache-first, fall back to network
    if (request.destination === 'style' || request.destination === 'script' || request.destination === 'image' || request.url.endsWith('manifest.json')) {
        event.respondWith(
            caches.match(request).then((cached) => {
                return cached || fetch(request).then((response) => {
                    const copy = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
                    return response;
                });
            })
        );
    }
});


