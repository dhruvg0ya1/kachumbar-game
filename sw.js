// keeps the game playable without internet after the first visit. Pictures come from the store, code always tries the net first
const C = 'kachumbar-16';
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'style.css', 'fonts.css', 'data.js', 'engine.js', 'fx.js', 'ui.js', 'chotu.js', 'songs.js', 'tv.js', 'share.js', 'game.js', 'daily.js', 'site.js'])).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(location.origin)) return; const keep = r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)) } return r };
  e.respondWith(/\/img\//.test(e.request.url) ? caches.match(e.request).then(r => r || fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
