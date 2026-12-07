/* Cho bản web chạy được khi không có mạng (sau lần mở đầu tiên).
 * Đổi PHIEN_BAN mỗi khi sửa file web để máy người dùng tải bản mới. */
var PHIEN_BAN = 'sothuchi-web-7bfb1a5';
var CAC_FILE = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(PHIEN_BAN).then(function (c) { return c.addAll(CAC_FILE); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ds) {
    return Promise.all(ds.filter(function (k) { return k !== PHIEN_BAN; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã lưu. */
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) { return; }
  e.respondWith(
    fetch(e.request).then(function (res) {
      if (res && res.ok) {
        var banSao = res.clone();
        caches.open(PHIEN_BAN).then(function (c) { c.put(e.request, banSao); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true }).then(function (r) {
        return r || caches.match('index.html');
      });
    })
  );
});
