import test from 'node:test'; import assert from 'node:assert/strict';
import { dc, ac, Zeitlauf } from '../js/core/netz.js';
const nah = (a, b, rel = 1e-3, abs = 1e-9) => assert.ok(Math.abs(a - b) <= Math.max(abs, rel * Math.abs(b)), `${a} ≠ ${b}`);
test('Spannungsteiler', () => {
  const e = dc({ n: 3, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 12 }, { id: 'r1', art: 'R', a: 1, b: 2, R: 100 }, { id: 'r2', art: 'R', a: 2, b: 0, R: 200 }] });
  nah(e.v[2], 8); nah(e.el.r1.i, 0.04); nah(e.el.q.i, -0.04); nah(e.el.r2.p, 0.32);
});
test('RLC-Reihe komplex', () => {
  const R = 100, L = 0.5, C = 10e-6, f = 50, w = 2 * Math.PI * f, X = w * L - 1 / (w * C), Z = Math.hypot(R, X);
  const e = ac({ n: 4, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 230, form: 'sin', f }, { id: 'r', art: 'R', a: 1, b: 2, R }, { id: 'l', art: 'L', a: 2, b: 3, L }, { id: 'c', art: 'C', a: 3, b: 0, C }] });
  nah(Math.hypot(e.el.r.i.re, e.el.r.i.im), 230 / Z); nah(Math.atan2(e.el.r.i.im, e.el.r.i.re), -Math.atan2(X, R));
  nah(e.el.l.s.im, (230 / Z) ** 2 * w * L); nah(e.el.c.s.im, -((230 / Z) ** 2) / (w * C)); nah(e.el.r.s.re, (230 / Z) ** 2 * R);
});
test('RC laden', () => {
  const z = new Zeitlauf({ n: 3, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 10 }, { id: 'r', art: 'R', a: 1, b: 2, R: 1000 }, { id: 'c', art: 'C', a: 2, b: 0, C: 1e-6 }] }, { dt: 1e-5 });
  let e; for (let k = 0; k < 100; k++) e = z.schritt();
  nah(e.el.c.u, 10 * (1 - Math.exp(-1)), 1e-2);
});
test('RL einschalten', () => {
  const z = new Zeitlauf({ n: 3, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 10 }, { id: 'r', art: 'R', a: 1, b: 2, R: 10 }, { id: 'l', art: 'L', a: 2, b: 0, L: 0.1 }] }, { dt: 1e-4 });
  let e; for (let k = 0; k < 100; k++) e = z.schritt();
  nah(e.el.l.i, 1 * (1 - Math.exp(-1)), 1e-2);
});
test('Diode mit Vorwiderstand', () => {
  const e = dc({ n: 3, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 5 }, { id: 'r', art: 'R', a: 1, b: 2, R: 430 }, { id: 'd', art: 'D', a: 2, k: 0, UF: 0.7, rF: 0.001 }] });
  nah(e.el.d.i, 0.01, 1e-3); assert.equal(e.el.d.zust, 'durch');
});
test('Transistor als Schalter gesättigt', () => {
  const e = dc({ n: 4, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 12 }, { id: 'rb', art: 'R', a: 1, b: 2, R: 10000 }, { id: 'rc', art: 'R', a: 1, b: 3, R: 120 }, { id: 't', art: 'T', b: 2, c: 3, e: 0, B: 200 }] });
  assert.equal(e.el.t.zust, 'satt'); nah(e.el.rc.i, (12 - 0.2) / 120, 2e-2);
});
test('B2-Gleichrichter Mittelwert', () => {
  const el = [{ id: 'q', art: 'U', a: 1, b: 2, U: 24, form: 'sin', f: 50 }, { id: 'd1', art: 'D', a: 1, k: 3, UF: 0, rF: 0.001 }, { id: 'd2', art: 'D', a: 2, k: 3, UF: 0, rF: 0.001 },
    { id: 'd3', art: 'D', a: 0, k: 1, UF: 0, rF: 0.001 }, { id: 'd4', art: 'D', a: 0, k: 2, UF: 0, rF: 0.001 }, { id: 'r', art: 'R', a: 3, b: 0, R: 100 }];
  const z = new Zeitlauf({ n: 4, el }, { dt: 2e-5 }); let s = 0;
  for (let k = 0; k < 1000; k++) s += z.schritt().el.r.u;
  nah(s / 1000, 0.9 * 24, 5e-3);
});
test('Idealer Übertrager', () => {
  const e = ac({ n: 3, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 230, form: 'sin', f: 50 }, { id: 't', art: 'TR', p1: 1, p2: 0, s1: 2, s2: 0, ue: 10 }, { id: 'r', art: 'R', a: 2, b: 0, R: 23 }] });
  nah(e.el.r.u.re, 23); nah(e.el.r.i.re, 1); nah(e.el.q.i.re, -0.1);
});
test('Invertierender Verstärker', () => {
  const e = dc({ n: 4, el: [{ id: 'q', art: 'U', a: 1, b: 0, U: 1 }, { id: 'r1', art: 'R', a: 1, b: 2, R: 1000 }, { id: 'r2', art: 'R', a: 2, b: 3, R: 4700 }, { id: 'op', art: 'OP', p: 0, n: 2, o: 3 }] });
  nah(e.v[3], -4.7, 1e-3);
});
