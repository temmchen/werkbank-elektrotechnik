// Bereich f2: Gleichstromtechnik – Grundschaltungen, Spannungsteiler, Brücke, Netzwerke, Messen, Schutz.
import { L, R } from '../../core/symbol.js';
import { aufbau, meldePins, N } from './aufbau.js';
import steckbriefe from './steckbriefe.js';

const W = [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: 0 }];

const bauteile = [
  // Schmelzsicherung: leitet bis zur Auslösung, dann offen; Klick im Lauf setzt sie zurück (neuer Einsatz)
  { typ: 'f2.Sicherung', kb: 'F', name: N('Schmelzsicherung', 'Fusible'), gruppe: 'schutz', steckbrief: 'f2.sicherung',
    pins: W, box: [-40, -10, 40, 10], bedien: 'reset', schalt: { art: 'schutz', faktor: 1.2 },
    param: [{ id: 'In', name: N('Bemessungsstrom', 'Courant assigné'), einheit: 'A', std: 1, min: 0.001 },
      { id: 'T', name: N('Auslösezeit bei Überlast', 'Temps de fusion en surcharge'), einheit: 's', std: 0.1, min: 0 }],
    takt: (b) => (b.z.an ? 1 : 0),
    netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !b.z.an }],
    zeichne: (b) => L(-40, 0, -20, 0) + L(20, 0, 40, 0) + R(-20, -7, 40, 14) + (b.z?.an ? L(-20, 0, -6, 0) + L(6, 0, 20, 0) : L(-20, 0, 20, 0, 'aktiv')) },
];
meldePins(bauteile);

const beispiele = [];
const sim0 = { modus: 'gleich' };

// ---------------------------------------------------------------- 1 Reihenschaltung
// R_ges = 100 + 220 + 330 = 650 Ω; I = 24 V / 650 Ω = 36,92 mA
// U1 = 3,692 V; U2 = 8,123 V; U3 = 12,185 V (Summe 24 V)
{
  const a = aufbau('Reihenschaltung');
  const g = a.b('UQ', 'G1', 80, 200, { U: 24 }), r1 = a.b('R', 'R1', 180, 100, { R: 100 }), p1 = a.b('AM', 'P1', 300, 100);
  const r2 = a.b('R', 'R2', 420, 100, { R: 220 }), r3 = a.b('R', 'R3', 540, 200, { R: 330 }, 90), p2 = a.b('VM', 'P2', 660, 200, {}, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [p1, 'a']); a.d([p1, 'b'], [r2, 'a']); a.d([r2, 'b'], [540, 100], [r3, 'a']);
  a.d([540, 100], [660, 100], [p2, 'a']); a.d([p2, 'b'], [660, 300], [540, 300]); a.d([r3, 'b'], [540, 300], [80, 300], [g, 'b']);
  beispiele.push({ id: 'reihe', steckbrief: 'f2.reihenschaltung', titel: N('Reihenschaltung', 'Montage en série'),
    text: N('Drei Widerstände liegen hintereinander, durch alle fließt derselbe Strom. Die Teilspannungen verhalten sich wie die Widerstände und ergeben zusammen die Quellenspannung.',
      'Trois résistances sont branchées l’une après l’autre, le même courant les traverse. Les tensions partielles sont proportionnelles aux résistances et leur somme donne la tension de la source.'),
    frage: N('Was passiert mit dem Strom und mit U3, wenn R2 verdoppelt wird?', 'Que deviennent le courant et U3 si R2 est doublée ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'i', wert: 0.036923 }, { name: 'R1', groesse: 'u', wert: 3.6923 }, { name: 'R2', groesse: 'u', wert: 8.1231 }, { name: 'P2', groesse: 'u', wert: 12.185 }] });
}

// ---------------------------------------------------------------- 2 Parallelschaltung
// 1/R_ges = 1/100 + 1/150 + 1/300 = 0,02 S → R_ges = 50 Ω; I = 12 V / 50 Ω = 0,24 A
// I1 = 0,12 A; I2 = 0,08 A; I3 = 0,04 A
{
  const a = aufbau('Parallelschaltung');
  const g = a.b('UQ', 'G1', 80, 200, { U: 12 }), p1 = a.b('AM', 'P1', 160, 100);
  const r1 = a.b('R', 'R1', 260, 200, { R: 100 }, 90), r2 = a.b('R', 'R2', 380, 200, { R: 150 }, 90), r3 = a.b('R', 'R3', 500, 200, { R: 300 }, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [500, 100], [r3, 'a']); a.d([260, 100], [r1, 'a']); a.d([380, 100], [r2, 'a']);
  a.d([r3, 'b'], [500, 300], [80, 300], [g, 'b']); a.d([r1, 'b'], [260, 300]); a.d([r2, 'b'], [380, 300]);
  beispiele.push({ id: 'parallel', steckbrief: 'f2.parallelschaltung', titel: N('Parallelschaltung', 'Montage en parallèle'),
    text: N('Drei Widerstände liegen an derselben Spannung. Der Gesamtstrom teilt sich auf, der kleinste Widerstand führt den größten Strom.',
      'Trois résistances sont soumises à la même tension. Le courant total se partage, la plus petite résistance conduit le plus grand courant.'),
    frage: N('Wie ändert sich der Gesamtstrom, wenn ein weiterer Widerstand parallel geschaltet wird?', 'Comment varie le courant total si l’on ajoute une résistance en parallèle ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'i', wert: 0.24 }, { name: 'R1', groesse: 'i', wert: 0.12 }, { name: 'R2', groesse: 'i', wert: 0.08 }, { name: 'R3', groesse: 'i', wert: 0.04 }] });
}

// ---------------------------------------------------------------- 3 Gemischte Schaltung A: R1 + (R2 ∥ R3)
// R23 = 200·300/500 = 120 Ω; R_ges = 220 Ω; I = 24/220 = 0,10909 A
// U1 = 10,909 V; U23 = 13,091 V; I2 = 65,45 mA; I3 = 43,64 mA
{
  const a = aufbau('Gemischte Schaltung A');
  const g = a.b('UQ', 'G1', 80, 200, { U: 24 }), r1 = a.b('R', 'R1', 200, 100, { R: 100 });
  const r2 = a.b('R', 'R2', 340, 200, { R: 200 }, 90), r3 = a.b('R', 'R3', 460, 200, { R: 300 }, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [460, 100], [r3, 'a']); a.d([340, 100], [r2, 'a']);
  a.d([r3, 'b'], [460, 300], [80, 300], [g, 'b']); a.d([r2, 'b'], [340, 300]);
  beispiele.push({ id: 'gemischt-a', steckbrief: 'f2.gemischt', titel: N('Gemischte Schaltung: R1 vor R2 ∥ R3', 'Montage mixte : R1 en série avec R2 ∥ R3'),
    text: N('R2 und R3 bilden eine Parallelschaltung, die mit R1 in Reihe liegt. Man fasst zuerst die Parallelschaltung zusammen und rechnet dann wie bei einer Reihenschaltung.',
      'R2 et R3 forment un groupement parallèle placé en série avec R1. On remplace d’abord le groupement parallèle puis on calcule comme pour un montage en série.'),
    frage: N('Was passiert mit U1, wenn R3 entfernt wird?', 'Que devient U1 si l’on retire R3 ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'R1', groesse: 'u', wert: 10.909 }, { name: 'R2', groesse: 'u', wert: 13.091 }, { name: 'R2', groesse: 'i', wert: 0.065455 }, { name: 'R3', groesse: 'i', wert: 0.043636 }] });
}

// ---------------------------------------------------------------- 4 Gemischte Schaltung B: (R1 + R2) ∥ R3
// R12 = 220 + 330 = 550 Ω; I12 = 12/550 = 21,82 mA; I3 = 12/1000 = 12 mA; I = 33,82 mA
// U1 = 220·0,021818 = 4,8 V; U2 = 7,2 V
{
  const a = aufbau('Gemischte Schaltung B');
  const g = a.b('UQ', 'G1', 80, 200, { U: 12 }), p1 = a.b('AM', 'P1', 160, 100), r3 = a.b('R', 'R3', 260, 200, { R: 1000 }, 90);
  const r1 = a.b('R', 'R1', 380, 100, { R: 220 }), r2 = a.b('R', 'R2', 500, 200, { R: 330 }, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [r1, 'a']); a.d([260, 100], [r3, 'a']); a.d([r1, 'b'], [500, 100], [r2, 'a']);
  a.d([r2, 'b'], [500, 300], [80, 300], [g, 'b']); a.d([r3, 'b'], [260, 300]);
  beispiele.push({ id: 'gemischt-b', steckbrief: 'f2.gemischt', titel: N('Gemischte Schaltung: (R1 + R2) ∥ R3', 'Montage mixte : (R1 + R2) ∥ R3'),
    text: N('Die Reihenschaltung aus R1 und R2 liegt parallel zu R3. Beide Zweige haben die volle Quellenspannung, im Zweig R1–R2 teilt sie sich auf.',
      'La branche série R1–R2 est en parallèle avec R3. Les deux branches sont soumises à toute la tension de la source, qui se partage dans la branche R1–R2.'),
    frage: N('Welcher Strom fließt durch P1, wenn R1 kurzgeschlossen wird?', 'Quel courant traverse P1 si R1 est court-circuitée ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'i', wert: 0.033818 }, { name: 'R1', groesse: 'u', wert: 4.8 }, { name: 'R2', groesse: 'u', wert: 7.2 }, { name: 'R3', groesse: 'i', wert: 0.012 }] });
}

// ---------------------------------------------------------------- 5 Unbelasteter Spannungsteiler
// U2 = U · R2 / (R1 + R2) = 12 · 4,7 / 14,7 = 3,837 V; U1 = 8,163 V; Potential am Abgriff φ = 3,837 V
{
  const a = aufbau('Unbelasteter Spannungsteiler');
  const g = a.b('UQ', 'G1', 80, 200, { U: 12 }), r1 = a.b('R', 'R1', 240, 140, { R: 10000 }, 90), r2 = a.b('R', 'R2', 240, 280, { R: 4700 }, 90);
  const p1 = a.b('VM', 'P1', 400, 280, {}, 90), m = a.b('Tastkopf', 'X1', 320, 200), gnd = a.b('Masse', 'GND', 80, 360);
  a.d([g, 'a'], [80, 80], [240, 80], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([240, 220], [400, 220], [p1, 'a']);
  a.d([p1, 'b'], [400, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [240, 340]);
  beispiele.push({ id: 'teiler-leer', steckbrief: 'f2.spannungsteiler', titel: N('Unbelasteter Spannungsteiler', 'Diviseur de tension à vide'),
    text: N('Zwei Widerstände teilen die Quellenspannung im Verhältnis ihrer Werte. Der Messpunkt zeigt das Potential φ am Abgriff gegen Masse.',
      'Deux résistances partagent la tension de la source dans le rapport de leurs valeurs. Le point de mesure indique le potentiel φ de la prise par rapport à la masse.'),
    frage: N('Wie groß muss R2 sein, damit am Abgriff 6 V anliegen?', 'Quelle valeur faut-il pour R2 afin d’obtenir 6 V à la prise ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'u', wert: 3.8367 }, { name: 'R1', groesse: 'u', wert: 8.1633 }, { name: 'X1', groesse: 'u', wert: 3.8367 }] });
}

// ---------------------------------------------------------------- 6 Belasteter Spannungsteiler
// R2 ∥ RL = 4,7k ∥ 4,7k = 2,35 kΩ; U2 = 12 · 2,35 / (10 + 2,35) = 2,283 V (statt 3,837 V ohne Last)
// I_L = 2,283 V / 4,7 kΩ = 0,4858 mA; I1 = 9,717 V / 10 kΩ = 0,9717 mA
{
  const a = aufbau('Belasteter Spannungsteiler');
  const g = a.b('UQ', 'G1', 80, 200, { U: 12 }), r1 = a.b('R', 'R1', 240, 140, { R: 10000 }, 90), r2 = a.b('R', 'R2', 240, 280, { R: 4700 }, 90);
  const p1 = a.b('VM', 'P1', 360, 280, {}, 90), s1 = a.b('Schalter', 'S1', 480, 220), rl = a.b('R', 'R3', 600, 280, { R: 4700 }, 90);
  a.d([g, 'a'], [80, 80], [240, 80], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([240, 220], [s1, 'a']);
  a.d([360, 220], [p1, 'a']); a.d([s1, 'b'], [600, 220], [rl, 'a']);
  a.d([rl, 'b'], [600, 360], [80, 360], [g, 'b']); a.d([r2, 'b'], [240, 360]); a.d([p1, 'b'], [360, 360]);
  beispiele.push({ id: 'teiler-last', steckbrief: 'f2.spannungsteiler', titel: N('Belasteter Spannungsteiler', 'Diviseur de tension en charge'),
    text: N('Mit S1 wird der Lastwiderstand R3 parallel zu R2 geschaltet. Die Ausgangsspannung sinkt deutlich, weil R2 ∥ R3 kleiner ist als R2.',
      'S1 branche la résistance de charge R3 en parallèle avec R2. La tension de sortie baisse nettement car R2 ∥ R3 est plus petite que R2.'),
    frage: N('Wie klein darf R3 sein, wenn U2 höchstens um 10 % sinken soll?', 'Quelle valeur minimale de R3 pour que U2 ne baisse que de 10 % au plus ?'),
    schaltung: a.fertig(), sim: sim0, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.1,
    soll: [{ name: 'P1', groesse: 'u', wert: 2.2834 }, { name: 'R3', groesse: 'i', wert: 0.00048583 }, { name: 'R1', groesse: 'i', wert: 0.00097166 }] });
}

// ---------------------------------------------------------------- 7 Potentiometer als Spannungsteiler
// Schleifer x = 0,25: R_as = 250 Ω, R_sb = 750 Ω; U_sb = 12 · 750/1000 = 9 V; U_as = 3 V; I = 12 mA
{
  const a = aufbau('Potentiometer');
  const g = a.b('UQ', 'G1', 80, 200, { U: 12 }), r = a.b('Poti', 'R1', 240, 200, { R: 1000, x: 0.25 }, 90), p1 = a.b('VM', 'P1', 400, 240, {}, 90);
  a.d([g, 'a'], [80, 100], [240, 100], [r, 'a']); a.d([r, 's'], [400, 200]); a.d([r, 'b'], [240, 300], [80, 300], [g, 'b']); a.d([p1, 'b'], [400, 300], [240, 300]);
  beispiele.push({ id: 'poti', steckbrief: 'f2.spannungsteiler', titel: N('Potentiometer als Spannungsteiler', 'Potentiomètre en diviseur de tension'),
    text: N('Der Schleifer teilt den Widerstand in zwei Teile. Mit dem Regler lässt sich die Ausgangsspannung stufenlos zwischen 0 V und 12 V einstellen.',
      'Le curseur partage la résistance en deux parties. Le réglage permet de varier la tension de sortie en continu entre 0 V et 12 V.'),
    frage: N('Bei welcher Schleiferstellung zeigt P1 genau 6 V?', 'Pour quelle position du curseur P1 indique-t-il exactement 6 V ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'u', wert: 9 }, { name: 'R1', groesse: 'u', wert: 3 }, { name: 'R1', groesse: 'i', wert: 0.012 }] });
}

// ---------------------------------------------------------------- 8/9 Brückenschaltung
function bruecke(id, R4, titel, text, frage, soll) {
  const a = aufbau(titel.de);
  const g = a.b('UQ', 'G1', 80, 200, { U: 12 });
  const r1 = a.b('R', 'R1', 240, 140, { R: 1000 }, 90), r2 = a.b('R', 'R2', 240, 280, { R: 2000 }, 90);
  const r3 = a.b('R', 'R3', 440, 140, { R: 1500 }, 90), r4 = a.b('R', 'R4', 440, 280, { R: R4 }, 90), p1 = a.b('VM', 'P1', 340, 220);
  a.d([g, 'a'], [80, 60], [440, 60], [r3, 'a']); a.d([240, 60], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([r3, 'b'], [r4, 'a']);
  a.d([240, 220], [p1, 'a']); a.d([p1, 'b'], [440, 220]); a.d([r4, 'b'], [440, 360], [80, 360], [g, 'b']); a.d([r2, 'b'], [240, 360]);
  beispiele.push({ id, steckbrief: 'f2.bruecke', titel, text, frage, schaltung: a.fertig(), sim: sim0, soll });
}
// Abgeglichen: R1/R2 = R3/R4 = 0,5. φ_links = 12 · 2/3 = 8 V; φ_rechts = 12 · 3/4,5 = 8 V → U_P1 = 0 V; I1 = 12/3000 = 4 mA
bruecke('bruecke-abgeglichen', 3000, N('Abgeglichene Brücke', 'Pont équilibré'),
  N('Die Widerstandsverhältnisse links und rechts sind gleich, darum haben beide Mittelpunkte dasselbe Potential. Der Spannungsmesser in der Brücke zeigt 0 V.',
    'Les rapports des résistances à gauche et à droite sont égaux, les deux points milieux ont donc le même potentiel. Le voltmètre du pont indique 0 V.'),
  N('Welche Abgleichbedingung gilt für R1 bis R4?', 'Quelle condition d’équilibre relie R1 à R4 ?'),
  [{ name: 'P1', groesse: 'u', wert: 0, abs: 1e-3 }, { name: 'R2', groesse: 'u', wert: 8 }, { name: 'R4', groesse: 'u', wert: 8 }, { name: 'R1', groesse: 'i', wert: 0.004 }]);
// Nicht abgeglichen: R4 = 1 kΩ. φ_links = 8 V; φ_rechts = 12 · 1/2,5 = 4,8 V → U_P1 = 8 − 4,8 = 3,2 V; I3 = 12/2500 = 4,8 mA
bruecke('bruecke-verstimmt', 1000, N('Nicht abgeglichene Brücke', 'Pont déséquilibré'),
  N('R4 ist kleiner als für den Abgleich nötig, das rechte Mittelpotential sinkt. Zwischen den Mittelpunkten entsteht die Brückenspannung.',
    'R4 est plus petite que nécessaire pour l’équilibre, le potentiel du milieu droit diminue. Une tension de pont apparaît entre les deux points milieux.'),
  N('Welchen Wert muss R4 haben, damit P1 wieder 0 V zeigt?', 'Quelle valeur doit prendre R4 pour que P1 indique de nouveau 0 V ?'),
  [{ name: 'P1', groesse: 'u', wert: 3.2 }, { name: 'R4', groesse: 'u', wert: 4.8 }, { name: 'R3', groesse: 'i', wert: 0.0048 }]);

// ---------------------------------------------------------------- 10 Zwei Maschen, zwei Quellen
// Knoten K: (12 − φ)/10 + (6 − φ)/20 = φ/30 → ·60: 72 − 6φ + 18 − 3φ = 2φ → φ = 90/11 = 8,182 V
// I1 = (12 − 8,182)/10 = 0,3818 A; I2 = (8,182 − 6)/20 = 0,1091 A (lädt G2); I3 = 8,182/30 = 0,2727 A
{
  const a = aufbau('Zwei Maschen');
  const g1 = a.b('UQ', 'G1', 80, 200, { U: 12 }), r1 = a.b('R', 'R1', 200, 100, { R: 10 }), r3 = a.b('R', 'R3', 320, 200, { R: 30 }, 90);
  const r2 = a.b('R', 'R2', 440, 100, { R: 20 }), g2 = a.b('UQ', 'G2', 560, 200, { U: 6 });
  a.d([g1, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([320, 100], [r3, 'a']); a.d([r2, 'b'], [560, 100], [g2, 'a']);
  a.d([g2, 'b'], [560, 300], [80, 300], [g1, 'b']); a.d([r3, 'b'], [320, 300]);
  beispiele.push({ id: 'zwei-maschen', steckbrief: 'f2.maschen', titel: N('Netzwerk mit zwei Quellen', 'Réseau à deux sources'),
    text: N('Zwei Quellen speisen gemeinsam den Widerstand R3. Mit Knoten- und Maschenregel lassen sich alle drei Ströme bestimmen; G2 nimmt hier Leistung auf.',
      'Deux sources alimentent ensemble la résistance R3. Les lois des nœuds et des mailles donnent les trois courants ; ici G2 absorbe de la puissance.'),
    frage: N('Ab welcher Spannung von G2 gibt auch G2 Leistung ab?', 'À partir de quelle tension G2 fournit-elle elle aussi de la puissance ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'R1', groesse: 'i', wert: 0.38182 }, { name: 'R2', groesse: 'i', wert: 0.10909 }, { name: 'R3', groesse: 'i', wert: 0.27273 }, { name: 'R3', groesse: 'u', wert: 8.1818 }] });
}

// ---------------------------------------------------------------- 11 Quelle mit Innenwiderstand, Leistungsanpassung
// R_L = R_i = 2 Ω: I = 12/(2 + 2) = 3 A; U_K = 12 − 3·2 = 6 V; P_L = 6 · 3 = 18 W = U0²/(4·R_i) (Höchstwert)
{
  const a = aufbau('Innenwiderstand');
  const g = a.b('UQ', 'G1', 80, 200, { U: 12, Ri: 2 }), p1 = a.b('AM', 'P1', 200, 100), rl = a.b('R', 'R1', 340, 200, { R: 2 }, 90), p2 = a.b('VM', 'P2', 460, 200, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [460, 100], [p2, 'a']); a.d([340, 100], [rl, 'a']);
  a.d([p2, 'b'], [460, 300], [80, 300], [g, 'b']); a.d([rl, 'b'], [340, 300]);
  beispiele.push({ id: 'innenwiderstand', steckbrief: 'f2.innenwiderstand', titel: N('Reale Quelle und Leistungsanpassung', 'Source réelle et adaptation de puissance'),
    text: N('Die Quelle hat einen Innenwiderstand von 2 Ω, unter Last sinkt die Klemmenspannung. Sind Last- und Innenwiderstand gleich, nimmt die Last die größte Leistung auf.',
      'La source possède une résistance interne de 2 Ω, la tension aux bornes baisse en charge. Quand la charge égale la résistance interne, elle reçoit la puissance maximale.'),
    frage: N('Wie groß sind Klemmenspannung und Lastleistung bei R1 = 1 Ω und bei R1 = 4 Ω?', 'Que valent la tension aux bornes et la puissance de charge pour R1 = 1 Ω et pour R1 = 4 Ω ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'i', wert: 3 }, { name: 'G1', groesse: 'u', wert: 6 }, { name: 'P2', groesse: 'u', wert: 6 }, { name: 'R1', groesse: 'p', wert: 18 }] });
}

// ---------------------------------------------------------------- 12 Stern-Dreieck-Umwandlung
// Dreieck R_AB = R_BC = R_CA = 30 Ω ↔ Stern R_A = R_B = R_C = 30·30/90 = 10 Ω; Last R_L = 20 Ω zwischen B und C.
// Stern: R_ges = 10 + 10 ∥ (10 + 20) = 10 + 7,5 = 17,5 Ω → I = 12/17,5 = 0,6857 A
// Dreieck zur Kontrolle: 30 ∥ (30 + 30 ∥ 20) = 30 ∥ 42 = 17,5 Ω. Laststrom: U_SC = 0,6857·7,5 = 5,143 V → I_L = 5,143/30 = 0,1714 A
{
  const a = aufbau('Stern-Dreieck');
  // links: Dreieck
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 160, 100);
  const r3 = a.b('R', 'R3', 240, 220, { R: 30 }, 90), r1 = a.b('R', 'R1', 360, 160, { R: 30 }, 90), r2 = a.b('R', 'R2', 360, 280, { R: 30 }, 90), rl1 = a.b('R', 'R7', 480, 280, { R: 20 }, 90);
  a.d([g1, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [360, 100], [r1, 'a']); a.d([240, 100], [r3, 'a']); a.d([r1, 'b'], [r2, 'a']);
  a.d([360, 220], [480, 220], [rl1, 'a']); a.d([rl1, 'b'], [480, 340], [80, 340], [g1, 'b']); a.d([r3, 'b'], [240, 340]); a.d([r2, 'b'], [360, 340]);
  // rechts: Stern
  const g2 = a.b('UQ', 'G2', 620, 220, { U: 12 }), p2 = a.b('AM', 'P2', 700, 100);
  const r4 = a.b('R', 'R4', 800, 160, { R: 10 }, 90), r6 = a.b('R', 'R6', 800, 280, { R: 10 }, 90), r5 = a.b('R', 'R5', 900, 220, { R: 10 }), rl2 = a.b('R', 'R8', 1000, 280, { R: 20 }, 90);
  a.d([g2, 'a'], [620, 100], [p2, 'a']); a.d([p2, 'b'], [800, 100], [r4, 'a']); a.d([r4, 'b'], [r6, 'a']); a.d([800, 220], [r5, 'a']);
  a.d([r5, 'b'], [1000, 220], [rl2, 'a']); a.d([rl2, 'b'], [1000, 340], [620, 340], [g2, 'b']); a.d([r6, 'b'], [800, 340]);
  beispiele.push({ id: 'stern-dreieck', steckbrief: 'f2.sterndreieck', titel: N('Stern-Dreieck-Umwandlung', 'Transformation triangle-étoile'),
    text: N('Links liegt ein Dreieck aus drei 30-Ω-Widerständen, rechts der gleichwertige Stern aus drei 10-Ω-Widerständen. Beide Netzwerke nehmen denselben Strom auf und liefern der Last denselben Strom.',
      'À gauche un triangle de trois résistances de 30 Ω, à droite l’étoile équivalente de trois résistances de 10 Ω. Les deux réseaux absorbent le même courant et fournissent le même courant à la charge.'),
    frage: N('Welche Sternwiderstände ergeben sich, wenn R1 im Dreieck auf 60 Ω erhöht wird?', 'Quelles résistances d’étoile obtient-on si R1 du triangle passe à 60 Ω ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P1', groesse: 'i', wert: 0.68571 }, { name: 'P2', groesse: 'i', wert: 0.68571 }, { name: 'R7', groesse: 'i', wert: 0.17143 }, { name: 'R8', groesse: 'i', wert: 0.17143 }] });
}

// ---------------------------------------------------------------- 13 Wechselschaltung
// Lampe 12 V / 6 W: R = 12²/6 = 24 Ω; leuchtet: I = 12/24 = 0,5 A, P = 6 W.
// Ablauf: Anfang beide Ruhestellung (an), S1 umgelegt (aus), S2 umgelegt (wieder an).
{
  const a = aufbau('Wechselschaltung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Wechsler', 'S1', 220, 100), s2 = a.b('Wechsler', 'S2', 380, 100, {}, 0, true), e1 = a.b('Lampe', 'E1', 520, 220, { Un: 12, Pn: 6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [s2, 'b']); a.d([s1, 'c'], [s2, 'c']); a.d([s2, 'a'], [520, 100], [e1, 'a']);
  a.d([e1, 'b'], [520, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'wechselschaltung', steckbrief: 'f2.wechselschaltung', titel: N('Wechselschaltung', 'Montage va-et-vient'),
    text: N('Die Lampe lässt sich von zwei Stellen aus schalten. Jedes Umlegen eines der beiden Wechselschalter ändert den Zustand der Lampe.',
      'La lampe se commande depuis deux endroits. Chaque basculement de l’un des deux interrupteurs va-et-vient change l’état de la lampe.'),
    frage: N('Wie viele Leitungen braucht man zwischen den beiden Schaltern?', 'Combien de conducteurs faut-il entre les deux interrupteurs ?'),
    schaltung: a.fertig(), sim: sim0, ablauf: [{ t: 0.1, name: 'S1', aktion: 'klick' }, { t: 0.2, name: 'S2', aktion: 'klick' }], dauer: 0.3,
    soll: [{ name: 'E1', groesse: 'i', wert: 0.5 }, { name: 'E1', groesse: 'p', wert: 6 }] });
}

// ---------------------------------------------------------------- 14 Strom-, Spannungs- und Leistungsmessung
// R1 = 48 Ω an 24 V: I = 0,5 A; P = U·I = 12 W = I²·R
{
  const a = aufbau('Messen');
  const g = a.b('UQ', 'G1', 80, 220, { U: 24 }), w1 = a.b('WM', 'P1', 220, 100), p2 = a.b('AM', 'P2', 360, 100);
  const r1 = a.b('R', 'R1', 480, 220, { R: 48 }, 90), p3 = a.b('VM', 'P3', 600, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [w1, 'a']); a.d([w1, 'u1'], [220, 40], [140, 40], [140, 100]); a.d([w1, 'b'], [p2, 'a']);
  a.d([p2, 'b'], [600, 100], [p3, 'a']); a.d([480, 100], [r1, 'a']); a.d([w1, 'u2'], [220, 340]);
  a.d([p3, 'b'], [600, 340], [80, 340], [g, 'b']); a.d([r1, 'b'], [480, 340]);
  beispiele.push({ id: 'messen', steckbrief: 'f2.messen', titel: N('Strom, Spannung und Leistung messen', 'Mesurer courant, tension et puissance'),
    text: N('Der Strommesser liegt in Reihe, der Spannungsmesser parallel zum Verbraucher. Der Leistungsmesser hat einen Strompfad in Reihe und einen Spannungspfad parallel und zeigt P = U·I.',
      'L’ampèremètre est en série, le voltmètre en parallèle avec le récepteur. Le wattmètre possède un circuit courant en série et un circuit tension en parallèle et indique P = U·I.'),
    frage: N('Was zeigt der Leistungsmesser, wenn R1 halbiert wird?', 'Qu’indique le wattmètre si R1 est divisée par deux ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P2', groesse: 'i', wert: 0.5 }, { name: 'P1', groesse: 'i', wert: 0.5 }, { name: 'P3', groesse: 'u', wert: 24 }, { name: 'R1', groesse: 'p', wert: 12 }] });
}

// ---------------------------------------------------------------- 15 Sicherung bei Überlast
// Lampe 12 V / 6 W: 0,5 A. Mit S1 zusätzlich R1 = 6 Ω: 2 A → gesamt 2,5 A > 1,2 · 1 A → F1 löst nach 0,1 s aus.
// Danach sind alle Ströme 0.
{
  const a = aufbau('Sicherung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), f1 = a.b('f2.Sicherung', 'F1', 200, 100, { In: 1, T: 0.1 }), e1 = a.b('Lampe', 'E1', 340, 220, { Un: 12, Pn: 6 }, 90);
  const s1 = a.b('TasterS', 'S1', 480, 160, {}, 90), r1 = a.b('R', 'R1', 480, 280, { R: 6 }, 90);
  a.d([g, 'a'], [80, 100], [f1, 'a']); a.d([f1, 'b'], [480, 100], [s1, 'a']); a.d([340, 100], [e1, 'a']); a.d([s1, 'b'], [r1, 'a']);
  a.d([r1, 'b'], [480, 340], [80, 340], [g, 'b']); a.d([e1, 'b'], [340, 340]);
  beispiele.push({ id: 'sicherung', steckbrief: 'f2.sicherung', titel: N('Sicherung bei Überlast', 'Fusible en surcharge'),
    text: N('Solange nur die Lampe leuchtet, fließen 0,5 A. Wird S1 gedrückt, steigt der Strom auf 2,5 A und die Sicherung F1 unterbricht den Stromkreis; ein Klick auf F1 setzt einen neuen Einsatz ein.',
      'Tant que seule la lampe est allumée, il circule 0,5 A. Quand on appuie sur S1, le courant monte à 2,5 A et le fusible F1 ouvre le circuit ; un clic sur F1 remet une cartouche neuve.'),
    frage: N('Welcher Widerstand darf mit S1 höchstens zugeschaltet werden, ohne dass F1 auslöst?', 'Quelle résistance peut-on ajouter au plus avec S1 sans que F1 fonde ?'),
    schaltung: a.fertig(), sim: sim0, ablauf: [{ t: 0.1, name: 'S1', aktion: 'druck' }], dauer: 0.4,
    soll: [{ name: 'F1', groesse: 'an', wert: 1 }, { name: 'E1', groesse: 'i', wert: 0, abs: 1e-6 }, { name: 'R1', groesse: 'i', wert: 0, abs: 1e-6 }] });
}

// ================================================================ Erweiterung der Bibliothek
const tx = (de, fr) => N(de, fr);
// Reihenkreis: Quelle links, Strommesser oben, Teile waagrecht, letztes senkrecht rechts, Spannungsmesser am letzten
function reiheDC(titel, U, teile, { Ri = 0, vm = true } = {}) {
  const a = aufbau(titel), g = a.b('UQ', 'G1', 80, 220, { U, Ri }), p1 = a.b('AM', 'P1', 180, 100);
  a.d([g, 'a'], [80, 100], [p1, 'a']); let vor = [p1, 'b'], x = 0;
  teile.forEach(([typ, name, p], k) => {
    x = 320 + 140 * k;
    if (k < teile.length - 1) { const t = a.b(typ, name, x, 100, p); a.d(vor, [t, 'a']); vor = [t, 'b']; return; }
    const t = a.b(typ, name, x, 220, p, 90); a.d(vor, [x, 100], [t, 'a']); a.d([t, 'b'], [x, 340], [80, 340], [g, 'b']);
  });
  if (vm) { const v = a.b('VM', 'P2', x + 120, 220, {}, 90); a.d([x, 100], [x + 120, 100], [v, 'a']); a.d([v, 'b'], [x + 120, 340], [x, 340]); }
  return a.fertig();
}
// Parallelkreis: Quelle links, Strommesser oben, Zweige senkrecht nebeneinander
function parallelDC(titel, U, teile, { quelle = 'UQ', qp } = {}) {
  const a = aufbau(titel), g = a.b(quelle, 'G1', 80, 220, qp ?? { U }), p1 = a.b('AM', 'P1', 180, 100);
  const xs = teile.map((_, k) => 320 + 120 * k), xe = xs[xs.length - 1];
  const t = teile.map(([typ, name, p], k) => a.b(typ, name, xs[k], 220, p, 90));
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [xe, 100], [t[t.length - 1], 'a']); a.d([t[t.length - 1], 'b'], [xe, 340], [80, 340], [g, 'b']);
  t.slice(0, -1).forEach((b, k) => { a.d([xs[k], 100], [b, 'a']); a.d([b, 'b'], [xs[k], 340]); });
  return a.fertig();
}
const neu = (o) => beispiele.push({ sim: sim0, ...o });

// ---------------------------------------------------------------- Ohmsches Gesetz
// R = 240 Ω an U = 12 V: I = U/R = 12/240 = 0,05 A = 50 mA; P = U·I = 0,6 W
neu({ id: 'ohm', steckbrief: 'f2.ohm', titel: tx('Ohmsches Gesetz', 'Loi d’Ohm'),
  text: tx('Ein einzelner Widerstand liegt an der Quelle; der Strommesser misst I in Reihe, der Spannungsmesser U parallel. Es gilt I = U/R: doppelte Spannung, doppelter Strom.',
    'Une seule résistance est branchée sur la source ; l’ampèremètre mesure I en série, le voltmètre U en parallèle. On a I = U/R : tension double, courant double.'),
  frage: tx('Welcher Strom fließt, wenn die Quellenspannung auf 24 V erhöht wird?', 'Quel courant circule si la tension de la source passe à 24 V ?'),
  schaltung: reiheDC('Ohmsches Gesetz', 12, [['R', 'R1', { R: 240 }]]),
  soll: [{ name: 'P1', groesse: 'i', wert: 12 / 240 }, { name: 'P2', groesse: 'u', wert: 12 }, { name: 'R1', groesse: 'p', wert: 0.6 }] });

// ---------------------------------------------------------------- Kennlinie mit dem Schieber
// Poti 1 kΩ, x = 0,5: R_as = 500 Ω, R_sb = 500 Ω ∥ 10 kΩ = 476,19 Ω
// U_R = 12 · 476,19/976,19 = 5,854 V; I_R = 5,854 V / 10 kΩ = 0,5854 mA (U/I = 10 kΩ bei jeder Stellung)
{
  const a = aufbau('Kennlinie');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), q = a.b('Poti', 'R1', 220, 220, { R: 1000, x: 0.5 }, 90), p1 = a.b('AM', 'P1', 360, 180);
  const r2 = a.b('R', 'R2', 480, 260, { R: 10000 }, 90), p2 = a.b('VM', 'P2', 600, 260, {}, 90);
  a.d([g, 'a'], [80, 100], [220, 100], [q, 'a']); a.d([q, 's'], [260, 220], [260, 180], [p1, 'a']); a.d([p1, 'b'], [480, 180], [600, 180], [p2, 'a']); a.d([480, 180], [r2, 'a']);
  a.d([q, 'b'], [220, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [480, 340], [220, 340]); a.d([p2, 'b'], [600, 340], [480, 340]);
  neu({ id: 'ohm-kennlinie', steckbrief: 'f2.ohm', titel: tx('Kennlinie eines Widerstands aufnehmen', 'Relever la caractéristique d’une résistance'),
    text: tx('Mit dem Schleifer von R1 wird die Spannung an R2 zwischen 0 V und 12 V verstellt. Zu jeder Stellung liest man U und I ab; alle Messpunkte liegen auf einer Geraden durch den Ursprung.',
      'Le curseur de R1 règle la tension aux bornes de R2 entre 0 V et 12 V. Pour chaque position on relève U et I ; tous les points de mesure sont sur une droite passant par l’origine.'),
    frage: tx('Wie liest man den Widerstand aus der Steigung der Kennlinie ab?', 'Comment lit-on la résistance sur la pente de la caractéristique ?'),
    schaltung: a.fertig(), sim: sim0,
    soll: [{ name: 'P2', groesse: 'u', wert: 12 * 476.19 / 976.19 }, { name: 'P1', groesse: 'i', wert: 12 * 476.19 / 976.19 / 10000 }] });
}

// ---------------------------------------------------------------- Lampen in Reihe und parallel
// Lampe 12 V / 6 W: R = 24 Ω. Reihe an 12 V: I = 12/48 = 0,25 A; U je 6 V; P je 6·0,25 = 1,5 W (ein Viertel)
// Parallel an 12 V: je 0,5 A, je 6 W (volle Helligkeit), Gesamtstrom 1 A
{
  const a = aufbau('Lampen');
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 12 }), e1 = a.b('Lampe', 'E1', 220, 100, { Un: 12, Pn: 6 }), e2 = a.b('Lampe', 'E2', 340, 220, { Un: 12, Pn: 6 }, 90);
  a.d([g1, 'a'], [80, 100], [e1, 'a']); a.d([e1, 'b'], [340, 100], [e2, 'a']); a.d([e2, 'b'], [340, 340], [80, 340], [g1, 'b']);
  const g2 = a.b('UQ', 'G2', 480, 220, { U: 12 }), p1 = a.b('AM', 'P1', 580, 100), e3 = a.b('Lampe', 'E3', 700, 220, { Un: 12, Pn: 6 }, 90), e4 = a.b('Lampe', 'E4', 820, 220, { Un: 12, Pn: 6 }, 90);
  a.d([g2, 'a'], [480, 100], [p1, 'a']); a.d([p1, 'b'], [820, 100], [e4, 'a']); a.d([700, 100], [e3, 'a']); a.d([e4, 'b'], [820, 340], [480, 340], [g2, 'b']); a.d([e3, 'b'], [700, 340]);
  neu({ id: 'lampen-reihe-parallel', steckbrief: 'f2.reihenschaltung', titel: tx('Lampen in Reihe und parallel', 'Lampes en série et en parallèle'),
    text: tx('Links liegen zwei gleiche Lampen in Reihe, rechts parallel an derselben Quelle. In Reihe bekommt jede Lampe nur die halbe Spannung und leuchtet mit einem Viertel der Leistung, parallel leuchten beide voll.',
      'À gauche deux lampes identiques sont en série, à droite en parallèle sur la même source. En série chaque lampe ne reçoit que la moitié de la tension et brille avec un quart de la puissance, en parallèle les deux brillent pleinement.'),
    frage: tx('Was passiert mit der anderen Lampe, wenn in jeder Schaltung eine Lampe herausgedreht wird?', 'Que devient l’autre lampe si l’on dévisse une lampe dans chaque montage ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'E1', groesse: 'u', wert: 6 }, { name: 'E1', groesse: 'p', wert: 1.5 }, { name: 'E3', groesse: 'p', wert: 6 }, { name: 'P1', groesse: 'i', wert: 1 }] });
}

// ---------------------------------------------------------------- Ungleiche Lampen in Reihe
// E1 12 V / 3 W: R1 = 144/3 = 48 Ω; E2 12 V / 12 W: R2 = 144/12 = 12 Ω; an 24 V: I = 24/60 = 0,4 A
// U1 = 19,2 V (überlastet, P1 = 7,68 W > 3 W); U2 = 4,8 V (P2 = 1,92 W, glimmt nur)
neu({ id: 'lampen-ungleich', steckbrief: 'f2.reihenschaltung', titel: tx('Ungleiche Lampen in Reihe', 'Lampes différentes en série'),
  text: tx('Zwei 12-V-Lampen mit 3 W und 12 W liegen in Reihe an 24 V. Die schwache Lampe hat den größeren Widerstand, bekommt fast die ganze Spannung und wird überlastet, die starke glimmt kaum.',
    'Deux lampes 12 V de 3 W et 12 W sont en série sous 24 V. La lampe faible a la plus grande résistance, reçoit presque toute la tension et est surchargée, la lampe forte brille à peine.'),
  frage: tx('Warum darf man zwei 12-V-Lampen nur dann in Reihe an 24 V legen, wenn sie gleiche Leistung haben?', 'Pourquoi ne peut-on brancher deux lampes 12 V en série sur 24 V que si elles ont la même puissance ?'),
  schaltung: reiheDC('Ungleiche Lampen', 24, [['Lampe', 'E1', { Un: 12, Pn: 3 }], ['Lampe', 'E2', { Un: 12, Pn: 12 }]], { vm: false }),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.4 }, { name: 'E1', groesse: 'u', wert: 19.2 }, { name: 'E2', groesse: 'u', wert: 4.8 }, { name: 'E1', groesse: 'p', wert: 7.68 }] });

// ---------------------------------------------------------------- Reihe mit zwei Widerständen
// R = 470 + 330 = 800 Ω; I = 12/800 = 15 mA; U1 = 470·0,015 = 7,05 V; U2 = 330·0,015 = 4,95 V
neu({ id: 'reihe-2', steckbrief: 'f2.reihenschaltung', titel: tx('Reihenschaltung zweier Widerstände', 'Deux résistances en série'),
  text: tx('Zwei Widerstände in Reihe: Der Gesamtwiderstand ist die Summe, der Strom ist überall gleich. P2 misst die Teilspannung an R2.',
    'Deux résistances en série : la résistance totale est la somme, le courant est le même partout. P2 mesure la tension partielle aux bornes de R2.'),
  frage: tx('Welche Spannung liegt an R1, wenn man R1 und R2 vertauscht?', 'Quelle tension apparaît aux bornes de R1 si l’on permute R1 et R2 ?'),
  schaltung: reiheDC('Reihe 2', 12, [['R', 'R1', { R: 470 }], ['R', 'R2', { R: 330 }]]),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.015 }, { name: 'R1', groesse: 'u', wert: 7.05 }, { name: 'P2', groesse: 'u', wert: 4.95 }] });

// ---------------------------------------------------------------- Reihe mit vier Widerständen
// R = 100 + 200 + 300 + 400 = 1000 Ω; I = 24/1000 = 24 mA; U1 = 2,4 V; U2 = 4,8 V; U3 = 7,2 V; U4 = 9,6 V
neu({ id: 'reihe-4', steckbrief: 'f2.reihenschaltung', titel: tx('Reihenschaltung von vier Widerständen', 'Quatre résistances en série'),
  text: tx('Vier Widerstände teilen sich 24 V. Die Teilspannungen stehen im Verhältnis 1 : 2 : 3 : 4 wie die Widerstände und ergeben zusammen wieder 24 V.',
    'Quatre résistances se partagent 24 V. Les tensions partielles sont dans le rapport 1 : 2 : 3 : 4 comme les résistances et leur somme redonne 24 V.'),
  frage: tx('Welcher Widerstand wird am wärmsten?', 'Quelle résistance chauffe le plus ?'),
  schaltung: reiheDC('Reihe 4', 24, [['R', 'R1', { R: 100 }], ['R', 'R2', { R: 200 }], ['R', 'R3', { R: 300 }], ['R', 'R4', { R: 400 }]]),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.024 }, { name: 'R1', groesse: 'u', wert: 2.4 }, { name: 'R3', groesse: 'u', wert: 7.2 }, { name: 'P2', groesse: 'u', wert: 9.6 }] });

// ---------------------------------------------------------------- Parallel mit zwei Widerständen
// R = 60·40/100 = 24 Ω; I1 = 12/60 = 0,2 A; I2 = 12/40 = 0,3 A; I = 0,5 A = 12/24
neu({ id: 'parallel-2', steckbrief: 'f2.parallelschaltung', titel: tx('Parallelschaltung zweier Widerstände', 'Deux résistances en parallèle'),
  text: tx('Zwei Widerstände liegen an derselben Spannung. Der Gesamtwiderstand R1·R2/(R1 + R2) = 24 Ω ist kleiner als jeder einzelne.',
    'Deux résistances sont soumises à la même tension. La résistance équivalente R1·R2/(R1 + R2) = 24 Ω est plus petite que chacune d’elles.'),
  frage: tx('Wie groß ist der Gesamtwiderstand bei zwei gleichen Widerständen?', 'Que vaut la résistance équivalente de deux résistances égales ?'),
  schaltung: parallelDC('Parallel 2', 12, [['R', 'R1', { R: 60 }], ['R', 'R2', { R: 40 }]]),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.5 }, { name: 'R1', groesse: 'i', wert: 0.2 }, { name: 'R2', groesse: 'i', wert: 0.3 }] });

// ---------------------------------------------------------------- Stromteiler
// I = 30 mA in R1 = 100 Ω ∥ R2 = 200 Ω: I1 = I · R2/(R1 + R2) = 20 mA; I2 = 10 mA; U = 100 · 0,02 = 2 V
neu({ id: 'stromteiler', steckbrief: 'f2.stromteiler', titel: tx('Stromteiler', 'Diviseur de courant'),
  text: tx('Eine Stromquelle speist 30 mA in zwei parallele Widerstände. Der Strom teilt sich umgekehrt zu den Widerständen: Der kleinere Widerstand bekommt den größeren Anteil.',
    'Une source de courant injecte 30 mA dans deux résistances en parallèle. Le courant se partage en proportion inverse des résistances : la plus petite reçoit la plus grande part.'),
  frage: tx('Wie muss R2 gewählt werden, damit durch R1 genau 25 mA fließen?', 'Quelle valeur choisir pour R2 afin que 25 mA traversent R1 ?'),
  schaltung: parallelDC('Stromteiler', 0, [['R', 'R1', { R: 100 }], ['R', 'R2', { R: 200 }]], { quelle: 'IQ', qp: { I: 0.03 } }),
  soll: [{ name: 'R1', groesse: 'i', wert: 0.02 }, { name: 'R2', groesse: 'i', wert: 0.01 }, { name: 'R1', groesse: 'u', wert: 2 }] });

// ---------------------------------------------------------------- Vorwiderstand für eine Lampe
// Lampe 12 V / 6 W an 24 V: I_N = 6/12 = 0,5 A; R_V = (24 − 12)/0,5 = 24 Ω; P_V = 12 · 0,5 = 6 W
neu({ id: 'vorwiderstand-lampe', steckbrief: 'f2.vorwiderstand', titel: tx('Vorwiderstand für eine Lampe', 'Résistance série pour une lampe'),
  text: tx('Eine 12-V-Lampe soll an 24 V betrieben werden. Der Vorwiderstand R1 übernimmt die überschüssigen 12 V und setzt dabei genauso viel Leistung um wie die Lampe.',
    'Une lampe de 12 V doit fonctionner sous 24 V. La résistance série R1 prend les 12 V en trop et dissipe autant de puissance que la lampe.'),
  frage: tx('Wie groß muss der Vorwiderstand an 36 V sein?', 'Quelle doit être la résistance série sous 36 V ?'),
  schaltung: reiheDC('Vorwiderstand Lampe', 24, [['R', 'R1', { R: 24 }], ['Lampe', 'E1', { Un: 12, Pn: 6 }]]),
  soll: [{ name: 'P1', groesse: 'i', wert: 0.5 }, { name: 'P2', groesse: 'u', wert: 12 }, { name: 'R1', groesse: 'p', wert: 6 }] });

// ---------------------------------------------------------------- Vorwiderstand für eine LED (Ersatzschaltung)
// LED als Gegenspannung U_F = 2 V; I_F = 20 mA an 12 V: R_V = (12 − 2)/0,02 = 500 Ω; P_V = 10 V · 0,02 A = 0,2 W
{
  const a = aufbau('Vorwiderstand LED');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 500 }), g2 = a.b('UQ', 'G2', 440, 220, { U: 2 });
  const p2 = a.b('VM', 'P2', 560, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [r1, 'a']); a.d([r1, 'b'], [560, 100], [p2, 'a']); a.d([440, 100], [g2, 'a']);
  a.d([p2, 'b'], [560, 340], [80, 340], [g, 'b']); a.d([g2, 'b'], [440, 340]);
  neu({ id: 'vorwiderstand-led', steckbrief: 'f2.vorwiderstand', titel: tx('Vorwiderstand für eine LED', 'Résistance série pour une DEL'),
    text: tx('Die Leuchtdiode wird hier durch ihre Durchlassspannung von 2 V ersetzt (G2 nimmt Leistung auf). Der Vorwiderstand begrenzt den Strom auf 20 mA, ohne ihn würde die LED zerstört.',
      'La diode électroluminescente est remplacée ici par sa tension directe de 2 V (G2 absorbe de la puissance). La résistance série limite le courant à 20 mA, sans elle la DEL serait détruite.'),
    frage: tx('Welcher Vorwiderstand ist an 5 V nötig?', 'Quelle résistance série faut-il sous 5 V ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.02 }, { name: 'R1', groesse: 'u', wert: 10 }, { name: 'P2', groesse: 'u', wert: 2 }, { name: 'R1', groesse: 'p', wert: 0.2 }] });
}

// ---------------------------------------------------------------- Gemischt: zwei Parallelgruppen in Reihe
// R12 = 30 ∥ 60 = 20 Ω; R34 = 40 ∥ 40 = 20 Ω; R = 40 Ω; I = 12/40 = 0,3 A; U12 = U34 = 6 V
// I1 = 6/30 = 0,2 A; I2 = 0,1 A; I3 = I4 = 0,15 A
{
  const a = aufbau('Zwei Parallelgruppen');
  const g = a.b('UQ', 'G1', 80, 260, { U: 12 }), p1 = a.b('AM', 'P1', 180, 100);
  const r1 = a.b('R', 'R1', 340, 100, { R: 30 }), r2 = a.b('R', 'R2', 340, 200, { R: 60 }), r3 = a.b('R', 'R3', 540, 100, { R: 40 }), r4 = a.b('R', 'R4', 540, 200, { R: 40 });
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [r1, 'a']); a.d([260, 100], [260, 200], [r2, 'a']); a.d([r1, 'b'], [r3, 'a']); a.d([r2, 'b'], [440, 200], [440, 100]);
  a.d([r4, 'a'], [440, 200]); a.d([r3, 'b'], [620, 100], [620, 400], [80, 400], [g, 'b']); a.d([r4, 'b'], [620, 200]);
  neu({ id: 'gemischt-gruppen', steckbrief: 'f2.gemischt', titel: tx('Gemischte Schaltung: zwei Parallelgruppen in Reihe', 'Montage mixte : deux groupements parallèles en série'),
    text: tx('R1 ∥ R2 und R3 ∥ R4 bilden je eine Gruppe von 20 Ω, beide Gruppen liegen in Reihe. Jede Gruppe erhält darum die halbe Spannung.',
      'R1 ∥ R2 et R3 ∥ R4 forment chacun un groupement de 20 Ω, placés en série. Chaque groupement reçoit donc la moitié de la tension.'),
    frage: tx('Wie verteilen sich die Spannungen, wenn R4 entfernt wird?', 'Comment se répartissent les tensions si l’on retire R4 ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.3 }, { name: 'R1', groesse: 'i', wert: 0.2 }, { name: 'R2', groesse: 'i', wert: 0.1 }, { name: 'R4', groesse: 'u', wert: 6 }] });
}

// ---------------------------------------------------------------- Kettenleiter
// Von hinten: R3 + R4 = 200 Ω; ∥ R2 (200 Ω) = 100 Ω; + R1 (100 Ω) = 200 Ω; I = 24/200 = 0,12 A
// U_R2 = 24 − 100·0,12 = 12 V; I2 = 0,06 A; I3 = 0,06 A; U_R4 = 100 · 0,06 = 6 V
{
  const a = aufbau('Kettenleiter');
  const g = a.b('UQ', 'G1', 80, 220, { U: 24 }), p1 = a.b('AM', 'P1', 180, 100), r1 = a.b('R', 'R1', 300, 100, { R: 100 }), r2 = a.b('R', 'R2', 400, 220, { R: 200 }, 90);
  const r3 = a.b('R', 'R3', 500, 100, { R: 100 }), r4 = a.b('R', 'R4', 600, 220, { R: 100 }, 90), p2 = a.b('VM', 'P2', 720, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [r1, 'a']); a.d([r1, 'b'], [r3, 'a']); a.d([400, 100], [r2, 'a']); a.d([r3, 'b'], [720, 100], [p2, 'a']); a.d([600, 100], [r4, 'a']);
  a.d([p2, 'b'], [720, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [400, 340]); a.d([r4, 'b'], [600, 340]);
  neu({ id: 'kettenleiter', steckbrief: 'f2.gemischt', titel: tx('Kettenleiter (Leiterschaltung)', 'Réseau en échelle'),
    text: tx('Längs- und Querwiderstände wechseln sich ab. Man fasst vom Ende her zusammen; an jedem Querglied halbiert sich hier die Spannung.',
      'Résistances longitudinales et transversales alternent. On regroupe en partant de l’extrémité ; ici la tension est divisée par deux à chaque élément transversal.'),
    frage: tx('Welche Spannung erhält man am Ende, wenn man ein weiteres gleiches Glied anhängt?', 'Quelle tension obtient-on à la sortie si l’on ajoute un maillon identique ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.12 }, { name: 'R2', groesse: 'u', wert: 12 }, { name: 'R3', groesse: 'i', wert: 0.06 }, { name: 'P2', groesse: 'u', wert: 6 }] });
}

// ---------------------------------------------------------------- Brücke mit Querwiderstand
// R1 = 100, R2 = 200 (links), R3 = 200, R4 = 100 (rechts), R5 = 100 Ω in der Brücke, U = 12 V.
// Knoten A: (12 − φA)/100 = φA/200 + (φA − φB)/100 → 5φA − 2φB = 24
// Knoten B: (12 − φB)/200 + (φA − φB)/100 = φB/100 → 2φA − 5φB = −12
// φA = 48/7 = 6,857 V; φB = 36/7 = 5,143 V; I5 = 1,714 V/100 Ω = 17,14 mA; I = I1 + I3 = 51,43 + 34,29 = 85,71 mA (R = 140 Ω)
{
  const a = aufbau('Brücke mit Querwiderstand');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 160, 60);
  const r1 = a.b('R', 'R1', 280, 140, { R: 100 }, 90), r2 = a.b('R', 'R2', 280, 300, { R: 200 }, 90), r3 = a.b('R', 'R3', 480, 140, { R: 200 }, 90), r4 = a.b('R', 'R4', 480, 300, { R: 100 }, 90);
  const r5 = a.b('R', 'R5', 380, 220, { R: 100 });
  a.d([g, 'a'], [80, 60], [p1, 'a']); a.d([p1, 'b'], [480, 60], [r3, 'a']); a.d([280, 60], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([r3, 'b'], [r4, 'a']);
  a.d([280, 220], [r5, 'a']); a.d([r5, 'b'], [480, 220]); a.d([r4, 'b'], [480, 380], [80, 380], [g, 'b']); a.d([r2, 'b'], [280, 380]);
  neu({ id: 'bruecke-quer', steckbrief: 'f2.maschen', titel: tx('Brücke mit Querwiderstand', 'Pont avec résistance transversale'),
    text: tx('Die Brücke ist nicht abgeglichen, darum fließt ein Strom durch R5. Die Schaltung lässt sich nicht mehr in Reihen- und Parallelgruppen zerlegen, man rechnet mit Knotenpotentialen oder einer Dreieck-Stern-Umwandlung.',
      'Le pont n’est pas équilibré, un courant traverse donc R5. Le montage ne se décompose plus en groupements série et parallèle ; on calcule avec les potentiels de nœuds ou une transformation triangle-étoile.'),
    frage: tx('Wie groß wird I5, wenn R3 auf 50 Ω verkleinert wird?', 'Que devient I5 si R3 est réduite à 50 Ω ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'R5', groesse: 'i', wert: 12 / 700 }, { name: 'P1', groesse: 'i', wert: 0.6 / 7 }, { name: 'R2', groesse: 'u', wert: 48 / 7 }, { name: 'R4', groesse: 'u', wert: 36 / 7 }] });
}

// ---------------------------------------------------------------- Poti als Vorwiderstand und als Spannungsteiler
// Lampe 12 V / 6 W = 24 Ω, Poti 48 Ω bei x = 0,5.
// Vorwiderstand (Schleifer an b): R = 24 Ω in Reihe → I = 12/48 = 0,25 A, U_E1 = 6 V
// Spannungsteiler: 24 Ω oben, unten 24 Ω ∥ 24 Ω = 12 Ω → U_E2 = 12 · 12/36 = 4 V, I_E2 = 4/24 = 0,1667 A
{
  const a = aufbau('Poti Vorwiderstand Teiler');
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 12 }), q1 = a.b('Poti', 'R1', 240, 100, { R: 48, x: 0.5 }, 0, false), e1 = a.b('Lampe', 'E1', 380, 220, { Un: 12, Pn: 6 }, 90);
  a.d([g1, 'a'], [80, 100], [q1, 'a']); a.d([q1, 's'], [240, 40], [300, 40], [300, 100]); a.d([q1, 'b'], [380, 100], [e1, 'a']); a.d([e1, 'b'], [380, 340], [80, 340], [g1, 'b']);
  const g2 = a.b('UQ', 'G2', 520, 220, { U: 12 }), q2 = a.b('Poti', 'R2', 660, 220, { R: 48, x: 0.5 }, 90), e2 = a.b('Lampe', 'E2', 800, 260, { Un: 12, Pn: 6 }, 90);
  a.d([g2, 'a'], [520, 100], [660, 100], [q2, 'a']); a.d([q2, 's'], [700, 220], [800, 220], [e2, 'a']); a.d([q2, 'b'], [660, 340], [520, 340], [g2, 'b']); a.d([e2, 'b'], [800, 340], [660, 340]);
  neu({ id: 'poti-vorwiderstand-teiler', steckbrief: 'f2.spannungsteiler', titel: tx('Poti als Vorwiderstand und als Spannungsteiler', 'Potentiomètre en rhéostat et en diviseur'),
    text: tx('Links stellt R1 als veränderlicher Vorwiderstand die Lampe ein, rechts arbeitet R2 als Spannungsteiler. Nur der Spannungsteiler kann die Lampe ganz bis 0 V herunterregeln.',
      'À gauche R1 règle la lampe comme résistance série variable, à droite R2 travaille en diviseur de tension. Seul le diviseur peut descendre la tension de la lampe jusqu’à 0 V.'),
    frage: tx('Welche kleinste Lampenspannung erreicht man links, und welche rechts?', 'Quelle tension minimale de lampe obtient-on à gauche, et à droite ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'E1', groesse: 'u', wert: 6 }, { name: 'E1', groesse: 'i', wert: 0.25 }, { name: 'E2', groesse: 'u', wert: 4 }, { name: 'E2', groesse: 'i', wert: 1 / 6 }] });
}

// ---------------------------------------------------------------- Wheatstone-Messbrücke mit Poti
// R1 = 1 kΩ, R_x = 2,2 kΩ; Poti 10 kΩ: Abgleich R_as/R_sb = R1/R_x → x/(1 − x) = 1/2,2 → x = 0,3125
// U_Br = 0 V; U_Rx = 12 · 2,2/3,2 = 8,25 V; R_x = R1 · (1 − x)/x = 2,2 kΩ
{
  const a = aufbau('Messbrücke');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), r1 = a.b('R', 'R1', 240, 140, { R: 1000 }, 90), rx = a.b('R', 'R2', 240, 300, { R: 2200 }, 90);
  const q = a.b('Poti', 'R3', 480, 220, { R: 10000, x: 0.3125 }, 270, true), p1 = a.b('VM', 'P1', 360, 220);
  a.d([g, 'a'], [80, 60], [480, 60], [480, 180], [q, 'a']); a.d([240, 60], [r1, 'a']); a.d([r1, 'b'], [rx, 'a']); a.d([240, 220], [p1, 'a']); a.d([p1, 'b'], [q, 's']);
  a.d([q, 'b'], [480, 380], [80, 380], [g, 'b']); a.d([rx, 'b'], [240, 380]);
  neu({ id: 'messbruecke', steckbrief: 'f2.bruecke', titel: tx('Wheatstone-Messbrücke mit Poti', 'Pont de Wheatstone à potentiomètre'),
    text: tx('Der unbekannte Widerstand R2 wird mit dem Schleifer von R3 abgeglichen, bis P1 null anzeigt. Aus der Schleiferstellung folgt R2 = R1 · (1 − x)/x, unabhängig von der Quellenspannung.',
      'La résistance inconnue R2 est équilibrée avec le curseur de R3 jusqu’à ce que P1 indique zéro. La position du curseur donne R2 = R1 · (1 − x)/x, indépendamment de la tension de la source.'),
    frage: tx('Bei welcher Schleiferstellung ist die Brücke für R2 = 4,7 kΩ abgeglichen?', 'Pour quelle position du curseur le pont est-il équilibré avec R2 = 4,7 kΩ ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'u', wert: 0, abs: 1e-3 }, { name: 'R2', groesse: 'u', wert: 8.25 }, { name: 'R1', groesse: 'i', wert: 12 / 3200 }] });
}

// ---------------------------------------------------------------- Temperaturfühler in der Brücke
// R1 = R2 = R3 = 1 kΩ, Fühler R4 = 1,2 kΩ (erwärmt; bei 1 kΩ abgeglichen)
// φ_links = 12 · 1/2 = 6 V; φ_rechts = 12 · 1,2/2,2 = 6,545 V → U_P1 = φ_links − φ_rechts = −0,545 V
{
  const a = aufbau('Fühlerbrücke');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 });
  const r1 = a.b('R', 'R1', 240, 140, { R: 1000 }, 90), r2 = a.b('R', 'R2', 240, 280, { R: 1000 }, 90), r3 = a.b('R', 'R3', 440, 140, { R: 1000 }, 90), r4 = a.b('R', 'R4', 440, 280, { R: 1200 }, 90), p1 = a.b('VM', 'P1', 340, 220);
  a.d([g, 'a'], [80, 60], [440, 60], [r3, 'a']); a.d([240, 60], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([r3, 'b'], [r4, 'a']);
  a.d([240, 220], [p1, 'a']); a.d([p1, 'b'], [440, 220]); a.d([r4, 'b'], [440, 360], [80, 360], [g, 'b']); a.d([r2, 'b'], [240, 360]);
  neu({ id: 'bruecke-fuehler', steckbrief: 'f2.bruecke', titel: tx('Temperaturfühler in der Brücke', 'Sonde de température dans un pont'),
    text: tx('R4 steht für einen Temperaturfühler, dessen Widerstand mit der Temperatur steigt. Bei 1 kΩ ist die Brücke abgeglichen; jede Erwärmung erzeugt eine Brückenspannung, die man auswerten kann.',
      'R4 représente une sonde de température dont la résistance augmente avec la température. À 1 kΩ le pont est équilibré ; tout échauffement crée une tension de pont exploitable.'),
    frage: tx('Welches Vorzeichen hat die Brückenspannung, wenn der Fühler abkühlt?', 'Quel signe prend la tension de pont si la sonde se refroidit ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'u', wert: 6 - 12 * 1.2 / 2.2 }, { name: 'R4', groesse: 'u', wert: 12 * 1.2 / 2.2 }, { name: 'R2', groesse: 'u', wert: 6 }] });
}

// ---------------------------------------------------------------- Leitungswiderstand und Spannungsfall
// Hin- und Rückleiter je R_L = 0,5 Ω, Verbraucher 11 Ω, U = 24 V: I = 24/12 = 2 A
// ΔU = 2 · 0,5 · 2 = 2 V; U_V = 22 V; Leitungsverlust P = 2² · 1 Ω = 4 W
{
  const a = aufbau('Leitung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 24 }), p1 = a.b('AM', 'P1', 180, 100), rl1 = a.b('R', 'R1', 340, 100, { R: 0.5 }), rl2 = a.b('R', 'R2', 340, 340, { R: 0.5 });
  const r3 = a.b('R', 'R3', 500, 220, { R: 11 }, 90), p2 = a.b('VM', 'P2', 620, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [rl1, 'a']); a.d([rl1, 'b'], [620, 100], [p2, 'a']); a.d([500, 100], [r3, 'a']);
  a.d([p2, 'b'], [620, 340], [rl2, 'b']); a.d([r3, 'b'], [500, 340]); a.d([rl2, 'a'], [80, 340], [g, 'b']);
  neu({ id: 'leitung', steckbrief: 'f2.leitung', titel: tx('Spannungsfall auf der Leitung', 'Chute de tension en ligne'),
    text: tx('R1 und R2 stehen für Hin- und Rückleiter einer langen Leitung. Am Verbraucher kommen nur 22 V an, auf der Leitung gehen 2 V und 4 W verloren.',
      'R1 et R2 représentent les conducteurs aller et retour d’une longue ligne. Le récepteur ne reçoit que 22 V, la ligne perd 2 V et 4 W.'),
    frage: tx('Wie ändert sich der Spannungsfall, wenn der Leiterquerschnitt verdoppelt wird?', 'Comment varie la chute de tension si la section du conducteur est doublée ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 2 }, { name: 'P2', groesse: 'u', wert: 22 }, { name: 'R1', groesse: 'u', wert: 1 }, { name: 'R2', groesse: 'p', wert: 2 }] });
}

// ---------------------------------------------------------------- Batterien in Reihe
// 3 Zellen 1,5 V, R_i je 0,2 Ω: U0 = 4,5 V, R_i = 0,6 Ω; Last 8,4 Ω: I = 4,5/9 = 0,5 A; U_K = 8,4 · 0,5 = 4,2 V
{
  const a = aufbau('Batterien in Reihe');
  const g1 = a.b('UQ', 'G1', 80, 120, { U: 1.5, Ri: 0.2 }), g2 = a.b('UQ', 'G2', 80, 240, { U: 1.5, Ri: 0.2 }), g3 = a.b('UQ', 'G3', 80, 360, { U: 1.5, Ri: 0.2 });
  const p1 = a.b('AM', 'P1', 200, 40), r1 = a.b('R', 'R1', 340, 240, { R: 8.4 }, 90), p2 = a.b('VM', 'P2', 460, 240, {}, 90);
  a.d([g1, 'a'], [80, 40], [p1, 'a']); a.d([p1, 'b'], [460, 40], [460, 200], [p2, 'a']); a.d([340, 40], [r1, 'a']); a.d([g1, 'b'], [g2, 'a']); a.d([g2, 'b'], [g3, 'a']);
  a.d([g3, 'b'], [80, 440], [460, 440], [460, 280], [p2, 'b']); a.d([r1, 'b'], [340, 440]);
  neu({ id: 'batterien-reihe', steckbrief: 'f2.quellen', titel: tx('Batterien in Reihe', 'Piles en série'),
    text: tx('Drei Zellen in Reihe addieren ihre Spannungen und ihre Innenwiderstände. Unter Last sinkt die Klemmenspannung von 4,5 V auf 4,2 V.',
      'Trois éléments en série additionnent leurs tensions et leurs résistances internes. En charge, la tension aux bornes baisse de 4,5 V à 4,2 V.'),
    frage: tx('Was passiert, wenn eine Zelle verkehrt herum eingelegt wird?', 'Que se passe-t-il si un élément est inséré à l’envers ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.5 }, { name: 'P2', groesse: 'u', wert: 4.2 }, { name: 'R1', groesse: 'p', wert: 2.1 }] });
}

// ---------------------------------------------------------------- Batterien parallel
// 2 Zellen 1,5 V, R_i je 0,2 Ω parallel: U0 = 1,5 V, R_i = 0,1 Ω; Last 1,4 Ω: I = 1,5/1,5 = 1 A; je Zelle 0,5 A; U_K = 1,4 V
{
  const a = aufbau('Batterien parallel');
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 1.5, Ri: 0.2 }), g2 = a.b('UQ', 'G2', 200, 220, { U: 1.5, Ri: 0.2 }), p1 = a.b('AM', 'P1', 300, 100);
  const r1 = a.b('R', 'R1', 440, 220, { R: 1.4 }, 90), p2 = a.b('VM', 'P2', 560, 220, {}, 90);
  a.d([g1, 'a'], [80, 100], [p1, 'a']); a.d([200, 100], [g2, 'a']); a.d([p1, 'b'], [560, 100], [p2, 'a']); a.d([440, 100], [r1, 'a']);
  a.d([p2, 'b'], [560, 340], [80, 340], [g1, 'b']); a.d([g2, 'b'], [200, 340]); a.d([r1, 'b'], [440, 340]);
  neu({ id: 'batterien-parallel', steckbrief: 'f2.quellen', titel: tx('Batterien parallel', 'Piles en parallèle'),
    text: tx('Zwei gleiche Zellen parallel behalten ihre Spannung von 1,5 V, teilen sich aber den Laststrom. Der Innenwiderstand halbiert sich, die Klemmenspannung bleibt unter Last höher.',
      'Deux éléments identiques en parallèle gardent leur tension de 1,5 V mais se partagent le courant de charge. La résistance interne est divisée par deux, la tension aux bornes reste plus élevée en charge.'),
    frage: tx('Warum soll man keine Zellen mit unterschiedlicher Spannung parallel schalten?', 'Pourquoi ne faut-il pas mettre en parallèle des éléments de tensions différentes ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 1 }, { name: 'P2', groesse: 'u', wert: 1.4 }, { name: 'G1', groesse: 'u', wert: 1.4 }] });
}

// ---------------------------------------------------------------- Kurzschluss an einer realen Quelle
// U0 = 12 V, R_i = 0,5 Ω: Kurzschlussstrom I_K = U0/R_i = 24 A; Klemmenspannung 0 V; ohne S1: Last 5,5 Ω → I = 12/6 = 2 A
// (Der geschlossene Taster hat etwa 1 mΩ, darum bleiben rund 24 mV an den Klemmen – Toleranz entsprechend.)
{
  const a = aufbau('Kurzschluss');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12, Ri: 0.5 }), p1 = a.b('AM', 'P1', 180, 100), r1 = a.b('R', 'R1', 320, 220, { R: 5.5 }, 90);
  const s1 = a.b('TasterS', 'S1', 440, 220, {}, 90), p2 = a.b('VM', 'P2', 560, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [560, 100], [p2, 'a']); a.d([320, 100], [r1, 'a']); a.d([440, 100], [s1, 'a']);
  a.d([p2, 'b'], [560, 340], [80, 340], [g, 'b']); a.d([r1, 'b'], [320, 340]); a.d([s1, 'b'], [440, 340]);
  neu({ id: 'kurzschluss', steckbrief: 'f2.innenwiderstand', titel: tx('Kurzschluss an einer realen Quelle', 'Court-circuit d’une source réelle'),
    text: tx('Solange S1 offen ist, fließen 2 A durch R1. Beim Drücken von S1 wird die Quelle kurzgeschlossen: Nur der Innenwiderstand begrenzt den Strom auf 24 A, die Klemmenspannung bricht auf 0 V zusammen.',
      'Tant que S1 est ouvert, 2 A traversent R1. En appuyant sur S1 la source est court-circuitée : seule la résistance interne limite le courant à 24 A et la tension aux bornes tombe à 0 V.'),
    frage: tx('Wie bestimmt man R_i aus Leerlaufspannung und Kurzschlussstrom?', 'Comment déterminer R_i à partir de la tension à vide et du courant de court-circuit ?'),
    schaltung: a.fertig(), ablauf: [{ t: 0.05, name: 'S1', aktion: 'druck' }], dauer: 0.1,
    soll: [{ name: 'P1', groesse: 'i', wert: 24 }, { name: 'P2', groesse: 'u', wert: 0, abs: 0.05 }, { name: 'R1', groesse: 'i', wert: 0, abs: 0.01 }] });
}

// ---------------------------------------------------------------- Leistungsanpassung mit dem Schieber
// U0 = 12 V, R_i = 4 Ω; Poti 8 Ω als veränderlicher Widerstand, x = 0,5 → R_L = 4 Ω
// I = 12/8 = 1,5 A; U_L = 6 V; P_L = 9 W = U0²/(4·R_i) (Höchstwert); η = 50 %
{
  const a = aufbau('Leistungsanpassung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12, Ri: 4 }), p1 = a.b('AM', 'P1', 180, 100), q = a.b('Poti', 'R1', 320, 220, { R: 8, x: 0.5 }, 90), p2 = a.b('VM', 'P2', 480, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [480, 100], [p2, 'a']); a.d([320, 100], [q, 'a']); a.d([q, 's'], [380, 220], [380, 340]);
  a.d([p2, 'b'], [480, 340], [80, 340], [g, 'b']); a.d([q, 'b'], [320, 340]);
  neu({ id: 'leistungsanpassung', steckbrief: 'f2.innenwiderstand', titel: tx('Leistungsanpassung mit dem Schieber', 'Adaptation de puissance au curseur'),
    text: tx('R1 ist als veränderlicher Lastwiderstand geschaltet, der Schleifer überbrückt den unteren Teil. Verstellt man ihn, wird die Lastleistung U·I genau bei R_L = R_i = 4 Ω am größten.',
      'R1 est branchée en résistance de charge variable, le curseur court-circuite la partie inférieure. En le déplaçant, la puissance U·I de la charge est maximale exactement pour R_L = R_i = 4 Ω.'),
    frage: tx('Welchen Wirkungsgrad hat die Schaltung bei Leistungsanpassung?', 'Quel rendement le montage a-t-il en adaptation de puissance ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 1.5 }, { name: 'P2', groesse: 'u', wert: 6 }, { name: 'R1', groesse: 'p', wert: 9 }] });
}

// ---------------------------------------------------------------- Wirkungsgrad
// U0 = 12 V, R_i = 1 Ω, R_L = 5 Ω: I = 12/6 = 2 A; P_L = 2²·5 = 20 W; P_ges = 12·2 = 24 W; η = 20/24 = 83,3 %
neu({ id: 'wirkungsgrad', steckbrief: 'f2.wirkungsgrad', titel: tx('Wirkungsgrad einer Quelle', 'Rendement d’une source'),
  text: tx('Die Quelle erzeugt 24 W, davon kommen 20 W im Verbraucher an, 4 W werden im Innenwiderstand zu Wärme. Der Wirkungsgrad η = P_ab/P_zu beträgt 83 %.',
    'La source produit 24 W, dont 20 W arrivent au récepteur ; 4 W sont transformés en chaleur dans la résistance interne. Le rendement η = P_utile/P_absorbée vaut 83 %.'),
  frage: tx('Wie ändert sich der Wirkungsgrad, wenn R1 auf 11 Ω erhöht wird?', 'Comment varie le rendement si R1 passe à 11 Ω ?'),
  schaltung: reiheDC('Wirkungsgrad', 12, [['R', 'R1', { R: 5 }]], { Ri: 1 }),
  soll: [{ name: 'P1', groesse: 'i', wert: 2 }, { name: 'P2', groesse: 'u', wert: 10 }, { name: 'R1', groesse: 'p', wert: 20 }] });

// ---------------------------------------------------------------- Messbereichserweiterung Spannungsmesser
// Messwerk: R_M = 1 kΩ, Vollausschlag 1 mA (1 V). Für 10 V: R_V = 10 V/1 mA − 1 kΩ = 9 kΩ
// An 10 V: I = 10/10 000 = 1 mA (Vollausschlag); U_M = 1 V; U_RV = 9 V
{
  const a = aufbau('Vorwiderstand Messwerk');
  const g = a.b('UQ', 'G1', 80, 220, { U: 10 }), rv = a.b('R', 'R1', 220, 100, { R: 9000 }), p1 = a.b('AM', 'P1', 360, 100), rm = a.b('R', 'R2', 480, 220, { R: 1000 }, 90);
  a.d([g, 'a'], [80, 100], [rv, 'a']); a.d([rv, 'b'], [p1, 'a']); a.d([p1, 'b'], [480, 100], [rm, 'a']); a.d([rm, 'b'], [480, 340], [80, 340], [g, 'b']);
  neu({ id: 'messbereich-spannung', steckbrief: 'f2.messbereich', titel: tx('Messbereich eines Spannungsmessers erweitern', 'Extension du calibre d’un voltmètre'),
    text: tx('P1 mit R2 bildet ein Messwerk mit 1 kΩ Innenwiderstand und 1 mA Vollausschlag, also 1 V Messbereich. Der Vorwiderstand R1 = 9 kΩ übernimmt 9 V, so wird der Messbereich auf 10 V erweitert.',
      'P1 avec R2 forme un galvanomètre de résistance interne 1 kΩ et de déviation totale 1 mA, soit un calibre de 1 V. La résistance additionnelle R1 = 9 kΩ prend 9 V et porte le calibre à 10 V.'),
    frage: tx('Welcher Vorwiderstand ergibt einen Messbereich von 100 V?', 'Quelle résistance additionnelle donne un calibre de 100 V ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.001 }, { name: 'R2', groesse: 'u', wert: 1 }, { name: 'R1', groesse: 'u', wert: 9 }] });
}

// ---------------------------------------------------------------- Messbereichserweiterung Strommesser (Shunt)
// Messwerk: R_M = 100 Ω, 1 mA (0,1 V). Für 100 mA: R_N = 0,1 V/99 mA = 1,0101 Ω
// Quelle 100 mA: I_M = 1 mA; I_N = 99 mA; U = 0,1 V
{
  const a = aufbau('Nebenwiderstand');
  const g = a.b('IQ', 'G1', 80, 220, { I: 0.1 }), p1 = a.b('AM', 'P1', 320, 160, {}, 90), rm = a.b('R', 'R1', 320, 280, { R: 100 }, 90), rn = a.b('R', 'R2', 460, 220, { R: 0.1 / 0.099 }, 90);
  a.d([g, 'a'], [80, 100], [460, 100], [rn, 'a']); a.d([320, 100], [p1, 'a']); a.d([p1, 'b'], [rm, 'a']); a.d([rn, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([rm, 'b'], [320, 340]);
  neu({ id: 'messbereich-strom', steckbrief: 'f2.messbereich', titel: tx('Messbereich eines Strommessers erweitern (Shunt)', 'Extension du calibre d’un ampèremètre (shunt)'),
    text: tx('Das Messwerk (P1 mit R1) verträgt nur 1 mA. Der Nebenwiderstand R2 liegt parallel und übernimmt 99 mA, so zeigt der Vollausschlag nun 100 mA an.',
      'Le galvanomètre (P1 avec R1) ne supporte que 1 mA. Le shunt R2 en parallèle prend 99 mA, la déviation totale correspond maintenant à 100 mA.'),
    frage: tx('Wie groß muss der Nebenwiderstand für einen Messbereich von 1 A sein?', 'Quelle doit être la valeur du shunt pour un calibre de 1 A ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.001 }, { name: 'R2', groesse: 'i', wert: 0.099 }, { name: 'R2', groesse: 'u', wert: 0.1 }] });
}

// ---------------------------------------------------------------- Strom- und spannungsrichtige Messung
// R_x = 1 kΩ an 10 V; Strommesser R_iA = 10 Ω (R1/R4), Spannungsmesser R_iV = 10 kΩ (R3/R6)
// stromrichtig (links): Spannungsmesser über R_iA + R_x → U = 10 V; I = 10/1010 = 9,901 mA; U/I = 1010 Ω (+1 %)
// spannungsrichtig (rechts): R_x ∥ R_iV = 909,09 Ω; I = 10/919,09 = 10,880 mA; U = 9,891 V; U/I = 909,1 Ω (−9 %)
{
  const a = aufbau('Messschaltungen');
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 10 }), p1 = a.b('AM', 'P1', 180, 100), r1 = a.b('R', 'R1', 300, 100, { R: 10 }), r2 = a.b('R', 'R2', 420, 220, { R: 1000 }, 90);
  const r3 = a.b('R', 'R3', 160, 220, { R: 10000 }, 90), p2 = a.b('VM', 'P2', 240, 220, {}, 90);
  a.d([g1, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [r1, 'a']); a.d([r1, 'b'], [420, 100], [r2, 'a']); a.d([r2, 'b'], [420, 340], [80, 340], [g1, 'b']);
  a.d([120, 100], [120, 160], [160, 160], [r3, 'a']); a.d([160, 160], [240, 160], [p2, 'a']); a.d([r3, 'b'], [160, 280], [240, 280], [p2, 'b']); a.d([160, 280], [160, 340]);
  const g2 = a.b('UQ', 'G2', 520, 220, { U: 10 }), p3 = a.b('AM', 'P3', 620, 100), r4 = a.b('R', 'R4', 740, 100, { R: 10 }), r5 = a.b('R', 'R5', 860, 220, { R: 1000 }, 90);
  const r6 = a.b('R', 'R6', 960, 220, { R: 10000 }, 90), p4 = a.b('VM', 'P4', 1060, 220, {}, 90);
  a.d([g2, 'a'], [520, 100], [p3, 'a']); a.d([p3, 'b'], [r4, 'a']); a.d([r4, 'b'], [1060, 100], [p4, 'a']); a.d([860, 100], [r5, 'a']); a.d([960, 100], [r6, 'a']);
  a.d([p4, 'b'], [1060, 340], [520, 340], [g2, 'b']); a.d([r5, 'b'], [860, 340]); a.d([r6, 'b'], [960, 340]);
  neu({ id: 'messfehler', steckbrief: 'f2.messfehler', titel: tx('Strom- und spannungsrichtige Messung', 'Montage amont et montage aval'),
    text: tx('R1/R4 sind die Innenwiderstände der Strommesser, R3/R6 die der Spannungsmesser. Links (stromrichtig) misst P2 die Spannung am Strommesser mit, rechts (spannungsrichtig) misst P3 den Strom durch den Spannungsmesser mit; beide Rechnungen U/I weichen vom wahren Wert 1 kΩ ab.',
      'R1/R4 sont les résistances internes des ampèremètres, R3/R6 celles des voltmètres. À gauche (montage amont) P2 mesure aussi la tension de l’ampèremètre, à droite (montage aval) P3 mesure aussi le courant du voltmètre ; les deux calculs U/I s’écartent de la valeur vraie 1 kΩ.'),
    frage: tx('Welche Schaltung wählt man für sehr kleine, welche für sehr große Widerstände?', 'Quel montage choisit-on pour de très petites, lequel pour de très grandes résistances ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 10 / 1010 }, { name: 'P2', groesse: 'u', wert: 10 }, { name: 'P3', groesse: 'i', wert: 10 / (10 + 10000 / 11) }, { name: 'P4', groesse: 'u', wert: 10 * (10000 / 11) / (10 + 10000 / 11) }] });
}

// ---------------------------------------------------------------- Ersatzspannungsquelle
// Original: Teiler R1 = R2 = 1 kΩ an 12 V. Leerlauf U_0 = 6 V; Kurzschluss I_K = 12 V/1 kΩ = 12 mA; R_i = U_0/I_K = 500 Ω
// Last R3 = 1,5 kΩ: U_L = 6 · 1500/2000 = 4,5 V; I_L = 3 mA – rechts die Ersatzquelle (6 V, 500 Ω) mit derselben Last
{
  const a = aufbau('Ersatzspannungsquelle');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), r1 = a.b('R', 'R1', 220, 100, { R: 1000 }), r2 = a.b('R', 'R2', 340, 220, { R: 1000 }, 90), r3 = a.b('R', 'R3', 460, 220, { R: 1500 }, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [460, 100], [r3, 'a']); a.d([340, 100], [r2, 'a']); a.d([r3, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [340, 340]);
  const g2 = a.b('UQ', 'G2', 600, 220, { U: 6, Ri: 500 }), r4 = a.b('R', 'R4', 740, 220, { R: 1500 }, 90);
  a.d([g2, 'a'], [600, 100], [740, 100], [r4, 'a']); a.d([r4, 'b'], [740, 340], [600, 340], [g2, 'b']);
  neu({ id: 'ersatzquelle', steckbrief: 'f2.ersatzquelle', titel: tx('Ersatzspannungsquelle', 'Générateur de Thévenin équivalent'),
    text: tx('Links speist ein Spannungsteiler die Last R3, rechts eine Ersatzquelle mit U_0 = 6 V und R_i = 500 Ω die gleiche Last R4. Beide Lasten erhalten dieselbe Spannung und denselben Strom.',
      'À gauche un diviseur de tension alimente la charge R3, à droite un générateur équivalent avec U_0 = 6 V et R_i = 500 Ω alimente la même charge R4. Les deux charges reçoivent la même tension et le même courant.'),
    frage: tx('Wie bestimmt man U_0 und R_i aus einer Leerlauf- und einer Kurzschlussmessung?', 'Comment déterminer U_0 et R_i par une mesure à vide et une mesure en court-circuit ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'R3', groesse: 'u', wert: 4.5 }, { name: 'R4', groesse: 'u', wert: 4.5 }, { name: 'R3', groesse: 'i', wert: 0.003 }, { name: 'R4', groesse: 'i', wert: 0.003 }] });
}

// ---------------------------------------------------------------- Überlagerungssatz
// Netz wie „Netzwerk mit zwei Quellen“: R1 = 10, R2 = 20, R3 = 30 Ω; G1 = 12 V, G2 = 6 V.
// nur G1 (G2 durch Draht ersetzt): R = 10 + 20 ∥ 30 = 22 Ω; I1' = 0,5455 A; U3' = 12 · 12/22 = 6,545 V; I3' = 0,2182 A
// nur G2: R = 20 + 10 ∥ 30 = 27,5 Ω; U3'' = 6 · 7,5/27,5 = 1,636 V; I3'' = 0,05455 A
// beide: I3 = 0,2182 + 0,0545 = 0,2727 A (wie im Netzwerk-Beispiel)
{
  const a = aufbau('Überlagerung');
  let nr = 0;
  const teil = (x0, mit1, mit2, n) => {
    const r1 = a.b('R', 'R' + (n + 1), x0 + 120, 100, { R: 10 }), r3 = a.b('R', 'R' + (n + 3), x0 + 200, 220, { R: 30 }, 90), r2 = a.b('R', 'R' + (n + 2), x0 + 280, 100, { R: 20 }), xr = x0 + 360;
    if (mit1) { const g = a.b('UQ', 'G' + ++nr, x0, 220, { U: 12 }); a.d([g, 'a'], [x0, 100]); a.d([g, 'b'], [x0, 340]); } else a.d([x0, 100], [x0, 340]);
    if (mit2) { const g = a.b('UQ', 'G' + ++nr, xr, 220, { U: 6 }); a.d([g, 'a'], [xr, 100]); a.d([g, 'b'], [xr, 340]); } else a.d([xr, 100], [xr, 340]);
    a.d([x0, 100], [r1, 'a']); a.d([r1, 'b'], [r2, 'a']); a.d([r2, 'b'], [xr, 100]); a.d([x0 + 200, 100], [r3, 'a']); a.d([r3, 'b'], [x0 + 200, 340]); a.d([x0, 340], [xr, 340]);
  };
  teil(80, true, false, 0); teil(520, false, true, 3); teil(960, true, true, 6);
  neu({ id: 'ueberlagerung', steckbrief: 'f2.ueberlagerung', titel: tx('Überlagerungssatz', 'Théorème de superposition'),
    text: tx('Dreimal dasselbe Netz: links wirkt nur G1, in der Mitte nur G2 (die andere Quelle ist durch einen Draht ersetzt), rechts beide. Die Ströme durch R3, R6 und R9 zeigen: Die Einzelwirkungen addieren sich.',
      'Trois fois le même réseau : à gauche seule G1 agit, au milieu seule G2 (l’autre source est remplacée par un fil), à droite les deux. Les courants dans R3, R6 et R9 montrent que les effets individuels s’additionnent.'),
    frage: tx('Warum gilt der Überlagerungssatz nicht für die Leistung?', 'Pourquoi le théorème de superposition ne s’applique-t-il pas à la puissance ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'R3', groesse: 'i', wert: 12 * 12 / 22 / 30 }, { name: 'R6', groesse: 'i', wert: 6 * 7.5 / 27.5 / 30 }, { name: 'R9', groesse: 'i', wert: 12 * 12 / 22 / 30 + 6 * 7.5 / 27.5 / 30 }, { name: 'R1', groesse: 'i', wert: 12 / 22 }] });
}

// ---------------------------------------------------------------- Netzwerk mit drei Maschen
// G1 = 12 V links, G2 = 6 V rechts; Längs R1 = R3 = R5 = 10 Ω, Quer R2 = R4 = 20 Ω
// Knoten A: (12 − φA)/10 = φA/20 + (φA − φB)/10 → 5φA − 2φB = 24; Knoten B: (φA − φB)/10 = φB/20 + (φB − 6)/10 → 2φA − 5φB = −12
// φA = 48/7 = 6,857 V; φB = 36/7 = 5,143 V; I1 = 0,5143 A; I2 = 0,3429 A; I3 = 0,1714 A; I4 = 0,2571 A; I5 = (φB − 6)/10 = −0,0857 A (G2 gibt ab)
{
  const a = aufbau('Drei Maschen');
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 12 }), r1 = a.b('R', 'R1', 200, 100, { R: 10 }), r2 = a.b('R', 'R2', 300, 220, { R: 20 }, 90), r3 = a.b('R', 'R3', 400, 100, { R: 10 });
  const r4 = a.b('R', 'R4', 500, 220, { R: 20 }, 90), r5 = a.b('R', 'R5', 600, 100, { R: 10 }), g2 = a.b('UQ', 'G2', 720, 220, { U: 6 });
  a.d([g1, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [r3, 'a']); a.d([300, 100], [r2, 'a']); a.d([r3, 'b'], [r5, 'a']); a.d([500, 100], [r4, 'a']); a.d([r5, 'b'], [720, 100], [g2, 'a']);
  a.d([g2, 'b'], [720, 340], [80, 340], [g1, 'b']); a.d([r2, 'b'], [300, 340]); a.d([r4, 'b'], [500, 340]);
  neu({ id: 'drei-maschen', steckbrief: 'f2.maschen', titel: tx('Netzwerk mit drei Maschen', 'Réseau à trois mailles'),
    text: tx('Zwei Quellen und fünf Widerstände bilden drei Maschen. Mit zwei Knotengleichungen für die Potentiale φA und φB sind alle fünf Ströme bestimmt; durch R5 fließt der Strom hier von G2 weg.',
      'Deux sources et cinq résistances forment trois mailles. Deux équations aux nœuds pour les potentiels φA et φB donnent les cinq courants ; ici le courant dans R5 sort de G2.'),
    frage: tx('Bei welcher Spannung von G2 wird der Strom durch R5 null?', 'Pour quelle tension de G2 le courant dans R5 s’annule-t-il ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'R1', groesse: 'i', wert: 3.6 / 7 }, { name: 'R2', groesse: 'u', wert: 48 / 7 }, { name: 'R4', groesse: 'u', wert: 36 / 7 }, { name: 'R3', groesse: 'i', wert: 1.2 / 7 }, { name: 'R5', groesse: 'i', wert: -0.6 / 7 }] });
}

// ---------------------------------------------------------------- Dreieck-Stern-Umwandlung (ungleiche Widerstände)
// Dreieck R_AB = 20 Ω (R3), R_AC = 50 Ω (R1), R_CB = 30 Ω (R2); Summe 100 Ω
// Stern: R_A = 20·50/100 = 10 Ω (R4), R_B = 20·30/100 = 6 Ω (R6), R_C = 50·30/100 = 15 Ω (R5); Last 10 Ω zwischen C und B
// R_ges = 10 + 6 ∥ (15 + 10) = 10 + 4,839 = 14,839 Ω; I = 12/14,839 = 0,8087 A; I_L = 0,8087 · 6/31 = 0,1565 A
{
  const a = aufbau('Dreieck-Stern');
  const g1 = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 160, 100);
  const r3 = a.b('R', 'R3', 240, 220, { R: 20 }, 90), r1 = a.b('R', 'R1', 360, 160, { R: 50 }, 90), r2 = a.b('R', 'R2', 360, 280, { R: 30 }, 90), rl1 = a.b('R', 'R7', 480, 280, { R: 10 }, 90);
  a.d([g1, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [360, 100], [r1, 'a']); a.d([240, 100], [r3, 'a']); a.d([r1, 'b'], [r2, 'a']);
  a.d([360, 220], [480, 220], [rl1, 'a']); a.d([rl1, 'b'], [480, 340], [80, 340], [g1, 'b']); a.d([r3, 'b'], [240, 340]); a.d([r2, 'b'], [360, 340]);
  const g2 = a.b('UQ', 'G2', 620, 220, { U: 12 }), p2 = a.b('AM', 'P2', 700, 100);
  const r4 = a.b('R', 'R4', 800, 160, { R: 10 }, 90), r6 = a.b('R', 'R6', 800, 280, { R: 6 }, 90), r5 = a.b('R', 'R5', 900, 220, { R: 15 }), rl2 = a.b('R', 'R8', 1000, 280, { R: 10 }, 90);
  a.d([g2, 'a'], [620, 100], [p2, 'a']); a.d([p2, 'b'], [800, 100], [r4, 'a']); a.d([r4, 'b'], [r6, 'a']); a.d([800, 220], [r5, 'a']);
  a.d([r5, 'b'], [1000, 220], [rl2, 'a']); a.d([rl2, 'b'], [1000, 340], [620, 340], [g2, 'b']); a.d([r6, 'b'], [800, 340]);
  const I = 12 / (10 + 6 * 25 / 31);
  neu({ id: 'dreieck-stern', steckbrief: 'f2.sterndreieck', titel: tx('Dreieck-Stern-Umwandlung mit ungleichen Widerständen', 'Transformation triangle-étoile à résistances inégales'),
    text: tx('Das Dreieck links aus 20 Ω, 30 Ω und 50 Ω wird rechts durch den gleichwertigen Stern aus 10 Ω, 6 Ω und 15 Ω ersetzt. Danach ist die Schaltung eine einfache gemischte Schaltung; Netzstrom und Laststrom bleiben gleich.',
      'Le triangle de gauche formé de 20 Ω, 30 Ω et 50 Ω est remplacé à droite par l’étoile équivalente de 10 Ω, 6 Ω et 15 Ω. Le montage devient alors un simple montage mixte ; courant de ligne et courant de charge restent identiques.'),
    frage: tx('Wie lautet die Formel für den Sternwiderstand an einer Ecke?', 'Quelle est la formule de la résistance d’étoile à un sommet ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: I }, { name: 'P2', groesse: 'i', wert: I }, { name: 'R7', groesse: 'i', wert: I * 6 / 31 }, { name: 'R8', groesse: 'i', wert: I * 6 / 31 }] });
}

// ---------------------------------------------------------------- Ausschaltung
// Lampe 12 V / 6 W an 12 V: I = 0,5 A, P = 6 W, sobald S1 geschlossen ist
{
  const a = aufbau('Ausschaltung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 220, 100), e1 = a.b('Lampe', 'E1', 380, 220, { Un: 12, Pn: 6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [380, 100], [e1, 'a']); a.d([e1, 'b'], [380, 340], [80, 340], [g, 'b']);
  neu({ id: 'ausschaltung', steckbrief: 'f2.installation', titel: tx('Ausschaltung', 'Simple allumage'),
    text: tx('Die einfachste Installationsschaltung: Ein Schalter im Außenleiter schaltet eine Lampe ein und aus. Ein Klick auf S1 schließt den Stromkreis.',
      'Le montage d’installation le plus simple : un interrupteur dans le conducteur de phase allume et éteint une lampe. Un clic sur S1 ferme le circuit.'),
    frage: tx('Warum gehört der Schalter in den Außenleiter und nicht in den Neutralleiter?', 'Pourquoi l’interrupteur se place-t-il sur la phase et non sur le neutre ?'),
    schaltung: a.fertig(), ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.1,
    soll: [{ name: 'E1', groesse: 'i', wert: 0.5 }, { name: 'E1', groesse: 'p', wert: 6 }] });
}

// ---------------------------------------------------------------- Serienschaltung
// Zwei Lampen 12 V / 6 W, je ein Schalter (S1, S2 im Serienschalter): beide an → je 0,5 A, zusammen 1 A
{
  const a = aufbau('Serienschaltung');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 180, 100), s1 = a.b('Schalter', 'S1', 340, 160, {}, 90), s2 = a.b('Schalter', 'S2', 480, 160, {}, 90);
  const e1 = a.b('Lampe', 'E1', 340, 280, { Un: 12, Pn: 6 }, 90), e2 = a.b('Lampe', 'E2', 480, 280, { Un: 12, Pn: 6 }, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [480, 100], [s2, 'a']); a.d([340, 100], [s1, 'a']); a.d([s1, 'b'], [e1, 'a']); a.d([s2, 'b'], [e2, 'a']);
  a.d([e2, 'b'], [480, 360], [80, 360], [g, 'b']); a.d([e1, 'b'], [340, 360]);
  neu({ id: 'serienschaltung', steckbrief: 'f2.installation', titel: tx('Serienschaltung', 'Montage série (double allumage)'),
    text: tx('Der Serienschalter enthält zwei Schalter S1 und S2 in einem Gehäuse mit gemeinsamer Zuleitung. Damit lassen sich zwei Lampen oder Lampengruppen getrennt schalten, etwa in einem Kronleuchter.',
      'L’interrupteur double allumage contient deux interrupteurs S1 et S2 dans un même boîtier avec une alimentation commune. On peut ainsi commander séparément deux lampes ou groupes de lampes, par exemple dans un lustre.'),
    frage: tx('Wie viele Adern braucht die Leitung vom Schalter zur Leuchte?', 'Combien de conducteurs faut-il entre l’interrupteur et le luminaire ?'),
    schaltung: a.fertig(), ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }, { t: 0.1, name: 'S2', aktion: 'klick' }], dauer: 0.15,
    soll: [{ name: 'P1', groesse: 'i', wert: 1 }, { name: 'E1', groesse: 'p', wert: 6 }, { name: 'E2', groesse: 'p', wert: 6 }] });
}

// ---------------------------------------------------------------- Kreuzschaltung
// Lampe 12 V / 6 W. Drei Schaltstellen: Wechsler S1, Kreuzschalter S2 (zwei gekoppelte Wechsler), Wechsler S3.
// Anfangs leuchtet die Lampe; S1 → aus, S2 → an, S3 → aus, S2 → an: am Ende I = 0,5 A, P = 6 W
{
  const a = aufbau('Kreuzschaltung');
  const g = a.b('UQ', 'G1', 80, 260, { U: 12 }), s1 = a.b('Wechsler', 'S1', 200, 140);
  const k1 = a.b('Wechsler', 'S2', 400, 100, {}, 0, true), k2 = a.b('Wechsler', 'S2', 400, 220, {}, 0, true);
  const s3 = a.b('Wechsler', 'S3', 540, 160, {}, 0, true), e1 = a.b('Lampe', 'E1', 700, 260, { Un: 12, Pn: 6 }, 90);
  a.d([g, 'a'], [80, 140], [s1, 'a']); a.d([g, 'b'], [80, 380], [700, 380], [e1, 'b']);
  // Korrespondierende Leiter: T1 von S1.b an k1.b und k2.c, T2 von S1.c an k1.c und k2.b (Kreuzung ohne Verbindung)
  a.d([s1, 'b'], [260, 120], [260, 60], [340, 60], [340, 80], [k1, 'b']); a.d([260, 120], [260, 280], [340, 280], [340, 240], [k2, 'c']);
  a.d([s1, 'c'], [320, 160], [320, 120], [k1, 'c']); a.d([320, 160], [320, 200], [k2, 'b']);
  a.d([k1, 'a'], [480, 100], [480, 140], [s3, 'b']); a.d([k2, 'a'], [480, 220], [480, 180], [s3, 'c']); a.d([s3, 'a'], [700, 160], [e1, 'a']);
  neu({ id: 'kreuzschaltung', steckbrief: 'f2.installation', titel: tx('Kreuzschaltung', 'Montage à permutateur'),
    text: tx('Mit zwei Wechselschaltern S1, S3 und einem Kreuzschalter S2 dazwischen lässt sich die Lampe von drei Stellen aus schalten. Der Kreuzschalter vertauscht die beiden korrespondierenden Leiter.',
      'Avec deux va-et-vient S1, S3 et un permutateur S2 entre eux, la lampe se commande depuis trois endroits. Le permutateur croise les deux conducteurs navettes.'),
    frage: tx('Wie viele Kreuzschalter braucht man für fünf Schaltstellen?', 'Combien de permutateurs faut-il pour cinq points de commande ?'),
    schaltung: a.fertig(), ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }, { t: 0.1, name: 'S2', aktion: 'klick' }, { t: 0.15, name: 'S3', aktion: 'klick' }, { t: 0.2, name: 'S2', aktion: 'klick' }], dauer: 0.25,
    soll: [{ name: 'E1', groesse: 'i', wert: 0.5 }, { name: 'E1', groesse: 'p', wert: 6 }] });
}

// ================================================================ Erweiterung 0.11: Ersatzstromquelle, Querstromfaktor, R_i messen, Temperatur
// ---------------------------------------------------------------- Ersatzstromquelle (Norton)
// Gleicher Zweipol wie bei der Ersatzspannungsquelle: U_0 = 6 V, R_i = 500 Ω → I_K = U_0/R_i = 12 mA, Stromquelle mit R_i parallel
// Last R3 = 1,5 kΩ: U = I_K · (R_i ∥ R_L) = 12 mA · 375 Ω = 4,5 V; I_L = 3 mA; durch R_i fließen 9 mA (wie bei der Ersatzspannungsquelle: 4,5 V, 3 mA)
{
  const a = aufbau('Ersatzstromquelle');
  const g = a.b('IQ', 'G1', 80, 220, { I: 0.012 }), r2 = a.b('R', 'R2', 220, 220, { R: 500 }, 90), r3 = a.b('R', 'R3', 340, 220, { R: 1500 }, 90), p1 = a.b('VM', 'P1', 460, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [460, 100], [p1, 'a']); a.d([220, 100], [r2, 'a']); a.d([340, 100], [r3, 'a']); a.d([p1, 'b'], [460, 340], [80, 340], [g, 'b']);
  a.d([r2, 'b'], [220, 340]); a.d([r3, 'b'], [340, 340]);
  neu({ id: 'ersatzstromquelle', steckbrief: 'f2.ersatzstromquelle', titel: tx('Ersatzstromquelle', 'Générateur de Norton équivalent'),
    text: tx('Eine Stromquelle mit 12 mA und parallelem Innenwiderstand 500 Ω verhält sich an den Klemmen genau wie die Ersatzspannungsquelle mit 6 V und 500 Ω: die Last R3 erhält 4,5 V und 3 mA. Der Rest des Quellenstroms fließt durch R2.',
      'Une source de courant de 12 mA avec résistance interne de 500 Ω en parallèle se comporte aux bornes exactement comme le générateur de Thévenin de 6 V et 500 Ω : la charge R3 reçoit 4,5 V et 3 mA. Le reste du courant de la source traverse R2.'),
    frage: tx('Wie rechnet man eine Ersatzstromquelle in eine Ersatzspannungsquelle um?', 'Comment transforme-t-on un générateur de Norton en générateur de Thévenin ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'R3', groesse: 'u', wert: 4.5 }, { name: 'R3', groesse: 'i', wert: 0.003 }, { name: 'R2', groesse: 'i', wert: 0.009 }, { name: 'P1', groesse: 'u', wert: 4.5 }] });
}

// ---------------------------------------------------------------- Spannungsteiler mit Querstromfaktor 10
// Ziel: 6 V an R_L = 1 kΩ (I_L = 6 mA) aus 12 V; Querstrom I_q = 10 · I_L = 60 mA → R2 = 6 V/60 mA = 100 Ω; R1 = 6 V/66 mA = 90,91 Ω
// Kontrolle: R2 ∥ R_L = 90,91 Ω → U_L = 12 V · 90,91/(90,91 + 90,91) = 6,00 V; ohne Last stiege U auf 12 · 100/190,91 = 6,29 V (nur +4,8 %)
{
  const a = aufbau('Querstromfaktor');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), r1 = a.b('R', 'R1', 220, 100, { R: 90.91 }), r2 = a.b('R', 'R2', 340, 220, { R: 100 }, 90), r3 = a.b('R', 'R3', 460, 220, { R: 1000 }, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [460, 100], [r3, 'a']); a.d([340, 100], [r2, 'a']); a.d([r3, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [340, 340]);
  neu({ id: 'teiler-querstrom', steckbrief: 'f2.spannungsteiler', titel: tx('Spannungsteiler mit Querstromfaktor 10', 'Diviseur de tension avec facteur de courant transversal 10'),
    text: tx('Der Querstrom durch R2 ist zehnmal so groß wie der Laststrom. Dadurch hängt die Teilspannung kaum von der Last ab: ohne R3 stiege sie nur von 6,00 V auf 6,29 V. Der Preis ist ein hoher Strom und Verlust im Teiler.',
      'Le courant transversal dans R2 vaut dix fois le courant de charge. La tension partielle dépend donc peu de la charge : sans R3, elle ne passerait que de 6,00 V à 6,29 V. Le prix à payer est un courant et des pertes élevés dans le diviseur.'),
    frage: tx('Wie groß werden R1 und R2 bei einem Querstromfaktor von 2?', 'Que valent R1 et R2 pour un facteur de courant transversal de 2 ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'R3', groesse: 'u', wert: 6.0 }, { name: 'R2', groesse: 'i', wert: 0.06 }, { name: 'R1', groesse: 'i', wert: 0.066 }, { name: 'R1', groesse: 'p', wert: 6 * 0.066 }] });
}

// ---------------------------------------------------------------- Innenwiderstand aus zwei Messungen
// Batterie U_0 = 4,5 V, R_i = 0,5 Ω. S1 offen: P2 zeigt U_0 = 4,5 V. S1 geschlossen (Last 4 Ω): I = 4,5/4,5 = 1 A, U = 4,0 V
// R_i = (U_0 − U)/I = 0,5 V/1 A = 0,5 Ω
{
  const a = aufbau('Innenwiderstand messen');
  const g = a.b('UQ', 'G1', 80, 220, { U: 4.5, Ri: 0.5 }), p1 = a.b('AM', 'P1', 180, 100), s1 = a.b('Schalter', 'S1', 320, 160, {}, 90), r1 = a.b('R', 'R1', 320, 280, { R: 4 }, 90), p2 = a.b('VM', 'P2', 460, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [460, 100], [p2, 'a']); a.d([320, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']);
  a.d([p2, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([r1, 'b'], [320, 340]);
  neu({ id: 'innenwiderstand-messen', steckbrief: 'f2.innenwiderstand', titel: tx('Innenwiderstand aus Leerlauf- und Lastmessung', 'Résistance interne par mesure à vide et en charge'),
    text: tx('Zuerst zeigt P2 bei offenem S1 die Leerlaufspannung 4,5 V. Nach dem Schließen fließt 1 A und die Klemmenspannung sinkt auf 4,0 V. Die fehlenden 0,5 V fallen am Innenwiderstand ab: R_i = 0,5 V/1 A = 0,5 Ω.',
      'D’abord, S1 ouvert, P2 indique la tension à vide de 4,5 V. Après fermeture, 1 A circule et la tension aux bornes tombe à 4,0 V. Les 0,5 V manquants chutent dans la résistance interne : R_i = 0,5 V/1 A = 0,5 Ω.'),
    frage: tx('Warum misst man R_i nicht einfach mit dem Ohmmeter?', 'Pourquoi ne mesure-t-on pas simplement R_i à l’ohmmètre ?'),
    schaltung: a.fertig(), ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.1,
    soll: [{ name: 'P1', groesse: 'i', wert: 1 }, { name: 'P2', groesse: 'u', wert: 4 }, { name: 'R1', groesse: 'p', wert: 4 }] });
}

// ---------------------------------------------------------------- Widerstand und Temperatur (Kupferwicklung)
// Kupfer α_20 = 0,0039 1/K; Wicklung R_20 = 10 Ω kalt (20 °C), betriebswarm bei 80 °C: R_80 = R_20 · (1 + α · Δϑ) = 10 Ω · (1 + 0,0039 · 60) = 12,34 Ω
// An 12 V: kalt I = 1,2 A (P = 14,4 W), warm I = 12/12,34 = 0,9724 A (P = 11,67 W) – links die kalte, rechts die warme Wicklung
{
  const a = aufbau('Temperatur und Widerstand');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), p1 = a.b('AM', 'P1', 220, 100), r1 = a.b('R', 'R1', 340, 220, { R: 10 }, 90), p2 = a.b('AM', 'P2', 460, 100), r2 = a.b('R', 'R2', 580, 220, { R: 12.34 }, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [340, 100], [r1, 'a']); a.d([140, 100], [140, 40], [400, 40], [400, 100], [p2, 'a']); a.d([p2, 'b'], [580, 100], [r2, 'a']);
  a.d([r2, 'b'], [580, 340], [80, 340], [g, 'b']); a.d([r1, 'b'], [340, 340]);
  neu({ id: 'temperatur-widerstand', steckbrief: 'f2.temperatur', titel: tx('Widerstand und Temperatur: kalte und warme Kupferwicklung', 'Résistance et température : enroulement en cuivre froid et chaud'),
    text: tx('R1 ist eine Kupferwicklung bei 20 °C, R2 dieselbe Wicklung betriebswarm bei 80 °C. Ihr Widerstand ist um 23 % gestiegen, der Strom entsprechend gesunken. So misst man über den Widerstand die Wicklungstemperatur eines Motors.',
      'R1 est un enroulement en cuivre à 20 °C, R2 le même enroulement chaud à 80 °C. Sa résistance a augmenté de 23 %, le courant a baissé d’autant. C’est ainsi qu’on mesure la température d’enroulement d’un moteur par sa résistance.'),
    frage: tx('Welche Temperatur hat die Wicklung, wenn ihr Widerstand 11,17 Ω beträgt?', 'Quelle est la température de l’enroulement si sa résistance vaut 11,17 Ω ?'),
    schaltung: a.fertig(),
    soll: [{ name: 'P1', groesse: 'i', wert: 1.2 }, { name: 'P2', groesse: 'i', wert: 12 / (10 * (1 + 0.0039 * 60)) }, { name: 'R2', groesse: 'p', wert: 144 / 12.34 }] });
}

// ================================================================ Bibliothek: Themen, Stufen, Stichworte, Reihenfolge
const THEMEN = {
  grund: N('Grundstromkreis und Ohmsches Gesetz', 'Circuit de base et loi d’Ohm'),
  rp: N('Reihen- und Parallelschaltung', 'Montages série et parallèle'),
  gemischt: N('Gemischte Schaltungen', 'Montages mixtes'),
  teiler: N('Spannungsteiler und Brücken', 'Diviseurs de tension et ponts'),
  quelle: N('Quellen, Leistung und Wirkungsgrad', 'Sources, puissance et rendement'),
  netz: N('Netzwerke berechnen', 'Calcul de réseaux'),
  messen: N('Messtechnik', 'Techniques de mesure'),
  install: N('Installation und Schutz', 'Installation et protection'),
};
const META = [
  ['ohm', 'grund', 1, ['Ohmsches Gesetz', 'U = R·I', 'Widerstand', 'Strom', 'Spannung', 'Grundstromkreis']],
  ['temperatur-widerstand', 'grund', 2, ['Temperaturkoeffizient', 'Kupfer', 'Wicklungstemperatur', 'Widerstandsänderung', 'alpha']],
  ['ohm-kennlinie', 'grund', 2, ['Kennlinie', 'U-I-Kennlinie', 'Gerade', 'Schieber', 'Poti', 'Messreihe']],
  ['lampen-reihe-parallel', 'grund', 1, ['Lampen', 'Helligkeit', 'Glühlampe', 'Reihe', 'parallel', 'Lichterkette']],
  ['lampen-ungleich', 'grund', 2, ['Lampen', 'ungleiche Lampen', 'Überlast', 'durchbrennen', 'Helligkeit']],
  ['reihe-2', 'rp', 1, ['Reihenschaltung', 'Serienschaltung', 'hintereinander', 'Teilspannung', 'Maschenregel']],
  ['reihe', 'rp', 1, ['Reihenschaltung', 'drei Widerstände', 'Teilspannungen', 'Maschenregel', 'Kirchhoff']],
  ['reihe-4', 'rp', 1, ['Reihenschaltung', 'vier Widerstände', 'Spannungsverhältnis', 'Teilspannungen']],
  ['parallel-2', 'rp', 1, ['Parallelschaltung', 'nebeneinander', 'Ersatzwiderstand', 'Produkt durch Summe']],
  ['parallel', 'rp', 1, ['Parallelschaltung', 'drei Widerstände', 'Knotenregel', 'Kirchhoff', 'Leitwert']],
  ['stromteiler', 'rp', 2, ['Stromteiler', 'Stromteilerregel', 'Stromquelle', 'Parallelschaltung']],
  ['vorwiderstand-lampe', 'rp', 2, ['Vorwiderstand', 'Lampe', 'Spannung anpassen', 'Reihenwiderstand']],
  ['vorwiderstand-led', 'rp', 2, ['Vorwiderstand', 'LED', 'Leuchtdiode', 'Durchlassspannung', 'Strombegrenzung']],
  ['gemischt-a', 'gemischt', 2, ['gemischte Schaltung', 'Gruppenschaltung', 'Ersatzwiderstand', 'R1 + R2 ∥ R3']],
  ['gemischt-b', 'gemischt', 2, ['gemischte Schaltung', 'Reihenzweig parallel', 'Ersatzwiderstand']],
  ['gemischt-gruppen', 'gemischt', 2, ['gemischte Schaltung', 'Parallelgruppen', 'Gruppenschaltung', 'Ersatzwiderstand']],
  ['kettenleiter', 'gemischt', 3, ['Kettenleiter', 'Leiterschaltung', 'Abzweigschaltung', 'R-2R', 'von hinten zusammenfassen']],
  ['bruecke-quer', 'gemischt', 3, ['Brücke', 'Querwiderstand', 'Knotenpotential', 'nicht abgeglichen', 'Netzwerk']],
  ['teiler-leer', 'teiler', 1, ['Spannungsteiler', 'unbelastet', 'Leerlauf', 'Teilerverhältnis', 'Potential']],
  ['teiler-last', 'teiler', 2, ['Spannungsteiler', 'belastet', 'Last', 'Querstrom', 'Lastwiderstand']],
  ['teiler-querstrom', 'teiler', 2, ['Spannungsteiler', 'Querstromfaktor', 'Querstrom', 'belastet', 'Dimensionierung']],
  ['poti', 'teiler', 1, ['Potentiometer', 'Poti', 'Schleifer', 'einstellbar', 'Spannungsteiler']],
  ['poti-vorwiderstand-teiler', 'teiler', 2, ['Potentiometer', 'Poti', 'Vorwiderstand', 'Rheostat', 'Spannungsteiler', 'Dimmer']],
  ['bruecke-abgeglichen', 'teiler', 2, ['Brückenschaltung', 'abgeglichen', 'Abgleichbedingung', 'Wheatstone']],
  ['bruecke-verstimmt', 'teiler', 2, ['Brückenschaltung', 'verstimmt', 'Brückenspannung', 'Diagonalspannung']],
  ['messbruecke', 'teiler', 3, ['Wheatstone', 'Messbrücke', 'Abgleich', 'Poti', 'Widerstand messen', 'Nullabgleich']],
  ['bruecke-fuehler', 'teiler', 3, ['Temperaturfühler', 'Sensor', 'PT100', 'NTC', 'PTC', 'Brücke', 'Messbrücke']],
  ['batterien-reihe', 'quelle', 1, ['Batterien', 'Zellen', 'Reihe', 'Akku', 'Batteriepack', 'Innenwiderstand']],
  ['batterien-parallel', 'quelle', 2, ['Batterien', 'Zellen', 'parallel', 'Akku', 'Innenwiderstand']],
  ['innenwiderstand', 'quelle', 2, ['Innenwiderstand', 'reale Quelle', 'Klemmenspannung', 'Leistungsanpassung']],
  ['innenwiderstand-messen', 'quelle', 2, ['Innenwiderstand', 'Leerlaufspannung', 'Klemmenspannung', 'Messung', 'Batterie']],
  ['kurzschluss', 'quelle', 2, ['Kurzschluss', 'Kurzschlussstrom', 'Innenwiderstand', 'reale Quelle']],
  ['leistungsanpassung', 'quelle', 3, ['Leistungsanpassung', 'maximale Leistung', 'R_L = R_i', 'Schieber', 'Anpassung']],
  ['wirkungsgrad', 'quelle', 2, ['Wirkungsgrad', 'eta', 'η', 'Verlustleistung', 'Nutzleistung']],
  ['leitung', 'quelle', 2, ['Leitung', 'Leitungswiderstand', 'Spannungsfall', 'Spannungsabfall', 'Leitungsverlust', 'Querschnitt']],
  ['zwei-maschen', 'netz', 3, ['Netzwerk', 'Kirchhoff', 'Maschenregel', 'Knotenregel', 'zwei Quellen']],
  ['ueberlagerung', 'netz', 3, ['Überlagerung', 'Superposition', 'Helmholtz', 'zwei Quellen', 'Netzwerk']],
  ['drei-maschen', 'netz', 3, ['Netzwerk', 'drei Maschen', 'Knotenpotential', 'Maschenstrom', 'Kirchhoff']],
  ['ersatzquelle', 'netz', 3, ['Ersatzspannungsquelle', 'Thevenin', 'Zweipoltheorie', 'Leerlauf', 'Kurzschluss']],
  ['ersatzstromquelle', 'netz', 3, ['Ersatzstromquelle', 'Norton', 'Stromquelle', 'Zweipoltheorie', 'Kurzschlussstrom']],
  ['stern-dreieck', 'netz', 3, ['Stern-Dreieck', 'Umwandlung', 'Dreieck-Stern', 'Netzumwandlung']],
  ['dreieck-stern', 'netz', 3, ['Dreieck-Stern', 'Stern-Dreieck', 'Umwandlung', 'ungleiche Widerstände']],
  ['messen', 'messen', 1, ['Messen', 'Strommesser', 'Spannungsmesser', 'Leistungsmesser', 'Multimeter', 'Wattmeter']],
  ['messbereich-spannung', 'messen', 2, ['Messbereich', 'Vorwiderstand', 'Spannungsmesser', 'Messwerk', 'Voltmeter']],
  ['messbereich-strom', 'messen', 2, ['Messbereich', 'Nebenwiderstand', 'Shunt', 'Strommesser', 'Amperemeter']],
  ['messfehler', 'messen', 3, ['stromrichtig', 'spannungsrichtig', 'Messfehler', 'Innenwiderstand Messgerät', 'Messschaltung']],
  ['ausschaltung', 'install', 1, ['Ausschaltung', 'Lichtschalter', 'Installation', 'Lampe schalten']],
  ['serienschaltung', 'install', 1, ['Serienschaltung', 'Serienschalter', 'Doppelschalter', 'Kronleuchter', 'Installation']],
  ['wechselschaltung', 'install', 2, ['Wechselschaltung', 'Wechselschalter', 'zwei Stellen', 'Treppenhaus', 'Installation']],
  ['kreuzschaltung', 'install', 2, ['Kreuzschaltung', 'Kreuzschalter', 'drei Stellen', 'Flur', 'Installation']],
  ['sicherung', 'install', 2, ['Sicherung', 'Überlast', 'Schmelzsicherung', 'Leitungsschutz', 'auslösen']],
];
{
  const nach = new Map(beispiele.map((b) => [b.id, b]));
  if (nach.size !== META.length || META.some(([id]) => !nach.has(id))) throw new Error('f2: Bibliotheksliste unvollständig');
  beispiele.length = 0;
  for (const [id, th, stufe, stichworte] of META) beispiele.push(Object.assign(nach.get(id), { thema: THEMEN[th], stufe, stichworte }));
}

export default {
  id: 'f2', name: N('Gleichstromtechnik', 'Courant continu'),
  gruppen: [{ id: 'schutz', name: N('Schutzgeräte', 'Appareils de protection') }],
  bauteile, beispiele, steckbriefe,
};
