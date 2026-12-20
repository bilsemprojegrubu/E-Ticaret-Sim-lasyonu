// Çevrimdışı çalışma: aynı kaynaktaki dosyalar önce önbellekten, arkada tazelenerek gelir.
const SURUM = '__SURUM__';
const ONBELLEK = 'eticaret-sim-' + SURUM;
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(ONBELLEK);
    await c.addAll(['./', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon.svg']);
    // sayfanın kullandığı üretilmiş dosyaları (js/css) da önceden al, böylece ilk açılıştan sonra çevrimdışı çalışır
    const html = await (await fetch('./')).text();
    const dosyalar = [...html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]);
    await c.addAll(dosyalar);
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('eticaret-sim-') && k !== ONBELLEK).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'GUNCELLE') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(ONBELLEK).then(async (c) => {
    const eski = await c.match(r, { ignoreVary: true });
    const ag = fetch(r).then((y) => { if (y.ok) c.put(r, y.clone()); return y; }).catch(() => eski);
    return eski || ag;
  }));
});
