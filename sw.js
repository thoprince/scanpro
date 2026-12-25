// Offline support. The two placeholders are filled in by vite.config.ts.
const VERSION = "11517261f8ef";
const FILES = ["./","assets/cv.worker-COKmwG0_.js","assets/Editor-C9_D3k6b.js","assets/Help-Dtsb46YY.js","assets/index-ARmhy1jl.css","assets/index-DU7HDepk.js","assets/jszip.min-DqjfKd0B.js","assets/pdf-DMamtlx1.js","assets/pdf.worker.min-BPK52Uye.js","assets/pdf.worker.min-CIqJB0yW.mjs","assets/Scan-Ch0Hgt3f.js","assets/Settings-Brdp-Wis.js","assets/src-BOKQizba.js","assets/triangle-exclamation-point-Bj3iBAh-.js","fonts/glyphless.ttf","icons/icon-180.png","icons/icon-192.png","icons/icon-32.png","icons/icon-512.png","icons/icon-maskable-512.png","icons/screen-pc.png","icons/screen-phone.png","index.html","manifest.webmanifest","vendor/opencv.js"];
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
