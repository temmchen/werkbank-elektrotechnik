// Ganzer Ablauf gegen den echten Worker in `wrangler dev --local` (kein Konto, kein Netz, Wegwerf-Speicher).
// Aufruf im Ordner server/: `npm run ablauf` (nach `npm install`) oder mit einem vorhandenen wrangler:
//   WRANGLER=/pfad/zu/node_modules/.bin/wrangler node tests/ablauf-lokal.mjs
// Spielt: Passkey einrichten → Einladung → Gast fragt an → wartet → Zulassen → Zeichen gültig → Sperren → ungültig;
// dann Zugang mit Passwort (anlegen, anmelden, neues Passwort), Koppeln der iPhone-App (ohne Origin) und
// „Zugang beantragen“ (Schalter, Antrag, Freigabe), docs/LIZENZEN.md.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { TestAuthenticator } from './hilfe/authenticator.mjs';

const ordner = join(dirname(fileURLToPath(import.meta.url)), '..');
const URSPRUNG = 'http://localhost:8080';
const EINRICHTUNG = 'ablauf-einrichtung-nur-lokal';

const freierPort = () => new Promise((ok, fehler) => {
  const s = createServer();
  s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); });
  s.on('error', fehler);
});

const wrangler = process.env.WRANGLER || join(ordner, 'node_modules', '.bin', 'wrangler');
if (!existsSync(wrangler)) {
  console.error('wrangler fehlt: im Ordner server/ einmal `npm install` ausführen oder WRANGLER=… setzen.');
  process.exit(2);
}

const port = await freierPort();
const speicher = mkdtempSync(join(tmpdir(), 'werkbank-zugang-'));
const vars = { SIGNATUR: 'ablauf-signatur-nur-lokal-0123456789', EINRICHTUNG, RP_ID: 'localhost', JURISDICTION: '' };
const args = ['dev', '--local', '--ip', '127.0.0.1', '--port', String(port), '--inspector-port', String(await freierPort()),
  '--persist-to', speicher, '--show-interactive-dev-session=false', '--log-level', 'error'];
for (const [k, v] of Object.entries(vars)) args.push('--var', `${k}:${v}`);
const kind = spawn(wrangler, args, {
  cwd: ordner, detached: true, stdio: ['ignore', 'pipe', 'pipe'],
  env: { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_HIDE_BANNER: 'true', CI: '1' },
});
let fehlerText = '';
kind.stderr.on('data', (d) => { fehlerText += d; });
const beenden = () => {
  try { process.kill(-kind.pid, 'SIGTERM'); } catch { /* schon beendet */ }
  try { rmSync(speicher, { recursive: true, force: true }); } catch { /* egal */ }
};
process.on('exit', beenden);

const basis = `http://127.0.0.1:${port}`;
const start = Date.now();
for (;;) {
  try { if ((await fetch(basis + '/api/status')).ok) break; } catch { /* noch nicht bereit */ }
  if (Date.now() - start > 60_000) { console.error('Server startet nicht:', fehlerText.slice(0, 800)); process.exit(1); }
  await new Promise((r) => setTimeout(r, 250));
}

async function api(pfad, body = {}, token, ursprung = URSPRUNG) {
  const headers = { 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.2.2.2' };
  if (ursprung) headers.Origin = ursprung;
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(basis + pfad, { method: 'POST', headers, body: JSON.stringify(body) });
  return { status: r.status, daten: await r.json(), cors: r.headers.get('access-control-allow-origin') };
}

const schritt = (text) => console.log('✔', text);
try {
  // Einrichtung
  assert.equal((await api('/api/passkey/registrieren/optionen', { einrichtung: 'falsch' })).status, 403);
  const a = await TestAuthenticator.neu();
  const o = await api('/api/passkey/registrieren/optionen', { einrichtung: EINRICHTUNG });
  assert.equal(o.status, 200);
  assert.equal(o.cors, URSPRUNG);
  const reg = await api('/api/passkey/registrieren', { vorgang: o.daten.vorgang, antwort: await a.registrieren(o.daten.optionen, { ursprung: URSPRUNG }) });
  assert.equal(reg.status, 200, JSON.stringify(reg.daten));
  assert.equal((await api('/api/passkey/registrieren/optionen', { einrichtung: EINRICHTUNG })).daten.fehler, 'einrichtung_gesperrt');
  schritt('Passkey mit Einrichtungscode eingerichtet, danach gesperrt');

  // Anmelden
  const ao = await api('/api/passkey/anmelden/optionen');
  const an = await api('/api/passkey/anmelden', { vorgang: ao.daten.vorgang, antwort: await a.anmelden(ao.daten.optionen, { ursprung: URSPRUNG, zaehler: 0 }) });
  assert.equal(an.status, 200);
  const sitzung = an.daten.sitzung;
  assert.equal((await api('/api/verwaltung/uebersicht', {})).status, 401);
  schritt('Anmelden mit Passkey; Verwaltung ohne Anmeldung abgelehnt');

  // Einladung und Gast
  const e = (await api('/api/verwaltung/einladung-neu', { bezeichnung: '1GIGF', bis: new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10) }, sitzung)).daten.einladung;
  const g = await api('/api/gast/anfrage', { einladung: e.code, name: 'Lea', geraet: 'G'.repeat(22) });
  assert.equal(g.daten.zustand, 'wartet');
  assert.equal((await api('/api/gast/status', { gast: g.daten.gast, schluessel: g.daten.schluessel })).daten.zustand, 'wartet');
  const ue = await api('/api/verwaltung/uebersicht', {}, sitzung);
  assert.equal(ue.daten.offen, 1);
  schritt('Einladung angelegt, Gast wartet, Lehrkraft sieht die Anfrage');

  await api('/api/verwaltung/gast-setzen', { gast: g.daten.gast, zustand: 'frei' }, sitzung);
  const f = await api('/api/gast/status', { gast: g.daten.gast, schluessel: g.daten.schluessel });
  assert.equal(f.daten.zustand, 'frei');
  assert.equal((await api('/api/zeichen/pruefen', { zeichen: f.daten.zeichen })).daten.gueltig, true);
  schritt('Zugelassen → Zeichen gültig');

  await api('/api/verwaltung/gast-setzen', { gast: g.daten.gast, zustand: 'gesperrt' }, sitzung);
  assert.equal((await api('/api/zeichen/pruefen', { zeichen: f.daten.zeichen })).daten.gueltig, false);
  schritt('Gesperrt → Zeichen sofort ungültig');

  const fremd = await fetch(basis + '/api/zeichen/pruefen', { method: 'POST', headers: { Origin: 'https://boese.example' }, body: '{}' });
  assert.equal(fremd.status, 403);
  schritt('Fremder Ursprung abgewiesen');

  // Zugang mit Passwort
  const st = await (await fetch(basis + '/api/status')).json();
  assert.equal(st.version, '1.4.0');
  const ln = await api('/api/verwaltung/lizenz-neu', { name: 'Marc Weber', art: 'schueler', bis: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10) }, sitzung);
  assert.equal(ln.status, 200, JSON.stringify(ln.daten));
  assert.equal(ln.daten.lizenz.kennung, 'marc.weber');
  assert.match(ln.daten.passwort, /^[a-z2-9]{4}-[a-z2-9]{4}-[a-z2-9]{4}$/);
  const falsch = await api('/api/lizenz/anmelden', { kennung: 'marc.weber', passwort: 'falsch-falsch' });
  const unbekannt = await api('/api/lizenz/anmelden', { kennung: 'niemand', passwort: 'falsch-falsch' });
  assert.deepEqual([falsch.status, falsch.daten, unbekannt.status, unbekannt.daten], [401, { fehler: 'anmeldung' }, 401, { fehler: 'anmeldung' }]);
  const t0 = Date.now();
  const gut = await api('/api/lizenz/anmelden', { kennung: 'MARC.WEBER', passwort: ` ${ln.daten.passwort.toUpperCase()} ` });
  const dauer = Date.now() - t0;
  assert.equal(gut.status, 200, JSON.stringify(gut.daten));
  assert.deepEqual([gut.daten.name, gut.daten.art], ['Marc Weber', 'schueler']);
  const gp = await api('/api/zeichen/pruefen', { zeichen: gut.daten.zeichen });
  assert.deepEqual([gp.daten.gueltig, gp.daten.art, gp.daten.name], [true, 'schueler', 'Marc Weber']);
  schritt(`Zugang angelegt, Anmeldung (PBKDF2 im Worker, ${dauer} ms), falsches Passwort und unbekannter Name gleich abgewiesen`);
  assert.equal((await api('/api/lizenz/anmelden', { kennung: 'marc.weber', passwort: ln.daten.passwort }, null, null)).status, 403);
  schritt('Anmeldung ohne Origin abgewiesen');

  // iPhone-App koppeln (ohne Origin wie die App)
  const code = await api('/api/verwaltung/app-code', {}, sitzung);
  assert.match(code.daten.code, /^\d{8}$/);
  const kop = await api('/api/app/koppeln', { code: code.daten.code, geraet: 'iPhone von Tom' }, null, null);
  assert.equal(kop.status, 200, JSON.stringify(kop.daten));
  assert.equal(kop.cors, null);
  assert.equal((await api('/api/app/koppeln', { code: code.daten.code, geraet: 'iPhone' }, null, null)).daten.fehler, 'code');
  const app = kop.daten.schluessel;
  const ua = await api('/api/verwaltung/uebersicht', {}, app, null);
  assert.equal(ua.status, 200);
  assert.deepEqual([ua.daten.lizenzen.length, ua.daten.apps.length, ua.daten.apps[0].geraet], [1, 1, 'iPhone von Tom']);
  assert.ok(!JSON.stringify(ua.daten).includes('salz') && !JSON.stringify(ua.daten).includes('hash'));
  assert.equal((await api('/api/verwaltung/app-code', {}, app, null)).status, 403);
  schritt('App gekoppelt (Code einmalig), Übersicht mit App-Schlüssel ohne Origin, kein Koppel-Code für die App');

  const np = await api('/api/verwaltung/lizenz-passwort', { lizenz: ln.daten.lizenz.id }, app, null);
  assert.equal(np.status, 200);
  assert.deepEqual((await api('/api/zeichen/pruefen', { zeichen: gut.daten.zeichen })).daten, { gueltig: false, grund: 'widerrufen' });
  assert.equal((await api('/api/lizenz/anmelden', { kennung: 'marc.weber', passwort: np.daten.passwort })).status, 200);
  await api('/api/verwaltung/lizenz-aendern', { lizenz: ln.daten.lizenz.id, zustand: 'gesperrt' }, app, null);
  assert.equal((await api('/api/lizenz/anmelden', { kennung: 'marc.weber', passwort: np.daten.passwort })).status, 403);
  schritt('Neues Passwort aus der App: altes Zeichen ungültig; gesperrt → 403');

  assert.equal((await api('/api/verwaltung/app-entkoppeln', { app: ua.daten.apps[0].id }, sitzung)).status, 200);
  assert.equal((await api('/api/verwaltung/uebersicht', {}, app, null)).status, 401);
  assert.equal((await api('/api/verwaltung/lizenz-loeschen', { lizenz: ln.daten.lizenz.id }, sitzung)).status, 200);
  schritt('Entkoppelt → App-Schlüssel ungültig; Zugang gelöscht');

  // Zugang beantragen
  assert.deepEqual((await api('/api/lage')).daten, { antraege: false });
  assert.equal((await api('/api/antrag/stellen', { name: 'Lea Muster', passwort: 'mein passwort 1' })).daten.fehler, 'aus');
  assert.deepEqual((await api('/api/verwaltung/einstellung', { antraege: true }, sitzung)).daten, { antraege: true });
  assert.deepEqual((await api('/api/lage')).daten, { antraege: true });
  const antr = await api('/api/antrag/stellen', { name: 'Lea Muster', passwort: 'Mein Passwort 1', notiz: '2GIGF' });
  assert.equal(antr.status, 200, JSON.stringify(antr.daten));
  assert.equal(antr.daten.kennung, 'lea.muster');
  assert.equal((await api('/api/antrag/status', { antrag: antr.daten.antrag, schluessel: antr.daten.schluessel })).daten.zustand, 'beantragt');
  assert.equal((await api('/api/antrag/status', { antrag: antr.daten.antrag, schluessel: 'falsch' })).status, 404);
  assert.deepEqual((await api('/api/lizenz/anmelden', { kennung: 'lea.muster', passwort: 'mein passwort 1' })).daten, { fehler: 'wartet' });
  const ueb = await api('/api/verwaltung/uebersicht', {}, sitzung);
  assert.deepEqual([ueb.daten.antraege, ueb.daten.offen, ueb.daten.lizenzen[0].zustand, ueb.daten.lizenzen[0].notiz], [true, 1, 'beantragt', '2GIGF']);
  schritt('Schalter an, Antrag gestellt, wartet (Anmeldung 403), Lehrkraft sieht ihn');
  assert.equal((await api('/api/verwaltung/lizenz-aendern', { lizenz: antr.daten.antrag, zustand: 'aktiv' }, sitzung)).daten.fehler, 'bis');
  const bisTag = new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10);
  assert.equal((await api('/api/verwaltung/lizenz-aendern', { lizenz: antr.daten.antrag, zustand: 'aktiv', bis: bisTag }, sitzung)).status, 200);
  const fr = await api('/api/antrag/status', { antrag: antr.daten.antrag, schluessel: antr.daten.schluessel });
  assert.equal(fr.daten.zustand, 'aktiv');
  assert.equal((await api('/api/zeichen/pruefen', { zeichen: fr.daten.zeichen })).daten.gueltig, true);
  assert.equal((await api('/api/lizenz/anmelden', { kennung: 'lea.muster', passwort: 'mein passwort 1' })).status, 200);
  assert.equal((await api('/api/verwaltung/lizenz-loeschen', { lizenz: antr.daten.antrag }, sitzung)).status, 200);
  assert.deepEqual((await api('/api/antrag/status', { antrag: antr.daten.antrag, schluessel: antr.daten.schluessel })).daten, { zustand: 'abgelehnt' });
  schritt('Freigabe nur mit Ablauf → Zeichen über den Status, Anmeldung geht; gelöscht → abgelehnt');
  console.log('Ablauf mit wrangler dev: alles in Ordnung.');
} catch (e) {
  console.error('✖', e.message);
  process.exitCode = 1;
} finally {
  beenden();
}
