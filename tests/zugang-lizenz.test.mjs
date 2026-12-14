// Tests der Zugänge mit Passwort („Lizenzen“) und des Koppelns der iPhone-App (docs/LIZENZEN.md):
// Router + Logik unter Node mit nachgebildeter Ablage, verstellbarer Uhr und Software-Authenticator.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bearbeite, aufrufAn } from '../server/src/router.js';
import { Zugang } from '../server/src/zugang.js';
import { VERSION, anmeldenameAusName, passwortErzeugen, zifferncode } from '../server/src/hilfe.js';
import { zeichenAusstellen } from '../server/src/zeichen.js';
import { TestAblage } from '../server/tests/hilfe/ablage.mjs';
import { TestAuthenticator } from '../server/tests/hilfe/authenticator.mjs';

const URSPRUNG = 'http://localhost:8080';
const EINRICHTUNG = 'test-einrichtung-nur-lokal';
const SIGNATUR = 'test-signatur-nur-lokal-0123456789';
const TAG = 86_400_000;
const PASSWORT_FORM = /^[abcdefghjkmnpqrstuvwxyz23456789]{4}-[abcdefghjkmnpqrstuvwxyz23456789]{4}-[abcdefghjkmnpqrstuvwxyz23456789]{4}$/;

function umgebung(extra = {}) {
  let jetzt = Date.UTC(2026, 11, 13, 9, 0, 0);
  const ablage = new TestAblage();
  const env = {
    RP_ID: 'localhost', ORIGINS: 'https://temmchen.github.io,http://127.0.0.1:*,http://localhost:*',
    SIGNATUR, EINRICHTUNG, SITZUNG_STUNDEN: '100000', LIMIT_LIZENZ: '1000', LIMIT_KOPPELN: '1000', ...extra,
  };
  const logik = new Zugang(ablage, env, () => jetzt);
  const zugang = { aufruf: (n, d) => aufrufAn(logik, n, d) };
  return {
    ablage, env, logik,
    get jetzt() { return jetzt; },
    vor(ms) { jetzt += ms; },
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
}

async function einrichten(u) {
  const a = await TestAuthenticator.neu();
  const o = await u.api('POST', '/api/passkey/registrieren/optionen', { body: { einrichtung: EINRICHTUNG } });
  const antwort = await a.registrieren(o.daten.optionen, { ursprung: URSPRUNG });
  const r = await u.api('POST', '/api/passkey/registrieren', { body: { vorgang: o.daten.vorgang, antwort } });
  assert.equal(r.status, 200, JSON.stringify(r.daten));
  return r.daten.sitzung;
}

/** Verwaltung; ursprung: null = wie die iPhone-App (ohne Origin-Kopf). */
const verwaltung = (u, token, aktion, body = {}, ursprung = URSPRUNG) => u.api('POST', `/api/verwaltung/${aktion}`, { body, token, ursprung });
const anmelden = (u, kennung, passwort, ip) => u.api('POST', '/api/lizenz/anmelden', { body: { kennung, passwort }, ip });
const pruefen = (u, zeichen) => u.api('POST', '/api/zeichen/pruefen', { body: { zeichen } });
const koppeln = (u, code, geraet = 'iPhone von Tom', ursprung = null) => u.api('POST', '/api/app/koppeln', { body: { code, geraet }, ursprung });

async function lizenz(u, token, body = {}) {
  const r = await verwaltung(u, token, 'lizenz-neu', { name: 'Marc Weber', art: 'lehrer', bis: '2027-07-15', ...body });
  assert.equal(r.status, 200, JSON.stringify(r.daten));
  return r.daten;
}

async function appKoppeln(u, sitzung, geraet) {
  const c = await verwaltung(u, sitzung, 'app-code');
  assert.equal(c.status, 200, JSON.stringify(c.daten));
  const k = await koppeln(u, c.daten.code, geraet);
  assert.equal(k.status, 200, JSON.stringify(k.daten));
  return k.daten.schluessel;
}

// ------------------------------------------------------------------ Helfer

test('Lizenz-Helfer: Version, Passwortform, Anmeldename aus dem Namen, Koppel-Code', () => {
  assert.equal(VERSION, '1.3.0');
  const gesehen = new Set();
  for (let i = 0; i < 300; i++) { const p = passwortErzeugen(); assert.match(p, PASSWORT_FORM); gesehen.add(p); }
  assert.equal(gesehen.size, 300);
  for (const [ein, aus] of [['Marc Weber', 'marc.weber'], ['Émile Zoë', 'emile.zoe'], ["D'Souza", 'd.souza'], ['Groß Jean-Luc', 'gross.jean-luc'],
    ['Al', 'zugang'], ['1GIGF Gruppe A', '1gigf.gruppe.a'], ['x'.repeat(40), 'x'.repeat(24)]]) {
    assert.equal(anmeldenameAusName(ein), aus, ein);
  }
  for (let i = 0; i < 200; i++) assert.match(zifferncode(), /^\d{8}$/);
});

// ------------------------------------------------------------------ Lizenzen anlegen und anmelden

test('Lizenz: anlegen (Anmeldename aus dem Namen, bei Gleichheit mit Zahl), Übersicht ohne Geheimnisse', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const a = await lizenz(u, s);
  assert.match(a.passwort, PASSWORT_FORM);
  assert.deepEqual(Object.keys(a.lizenz).sort(),
    ['anmeldungen', 'art', 'bis', 'erstellt', 'geaendert', 'id', 'kennung', 'name', 'notiz', 'software', 'zuletzt', 'zustand']);
  assert.deepEqual(a.lizenz.software, ['elektrotechnik'], 'ohne Angabe: Elektrotechnik');
  assert.equal(a.lizenz.kennung, 'marc.weber');
  assert.equal(a.lizenz.zustand, 'aktiv');
  assert.equal(a.lizenz.bis, Date.UTC(2027, 6, 15, 23, 59, 59, 999));
  assert.equal(a.lizenz.zuletzt, null);
  assert.equal(a.lizenz.anmeldungen, 0);
  assert.equal((await lizenz(u, s)).lizenz.kennung, 'marc.weber2');
  assert.equal((await lizenz(u, s)).lizenz.kennung, 'marc.weber3');
  const eigen = await lizenz(u, s, { name: 'Gruppe 2GIGF', art: 'schueler', kennung: '  2GIGF-Gruppe.A ', passwort: 'Mein Langes Passwort' });
  assert.equal(eigen.lizenz.kennung, '2gigf-gruppe.a');
  assert.equal(eigen.passwort, 'Mein Langes Passwort');
  const doppelt = await verwaltung(u, s, 'lizenz-neu', { name: 'Noch wer', art: 'schueler', kennung: '2GIGF-GRUPPE.A', bis: '2027-01-01' });
  assert.deepEqual([doppelt.status, doppelt.daten.fehler], [409, 'kennung_vergeben']);

  const ue = await verwaltung(u, s, 'uebersicht');
  assert.equal(ue.status, 200);
  assert.equal(ue.daten.lizenzen.length, 4);
  assert.deepEqual(ue.daten.apps, []);
  assert.ok(Array.isArray(ue.daten.einladungen), 'bisherige Felder bleiben');
  const text = JSON.stringify(ue.daten);
  for (const wort of ['salz', 'hash', '"pv"', a.passwort, 'Mein Langes']) assert.ok(!text.includes(wort), wort);
  // Im Speicher kein Klartext-Passwort
  assert.ok(!u.ablage.alsText().includes(a.passwort));
  assert.ok(!u.ablage.alsText().toLowerCase().includes('mein langes passwort'));
});

test('Lizenz: Anmeldung (Groß/Klein und Rand egal), Zeichen der Art "z", zuletzt und Zähler', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s, { name: 'Lea Muster', art: 'schueler' });
  const r = await anmelden(u, '  LEA.Muster ', `  ${passwort.toUpperCase()}  `);
  assert.equal(r.status, 200, JSON.stringify(r.daten));
  assert.deepEqual(Object.keys(r.daten).sort(), ['art', 'bis', 'name', 'zeichen']);
  assert.deepEqual([r.daten.name, r.daten.art, r.daten.bis], ['Lea Muster', 'schueler', l.bis]);
  const inhalt = JSON.parse(Buffer.from(r.daten.zeichen.split('.')[1], 'base64url').toString());
  assert.deepEqual([inhalt.a, inhalt.k, inhalt.pv], ['z', l.id, 1]);
  const p = await pruefen(u, r.daten.zeichen);
  assert.deepEqual([p.daten.gueltig, p.daten.art, p.daten.name, p.daten.bis], [true, 'schueler', 'Lea Muster', l.bis]);
  assert.ok(p.daten.zeichen.startsWith('z1.'));
  u.vor(60_000);
  await anmelden(u, 'lea.muster', passwort);
  const ue = (await verwaltung(u, s, 'uebersicht')).daten.lizenzen[0];
  assert.equal(ue.anmeldungen, 2);
  assert.equal(ue.zuletzt, u.jetzt);
  // Lehrer-Lizenz liefert art "lehrer"
  const t = await lizenz(u, s, { name: 'Kollege Test', art: 'lehrer' });
  assert.equal((await anmelden(u, t.lizenz.kennung, t.passwort)).daten.art, 'lehrer');
});

test('Lizenz: Zeichen gilt höchstens 400 Tage, auch wenn die Lizenz länger läuft', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s, { bis: '2031-01-01' });
  const r = await anmelden(u, l.kennung, passwort);
  assert.equal(r.daten.bis, u.jetzt + 400 * TAG);
  assert.equal((await verwaltung(u, s, 'lizenz-neu', { name: 'Zu Lang', art: 'lehrer', bis: '2040-01-01' })).daten.fehler, 'bis');
});

test('Lizenz: falsches Passwort und unbekannter Anmeldename → gleiche Antwort, Hash in beiden Fällen gerechnet', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l } = await lizenz(u, s);
  const echt = crypto.subtle.deriveBits.bind(crypto.subtle);
  let rechnungen = 0;
  crypto.subtle.deriveBits = async (...a) => { rechnungen++; return echt(...a); };
  try {
    const falsch = await anmelden(u, l.kennung, 'aaaa-bbbb-cccc');
    const unbekannt = await anmelden(u, 'gibt.es.nicht', 'aaaa-bbbb-cccc');
    const ungueltig = await anmelden(u, '<script>', 'aaaa-bbbb-cccc');
    for (const r of [falsch, unbekannt, ungueltig]) {
      assert.equal(r.status, 401);
      assert.deepEqual(r.daten, { fehler: 'anmeldung' });
    }
    assert.equal(rechnungen, 3, 'jede Anmeldung rechnet genau einen Hash');
  } finally {
    crypto.subtle.deriveBits = echt;
  }
});

test('Lizenz: Sperre nach 8 Fehlversuchen in 15 Minuten (auch für unbekannte Namen), danach wieder frei', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  for (let i = 0; i < 7; i++) assert.equal((await anmelden(u, l.kennung, 'falsch-falsch')).status, 401, `Versuch ${i + 1}`);
  // Ein richtiger Versuch vor der Grenze setzt den Zähler zurück
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 200);
  for (let i = 0; i < 7; i++) assert.equal((await anmelden(u, l.kennung, 'falsch-falsch')).status, 401);
  assert.equal((await anmelden(u, l.kennung.toUpperCase(), 'falsch-falsch')).status, 401, '8. Versuch (Groß/Klein egal)');
  const gesperrt = await anmelden(u, l.kennung, passwort);
  assert.deepEqual([gesperrt.status, gesperrt.daten.fehler], [429, 'zu_viele'], 'auch mit richtigem Passwort');
  assert.equal(gesperrt.kopf.get('retry-after'), '60');
  u.vor(14 * 60_000);
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 429);
  u.vor(61_000);
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 200);

  // Unbekannte Kennung wird genauso gesperrt (verrät nicht, ob es sie gibt)
  for (let i = 0; i < 8; i++) assert.equal((await anmelden(u, 'niemand', 'x')).status, 401);
  assert.equal((await anmelden(u, 'niemand', 'x')).status, 429);
  // Fehlversuche verteilt über mehr als 15 Minuten sperren nicht
  const v = umgebung();
  const s2 = await einrichten(v);
  const b = await lizenz(v, s2);
  for (let i = 0; i < 12; i++) { assert.equal((await anmelden(v, b.lizenz.kennung, 'falsch')).status, 401); v.vor(3 * 60_000); }
  // Die Fehlversuche stehen nicht in der Ablage
  assert.ok(!v.ablage.alsText().includes('falsch'));
});

test('Lizenz: Begrenzer 30 je Minute und IP', async () => {
  const u = umgebung({ LIMIT_LIZENZ: undefined });
  for (let i = 0; i < 30; i++) assert.equal((await anmelden(u, `name${i}`, 'x', '10.5.5.5')).status, 401);
  assert.equal((await anmelden(u, 'name99', 'x', '10.5.5.5')).status, 429);
  assert.equal((await anmelden(u, 'name98', 'x', '10.5.5.6')).status, 401, 'andere IP nicht betroffen');
  assert.ok(!u.ablage.alsText().includes('10.5.5.'));
});

test('Lizenz: neues Passwort → altes Zeichen und altes Passwort ungültig', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  const alt = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  const n = await verwaltung(u, s, 'lizenz-passwort', { lizenz: l.id });
  assert.equal(n.status, 200);
  assert.match(n.daten.passwort, PASSWORT_FORM);
  assert.notEqual(n.daten.passwort, passwort);
  assert.equal(n.daten.lizenz.id, l.id);
  assert.deepEqual((await pruefen(u, alt)).daten, { gueltig: false, grund: 'widerrufen' });
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 401);
  const neu = await anmelden(u, l.kennung, n.daten.passwort);
  assert.equal(neu.status, 200);
  assert.equal((await pruefen(u, neu.daten.zeichen)).daten.gueltig, true);
  // eigenes Passwort
  const eigen = await verwaltung(u, s, 'lizenz-passwort', { lizenz: l.id, passwort: 'Sommer im Labor 2027' });
  assert.equal(eigen.daten.passwort, 'Sommer im Labor 2027');
  assert.equal((await pruefen(u, neu.daten.zeichen)).daten.gueltig, false);
  assert.equal((await anmelden(u, l.kennung, 'sommer im labor 2027')).status, 200);
  for (const passwort of ['kurz', 'x'.repeat(65), 12345678, ['a'], { a: 1 }, 'acht\u0000zeichen']) {
    const r = await verwaltung(u, s, 'lizenz-passwort', { lizenz: l.id, passwort });
    assert.deepEqual([r.status, r.daten.fehler], [400, 'passwort'], JSON.stringify(passwort));
  }
  assert.equal((await verwaltung(u, s, 'lizenz-passwort', { lizenz: 'A'.repeat(22) })).status, 404);
});

test('Lizenz: gesperrt → 403 (nur mit richtigem Passwort), Zeichen widerrufen; entsperrt → wieder gültig', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  const z = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  const g = await verwaltung(u, s, 'lizenz-aendern', { lizenz: l.id, zustand: 'gesperrt' });
  assert.equal(g.daten.lizenz.zustand, 'gesperrt');
  assert.deepEqual((await anmelden(u, l.kennung, passwort)).daten, { fehler: 'gesperrt' });
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 403);
  assert.equal((await anmelden(u, l.kennung, 'falsch-falsch')).status, 401, 'falsches Passwort verrät die Sperre nicht');
  assert.deepEqual((await pruefen(u, z)).daten, { gueltig: false, grund: 'widerrufen' });
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: l.id, zustand: 'aktiv' });
  assert.equal((await pruefen(u, z)).daten.gueltig, true);
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 200);
});

test('Lizenz: abgelaufen → 410 und Zeichen abgelaufen; bleibt gespeichert (kein Löschen nach 30 Tagen); verlängern', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s, { bis: '2026-12-20' });
  const z = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  u.vor(8 * TAG);
  assert.deepEqual((await anmelden(u, l.kennung, passwort)).daten, { fehler: 'abgelaufen' });
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 410);
  assert.deepEqual((await pruefen(u, z)).daten, { gueltig: false, grund: 'abgelaufen' });
  u.vor(60 * TAG);
  await u.logik.wartung(true);
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.equal(ue.daten.lizenzen.length, 1, 'nicht von selbst gelöscht');
  assert.equal(ue.daten.lizenzen[0].zustand, 'abgelaufen');
  const v = await verwaltung(u, s, 'lizenz-aendern', { lizenz: l.id, bis: '2027-06-30' });
  assert.equal(v.daten.lizenz.zustand, 'aktiv');
  assert.equal((await anmelden(u, l.kennung, passwort)).status, 200);
  // Lizenz kürzer gemacht: noch gültiges Zeichen läuft mit der Lizenz ab
  const z2 = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  await verwaltung(u, s, 'lizenz-aendern', { lizenz: l.id, bis: new Date(u.jetzt + TAG).toISOString().slice(0, 10) });
  u.vor(2 * TAG);
  assert.equal((await pruefen(u, z2)).daten.gueltig, false);
});

test('Lizenz: ändern (Name, Art) wirkt beim nächsten Prüfen; Eingaben streng geprüft', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  const z = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  const r = await verwaltung(u, s, 'lizenz-aendern', { lizenz: l.id, name: 'Marc W.', art: 'schueler', kennung: 'anders' });
  assert.equal(r.status, 200);
  assert.deepEqual([r.daten.lizenz.name, r.daten.lizenz.art, r.daten.lizenz.kennung], ['Marc W.', 'schueler', 'marc.weber'], 'Anmeldename bleibt');
  const p = await pruefen(u, z);
  assert.deepEqual([p.daten.name, p.daten.art], ['Marc W.', 'schueler']);
  const schlecht = [
    [{ name: '<b>x</b>' }, 'name'], [{ name: 'x'.repeat(41) }, 'name'], [{ name: 'A' }, 'name'], [{ name: 5 }, 'name'],
    [{ art: 'gast' }, 'art'], [{ art: ['lehrer'] }, 'art'], [{ bis: '2026-12-01' }, 'bis'], [{ bis: '2027-02-30' }, 'bis'],
    [{ bis: 20270101 }, 'bis'], [{ zustand: 'abgelaufen' }, 'zustand'], [{ zustand: true }, 'zustand'],
  ];
  for (const [body, fehler] of schlecht) {
    const x = await verwaltung(u, s, 'lizenz-aendern', { lizenz: l.id, ...body });
    assert.deepEqual([x.status, x.daten.fehler], [400, fehler], JSON.stringify(body));
  }
  for (const id of ['A'.repeat(22), '../lizenz', { id: l.id }, null]) {
    assert.equal((await verwaltung(u, s, 'lizenz-aendern', { lizenz: id, name: 'Neu Name' })).status, 404, JSON.stringify(id));
  }
  assert.equal((await verwaltung(u, s, 'lizenz-neu', { name: 'x'.repeat(40), art: 'lehrer', bis: '2027-01-01' })).status, 200, '40 Zeichen erlaubt');
});

test('Lizenz: anlegen – Eingaben streng geprüft (Anmeldename mit Sonderzeichen, Typen, Längen)', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const gut = { name: 'Ana Test', art: 'schueler', bis: '2027-01-01' };
  const schlecht = [
    [{ name: '<img src=x onerror=alert(1)>' }, 'name'], [{ name: 'x'.repeat(41) }, 'name'], [{ name: undefined }, 'name'],
    [{ art: 'admin' }, 'art'], [{ art: undefined }, 'art'], [{ bis: 'morgen' }, 'bis'], [{ bis: '2026-12-12' }, 'bis'], [{ bis: undefined }, 'bis'],
    [{ kennung: 'ab' }, 'kennung'], [{ kennung: 'x'.repeat(25) }, 'kennung'], [{ kennung: 'marc weber' }, 'kennung'],
    [{ kennung: 'märc' }, 'kennung'], [{ kennung: 'a<b>c' }, 'kennung'], [{ kennung: 'lizenzname:x' }, 'kennung'],
    [{ kennung: 'a/b/c' }, 'kennung'], [{ kennung: 123456 }, 'kennung'], [{ kennung: 'x'.repeat(5000) }, 'kennung'],
    [{ passwort: 'kurz' }, 'passwort'], [{ passwort: 'p'.repeat(65) }, 'passwort'], [{ passwort: 123456789 }, 'passwort'],
  ];
  for (const [body, fehler] of schlecht) {
    const r = await verwaltung(u, s, 'lizenz-neu', { ...gut, ...body });
    assert.deepEqual([r.status, r.daten.fehler], [400, fehler], JSON.stringify(body).slice(0, 80));
  }
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.lizenzen.length, 0);
  assert.ok(!u.ablage.alsText().includes('<'));
});

test('Lizenz: höchstens 500 (voll, 409)', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  for (let i = 0; i < 500; i++) u.ablage.daten.set(`lizenz:${String(i).padStart(22, 'L')}`, { id: String(i).padStart(22, 'L'), name: `Platz ${i}`, art: 'schueler', kennung: `platz${i}`, bis: u.jetzt + TAG, zustand: 'aktiv', erstellt: 1, geaendert: 1, pv: 1 });
  const r = await verwaltung(u, s, 'lizenz-neu', { name: 'Zu Viel', art: 'schueler', bis: '2027-01-01' });
  assert.deepEqual([r.status, r.daten.fehler], [409, 'voll']);
});

test('Lizenz: löschen → Zeichen widerrufen, Anmeldung scheitert, Anmeldename wieder frei', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  const z = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  assert.deepEqual((await verwaltung(u, s, 'lizenz-loeschen', { lizenz: l.id })).daten, { ok: true });
  assert.deepEqual((await pruefen(u, z)).daten, { gueltig: false, grund: 'widerrufen' });
  assert.deepEqual((await anmelden(u, l.kennung, passwort)).daten, { fehler: 'anmeldung' });
  assert.equal((await verwaltung(u, s, 'lizenz-loeschen', { lizenz: l.id })).status, 404);
  assert.equal((await lizenz(u, s)).lizenz.kennung, 'marc.weber');
  assert.equal([...u.ablage.daten.keys()].filter((k) => k.startsWith('lizenz')).length, 2);
});

test('Lizenz: Anmeldung – falsche Typen und überlange Eingaben', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  for (const body of [{}, { kennung: l.kennung }, { passwort }, { kennung: 5, passwort }, { kennung: l.kennung, passwort: ['x'] },
    { kennung: { $ne: 1 }, passwort }, { kennung: l.kennung, passwort: null }, { kennung: 'k'.repeat(101), passwort },
    { kennung: l.kennung, passwort: 'p'.repeat(201) }]) {
    const r = await u.api('POST', '/api/lizenz/anmelden', { body });
    assert.deepEqual([r.status, r.daten.fehler], [400, 'eingabe'], JSON.stringify(body).slice(0, 60));
  }
  for (const kennung of ['marc.weber\u0000', 'marc.weber; drop', '../marc.weber', 'MARC.WEBER%00', 'lizenzname:marc.weber', '']) {
    assert.equal((await anmelden(u, kennung, passwort)).status, 401, kennung);
  }
  assert.equal((await u.api('POST', '/api/lizenz/anmelden', { body: JSON.stringify({ kennung: 'x', passwort: 'y'.repeat(17000) }) })).status, 413);
  assert.equal((await u.api('POST', '/api/lizenz/anmelden', { body: '{"kennung":' })).status, 400);
  const ohne = umgebung({ SIGNATUR: undefined });
  assert.equal((await anmelden(ohne, 'marc.weber', 'x')).status, 503);
});

// ------------------------------------------------------------------ Zeichen der Art "z"

test('Zeichen "z": gefälschte Art, fehlende Fassung, fremde Kennung, alte Fassung → abgelehnt', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const { lizenz: l, passwort } = await lizenz(u, s);
  const echt = (await anmelden(u, l.kennung, passwort)).daten.zeichen;
  const [vorsatz, inhalt, sig] = echt.split('.');
  const json = JSON.parse(Buffer.from(inhalt, 'base64url').toString());
  const neu = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  // ohne Geheimnis verändert → Form
  for (const o of [{ ...json, a: 'l' }, { ...json, a: 'g' }, { ...json, pv: 2 }, { ...json, bis: json.bis + TAG }, { ...json, k: 'B'.repeat(22) }]) {
    assert.deepEqual((await pruefen(u, `${vorsatz}.${neu(o)}.${sig}`)).daten, { gueltig: false, grund: 'form' }, JSON.stringify(o));
  }
  // richtig signiert, aber unbekannte Art oder ohne Fassung → Form; falsche Fassung oder fremde Kennung → widerrufen
  const signiert = (o) => zeichenAusstellen(SIGNATUR, o);
  const bis = u.jetzt + TAG;
  assert.equal((await pruefen(u, await signiert({ a: 'x', k: l.id, bis, ab: u.jetzt }))).daten.grund, 'form');
  assert.equal((await pruefen(u, await signiert({ a: 'z', k: l.id, bis, ab: u.jetzt }))).daten.grund, 'form');
  assert.equal((await pruefen(u, await signiert({ a: 'z', k: l.id, pv: '1', bis, ab: u.jetzt }))).daten.grund, 'form');
  assert.equal((await pruefen(u, await signiert({ a: 'z', k: l.id, pv: 0, bis, ab: u.jetzt }))).daten.grund, 'form');
  assert.equal((await pruefen(u, await signiert({ a: 'z', k: l.id, pv: 2, bis, ab: u.jetzt }))).daten.grund, 'widerrufen');
  assert.equal((await pruefen(u, await signiert({ a: 'z', k: '../konto', pv: 1, bis, ab: u.jetzt }))).daten.grund, 'widerrufen');
  // Lizenz-Kennung als Gast oder Lehrer ausgegeben → kein Zutritt
  assert.equal((await pruefen(u, await signiert({ a: 'l', k: l.id, bis, ab: u.jetzt }))).daten.gueltig, false);
  assert.equal((await pruefen(u, await signiert({ a: 'g', k: l.id, e: 'x', bis, ab: u.jetzt }))).daten.gueltig, false);
  assert.equal((await pruefen(u, echt)).daten.gueltig, true, 'echtes Zeichen weiter gültig');
});

// ------------------------------------------------------------------ iPhone-App koppeln

test('Koppeln: Code nur mit Web-Sitzung, 8 Ziffern, einmalig, 10 Minuten; App-Schlüssel verwaltet ohne Origin', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const c = await verwaltung(u, s, 'app-code');
  assert.equal(c.status, 200);
  assert.match(c.daten.code, /^\d{8}$/);
  assert.equal(c.daten.bis, u.jetzt + 10 * 60_000);
  assert.ok(!u.ablage.alsText().includes(c.daten.code), 'Code nur als Hash gespeichert');

  const k = await koppeln(u, c.daten.code, 'iPhone von Tom');
  assert.equal(k.status, 200, JSON.stringify(k.daten));
  assert.deepEqual(Object.keys(k.daten).sort(), ['app', 'konto', 'schluessel']);
  assert.match(k.daten.app, /^[A-Za-z0-9_-]{22}$/);
  assert.match(k.daten.schluessel, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(k.kopf.get('access-control-allow-origin'), null, 'ohne Origin keine CORS-Köpfe');
  assert.ok(!u.ablage.alsText().includes(k.daten.schluessel), 'Schlüssel nur als Hash gespeichert');
  // einmalig
  assert.deepEqual((await koppeln(u, c.daten.code)).daten, { fehler: 'code' });
  assert.equal((await koppeln(u, c.daten.code)).status, 403);

  // App-Schlüssel als Bearer, ohne Origin (wie die App)
  const app = k.daten.schluessel;
  const ue = await verwaltung(u, app, 'uebersicht', {}, null);
  assert.equal(ue.status, 200);
  assert.equal(ue.daten.apps.length, 1);
  assert.deepEqual(Object.keys(ue.daten.apps[0]).sort(), ['erstellt', 'geraet', 'id', 'zuletzt']);
  assert.equal(ue.daten.apps[0].geraet, 'iPhone von Tom');
  // App darf alles verwalten (Lizenzen, Einladungen, Gäste) …
  const l = await verwaltung(u, app, 'lizenz-neu', { name: 'Aus der App', art: 'schueler', bis: '2027-03-01' }, null);
  assert.equal(l.status, 200);
  assert.equal((await verwaltung(u, app, 'einladung-neu', { bezeichnung: '1GIGF', bis: '2027-02-01' }, null)).status, 200);
  // … aber keinen neuen Koppel-Code holen
  const kein = await verwaltung(u, app, 'app-code', {}, null);
  assert.deepEqual([kein.status, kein.daten.fehler], [403, 'nur_sitzung']);
  // App-Schlüssel ist keine Sitzung: kein weiterer Passkey, kein Abmelden über /api/abmelden
  assert.equal((await u.api('POST', '/api/passkey/registrieren/optionen', { body: {}, token: app })).status, 403);
  assert.equal((await u.api('POST', '/api/abmelden', { body: {}, token: app })).status, 401);
  // App mit Origin aus der Liste geht auch, fremder Origin nicht
  assert.equal((await verwaltung(u, app, 'uebersicht', {}, URSPRUNG)).status, 200);
  assert.equal((await verwaltung(u, app, 'uebersicht', {}, 'https://boese.example')).status, 403);
  assert.equal((await koppeln(u, '12345678', 'iPhone', 'https://boese.example')).status, 403);

  // Befristet: 10 Minuten
  const c2 = await verwaltung(u, s, 'app-code');
  u.vor(10 * 60_000 + 1);
  assert.equal((await koppeln(u, c2.daten.code)).status, 403);
  // abgelaufene Codes räumt die Wartung weg
  const c3 = await verwaltung(u, s, 'app-code');
  assert.equal([...u.ablage.daten.keys()].filter((x) => x.startsWith('koppeln:')).length, 1, 'neuer Code ersetzt alte');
  u.vor(11 * 60_000);
  await u.logik.wartung(true);
  assert.equal([...u.ablage.daten.keys()].filter((x) => x.startsWith('koppeln:')).length, 0);
  assert.equal((await koppeln(u, c3.daten.code)).status, 403);
});

test('Koppeln: neuer Code macht den alten ungültig; Schreibweisen mit Leerzeichen; Gerätename geprüft; höchstens 5 Apps', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const alt = (await verwaltung(u, s, 'app-code')).daten.code;
  const neu = (await verwaltung(u, s, 'app-code')).daten.code;
  if (alt !== neu) assert.equal((await koppeln(u, alt)).status, 403);
  for (const geraet of ['', '   ', '<b>iPhone</b>', 'x'.repeat(41), 42, null, ['iPhone']]) {
    const r = await koppeln(u, neu, geraet);
    assert.deepEqual([r.status, r.daten.fehler], [400, 'eingabe'], JSON.stringify(geraet));
  }
  // Code wurde durch falsche Gerätenamen nicht verbraucht; Leerzeichen und Bindestriche im Code sind erlaubt
  assert.equal((await koppeln(u, `${neu.slice(0, 4)} ${neu.slice(4)}`, 'Tom’s iPhone')).status, 200);
  for (const code of [12345678, '1234567', '123456789', 'abcdefgh', '1234567x', '', null, '1'.repeat(50)]) {
    assert.equal((await koppeln(u, code)).status, 403, JSON.stringify(code));
  }
  for (let i = 2; i <= 5; i++) await appKoppeln(u, s, `iPhone ${i}`);
  const c = (await verwaltung(u, s, 'app-code')).daten.code;
  const voll = await koppeln(u, c, 'iPhone 6');
  assert.deepEqual([voll.status, voll.daten.fehler], [409, 'voll']);
  assert.equal((await verwaltung(u, s, 'uebersicht')).daten.apps.length, 5);
});

test('Koppeln: entkoppeln → Schlüssel ungültig; zuletzt gepflegt; ohne Konto ungültig', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const app = await appKoppeln(u, s, 'iPhone A');
  const zweit = await appKoppeln(u, s, 'iPhone B');
  const appA = async () => (await verwaltung(u, s, 'uebersicht')).daten.apps.find((x) => x.geraet === 'iPhone A');
  const erstellt = (await appA()).erstellt;
  u.vor(5 * 60_000);
  assert.equal((await verwaltung(u, app, 'uebersicht', {}, null)).status, 200);
  const a = await appA();
  assert.equal(a.zuletzt, u.jetzt);
  assert.equal(a.erstellt, erstellt);
  // entkoppeln (aus der Freigabeseite)
  assert.deepEqual((await verwaltung(u, s, 'app-entkoppeln', { app: a.id })).daten, { ok: true });
  assert.equal((await verwaltung(u, app, 'uebersicht', {}, null)).status, 401);
  assert.equal((await verwaltung(u, zweit, 'uebersicht', {}, null)).status, 200, 'anderes Gerät bleibt gekoppelt');
  assert.equal((await verwaltung(u, s, 'app-entkoppeln', { app: a.id })).status, 404);
  // Die App kann sich mit ihrer eigenen Kennung (aus der Koppel-Antwort) selbst entkoppeln
  const c = await verwaltung(u, s, 'app-code');
  const k = (await koppeln(u, c.daten.code, 'iPhone C')).daten;
  assert.deepEqual((await verwaltung(u, k.schluessel, 'app-entkoppeln', { app: k.app }, null)).daten, { ok: true });
  assert.equal((await verwaltung(u, k.schluessel, 'uebersicht', {}, null)).status, 401);
  for (const x of [undefined, 'A'.repeat(22), 5, '../app']) assert.equal((await verwaltung(u, s, 'app-entkoppeln', { app: x })).status, 404);
  // Konto weg → App-Schlüssel wirkungslos
  for (const k of [...u.ablage.daten.keys()]) if (k.startsWith('konto:')) u.ablage.daten.delete(k);
  assert.equal((await verwaltung(u, zweit, 'uebersicht', {}, null)).status, 401);
});

// ------------------------------------------------------------------ Ursprung, Anmeldung, Rückwärtsverträglichkeit

test('Ohne Origin nur /api/app/koppeln und /api/verwaltung/*; alles andere weiter 403', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const pfade = ['/api/lizenz/anmelden', '/api/zeichen/pruefen', '/api/gast/anfrage', '/api/gast/status',
    '/api/passkey/anmelden/optionen', '/api/passkey/registrieren/optionen', '/api/passkey/anmelden', '/api/abmelden', '/api/gibtsnicht'];
  for (const pfad of pfade) {
    const r = await u.api('POST', pfad, { body: {}, ursprung: null, token: s });
    assert.deepEqual([r.status, r.daten.fehler], [403, 'ursprung'], pfad);
    assert.equal(r.kopf.get('access-control-allow-origin'), null);
  }
  // Leerer oder „null“-Origin zählt als vorhanden und fremd
  assert.equal((await verwaltung(u, s, 'uebersicht', {}, 'null')).status, 403);
  // Verwaltung ohne Origin braucht trotzdem einen gültigen Bearer
  assert.equal((await verwaltung(u, undefined, 'uebersicht', {}, null)).status, 401);
  assert.equal((await verwaltung(u, 'A'.repeat(43), 'uebersicht', {}, null)).status, 401);
  assert.equal((await verwaltung(u, s, 'uebersicht', {}, null)).status, 200);
  // Status ohne Origin weiter erlaubt; OPTIONS ohne Origin nicht
  assert.equal((await u.api('GET', '/api/status', { ursprung: null })).daten.version, '1.3.0');
  assert.notEqual((await u.api('OPTIONS', '/api/app/koppeln', { ursprung: null })).status, 204);
});

test('Verwaltungsaufrufe der Lizenzen und Apps ohne (gültigen) Bearer abgelehnt', async () => {
  const u = umgebung();
  await einrichten(u);
  for (const aktion of ['app-code', 'app-entkoppeln', 'lizenz-neu', 'lizenz-aendern', 'lizenz-passwort', 'lizenz-loeschen']) {
    for (const token of [undefined, 'A'.repeat(43), '1'.repeat(43)]) {
      for (const ursprung of [URSPRUNG, null]) {
        assert.equal((await verwaltung(u, token, aktion, {}, ursprung)).status, 401, `${aktion} ${ursprung}`);
      }
    }
  }
  assert.equal((await u.api('POST', '/api/app/koppeln', { body: [1], ursprung: null })).status, 400);
});

test('Rückwärtsverträglich: Bestand ohne Lizenzfelder, alte Zeichen von Gast und Lehrer weiter gültig', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  // Zeichen in der Form von Fassung 1.0.0 (ohne neue Felder)
  const konto = [...u.ablage.daten.keys()].find((k) => k.startsWith('konto:')).slice(6);
  const lehrer = await zeichenAusstellen(SIGNATUR, { a: 'l', k: konto, bis: u.jetzt + TAG, ab: u.jetzt });
  assert.equal((await pruefen(u, lehrer)).daten.art, 'lehrer');
  const e = (await verwaltung(u, s, 'einladung-neu', { bezeichnung: '1GIGF', bis: '2027-02-01' })).daten.einladung;
  const a = await u.api('POST', '/api/gast/anfrage', { body: { einladung: e.code, name: 'Lea', geraet: 'G'.repeat(22) } });
  await verwaltung(u, s, 'gast-setzen', { gast: a.daten.gast, zustand: 'frei' });
  const g = await u.api('POST', '/api/gast/status', { body: { gast: a.daten.gast, schluessel: a.daten.schluessel } });
  const p = await pruefen(u, g.daten.zeichen);
  assert.deepEqual([p.daten.gueltig, p.daten.art], [true, 'gast']);
  const ue = await verwaltung(u, s, 'uebersicht');
  assert.deepEqual(Object.keys(ue.daten).sort(), ['antraege', 'apps', 'einladungen', 'jetzt', 'lizenzen', 'offen', 'schuljahresende']);
});

test('Koppeln: nach 20 falschen Codes verfällt der gültige Code (Raten lohnt nicht)', async () => {
  const u = umgebung();
  const s = await einrichten(u);
  const c = await verwaltung(u, s, 'app-code');
  const falsch = c.daten.code === '00000000' ? '11111111' : '00000000';
  for (let i = 0; i < 19; i++) assert.equal((await koppeln(u, falsch)).status, 403);
  // noch gültig: ein neuer Code aus demselben Stand lässt sich einlösen
  const u2 = umgebung(); const s2 = await einrichten(u2); const c2 = await verwaltung(u2, s2, 'app-code');
  for (let i = 0; i < 19; i++) await koppeln(u2, falsch === c2.daten.code ? '22222222' : falsch);
  assert.equal((await koppeln(u2, c2.daten.code)).status, 200, 'nach 19 Fehlern noch gültig');
  // der 20. Fehler lässt den Code verfallen
  assert.equal((await koppeln(u, falsch)).status, 403);
  assert.equal((await koppeln(u, c.daten.code)).status, 403, 'Code verfallen');
  const neu = await verwaltung(u, s, 'app-code');
  assert.equal((await koppeln(u, neu.daten.code)).status, 200, 'neuer Code gilt');
});
