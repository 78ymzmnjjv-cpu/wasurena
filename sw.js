// Offline shell: the app opens instantly from the cache, so a sleeping Mac never makes the phone wait.
// Each open also asks the Mac for a fresh copy in the background; an update shows on the next open.
const CACHE = 'wasurena-v18p';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('wasurena-') && k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return; // API calls go to the Mac; fonts etc. go straight to their site
  const fresh = fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; });
  e.waitUntil(fresh.catch(() => {}));
  // Cached copy first (instant, even with the Mac asleep); only a never-seen file waits for the network.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fresh.catch(() => caches.match('index.html'))));
});
