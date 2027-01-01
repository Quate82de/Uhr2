// Legt die ganze App auf dem Gerät ab, damit sie ohne Internet startet.
// Version und Dateiliste hat github-seite.mjs eingesetzt.
const CACHE = 'uhrenpferd-0c888bd4673b';
const DATEIEN = ["./","icon-180.png"];

const fuellen = () => caches.open(CACHE).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' }))));

self.addEventListener('install', e => {
  e.waitUntil(fuellen().then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('uhrenpferd-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const start = e.request.mode === 'navigate';
  const suche = start ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(suche, { ignoreSearch: true })).then(r => {
    // Liegt eine andere App unter derselben Domain, kann sie unseren Speicher leeren. Dann beim Start neu füllen.
    if (!r && start) e.waitUntil(fuellen().catch(() => {}));
    return r || fetch(e.request);
  }));
});
