/* Offline cache so the game works without internet once loaded */
const CACHE = 'vroom-v6';
const FILES = ['./', 'index.html', 'version.json', 'manifest.json', 'icon.svg', 'fonts/Fredoka.ttf',
  'audio/voice_index.json', 'audio/voice_pack.bin',
  'js/core.js', 'js/audio.js', 'js/data.js', 'js/art.js', 'js/vehicles.js', 'js/world.js', 'js/events.js', 'js/play.js', 'js/screens.js'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
