/* Offline support. Installs fetch past the browser's HTTP cache (GitHub Pages caches files for 10 min),
   and every request revalidates in the background, so a new upload reaches phones on the next open. */
const CACHE = 'plan-pro-v4';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/data.js', 'js/plan.js', 'js/store.js', 'js/audio.js', 'js/fx.js', 'js/charts.js', 'js/body.js', 'js/masks.js',
  'img/anatomia.jpg', 'img/icon.svg', 'img/icon-192.png', 'img/icon-512.png', 'img/apple-touch-icon.png', 'manifest.webmanifest'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !fonts) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(fonts ? req : new Request(req, { cache: 'no-cache' }))
      .then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; })
      .catch(() => hit || (req.mode === 'navigate' ? c.match('index.html') : undefined));
    if (req.mode === 'navigate') return net.then(r => r || hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
