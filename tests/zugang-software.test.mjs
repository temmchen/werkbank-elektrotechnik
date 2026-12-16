// Tests „Software je Zugang“ (Dienst 1.3.0, 'digital' seit 1.4.0, docs/LIZENZEN.md): Einladungen, Gäste, Zugänge und
// Anträge gelten je Software ('elektrotechnik', 'smarthome', 'digital'). Ohne Angabe des Tors gilt 'elektrotechnik',
// Altbestand ohne Feld ebenso.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bearbeite, aufrufAn } from '../server/src/router.js';
import { SOFTWARE, Zugang, softwareVon } from '../server/src/zugang.js';
import { TestAblage } from '../server/tests/hilfe/ablage.mjs';
import { TestAuthenticator } from '../server/tests/hilfe/authenticator.mjs';

const URSPRUNG = 'http://localhost:8080';
const EINRICHTUNG = 'test-einrichtung-nur-lokal';
const ET = 'elektrotechnik';
const SH = 'smarthome';
const DI = 'digital';

function umgebung() {
  let jetzt = Date.UTC(2026, 11, 14, 9, 0, 0);
  const ablage = new TestAblage();
  const env = {
    RP_ID: 'localhost', ORIGINS: 'http://localhost:*', SIGNATUR: 'test-signatur-nur-lokal-0123456789', EINRICHTUNG,
    SITZUNG_STUNDEN: '100000', LIMIT_ANTRAG: '1000', LIMIT_LIZENZ: '1000',
  };
  const logik = new Zugang(ablage, env, () => jetzt);
  const zugang = { aufruf: (n, d) => aufrufAn(logik, n, d) };
  return {
    ablage, logik,
    vor(ms) { jetzt += ms; },
    async api(pfad, { body = {}, token, ursprung = URSPRUNG } = {}) {
      const headers = { 'Content-Type': 'application/json', 'CF-Connecting-IP': '10.1.1.1' };
      if (ursprung) headers.Origin = ursprung;
      if (token) headers.Authorization = `Bearer ${token}`;
      const r = await bearbeite(new Request('http://zugang.test' + pfad, { method: 'POST', headers, body: JSON.stringify(body) }), env, zugang);
      return { status: r.status, daten: await r.json() };
    },
  };
}

async function bereit() {
  const u = umgebung();
  const a = await TestAuthenticator.neu();
  const o = await u.api('/api/passkey/registrieren/optionen', { body: { einrichtung: EINRICHTUNG } });
  const r = await u.api('/api/passkey/registrieren', { body: { vorgang: o.daten.vorgang, antwort: await a.registrieren(o.daten.optionen, { ursprung: URSPRUNG }) } });
  assert.equal(r.status, 200);
  return { u, s: r.daten.sitzung, lehrerZeichen: r.daten.zeichen };
}

const verwaltung = (u, s, aktion, body = {}) => u.api(`/api/verwaltung/${aktion}`, { body, token: s });
/** Ohne `software` im Körper, wenn sw undefined ist (veröffentlichte Werkbank). */
const mit = (body, sw) => (sw === undefined ? body : { ...body, software: sw });
const anmelden = (u, kennung, passwort, sw) => u.api('/api/lizenz/anmelden', { body: mit({ kennung, passwort }, sw) });
const pruefen = (u, zeichen, sw) => u.api('/api/zeichen/pruefen', { body: mit({ zeichen }, sw) });
let nr = 0;
const geraet = () => `geraet${String(++nr).padStart(4, '0')}abcdefghijklm`.slice(0, 22);
const anfrage = (u, code, sw, name = 'Lea', g = geraet()) => u.api('/api/gast/anfrage', { body: mit({ einladung: code, name, geraet: g }, sw) });
const gastStatus = (u, gast, schluessel, sw) => u.api('/api/gast/status', { body: mit({ gast, schluessel }, sw) });

test('Software: Hilfen – feste Reihenfolge, Altbestand ohne Feld = nur Elektrotechnik', () => {
  assert.deepEqual([...SOFTWARE], [ET, SH, DI]);
  assert.deepEqual(softwareVon({}), [ET]);
  assert.deepEqual(softwareVon({ software: [] }), [ET]);
  assert.deepEqual(softwareVon({ software: [SH, ET, 'x'] }), [ET, SH]);
  assert.deepEqual(softwareVon({ software: [DI, 'x', ET, SH] }), [ET, SH, DI]);
  assert.deepEqual(softwareVon({ software: [DI] }), [DI]);
  assert.deepEqual(softwareVon(null), [ET]);
});

test('Software: Altbestand-Lizenz ohne Feld gilt nur für Elektrotechnik (auch ohne Angabe des Tors)', async () => {
  const { u, s } = await bereit();
  const neu = await verwaltung(u, s, 'lizenz-neu', { name: 'Marc Weber', art: 'lehrer', bis: '2027-07-15', passwort: 'altes passwort 1' });
  // Altbestand nachbilden: Feld entfernen, wie vor Dienst 1.3.0 gespeichert
  const roh = u.ablage.daten.get(`lizenz:${neu.daten.lizenz.id}`);
  delete roh.software;
  u.ablage.daten.set(`lizenz:${roh.id}`, roh);
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual(ue.daten.lizenzen[0].software, [ET]);
  const ohne = await anmelden(u, 'marc.weber', 'altes passwort 1');
  assert.equal(ohne.status, 200, 'veröffentlichte Werkbank ohne Parameter läuft weiter');
  assert.equal((await anmelden(u, 'marc.weber', 'altes passwort 1', ET)).status, 200);
  const sh = await anmelden(u, 'marc.weber', 'altes passwort 1', SH);
  assert.deepEqual([sh.status, sh.daten.fehler], [403, 'software']);
  const falsch = await anmelden(u, 'marc.weber', 'falsch falsch', SH);
  assert.deepEqual([falsch.status, falsch.daten.fehler], [401, 'anmeldung'], 'Software erst nach richtigem Passwort');
  assert.deepEqual((await pruefen(u, ohne.daten.zeichen)).daten.gueltig, true);
  assert.deepEqual((await pruefen(u, ohne.daten.zeichen, SH)).daten, { gueltig: false, grund: 'software' });
});

test('Software: Zugang nur Smarthome, dann beide, dann nur Elektrotechnik – Anmeldung und Zeichen folgen', async () => {
  const { u, s } = await bereit();
  const neu = await verwaltung(u, s, 'lizenz-neu', { name: 'Lena Muller', art: 'schueler', bis: '2027-07-15', software: [SH] });
  assert.equal(neu.status, 200, JSON.stringify(neu.daten));
  assert.deepEqual(neu.daten.lizenz.software, [SH]);
  const id = neu.daten.lizenz.id;
  const pw = neu.daten.passwort;
  assert.equal((await anmelden(u, 'lena.muller', pw)).daten.fehler, 'software', 'Werkbank ohne Parameter');
  assert.equal((await anmelden(u, 'lena.muller', pw, ET)).daten.fehler, 'software');
  const ok = await anmelden(u, 'lena.muller', pw, SH);
  assert.equal(ok.status, 200);
  const zeichen = ok.daten.zeichen;
  assert.equal((await pruefen(u, zeichen, SH)).daten.gueltig, true);
  assert.deepEqual((await pruefen(u, zeichen)).daten, { gueltig: false, grund: 'software' });

  const beide = await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software: [SH, ET, SH] });
  assert.deepEqual(beide.daten.lizenz.software, [ET, SH], 'doppelt und Reihenfolge egal');
  assert.equal((await pruefen(u, zeichen, ET)).daten.gueltig, true);
  assert.equal((await anmelden(u, 'lena.muller', pw)).status, 200);

  const nurEt = await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software: ET });
  assert.deepEqual(nurEt.daten.lizenz.software, [ET], 'ein Text genügt');
  assert.deepEqual((await pruefen(u, zeichen, SH)).daten, { gueltig: false, grund: 'software' });
  // Ungültige Angaben
  for (const software of [[], ['lego'], 'x', 3, [ET, 4], {}]) {
    const r = await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software });
    assert.deepEqual([r.status, r.daten.fehler], [400, 'software'], JSON.stringify(software));
    const n = await verwaltung(u, s, 'lizenz-neu', { name: 'Ab Cd', art: 'schueler', bis: '2027-07-15', software });
    assert.deepEqual([n.status, n.daten.fehler], [400, 'software']);
  }
  const unbekannt = await anmelden(u, 'lena.muller', pw, 'lego');
  assert.deepEqual([unbekannt.status, unbekannt.daten.fehler], [400, 'software']);
  assert.deepEqual([(await pruefen(u, zeichen, 'lego')).status], [400]);
  // Gesperrt bleibt gesperrt, auch bei passender Software
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, zustand: 'gesperrt' });
  assert.equal((await anmelden(u, 'lena.muller', pw, ET)).daten.fehler, 'gesperrt');
});

test('Software: Einladung für Smarthome – Anfrage nur dort, Gast erbt die Software, Änderung wirkt auf die Gäste', async () => {
  const { u, s } = await bereit();
  const e = (await verwaltung(u, s, 'einladung-neu', { bezeichnung: '1BAT Smarthome', bis: '2027-02-01', software: [SH] })).daten.einladung;
  assert.deepEqual(e.software, [SH]);
  const alt = (await verwaltung(u, s, 'einladung-neu', { bezeichnung: '2GIGF', bis: '2027-02-01' })).daten.einladung;
  assert.deepEqual(alt.software, [ET], 'ohne Angabe Elektrotechnik (Freigabeseite bisher)');

  const falsch = await anfrage(u, e.code);
  assert.deepEqual([falsch.status, falsch.daten.fehler], [403, 'software'], 'Werkbank-Tor ohne Parameter');
  assert.equal((await anfrage(u, alt.code, SH)).daten.fehler, 'software');
  const a = await anfrage(u, e.code, SH, 'Mia');
  assert.equal(a.status, 200);
  assert.equal(a.daten.zustand, 'wartet');
  const ue = await verwaltung(u, s, 'uebersicht');
  const eintrag = ue.daten.einladungen.find((x) => x.id === e.id);
  assert.deepEqual(eintrag.software, [SH]);
  assert.deepEqual(eintrag.gaeste[0].software, [SH]);
  assert.equal(ue.daten.offen, 1);

  await verwaltung(u, s, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  assert.deepEqual([(await gastStatus(u, a.daten.gast, a.daten.schluessel)).status], [403]);
  const st = await gastStatus(u, a.daten.gast, a.daten.schluessel, SH);
  assert.equal(st.daten.zustand, 'frei');
  assert.equal((await pruefen(u, st.daten.zeichen, SH)).daten.gueltig, true);
  assert.deepEqual((await pruefen(u, st.daten.zeichen, ET)).daten, { gueltig: false, grund: 'software' });

  // Software der Einladung ändern: Gäste erben sie
  const ae = await verwaltung(u, s, 'einladung-aendern', { einladung: e.id, software: [ET, SH] });
  assert.deepEqual(ae.daten, { ok: true, zustand: 'offen', software: [ET, SH] });
  assert.equal((await pruefen(u, st.daten.zeichen, ET)).daten.gueltig, true);
  assert.equal((await pruefen(u, st.daten.zeichen)).daten.gueltig, true);
  assert.deepEqual(u.ablage.daten.get(`gast:${a.daten.gast}`).software, [ET, SH]);
  // Aktion und Software zugleich; ungültige Angaben
  const zu = await verwaltung(u, s, 'einladung-aendern', { einladung: e.id, aktion: 'schliessen', software: SH });
  assert.deepEqual(zu.daten, { ok: true, zustand: 'geschlossen', software: [SH] });
  assert.equal((await verwaltung(u, s, 'einladung-aendern', { einladung: e.id })).daten.fehler, 'eingabe');
  assert.equal((await verwaltung(u, s, 'einladung-aendern', { einladung: e.id, software: ['x'] })).daten.fehler, 'software');
  assert.equal((await verwaltung(u, s, 'einladung-aendern', { einladung: e.id, aktion: 'weg' })).daten.fehler, 'eingabe');
  assert.equal((await verwaltung(u, s, 'einladung-neu', { bezeichnung: 'X', bis: '2027-02-01', software: [] })).daten.fehler, 'software');
});

test('Software: Altbestand-Einladung und -Gast ohne Feld gelten nur für Elektrotechnik', async () => {
  const { u, s } = await bereit();
  const e = (await verwaltung(u, s, 'einladung-neu', { bezeichnung: '2GIGF', bis: '2027-02-01' })).daten.einladung;
  const a = await anfrage(u, e.code, undefined, 'Jonas');
  await verwaltung(u, s, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  for (const k of [`einladung:${e.id}`, `gast:${a.daten.gast}`]) {
    const roh = u.ablage.daten.get(k);
    delete roh.software;
    u.ablage.daten.set(k, roh);
  }
  const st = await gastStatus(u, a.daten.gast, a.daten.schluessel);
  assert.equal(st.daten.zustand, 'frei');
  assert.equal((await pruefen(u, st.daten.zeichen)).daten.gueltig, true);
  assert.equal((await pruefen(u, st.daten.zeichen, SH)).daten.grund, 'software');
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual(ue.daten.einladungen[0].software, [ET]);
  assert.deepEqual(ue.daten.einladungen[0].gaeste[0].software, [ET]);
});

test('Software: Antrag am Smarthome-Tor gilt für Smarthome; Freigabe nur für Elektrotechnik → Zustand „software“', async () => {
  const { u, s } = await bereit();
  await verwaltung(u, s, 'einstellung', { antraege: true });
  const a = await u.api('/api/antrag/stellen', { body: { name: 'Julie Weis', passwort: 'Mein Passwort 1', software: SH } });
  assert.equal(a.status, 200, JSON.stringify(a.daten));
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual(ue.daten.lizenzen[0].software, [SH]);
  assert.equal((await anmelden(u, a.daten.kennung, 'Mein Passwort 1', SH)).daten.fehler, 'wartet');
  assert.equal((await anmelden(u, a.daten.kennung, 'Mein Passwort 1')).daten.fehler, 'software');
  const st = (sw) => u.api('/api/antrag/status', { body: mit({ antrag: a.daten.antrag, schluessel: a.daten.schluessel }, sw) });
  assert.equal((await st(SH)).daten.zustand, 'beantragt');

  await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, zustand: 'aktiv', bis: '2027-07-15', software: [ET] });
  const nicht = await st(SH);
  assert.equal(nicht.status, 200);
  assert.deepEqual(nicht.daten, { zustand: 'software', kennung: a.daten.kennung, name: 'Julie Weis' }, 'kein Zeichen');
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, software: [SH] });
  const frei = await st(SH);
  assert.equal(frei.daten.zustand, 'aktiv', 'Abholschlüssel blieb gültig');
  assert.equal(typeof frei.daten.zeichen, 'string');
  assert.equal((await pruefen(u, frei.daten.zeichen, SH)).daten.gueltig, true);
  // Antrag ohne Parameter (veröffentlichte Werkbank) → Elektrotechnik; unbekannte Software → 400
  const b = await u.api('/api/antrag/stellen', { body: { name: 'Max Kremer', passwort: 'Mein Passwort 2' } });
  assert.deepEqual((await verwaltung(u, s, 'uebersicht')).daten.lizenzen.find((l) => l.id === b.daten.antrag).software, [ET]);
  const x = await u.api('/api/antrag/stellen', { body: { name: 'Ida Roth', passwort: 'Mein Passwort 3', software: 'lego' } });
  assert.deepEqual([x.status, x.daten.fehler], [400, 'software']);
});

test('Software: Lehrkraft (Passkey) hat immer alles', async () => {
  const { u, lehrerZeichen } = await bereit();
  for (const sw of [undefined, ET, SH, DI]) {
    const r = await pruefen(u, lehrerZeichen, sw);
    assert.equal(r.daten.gueltig, true, String(sw));
    assert.equal(r.daten.art, 'lehrer');
  }
});

// ------------------------------------------------------------------ Digital-Werkstatt (Dienst 1.4.0)

test('Digital: Zugang nur Digital – Anmeldung und Zeichen nur dort, dann alle drei, dann ohne Digital', async () => {
  const { u, s } = await bereit();
  const neu = await verwaltung(u, s, 'lizenz-neu', { name: 'Paul Hoffmann', art: 'schueler', bis: '2027-07-15', software: DI });
  assert.equal(neu.status, 200, JSON.stringify(neu.daten));
  assert.deepEqual(neu.daten.lizenz.software, [DI]);
  const { id } = neu.daten.lizenz;
  const pw = neu.daten.passwort;
  assert.equal((await anmelden(u, 'paul.hoffmann', pw)).daten.fehler, 'software', 'Werkbank ohne Parameter');
  assert.equal((await anmelden(u, 'paul.hoffmann', pw, ET)).daten.fehler, 'software');
  assert.equal((await anmelden(u, 'paul.hoffmann', pw, SH)).daten.fehler, 'software');
  const ok = await anmelden(u, 'paul.hoffmann', pw, DI);
  assert.equal(ok.status, 200);
  const { zeichen } = ok.daten;
  assert.equal((await pruefen(u, zeichen, DI)).daten.gueltig, true);
  for (const sw of [undefined, ET, SH]) assert.deepEqual((await pruefen(u, zeichen, sw)).daten, { gueltig: false, grund: 'software' });

  const alle = await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software: [DI, SH, ET, DI] });
  assert.deepEqual(alle.daten.lizenz.software, [ET, SH, DI], 'feste Reihenfolge, ohne Doppelte');
  for (const sw of [undefined, ET, SH, DI]) assert.equal((await pruefen(u, zeichen, sw)).daten.gueltig, true, String(sw));
  const ohne = await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software: [SH, ET] });
  assert.deepEqual(ohne.daten.lizenz.software, [ET, SH]);
  assert.deepEqual((await pruefen(u, zeichen, DI)).daten, { gueltig: false, grund: 'software' });
  // Höchstlänge der Liste: dreifach doppelt (6) geht noch, 7 Einträge nicht
  assert.equal((await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software: [ET, SH, DI, ET, SH, DI] })).status, 200);
  const lang = await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, software: [ET, SH, DI, ET, SH, DI, ET] });
  assert.deepEqual([lang.status, lang.daten.fehler], [400, 'software']);
  const fremd = await anmelden(u, 'paul.hoffmann', pw, 'Digital');
  assert.deepEqual([fremd.status, fremd.daten.fehler], [400, 'software'], 'Großschreibung gilt nicht');
});

test('Digital: Einladung für Digital – Gast erbt, Übersicht zeigt die Software, Änderung auf Digital+Smarthome', async () => {
  const { u, s } = await bereit();
  const e = (await verwaltung(u, s, 'einladung-neu', { bezeichnung: '3TPEL Digital', bis: '2027-02-01', software: [DI] })).daten.einladung;
  assert.deepEqual(e.software, [DI]);
  assert.equal((await anfrage(u, e.code)).daten.fehler, 'software', 'Werkbank-Tor ohne Parameter');
  assert.equal((await anfrage(u, e.code, SH)).daten.fehler, 'software');
  const a = await anfrage(u, e.code, DI, 'Noah');
  assert.equal(a.status, 200);
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual(ue.daten.einladungen[0].software, [DI]);
  assert.deepEqual(ue.daten.einladungen[0].gaeste[0].software, [DI]);
  await verwaltung(u, s, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  assert.equal((await gastStatus(u, a.daten.gast, a.daten.schluessel, ET)).status, 403);
  const st = await gastStatus(u, a.daten.gast, a.daten.schluessel, DI);
  assert.equal(st.daten.zustand, 'frei');
  assert.equal((await pruefen(u, st.daten.zeichen, DI)).daten.gueltig, true);
  assert.equal((await pruefen(u, st.daten.zeichen)).daten.grund, 'software');
  const ae = await verwaltung(u, s, 'einladung-aendern', { einladung: e.id, software: [DI, SH] });
  assert.deepEqual(ae.daten, { ok: true, zustand: 'offen', software: [SH, DI] });
  assert.equal((await pruefen(u, st.daten.zeichen, SH)).daten.gueltig, true);
  assert.equal((await pruefen(u, st.daten.zeichen, ET)).daten.grund, 'software');
});

test('Digital: Antrag am Digital-Tor gilt für Digital; Freigabe ohne Digital → Zustand „software“', async () => {
  const { u, s } = await bereit();
  await verwaltung(u, s, 'einstellung', { antraege: true });
  const a = await u.api('/api/antrag/stellen', { body: { name: 'Emma Schmit', passwort: 'Mein Passwort 4', software: DI } });
  assert.equal(a.status, 200, JSON.stringify(a.daten));
  assert.deepEqual((await verwaltung(u, s, 'uebersicht')).daten.lizenzen[0].software, [DI]);
  assert.equal((await anmelden(u, a.daten.kennung, 'Mein Passwort 4', DI)).daten.fehler, 'wartet');
  const st = (sw) => u.api('/api/antrag/status', { body: mit({ antrag: a.daten.antrag, schluessel: a.daten.schluessel }, sw) });
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, zustand: 'aktiv', bis: '2027-07-15', software: [SH] });
  assert.equal((await st(DI)).daten.zustand, 'software');
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: a.daten.antrag, software: [SH, DI] });
  const frei = await st(DI);
  assert.equal(frei.daten.zustand, 'aktiv');
  assert.equal((await pruefen(u, frei.daten.zeichen, DI)).daten.gueltig, true);
});
