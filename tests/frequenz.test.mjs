// Frequenzgang von Netzwerken (Bode-Diagramm, Ortskurve): RC-Tiefpass, RL-Hochpass, RLC-Reihenschwingkreis,
// Diode im Arbeitspunkt, OPV-Integrierer (linear), Kennwerte, Asymptoten, Phasenentfaltung.
// Sollwerte von Hand mit den Formeln gerechnet.
import test from 'node:test'; import assert from 'node:assert/strict';
import { katalog } from '../js/bereiche/index.js';
import { pinLage } from '../js/core/schaltung.js';
import { frequenzgangNetz, frequenzgang, entfalte, logRaster, schnitte, bereichNetz, DB3 } from '../js/core/frequenz.js';

const nah = (ist, soll, tol, text = '') => assert.ok(Math.abs(ist - soll) <= tol, `${text} ist ${ist}, soll ${soll} ± ${tol}`);
const rel = (ist, soll, r, text = '') => nah(ist, soll, Math.abs(soll) * r, text);

// Schaltung aus Knotenangaben: jedes Bauteil eigener Platz, jeder Anschluss mit einem Draht zum Sammelpunkt seines
// Knotens; Knoten '0' bekommt einen Bezugspunkt (Masse).
function netzSchaltung(teile) {
  const s = { format: 'wbe', version: 1, titel: 'Test', bauteile: [], draehte: [] }, hub = new Map();
  const punkt = (n) => { if (!hub.has(n)) { const i = hub.size + 1; hub.set(n, [-6000 - i * 140, 9000 + i * i * 180]); } return hub.get(n); };
  const alle = [...teile, { typ: 'Masse', name: 'GND', knoten: { a: '0' } }];
  alle.forEach((t, i) => {
    const b = { id: 'b' + i, typ: t.typ, name: t.name, x: i * 400, y: (i % 3) * 60, dreh: 0, p: { ...(t.p ?? {}) }, z: {} };
    s.bauteile.push(b);
    for (const pin of pinLage(b, katalog[t.typ])) {
      const n = t.knoten[pin.id]; if (n == null) continue;
      s.draehte.push({ id: 'd' + s.draehte.length, punkte: [[pin.x, pin.y], punkt(n)] });
    }
  });
  return s;
}

const R = 1e3, C = 100e-9, fgRC = 1 / (2 * Math.PI * R * C);       // 1591,55 Hz
const rcTiefpass = () => netzSchaltung([
  { typ: 'UW', name: 'G1', p: { U: 10, f: 50 }, knoten: { a: '1', b: '0' } },
  { typ: 'R', name: 'R1', p: { R }, knoten: { a: '1', b: '2' } },
  { typ: 'C', name: 'C1', p: { C }, knoten: { a: '2', b: '0' } },
]);

test('frequenz: logarithmisches Raster und Phasenentfaltung', () => {
  const f = logRaster(10, 1e4, 10);
  assert.equal(f.length, 31); rel(f[0], 10, 1e-12); rel(f[30], 1e4, 1e-12); rel(f[10], 100, 1e-12);
  assert.deepEqual(entfalte([170, -170, -150]), [170, 190, 210]);
  // Doppelintegrator: Anfang nahe −180°, nicht +180°
  nah(entfalte([179, 178], -40)[0], -181, 1e-9);
  nah(entfalte([-90, -100], -20)[0], -90, 1e-9);
  const s = schnitte([1, 10, 100], [0, -10, -20], -5);
  assert.equal(s.length, 1); rel(s[0].x, Math.sqrt(10), 1e-9);
});

test('frequenz: RC-Tiefpass fg = 1/(2πRC), −3 dB, −45°, −20 dB/Dekade', () => {
  const s = rcTiefpass();
  const e = frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'C1', groesse: 'u' }, fmin: 1, fmax: 1e6 });
  assert.equal(e.fehler, undefined, e.fehler);
  assert.equal(e.achse, 'f');
  const k = e.kennwerte;
  nah(k.dbAnfang, 0, 1e-3, 'Durchlass');
  assert.equal(k.grenz.length, 1);
  rel(k.grenz[0].x, fgRC, 2e-3, 'fg');
  nah(k.grenz[0].phi, -45, 0.2, 'φ(fg)');
  nah(k.steigungEnde, -20, 0.3, 'Steigung');
  nah(k.steigungAnfang, 0, 0.1);
  // Punktweise gegen die Formel H = 1/(1 + jωRC)
  for (let i = 0; i < e.x.length; i += 37) {
    const wt = 2 * Math.PI * e.x[i] * R * C;
    nah(e.db[i], -10 * Math.log10(1 + wt * wt), 1e-6, `|H| bei ${e.x[i]}`);
    nah(e.phi[i], -Math.atan(wt) * 180 / Math.PI, 1e-4, `φ bei ${e.x[i]}`);
    nah(e.re[i], 1 / (1 + wt * wt), 1e-6); nah(e.im[i], -wt / (1 + wt * wt), 1e-6);
  }
  // Asymptoten: 0 dB, dann −20 dB/Dek, Ecke bei fg
  const a = e.asymptoten;
  assert.deepEqual(a.stuecke.map((x) => x.steigung), [0, -20]);
  rel(a.ecken[0], fgRC, 0.02, 'Ecke');
  // Werte des Generators (10 V, 50 Hz) spielen keine Rolle; die Schaltung bleibt unverändert
  assert.equal(s.bauteile[0].p.U, 10); assert.equal(s.bauteile[0].p.f, 50);
  // Strom als Ausgang: I/U = 1/(R + 1/(jωC)) → bei hohen Frequenzen 1/R
  const ei = frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'R1', groesse: 'i' }, fmin: 1, fmax: 1e6 });
  nah(ei.db.at(-1), 20 * Math.log10(1 / R), 0.01);
});

test('frequenz: RL-Hochpass fg = R/(2πL), +45°, +20 dB/Dekade', () => {
  const Rh = 100, L = 10e-3, fg = Rh / (2 * Math.PI * L);
  const s = netzSchaltung([
    { typ: 'UW', name: 'G1', knoten: { a: '1', b: '0' } },
    { typ: 'R', name: 'R1', p: { R: Rh }, knoten: { a: '1', b: '2' } },
    { typ: 'L', name: 'L1', p: { L }, knoten: { a: '0', b: '2' } },     // gedreht eingebaut: a am Bezug
  ]);
  const e = frequenzgang(s, katalog, { quelle: 'G1', aus: { name: 'L1', groesse: 'u' }, fmin: 1, fmax: 1e6 });
  assert.equal(e.fehler, undefined);
  const k = e.kennwerte;
  rel(k.grenz[0].x, fg, 2e-3, 'fg'); nah(k.grenz[0].phi, 45, 0.2, 'φ(fg)');
  nah(k.steigungAnfang, 20, 0.3); nah(k.dbEnde, 0, 1e-3);
  nah(e.phi[0], 90, 0.1, 'Phase bei tiefen Frequenzen (Spannung gegen Bezug gezählt)');
});

test('frequenz: RLC-Reihenschwingkreis f0 = 1/(2π√(LC)), Güte Q = √(L/C)/R', () => {
  const L = 10e-3, Cr = 1e-6, Rr = 20, f0 = 1 / (2 * Math.PI * Math.sqrt(L * Cr)), Q = Math.sqrt(L / Cr) / Rr;   // 1591,55 Hz; Q = 5
  const s = netzSchaltung([
    { typ: 'UW', name: 'G1', knoten: { a: '1', b: '0' } },
    { typ: 'L', name: 'L1', p: { L }, knoten: { a: '1', b: '2' } },
    { typ: 'C', name: 'C1', p: { C: Cr }, knoten: { a: '2', b: '3' } },
    { typ: 'R', name: 'R1', p: { R: Rr }, knoten: { a: '3', b: '0' } },
  ]);
  const e = frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'R1', groesse: 'u' }, fmin: 10, fmax: 1e5, proDekade: 200 });
  const k = e.kennwerte;
  rel(k.resonanz, f0, 2e-3, 'f0'); nah(k.dbResonanz, 0, 0.01); nah(k.phiResonanz, 0, 1);
  assert.equal(k.grenz.length, 2);
  rel(k.guete, Q, 5e-3, 'Güte'); rel(k.bandbreite, Rr / (2 * Math.PI * L), 5e-3, 'Bandbreite');
  nah(k.grenz[0].phi, 45, 0.3); nah(k.grenz[1].phi, -45, 0.3);
  // Spannung am Kondensator: Tiefpass 2. Ordnung mit Überhöhung ≈ Q bei f0
  const ec = frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'C1', groesse: 'u' }, fmin: 10, fmax: 1e5, proDekade: 200 });
  const kc = ec.kennwerte;
  assert.ok(kc.ueberhoehung > 13.5 && kc.ueberhoehung < 14.2, 'Überhöhung ≈ 20·lg 5 dB: ' + kc.ueberhoehung);
  nah(kc.steigungEnde, -40, 0.5);
  assert.deepEqual(ec.asymptoten.stuecke.map((x) => x.steigung), [0, -40]);
  rel(ec.asymptoten.ecken[0], f0, 0.02);
});

test('frequenz: Diode im Arbeitspunkt (Kleinsignal), OPV-Integrierer linear', () => {
  // FG mit Gleichanteil 5 V → R 1 kΩ → Diode leitet: H = rF/(R + rF)
  const s = netzSchaltung([
    { typ: 'FG', name: 'G1', p: { form: 'sin', Us: 0.1, offset: 5 }, knoten: { a: '1', b: '0' } },
    { typ: 'R', name: 'R1', p: { R: 1000 }, knoten: { a: '1', b: '2' } },
    { typ: 'f7.D', name: 'V1', knoten: { a: '2', k: '0' } },
  ]);
  const e = frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'V1', groesse: 'u' }, fmin: 10, fmax: 1e4 });
  assert.equal(e.fehler, undefined);
  assert.deepEqual(e.linearisiert.map((x) => [x.name, x.zust]), [['V1', 'durch']]);
  nah(e.db[0], 20 * Math.log10(0.01 / 1000.01), 1e-3);
  // ohne Gleichanteil sperrt die Diode: H ≈ 1
  s.bauteile[0].p.offset = -5;
  const e2 = frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'V1', groesse: 'u' }, fmin: 10, fmax: 1e4 });
  assert.equal(e2.linearisiert[0].zust, 'aus'); nah(e2.db[0], 0, 0.01);
  // Integrierer: Re = 10 kΩ, C = 100 nF → H = −1/(jωRC), |H| = 1 bei f = 1/(2πRC) = 159,15 Hz, Phase +90°
  const si = netzSchaltung([
    { typ: 'UW', name: 'G1', knoten: { a: '1', b: '0' } },
    { typ: 'R', name: 'R1', p: { R: 1e4 }, knoten: { a: '1', b: 'n' } },
    { typ: 'C', name: 'C1', p: { C: 100e-9 }, knoten: { a: 'n', b: 'o' } },
    { typ: 'f7.OPV', name: 'N1', knoten: { n: 'n', p: '0', o: 'o' } },
    { typ: 'Tastkopf', name: 'P1', knoten: { a: 'o' } },
  ]);
  const ei = frequenzgangNetz(si, katalog, { quelle: 'G1', aus: { name: 'P1', groesse: 'u' }, fmin: 1, fmax: 1e4 });
  assert.equal(ei.fehler, undefined, ei.fehler);
  const d = schnitte(ei.x, ei.db, 0)[0];
  rel(d.x, 1 / (2 * Math.PI * 1e4 * 100e-9), 0.01, 'Transitfrequenz');
  nah(ei.phi[200], 90, 0.5, 'Phase'); nah(ei.kennwerte.steigungAnfang, -20, 0.3);
});

test('frequenz: Fehlermeldungen und Vorgabebereich', () => {
  const s = rcTiefpass();
  assert.equal(frequenzgangNetz(s, katalog, { quelle: 'G9', aus: { name: 'C1' } }).fehler, 'quelle_fehlt');
  assert.equal(frequenzgangNetz(s, katalog, { quelle: 'G1', aus: { name: 'X9' } }).fehler, 'aus_fehlt');
  const b = bereichNetz(s, katalog);
  assert.ok(b.fmin <= fgRC / 100 && b.fmax >= fgRC * 100, JSON.stringify(b));
  assert.equal(Math.log10(b.fmin) % 1, 0);
  nah(DB3, 3.0103, 1e-4);
});
