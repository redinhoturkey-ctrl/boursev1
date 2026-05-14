const CACHE_NAME = ‘portfolio-tracker-v1’;

const ASSETS = [
‘./’,
‘./index.html’,
‘./manifest.json’,
‘./icons/icon-192.png’,
‘./icons/icon-512.png’,
‘https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=JetBrains+Mono:wght@300;400;500&display=swap’,
‘https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js’
];

// Install: pre-cache core assets
self.addEventListener(‘install’, event => {
event.waitUntil(
caches.open(CACHE_NAME).then(cache => {
return cache.addAll(ASSETS.map(url => new Request(url, { mode: ‘no-cors’ })));
}).catch(() => {})
);
self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener(‘activate’, event => {
event.waitUntil(
caches.keys().then(keys =>
Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
)
);
self.clients.claim();
});

// Fetch: network-first, fallback to cache
self.addEventListener(‘fetch’, event => {
if (event.request.method !== ‘GET’) return;

event.respondWith(
fetch(event.request)
.then(response => {
const clone = response.clone();
caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
return response;
})
.catch(() => caches.match(event.request))
);
});