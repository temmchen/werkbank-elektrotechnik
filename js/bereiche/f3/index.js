// Bereich f3: Schaltvorgänge an Kondensator und Spule (Zeitverlauf).
import { aufbau, N } from '../f2/aufbau.js';
import steckbriefe from './steckbriefe.js';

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

export default {
  id: 'f3', name: N('Schaltvorgänge', 'Régimes transitoires'),
  gruppen: [], bauteile: [], beispiele, steckbriefe,
};
