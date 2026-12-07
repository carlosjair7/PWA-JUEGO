// sw.js - Service Worker con Precaché e Intercepción Fetch

const CACHE_NAME = 'juego-shell-v4';
const STATIC_ASSETS = [
    './',
    'index.html',
    'juego.html',
    'noticias.html',
    'descargas.html',
    'ranking.html',
    'login.html',
    'cuenta.html',
    'admin.html',
    'offline.html',
    'css/style.css',
    'css/pwa-ui.css',
    'js/pwa-ui.js',
    'js/instalar.js',
    'images/logo.svg',
    'js/app.js',
    'js/firebase-config.js',
    'js/sesion.js',
    'js/ranking.js',
    'js/login.js',
    'js/cuenta.js',
    'js/admin.js',
    'manifest.json',
    'images/icon-192x192.png',
    'images/icon-512x512.png',
    'images/captura-juego.jpg'
];

// FASE DE INSTALACIÓN (Precaché del App Shell)
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(STATIC_ASSETS))
            .then(() => self.skipWaiting())
    );
});

// FASE DE ACTIVACIÓN (Borra cachés viejas y toma el control)
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(nombres => Promise.all(
                nombres
                    .filter(nombre => nombre !== CACHE_NAME)
                    .map(nombre => caches.delete(nombre))
            ))
            .then(() => self.clients.claim())
    );
});

// FASE FETCH: Cache First (caché primero con respaldo en Red)
self.addEventListener('fetch', event => {
    // Solo interceptamos peticiones GET (Firebase usa POST y otros)
    if (event.request.method !== 'GET') return;

    event.respondWith(
        caches.match(event.request)
            .then(responseInCache => {
                if (responseInCache) {
                    console.log('SW: Sirviendo desde Caché ->', event.request.url);
                    return responseInCache;
                }

                console.log('SW: No está en caché. Buscando en Red ->', event.request.url);
                return fetch(event.request);
            })
            .catch(error => {
                console.error('SW: Sin red y sin caché:', error);
                // Si es una página, mostramos la pantalla offline
                if (event.request.mode === 'navigate') {
                    return caches.match('offline.html');
                }
            })
    );
});