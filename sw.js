/* Hesabat Personal — service worker (offline shell).
   Bump CACHE when any file below changes. Paths are relative so the app works
   from any sub-path (GitHub Pages project site, a folder, the domain root).

   2.46: FILES is no longer written by hand. web/build-web.sh fills it from what is really in
   dist/ while it builds, so a file added to the app (shot.js, shot-css.js, pdf-web.js, a font)
   is precached without anyone remembering to list it. The hand-kept list is how the offline
   shell ended up without the long-screenshot files. */
var CACHE = 'hesabat-web-2.73-1';
var FILES = [
  "./",
  "./index.html",
  "./actions.js",
  "./app.css",
  "./core.js",
  "./manifest.webmanifest",
  "./native-web.js",
  "./pdf-web.js",
  "./pdfimport.js",
  "./reports.js",
  "./shot-css.js",
  "./shot.js",
  "./views.js",
  "./xlsx.js",
  "./fonts/IBMPlexSansArabic-Bold.woff2",
  "./fonts/IBMPlexSansArabic-Regular.woff2",
  "./fonts/IBMPlexSansArabic-SemiBold.woff2",
  "./fonts/OFL.txt",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-32.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png"
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(FILES);
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') { return; }
  var sameOrigin = true;
  try {
    sameOrigin = new URL(req.url).origin === self.location.origin;
  } catch (err) { sameOrigin = false; }
  if (!sameOrigin) { return; }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) { return hit; }
      return fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
