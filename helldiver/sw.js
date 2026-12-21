// Helldiver Shift offline support.
// The page itself: network first (updates show up right away when online), the cached copy when offline.
// three.js from jsDelivr and the Google fonts: cache first, since those URLs are pinned to a version.
const CACHE = 'helldiver-v2';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './voice/coach.mp3?v=2', './voice/coach.json?v=2',
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'];
const PINNED = ['https://cdn.jsdelivr.net/npm/three@', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {})))));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      // Only our own old caches: the other apps on this site keep theirs.
      .then(keys => Promise.all(keys.filter(k => k.startsWith('helldiver-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;
  if (PINNED.some(p => url.startsWith(p))){
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(resp => {
      if (resp.ok || resp.type === 'opaque'){ const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return resp;
    })));
    return;
  }
  if (new URL(url).origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(resp => {
      if (resp.ok){ const copy = resp.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return resp;
    }).catch(() => caches.match(req, { ignoreSearch:true }).then(hit => hit || caches.match('./index.html')))
  );
});
