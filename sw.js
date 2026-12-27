// the game has moved: the copy on this phone is put away
addEventListener('install', () => skipWaiting());
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('kachumbar')).map(x => caches.delete(x)))).then(() => registration.unregister())));
