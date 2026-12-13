// Frequenzgang von Blockschaltbildern (Regelungstechnik): PT1, PT2, I-Glied, Totzeit, offener Kreis PI·PT1
// (Durchtrittsfrequenz und Phasenreserve von Hand), geschlossener Kreis P·PT1, nichtlineare Glieder.
// Die Übertragungsglieder mit G(p, ω) sind hier eigene Testdefinitionen; Summierstelle, Sollwert, Anzeige und
// Begrenzer kommen aus dem Bereich f10.
import test from 'node:test'; import assert from 'node:assert/strict';
import { katalog as echt } from '../js/bereiche/index.js';
import { pinLage } from '../js/core/schaltung.js';
import { frequenzgangRegel, frequenzgang, bereichRegel, blockplan } from '../js/core/frequenz.js';

const nah = (ist, soll, tol, text = '') => assert.ok(Math.abs(ist - soll) <= tol, `${text} ist ${ist}, soll ${soll} ± ${tol}`);
const rel = (ist, soll, r, text = '') => nah(ist, soll, Math.abs(soll) * r, text);
const K = (re, im) => ({ re, im });
const durch = (a, b) => { const n = b.re * b.re + b.im * b.im; return K((a.re * b.re + a.im * b.im) / n, (a.im * b.re - a.re * b.im) / n); };
const mal = (a, b) => K(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);

// Testblöcke: Eingang e, Ausgang y; G(p, ω)
const EA = [{ id: 'e', x: -40, y: 0 }, { id: 'y', x: 40, y: 0 }];
const blk = (typ, G, param = []) => ({ typ, name: { de: typ, fr: typ }, pins: EA, box: [-30, -24, 30, 24], zeichne: () => '',
  param: param.map(([id, std]) => ({ id, std, einheit: id.startsWith('T') ? 's' : '' })),
  signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({}), y: () => [0], nach: () => {} }, G });
const test_ = {
  't.P': blk('t.P', (p) => K(p.K, 0), [['K', 1]]),
  't.I': blk('t.I', (p, w) => K(0, -p.KI / w), [['KI', 1]]),
  't.PT1': blk('t.PT1', (p, w) => durch(K(p.K, 0), K(1, w * p.T)), [['K', 1], ['T', 1]]),
  't.PT2': blk('t.PT2', (p, w) => durch(K(p.K, 0), K(1 - (w * p.T) ** 2, 2 * p.D * w * p.T)), [['K', 1], ['T', 0.1], ['D', 0.3]]),
  't.PI': blk('t.PI', (p, w) => K(p.KP, -p.KP / (w * p.Tn)), [['KP', 1], ['Tn', 1]]),
  't.Tt': blk('t.Tt', (p, w) => K(p.K * Math.cos(w * p.Tt), -p.K * Math.sin(w * p.Tt)), [['Tt', 0.5], ['K', 1]]),
};
const katalog = { ...echt, ...test_ };

// Blockschaltbild aus Namen und Verbindungen [von, nach, Eingang]; Drähte schräg zu einem Sammelpunkt je Ausgang
function regelkreis(bloecke, verbindungen) {
  const s = { format: 'wbe', version: 1, titel: 'Test', bauteile: [], draehte: [] };
  const lage = new Map(), hub = (name) => { const i = [...lage.keys()].indexOf(name) + 1; return [-7000 - i * 130, 8000 + i * i * 190]; };
  bloecke.forEach(([name, typ, p = {}], i) => {
    const b = { id: 'b' + i, typ, name, x: i * 300, y: (i % 2) * 100, dreh: 0, p: { ...p }, z: {} };
    s.bauteile.push(b); lage.set(name, b);
  });
  const pin = (name, id) => { const b = lage.get(name); return pinLage(b, katalog[b.typ]).find((x) => x.id === id); };
  for (const [name] of bloecke) { const y = pin(name, 'y'); if (y) s.draehte.push({ id: 'd' + s.draehte.length, punkte: [[y.x, y.y], hub(name)] }); }
  for (const [von, nach, ein = 'e'] of verbindungen) { const e = pin(nach, ein); s.draehte.push({ id: 'd' + s.draehte.length, punkte: [[e.x, e.y], hub(von)] }); }
  return s;
}
const kette = (...glieder) => regelkreis([['W1', 'f10.Sollwert'], ...glieder], glieder.map(([n], i) => [i ? glieder[i - 1][0] : 'W1', n]));

test('regel: PT1 – Eckfrequenz 1/T, −3 dB, −45°, −20 dB/Dekade', () => {
  const s = kette(['G1', 't.PT1', { K: 2, T: 0.5 }]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', wmin: 0.01, wmax: 1000 });
  assert.equal(e.fehler, undefined, e.fehler); assert.equal(e.achse, 'w');
  const k = e.kennwerte;
  nah(k.dbAnfang, 20 * Math.log10(2), 1e-3);
  rel(k.grenz[0].x, 2, 2e-3, 'ωE'); nah(k.grenz[0].phi, -45, 0.2);
  nah(k.steigungEnde, -20, 0.3);
  rel(e.asymptoten.ecken[0], 2, 0.02);
});

test('regel: PT2 – ω0 = 1/T, φ(ω0) = −90°, |G(ω0)| = K/(2D), Resonanz, −40 dB/Dekade', () => {
  const D = 0.2, T = 0.1, s = kette(['G1', 't.PT2', { K: 1, T, D }]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', wmin: 0.1, wmax: 1000, proDekade: 200 });
  const i = e.x.findIndex((w) => w >= 10 - 1e-9);
  rel(e.x[i], 10, 1e-9); nah(e.phi[i], -90, 1e-6); nah(e.db[i], 20 * Math.log10(1 / (2 * D)), 1e-6);
  const k = e.kennwerte;
  rel(k.resonanz, 10 * Math.sqrt(1 - 2 * D * D), 2e-3, 'ωr');                         // 9,592 s⁻¹
  nah(k.ueberhoehung, 20 * Math.log10(1 / (2 * D * Math.sqrt(1 - D * D))), 0.01, 'Überhöhung');   // 8,136 dB
  nah(k.steigungEnde, -40, 0.5); nah(e.phi.at(-1), -180, 2);
  assert.deepEqual(e.asymptoten.stuecke.map((x) => x.steigung), [0, -40]);
  rel(e.asymptoten.ecken[0], 10, 0.02);
});

test('regel: I-Glied – Phase −90°, −20 dB/Dekade, |G| = 1 bei ω = K_I', () => {
  const s = kette(['G1', 't.I', { KI: 5 }]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', wmin: 0.01, wmax: 100 });
  for (const p of e.phi) nah(p, -90, 1e-9);
  nah(e.kennwerte.steigungAnfang, -20, 1e-6); nah(e.kennwerte.steigungEnde, -20, 1e-6);
  const i = e.x.findIndex((w) => w >= 1 - 1e-9); rel(e.x[i], 1, 1e-9); nah(e.db[i], 20 * Math.log10(5), 1e-9);
});

test('regel: Totzeit – Betrag 1, Phase −ω·Tt (stetig über −360° hinaus)', () => {
  const Tt = 0.5, s = kette(['G1', 't.Tt', { Tt, K: 1 }]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', wmin: 0.1, wmax: 30 });
  for (let i = 0; i < e.x.length; i++) { nah(e.db[i], 0, 1e-9); nah(e.phi[i], -e.x[i] * Tt * 180 / Math.PI, 1e-6, `φ bei ω = ${e.x[i]}`); }
  assert.ok(e.phi.at(-1) < -800);
});

test('regel: offener Kreis PI·PT1 – Durchtrittsfrequenz und Phasenreserve von Hand', () => {
  // G0 = K_P·(1 + jωT_n)/(jωT_n) · 1/(1 + jωT_1) mit K_P = 1, T_n = 1 s, T_1 = 0,25 s
  // |G0| = 1: (1 + ω²) = ω²·(1 + ω²·T_1²) → ω⁴·T_1² = 1 → ω_D = 1/√T_1 = 2 s⁻¹
  // φ(ω_D) = −90° + arctan 2 − arctan 0,5 = −53,13° → φ_R = 180° − 53,13° = 126,87°
  const s = regelkreis([['W1', 'f10.Sollwert'], ['K1', 'f10.Summe2'], ['R1', 't.PI', { KP: 1, Tn: 1 }], ['G1', 't.PT1', { K: 1, T: 0.25 }], ['P1', 'f10.Anzeige']],
    [['W1', 'K1', 'a'], ['K1', 'R1'], ['R1', 'G1'], ['G1', 'K1', 'b'], ['G1', 'P1']]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', offen: true, wmin: 0.01, wmax: 100, proDekade: 200 });
  assert.equal(e.fehler, undefined, e.fehler); assert.equal(e.offen, true);
  const k = e.kennwerte;
  rel(k.durchtritt, 2, 2e-3, 'ωD');
  nah(k.phasenreserve, 180 - 90 + Math.atan(2) * 180 / Math.PI - Math.atan(0.5) * 180 / Math.PI, 0.05, 'φR');   // 126,87°
  assert.equal(k.amplitudenreserve, Infinity); assert.equal(k.stabil, true);
  nah(e.phi[0], -90 + Math.atan(0.01) * 180 / Math.PI - Math.atan(0.0025) * 180 / Math.PI, 1e-6, 'Phase beginnt bei −90°');
  nah(k.steigungAnfang, -20, 0.3);
  // geschlossen: G_w = G0/(1 + G0) → 1 (0 dB) bei kleinen ω (I-Anteil)
  const g = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', offen: false, wmin: 0.01, wmax: 100 });
  nah(g.db[0], 0, 0.01);
  // Anzeige am Ausgang liefert dasselbe
  const a = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'P1', offen: true, wmin: 0.01, wmax: 100, proDekade: 200 });
  rel(a.kennwerte.durchtritt, 2, 2e-3);
});

test('regel: offener Kreis mit Phasenschnitt – Amplitudenreserve (PT1³)', () => {
  // G0 = K/(1 + jωT)³, T = 1 s, K = 2: φ = −180° bei ω_π = tan 60°/T = √3 s⁻¹, |G0(ω_π)| = 2/8 → A_R = 20·lg 4 = 12,04 dB
  const s = regelkreis([['W1', 'f10.Sollwert'], ['K1', 'f10.Summe2'], ['G1', 't.PT1', { K: 2, T: 1 }], ['G2', 't.PT1', { K: 1, T: 1 }], ['G3', 't.PT1', { K: 1, T: 1 }]],
    [['W1', 'K1', 'a'], ['K1', 'G1'], ['G1', 'G2'], ['G2', 'G3'], ['G3', 'K1', 'b']]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G3', offen: true, wmin: 0.01, wmax: 100, proDekade: 200 });
  const k = e.kennwerte;
  rel(k.phasenschnitt, Math.sqrt(3), 2e-3, 'ωπ'); nah(k.amplitudenreserve, 20 * Math.log10(4), 0.01, 'AR');
  // ω_D: 4 = (1 + ω²)³ → ω_D = √(4^{1/3} − 1) = 0,7664 s⁻¹
  rel(k.durchtritt, Math.sqrt(4 ** (1 / 3) - 1), 2e-3, 'ωD');
  nah(k.phasenreserve, 180 - 3 * Math.atan(k.durchtritt) * 180 / Math.PI, 0.05);
});

test('regel: geschlossener Kreis P·PT1 – Verstärkung K/(1+K) bei ω → 0, Eckfrequenz (1+K)/T', () => {
  const s = regelkreis([['W1', 'f10.Sollwert'], ['K1', 'f10.Summe2'], ['R1', 't.P', { K: 4 }], ['G1', 't.PT1', { K: 1, T: 1 }]],
    [['W1', 'K1', 'a'], ['K1', 'R1'], ['R1', 'G1'], ['G1', 'K1', 'b']]);
  const e = frequenzgang(s, katalog, { ein: 'W1', aus: 'G1', offen: false, wmin: 0.01, wmax: 1000 });
  assert.equal(e.offen, false);
  nah(Math.hypot(e.re[0], e.im[0]), 4 / 5, 1e-4, 'K/(1+K)');
  rel(e.kennwerte.grenz[0].x, 5, 2e-3, 'ωg');
  // Vorzeichen des Vergleichers: mit „+“ Mitkopplung → K/(1−K) = −4/3
  s.bauteile.find((b) => b.name === 'K1').p.sb = '+';
  const m = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1', wmin: 0.01, wmax: 1000 });
  nah(m.re[0], -4 / 3, 1e-3);
});

test('regel: nichtlineare Glieder im Pfad → Meldung, außerhalb egal', () => {
  const s = regelkreis([['W1', 'f10.Sollwert'], ['N1', 'f10.Begrenzer'], ['G1', 't.PT1'], ['N2', 'f10.Zweipunkt'], ['P1', 'f10.Anzeige']],
    [['W1', 'N1'], ['N1', 'G1'], ['W1', 'N2'], ['G1', 'P1']]);
  const e = frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'G1' });
  assert.equal(e.fehler, 'nichtlinear'); assert.deepEqual(e.wer, ['N1']);
  // ab dem Ausgang des Begrenzers angeregt: linear
  const f = frequenzgangRegel(s, katalog, { ein: 'N1', aus: 'P1', wmin: 0.001, wmax: 10 });
  assert.equal(f.fehler, undefined); nah(f.kennwerte.dbAnfang, 0, 0.01);
  assert.equal(frequenzgangRegel(s, katalog, { ein: 'W1', aus: 'N2' }).fehler, 'nichtlinear');
  assert.equal(frequenzgangRegel(s, katalog, { ein: 'G1', aus: 'N1' }).fehler, 'kein_pfad');
  assert.equal(frequenzgangRegel(s, katalog, { ein: 'X', aus: 'G1' }).fehler, 'ein_fehlt');
  // Bereich aus den Zeitkonstanten
  const b = bereichRegel(s, katalog); assert.ok(b.wmin <= 0.01 && b.wmax >= 100, JSON.stringify(b));
  // Summierstelle: Vorzeichen als Faktoren, Anzeige als fester Faktor 1
  const p = blockplan(regelkreis([['W1', 'f10.Sollwert'], ['K1', 'f10.Summe2', { sa: '+', sb: '-' }], ['P1', 'f10.Anzeige']], [['W1', 'K1', 'a'], ['K1', 'P1']]), katalog);
  assert.deepEqual(p.bl.slice(0, 2).map((x) => x.art?.art), ['quelle', 'vz']);
  assert.ok(['fest', 'G'].includes(p.bl[2].art?.art));
  assert.deepEqual(p.bl[1].art.g, [1, -1]);
});

// Sobald die Blöcke des Bereichs f10 ein G haben, müssen sie zu den Formeln passen
test('regel: G der f10-Blöcke (falls vorhanden) passt zu den Formeln', (t) => {
  const pruefe = (typ, p, w, soll) => {
    const d = echt[typ], G = d?.G ?? d?.signal?.G; if (typeof G !== 'function') return false;
    const z = G({ ...Object.fromEntries((d.param ?? []).map((q) => [q.id, q.std])), ...p }, w);
    nah(z.re, soll.re, 1e-9 * (1 + Math.abs(soll.re)), typ + ' Re'); nah(z.im, soll.im, 1e-9 * (1 + Math.abs(soll.im)), typ + ' Im');
    return true;
  };
  let n = 0;
  n += pruefe('f10.P', { KP: 3 }, 2, K(3, 0));
  n += pruefe('f10.PT1', { K: 2, T: 0.5 }, 2, durch(K(2, 0), K(1, 1)));
  n += pruefe('f10.I', { angabe: 'KI', KI: 4 }, 2, K(0, -2));
  n += pruefe('f10.PTt', { Tt: 0.5, K: 1 }, 2, K(Math.cos(1), -Math.sin(1)));
  n += pruefe('f10.PI', { KP: 2, Tn: 1 }, 2, mal(K(2, 0), K(1, -0.5)));
  if (!n) t.skip('Blöcke haben noch kein G');
});
