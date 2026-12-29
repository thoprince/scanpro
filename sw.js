// Offline support. The two placeholders are filled in by vite.config.ts.
const VERSION = "28b9e9505c78";
const FILES = ["./","assets/cv.worker-B-HXl_7q.js","assets/Editor-CfEOv7uf.js","assets/Help-CPF3ULvK.js","assets/index-BF9-ibY9.js","assets/index-BR2VSPz-.css","assets/jszip.min-BlmUKQeE.js","assets/pdf-DMamtlx1.js","assets/pdf.worker.min-BPK52Uye.js","assets/pdf.worker.min-CIqJB0yW.mjs","assets/Scan-C75HswP6.js","assets/Settings-Dt7nHdne.js","assets/src-DU3FApyB.js","assets/triangle-exclamation-point-CPTCM2g0.js","fonts/glyphless.ttf","icons/icon-180.png","icons/icon-192.png","icons/icon-32.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/screen-pc.png","icons/screen-phone.png","index.html","manifest.webmanifest","vendor/ai/corners.ort","vendor/ai/ort-wasm.js","vendor/ai/ort-wasm.wasm","vendor/ai/ort.js","vendor/opencv.js"];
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
