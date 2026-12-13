// Bereich f3: neue Schaltvorgänge 0.11 und Bauteil „Spule mit Anfangsstrom“ (f3.L0)
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';

const f3 = bereiche.find((b) => b.id === 'f3');
test('f3: neue Schaltungen vollständig (Thema, Stufe, Stichworte, DE/FR, Oszi, Steckbrief)', () => {
  for (const id of ['l-aus-freilaufdiode', 'l-anfangsstrom', 'rc-teiler-laden', 'c-umpolen', 'rc-rechteck-tau']) {
    const b = f3.beispiele.find((x) => x.id === id); assert.ok(b, id);
    assert.ok(b.thema?.fr && [1, 2, 3].includes(b.stufe) && b.stichworte.length >= 4 && b.oszi?.length, id);
    for (const f of ['titel', 'text', 'frage']) assert.ok(b[f]?.de && b[f]?.fr && b[f].de !== b[f].fr, id + ': ' + f);
    assert.ok(f3.steckbriefe[b.steckbrief]?.de, id);
  }
  for (const k of ['f3.freilaufdiode', 'f3.anfangsstrom', 'f3.ersatzquelle']) assert.ok(f3.steckbriefe[k].fr?.formel, k);
});

test('f3: Spule mit Anfangsstrom klingt mit τ = L/R ab (i = i_0 · e^{−t/τ})', () => {
  const b = f3.beispiele.find((x) => x.id === 'l-anfangsstrom'), s = structuredClone(b.schaltung);
  const l = s.bauteile.find((x) => x.name === 'L1'); l.p.i0 = 0.2;                      // 0,2 A, τ = 1 H/100 Ω = 10 ms
  const sim = new Simulation(s, katalog, b.sim);
  sim.weiter(0.0001); assert.ok(Math.abs(sim.wert(l.id).i - 0.2 * Math.exp(-0.01)) < 1e-3);
  sim.weiter(0.0199); assert.ok(Math.abs(sim.wert(l.id).i - 0.2 * Math.exp(-2)) < 5e-4);
  assert.ok(katalog['f3.L0'].param.some((p) => p.id === 'i0'));
});
