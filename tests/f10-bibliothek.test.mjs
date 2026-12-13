// Regelungstechnik, Erweiterung: Frequenzgang G(jω) der linearen Blöcke gegen Handwerte, neue Glieder, bode-Felder, wachsender Verlaufspuffer.
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Regelwerk } from '../js/core/regel.js';
import { Simulation } from '../js/core/simulation.js';

const f10 = bereiche.find((b) => b.id === 'f10');
const std = (typ) => Object.fromEntries((katalog[typ].param ?? []).map((q) => [q.id, q.std]));
const G = (typ, p, w, pin) => { const g = katalog['f10.' + typ].G({ ...std('f10.' + typ), ...p }, w, pin); return { b: Math.hypot(g.re, g.im), phi: Math.atan2(g.im, g.re) * 180 / Math.PI }; };
const nah = (ist, soll, tol, was) => assert.ok(Math.abs(ist - soll) <= tol, `${was}: ${ist} statt ${soll}`);

test('f10: lineare Blöcke haben G, nichtlineare nicht', () => {
  const linear = ['P', 'I', 'D', 'PT1', 'PT2', 'PTt', 'IT1', 'PTn', 'Allpass', 'PRegler', 'PI', 'PD', 'PID', 'Summe2', 'Summe3', 'Schalter', 'Anzeige'];
  const nicht = ['Zweipunkt', 'Dreipunkt', 'Begrenzer', 'Totzone', 'Mult'];
  for (const t of linear) assert.equal(typeof katalog['f10.' + t]?.G, 'function', t);
  for (const t of nicht) assert.equal(katalog['f10.' + t]?.G, undefined, t);
});

test('f10: G(jω) gegen Handwerte', () => {
  // PT1 K = 1, T = 0,5 s bei ω_E = 2: 1/√2, −45°
  let g = G('PT1', { K: 1, T: 0.5 }, 2); nah(g.b, Math.SQRT1_2, 1e-9, 'PT1 |G|'); nah(g.phi, -45, 1e-9, 'PT1 φ');
  // I K_I = 2: |G| = 2/ω, −90°
  g = G('I', { angabe: 'KI', KI: 2 }, 4); nah(g.b, 0.5, 1e-9, 'I |G|'); nah(g.phi, -90, 1e-9, 'I φ');
  // DT1 K_D = 1, T_1 = 0,1 bei ω = 10: 10/√2, +45°
  g = G('D', { KD: 1, T1: 0.1 }, 10); nah(g.b, 7.0711, 1e-4, 'D |G|'); nah(g.phi, 45, 1e-9, 'D φ');
  // PT2 T = 0,2, D = 0,2 bei ω_0 = 5: 1/(2D) = 2,5, −90°
  g = G('PT2', { form: 'D', K: 1, T: 0.2, D: 0.2 }, 5); nah(g.b, 2.5, 1e-9, 'PT2 |G|'); nah(g.phi, -90, 1e-9, 'PT2 φ');
  // Totzeit 0,25 s bei ω = 2π: −90°, Betrag 1
  g = G('PTt', { Tt: 0.25, K: 1 }, 2 * Math.PI); nah(g.b, 1, 1e-9, 'PTt |G|'); nah(g.phi, -90, 1e-9, 'PTt φ');
  // Allpass ωT = 1: −90°, Betrag K
  g = G('Allpass', { K: 2, T: 0.5 }, 2); nah(g.b, 2, 1e-9, 'Allpass |G|'); nah(g.phi, -90, 1e-9, 'Allpass φ');
  // PT3 T = 1 bei ω = √3: 1/8, −180°
  g = G('PTn', { K: 1, T: 1, n: 3 }, Math.sqrt(3)); nah(g.b, 0.125, 1e-9, 'PT3 |G|'); nah(Math.abs(g.phi), 180, 1e-6, 'PT3 φ');
  // IT1 K_I = 1, T = 1 bei ω = 1: 1/√2, −135°
  g = G('IT1', { KI: 1, T: 1 }, 1); nah(g.b, Math.SQRT1_2, 1e-9, 'IT1 |G|'); nah(g.phi, -135, 1e-9, 'IT1 φ');
  // PI K_P = 1, T_n = 0,5 bei ω = 2: √2, −45°
  g = G('PI', { KP: 1, Tn: 0.5 }, 2); nah(g.b, Math.SQRT2, 1e-9, 'PI |G|'); nah(g.phi, -45, 1e-9, 'PI φ');
  // PD K_P = 1, T_v = 0,5, T_1 = 0,05 bei ω = 2: 1,4792, 42,02°
  g = G('PD', { KP: 1, Tv: 0.5, T1: 0.05 }, 2); nah(g.b, 1.4792, 1e-4, 'PD |G|'); nah(g.phi, 42.02, 0.01, 'PD φ');
  // PID ideal K_P = 2, T_n = 1, T_v = 0,25, T_1 = 0 bei ω = 2: I und D heben sich auf → 2, 0°
  g = G('PID', { KP: 2, Tn: 1, Tv: 0.25, T1: 0 }, 2); nah(g.b, 2, 1e-9, 'PID |G|'); nah(g.phi, 0, 1e-9, 'PID φ');
  // Summierer: Vorzeichen je Eingang (Vorgabe: a +, b −)
  assert.deepEqual(katalog['f10.Summe2'].vorzeichen(std('f10.Summe2')), { a: 1, b: -1 });
  nah(G('Summe2', {}, 1, 'b').phi, 180, 1e-9, 'Summe2 b negativ');
  assert.deepEqual(katalog['f10.Summe3'].vorzeichen({ sa: '+', sb: '-', sc: '+' }), { a: 1, b: -1, c: 1 });
});

test('f10: bode-Felder verweisen auf vorhandene Blöcke', () => {
  const mit = f10.beispiele.filter((b) => b.bode);
  assert.ok(mit.length >= 20, `nur ${mit.length} Beispiele mit bode`);
  for (const b of mit) {
    const namen = new Set(b.schaltung.bauteile.map((x) => x.name));
    assert.ok(namen.has(b.bode.ein) && namen.has(b.bode.aus), `${b.id}: ${b.bode.ein} → ${b.bode.aus}`);
    assert.ok(b.bode.wmin > 0 && b.bode.wmax > b.bode.wmin && typeof b.bode.offen === 'boolean', `${b.id}: Bereich`);
  }
  for (const g of ['p', 'i', 'dt1', 'pt1', 'pt2', 'pi', 'pd', 'pid', 'totzeit', 'allpass']) assert.ok(mit.some((b) => b.id === 'frequenzgang-' + g), g);
});

test('f10: Einsatzbeispiele je Reglerart vorhanden', () => {
  const ids = new Set(f10.beispiele.map((b) => b.id));
  for (const id of ['buegeleisen', 'kuehlschrank', 'zweipunkt-heizung', 'kompressor', 'fuellstand', 'drehzahl-motor', 'wasserdruck', 'durchfluss',
    'kreis-pid-ptt', 'lageregelung-pd', 'dreipunkt-stellmotor', 'heizungsmischer', 'kaskade', 'stoergroessenaufschaltung', 'pid-ideal-real'])
    assert.ok(ids.has(id), id);
});

test('f10: Allpass und PTn im Zeitbereich', () => {
  const lauf = (typ, p, t) => {
    const s = { bauteile: [{ id: 'q', typ: 'f10.Sprung', name: 'G1', x: 0, y: 0, dreh: 0, p: { ...std('f10.Sprung'), h: 1, t0: 0 }, z: {} },
      { id: 'g', typ, name: 'G2', x: 120, y: 0, dreh: 0, p: { ...std(typ), ...p }, z: {} }], draehte: [{ punkte: [[40, 0], [80, 0]] }] };
    const sim = new Simulation(s, katalog, {}); sim.weiter(t); return sim.regel.verlauf('g', 0, 0).y.at(-1);
  };
  // Allpass: y = 1 − 2·e^(−t/T), T = 0,5, t = 0,5 → 0,26424 (letzter Punkt bei t − 1 ms ≈ 0,2618)
  nah(lauf('f10.Allpass', { K: 1, T: 0.5 }, 0.5), 0.2642, 0.01, 'Allpass');
  // PT2 aus PTn: T = 0,25, t = 1 → 1 − 5·e^(−4) = 0,9084
  nah(lauf('f10.PTn', { K: 1, T: 0.25, n: 2 }, 1), 0.9084, 0.01, 'PTn');
});

test('regel.js: Verlaufspuffer wächst bis zur Grenze und lässt sich setzen', () => {
  const kat = { Q: { signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p, t) => [t] } } };
  const r = new Regelwerk({ bauteile: [{ id: 'q', typ: 'Q' }] }, kat, { gruppe: new Map([['q.y', 1]]) }, { puffer: 100, max: 350 });
  for (let k = 0; k < 500; k++) r.schritt();
  const v = r.verlauf('q');
  assert.equal(r.N, 350); assert.equal(v.t.length, 350);
  nah(v.t[0], 0.150, 1e-9, 'ältester Punkt'); nah(v.t.at(-1), 0.499, 1e-9, 'jüngster Punkt');
  assert.ok(v.y.every((y, i) => Math.abs(y - v.t[i]) < 1e-6), 'Reihenfolge erhalten');
  r.setzePuffer(120); const w = r.verlauf('q');
  assert.equal(w.t.length, 120); nah(w.t[0], 0.380, 1e-9, 'nach Kürzen'); nah(w.t.at(-1), 0.499, 1e-9, 'nach Kürzen');
  for (let k = 0; k < 10; k++) r.schritt(); assert.equal(r.verlauf('q').t.length, 120);
  // Vorgabe: 6000 Schritte zu Beginn, Grenze 120 000
  const s = new Regelwerk({ bauteile: [] }, kat, { gruppe: new Map() });
  assert.equal(s.N, 6000); assert.equal(s.max, 120000);
});
