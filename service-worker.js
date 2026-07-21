const CACHE = "personal-pro-hub-v4-shareable";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/main.css",
  "./js/app.js",
  "./assets/icons/icon.svg",
  "./assets/wallpapers/space.svg",
  "./assets/wallpapers/sunset.svg",
  "./assets/wallpapers/ocean.svg",
  "./assets/wallpapers/forest.svg",
  "./assets/wallpapers/thunder.svg",
  "./assets/wallpapers/anime.svg",
  "./assets/wallpapers/gaming.svg",
  "./assets/wallpapers/industrial.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", event => {
  event.respondWith(
    caches.match(event.request).then(cached =>
      cached || fetch(event.request).catch(() => caches.match("./index.html"))
    )
  );
});
