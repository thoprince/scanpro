// Offline support. The two placeholders are filled in by vite.config.ts.
const VERSION = "6d70a38ed21e-ui6";
const FILES = ["./","assets/convert-PBEtiIDD.js","assets/cv.worker-B3_GracA.js","assets/Editor-BZwcITe9.js","assets/Help-BQ5VwYIK.js","assets/index-Cv8Vv9yY.css","assets/index-DLWTc-L5.js","assets/jszip.min-DwMhZ6Wm.js","assets/pdf-DMamtlx1.js","assets/pdf.worker.min-BPK52Uye.js","assets/pdf.worker.min-CIqJB0yW.mjs","assets/Scan-zuWsBsic.js","assets/Settings-CdlGWt02.js","assets/src-pu8xEVSa.js","assets/triangle-exclamation-point-CS-cKdIZ.js","fonts/glyphless.ttf","icons/icon-180.png","icons/icon-192.png","icons/icon-32.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/screen-pc.png","icons/screen-phone.png","index.html","manifest.webmanifest","theme/banner-dark.webp","theme/banner-light.webp","theme/bg-dark-tall.webp","theme/bg-dark-wide.webp","theme/bg-light-tall.webp","theme/bg-light-wide.webp","vendor/ai/corners.ort","vendor/ai/ort-wasm.js","vendor/ai/ort-wasm.wasm","vendor/ai/ort.js","vendor/opencv.js"];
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
