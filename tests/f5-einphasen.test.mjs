// Drehstrom, Motoren am Einphasennetz: Steinmetzschaltung und Kondensatormotor (Sollwerte von Hand, siehe js/bereiche/f5/index.js)
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';

const f5 = bereiche.find((b) => b.id === 'f5');
function lade(id) {
  const bsp = f5.beispiele.find((b) => b.id === id); assert.ok(bsp, id + ' fehlt');
  const s = structuredClone(bsp.schaltung), sim = new Simulation(s, katalog, bsp.sim ?? {});
  sim.weiter(sim.fenster);
  const teil = (name) => s.bauteile.find((b) => b.name === name);
  return { sim, teil, z: (name, el) => sim.zeiger(teil(name).id + (el ? '.' + el : '')) };
}
const winkel = (z) => Math.atan2(z.im, z.re) * 180 / Math.PI;
const nah = (ist, soll, tol = 0.01) => assert.ok(Math.abs(ist - soll) <= tol * Math.abs(soll), `ist ${ist}, soll ${soll}`);

test('f5: Steinmetz Dreieck – Rechtsdrehfeld, Unsymmetrie I_2/I_1 = 0,583/2,141', () => {
  const r = lade('steinmetz-dreieck');
  assert.equal(r.sim.modus, 'wechsel');
  assert.equal(r.teil('M1').z.richtung, 1); nah(r.teil('M1').z.unsym, 0.583 / 2.141, 0.02);
  nah(Math.hypot(r.z('M1', 'r3').i.re, r.z('M1', 'r3').i.im), 1.580);
});

test('f5: Steinmetz – Umklemmen des Kondensators kehrt die Drehrichtung um, Netzstrom gleich', () => {
  const a = lade('steinmetz-dreieck'), b = lade('steinmetz-linkslauf');
  assert.equal(b.teil('M1').z.richtung, -1);
  nah(a.sim.wert(a.teil('P1').id).i, b.sim.wert(b.teil('P1').id).i, 1e-6);
});

test('f5: Steinmetz Stern – etwa ein Drittel der Leistung von Dreieck', () => {
  const leistung = (r) => ['r1', 'r2', 'r3'].reduce((p, e) => p + r.sim.wert(r.teil('M1').id + '.' + e).p, 0);
  const d = lade('steinmetz-dreieck'), y = lade('steinmetz-stern');
  nah(leistung(d), 988.6); nah(leistung(y), 333.4);
  assert.equal(y.teil('M1').z.richtung, 1);
});

test('f5: Kondensatormotor – Strom der Hilfswicklung eilt 90° vor, cos φ = 0,943', () => {
  const r = lade('kondensatormotor');
  let d = winkel(r.z('R2').i) - winkel(r.z('R1').i); d = ((d + 540) % 360) - 180;
  nah(d, 90, 0.002);
  const g = r.sim.wert(r.teil('G1').id); nah(Math.cos(g.phi * Math.PI / 180), 0.943, 0.002);
});

test('f5: symmetrischer Motor zeigt Rechtslauf, Steckbriefe zweisprachig', () => {
  const r = lade('motor-dreieck'); assert.equal(r.teil('M1').z.richtung, 1); nah(r.teil('M1').z.unsym + 1, 1, 1e-6);
  for (const k of ['f5.steinmetz', 'f5.kondensatormotor']) for (const f of ['titel', 'was', 'formel', 'verhalten', 'einsatz', 'fehler']) assert.ok(f5.steckbriefe[k].de[f] && f5.steckbriefe[k].fr[f], k + '.' + f);
  for (const b of f5.beispiele) assert.ok(b.thema?.fr && b.stufe && b.stichworte?.length, b.id);
});
