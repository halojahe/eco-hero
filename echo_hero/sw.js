const CACHE_NAME = "eco-hero-v1";

const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./style.css?v=4",
  "./questions.js?v=2",
  "./game.js?v=2",
  "./manifest.json",
  "./Assets/icon-192.png",
  "./Assets/icon-512.png",
  "./Assets/echo_point.png",
  "./Assets/map.png",
  "./Assets/road.png",
  "./Assets/spinner_wheel.png",
  "./Assets/jarum.png",
  "./Assets/pion_hijau.png",
  "./Assets/pion_biru.png",
  "./Assets/pion_orange.png",
  "./Assets/pion_merah.png",
  "./Assets/kartu/kartu_hijau_png.png",
  "./Assets/kartu/kartu_kuning_png.png",
  "./Assets/kartu/kartu_merah_png.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request)
        .then((networkResponse) => {
          if (
            !networkResponse ||
            networkResponse.status !== 200 ||
            networkResponse.type !== "basic"
          ) {
            return networkResponse;
          }
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return networkResponse;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});
