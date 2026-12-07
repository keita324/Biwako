/* びわ湖大花火大会 2026 — service worker (offline support)
 * 更新時は VERSION を上げてください。 */
var VERSION = "biwako-2026-v3";
var CORE = VERSION + "-core";
var RUNTIME = VERSION + "-rt";
var FONTS = "biwako-fonts"; // versionless: fonts rarely change

var PRECACHE = [
  "./",
  "./index.html",
  "./guide.html",
  "./css/style.css",
  "./js/seats.js",
  "./js/main.js",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./img/hero.jpg",
  "./img/hero-sp.jpg",
  "./img/lake.jpg",
  "./img/p-white.jpg",
  "./img/water.jpg",
  "./img/water-sp.jpg",
  "./img/p-color.jpg",
  "./img/final.jpg",
  "./img/final-sp.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CORE).then(function (c) { return c.addAll(PRECACHE); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CORE && k !== RUNTIME && k !== FONTS;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (e) {
  if (e.data === "skipWaiting") self.skipWaiting();
  // page sends the font files it already loaded, so they work offline too
  if (e.data && e.data.type === "cacheUrls" && Array.isArray(e.data.urls)) {
    e.waitUntil(caches.open(FONTS).then(function (c) {
      return Promise.all(e.data.urls.map(function (u) {
        return c.match(u).then(function (hit) {
          if (hit) return;
          return fetch(u, { mode: u.indexOf("fonts.gstatic.com") > -1 ? "cors" : "no-cors" })
            .then(function (r) { if (r.ok || r.type === "opaque") return c.put(u, r); })
            .catch(function () {});
        });
      }));
    }));
  }
});

function isFont(url) {
  return url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Google Fonts: cache-first
  if (isFont(url)) {
    e.respondWith(
      caches.open(FONTS).then(function (c) {
        return c.match(req).then(function (hit) {
          return hit || fetch(req).then(function (r) {
            if (r.ok || r.type === "opaque") c.put(req, r.clone());
            return r;
          }).catch(function () { return new Response("", { status: 504 }); });
        });
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return; // purchase sites etc. → network only

  // pages: network-first (fresh info), fall back to cache offline
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (r) {
        var copy = r.clone();
        caches.open(RUNTIME).then(function (c) { c.put(req, copy); });
        return r;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match("./index.html");
        });
      })
    );
    return;
  }

  // static assets: stale-while-revalidate
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (r) {
        if (r.ok) {
          var copy = r.clone();
          caches.open(CORE).then(function (c) { c.put(req, copy); });
        }
        return r;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
