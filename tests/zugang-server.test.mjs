// Tests des Zugangs-Servers: Router + Logik unter Node mit nachgebildeter Ablage (kein Konto, kein Netz).
// Passkeys spielt ein Software-Authenticator (ES256), die Uhr ist verstellbar.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bearbeite, aufrufAn } from '../server/src/router.js';
import { Zugang } from '../server/src/zugang.js';
import { schuljahresende, pruefeName } from '../server/src/hilfe.js';
import { TestAblage } from '../server/tests/hilfe/ablage.mjs';
import { TestAuthenticator } from '../server/tests/hilfe/authenticator.mjs';

const URSPRUNG = 'http://localhost:8080';
const EINRICHTUNG = 'test-einrichtung-nur-lokal';
const SIGNATUR = 'test-signatur-nur-lokal-0123456789';

function umgebung(extra = {}) {
  let jetzt = Date.UTC(2026, 11, 13, 9, 0, 0);
  const ablage = new TestAblage();
  const env = {
    RP_ID: 'localhost', ORIGINS: 'https://temmchen.github.io,http://127.0.0.1:*,http://localhost:*',
    SIGNATUR, EINRICHTUNG, ...extra,
  };
  const logik = new Zugang(ablage, env, () => jetzt);
  const zugang = { aufruf: (n, d) => aufrufAn(logik, n, d) };
  let ipZaehler = 0;
  const u = {
    ablage, env, logik,
    get jetzt() { return jetzt; },
    vor(ms) { jetzt += ms; },
    neueIp: () => `10.0.0.${++ipZaehler}`,
    async api(methode, pfad, { body, token, ursprung = URSPRUNG, ip = '10.9.9.9' } = {}) {
      const headers = {};
      if (ursprung) headers.Origin = ursprung;
      if (ip) headers['CF-Connecting-IP'] = ip;
      if (token) headers.Authorization = `Bearer ${token}`;
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      const r = await bearbeite(new Request('http://zugang.test' + pfad, {
        method: methode, headers, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
      }), env, zugang);
      const text = await r.text();
      return { status: r.status, daten: text ? JSON.parse(text) : null, kopf: r.headers };
    },
  };
  return u;
}

/** Erst-Einrichtung mit Einrichtungscode; liefert Authenticator und Anmeldeergebnis. */
async function einrichten(u, a = null) {
  a ??= await TestAuthenticator.neu();
  const o = await u.api('POST', '/api/passkey/registrieren/optionen', { body: { einrichtung: EINRICHTUNG } });
  assert.equal(o.status, 200, JSON.stringify(o.daten));
  const antwort = await a.registrieren(o.daten.optionen, { ursprung: URSPRUNG });
  const r = await u.api('POST', '/api/passkey/registrieren', { body: { vorgang: o.daten.vorgang, antwort } });
  assert.equal(r.status, 200, JSON.stringify(r.daten));
  return { a, sitzung: r.daten.sitzung, zeichen: r.daten.zeichen, daten: r.daten };
}

const verwaltung = (u, sitzung, aktion, body = {}) => u.api('POST', `/api/verwaltung/${aktion}`, { body, token: sitzung });

async function einladung(u, sitzung, body = {}) {
  const r = await verwaltung(u, sitzung, 'einladung-neu', { bezeichnung: '1GIGF', bis: '2027-02-01', ...body });
  assert.equal(r.status, 200, JSON.stringify(r.daten));
  return r.daten.einladung;
}

let geraetZaehler = 0;
const neuesGeraet = () => `geraet${String(++geraetZaehler).padStart(4, '0')}abcdefghijklm`.slice(0, 22);

async function anfrage(u, code, name = 'Lea', geraet = neuesGeraet(), ip) {
  return u.api('POST', '/api/gast/anfrage', { body: { einladung: code, name, geraet }, ip });
}
const status = (u, gast, schluessel) => u.api('POST', '/api/gast/status', { body: { gast, schluessel } });
const pruefen = (u, zeichen) => u.api('POST', '/api/zeichen/pruefen', { body: { zeichen } });

// ------------------------------------------------------------------ Grundlagen

test('Zugang: Status ohne Ursprung, fremder Ursprung abgewiesen, CORS nur für eingetragene Ursprünge', async () => {
  const u = umgebung();
  const s = await u.api('GET', '/api/status', { ursprung: null });
  assert.equal(s.status, 200);
  assert.equal(s.daten.ok, true);
  const fremd = await u.api('POST', '/api/zeichen/pruefen', { body: { zeichen: 'x' }, ursprung: 'https://boese.example' });
  assert.equal(fremd.status, 403);
  assert.equal(fremd.kopf.get('access-control-allow-origin'), null);
  for (const o of ['https://temmchen.github.io', 'http://127.0.0.1:8000', 'http://127.0.0.1:5500', URSPRUNG]) {
    const r = await u.api('POST', '/api/zeichen/pruefen', { body: { zeichen: 'x' }, ursprung: o });
    assert.equal(r.status, 200, o);
    assert.equal(r.kopf.get('access-control-allow-origin'), o);
  }
  for (const o of ['http://temmchen.github.io', 'https://temmchen.github.io.boese.example', 'http://127.0.0.1:80x']) {
    assert.equal((await u.api('POST', '/api/zeichen/pruefen', { body: {}, ursprung: o })).status, 403, o);
  }
  const vor = await u.api('OPTIONS', '/api/gast/anfrage', { ursprung: 'https://temmchen.github.io' });
  assert.equal(vor.status, 204);
});

test('Zugang: ohne Zeichen kein Zutritt', async () => {
  const u = umgebung();
  for (const z of [undefined, '', 'abc', 'z1.e30.AAAA', 42]) {
    const r = await pruefen(u, z);
    assert.equal(r.status, 200);
    assert.equal(r.daten.gueltig, false, String(z));
  }
});

// ------------------------------------------------------------------ Passkey

test('Passkey: Einrichtung nur mit Einrichtungscode, danach gesperrt; weitere Passkeys nur angemeldet', async () => {
  const u = umgebung();
  for (const body of [{}, { einrichtung: '' }, { einrichtung: 'falsch' }, { einrichtung: 5 }]) {
    const r = await u.api('POST', '/api/passkey/registrieren/optionen', { body });
    assert.equal(r.status, 403, JSON.stringify(body));
    assert.equal(r.daten.fehler, 'einrichtung');
  }
  const { sitzung, zeichen, daten } = await einrichten(u);
  assert.match(sitzung, /^[A-Za-z0-9_-]{43}$/);
  assert.ok(daten.bis > u.jetzt + 300 * 86_400_000, 'Lehrer-Zeichen gilt lange');
  const z = await pruefen(u, zeichen);
  assert.equal(z.daten.gueltig, true);
  assert.equal(z.daten.art, 'lehrer');

  // Einrichtungscode wirkt nicht mehr
  const zweit = await u.api('POST', '/api/passkey/registrieren/optionen', { body: { einrichtung: EINRICHTUNG } });
  assert.equal(zweit.status, 403);
  assert.equal(zweit.daten.fehler, 'einrichtung_gesperrt');
  // mit Sitzung: weiterer Passkey (z. B. Mac) für dasselbe Konto
  const o = await u.api('POST', '/api/passkey/registrieren/optionen', { body: {}, token: sitzung });
  assert.equal(o.status, 200);
  assert.equal(o.daten.optionen.excludeCredentials.length, 1);
  const b = await TestAuthenticator.neu();
  const r = await u.api('POST', '/api/passkey/registrieren', {
    body: { vorgang: o.daten.vorgang, antwort: await b.registrieren(o.daten.optionen, { ursprung: URSPRUNG }) },
  });
  assert.equal(r.status, 200);
});

test('Passkey: Einrichtung ohne gesetztes Geheimnis EINRICHTUNG unmöglich', async () => {
  const u = umgebung({ EINRICHTUNG: undefined });
  const r = await u.api('POST', '/api/passkey/registrieren/optionen', { body: { einrichtung: 'irgendwas' } });
  assert.equal(r.status, 403);
});

test('Passkey: Anmelden; fremder Passkey, falscher Ursprung, falsche RP-ID, ohne Face ID → abgelehnt', async () => {
  const u = umgebung();
  const { a } = await einrichten(u);
  const anmelden = async (auth, opt) => {
    const o = await u.api('POST', '/api/passkey/anmelden/optionen', { body: {} });
    assert.equal(o.status, 200);
    assert.equal(o.daten.optionen.userVerification, 'required');
    const antwort = await auth.anmelden(o.daten.optionen, { ursprung: URSPRUNG, zaehler: 0, ...opt });
    return u.api('POST', '/api/passkey/anmelden', { body: { vorgang: o.daten.vorgang, antwort } });
  };
  const gut = await anmelden(a, {});
  assert.equal(gut.status, 200);
  assert.match(gut.daten.sitzung, /^[A-Za-z0-9_-]{43}$/);
  assert.ok(gut.daten.zeichen.startsWith('z1.'));

  const versuche = {
    'falscher Ursprung': { ursprung: 'https://boese.example' },
    'falsche RP-ID': { rpId: 'boese.example' },
    'nicht anwesend': { up: false },
    'ohne Face ID': { uv: false },
    'falsche Challenge': { challenge: 'ZmFsc2NoZQ' },
  };
  for (const [name, opt] of Object.entries(versuche)) {
    const r = await anmelden(a, opt);
    assert.equal(r.status, 401, name);
  }
  assert.equal((await anmelden(await TestAuthenticator.neu(), {})).status, 401, 'unbekannter Passkey');
  const fremd = await TestAuthenticator.neu();
  fremd.id = a.id; fremd.credId = a.credId; // gleiche Kennung, anderer Schlüssel
  assert.equal((await anmelden(fremd, {})).status, 401, 'falsche Signatur');
  // Vorgang ist einmalig
  const o = await u.api('POST', '/api/passkey/anmelden/optionen', { body: {} });
  const antwort = await a.anmelden(o.daten.optionen, { ursprung: URSPRUNG, zaehler: 0 });
  assert.equal((await u.api('POST', '/api/passkey/anmelden', { body: { vorgang: o.daten.vorgang, antwort } })).status, 200);
  assert.equal((await u.api('POST', '/api/passkey/anmelden', { body: { vorgang: o.daten.vorgang, antwort } })).status, 401);
  // Anfrage von einem nicht eingetragenen Ursprung → 403
  const p = await u.api('POST', '/api/passkey/anmelden/optionen', { body: {}, ursprung: 'https://boese.example' });
  assert.equal(p.status, 403);
});

test('Verwaltungsaufrufe ohne (gültige) Anmeldung abgelehnt', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const aktionen = ['uebersicht', 'einladung-neu', 'einladung-aendern', 'einladung-loeschen', 'gaeste-loeschen', 'gast-setzen', 'gast-loeschen'];
  for (const aktion of aktionen) {
    for (const token of [undefined, 'A'.repeat(43), sitzung.slice(0, 42) + (sitzung.endsWith('A') ? 'B' : 'A')]) {
      const r = await verwaltung(u, token, aktion, { bezeichnung: 'x', bis: '2027-01-01' });
      assert.equal(r.status, 401, `${aktion} ${token ? 'falsch' : 'ohne'}`);
    }
  }
  // Abgemeldet → Sitzung ungültig; abgelaufen (12 h) → ungültig
  assert.equal((await verwaltung(u, sitzung, 'uebersicht')).status, 200);
  assert.equal((await u.api('POST', '/api/abmelden', { body: {}, token: sitzung })).status, 200);
  assert.equal((await verwaltung(u, sitzung, 'uebersicht')).status, 401);
  const v = umgebung();
  const a = await einrichten(v);
  v.vor(12 * 3_600_000 + 1000);
  assert.equal((await verwaltung(v, a.sitzung, 'uebersicht')).status, 401);
});

// ------------------------------------------------------------------ Gäste

test('Ablauf: Anfrage → wartet → zugelassen → Zeichen gültig', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung);
  assert.match(e.code, /^[A-Za-z0-9_-]{22}$/, 'Code mit 128 Bit');
  assert.notEqual(e.code, e.id);

  const a = await anfrage(u, e.code, '  Lea   M. ');
  assert.equal(a.status, 200, JSON.stringify(a.daten));
  assert.equal(a.daten.zustand, 'wartet');
  assert.equal(a.daten.name, 'Lea M.');
  assert.equal(a.daten.zeichen, undefined);
  const w = await status(u, a.daten.gast, a.daten.schluessel);
  assert.equal(w.daten.zustand, 'wartet');
  assert.equal(w.daten.zeichen, undefined);
  // fremder Schlüssel liefert nichts
  assert.equal((await status(u, a.daten.gast, 'falsch')).status, 404);

  const ue = await verwaltung(u, sitzung, 'uebersicht');
  assert.equal(ue.daten.offen, 1);
  assert.equal(ue.daten.einladungen[0].gaeste[0].name, 'Lea M.');
  assert.equal(ue.daten.einladungen[0].gaeste[0].zustand, 'wartet');

  assert.equal((await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' })).status, 200);
  const f = await status(u, a.daten.gast, a.daten.schluessel);
  assert.equal(f.daten.zustand, 'frei');
  assert.ok(f.daten.zeichen.startsWith('z1.'));
  assert.equal(f.daten.bis, e.bis, 'Ablauf = Ablauf der Einladung');
  const p = await pruefen(u, f.daten.zeichen);
  assert.deepEqual([p.daten.gueltig, p.daten.art, p.daten.name], [true, 'gast', 'Lea M.']);
  assert.equal((await verwaltung(u, sitzung, 'uebersicht')).daten.offen, 0);

  // Dasselbe Gerät fragt erneut an (z. B. nach Löschen der Website-Daten) → gleicher Gast, gleich frei
  const geraet = u.ablage.daten.get(`gast:${a.daten.gast}`).geraet;
  const nochmal = await anfrage(u, e.code, 'Lea', geraet);
  assert.equal(nochmal.daten.gast, a.daten.gast);
  assert.equal(nochmal.daten.zustand, 'frei');
  assert.ok(nochmal.daten.zeichen);
});

test('Ablauf: abgelehnt → kein Zeichen, erneute Anfrage vom selben Gerät bleibt abgelehnt', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung);
  const geraet = neuesGeraet();
  const a = await anfrage(u, e.code, 'Tom', geraet);
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'abgelehnt' });
  const s = await status(u, a.daten.gast, a.daten.schluessel);
  assert.equal(s.daten.zustand, 'abgelehnt');
  assert.equal(s.daten.zeichen, undefined);
  const b = await anfrage(u, e.code, 'Tom', geraet);
  assert.equal(b.daten.zustand, 'abgelehnt');
  assert.equal(b.daten.schluessel, undefined);
  // Ungültiger Zielzustand
  assert.equal((await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'wartet' })).status, 400);
});

test('Ablauf: gesperrt → Zeichen ungültig (sofort); entsperrt → wieder gültig; gelöscht → ungültig', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung);
  const a = await anfrage(u, e.code, 'Noah');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  const { zeichen } = (await status(u, a.daten.gast, a.daten.schluessel)).daten;
  assert.equal((await pruefen(u, zeichen)).daten.gueltig, true);
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'gesperrt' });
  assert.deepEqual((await pruefen(u, zeichen)).daten, { gueltig: false, grund: 'widerrufen' });
  assert.equal((await status(u, a.daten.gast, a.daten.schluessel)).daten.zustand, 'gesperrt');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  assert.equal((await pruefen(u, zeichen)).daten.gueltig, true);
  assert.equal((await verwaltung(u, sitzung, 'gast-loeschen', { gast: a.daten.gast })).status, 200);
  assert.equal((await pruefen(u, zeichen)).daten.gueltig, false);
  assert.equal((await status(u, a.daten.gast, a.daten.schluessel)).status, 404);
});

test('Einladung: abgelaufen, beendet, geschlossen, voll', async () => {
  const u = umgebung({ SITZUNG_STUNDEN: '1000' });
  const { sitzung } = await einrichten(u);
  // abgelaufen
  const e1 = await einladung(u, sitzung, { bis: '2026-12-20' });
  const a = await anfrage(u, e1.code, 'Ana');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  const { zeichen } = (await status(u, a.daten.gast, a.daten.schluessel)).daten;
  u.vor(8 * 86_400_000);
  assert.equal((await anfrage(u, e1.code, 'Ben')).daten.fehler, 'einladung_abgelaufen');
  assert.deepEqual((await pruefen(u, zeichen)).daten, { gueltig: false, grund: 'abgelaufen' });

  // beendet: Zugänge enden sofort, neue Anfragen abgelehnt
  const e2 = await einladung(u, sitzung);
  const b = await anfrage(u, e2.code, 'Ben');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: b.daten.gast, zustand: 'frei' });
  const zb = (await status(u, b.daten.gast, b.daten.schluessel)).daten.zeichen;
  assert.equal((await verwaltung(u, sitzung, 'einladung-aendern', { einladung: e2.id, aktion: 'beenden' })).status, 200);
  assert.equal((await anfrage(u, e2.code, 'Cem')).status, 410);
  assert.deepEqual((await pruefen(u, zb)).daten, { gueltig: false, grund: 'einladung' });
  assert.equal((await verwaltung(u, sitzung, 'einladung-aendern', { einladung: e2.id, aktion: 'oeffnen' })).status, 409);

  // geschlossen: keine neuen Anfragen, bestehende Zugänge bleiben
  const e3 = await einladung(u, sitzung);
  const c = await anfrage(u, e3.code, 'Cem');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: c.daten.gast, zustand: 'frei' });
  const zc = (await status(u, c.daten.gast, c.daten.schluessel)).daten.zeichen;
  await verwaltung(u, sitzung, 'einladung-aendern', { einladung: e3.id, aktion: 'schliessen' });
  assert.equal((await anfrage(u, e3.code, 'Dan')).daten.fehler, 'einladung_geschlossen');
  assert.equal((await pruefen(u, zc)).daten.gueltig, true);
  await verwaltung(u, sitzung, 'einladung-aendern', { einladung: e3.id, aktion: 'oeffnen' });
  assert.equal((await anfrage(u, e3.code, 'Dan')).status, 200);

  // Höchstzahl
  const e4 = await einladung(u, sitzung, { hoechst: 2 });
  assert.equal((await anfrage(u, e4.code, 'Eva')).status, 200);
  assert.equal((await anfrage(u, e4.code, 'Fin')).status, 200);
  assert.equal((await anfrage(u, e4.code, 'Gil')).daten.fehler, 'einladung_voll');

  // unbekannter Code
  assert.equal((await anfrage(u, 'A'.repeat(22), 'Hans')).status, 404);
  assert.equal((await anfrage(u, '<script>', 'Hans')).status, 404);
});

test('Einladung: Eingaben geprüft, Ablauf höchstens Schuljahresende 15.07.', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const schlecht = [
    { bezeichnung: '', bis: '2027-01-01' }, { bezeichnung: '<b>x</b>', bis: '2027-01-01' },
    { bezeichnung: 'A', bis: '2026-12-01' }, { bezeichnung: 'A', bis: '2027-02-30' }, { bezeichnung: 'A', bis: 'morgen' },
    { bezeichnung: 'A', bis: '2027-01-01', hoechst: 0 }, { bezeichnung: 'A', bis: '2027-01-01', hoechst: 2.5 },
  ];
  for (const body of schlecht) assert.equal((await verwaltung(u, sitzung, 'einladung-neu', body)).status, 400, JSON.stringify(body));
  const e = await einladung(u, sitzung, { bis: '2028-01-01' });
  assert.equal(e.bis, Date.UTC(2027, 6, 15, 23, 59, 59, 999));
  assert.equal(schuljahresende(Date.UTC(2027, 6, 16)), Date.UTC(2028, 6, 15, 23, 59, 59, 999));
  // Zeichen eines Gasts läuft spätestens zum Schuljahresende ab
  const a = await anfrage(u, e.code, 'Ida');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  assert.equal((await status(u, a.daten.gast, a.daten.schluessel)).daten.bis, Date.UTC(2027, 6, 15, 23, 59, 59, 999));
});

test('Zeichen: gefälscht oder verändert → abgelehnt', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung);
  const a = await anfrage(u, e.code, 'Max');
  await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  const { zeichen } = (await status(u, a.daten.gast, a.daten.schluessel)).daten;
  const [vorsatz, inhalt, sig] = zeichen.split('.');
  const json = JSON.parse(Buffer.from(inhalt, 'base64url').toString());
  const neu = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const faelschungen = {
    'Ablauf verlängert': `${vorsatz}.${neu({ ...json, bis: json.bis + 86_400_000 })}.${sig}`,
    'Lehrer statt Gast': `${vorsatz}.${neu({ ...json, a: 'l' })}.${sig}`,
    'Signatur verändert': `${vorsatz}.${inhalt}.${sig.slice(0, -2)}${sig.endsWith('AA') ? 'BB' : 'AA'}`,
    'ohne Signatur': `${vorsatz}.${inhalt}.`,
    'anderer Vorsatz': `z2.${inhalt}.${sig}`,
  };
  for (const [name, z] of Object.entries(faelschungen)) {
    assert.deepEqual((await pruefen(u, z)).daten, { gueltig: false, grund: 'form' }, name);
  }
  // mit anderem Geheimnis signiert
  const fremd = umgebung({ SIGNATUR: 'ein-ganz-anderes-geheimnis-123456' });
  const { zeichen: fremdesZeichen } = await einrichten(fremd);
  assert.equal((await pruefen(u, fremdesZeichen)).daten.gueltig, false);
  // ohne Geheimnis SIGNATUR verweigert der Server
  const ohne = umgebung({ SIGNATUR: undefined });
  assert.equal((await pruefen(ohne, zeichen)).status, 503);
});

test('Begrenzer: Anfragen je IP und je Einladung, Passkey je IP; neues Fenster nach einer Minute', async () => {
  const u = umgebung({ LIMIT_ANFRAGE: '3', LIMIT_PASSKEY: '4', LIMIT_ANFRAGE_EINLADUNG: '5' });
  const { sitzung } = await einrichten(u); // 2 Passkey-Aufrufe von 10.9.9.9
  const e = await einladung(u, sitzung);
  const ip = u.neueIp();
  for (let i = 0; i < 3; i++) assert.equal((await anfrage(u, 'B'.repeat(22), 'Raten', undefined, ip)).status, 404);
  const zuViel = await anfrage(u, e.code, 'Raten', undefined, ip);
  assert.equal(zuViel.status, 429);
  assert.equal(zuViel.kopf.get('retry-after'), '60');
  assert.equal((await anfrage(u, e.code, 'Ole', undefined, u.neueIp())).status, 200, 'andere IP nicht betroffen');
  // je Einladung: insgesamt 5 Anfragen je Minute, egal von welcher IP
  for (let i = 0; i < 4; i++) assert.equal((await anfrage(u, e.code, 'Pia', undefined, u.neueIp())).status, 200);
  assert.equal((await anfrage(u, e.code, 'Pia', undefined, u.neueIp())).status, 429);
  // Passkey
  await u.api('POST', '/api/passkey/anmelden/optionen', { body: {} });
  await u.api('POST', '/api/passkey/anmelden/optionen', { body: {} });
  assert.equal((await u.api('POST', '/api/passkey/anmelden/optionen', { body: {} })).status, 429);
  u.vor(61_000);
  assert.equal((await anfrage(u, e.code, 'Raten', undefined, ip)).status, 200);
  assert.equal((await u.api('POST', '/api/passkey/anmelden/optionen', { body: {} })).status, 200);
  // Die IP steht nirgends in der Ablage
  assert.ok(!u.ablage.alsText().includes('10.0.0.'));
  assert.ok(!u.ablage.alsText().includes('10.9.9.9'));
});

test('Name mit HTML wird entschärft (abgelehnt); Regeln für den Anzeigenamen', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung);
  for (const name of ['<img src=x onerror=alert(1)>', 'Max<b>', 'Lea"', "a&amp;b", 'L', 'x'.repeat(25), '   ', '\u0000ab', 42, null]) {
    const r = await anfrage(u, e.code, name);
    assert.equal(r.status, 400, JSON.stringify(name));
    assert.equal(r.daten.fehler, 'name');
  }
  for (const [ein, aus] of [['Émile', 'Émile'], ["D'Souza", "D'Souza"], ['Jean-Luc', 'Jean-Luc'], ['MK', 'MK'], ['Ab\nCd', 'Ab Cd'], ['Zoë 2', 'Zoë 2'], ['x'.repeat(24), 'x'.repeat(24)]]) {
    assert.equal(pruefeName(ein), aus, ein);
  }
  assert.ok(!u.ablage.alsText().includes('<'), 'nichts mit spitzen Klammern gespeichert');
});

test('Datenhaltung: Gast enthält nur Name, Einladung, Gerätekennung, Zeiten, Zustand, Software (+ Hash des Abholschlüssels)', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung);
  const a = await anfrage(u, e.code, 'Lou');
  const g = u.ablage.daten.get(`gast:${a.daten.gast}`);
  assert.deepEqual(Object.keys(g).sort(), ['einladung', 'erstellt', 'geaendert', 'geraet', 'id', 'name', 'schluessel', 'software', 'zustand']);
  assert.deepEqual(g.software, ['elektrotechnik'], 'erbt die Software der Einladung');
  assert.notEqual(g.schluessel, a.daten.schluessel, 'Abholschlüssel nur als Hash');
  // Sitzungen nur als Hash
  assert.ok(!u.ablage.alsText().includes(sitzung));
});

test('Alle Gäste einer Einladung löschen; Einladung löschen; Aufräumen nach Ablauf', async () => {
  const u = umgebung();
  const { sitzung } = await einrichten(u);
  const e = await einladung(u, sitzung, { bis: '2026-12-31' });
  const zeichen = [];
  for (const name of ['Aa', 'Bb', 'Cc']) {
    const a = await anfrage(u, e.code, name);
    await verwaltung(u, sitzung, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
    zeichen.push((await status(u, a.daten.gast, a.daten.schluessel)).daten.zeichen);
  }
  const r = await verwaltung(u, sitzung, 'gaeste-loeschen', { einladung: e.id });
  assert.equal(r.daten.geloescht, 3);
  for (const z of zeichen) assert.equal((await pruefen(u, z)).daten.gueltig, false);
  assert.equal((await verwaltung(u, sitzung, 'uebersicht')).daten.einladungen[0].gaeste.length, 0);
  assert.equal((await anfrage(u, e.code, 'Dd')).status, 200, 'Einladung selbst bleibt');
  assert.equal((await verwaltung(u, sitzung, 'einladung-loeschen', { einladung: e.id })).status, 200);
  assert.equal((await anfrage(u, e.code, 'Ee')).status, 404);
  assert.equal([...u.ablage.daten.keys()].filter((k) => k.startsWith('gast:') || k.startsWith('geraet:')).length, 0);

  // Aufräumen: 14 Tage nach Ablauf verschwinden Einladung und Gäste von selbst
  const e2 = await einladung(u, sitzung, { bis: '2026-12-20' });
  await anfrage(u, e2.code, 'Ff');
  u.vor(30 * 86_400_000);
  await u.logik.wartung(true);
  assert.equal([...u.ablage.daten.keys()].filter((k) => /^(gast|geraet|einladung|code):/.test(k)).length, 0);
});

test('Lehrer-Zeichen: gültig auf weiteren Geräten, ungültig ohne Konto', async () => {
  const u = umgebung();
  const { zeichen } = await einrichten(u);
  assert.equal((await pruefen(u, zeichen)).daten.gueltig, true);
  for (const k of [...u.ablage.daten.keys()]) if (k.startsWith('konto:')) u.ablage.daten.delete(k);
  assert.deepEqual((await pruefen(u, zeichen)).daten, { gueltig: false, grund: 'widerrufen' });
});

test('Eingaben: kaputtes JSON, zu groß, unbekannter Pfad, falsche Methode', async () => {
  const u = umgebung();
  assert.equal((await u.api('POST', '/api/gast/anfrage', { body: '{kaputt' })).status, 400);
  assert.equal((await u.api('POST', '/api/gast/anfrage', { body: '[1,2]' })).status, 400);
  assert.equal((await u.api('POST', '/api/gast/anfrage', { body: JSON.stringify({ x: 'y'.repeat(20000) }) })).status, 413);
  assert.equal((await u.api('POST', '/api/gibtsnicht', { body: {} })).status, 404);
  assert.equal((await u.api('GET', '/api/gast/anfrage')).status, 405);
  assert.equal((await u.api('GET', '/', { ursprung: null })).status, 404);
  assert.equal((await aufrufAn(u.logik, 'wartung', true)).status, 404, 'nur erlaubte Methoden');
});
