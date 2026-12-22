// Application installable : garde une copie des pages du site pour les ouvrir sans internet.
// Pages et fichiers du site : d'abord internet (toujours à jour), sinon la copie gardée.
// Polices Google : copie gardée d'abord. Script Google (textes) : jamais touché (data-manager a son propre cache).
var CACHE = 'kwh-v1';
self.addEventListener('install', function(e) {
  e.waitUntil(caches.open(CACHE).then(function(c) {
    return c.addAll(['/medit/accueil.html', '/medit/connexion.html', '/medit/header.html', '/medit/session.js', '/medit/site.css', '/medit/config.js', '/medit/data-manager.js']).catch(function() {});
  }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e) {
  e.waitUntil(caches.keys().then(function(k) {
    return Promise.all(k.filter(function(n) { return n !== CACHE; }).map(function(n) { return caches.delete(n); }));
  }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(function(r) {
      return r || fetch(req).then(function(rep) { var copie = rep.clone(); caches.open(CACHE).then(function(c) { c.put(req, copie); }); return rep; });
    }));
    return;
  }
  if (url.origin !== location.origin || url.pathname.indexOf('/medit/') !== 0) return;
  e.respondWith(fetch(req).then(function(rep) {
    if (rep.ok) { var copie = rep.clone(); caches.open(CACHE).then(function(c) { c.put(req, copie); }); }
    return rep;
  }).catch(function() {
    return caches.match(req, { ignoreSearch: true }).then(function(r) { return r || caches.match('/medit/accueil.html'); });
  }));
});
