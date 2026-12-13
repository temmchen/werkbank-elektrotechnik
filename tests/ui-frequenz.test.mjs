// Oberfläche von Bode-Diagramm und Ortskurve ohne DOM: Vorgabe-Auswahl, Kennwerttexte (DE/FR), Ablesewerte,
// Bibliotheksfilter „Bode“, Export-Bausteine.
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { kandidaten, vorgabeWahl, wahlPasst, rechneWahl, kennwertZeilen, fehlerText, wertBei, fnName } from '../js/ui/frequenzwahl.js';
import { TEXTE, setzeSprache } from '../js/ui/texte.js';
import { eintraege, filtere } from '../js/ui/bibliothek-logik.js';
import { DIAGRAMME, zusaetze, EXPORT_VORGABE, diagrammPxMm } from '../js/ui/blatt.js';
import { pinLage } from '../js/core/schaltung.js';

// wie in frequenz.test.mjs: Bauteile mit Drähten zu Sammelpunkten je Knoten
function netzSchaltung(teile) {
  const s = { format: 'wbe', version: 1, titel: 'Test', bauteile: [], draehte: [] }, hub = new Map();
  const punkt = (n) => { if (!hub.has(n)) { const i = hub.size + 1; hub.set(n, [-6000 - i * 140, 9000 + i * i * 180]); } return hub.get(n); };
  [...teile, { typ: 'Masse', name: 'GND', knoten: { a: '0' } }].forEach((t, i) => {
    const b = { id: 'b' + i, typ: t.typ, name: t.name, x: i * 400, y: (i % 3) * 60, dreh: 0, p: { ...(t.p ?? {}) }, z: {} };
    s.bauteile.push(b);
    for (const pin of pinLage(b, katalog[t.typ])) if (t.knoten[pin.id] != null) s.draehte.push({ id: 'd' + s.draehte.length, punkte: [[pin.x, pin.y], punkt(t.knoten[pin.id])] });
  });
  return s;
}

const rc = () => netzSchaltung([
  { typ: 'UW', name: 'G1', knoten: { a: '1', b: '0' } },
  { typ: 'R', name: 'R1', p: { R: 1000 }, knoten: { a: '1', b: '2' } },
  { typ: 'C', name: 'C1', p: { C: 100e-9 }, knoten: { a: '2', b: '0' } },
]);

test('ui-frequenz: Vorgabe für eine selbst gebaute Schaltung (Quelle, letztes Bauteil, Dekaden-Bereich)', () => {
  const s = rc(), k = kandidaten(s, katalog);
  assert.equal(k.art, 'netz'); assert.deepEqual(k.ein, ['G1']); assert.ok(k.aus.includes('C1') && k.aus.includes('R1'));
  const w = vorgabeWahl(s, katalog);
  assert.equal(w.quelle, 'G1'); assert.deepEqual(w.aus, { name: 'C1', groesse: 'u' });
  assert.ok(w.fmin <= 15.9 && w.fmax >= 159155);
  assert.ok(wahlPasst(s, katalog, w));
  assert.ok(!wahlPasst(s, katalog, { ...w, quelle: 'G7' }));
  // bode-Feld eines Beispiels hat Vorrang, fehlender Bereich wird ergänzt, groesse u als Vorgabe
  const b = vorgabeWahl(s, katalog, { quelle: 'G1', aus: { name: 'R1' } });
  assert.equal(b.aus.groesse, 'u'); assert.ok(b.fmin > 0 && b.fmax > b.fmin);
});

test('ui-frequenz: Kennwerte als Text in DE und FR, Ablesewerte', () => {
  const s = rc(), e = rechneWahl(s, katalog, vorgabeWahl(s, katalog));
  setzeSprache('de');
  let { zeilen } = kennwertZeilen(e, 'de');
  const fg = zeilen.find(([a]) => a.startsWith('Grenzfrequenz'));
  assert.ok(fg, JSON.stringify(zeilen)); assert.match(fg[1], /^1,59 kHz \(−?-?45,0 ?°\)$/);
  assert.ok(zeilen.some(([a, v]) => a === 'Steigung oben' && v === '-20 dB/Dek'), JSON.stringify(zeilen));
  setzeSprache('fr');
  ({ zeilen } = kennwertZeilen(e, 'fr'));
  assert.ok(zeilen.some(([a]) => a.startsWith('Fréquence de coupure')));
  setzeSprache('de');
  const c = wertBei(e, 1591.55);
  assert.ok(Math.abs(c.db + 3.0103) < 0.01 && Math.abs(c.phi + 45) < 0.05);
  assert.ok(Math.abs(Math.hypot(c.re, c.im) - 10 ** (c.db / 20)) < 1e-9);
  assert.equal(fnName(e), 'H');
  // Fehlermeldungen haben Texte
  assert.match(fehlerText({ fehler: 'nichtlinear', wer: ['N1'] }), /lineare Glieder.*N1/);
  assert.match(fehlerText({ fehler: 'quatsch' }), /Rechenfehler/);
  for (const k of ['bode', 'ortskurve', 'betrag', 'phase', 'grenzfrequenz', 'phasenreserve', 'amplitudenreserve']) assert.ok(TEXTE.de[k] && TEXTE.fr[k], k);
  assert.equal(TEXTE.de.bode, 'Bode-Diagramm'); assert.equal(TEXTE.fr.bode, 'Diagramme de Bode');
  assert.equal(TEXTE.fr.ortskurve, 'Lieu de Nyquist'); assert.equal(TEXTE.fr.amplitudenreserve, 'Marge de gain');
});

test('ui-frequenz: Regelkreis-Beispiele – offener Kreis mit Phasenreserve in der Tabelle', () => {
  const f10 = bereiche.find((b) => b.id === 'f10');
  const bsp = f10.beispiele.find((b) => b.bode?.offen);
  if (!bsp) return;
  const e = rechneWahl(bsp.schaltung, katalog, vorgabeWahl(structuredClone(bsp.schaltung), katalog, bsp.bode));
  assert.equal(e.fehler, undefined);
  assert.equal(fnName(e), 'G_0');
  const { zeilen } = kennwertZeilen(e, 'de');
  assert.ok(zeilen.some(([a]) => a.startsWith('Phasenreserve') || a.startsWith('Amplitudenreserve')), JSON.stringify(zeilen));
});

test('ui-frequenz: Bibliothek – Filter und Suchwort „Bode“', () => {
  const alle = eintraege(bereiche, katalog, 'de'), mit = filtere(alle, { nurBode: true });
  assert.equal(mit.length, alle.filter((e) => e.bsp.bode).length);
  assert.ok(mit.every((e) => e.bode));
  const such = new Set(filtere(alle, { frage: 'bode' }).map((e) => e.schluessel));
  assert.ok(mit.every((e) => such.has(e.schluessel)));
});

test('ui-frequenz: Export kennt Bode-Diagramm und Ortskurve', () => {
  assert.ok(DIAGRAMME.includes('bode') && DIAGRAMME.includes('ortskurve'));
  assert.equal(EXPORT_VORGABE.bode, true); assert.equal(EXPORT_VORGABE.ortskurve, true);
  const ex = zusaetze({ diagramme: ['bode', 'ortskurve'] }, { ...EXPORT_VORGABE });
  assert.deepEqual(ex.map((x) => x.id), ['bode', 'ortskurve']);
  assert.ok(ex[0].hoehe(180) > ex[1].hoehe(180) * 0.9 && ex[0].hoehe(180) <= 105);
  assert.ok(diagrammPxMm('bode', 180) <= 0.25);
});
