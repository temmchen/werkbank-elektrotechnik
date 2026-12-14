// Tests des Zugangstors im Browser-Teil (js/zugang/tor.js, passkey.js, api.js) gegen den echten Router und die
// echte Logik des Servers (nachgebildete Ablage). Netz, Passkey (Face ID) und Uhr sind nachgebildet.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { bearbeite, aufrufAn } from '../server/src/router.js';
import { Zugang } from '../server/src/zugang.js';
import { TestAblage } from '../server/tests/hilfe/ablage.mjs';
import { TestAuthenticator, b64u, vonB64u } from '../server/tests/hilfe/authenticator.mjs';
import { anfrageSenden, antragNachfragen, antragStellen, antragVerwerfen, entscheide, lageLaden, lehrerAnmelden, nachfragen, pruefeZugang, zugangAnmelden, zugangAusUrl } from '../js/zugang/tor.js';
import { ladeKonfig } from '../js/zugang/api.js';
import { passkeyEinrichten } from '../js/zugang/passkey.js';
import { entfernen, lesen, schreiben } from '../js/zugang/ablage.js';
import { TEXTE, maskiere } from '../js/zugang/texte.js';

const URSPRUNG = 'http://127.0.0.1:8000';
const SERVER = 'http://zugang.test';
const EINRICHTUNG = 'test-einrichtung-nur-lokal';

beforeEach(() => { for (const k of ['zeichen', 'anfrage', 'antrag', 'geraet', 'sprache']) entfernen(k); });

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

// ------------------------------------------------------------------ Zugang mit Passwort (docs/LIZENZEN.md)

test('Tor: ?zugang=<name> füllt den Anmeldenamen vor (nur gültige Form), Einladung hat Vorrang', async () => {
  assert.equal(zugangAusUrl('http://x/index.html?zugang=Marc.Weber'), 'marc.weber');
  for (const u of ['http://x/?zugang=a', 'http://x/?zugang=%3Cb%3E', 'http://x/?zugang=' + 'x'.repeat(25), 'http://x/', 'kaputt']) {
    assert.equal(zugangAusUrl(u), null, u);
  }
  const w = welt();
  assert.deepEqual((await w.zugang('http://127.0.0.1:8000/index.html?zugang=marc.weber')).maske, { zustand: 'zugang', kennung: 'marc.weber', grund: null });
  const code = 'C'.repeat(22);
  assert.equal((await w.zugang(`http://127.0.0.1:8000/?einladung=${code}&zugang=marc.weber`)).maske.zustand, 'name');
});

test('Tor: Anmeldung mit Zugang → frei; offline weiter frei; neues Passwort → Maske mit Anmeldename; gesperrt; abgelaufen', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  entfernen('zeichen');
  const neu = await verwalte(w, sitzung, 'lizenz-neu', { name: 'Lea Muster', art: 'schueler', bis: '2027-03-01' });
  const { lizenz, passwort } = neu;
  // Mitschnitt aller Aufrufe: das Passwort steht nie in einer Adresse
  const adressen = [];
  const echt = w.holen;
  w.holen = async (url, init) => { adressen.push(String(url)); return echt(url, init); };

  assert.deepEqual(await zugangAnmelden(w.umg(), lizenz.kennung, 'falsch-falsch'), { fehler: 'zugang_anmeldung' });
  assert.deepEqual(await zugangAnmelden(w.umg(), 'niemand', passwort), { fehler: 'zugang_anmeldung' });
  assert.deepEqual(await zugangAnmelden(w.umg(), '', passwort), { fehler: 'zugang_eingabe' });
  assert.deepEqual(await zugangAnmelden(w.umg(), lizenz.kennung, '   '), { fehler: 'zugang_eingabe' });
  assert.equal(lesen('zeichen'), null);
  assert.deepEqual(await zugangAnmelden(w.umg(), ` ${lizenz.kennung.toUpperCase()} `, passwort.toUpperCase()), { ok: true, name: 'Lea Muster' });
  const z = lesen('zeichen');
  assert.deepEqual([z.quelle, z.kennung, z.art, z.name, z.bis], ['zugang', lizenz.kennung, 'schueler', 'Lea Muster', lizenz.bis]);
  assert.ok(!JSON.stringify(z).includes(passwort), 'Passwort wird nicht gespeichert');
  assert.ok(adressen.every((a) => !a.includes(passwort) && !a.includes('falsch')), 'nie in der Adresse');
  w.holen = echt;

  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/'), { frei: true, name: 'Lea Muster' });
  assert.equal(lesen('zeichen').quelle, 'zugang', 'bleibt nach dem Erneuern erhalten');
  w.offline = true;
  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/'), { frei: true, name: 'Lea Muster' }, 'offline wie bei Gästen');
  w.offline = false;

  // neues Passwort: beim nächsten Start mit Netz zu, Maske „Zugang“ mit vorgefülltem Anmeldenamen
  const pw2 = (await verwalte(w, sitzung, 'lizenz-passwort', { lizenz: lizenz.id })).passwort;
  assert.deepEqual((await w.zugang('http://127.0.0.1:8000/')).maske, { zustand: 'zugang', kennung: lizenz.kennung, grund: 'zugang_widerrufen' });
  assert.equal(lesen('zeichen'), null);
  w.offline = true;
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).frei, false, 'offline danach zu');
  w.offline = false;
  assert.equal((await zugangAnmelden(w.umg(), lizenz.kennung, passwort)).fehler, 'zugang_anmeldung', 'altes Passwort');
  assert.equal((await zugangAnmelden(w.umg(), lizenz.kennung, pw2)).ok, true);

  // gesperrt
  await verwalte(w, sitzung, 'lizenz-aendern', { lizenz: lizenz.id, zustand: 'gesperrt' });
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).maske.grund, 'zugang_widerrufen');
  assert.deepEqual(await zugangAnmelden(w.umg(), lizenz.kennung, pw2), { fehler: 'zugang_gesperrt' });
  await verwalte(w, sitzung, 'lizenz-aendern', { lizenz: lizenz.id, zustand: 'aktiv' });
  assert.equal((await zugangAnmelden(w.umg(), lizenz.kennung, pw2)).ok, true);

  // abgelaufen
  w.vor(100 * 86_400_000);
  assert.deepEqual((await w.zugang('http://127.0.0.1:8000/')).maske, { zustand: 'zugang', kennung: lizenz.kennung, grund: 'zugang_abgelaufen' });
  assert.deepEqual(await zugangAnmelden(w.umg(), lizenz.kennung, pw2), { fehler: 'zugang_abgelaufen' });
});

test('Tor: Sperre nach Fehlversuchen meldet „zu viele“; ohne Netz wirft die Anmeldung', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  const { lizenz } = await verwalte(w, sitzung, 'lizenz-neu', { name: 'Ben Test', art: 'lehrer', bis: '2027-03-01' });
  for (let i = 0; i < 8; i++) assert.equal((await zugangAnmelden(w.umg(), lizenz.kennung, 'falsch-falsch')).fehler, 'zugang_anmeldung');
  assert.equal((await zugangAnmelden(w.umg(), lizenz.kennung, 'falsch-falsch')).fehler, 'zugang_zu_viele');
  w.offline = true;
  await assert.rejects(zugangAnmelden(w.umg(), lizenz.kennung, 'x'));
});

test('Texte: jede Fehlerkennung der Zugangs-Anmeldung und der Koppel-Seite hat DE und FR', () => {
  const schluessel = ['zugangKnopf', 'zugangHinweis', 'anmeldename', 'passwort', 'anmeldenKnopf', 'zurueck', 'zugang_anmeldung',
    'zugang_gesperrt', 'zugang_abgelaufen', 'zugang_widerrufen', 'zugang_zu_viele', 'zugang_eingabe', 'appTitel', 'appHinweis',
    'appCodeKnopf', 'appKopieren', 'appRestzeit', 'appAbgelaufen', 'appGeraete', 'appKeine', 'appEntkoppeln', 'sicherEntkoppeln', 'nur_sitzung'];
  for (const k of schluessel) {
    assert.ok(TEXTE.de[k] && TEXTE.fr[k], k);
    assert.notEqual(TEXTE.de[k], TEXTE.fr[k], k);
  }
  assert.deepEqual(Object.keys(TEXTE.de).sort(), Object.keys(TEXTE.fr).sort());
});

// ------------------------------------------------------------------ Zugang beantragen

test('Tor: Antrag nur bei eingeschaltetem Schalter; danach wartet, Freigabe → frei (auch nach Neuladen)', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  entfernen('zeichen');
  assert.equal(await lageLaden(w.umg()), false, 'Vorgabe aus');
  assert.deepEqual(await antragStellen(w.umg(), 'Lea Muster', 'mein passwort 1'), { fehler: 'antrag_aus' });
  await verwalte(w, sitzung, 'einstellung', { antraege: true });
  assert.equal(await lageLaden(w.umg()), true);
  w.offline = true;
  assert.equal(await lageLaden(w.umg()), false, 'ohne Netz kein Antrag angeboten');
  w.offline = false;

  assert.deepEqual(await antragStellen(w.umg(), '<b>', 'mein passwort 1'), { fehler: 'antrag_name' });
  assert.deepEqual(await antragStellen(w.umg(), 'Lea Muster', 'kurz'), { fehler: 'antrag_passwort' });
  assert.deepEqual(await antragStellen(w.umg(), 'Lea Muster', 'mein passwort 1', '<x>'), { fehler: 'antrag_notiz' });
  const a = await antragStellen(w.umg(), 'Lea Muster', 'Mein Passwort 1', '2GIGF');
  assert.deepEqual(a, { zustand: 'beantragt', kennung: 'lea.muster', name: 'Lea Muster' });
  const gemerkt = lesen('antrag');
  assert.ok(gemerkt.antrag && gemerkt.schluessel);
  assert.ok(!JSON.stringify(gemerkt).toLowerCase().includes('mein passwort'), 'Passwort nie gespeichert');

  assert.deepEqual(await antragNachfragen(w.umg()), { zustand: 'beantragt', kennung: 'lea.muster', name: 'Lea Muster' });
  assert.deepEqual((await w.zugang('http://127.0.0.1:8000/')).maske, { zustand: 'antrag_wartet', kennung: 'lea.muster', name: 'Lea Muster', grund: null });
  assert.equal((await zugangAnmelden(w.umg(), 'lea.muster', 'mein passwort 1')).fehler, 'zugang_wartet');
  w.offline = true;
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).maske.zustand, 'offline');
  w.offline = false;

  const l = (await verwalte(w, sitzung, 'uebersicht', {})).lizenzen[0];
  await verwalte(w, sitzung, 'lizenz-aendern', { lizenz: l.id, zustand: 'aktiv', bis: '2027-06-30' });
  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/'), { frei: true, name: 'Lea Muster' });
  assert.equal(lesen('antrag'), null);
  const z = lesen('zeichen');
  assert.deepEqual([z.quelle, z.kennung, z.art], ['zugang', 'lea.muster', 'schueler']);
  w.offline = true;
  assert.deepEqual(await w.zugang('http://127.0.0.1:8000/'), { frei: true, name: 'Lea Muster' }, 'offline wie bei Gästen');
  w.offline = false;
  entfernen('zeichen');
  assert.equal((await zugangAnmelden(w.umg(), 'lea.muster', 'mein passwort 1')).ok, true, 'später mit Anmeldename und Passwort');
});

test('Tor: Antrag abgelehnt → Maske „start“ mit Hinweis; verfallen; gesperrt → Zugangsmaske; verwerfen', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  entfernen('zeichen');
  await verwalte(w, sitzung, 'einstellung', { antraege: true });
  await antragStellen(w.umg(), 'Max Probe', 'passwort-123');
  let l = (await verwalte(w, sitzung, 'uebersicht', {})).lizenzen[0];
  await verwalte(w, sitzung, 'lizenz-loeschen', { lizenz: l.id });
  assert.deepEqual((await w.zugang('http://127.0.0.1:8000/')).maske, { zustand: 'start', grund: 'antrag_abgelehnt' });
  assert.equal(lesen('antrag'), null);

  // verfallen nach 14 Tagen
  await antragStellen(w.umg(), 'Max Probe', 'passwort-123');
  w.vor(15 * 86_400_000);
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).maske.grund, 'antrag_abgelehnt');

  // freigegeben, aber gleich gesperrt → Zugangsmaske mit Anmeldename
  await antragStellen(w.umg(), 'Max Probe', 'passwort-123');
  l = (await verwalte(w, sitzung, 'uebersicht', {})).lizenzen.find((x) => x.zustand === 'beantragt');
  await verwalte(w, sitzung, 'lizenz-aendern', { lizenz: l.id, zustand: 'gesperrt', bis: '2027-06-30' });
  assert.deepEqual((await w.zugang('http://127.0.0.1:8000/')).maske, { zustand: 'zugang', kennung: l.kennung, grund: 'zugang_gesperrt' });

  // falscher Abholschlüssel im Speicher → wie abgelehnt, Antrag vergessen
  await antragStellen(w.umg(), 'Ina Probe', 'passwort-123');
  schreiben('antrag', { ...lesen('antrag'), schluessel: 'gefaelscht' });
  assert.deepEqual(await antragNachfragen(w.umg()), { zustand: 'abgelehnt' });
  assert.equal(lesen('antrag'), null);
  await antragStellen(w.umg(), 'Ina Probe', 'passwort-123');
  antragVerwerfen();
  assert.equal((await w.zugang('http://127.0.0.1:8000/')).maske.zustand, 'start');
  // Einladung in der Adresse hat Vorrang vor einem gemerkten Antrag
  await antragStellen(w.umg(), 'Ina Probe', 'passwort-123');
  assert.equal((await w.zugang(`http://127.0.0.1:8000/?einladung=${'C'.repeat(22)}`)).maske.zustand, 'name');
});

// ------------------------------------------------------------------ Software je Zugang (Dienst 1.3.0)

test('Tor: sendet software "elektrotechnik"; Zugang nur für Smarthome → Meldung „software“, Zeichen danach entfernt', async () => {
  const w = welt();
  const sitzung = await lehrerEinrichten(w);
  entfernen('zeichen');
  const koerper = [];
  const holen = w.holen;
  w.holen = async (url, init = {}) => { if (init.body) koerper.push(JSON.parse(init.body)); return holen(url, init); };
  const neu = await verwalte(w, sitzung, 'lizenz-neu', { name: 'Lena Muller', art: 'schueler', bis: '2027-07-15', software: ['smarthome'] });
  koerper.length = 0;
  assert.deepEqual(await zugangAnmelden(w.umg(), 'lena.muller', neu.passwort), { fehler: 'software' });
  assert.equal(koerper[0].software, 'elektrotechnik');
  assert.ok(TEXTE.de.software && TEXTE.fr.software);
  assert.equal(lesen('zeichen'), null);

  // Beide Softwaren: Anmeldung geht; danach nur Smarthome → beim nächsten Start Maske mit Meldung
  await verwalte(w, sitzung, 'lizenz-aendern', { lizenz: neu.lizenz.id, software: ['elektrotechnik', 'smarthome'] });
  assert.equal((await zugangAnmelden(w.umg(), 'lena.muller', neu.passwort)).ok, true);
  await verwalte(w, sitzung, 'lizenz-aendern', { lizenz: neu.lizenz.id, software: ['smarthome'] });
  koerper.length = 0;
  const r = await entscheide(w.umg());
  assert.deepEqual(r, { maske: { zustand: 'zugang', kennung: 'lena.muller', grund: 'software' } });
  assert.equal(koerper[0].software, 'elektrotechnik');
  assert.equal(lesen('zeichen'), null);

  // Einladung nur für Smarthome: Anfrage aus der Werkbank wird abgewiesen
  const e = (await verwalte(w, sitzung, 'einladung-neu', { bezeichnung: '1BAT', bis: '2027-02-01', software: 'smarthome' })).einladung;
  assert.deepEqual(await anfrageSenden(w.umg(), e.code, 'Mia'), { zustand: 'fehler', fehler: 'software' });
});
