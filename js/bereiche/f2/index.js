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

export default {
  id: 'f2', name: N('Gleichstromtechnik', 'Courant continu'),
  gruppen: [{ id: 'schutz', name: N('Schutzgeräte', 'Appareils de protection') }],
  bauteile, beispiele, steckbriefe,
};
