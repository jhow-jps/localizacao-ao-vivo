var CACHE = 'mais-perto-v2';
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  var ehIndex = url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  if (ehIndex) {
    // network-first: nunca prender versão antiga do index
    e.respondWith(fetch(e.request).then(function (resp) {
      var copia = resp.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
      return resp;
    }).catch(function () { return caches.match(e.request); }));
  } else {
    e.respondWith(fetch(e.request));
  }
});
