/* Mathling's service worker: keeps a copy of the app so it works offline.
   Pages: try the network first so updates arrive straight away, and fall back to the copy offline.
   Everything else (styles, scripts, fonts, icons): use the copy at once and refresh it in the background.
   VERSION must match the latest version in CHANGELOG.md, and every file in SHELL must exist (the tests check both).
   Changing VERSION is what tells phones a new version exists. */
const VERSION = "mathling-v0.16.0";
const SHELL = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "assets/styles.css",
  "assets/js/app.js",
  "assets/js/store.js",
  "assets/js/players.js",
  "assets/js/curriculum.js",
  "assets/js/engine.js",
  "assets/js/progress.js",
  "assets/js/practice.js",
  "assets/js/visuals.js",
  "assets/js/shapes.js",
  "assets/js/vendor/bezel-charts.js",
  "assets/js/feedback.js",
  "assets/js/skills/index.js",
  "assets/js/skills/place-value.js",
  "assets/js/skills/add-subtract.js",
  "assets/js/skills/multiply-divide.js",
  "assets/js/skills/multiply-divide-y5-y6.js",
  "assets/js/skills/fractions.js",
  "assets/js/skills/fractions-y5-y6.js",
  "assets/js/skills/measurement.js",
  "assets/js/skills/measurement-y5-y6.js",
  "assets/js/skills/geometry.js",
  "assets/js/skills/geometry-y5-y6.js",
  "assets/js/skills/statistics.js",
  "assets/js/skills/ratio-algebra.js",
  "assets/js/skills/problem-solving.js",
  "assets/js/tables.js",
  "assets/fonts/lexend-latin-wght-normal.woff2",
  "assets/fonts/lexend-latin-ext-wght-normal.woff2",
  "assets/icons/favicon.svg",
  "assets/icons/icon-192.png",
];

self.addEventListener("install", (event) => {
  // cache: "reload" skips the browser's own short-term cache, so a new version never stores yesterday's files.
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => cache.addAll(SHELL.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return; // leave other sites alone

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put("index.html", copy)); }
          return res;
        })
        .catch(() => caches.match("index.html")),
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      const update = fetch(req)
        .then((res) => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); } return res; })
        .catch(() => cached);
      return cached || update;
    }),
  );
});
