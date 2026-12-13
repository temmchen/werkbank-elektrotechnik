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

// ================================================================ Erweiterung der Bibliothek
const wf = (f) => 2 * Math.PI * f;
const neu = (o) => beispiele.push(o);

// ---------------------------------------------------------------- Spule bei verschiedenen Frequenzen
// f = 100 Hz: X_L = 2π·100·0,1 = 62,83 Ω; I = 10 V/62,83 Ω = 0,1592 A (bei 50 Hz: 31,42 Ω, 0,3183 A)
neu({ id: 'l-frequenz', steckbrief: 'f4.frequenz', titel: N('Spule: Blindwiderstand und Frequenz', 'Bobine : réactance et fréquence'),
  text: N('Die Frequenz der Quelle lässt sich im Lauf verstellen. X_L wächst proportional mit f, der Strom sinkt im gleichen Verhältnis – bei 100 Hz fließt halb so viel Strom wie bei 50 Hz.',
    'La fréquence de la source se règle pendant la simulation. X_L croît proportionnellement à f et le courant diminue dans le même rapport – à 100 Hz il circule moitié moins de courant qu’à 50 Hz.'),
  frage: N('Welcher Strom fließt bei 1 kHz, und was geschieht bei Gleichspannung?', 'Quel courant circule à 1 kHz, et que se passe-t-il en continu ?'),
  schaltung: reihe('L und Frequenz', [['L', 'L1', { L: 0.1 }]], 10, 100), oszi, zeiger: zeigerU('L1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 10 / (wf(100) * 0.1) }, { name: 'L1', groesse: 'phi', wert: 90 }, { name: 'L1', groesse: 'u', wert: 10 }] });

// ---------------------------------------------------------------- Kondensator bei verschiedenen Frequenzen
// f = 1 kHz: X_C = 1/(2π·1000·1 µF) = 159,15 Ω; I = 10/159,15 = 62,83 mA (bei 100 Hz: 1591,5 Ω, 6,283 mA)
neu({ id: 'c-frequenz', steckbrief: 'f4.frequenz', titel: N('Kondensator: Blindwiderstand und Frequenz', 'Condensateur : réactance et fréquence'),
  text: N('Beim Kondensator ist es umgekehrt wie bei der Spule: X_C = 1/(2π·f·C) sinkt mit steigender Frequenz. Bei 1 kHz fließt zehnmal mehr Strom als bei 100 Hz.',
    'Pour le condensateur c’est l’inverse de la bobine : X_C = 1/(2π·f·C) diminue quand la fréquence augmente. À 1 kHz il circule dix fois plus de courant qu’à 100 Hz.'),
  frage: N('Warum sperrt ein Kondensator Gleichstrom?', 'Pourquoi un condensateur bloque-t-il le courant continu ?'),
  schaltung: reihe('C und Frequenz', [['C', 'C1', { C: 1e-6 }]], 10, 1000), oszi, zeiger: zeigerU('C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 10 * wf(1000) * 1e-6 }, { name: 'C1', groesse: 'phi', wert: -90 }, { name: 'C1', groesse: 'q', wert: -100 * wf(1000) * 1e-6 }] });

// ---------------------------------------------------------------- RL-Reihe, zweites Zahlenbeispiel
// X_L = 2π·50·0,127 = 39,90 Ω; Z = √(30² + 39,90²) = 49,92 Ω; I = 230/49,92 = 4,608 A
// U_R = 138,2 V; U_L = 183,8 V; φ = arctan(39,90/30) = 53,06°; P = I²·R = 636,9 W
neu({ id: 'rl-reihe-2', steckbrief: 'f4.rlglied', titel: N('RL-Reihenschaltung: stark induktiv', 'Circuit RL série : fortement inductif'),
  text: N('Hier ist X_L größer als R, die Spulenspannung überwiegt und der Strom eilt der Netzspannung um 53° nach. Das Spannungsdreieck aus U_R, U_L und U ist rechtwinklig.',
    'Ici X_L est supérieure à R, la tension de la bobine domine et le courant est en retard de 53° sur la tension du réseau. Le triangle des tensions U_R, U_L et U est rectangle.'),
  frage: N('Wie groß ist der Leistungsfaktor cos φ?', 'Que vaut le facteur de puissance cos φ ?'),
  schaltung: reihe('RL-Reihe 2', [['R', 'R1', { R: 30 }], ['L', 'L1', { L: 0.127 }]]), oszi, zeiger: zeigerU('R1', 'L1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / Math.hypot(30, XL(0.127)) }, { name: 'R1', groesse: 'u', wert: 230 * 30 / Math.hypot(30, XL(0.127)) },
    { name: 'L1', groesse: 'u', wert: 230 * XL(0.127) / Math.hypot(30, XL(0.127)) }, { name: 'R1', groesse: 'p', wert: (230 / Math.hypot(30, XL(0.127))) ** 2 * 30 }] });

// ---------------------------------------------------------------- RC-Reihe, zweites Zahlenbeispiel
// X_C = 1/(2π·50·4,7 µF) = 677,3 Ω; Z = √(1000² + 677,3²) = 1207,8 Ω; I = 0,1904 A
// U_R = 190,4 V; U_C = 129,0 V; φ = −arctan(677,3/1000) = −34,11° (Wirkanteil überwiegt)
neu({ id: 'rc-reihe-2', steckbrief: 'f4.rcglied', titel: N('RC-Reihenschaltung: überwiegend ohmsch', 'Circuit RC série : surtout résistif'),
  text: N('Der Widerstand ist größer als der Blindwiderstand des Kondensators. Darum liegt der größere Teil der Spannung an R1, die Phasenverschiebung beträgt nur −34°.',
    'La résistance est plus grande que la réactance du condensateur. La plus grande partie de la tension est donc aux bornes de R1, le déphasage n’est que de −34°.'),
  frage: N('Welche Kapazität ergäbe φ = −45°?', 'Quelle capacité donnerait φ = −45° ?'),
  schaltung: reihe('RC-Reihe 2', [['R', 'R1', { R: 1000 }], ['C', 'C1', { C: 4.7e-6 }]]), oszi, zeiger: zeigerU('R1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / Math.hypot(1000, XC(4.7e-6)) }, { name: 'R1', groesse: 'u', wert: 230 * 1000 / Math.hypot(1000, XC(4.7e-6)) },
    { name: 'C1', groesse: 'u', wert: 230 * XC(4.7e-6) / Math.hypot(1000, XC(4.7e-6)) }] });

// ---------------------------------------------------------------- RLC-Reihe kapazitiv
// X_L = 62,83 Ω; X_C = 1/(2π·50·33 µF) = 96,46 Ω; X = −33,63 Ω; Z = √(50² + 33,63²) = 60,26 Ω; I = 3,817 A
// U_R = 190,9 V; U_L = 239,8 V; U_C = 368,2 V; φ = −33,92° (kapazitiv)
{
  const X = XL(0.2) - XC(33e-6), I = 230 / Math.hypot(50, X);
  neu({ id: 'rlc-reihe-kap', steckbrief: 'f4.rlcreihe', titel: N('RLC-Reihenschaltung: kapazitiv', 'Circuit RLC série : capacitif'),
    text: N('Jetzt ist X_C größer als X_L, die Schaltung wirkt kapazitiv und der Strom eilt der Netzspannung voraus. Auch hier ist die Kondensatorspannung größer als die Netzspannung.',
      'Ici X_C est supérieure à X_L, le circuit est capacitif et le courant est en avance sur la tension du réseau. Ici aussi la tension du condensateur dépasse celle du réseau.'),
    frage: N('In welche Richtung muss man die Frequenz ändern, um Resonanz zu erreichen?', 'Dans quel sens faut-il modifier la fréquence pour atteindre la résonance ?'),
    schaltung: reihe('RLC-Reihe kapazitiv', [['R', 'R1', { R: 50 }], ['L', 'L1', { L: 0.2 }], ['C', 'C1', { C: 33e-6 }]]), oszi, zeiger: zeigerU('R1', 'L1', 'C1'),
    soll: [{ name: 'P1', groesse: 'i', wert: I }, { name: 'R1', groesse: 'u', wert: 50 * I }, { name: 'L1', groesse: 'u', wert: XL(0.2) * I }, { name: 'C1', groesse: 'u', wert: XC(33e-6) * I }] });
}

// ---------------------------------------------------------------- Zwei Spulen in Reihe
// L = 0,2 + 0,3 = 0,5 H; X_L = 157,08 Ω; I = 1,4642 A; U_L1 = 230 · 0,2/0,5 = 92 V; U_L2 = 138 V
neu({ id: 'spulen-reihe', steckbrief: 'f4.blindschaltung', titel: N('Zwei Spulen in Reihe', 'Deux bobines en série'),
  text: N('Die Induktivitäten addieren sich, ebenso die Blindwiderstände. Die Spannungen sind in Phase und teilen sich im Verhältnis der Induktivitäten auf.',
    'Les inductances s’additionnent, de même que les réactances. Les tensions sont en phase et se partagent dans le rapport des inductances.'),
  frage: N('Welcher Strom fließt, wenn die beiden Spulen parallel geschaltet werden?', 'Quel courant circule si les deux bobines sont en parallèle ?'),
  schaltung: reihe('Spulen in Reihe', [['L', 'L1', { L: 0.2 }], ['L', 'L2', { L: 0.3 }]]), oszi, zeiger: zeigerU('L1', 'L2'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / XL(0.5) }, { name: 'L1', groesse: 'u', wert: 92 }, { name: 'L2', groesse: 'u', wert: 138 }] });

// ---------------------------------------------------------------- Zwei Kondensatoren in Reihe
// C = 10·10/20 = 5 µF; X_C = 636,6 Ω; I = 0,3613 A; je Kondensator 115 V
neu({ id: 'kondensatoren-reihe', steckbrief: 'f4.blindschaltung', titel: N('Zwei Kondensatoren in Reihe', 'Deux condensateurs en série'),
  text: N('In Reihe wird die Gesamtkapazität kleiner, der Blindwiderstand größer. Bei gleichen Kondensatoren teilt sich die Netzspannung je zur Hälfte auf.',
    'En série la capacité totale diminue et la réactance augmente. Avec des condensateurs identiques, la tension du réseau se partage par moitié.'),
  frage: N('Welche Spannung liegt an C1, wenn C2 auf 22 µF vergrößert wird?', 'Quelle tension apparaît aux bornes de C1 si C2 passe à 22 µF ?'),
  schaltung: reihe('Kondensatoren in Reihe', [['C', 'C1', { C: 10e-6 }], ['C', 'C2', { C: 10e-6 }]]), oszi, zeiger: zeigerU('C1', 'C2'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 / XC(5e-6) }, { name: 'C1', groesse: 'u', wert: 115 }, { name: 'C2', groesse: 'u', wert: 115 }] });

// ---------------------------------------------------------------- Kapazitiver Spannungsteiler
// C1 = 1 µF, C2 = 2,2 µF in Reihe: U_2 = U · C1/(C1 + C2) = 230/3,2 = 71,88 V; U_1 = 158,13 V
// C = 1·2,2/3,2 = 0,6875 µF; I = 230 · ω · 0,6875 µF = 49,68 mA
neu({ id: 'kapazitiver-teiler', steckbrief: 'f4.blindschaltung', titel: N('Kapazitiver Spannungsteiler', 'Diviseur de tension capacitif'),
  text: N('Zwei Kondensatoren teilen die Wechselspannung ohne Wirkverluste. Der kleinere Kondensator hat den größeren Blindwiderstand und erhält die größere Teilspannung.',
    'Deux condensateurs divisent la tension alternative sans pertes actives. Le plus petit condensateur a la plus grande réactance et reçoit la plus grande tension partielle.'),
  frage: N('Hängt das Teilerverhältnis von der Frequenz ab?', 'Le rapport de division dépend-il de la fréquence ?'),
  schaltung: reihe('Kapazitiver Teiler', [['C', 'C1', { C: 1e-6 }], ['C', 'C2', { C: 2.2e-6 }]]), oszi, zeiger: zeigerU('C1', 'C2'),
  soll: [{ name: 'C2', groesse: 'u', wert: 230 / 3.2 }, { name: 'C1', groesse: 'u', wert: 230 * 2.2 / 3.2 }, { name: 'P1', groesse: 'i', wert: 230 * w * 0.6875e-6 }] });

// ---------------------------------------------------------------- RL-Parallel, zweites Zahlenbeispiel
// I_R = 230/470 = 0,4894 A; X_L = 314,16 Ω → I_L = 0,7321 A; I = √(0,4894² + 0,7321²) = 0,8806 A; φ = 56,24°
neu({ id: 'rl-parallel-2', steckbrief: 'f4.parallel', titel: N('RL-Parallelschaltung: Blindstrom überwiegt', 'Circuit RL parallèle : courant réactif dominant'),
  text: N('Der Spulenstrom ist hier größer als der Wirkstrom. Der Gesamtstrom eilt der Spannung darum um mehr als 45° nach.',
    'Le courant de la bobine est ici plus grand que le courant actif. Le courant total est donc en retard de plus de 45° sur la tension.'),
  frage: N('Welcher Widerstand ergäbe genau φ = 45°?', 'Quelle résistance donnerait exactement φ = 45° ?'),
  schaltung: parallel('RL-parallel 2', [['R', 'R1', { R: 470 }], ['L', 'L1', { L: 1 }]]), oszi, zeiger: zeigerI('R1', 'L1'),
  soll: [{ name: 'P1', groesse: 'i', wert: Math.hypot(230 / 470, 230 / XL(1)) }, { name: 'R1', groesse: 'i', wert: 230 / 470 }, { name: 'L1', groesse: 'i', wert: 230 / XL(1) }] });

// ---------------------------------------------------------------- RC-Parallel, zweites Zahlenbeispiel
// I_R = 2,3 A; X_C = 1/(2π·50·47 µF) = 67,73 Ω → I_C = 3,396 A; I = 4,102 A; φ = −55,89°
neu({ id: 'rc-parallel-2', steckbrief: 'f4.parallel', titel: N('RC-Parallelschaltung: Blindstrom überwiegt', 'Circuit RC parallèle : courant réactif dominant'),
  text: N('Mit 47 µF ist der Kondensatorstrom größer als der Strom durch R1. Der Gesamtstrom eilt der Spannung um 56° voraus.',
    'Avec 47 µF, le courant du condensateur dépasse celui de R1. Le courant total est en avance de 56° sur la tension.'),
  frage: N('Wie groß ist der Scheinleitwert Y der Schaltung?', 'Que vaut l’admittance Y du circuit ?'),
  schaltung: parallel('RC-parallel 2', [['R', 'R1', { R: 100 }], ['C', 'C1', { C: 47e-6 }]]), oszi, zeiger: zeigerI('R1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: Math.hypot(2.3, 230 / XC(47e-6)) }, { name: 'C1', groesse: 'i', wert: 230 / XC(47e-6) }, { name: 'R1', groesse: 'i', wert: 2.3 }] });

// ---------------------------------------------------------------- RLC-Parallel kapazitiv (100 Hz)
// f = 100 Hz: X_L = 314,16 Ω → I_L = 0,7321 A; X_C = 159,15 Ω → I_C = 1,4451 A; I_R = 2,3 A
// I_B = I_C − I_L = 0,7130 A (kapazitiv); I = √(2,3² + 0,713²) = 2,408 A; Q = 230 · (I_L − I_C) = −164,0 var
neu({ id: 'rlc-parallel-kap', steckbrief: 'f4.frequenz', titel: N('RLC-Parallelschaltung bei 100 Hz: kapazitiv', 'Circuit RLC parallèle à 100 Hz : capacitif'),
  text: N('Dieselben Bauteile wie bei 50 Hz, aber bei doppelter Frequenz: Der Spulenstrom halbiert sich, der Kondensatorstrom verdoppelt sich. Die Schaltung ist nun kapazitiv.',
    'Les mêmes composants qu’à 50 Hz, mais à fréquence double : le courant de la bobine est divisé par deux, celui du condensateur doublé. Le circuit est maintenant capacitif.'),
  frage: N('Bei welcher Frequenz zwischen 50 Hz und 100 Hz ist der Gesamtstrom am kleinsten?', 'À quelle fréquence entre 50 Hz et 100 Hz le courant total est-il minimal ?'),
  schaltung: parallel('RLC-parallel 100 Hz', [['R', 'R1', { R: 100 }], ['L', 'L1', { L: 0.5 }], ['C', 'C1', { C: 10e-6 }]], 230, 100), oszi, zeiger: zeigerI('R1', 'L1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: Math.hypot(2.3, 230 * wf(100) * 10e-6 - 230 / (wf(100) * 0.5)) }, { name: 'L1', groesse: 'i', wert: 230 / (wf(100) * 0.5) },
    { name: 'C1', groesse: 'i', wert: 230 * wf(100) * 10e-6 }, { name: 'G1', groesse: 'q', wert: 230 * (230 * wf(100) * 10e-6 - 230 / (wf(100) * 0.5)) }] });

// ---------------------------------------------------------------- Zwei Kondensatoren parallel
// C = 10 + 22 = 32 µF; I_C1 = 230·ω·10 µF = 0,7226 A; I_C2 = 1,5897 A; I = 2,3122 A (in Phase, Beträge addieren sich)
neu({ id: 'kondensatoren-parallel', steckbrief: 'f4.blindschaltung', titel: N('Zwei Kondensatoren parallel', 'Deux condensateurs en parallèle'),
  text: N('Parallel addieren sich die Kapazitäten und die Ströme. Weil beide Ströme in Phase sind, ist der Gesamtstrom hier die einfache Summe.',
    'En parallèle les capacités et les courants s’additionnent. Comme les deux courants sont en phase, le courant total est ici la simple somme.'),
  frage: N('Warum darf man hier die Ströme einfach addieren, bei R ∥ C aber nicht?', 'Pourquoi peut-on ici simplement additionner les courants, mais pas pour R ∥ C ?'),
  schaltung: parallel('Kondensatoren parallel', [['C', 'C1', { C: 10e-6 }], ['C', 'C2', { C: 22e-6 }]]), oszi, zeiger: zeigerI('C1', 'C2'),
  soll: [{ name: 'P1', groesse: 'i', wert: 230 * w * 32e-6 }, { name: 'C1', groesse: 'i', wert: 230 * w * 10e-6 }, { name: 'C2', groesse: 'i', wert: 230 * w * 22e-6 }] });

// ---------------------------------------------------------------- Realer Kondensator
// Verlustwiderstand R_p = 10 kΩ parallel zu C = 10 µF: I_R = 230/10 000 = 23 mA; I_C = 0,7226 A
// I = √(0,023² + 0,7226²) = 0,7229 A; Verlustfaktor tan δ = I_R/I_C = 0,0318; P = 230 · 0,023 = 5,29 W
neu({ id: 'realer-kondensator', steckbrief: 'f4.realerkondensator', titel: N('Realer Kondensator mit Verlusten', 'Condensateur réel avec pertes'),
  text: N('Ein echter Kondensator hat Verluste im Dielektrikum, dargestellt durch den Parallelwiderstand R1. Der Strom eilt der Spannung darum nicht ganz 90° voraus; die Abweichung heißt Verlustwinkel δ.',
    'Un condensateur réel présente des pertes dans le diélectrique, représentées par la résistance parallèle R1. Le courant n’est donc pas tout à fait en avance de 90° ; l’écart s’appelle angle de pertes δ.'),
  frage: N('Wie groß ist der Verlustwinkel δ in Grad?', 'Que vaut l’angle de pertes δ en degrés ?'),
  schaltung: parallel('Realer Kondensator', [['R', 'R1', { R: 10000 }], ['C', 'C1', { C: 10e-6 }]]), oszi, zeiger: zeigerI('R1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: Math.hypot(0.023, 230 / XC(10e-6)) }, { name: 'R1', groesse: 'i', wert: 0.023 }, { name: 'R1', groesse: 'p', wert: 5.29 }] });

// ---------------------------------------------------------------- Reale Spule: Gleichstrommessung
// Gleichspannung 12 V: X_L = 0 → I = U/R = 12/20 = 0,6 A → R = 20 Ω
{
  const a = aufbau('Spule an Gleichspannung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 180, 100), l1 = a.b('f4.RealeSpule', 'L1', 320, 220, { R: 20, L: 0.2 }, 90), p2 = a.b('VM', 'P2', 440, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [440, 100], [p2, 'a']); a.d([320, 100], [l1, 'a']); a.d([p2, 'b'], [440, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [320, 340]);
  neu({ id: 'reale-spule-gleich', steckbrief: 'f4.realespule', titel: N('Reale Spule: Messung mit Gleichspannung', 'Bobine réelle : mesure en continu'),
    text: N('Bei Gleichspannung wirkt nur der Drahtwiderstand der Spule, die Induktivität spielt keine Rolle. Aus Spannung und Strom folgt R = U/I = 20 Ω.',
      'En continu, seule la résistance du fil de la bobine intervient, l’inductance ne joue aucun rôle. La tension et le courant donnent R = U/I = 20 Ω.'),
    frage: N('Warum muss man bei der Gleichstrommessung an einer großen Spule einen Moment warten?', 'Pourquoi faut-il attendre un instant lors de la mesure en continu sur une grosse bobine ?'),
    schaltung: a.fertig(), sim: { modus: 'gleich' },
    soll: [{ name: 'P1', groesse: 'i', wert: 0.6 }, { name: 'P2', groesse: 'u', wert: 12 }] });
}

// ---------------------------------------------------------------- Reale Spule: Wechselstrommessung mit Leistungsmesser
// Spule R = 20 Ω, L = 0,2 H an 230 V/50 Hz: X_L = 62,83 Ω; Z = 65,94 Ω; I = 3,488 A
// P = I²·R = 243,3 W; S = U·I = 802,3 VA; cos φ = P/S = 0,3033 → φ = 72,34°
// Rückrechnung: R = P/I² = 20 Ω; Z = U/I = 65,94 Ω; X_L = √(Z² − R²) = 62,83 Ω; L = X_L/ω = 0,2 H
{
  const a = aufbau('Spule an Wechselspannung');
  const g = a.b('UW', 'G1', 80, 220, { U: 230, f: 50 }), w1 = a.b('WM', 'P2', 220, 100), p1 = a.b('AM', 'P1', 360, 100);
  const l1 = a.b('f4.RealeSpule', 'L1', 480, 220, { R: 20, L: 0.2 }, 90), p3 = a.b('VM', 'P3', 600, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [w1, 'a']); a.d([w1, 'u1'], [220, 40], [140, 40], [140, 100]); a.d([w1, 'b'], [p1, 'a']); a.d([p1, 'b'], [600, 100], [p3, 'a']);
  a.d([480, 100], [l1, 'a']); a.d([w1, 'u2'], [220, 340]); a.d([p3, 'b'], [600, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [480, 340]);
  const Z = Math.hypot(20, XL(0.2)), I = 230 / Z;
  neu({ id: 'reale-spule-wechsel', steckbrief: 'f4.realespule', titel: N('Reale Spule: R und L aus der Wechselstrommessung', 'Bobine réelle : R et L par mesure en alternatif'),
    text: N('Spannungs-, Strom- und Leistungsmesser liefern U, I und P. Daraus folgen R = P/I², Z = U/I, X_L = √(Z² − R²) und L = X_L/ω – das Ergebnis passt zur Gleichstrommessung.',
      'Le voltmètre, l’ampèremètre et le wattmètre donnent U, I et P. On en déduit R = P/I², Z = U/I, X_L = √(Z² − R²) et L = X_L/ω – le résultat concorde avec la mesure en continu.'),
    frage: N('Wie groß ist der Leistungsfaktor der Spule?', 'Que vaut le facteur de puissance de la bobine ?'),
    schaltung: a.fertig(), oszi, zeiger: zeigerU('L1'),
    soll: [{ name: 'P1', groesse: 'i', wert: I }, { name: 'P2', groesse: 'leistung', wert: I * I * 20 }, { name: 'G1', groesse: 's', wert: 230 * I }, { name: 'L1', groesse: 'phi', wert: Math.atan(XL(0.2) / 20) * 180 / Math.PI }] });
}

// ---------------------------------------------------------------- Gemischt: (R + L) ∥ C
// Zweig 1: Z1 = 30 + j·62,83 Ω, |Z1| = 69,63 Ω → I1 = 3,303 A (I1 = 1,423 − j·2,981 A); U_R = 99,1 V; U_L = 207,6 V
// Zweig 2: X_C = 159,15 Ω → I_C = j·1,4451 A; I = 1,423 − j·1,536 A → |I| = 2,094 A (kleiner als I1!)
{
  const { a, g, p1 } = rahmen('R-L parallel C');
  const r1 = a.b('R', 'R1', 320, 160, { R: 30 }, 90), l1 = a.b('L', 'L1', 320, 280, { L: 0.2 }, 90), c1 = a.b('C', 'C1', 460, 220, { C: 20e-6 }, 90);
  a.d([p1, 'b'], [460, 100], [c1, 'a']); a.d([320, 100], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([c1, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [320, 340]);
  const z1 = Math.hypot(30, XL(0.2)), i1 = 230 / z1, re = i1 * 30 / z1, im = -i1 * XL(0.2) / z1 + 230 / XC(20e-6);
  neu({ id: 'gemischt-c', steckbrief: 'f4.gemischt', titel: N('Gemischte Schaltung: (R + L) ∥ C', 'Montage mixte : (R + L) ∥ C'),
    text: N('Ein RL-Zweig liegt parallel zu einem Kondensator. Der Kondensatorstrom hebt einen Teil des induktiven Blindstroms auf, darum ist der Netzstrom kleiner als der Strom im RL-Zweig.',
      'Une branche RL est en parallèle avec un condensateur. Le courant du condensateur compense une partie du courant réactif inductif, le courant de ligne est donc plus petit que celui de la branche RL.'),
    frage: N('Für welche Kapazität wäre der Netzstrom in Phase mit der Spannung?', 'Pour quelle capacité le courant de ligne serait-il en phase avec la tension ?'),
    schaltung: a.fertig(), oszi, zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'C1', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: Math.hypot(re, im) }, { name: 'R1', groesse: 'i', wert: i1 }, { name: 'C1', groesse: 'i', wert: 230 / XC(20e-6) }, { name: 'L1', groesse: 'u', wert: i1 * XL(0.2) }] });
}

// ---------------------------------------------------------------- Kapazitive Messbrücke
// R1 = 2,2 kΩ, R2 = 1 kΩ (links); C_N = 1 µF (C1), C_x = 2,2 µF (C2) rechts; 10 V, 1 kHz
// φ_links = 10 · R2/(R1 + R2) = 3,125 V; φ_rechts = 10 · X_{Cx}/(X_{CN} + X_{Cx}) = 10 · C_N/(C_N + C_x) = 3,125 V → U_Br = 0
// Abgleich: R2/R1 = C_N/C_x → C_x = C_N · R1/R2 = 2,2 µF
{
  const a = aufbau('Kapazitive Messbrücke');
  const g = a.b('UW', 'G1', 80, 220, { U: 10, f: 1000 });
  const r1 = a.b('R', 'R1', 240, 140, { R: 2200 }, 90), r2 = a.b('R', 'R2', 240, 300, { R: 1000 }, 90), c1 = a.b('C', 'C1', 440, 140, { C: 1e-6 }, 90), c2 = a.b('C', 'C2', 440, 300, { C: 2.2e-6 }, 90), p1 = a.b('VM', 'P1', 340, 220);
  a.d([g, 'a'], [80, 60], [440, 60], [c1, 'a']); a.d([240, 60], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([c1, 'b'], [c2, 'a']);
  a.d([240, 220], [p1, 'a']); a.d([p1, 'b'], [440, 220]); a.d([c2, 'b'], [440, 380], [80, 380], [g, 'b']); a.d([r2, 'b'], [240, 380]);
  neu({ id: 'messbruecke-c', steckbrief: 'f4.messbruecke', titel: N('Kapazitive Messbrücke', 'Pont de mesure capacitif'),
    text: N('Links teilen zwei Widerstände die Spannung, rechts zwei Kondensatoren. Die Brücke ist abgeglichen, wenn R2/R1 = C1/C2 gilt; dann zeigt P1 null und C2 ist bestimmt.',
      'À gauche deux résistances divisent la tension, à droite deux condensateurs. Le pont est équilibré si R2/R1 = C1/C2 ; P1 indique alors zéro et C2 est déterminé.'),
    frage: N('Warum hängt der Abgleich hier nicht von der Frequenz ab?', 'Pourquoi l’équilibre ne dépend-il pas ici de la fréquence ?'),
    schaltung: a.fertig(), zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R2', groesse: 'u' }, { name: 'C2', groesse: 'u' }],
    soll: [{ name: 'P1', groesse: 'u', wert: 0, abs: 1e-3 }, { name: 'R2', groesse: 'u', wert: 3.125 }, { name: 'C2', groesse: 'u', wert: 3.125 }] });
}

// ---------------------------------------------------------------- Reihenresonanz mit hoher Güte
// L = 0,1 H, C = 100 µF, R = 2 Ω; f_0 = 50,33 Hz; X_0 = √(L/C) = 31,62 Ω; Güte Q = X_0/R = 15,8
// I = 10 V/2 Ω = 5 A; U_L = U_C = 5 · 31,62 = 158,1 V (15,8-fache Quellenspannung)
neu({ id: 'resonanz-guete', steckbrief: 'f4.resonanz', titel: N('Reihenresonanz: Güte und Spannungsüberhöhung', 'Résonance série : facteur de qualité et surtension'),
  text: N('Mit nur 2 Ω Widerstand ist die Güte Q = 15,8. Bei Resonanz liegen an Spule und Kondensator je 158 V, obwohl die Quelle nur 10 V liefert – das muss man bei der Spannungsfestigkeit beachten.',
    'Avec seulement 2 Ω, le facteur de qualité vaut Q = 15,8. À la résonance, la bobine et le condensateur supportent chacun 158 V alors que la source ne fournit que 10 V – il faut en tenir compte pour la tenue en tension.'),
  frage: N('Wie groß ist die Bandbreite B = f_0/Q?', 'Que vaut la bande passante B = f_0/Q ?'),
  schaltung: reihe('Resonanz Güte', [['R', 'R1', { R: 2 }], ['L', 'L1', { L: 0.1 }], ['C', 'C1', { C: 100e-6 }]], 10, 1 / (2 * Math.PI * Math.sqrt(0.1 * 100e-6))), oszi, zeiger: zeigerU('R1', 'L1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 5 }, { name: 'L1', groesse: 'u', wert: 5 * Math.sqrt(1000) }, { name: 'C1', groesse: 'u', wert: 5 * Math.sqrt(1000) }] });

// ---------------------------------------------------------------- Parallelresonanz
// L = 0,1 H ∥ C = 100 µF ∥ R = 1 kΩ, f = f_0 = 50,33 Hz: I_L = I_C = 10 V/31,62 Ω = 0,3162 A heben sich auf
// Netzstrom nur I = I_R = 10 V/1 kΩ = 10 mA (Stromüberhöhung Q = 1000/31,62 = 31,6)
neu({ id: 'parallelresonanz', steckbrief: 'f4.parallelresonanz', titel: N('Parallelresonanz', 'Résonance parallèle'),
  text: N('Bei der Resonanzfrequenz sind Spulen- und Kondensatorstrom gleich groß und gegenphasig. Sie pendeln nur zwischen L und C, aus dem Netz fließt lediglich der kleine Wirkstrom durch R1.',
    'À la fréquence de résonance, les courants de la bobine et du condensateur sont égaux et en opposition de phase. Ils circulent seulement entre L et C, le réseau ne fournit que le faible courant actif de R1.'),
  frage: N('Wie verhält sich der Netzstrom unterhalb und oberhalb der Resonanzfrequenz?', 'Comment évolue le courant de ligne au-dessous et au-dessus de la fréquence de résonance ?'),
  schaltung: parallel('Parallelresonanz', [['R', 'R1', { R: 1000 }], ['L', 'L1', { L: 0.1 }], ['C', 'C1', { C: 100e-6 }]], 10, 1 / (2 * Math.PI * Math.sqrt(0.1 * 100e-6))), oszi, zeiger: zeigerI('R1', 'L1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.01 }, { name: 'L1', groesse: 'i', wert: 10 / Math.sqrt(1000) }, { name: 'C1', groesse: 'i', wert: 10 / Math.sqrt(1000) }] });

// ---------------------------------------------------------------- Filter an der Grenzfrequenz
// Bei f_g ist der Blindwiderstand gleich dem Wirkwiderstand: U_a/U_e = 1/√2 = 0,7071; Phasenwinkel ∓45°
// RC-Tiefpass: R = 1 kΩ, C = 1 µF → f_g = 1/(2π·R·C) = 159,15 Hz; U_C = 7,071 V; I = 7,071 mA
// RC-Hochpass: C = 100 nF, R = 1 kΩ → f_g = 1591,5 Hz; U_R = 7,071 V
// RL-Tiefpass: L = 10 mH, R = 100 Ω → f_g = R/(2π·L) = 1591,5 Hz; U_R = 7,071 V
// RL-Hochpass: R = 1 kΩ, L = 0,1 H → f_g = 1591,5 Hz; U_L = 7,071 V
const filter = (id, titel, teile, fg, aus, text, frage) => neu({ id, steckbrief: 'f4.filter', titel, text, frage,
  schaltung: reihe(titel.de, teile, 10, fg), oszi: [{ name: 'G1', groesse: 'u' }, { name: aus, groesse: 'u' }], zeiger: zeigerU(...teile.map((t) => t[1])),
  soll: [{ name: aus, groesse: 'u', wert: 10 / Math.SQRT2 }, { name: teile[0][1], groesse: 'u', wert: 10 / Math.SQRT2 }, { name: 'P1', groesse: 'i', wert: 10 / Math.SQRT2 / (teile.find((t) => t[0] === 'R')[2].R) }] });
filter('tiefpass-rc', N('RC-Tiefpass an der Grenzfrequenz', 'Passe-bas RC à la fréquence de coupure'), [['R', 'R1', { R: 1000 }], ['C', 'C1', { C: 1e-6 }]], 1 / (2 * Math.PI * 1e-3), 'C1',
  N('Die Ausgangsspannung wird am Kondensator abgegriffen. Bei der Grenzfrequenz f_g = 159 Hz ist X_C = R, die Ausgangsspannung beträgt 70,7 % der Eingangsspannung und eilt ihr um 45° nach; höhere Frequenzen werden stärker gedämpft.',
    'La tension de sortie est prélevée aux bornes du condensateur. À la fréquence de coupure f_g = 159 Hz, X_C = R, la tension de sortie vaut 70,7 % de la tension d’entrée et est en retard de 45° ; les fréquences plus élevées sont davantage atténuées.'),
  N('Wie groß ist U_C bei 1,59 kHz?', 'Que vaut U_C à 1,59 kHz ?'));
filter('hochpass-rc', N('RC-Hochpass an der Grenzfrequenz', 'Passe-haut RC à la fréquence de coupure'), [['C', 'C1', { C: 100e-9 }], ['R', 'R1', { R: 1000 }]], 1 / (2 * Math.PI * 1e-4), 'R1',
  N('Kondensator und Widerstand sind vertauscht, der Ausgang liegt an R1. Tiefe Frequenzen sperrt der Kondensator, bei f_g = 1,59 kHz kommen 70,7 % durch, die Ausgangsspannung eilt um 45° voraus.',
    'Condensateur et résistance sont permutés, la sortie est aux bornes de R1. Le condensateur bloque les basses fréquences ; à f_g = 1,59 kHz, 70,7 % passent, la tension de sortie est en avance de 45°.'),
  N('Wofür setzt man einen Hochpass in einem Lautsprecher ein?', 'À quoi sert un passe-haut dans une enceinte ?'));
filter('tiefpass-rl', N('RL-Tiefpass an der Grenzfrequenz', 'Passe-bas RL à la fréquence de coupure'), [['L', 'L1', { L: 0.01 }], ['R', 'R1', { R: 100 }]], 100 / (2 * Math.PI * 0.01), 'R1',
  N('Die Spule liegt im Längszweig und lässt tiefe Frequenzen durch. Bei f_g = R/(2π·L) = 1,59 kHz ist X_L = R und am Ausgang R1 liegen 70,7 % der Eingangsspannung.',
    'La bobine est dans la branche longitudinale et laisse passer les basses fréquences. À f_g = R/(2π·L) = 1,59 kHz, X_L = R et la sortie R1 reçoit 70,7 % de la tension d’entrée.'),
  N('Wie ändert sich f_g, wenn R1 verdoppelt wird?', 'Comment varie f_g si R1 est doublée ?'));
filter('hochpass-rl', N('RL-Hochpass an der Grenzfrequenz', 'Passe-haut RL à la fréquence de coupure'), [['R', 'R1', { R: 1000 }], ['L', 'L1', { L: 0.1 }]], 1000 / (2 * Math.PI * 0.1), 'L1',
  N('Hier wird die Spannung an der Spule abgegriffen. Tiefe Frequenzen schließt die Spule fast kurz, hohe kommen durch; bei f_g = 1,59 kHz sind es 70,7 %.',
    'Ici la tension est prélevée aux bornes de la bobine. La bobine court-circuite presque les basses fréquences, les hautes passent ; à f_g = 1,59 kHz on obtient 70,7 %.'),
  N('Was zeigt der Spannungsmesser am Ausgang bei Gleichspannung?', 'Qu’indique un voltmètre en sortie en courant continu ?'));

// ---------------------------------------------------------------- Bandpass (Reihenschwingkreis), obere Grenzfrequenz
// L = 0,1 H, C = 0,1 µF, R = 100 Ω: f_0 = 1/(2π·√(L·C)) = 1591,5 Hz; Q = √(L/C)/R = 1000/100 = 10; B = f_0/Q = 159,2 Hz
// obere Grenzfrequenz f_o = f_0 · (√(1 + 1/(4Q²)) + 1/(2Q)) = 1673,1 Hz: X_L − X_C = R = 100 Ω
// → Z = √2 · 100 Ω = 141,4 Ω; I = 10 V/141,4 Ω = 70,71 mA; U_R = 7,071 V (Ausgang)
{
  const f0 = 1 / (2 * Math.PI * Math.sqrt(0.1 * 0.1e-6)), fo = f0 * (Math.sqrt(1 + 1 / 400) + 0.05);
  neu({ id: 'bandpass', steckbrief: 'f4.bandpass', titel: N('Bandpass: Reihenschwingkreis an der Grenzfrequenz', 'Passe-bande : circuit résonant série à la fréquence de coupure'),
    text: N('Der Ausgang liegt an R1. Bei f_0 = 1,59 kHz käme die volle Spannung durch; hier ist die Quelle auf die obere Grenzfrequenz 1,67 kHz gestellt, wo nur noch 70,7 % ankommen. Die Bandbreite beträgt f_0/Q = 159 Hz.',
      'La sortie est aux bornes de R1. À f_0 = 1,59 kHz toute la tension passerait ; ici la source est réglée sur la fréquence de coupure haute de 1,67 kHz, où il n’arrive plus que 70,7 %. La bande passante vaut f_0/Q = 159 Hz.'),
    frage: N('Wie verändert sich die Bandbreite, wenn R1 auf 50 Ω verkleinert wird?', 'Comment évolue la bande passante si R1 est réduite à 50 Ω ?'),
    schaltung: reihe('Bandpass', [['L', 'L1', { L: 0.1 }], ['C', 'C1', { C: 0.1e-6 }], ['R', 'R1', { R: 100 }]], 10, fo), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }], zeiger: zeigerU('L1', 'C1', 'R1'),
    soll: [{ name: 'R1', groesse: 'u', wert: 10 / Math.SQRT2 }, { name: 'P1', groesse: 'i', wert: 0.1 / Math.SQRT2 }, { name: 'R1', groesse: 'p', wert: 0.5 }] });
}

// ---------------------------------------------------------------- Kompensation: Leuchtstofflampe, Motor, Überkompensation
// Aufbau wie „Blindleistungskompensation“: induktiver Verbraucher (R, L in Reihe), Kondensator über S1 zugeschaltet
function komp(id, R, Lw, C, titel, text, frage, soll) {
  const { a, g, p1 } = rahmen(titel.de);
  const r1 = a.b('R', 'R1', 320, 160, { R }, 90), l1 = a.b('L', 'L1', 320, 280, { L: Lw }, 90);
  const s1 = a.b('Schalter', 'S1', 480, 160, {}, 90), c1 = a.b('C', 'C1', 480, 280, { C }, 90);
  a.d([p1, 'b'], [480, 100], [s1, 'a']); a.d([320, 100], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([s1, 'b'], [c1, 'a']);
  a.d([c1, 'b'], [480, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [320, 340]);
  neu({ id, steckbrief: 'f4.kompensation', titel, text, frage, schaltung: a.fertig(), ablauf: [{ t: 0.04, name: 'S1', aktion: 'klick' }], dauer: 0.08, oszi,
    zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'i' }, { name: 'R1', groesse: 'i' }, { name: 'C1', groesse: 'i' }], soll });
}
// Leuchtstofflampe (Ersatz R = 170 Ω, L = 0,94 H): X_L = 295,3 Ω; Z = 340,8 Ω; I = 0,6750 A; P = I²·R = 77,45 W; Q_L = 134,5 var; cos φ1 = 0,499
// Ziel cos φ2 = 0,95: Q_C = P · (tan φ1 − tan φ2) = 77,45 · (1,7371 − 0,3287) = 109,1 var → C = Q_C/(U²·ω) = 6,564 µF
// danach S = P/0,95 = 81,53 VA; I = 0,3545 A; Q = P · tan φ2 = 25,46 var
{
  const Z = Math.hypot(170, XL(0.94)), I = 230 / Z, P = I * I * 170, t2 = Math.tan(Math.acos(0.95)), QC = P * (XL(0.94) / 170 - t2), C = QC / (230 * 230 * w);
  komp('komp-leuchtstoff', 170, 0.94, C, N('Kompensation einer Leuchtstofflampe auf cos φ = 0,95', 'Compensation d’une lampe fluorescente à cos φ = 0,95'),
    N('Die Leuchtstofflampe mit Drossel hat nur cos φ ≈ 0,5. Mit S1 wird ein Kondensator von 6,6 µF parallel geschaltet; der Netzstrom sinkt fast auf die Hälfte und cos φ steigt auf 0,95.',
      'La lampe fluorescente avec ballast n’a qu’un cos φ d’environ 0,5. S1 branche un condensateur de 6,6 µF en parallèle ; le courant de ligne baisse presque de moitié et cos φ monte à 0,95.'),
    N('Warum kompensiert man in der Praxis meist nur auf 0,95 und nicht auf 1?', 'Pourquoi compense-t-on en pratique généralement à 0,95 et non à 1 ?'),
    [{ name: 'P1', groesse: 'i', wert: P / 0.95 / 230 }, { name: 'R1', groesse: 'i', wert: I }, { name: 'C1', groesse: 'q', wert: -QC }, { name: 'G1', groesse: 'q', wert: -P * t2 }]);
}
// Motor (Ersatz R = 20 Ω, L = 50 mH): X_L = 15,71 Ω; Z = 25,43 Ω; I = 9,044 A; P = 1636 W; Q = 1285 var; cos φ = 0,786
// Ziel cos φ = 1: Q_C = Q_L → C = L/Z² = 0,05/646,7 = 77,31 µF; danach I = P/U = 7,113 A; Q = 0
{
  const Z = Math.hypot(20, XL(0.05)), I = 230 / Z, P = I * I * 20;
  komp('komp-motor', 20, 0.05, 0.05 / Z ** 2, N('Kompensation eines Motors auf cos φ = 1', 'Compensation d’un moteur à cos φ = 1'),
    N('Der Wechselstrommotor ist durch R1 und L1 ersetzt (cos φ = 0,79). Der Kondensator deckt seinen ganzen Blindleistungsbedarf; das Netz liefert danach nur noch Wirkleistung, der Strom sinkt von 9,0 A auf 7,1 A.',
      'Le moteur monophasé est remplacé par R1 et L1 (cos φ = 0,79). Le condensateur couvre tout son besoin en puissance réactive ; le réseau ne fournit ensuite que de la puissance active, le courant baisse de 9,0 A à 7,1 A.'),
    N('Welche Kapazität bräuchte man nur für cos φ = 0,95?', 'Quelle capacité faudrait-il seulement pour cos φ = 0,95 ?'),
    [{ name: 'P1', groesse: 'i', wert: P / 230 }, { name: 'R1', groesse: 'i', wert: I }, { name: 'G1', groesse: 'q', wert: 0, abs: 0.5 }, { name: 'C1', groesse: 'q', wert: -I * I * XL(0.05) }]);
}
// Überkompensation: derselbe Motor mit C = 150 µF: Q_C = U²·ω·C = 2493 var > Q_L = 1285 var → Q = −1208 var (kapazitiv)
// S = √(1636² + 1208²) = 2034 VA; I = 8,842 A; cos φ = 0,804 kapazitiv – der Strom ist wieder größer als bei richtiger Kompensation
{
  const Z = Math.hypot(20, XL(0.05)), I = 230 / Z, P = I * I * 20, Q = I * I * XL(0.05) - 230 * 230 * w * 150e-6;
  komp('ueberkompensation', 20, 0.05, 150e-6, N('Überkompensation', 'Surcompensation'),
    N('Wird ein zu großer Kondensator zugeschaltet, kippt die Schaltung ins Kapazitive. Der Netzstrom steigt wieder an und eilt der Spannung voraus – das ist genauso unerwünscht wie zu wenig Kompensation.',
      'Si l’on branche un condensateur trop grand, le circuit devient capacitif. Le courant de ligne augmente de nouveau et est en avance sur la tension – c’est aussi indésirable qu’une compensation insuffisante.'),
    N('Wann kann Überkompensation in einem Betrieb auftreten?', 'Quand une surcompensation peut-elle se produire dans une entreprise ?'),
    [{ name: 'P1', groesse: 'i', wert: Math.hypot(P, Q) / 230 }, { name: 'G1', groesse: 'q', wert: -Q }, { name: 'R1', groesse: 'p', wert: P }]);
}

// ---------------------------------------------------------------- Leuchtstofflampe mit Drossel
// Lampe 103 V / 58 W → R_La = 103²/58 = 182,9 Ω; Drossel R_D = 40 Ω, L = 0,9 H (X_L = 282,7 Ω)
// Z = √((182,9 + 40)² + 282,7²) = 360,1 Ω; I = 0,6388 A; U_La = 116,8 V; U_D = I·√(40² + 282,7²) = 182,4 V
// P = I²·222,9 Ω = 90,96 W (davon Lampe 74,6 W); cos φ = 222,9/360,1 = 0,619
{
  const Rl = 103 ** 2 / 58, Z = Math.hypot(Rl + 40, XL(0.9)), I = 230 / Z;
  neu({ id: 'leuchtstofflampe', steckbrief: 'f4.leuchtstofflampe', titel: N('Leuchtstofflampe mit Drossel', 'Lampe fluorescente avec ballast'),
    text: N('Im Betrieb wirkt die Leuchtstofflampe wie ein Widerstand, die Drossel L1 begrenzt den Strom. Lampen- und Drosselspannung ergeben geometrisch die Netzspannung, ihre Summe ist deutlich größer als 230 V.',
      'En fonctionnement la lampe fluorescente se comporte comme une résistance, le ballast L1 limite le courant. Les tensions de la lampe et du ballast s’additionnent géométriquement pour donner la tension du réseau, leur somme dépasse nettement 230 V.'),
    frage: N('Wie viel Leistung geht in der Drossel verloren?', 'Quelle puissance est perdue dans le ballast ?'),
    schaltung: reihe('Leuchtstofflampe', [['f4.RealeSpule', 'L1', { R: 40, L: 0.9 }], ['Lampe', 'E1', { Un: 103, Pn: 58 }]]), oszi, zeiger: zeigerU('L1', 'E1'),
    soll: [{ name: 'P1', groesse: 'i', wert: I }, { name: 'E1', groesse: 'u', wert: I * Rl }, { name: 'L1', groesse: 'u', wert: I * Math.hypot(40, XL(0.9)) }, { name: 'E1', groesse: 'p', wert: I * I * Rl }] });
}

// ---------------------------------------------------------------- RC-Phasenschieber (Brücke)
// Zweig links R1 oben, C1 unten; Zweig rechts C2 oben, R2 unten; R = 1 kΩ, C = 1 µF, f = 1/(2π·R·C) = 159,15 Hz (X_C = R)
// φ_A = U · X_C/(R − jX_C)·(−j) = U·(1 − j)/2; φ_B = U·(1 + j)/2 → U_AB = −j·U: Betrag 10 V, um 90° verschoben
// Teilspannungen U_R1 = U_C1 = 10/√2 = 7,071 V
{
  const a = aufbau('Phasenschieber');
  const g = a.b('UW', 'G1', 80, 220, { U: 10, f: 1 / (2 * Math.PI * 1e-3) });
  const r1 = a.b('R', 'R1', 240, 140, { R: 1000 }, 90), c1 = a.b('C', 'C1', 240, 300, { C: 1e-6 }, 90), c2 = a.b('C', 'C2', 440, 140, { C: 1e-6 }, 90), r2 = a.b('R', 'R2', 440, 300, { R: 1000 }, 90), p1 = a.b('VM', 'P1', 340, 220);
  a.d([g, 'a'], [80, 60], [440, 60], [c2, 'a']); a.d([240, 60], [r1, 'a']); a.d([r1, 'b'], [c1, 'a']); a.d([c2, 'b'], [r2, 'a']);
  a.d([240, 220], [p1, 'a']); a.d([p1, 'b'], [440, 220]); a.d([r2, 'b'], [440, 380], [80, 380], [g, 'b']); a.d([c1, 'b'], [240, 380]);
  neu({ id: 'phasenschieber', steckbrief: 'f4.phasenschieber', titel: N('RC-Phasenschieber', 'Déphaseur RC'),
    text: N('Zwei RC-Zweige mit vertauschter Reihenfolge bilden eine Brücke. Die Spannung zwischen den Mittelpunkten ist immer so groß wie die Quellenspannung, ihre Phase lässt sich aber mit R oder f verschieben – bei X_C = R genau um 90°.',
      'Deux branches RC d’ordre inversé forment un pont. La tension entre les points milieux est toujours égale à la tension de la source, mais sa phase se décale avec R ou f – exactement de 90° pour X_C = R.'),
    frage: N('Welche Phasenverschiebung ergibt sich, wenn R1 und R2 gegen null gehen?', 'Quel déphasage obtient-on si R1 et R2 tendent vers zéro ?'),
    schaltung: a.fertig(), zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
    soll: [{ name: 'P1', groesse: 'u', wert: 10 }, { name: 'R1', groesse: 'u', wert: 10 / Math.SQRT2 }, { name: 'C1', groesse: 'u', wert: 10 / Math.SQRT2 }] });
}

// ---------------------------------------------------------------- Überlagerung zweier Quellen gleicher Frequenz
// G1 = 230 V ∠0°, G2 = 230 V ∠−90° in Reihe (gleichsinnig): U = √(230² + 230²) = 325,3 V (geometrische Summe, nicht 460 V)
// R1 = 100 Ω: I = 3,253 A; P = 325,3 · 3,253 = 1058 W
{
  const a = aufbau('Zwei Wechselquellen');
  const g1 = a.b('UW', 'G1', 80, 220, { U: 230, f: 50 }), p1 = a.b('AM', 'P1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 100 }), g2 = a.b('UW', 'G2', 440, 220, { U: 230, f: 50, phi: -90 }, 180);
  a.d([g1, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [r1, 'a']); a.d([r1, 'b'], [440, 100], [g2, 'b']); a.d([g2, 'a'], [440, 340], [80, 340], [g1, 'b']);
  neu({ id: 'ueberlagerung-ac', steckbrief: 'f4.ueberlagerung', titel: N('Zwei Wechselquellen mit Phasenverschiebung', 'Deux sources alternatives déphasées'),
    text: N('Zwei Quellen mit je 230 V, aber um 90° gegeneinander verschoben, liegen in Reihe. Ihre Spannungen addieren sich als Zeiger zu 325 V und nicht zu 460 V.',
      'Deux sources de 230 V chacune, mais déphasées de 90°, sont en série. Leurs tensions s’additionnent vectoriellement pour donner 325 V et non 460 V.'),
    frage: N('Welche Spannung ergibt sich bei einer Verschiebung von 120°, wie zwischen zwei Außenleitern?', 'Quelle tension obtient-on avec un déphasage de 120°, comme entre deux phases ?'),
    schaltung: a.fertig(), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'G2', groesse: 'u' }, { name: 'R1', groesse: 'u' }], zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'G2', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
    soll: [{ name: 'R1', groesse: 'u', wert: 230 * Math.SQRT2 }, { name: 'P1', groesse: 'i', wert: 2.3 * Math.SQRT2 }, { name: 'R1', groesse: 'p', wert: 2 * 230 * 230 / 100 }] });
}

// ================================================================ Erweiterung 0.11: Bandsperre, Wien-Glied, Maxwell-Brücke, RC-Kette, Filter weit über f_g
// ---------------------------------------------------------------- Bandsperre (Sperrkreis im Längszweig)
// Reale Spule R = 10 Ω, L = 0,1 H parallel C = 0,1 µF; R1 = 1 kΩ am Ausgang; U = 10 V bei f_0 = 1/(2π·√(L·C)) = 1591,5 Hz (ω_0 = 10⁴ s⁻¹)
// Z_Sperr = (R + jω_0·L)/(jω_0·R·C) = (10 + j·1000)/(j·0,01) = 100 000 − j·1000 Ω (Resonanzwiderstand ≈ L/(R·C) = 100 kΩ)
// I = 10 V/|101 000 − j·1000| = 10 V/101 005 Ω = 99,0 µA; U_R1 = 0,0990 V (fast alles gesperrt)
// U_Sperr = I·|Z_Sperr| = 9,901 V; Kreisstrom I_C = U_Sperr·ω_0·C = 9,901 mA (100-fach überhöht)
{
  const f0 = 1 / (2 * Math.PI * Math.sqrt(0.1 * 0.1e-6)), Zs = { re: 1e5, im: -1000 }, Z = Math.hypot(Zs.re + 1000, Zs.im), I = 10 / Z, Us = I * Math.hypot(Zs.re, Zs.im);
  const { a, g, p1 } = rahmen('Bandsperre', 10, f0);
  const l1 = a.b('f4.RealeSpule', 'L1', 320, 100, { R: 10, L: 0.1 }), c1 = a.b('C', 'C1', 320, 40, { C: 0.1e-6 }), r1 = a.b('R', 'R1', 480, 220, { R: 1000 }, 90);
  a.d([p1, 'b'], [l1, 'a']); a.d([280, 100], [280, 40], [c1, 'a']); a.d([c1, 'b'], [360, 40], [360, 100]); a.d([l1, 'b'], [480, 100], [r1, 'a']); a.d([r1, 'b'], [480, 340], [80, 340], [g, 'b']);
  neu({ id: 'bandsperre', steckbrief: 'f4.bandsperre', titel: N('Bandsperre mit Sperrkreis', 'Filtre coupe-bande à circuit bouchon'),
    text: N('Spule und Kondensator parallel im Längszweig bilden einen Sperrkreis. Bei seiner Resonanzfrequenz 1,59 kHz wird er sehr hochohmig (etwa 100 kΩ): am Ausgang R1 kommt nur noch 1 % der Spannung an, während im Kreis selbst ein hundertfach größerer Strom pendelt.',
      'La bobine et le condensateur en parallèle dans la branche série forment un circuit bouchon. À sa fréquence de résonance de 1,59 kHz, il devient très résistant (environ 100 kΩ) : la sortie R1 ne reçoit plus que 1 % de la tension, tandis qu’un courant cent fois plus grand circule dans le circuit lui-même.'),
    frage: N('Wie groß ist U_R1 bei 50 Hz?', 'Que vaut U_R1 à 50 Hz ?'),
    schaltung: a.fertig(), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
    zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'L1', groesse: 'u' }, { name: 'C1', groesse: 'i' }, { name: 'L1', groesse: 'i' }, { name: 'P1', groesse: 'i' }],
    bode: { quelle: 'G1', aus: { name: 'R1', groesse: 'u' }, fmin: 10, fmax: 1e5, f0 },
    soll: [{ name: 'R1', groesse: 'u', wert: I * 1000 }, { name: 'P1', groesse: 'i', wert: I }, { name: 'C1', groesse: 'u', wert: Us }, { name: 'C1', groesse: 'i', wert: Us * 1e4 * 0.1e-6 }] });
}

// ---------------------------------------------------------------- Wien-Glied (Wien-Brücke, Zweig mit Mitkopplung)
// R1 = R2 = 1 kΩ, C1 = C2 = 1 µF: f_0 = 1/(2π·R·C) = 159,15 Hz, dort X_C = R
// Reihen-RC: Z_1 = R − jR; Parallel-RC: Z_2 = R ∥ (−jR) = R·(1 − j)/2 → Z_1 = 2·Z_2 · … genauer: U_a/U = Z_2/(Z_1 + Z_2) = 1/3 mit φ = 0°
// U = 9 V → U_R2 = 3 V, in Phase mit G1; I = U/|Z_1 + Z_2| = 9 V/|1500 − j·1500| = 4,243 mA; U_R1 = 4,243 V
{
  const f0 = 1 / (2 * Math.PI * 1e-3);
  const { a, g, p1 } = rahmen('Wien-Glied', 9, f0);
  const r1 = a.b('R', 'R1', 320, 100, { R: 1000 }), c1 = a.b('C', 'C1', 440, 100, { C: 1e-6 }), r2 = a.b('R', 'R2', 560, 220, { R: 1000 }, 90), c2 = a.b('C', 'C2', 680, 220, { C: 1e-6 }, 90);
  a.d([p1, 'b'], [r1, 'a']); a.d([r1, 'b'], [c1, 'a']); a.d([c1, 'b'], [680, 100], [c2, 'a']); a.d([560, 100], [r2, 'a']);
  a.d([c2, 'b'], [680, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [560, 340]);
  neu({ id: 'wien-glied', steckbrief: 'f4.wienglied', titel: N('Wien-Glied (Wien-Brücke)', 'Réseau de Wien (pont de Wien)'),
    text: N('Ein Reihen-RC-Glied und ein Parallel-RC-Glied bilden einen Spannungsteiler. Bei f_0 = 1/(2π·R·C) = 159 Hz liegt am Ausgang genau ein Drittel der Eingangsspannung, und zwar ohne Phasenverschiebung – darauf beruht der Wien-Oszillator.',
      'Une cellule RC série et une cellule RC parallèle forment un diviseur de tension. À f_0 = 1/(2π·R·C) = 159 Hz, la sortie reçoit exactement un tiers de la tension d’entrée, sans déphasage – c’est le principe de l’oscillateur de Wien.'),
    frage: N('Welche Verstärkung muss ein Verstärker haben, damit mit diesem Glied eine Schwingung entsteht?', 'Quel gain doit avoir un amplificateur pour qu’une oscillation naisse avec ce réseau ?'),
    schaltung: a.fertig(), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R2', groesse: 'u' }],
    zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'u' }, { name: 'R2', groesse: 'u' }, { name: 'P1', groesse: 'i' }],
    bode: { quelle: 'G1', aus: { name: 'R2', groesse: 'u' }, fmin: 1, fmax: 1e4, f0 },
    soll: [{ name: 'R2', groesse: 'u', wert: 3 }, { name: 'R2', groesse: 'phi', wert: 0, abs: 0.01 }, { name: 'P1', groesse: 'i', wert: 9 / Math.hypot(1500, 1500) }, { name: 'R1', groesse: 'u', wert: 9000 / Math.hypot(1500, 1500) }] });
}

// ---------------------------------------------------------------- Maxwell-Wien-Brücke (Induktivitätsmessung)
// Links oben die zu messende reale Spule (R_x = 20 Ω, L_x = 0,5 H), links unten R3 = 1 kΩ; rechts oben R2 = 1 kΩ, rechts unten R4 = 50 kΩ ∥ C4 = 0,5 µF
// Abgleich Z_x · Z_4 = R2 · R3 → L_x = R2 · R3 · C4 = 0,5 H; R_x = R2 · R3 / R4 = 20 Ω (unabhängig von der Frequenz)
// 10 V, 1 kHz: X_Lx = 3141,6 Ω; φ_links = 10 V · R3/|R3 + R_x + jX_Lx| = 10 V · 1000/|1020 + j·3141,6| = 3,028 V = φ_rechts → U_Br = 0
{
  const a = aufbau('Maxwell-Wien-Brücke');
  const g = a.b('UW', 'G1', 80, 220, { U: 10, f: 1000 });
  const lx = a.b('f4.RealeSpule', 'L1', 240, 140, { R: 20, L: 0.5 }, 90), r3 = a.b('R', 'R3', 240, 300, { R: 1000 }, 90), r2 = a.b('R', 'R2', 440, 140, { R: 1000 }, 90),
    r4 = a.b('R', 'R4', 400, 300, { R: 50000 }, 90), c4 = a.b('C', 'C4', 480, 300, { C: 0.5e-6 }, 90), p1 = a.b('VM', 'P1', 340, 220);
  a.d([g, 'a'], [80, 60], [440, 60], [r2, 'a']); a.d([240, 60], [lx, 'a']); a.d([lx, 'b'], [r3, 'a']); a.d([r2, 'b'], [440, 240], [400, 240], [r4, 'a']); a.d([440, 240], [480, 240], [c4, 'a']);
  a.d([240, 220], [p1, 'a']); a.d([p1, 'b'], [440, 220]); a.d([c4, 'b'], [480, 380], [80, 380], [g, 'b']); a.d([r3, 'b'], [240, 380]); a.d([r4, 'b'], [400, 380]);
  const U3 = 10 * 1000 / Math.hypot(1020, 2 * Math.PI * 1000 * 0.5);
  neu({ id: 'maxwell-bruecke', steckbrief: 'f4.wechselstrombruecke', titel: N('Maxwell-Wien-Brücke (Induktivitätsmessung)', 'Pont de Maxwell-Wien (mesure d’inductance)'),
    text: N('Die unbekannte Spule wird mit einem R-C-Zweig im gegenüberliegenden Brückenarm verglichen. Abgleich in Betrag und Phase verlangt zwei Bedingungen: L_x = R2 · R3 · C4 und R_x = R2 · R3/R4. Hier ist die Brücke abgeglichen, P1 zeigt null.',
      'La bobine inconnue est comparée à une branche R-C dans le bras opposé du pont. L’équilibre en module et en phase exige deux conditions : L_x = R2 · R3 · C4 et R_x = R2 · R3/R4. Ici le pont est équilibré, P1 indique zéro.'),
    frage: N('Welchen Wert muss C4 haben, wenn die Spule 0,2 H hat?', 'Quelle valeur doit avoir C4 si la bobine fait 0,2 H ?'),
    schaltung: a.fertig(), zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R3', groesse: 'u' }, { name: 'R4', groesse: 'u' }, { name: 'L1', groesse: 'u' }],
    soll: [{ name: 'P1', groesse: 'u', wert: 0, abs: 1e-3 }, { name: 'R3', groesse: 'u', wert: U3 }, { name: 'R4', groesse: 'u', wert: U3 }] });
}

// ---------------------------------------------------------------- RC-Kette mit 180° Phasendrehung (Phasenschieber-Oszillator)
// Drei Hochpassglieder C – R hintereinander, R = 1 kΩ, C = 1 µF; bei ω = 1/(√6 · R · C) (f = 64,97 Hz) gilt U_a/U = −1/29
// Rückwärts mit X = 1/(ωC) = √6 · R gerechnet (U_R3 = 1 V, Bezug R = 1): U_R2 = 1 − j√6 → √7 = 2,646 V; U_R1 = −5 − j·3√6 → √79 = 8,888 V;
// I_C1 = (−3 − j·4√6)/R → √105 mA = 10,25 mA; U = U_R1 − jX · I_C1 = −29 V: also U = 29 V → U_R3 = 1 V, gegenphasig zu G1 (180°)
{
  const f = 1 / (2 * Math.PI * Math.sqrt(6) * 1e-3);
  const { a, g, p1 } = rahmen('RC-Kette', 29, f);
  const c1 = a.b('C', 'C1', 300, 100, { C: 1e-6 }), r1 = a.b('R', 'R1', 380, 220, { R: 1000 }, 90), c2 = a.b('C', 'C2', 460, 100, { C: 1e-6 }), r2 = a.b('R', 'R2', 540, 220, { R: 1000 }, 90),
    c3 = a.b('C', 'C3', 620, 100, { C: 1e-6 }), r3 = a.b('R', 'R3', 700, 220, { R: 1000 }, 90);
  a.d([p1, 'b'], [c1, 'a']); a.d([c1, 'b'], [c2, 'a']); a.d([380, 100], [r1, 'a']); a.d([c2, 'b'], [c3, 'a']); a.d([540, 100], [r2, 'a']); a.d([c3, 'b'], [700, 100], [r3, 'a']);
  a.d([r3, 'b'], [700, 340], [80, 340], [g, 'b']); a.d([r1, 'b'], [380, 340]); a.d([r2, 'b'], [540, 340]);
  neu({ id: 'rc-kette-180', steckbrief: 'f4.rckette', titel: N('RC-Kette: 180° Phasendrehung', 'Chaîne RC : déphasage de 180°'),
    text: N('Jedes RC-Glied dreht die Phase um weniger als 90°, drei hintereinander schaffen zusammen 180°. Das geschieht bei f = 1/(2π · √6 · R · C) = 65 Hz; die Spannung sinkt dabei auf 1/29.',
      'Chaque cellule RC déphase de moins de 90° ; trois en cascade atteignent ensemble 180°. Cela se produit à f = 1/(2π · √6 · R · C) = 65 Hz ; la tension tombe alors à 1/29.'),
    frage: N('Welche Verstärkung braucht ein invertierender Verstärker, damit mit dieser Kette ein Oszillator entsteht?', 'Quel gain doit avoir un amplificateur inverseur pour réaliser un oscillateur avec cette chaîne ?'),
    schaltung: a.fertig(), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R3', groesse: 'u' }],
    zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'R2', groesse: 'u' }, { name: 'R3', groesse: 'u' }],
    bode: { quelle: 'G1', aus: { name: 'R3', groesse: 'u' }, fmin: 1, fmax: 1e4 },
    soll: [{ name: 'R3', groesse: 'u', wert: 1 }, { name: 'R2', groesse: 'u', wert: Math.sqrt(7) }, { name: 'R1', groesse: 'u', wert: Math.sqrt(79) }, { name: 'P1', groesse: 'i', wert: Math.sqrt(105) / 1000 }] });
}

// ---------------------------------------------------------------- RC-Tiefpass eine Dekade über der Grenzfrequenz
// R = 1 kΩ, C = 1 µF (f_g = 159,15 Hz), f = 10 · f_g = 1591,5 Hz: X_C = R/10 = 100 Ω
// U_C/U = 1/√(1 + 10²) = 0,0995 → U_C = 0,995 V bei U = 10 V (−20 dB); I = 10 V/√(1000² + 100²) = 9,950 mA; φ_UC gegen U ≈ −84,3°
neu({ id: 'tiefpass-dekade', steckbrief: 'f4.filter', titel: N('RC-Tiefpass bei zehnfacher Grenzfrequenz', 'Passe-bas RC à dix fois la fréquence de coupure'),
  text: N('Eine Dekade über der Grenzfrequenz ist X_C nur noch ein Zehntel von R: am Kondensator liegt knapp ein Zehntel der Eingangsspannung (−20 dB), fast um 90° nacheilend. Jede weitere Dekade dämpft um weitere 20 dB.',
    'Une décade au-dessus de la fréquence de coupure, X_C ne vaut plus qu’un dixième de R : le condensateur reçoit à peine un dixième de la tension d’entrée (−20 dB), avec un retard proche de 90°. Chaque décade supplémentaire atténue de 20 dB de plus.'),
  frage: N('Wie groß ist U_C bei 15,9 kHz?', 'Que vaut U_C à 15,9 kHz ?'),
  schaltung: reihe('Tiefpass 10 f_g', [['R', 'R1', { R: 1000 }], ['C', 'C1', { C: 1e-6 }]], 10, 10 / (2 * Math.PI * 1e-3)), oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }], zeiger: zeigerU('R1', 'C1'),
  bode: { quelle: 'G1', aus: { name: 'C1', groesse: 'u' }, fmin: 1, fmax: 1e5, fg: 1 / (2 * Math.PI * 1e-3) },
  soll: [{ name: 'C1', groesse: 'u', wert: 10 / Math.sqrt(101) }, { name: 'P1', groesse: 'i', wert: 10 / Math.hypot(1000, 100) }] });

// ---------------------------------------------------------------- Kondensator mit Serienersatzwiderstand (ESR)
// Elko C = 1000 µF mit ESR = 0,1 Ω bei 100 Hz (Brummfrequenz hinter dem Brückengleichrichter), U = 1 V
// X_C = 1/(2π·100·1 mF) = 1,5915 Ω; Z = √(0,1² + 1,5915²) = 1,5946 Ω; I = 0,6271 A; tan δ = ESR/X_C = 0,0628
// P = I² · ESR = 39,3 mW (wird im Kondensator zu Wärme)
neu({ id: 'kondensator-esr', steckbrief: 'f4.realerkondensator', titel: N('Elektrolytkondensator mit ESR', 'Condensateur électrolytique avec ESR'),
  text: N('Ein echter Elko hat einen kleinen Serienwiderstand (ESR) aus Zuleitungen und Elektrolyt. Bei 100 Hz Brummstrom setzt er 39 mW in Wärme um – der Grund, warum Elkos in Netzteilen altern.',
    'Un condensateur électrolytique réel possède une petite résistance série (ESR) due aux connexions et à l’électrolyte. Avec un courant d’ondulation de 100 Hz, il dissipe 39 mW en chaleur – la raison du vieillissement des condensateurs dans les alimentations.'),
  frage: N('Wie groß ist der Verlustfaktor tan δ bei 1 kHz?', 'Que vaut le facteur de pertes tan δ à 1 kHz ?'),
  schaltung: reihe('Elko mit ESR', [['R', 'R1', { R: 0.1 }], ['C', 'C1', { C: 1000e-6 }]], 1, 100), oszi, zeiger: zeigerU('R1', 'C1'),
  soll: [{ name: 'P1', groesse: 'i', wert: 1 / Math.hypot(0.1, 1 / (wf(100) * 1e-3)) }, { name: 'R1', groesse: 'p', wert: 0.1 / (0.01 + (1 / (wf(100) * 1e-3)) ** 2) }] });

// ---------------------------------------------------------------- Frequenzgang (Bode-Diagramm, Ortskurve): Feld bode an allen Beispielen mit Frequenzverhalten
// H(f) = U_aus/U_G1 (bei groesse 'i': I/U_G1, Leitwert). Kennfrequenzen von Hand: f_g = 1/(2π·R·C) bzw. R/(2π·L), f_0 = 1/(2π·√(L·C))
{
  const fRC = (R, C) => 1 / (2 * Math.PI * R * C), fRL = (R, Lw) => R / (2 * Math.PI * Lw), fLC = (Lw, C) => 1 / (2 * Math.PI * Math.sqrt(Lw * C));
  const um = (fc) => ({ fmin: 10 ** Math.floor(Math.log10(fc) - 2), fmax: 10 ** Math.ceil(Math.log10(fc) + 2) });
  const B = {
    l: ['P1', 'i'], c: ['P1', 'i'], 'l-frequenz': ['P1', 'i'], 'c-frequenz': ['P1', 'i'], 'spulen-reihe': ['P1', 'i'], 'kondensatoren-reihe': ['P1', 'i'],
    'kondensatoren-parallel': ['P1', 'i'], 'realer-kondensator': ['P1', 'i', { fg: fRC(10000, 10e-6) }], 'kondensator-esr': ['P1', 'i', { fg: fRC(0.1, 1e-3) }],
    'rl-reihe': ['L1', 'u', { fg: fRL(100, 0.3) }], 'rl-reihe-2': ['L1', 'u', { fg: fRL(30, 0.127) }],
    'rc-reihe': ['C1', 'u', { fg: fRC(220, 10e-6) }], 'rc-reihe-2': ['C1', 'u', { fg: fRC(1000, 4.7e-6) }],
    'rlc-reihe': ['R1', 'u', { f0: fLC(0.5, 22e-6) }], 'rlc-reihe-kap': ['R1', 'u', { f0: fLC(0.2, 33e-6) }],
    'rl-parallel': ['P1', 'i', { fg: fRL(100, 0.5) }], 'rl-parallel-2': ['P1', 'i', { fg: fRL(470, 1) }],
    'rc-parallel': ['P1', 'i', { fg: fRC(330, 10e-6) }], 'rc-parallel-2': ['P1', 'i', { fg: fRC(100, 47e-6) }],
    'rlc-parallel': ['P1', 'i', { f0: fLC(0.5, 10e-6) }], 'rlc-parallel-kap': ['P1', 'i', { f0: fLC(0.5, 10e-6) }],
    'reale-spule': ['P1', 'i', { fg: fRL(50, 0.5) }], 'gemischt-a': ['R1', 'u', { f0: fLC(0.5, 10e-6) }], 'gemischt-b': ['R1', 'u'], 'gemischt-c': ['P1', 'i'],
    resonanz: ['R1', 'u', { f0: fLC(0.1, 100e-6) }], 'resonanz-guete': ['R1', 'u', { f0: fLC(0.1, 100e-6) }], parallelresonanz: ['P1', 'i', { f0: fLC(0.1, 100e-6) }],
    'tiefpass-rc': ['C1', 'u', { fg: fRC(1000, 1e-6) }], 'hochpass-rc': ['R1', 'u', { fg: fRC(1000, 100e-9) }], 'tiefpass-rl': ['R1', 'u', { fg: fRL(100, 0.01) }],
    'hochpass-rl': ['L1', 'u', { fg: fRL(1000, 0.1) }], bandpass: ['R1', 'u', { f0: fLC(0.1, 0.1e-6) }],
    'kapazitiver-teiler': ['C2', 'u'], 'messbruecke-c': ['P1', 'u'], phasenschieber: ['P1', 'u', { f0: fRC(1000, 1e-6) }],
  };
  for (const b of beispiele) {
    const e = B[b.id]; if (!e || b.bode) continue;
    const [name, groesse, kenn = {}] = e, fc = kenn.f0 ?? kenn.fg ?? b.schaltung.bauteile.find((x) => x.name === 'G1').p.f;
    b.bode = { quelle: 'G1', aus: { name, groesse }, ...um(fc), ...kenn };
  }
}

// ================================================================ Bibliothek: Themen, Stufen, Stichworte, Reihenfolge
const THEMEN = {
  grund: N('Grundzweipole R, L, C', 'Dipôles de base R, L, C'),
  reihe: N('Reihenschaltungen', 'Montages série'),
  par: N('Parallelschaltungen', 'Montages parallèle'),
  gem: N('Gemischte Schaltungen und reale Bauteile', 'Montages mixtes et composants réels'),
  res: N('Resonanz und Filter', 'Résonance et filtres'),
  leist: N('Leistung und Kompensation', 'Puissance et compensation'),
  anw: N('Anwendungen', 'Applications'),
};
const META = [
  ['r', 'grund', 1, ['Widerstand', 'Wirkwiderstand', 'in Phase', 'Wechselstrom', 'ohmsch']],
  ['l', 'grund', 1, ['Spule', 'Induktivität', 'X_L', 'induktiver Blindwiderstand', '90 Grad']],
  ['c', 'grund', 1, ['Kondensator', 'Kapazität', 'X_C', 'kapazitiver Blindwiderstand', '90 Grad']],
  ['l-frequenz', 'grund', 1, ['Frequenz', 'X_L', 'Frequenzabhängigkeit', 'Spule', 'Frequenzschieber']],
  ['c-frequenz', 'grund', 1, ['Frequenz', 'X_C', 'Frequenzabhängigkeit', 'Kondensator', 'Frequenzschieber']],
  ['rl-reihe', 'reihe', 1, ['RL-Reihe', 'Scheinwiderstand', 'Impedanz', 'Zeigerdiagramm', 'Spannungsdreieck']],
  ['rl-reihe-2', 'reihe', 1, ['RL-Reihe', 'induktiv', 'Phasenverschiebung', 'cos phi']],
  ['rc-reihe', 'reihe', 1, ['RC-Reihe', 'Scheinwiderstand', 'kapazitiv', 'Zeigerdiagramm']],
  ['rc-reihe-2', 'reihe', 1, ['RC-Reihe', 'ohmsch überwiegend', 'Phasenverschiebung']],
  ['spulen-reihe', 'reihe', 1, ['Spulen in Reihe', 'Induktivitäten addieren', 'Ersatzinduktivität']],
  ['kondensatoren-reihe', 'reihe', 1, ['Kondensatoren in Reihe', 'Ersatzkapazität', 'Reihenschaltung C']],
  ['rlc-reihe', 'reihe', 2, ['RLC-Reihe', 'Reihenschwingkreis', 'induktiv', 'Spannungsüberhöhung']],
  ['rlc-reihe-kap', 'reihe', 2, ['RLC-Reihe', 'kapazitiv', 'voreilender Strom', 'Zeigerdiagramm']],
  ['rl-parallel', 'par', 1, ['RL-parallel', 'Stromdreieck', 'Leitwert', 'Zweigströme']],
  ['rl-parallel-2', 'par', 1, ['RL-parallel', 'Blindstrom', 'Leitwert', 'Admittanz']],
  ['rc-parallel', 'par', 1, ['RC-parallel', 'Stromdreieck', 'Zweigströme', 'Leitwert']],
  ['rc-parallel-2', 'par', 1, ['RC-parallel', 'Blindstrom', 'Scheinleitwert', 'Admittanz']],
  ['kondensatoren-parallel', 'par', 1, ['Kondensatoren parallel', 'Kapazitäten addieren', 'Ersatzkapazität']],
  ['rlc-parallel', 'par', 2, ['RLC-parallel', 'Parallelschwingkreis', 'induktiv', 'Blindströme']],
  ['rlc-parallel-kap', 'par', 2, ['RLC-parallel', 'kapazitiv', 'Frequenz', '100 Hz']],
  ['reale-spule', 'gem', 2, ['reale Spule', 'Drahtwiderstand', 'Wicklungswiderstand', 'Spule mit Verlusten']],
  ['reale-spule-gleich', 'gem', 2, ['reale Spule', 'Gleichstrommessung', 'Drahtwiderstand bestimmen', 'R messen']],
  ['reale-spule-wechsel', 'gem', 3, ['reale Spule', 'R und L bestimmen', 'Wattmeter', 'Leistungsmesser', 'Impedanz messen']],
  ['realer-kondensator', 'gem', 2, ['realer Kondensator', 'Verlustfaktor', 'tan delta', 'Verlustwinkel', 'Dielektrikum']],
  ['kondensator-esr', 'gem', 2, ['ESR', 'Elko', 'Serienersatzwiderstand', 'Verlustfaktor', 'Brummstrom']],
  ['gemischt-a', 'gem', 3, ['gemischte Schaltung', 'R vor L ∥ C', 'komplexe Rechnung', 'Sperrkreis']],
  ['gemischt-b', 'gem', 3, ['gemischte Schaltung', 'L vor R ∥ C', 'Spannungsanhebung', 'komplexe Rechnung']],
  ['gemischt-c', 'gem', 3, ['gemischte Schaltung', 'RL parallel C', 'Kompensation', 'komplexe Rechnung']],
  ['resonanz', 'res', 2, ['Reihenresonanz', 'Resonanzfrequenz', 'Thomsonsche Formel', 'Schwingkreis']],
  ['resonanz-guete', 'res', 3, ['Güte', 'Spannungsüberhöhung', 'Resonanz', 'Bandbreite', 'Gütefaktor']],
  ['parallelresonanz', 'res', 3, ['Parallelresonanz', 'Sperrkreis', 'Stromüberhöhung', 'Schwingkreis']],
  ['tiefpass-rc', 'res', 2, ['Tiefpass', 'RC-Filter', 'Grenzfrequenz', '−3 dB', '0,707', '45 Grad']],
  ['hochpass-rc', 'res', 2, ['Hochpass', 'RC-Filter', 'Grenzfrequenz', '−3 dB', 'Koppelkondensator']],
  ['tiefpass-rl', 'res', 2, ['Tiefpass', 'RL-Filter', 'Grenzfrequenz', 'Drossel', '−3 dB']],
  ['hochpass-rl', 'res', 2, ['Hochpass', 'RL-Filter', 'Grenzfrequenz', '−3 dB']],
  ['bandpass', 'res', 3, ['Bandpass', 'Bandbreite', 'Reihenschwingkreis', 'Grenzfrequenz', 'Filter']],
  ['tiefpass-dekade', 'res', 2, ['Tiefpass', 'Dekade', '−20 dB', 'Dämpfung', 'Bode-Diagramm']],
  ['bandsperre', 'res', 3, ['Bandsperre', 'Sperrkreis', 'Parallelschwingkreis', 'Resonanzwiderstand', 'Kerbfilter']],
  ['wien-glied', 'res', 3, ['Wien-Glied', 'Wien-Brücke', 'Wien-Oszillator', 'Mitkopplung', 'ein Drittel']],
  ['rc-kette-180', 'res', 3, ['RC-Kette', 'Phasenschieber-Oszillator', '180 Grad', '1/29', 'Phasendrehung']],
  ['leistung', 'leist', 2, ['Wirkleistung', 'Blindleistung', 'Scheinleistung', 'Leistungsdreieck', 'cos phi']],
  ['kompensation', 'leist', 2, ['Kompensation', 'Blindleistungskompensation', 'Kondensator', 'cos phi verbessern']],
  ['komp-leuchtstoff', 'leist', 2, ['Kompensation', 'Leuchtstofflampe', 'Neonröhre', 'cos phi 0,95']],
  ['komp-motor', 'leist', 3, ['Kompensation', 'Motor', 'cos phi 1', 'Wechselstrommotor', 'Betriebskondensator']],
  ['ueberkompensation', 'leist', 3, ['Überkompensation', 'kapazitiv', 'zu großer Kondensator', 'cos phi']],
  ['leuchtstofflampe', 'anw', 2, ['Leuchtstofflampe', 'Drossel', 'Vorschaltgerät', 'Neonröhre', 'KVG']],
  ['kapazitiver-teiler', 'anw', 2, ['kapazitiver Spannungsteiler', 'Kondensatorteiler', 'Spannungsprüfer']],
  ['messbruecke-c', 'anw', 3, ['Messbrücke', 'Kapazitätsmessung', 'Wechselstrombrücke', 'Abgleich']],
  ['maxwell-bruecke', 'anw', 3, ['Maxwell-Wien-Brücke', 'Induktivitätsmessung', 'Wechselstrombrücke', 'Abgleich', 'reale Spule']],
  ['phasenschieber', 'anw', 3, ['Phasenschieber', 'Allpass', 'Phasendrehung', '90 Grad']],
  ['ueberlagerung-ac', 'anw', 3, ['Überlagerung', 'Zeigeraddition', 'zwei Quellen', 'Phasenverschiebung', 'Außenleiterspannung']],
];
{
  const nach = new Map(beispiele.map((b) => [b.id, b]));
  if (nach.size !== META.length || META.some(([id]) => !nach.has(id))) throw new Error('f4: Bibliotheksliste unvollständig ' + [...nach.keys()].filter((k) => !META.some(([i]) => i === k)));
  beispiele.length = 0;
  for (const [id, th, stufe, stichworte] of META) beispiele.push(Object.assign(nach.get(id), { thema: THEMEN[th], stufe, stichworte }));
}

export default {
  id: 'f4', name: N('Wechselstromtechnik', 'Courant alternatif'),
  gruppen: [{ id: 'wechsel', name: N('Wechselstrom-Bauteile', 'Composants pour l’alternatif') }],
  bauteile, beispiele, steckbriefe,
};
