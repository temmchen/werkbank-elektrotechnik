// Bereich f4: Wechselstromtechnik – R, L, C an Sinusspannung, Reihen- und Parallelschaltungen, Resonanz,
// Kompensation, Leistung. Alle Sollwerte von Hand mit X_L = 2·π·f·L, X_C = 1/(2·π·f·C), Z und φ = φ_u − φ_i.
import { L, R } from '../../core/symbol.js';
import { aufbau, meldePins, N } from '../f2/aufbau.js';
import steckbriefe from './steckbriefe.js';

const bauteile = [
  // Reale Spule: Wicklungswiderstand R und Induktivität L in Reihe (innerer Knoten); u und i an den Klemmen
  { typ: 'f4.RealeSpule', kb: 'L', name: N('Reale Spule (R und L)', 'Bobine réelle (R et L)'), gruppe: 'wechsel', steckbrief: 'f4.realespule',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: 0 }], box: [-40, -12, 40, 12], klemmen: { a: 'a', b: 'b', i: 'l' },
    param: [{ id: 'R', name: N('Wicklungswiderstand', 'Résistance de l’enroulement'), einheit: 'Ω', std: 50, min: 0, lauf: true },
      { id: 'L', name: N('Induktivität', 'Inductance'), einheit: 'H', std: 0.5, min: 0, lauf: true }],
    netz: (b, k) => { const m = k.intern(); return [{ id: 'r', art: 'R', a: k('a'), b: m, R: Math.max(b.p.R, 1e-6) }, { id: 'l', art: 'L', a: m, b: k('b'), L: b.p.L }]; },
    zeichne: () => L(-40, 0, -34, 0) + R(-34, -8, 30, 16) + L(-4, 0, 4, 0) + R(4, -8, 30, 16, 'fl') + L(34, 0, 40, 0) },
];
meldePins(bauteile);

const beispiele = [];
const w = 2 * Math.PI * 50;
const XL = (Lw) => w * Lw, XC = (C) => 1 / (w * C);
const oszi = [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'i' }];

// Grundaufbau: G1 links (230 V, 50 Hz), Strommesser P1 oben. Gibt Aufbau, Quelle und Ende des Strommessers zurück.
function rahmen(titel, U = 230, f = 50) {
  const a = aufbau(titel);
  const g = a.b('UW', 'G1', 80, 220, { U, f }), p1 = a.b('AM', 'P1', 180, 100);
  a.d([g, 'a'], [80, 100], [p1, 'a']);
  return { a, g, p1 };
}
// Reihenschaltung: alle Teile bis auf das letzte waagrecht oben, das letzte senkrecht rechts
function reihe(titel, teile, U, f) {
  const { a, g, p1 } = rahmen(titel, U, f); let vor = [p1, 'b'];
  teile.forEach(([typ, name, p], k) => {
    if (k < teile.length - 1) { const t = a.b(typ, name, 320 + 120 * k, 100, p); a.d(vor, [t, 'a']); vor = [t, 'b']; return; }
    const x = 320 + 120 * k, t = a.b(typ, name, x, 220, p, 90);
    a.d(vor, [x, 100], [t, 'a']); a.d([t, 'b'], [x, 340], [80, 340], [g, 'b']);
  });
  return a.fertig();
}
// Parallelschaltung: alle Teile senkrecht nebeneinander
function parallel(titel, teile, U, f) {
  const { a, g, p1 } = rahmen(titel, U, f), xs = teile.map((_, k) => 320 + 120 * k), xe = xs[xs.length - 1];
  teile.forEach(([typ, name, p], k) => a.b(typ, name, xs[k], 220, p, 90));
  const t = a.fertig().bauteile.slice(2);
  a.d([p1, 'b'], [xe, 100], [t[t.length - 1], 'a']); a.d([t[t.length - 1], 'b'], [xe, 340], [80, 340], [g, 'b']);
  t.slice(0, -1).forEach((b, k) => { a.d([xs[k], 100], [b, 'a']); a.d([b, 'b'], [xs[k], 340]); });
  return a.fertig();
}
const zeigerU = (...n) => [{ name: 'G1', groesse: 'u' }, ...n.map((name) => ({ name, groesse: 'u' })), { name: 'P1', groesse: 'i' }];
const zeigerI = (...n) => [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'i' }, ...n.map((name) => ({ name, groesse: 'i' }))];

// ---------------------------------------------------------------- 1 Widerstand
// I = U/R = 230/100 = 2,3 A; φ = 0°; P = U·I = 529 W; Q = 0
beispiele.push({ id: 'r', steckbrief: 'f4.wirkwiderstand', titel: N('Widerstand an Wechselspannung', 'Résistance en courant alternatif'),
  text: N('Am Wirkwiderstand sind Strom und Spannung in Phase. Er nimmt nur Wirkleistung auf, die Leistungskurve bleibt immer positiv.',
    'Dans une résistance, courant et tension sont en phase. Elle n’absorbe que de la puissance active, la courbe de puissance reste toujours positive.'),
  frage: N('Ändert sich der Strom, wenn die Frequenz verdoppelt wird?', 'Le courant varie-t-il si la fréquence est doublée ?'),
  schaltung: reihe('R an Wechselspannung', [['R', 'R1', { R: 100 }]]), oszi: [{ name: 'R1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'R1', groesse: 'p' }], zeiger: zeigerU('R1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 2.3 }, { name: 'R1', groesse: 'p', wert: 529 }, { name: 'R1', groesse: 'phi', wert: 0, abs: 0.01 }] });

// ---------------------------------------------------------------- 2 Spule
// X_L = 2π·50·0,5 = 157,08 Ω; I = 230/157,08 = 1,4642 A; φ = +90°; Q_L = U·I = 336,8 var; P = 0
beispiele.push({ id: 'l', steckbrief: 'f4.blindwiderstand', titel: N('Spule an Wechselspannung', 'Bobine en courant alternatif'),
  text: N('An der idealen Spule eilt die Spannung dem Strom um 90° voraus. Die Spule nimmt keine Wirkleistung auf, sie pendelt nur Blindleistung hin und her.',
    'Aux bornes d’une bobine idéale, la tension est en avance de 90° sur le courant. La bobine n’absorbe pas de puissance active, elle échange seulement de la puissance réactive.'),
  frage: N('Wie ändert sich der Strom, wenn die Frequenz verdoppelt wird?', 'Comment varie le courant si la fréquence est doublée ?'),
  schaltung: reihe('L an Wechselspannung', [['L', 'L1', { L: 0.5 }]]), oszi: [{ name: 'L1', groesse: 'u' }, { name: 'L1', groesse: 'i' }, { name: 'L1', groesse: 'p' }], zeiger: zeigerU('L1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / XL(0.5) }, { name: 'L1', groesse: 'phi', wert: 90 }, { name: 'L1', groesse: 'q', wert: 230 ** 2 / XL(0.5) }, { name: 'L1', groesse: 'p', wert: 0, abs: 0.01 }] });

// ---------------------------------------------------------------- 3 Kondensator
// X_C = 1/(2π·50·10 µF) = 318,31 Ω; I = 230/318,31 = 0,7226 A; φ = −90°; Q_C = −166,2 var
beispiele.push({ id: 'c', steckbrief: 'f4.blindwiderstand', titel: N('Kondensator an Wechselspannung', 'Condensateur en courant alternatif'),
  text: N('Am Kondensator eilt der Strom der Spannung um 90° voraus. Mit steigender Frequenz sinkt der Blindwiderstand und der Strom wird größer.',
    'Dans un condensateur, le courant est en avance de 90° sur la tension. Quand la fréquence augmente, la réactance diminue et le courant augmente.'),
  frage: N('Welche Kapazität braucht man für den doppelten Strom?', 'Quelle capacité faut-il pour obtenir un courant double ?'),
  schaltung: reihe('C an Wechselspannung', [['C', 'C1', { C: 10e-6 }]]), oszi: [{ name: 'C1', groesse: 'u' }, { name: 'C1', groesse: 'i' }, { name: 'C1', groesse: 'p' }], zeiger: zeigerU('C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / XC(10e-6) }, { name: 'C1', groesse: 'phi', wert: -90 }, { name: 'C1', groesse: 'q', wert: -(230 ** 2) / XC(10e-6) }] });

// ---------------------------------------------------------------- 4 RL-Reihenschaltung
// X_L = 94,248 Ω; Z = √(100² + 94,248²) = 137,41 Ω; I = 230/137,41 = 1,6738 A
// U_R = 167,38 V; U_L = 157,75 V; φ = arctan(X_L/R) = 43,30°; P = I²·R = 280,2 W; Q = I²·X_L = 264,0 var
beispiele.push({ id: 'rl-reihe', steckbrief: 'f4.rlglied', titel: N('RL-Reihenschaltung', 'Circuit RL série'),
  text: N('Durch R und L fließt derselbe Strom. Die Teilspannungen stehen senkrecht aufeinander und ergeben geometrisch addiert die Netzspannung.',
    'Le même courant traverse R et L. Les tensions partielles sont perpendiculaires et leur somme géométrique donne la tension du réseau.'),
  frage: N('Warum ist U_R + U_L größer als 230 V?', 'Pourquoi U_R + U_L dépasse-t-elle 230 V ?'),
  schaltung: reihe('RL-Reihe', [['R', 'R1', { R: 100 }], ['L', 'L1', { L: 0.3 }]]), oszi, zeiger: zeigerU('R1', 'L1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / Math.hypot(100, XL(0.3)) }, { name: 'R1', groesse: 'u', wert: 167.38 }, { name: 'L1', groesse: 'u', wert: 157.75 },
    { name: 'R1', groesse: 'p', wert: 280.15 }, { name: 'L1', groesse: 'q', wert: 264.04 }, { name: 'G1', groesse: 'q', wert: -264.04 }] });

// ---------------------------------------------------------------- 5 RC-Reihenschaltung
// X_C = 318,31 Ω; Z = √(220² + 318,31²) = 386,94 Ω; I = 0,5944 A; U_R = 130,77 V; U_C = 189,21 V; φ = −55,35°
beispiele.push({ id: 'rc-reihe', steckbrief: 'f4.rcglied', titel: N('RC-Reihenschaltung', 'Circuit RC série'),
  text: N('In der RC-Reihenschaltung eilt der Strom der Netzspannung voraus. Die Kondensatorspannung hängt der Widerstandsspannung um 90° nach.',
    'Dans le circuit RC série, le courant est en avance sur la tension du réseau. La tension du condensateur est en retard de 90° sur celle de la résistance.'),
  frage: N('Bei welcher Frequenz sind U_R und U_C gleich groß?', 'À quelle fréquence U_R et U_C sont-elles égales ?'),
  schaltung: reihe('RC-Reihe', [['R', 'R1', { R: 220 }], ['C', 'C1', { C: 10e-6 }]]), oszi, zeiger: zeigerU('R1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.59441 }, { name: 'R1', groesse: 'u', wert: 130.77 }, { name: 'C1', groesse: 'u', wert: 189.21 }, { name: 'R1', groesse: 'p', wert: 77.731 }, { name: 'C1', groesse: 'q', wert: -112.47 }] });

// ---------------------------------------------------------------- 6 RLC-Reihenschaltung
// X_L = 157,08 Ω; X_C = 144,69 Ω; X = 12,39 Ω; Z = √(100² + 12,39²) = 100,77 Ω; I = 2,2825 A; φ = +7,07° (induktiv)
// U_R = 228,25 V; U_L = 358,54 V; U_C = 330,25 V (Teilspannungen größer als U: Spannungsüberhöhung)
beispiele.push({ id: 'rlc-reihe', steckbrief: 'f4.rlcreihe', titel: N('RLC-Reihenschaltung', 'Circuit RLC série'),
  text: N('Die Spannungen an L und C sind gegenphasig und heben sich zum großen Teil auf. Jede einzelne ist hier größer als die Netzspannung.',
    'Les tensions aux bornes de L et de C sont en opposition de phase et se compensent en grande partie. Chacune est ici plus grande que la tension du réseau.'),
  frage: N('Wie groß müsste C1 sein, damit der Strom am größten wird?', 'Quelle valeur faudrait-il pour C1 pour que le courant soit maximal ?'),
  schaltung: reihe('RLC-Reihe', [['R', 'R1', { R: 100 }], ['L', 'L1', { L: 0.5 }], ['C', 'C1', { C: 22e-6 }]]), oszi, zeiger: zeigerU('R1', 'L1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 2.2825 }, { name: 'R1', groesse: 'u', wert: 228.25 }, { name: 'L1', groesse: 'u', wert: 358.54 }, { name: 'C1', groesse: 'u', wert: 330.25 }] });

// ---------------------------------------------------------------- 7 RL-Parallelschaltung
// I_R = 230/100 = 2,3 A; I_L = 230/157,08 = 1,4642 A; I = √(2,3² + 1,4642²) = 2,7265 A; φ = arctan(I_L/I_R) = 32,48°
beispiele.push({ id: 'rl-parallel', steckbrief: 'f4.parallel', titel: N('RL-Parallelschaltung', 'Circuit RL parallèle'),
  text: N('R und L liegen an derselben Spannung. Die Zweigströme stehen senkrecht aufeinander, der Gesamtstrom ist ihre geometrische Summe.',
    'R et L sont soumises à la même tension. Les courants de branche sont perpendiculaires, le courant total est leur somme géométrique.'),
  frage: N('Wie ändert sich der Gesamtstrom, wenn die Frequenz steigt?', 'Comment varie le courant total quand la fréquence augmente ?'),
  schaltung: parallel('RL-parallel', [['R', 'R1', { R: 100 }], ['L', 'L1', { L: 0.5 }]]), oszi, zeiger: zeigerI('R1', 'L1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 2.7265 }, { name: 'R1', groesse: 'i', wert: 2.3 }, { name: 'L1', groesse: 'i', wert: 1.4642 }, { name: 'G1', groesse: 'p', wert: -529 }] });

// ---------------------------------------------------------------- 8 RC-Parallelschaltung
// I_R = 230/330 = 0,6970 A; I_C = 230/318,31 = 0,7226 A; I = √(0,697² + 0,7226²) = 1,0039 A; φ = −46,03°
beispiele.push({ id: 'rc-parallel', steckbrief: 'f4.parallel', titel: N('RC-Parallelschaltung', 'Circuit RC parallèle'),
  text: N('Der Kondensatorstrom eilt der Spannung um 90° voraus, der Widerstandsstrom ist in Phase. Der Gesamtstrom ist kleiner als die Summe der Zweigströme.',
    'Le courant du condensateur est en avance de 90° sur la tension, celui de la résistance est en phase. Le courant total est plus petit que la somme des courants de branche.'),
  frage: N('Welcher Zweig bestimmt den Strom bei sehr hoher Frequenz?', 'Quelle branche détermine le courant à très haute fréquence ?'),
  schaltung: parallel('RC-parallel', [['R', 'R1', { R: 330 }], ['C', 'C1', { C: 10e-6 }]]), oszi, zeiger: zeigerI('R1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 1.0039 }, { name: 'R1', groesse: 'i', wert: 0.69697 }, { name: 'C1', groesse: 'i', wert: 0.72257 }] });

// ---------------------------------------------------------------- 9 RLC-Parallelschaltung
// I_R = 2,3 A; I_L = 1,4642 A; I_C = 0,7226 A; I_B = I_L − I_C = 0,7417 A; I = √(2,3² + 0,7417²) = 2,4166 A; φ = 17,87° (induktiv)
beispiele.push({ id: 'rlc-parallel', steckbrief: 'f4.parallel', titel: N('RLC-Parallelschaltung', 'Circuit RLC parallèle'),
  text: N('Spulen- und Kondensatorstrom sind gegenphasig, ein Teil der Blindströme gleicht sich schon in der Schaltung aus. Der Gesamtstrom ist deutlich kleiner als die Summe der Beträge.',
    'Les courants de la bobine et du condensateur sont en opposition de phase, une partie des courants réactifs se compense dans le circuit. Le courant total est nettement inférieur à la somme des valeurs.'),
  frage: N('Für welche Kapazität wird der Gesamtstrom gleich I_R?', 'Pour quelle capacité le courant total devient-il égal à I_R ?'),
  schaltung: parallel('RLC-parallel', [['R', 'R1', { R: 100 }], ['L', 'L1', { L: 0.5 }], ['C', 'C1', { C: 10e-6 }]]), oszi, zeiger: zeigerI('R1', 'L1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 2.4166 }, { name: 'L1', groesse: 'i', wert: 1.4642 }, { name: 'C1', groesse: 'i', wert: 0.72257 }, { name: 'G1', groesse: 'q', wert: -170.58 }] });

// ---------------------------------------------------------------- 10 Gemischte Schaltung A: R in Reihe zu L ∥ C
// L ∥ C: B = 1/X_L − 1/X_C = 1/157,08 − 1/318,31 = 3,2246 mS (induktiv) → X = 310,12 Ω
// Z = √(100² + 310,12²) = 325,84 Ω; I = 0,70587 A; U_R = 70,59 V; U_LC = 218,90 V; I_L = 1,3936 A; I_C = 0,6877 A; φ = 72,13°
{
  const { a, g, p1 } = rahmen('R vor L ∥ C');
  const r1 = a.b('R', 'R1', 320, 100, { R: 100 }), l1 = a.b('L', 'L1', 440, 220, { L: 0.5 }, 90), c1 = a.b('C', 'C1', 560, 220, { C: 10e-6 }, 90);
  a.d([p1, 'b'], [r1, 'a']); a.d([r1, 'b'], [560, 100], [c1, 'a']); a.d([440, 100], [l1, 'a']); a.d([c1, 'b'], [560, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [440, 340]);
  beispiele.push({ id: 'gemischt-a', steckbrief: 'f4.gemischt', titel: N('Gemischte Schaltung: R vor L ∥ C', 'Montage mixte : R en série avec L ∥ C'),
    text: N('Die Parallelschaltung aus L und C wirkt hier wie eine Spule mit 310 Ω. Die Zweigströme in L1 und C1 sind größer als der Strom durch R1.',
      'Le groupement parallèle L–C se comporte ici comme une bobine de 310 Ω. Les courants dans L1 et C1 sont plus grands que le courant dans R1.'),
    frage: N('Was passiert bei der Frequenz, bei der X_L = X_C wird?', 'Que se passe-t-il à la fréquence où X_L = X_C ?'),
    schaltung: a.fertig(), oszi, zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'L1', groesse: 'u' }, { name: 'L1', groesse: 'i' }, { name: 'C1', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 0.70587 }, { name: 'R1', groesse: 'u', wert: 70.587 }, { name: 'L1', groesse: 'u', wert: 218.90 }, { name: 'L1', groesse: 'i', wert: 1.3936 }, { name: 'C1', groesse: 'i', wert: 0.68770 }] });
}

// ---------------------------------------------------------------- 11 Gemischte Schaltung B: L in Reihe zu R ∥ C
// X_L = 62,83 Ω; X_C = 144,69 Ω. R ∥ C: Y = 1/R + j/X_C = 0,01 S + j·6,911 mS → Z_RC = 1/Y = 67,67 Ω − j·46,77 Ω
// Z = 67,67 + j·(62,83 − 46,77) = 67,67 + j·16,06 Ω → |Z| = 69,55 Ω; I = 3,3069 A; φ = 13,35°
// U_L = 207,78 V; U_RC = I·|Z_RC| = 3,3069 · 82,26 = 272,03 V; I_R = 2,7203 A; I_C = 1,8802 A
{
  const { a, g, p1 } = rahmen('L vor R ∥ C');
  const l1 = a.b('L', 'L1', 320, 100, { L: 0.2 }), r1 = a.b('R', 'R1', 440, 220, { R: 100 }, 90), c1 = a.b('C', 'C1', 560, 220, { C: 22e-6 }, 90);
  a.d([p1, 'b'], [l1, 'a']); a.d([l1, 'b'], [560, 100], [c1, 'a']); a.d([440, 100], [r1, 'a']); a.d([c1, 'b'], [560, 340], [80, 340], [g, 'b']); a.d([r1, 'b'], [440, 340]);
  beispiele.push({ id: 'gemischt-b', steckbrief: 'f4.gemischt', titel: N('Gemischte Schaltung: L vor R ∥ C', 'Montage mixte : L en série avec R ∥ C'),
    text: N('Die Spule liegt in Reihe zu einer RC-Parallelschaltung. Die Spannung am Verbraucher R1 ist hier größer als die Netzspannung.',
      'La bobine est en série avec un groupement RC parallèle. La tension aux bornes du récepteur R1 est ici plus grande que la tension du réseau.'),
    frage: N('Wie ändert sich die Spannung an R1, wenn C1 entfernt wird?', 'Comment varie la tension aux bornes de R1 si l’on retire C1 ?'),
    schaltung: a.fertig(), oszi, zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'L1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'C1', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 3.3069 }, { name: 'L1', groesse: 'u', wert: 207.78 }, { name: 'R1', groesse: 'u', wert: 272.03 }, { name: 'C1', groesse: 'i', wert: 1.8802 }, { name: 'R1', groesse: 'p', wert: 740.02 }] });
}

// ---------------------------------------------------------------- 12 Reale Spule
// R = 50 Ω, X_L = 157,08 Ω: Z = √(50² + 157,08²) = 164,85 Ω; I = 1,3952 A; φ = arctan(157,08/50) = 72,34°
// P = I²·R = 97,34 W; Q = I²·X_L = 305,79 var; innere Teilspannungen U_R = 69,76 V, U_L = 219,16 V
{
  const { a, g, p1 } = rahmen('Reale Spule');
  const l1 = a.b('f4.RealeSpule', 'L1', 320, 220, { R: 50, L: 0.5 }, 90), p2 = a.b('VM', 'P2', 440, 220, {}, 90);
  a.d([p1, 'b'], [440, 100], [p2, 'a']); a.d([320, 100], [l1, 'a']); a.d([p2, 'b'], [440, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [320, 340]);
  beispiele.push({ id: 'reale-spule', steckbrief: 'f4.realespule', titel: N('Reale Spule', 'Bobine réelle'),
    text: N('Eine echte Spule hat neben der Induktivität den Widerstand ihres Drahtes. Darum ist φ kleiner als 90° und die Spule nimmt Wirkleistung auf.',
      'Une bobine réelle possède, en plus de son inductance, la résistance de son fil. C’est pourquoi φ est inférieur à 90° et la bobine absorbe de la puissance active.'),
    frage: N('Wie kann man R und L einer unbekannten Spule mit einer Gleich- und einer Wechselspannungsmessung bestimmen?', 'Comment déterminer R et L d’une bobine inconnue par une mesure en continu et une mesure en alternatif ?'),
    schaltung: a.fertig(), oszi, zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'L1', groesse: 'u' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 1.3952 }, { name: 'L1', groesse: 'phi', wert: 72.343 }, { name: 'L1', groesse: 'p', wert: 97.336 }, { name: 'L1', groesse: 'q', wert: 305.79 }, { name: 'L1', el: 'r', groesse: 'u', wert: 69.762 }] });
}

// ---------------------------------------------------------------- 13 Reihenresonanz
// L = 0,1 H, C = 100 µF: f_0 = 1/(2π·√(L·C)) = 50,33 Hz; bei f = f_0: X_L = X_C = √(L/C) = 31,62 Ω
// Z = R = 10 Ω → I = 10 V / 10 Ω = 1 A; U_L = U_C = 31,62 V (Güte Q = 3,16); φ = 0°
beispiele.push({ id: 'resonanz', steckbrief: 'f4.resonanz', titel: N('Reihenresonanz', 'Résonance série'),
  text: N('Bei der Resonanzfrequenz heben sich X_L und X_C genau auf, der Kreis wirkt wie der reine Widerstand R1. Der Strom ist am größten, an L und C liegt das 3,16-Fache der Quellenspannung.',
    'À la fréquence de résonance, X_L et X_C se compensent exactement et le circuit se comporte comme la seule résistance R1. Le courant est maximal, L et C supportent 3,16 fois la tension de la source.'),
  frage: N('Was geschieht mit Strom und φ, wenn die Frequenz auf 40 Hz oder 60 Hz verstellt wird?', 'Que deviennent le courant et φ si la fréquence passe à 40 Hz ou à 60 Hz ?'),
  schaltung: reihe('Reihenresonanz', [['R', 'R1', { R: 10 }], ['L', 'L1', { L: 0.1 }], ['C', 'C1', { C: 100e-6 }]], 10, 50.33), oszi, zeiger: zeigerU('R1', 'L1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 1 }, { name: 'L1', groesse: 'u', wert: Math.sqrt(0.1 / 100e-6) }, { name: 'C1', groesse: 'u', wert: Math.sqrt(0.1 / 100e-6) }, { name: 'R1', groesse: 'u', wert: 10 }] });

// ---------------------------------------------------------------- 14 Parallelkompensation
// Verbraucher R = 40 Ω, X_L = 31,42 Ω: Z = 50,86 Ω; I_V = 4,522 A; P = I²·R = 817,9 W; Q_L = I²·X_L = 642,4 var; cos φ_1 = 0,786
// C = 22 µF zugeschaltet: Q_C = U²·ω·C = 230²·314,16·22·10⁻⁶ = 365,6 var; Q = 276,8 var
// S = √(817,9² + 276,8²) = 863,5 VA; cos φ_2 = 0,947; I = S/U = 3,754 A (vorher 4,522 A)
{
  const { a, g, p1 } = rahmen('Kompensation');
  const r1 = a.b('R', 'R1', 320, 160, { R: 40 }, 90), l1 = a.b('L', 'L1', 320, 280, { L: 0.1 }, 90);
  const s1 = a.b('Schalter', 'S1', 480, 160, {}, 90), c1 = a.b('C', 'C1', 480, 280, { C: 22e-6 }, 90);
  a.d([p1, 'b'], [480, 100], [s1, 'a']); a.d([320, 100], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([s1, 'b'], [c1, 'a']);
  a.d([c1, 'b'], [480, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [320, 340]);
  beispiele.push({ id: 'kompensation', steckbrief: 'f4.kompensation', titel: N('Blindleistungskompensation', 'Compensation de l’énergie réactive'),
    text: N('Der induktive Verbraucher (R1 mit L1) hat cos φ = 0,79. Mit S1 wird C1 parallel geschaltet: Der Netzstrom sinkt von 4,52 A auf 3,75 A, der Verbraucher selbst merkt nichts davon.',
      'Le récepteur inductif (R1 avec L1) a un cos φ de 0,79. S1 branche C1 en parallèle : le courant de ligne baisse de 4,52 A à 3,75 A, le récepteur lui-même n’est pas affecté.'),
    frage: N('Welche Kapazität wäre für cos φ = 1 nötig?', 'Quelle capacité faudrait-il pour obtenir cos φ = 1 ?'),
    schaltung: a.fertig(), ablauf: [{ t: 0.04, name: 'S1', aktion: 'klick' }], dauer: 0.08, oszi, zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'i' }, { name: 'R1', groesse: 'i' }, { name: 'C1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 3.7544 }, { name: 'R1', groesse: 'i', wert: 4.5220 }, { name: 'R1', groesse: 'p', wert: 817.95 }, { name: 'C1', groesse: 'q', wert: -365.62 }, { name: 'G1', groesse: 'q', wert: -276.80 }] });
}

// ---------------------------------------------------------------- 15 Leistungsmessung P, Q, S
// R = 60 Ω, X_L = 78,54 Ω: Z = 98,84 Ω; I = 2,3271 A; P = I²·R = 324,9 W; Q = I²·X_L = 425,3 var
// S = U·I = 535,2 VA; cos φ = P/S = 0,607; φ = 52,62°
{
  const a = aufbau('Leistungsmessung');
  const g = a.b('UW', 'G1', 80, 220, { U: 230, f: 50 }), w1 = a.b('WM', 'P2', 220, 100), p1 = a.b('AM', 'P1', 360, 100);
  const r1 = a.b('R', 'R1', 480, 160, { R: 60 }, 90), l1 = a.b('L', 'L1', 480, 280, { L: 0.25 }, 90), p3 = a.b('VM', 'P3', 600, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [w1, 'a']); a.d([w1, 'u1'], [220, 40], [140, 40], [140, 100]); a.d([w1, 'b'], [p1, 'a']); a.d([p1, 'b'], [600, 100], [p3, 'a']);
  a.d([480, 100], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([w1, 'u2'], [220, 340]); a.d([p3, 'b'], [600, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [480, 340]);
  beispiele.push({ id: 'leistung', steckbrief: 'f4.leistung', titel: N('Wirk-, Blind- und Scheinleistung', 'Puissances active, réactive et apparente'),
    text: N('Spannungs- und Strommesser ergeben die Scheinleistung S = U·I, der Leistungsmesser zeigt nur die Wirkleistung P. Die Differenz steckt in der Blindleistung der Spule.',
      'Le voltmètre et l’ampèremètre donnent la puissance apparente S = U·I, le wattmètre n’indique que la puissance active P. La différence correspond à la puissance réactive de la bobine.'),
    frage: N('Wie groß ist der Leistungsfaktor, und wie ändert er sich, wenn R1 verdoppelt wird?', 'Que vaut le facteur de puissance et comment varie-t-il si R1 est doublée ?'),
    schaltung: a.fertig(), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'i' }, { name: 'G1', groesse: 'p' }], zeiger: zeigerU('R1', 'L1'),
    soll: [{ name: 'P1', groesse: 'i', wert: 2.3271 }, { name: 'P3', groesse: 'u', wert: 230 }, { name: 'R1', groesse: 'p', wert: 324.92 }, { name: 'L1', groesse: 'q', wert: 425.32 }, { name: 'G1', groesse: 's', wert: 535.23 }] });
}

export default {
  id: 'f4', name: N('Wechselstromtechnik', 'Courant alternatif'),
  gruppen: [{ id: 'wechsel', name: N('Wechselstrom-Bauteile', 'Composants pour l’alternatif') }],
  bauteile, beispiele, steckbriefe,
};
