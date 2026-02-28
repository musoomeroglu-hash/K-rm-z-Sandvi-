// Kırmızı Sandviç — Service Worker (Cache-First for assets, Network-First for HTML)
const CACHE_NAME = 'kirmizi-v1';
const ASSETS = [
    '/',
    '/style.css',
    '/main.js',
    '/kirmizi-logo.png',
    '/images/sandwich.png',
    '/images/pizza.png',
    '/images/croissant.png',
    '/images/sweet-croissant.png',
    '/images/dessert.png',
    '/images/drinks.png'
];

self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys().then(keys =>
            Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', e => {
    const url = new URL(e.request.url);

    // Network-first for HTML (allows menu updates)
    if (e.request.mode === 'navigate') {
        e.respondWith(
            fetch(e.request)
                .then(res => {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(e.request, clone));
                    return res;
                })
                .catch(() => caches.match(e.request))
        );
        return;
    }

    // Cache-first for everything else
    e.respondWith(
        caches.match(e.request).then(cached => cached || fetch(e.request))
    );
});
