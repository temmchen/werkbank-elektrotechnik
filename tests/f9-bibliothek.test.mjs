// Digitaltechnik, Erweiterung: Verhalten der neuen Bausteine (Prelltaster, Monoflop, Zähler mit EN und R̅, Universal-Schieberegister).
import test from 'node:test'; import assert from 'node:assert/strict';
import { katalog } from '../js/bereiche/index.js';

const teil = (typ, p = {}) => {
  const d = katalog[typ]; const b = { id: 'x', typ, name: 'X', p: { ...Object.fromEntries((d.param ?? []).map((q) => [q.id, q.std])), ...p }, z: {} };
  const z = d.digital.init ? d.digital.init(b) : {};
  const null0 = Object.fromEntries(d.digital.ein.map((q) => [q, 0]));   // offene Eingänge zählen wie im Digitalwerk als 0
  return { b, z, s: (e, t) => d.digital.schritt({ ...null0, ...e }, z, b, t) };
};
// Takt: 0 bei t, 1 bei t + 1 ms (eine steigende Flanke)
const takt = (x, e, t) => { x.s({ ...e, C: 0 }, t); return x.s({ ...e, C: 1 }, t + 1e-3); };

test('f9.TasterPrell: n Flanken beim Drücken, Öffner sofort, danach ruhig', () => {
  const x = teil('f9.TasterPrell', { n: 3, tp: 20 });
  assert.deepEqual(x.s({}, 0), { NO: 0, NC: 1 });
  x.b.z.betaetigt = true;
  let flanken = 0, alt = 0;
  for (let k = 1; k <= 40; k++) { const a = x.s({}, k * 1e-3); assert.equal(a.NC, 0); if (a.NO && !alt) flanken++; alt = a.NO; }
  assert.equal(flanken, 3); assert.equal(alt, 1);
  x.b.z.betaetigt = false;
  const a = x.s({}, 0.05); assert.equal(a.NO, 0);
  assert.equal(x.s({}, 0.09).NC, 1);
});

test('f9.Monoflop: Impulsdauer T, nicht nachtriggerbar bzw. nachtriggerbar', () => {
  for (const [nach, ende] of [[false, 0], [true, 1]]) {
    const x = teil('f9.Monoflop', { T: 0.1, nach });
    x.s({ A: 0 }, 0); assert.equal(x.s({ A: 1 }, 0.01).Q, 1);
    x.s({ A: 0 }, 0.05); x.s({ A: 1 }, 0.08);
    assert.equal(x.s({ A: 1 }, 0.12).Q, ende, `nach=${nach}`);
    assert.equal(x.s({ A: 1 }, 0.2).Q, 0);
  }
});

test('f9.ZaehlerEN / f9.DekadeEN: Freigabe, Richtung, Rücksetzen, Übertrag', () => {
  const x = teil('f9.DekadeEN');
  let t = 0, a; const e = { E: 1, U: 1, RN: 1 };
  for (let k = 0; k < 9; k++) { a = takt(x, e, t); t += 0.01; }
  assert.equal(x.z.n, 9); assert.equal(a.TC, 1);
  a = takt(x, { ...e, E: 0 }, t); t += 0.01; assert.equal(x.z.n, 9); assert.equal(a.TC, 0);
  takt(x, e, t); t += 0.01; assert.equal(x.z.n, 0);
  a = takt(x, { ...e, U: 0 }, t); t += 0.01; assert.equal(x.z.n, 9);
  x.s({ ...e, RN: 0 }, t); assert.equal(x.z.n, 0);
  const y = teil('f9.ZaehlerEN'); a = takt(y, { E: 1, U: 0, RN: 1 }, 0);
  assert.equal(y.z.n, 15); assert.equal(a.TC, 0);
  assert.equal(y.s({ E: 1, U: 1, RN: 1, C: 1 }, 0.002).TC, 1);
});

test('f9.SchiebeU: halten, rechts, links, laden, löschen', () => {
  const x = teil('f9.SchiebeU'); let t = 0;
  const go = (e) => { takt(x, { R: 0, ...e }, t); t += 0.01; return x.z.n; };
  assert.equal(go({ S0: 1, S1: 1, D0: 1, D1: 0, D2: 1, D3: 0 }), 5);
  assert.equal(go({}), 5);
  assert.equal(go({ S0: 1, DR: 1 }), 11);   // 0101 → 1011
  assert.equal(go({ S1: 1, DL: 0 }), 5);   // 1011 → 0101
  x.s({ R: 1 }, t); assert.equal(x.z.n, 0);   // R löscht mit 1
});
