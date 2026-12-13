// Bereich f6: neue Transformatorbeispiele 0.11 (Wirkungsgrad-Maximum, Dy5 mit einphasiger Last)
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';

const f6 = bereiche.find((b) => b.id === 'f6');
test('f6: neue Beispiele mit Zeigerbild und Bibliotheksfeldern', () => {
  for (const id of ['wirkungsgrad-maximum', 'dy5-einphasig']) {
    const b = f6.beispiele.find((x) => x.id === id); assert.ok(b, id);
    assert.ok(b.zeiger?.length && b.thema?.fr && b.stichworte.length >= 4 && b.steckbrief, id);
    for (const f of ['titel', 'text', 'frage']) assert.ok(b[f]?.de && b[f]?.fr && b[f].de !== b[f].fr, id + ': ' + f);
  }
});

test('f6: Wirkungsgrad-Maximum – Kupferverluste ≈ Eisenverluste, η größer als bei Teillast und Volllast', () => {
  const eta = (id) => { const b = f6.beispiele.find((x) => x.id === id), s = structuredClone(b.schaltung), sim = new Simulation(s, katalog, b.sim ?? {});
    sim.weiter(sim.fenster); const w = (n) => sim.wert(s.bauteile.find((x) => x.name === n).id); return w('R1').p / w('T1').p; };
  const em = eta('wirkungsgrad-maximum');
  assert.ok(em > eta('wirkungsgrad-teillast') && em > eta('real-last'), 'Maximum');
  assert.ok(Math.abs(em - 66.95 / 74.95) < 0.005);
});
