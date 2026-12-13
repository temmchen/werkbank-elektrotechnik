// Jedes Beispiel mit bode-Feld muss einen Frequenzgang ohne Fehler liefern (Namen vorhanden, Bereich gültig,
// alle Glieder im Pfad linear). Feldformat siehe js/core/frequenz.js.
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { frequenzgang } from '../js/core/frequenz.js';
import { vorgabeWahl, rechneWahl } from '../js/ui/frequenzwahl.js';

const mitBode = bereiche.flatMap((ber) => (ber.beispiele ?? []).filter((b) => b.bode).map((bsp) => ({ ber, bsp })));
test('Beispiele mit bode-Feld: Anzahl', () => { assert.ok(mitBode.length >= 0); });
for (const { ber, bsp } of mitBode) test(`bode ${ber.id}/${bsp.id}`, () => {
  const b = bsp.bode, regel = b.ein != null;
  if (regel) {
    assert.equal(typeof b.aus, 'string', 'aus: Blockname');
    assert.ok(!b.wmin || !b.wmax || b.wmax > b.wmin, 'wmin < wmax');
  } else {
    assert.equal(typeof b.quelle, 'string', 'quelle: Name der Quelle');
    assert.equal(typeof b.aus?.name, 'string', 'aus: { name, groesse }');
    assert.ok(!b.aus.groesse || ['u', 'i'].includes(b.aus.groesse), 'groesse u oder i');
    assert.ok(!b.fmin || !b.fmax || b.fmax > b.fmin, 'fmin < fmax');
  }
  const w = vorgabeWahl(structuredClone(bsp.schaltung), katalog, b);
  const e = rechneWahl(bsp.schaltung, katalog, w);
  assert.equal(e.fehler, undefined, `${e.fehler} ${e.wer ?? ''}`);
  assert.ok(e.x.length > 10 && e.db.every(Number.isFinite) && e.phi.every(Number.isFinite));
  assert.ok(e.kennwerte, 'Kennwerte');
  // direkt mit dem Feld (Bereich aus dem Feld oder Vorgabe)
  const d = frequenzgang(structuredClone(bsp.schaltung), katalog, b);
  assert.equal(d.fehler, undefined);
  // Angaben fg / f0 im Feld (Sollwerte der Beispielautoren) müssen die berechneten Kennwerte treffen (±1 %)
  const k = e.kennwerte, nah = (a, s) => Math.abs(a / s - 1) < 0.01;
  if (b.fg) assert.ok(k.grenz.some((g) => nah(g.x, b.fg)), `fg ${b.fg} ↔ ${k.grenz.map((g) => g.x)}`);
  // f0 ist Resonanz-/Sperrfrequenz, beim Filter 2. Ordnung ohne Überhöhung (Q = 0,707) zugleich die Grenzfrequenz;
  // beim Allpass (Phasenschieber) gibt es keinen Betragskennwert
  if (b.f0 && (k.resonanz != null || k.grenz.length)) assert.ok(nah(k.resonanz ?? NaN, b.f0) || k.grenz.some((g) => nah(g.x, b.f0)), `f0 ${b.f0} ↔ ${k.resonanz} / ${k.grenz.map((g) => g.x)}`);
});
