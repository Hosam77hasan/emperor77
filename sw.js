/* Emperor Software Development — installability + offline shell */
var CACHE = "emperor-v23";
var CORE = [
  "./",
  "./index.html",
  "./manifest.json?v=23",
  "./assets/og-emperor.jpg",
  "./icons/favicon-32.png?v=23",
  "./icons/icon-192.png?v=23",
  "./icons/icon-512.png?v=23",
  "./icons/icon-192-maskable.png?v=23",
  "./icons/icon-512-maskable.png?v=23",
  "./icons/apple-touch-icon.png?v=23"
];

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(CORE).catch(function () {});
    })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k === CACHE ? null : caches.delete(k);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.headers.get("range")) return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/downloads/") !== -1 || /\.apk$/i.test(url.pathname)) return;

  var isFreshAsset = req.mode === "navigate" ||
    url.pathname.endsWith("/manifest.json") ||
    url.pathname.indexOf("/icons/") !== -1;

  if (isFreshAsset) {
    e.respondWith(
      fetch(req, { cache: "no-cache" }).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit || (req.mode === "navigate" ? caches.match("./index.html") : undefined);
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
