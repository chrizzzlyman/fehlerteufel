// Offline-Betrieb: alle Dateien beim ersten Besuch speichern. Bei Änderungen VERSION erhöhen.
const VERSION = "fehlerteufel-v8";
const DATEIEN = [
  "./", "index.html", "css/app.css", "manifest.webmanifest", "data/lexikon.js",
  "js/app.js", "js/analyse.js", "js/karten.js", "js/klassifizieren.js", "js/lexikon-index.js",
  "js/plan.js", "js/regeln.js", "js/schwerpunkte.js", "js/speicher.js", "js/vergabe.js", "js/vorschlag.js",
  "icons/icon-192.png", "icons/icon-512.png",
  "fonts/andika-400.woff2", "fonts/andika-700.woff2", "fonts/bricolage-600.woff2", "fonts/bricolage-800.woff2",
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((namen) => Promise.all(namen.filter((n) => n.startsWith("fehlerteufel-") && n !== VERSION).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});
// Netz zuerst (damit Aktualisierungen ankommen), sonst Zwischenspeicher
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request)
      .then((antwort) => {
        if (antwort.ok) {
          const kopie = antwort.clone();
          caches.open(VERSION).then((c) => c.put(e.request, kopie));
        }
        return antwort;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
