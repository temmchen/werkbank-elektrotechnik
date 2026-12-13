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
// Drehsinn aus drei Strangströmen (Zeiger) über die symmetrischen Komponenten, a = 1∠120°:
// Mitsystem I_1 = (I_a + a·I_b + a²·I_c)/3, Gegensystem I_2 = (I_a + a²·I_b + a·I_c)/3.
// Überwiegt I_1 → Rechtsdrehfeld (+1), überwiegt I_2 → Linksdrehfeld (−1), gleich groß (Wechselfeld) → 0.
// drehsinn.verhaeltnis = I_2/I_1 (0 = kreisförmiges Drehfeld, 1 = reines Wechselfeld)
function drehsinn(ia, ib, ic, grenze) {
  drehsinn.verhaeltnis = 0;
  if (!ia || !ib || !ic) return 0;
  const c = -0.5, s = W3 / 2, rot = (z, k) => (k === 1 ? { re: c * z.re - s * z.im, im: s * z.re + c * z.im } : { re: c * z.re + s * z.im, im: -s * z.re + c * z.im });
  const sum = (x, y, z) => Math.hypot(x.re + y.re + z.re, x.im + y.im + z.im) / 3;
  const i1 = sum(ia, rot(ib, 1), rot(ic, 2)), i2 = sum(ia, rot(ib, 2), rot(ic, 1));
  if (Math.max(i1, i2) < grenze) return 0;
  drehsinn.verhaeltnis = Math.min(i1, i2) / Math.max(i1, i2);
  return i1 > 1.2 * i2 ? 1 : i2 > 1.2 * i1 ? -1 : 0;
}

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
    // Anzeige im Lauf: Klemmenspannung U–V und Strom im Strang 1 (Dreieck: Strang U–V; Stern: Strang U)
    klemmen: { a: 'U', b: 'V', i: 'r1' },
    // Taktspur: läuft (1) / steht (0); dazu b.z.richtung aus den symmetrischen Komponenten der Strangströme
    takt(b, w, sim) {
      const grenze = 0.05 * this.ersatz(b.p).In / W3, z = (n) => sim.zeiger(b.id + '.r' + n)?.i ?? null;
      b.z.richtung = drehsinn(z(1), z(2), z(3), grenze); b.z.unsym = drehsinn.verhaeltnis;
      return b.z.richtung ? 1 : 0;
    },
    anzeige: (b, sim, sp) => { const r = b.z?.richtung ?? 0, fr = sp === 'fr';
      return r === 1 ? (fr ? 'tourne à droite' : 'läuft rechts') : r === -1 ? (fr ? 'tourne à gauche' : 'läuft links') : (fr ? 'pas de champ tournant' : 'kein Drehfeld'); },
    zeichne: (b) => { const r = b.z?.richtung ?? 0, kl = r ? 'aktiv' : '';
      const dreh = r === 1 ? P('M36 -14 A38 38 0 0 1 36 14', kl) + P('M36 14 l-5 -6 l7 -1 Z', 'fl ' + kl) : r === -1 ? P('M36 14 A38 38 0 0 0 36 -14', kl) + P('M36 -14 l-5 6 l7 1 Z', 'fl ' + kl) : '';
      return L(-40, -60, -40, -40) + L(-40, -40, -21, -21) + L(0, -60, 0, -30) + L(40, -60, 40, -40) + L(40, -40, 21, -21)
        + K(0, 0, 30) + T(0, -2, 'M', { gr: 16 }) + T(0, 16, '3~', { gr: 12 }) + beschr(-32, -46, 'U') + beschr(8, -46, 'V') + beschr(48, -46, 'W')
        + T(0, 44, b.p?.schaltung === 'Y' ? 'Y' : 'Δ', { gr: 11 }) + dreh; } },
  { typ: 'f5.Schalter3', kb: 'Q', name: N('Dreipoliger Schalter', 'Interrupteur tripolaire'), gruppe: 'f5.schalter', steckbrief: 'f5.schalter3', bedien: 'schalter',
    pins: [{ id: 'e1', x: -40, y: -40 }, { id: 'a1', x: 40, y: -40 }, { id: 'e2', x: -40, y: 0 }, { id: 'a2', x: 40, y: 0 }, { id: 'e3', x: -40, y: 40 }, { id: 'a3', x: 40, y: 40 }],
    box: [-40, -56, 40, 50],
    takt: (b) => (b.z.betaetigt ? 1 : 0),
    netz: (b, k) => [1, 2, 3].map((n) => ({ ...(n > 1 ? { id: 's' + n } : {}), art: 'S', a: k('e' + n), b: k('a' + n), zu: !!b.z.betaetigt })),
    zeichne: (b) => { const zu = !!b.z?.betaetigt;
      return [-40, 0, 40].map((y) => L(-40, y, -14, y) + L(14, y, 40, y) + K(-14, y, 2, 'fl') + K(14, y, 2, 'fl') + (zu ? L(-14, y, 14, y, 'aktiv') : L(-14, y, 12, y - 12))).join('')
        + `<line x1="0" y1="${zu ? 40 : 34}" x2="0" y2="-52" stroke-dasharray="4 3"/>`; } },
  // Kondensatorbatterie zur Blindleistungskompensation: drei gleiche Kondensatoren in Dreieck oder Stern
  { typ: 'f5.Kompensation', kb: 'C', name: N('Kondensatorbatterie (Kompensation)', 'Batterie de condensateurs (compensation)'), gruppe: 'f5.lasten', steckbrief: 'f5.kompensation',
    pins: [{ id: 'U', x: -40, y: -60 }, { id: 'V', x: 0, y: -60 }, { id: 'W', x: 40, y: -60 }], box: [-50, -60, 50, 46],
    param: [{ id: 'C', name: N('Kapazität je Kondensator', 'Capacité par condensateur'), einheit: 'F', std: 10e-6, min: 1e-12, lauf: true },
      { id: 'schaltung', name: N('Schaltung', 'Couplage'), art: 'wahl', std: 'D', wahl: [{ w: 'D', name: N('Dreieck Δ', 'Triangle Δ') }, { w: 'Y', name: N('Stern Y', 'Étoile Y') }] }],
    // Hauptelement = Kondensator am Anschluss U (Δ: U–V, Y: U–Sternpunkt); immer ein innerer Knoten (Sternpunkt)
    netz: (b, k) => { const s = k.intern(), D = b.p.schaltung !== 'Y';
      return [['U', 'V'], ['V', 'W'], ['W', 'U']].map(([a, z], n) => ({ ...(n ? { id: 'c' + (n + 1) } : {}), art: 'C', a: k(a), b: D ? k(z) : s, C: b.p.C })); },
    zeichne: (b) => { const kond = (x1, y1, x2, y2) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, h = Math.hypot(x2 - x1, y2 - y1) / 2, g = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
        return `<g transform="translate(${mx} ${my}) rotate(${g.toFixed(2)})">${L(-h, 0, -3, 0) + L(-3, -9, -3, 9) + L(3, -9, 3, 9) + L(3, 0, h, 0)}</g>`; };
      if (b.p?.schaltung === 'Y') return [-40, 0, 40].map((x) => kond(x, -60, x, 20)).join('') + L(-40, 20, 40, 20) + K(0, 20, 3, 'fl') + T(0, 36, 'Y', { gr: 11 });
      return L(-40, -60, -40, 20) + L(0, -60, 0, -40) + L(40, -60, 40, 20) + kond(0, -40, -40, 20) + kond(0, -40, 40, 20) + kond(-40, 20, 40, 20)
        + K(0, -40, 3, 'fl') + K(-40, 20, 3, 'fl') + K(40, 20, 3, 'fl') + T(0, 44, 'Δ', { gr: 11 }); } },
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
const V = (id, typ, x, y, name, p = {}, z) => B(id, typ, x, y, name, p, 90, z);   // senkrechter Zweipol, Anschlüsse x,y∓40

// Sternlast aus Einzelteilen: straenge = [{ l:'L1', x, teile:[Bauteil, …] }] – Teile senkrecht ab y=360 untereinander,
// Sternpunkt-Schiene darunter; rueck = null (ohne N) | 'draht' | Bauteil im Rückleiter bei x=560 (Mitte y=360)
function sternE(titel, straenge, rueck, extra = [], extraDraht = []) {
  const t = [G1(), ...extra], d = [], tief = Math.max(...straenge.map((s) => s.teile.length)), yS = 360 + 80 * tief, ende = { L1: 140, L2: 140, L3: 140, N: 140 };
  for (const s of straenge) {
    d.push(ab(s.x, s.l, 320)); ende[s.l] = Math.max(ende[s.l], s.x);
    s.teile.forEach((b, n) => { b.x = s.x; b.y = 360 + 80 * n; b.dreh = 90; t.push(b); });
    const yu = 320 + 80 * s.teile.length; if (yu < yS) d.push([[s.x, yu], [s.x, yS]]);
  }
  const xs = straenge.map((s) => s.x); let xr = Math.max(...xs);
  if (rueck === 'draht') { xr = 560; d.push([[560, 260], [560, yS]]); ende.N = 560; }
  else if (rueck) { xr = 560; rueck.x = 560; rueck.y = 360; rueck.dreh = 90; t.push(rueck); d.push([[560, 260], [560, 320]], [[560, 400], [560, yS]]); ende.N = 560; }
  d.push([[Math.min(...xs), yS], [xr, yS]]);
  return sch(titel, t, [...['L1', 'L2', 'L3', 'N'].flatMap((l) => leiter(l, ende[l])), ...d, ...extraDraht]);
}

function NEU() {
  const M = 'f5.Motor';
  return [
  // Strangspannungen: U_1N = U_2N = U_3N = 230 V, je um 120° verschoben (L1: 0°, L2: −120°, L3: +120°)
  // Scheitelwert û = √2 · 230 V = 325,3 V; Periodendauer T = 1/f = 20 ms; Versatz 120° ≙ 6,67 ms
  { id: 'netz-strangspannungen', titel: N('Drehstromnetz: Strangspannungen', 'Réseau triphasé : tensions simples'),
    text: N('Drei Spannungsmesser messen die Spannungen zwischen je einem Außenleiter und dem Neutralleiter. Im Oszilloskop siehst du drei gleich hohe Sinuskurven, die um ein Drittel der Periode gegeneinander verschoben sind.',
      'Trois voltmètres mesurent les tensions entre chaque conducteur de ligne et le neutre. À l’oscilloscope, tu vois trois sinusoïdes de même amplitude décalées d’un tiers de période.'),
    frage: N('Wie groß ist die Summe der drei Augenblickswerte zu jedem Zeitpunkt?', 'Que vaut la somme des trois valeurs instantanées à chaque instant ?'),
    schaltung: sch('Strangspannungen', [G1(), V('p1', 'VM', 320, 340, 'P1'), V('p2', 'VM', 400, 340, 'P2'), V('p3', 'VM', 480, 340, 'P3')],
      [...leiter('L1', 320), ...leiter('L2', 400), ...leiter('L3', 480), ...leiter('N', 560), ab(320, 'L1', 300), ab(400, 'L2', 300), ab(480, 'L3', 300),
        [[320, 380], [320, 420], [560, 420], [560, 260]], [[400, 380], [400, 420]], [[480, 380], [480, 420]]]),
    oszi: [{ name: 'P1', groesse: 'u' }, { name: 'P2', groesse: 'u' }, { name: 'P3', groesse: 'u' }], zeiger: [{ name: 'P1', groesse: 'u' }, { name: 'P2', groesse: 'u' }, { name: 'P3', groesse: 'u' }],
    soll: [{ name: 'P1', groesse: 'u', wert: 230 }, { name: 'P2', groesse: 'u', wert: 230 }, { name: 'P3', groesse: 'u', wert: 230 }] },

  // Leiterspannungen: U_12 = U_1N − U_2N = 230∠0° − 230∠−120° = 345 + j199,2 V → 398,4 V∠30° = √3 · 230 V
  // U_23 = 398,4 V∠−90°, U_31 = 398,4 V∠150°; Verhältnis U_12/U_1N = √3 = 1,732
  { id: 'netz-leiterspannungen', titel: N('Drehstromnetz: Leiterspannungen und Faktor √3', 'Réseau triphasé : tensions composées et facteur √3'),
    text: N('P1 bis P3 messen die Spannungen zwischen je zwei Außenleitern, P4 zum Vergleich eine Strangspannung. Im Zeigerbild ist jede Leiterspannung die Differenz zweier Strangspannungen.',
      'P1 à P3 mesurent les tensions entre deux conducteurs de ligne, P4 une tension simple pour comparaison. Dans le diagramme vectoriel, chaque tension composée est la différence de deux tensions simples.'),
    frage: N('Warum ist die Leiterspannung nicht doppelt so groß wie die Strangspannung?', 'Pourquoi la tension composée n’est-elle pas le double de la tension simple ?'),
    schaltung: sch('Leiterspannungen', [G1(), V('p1', 'VM', 320, 340, 'P1'), V('p2', 'VM', 440, 340, 'P2'), V('p3', 'VM', 560, 340, 'P3'), V('p4', 'VM', 680, 340, 'P4')],
      [...leiter('L1', 680), ...leiter('L2', 440), ...leiter('L3', 560), ...leiter('N', 720), ab(320, 'L1', 300), ab(440, 'L2', 300), ab(560, 'L3', 300), ab(680, 'L1', 300),
        [[320, 380], [320, 420], [360, 420], [360, 180]], [[440, 380], [440, 420], [480, 420], [480, 220]], [[560, 380], [560, 420], [600, 420], [600, 140]], [[680, 380], [680, 420], [720, 420], [720, 260]]]),
    oszi: [{ name: 'P1', groesse: 'u' }, { name: 'P4', groesse: 'u' }], zeiger: [{ name: 'P1', groesse: 'u' }, { name: 'P2', groesse: 'u' }, { name: 'P3', groesse: 'u' }, { name: 'P4', groesse: 'u' }],
    soll: [{ name: 'P1', groesse: 'u', wert: 398.37 }, { name: 'P2', groesse: 'u', wert: 398.37 }, { name: 'P3', groesse: 'u', wert: 398.37 }, { name: 'P4', groesse: 'u', wert: 230 }] },

  // Drehfeldrichtungsanzeiger: C1 an L1, Lampen E1 (an L2), E2 (an L3) in Stern ohne N; X_C = 1/(2·π·50·3,183 µF) = 1000 Ω = R_Lampe
  // (R_Lampe = 230²/52,9 = 1000 Ω). Millman: U_N′N = (jG·U_1N + G·U_2N + G·U_3N)/(G·(2 + j)) = 230·(−1 + j)/(2 + j) = −46 + j138 V
  // U_E1 = 230∠−120° − U_N′N = −69 − j337,2 V → 344,2 V (hell); U_E2 = 230∠120° − U_N′N = −69 + j61,2 V → 92,2 V (dunkel)
  { id: 'drehfeld-anzeiger', titel: N('Drehfeldrichtung anzeigen', 'Indicateur d’ordre des phases'),
    text: N('Ein Kondensator und zwei gleiche Lampen liegen in Stern ohne Neutralleiter. Die Lampe am Außenleiter, der dem Kondensator in der Phasenfolge nachfolgt, leuchtet hell, die andere nur schwach.',
      'Un condensateur et deux lampes identiques sont couplés en étoile sans neutre. La lampe sur le conducteur qui suit le condensateur dans l’ordre des phases brille fortement, l’autre faiblement.'),
    frage: N('Welche Lampe leuchtet hell, wenn die Phasenfolge L1 → L3 → L2 ist?', 'Quelle lampe brille si l’ordre des phases est L1 → L3 → L2 ?'),
    schaltung: sternE('Drehfeldanzeiger', [{ l: 'L1', x: 320, teile: [B('c1', 'C', 0, 0, 'C1', { C: 3.183e-6 })] }, { l: 'L2', x: 400, teile: [B('e1', 'Lampe', 0, 0, 'E1', { Un: 230, Pn: 52.9 })] },
      { l: 'L3', x: 480, teile: [B('e2', 'Lampe', 0, 0, 'E2', { Un: 230, Pn: 52.9 })] }], null),
    soll: [{ name: 'E1', groesse: 'u', wert: 344.2 }, { name: 'E2', groesse: 'u', wert: 92.2 }, { name: 'C1', groesse: 'u', wert: 308.6 }] },

  // Gleicher Anzeiger, Zuleitungen L2 und L3 getauscht: E1 hängt an L3, E2 an L2 → U_E1 = 92,2 V (dunkel), U_E2 = 344,2 V (hell)
  { id: 'phasenfolge-tausch', titel: N('Phasenfolge: zwei Leiter getauscht', 'Ordre des phases : deux conducteurs permutés'),
    text: N('Am Drehfeldanzeiger sind die Zuleitungen von L2 und L3 vertauscht. Jetzt leuchtet die andere Lampe hell: Der Tausch zweier Außenleiter kehrt die Phasenfolge und damit die Drehrichtung eines Motors um.',
      'Sur l’indicateur, les conducteurs L2 et L3 sont permutés. C’est maintenant l’autre lampe qui brille : permuter deux conducteurs inverse l’ordre des phases et donc le sens de rotation d’un moteur.'),
    frage: N('Was passiert, wenn du alle drei Leiter zyklisch weiterschiebst (L1 → L2 → L3 → L1)?', 'Que se passe-t-il si tu décales les trois conducteurs de façon circulaire (L1 → L2 → L3 → L1) ?'),
    schaltung: sternE('Phasenfolge getauscht', [{ l: 'L1', x: 320, teile: [B('c1', 'C', 0, 0, 'C1', { C: 3.183e-6 })] }, { l: 'L3', x: 400, teile: [B('e1', 'Lampe', 0, 0, 'E1', { Un: 230, Pn: 52.9 })] },
      { l: 'L2', x: 480, teile: [B('e2', 'Lampe', 0, 0, 'E2', { Un: 230, Pn: 52.9 })] }], null),
    soll: [{ name: 'E1', groesse: 'u', wert: 92.2 }, { name: 'E2', groesse: 'u', wert: 344.2 }] },

  // Stern R-C: R = 60 Ω, C = 39,79 µF → X_C = 1/(2·π·50·39,79 µF) = 80,0 Ω; Z = 100 Ω; I = 230/100 = 2,30 A
  // φ = −arctan(80/60) = −53,13° (Strom eilt vor); P_Str = 2,30²·60 = 317,4 W; Q_Str = −2,30²·80 = −423,2 var
  { id: 'stern-rc', titel: N('Sternlast ohmsch-kapazitiv', 'Charge en étoile résistive-capacitive'),
    text: N('Jeder Strang besteht aus R und C in Reihe. Der Strom eilt der Strangspannung um 53° voraus; der Neutralleiter bleibt bei symmetrischer Last stromlos.',
      'Chaque branche comporte R et C en série. Le courant est en avance de 53° sur la tension simple ; le neutre reste sans courant pour une charge équilibrée.'),
    frage: N('Wie ändert sich der Strom, wenn du C verdoppelst?', 'Comment varie le courant si tu doubles C ?'),
    schaltung: sch('Stern R-C', [G1(), B('e1', 'f5.Stern', 360, 420, 'E1', { art: 'RC', R: 60, C: 39.79e-6 }), B('p1', 'AM', 200, 260, 'P1')],
      [...leiter('L1', 520), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520, [[160, 240]]), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340), ab(440, 'N', 340)]),
    zeiger: [{ name: 'E1', groesse: 'u' }, { name: 'E1', groesse: 'i' }],
    soll: [{ name: 'E1', groesse: 'i', wert: 2.3 }, { name: 'E1', groesse: 'phi', wert: -53.13 }, { name: 'E1', groesse: 'q', wert: -423.2 }, { name: 'P1', groesse: 'i', wert: 0, abs: 1e-6 }] },

  // Hausinstallation: R1 = 529 Ω (100 W) an L1, R2 = 26,45 Ω (2000 W) an L2, R3 = 52,9 Ω (1000 W) an L3, je 230 V
  // I_1 = 0,4348∠0°, I_2 = 8,696∠−120° = −4,348 − j7,531, I_3 = 4,348∠120° = −2,174 + j3,765 A
  // I_N = −6,087 − j3,766 A → |I_N| = √(6,087² + 3,766²) = 7,158 A (kleiner als der größte Leiterstrom)
  { id: 'hausinstallation-n', titel: N('Neutralleiterstrom zeichnerisch', 'Courant de neutre par construction graphique'),
    text: N('Drei Einphasenverbraucher (Lampe, Heizlüfter, Kochplatte) sind auf L1, L2 und L3 verteilt. Im Zeigerbild hängst du die drei Ströme aneinander; der Pfeil vom Anfang zur Spitze ist der Neutralleiterstrom.',
      'Trois récepteurs monophasés (lampe, radiateur, plaque) sont répartis sur L1, L2 et L3. Dans le diagramme, mets les trois courants bout à bout ; la flèche du début à la pointe est le courant de neutre.'),
    frage: N('Wie musst du die Verbraucher verteilen, damit I_N möglichst klein wird?', 'Comment répartir les récepteurs pour que I_N soit le plus petit possible ?'),
    schaltung: sternE('Neutralleiterstrom', [{ l: 'L1', x: 320, teile: [B('r1', 'R', 0, 0, 'R1', { R: 529 })] }, { l: 'L2', x: 400, teile: [B('r2', 'R', 0, 0, 'R2', { R: 26.45 })] },
      { l: 'L3', x: 480, teile: [B('r3', 'R', 0, 0, 'R3', { R: 52.9 })] }], B('p1', 'AM', 0, 0, 'P1')),
    zeiger: [{ name: 'R1', groesse: 'i' }, { name: 'R2', groesse: 'i' }, { name: 'R3', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 7.158 }, { name: 'R2', groesse: 'i', wert: 8.696 }, { name: 'R3', groesse: 'p', wert: 1000 }] },

  // R in L1, L in L2, C in L3, je |Z| = 100 Ω (L4 = 0,31831 H, C1 = 31,831 µF), mit N: alle Strangströme 2,30 A
  // I_1 = 2,30∠0°, I_2 = 2,30∠(−120° − 90°) = 2,30∠150°, I_3 = 2,30∠(120° + 90°) = 2,30∠−150°
  // I_N = 2,30·(1 + 2·cos 150°) = 2,30·(1 − 1,732) = −1,684 A → 1,684 A, obwohl alle Ströme gleich groß sind
  { id: 'stern-rlc-n', titel: N('Stern mit R, L und C: gleiche Ströme, trotzdem I_N', 'Étoile avec R, L et C : courants égaux, pourtant I_N'),
    text: N('In jedem Strang liegt ein anderes Bauteil mit gleich großem Scheinwiderstand. Alle drei Strangströme sind 2,3 A groß, trotzdem fließt im Neutralleiter Strom, weil die Phasenlagen nicht um 120° versetzt sind.',
      'Chaque branche contient un composant différent de même impédance. Les trois courants valent 2,3 A, pourtant le neutre est parcouru par un courant, car les déphasages ne sont pas répartis à 120°.'),
    frage: N('Ist eine Last mit gleichen Beträgen der Ströme schon symmetrisch?', 'Une charge dont les courants ont la même intensité est-elle déjà équilibrée ?'),
    schaltung: sternE('Stern R L C', [{ l: 'L1', x: 320, teile: [B('r1', 'R', 0, 0, 'R1', { R: 100 })] }, { l: 'L2', x: 400, teile: [B('l4', 'L', 0, 0, 'L4', { L: 0.31831 })] },
      { l: 'L3', x: 480, teile: [B('c1', 'C', 0, 0, 'C1', { C: 31.831e-6 })] }], B('p1', 'AM', 0, 0, 'P1')),
    zeiger: [{ name: 'R1', groesse: 'i' }, { name: 'L4', groesse: 'i' }, { name: 'C1', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 1.684 }, { name: 'R1', groesse: 'i', wert: 2.3 }, { name: 'L4', groesse: 'i', wert: 2.3 }, { name: 'C1', groesse: 'i', wert: 2.3 }] },

  // Vergleich: E1 Stern, E2 Dreieck, je R = 100 Ω. Stern: I_L = 230/100 = 2,30 A, P_Str = 529 W, P = 1587 W
  // Dreieck: I_Str = 398,37/100 = 3,984 A, I_L = √3·3,984 = 6,90 A, P_Str = 1587 W, P = 4761 W → P_Δ : P_Y = 3 : 1
  { id: 'vergleich-stern-dreieck', titel: N('Stern und Dreieck im Vergleich (Leistung 1 : 3)', 'Étoile et triangle comparés (puissance 1 : 3)'),
    text: N('Links liegen drei Widerstände von 100 Ω in Stern, rechts dieselben Widerstände in Dreieck am selben Netz. Vergleiche die Außenleiterströme P1 und P2 und die Leistung je Strang.',
      'À gauche, trois résistances de 100 Ω en étoile, à droite les mêmes résistances en triangle sur le même réseau. Compare les courants de ligne P1 et P2 et la puissance par branche.'),
    frage: N('Warum ist der Außenleiterstrom in Dreieck dreimal so groß und nicht nur √3-mal?', 'Pourquoi le courant de ligne en triangle est-il trois fois plus grand et pas seulement √3 fois ?'),
    schaltung: sch('Stern und Dreieck', [G1(), V('p1', 'AM', 320, 360, 'P1'), B('e1', 'f5.Stern', 360, 500, 'E1', { art: 'R', R: 100 }), V('p2', 'AM', 560, 360, 'P2'), B('e2', 'f5.Dreieck', 600, 500, 'E2', { art: 'R', R: 100 })],
      [...leiter('L1', 560), ...leiter('L2', 600), ...leiter('L3', 640), ...leiter('N', 440), ab(320, 'L1', 320), [[320, 400], [320, 420]], ab(360, 'L2', 420), ab(400, 'L3', 420), ab(440, 'N', 420),
        ab(560, 'L1', 320), [[560, 400], [560, 420]], ab(600, 'L2', 420), ab(640, 'L3', 420)]),
    soll: [{ name: 'P1', groesse: 'i', wert: 2.3 }, { name: 'P2', groesse: 'i', wert: 6.90 }, { name: 'E1', groesse: 'p', wert: 529 }, { name: 'E2', groesse: 'p', wert: 1587 }] },

  // Dreieck R-L: R = 60 Ω, X_L = 80 Ω (L = 0,25465 H), Z = 100 Ω; I_Str = 398,37/100 = 3,984 A; I_L = √3·3,984 = 6,90 A
  // φ = 53,13°; P_Str = 3,984²·60 = 952,3 W (P = 2857 W); Q_Str = 3,984²·80 = 1270 var
  { id: 'dreieck-rl', titel: N('Dreiecklast ohmsch-induktiv', 'Charge en triangle résistive-inductive'),
    text: N('Jeder Strang aus R und L liegt an der vollen Leiterspannung. Der Strangstrom eilt seiner Leiterspannung um 53° nach, der Außenleiterstrom ist √3-mal so groß.',
      'Chaque branche R-L est sous la pleine tension composée. Le courant de branche est en retard de 53° sur sa tension composée, le courant de ligne est √3 fois plus grand.'),
    frage: N('Wie groß wären Strom und Leistung in Stern?', 'Quels seraient le courant et la puissance en étoile ?'),
    schaltung: sch('Dreieck R-L', [G1(), B('p1', 'AM', 200, 140, 'P1'), B('e1', 'f5.Dreieck', 360, 420, 'E1', { art: 'RL', R: 60, L: 0.25465 })],
      [...leiter('L1', 520, [[160, 240]]), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340)]),
    zeiger: [{ name: 'E1', groesse: 'u' }, { name: 'E1', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 6.90 }, { name: 'E1', groesse: 'i', wert: 3.984 }, { name: 'E1', groesse: 'phi', wert: 53.13 }, { name: 'E1', groesse: 'p', wert: 952.3 }] },

  // Dreieck gemischt: R1 = 100 Ω (L1–L2), L4: X_L = 100 Ω (L2–L3), C1: X_C = 100 Ω (L3–L1); je |I_Str| = 398,37/100 = 3,984 A
  // I_12 = 3,984∠30°, I_23 = 3,984∠(−90° − 90°) = 3,984∠180°, I_31 = 3,984∠(150° + 90°) = 3,984∠−120°
  // I_1 = I_12 − I_31 = 3,984·(1,366 + j1,366) → 7,697 A; I_2 = I_23 − I_12 = 3,984·(−1,866 − j0,5) → 7,697 A
  // I_3 = I_31 − I_23 = 3,984·(0,5 − j0,866) → 3,984 A
  { id: 'dreieck-gemischt', titel: N('Dreiecklast mit R, L und C', 'Charge en triangle avec R, L et C'),
    text: N('Die drei Stränge des Dreiecks enthalten einen Widerstand, eine Spule und einen Kondensator mit gleichem Scheinwiderstand. Die Strangströme sind gleich groß, die Außenleiterströme aber sehr verschieden.',
      'Les trois branches du triangle contiennent une résistance, une bobine et un condensateur de même impédance. Les courants de branche sont égaux, mais les courants de ligne très différents.'),
    frage: N('Warum ist I_3 hier nicht √3-mal so groß wie der Strangstrom?', 'Pourquoi I_3 n’est-il pas ici √3 fois le courant de branche ?'),
    schaltung: sch('Dreieck R L C', [G1(), V('p1', 'AM', 280, 340, 'P1'), V('p2', 'AM', 360, 340, 'P2'), V('p3', 'AM', 440, 340, 'P3'),
      B('r1', 'R', 320, 420, 'R1', { R: 100 }), B('l4', 'L', 400, 420, 'L4', { L: 0.31831 }), B('c1', 'C', 360, 500, 'C1', { C: 31.831e-6 })],
    [...leiter('L1', 520), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520),
      ab(280, 'L1', 300), ab(360, 'L2', 300), ab(440, 'L3', 300), [[280, 380], [280, 420]], [[360, 380], [360, 420]], [[440, 380], [440, 420]],
      [[280, 420], [280, 500], [320, 500]], [[400, 500], [440, 500], [440, 420]]]),
    zeiger: [{ name: 'P1', groesse: 'i' }, { name: 'P2', groesse: 'i' }, { name: 'P3', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 7.697 }, { name: 'P2', groesse: 'i', wert: 7.697 }, { name: 'P3', groesse: 'i', wert: 3.984 }, { name: 'L4', groesse: 'i', wert: 3.984 }] },

  // Zwei Lasten parallel: E1 Stern R = 100 Ω → I_1a = 2,30∠0° A; E2 Dreieck R-L (Z = 100 Ω∠53,13°) → I_1b = 6,90∠−53,13° A
  // I_1 = 2,30 + 6,90·(0,6 − j0,8) = 6,44 − j5,52 A → 8,482 A (nicht 2,30 + 6,90 = 9,20 A)
  // P = 3·529 + 3·952,3 = 4444 W
  { id: 'zwei-lasten-parallel', titel: N('Zwei Drehstromlasten parallel', 'Deux charges triphasées en parallèle'),
    text: N('Am selben Netz hängen eine ohmsche Sternlast und eine induktive Dreiecklast. P2 und P3 messen die Außenleiterströme der einzelnen Lasten, P1 den Gesamtstrom in L1.',
      'Sur le même réseau se trouvent une charge résistive en étoile et une charge inductive en triangle. P2 et P3 mesurent les courants de ligne de chaque charge, P1 le courant total dans L1.'),
    frage: N('Warum ist P1 kleiner als die Summe von P2 und P3?', 'Pourquoi P1 est-il plus petit que la somme de P2 et P3 ?'),
    schaltung: sch('Zwei Lasten parallel', [G1(), B('p1', 'AM', 200, 140, 'P1'), V('p2', 'AM', 320, 360, 'P2'), B('e1', 'f5.Stern', 360, 500, 'E1', { art: 'R', R: 100 }),
      V('p3', 'AM', 560, 360, 'P3'), B('e2', 'f5.Dreieck', 600, 500, 'E2', { art: 'RL', R: 60, L: 0.25465 })],
      [...leiter('L1', 560, [[160, 240]]), ...leiter('L2', 600), ...leiter('L3', 640), ...leiter('N', 440), ab(320, 'L1', 320), [[320, 400], [320, 420]], ab(360, 'L2', 420), ab(400, 'L3', 420), ab(440, 'N', 420),
        ab(560, 'L1', 320), [[560, 400], [560, 420]], ab(600, 'L2', 420), ab(640, 'L3', 420)]),
    zeiger: [{ name: 'P1', groesse: 'i' }, { name: 'P2', groesse: 'i' }, { name: 'P3', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 8.482 }, { name: 'P2', groesse: 'i', wert: 2.3 }, { name: 'P3', groesse: 'i', wert: 6.90 }, { name: 'E2', groesse: 'p', wert: 952.3 }] },

  // Strangbruch Stern mit N (S1 offen im Strang 1), R = 100 Ω: Stränge 2 und 3 an je 230 V → 2,30 A
  // I_N = I_2 + I_3 = 2,30∠−120° + 2,30∠120° = −2,30 A → 2,30 A; Strang 1 stromlos
  { id: 'strangbruch-stern-n', titel: N('Strangbruch bei Sternlast mit Neutralleiter', 'Rupture d’une branche, étoile avec neutre'),
    text: N('Im Strang an L1 ist der Widerstand unterbrochen (S1 offen). Mit Neutralleiter arbeiten die beiden anderen Stränge unverändert weiter; P1 zeigt den Strom im Neutralleiter.',
      'Dans la branche reliée à L1, la résistance est coupée (S1 ouvert). Avec le neutre, les deux autres branches continuent de fonctionner ; P1 indique le courant dans le neutre.'),
    frage: N('Welchen Unterschied gibt es zum Leiterbruch in L1?', 'Quelle différence y a-t-il avec la rupture du conducteur L1 ?'),
    schaltung: sternE('Strangbruch Stern mit N', [{ l: 'L1', x: 320, teile: [B('s1', 'Schalter', 0, 0, 'S1'), B('r1', 'R', 0, 0, 'R1', { R: 100 })] }, { l: 'L2', x: 400, teile: [B('r2', 'R', 0, 0, 'R2', { R: 100 })] },
      { l: 'L3', x: 480, teile: [B('r3', 'R', 0, 0, 'R3', { R: 100 })] }], B('p1', 'AM', 0, 0, 'P1')),
    soll: [{ name: 'P1', groesse: 'i', wert: 2.3 }, { name: 'R2', groesse: 'i', wert: 2.3 }, { name: 'R3', groesse: 'u', wert: 230 }, { name: 'R1', groesse: 'i', wert: 0, abs: 1e-5 }] },

  // Strangbruch Dreieck (S1 offen im Strang L3–L1), R = 100 Ω: Stränge 12 und 23 an 398,37 V → je 3,984 A
  // I_1 = I_12 → 3,984 A; I_2 = I_23 − I_12 → √3·3,984 = 6,90 A; I_3 = −I_23 → 3,984 A; P = 2·1587 = 3174 W = 2/3 von 4761 W
  { id: 'strangbruch-dreieck', titel: N('Strangbruch bei Dreiecklast', 'Rupture d’une branche, charge en triangle'),
    text: N('Der Strang zwischen L3 und L1 ist unterbrochen (S1 offen). Die beiden anderen Stränge liegen weiter an voller Leiterspannung; zwei Außenleiterströme sinken, einer bleibt.',
      'La branche entre L3 et L1 est coupée (S1 ouvert). Les deux autres branches restent sous la pleine tension composée ; deux courants de ligne diminuent, un reste inchangé.'),
    frage: N('Welcher Bruchteil der Leistung bleibt übrig – und wie war es beim Leiterbruch?', 'Quelle fraction de la puissance reste-t-il – et qu’en était-il pour la rupture d’un conducteur ?'),
    schaltung: sch('Strangbruch Dreieck', [G1(), V('p1', 'AM', 280, 340, 'P1'), V('p2', 'AM', 360, 340, 'P2'), V('p3', 'AM', 440, 340, 'P3'),
      B('r1', 'R', 320, 420, 'R1', { R: 100 }), B('r2', 'R', 400, 420, 'R2', { R: 100 }), B('s1', 'Schalter', 320, 500, 'S1'), B('r3', 'R', 440, 500, 'R3', { R: 100 })],
    [...leiter('L1', 520), ...leiter('L2', 520), ...leiter('L3', 520), ...leiter('N', 520),
      ab(280, 'L1', 300), ab(360, 'L2', 300), ab(440, 'L3', 300), [[280, 380], [280, 420]], [[360, 380], [360, 420]], [[440, 380], [440, 420]],
      [[280, 420], [280, 500]], [[360, 500], [400, 500]], [[480, 500], [520, 500], [520, 420], [440, 420]]]),
    soll: [{ name: 'P1', groesse: 'i', wert: 3.984 }, { name: 'P2', groesse: 'i', wert: 6.90 }, { name: 'P3', groesse: 'i', wert: 3.984 }, { name: 'R1', groesse: 'p', wert: 1587 }] },

  // Neutralleiterbruch (S1 offen): Heizlüfter R1 = 26,45 Ω (2000 W) an L1, Lampe E1 230 V/60 W (R = 230²/60 = 881,7 Ω) an L2
  // Beide in Reihe an U_12 = 398,37 V: I = 398,37/(26,45 + 881,7) = 0,4387 A; U_E1 = 0,4387·881,7 = 386,8 V (!); U_R1 = 11,60 V
  // P_E1 = 0,4387²·881,7 = 169,7 W statt 60 W → die Lampe brennt durch
  { id: 'n-bruch-einphasen', titel: N('Neutralleiterbruch: Überspannung am kleinen Verbraucher', 'Rupture du neutre : surtension sur le petit récepteur'),
    text: N('Ein Heizlüfter an L1 und eine Lampe an L2 haben einen gemeinsamen Neutralleiter, der über S1 unterbrochen ist. Beide Verbraucher liegen jetzt in Reihe an 400 V; die Lampe bekommt fast die ganze Spannung.',
      'Un radiateur sur L1 et une lampe sur L2 ont un neutre commun, interrompu par S1. Les deux récepteurs sont maintenant en série sous 400 V ; la lampe reçoit presque toute la tension.'),
    frage: N('Schließe S1: Welche Spannungen liegen dann an Lampe und Heizlüfter?', 'Ferme S1 : quelles tensions ont alors la lampe et le radiateur ?'),
    schaltung: sternE('Neutralleiterbruch', [{ l: 'L1', x: 320, teile: [B('r1', 'R', 0, 0, 'R1', { R: 26.45 })] }, { l: 'L2', x: 400, teile: [B('e1', 'Lampe', 0, 0, 'E1', { Un: 230, Pn: 60 })] }], B('s1', 'Schalter', 0, 0, 'S1')),
    soll: [{ name: 'E1', groesse: 'u', wert: 386.8 }, { name: 'R1', groesse: 'u', wert: 11.60 }, { name: 'E1', groesse: 'p', wert: 169.7 }] },

  // Einphasenverbraucher 230 V/2000 W (R = 230²/2000 = 26,45 Ω): R1 an L1–N: I = 230/26,45 = 8,696 A, P = 2000 W
  // R2 gleicher Bauart an L2–L3: I = 398,37/26,45 = 15,06 A, P = 398,37²/26,45 = 6000 W = 3 · 2000 W (Überlast)
  { id: 'einphasen-ln-ll', titel: N('Einphasenverbraucher an L–N und an L–L', 'Récepteur monophasé entre L–N et entre L–L'),
    text: N('Zwei gleiche Heizgeräte für 230 V sind angeschlossen: R1 richtig zwischen L1 und N, R2 falsch zwischen L2 und L3. R2 bekommt die Leiterspannung und nimmt die dreifache Leistung auf.',
      'Deux radiateurs identiques prévus pour 230 V sont branchés : R1 correctement entre L1 et N, R2 par erreur entre L2 et L3. R2 reçoit la tension composée et absorbe le triple de la puissance.'),
    frage: N('Warum steigt die Leistung auf das Dreifache und nicht nur auf das √3-Fache?', 'Pourquoi la puissance triple-t-elle et n’est-elle pas multipliée seulement par √3 ?'),
    schaltung: sch('Einphasen L-N und L-L', [G1(), V('r1', 'R', 320, 360, 'R1', { R: 26.45 }), V('r2', 'R', 480, 360, 'R2', { R: 26.45 })],
      [...leiter('L1', 320), ...leiter('L2', 480), ...leiter('L3', 520), ...leiter('N', 360), ab(320, 'L1', 320), [[320, 400], [320, 440], [360, 440], [360, 260]],
        ab(480, 'L2', 320), [[480, 400], [480, 440], [520, 440], [520, 220]]]),
    soll: [{ name: 'R1', groesse: 'i', wert: 8.696 }, { name: 'R1', groesse: 'p', wert: 2000 }, { name: 'R2', groesse: 'i', wert: 15.06 }, { name: 'R2', groesse: 'p', wert: 6000 }] },

  // Heizgerät mit Heizstäben 400 V (R = 160 Ω): Stufe 1: zwei Stäbe in Reihe an U_12: I = 398,37/320 = 1,245 A, P = 2·1,245²·160 = 495,9 W
  // Stufe 2: Stern: P_Str = 230²/160 = 330,6 W, P = 991,9 W; Stufe 3: Dreieck: P_Str = 398,37²/160 = 991,9 W, P = 2976 W → 1 : 2 : 6
  { id: 'heizung-stufen', titel: N('Heizgerät mit drei Leistungsstufen', 'Appareil de chauffage à trois allures'),
    text: N('Dieselben Heizstäbe für 400 V sind auf drei Arten angeschlossen: zwei in Reihe an einer Leiterspannung (Stufe 1), drei in Stern (Stufe 2) und drei in Dreieck (Stufe 3). Vergleiche die Leistung je Heizstab.',
      'Les mêmes éléments chauffants prévus pour 400 V sont branchés de trois façons : deux en série sous une tension composée (allure 1), trois en étoile (allure 2) et trois en triangle (allure 3). Compare la puissance par élément.'),
    frage: N('In welchem Verhältnis stehen die drei Gesamtleistungen?', 'Dans quel rapport sont les trois puissances totales ?'),
    schaltung: sch('Heizung Stufen', [G1(), B('e1', 'f5.Stern', 360, 420, 'E1', { art: 'R', R: 160 }), B('e2', 'f5.Dreieck', 560, 420, 'E2', { art: 'R', R: 160 }),
      V('r1', 'R', 680, 360, 'R1', { R: 160 }), V('r2', 'R', 680, 440, 'R2', { R: 160 })],
      [...leiter('L1', 680), ...leiter('L2', 720), ...leiter('L3', 600), ...leiter('N', 440), ab(320, 'L1', 340), ab(360, 'L2', 340), ab(400, 'L3', 340), ab(440, 'N', 340),
        ab(520, 'L1', 340), ab(560, 'L2', 340), ab(600, 'L3', 340), ab(680, 'L1', 320), [[680, 480], [680, 520], [720, 520], [720, 180]]]),
    soll: [{ name: 'R1', groesse: 'p', wert: 247.97 }, { name: 'E1', groesse: 'p', wert: 330.6 }, { name: 'E2', groesse: 'p', wert: 991.9 }] },

  // Motor 4 kW (siehe motor-dreieck): P = 4668 W, Q_L = 3·4,763²·47,87 = 3258 var, cos φ = 0,82, I = 8,250 A
  // Ziel cos φ = 0,95: Q_rest = P·tan(arccos 0,95) = 4668·0,3287 = 1534 var; Q_C = 3258 − 1534 = 1724 var
  // Δ: C = Q_C/(3·ω·U_L²) = 1724/(3·314,16·398,37²) = 11,53 µF; I_C = ω·C·U_L = 1,442 A; I = P/(√3·398,37·0,95) = 7,121 A
  { id: 'motor-kompensation-dreieck', titel: N('Motor mit Kompensation (Kondensatoren in Dreieck)', 'Moteur avec compensation (condensateurs en triangle)'),
    text: N('Parallel zum Motor liegt eine Kondensatorbatterie in Dreieck. Der Motorstrom P2 bleibt gleich, der Netzstrom P1 sinkt, weil die Kondensatoren einen Teil der Blindleistung liefern.',
      'Une batterie de condensateurs en triangle est branchée en parallèle avec le moteur. Le courant du moteur P2 reste le même, le courant du réseau P1 diminue car les condensateurs fournissent une partie de la puissance réactive.'),
    frage: N('Welche Kapazität bräuchtest du für cos φ = 1?', 'Quelle capacité faudrait-il pour cos φ = 1 ?'),
    schaltung: sch('Motor mit Kompensation Dreieck', [G1(), B('p1', 'AM', 200, 140, 'P1'), V('p2', 'AM', 360, 360, 'P2'), B('m1', M, 400, 480, 'M1', { schaltung: 'D' }), B('c1', 'f5.Kompensation', 600, 480, 'C1', { C: 11.53e-6, schaltung: 'D' })],
      [...leiter('L1', 560, [[160, 240]]), ...leiter('L2', 600), ...leiter('L3', 640), ...leiter('N', 140), ab(360, 'L1', 320), [[360, 400], [360, 420]], ab(400, 'L2', 420), ab(440, 'L3', 420),
        ab(560, 'L1', 420), ab(600, 'L2', 420), ab(640, 'L3', 420)]),
    zeiger: [{ name: 'P1', groesse: 'i' }, { name: 'P2', groesse: 'i' }, { name: 'C1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 7.121 }, { name: 'P2', groesse: 'i', wert: 8.250 }, { name: 'C1', groesse: 'i', wert: 1.442 }] },

  // Gleiche Kompensation in Stern: jeder Kondensator nur an U_Str = 230 V → C_Y = Q_C/(3·ω·U_Str²) = 1724/(3·314,16·230²) = 34,58 µF = 3 · C_Δ
  // I_C = ω·C·U_Str = 314,16·34,58 µF·230 = 2,499 A; Netzstrom wie in Dreieck: I = 7,121 A
  { id: 'motor-kompensation-stern', titel: N('Motor mit Kompensation (Kondensatoren in Stern)', 'Moteur avec compensation (condensateurs en étoile)'),
    text: N('Dieselbe Blindleistung liefert jetzt eine Kondensatorbatterie in Stern. Weil jeder Kondensator nur 230 V statt 400 V bekommt, braucht er die dreifache Kapazität.',
      'La même puissance réactive est fournie par une batterie de condensateurs en étoile. Comme chaque condensateur ne reçoit que 230 V au lieu de 400 V, il faut une capacité trois fois plus grande.'),
    frage: N('Warum schaltet man Kompensationskondensatoren meist in Dreieck?', 'Pourquoi couple-t-on généralement les condensateurs de compensation en triangle ?'),
    schaltung: sch('Motor mit Kompensation Stern', [G1(), B('p1', 'AM', 200, 140, 'P1'), V('p2', 'AM', 360, 360, 'P2'), B('m1', M, 400, 480, 'M1', { schaltung: 'D' }), B('c1', 'f5.Kompensation', 600, 480, 'C1', { C: 34.58e-6, schaltung: 'Y' })],
      [...leiter('L1', 560, [[160, 240]]), ...leiter('L2', 600), ...leiter('L3', 640), ...leiter('N', 140), ab(360, 'L1', 320), [[360, 400], [360, 420]], ab(400, 'L2', 420), ab(440, 'L3', 420),
        ab(560, 'L1', 420), ab(600, 'L2', 420), ab(640, 'L3', 420)]),
    zeiger: [{ name: 'P1', groesse: 'i' }, { name: 'P2', groesse: 'i' }, { name: 'C1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 7.121 }, { name: 'C1', groesse: 'i', wert: 2.499 }, { name: 'P2', groesse: 'i', wert: 8.250 }] },

  // Ein Wattmeter bei symmetrischer Last: Stern R-L (Z = 100 Ω∠53,13°): P1 = U_Str·I·cos φ = 230·2,30·0,6 = 317,4 W
  // P = 3 · P1 = 952,2 W
  { id: 'leistung-1wm', titel: N('Leistungsmessung mit einem Wattmeter (symmetrische Last)', 'Mesure de puissance avec un wattmètre (charge équilibrée)'),
    text: N('Bei symmetrischer Last genügt ein Wattmeter: Strompfad in L1, Spannungspfad zwischen L1 und N. Die Gesamtleistung ist das Dreifache der Anzeige.',
      'Pour une charge équilibrée, un seul wattmètre suffit : circuit courant dans L1, circuit tension entre L1 et N. La puissance totale vaut le triple de l’indication.'),
    frage: N('Warum darf man bei unsymmetrischer Last nicht mehr mit 3 multiplizieren?', 'Pourquoi ne peut-on plus multiplier par 3 pour une charge déséquilibrée ?'),
    schaltung: sch('Ein Wattmeter', [G1(), B('w1', 'WM', 320, 340, 'P1', {}, 90), B('e1', 'f5.Stern', 440, 500, 'E1', { art: 'RL', R: 60, L: 0.25465 })],
      [...leiter('L1', 320), ...leiter('L2', 440), ...leiter('L3', 480), ...leiter('N', 520), ab(320, 'L1', 300), [[360, 340], [360, 300], [320, 300]], [[280, 340], [280, 260]],
        [[320, 380], [320, 400], [400, 400], [400, 420]], ab(440, 'L2', 420), ab(480, 'L3', 420), ab(520, 'N', 420)]),
    soll: [{ name: 'P1', groesse: 'leistung', wert: 317.4 }, { name: 'E1', groesse: 'p', wert: 317.4 }] },

  // Leitungswiderstand R_L = 1 Ω je Außenleiter, Sternlast R = 20 Ω (symmetrisch, N stromlos): I = 230/(1 + 20) = 10,95 A
  // U_Str,Last = 10,95·20 = 219,0 V (ΔU = 11,0 V = 4,8 %); P_Verlust = 3·10,95²·1 = 359,9 W (je Leiter 120,0 W); P_Last = 3·10,95²·20 = 7197 W
  { id: 'leitungswiderstand', titel: N('Spannungsfall auf der Zuleitung', 'Chute de tension dans la ligne'),
    text: N('Jeder Außenleiter der Zuleitung hat einen Widerstand von 1 Ω. An der Last kommen nur noch 219 V je Strang an; die Leitung selbst setzt Leistung in Wärme um.',
      'Chaque conducteur de la ligne a une résistance de 1 Ω. À la charge, il ne reste que 219 V par branche ; la ligne elle-même transforme de la puissance en chaleur.'),
    frage: N('Wie ändern sich Spannungsfall und Verluste, wenn der Leiterquerschnitt verdoppelt wird?', 'Comment varient la chute de tension et les pertes si la section des conducteurs est doublée ?'),
    schaltung: sch('Leitungswiderstand', [G1(), B('r1', 'R', 200, 140, 'R1', { R: 1 }), B('r2', 'R', 200, 180, 'R2', { R: 1 }), B('r3', 'R', 200, 220, 'R3', { R: 1 }), B('e1', 'f5.Stern', 400, 420, 'E1', { art: 'R', R: 20 })],
      [...leiter('L1', 560, [[160, 240]]), ...leiter('L2', 560, [[160, 240]]), ...leiter('L3', 560, [[160, 240]]), ...leiter('N', 560), ab(360, 'L1', 340), ab(400, 'L2', 340), ab(440, 'L3', 340), ab(480, 'N', 340)]),
    soll: [{ name: 'E1', groesse: 'u', wert: 219.0 }, { name: 'E1', groesse: 'i', wert: 10.95 }, { name: 'R1', groesse: 'p', wert: 120.0 }] },

  // Aron-Schaltung an Dreieck R-L (Z = 100 Ω∠53,13°): U_L = 398,37 V, I_L = 6,90 A, φ = 53,13°
  // P1 (I_1, U_13) = U_L·I_L·cos(φ − 30°) = 2748,8·0,9196 = 2528 W; P2 (I_2, U_23) = U_L·I_L·cos(φ + 30°) = 2748,8·0,1196 = 328,8 W
  // P = P1 + P2 = 2857 W = 3·952,3 W
  { id: 'leistung-aron', titel: N('Zwei-Wattmeter-Methode (Aron-Schaltung)', 'Méthode des deux wattmètres (montage Aron)'),
    text: N('In einem Netz ohne Neutralleiter messen zwei Wattmeter die Gesamtleistung: Strompfade in L1 und L2, Spannungspfade jeweils gegen L3. Die Summe der Anzeigen ist die Wirkleistung, auch wenn die beiden Anzeigen sehr verschieden sind.',
      'Dans un réseau sans neutre, deux wattmètres mesurent la puissance totale : circuits courant dans L1 et L2, circuits tension chacun par rapport à L3. La somme des indications donne la puissance active, même si elles sont très différentes.'),
    frage: N('Was zeigt P2 bei cos φ = 0,5 an?', 'Qu’indique P2 pour cos φ = 0,5 ?'),
    schaltung: sch('Aron-Schaltung', [G1(), B('w1', 'WM', 320, 340, 'P1', {}, 90), B('w2', 'WM', 480, 340, 'P2', {}, 90), B('e1', 'f5.Dreieck', 600, 520, 'E1', { art: 'RL', R: 60, L: 0.25465 })],
      [...leiter('L1', 320), ...leiter('L2', 480), ...leiter('L3', 640), ...leiter('N', 140),
        ab(320, 'L1', 300), [[360, 340], [360, 300], [320, 300]], [[280, 340], [280, 220]], ab(480, 'L2', 300), [[520, 340], [520, 300], [480, 300]], [[440, 340], [440, 220]],
        [[320, 380], [320, 420], [560, 420], [560, 440]], [[480, 380], [480, 400], [600, 400], [600, 440]], ab(640, 'L3', 440)]),
    soll: [{ name: 'P1', groesse: 'leistung', wert: 2528 }, { name: 'P2', groesse: 'leistung', wert: 328.8 }, { name: 'E1', groesse: 'p', wert: 952.3 }] },
  ];
}

// ------------------------------------------------------------------ Motoren am Einphasennetz
// Steinmetzschaltung: Drehstrommotor 230/400 V an 230 V einphasig. Netz G1 (230 V, 50 Hz) links: L oben über P1 zur Klemme U,
// N von unten um die Quelle herum zur Klemme V; Kondensator C1 unter dem Motor zwischen W und U (rechts) bzw. W und V (links).
function steinmetz(titel, schaltung, an) {
  const t = [B('g1', 'UW', 60, 300, 'G1', { U: 230, f: 50 }), B('p1', 'AM', 200, 200, 'P1'),
    B('m1', 'f5.Motor', 400, 420, 'M1', { Pn: 1000, cos: 0.75, eta: 0.75, Un: 230, schaltung }), B('c1', 'C', 400, 540, 'C1', { C: 70e-6 })];
  const d = [[[60, 260], [60, 200], [160, 200]], [[240, 200], [360, 200], [360, 360]],                  // L → P1 → U
    [[60, 340], [60, 380], [20, 380], [20, 160], [400, 160], [400, 360]],                                // N → V
    [[440, 360], [440, 320], [480, 320], [480, 540], [440, 540]]];                                       // W → C1 rechts
  if (an === 'U') d.push([[360, 300], [320, 300], [320, 540], [360, 540]]);                              // C1 links an U
  else d.push([[400, 300], [520, 300], [520, 580], [320, 580], [320, 540], [360, 540]]);                 // C1 links an V
  return sch(titel, t, d);
}
// Kondensatormotor: Hauptwicklung R1 + L1, Hilfswicklung R2 + L2 mit Betriebskondensator C1, beide an 230 V
function kondensatormotor() {
  const t = [B('g1', 'UW', 60, 340, 'G1', { U: 230, f: 50 }), B('p1', 'AM', 200, 200, 'P1'),
    V('r1', 'R', 280, 280, 'R1', { R: 20 }), V('l1', 'L', 280, 360, 'L1', { L: 0.095493 }),
    V('r2', 'R', 440, 280, 'R2', { R: 40 }), V('l2', 'L', 440, 360, 'L2', { L: 0.127324 }), V('c1', 'C', 440, 440, 'C1', { C: 47.746e-6 })];
  return sch('Kondensatormotor', t, [[[60, 300], [60, 200], [160, 200]], [[240, 200], [440, 200], [440, 240]], [[280, 200], [280, 240]],
    [[60, 380], [60, 520], [440, 520], [440, 480]], [[280, 400], [280, 520]]]);
}
function EINPHASEN() {
  const STZ = [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }, { name: 'C1', groesse: 'i' }, { name: 'P1', groesse: 'i' }];
  return [
  // Motor P_n = 1 kW, η = 0,75, cos φ = 0,75, Bemessung Δ 230 V: I_n = 1000/(0,75 · √3 · 230 · 0,75) = 4,463 A;
  // Z_Str = 230 V/(4,463 A/√3) = 89,27 Ω, R = 66,95 Ω, X_L = 59,05 Ω. Faustformel C ≈ 70 µF/kW · 1 kW = 70 µF → X_C = 45,47 Ω.
  // Knoten W (Y = 1/Z, U = 230 V an U–V): φ_W = U · (Y + jωC)/(2Y + jωC) = 169,3 + j127,3 V → 211,9 V
  // I_UV = 230/89,27 = 2,576 A; I_VW = φ_W/Z = 2,373 A; I_WU = (230 − φ_W)/Z = 1,580 A; U_C = |230 − φ_W| = 141,0 V
  // I_C = U_C/X_C = 3,101 A; Netzstrom I = |I_UV + I_C − I_WU| = 4,695 A.
  // Symmetrische Komponenten der Strangströme: I_1 = 2,141 A, I_2 = 0,583 A → Rechtsdrehfeld (elliptisch)
  { id: 'steinmetz-dreieck', titel: N('Steinmetzschaltung in Dreieck (Rechtslauf)', 'Montage Steinmetz en triangle (marche à droite)'),
    text: N('Ein Drehstrommotor 230/400 V läuft am Einphasennetz 230 V: U an L, V an N, der Betriebskondensator C1 (Faustformel 70 µF je kW) verbindet W mit U. C1 verschiebt die Spannung an W so, dass ein – elliptisches – Drehfeld entsteht.',
      'Un moteur triphasé 230/400 V fonctionne sur le réseau monophasé 230 V : U sur L, V sur N, le condensateur permanent C1 (règle pratique 70 µF par kW) relie W à U. C1 déphase la tension de W de sorte qu’un champ tournant – elliptique – apparaît.'),
    frage: N('Wie kehrst du die Drehrichtung um, ohne L und N zu tauschen?', 'Comment inverser le sens de rotation sans permuter L et N ?'),
    schaltung: steinmetz('Steinmetzschaltung Dreieck', 'D', 'U'),
    oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }], zeiger: STZ,
    soll: [{ name: 'P1', groesse: 'i', wert: 4.695 }, { name: 'C1', groesse: 'i', wert: 3.101 }, { name: 'C1', groesse: 'u', wert: 141.0 },
      { name: 'M1', groesse: 'i', wert: 2.576 }, { name: 'M1', groesse: 'i', el: 'r2', wert: 2.373 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }] },

  // C1 jetzt zwischen W und V (N): φ_W = U · Y/(2Y + jωC) = 141,0 V; I_VW = 1,580 A, I_WU = 2,373 A (Stränge V–W und W–U getauscht)
  // I_C = 141,0 V/45,47 Ω = 3,101 A; Netzstrom wieder 4,695 A; I_1 = 0,583 A, I_2 = 2,141 A → Linksdrehfeld
  { id: 'steinmetz-linkslauf', titel: N('Steinmetzschaltung: Linkslauf durch Umklemmen des Kondensators', 'Montage Steinmetz : marche à gauche en déplaçant le condensateur'),
    text: N('Derselbe Motor, aber C1 liegt jetzt zwischen W und V. Die Ströme in den Strängen V–W und W–U tauschen ihre Rollen, das Drehfeld läuft andersherum.',
      'Le même moteur, mais C1 est maintenant raccordé entre W et V. Les courants des enroulements V–W et W–U échangent leurs rôles, le champ tourne en sens inverse.'),
    frage: N('Warum ändert sich der Netzstrom beim Umklemmen nicht?', 'Pourquoi le courant de ligne ne change-t-il pas lorsqu’on déplace le condensateur ?'),
    schaltung: steinmetz('Steinmetzschaltung Linkslauf', 'D', 'V'),
    oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }], zeiger: STZ,
    soll: [{ name: 'P1', groesse: 'i', wert: 4.695 }, { name: 'C1', groesse: 'u', wert: 141.0 }, { name: 'M1', groesse: 'i', el: 'r2', wert: 1.580 },
      { name: 'M1', groesse: 'i', el: 'r3', wert: 2.373 }, { name: 'M1', groesse: 'z.richtung', wert: -1 }] },

  // Stern (Motor 230/400 V in Y an 230 V): Knoten Sternpunkt s und W; C1 (W–U) liegt in Reihe mit Strang W.
  // Lösung: I_U = 0,8053 A, I_V = 1,796 A (= Netzstrom, Rückweg nur über V), I_W = I_C = 1,052 A, U_C = 1,052 · 45,47 = 47,85 V
  // P = (0,8053² + 1,796² + 1,052²) · 66,95 = 333,4 W statt 988,6 W in Dreieck (etwa ein Drittel); I_1 = 1,036 A, I_2 = 0,765 A
  { id: 'steinmetz-stern', titel: N('Steinmetzschaltung in Stern', 'Montage Steinmetz en étoile'),
    text: N('Hier ist derselbe Motor in Stern geschaltet. Jeder Strang bekommt viel weniger Spannung, der Kondensator liegt in Reihe mit dem Strang W; das Drehfeld ist schwach und stark elliptisch, die Leistung sinkt auf rund ein Drittel.',
      'Le même moteur est ici couplé en étoile. Chaque enroulement reçoit beaucoup moins de tension, le condensateur est en série avec l’enroulement W ; le champ tournant est faible et très elliptique, la puissance tombe à environ un tiers.'),
    frage: N('Warum ist für einen Motor 230/400 V am Einphasennetz die Dreieckschaltung die bessere Wahl?', 'Pourquoi le couplage triangle est-il le meilleur choix pour un moteur 230/400 V sur le réseau monophasé ?'),
    schaltung: steinmetz('Steinmetzschaltung Stern', 'Y', 'U'),
    oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }], zeiger: STZ,
    soll: [{ name: 'P1', groesse: 'i', wert: 1.796 }, { name: 'C1', groesse: 'i', wert: 1.052 }, { name: 'C1', groesse: 'u', wert: 47.85 },
      { name: 'M1', groesse: 'i', wert: 0.8053 }, { name: 'M1', groesse: 'z.richtung', wert: 1 }] },

  // Hauptwicklung R1 = 20 Ω, X_L1 = 30 Ω (L1 = 95,49 mH): Z_H = 36,06 Ω∠56,31° → I_H = 230/36,06 = 6,379 A∠−56,31°
  // Hilfswicklung R2 = 40 Ω, X_L2 = 40 Ω, C1 so, dass I_A um 90° vor I_H liegt: Winkel von Z_A = 56,31° − 90° = −33,69°
  // → X_L2 − X_C = −40 · tan 33,69° = −26,67 Ω → X_C = 66,67 Ω → C1 = 1/(2·π·50·66,67) = 47,75 µF
  // Z_A = √(40² + 26,67²) = 48,07 Ω → I_A = 4,784 A∠33,69°; U_C = 4,784 · 66,67 = 319,0 V (mehr als die Netzspannung)
  // I = I_H + I_A = (3,539 − j5,308) + (3,981 + j2,654) = 7,519 − j2,654 A → 7,974 A, cos φ = 0,943
  { id: 'kondensatormotor', titel: N('Kondensatormotor: Haupt- und Hilfswicklung', 'Moteur à condensateur : enroulement principal et auxiliaire'),
    text: N('Ein Einphasen-Asynchronmotor hat eine Hauptwicklung (R1, L1) und eine räumlich versetzte Hilfswicklung (R2, L2) mit Betriebskondensator C1. C1 ist so gewählt, dass der Strom der Hilfswicklung dem der Hauptwicklung um 90° vorauseilt: Zusammen entsteht ein Drehfeld.',
      'Un moteur asynchrone monophasé possède un enroulement principal (R1, L1) et un enroulement auxiliaire décalé dans l’espace (R2, L2) avec un condensateur permanent C1. C1 est choisi pour que le courant auxiliaire soit en avance de 90° sur le courant principal : ensemble, ils créent un champ tournant.'),
    frage: N('Warum liegt am Kondensator eine höhere Spannung als die Netzspannung?', 'Pourquoi la tension aux bornes du condensateur est-elle supérieure à celle du réseau ?'),
    schaltung: kondensatormotor(),
    oszi: [{ name: 'R1', groesse: 'i' }, { name: 'R2', groesse: 'i' }], zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'R2', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'R1', groesse: 'i', wert: 6.379 }, { name: 'R2', groesse: 'i', wert: 4.784 }, { name: 'P1', groesse: 'i', wert: 7.974 }, { name: 'C1', groesse: 'u', wert: 319.0 }] },
  ];
}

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
  ...NEU(),
  ...EINPHASEN(),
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
  'f5.kompensation': { de: { titel: 'Kondensatorbatterie (Kompensation)', was: 'Drei gleiche Kondensatoren in Dreieck oder Stern, parallel zu einem induktiven Verbraucher.',
    formel: 'Q_C = P · (tan φ_1 − tan φ_2); Δ: C = Q_C/(3 · ω · U_L²); Y: C = Q_C/(3 · ω · U_Str²) = 3 · C_Δ', verhalten: 'Die Kondensatoren liefern Blindleistung vor Ort; der Netzstrom sinkt, der Verbraucherstrom bleibt gleich.',
    einsatz: 'Blindstromkompensation von Motoren und Anlagen, Senken von Leitungsverlusten und Blindarbeit.', fehler: 'In Stern die Kapazität für Dreieck einsetzen: Die Batterie liefert dann nur ein Drittel der Blindleistung.' } },
  'f5.drehfeld': { de: { titel: 'Drehfeld und Phasenfolge', was: 'Die Reihenfolge, in der die drei Außenleiterspannungen ihren Höchstwert erreichen, bestimmt die Drehrichtung des Drehfelds.',
    formel: 'Rechtsdrehfeld: L1 → L2 → L3 (je 120° bzw. 6,67 ms bei 50 Hz)', verhalten: 'Der Tausch zweier beliebiger Außenleiter kehrt die Phasenfolge um; zyklisches Verschieben aller drei ändert nichts.',
    einsatz: 'Drehrichtung von Motoren, Prüfen von Drehstromsteckdosen mit dem Drehfeldanzeiger.', fehler: 'Alle drei Leiter tauschen und eine Umkehr erwarten.' } },
  'f5.strangbruch': { de: { titel: 'Strangbruch', was: 'Ein Strang der Last ist unterbrochen, z. B. ein durchgebrannter Heizstab; die Zuleitungen sind in Ordnung.',
    formel: 'Dreieck: P = 2/3 · P_normal; Stern mit N: P = 2/3 · P_normal, I_N = I_Str', verhalten: 'Im Dreieck und im Stern mit N bleiben die übrigen Stränge an ihrer Spannung.',
    einsatz: 'Fehlersuche an Heizungen und Motoren.', fehler: 'Strangbruch und Leiterbruch gleichsetzen: Im Dreieck bleibt bei Strangbruch mehr Leistung übrig.' } },
  'f5.einphasen': { de: { titel: 'Einphasenverbraucher im Drehstromnetz', was: 'Verbraucher mit zwei Anschlüssen liegen zwischen Außenleiter und N (230 V) oder zwischen zwei Außenleitern (400 V).',
    formel: 'P_LL/P_LN = (U_L/U_Str)² = 3', verhalten: 'Ein 230-V-Gerät an 400 V nimmt die dreifache Leistung auf und wird zerstört.',
    einsatz: 'Hausinstallation, Heizgeräte mit Leistungsstufen, Durchlauferhitzer.', fehler: 'Die Leistung mit √3 statt mit 3 umrechnen: P wächst mit dem Quadrat der Spannung.' } },
  'f5.leistungsmessung': { de: { titel: 'Leistungsmessung im Drehstromnetz', was: 'Wattmeter mit Strompfad im Außenleiter und Spannungspfad gegen N oder gegen einen anderen Außenleiter.',
    formel: 'Drei Wattmeter: P = P1 + P2 + P3; symmetrisch: P = 3 · P1; Aron: P = P1 + P2', verhalten: 'In der Aron-Schaltung zeigt ein Wattmeter bei cos φ < 0,5 einen negativen Wert an.',
    einsatz: 'Drei Wattmeter bei Netzen mit N, Aron-Schaltung bei Netzen ohne N.', fehler: 'Die Aron-Schaltung in einem Netz mit belastetem Neutralleiter verwenden.' } },
  'f5.steinmetz': { de: { titel: 'Steinmetzschaltung', was: 'Drehstrommotor am Einphasennetz: zwei Klemmen an L und N, die dritte über einen Betriebskondensator an eine der beiden.',
    formel: 'Faustformel bei 230 V: C ≈ 70 µF je kW Motorleistung; Leistung in Dreieck etwa 70 … 80 % von P_n', verhalten: 'Der Kondensator verschiebt die Spannung der dritten Klemme, es entsteht ein elliptisches Drehfeld; Umklemmen des Kondensators auf die andere Netzklemme kehrt die Drehrichtung um.',
    einsatz: 'Kleine Drehstrommotoren bis etwa 2 kW an Hausanschlüssen ohne Drehstrom: Pumpen, Werkstattmaschinen.', fehler: 'Einen Motor 400/690 V in Dreieck an 230 V betreiben oder den Kondensator zu groß wählen: Der Strang mit dem Kondensator wird überlastet.' },
    fr: { titel: 'Montage Steinmetz', was: 'Moteur triphasé sur le réseau monophasé : deux bornes sur L et N, la troisième reliée à l’une d’elles par un condensateur permanent.',
    formel: 'Règle pratique sous 230 V : C ≈ 70 µF par kW de puissance du moteur ; puissance en triangle environ 70 … 80 % de P_n', verhalten: 'Le condensateur déphase la tension de la troisième borne, un champ tournant elliptique apparaît ; déplacer le condensateur sur l’autre borne du réseau inverse le sens de rotation.',
    einsatz: 'Petits moteurs triphasés jusqu’à environ 2 kW sur des raccordements sans triphasé : pompes, machines d’atelier.', fehler: 'Utiliser un moteur 400/690 V en triangle sous 230 V ou choisir un condensateur trop grand : l’enroulement associé au condensateur est surchargé.' } },
  'f5.kondensatormotor': { de: { titel: 'Kondensatormotor', was: 'Einphasen-Asynchronmotor mit Haupt- und Hilfswicklung; ein Kondensator in Reihe mit der Hilfswicklung verschiebt deren Strom.',
    formel: 'Drehfeld, wenn φ_A − φ_H ≈ 90°: tan φ_Z,A = −1/tan φ_Z,H; X_C = X_{L,A} + R_A/tan φ_Z,H', verhalten: 'Die beiden räumlich um 90° versetzten Wicklungen mit um 90° verschobenen Strömen erzeugen ein Drehfeld; am Kondensator liegt oft mehr als die Netzspannung.',
    einsatz: 'Waschmaschinen, Pumpen, Lüfter, Kompressoren im Haushalt.', fehler: 'Einen Kondensator mit zu kleiner Spannungsfestigkeit einsetzen; ohne Kondensator läuft der Motor nicht von selbst an.' },
    fr: { titel: 'Moteur à condensateur', was: 'Moteur asynchrone monophasé à enroulement principal et auxiliaire ; un condensateur en série avec l’enroulement auxiliaire déphase son courant.',
    formel: 'Champ tournant si φ_A − φ_H ≈ 90° : tan φ_Z,A = −1/tan φ_Z,H ; X_C = X_{L,A} + R_A/tan φ_Z,H', verhalten: 'Les deux enroulements décalés de 90° dans l’espace, parcourus par des courants déphasés de 90°, créent un champ tournant ; la tension du condensateur dépasse souvent celle du réseau.',
    einsatz: 'Lave-linge, pompes, ventilateurs, compresseurs domestiques.', fehler: 'Utiliser un condensateur à tension assignée trop faible ; sans condensateur, le moteur ne démarre pas seul.' } },
  'f5.spannungsfall': { de: { titel: 'Spannungsfall auf Drehstromleitungen', was: 'Der Widerstand der Zuleitung verringert die Spannung an der Last und verursacht Verluste.',
    formel: 'symmetrisch: ΔU_Str = I · R_L; P_V = 3 · I² · R_L', verhalten: 'Doppelter Strom bedeutet vierfache Leitungsverluste.',
    einsatz: 'Bemessen von Leitungsquerschnitten, Begründung für hohe Übertragungsspannungen.', fehler: 'Den Spannungsfall des N-Leiters bei symmetrischer Last mitrechnen: Er führt keinen Strom.' } },
};

// Themen-Steckbrief je Beispiel (erscheint beim Laden im Reiter Steckbrief)
const THEMA = { 'stern-ohmsch': 'f5.sternschaltung', 'dreieck-ohmsch': 'f5.dreieckschaltung', 'stern-rl': 'f5.sternschaltung', 'stern-unsym-n': 'f5.neutralleiter',
  'stern-unsym-ohne-n': 'f5.neutralleiter', 'dreieck-unsym': 'f5.dreieckschaltung', 'leiterbruch-stern-n': 'f5.leiterbruch', 'leiterbruch-stern-ohne-n': 'f5.leiterbruch',
  'leiterbruch-dreieck': 'f5.leiterbruch', 'motor-dreieck': 'f5.motor', 'motor-stern': 'f5.motor', 'leistung-3wm': 'f5.sternschaltung' };
Object.assign(THEMA, { 'netz-strangspannungen': 'f5.quelle', 'netz-leiterspannungen': 'f5.quelle', 'drehfeld-anzeiger': 'f5.drehfeld', 'phasenfolge-tausch': 'f5.drehfeld',
  'stern-rc': 'f5.sternschaltung', 'hausinstallation-n': 'f5.neutralleiter', 'stern-rlc-n': 'f5.neutralleiter', 'vergleich-stern-dreieck': 'f5.dreieckschaltung', 'dreieck-rl': 'f5.dreieckschaltung',
  'dreieck-gemischt': 'f5.dreieckschaltung', 'zwei-lasten-parallel': 'f5.dreieckschaltung', 'strangbruch-stern-n': 'f5.strangbruch', 'strangbruch-dreieck': 'f5.strangbruch',
  'n-bruch-einphasen': 'f5.neutralleiter', 'einphasen-ln-ll': 'f5.einphasen', 'heizung-stufen': 'f5.einphasen', 'motor-kompensation-dreieck': 'f5.kompensation',
  'motor-kompensation-stern': 'f5.kompensation', 'leistung-1wm': 'f5.leistungsmessung', 'leistung-3wm': 'f5.leistungsmessung', 'leistung-aron': 'f5.leistungsmessung', leitungswiderstand: 'f5.spannungsfall' });
Object.assign(THEMA, { 'steinmetz-dreieck': 'f5.steinmetz', 'steinmetz-linkslauf': 'f5.steinmetz', 'steinmetz-stern': 'f5.steinmetz', kondensatormotor: 'f5.kondensatormotor' });
for (const b of beispiele) b.steckbrief = THEMA[b.id] ?? b.steckbrief;

// ------------------------------------------------------------------ Bibliothek: Thema, Stufe, Stichworte; Reihenfolge
const TH = { netz: N('Drehstromnetz und Drehfeld', 'Réseau triphasé et champ tournant'), stern: N('Sternschaltung', 'Couplage étoile'), dreieck: N('Dreieckschaltung', 'Couplage triangle'),
  fehler: N('Fehler im Drehstromnetz', 'Défauts dans le réseau triphasé'), verbraucher: N('Verbraucher und Motoren', 'Récepteurs et moteurs'),
  einphasen: N('Motoren am Einphasennetz', 'Moteurs sur réseau monophasé'), leistung: N('Leistung und Messung', 'Puissance et mesure') };
const BIB = [
  ['netz-strangspannungen', 'netz', 1, ['Strangspannung', 'Außenleiter', 'Phase', 'Neutralleiter', '230 V', 'drei Sinuskurven', 'Oszilloskop', 'Drehstromnetz']],
  ['netz-leiterspannungen', 'netz', 1, ['Leiterspannung', 'verkettete Spannung', 'Wurzel 3', '√3', '400 V', 'Zeigerbild', 'Phase gegen Phase']],
  ['drehfeld-anzeiger', 'netz', 2, ['Drehfeld', 'Drehfeldrichtung', 'Phasenfolge', 'Rechtsdrehfeld', 'Drehfeldanzeiger', 'Lampe', 'Kondensator']],
  ['phasenfolge-tausch', 'netz', 2, ['Phasenfolge', 'Phasen tauschen', 'Drehrichtungsumkehr', 'Linksdrehfeld', 'Rechts-Links-Lauf', 'zwei Leiter tauschen']],
  ['stern-ohmsch', 'stern', 1, ['Sternschaltung', 'Stern', 'symmetrisch', 'Widerstand', 'Sternpunkt', 'Neutralleiter stromlos']],
  ['stern-rl', 'stern', 2, ['Sternschaltung', 'induktiv', 'Spule', 'Phasenverschiebung', 'Blindleistung', 'cos phi']],
  ['stern-rc', 'stern', 2, ['Sternschaltung', 'kapazitiv', 'Kondensator', 'Strom eilt vor', 'Blindleistung']],
  ['stern-unsym-n', 'stern', 2, ['unsymmetrisch', 'ungleiche Last', 'Neutralleiterstrom', 'Schieflast', 'Sternschaltung']],
  ['hausinstallation-n', 'stern', 2, ['Neutralleiterstrom', 'zeichnerisch', 'Zeigerdiagramm', 'Hausinstallation', 'Einphasenverbraucher', 'Schieflast', 'Lastverteilung']],
  ['stern-rlc-n', 'stern', 3, ['Neutralleiterstrom', 'R L C', 'gemischte Last', 'unsymmetrisch', 'Zeigeraddition']],
  ['stern-unsym-ohne-n', 'stern', 3, ['Sternpunktverschiebung', 'ohne Neutralleiter', 'Millman', 'Überspannung', 'unsymmetrisch']],
  ['dreieck-ohmsch', 'dreieck', 1, ['Dreieckschaltung', 'Dreieck', 'symmetrisch', 'Widerstand', 'Leiterstrom', 'Strangstrom']],
  ['vergleich-stern-dreieck', 'dreieck', 1, ['Stern Dreieck Vergleich', 'Leistung 1:3', 'dreifache Leistung', 'Stern-Dreieck', 'Sternschaltung', 'Dreieckschaltung']],
  ['dreieck-rl', 'dreieck', 2, ['Dreieckschaltung', 'induktiv', 'Spule', 'Phasenverschiebung', 'Wurzel 3']],
  ['dreieck-unsym', 'dreieck', 2, ['Dreieckschaltung', 'unsymmetrisch', 'Leiterstrom', 'Zeigerdifferenz']],
  ['dreieck-gemischt', 'dreieck', 3, ['Dreieckschaltung', 'R L C', 'gemischte Last', 'Leiterstrom', 'Zeigerdifferenz']],
  ['zwei-lasten-parallel', 'dreieck', 3, ['Parallelschaltung', 'Gesamtstrom', 'komplex addieren', 'Zeigeraddition', 'Stern und Dreieck', 'mehrere Verbraucher']],
  ['leiterbruch-stern-n', 'fehler', 2, ['Leiterbruch', 'Phasenausfall', 'Sicherung ausgelöst', 'mit Neutralleiter', 'Sternschaltung']],
  ['strangbruch-stern-n', 'fehler', 2, ['Strangbruch', 'Heizstab defekt', 'Unterbrechung', 'Neutralleiterstrom', 'Sternschaltung']],
  ['leiterbruch-stern-ohne-n', 'fehler', 2, ['Leiterbruch', 'Phasenausfall', 'ohne Neutralleiter', 'Sternpunktverschiebung']],
  ['leiterbruch-dreieck', 'fehler', 2, ['Leiterbruch', 'Phasenausfall', 'Dreieckschaltung', 'halbe Leistung']],
  ['strangbruch-dreieck', 'fehler', 2, ['Strangbruch', 'Unterbrechung', 'Dreieckschaltung', 'zwei Drittel Leistung']],
  ['n-bruch-einphasen', 'fehler', 3, ['Neutralleiterbruch', 'N-Bruch', 'Nullleiter unterbrochen', 'Überspannung', 'Lampe brennt durch', 'Sternpunktverschiebung']],
  ['einphasen-ln-ll', 'verbraucher', 1, ['Einphasenverbraucher', '230 V an 400 V', 'falsch angeschlossen', 'Überlast', 'Heizgerät']],
  ['heizung-stufen', 'verbraucher', 2, ['Heizung', 'Leistungsstufen', 'Stufenschaltung', 'Heizstab', 'Stern', 'Dreieck', 'Durchlauferhitzer']],
  ['motor-dreieck', 'verbraucher', 2, ['Drehstrommotor', 'Asynchronmotor', 'Dreieck', 'Motorstrom', 'Bemessungsstrom']],
  ['motor-stern', 'verbraucher', 2, ['Drehstrommotor', 'Stern', 'Stern-Dreieck-Anlauf', 'Anlaufstrom', 'Verhältnis 1:3']],
  ['motor-kompensation-dreieck', 'verbraucher', 3, ['Kompensation', 'Blindstromkompensation', 'Kondensatorbatterie', 'cos phi verbessern', 'Leistungsfaktor', 'Dreieck']],
  ['motor-kompensation-stern', 'verbraucher', 3, ['Kompensation', 'Kondensatoren in Stern', 'dreifache Kapazität', 'Leistungsfaktor', 'Blindleistung']],
  ['steinmetz-dreieck', 'einphasen', 2, ['Steinmetzschaltung', 'Steinmetz', 'Drehstrommotor an 230 V', 'Einphasennetz', 'Betriebskondensator', '70 µF je kW', 'Faustformel', 'Dreieck', 'Rechtslauf']],
  ['steinmetz-linkslauf', 'einphasen', 2, ['Steinmetzschaltung', 'Linkslauf', 'Drehrichtungsumkehr', 'Kondensator umklemmen', 'Rechts-Links-Lauf', 'Einphasennetz']],
  ['steinmetz-stern', 'einphasen', 3, ['Steinmetzschaltung', 'Stern', 'Einphasennetz', 'Betriebskondensator', 'elliptisches Drehfeld', 'geringe Leistung']],
  ['kondensatormotor', 'einphasen', 2, ['Kondensatormotor', 'Einphasenmotor', 'Hauptwicklung', 'Hilfswicklung', 'Betriebskondensator', '90 Grad', 'Drehfeld', 'Waschmaschine']],
  ['leistung-1wm', 'leistung', 2, ['Wattmeter', 'Leistungsmessung', 'symmetrische Last', 'mal drei', 'Wirkleistung']],
  ['leistung-3wm', 'leistung', 2, ['Wattmeter', 'Drei-Wattmeter-Methode', 'Leistungsmessung', 'unsymmetrisch', 'Wirkleistung']],
  ['leitungswiderstand', 'leistung', 2, ['Spannungsfall', 'Leitungswiderstand', 'Leitungsverluste', 'Querschnitt', 'Zuleitung']],
  ['leistung-aron', 'leistung', 3, ['Aron-Schaltung', 'Zwei-Wattmeter-Methode', 'Leistungsmessung', 'ohne Neutralleiter', 'Wattmeter']],
];
{ const nach = new Map(beispiele.map((b) => [b.id, b])), neu = BIB.map(([id, th, stufe, stichworte]) => Object.assign(nach.get(id), { thema: TH[th], stufe, stichworte }));
  if (neu.length !== beispiele.length) throw new Error('f5: Bibliotheksliste unvollständig');
  beispiele.splice(0, beispiele.length, ...neu); }

export default {
  id: 'f5', name: N('Drehstrom', 'Courant triphasé'),
  gruppen: [{ id: 'f5.quellen', name: N('Drehstromnetz', 'Réseau triphasé') }, { id: 'f5.lasten', name: N('Drehstromlasten', 'Charges triphasées') }, { id: 'f5.schalter', name: N('Schalten', 'Commutation') }],
  bauteile, beispiele, steckbriefe,
};
