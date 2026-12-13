// Schreibt sw.js mit der Liste aller Dateien für den Offline-Betrieb. Aufruf nach jeder Änderung: node werkzeug/sw-liste.mjs <Version>
import { readdirSync, statSync, writeFileSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dateien = ['./', 'index.html', 'manifest.webmanifest', 'shared/zugang.json'];
const lauf = (d) => { for (const n of readdirSync(d).sort()) { const p = d + '/' + n; if (statSync(p).isDirectory()) lauf(p); else if (/\.(js|css|svg|png|json|html)$/.test(n)) dateien.push(p); } };
for (const d of ['css', 'js', 'icons', 'zugang']) lauf(d);
const h = createHash('sha256'); for (const f of dateien.slice(1)) h.update(readFileSync(f));
const version = (process.argv[2] ?? '0') + '-' + h.digest('hex').slice(0, 10);
writeFileSync('sw.js', `// Offline-Betrieb: alle Dateien der Werkbank im Zwischenspeicher. Erzeugt von werkzeug/sw-liste.mjs – nicht von Hand ändern.
const VERSION = '${version}';
const DATEIEN = ${JSON.stringify(dateien)};
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // Zugangseinstellung immer frisch versuchen, sonst aus dem Speicher
  if (u.pathname.endsWith('shared/zugang.json')) { e.respondWith(fetch(e.request).catch(() => caches.match(e.request))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? fetch(e.request)));
});
`);
console.log(version, dateien.length + ' Dateien');
