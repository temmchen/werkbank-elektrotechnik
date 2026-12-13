// Bereich f3: Schaltvorgänge an Kondensator und Spule (Zeitverlauf).
import { aufbau, meldePins, N } from '../f2/aufbau.js';
import { L, spule } from '../../core/symbol.js';
import steckbriefe from './steckbriefe.js';

// Spule mit Anfangsstrom: wie die ideale Spule, zusätzlich i_0 (Strom von a nach b zu Beginn des Zeitlaufs)
const bauteile = [
  { typ: 'f3.L0', kb: 'L', name: N('Spule mit Anfangsstrom', 'Bobine avec courant initial'), gruppe: 'speicher', steckbrief: 'f3.anfangsstrom',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: 0 }], box: [-40, -12, 40, 12],
    param: [{ id: 'L', name: N('Induktivität', 'Inductance'), einheit: 'H', std: 1, min: 0, lauf: true },
      { id: 'i0', name: N('Anfangsstrom (von a nach b)', 'Courant initial (de a vers b)'), einheit: 'A', std: 0.1 }],
    netz: (b, k) => [{ art: 'L', a: k('a'), b: k('b'), L: b.p.L, i0: b.p.i0 }],
    zeichne: () => spule() + L(-14, -20, 10, -20) + L(4, -24, 10, -20) + L(4, -16, 10, -20) },   // Pfeil über der Spule: Richtung von i_0
];
meldePins(bauteile);

const beispiele = [];
const e = Math.exp;

// ---------------------------------------------------------------- 1 Kondensator laden
// τ = R·C = 1 kΩ · 100 µF = 0,1 s. S1 schließt bei t = 0,1 s, Auswertung 1τ später:
// u_C = 12 V · (1 − e^{−1}) = 7,585 V (63,2 %); u_R = 12 · e^{−1} = 4,415 V; i = 4,415 mA
{
  const a = aufbau('Kondensator laden');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 1000 }), c1 = a.b('C', 'C1', 440, 220, { C: 100e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [440, 100], [c1, 'a']); a.d([c1, 'b'], [440, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'c-laden', steckbrief: 'f3.rcglied', titel: N('Kondensator laden', 'Charge d’un condensateur'),
    text: N('Nach dem Schließen von S1 steigt die Kondensatorspannung nach einer e-Funktion, der Ladestrom fällt ab. Nach einer Zeitkonstante τ = R·C sind 63 % erreicht, nach 5τ gilt der Kondensator als voll.',
      'Après la fermeture de S1, la tension du condensateur croît selon une exponentielle et le courant de charge diminue. Après une constante de temps τ = R·C, 63 % sont atteints ; après 5τ le condensateur est considéré comme chargé.'),
    frage: N('Wie ändert sich die Ladezeit, wenn R1 verdoppelt wird?', 'Comment varie la durée de charge si R1 est doublée ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 0.6 }, ablauf: [{ t: 0.1, name: 'S1', aktion: 'klick' }], dauer: 0.2,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 12 * (1 - e(-1)) }, { name: 'R1', groesse: 'u', wert: 12 * e(-1) }, { name: 'R1', groesse: 'i', wert: 0.012 * e(-1) }] });
}

// ---------------------------------------------------------------- 2 Kondensator entladen (Umschalter)
// Anfang: C1 über R1 auf 12 V geladen (Startwert aus Gleichstromrechnung). S1 schaltet bei 0,1 s auf R2 um.
// τ = R2·C = 1 kΩ · 100 µF = 0,1 s; nach 1τ: u_C = 12 · e^{−1} = 4,415 V; i_R2 = 4,415 mA
{
  const a = aufbau('Kondensator entladen');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), r1 = a.b('R', 'R1', 180, 80, { R: 1000 }), s1 = a.b('Wechsler', 'S1', 320, 100, {}, 0, true);
  const r2 = a.b('R', 'R2', 280, 220, { R: 1000 }, 90), c1 = a.b('C', 'C1', 440, 220, { C: 100e-6 }, 90);
  a.d([g, 'a'], [80, 80], [r1, 'a']); a.d([r1, 'b'], [s1, 'b']); a.d([s1, 'c'], [r2, 'a']); a.d([s1, 'a'], [440, 100], [c1, 'a']);
  a.d([c1, 'b'], [440, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [280, 340]);
  beispiele.push({ id: 'c-entladen', steckbrief: 'f3.rcglied', titel: N('Kondensator entladen', 'Décharge d’un condensateur'),
    text: N('In der Ruhelage von S1 ist C1 über R1 geladen. Nach dem Umschalten entlädt er sich über R2: Spannung und Strom fallen nach einer e-Funktion, der Strom fließt nun in Gegenrichtung aus dem Kondensator heraus.',
      'En position de repos de S1, C1 est chargé par R1. Après le basculement il se décharge dans R2 : tension et courant décroissent selon une exponentielle, le courant sort maintenant du condensateur en sens inverse.'),
    frage: N('Nach welcher Zeit ist die Spannung unter 1 % von 12 V gefallen?', 'Au bout de combien de temps la tension est-elle tombée sous 1 % de 12 V ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 0.6, start: 'dc' }, ablauf: [{ t: 0.1, name: 'S1', aktion: 'klick' }], dauer: 0.2,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'C1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 12 * e(-1) }, { name: 'R2', groesse: 'i', wert: 0.012 * e(-1) }, { name: 'C1', groesse: 'i', wert: -0.012 * e(-1) }] });
}

// ---------------------------------------------------------------- 3 Laden und Entladen mit dem Rechteckgenerator
// PWM 0 … 5 V, f = 100 Hz, Tastgrad 0,5 → je 5 ms laden und entladen; τ = 1 kΩ · 1 µF = 1 ms, also T/2 = 5τ.
// Eingeschwungen: Mittelwert u_C = Mittelwert der Quelle = 0,5 · 5 V = 2,5 V; Mittelwert i = 0 (u_R im Mittel 0 V)
{
  const a = aufbau('Rechteck RC');
  const g = a.b('FG', 'G1', 80, 220, { form: 'pwm', Us: 5, f: 100, tast: 0.5 }), r1 = a.b('R', 'R1', 240, 100, { R: 1000 }), c1 = a.b('C', 'C1', 400, 220, { C: 1e-6 }, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [400, 100], [c1, 'a']); a.d([c1, 'b'], [400, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'rc-rechteck', steckbrief: 'f3.rcglied', titel: N('RC-Glied am Rechteckgenerator', 'Circuit RC alimenté en signal rectangulaire'),
    text: N('Der Generator schaltet periodisch zwischen 0 V und 5 V. Jede Halbperiode dauert 5τ, darum wird C1 jedes Mal fast ganz geladen und entladen.',
      'Le générateur commute périodiquement entre 0 V et 5 V. Chaque demi-période dure 5τ, C1 se charge et se décharge donc presque complètement à chaque fois.'),
    frage: N('Wie sieht u_C aus, wenn die Frequenz auf 1 kHz erhöht wird?', 'Quelle forme prend u_C si la fréquence passe à 1 kHz ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-5, fenster: 0.02 }, dauer: 0.04,
    oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'Um', wert: 2.5, tol: 0.02 }, { name: 'R1', groesse: 'Um', wert: 0, abs: 0.05 }] });
}

// ---------------------------------------------------------------- 4 Spule einschalten
// τ = L/R = 1 H / 100 Ω = 10 ms; I_end = 12/100 = 0,12 A. S1 schließt bei 10 ms, Auswertung 1τ später:
// i_L = 0,12 · (1 − e^{−1}) = 75,85 mA (63,2 %); u_L = 12 · e^{−1} = 4,415 V
{
  const a = aufbau('Spule einschalten');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 100 }), l1 = a.b('L', 'L1', 440, 220, { L: 1 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [440, 100], [l1, 'a']); a.d([l1, 'b'], [440, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'l-ein', steckbrief: 'f3.rlglied', titel: N('Spule einschalten', 'Fermeture sur une bobine'),
    text: N('Beim Einschalten liegt zuerst die ganze Spannung an der Spule, der Strom steigt nur langsam an. Nach τ = L/R hat er 63 % seines Endwerts erreicht.',
      'À la fermeture, toute la tension apparaît d’abord aux bornes de la bobine et le courant ne croît que lentement. Après τ = L/R, il atteint 63 % de sa valeur finale.'),
    frage: N('Welchen Endwert erreicht der Strom, und wann ist er praktisch erreicht?', 'Quelle valeur finale le courant atteint-il et quand est-elle pratiquement atteinte ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-4, fenster: 0.06 }, ablauf: [{ t: 0.01, name: 'S1', aktion: 'klick' }], dauer: 0.02,
    oszi: [{ name: 'L1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'L1', groesse: 'i', wert: 0.12 * (1 - e(-1)) }, { name: 'L1', groesse: 'u', wert: 12 * e(-1) }] });
}

// ---------------------------------------------------------------- 5 Spule ausschalten mit Freilaufwiderstand
// Ein bei 0 s: τ_ein = L/R1 = 1 H / 100 Ω = 10 ms; bei 0,1 s (10τ) fließen I0 = 0,12 A.
// Aus bei 0,1 s: Strom fließt über R2 weiter, τ_aus = L/(R1 + R2) = 1/570 s = 1,754 ms.
// Nach τ_aus: i_L = 0,12 · e^{−1} = 44,15 mA; u_R2 = −i_L · R2 = −20,75 V (Spitze direkt nach dem Öffnen −56,4 V)
{
  const a = aufbau('Spule ausschalten');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 200, 100), r2 = a.b('R', 'R2', 320, 220, { R: 470 }, 90);
  const r1 = a.b('R', 'R1', 460, 160, { R: 100 }, 90), l1 = a.b('L', 'L1', 460, 280, { L: 1 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [460, 100], [r1, 'a']); a.d([320, 100], [r2, 'a']); a.d([r1, 'b'], [l1, 'a']);
  a.d([l1, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [320, 340]);
  const t = 0.1 + 1 / 570;
  beispiele.push({ id: 'l-aus', steckbrief: 'f3.rlglied', titel: N('Spule ausschalten mit Freilaufwiderstand', 'Ouverture d’une bobine avec résistance de roue libre'),
    text: N('Beim Öffnen von S1 treibt die Spule ihren Strom über R2 weiter. An R2 entsteht kurz eine hohe Spannung mit umgekehrtem Vorzeichen, die mit τ = L/(R1 + R2) abklingt.',
      'À l’ouverture de S1, la bobine maintient son courant à travers R2. Une tension élevée de signe inverse apparaît brièvement aux bornes de R2 et s’amortit avec τ = L/(R1 + R2).'),
    frage: N('Was passiert mit der Spannungsspitze, wenn R2 vergrößert wird – und wenn man R2 ganz entfernt?', 'Que devient la pointe de tension si R2 augmente – et si l’on supprime R2 ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-5, fenster: 0.04 }, ablauf: [{ t: 0, name: 'S1', aktion: 'klick' }, { t: 0.1, name: 'S1', aktion: 'klick' }], dauer: t,
    oszi: [{ name: 'L1', groesse: 'i' }, { name: 'R2', groesse: 'u' }],
    soll: [{ name: 'L1', groesse: 'i', wert: 0.12 * e(-1), tol: 0.02 }, { name: 'R2', groesse: 'u', wert: -0.12 * e(-1) * 470, tol: 0.02 }] });
}

// ---------------------------------------------------------------- 6 Vergleich zweier Zeitkonstanten
// τ1 = 1 kΩ · 100 µF = 0,1 s; τ2 = 1 kΩ · 470 µF = 0,47 s. S1 schließt bei 0,05 s, Auswertung 0,47 s später:
// u_C1 = 12 · (1 − e^{−4,7}) = 11,89 V (praktisch voll); u_C2 = 12 · (1 − e^{−1}) = 7,585 V
{
  const a = aufbau('Zwei Zeitkonstanten');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100);
  const r1 = a.b('R', 'R1', 320, 160, { R: 1000 }, 90), c1 = a.b('C', 'C1', 320, 280, { C: 100e-6 }, 90);
  const r2 = a.b('R', 'R2', 460, 160, { R: 1000 }, 90), c2 = a.b('C', 'C2', 460, 280, { C: 470e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [460, 100], [r2, 'a']); a.d([320, 100], [r1, 'a']); a.d([r1, 'b'], [c1, 'a']); a.d([r2, 'b'], [c2, 'a']);
  a.d([c2, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([c1, 'b'], [320, 340]);
  beispiele.push({ id: 'tau-vergleich', steckbrief: 'f3.zeitkonstante', titel: N('Zwei Zeitkonstanten im Vergleich', 'Comparaison de deux constantes de temps'),
    text: N('Zwei RC-Glieder mit gleichem Widerstand, aber verschiedener Kapazität werden gleichzeitig eingeschaltet. C1 ist nach 5τ1 = 0,5 s praktisch voll, C2 hat dann erst 63 %.',
      'Deux circuits RC de même résistance mais de capacités différentes sont mis sous tension en même temps. C1 est pratiquement chargé après 5τ1 = 0,5 s, C2 n’atteint alors que 63 %.'),
    frage: N('Welchen Wert muss R2 haben, damit beide gleich schnell laden?', 'Quelle valeur doit prendre R2 pour que les deux se chargent aussi vite ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 2.5 }, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.52,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'C2', groesse: 'u' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 12 * (1 - e(-4.7)) }, { name: 'C2', groesse: 'u', wert: 12 * (1 - e(-1)) }] });
}

// ---------------------------------------------------------------- 7 Gedämpfter Reihenschwingkreis
// L = 10 mH, C = 10 µF, R = 10 Ω: ω0 = 1/√(L·C) = 3162 1/s (f0 = 503 Hz); δ = R/(2L) = 500 1/s
// ω_d = √(ω0² − δ²) = 3122,5 1/s. Erstes Maximum bei t = π/ω_d = 1,006 ms nach dem Einschalten:
// u_C,max = U · (1 + e^{−δ·π/ω_d}) = 10 V · (1 + 0,6047) = 16,05 V; dort ist i = 0
{
  const a = aufbau('Reihenschwingkreis');
  const g = a.b('UQ', 'G1', 80, 220, { U: 10 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 300, 100, { R: 10 });
  const l1 = a.b('L', 'L1', 420, 100, { L: 0.01 }), c1 = a.b('C', 'C1', 540, 220, { C: 10e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([l1, 'b'], [540, 100], [c1, 'a']);
  a.d([c1, 'b'], [540, 340], [80, 340], [g, 'b']);
  const wd = Math.sqrt(1 / (0.01 * 10e-6) - 500 ** 2);
  beispiele.push({ id: 'schwingkreis', steckbrief: 'f3.schwingkreis', titel: N('Gedämpfter Reihenschwingkreis', 'Circuit oscillant série amorti'),
    text: N('Nach dem Einschalten pendelt die Energie zwischen Spule und Kondensator hin und her. Die Kondensatorspannung schwingt über 10 V hinaus und klingt durch R1 allmählich auf 10 V ab.',
      'Après la fermeture, l’énergie oscille entre la bobine et le condensateur. La tension du condensateur dépasse 10 V puis s’amortit peu à peu vers 10 V à cause de R1.'),
    frage: N('Ab welchem Widerstand schwingt der Kreis nicht mehr über (aperiodischer Grenzfall)?', 'À partir de quelle résistance le circuit ne dépasse-t-il plus (régime critique) ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-6, fenster: 0.008 }, ablauf: [{ t: 0.001, name: 'S1', aktion: 'klick' }], dauer: 0.001 + Math.PI / wd,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 10 * (1 + e(-500 * Math.PI / wd)) }, { name: 'L1', groesse: 'i', wert: 0, abs: 0.01 }] });
}

// ---------------------------------------------------------------- 8 RL-Glied am Rechteckgenerator
// PWM 0 … 10 V, f = 100 Hz, Tastgrad 0,5; τ = L/R = 0,1 H / 100 Ω = 1 ms, T/2 = 5τ.
// Eingeschwungen: Mittelwert u_L = 0 (ideale Spule); Mittelwert u_R = 0,5 · 10 V = 5 V → Mittelwert i = 50 mA
{
  const a = aufbau('Rechteck RL');
  const g = a.b('FG', 'G1', 80, 220, { form: 'pwm', Us: 10, f: 100, tast: 0.5 }), r1 = a.b('R', 'R1', 240, 100, { R: 100 }), l1 = a.b('L', 'L1', 400, 220, { L: 0.1 }, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [400, 100], [l1, 'a']); a.d([l1, 'b'], [400, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'rl-rechteck', steckbrief: 'f3.rlglied', titel: N('RL-Glied am Rechteckgenerator', 'Circuit RL alimenté en signal rectangulaire'),
    text: N('Bei jedem Sprung der Generatorspannung springt die Spulenspannung, der Strom dagegen steigt und fällt stetig. Die Spule nimmt im Mittel keine Spannung auf.',
      'À chaque saut de la tension du générateur, la tension de la bobine saute, alors que le courant croît et décroît de façon continue. En moyenne, la bobine ne prend aucune tension.'),
    frage: N('Wie verändert sich die Form des Stroms, wenn L1 zehnmal größer wird?', 'Comment évolue la forme du courant si L1 devient dix fois plus grande ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-5, fenster: 0.02 }, dauer: 0.04,
    oszi: [{ name: 'L1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'R1', groesse: 'Um', wert: 5, tol: 0.02 }, { name: 'L1', groesse: 'Um', wert: 0, abs: 0.05 }, { name: 'L1', groesse: 'Im', wert: 0.05, tol: 0.02 }] });
}

// ================================================================ Erweiterung der Bibliothek
// Grundkreis: Quelle links, Schalter S1 oben, Widerstand, Speicher senkrecht rechts
function kreis(titel, U, R, teil, { s = true } = {}) {
  const a = aufbau(titel), g = a.b('UQ', 'G1', 80, 220, { U });
  let vor = [g, 'a'], x0 = 80;
  if (s) { const s1 = a.b('Schalter', 'S1', 180, 100); a.d([g, 'a'], [80, 100], [s1, 'a']); vor = [s1, 'b']; x0 = 220; }
  const r1 = a.b('R', 'R1', x0 + 100, 100, { R }); a.d(vor, ...(s ? [] : [[80, 100]]), [r1, 'a']);
  const [typ, name, p] = teil, t = a.b(typ, name, x0 + 220, 220, p, 90);
  a.d([r1, 'b'], [x0 + 220, 100], [t, 'a']); a.d([t, 'b'], [x0 + 220, 340], [80, 340], [g, 'b']);
  return a.fertig();
}

// ---------------------------------------------------------------- Laden mit großer Zeitkonstante
// τ = 4,7 kΩ · 100 µF = 0,47 s; S1 schließt bei 0,1 s, Auswertung nach 3τ = 1,41 s:
// u_C = 12 · (1 − e^{−3}) = 11,40 V (95 %); i = 12/4700 · e^{−3} = 0,1271 mA
beispiele.push({ id: 'c-laden-3tau', steckbrief: 'f3.zeitkonstante', titel: N('Laden: 3τ und 5τ', 'Charge : 3τ et 5τ'),
  text: N('Mit τ = 0,47 s lässt sich der Ladevorgang gut verfolgen. Nach 3τ hat der Kondensator 95 % der Quellenspannung, nach 5τ über 99 %; der Strom ist dann fast null.',
    'Avec τ = 0,47 s, la charge se suit facilement. Après 3τ le condensateur atteint 95 % de la tension de la source, après 5τ plus de 99 % ; le courant est alors presque nul.'),
  frage: N('Wie lange dauert das Laden, wenn C1 auf 470 µF vergrößert wird?', 'Combien de temps dure la charge si C1 passe à 470 µF ?'),
  schaltung: kreis('Laden 3τ', 12, 4700, ['C', 'C1', { C: 100e-6 }]), sim: { modus: 'zeit', dt: 2e-3, fenster: 3 }, ablauf: [{ t: 0.1, name: 'S1', aktion: 'klick' }], dauer: 0.1 + 3 * 0.47,
  oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  soll: [{ name: 'C1', groesse: 'u', wert: 12 * (1 - e(-3)) }, { name: 'R1', groesse: 'i', wert: 12 / 4700 * e(-3) }] });

// ---------------------------------------------------------------- Kondensator an einer Stromquelle
// Konstanter Strom I = 1 mA in C = 100 µF: du/dt = I/C = 10 V/s → nach 0,5 s: u_C = 5 V (Gerade statt e-Funktion)
// Ladung Q = I·t = 0,5 mAs = C·u
{
  const a = aufbau('Kondensator an Stromquelle');
  const g = a.b('IQ', 'G1', 80, 220, { I: 0.001 }), p1 = a.b('AM', 'P1', 200, 100), c1 = a.b('C', 'C1', 340, 220, { C: 100e-6 }, 90), p2 = a.b('VM', 'P2', 460, 220, {}, 90);
  a.d([g, 'a'], [80, 100], [p1, 'a']); a.d([p1, 'b'], [460, 100], [p2, 'a']); a.d([340, 100], [c1, 'a']); a.d([p2, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([c1, 'b'], [340, 340]);
  beispiele.push({ id: 'c-stromquelle', steckbrief: 'f3.konstantstrom', titel: N('Kondensator an einer Stromquelle', 'Condensateur alimenté par une source de courant'),
    text: N('Eine Stromquelle lädt C1 mit konstant 1 mA. Die Spannung steigt darum geradlinig um 10 V je Sekunde, es gibt keine Abflachung wie beim RC-Glied.',
      'Une source de courant charge C1 avec 1 mA constant. La tension croît donc linéairement de 10 V par seconde, sans ralentissement comme dans le circuit RC.'),
    frage: N('Wie lange dauert es bis 12 V, und wie ändert sich das bei doppeltem Strom?', 'Combien de temps faut-il pour atteindre 12 V, et que change un courant double ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 1 }, dauer: 0.5,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'C1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 0.001 * 0.5 / 100e-6 }, { name: 'C1', groesse: 'i', wert: 0.001 }] });
}

// ---------------------------------------------------------------- Zwei Kondensatoren in Reihe
// C_ges = 100·100/200 = 50 µF; τ = 1 kΩ · 50 µF = 50 ms; S1 bei 0,05 s, Auswertung 1τ später:
// u_ges = 12 · (1 − e^{−1}) = 7,585 V, je Kondensator 3,793 V; i = 12 mA · e^{−1} = 4,415 mA
{
  const a = aufbau('Kondensatoren in Reihe');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 1000 });
  const c1 = a.b('C', 'C1', 440, 160, { C: 100e-6 }, 90), c2 = a.b('C', 'C2', 440, 280, { C: 100e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [440, 100], [c1, 'a']); a.d([c1, 'b'], [c2, 'a']); a.d([c2, 'b'], [440, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'c-reihe', steckbrief: 'f3.kapazitaeten', titel: N('Zwei Kondensatoren in Reihe', 'Deux condensateurs en série'),
    text: N('Zwei gleiche Kondensatoren in Reihe wirken wie einer mit halber Kapazität. Darum halbiert sich die Zeitkonstante, jeder Kondensator erhält die halbe Spannung.',
      'Deux condensateurs identiques en série équivalent à un seul de capacité moitié. La constante de temps est donc divisée par deux et chaque condensateur reçoit la moitié de la tension.'),
    frage: N('Wie teilt sich die Spannung auf, wenn C2 nur 50 µF hat?', 'Comment se partage la tension si C2 ne vaut que 50 µF ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 2e-4, fenster: 0.4 }, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.1,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'C2', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 6 * (1 - e(-1)) }, { name: 'C2', groesse: 'u', wert: 6 * (1 - e(-1)) }, { name: 'R1', groesse: 'i', wert: 0.012 * e(-1) }] });
}

// ---------------------------------------------------------------- Zwei Kondensatoren parallel
// C_ges = 200 µF; τ = 1 kΩ · 200 µF = 0,2 s; S1 bei 0,05 s, Auswertung 1τ später:
// u_C = 7,585 V; i_R = 4,415 mA, je Kondensator 2,207 mA
{
  const a = aufbau('Kondensatoren parallel');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 1000 });
  const c1 = a.b('C', 'C1', 440, 220, { C: 100e-6 }, 90), c2 = a.b('C', 'C2', 560, 220, { C: 100e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [560, 100], [c2, 'a']); a.d([440, 100], [c1, 'a']); a.d([c2, 'b'], [560, 340], [80, 340], [g, 'b']); a.d([c1, 'b'], [440, 340]);
  beispiele.push({ id: 'c-parallel', steckbrief: 'f3.kapazitaeten', titel: N('Zwei Kondensatoren parallel', 'Deux condensateurs en parallèle'),
    text: N('Parallel geschaltete Kondensatoren addieren ihre Kapazitäten. Die Zeitkonstante verdoppelt sich, der Ladestrom teilt sich gleichmäßig auf beide auf.',
      'Des condensateurs en parallèle additionnent leurs capacités. La constante de temps double et le courant de charge se partage également entre les deux.'),
    frage: N('Welche Zeitkonstante ergibt sich mit drei gleichen Kondensatoren parallel?', 'Quelle constante de temps obtient-on avec trois condensateurs identiques en parallèle ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 1.2 }, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.25,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'C1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 12 * (1 - e(-1)) }, { name: 'R1', groesse: 'i', wert: 0.012 * e(-1) }, { name: 'C2', groesse: 'i', wert: 0.006 * e(-1) }] });
}

// ---------------------------------------------------------------- Umladen zwischen zwei Kondensatoren
// C1 = C2 = 100 µF, C1 auf 12 V, C2 leer; S1 schließt bei 0,05 s über R1 = 1 kΩ
// Endwert: Ladung bleibt erhalten → u = 12 · 100/200 = 6 V; τ = R · C1·C2/(C1 + C2) = 1 kΩ · 50 µF = 50 ms
// nach 1τ: u_C1 = 6 + 6·e^{−1} = 8,207 V; u_C2 = 6 − 6·e^{−1} = 3,793 V; i = 12 mA · e^{−1} = 4,415 mA
// Energie vorher ½·C·U² = 7,2 mJ, nachher 2 · ½·C·(6 V)² = 3,6 mJ – die Hälfte wird in R1 zu Wärme
{
  const a = aufbau('Umladen');
  const c1 = a.b('C', 'C1', 120, 220, { C: 100e-6, u0: 12 }, 90), s1 = a.b('Schalter', 'S1', 240, 100), r1 = a.b('R', 'R1', 380, 100, { R: 1000 }), c2 = a.b('C', 'C2', 500, 220, { C: 100e-6 }, 90);
  a.d([c1, 'a'], [120, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [500, 100], [c2, 'a']); a.d([c2, 'b'], [500, 340], [120, 340], [c1, 'b']);
  beispiele.push({ id: 'umladen', steckbrief: 'f3.umladen', titel: N('Umladen zwischen zwei Kondensatoren', 'Transfert de charge entre deux condensateurs'),
    text: N('C1 ist auf 12 V geladen, C2 ist leer. Nach dem Schließen von S1 fließt Ladung über R1, bis beide 6 V haben; dabei geht die Hälfte der gespeicherten Energie als Wärme verloren.',
      'C1 est chargé à 12 V, C2 est vide. Après la fermeture de S1, la charge passe par R1 jusqu’à ce que les deux aient 6 V ; la moitié de l’énergie stockée est alors perdue en chaleur.'),
    frage: N('Welche Endspannung stellt sich ein, wenn C2 dreimal so groß ist wie C1?', 'Quelle tension finale s’établit si C2 est trois fois plus grand que C1 ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 2e-4, fenster: 0.4 }, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.1,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'C2', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 6 + 6 * e(-1) }, { name: 'C2', groesse: 'u', wert: 6 - 6 * e(-1) }, { name: 'R1', groesse: 'i', wert: 0.012 * e(-1) }] });
}

// ---------------------------------------------------------------- RC-Glied als Verzögerung
// τ = 10 kΩ · 100 µF = 1 s; Schwelle 8 V: t = −τ · ln(1 − 8/12) = 1 s · ln 3 = 1,0986 s nach dem Einschalten
// dort u_C = 8 V, u_R = 4 V, i = 0,4 mA
beispiele.push({ id: 'rc-verzoegerung', steckbrief: 'f3.zeitkonstante', titel: N('RC-Glied als Zeitverzögerung', 'Circuit RC comme temporisation'),
  text: N('Eine nachgeschaltete Auswertung soll schalten, sobald u_C die Schwelle von 8 V erreicht. Mit τ = 1 s ist das nach t = τ · ln 3 = 1,1 s der Fall – so arbeiten einfache Zeitglieder.',
    'Un circuit d’évaluation doit basculer dès que u_C atteint le seuil de 8 V. Avec τ = 1 s, c’est le cas après t = τ · ln 3 = 1,1 s – c’est le principe des temporisations simples.'),
  frage: N('Wie muss R1 geändert werden, damit die Verzögerung 3 s beträgt?', 'Comment modifier R1 pour obtenir une temporisation de 3 s ?'),
  schaltung: kreis('Verzögerung', 12, 10000, ['C', 'C1', { C: 100e-6 }]), sim: { modus: 'zeit', dt: 2e-3, fenster: 6 }, ablauf: [{ t: 0.1, name: 'S1', aktion: 'klick' }], dauer: 0.1 + Math.log(3),
  oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'C1', groesse: 'u', wert: 8 }, { name: 'R1', groesse: 'u', wert: 4 }, { name: 'R1', groesse: 'i', wert: 0.0004 }] });

// ---------------------------------------------------------------- Entladen über eine Lampe
// C = 10 mF auf 12 V; Lampe 12 V / 6 W → R = 24 Ω; τ = 24 Ω · 10 mF = 0,24 s
// S1 bei 0,05 s, nach 1τ: u = 12 · e^{−1} = 4,415 V; i = 0,5 A · e^{−1} = 0,1839 A; P = 6 W · e^{−2} = 0,812 W
{
  const a = aufbau('Entladen über Lampe');
  const c1 = a.b('C', 'C1', 120, 220, { C: 0.01, u0: 12 }, 90), s1 = a.b('Schalter', 'S1', 240, 100), e1 = a.b('Lampe', 'E1', 380, 220, { Un: 12, Pn: 6 }, 90);
  a.d([c1, 'a'], [120, 100], [s1, 'a']); a.d([s1, 'b'], [380, 100], [e1, 'a']); a.d([e1, 'b'], [380, 340], [120, 340], [c1, 'b']);
  beispiele.push({ id: 'entladen-lampe', steckbrief: 'f3.rcglied', titel: N('Entladen über eine Lampe', 'Décharge dans une lampe'),
    text: N('Ein großer Kondensator entlädt sich über eine Lampe. Sie leuchtet beim Schließen hell auf und wird dann rasch dunkler, weil die Leistung mit e^{−2t/τ} abnimmt.',
      'Un gros condensateur se décharge dans une lampe. Elle s’allume vivement à la fermeture puis faiblit rapidement car la puissance décroît en e^{−2t/τ}.'),
    frage: N('Wie lange leuchtet die Lampe ungefähr, wenn man 5τ ansetzt?', 'Combien de temps la lampe brille-t-elle environ si l’on compte 5τ ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 1.5 }, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.29,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'E1', groesse: 'i' }, { name: 'E1', groesse: 'p' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 12 * e(-1) }, { name: 'E1', groesse: 'i', wert: 0.5 * e(-1) }, { name: 'E1', groesse: 'p', wert: 6 * e(-2) }] });
}

// ---------------------------------------------------------------- Blitzlicht-Prinzip
// Laden langsam über R1 = 10 kΩ (τ = 10 s), Entladen schnell über die Blitzröhre (Ersatz R2 = 1 Ω): τ = 1 Ω · 1 mF = 1 ms
// gespeicherte Energie W = ½ · 1 mF · (300 V)² = 45 J; nach 1τ: u = 300 · e^{−1} = 110,4 V; i = 300 A · e^{−1} = 110,4 A
{
  const a = aufbau('Blitzlicht');
  const g = a.b('UQ', 'G1', 80, 220, { U: 300 }), r1 = a.b('R', 'R1', 180, 80, { R: 10000 }), s1 = a.b('Wechsler', 'S1', 320, 100, {}, 0, true);
  const r2 = a.b('R', 'R2', 280, 220, { R: 1 }, 90), c1 = a.b('C', 'C1', 440, 220, { C: 1e-3 }, 90);
  a.d([g, 'a'], [80, 80], [r1, 'a']); a.d([r1, 'b'], [s1, 'b']); a.d([s1, 'c'], [r2, 'a']); a.d([s1, 'a'], [440, 100], [c1, 'a']);
  a.d([c1, 'b'], [440, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [280, 340]);
  beispiele.push({ id: 'blitz', steckbrief: 'f3.energie', titel: N('Blitzlicht-Prinzip', 'Principe du flash'),
    text: N('Der Kondensator wird über einen großen Widerstand langsam auf 300 V geladen und speichert 45 J. Beim Umschalten entlädt er sich in einer Millisekunde über die Blitzröhre (Ersatz R2) – der Strom erreicht Hunderte Ampere.',
      'Le condensateur est chargé lentement à 300 V par une grande résistance et stocke 45 J. Au basculement, il se décharge en une milliseconde dans le tube éclair (remplacé par R2) – le courant atteint des centaines d’ampères.'),
    frage: N('Welche mittlere Leistung gibt der Blitz ab, wenn die Energie in 5 ms umgesetzt wird?', 'Quelle puissance moyenne le flash fournit-il si l’énergie est libérée en 5 ms ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-5, fenster: 0.01, start: 'dc' }, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.003,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R2', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 300 * e(-1), tol: 0.02 }, { name: 'R2', groesse: 'i', wert: 300 * e(-1), tol: 0.02 }] });
}

// ---------------------------------------------------------------- Integrierglied (RC-Tiefpass am Rechteck)
// PWM 0 … 5 V, f = 1 kHz (T = 1 ms); τ = 10 kΩ · 1 µF = 10 ms = 10·T. Startwert u_C = 2,5 V (eingeschwungen).
// u_C ≈ Mittelwert 2,5 V mit kleinem Dreieck: Spitze-Spitze 5 V · tanh(T/(4τ)) = 0,125 V → Effektivwert ≈ 2,50 V; Mittelwert u_R = 0
beispiele.push({ id: 'integrierglied', steckbrief: 'f3.integrierglied', titel: N('Integrierglied: RC-Tiefpass am Rechteck', 'Intégrateur : passe-bas RC en signal rectangulaire'),
  text: N('Die Zeitkonstante ist zehnmal größer als die Periodendauer. Der Kondensator kommt nicht hinterher und glättet das Rechteck zu einem flachen Dreieck um den Mittelwert 2,5 V.',
    'La constante de temps est dix fois plus grande que la période. Le condensateur ne suit pas et lisse le rectangle en un triangle aplati autour de la valeur moyenne de 2,5 V.'),
  frage: N('Wie ändert sich das Dreieck, wenn die Frequenz auf 100 Hz gesenkt wird?', 'Comment évolue le triangle si la fréquence descend à 100 Hz ?'),
  schaltung: (() => { const a = aufbau('Integrierglied'), g = a.b('FG', 'G1', 80, 220, { form: 'pwm', Us: 5, f: 1000, tast: 0.5 }), r1 = a.b('R', 'R1', 240, 100, { R: 10000 }), c1 = a.b('C', 'C1', 400, 220, { C: 1e-6, u0: 2.5 }, 90);
    a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [400, 100], [c1, 'a']); a.d([c1, 'b'], [400, 340], [80, 340], [g, 'b']); return a.fertig(); })(),
  sim: { modus: 'zeit', dt: 5e-6, fenster: 0.005 }, dauer: 0.01,
  oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
  soll: [{ name: 'C1', groesse: 'Um', wert: 2.5, tol: 0.02 }, { name: 'C1', groesse: 'U', wert: 2.5, tol: 0.02 }, { name: 'R1', groesse: 'Um', wert: 0, abs: 0.05 }] });

// ---------------------------------------------------------------- Differenzierglied (RC-Hochpass am Rechteck)
// PWM 0 … 5 V, f = 100 Hz (T = 10 ms); C = 100 nF in Reihe, R = 1 kΩ: τ = 0,1 ms ≪ T/2
// u_R: Nadeln ±5 V bei jeder Flanke, Abklingen mit τ; Mittelwert u_R = 0, Mittelwert u_C = 2,5 V
// Effektivwert u_R = √(2 · 25 V² · τ/2 / T) = 5 V · √(τ/T) = 0,5 V
{
  const a = aufbau('Differenzierglied');
  const g = a.b('FG', 'G1', 80, 220, { form: 'pwm', Us: 5, f: 100, tast: 0.5 }), c1 = a.b('C', 'C1', 240, 100, { C: 100e-9 }), r1 = a.b('R', 'R1', 400, 220, { R: 1000 }, 90);
  a.d([g, 'a'], [80, 100], [c1, 'a']); a.d([c1, 'b'], [400, 100], [r1, 'a']); a.d([r1, 'b'], [400, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'differenzierglied', steckbrief: 'f3.differenzierglied', titel: N('Differenzierglied: RC-Hochpass am Rechteck', 'Dérivateur : passe-haut RC en signal rectangulaire'),
    text: N('Die Zeitkonstante ist sehr klein gegen die Halbperiode. An R1 erscheinen nur kurze positive und negative Nadeln bei jeder Flanke, der Gleichanteil bleibt am Kondensator.',
      'La constante de temps est très petite devant la demi-période. Aux bornes de R1 n’apparaissent que de brèves impulsions positives et négatives à chaque front, la composante continue reste sur le condensateur.'),
    frage: N('Was sieht man an R1, wenn τ viel größer als die Periodendauer wird?', 'Que voit-on aux bornes de R1 si τ devient bien plus grand que la période ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 2e-6, fenster: 0.02 }, dauer: 0.04,
    oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
    soll: [{ name: 'R1', groesse: 'Um', wert: 0, abs: 0.05 }, { name: 'C1', groesse: 'Um', wert: 2.5, tol: 0.03 }, { name: 'R1', groesse: 'U', wert: 0.5, tol: 0.03 }] });
}

// ---------------------------------------------------------------- Spule ausschalten mit hochohmigem Parallelwiderstand
// Ein bei 0 s: τ_ein = 1 H/100 Ω = 10 ms; aus bei 60 ms (6τ): I0 = 0,12 · (1 − e^{−6}) = 0,1197 A
// τ_aus = L/(R1 + R2) = 1/10 100 s = 99 µs; Spitze u_R2 = −I0 · 10 kΩ = −1197 V (100-fache Netzspannung!)
// nach τ_aus: i = I0 · e^{−1} = 44,04 mA; u_R2 = −440,4 V
{
  const a = aufbau('Abschaltspitze');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 200, 100), r2 = a.b('R', 'R2', 320, 220, { R: 10000 }, 90);
  const r1 = a.b('R', 'R1', 460, 160, { R: 100 }, 90), l1 = a.b('L', 'L1', 460, 280, { L: 1 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [460, 100], [r1, 'a']); a.d([320, 100], [r2, 'a']); a.d([r1, 'b'], [l1, 'a']);
  a.d([l1, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([r2, 'b'], [320, 340]);
  const I0 = 0.12 * (1 - e(-6));
  beispiele.push({ id: 'l-aus-spitze', steckbrief: 'f3.rlglied', titel: N('Abschaltspannung einer Spule', 'Surtension à l’ouverture d’une bobine'),
    text: N('Parallel zur Spule liegt nur ein hochohmiger Widerstand von 10 kΩ. Beim Öffnen von S1 treibt die Spule ihren Strom durch R2 und erzeugt kurz über 1000 V – ohne R2 wäre die Spitze noch höher und würde am Schalter einen Funken ziehen.',
      'Seule une résistance élevée de 10 kΩ est en parallèle avec la bobine. À l’ouverture de S1, la bobine force son courant dans R2 et produit brièvement plus de 1000 V – sans R2 la pointe serait encore plus haute et provoquerait une étincelle à l’interrupteur.'),
    frage: N('Wie lässt sich die Spitze mit einer Freilaufdiode vermeiden?', 'Comment éviter la pointe avec une diode de roue libre ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 2e-6, fenster: 0.002 }, ablauf: [{ t: 0, name: 'S1', aktion: 'klick' }, { t: 0.06, name: 'S1', aktion: 'klick' }], dauer: 0.06 + 1 / 10100,
    oszi: [{ name: 'L1', groesse: 'i' }, { name: 'R2', groesse: 'u' }],
    soll: [{ name: 'L1', groesse: 'i', wert: I0 * e(-1), tol: 0.03 }, { name: 'R2', groesse: 'u', wert: -I0 * e(-1) * 10000, tol: 0.03 }] });
}

// ---------------------------------------------------------------- Zwei Spulen in Reihe
// L_ges = 0,5 + 0,5 = 1 H; τ = 1 H/100 Ω = 10 ms; I_end = 0,12 A; S1 bei 10 ms, Auswertung 1τ später:
// i = 0,12 · (1 − e^{−1}) = 75,85 mA; u_L1 = u_L2 = 6 V · e^{−1} = 2,207 V
{
  const a = aufbau('Spulen in Reihe');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 100 });
  const l1 = a.b('L', 'L1', 440, 160, { L: 0.5 }, 90), l2 = a.b('L', 'L2', 440, 280, { L: 0.5 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [440, 100], [l1, 'a']); a.d([l1, 'b'], [l2, 'a']); a.d([l2, 'b'], [440, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'spulen-reihe', steckbrief: 'f3.rlglied', titel: N('Zwei Spulen in Reihe', 'Deux bobines en série'),
    text: N('Induktivitäten in Reihe addieren sich wie Widerstände. Mit 1 H und 100 Ω ergibt sich τ = 10 ms; beide Spulen teilen sich die Selbstinduktionsspannung zu gleichen Teilen.',
      'Les inductances en série s’additionnent comme des résistances. Avec 1 H et 100 Ω on obtient τ = 10 ms ; les deux bobines se partagent également la tension d’auto-induction.'),
    frage: N('Welche Zeitkonstante hätten die beiden Spulen parallel geschaltet?', 'Quelle constante de temps auraient les deux bobines en parallèle ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-4, fenster: 0.06 }, ablauf: [{ t: 0.01, name: 'S1', aktion: 'klick' }], dauer: 0.02,
    oszi: [{ name: 'L1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'R1', groesse: 'i', wert: 0.12 * (1 - e(-1)) }, { name: 'L1', groesse: 'u', wert: 6 * e(-1) }, { name: 'L2', groesse: 'u', wert: 6 * e(-1) }] });
}

// ---------------------------------------------------------------- Reale Spule mit verschiedenen Wicklungswiderständen
// L = 1 H mit R1 = 100 Ω bzw. R2 = 200 Ω: τ1 = 10 ms, I1 = 0,12 A; τ2 = 5 ms, I2 = 0,06 A
// S1 bei 10 ms, Auswertung 10 ms später: i1 = 0,12 · (1 − e^{−1}) = 75,85 mA; i2 = 0,06 · (1 − e^{−2}) = 51,88 mA
{
  const a = aufbau('Reale Spule einschalten');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100);
  const r1 = a.b('R', 'R1', 320, 160, { R: 100 }, 90), l1 = a.b('L', 'L1', 320, 280, { L: 1 }, 90), r2 = a.b('R', 'R2', 460, 160, { R: 200 }, 90), l2 = a.b('L', 'L2', 460, 280, { L: 1 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [460, 100], [r2, 'a']); a.d([320, 100], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([r2, 'b'], [l2, 'a']);
  a.d([l2, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([l1, 'b'], [320, 340]);
  beispiele.push({ id: 'reale-spule-ein', steckbrief: 'f3.zeitkonstante', titel: N('Reale Spulen mit verschiedenem Widerstand', 'Bobines réelles de résistances différentes'),
    text: N('Zwei gleiche Spulen mit 100 Ω und 200 Ω Wicklungswiderstand werden gleichzeitig eingeschaltet. Der größere Widerstand verkleinert den Endstrom und zugleich die Zeitkonstante τ = L/R.',
      'Deux bobines identiques de résistances 100 Ω et 200 Ω sont mises sous tension en même temps. La plus grande résistance réduit le courant final et aussi la constante de temps τ = L/R.'),
    frage: N('Warum steigt der Strom anfangs in beiden Zweigen gleich schnell an?', 'Pourquoi le courant croît-il au début aussi vite dans les deux branches ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-4, fenster: 0.06 }, ablauf: [{ t: 0.01, name: 'S1', aktion: 'klick' }], dauer: 0.02,
    oszi: [{ name: 'L1', groesse: 'i' }, { name: 'L2', groesse: 'i' }],
    soll: [{ name: 'L1', groesse: 'i', wert: 0.12 * (1 - e(-1)) }, { name: 'L2', groesse: 'i', wert: 0.06 * (1 - e(-2)) }] });
}

// ---------------------------------------------------------------- Schwingkreis, schwach gedämpft
// L = 10 mH, C = 10 µF, R = 2 Ω: ω0 = 3162,3 1/s; δ = R/(2L) = 100 1/s; ω_d = √(ω0² − δ²) = 3160,7 1/s
// erstes Maximum nach π/ω_d = 0,994 ms: u_C = 10 V · (1 + e^{−δπ/ω_d}) = 10 · (1 + 0,9054) = 19,05 V
{
  const a = aufbau('Schwach gedämpft');
  const g = a.b('UQ', 'G1', 80, 220, { U: 10 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 300, 100, { R: 2 });
  const l1 = a.b('L', 'L1', 420, 100, { L: 0.01 }), c1 = a.b('C', 'C1', 540, 220, { C: 10e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([l1, 'b'], [540, 100], [c1, 'a']); a.d([c1, 'b'], [540, 340], [80, 340], [g, 'b']);
  const wd = Math.sqrt(1e7 - 100 ** 2);
  beispiele.push({ id: 'schwingkreis-schwach', steckbrief: 'f3.schwingkreis', titel: N('Schwach gedämpfter Schwingkreis', 'Circuit oscillant faiblement amorti'),
    text: N('Mit nur 2 Ω Dämpfung schwingt die Kondensatorspannung fast bis auf den doppelten Endwert und pendelt viele Perioden lang um 10 V. Die Hüllkurve fällt mit e^{−δt}.',
      'Avec seulement 2 Ω d’amortissement, la tension du condensateur monte presque au double de la valeur finale et oscille pendant de nombreuses périodes autour de 10 V. L’enveloppe décroît en e^{−δt}.'),
    frage: N('Nach welcher Zeit ist die Schwingung auf etwa 1/e abgeklungen?', 'Au bout de combien de temps l’oscillation est-elle réduite à environ 1/e ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-6, fenster: 0.03 }, ablauf: [{ t: 0.001, name: 'S1', aktion: 'klick' }], dauer: 0.001 + Math.PI / wd,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 10 * (1 + e(-100 * Math.PI / wd)), tol: 0.02 }, { name: 'L1', groesse: 'i', wert: 0, abs: 0.02 }] });
}

// ---------------------------------------------------------------- Aperiodischer Grenzfall
// R = 2·√(L/C) = 2·√(0,01/10⁻⁵) = 63,25 Ω; δ = R/(2L) = ω0 = 3162,3 1/s
// u_C = U · (1 − (1 + δt)·e^{−δt}); i = U/L · t · e^{−δt}. Bei t = 1/δ = 0,316 ms: u_C = 10 · (1 − 2/e) = 2,642 V; i = 1000 A/s · 0,316 ms · e^{−1} = 0,1163 A
{
  const a = aufbau('Grenzfall');
  const Rg = 2 * Math.sqrt(0.01 / 10e-6), d = Rg / 0.02;
  const g = a.b('UQ', 'G1', 80, 220, { U: 10 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 300, 100, { R: Rg });
  const l1 = a.b('L', 'L1', 420, 100, { L: 0.01 }), c1 = a.b('C', 'C1', 540, 220, { C: 10e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([l1, 'b'], [540, 100], [c1, 'a']); a.d([c1, 'b'], [540, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'grenzfall', steckbrief: 'f3.daempfung', titel: N('Aperiodischer Grenzfall', 'Régime critique'),
    text: N('Mit R = 2·√(L/C) = 63,2 Ω erreicht die Kondensatorspannung ihren Endwert so schnell wie möglich, ohne überzuschwingen. Diese Dämpfung wählt man für Messwerke und Regelkreise.',
      'Avec R = 2·√(L/C) = 63,2 Ω, la tension du condensateur atteint sa valeur finale le plus vite possible sans dépassement. On choisit cet amortissement pour les appareils de mesure et les boucles de régulation.'),
    frage: N('Was ändert sich, wenn R1 auf 30 Ω verkleinert wird?', 'Que change une réduction de R1 à 30 Ω ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-6, fenster: 0.005 }, ablauf: [{ t: 0.001, name: 'S1', aktion: 'klick' }], dauer: 0.001 + 1 / d,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 10 * (1 - 2 * e(-1)), tol: 0.02 }, { name: 'L1', groesse: 'i', wert: 1000 / d * e(-1), tol: 0.02 }] });
}

// ---------------------------------------------------------------- Kriechfall (überdämpft)
// R = 200 Ω: δ = 10 000 1/s > ω0 = 3162,3 1/s; s_{1,2} = −δ ± √(δ² − ω0²) = −513,2 1/s und −19 487 1/s
// u_C = U · [1 − (s2·e^{s1·t} − s1·e^{s2·t})/(s2 − s1)]; bei t = 2 ms: u_C = 10 · (1 − 1,0270 · 0,3584) = 6,319 V
// i = U/(L·(s1 − s2)) · (e^{s1·t} − e^{s2·t}) = 10/(0,01 · 18 974) · 0,3584 = 18,89 mA
{
  const a = aufbau('Kriechfall');
  const g = a.b('UQ', 'G1', 80, 220, { U: 10 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 300, 100, { R: 200 });
  const l1 = a.b('L', 'L1', 420, 100, { L: 0.01 }), c1 = a.b('C', 'C1', 540, 220, { C: 10e-6 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([l1, 'b'], [540, 100], [c1, 'a']); a.d([c1, 'b'], [540, 340], [80, 340], [g, 'b']);
  const w = Math.sqrt(1e8 - 1e7), p1 = -1e4 + w, p2 = -1e4 - w, t = 0.002;
  beispiele.push({ id: 'kriechfall', steckbrief: 'f3.daempfung', titel: N('Kriechfall (überdämpft)', 'Régime apériodique (suramorti)'),
    text: N('Bei starker Dämpfung schwingt der Kreis nicht mehr. Die Kondensatorspannung kriecht langsamer als im Grenzfall auf 10 V, der Strom hat nur einen einzigen Buckel.',
      'Avec un fort amortissement, le circuit n’oscille plus. La tension du condensateur rampe vers 10 V plus lentement qu’en régime critique, le courant ne présente qu’une seule bosse.'),
    frage: N('Warum ist der Kriechfall langsamer als der aperiodische Grenzfall?', 'Pourquoi le régime suramorti est-il plus lent que le régime critique ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 2e-6, fenster: 0.012 }, ablauf: [{ t: 0.001, name: 'S1', aktion: 'klick' }], dauer: 0.001 + t,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 10 * (1 - (p2 * e(p1 * t) - p1 * e(p2 * t)) / (p2 - p1)), tol: 0.02 },
      { name: 'L1', groesse: 'i', wert: 10 / (0.01 * (p1 - p2)) * (e(p1 * t) - e(p2 * t)), tol: 0.02 }] });
}

// ---------------------------------------------------------------- Energie in Kondensator und Spule
// Nach 1 s (10τ bzw. 100τ) eingeschwungen: u_C = 12 V, i_L = 12/100 = 0,12 A
// W_C = ½·C·U² = ½ · 1 mF · 144 V² = 72 mJ; W_L = ½·L·I² = ½ · 1 H · 0,0144 A² = 7,2 mJ
{
  const a = aufbau('Energie C und L');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100);
  const r1 = a.b('R', 'R1', 320, 160, { R: 100 }, 90), c1 = a.b('C', 'C1', 320, 280, { C: 1e-3 }, 90), r2 = a.b('R', 'R2', 460, 160, { R: 100 }, 90), l1 = a.b('L', 'L1', 460, 280, { L: 1 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [460, 100], [r2, 'a']); a.d([320, 100], [r1, 'a']); a.d([r1, 'b'], [c1, 'a']); a.d([r2, 'b'], [l1, 'a']);
  a.d([l1, 'b'], [460, 340], [80, 340], [g, 'b']); a.d([c1, 'b'], [320, 340]);
  beispiele.push({ id: 'energie', steckbrief: 'f3.energie', titel: N('Energie in Kondensator und Spule', 'Énergie dans le condensateur et la bobine'),
    text: N('Im eingeschwungenen Zustand speichert C1 bei 12 V die Energie ½·C·U² = 72 mJ im elektrischen Feld, L1 bei 0,12 A die Energie ½·L·I² = 7,2 mJ im Magnetfeld. Der Kondensator hält seine Energie nach dem Abschalten, die Spule gibt sie sofort wieder ab.',
      'En régime établi, C1 stocke sous 12 V l’énergie ½·C·U² = 72 mJ dans le champ électrique, L1 avec 0,12 A l’énergie ½·L·I² = 7,2 mJ dans le champ magnétique. Le condensateur garde son énergie après l’ouverture, la bobine la restitue immédiatement.'),
    frage: N('Wie ändern sich die beiden Energien, wenn die Quellenspannung verdoppelt wird?', 'Comment varient les deux énergies si la tension de la source est doublée ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 1.2 }, ablauf: [{ t: 0, name: 'S1', aktion: 'klick' }], dauer: 1,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 12 }, { name: 'L1', groesse: 'i', wert: 0.12 }, { name: 'R1', groesse: 'i', wert: 0, abs: 1e-4 }] });
}

// ================================================================ Erweiterung 0.11: Freilaufdiode, Anfangsstrom, Ersatzquelle, Umpolen, Rechteck mit h = τ
// ---------------------------------------------------------------- Spule ausschalten mit Freilaufdiode
// R1 = 100 Ω, L1 = 1 H (τ = L/R = 10 ms), U = 12 V; S1 schließt bei 0 s und öffnet bei 0,1 s (dann i = 0,12 A eingeschwungen)
// Nach dem Öffnen treibt die Spule den Strom über D1 weiter: L · di/dt = −(R · i + U_F) → i = (I_0 + U_F/R) · e^{−t/τ} − U_F/R
// 1τ nach dem Öffnen: i = (0,12 + 0,007) A · e^{−1} − 0,007 A = 39,72 mA; Spulenspannung u_L = −(R · i + U_F) = −(3,972 + 0,7) V = −4,672 V
// Ohne Diode wäre der Strom schlagartig null und die Abschaltspannung sehr hoch; mit Diode bleibt sie bei −0,7 V an den Klemmen von R1 und L1
{
  const a = aufbau('Freilaufdiode');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 440, 160, { R: 100 }, 90), l1 = a.b('L', 'L1', 440, 280, { L: 1 }, 90);
  a.b('f7.D', 'D1', 320, 220, {}, 270);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [440, 100], [r1, 'a']); a.d([r1, 'b'], [l1, 'a']); a.d([l1, 'b'], [440, 340], [80, 340], [g, 'b']);
  a.d([320, 100], [320, 180]); a.d([320, 260], [320, 340]);
  const i = (0.12 + 0.007) * e(-1) - 0.007;
  beispiele.push({ id: 'l-aus-freilaufdiode', steckbrief: 'f3.freilaufdiode', titel: N('Spule ausschalten mit Freilaufdiode', 'Ouverture d’une bobine avec diode de roue libre'),
    text: N('Beim Öffnen von S1 will die Spule ihren Strom weitertreiben. Die Freilaufdiode D1 übernimmt ihn: der Strom klingt mit τ = L/R = 10 ms ab, und an der Spule entsteht keine gefährliche Spannungsspitze.',
      'À l’ouverture de S1, la bobine tend à maintenir son courant. La diode de roue libre D1 le reprend : le courant décroît avec τ = L/R = 10 ms et aucune surtension dangereuse n’apparaît aux bornes de la bobine.'),
    frage: N('Warum dauert das Abklingen mit einer Diode länger als mit einem großen Freilaufwiderstand?', 'Pourquoi la décroissance dure-t-elle plus longtemps avec une diode qu’avec une grande résistance de roue libre ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-4, fenster: 0.15 }, ablauf: [{ t: 0, name: 'S1', aktion: 'klick' }, { t: 0.1, name: 'S1', aktion: 'klick' }], dauer: 0.11,
    oszi: [{ name: 'L1', groesse: 'i' }, { name: 'L1', groesse: 'u' }, { name: 'D1', groesse: 'i' }],
    soll: [{ name: 'L1', groesse: 'i', wert: i, tol: 0.01 }, { name: 'D1', groesse: 'i', wert: i, tol: 0.01 }, { name: 'L1', groesse: 'u', wert: -(100 * i + 0.7), tol: 0.01 }] });
}

// ---------------------------------------------------------------- Spule mit Anfangsstrom
// L1 = 1 H führt zu Beginn i_0 = 0,12 A (gespeicherte Energie W = ½ · L · i_0² = 7,2 mJ) und ist nur an R1 = 100 Ω angeschlossen
// i(t) = i_0 · e^{−t/τ}, τ = L/R = 10 ms; nach 1τ: i = 0,12 A · e^{−1} = 44,15 mA; u_R1 = 4,415 V
// Energie, die R1 bis dahin in Wärme umgesetzt hat: W_0 · (1 − e^{−2}) = 7,2 mJ · 0,8647 = 6,23 mJ
{
  const a = aufbau('Spule mit Anfangsstrom');
  a.b('f3.L0', 'L1', 440, 220, { L: 1, i0: 0.12 }, 90); a.b('R', 'R1', 300, 220, { R: 100 }, 270);
  a.d([440, 180], [440, 100], [300, 100], [300, 180]); a.d([440, 260], [440, 340], [300, 340], [300, 260]);
  beispiele.push({ id: 'l-anfangsstrom', steckbrief: 'f3.anfangsstrom', titel: N('Spule mit Anfangsstrom', 'Bobine avec courant initial'),
    text: N('Die Spule führt zu Beginn schon 0,12 A und hat damit 7,2 mJ im Magnetfeld gespeichert. Ohne Quelle treibt sie den Strom durch R1 weiter, bis die Energie in Wärme umgesetzt ist: i fällt mit τ = L/R = 10 ms.',
      'La bobine conduit déjà 0,12 A au départ et a stocké 7,2 mJ dans son champ magnétique. Sans source, elle maintient le courant dans R1 jusqu’à ce que l’énergie soit transformée en chaleur : i décroît avec τ = L/R = 10 ms.'),
    frage: N('Wie lange dauert es, bis nur noch 1 % des Anfangsstroms fließt?', 'Combien de temps faut-il pour que le courant tombe à 1 % de sa valeur initiale ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-4, fenster: 0.05 }, dauer: 0.01,
    oszi: [{ name: 'L1', groesse: 'i' }, { name: 'R1', groesse: 'u' }],
    soll: [{ name: 'L1', groesse: 'i', wert: 0.12 * e(-1), tol: 0.01 }, { name: 'R1', groesse: 'u', wert: 12 * e(-1), tol: 0.01 }] });
}

// ---------------------------------------------------------------- Laden über einen Spannungsteiler (Ersatzspannungsquelle)
// R1 = R2 = 1 kΩ, C1 = 100 µF, U = 12 V. Ersatzquelle für C1: U_0 = U · R2/(R1 + R2) = 6 V, R_i = R1 ∥ R2 = 500 Ω → τ = R_i · C = 50 ms
// 1τ nach dem Schließen: u_C = 6 V · (1 − e^{−1}) = 3,793 V; i_R2 = 3,793 mA; i_R1 = (12 − 3,793) V/1 kΩ = 8,207 mA
{
  const a = aufbau('Laden über Teiler');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 1000 }),
    c1 = a.b('C', 'C1', 440, 220, { C: 100e-6 }, 90), r2 = a.b('R', 'R2', 560, 220, { R: 1000 }, 90);
  a.d([g, 'a'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [560, 100], [r2, 'a']); a.d([440, 100], [c1, 'a']);
  a.d([r2, 'b'], [560, 340], [80, 340], [g, 'b']); a.d([c1, 'b'], [440, 340]);
  const uc = 6 * (1 - e(-1));
  beispiele.push({ id: 'rc-teiler-laden', steckbrief: 'f3.ersatzquelle', titel: N('Kondensator am belasteten Teiler laden', 'Charge d’un condensateur sur un diviseur chargé'),
    text: N('C1 lädt nicht auf 12 V, sondern nur auf die Leerlaufspannung des Teilers (6 V), und zwar mit τ = (R1 ∥ R2) · C = 50 ms. Der Kondensator „sieht“ eine Ersatzspannungsquelle mit 6 V und 500 Ω Innenwiderstand.',
      'C1 ne se charge pas à 12 V mais seulement à la tension à vide du diviseur (6 V), avec τ = (R1 ∥ R2) · C = 50 ms. Le condensateur « voit » une source de tension équivalente de 6 V et de résistance interne 500 Ω.'),
    frage: N('Auf welche Spannung und mit welcher Zeitkonstante lädt C1, wenn R2 = 3 kΩ ist?', 'À quelle tension et avec quelle constante de temps C1 se charge-t-il si R2 = 3 kΩ ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 5e-4, fenster: 0.3 }, ablauf: [{ t: 0.05, name: 'S1', aktion: 'klick' }], dauer: 0.1,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'R2', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: uc }, { name: 'R2', groesse: 'i', wert: uc / 1000 }, { name: 'R1', groesse: 'i', wert: (12 - uc) / 1000 }] });
}

// ---------------------------------------------------------------- Kondensator umpolen
// C1 = 100 µF ist auf +12 V vorgeladen; S1 legt ihn über R1 = 1 kΩ an die umgekehrt gepolte Quelle (−12 V am oberen Anschluss), τ = 0,1 s
// u_C = −12 V + 24 V · e^{−t/τ}; Nulldurchgang nach τ · ln 2 = 69,3 ms; 1τ nach dem Schließen: u_C = −12 + 24 · 0,3679 = −3,171 V
// i_R1 (von links nach rechts) = (−12 V − u_C)/R1 = −8,829 mA; Anfangsstrom −24 mA (doppelt so groß wie beim Laden aus 0 V)
{
  const a = aufbau('Kondensator umpolen');
  const g = a.b('UQ', 'G1', 80, 220, { U: 12 }, 180), s1 = a.b('Schalter', 'S1', 180, 100), r1 = a.b('R', 'R1', 320, 100, { R: 1000 }), c1 = a.b('C', 'C1', 440, 220, { C: 100e-6, u0: 12 }, 90);
  a.d([g, 'b'], [80, 100], [s1, 'a']); a.d([s1, 'b'], [r1, 'a']); a.d([r1, 'b'], [440, 100], [c1, 'a']); a.d([c1, 'b'], [440, 340], [80, 340], [g, 'a']);
  const uc = -12 + 24 * e(-1);
  beispiele.push({ id: 'c-umpolen', steckbrief: 'f3.rcglied', titel: N('Kondensator umpolen', 'Inversion de la charge d’un condensateur'),
    text: N('C1 trägt anfangs +12 V. Die Quelle ist umgekehrt angeschlossen, darum lädt er über null hinaus auf −12 V um. Die Kurve verläuft nach derselben e-Funktion, nur über die doppelte Spannungsdifferenz von 24 V.',
      'C1 porte au départ +12 V. La source est branchée en sens inverse ; il se recharge donc en passant par zéro jusqu’à −12 V. La courbe suit la même exponentielle, mais sur une différence de tension double de 24 V.'),
    frage: N('Wann ist der Kondensator gerade leer?', 'À quel instant le condensateur est-il exactement déchargé ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-3, fenster: 0.6 }, ablauf: [{ t: 0.1, name: 'S1', aktion: 'klick' }], dauer: 0.2,
    oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'C1', groesse: 'u', wert: uc }, { name: 'R1', groesse: 'i', wert: (-12 - uc) / 1000 }] });
}

// ---------------------------------------------------------------- RC-Glied am Rechteck mit Halbperiode h = τ
// PWM 0 … 5 V, Tastgrad 0,5, f = 500 Hz → h = 1 ms = τ (R = 1 kΩ, C = 1 µF): C1 wird weder voll geladen noch ganz entladen
// Eingeschwungen: u_max = U/(1 + e^{−1}) = 3,655 V am Ende der Ladephase, u_min = U · e^{−1}/(1 + e^{−1}) = 1,345 V am Ende der Entladephase; Mittelwert 2,5 V
// Auswertung bei t = 39,5 ms, mitten in der Entladephase (0,5τ nach ihrem Beginn): u_C = u_max · e^{−0,5} = 2,217 V
{
  const a = aufbau('Rechteck h = tau');
  const g = a.b('FG', 'G1', 80, 220, { form: 'pwm', Us: 5, f: 500, tast: 0.5 }), r1 = a.b('R', 'R1', 240, 100, { R: 1000 }), c1 = a.b('C', 'C1', 400, 220, { C: 1e-6 }, 90);
  a.d([g, 'a'], [80, 100], [r1, 'a']); a.d([r1, 'b'], [400, 100], [c1, 'a']); a.d([c1, 'b'], [400, 340], [80, 340], [g, 'b']);
  beispiele.push({ id: 'rc-rechteck-tau', steckbrief: 'f3.rcglied', titel: N('RC-Glied am Rechteck: Halbperiode gleich τ', 'Circuit RC en signal rectangulaire : demi-période égale à τ'),
    text: N('Jede Halbperiode dauert nur eine Zeitkonstante. C1 pendelt darum eingeschwungen zwischen 1,35 V und 3,65 V um den Mittelwert 2,5 V – ein Zwischenzustand zwischen vollem Umladen und Glättung.',
      'Chaque demi-période ne dure qu’une constante de temps. En régime établi, C1 oscille donc entre 1,35 V et 3,65 V autour de la valeur moyenne 2,5 V – un état intermédiaire entre recharge complète et lissage.'),
    frage: N('Zwischen welchen Werten pendelt u_C bei h = 0,1 τ?', 'Entre quelles valeurs oscille u_C pour h = 0,1 τ ?'),
    schaltung: a.fertig(), sim: { modus: 'zeit', dt: 1e-5, fenster: 0.004 }, dauer: 0.0395,
    oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
    soll: [{ name: 'C1', groesse: 'u', wert: 5 / (1 + e(-1)) * e(-0.5), tol: 0.01 }, { name: 'C1', groesse: 'Um', wert: 2.5, tol: 0.01 }] });
}

// ================================================================ Bibliothek: Themen, Stufen, Stichworte, Reihenfolge
const THEMEN = {
  laden: N('Kondensator laden und entladen', 'Charge et décharge du condensateur'),
  rc: N('RC-Schaltungen in der Praxis', 'Circuits RC en pratique'),
  rechteck: N('RC- und RL-Glied am Rechteck', 'Circuits RC et RL en signal rectangulaire'),
  rl: N('Spule ein- und ausschalten', 'Fermeture et ouverture sur une bobine'),
  schwing: N('Schwingkreis und Energie', 'Circuit oscillant et énergie'),
};
const META = [
  ['c-laden', 'laden', 1, ['Kondensator laden', 'Ladekurve', 'e-Funktion', 'Zeitkonstante', 'tau', '63 %']],
  ['c-entladen', 'laden', 1, ['Kondensator entladen', 'Entladekurve', 'e-Funktion', 'Umschalter']],
  ['c-umpolen', 'laden', 2, ['Umpolen', 'Umladen', 'Vorladung', 'Anfangsspannung', 'Nulldurchgang']],
  ['c-laden-3tau', 'laden', 1, ['Ladekurve', '5 tau', 'voll geladen', 'Zeitkonstante', '95 %']],
  ['tau-vergleich', 'laden', 2, ['Zeitkonstante', 'Vergleich', 'Kapazität', 'schneller laden']],
  ['c-stromquelle', 'laden', 2, ['Konstantstrom', 'Stromquelle', 'linear laden', 'Rampe', 'Sägezahn']],
  ['c-reihe', 'rc', 2, ['Kondensatoren in Reihe', 'Ersatzkapazität', 'Reihenschaltung C']],
  ['c-parallel', 'rc', 1, ['Kondensatoren parallel', 'Ersatzkapazität', 'Kapazitäten addieren']],
  ['rc-verzoegerung', 'rc', 2, ['Verzögerung', 'Zeitglied', 'Timer', 'Schwelle', 'Einschaltverzögerung']],
  ['entladen-lampe', 'rc', 1, ['Entladen', 'Lampe', 'Goldcap', 'Pufferkondensator', 'nachleuchten']],
  ['umladen', 'rc', 3, ['Umladen', 'Ladungsausgleich', 'Ladungserhaltung', 'Energieverlust']],
  ['rc-teiler-laden', 'rc', 3, ['Ersatzspannungsquelle', 'Spannungsteiler', 'Thevenin', 'Zeitkonstante', 'Innenwiderstand']],
  ['blitz', 'rc', 2, ['Blitzlicht', 'Blitz', 'Fotoblitz', 'Energiespeicher', 'Impulsentladung']],
  ['rc-rechteck', 'rechteck', 2, ['Rechteck', 'Funktionsgenerator', 'RC-Glied', 'Laden und Entladen', 'PWM']],
  ['rc-rechteck-tau', 'rechteck', 2, ['Rechteck', 'Halbperiode', 'Zeitkonstante', 'eingeschwungen', 'Mittelwert']],
  ['integrierglied', 'rechteck', 3, ['Integrierglied', 'Tiefpass', 'Glättung', 'Dreieck', 'Mittelwert']],
  ['differenzierglied', 'rechteck', 3, ['Differenzierglied', 'Hochpass', 'Nadelimpulse', 'Flanken', 'Koppelkondensator']],
  ['rl-rechteck', 'rechteck', 2, ['Rechteck', 'RL-Glied', 'Spule', 'Funktionsgenerator', 'Stromverlauf']],
  ['l-ein', 'rl', 1, ['Spule einschalten', 'Einschaltstrom', 'Selbstinduktion', 'Zeitkonstante L/R']],
  ['spulen-reihe', 'rl', 2, ['Spulen in Reihe', 'Induktivitäten addieren', 'Ersatzinduktivität']],
  ['reale-spule-ein', 'rl', 2, ['reale Spule', 'Wicklungswiderstand', 'Zeitkonstante', 'Endstrom']],
  ['l-aus', 'rl', 2, ['Spule ausschalten', 'Freilauf', 'Abschaltspannung', 'Induktionsspannung']],
  ['l-aus-spitze', 'rl', 3, ['Abschaltspitze', 'Überspannung', 'Funken', 'Relaisspule', 'Freilaufdiode']],
  ['l-aus-freilaufdiode', 'rl', 2, ['Freilaufdiode', 'Spule ausschalten', 'Relais', 'Schutzdiode', 'Abklingen']],
  ['l-anfangsstrom', 'rl', 3, ['Anfangsstrom', 'Spule', 'magnetische Energie', 'Abklingen', 'Anfangsbedingung']],
  ['schwingkreis', 'schwing', 2, ['Schwingkreis', 'gedämpfte Schwingung', 'Überschwingen', 'LC']],
  ['schwingkreis-schwach', 'schwing', 2, ['Schwingkreis', 'schwach gedämpft', 'Hüllkurve', 'Abklingen']],
  ['grenzfall', 'schwing', 3, ['aperiodischer Grenzfall', 'kritische Dämpfung', 'ohne Überschwingen']],
  ['kriechfall', 'schwing', 3, ['Kriechfall', 'überdämpft', 'aperiodisch', 'starke Dämpfung']],
  ['energie', 'schwing', 1, ['Energie', 'Feldenergie', 'Kondensator', 'Spule', 'Energiespeicher']],
];
{
  const nach = new Map(beispiele.map((b) => [b.id, b]));
  if (nach.size !== META.length || META.some(([id]) => !nach.has(id))) throw new Error('f3: Bibliotheksliste unvollständig');
  beispiele.length = 0;
  for (const [id, th, stufe, stichworte] of META) beispiele.push(Object.assign(nach.get(id), { thema: THEMEN[th], stufe, stichworte }));
}

export default {
  id: 'f3', name: N('Schaltvorgänge', 'Régimes transitoires'),
  gruppen: [{ id: 'speicher', name: N('Energiespeicher', 'Accumulateurs d’énergie') }], bauteile, beispiele, steckbriefe,
};
