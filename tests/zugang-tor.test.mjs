// Tests des Zugangstors im Browser-Teil (js/zugang/tor.js, passkey.js, api.js) gegen den echten Router und die
// echte Logik des Servers (nachgebildete Ablage). Netz, Passkey (Face ID) und Uhr sind nachgebildet.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { bearbeite, aufrufAn } from '../server/src/router.js';
import { Zugang } from '../server/src/zugang.js';
import { TestAblage } from '../server/tests/hilfe/ablage.mjs';
import { TestAuthenticator, b64u, vonB64u } from '../server/tests/hilfe/authenticator.mjs';
import { anfrageSenden, entscheide, lehrerAnmelden, nachfragen, pruefeZugang } from '../js/zugang/tor.js';
import { ladeKonfig } from '../js/zugang/api.js';
import { passkeyEinrichten } from '../js/zugang/passkey.js';
import { entfernen, lesen, schreiben } from '../js/zugang/ablage.js';
import { maskiere } from '../js/zugang/texte.js';

const URSPRUNG = 'http://127.0.0.1:8000';
const SERVER = 'http://zugang.test';
const EINRICHTUNG = 'test-einrichtung-nur-lokal';

beforeEach(() => { for (const k of ['zeichen', 'anfrage', 'geraet', 'sprache']) entfernen(k); });

function welt() {
  let jetzt = Date.UTC(2026, 11, 13, 9, 0, 0);
  const env = { RP_ID: '127.0.0.1', ORIGINS: 'http://127.0.0.1:*', SIGNATUR: 'test-signatur-nur-lokal-0123456789', EINRICHTUNG, SITZUNG_STUNDEN: '10000' };
  const logik = new Zugang(new TestAblage(), env, () => jetzt);
  const zugang = { aufruf: (n, d) => aufrufAn(logik, n, d) };
  const w = {
    offline: false,
    get jetzt() { return jetzt; },
    vor(ms) { jetzt += ms; },
    uhr: () => jetzt,
    async holen(url, init = {}) {
      if (w.offline) throw new TypeError('Failed to fetch');
      const req = new Request(String(url), { ...init, headers: { ...(init.headers || {}), Origin: URSPRUNG, 'CF-Connecting-IP': '10.1.1.1' } });
      return bearbeite(req, env, zugang);
    },
  };
  w.umg = (url = 'http://127.0.0.1:8000/index.html') => ({ holen: (...a) => w.holen(...a), server: SERVER, uhr: w.uhr, url });
  w.zugang = (url) => pruefeZugang({ fetch: (...a) => w.holen(...a), konfig: { server: SERVER, aktiv: true }, url, uhr: w.uhr, ohneMaske: true });
  return w;
}

// Nachgebildetes navigator.credentials: der Software-Authenticator spielt Face ID.
function passkeyGeraet(a) {
  const puffer = (text) => vonB64u(text).buffer;
  const nachJson = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v instanceof Uint8Array ? b64u(v) : v)));
  const credentials = {
    async create({ publicKey }) {
      const r = await a.registrieren(nachJson(publicKey), { ursprung: URSPRUNG });
      return { id: r.id, rawId: puffer(r.rawId), type: r.type, response: { clientDataJSON: puffer(r.response.clientDataJSON), attestationObject: puffer(r.response.attestationObject) } };
    },
    async get({ publicKey }) {
      const r = await a.anmelden(nachJson(publicKey), { ursprung: URSPRUNG, zaehler: 0 });
      return {
        id: r.id, rawId: puffer(r.rawId), type: r.type,
        response: { clientDataJSON: puffer(r.response.clientDataJSON), authenticatorData: puffer(r.response.authenticatorData), signature: puffer(r.response.signature), userHandle: puffer(r.response.userHandle) },
      };
    },
  };
  Object.defineProperty(globalThis, 'navigator', { value: { language: 'de', credentials }, configurable: true, writable: true });
  globalThis.PublicKeyCredential = function PublicKeyCredential() {};
}

async function lehrerEinrichten(w) {
  passkeyGeraet(await TestAuthenticator.neu());
  const r = await passkeyEinrichten((...a) => w.holen(...a), SERVER, { einrichtung: EINRICHTUNG });
  assert.ok(r.sitzung, JSON.stringify(r));
  return r.sitzung;
}

async function verwalte(w, sitzung, aktion, body) {
  const r = await w.holen(`${SERVER}/api/verwaltung/${aktion}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sitzung}` }, body: JSON.stringify(body),
  });
  return r.json();
}

test('Tor: aus ohne Server-Adresse, mit aktiv:false oder ohne ladbare Einstellung', async () => {
  assert.deepEqual(await pruefeZugang({ konfig: { server: '', aktiv: true } }), { frei: true, name: '' });
  assert.deepEqual(await pruefeZugang({ konfig: { server: SERVER, aktiv: false } }), { frei: true, name: '' });
  const kaputt = async () => { throw new TypeError('file:// nicht ladbar'); };
  assert.deepEqual(await ladeKonfig(kaputt, 'file:///x/'), { server: '', aktiv: false });
  assert.deepEqual(await pruefeZugang({ fetch: kaputt }), { frei: true, name: '' });
  const antwort = (obj, ok = true) => async () => ({ ok, json: async () => obj });
  assert.deepEqual(await ladeKonfig(antwort({ server: 'https://w.example.dev/', aktiv: true }), 'http://x/'), { server: 'https://w.example.dev', aktiv: true });
  assert.deepEqual(await ladeKonfig(antwort({ server: 'javascript:alert(1)', aktiv: true }), 'http://x/'), { server: '', aktiv: true });
  assert.deepEqual(await ladeKonfig(antwort({}, false), 'http://x/'), { server: '', aktiv: false });
});

test('Tor: ohne Zeichen und ohne Einladung → Maske „nur mit Einladung“', async () => {
  const w = welt();
  const r = await w.zugang('http://127.0.0.1:8000/index.html');
  assert.equal(r.frei, false);
  assert.equal(r.maske.zustand, 'start');
});

test('Tor: Einladung → Name → wartet → zugelassen → frei; offline weiter frei; gesperrt → Maske', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  entfernen('zeichen'); // dieses „Gerät“ ist ein Gast, nicht die Lehrkraft
  const { einladung } = await verwalte(w, sitzung, 'einladung-neu', { bezeichnung: '2GIGF', bis: '2027-03-01' });
  const url = `http://127.0.0.1:8000/index.html?einladung=${einladung.code}`;

  const e = await w.zugang(url);
  assert.deepEqual(e.maske, { zustand: 'name', code: einladung.code, grund: null });
  assert.equal((await anfrageSenden(w.umg(url), einladung.code, '<b>x</b>')).fehler, 'name');
  const a = await anfrageSenden(w.umg(url), einladung.code, 'Lea');
  assert.equal(a.zustand, 'wartet');
  assert.equal((await nachfragen(w.umg(url))).zustand, 'wartet');
  // Neu laden während des Wartens: Maske zeigt wieder „wartet“
  assert.equal((await w.zugang(url)).maske.zustand, 'wartet');
  assert.equal((await w.zugang('http://127.0.0.1:8000/index.html')).maske.zustand, 'wartet', 'auch ohne Einladung in der Adresse');

  const uebersicht = await verwalte(w, sitzung, 'uebersicht', {});
  const gast = uebersicht.einladungen[0].gaeste[0];
  await verwalte(w, sitzung, 'gast-setzen', { gast: gast.id, zustand: 'frei' });
  const n = await nachfragen(w.umg(url));
  assert.deepEqual(n, { zustand: 'frei', name: 'Lea' });
  assert.equal(lesen('anfrage'), null);
  assert.equal(lesen('zeichen').bis, einladung.bis);

  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/index.html'), { frei: true, name: 'Lea' });
  // ohne Netz: früher bestätigtes Zeichen gilt bis zum Ablauf
  w.offline = true;
  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/index.html'), { frei: true, name: 'Lea' });
  w.vor(100 * 86_400_000); // nach Ablauf der Einladung
  assert.equal((await w.zugang('http://127.0.0.1:8000/index.html')).maske.zustand, 'offline');
  w.vor(-100 * 86_400_000);
  w.offline = false;

  // gesperrt: beim nächsten Start mit Netz sofort zu, Zeichen weg (auch offline danach zu)
  await verwalte(w, sitzung, 'gast-setzen', { gast: gast.id, zustand: 'gesperrt' });
  const z = await w.zugang('http://127.0.0.1:8000/index.html');
  assert.deepEqual(z.maske, { zustand: 'start', grund: 'widerrufen' });
  assert.equal(lesen('zeichen'), null);
  w.offline = true;
  assert.equal((await w.zugang('http://127.0.0.1:8000/index.html')).frei, false);
});

test('Tor: abgelehnt; gefälschtes Zeichen im Speicher; Server gestört', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  entfernen('zeichen');
  const { einladung } = await verwalte(w, sitzung, 'einladung-neu', { bezeichnung: 'DP1ET', bis: '2027-03-01' });
  const url = `http://127.0.0.1:8000/?einladung=${einladung.code}`;
  await anfrageSenden(w.umg(url), einladung.code, 'Max');
  const gast = (await verwalte(w, sitzung, 'uebersicht', {})).einladungen[0].gaeste[0];
  await verwalte(w, sitzung, 'gast-setzen', { gast: gast.id, zustand: 'abgelehnt' });
  assert.equal((await w.zugang(url)).maske.zustand, 'abgelehnt');
  assert.equal((await anfrageSenden(w.umg(url), einladung.code, 'Max')).zustand, 'abgelehnt', 'gleiches Gerät bleibt abgelehnt');

  schreiben('zeichen', { server: SERVER, zeichen: 'z1.eyJhIjoibCJ9.AAAA', bis: w.jetzt + 1e9, art: 'lehrer', bestaetigt: w.jetzt });
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).maske.grund, 'widerrufen');
  assert.equal(lesen('zeichen'), null);

  // Server gestört (500): ein bestätigtes, nicht abgelaufenes Zeichen gilt weiter wie ohne Netz
  schreiben('zeichen', { server: SERVER, zeichen: 'z1.x.y', bis: w.jetzt + 1e9, name: 'Max', art: 'gast', bestaetigt: w.jetzt });
  const echt = w.holen;
  w.holen = async () => new Response('{"fehler":"intern"}', { status: 500 });
  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/'), { frei: true, name: 'Max' });
  w.holen = echt;
});

test('Tor: Lehrkraft mit Passkey → frei, auch auf einem weiteren Gerät', async () => {
  const w = welt();
  const a = await TestAuthenticator.neu();
  passkeyGeraet(a);
  const r = await passkeyEinrichten((...x) => w.holen(...x), SERVER, { einrichtung: EINRICHTUNG });
  assert.ok(r.zeichen);
  entfernen('zeichen'); // anderes Gerät: noch nichts gespeichert
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).frei, false);
  assert.deepEqual(await lehrerAnmelden(w.umg()), { ok: true });
  assert.equal(lesen('zeichen').art, 'lehrer');
  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/'), { frei: true, name: '' });
  // Einrichtungscode ist danach gesperrt
  const nochmal = await passkeyEinrichten((...x) => w.holen(...x), SERVER, { einrichtung: EINRICHTUNG });
  assert.equal(nochmal.fehler, 'einrichtung_gesperrt');
});

test('Tor: Entscheidung ohne Netz und ohne Zeichen → Maske „offline“ nur bei offener Anfrage', async () => {
  const w = welt();
  w.offline = true;
  assert.equal((await entscheide(w.umg())).maske.zustand, 'start');
  schreiben('anfrage', { server: SERVER, code: 'C'.repeat(22), gast: 'G'.repeat(22), schluessel: 'x', name: 'Ina' });
  assert.equal((await entscheide(w.umg())).maske.zustand, 'offline');
});

test('Maskieren: Namen mit HTML werden beim Anzeigen entschärft', () => {
  assert.equal(maskiere('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(maskiere("Lou & D'Arc"), 'Lou &amp; D&#39;Arc');
});
