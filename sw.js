// Offline support: keeps a copy of the app on the phone.
const VERSION = 'bcu-v5';
const FILES = ['./', 'index.html', 'styles.css', 'manifest.webmanifest', 'js/app.js', 'js/db.js', 'js/text.js', 'js/pdf.js',
  'vendor/pdf-lib.min.js', 'vendor/fontkit.umd.min.js', 'fonts/Carlito-Regular.ttf', 'fonts/Carlito-Bold.ttf',
  'fonts/Carlito-Italic.ttf', 'fonts/Carlito-BoldItalic.ttf', 'img/logo.jpg', 'img/stamp.png', 'img/icon-180.png', 'img/icon-192.png', 'img/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  // Use the saved copy straight away (fast, works offline) and refresh it in the background.
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || c.match('index.html');
  }));
});
