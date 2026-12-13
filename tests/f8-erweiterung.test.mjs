// Schütztechnik, Erweiterung: Zwischenstände der neuen Schaltungen (Anlaufstrom, Dahlander, Wischrelais, Wahlschalter …).
// Sollwerte von Hand wie in js/bereiche/f8/beispiele.js; hier zusätzlich zu Zeitpunkten mitten im Ablauf.
import test from 'node:test'; import assert from 'node:assert/strict';
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';

const f8 = bereiche.find((b) => b.id === 'f8');
// Beispiel laden und Ablauf bis zur Zeit t abspielen; liefert Abfragen nach Bauteilname
function lauf(id) {
  const bsp = f8.beispiele.find((b) => b.id === id); assert.ok(bsp, id + ' fehlt');
  const s = structuredClone(bsp.schaltung), sim = new Simulation(s, katalog, bsp.sim ?? {});
  const teil = (name, typ) => s.bauteile.find((b) => b.name === name && (!typ || b.typ === typ));
  let n = 0;
  const bis = (t) => {
    for (; n < (bsp.ablauf ?? []).length && bsp.ablauf[n].t <= t; n++) {
      const a = bsp.ablauf[n]; sim.weiter(Math.max(0, a.t - sim.t));
      sim.bedienen((s.bauteile.find((b) => b.name === a.name && katalog[b.typ]?.bedien) ?? teil(a.name)).id, a.aktion);
    }
    sim.weiter(Math.max(0, t - sim.t));
  };
  const i = (name, typ, el) => sim.wert(teil(name, typ).id + (el ? '.' + el : ''))?.i ?? 0;
  const an = (name, typ) => (teil(name, typ).z.an ? 1 : 0);
  const z = (name, feld, typ) => teil(name, typ).z[feld];
  return { sim, bis, i, an, z, teil };
}
const nah = (ist, soll, tol = 0.01) => assert.ok(Math.abs(ist - soll) <= Math.max(1e-6, tol * Math.abs(soll)), `ist ${ist}, soll ${soll}`);
const SP = 'f8.Schuetzspule', MS = 'f8.Motorschutz';

test('f8: Direktanlauf – Anlaufstrom 27,6 A, nach 2 s Betriebsstrom 4,6 A', () => {
  const r = lauf('direktanlauf-anlaufstrom');
  r.bis(1); nah(r.i('M1'), 27.6); nah(r.i('F2', MS), 27.6); assert.equal(r.z('M1', 'an'), false); assert.equal(r.z('M1', 'richtung'), 1);
  r.bis(2.5); nah(r.i('M1'), 4.6); assert.equal(r.an('F2', MS), 0);
});

test('f8: Stern-Dreieck – Anlauf in Stern 27,6 A, Dreieck 13,8 A', () => {
  const r = lauf('stern-dreieck-anlaufstrom');
  r.bis(1); nah(r.i('F2', MS), 27.6); assert.equal(r.an('Q3', SP), 1);
  r.bis(2.8); nah(r.i('F2', MS), 4.6);                                   // in Stern hochgelaufen
  r.bis(3.6); nah(r.i('F2', MS), 13.80); assert.equal(r.z('M1', 'an'), true);   // Umschaltung ohne neuen Anlauf
});

test('f8: Stern-Dreieck mit Umschaltpause – zwischen 3,21 s und 3,31 s stromlos', () => {
  const r = lauf('stern-dreieck-pause');
  r.bis(3.0); assert.equal(r.an('Q3', SP), 1); assert.equal(r.an('Q2', SP), 0);
  r.bis(3.25); assert.equal(r.an('Q3', SP), 0); assert.equal(r.an('Q2', SP), 0); nah(r.i('F2', MS), 0);
  r.bis(3.5); assert.equal(r.an('Q2', SP), 1); nah(r.i('F2', MS), 13.80);
});

test('f8: Schweranlauf ohne Überbrückung – F2 löst bei 2,2 s aus', () => {
  const r = lauf('schweranlauf');
  r.bis(2.1); assert.equal(r.an('F2', MS), 0); nah(r.i('M1'), 27.6);
  r.bis(2.4); assert.equal(r.an('F2', MS), 1); assert.equal(r.an('Q1', SP), 0); nah(r.i('M1'), 0);
});

test('f8: Anlaufüberbrückung – F2 führt während des Anlaufs nur 1/11 des Stroms', () => {
  const r = lauf('anlaufueberbrueckung');
  r.bis(2); nah(r.i('M1'), 27.6); nah(r.i('F2', MS), 2.509); assert.equal(r.an('Q2', SP), 1);
  r.bis(4.8); nah(r.i('M1'), 4.6); assert.equal(r.an('Q2', SP), 1);                // hochgelaufen, noch überbrückt
  r.bis(5.6); assert.equal(r.an('Q2', SP), 0); nah(r.i('F2', MS), 4.6); assert.equal(r.an('F2', MS), 0);
});

test('f8: Phasenausfall unter Last – √3-facher Strom, F2 löst aus', () => {
  const r = lauf('phasenausfall-last');
  r.bis(2.5); nah(r.i('M1'), 4.6);
  r.bis(3.1); nah(r.i('M1', null, 'v'), 3.984); nah(r.i('M1'), 0);                // vor dem Abbremsen: 398,4 V / 100 Ω
  r.bis(4); nah(r.i('M1', null, 'v'), 7.967); assert.equal(r.z('M1', 'zweiph'), true); assert.equal(r.an('F2', MS), 0);
  r.bis(5.4); assert.equal(r.an('F2', MS), 1); assert.equal(r.an('Q1', SP), 0);
});

test('f8: Anlauf mit fehlender Phase – Motor bleibt stehen, 23,9 A', () => {
  const r = lauf('phasenausfall-anlauf');
  r.bis(1.5); nah(r.i('M1', null, 'v'), 23.90); assert.equal(r.z('M1', 'an'), false); assert.equal(r.z('M1', 'richtung'), 0);
  r.bis(2.5); assert.equal(r.an('F2', MS), 1);
});

test('f8: Dahlander – langsam 1440 1/min (8,625 A), schnell 2880 1/min (11,5 A)', () => {
  const r = lauf('dahlander');
  r.bis(0.8); assert.equal(r.z('M1', 'n'), 1440); assert.equal(r.z('M1', 'stufe'), 1); nah(r.i('F2', MS), 8.625); nah(r.i('M1'), 4.980); nah(r.i('F3', MS), 0);
  r.bis(1.3); assert.equal(r.an('Q3', SP), 0); assert.equal(r.an('Q1', SP), 1);   // S2 bei laufendem Q1 ohne Wirkung
  r.bis(1.7); assert.equal(r.z('M1', 'n'), 0);
  r.bis(2.2); assert.equal(r.z('M1', 'n'), 2880); assert.equal(r.z('M1', 'richtung'), 1); nah(r.i('F3', MS), 11.5); nah(r.i('F2', MS), 0);
});

test('f8: Dahlander mit Zeitrelais – erst langsam, nach 3 s schnell', () => {
  const r = lauf('dahlander-zeit');
  r.bis(2); assert.equal(r.z('M1', 'n'), 1440); assert.equal(r.an('Q1', SP), 1);
  r.bis(3.5); assert.equal(r.z('M1', 'n'), 2880); assert.equal(r.an('Q1', SP), 0); assert.equal(r.an('Q3', SP), 1);
});

test('f8: Wischrelais – Einschaltwischer 2 s, Ausschaltwischer 2 s', () => {
  const e = lauf('wischrelais-ein');
  e.bis(1); nah(e.sim.wert(e.teil('P1').id).p, 2);
  e.bis(2.5); nah(e.sim.wert(e.teil('P1').id).p, 0);
  const a = lauf('wischrelais-aus');
  a.bis(0.8); nah(a.sim.wert(a.teil('P1').id).p, 0);
  a.bis(2.8); nah(a.sim.wert(a.teil('P1').id).p, 2);
  a.bis(3.3); nah(a.sim.wert(a.teil('P1').id).p, 0);
});

test('f8: Ein- und ausschaltverzögert – an bei 2,2 s, aus bei 6,0 s', () => {
  const r = lauf('ein-aus-verzoegert'), p = () => r.sim.wert(r.teil('P1').id).p;
  r.bis(2.0); nah(p(), 0); r.bis(2.5); nah(p(), 2); r.bis(5.8); nah(p(), 2); r.bis(6.3); nah(p(), 0);
});

test('f8: Wahlschalter Hand – 0 – Automatik', () => {
  const r = lauf('hand-0-automatik'), S3 = 'f8.Wahlschalter3';
  assert.equal(r.an('Q1', SP), 0);                                                   // Stellung 0, obwohl B1 „leer“ meldet
  r.bis(0.3); assert.equal(r.z('S3', 'stufe', S3), 1);
  r.bis(0.8); assert.equal(r.an('Q1', SP), 1);                                       // Hand: S1
  r.bis(1.3); assert.equal(r.an('Q1', SP), 0);                                       // S0
  r.bis(1.5); assert.equal(r.z('S3', 'stufe', S3), 0);
  r.bis(1.7); assert.equal(r.z('S3', 'stufe', S3), 2); assert.equal(r.an('Q1', SP), 1);   // Automatik, Behälter leer
  r.bis(2.2); assert.equal(r.an('Q1', SP), 1);                                       // B1 erreicht: Selbsthaltung
  r.bis(2.6); assert.equal(r.an('Q1', SP), 0);                                       // B2 voll
  r.bis(3.0); assert.equal(r.an('Q1', SP), 0);                                       // unter B2, über B1
  r.bis(3.4); assert.equal(r.an('Q1', SP), 1);                                       // unter B1
});

test('f8: Pendelsteuerung kehrt an den Endschaltern um', () => {
  const r = lauf('pendelsteuerung');
  r.bis(0.8); assert.equal(r.z('M1', 'richtung'), 1);
  r.bis(1.5); assert.equal(r.an('Q2', SP), 1); assert.equal(r.an('Q1', SP), 0); assert.equal(r.z('M1', 'richtung'), -1);
  r.bis(2.4); assert.equal(r.z('M1', 'richtung'), 1);
});

test('f8: Pumpenwechsel – erst Q1, dann Q2', () => {
  const r = lauf('pumpenwechsel');
  r.bis(0.8); assert.equal(r.an('Q1', SP), 1); assert.equal(r.an('Q2', SP), 0);
  r.bis(1.2); assert.equal(r.an('Q1', SP), 0); assert.equal(r.an('Q2', SP), 0); assert.equal(r.an('K2', 'f8.Stromstoss'), 0);
  r.bis(1.8); assert.equal(r.an('Q2', SP), 1); assert.equal(r.an('Q1', SP), 0);
});

test('f8: neue Bauteile und Steckbriefe zweisprachig', () => {
  for (const typ of ['f8.Dahlander', 'f8.Wischrelais', 'f8.Wischkontakt', 'f8.Wahlschalter3']) assert.ok(katalog[typ]?.name.fr, typ);
  for (const k of ['f8.Dahlander', 'f8.Wischrelais', 'f8.Wahlschalter3', 'f8.Anlaufstrom', 'f8.Anlaufueberbrueckung', 'f8.Phasenausfall', 'f8.Pumpenwechsel', 'f8.Pendelsteuerung']) {
    const sb = f8.steckbriefe[k]; assert.ok(sb?.de?.titel && sb?.fr?.titel, k);
    for (const f of ['was', 'formel', 'verhalten', 'einsatz', 'fehler']) assert.ok(sb.de[f] && sb.fr[f], `${k}.${f}`);
  }
  for (const b of f8.beispiele) assert.ok(b.thema?.de && b.thema?.fr && [1, 2, 3].includes(b.stufe) && b.stichworte?.length && b.text?.fr && b.titel?.fr, b.id);
});
