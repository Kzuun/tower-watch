/* Tower Watch uten nett. Siden hentes alltid fra nettet først, så nye versjoner kommer med en gang, og fra lageret når nettet mangler.
   Alt under api/ går rett til nettet og røres aldri her. */
const STORE = 'towerwatch-1', HOME = new URL('./', self.location).href, API = new URL('api/', self.location).href;
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(STORE).then(c => c.addAll([HOME, 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(u => new Request(u, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('towerwatch-') && k !== STORE) await caches.delete(k); await self.clients.claim(); })()));
const save = async (key, r) => { if (r.ok) { const c = await caches.open(STORE); await c.put(key, r.clone()); } return r; };
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.url.startsWith(API)) return;
  const font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com', mine = q.url.startsWith(HOME); if (!font && !mine) return;
  // Skriftene endrer seg ikke, så de kommer fra lageret når de er der
  if (font) { e.respondWith(caches.match(q.url).then(hit => hit || fetch(q.url, { mode: 'cors', credentials: 'omit' }).then(r => save(q.url, r)))); return; }
  const key = q.mode === 'navigate' ? HOME : q.url;
  const net = fetch(q).then(r => r.redirected ? r : save(key, r));
  const late = new Promise(ok => setTimeout(ok, 4000)).then(() => caches.match(key)); // tregt nett: vis det vi har
  e.respondWith((async () => { const r = await Promise.race([net.catch(() => null), late]); return r || await caches.match(key) || net; })());
  e.waitUntil(net.catch(() => {}));
});
