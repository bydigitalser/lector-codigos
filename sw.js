// Guarda SOLO los archivos de la app para que funcione sin conexión.
// No guarda códigos, imágenes generadas ni ningún dato del usuario.
// Al cambiar la app, sube el número de versión para que se renueve la copia.
const CACHE = 'lector-codigos-v10';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest',
                  './icono-192.png', './icono-512.png', './icono-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(ARCHIVOS.map(u => new Request(u, {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Con conexión: siempre la versión más reciente (y se actualiza la copia).
// Sin conexión: la copia guardada. Solo se atienden archivos de este mismo sitio.
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const clave = url.origin + url.pathname;
  e.respondWith(
    fetch(new Request(clave, {cache: 'no-cache', credentials: 'same-origin'}))
      .then(r => {
        if (r.ok && r.type === 'basic') {
          const copia = r.clone();
          e.waitUntil(caches.open(CACHE).then(c => c.put(clave, copia)));
        }
        return r;
      })
      .catch(() => caches.match(clave).then(r => r || caches.match('./')))
  );
});
