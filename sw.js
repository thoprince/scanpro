// Offline support. The two placeholders are filled in by vite.config.ts.
const VERSION = "7ca6d64d94fb";
const FILES = ["./","assets/cv.worker-D54V-3VQ.js","assets/Editor-lk3bvE1_.js","assets/Help-4p7_ACnB.js","assets/index-DJ70FM90.js","assets/index-EzAw7z_k.css","assets/jszip.min-DrAan01L.js","assets/pdf-DMamtlx1.js","assets/pdf.worker.min-BPK52Uye.js","assets/pdf.worker.min-CIqJB0yW.mjs","assets/Scan-DyeJ_N8v.js","assets/Settings-D0M5saqf.js","assets/src-DsvDsDsw.js","assets/triangle-exclamation-point-Ci5NuO0-.js","fonts/glyphless.ttf","icons/icon-180.png","icons/icon-192.png","icons/icon-32.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest","vendor/opencv.js"];
const CACHE = `vdm-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('vdm-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const store = async (res) => {
    if (res.ok && res.status === 200) (await caches.open(CACHE)).put(request, res.clone());
    return res;
  };
  if (request.mode === 'navigate') {
    // Newest version when online, the saved one when not.
    e.respondWith(fetch(request).catch(() => caches.match('./', { cacheName: CACHE })));
    return;
  }
  e.respondWith(caches.match(request, { cacheName: CACHE }).then((hit) => hit || fetch(request).then(store)));
});
