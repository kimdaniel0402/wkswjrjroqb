const CACHE = 'ledger-v1';
const FB = 'https://www.gstatic.com/firebasejs/11.6.1/firebase-';
const LOCAL = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png', FB+'app.js', FB+'auth.js', FB+'firestore.js'];
const CDN = ['https://cdn.tailwindcss.com/', 'https://cdn.jsdelivr.net/npm/dayjs@1.11.10/dayjs.min.js', 'https://cdn.jsdelivr.net/npm/dayjs@1.11.10/locale/ko.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(async c => {
  await c.addAll(LOCAL);
  await Promise.all(CDN.map(async u => c.put(u, await fetch(u, { mode: 'no-cors' }))));
  await self.skipWaiting();
})));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    // 내 파일: 최신 우선, 실패하면 저장본
    e.respondWith(fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })));
  } else if (LOCAL.includes(url.href) || CDN.includes(url.href)) {
    e.respondWith(caches.match(url.href).then(hit => hit || fetch(e.request)));
  }
});
