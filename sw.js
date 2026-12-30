// El reloj de Juan Antonio. Al cambiar algo, sube el numero de version.
const V = 'reloj-v1.0', VID = 'reloj-video-v1.0', PRE = 'reloj-';
const BASE = ['./', 'manifest.webmanifest', 'fondo.jpg', 'plano.jpg', 'arbol.png', 'marchena.jpg', 'portada-video.jpg',
  'icono-180.png', 'icono-192.png', 'icono-512.png', 'fuentes/im-fell-english-sc-latin-400-normal.woff2',
  'fuentes/im-fell-english-latin-400-normal.woff2', 'fuentes/eb-garamond-latin-500-normal.woff2', 'fuentes/eb-garamond-latin-700-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// Solo borra caches propias: en este dominio viven tambien otras aplicaciones.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith(PRE) && n !== V && n !== VID).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => {
  if (e.data === 'video') e.waitUntil(caches.open(VID).then(async c => { if (!await c.match('historia.mp4')) await c.add('historia.mp4'); }).catch(() => {}));
});
async function video(req) {
  const c = await caches.open(VID), r = await c.match('historia.mp4');
  if (!r) return fetch(req);
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  if (!m) return r;
  const b = await r.blob(), n = b.size;
  const a = m[1] ? +m[1] : Math.max(0, n - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  return new Response(b.slice(a, z + 1), { status: 206, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${z}/${n}`, 'Content-Length': String(z - a + 1) } });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('/historia.mp4')) return e.respondWith(video(e.request));
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).catch(() => caches.open(V).then(c => c.match('./'))));
  e.respondWith(caches.open(V).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
