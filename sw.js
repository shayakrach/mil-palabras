// Offline support for Mil palabras. VERSION is the cache name: keep it equal to
// the app version in index.html (<title> and the .ver badge) and bump all three together.
const VERSION = 'mp-v1.74.1';
const CORE = ['./', 'index.html', 'css/app.css', 'data/words.js', 'data/examples.js', 'data/topics.js', 'data/hooks.js', 'data/real.js', 'data/usage.js', 'data/confusions.js', 'js/config.js', 'js/state.js', 'js/engine.js', 'js/store.js', 'js/ui.js', 'js/stories.js', 'js/confusions.js', 'js/share.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Sentence files (sentences/) always come from the network: the app stores what it loads,
  // and a saved copy would hide new files.
  if (new URL(req.url).pathname.includes('/sentences/') || new URL(req.url).pathname.includes('/stories/')) return;
  // The page itself: try the network first so updates arrive, fall back to the saved copy offline.
  // cache:'no-cache' makes the browser check with GitHub Pages every time instead of reusing
  // its own copy for up to 10 minutes (Pages sends max-age=600), so a new version shows at once.
  // (Install above uses cache:'reload' for the same reason, so the offline copy is the new one.)
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(r => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then(x => x.put('index.html', c)); } return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  // The app's own code and data: network first too, so a new page never runs with old files; saved copy offline.
  const url = new URL(req.url);
  if (url.origin === self.location.origin && /\/(js|css|data)\//.test(url.pathname)) {
    e.respondWith(fetch(req.url, {cache: 'no-cache', credentials: 'same-origin'}).then(r => {
      if (!r.ok) return caches.match(req).then(hit => hit || r);
      const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r;
    }).catch(() => caches.match(req)));
    return;
  }
  // Everything else (icons, fonts): saved copy first, then network, and keep a copy.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); }
    return r;
  })));
});
