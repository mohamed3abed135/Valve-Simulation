const CACHE_NAME = 'split-range-sim-v1';
const ASSETS = ['./', './index.html', './manifest.json', './icon.png'];

// تفعيل التحديث فوراً بدون انتظار
self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});

// مسح أي كاش قديم خاص بالتطبيق ده بس والسيطرة فوراً
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith('split-range-sim-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

// استراتيجية Network-First: يجيب الجديد من GitHub الأول، ولو مفيش نت يفتح من الكاش
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200) {
          const resClone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, resClone));
        }
        return networkRes;
      })
      .catch(() => caches.match(e.request))
  );
});
