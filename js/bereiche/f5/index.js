// Bereich f5 – Drehstrom: Quelle, symmetrische Lasten in Stern und Dreieck, Motor als Ersatzlast, dreipoliger Schalter.
import { L, R, K, P, T } from '../../core/symbol.js';

const N = (de, fr) => ({ de, fr });
const W3 = Math.sqrt(3), W = (f) => 2 * Math.PI * f;

// Strangart: nur R, R-L oder R-C in Reihe
const STRANG = [{ id: 'art', name: N('Strang', 'Branche'), art: 'wahl', std: 'R', wahl: [{ w: 'R', name: N('nur R', 'R seule') }, { w: 'RL', name: N('R und L in Reihe', 'R et L en série') }, { w: 'RC', name: N('R und C in Reihe', 'R et C en série') }] },
  { id: 'R', name: N('Widerstand je Strang', 'Résistance par branche'), einheit: 'Ω', std: 100, min: 1e-3, lauf: true },
  { id: 'L', name: N('Induktivität je Strang', 'Inductance par branche'), einheit: 'H', std: 0.1, min: 0, lauf: true },
  { id: 'C', name: N('Kapazität je Strang', 'Capacité par branche'), einheit: 'F', std: 10e-6, min: 1e-12, lauf: true },
  { id: 'f', name: N('Netzfrequenz (für Anzeige)', 'Fréquence du réseau'), einheit: 'Hz', std: 50, min: 1 }];
// Ein Strang von a nach b: R immer, danach L, C oder ein Kurzschluss (AM) – immer genau ein innerer Knoten
const strang = (b, k, a, z, nr) => {
  const m = k.intern(), e = [{ id: 'r' + nr, art: 'R', a, b: m, R: b.p.R }];
  if (b.p.art === 'RL') e.push({ id: 'x' + nr, art: 'L', a: m, b: z, L: b.p.L });
  else if (b.p.art === 'RC') e.push({ id: 'x' + nr, art: 'C', a: m, b: z, C: b.p.C });
  else e.push({ id: 'x' + nr, art: 'AM', a: m, b: z });
  return e;
};
// Strangzeichen: Rechteck senkrecht (R) bzw. gefüllt mit Zusatzbuchstabe
const kasten = (x, y1, y2, art) => R(x - 7, y1, 14, y2 - y1, art === 'RL' ? 'fl' : '') + (art === 'RC' ? L(x - 7, y2 + 3, x + 7, y2 + 3) : '');
const beschr = (x, y, t) => T(x, y, t, { gr: 10 });

const bauteile = [
  { typ: 'f5.Quelle', kb: 'G', name: N('Drehstromquelle (Netz 230/400 V)', 'Source triphasée (réseau 230/400 V)'), gruppe: 'f5.quellen', quelle: true, bezugPin: 'N', steckbrief: 'f5.quelle',
    pins: [{ id: 'L1', x: 40, y: -60 }, { id: 'L2', x: 40, y: -20 }, { id: 'L3', x: 40, y: 20 }, { id: 'N', x: 40, y: 60 }], box: [-30, -80, 40, 80],
    param: [{ id: 'U', name: N('Strangspannung U_1N', 'Tension simple U_1N'), einheit: 'V', std: 230, min: 0, lauf: true }, { id: 'f', name: N('Frequenz', 'Fréquence'), einheit: 'Hz', std: 50, min: 0.001 }],
    // L1: 0°, L2: −120°, L3: +120° (Folge L1 → L2 → L3); Hauptelement = Strang L1
    netz: (b, k) => [{ art: 'U', a: k('L1'), b: k('N'), U: b.p.U, form: 'sin', f: b.p.f, phi: 0 },
      { id: 'u2', art: 'U', a: k('L2'), b: k('N'), U: b.p.U, form: 'sin', f: b.p.f, phi: -120 },
      { id: 'u3', art: 'U', a: k('L3'), b: k('N'), U: b.p.U, form: 'sin', f: b.p.f, phi: 120 }],
    // Kreis mit Sinus, „3~“ und Frequenz links im Kasten, Leiterbezeichnungen rechtsbündig an den Anschlüssen
    zeichne: (b) => R(-30, -80, 50, 160) + L(20, -60, 40, -60) + L(20, -20, 40, -20) + L(20, 20, 40, 20) + L(20, 60, 40, 60)
      + K(-10, -34, 12) + P('M-18 -34 Q-14 -43 -10 -34 T-2 -34') + T(-10, -2, '3~', { gr: 13 }) + T(-10, 14, `${String(+(b.p?.f ?? 50).toPrecision(3)).replace('.', ',')} Hz`, { gr: 9 })
      + [['L1', -56], ['L2', -16], ['L3', 24], ['N', 64]].map(([n, y]) => T(17, y, n, { gr: 10, anker: 'end' })).join('') },
  { typ: 'f5.Stern', kb: 'E', name: N('Symmetrische Last in Stern', 'Charge équilibrée en étoile'), gruppe: 'f5.lasten', steckbrief: 'f5.stern',
    pins: [{ id: 'U', x: -40, y: -80 }, { id: 'V', x: 0, y: -80 }, { id: 'W', x: 40, y: -80 }, { id: 'N', x: 80, y: -80 }], box: [-50, -80, 90, 30],
    param: STRANG, klemmen: { a: 'U', b: 'N', i: 'r1' },        // Anzeige: Strang U (U_1N, I_1)
    netz: (b, k) => [...strang(b, k, k('U'), k('N'), 1), ...strang(b, k, k('V'), k('N'), 2), ...strang(b, k, k('W'), k('N'), 3)],
    zeichne: (b) => [-40, 0, 40].map((x) => L(x, -80, x, -50) + kasten(x, -50, -10, b.p?.art) + L(x, -10, x, 20)).join('')
      + L(-40, 20, 80, 20) + L(80, 20, 80, -80) + K(0, 20, 3, 'fl') + beschr(-32, -66, 'U') + beschr(8, -66, 'V') + beschr(48, -66, 'W') + beschr(88, -66, 'N') },
  { typ: 'f5.Dreieck', kb: 'E', name: N('Symmetrische Last in Dreieck', 'Charge équilibrée en triangle'), gruppe: 'f5.lasten', steckbrief: 'f5.dreieck',
    pins: [{ id: 'U', x: -40, y: -80 }, { id: 'V', x: 0, y: -80 }, { id: 'W', x: 40, y: -80 }], box: [-50, -80, 50, 30],
    param: STRANG, klemmen: { a: 'U', b: 'V', i: 'r1' },        // Anzeige: Strang U–V (U_12, I_12)
    netz: (b, k) => [...strang(b, k, k('U'), k('V'), 1), ...strang(b, k, k('V'), k('W'), 2), ...strang(b, k, k('W'), k('U'), 3)],
    // Ecken: V oben (0,-50), U unten links (-40,20), W unten rechts (40,20)
    zeichne: (b) => { const fl = b.p?.art === 'RL' ? 'fl' : '';
      const k = (x, y, g) => `<g transform="translate(${x} ${y}) rotate(${g})">${R(-12, -6, 24, 12, fl)}</g>`;
      return L(0, -80, 0, -50) + L(-40, -80, -40, 20) + L(40, -80, 40, 20) + L(0, -50, 40, 20) + L(0, -50, -40, 20) + L(-40, 20, 40, 20)
        + k(-20, -15, 60.3) + k(20, -15, -60.3) + k(0, 20, 0) + K(0, -50, 3, 'fl') + K(-40, 20, 3, 'fl') + K(40, 20, 3, 'fl')
        + beschr(-32, -66, 'U') + beschr(8, -66, 'V') + beschr(48, -66, 'W'); } },
  { typ: 'f5.Motor', kb: 'M', name: N('Drehstrommotor (Ersatzlast)', 'Moteur triphasé (charge équivalente)'), gruppe: 'f5.lasten', steckbrief: 'f5.motor',
    pins: [{ id: 'U', x: -40, y: -60 }, { id: 'V', x: 0, y: -60 }, { id: 'W', x: 40, y: -60 }], box: [-50, -60, 50, 50],
    param: [{ id: 'Pn', name: N('Bemessungsleistung (Wellenleistung)', 'Puissance assignée (mécanique)'), einheit: 'W', std: 4000, min: 1 },
      { id: 'cos', name: N('Leistungsfaktor cos φ', 'Facteur de puissance cos φ'), einheit: '', std: 0.82, min: 0.05, max: 1 },
      { id: 'eta', name: N('Wirkungsgrad η', 'Rendement η'), einheit: '', std: 0.85, min: 0.05, max: 1 },
      { id: 'Un', name: N('Bemessungsspannung (Dreieck)', 'Tension assignée (triangle)'), einheit: 'V', std: 400, min: 1 },
      { id: 'schaltung', name: N('Schaltung', 'Couplage'), art: 'wahl', std: 'D', wahl: [{ w: 'D', name: N('Dreieck Δ', 'Triangle Δ') }, { w: 'Y', name: N('Stern Y', 'Étoile Y') }] },
      { id: 'f', name: N('Netzfrequenz', 'Fréquence du réseau'), einheit: 'Hz', std: 50, min: 1 }],
    // Bemessungsdaten gelten für Dreieck an Un: I_n = P_n/(η·√3·U_n·cos φ), Z_Str = U_n/(I_n/√3), R = Z·cos φ, X_L = Z·sin φ
    ersatz(p) { const In = p.Pn / (p.eta * W3 * p.Un * p.cos), Z = p.Un / (In / W3); return { In, R: Z * p.cos, L: Z * Math.sin(Math.acos(p.cos)) / W(p.f) }; },
    netz(b, k) {
      const e = this.ersatz(b.p), s = k.intern(), D = b.p.schaltung !== 'Y', el = [];
      const zu = [['U', 'V'], ['V', 'W'], ['W', 'U']];
      zu.forEach(([a, z], n) => { const m = k.intern(); el.push({ id: 'r' + (n + 1), art: 'R', a: k(a), b: m, R: e.R }, { id: 'x' + (n + 1), art: 'L', a: m, b: D ? k(z) : s, L: e.L }); });
      return el;
    },
    takt(b, w, sim) { const r = sim.wert(b.id + '.r1'); return r && Math.abs(r.i) > 0.05 * this.ersatz(b.p).In ? 1 : 0; },
    zeichne: (b) => L(-40, -60, -40, -40) + L(-40, -40, -21, -21) + L(0, -60, 0, -30) + L(40, -60, 40, -40) + L(40, -40, 21, -21)
      + K(0, 0, 30) + T(0, -2, 'M', { gr: 16 }) + T(0, 16, '3~', { gr: 12 }) + beschr(-32, -46, 'U') + beschr(8, -46, 'V') + beschr(48, -46, 'W')
      + T(0, 44, b.p?.schaltung === 'Y' ? 'Y' : 'Δ', { gr: 11 }) },
  { typ: 'f5.Schalter3', kb: 'Q', name: N('Dreipoliger Schalter', 'Interrupteur tripolaire'), gruppe: 'f5.schalter', steckbrief: 'f5.schalter3', bedien: 'schalter',
    pins: [{ id: 'e1', x: -40, y: -40 }, { id: 'a1', x: 40, y: -40 }, { id: 'e2', x: -40, y: 0 }, { id: 'a2', x: 40, y: 0 }, { id: 'e3', x: -40, y: 40 }, { id: 'a3', x: 40, y: 40 }],
    box: [-40, -56, 40, 50],
    takt: (b) => (b.z.betaetigt ? 1 : 0),
    netz: (b, k) => [1, 2, 3].map((n) => ({ ...(n > 1 ? { id: 's' + n } : {}), art: 'S', a: k('e' + n), b: k('a' + n), zu: !!b.z.betaetigt })),
    zeichne: (b) => { const zu = !!b.z?.betaetigt;
      return [-40, 0, 40].map((y) => L(-40, y, -14, y) + L(14, y, 40, y) + K(-14, y, 2, 'fl') + K(14, y, 2, 'fl') + (zu ? L(-14, y, 14, y, 'aktiv') : L(-14, y, 12, y - 12))).join('')
        + `<line x1="0" y1="${zu ? 40 : 34}" x2="0" y2="-52" stroke-dasharray="4 3"/>`; } },
];

// ------------------------------------------------------------------ Beispiele
// Netz: Quelle G1 bei (60,200); Leiter waagrecht L1 y=140, L2 y=180, L3 y=220, N y=260 ab x=100.
// Netzwerte: U_Str = 230 V, U_L = √3 · 230 V = 398,37 V, f = 50 Hz.
const Y = { L1: 140, L2: 180, L3: 220, N: 260 };
const B = (id, typ, x, y, name, p = {}, dreh = 0, z) => ({ id, typ, x, y, dreh, name, p, ...(z ? { z } : {}) });
const G1 = () => B('g1', 'f5.Quelle', 60, 200, 'G1');
// Leiter von x=100 bis ende, mit Lücken [xa, xb] für eingeschleifte Bauteile
const leiter = (l, ende, luecken = []) => { const y = Y[l], d = []; let x = 100; for (const [a, b] of [...luecken].sort((p, q) => p[0] - q[0])) { d.push([[x, y], [a, y]]); x = b; } d.push([[x, y], [ende, y]]); return d; };
const sch = (titel, bauteile, linien) => ({ format: 'wbe', version: 1, titel, bauteile, draehte: linien.map((punkte, n) => ({ id: 'd' + (n + 1), punkte })) });
const ab = (x, l, y2) => [[x, Y[l]], [x, y2]];      // Abzweig senkrecht von einem Leiter nach unten

const beispiele = [
  // U_Str = 230 V, R = 100 Ω: I_Str = I_L = 230/100 = 2,30 A; U_31 = √3·230 = 398,4 V;
  // P = 3·U_Str·I_Str = 3·230·2,30 = 1587 W (je Strang 529 W); I_N = I_1 + I_2 + I_3 = 0 (symmetrisch)
  { id: 'stern-ohmsch', titel: N('Symmetrische Sternlast (ohmsch)', 'Charge en étoile équilibrée (résistive)'),
    text: N('Drei gleiche Widerstände liegen in Stern am Netz 230/400 V. Vergleiche die Anzeigen von P1 (Leiterspannung) und P2 (Strangspannung) und lies den Strom im Neutralleiter ab.',
      'Trois résistances égales sont couplées en étoile sur le réseau 230/400 V. Compare les indications de P1 (tension composée) et P2 (tension simple) et lis le courant dans le neutre.'),
    frage: N('Was passiert, wenn du den Neutralleiter auftrennst?', 'Que se passe-t-il si tu coupes le neutre ?'),
    schaltung: sch('Sternlast ohmsch', [G1(), B('e1', 'f5.Stern', 360, 420, 'E1', { art: 'R', R: 100 }), B('p1', 'VM', 640, 180, 'P1', {}, 90), B('p2', 'VM', 700, 220, 'P2', {}, 90), B('p3', 'AM', 440, 300, 'P3', {}, 90)],
      // P3 liegt in der Sternpunktleitung der Last: er misst nur deren Neutralleiterstrom (ohne den Strom des Spannungsmessers P2)
      [...leiter('L1', 700), ...leiter('L2', 600), ...leiter('L3', 640), ...leiter('N', 700), [[700, 140], [700, 180]],
        ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340)]),
    soll: [{ name: 'E1', groesse: 'i', wert: 2.3 }, { name: 'E1', groesse: 'p', wert: 529 }, { name: 'P1', groesse: 'u', wert: 398.37 }, { name: 'P2', groesse: 'u', wert: 230 }, { name: 'P3', groesse: 'i', wert: 0, abs: 1e-4 }] },

  // Dreieck, R = 100 Ω: U_Str = U_L = 398,37 V; I_Str = 398,37/100 = 3,984 A; I_L = √3·3,984 = 6,90 A;
  // P = 3·398,37²/100 = 4761 W = 3 · 1587 W (dreifache Leistung gegenüber Stern); je Strang 1587 W
  { id: 'dreieck-ohmsch', titel: N('Symmetrische Dreiecklast (ohmsch)', 'Charge en triangle équilibrée (résistive)'),
    text: N('Dieselben drei Widerstände von 100 Ω liegen jetzt in Dreieck. Jeder Strang bekommt die Leiterspannung; P1 misst den Außenleiterstrom.',
      'Les mêmes trois résistances de 100 Ω sont couplées en triangle. Chaque branche reçoit la tension composée ; P1 mesure le courant de ligne.'),
    frage: N('Um welchen Faktor ist die Leistung größer als in Stern?', 'De quel facteur la puissance est-elle plus grande qu’en étoile ?'),
    schaltung: sch('Dreiecklast ohmsch', [G1(), B('p1', 'AM', 200, 140, 'P1'), B('e1', 'f5.Dreieck', 360, 420, 'E1', { art: 'R', R: 100 })],
      [...leiter('L1', 520, [[160, 240]]), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340)]),
    soll: [{ name: 'P1', groesse: 'i', wert: 6.90 }, { name: 'E1', groesse: 'i', wert: 3.984 }, { name: 'E1', groesse: 'u', wert: 398.37 }, { name: 'E1', groesse: 'p', wert: 1587 }] },

  // Stern R-L: R = 60 Ω, L = 0,25465 H → X_L = 2·π·50·0,25465 = 80,0 Ω; Z = √(60² + 80²) = 100 Ω
  // I_Str = 230/100 = 2,30 A; φ = arctan(80/60) = 53,13°; P = 3·2,30²·60 = 952 W (je Strang 317,4 W); Q = 3·2,30²·80 = 1270 var
  { id: 'stern-rl', titel: N('Sternlast ohmsch-induktiv', 'Charge en étoile résistive-inductive'),
    text: N('Jeder Strang besteht aus R und L in Reihe. Der Strom eilt der Strangspannung um φ nach; die Zeiger zeigen die drei um 120° versetzten Ströme.',
      'Chaque branche comporte R et L en série. Le courant est en retard de φ sur la tension simple ; les vecteurs montrent les trois courants décalés de 120°.'),
    frage: N('Wie groß ist der Neutralleiterstrom bei symmetrischer R-L-Last?', 'Quelle est l’intensité dans le neutre pour une charge R-L équilibrée ?'),
    schaltung: sch('Stern R-L', [G1(), B('e1', 'f5.Stern', 360, 420, 'E1', { art: 'RL', R: 60, L: 0.25465 }), B('p1', 'AM', 200, 260, 'P1')],
      [...leiter('L1', 520), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520, [[160, 240]]), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340), ab(440, 'N', 340)]),
    zeiger: [{ name: 'E1', groesse: 'u' }, { name: 'E1', groesse: 'i' }],
    soll: [{ name: 'E1', groesse: 'i', wert: 2.3 }, { name: 'E1', groesse: 'phi', wert: 53.13 }, { name: 'E1', groesse: 'p', wert: 317.4 }, { name: 'E1', groesse: 'q', wert: 423.2 }, { name: 'P1', groesse: 'i', wert: 0, abs: 1e-6 }] },

  // Unsymmetrisch mit N: R1 = 100 Ω, R2 = 50 Ω, R3 = 200 Ω an je 230 V
  // I_1 = 2,30∠0° A, I_2 = 4,60∠−120° A, I_3 = 1,15∠120° A
  // I_N = I_1 + I_2 + I_3 = (2,30 − 2,30 − 0,575) + j(−3,984 + 0,996) = −0,575 − j2,988 A → |I_N| = 3,043 A
  { id: 'stern-unsym-n', titel: N('Unsymmetrische Sternlast mit Neutralleiter', 'Charge en étoile déséquilibrée avec neutre'),
    text: N('Drei verschiedene Widerstände liegen in Stern, der Sternpunkt ist über P1 mit dem Neutralleiter verbunden. Jeder Strang behält seine 230 V, der Neutralleiter führt die Summe der drei Ströme.',
      'Trois résistances différentes sont couplées en étoile, le point neutre est relié au neutre via P1. Chaque branche garde ses 230 V, le neutre transporte la somme des trois courants.'),
    frage: N('Warum ist I_N nicht einfach I_2 − I_1?', 'Pourquoi I_N n’est-il pas simplement I_2 − I_1 ?'),
    schaltung: sch('Stern unsymmetrisch mit N', [G1(), B('r1', 'R', 320, 400, 'R1', { R: 100 }, 90), B('r2', 'R', 360, 400, 'R2', { R: 50 }, 90), B('r3', 'R', 400, 400, 'R3', { R: 200 }, 90), B('p1', 'AM', 480, 340, 'P1', {}, 90)],
      [...leiter('L1', 560), ...leiter('L2', 560), ...leiter('L3', 560), ...leiter('N', 560), ab(320, 'L1', 360), ab(360, 'L2', 360), ab(400, 'L3', 360),
        [[320, 440], [480, 440], [480, 380]], [[480, 300], [480, 260]]]),
    soll: [{ name: 'P1', groesse: 'i', wert: 3.043 }, { name: 'R2', groesse: 'i', wert: 4.6 }, { name: 'R1', groesse: 'u', wert: 230 }, { name: 'R2', groesse: 'p', wert: 1058 }] },

  // Ohne N (Millman): U_N'N = (Y1·U_1N + Y2·U_2N + Y3·U_3N)/(Y1 + Y2 + Y3), Y = 0,01 S; 0,02 S; 0,005 S
  // Zähler = 2,30 + 4,60∠−120° + 1,15∠120° = −0,575 − j2,988 A; U_N'N = (−0,575 − j2,988)/0,035 = −16,4 − j85,4 V → 86,93 V
  // U_1N' = 230 − U_N'N = 246,4 + j85,4 → 260,8 V → I_1 = 2,608 A; U_2N' = −98,6 − j113,8 → 150,6 V → I_2 = 3,011 A;
  // U_3N' = −98,6 + j284,6 → 301,1 V → I_3 = 1,506 A
  { id: 'stern-unsym-ohne-n', titel: N('Unsymmetrische Sternlast ohne Neutralleiter', 'Charge en étoile déséquilibrée sans neutre'),
    text: N('Wie vorher, aber der Sternpunkt ist nicht mit N verbunden: P1 misst die Spannung zwischen den Sternpunkten (Sternpunktverschiebung). Die Strangspannungen sind nicht mehr 230 V.',
      'Comme avant, mais le point neutre n’est pas relié au neutre : P1 mesure la tension entre les points neutres (déplacement du point neutre). Les tensions simples ne valent plus 230 V.'),
    frage: N('Welcher Widerstand bekommt jetzt die größte Spannung – und warum ist das für Geräte gefährlich?', 'Quelle résistance reçoit maintenant la plus grande tension – et pourquoi est-ce dangereux pour les appareils ?'),
    schaltung: sch('Stern unsymmetrisch ohne N', [G1(), B('r1', 'R', 320, 400, 'R1', { R: 100 }, 90), B('r2', 'R', 360, 400, 'R2', { R: 50 }, 90), B('r3', 'R', 400, 400, 'R3', { R: 200 }, 90), B('p1', 'VM', 480, 340, 'P1', {}, 90)],
      [...leiter('L1', 560), ...leiter('L2', 560), ...leiter('L3', 560), ...leiter('N', 560), ab(320, 'L1', 360), ab(360, 'L2', 360), ab(400, 'L3', 360),
        [[320, 440], [480, 440], [480, 380]], [[480, 300], [480, 260]]]),
    soll: [{ name: 'P1', groesse: 'u', wert: 86.93 }, { name: 'R1', groesse: 'u', wert: 260.8 }, { name: 'R1', groesse: 'i', wert: 2.608 }, { name: 'R2', groesse: 'i', wert: 3.011 }, { name: 'R3', groesse: 'i', wert: 1.506 }] },

  // Dreieck unsymmetrisch: R12 = 100 Ω, R23 = 50 Ω, R31 = 200 Ω; U_12 = 398,4∠30°, U_23 = 398,4∠−90°, U_31 = 398,4∠150° V
  // I_12 = 3,984∠30° A, I_23 = 7,967∠−90° A, I_31 = 1,992∠150° A
  // I_1 = I_12 − I_31 = (3,450 + 1,725) + j(1,992 − 0,996) = 5,175 + j0,996 → 5,270 A
  // I_2 = I_23 − I_12 = −3,450 − j9,959 → 10,54 A; I_3 = I_31 − I_23 = −1,725 + j8,963 → 9,128 A
  // P = 3,984²·100 + 7,967²·50 + 1,992²·200 = 1587 + 3174 + 793,5 = 5554 W
  { id: 'dreieck-unsym', titel: N('Unsymmetrische Dreiecklast', 'Charge en triangle déséquilibrée'),
    text: N('Drei verschiedene Widerstände bilden ein Dreieck. Jeder Strang liegt an seiner Leiterspannung; die Außenleiterströme sind die Differenz zweier Strangströme.',
      'Trois résistances différentes forment un triangle. Chaque branche est sous sa tension composée ; les courants de ligne sont la différence de deux courants de branche.'),
    frage: N('Gilt hier noch I_L = √3 · I_Str?', 'La relation I_L = √3 · I_branche est-elle encore valable ?'),
    // Strommesser in den Abzweigen unterhalb von N (jeder Abzweig führt den Außenleiterstrom), damit Namen und Anzeigen Platz haben
    schaltung: sch('Dreieck unsymmetrisch', [G1(), B('p1', 'AM', 280, 340, 'P1', {}, 90), B('p2', 'AM', 360, 340, 'P2', {}, 90), B('p3', 'AM', 440, 340, 'P3', {}, 90),
      B('r12', 'R', 320, 420, 'R1', { R: 100 }), B('r23', 'R', 400, 420, 'R2', { R: 50 }), B('r31', 'R', 360, 500, 'R3', { R: 200 })],
    [...leiter('L1', 520), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520),
      ab(280, 'L1', 300), ab(360, 'L2', 300), ab(440, 'L3', 300), [[280, 380], [280, 420]], [[360, 380], [360, 420]], [[440, 380], [440, 420]],
      [[280, 420], [280, 500], [320, 500]], [[400, 500], [440, 500], [440, 420]]]),
    soll: [{ name: 'P1', groesse: 'i', wert: 5.270 }, { name: 'P2', groesse: 'i', wert: 10.54 }, { name: 'P3', groesse: 'i', wert: 9.128 }, { name: 'R2', groesse: 'i', wert: 7.967 }, { name: 'R3', groesse: 'p', wert: 793.5 }] },

  // Leiterbruch L1 (S1 offen), N vorhanden, R = 100 Ω: Stränge V und W bleiben an 230 V → I_2 = I_3 = 2,30 A;
  // I_N = I_2 + I_3 = 2,30∠−120° + 2,30∠120° = −2,30 A → |I_N| = 2,30 A; Strang U stromlos
  { id: 'leiterbruch-stern-n', titel: N('Leiterbruch bei Sternlast mit Neutralleiter', 'Rupture d’un conducteur, étoile avec neutre'),
    text: N('S1 ist offen: L1 ist unterbrochen. Mit Neutralleiter arbeiten die beiden anderen Stränge normal weiter, der Neutralleiter führt jetzt Strom.',
      'S1 est ouvert : L1 est interrompu. Avec le neutre, les deux autres branches fonctionnent normalement, le neutre transporte maintenant du courant.'),
    frage: N('Schließe S1 wieder: Was zeigt P1 dann?', 'Referme S1 : qu’indique alors P1 ?'),
    schaltung: sch('Leiterbruch Stern mit N', [G1(), B('s1', 'Schalter', 200, 140, 'S1'), B('e1', 'f5.Stern', 360, 420, 'E1', { art: 'R', R: 100 }), B('p1', 'AM', 200, 260, 'P1')],
      [...leiter('L1', 520, [[160, 240]]), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520, [[160, 240]]), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340), ab(440, 'N', 340)]),
    soll: [{ name: 'E1', groesse: 'i', el: 'r2', wert: 2.3 }, { name: 'E1', groesse: 'i', el: 'r3', wert: 2.3 }, { name: 'P1', groesse: 'i', wert: 2.3 }, { name: 'E1', groesse: 'i', wert: 0, abs: 1e-5 }] },

  // Leiterbruch L1 ohne N: Stränge V und W in Reihe an U_23 = 398,4 V → I = 398,4/200 = 1,992 A; je Strang 199,2 V
  // Sternpunkt liegt in der Mitte von U_23: U_N'N = (U_2N + U_3N)/2 = (230∠−120° + 230∠120°)/2 = −115 V → 115 V
  { id: 'leiterbruch-stern-ohne-n', titel: N('Leiterbruch bei Sternlast ohne Neutralleiter', 'Rupture d’un conducteur, étoile sans neutre'),
    text: N('L1 ist unterbrochen und es gibt keinen Neutralleiter. Die beiden übrigen Stränge liegen in Reihe an der Leiterspannung U_23; P1 zeigt die Verschiebung des Sternpunkts.',
      'L1 est interrompu et il n’y a pas de neutre. Les deux branches restantes sont en série sous la tension composée U_23 ; P1 montre le déplacement du point neutre.'),
    frage: N('Welche Spannung liegt an jedem der beiden Stränge?', 'Quelle tension est appliquée à chacune des deux branches ?'),
    schaltung: sch('Leiterbruch Stern ohne N', [G1(), B('s1', 'Schalter', 200, 140, 'S1'), B('e1', 'f5.Stern', 360, 420, 'E1', { art: 'R', R: 100 }), B('p1', 'VM', 520, 300, 'P1', {}, 90)],
      [...leiter('L1', 560, [[160, 240]]), ...leiter('L2', 560), ...leiter('L3', 560), ...leiter('N', 560), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340),
        [[440, 340], [480, 340], [520, 340]]]),
    soll: [{ name: 'E1', groesse: 'i', el: 'r2', wert: 1.992 }, { name: 'E1', groesse: 'u', el: 'r2', wert: 199.2 }, { name: 'P1', groesse: 'u', wert: 115 }] },

  // Leiterbruch L1 bei Dreieck, R = 100 Ω: Strang V–W an U_23 → 3,984 A; Stränge U–V und W–U in Reihe an U_23 → 398,4/200 = 1,992 A
  // I_2 = 3,984 + 1,992 = 5,976 A (gleichphasig); P = 1587 + 2·1,992²·100 = 2381 W = halbe Leistung (4761 W / 2)
  { id: 'leiterbruch-dreieck', titel: N('Leiterbruch bei Dreiecklast', 'Rupture d’un conducteur, charge en triangle'),
    text: N('S1 unterbricht L1 vor der Dreiecklast. Ein Strang bleibt an voller Leiterspannung, die beiden anderen teilen sich U_23 in Reihe.',
      'S1 interrompt L1 en amont de la charge en triangle. Une branche reste sous la pleine tension composée, les deux autres se partagent U_23 en série.'),
    frage: N('Welcher Bruchteil der Leistung bleibt übrig?', 'Quelle fraction de la puissance reste-t-il ?'),
    schaltung: sch('Leiterbruch Dreieck', [G1(), B('s1', 'Schalter', 200, 140, 'S1'), B('p2', 'AM', 200, 180, 'P2'), B('e1', 'f5.Dreieck', 360, 420, 'E1', { art: 'R', R: 100 })],
      [...leiter('L1', 520, [[160, 240]]), ...leiter('L2', 520, [[160, 240]]), ...leiter('L3', 520), ...leiter('N', 520), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340)]),
    soll: [{ name: 'E1', groesse: 'i', el: 'r2', wert: 3.984 }, { name: 'E1', groesse: 'i', wert: 1.992 }, { name: 'P2', groesse: 'i', wert: 5.976 }, { name: 'E1', groesse: 'p', el: 'r2', wert: 1587 }] },

  // Motor 4 kW, η = 0,85, cos φ = 0,82, Bemessung Δ 400 V: P_auf = 4000/0,85 = 4706 W; I_n = 4706/(√3·400·0,82) = 8,283 A
  // Z_Str = 400/(8,283/√3) = 83,64 Ω; R = 68,58 Ω; X_L = 47,87 Ω
  // Δ am Netz (398,4 V): I_Str = 398,4/83,64 = 4,763 A; I_L = √3·4,763 = 8,250 A; P = 3·4,763²·68,58 = 4668 W
  { id: 'motor-dreieck', titel: N('Drehstrommotor in Dreieck', 'Moteur triphasé en triangle'),
    text: N('Ein Motor 4 kW (Bemessung 400 V Δ) läuft über den dreipoligen Schalter Q1 in Dreieck. P1 misst den Außenleiterstrom.',
      'Un moteur de 4 kW (400 V Δ) fonctionne en triangle via l’interrupteur tripolaire Q1. P1 mesure le courant de ligne.'),
    frage: N('Stelle den Motor auf Stern um: Wie ändert sich der Außenleiterstrom?', 'Passe le moteur en étoile : comment varie le courant de ligne ?'),
    schaltung: sch('Motor Dreieck', [G1(), B('q1', 'f5.Schalter3', 200, 180, 'Q1', {}, 0, { betaetigt: true }), B('p1', 'AM', 320, 140, 'P1'), B('m1', 'f5.Motor', 480, 420, 'M1', { schaltung: 'D' })],
      [[[100, 140], [160, 140]], [[240, 140], [280, 140]], [[360, 140], [600, 140]], [[100, 180], [160, 180]], [[240, 180], [600, 180]], [[100, 220], [160, 220]], [[240, 220], [600, 220]], ...leiter('N', 600),
        ab(440, 'L1', 360), ab(480, 'L2', 360), ab(520, 'L3', 360)]),
    soll: [{ name: 'P1', groesse: 'i', wert: 8.250 }, { name: 'M1', groesse: 'i', el: 'r1', wert: 4.763 }, { name: 'M1', groesse: 'p', el: 'r1', wert: 1556 }] },

  // Gleicher Motor in Stern: I_Str = I_L = 230/83,64 = 2,750 A; P = 3·2,750²·68,58 = 1556 W
  // Verhältnis I_L,Y / I_L,Δ = 2,750/8,250 = 1/3 (ebenso die Leistung)
  { id: 'motor-stern', titel: N('Drehstrommotor in Stern (Verhältnis 1:3)', 'Moteur triphasé en étoile (rapport 1:3)'),
    text: N('Derselbe Motor ist in Stern geschaltet. Jeder Strang bekommt nur 230 V statt 400 V; vergleiche P1 mit dem Beispiel in Dreieck.',
      'Le même moteur est couplé en étoile. Chaque branche ne reçoit que 230 V au lieu de 400 V ; compare P1 avec l’exemple en triangle.'),
    frage: N('Warum nutzt man diese Umschaltung beim Stern-Dreieck-Anlauf?', 'Pourquoi utilise-t-on cette commutation pour le démarrage étoile-triangle ?'),
    schaltung: sch('Motor Stern', [G1(), B('q1', 'f5.Schalter3', 200, 180, 'Q1', {}, 0, { betaetigt: true }), B('p1', 'AM', 320, 140, 'P1'), B('m1', 'f5.Motor', 480, 420, 'M1', { schaltung: 'Y' })],
      [[[100, 140], [160, 140]], [[240, 140], [280, 140]], [[360, 140], [600, 140]], [[100, 180], [160, 180]], [[240, 180], [600, 180]], [[100, 220], [160, 220]], [[240, 220], [600, 220]], ...leiter('N', 600),
        ab(440, 'L1', 360), ab(480, 'L2', 360), ab(520, 'L3', 360)]),
    soll: [{ name: 'P1', groesse: 'i', wert: 2.750 }, { name: 'M1', groesse: 'p', el: 'r1', wert: 518.6 }] },

  // Drei Wattmeter (Strompfad im Leiter, Spannungspfad Leiter–N) an R1 = 100 Ω, R2 = 50 Ω, R3 = 200 Ω mit N:
  // P1 = 230²/100 = 529 W; P2 = 230²/50 = 1058 W; P3 = 230²/200 = 264,5 W; P = P1 + P2 + P3 = 1851,5 W
  { id: 'leistung-3wm', titel: N('Leistungsmessung mit drei Wattmetern', 'Mesure de puissance avec trois wattmètres'),
    text: N('Jedes Wattmeter misst die Leistung eines Strangs: Strompfad im Außenleiter, Spannungspfad zwischen Außenleiter und N. Die Gesamtleistung ist die Summe der drei Anzeigen.',
      'Chaque wattmètre mesure la puissance d’une branche : circuit courant dans la ligne, circuit tension entre ligne et neutre. La puissance totale est la somme des trois indications.'),
    frage: N('Was ändert sich, wenn die Last symmetrisch ist?', 'Qu’est-ce qui change si la charge est équilibrée ?'),
    schaltung: sch('Drei Wattmeter', [G1(), B('w1', 'WM', 320, 340, 'P1', {}, 90), B('w2', 'WM', 440, 340, 'P2', {}, 90), B('w3', 'WM', 560, 340, 'P3', {}, 90),
      B('r1', 'R', 320, 460, 'R1', { R: 100 }, 90), B('r2', 'R', 440, 460, 'R2', { R: 50 }, 90), B('r3', 'R', 560, 460, 'R3', { R: 200 }, 90)],
    [...leiter('L1', 320), ...leiter('L2', 440), ...leiter('L3', 560), ...leiter('N', 640),
      ab(320, 'L1', 300), ab(440, 'L2', 300), ab(560, 'L3', 300),
      [[280, 340], [280, 260]], [[400, 340], [400, 260]], [[520, 340], [520, 260]],
      [[360, 340], [360, 300], [320, 300]], [[480, 340], [480, 300], [440, 300]], [[600, 340], [600, 300], [560, 300]],
      [[320, 380], [320, 420]], [[440, 380], [440, 420]], [[560, 380], [560, 420]], [[320, 500], [640, 500], [640, 260]]]),
    soll: [{ name: 'R1', groesse: 'p', wert: 529 }, { name: 'R2', groesse: 'p', wert: 1058 }, { name: 'R3', groesse: 'p', wert: 264.5 }] },
];

// ------------------------------------------------------------------ Steckbriefe (de)
const steckbriefe = {
  'f5.quelle': { de: { titel: 'Drehstromquelle', was: 'Drei sinusförmige Spannungen gleicher Größe, um 120° gegeneinander verschoben, mit gemeinsamem Neutralleiter N.',
    formel: 'U_1N = 230 V∠0°, U_2N = 230 V∠−120°, U_3N = 230 V∠120°; U_12 = √3 · U_1N = 400 V', verhalten: 'Zwischen zwei Außenleitern liegt die Leiterspannung, zwischen Außenleiter und N die Strangspannung.',
    einsatz: 'Niederspannungsnetz 230/400 V, 50 Hz, Versorgung von Motoren und großen Verbrauchern.', fehler: 'Leiter- und Strangspannung verwechseln; der Faktor zwischen beiden ist √3, nicht 2.' } },
  'f5.stern': { de: { titel: 'Symmetrische Last in Stern', was: 'Drei gleiche Stränge (R, R-L oder R-C) sind an einem Ende im Sternpunkt verbunden.',
    formel: 'U_Str = U_L/√3, I_L = I_Str, P = 3 · U_Str · I_Str · cos φ', verhalten: 'Bei symmetrischer Last ist der Neutralleiterstrom null.',
    einsatz: 'Heizungen, Motoren in Sternschaltung, Lasten für 230 V je Strang.', fehler: 'Bei R-C den Kondensator zu klein wählen, sodass der Strom fast nur kapazitiv wird.' } },
  'f5.dreieck': { de: { titel: 'Symmetrische Last in Dreieck', was: 'Drei gleiche Stränge liegen jeweils zwischen zwei Außenleitern; es gibt keinen Sternpunkt und keinen N.',
    formel: 'U_Str = U_L, I_L = √3 · I_Str, P = 3 · U_L · I_Str · cos φ', verhalten: 'Mit denselben Strängen nimmt die Dreieckschaltung die dreifache Leistung der Sternschaltung auf.',
    einsatz: 'Motoren und Heizungen, deren Stränge für 400 V bemessen sind.', fehler: 'Eine 230-V-Last in Dreieck schalten: Sie bekommt das √3-Fache ihrer Spannung.' } },
  'f5.motor': { de: { titel: 'Drehstrommotor (Ersatzlast)', was: 'Asynchronmotor im Bemessungspunkt, nachgebildet durch R und L je Strang.',
    formel: 'I_n = P_n/(η · √3 · U_n · cos φ), Z_Str = U_n · √3/I_n, R = Z · cos φ, X_L = Z · sin φ', verhalten: 'In Stern nimmt der für Dreieck bemessene Motor ein Drittel von Strom und Leistung auf.',
    einsatz: 'Rechnen mit Strom, Leistung und Stern-Dreieck-Umschaltung; das Anlaufverhalten bildet die Ersatzlast nicht ab.', fehler: 'P_n ist die abgegebene Wellenleistung; die aufgenommene Leistung ist P_n/η.' } },
  'f5.schalter3': { de: { titel: 'Dreipoliger Schalter', was: 'Drei Kontakte, mechanisch gekoppelt, schalten L1, L2 und L3 gleichzeitig.',
    formel: 'geschlossen: R ≈ 0; offen: I = 0 in allen drei Leitern', verhalten: 'Ein Klick öffnet oder schließt alle drei Strompfade gemeinsam.',
    einsatz: 'Hauptschalter, Motorschalter, Netztrennung von Drehstromverbrauchern.', fehler: 'Nur einen Leiter schalten: Der Motor läuft dann einphasig weiter oder brummt.' } },
  'f5.sternschaltung': { de: { titel: 'Sternschaltung', was: 'Die Stränge liegen zwischen je einem Außenleiter und dem gemeinsamen Sternpunkt.',
    formel: 'U_L = √3 · U_Str, I_L = I_Str', verhalten: 'Mit N bleiben die Strangspannungen auch bei ungleicher Last bei 230 V.',
    einsatz: 'Netze mit Neutralleiter, Lasten mit 230-V-Strängen, Anlauf großer Motoren.', fehler: 'U_Str = U_L · √3 statt U_L/√3 rechnen.' } },
  'f5.dreieckschaltung': { de: { titel: 'Dreieckschaltung', was: 'Die Stränge liegen zwischen je zwei Außenleitern und bilden ein Dreieck.',
    formel: 'U_Str = U_L, I_L = √3 · I_Str (nur symmetrisch)', verhalten: 'Ein Außenleiterstrom ist die Zeigerdifferenz zweier Strangströme, z. B. I_1 = I_12 − I_31.',
    einsatz: 'Motoren im Betrieb, große Heizungen, Lasten ohne Neutralleiter.', fehler: 'Bei unsymmetrischer Last mit √3 rechnen statt mit Zeigern.' } },
  'f5.neutralleiter': { de: { titel: 'Neutralleiter N', was: 'Rückleiter vom Sternpunkt der Last zum Sternpunkt der Quelle.',
    formel: 'I_N = I_1 + I_2 + I_3 (Zeigersumme)', verhalten: 'Bei symmetrischer Last ist I_N = 0; bei ungleicher Last hält N die Strangspannungen fest.',
    einsatz: 'Hausinstallation mit einphasigen Verbrauchern an verschiedenen Außenleitern.', fehler: 'Ohne N verschiebt sich der Sternpunkt, schwach belastete Stränge bekommen Überspannung.' } },
  'f5.leiterbruch': { de: { titel: 'Leiterbruch', was: 'Ein Außenleiter ist unterbrochen, z. B. durch eine ausgelöste Sicherung.',
    formel: 'Stern ohne N, Bruch L1: I = U_23/(2 · Z); Dreieck, Bruch L1: P = P_normal/2', verhalten: 'Mit N laufen die übrigen Stränge normal weiter; ohne N liegen zwei Stränge in Reihe an der Leiterspannung.',
    einsatz: 'Fehlersuche, Begründung für Phasenausfallschutz bei Motoren.', fehler: 'Annehmen, dass ohne N die übrigen Stränge weiter 230 V bekommen.' } },
};

// Themen-Steckbrief je Beispiel (erscheint beim Laden im Reiter Steckbrief)
const THEMA = { 'stern-ohmsch': 'f5.sternschaltung', 'dreieck-ohmsch': 'f5.dreieckschaltung', 'stern-rl': 'f5.sternschaltung', 'stern-unsym-n': 'f5.neutralleiter',
  'stern-unsym-ohne-n': 'f5.neutralleiter', 'dreieck-unsym': 'f5.dreieckschaltung', 'leiterbruch-stern-n': 'f5.leiterbruch', 'leiterbruch-stern-ohne-n': 'f5.leiterbruch',
  'leiterbruch-dreieck': 'f5.leiterbruch', 'motor-dreieck': 'f5.motor', 'motor-stern': 'f5.motor', 'leistung-3wm': 'f5.sternschaltung' };
for (const b of beispiele) b.steckbrief ??= THEMA[b.id];

export default {
  id: 'f5', name: N('Drehstrom', 'Courant triphasé'),
  gruppen: [{ id: 'f5.quellen', name: N('Drehstromnetz', 'Réseau triphasé') }, { id: 'f5.lasten', name: N('Drehstromlasten', 'Charges triphasées') }, { id: 'f5.schalter', name: N('Schalten', 'Commutation') }],
  bauteile, beispiele, steckbriefe,
};
