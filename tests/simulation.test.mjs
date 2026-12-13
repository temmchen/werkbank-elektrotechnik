import test from 'node:test'; import assert from 'node:assert/strict';
import { Simulation } from '../js/core/simulation.js';
import { fmt, lies } from '../js/core/einheit.js';
const nah = (a, b, rel = 1e-3) => assert.ok(Math.abs(a - b) <= Math.max(1e-9, rel * Math.abs(b)), `${a} ≠ ${b}`);
const zwei = [{ id: 'a', x: 0, y: -20 }, { id: 'b', x: 0, y: 20 }];
const kat = {
  Q: { pins: zwei, quelle: true, param: [{ id: 'U', std: 24 }], netz: (b, k) => [{ art: 'U', a: k('a'), b: k('b'), U: b.p.U, form: b.p.form, f: b.p.f }] },
  R: { pins: zwei, param: [{ id: 'R', std: 100 }], netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: b.p.R }] },
  C: { pins: zwei, param: [{ id: 'C', std: 1e-6 }], netz: (b, k) => [{ art: 'C', a: k('a'), b: k('b'), C: b.p.C }] },
  TS: { pins: zwei, bedien: 'taster', takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !!b.z.betaetigt }] },
  TO: { pins: zwei, bedien: 'taster', netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !b.z.betaetigt }] },
  KS: { pins: zwei, schalt: { art: 'kontakt' }, netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !!b.z.betaetigt }] },
  SP: { pins: zwei, schalt: { art: 'spule' }, takt: (b) => (b.z.an ? 1 : 0), param: [{ id: 'Un', std: 24 }], netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: 200 }] },
  UND: { pins: [{ id: 'a', x: -20, y: -10 }, { id: 'b', x: -20, y: 10 }, { id: 'y', x: 20, y: 0 }], digital: { ein: ['a', 'b'], aus: ['y'], schritt: (e) => ({ y: e.a & e.b }) } },
  EIN: { pins: [{ id: 'y', x: 20, y: 0 }], bedien: 'schalter', digital: { ein: [], aus: ['y'], schritt: (e, z, b) => ({ y: b.z.betaetigt ? 1 : 0 }) } },
  SPR: { pins: [{ id: 'y', x: 20, y: 0 }], signal: { ein: [], aus: ['y'], direkt: true, y: () => [1] } },
  PT1: { pins: [{ id: 'e', x: -20, y: 0 }, { id: 'y', x: 20, y: 0 }], param: [{ id: 'K', std: 2 }, { id: 'T', std: 0.5 }],
    signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ x: 0 }), y: (e, z, p) => [p.K * z.x], nach: (e, z, p, dt) => { const a = Math.exp(-dt / p.T); z.x = a * z.x + (1 - a) * e[0]; } } },
};
const B = (id, typ, x, y, name, p = {}) => ({ id, typ, x, y, dreh: 0, name, p });
const D = (...punkte) => ({ id: 'd' + Math.random(), punkte });
test('Selbsthaltung mit Ein- und Aus-Taster', () => {
  // Pfad 1: Q+ (0,0) – S0 Öffner – S1 Schließer ∥ K1-Kontakt – Spule K1 – Q−
  const s = { format: 'wbe', bauteile: [B('q', 'Q', 0, 100, 'G1'), B('s0', 'TO', 100, 20, 'S0'), B('s1', 'TS', 100, 80, 'S1'), B('k', 'KS', 160, 80, 'K1'), B('sp', 'SP', 100, 160, 'K1')],
    draehte: [D([0, 80], [0, 0], [100, 0]), D([100, 40], [100, 60]), D([100, 50], [160, 50], [160, 60]), D([100, 100], [100, 140]), D([160, 100], [160, 120], [100, 120]), D([100, 180], [100, 200], [0, 200], [0, 120])] };
  const sim = new Simulation(s, kat);
  assert.equal(sim.modus, 'gleich'); sim.weiter(0.1); assert.equal(s.bauteile[4].z.an, false);
  sim.bedienen('s1', 'druck'); sim.weiter(0.1); assert.equal(s.bauteile[4].z.an, true);
  sim.bedienen('s1', 'los'); sim.weiter(0.1); assert.equal(s.bauteile[4].z.an, true, 'hält sich');
  nah(sim.wert('sp').i, 24 / 200, 1e-3);
  sim.bedienen('s0', 'druck'); sim.weiter(0.1); assert.equal(s.bauteile[4].z.an, false);
  sim.bedienen('s0', 'los'); sim.weiter(0.1); assert.equal(s.bauteile[4].z.an, false);
  const sp = sim.schreiber.spuren().find((x) => x.id === 'sp'); assert.deepEqual(sp.punkte.map((p) => p[1]), [0, 1, 0]);
});
test('RC im Zeitverlauf über die Ablaufsteuerung', () => {
  const s = { format: 'wbe', bauteile: [B('q', 'Q', 0, 100, 'G1', { U: 10 }), B('r', 'R', 100, 20, 'R1', { R: 1000 }), B('c', 'C', 100, 80, 'C1', { C: 1e-6 })],
    draehte: [D([0, 80], [0, 0], [100, 0]), D([100, 40], [100, 60]), D([100, 100], [100, 140], [0, 140], [0, 120])] };
  const sim = new Simulation(s, kat); assert.equal(sim.modus, 'zeit'); sim.weiter(1e-3);
  nah(sim.wert('c').u, 10 * (1 - Math.exp(-1)), 1e-2);
  assert.ok(sim.verlauf('c', 'u').y.length > 50);
});
test('Wechselstrom RC: Zeiger und Verlauf', () => {
  const s = { format: 'wbe', bauteile: [B('q', 'Q', 0, 100, 'G1', { U: 230, form: 'sin', f: 50 }), B('r', 'R', 100, 20, 'R1', { R: 100 }), B('c', 'C', 100, 80, 'C1', { C: 31.83e-6 })],
    draehte: [D([0, 80], [0, 0], [100, 0]), D([100, 40], [100, 60]), D([100, 100], [100, 140], [0, 140], [0, 120])] };
  const sim = new Simulation(s, kat); assert.equal(sim.modus, 'wechsel'); sim.weiter(0.02);
  const w = sim.wert('q'); nah(w.i, 230 / Math.hypot(100, 100), 1e-3); nah(sim.wert('c').phi, -90, 1e-3); nah(sim.wert('r').p, (230 / Math.hypot(100, 100)) ** 2 * 100, 1e-3);
  assert.equal(sim.verlauf('r', 'u', 100).y.length, 101);
});
test('Digital und Regelung', () => {
  const s = { format: 'wbe', bauteile: [B('e1', 'EIN', 0, 0, 'A'), B('e2', 'EIN', 0, 20, 'B'), B('u', 'UND', 40, 10, 'D1'), B('sp', 'SPR', 0, 100, 'w'), B('p', 'PT1', 40, 100, 'G')], draehte: [] };
  const sim = new Simulation(s, kat);
  sim.bedienen('e1'); sim.weiter(0.01); assert.equal(sim.wert('u').pegel.y, 0);
  sim.bedienen('e2'); sim.weiter(0.5); assert.equal(sim.wert('u').pegel.y, 1);
  nah(sim.wert('p').y, 2 * (1 - Math.exp(-0.51 / 0.5)), 1e-2);
});
test('Einheiten', () => {
  assert.equal(fmt(4700, 'Ω'), '4,70 kΩ'); assert.equal(fmt(0.0000022, 'F'), '2,20 µF'); assert.equal(fmt(-36.87, '°'), '-36,9 °'); assert.equal(fmt(230, 'V'), '230 V');
  nah(lies('4k7'), 4700); nah(lies('2,2 µF'), 2.2e-6); nah(lies('100n'), 1e-7); nah(lies('1.5'), 1.5);
});
