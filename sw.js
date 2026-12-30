// Keeps a copy of the game on the tablet so it opens without internet.
// When online, it quietly fetches any newer copy for the next launch.
const CACHE = 'letter-loop-v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'levels.json', 'words.json', 'baloo2-500.woff2', 'baloo2-700.woff2', 'baloo2-800.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('letter-loop-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) return c.put(e.request, r.clone()).then(() => r); return r; });
    if (!hit) return net;
    e.waitUntil(net.catch(() => {}));
    return hit;
  })());
});
