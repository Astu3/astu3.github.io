// Helldiver Shift offline support.
// The page itself: network first (updates show up right away when online), the cached copy when offline.
// three.js from jsDelivr, the Google fonts, the coach's recording and the instruments: cache first, since those URLs are pinned to a version.
const V = 11;   // the version of the coach's recording and the instruments: the same number as VOICE_V in index.html
const CACHE = `helldiver-v${V}`;
// Needed to play offline: if any of these fails to download, the new version isn't installed and the old copy stays.
const CORE = ['./', './index.html', `./voice/coach.mp3?v=${V}`, `./voice/coach.json?v=${V}`, `./sound/bank.mp3?v=${V}`, `./sound/bank.json?v=${V}`, 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'];
const EXTRA = ['./manifest.json', './icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png'];
const PINNED = [new URL('./voice/coach.', location.href).href, new URL('./sound/bank.', location.href).href, 'https://cdn.jsdelivr.net/npm/three@', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', e => {
  // 'reload' skips the browser's own cache, which can hold a page up to 10 minutes old
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([
    ...CORE.map(a => c.add(new Request(a, { cache:'reload' }))),
    ...EXTRA.map(a => c.add(a).catch(() => {}))
  ])));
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
    fetch(req, { cache:'no-cache' }).then(resp => {      // always ask the site whether there's something newer
      if (resp.ok){
        const copy = resp.clone(), keep = () => caches.open(CACHE).then(c => c.put(req, copy));
        // Keep a page only if it belongs with the recording in this cache. A newer page waits for its own version to
        // install, so a dropped connection halfway can't leave you offline with a page whose coach is missing.
        if (req.mode === 'navigate' || /\/index\.html$/.test(new URL(url).pathname)) resp.clone().text().then(t => { if (t.includes(`VOICE_V = ${V};`)) return keep(); }).catch(() => {});
        else keep();
      }
      return resp;
    }).catch(() => caches.match(req, { ignoreSearch:true }).then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
  );
});
