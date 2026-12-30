// Macht das Spiel offline spielbar. VERSION muss dieselbe Zahl sein wie hinter ?v= in index.html (node test/version.js prüft und setzt sie)
const VERSION = 26, LAGER = 'wwb-' + VERSION, SKRIPTE = ['engine', 'levels', 'eigen', 'fortschritt', 'sprache', 'render', 'sonder', 'skins', 'effekte', 'netz', 'musik', 'ton', 'sieg', 'server', 'messung', 'ui', 'editor', 'konto', 'feedback'].map(n => `${n}.js?v=${VERSION}`);
const ALLES = ['./', ...SKRIPTE, `gefuehl.css?v=${VERSION}`, `eigen.css?v=${VERSION}`, 'peerjs.min.js', 'manifest.webmanifest', 'datenschutz.html', 'app/grandstander.woff2', 'app/nunito.woff2', 'app/icon-192.png', 'app/icon-512.png', 'app/favicon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(LAGER).then(c => c.addAll(ALLES.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('wwb-') && n !== LAGER).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin) return;
  // Die Seite selbst: frisch aus dem Netz, nach 4 Sekunden oder ohne Internet aus dem Lager
  if (r.mode === 'navigate') { e.respondWith((async () => { const lager = () => caches.match('./'); try { const a = await Promise.race([fetch(r), new Promise((_, n) => setTimeout(n, 4000))]); return a.ok ? a : await lager() || a; } catch (x) { return await lager() || fetch(r); } })()); return; }
  e.respondWith(caches.match(r).then(a => a || fetch(r)));
});
