// Bereich f2: neue Bibliotheksschaltungen 0.11 (Ersatzstromquelle, Querstromfaktor, R_i messen, Temperatur)
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche } from '../js/bereiche/index.js';

const f2 = bereiche.find((b) => b.id === 'f2');
test('f2: neue Schaltungen vollständig (Thema, Stufe, Stichworte, DE/FR, Steckbrief mit fr)', () => {
  for (const id of ['ersatzstromquelle', 'teiler-querstrom', 'innenwiderstand-messen', 'temperatur-widerstand']) {
    const b = f2.beispiele.find((x) => x.id === id); assert.ok(b, id);
    assert.ok(b.thema?.fr && [1, 2, 3].includes(b.stufe) && b.stichworte.length >= 4, id);
    for (const f of ['titel', 'text', 'frage']) assert.ok(b[f]?.de && b[f]?.fr && b[f].de !== b[f].fr, id + ': ' + f);
    assert.ok(f2.steckbriefe[b.steckbrief]?.de, id);
  }
  for (const k of ['f2.ersatzstromquelle', 'f2.temperatur']) for (const f of ['titel', 'was', 'formel', 'verhalten', 'einsatz', 'fehler']) assert.ok(f2.steckbriefe[k].fr[f], k + '.fr.' + f);
});
