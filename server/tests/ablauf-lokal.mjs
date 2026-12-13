// Ganzer Ablauf gegen den echten Worker in `wrangler dev --local` (kein Konto, kein Netz, Wegwerf-Speicher).
// Aufruf im Ordner server/: `npm run ablauf` (nach `npm install`) oder mit einem vorhandenen wrangler:
//   WRANGLER=/pfad/zu/node_modules/.bin/wrangler node tests/ablauf-lokal.mjs
// Spielt: Passkey einrichten → Einladung → Gast fragt an → wartet → Zulassen → Zeichen gültig → Sperren → ungültig.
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

async function api(pfad, body = {}, token) {
  const headers = { Origin: URSPRUNG, 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.2.2.2' };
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
  console.log('Ablauf mit wrangler dev: alles in Ordnung.');
} catch (e) {
  console.error('✖', e.message);
  process.exitCode = 1;
} finally {
  beenden();
}
