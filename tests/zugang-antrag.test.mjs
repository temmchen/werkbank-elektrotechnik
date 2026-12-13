// Tests „Zugang beantragen“ (erst Freigabe, dann Anmeldung; docs/LIZENZEN.md): Router + Logik unter Node mit
// nachgebildeter Ablage und verstellbarer Uhr.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bearbeite, aufrufAn } from '../server/src/router.js';
import { Zugang } from '../server/src/zugang.js';
import { TestAblage } from '../server/tests/hilfe/ablage.mjs';
import { TestAuthenticator } from '../server/tests/hilfe/authenticator.mjs';

const URSPRUNG = 'http://localhost:8080';
const EINRICHTUNG = 'test-einrichtung-nur-lokal';
const TAG = 86_400_000;

function umgebung(extra = {}) {
  let jetzt = Date.UTC(2026, 11, 13, 9, 0, 0);
  const ablage = new TestAblage();
  const env = {
    RP_ID: 'localhost', ORIGINS: 'http://localhost:*', SIGNATUR: 'test-signatur-nur-lokal-0123456789', EINRICHTUNG,
    SITZUNG_STUNDEN: '100000', LIMIT_ANTRAG: '1000', LIMIT_LIZENZ: '1000', ...extra,
  };
  const logik = new Zugang(ablage, env, () => jetzt);
  const zugang = { aufruf: (n, d) => aufrufAn(logik, n, d) };
  return {
    ablage, logik,
    get jetzt() { return jetzt; },
    vor(ms) { jetzt += ms; },
    async api(pfad, { body = {}, token, ursprung = URSPRUNG, ip = '10.9.9.9' } = {}) {
      const headers = { 'Content-Type': 'application/json', 'CF-Connecting-IP': ip };
      if (ursprung) headers.Origin = ursprung;
      if (token) headers.Authorization = `Bearer ${token}`;
      const r = await bearbeite(new Request('http://zugang.test' + pfad, {
        method: 'POST', headers, body: typeof body === 'string' ? body : JSON.stringify(body),
      }), env, zugang);
      return { status: r.status, daten: await r.json(), kopf: r.headers };
    },
  };
}

async function einrichten(u) {
  const a = await TestAuthenticator.neu();
  const o = await u.api('/api/passkey/registrieren/optionen', { body: { einrichtung: EINRICHTUNG } });
  const r = await u.api('/api/passkey/registrieren', { body: { vorgang: o.daten.vorgang, antwort: await a.registrieren(o.daten.optionen, { ursprung: URSPRUNG }) } });
  assert.equal(r.status, 200);
  return r.daten.sitzung;
}
const verwaltung = (u, token, aktion, body = {}, ursprung = URSPRUNG) => u.api(`/api/verwaltung/${aktion}`, { body, token, ursprung });
const stellen = (u, body, ip) => u.api('/api/antrag/stellen', { body: { name: 'Lea Muster', passwort: 'Mein Passwort 1', ...body }, ip });
const status = (u, antrag, schluessel) => u.api('/api/antrag/status', { body: { antrag, schluessel } });
const anmelden = (u, kennung, passwort) => u.api('/api/lizenz/anmelden', { body: { kennung, passwort } });

async function bereit(extra) {
  const u = umgebung(extra);
  const s = await einrichten(u);
  const e = await verwaltung(u, s, 'einstellung', { antraege: true });
  assert.deepEqual(e.daten, { antraege: true });
  return { u, s };
}

test('Antrag: Schalter Vorgabe aus → /api/lage false, Antrag 403 „aus“; einschalten über verwaltung/einstellung', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  assert.deepEqual((await u.api('/api/lage')).daten, { antraege: false });
  const aus = await stellen(u, {});
  assert.deepEqual([aus.status, aus.daten.fehler], [403, 'aus']);
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.antraege, false);
  assert.deepEqual((await verwaltung(u, s, 'einstellung')).daten, { antraege: false }, 'ohne Angabe nur lesen');
  for (const antraege of ['ja', 1, null, ['x']]) assert.equal((await verwaltung(u, s, 'einstellung', { antraege })).status, 400);
  assert.deepEqual((await verwaltung(u, s, 'einstellung', { antraege: true }, null)).daten, { antraege: true }, 'auch ohne Origin (App)');
  assert.deepEqual((await u.api('/api/lage')).daten, { antraege: true });
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.antraege, true);
  assert.equal((await verwaltung(u, undefined, 'einstellung', { antraege: false })).status, 401);
  await verwaltung(u, s, 'einstellung', { antraege: false });
  assert.equal((await stellen(u, {})).daten.fehler, 'aus');
});

test('Antrag: stellen → beantragt (Übersicht, offen), Anmeldung 403 „wartet“, Freigabe mit bis → Zeichen über Status', async () => {
  const { u, s } = await bereit();
  const a = await stellen(u, { name: '  Lea   Muster ', notiz: '2GIGF' });
  assert.equal(a.status, 200, JSON.stringify(a.daten));
  assert.deepEqual(Object.keys(a.daten).sort(), ['antrag', 'kennung', 'name', 'schluessel']);
  assert.deepEqual([a.daten.kennung, a.daten.name], ['lea.muster', 'Lea Muster']);
  assert.ok(!u.ablage.alsText().includes(a.daten.schluessel), 'Abholschlüssel nur als Hash');
  assert.ok(!u.ablage.alsText().toLowerCase().includes('mein passwort'), 'Passwort nur als Hash');
  assert.deepEqual((await status(u, a.daten.antrag, a.daten.schluessel)).daten, { zustand: 'beantragt', kennung: 'lea.muster', name: 'Lea Muster' });

  const ue = await verwaltung(u, s, 'uebersicht');
  const l = ue.daten.lizenzen[0];
  assert.deepEqual([l.zustand, l.notiz, l.art, l.bis, l.id], ['beantragt', '2GIGF', 'schueler', null, a.daten.antrag]);
  assert.equal(ue.daten.offen, 1);
  assert.ok(!JSON.stringify(ue.daten).includes('schluessel'));

  assert.deepEqual((await anmelden(u, 'lea.muster', 'mein passwort 1')).daten, { fehler: 'wartet' });
  assert.equal((await anmelden(u, 'lea.muster', 'mein passwort 1')).status, 403);
  assert.equal((await anmelden(u, 'lea.muster', 'falsch-falsch')).status, 401, 'ohne richtiges Passwort nichts verraten');

  // Freigeben: bis ist Pflicht
  const ohneBis = await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, zustand: 'aktiv' });
  assert.deepEqual([ohneBis.status, ohneBis.daten.fehler], [400, 'bis']);
  assert.equal((await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, zustand: 'gesperrt' })).daten.fehler, 'bis');
  // Name ändern ohne Freigabe geht
  assert.equal((await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, name: 'Lea M.' })).daten.lizenz.zustand, 'beantragt');
  const frei = await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, zustand: 'aktiv', bis: '2027-07-15', art: 'lehrer' }, null);
  assert.equal(frei.status, 200);
  assert.deepEqual([frei.daten.lizenz.zustand, frei.daten.lizenz.art, frei.daten.lizenz.notiz], ['aktiv', 'lehrer', '2GIGF']);
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.offen, 0);

  const st = await status(u, a.daten.antrag, a.daten.schluessel);
  assert.deepEqual([st.daten.zustand, st.daten.kennung, st.daten.name, st.daten.art, st.daten.bis], ['aktiv', 'lea.muster', 'Lea M.', 'lehrer', Date.UTC(2027, 6, 15, 23, 59, 59, 999)]);
  const p = await u.api('/api/zeichen/pruefen', { body: { zeichen: st.daten.zeichen } });
  assert.deepEqual([p.daten.gueltig, p.daten.art], [true, 'lehrer']);
  assert.equal((await anmelden(u, 'LEA.MUSTER', ' Mein Passwort 1 ')).status, 200, 'später normal mit Anmeldename und Passwort');

  // Der Abholschlüssel gilt genau einmal: danach zählen nur Anmeldename und Passwort
  assert.equal((await status(u, a.daten.antrag, a.daten.schluessel)).status, 404, 'Abholschlüssel verbraucht');
  await verwaltung(u, s, 'lizenz-passwort', { lizenz: a.daten.antrag });
  assert.equal((await status(u, a.daten.antrag, a.daten.schluessel)).status, 404, 'auch nach neuem Passwort kein zweiter Schlüssel');
});

test('Antrag: abgelehnt (gelöscht) → Status „abgelehnt“, Anmeldename wieder frei; Abholschlüssel falsch → 404', async () => {
  const { u, s } = await bereit();
  const a = await stellen(u, {});
  assert.equal((await status(u, a.daten.antrag, 'falscher-schluessel')).status, 404);
  assert.equal((await status(u, a.daten.antrag, a.daten.schluessel.slice(0, -1) + (a.daten.schluessel.endsWith('A') ? 'B' : 'A'))).daten.fehler, 'unbekannt');
  for (const body of [{}, { antrag: a.daten.antrag }, { antrag: 5, schluessel: 'x' }, { antrag: '../x', schluessel: 'x' }, { antrag: a.daten.antrag, schluessel: 'x'.repeat(101) }]) {
    assert.equal((await u.api('/api/antrag/status', { body })).status, 400, JSON.stringify(body));
  }
  // Eine Lizenz ohne Antrag (von der Lehrkraft angelegt) gibt über den Status nichts heraus
  const l = (await verwaltung(u, s, 'lizenz-neu', { name: 'Ohne Antrag', art: 'schueler', bis: '2027-01-01' })).daten.lizenz;
  assert.equal((await status(u, l.id, a.daten.schluessel)).status, 404);
  assert.deepEqual((await verwaltung(u, s, 'lizenz-loeschen', { lizenz: a.daten.antrag })).daten, { ok: true });
  assert.deepEqual((await status(u, a.daten.antrag, a.daten.schluessel)).daten, { zustand: 'abgelehnt' });
  assert.equal((await stellen(u, {})).daten.kennung, 'lea.muster');
});

test('Antrag: Eingaben streng geprüft (Name, Passwort, Notiz, Typen, Länge)', async () => {
  const { u } = await bereit();
  const schlecht = [
    [{ name: '<b>x</b>' }, 'name'], [{ name: 'L' }, 'name'], [{ name: 'x'.repeat(41) }, 'name'], [{ name: 42 }, 'name'],
    [{ passwort: 'kurz' }, 'passwort'], [{ passwort: '' }, 'passwort'], [{ passwort: '         ' }, 'passwort'],
    [{ passwort: 'p'.repeat(65) }, 'passwort'], [{ passwort: 12345678 }, 'passwort'], [{ passwort: ['abcdefghi'] }, 'passwort'],
    [{ notiz: '<script>' }, 'notiz'], [{ notiz: 'x'.repeat(41) }, 'notiz'], [{ notiz: 5 }, 'notiz'], [{ notiz: 'a"b' }, 'notiz'],
  ];
  for (const [body, fehler] of schlecht) {
    const r = await stellen(u, body);
    assert.deepEqual([r.status, r.daten.fehler], [400, fehler], JSON.stringify(body).slice(0, 60));
  }
  assert.equal((await u.api('/api/antrag/stellen', { body: '[1]' })).status, 400);
  assert.equal([...u.ablage.daten.keys()].filter((k) => k.startsWith('lizenz')).length, 0);
  assert.ok(!u.ablage.alsText().includes('<'));
  const gleich = [await stellen(u, {}), await stellen(u, {})];
  assert.deepEqual(gleich.map((r) => r.daten.kennung), ['lea.muster', 'lea.muster2']);
});

test('Antrag: höchstens 50 offen (voll 409); Verfall nach 14 Tagen samt Namen; freigegebene bleiben', async () => {
  const { u, s } = await bereit();
  const erster = await stellen(u, { name: 'Erster Antrag' });
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: erster.daten.antrag, zustand: 'aktiv', bis: '2027-07-01' });
  for (let i = 0; i < 50; i++) {
    const r = await stellen(u, { name: `Schueler ${i}` });
    assert.equal(r.status, 200, `${i}`);
  }
  const voll = await stellen(u, { name: 'Zu Viel' });
  assert.deepEqual([voll.status, voll.daten.fehler], [409, 'voll']);
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.offen, 50);
  u.vor(13 * TAG);
  await u.logik.wartung(true);
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.lizenzen.length, 51, 'nach 13 Tagen noch da');
  u.vor(TAG + 1);
  await u.logik.wartung(true);
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual(ue.daten.lizenzen.map((l) => l.name), ['Erster Antrag']);
  assert.equal(ue.daten.offen, 0);
  assert.ok(!u.ablage.alsText().includes('Schueler 7'), 'Namen verfallener Anträge gelöscht');
  assert.equal([...u.ablage.daten.keys()].filter((k) => k.startsWith('lizenzname:')).length, 1);
});

test('Antrag: Begrenzer 10 je Minute und IP; Pfade nur mit erlaubtem Ursprung', async () => {
  const { u } = await bereit({ LIMIT_ANTRAG: undefined });
  for (let i = 0; i < 10; i++) assert.equal((await stellen(u, { name: `Name ${i}` }, '10.7.7.7')).status, 200);
  const zu = await stellen(u, { name: 'Name X' }, '10.7.7.7');
  assert.deepEqual([zu.status, zu.daten.fehler], [429, 'zu_viele']);
  assert.equal((await stellen(u, { name: 'Name Y' }, '10.7.7.8')).status, 200);
  u.vor(61_000);
  assert.equal((await stellen(u, { name: 'Name Z' }, '10.7.7.7')).status, 200);
  for (const pfad of ['/api/lage', '/api/antrag/stellen', '/api/antrag/status']) {
    assert.equal((await u.api(pfad, { ursprung: null })).status, 403, pfad);
    assert.equal((await u.api(pfad, { ursprung: 'https://boese.example' })).status, 403, pfad);
  }
  assert.ok(!u.ablage.alsText().includes('10.7.7.'));
});

test('Antrag: bestehende Lizenzen ohne notiz und Ablage ohne Schalter bleiben gültig', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  // Lizenz in der Form von Fassung 1.1.0 (ohne notiz, ohne schluessel)
  const l = (await verwaltung(u, s, 'lizenz-neu', { name: 'Alt Bestand', art: 'lehrer', bis: '2027-01-01' })).daten;
  const roh = u.ablage.daten.get(`lizenz:${l.lizenz.id}`);
  delete roh.notiz;
  assert.equal(u.ablage.daten.has('einstellung'), false);
  assert.equal((await anmelden(u, l.lizenz.kennung, l.passwort)).status, 200);
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual([ue.daten.lizenzen[0].notiz, ue.daten.antraege], [null, false]);
});
