/* Service worker: deja la app funcionando sin internet. */
var CACHE = 'quiero-v6';
var SHELL = [
  './',
  'index.html',
  'styles/tokens.css',
  'styles/base.css',
  'styles/home.css',
  'styles/page.css',
  'styles/setup.css',
  'styles/values.css',
  'styles/senas.css',
  'styles/list.css',
  'styles/game.css',
  'styles/dialogs.css',
  'src/main.js',
  'src/dom.js',
  'src/data.js',
  'src/state.js',
  'src/rules.js',
  'src/format.js',
  'src/marks.js',
  'src/router.js',
  'src/pwa.js',
  'src/screens/home.js',
  'src/screens/setup.js',
  'src/screens/game.js',
  'src/screens/values.js',
  'src/screens/senas.js',
  'src/screens/list.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/apple-touch-icon.png'
];
var FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // Tipografías: se guardan la primera vez y se actualizan en segundo plano.
  if (FONT_HOSTS.indexOf(url.hostname) !== -1) {
    e.respondWith(
      caches.open(CACHE).then(function (c) {
        return c.match(req).then(function (hit) {
          var net = fetch(req).then(function (res) { c.put(req, res.clone()); return res; }).catch(function () { return hit; });
          return hit || net;
        });
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Archivos de la app: primero la copia guardada, y se refresca si hay red.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
