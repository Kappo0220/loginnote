/* ログイン帳 iPhone版：オフラインでも起動できるようにアプリのファイルを端末に保存する
   ※登録したログイン情報はここでは扱わない（アプリのファイルだけ） */
const CACHE = 'loginnote-iphone-v1';   // アプリを更新したら v2, v3… に変える
const FILES = [
  './loginnote_iphone.html',
  './loginnote_iphone.webmanifest',
  './loginnote_iphone_icon_180.png',
  './loginnote_iphone_icon_192.png',
  './loginnote_iphone_icon_512.png',
  './loginnote_iphone_icon_maskable_512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 通信できるときは最新を取得して保存、できないときは保存済みを使う
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
