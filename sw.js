// 온라인이면 항상 최신 파일을, 오프라인이면 저장해 둔 파일을 보여 준다
const CACHE = 'medterms-v1';
const FILES = ['./', 'manifest.webmanifest', 'img/icon-180.png', 'img/icon-192.png',
  ...['boy', 'bust', 'idle', 'idle_c', 'iks_v', 'point', 'push', 'shock', 'squat', 'squat_c',
    'stop', 'three', 'thumb', 'two', 'x1'].map(n => `img/${n}.webp`)];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('medterms-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && r.status === 200) {
      const copy = r.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
