// Bauteile der Regelungstechnik: Signalquellen, Summierstellen, Übertragungsglieder, Regler, Anzeige.
// Blockschaltzeichen nach DIN EN 60027-6: Rechteck mit der Sprungantwort als kleines Bild, Eingang links, Ausgang rechts.
// Zustände werden exakt (Halteglied nullter Ordnung) fortgeschrieben, damit Sprungantworten stimmen.
import { L, R, K, P, T } from '../../core/symbol.js';
import { fmt } from '../../core/einheit.js';
import { K as C, plus, mal, durch, skal } from '../../core/komplex.js';

const N = (de, fr) => ({ de, fr });
const EA = [{ id: 'e', x: -40, y: 0 }, { id: 'y', x: 40, y: 0 }];
const AUS = [{ id: 'y', x: 40, y: 0 }];
const BOX = [-30, -24, 30, 24];
const begrenze = (v, p) => (p.begr ? Math.min(p.ymax, Math.max(p.ymin, v)) : v);

// ------------------------------------------------------------ Zeichnen
const rahmen = () => R(-30, -24, 60, 48);
const achsen = () => L(-24, 16, 26, 16) + L(-22, 20, -22, -20);
// Punkte [u, v] mit u = 0 … 1 (Zeit) und v = 0 … 1 (Wert) → Pfad im Block
const pfad = (pkt) => P('M' + pkt.map(([u, v]) => `${(-22 + 46 * u).toFixed(1)} ${(16 - 28 * Math.max(-0.3, Math.min(1.25, v))).toFixed(1)}`).join('L'));
const kurve = (fn, u0 = 0.1, n = 30, anfang = true) => { const pkt = anfang ? [[0, 0], [u0, 0]] : []; for (let k = 0; k <= n; k++) { const u = u0 + (1 - u0) * k / n; pkt.push([u, fn(u - u0)]); } return pfad(pkt); };
const sprungBild = (h = 0.6, u0 = 0.1) => pfad([[0, 0], [u0, 0], [u0, h], [1, h]]);
const glied = (bild) => (b) => L(-40, 0, -30, 0) + L(30, 0, 40, 0) + rahmen() + achsen() + bild(b.p);
const quelleZ = (bild) => (b) => L(30, 0, 40, 0) + rahmen() + bild(b.p);

// Sprungantwort eines PT2-Glieds für das Bild (numerisch, normierte Zeit)
function pt2Bild(p) {
  let D = p.form === 'T1T2' ? (p.T1 + p.T2) / (2 * Math.sqrt(p.T1 * p.T2)) : p.D; D = Math.max(0.05, Math.min(D, 4));
  let x = 0, v = 0; const pkt = [[0, 0], [0.1, 0]], h = 0.01;
  for (let k = 1; k <= 300; k++) { const a = 1 - x - 2 * D * v; v += a * h * 4; x += v * h * 4; if (k % 10 === 0) pkt.push([0.1 + 0.9 * k / 300, 0.6 * x]); }
  return pfad(pkt);
}

// ------------------------------------------------------------ Rechnen
// Exakte Diskretisierung x' = A x + B u (2 Zustände) für den Schritt dt: Taylor-Reihe mit Teilschritten
function diskret(A, B, dt) {
  const n = 2, norm = Math.max(...A.map((r) => Math.abs(r[0]) + Math.abs(r[1]))), m = Math.max(1, Math.ceil(norm * dt / 0.05)), h = dt / m;
  const mul = (X, Y) => X.map((r, i) => Y[0].map((_, j) => r.reduce((s, _, k) => s + X[i][k] * Y[k][j], 0)));
  const I = [[1, 0], [0, 1]], M = A.map((r) => r.map((v) => v * h));
  let Ps = I.map((r) => [...r]), S = I.map((r) => r.map((v) => v * h)), Mk = I, f = 1;
  for (let k = 1; k <= 14; k++) { Mk = mul(Mk, M); f *= k; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { Ps[i][j] += Mk[i][j] / f; S[i][j] += Mk[i][j] * h / (f * (k + 1)); } }
  const Gs = [S[0][0] * B[0] + S[0][1] * B[1], S[1][0] * B[0] + S[1][1] * B[1]];
  let Ph = I, G = [0, 0];
  for (let k = 0; k < m; k++) { G = [Ps[0][0] * G[0] + Ps[0][1] * G[1] + Gs[0], Ps[1][0] * G[0] + Ps[1][1] * G[1] + Gs[1]]; Ph = mul(Ps, Ph); }
  return { Ph, G };
}
function schritt2(z, A, B, u, dt) {
  const key = A.flat().join() + '|' + B.join() + '|' + dt;
  if (z.key !== key) { z.key = key; z.d = diskret(A, B, dt); }
  const { Ph, G } = z.d, [a, b] = z.x;
  z.x = [Ph[0][0] * a + Ph[0][1] * b + G[0] * u, Ph[1][0] * a + Ph[1][1] * b + G[1] * u];
}
const pt1 = (x, u, T, dt) => { const a = Math.exp(-dt / Math.max(T, 1e-6)); return a * x + (1 - a) * u; };

// ------------------------------------------------------------ Frequenzgang G(jω) (für Bode-Diagramm und Ortskurve)
// Jede lineare Blockdefinition trägt G(p, w) → {re, im} mit den Parametern p und der Kreisfrequenz w in rad/s.
// Nichtlineare Blöcke (Zweipunkt, Dreipunkt, Begrenzer, Totzone, Multiplizierer) haben kein G. Begrenzungen (begr) bleiben unberücksichtigt.
const EINS = C(1, 0);
const jw = (w) => C(0, w);
const pt1G = (w, T) => durch(EINS, C(1, w * T));                         // 1/(1 + jωT)
const dG = (w, Tv, T1) => (T1 > 0 ? durch(C(0, w * Tv), C(1, w * T1)) : C(0, w * Tv));   // jωT_v/(1 + jωT_1), T_1 = 0: ideal
const iG = (w, Ki) => C(0, -Ki / Math.max(w, 1e-12));                     // K_I/(jω)

// ------------------------------------------------------------ Parameter
const Z = (id, de, fr, einheit, std, mehr = {}) => ({ id, name: N(de, fr), einheit, std, lauf: true, ...mehr });
const BEGR = [
  { id: 'begr', name: N('Stellgrößenbegrenzung', 'Limitation de la grandeur de réglage'), art: 'bool', std: false },
  Z('ymax', 'Obergrenze y_max', 'Limite haute y_max', '', 10), Z('ymin', 'Untergrenze y_min', 'Limite basse y_min', '', -10)];
const VZ = [{ w: '+', name: N('+', '+') }, { w: '-', name: N('−', '−') }];
const vz = (s) => (s === '-' ? -1 : 1);

// ------------------------------------------------------------ Quellen
const quellen = [
  { typ: 'f10.Sprung', kb: 'G', name: N('Sprung', 'Échelon'), steckbrief: 'f10.sprung',
    param: [Z('h', 'Sprunghöhe', 'Hauteur de l’échelon', '', 1), Z('t0', 'Zeitpunkt', 'Instant', 's', 0, { min: 0 })],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p, t) => [t >= p.t0 - 1e-9 ? p.h : 0] }, bild: () => achsen() + sprungBild() },
  { typ: 'f10.Rampe', kb: 'G', name: N('Rampe', 'Rampe'), steckbrief: 'f10.rampe',
    param: [Z('m', 'Anstieg', 'Pente', '1/s', 1), Z('t0', 'Beginn', 'Début', 's', 0, { min: 0 })],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p, t) => [t >= p.t0 ? p.m * (t - p.t0) : 0] }, bild: () => achsen() + pfad([[0, 0], [0.1, 0], [1, 0.95]]) },
  { typ: 'f10.Sinus', kb: 'G', name: N('Sinus', 'Sinus'), steckbrief: 'f10.sinus',
    param: [Z('A', 'Amplitude', 'Amplitude', '', 1), Z('f', 'Frequenz', 'Fréquence', 'Hz', 1, { min: 0.001 }), Z('off', 'Gleichanteil', 'Composante continue', '', 0)],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p, t) => [p.off + p.A * Math.sin(2 * Math.PI * p.f * t)] },
    bild: () => L(-24, 0, 26, 0) + L(-22, 20, -22, -20) + P('M-22 0 Q-16 -26 -10 0 T2 0 T14 0 T26 0') },
  { typ: 'f10.Rechteck', kb: 'G', name: N('Rechteck', 'Signal rectangulaire'), steckbrief: 'f10.rechteck',
    param: [Z('hoch', 'Oberer Wert', 'Valeur haute', '', 1), Z('tief', 'Unterer Wert', 'Valeur basse', '', 0), Z('f', 'Frequenz', 'Fréquence', 'Hz', 0.5, { min: 0.001 }), Z('tast', 'Tastgrad', 'Rapport cyclique', '', 0.5, { min: 0, max: 1 })],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p, t) => { const r = (t * p.f) % 1; return [r < p.tast - 1e-9 ? p.hoch : p.tief]; } },
    bild: () => achsen() + pfad([[0, 0.7], [0.25, 0.7], [0.25, 0], [0.5, 0], [0.5, 0.7], [0.75, 0.7], [0.75, 0], [1, 0]]) },
  { typ: 'f10.Konstante', kb: 'G', name: N('Konstante', 'Constante'), steckbrief: 'f10.konstante',
    param: [Z('c', 'Wert', 'Valeur', '', 1)],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p) => [p.c] }, bild: () => achsen() + pfad([[0, 0.6], [1, 0.6]]) },
  { typ: 'f10.Sollwert', kb: 'G', name: N('Sollwert (Führungsgröße w)', 'Consigne (grandeur de référence w)'), steckbrief: 'f10.sollwert',
    param: [Z('w', 'Sollwert w', 'Consigne w', '', 1, { regler: true, min: -10, max: 10, schritt: 0.1 })],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p) => [p.w] }, bild: () => T(0, 6, 'w', { gr: 18 }) + L(-20, 14, 20, 14) },
  { typ: 'f10.Stoerung', kb: 'G', name: N('Störgröße z (Sprung)', 'Grandeur perturbatrice z (échelon)'), steckbrief: 'f10.stoerung',
    param: [Z('h', 'Sprunghöhe', 'Hauteur de l’échelon', '', 1), Z('t0', 'Zeitpunkt', 'Instant', 's', 1, { min: 0 })],
    signal: { ein: [], aus: ['y'], direkt: true, y: (e, z, p, t) => [t >= p.t0 - 1e-9 ? p.h : 0] }, bild: () => T(-14, -6, 'z', { gr: 14 }) + achsen() + sprungBild(0.5, 0.45) },
].map((d) => ({ ...d, gruppe: 'quellen', pins: AUS, box: [-30, -24, 40, 24], zeichne: quelleZ(d.bild) }));

// ------------------------------------------------------------ Summierstellen
const summeZ = (n) => (b) => {
  const p = b.p, s = (v) => (v === '-' ? '−' : '+');
  return K(0, 0, 12) + L(-40, 0, -12, 0) + L(0, 12, 0, 40) + L(12, 0, 40, 0) + (n === 3 ? L(0, -40, 0, -12) : '')
    + T(-20, -5, s(p.sa), { gr: 13 }) + T(9, 28, s(p.sb), { gr: 13 }) + (n === 3 ? T(9, -18, s(p.sc), { gr: 13 }) : '');
};
const summen = [
  { typ: 'f10.Summe2', kb: 'K', name: N('Summierstelle (2 Eingänge)', 'Comparateur / sommateur (2 entrées)'), gruppe: 'verknuepfung', steckbrief: 'f10.summe',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 0, y: 40 }, { id: 'y', x: 40, y: 0 }], box: [-40, -14, 40, 40],
    param: [{ id: 'sa', name: N('Vorzeichen links', 'Signe gauche'), art: 'wahl', std: '+', wahl: VZ }, { id: 'sb', name: N('Vorzeichen unten', 'Signe bas'), art: 'wahl', std: '-', wahl: VZ }],
    // Blockmodell: y = s_a·a + s_b·b; vorzeichen(p) nennt s je Eingang (Vergleicher: a = w mit +, b = x mit −); G(p, w, pin) = s_pin
    vorzeichen: (p) => ({ a: vz(p.sa), b: vz(p.sb) }), G: (p, w, pin = 'a') => C(vz(pin === 'b' ? p.sb : p.sa), 0),
    signal: { ein: ['a', 'b'], aus: ['y'], direkt: true, y: (e, z, p) => [vz(p.sa) * e[0] + vz(p.sb) * e[1]] }, zeichne: summeZ(2) },
  { typ: 'f10.Summe3', kb: 'K', name: N('Summierstelle (3 Eingänge)', 'Sommateur (3 entrées)'), gruppe: 'verknuepfung', steckbrief: 'f10.summe',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 0, y: 40 }, { id: 'c', x: 0, y: -40 }, { id: 'y', x: 40, y: 0 }], box: [-40, -40, 40, 40],
    param: [{ id: 'sa', name: N('Vorzeichen links', 'Signe gauche'), art: 'wahl', std: '+', wahl: VZ }, { id: 'sb', name: N('Vorzeichen unten', 'Signe bas'), art: 'wahl', std: '-', wahl: VZ },
      { id: 'sc', name: N('Vorzeichen oben', 'Signe haut'), art: 'wahl', std: '+', wahl: VZ }],
    vorzeichen: (p) => ({ a: vz(p.sa), b: vz(p.sb), c: vz(p.sc) }), G: (p, w, pin = 'a') => C(vz(pin === 'b' ? p.sb : pin === 'c' ? p.sc : p.sa), 0),
    signal: { ein: ['a', 'b', 'c'], aus: ['y'], direkt: true, y: (e, z, p) => [vz(p.sa) * e[0] + vz(p.sb) * e[1] + vz(p.sc) * e[2]] }, zeichne: summeZ(3) },
  // Multiplizierer: y = K · a · b (nichtlinear, deshalb ohne G)
  { typ: 'f10.Mult', kb: 'K', name: N('Multiplizierer', 'Multiplicateur'), gruppe: 'verknuepfung', steckbrief: 'f10.mult',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 0, y: 40 }, { id: 'y', x: 40, y: 0 }], box: [-40, -14, 40, 40],
    param: [Z('K', 'Faktor K', 'Facteur K', '', 1)],
    signal: { ein: ['a', 'b'], aus: ['y'], direkt: true, y: (e, z, p) => [p.K * e[0] * e[1]] },
    zeichne: () => K(0, 0, 12) + L(-40, 0, -12, 0) + L(0, 12, 0, 40) + L(12, 0, 40, 0) + L(-7, -7, 7, 7) + L(-7, 7, 7, -7) },
];

// ------------------------------------------------------------ Übertragungsglieder
const ki = (p) => (p.angabe === 'TI' ? 1 / Math.max(p.TI, 1e-6) : p.KI);
const pt2Werte = (p) => {
  if (p.form === 'T1T2') { const T1 = Math.max(p.T1, 1e-4), T2 = Math.max(p.T2, 1e-4), Tq = Math.sqrt(T1 * T2); return { T: Tq, D: (T1 + T2) / (2 * Tq) }; }
  return { T: Math.max(p.T, 1e-4), D: Math.max(p.D, 0) };
};
const glieder = [
  { typ: 'f10.P', kb: 'G', name: N('P-Glied', 'Élément P'), steckbrief: 'f10.p', param: [Z('KP', 'Proportionalbeiwert K_P', 'Coefficient proportionnel K_P', '', 2)],
    G: (p) => C(p.KP, 0), signal: { ein: ['e'], aus: ['y'], direkt: true, y: (e, z, p) => [p.KP * e[0]] }, bild: () => sprungBild() },
  { typ: 'f10.I', kb: 'G', name: N('I-Glied', 'Élément I'), steckbrief: 'f10.i',
    param: [{ id: 'angabe', name: N('Angabe', 'Donnée'), art: 'wahl', std: 'KI', wahl: [{ w: 'KI', name: N('Integrierbeiwert K_I', 'Coefficient d’intégration K_I') }, { w: 'TI', name: N('Integrierzeit T_I', 'Temps d’intégration T_I') }] },
      Z('KI', 'Integrierbeiwert K_I', 'Coefficient d’intégration K_I', '1/s', 1), Z('TI', 'Integrierzeit T_I', 'Temps d’intégration T_I', 's', 1, { min: 0.001 }), Z('y0', 'Anfangswert', 'Valeur initiale', '', 0)],
    G: (p, w) => iG(w, ki(p)), signal: { ein: ['e'], aus: ['y'], direkt: false, init: (p) => ({ x: p.y0 ?? 0 }), y: (e, z) => [z.x], nach: (e, z, p, dt) => { z.x += ki(p) * e[0] * dt; } },
    bild: () => kurve((u) => 1.1 * u) },
  { typ: 'f10.D', kb: 'G', name: N('D-Glied (ideal oder mit Verzögerung T_1)', 'Élément D (idéal ou avec retard T_1)'), steckbrief: 'f10.d',
    param: [Z('KD', 'Differenzierbeiwert K_D', 'Coefficient de dérivation K_D', 's', 1), Z('T1', 'Verzögerung T_1 (0 = ideal)', 'Retard T_1 (0 = idéal)', 's', 0.1, { min: 0 })],
    G: (p, w) => dG(w, p.KD, p.T1), signal: { ein: ['e'], aus: ['y'], direkt: true, init: () => ({ x: 0, alt: 0 }),
      y: (e, z, p, t, dt) => [p.T1 > 0 ? p.KD / p.T1 * (e[0] - z.x) : p.KD * (e[0] - z.alt) / dt],
      nach: (e, z, p, dt) => { z.x = pt1(z.x, e[0], p.T1, dt); z.alt = e[0]; } },
    bild: () => kurve((u) => Math.exp(-u / 0.1)) },
  { typ: 'f10.PT1', kb: 'G', name: N('PT1-Glied', 'Élément PT1'), steckbrief: 'f10.pt1',
    param: [Z('K', 'Proportionalbeiwert K', 'Gain K', '', 1), Z('T', 'Zeitkonstante T', 'Constante de temps T', 's', 1, { min: 0.001 })],
    G: (p, w) => skal(pt1G(w, p.T), p.K), signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ x: 0 }), y: (e, z, p) => [p.K * z.x], nach: (e, z, p, dt) => { z.x = pt1(z.x, e[0], p.T, dt); } },
    bild: () => kurve((u) => 0.9 * (1 - Math.exp(-u / 0.2))) },
  { typ: 'f10.PT2', kb: 'G', name: N('PT2-Glied', 'Élément PT2'), steckbrief: 'f10.pt2',
    param: [{ id: 'form', name: N('Angabe', 'Donnée'), art: 'wahl', std: 'D', wahl: [{ w: 'D', name: N('Zeitkonstante T und Dämpfung D', 'Constante de temps T et amortissement D') }, { w: 'T1T2', name: N('Zwei Zeitkonstanten T_1, T_2', 'Deux constantes de temps T_1, T_2') }] },
      Z('K', 'Proportionalbeiwert K', 'Gain K', '', 1), Z('T', 'Zeitkonstante T = 1/ω_0', 'Constante de temps T = 1/ω_0', 's', 0.1, { min: 0.001 }),
      Z('D', 'Dämpfung D', 'Amortissement D', '', 0.3, { min: 0 }), Z('T1', 'Zeitkonstante T_1', 'Constante de temps T_1', 's', 0.5, { min: 0.001 }), Z('T2', 'Zeitkonstante T_2', 'Constante de temps T_2', 's', 0.2, { min: 0.001 })],
    G: (p, w) => { const { T, D } = pt2Werte(p); return durch(C(p.K, 0), C(1 - w * w * T * T, 2 * D * T * w)); }, signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ x: [0, 0] }), y: (e, z, p) => [z.x[0]],
      nach: (e, z, p, dt) => { const { T, D } = pt2Werte(p); schritt2(z, [[0, 1], [-1 / (T * T), -2 * D / T]], [0, p.K / (T * T)], e[0], dt); } },
    bild: pt2Bild },
  { typ: 'f10.PTt', kb: 'G', name: N('Totzeitglied (PTt)', 'Élément à retard pur (PTt)'), steckbrief: 'f10.ptt',
    param: [Z('Tt', 'Totzeit T_t', 'Temps mort T_t', 's', 0.5, { min: 0.001 }), Z('K', 'Proportionalbeiwert K', 'Gain K', '', 1)],
    G: (p, w) => C(p.K * Math.cos(w * p.Tt), -p.K * Math.sin(w * p.Tt)), signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ buf: null, i: 0 }), y: (e, z, p) => [z.buf ? p.K * z.buf[z.i] : 0],
      nach: (e, z, p, dt) => {
        const n = Math.max(1, Math.round(p.Tt / dt));
        if (!z.buf || z.buf.length !== n) { z.buf = new Float64Array(n); z.i = 0; }
        z.buf[z.i] = e[0]; z.i = (z.i + 1) % n;
      } },
    bild: () => sprungBild(0.6, 0.45) },
  { typ: 'f10.IT1', kb: 'G', name: N('IT1-Glied', 'Élément IT1'), steckbrief: 'f10.it1',
    param: [Z('KI', 'Integrierbeiwert K_I', 'Coefficient d’intégration K_I', '1/s', 1), Z('T', 'Zeitkonstante T', 'Constante de temps T', 's', 0.5, { min: 0.001 })],
    G: (p, w) => mal(iG(w, p.KI), pt1G(w, p.T)), signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ x: [0, 0] }), y: (e, z) => [z.x[1]],
      nach: (e, z, p, dt) => { const T = Math.max(p.T, 1e-4); schritt2(z, [[-1 / T, 0], [p.KI, 0]], [1 / T, 0], e[0], dt); } },
    bild: () => kurve((u) => 1.2 * (u - 0.15 * (1 - Math.exp(-u / 0.15)))) },
  // PTn: n gleiche PT1-Glieder hintereinander, G = K/(1 + jωT)^n
  { typ: 'f10.PTn', kb: 'G', name: N('PTn-Glied (n gleiche Zeitkonstanten)', 'Élément PTn (n constantes de temps égales)'), steckbrief: 'f10.ptn',
    param: [Z('K', 'Proportionalbeiwert K', 'Gain K', '', 1), Z('T', 'Zeitkonstante T je Stufe', 'Constante de temps T par étage', 's', 0.5, { min: 0.001 }),
      Z('n', 'Ordnung n', 'Ordre n', '', 3, { min: 1, max: 10, schritt: 1 })],
    G: (p, w) => { let g = C(p.K, 0); const n = Math.max(1, Math.round(p.n)); for (let k = 0; k < n; k++) g = mal(g, pt1G(w, p.T)); return g; },
    signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ x: [] }), y: (e, z, p) => [p.K * (z.x[Math.max(1, Math.round(p.n)) - 1] ?? 0)],
      nach: (e, z, p, dt) => { const n = Math.max(1, Math.round(p.n)); let u = e[0]; for (let k = 0; k < n; k++) { const a = z.x[k] ?? 0; z.x[k] = pt1(a, u, p.T, dt); u = a; } } },
    bild: () => kurve((u) => 0.9 * (1 - Math.exp(-u / 0.12) * (1 + u / 0.12 + (u / 0.12) ** 2 / 2))) },
  // Allpass 1. Ordnung: G = K · (1 − jωT)/(1 + jωT) = K · (2/(1 + jωT) − 1); Betrag K bei allen Frequenzen, Phase −2·arctan(ωT)
  { typ: 'f10.Allpass', kb: 'G', name: N('Allpass 1. Ordnung', 'Passe-tout du 1er ordre'), steckbrief: 'f10.allpass',
    param: [Z('K', 'Proportionalbeiwert K', 'Gain K', '', 1), Z('T', 'Zeitkonstante T', 'Constante de temps T', 's', 0.5, { min: 0.001 })],
    G: (p, w) => skal(durch(C(1, -w * p.T), C(1, w * p.T)), p.K),
    signal: { ein: ['e'], aus: ['y'], direkt: true, init: () => ({ x: 0 }), y: (e, z, p) => [p.K * (2 * z.x - e[0])], nach: (e, z, p, dt) => { z.x = pt1(z.x, e[0], p.T, dt); } },
    bild: () => L(-24, 2, 26, 2) + P('M-22 2 L-17 2 L-17 14 ' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => `L${(-17 + 5 * k).toFixed(1)} ${(2 - 12 * (1 - 2 * Math.exp(-k / 2.5))).toFixed(1)}`).join(' ') + ' L26 -10') },
].map((d) => ({ ...d, gruppe: 'glieder', pins: EA, box: BOX, zeichne: glied(d.bild) }));

// ------------------------------------------------------------ Regler
// Integralanteil mit Begrenzung: nicht weiter aufintegrieren, solange die Stellgröße am Anschlag steht und e weiter hineintreibt
const integriere = (z, e, dt) => { if (!(z.sat > 0 && e > 0) && !(z.sat < 0 && e < 0)) z.i += e * dt; };
const satt = (z, roh, p) => { const y = begrenze(roh, p); z.sat = y < roh ? 1 : y > roh ? -1 : 0; return y; };
const dAnteil = (z, e, p, dt) => (p.Tv > 0 ? (p.T1 > 0 ? p.Tv / p.T1 * (e - z.d) : p.Tv * (e - z.alt) / dt) : 0);
const dNach = (z, e, p, dt) => { z.d = pt1(z.d, e, p.T1, dt); z.alt = e; };
const KP = Z('KP', 'Proportionalbeiwert K_P', 'Coefficient proportionnel K_P', '', 1, { min: 0 });
const TN = Z('Tn', 'Nachstellzeit T_n', 'Temps d’action intégrale T_n', 's', 1, { min: 0.001 });
const TV = Z('Tv', 'Vorhaltzeit T_v', 'Temps d’action dérivée T_v', 's', 0.2, { min: 0 });
const T1 = Z('T1', 'Verzögerung des D-Anteils T_1', 'Retard de l’action D T_1', 's', 0.02, { min: 0.001 });
const regler = [
  { typ: 'f10.PRegler', name: N('P-Regler', 'Régulateur P'), steckbrief: 'f10.p_regler', param: [KP, ...BEGR],
    G: (p) => C(p.KP, 0), signal: { ein: ['e'], aus: ['y'], direkt: true, y: (e, z, p) => [begrenze(p.KP * e[0], p)] }, bild: () => sprungBild(0.5) },
  { typ: 'f10.PI', name: N('PI-Regler', 'Régulateur PI'), steckbrief: 'f10.pi', param: [KP, TN, ...BEGR],
    G: (p, w) => skal(plus(EINS, iG(w, 1 / p.Tn)), p.KP), signal: { ein: ['e'], aus: ['y'], direkt: true, init: () => ({ i: 0, sat: 0 }), y: (e, z, p) => [satt(z, p.KP * (e[0] + z.i / p.Tn), p)], nach: (e, z, p, dt) => integriere(z, e[0], dt) },
    bild: () => pfad([[0, 0], [0.1, 0], [0.1, 0.3], [1, 1.1]]) },
  { typ: 'f10.PD', name: N('PD-Regler', 'Régulateur PD'), steckbrief: 'f10.pd', param: [KP, TV, T1, ...BEGR],
    G: (p, w) => skal(plus(EINS, dG(w, p.Tv, p.T1)), p.KP), signal: { ein: ['e'], aus: ['y'], direkt: true, init: () => ({ d: 0, alt: 0 }), y: (e, z, p, t, dt) => [begrenze(p.KP * (e[0] + dAnteil(z, e[0], p, dt)), p)], nach: (e, z, p, dt) => dNach(z, e[0], p, dt) },
    bild: () => pfad([[0, 0], [0.1, 0], [0.1, 1.1]]) + kurve((u) => 0.3 + 0.8 * Math.exp(-u / 0.08), 0.1, 30, false) },
  { typ: 'f10.PID', name: N('PID-Regler', 'Régulateur PID'), steckbrief: 'f10.pid', param: [KP, TN, TV, T1, ...BEGR],
    G: (p, w) => skal(plus(plus(EINS, iG(w, 1 / p.Tn)), dG(w, p.Tv, p.T1)), p.KP), signal: { ein: ['e'], aus: ['y'], direkt: true, init: () => ({ i: 0, sat: 0, d: 0, alt: 0 }),
      y: (e, z, p, t, dt) => [satt(z, p.KP * (e[0] + z.i / p.Tn + dAnteil(z, e[0], p, dt)), p)],
      nach: (e, z, p, dt) => { integriere(z, e[0], dt); dNach(z, e[0], p, dt); } },
    bild: () => pfad([[0, 0], [0.1, 0], [0.1, 1.1]]) + kurve((u) => 0.25 + 0.8 * Math.exp(-u / 0.06) + 0.8 * u, 0.1, 30, false) },
  { typ: 'f10.Zweipunkt', name: N('Zweipunktregler mit Hysterese', 'Régulateur tout ou rien avec hystérésis'), steckbrief: 'f10.zweipunkt',
    param: [Z('yEin', 'Stellgröße ein', 'Grandeur de réglage marche', '', 1), Z('yAus', 'Stellgröße aus', 'Grandeur de réglage arrêt', '', 0),
      Z('H', 'Schaltdifferenz (Hysterese)', 'Différentiel (hystérésis)', '', 2, { min: 0 })],
    signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ an: false }), y: (e, z, p) => [z.an ? p.yEin : p.yAus],
      nach: (e, z, p) => { if (e[0] > p.H / 2) z.an = true; else if (e[0] < -p.H / 2) z.an = false; } },
    zeichne: () => L(-40, 0, -30, 0) + L(30, 0, 40, 0) + rahmen() + L(-24, 0, 24, 0) + L(0, 20, 0, -20)
      + P('M-24 12 H6 V-12 H24') + P('M6 -12 H-6 V12') },
  { typ: 'f10.Begrenzer', name: N('Begrenzer', 'Limiteur'), steckbrief: 'f10.begrenzer',
    param: [Z('ymax', 'Obergrenze', 'Limite haute', '', 1), Z('ymin', 'Untergrenze', 'Limite basse', '', -1)],
    signal: { ein: ['e'], aus: ['y'], direkt: true, y: (e, z, p) => [Math.min(p.ymax, Math.max(p.ymin, e[0]))] },
    zeichne: () => L(-40, 0, -30, 0) + L(30, 0, 40, 0) + rahmen() + L(-24, 0, 24, 0) + L(0, 20, 0, -20) + P('M-24 12 H-10 L10 -12 H24') },
  { typ: 'f10.Dreipunkt', name: N('Dreipunktregler (Auf/Halt/Zu)', 'Régulateur à trois positions'), steckbrief: 'f10.dreipunkt',
    param: [Z('yAuf', 'Stellgröße Auf / Heizen', 'Grandeur de réglage ouvrir / chauffer', '', 1), Z('yZu', 'Stellgröße Zu / Kühlen', 'Grandeur de réglage fermer / refroidir', '', -1),
      Z('Xt', 'Tote Zone X_t (ganze Breite)', 'Zone morte X_t (largeur totale)', '', 0.2, { min: 0 }), Z('H', 'Schaltdifferenz (Hysterese)', 'Différentiel (hystérésis)', '', 0.02, { min: 0 })],
    signal: { ein: ['e'], aus: ['y'], direkt: false, init: () => ({ s: 0 }), y: (e, z, p) => [z.s > 0 ? p.yAuf : z.s < 0 ? p.yZu : 0],
      nach: (e, z, p) => { const a = p.Xt / 2, h = p.H / 2, v = e[0];
        if (v > a + h) z.s = 1; else if (v < -a - h) z.s = -1; else if (Math.abs(v) < a - h || (z.s > 0 && v < a - h) || (z.s < 0 && v > -a + h)) z.s = 0; } },
    zeichne: () => L(-40, 0, -30, 0) + L(30, 0, 40, 0) + rahmen() + L(-24, 0, 24, 0) + L(0, 20, 0, -20)
      + P('M-24 14 H-8 V0 H8 V-14 H24') },
  { typ: 'f10.Totzone', name: N('Totzone (Ansprechschwelle)', 'Zone morte (seuil de réponse)'), steckbrief: 'f10.totzone',
    param: [Z('b', 'Halbe Breite der Totzone', 'Demi-largeur de la zone morte', '', 0.5, { min: 0 })],
    signal: { ein: ['e'], aus: ['y'], direkt: true, y: (e, z, p) => { const v = e[0]; return [Math.abs(v) <= p.b ? 0 : v - Math.sign(v) * p.b]; } },
    zeichne: () => L(-40, 0, -30, 0) + L(30, 0, 40, 0) + rahmen() + L(-24, 0, 24, 0) + L(0, 20, 0, -20) + P('M-22 16 L-8 0 H8 L22 -16') },
].map((d) => ({ kb: 'K', gruppe: 'regler', pins: EA, box: BOX, zeichne: d.zeichne ?? glied(d.bild), ...d }));

// ------------------------------------------------------------ Schalter im Signalweg
// Geschlossen: y = e; offen: y = 0. „zu“ von Hand (auch im Lauf), „tUm“ > 0 schaltet zum Zeitpunkt t_um einmal um.
const schalter = [
  { typ: 'f10.Schalter', kb: 'S', name: N('Schalter im Signalweg', 'Interrupteur de signal'), gruppe: 'verknuepfung', steckbrief: 'f10.schalter',
    pins: EA, box: [-40, -20, 40, 12],
    param: [{ id: 'zu', name: N('Geschlossen', 'Fermé'), art: 'bool', std: true, lauf: true },
      Z('tUm', 'Umschalten bei t_um (0 = nie)', 'Commutation à t_um (0 = jamais)', 's', 0, { min: 0 })],
    G: (p) => C(p.zu ? 1 : 0, 0), signal: { ein: ['e'], aus: ['y'], direkt: true, y: (e, z, p, t) => [(!!p.zu !== (p.tUm > 0 && t >= p.tUm - 1e-9)) ? e[0] : 0] },
    zeichne: (b) => L(-40, 0, -16, 0) + L(16, 0, 40, 0) + K(-16, 0, 2) + K(16, 0, 2) + (b.p.zu ? L(-16, 0, 16, -2) : L(-16, 0, 14, -16)) },
];

// ------------------------------------------------------------ Anzeige
const anzeige = [
  { typ: 'f10.Anzeige', kb: 'P', name: N('Anzeige / Schreiber', 'Afficheur / enregistreur'), gruppe: 'anzeige', steckbrief: 'f10.anzeige', messgeraet: true,
    pins: EA, box: BOX, offenErlaubt: ['y'],
    param: [{ id: 'einheit', name: N('Einheit', 'Unité'), art: 'text', std: '' }],
    G: () => EINS, signal: { ein: ['e'], aus: ['y'], direkt: true, y: (e) => [e[0]] },
    anzeige: (b, sim, sprache = 'de') => { const w = sim.wert(b.id); return w ? fmt(w.e, b.p.einheit ?? '', 3, sprache) : ''; },
    zeichne: () => L(-40, 0, -30, 0) + L(30, 0, 40, 0) + rahmen() + R(-22, -16, 44, 28) + P('M-18 6 Q-12 -14 -6 0 T6 0 T18 -6') + L(-12, 20, 12, 20) },
];

export default [...quellen, ...summen, ...schalter, ...glieder, ...regler, ...anzeige];
