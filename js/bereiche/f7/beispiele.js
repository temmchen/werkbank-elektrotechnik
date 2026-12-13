// Beispiele Elektronik. Sollwerte von Hand mit den Formeln gerechnet (Rechnung als Kommentar über dem Beispiel).
// Halbleiter laufen im Zeitverlauf; bei Gleichstrom zählen Augenblickswerte am Ende (u, i), bei Wechselstrom Kennwerte
// über die letzte Periode (U, I effektiv, Um, Im Mittelwert).
const N = (de, fr) => ({ de, fr });
let nr = 0;
const B = (id, typ, x, y, name, p = {}, dreh = 0) => ({ id, typ, x, y, dreh, name, p });
const D = (...punkte) => ({ id: 'w' + (++nr), punkte });
const S = (titel, bauteile, draehte) => ({ format: 'wbe', version: 1, titel, bauteile, draehte });
const GLEICH = { modus: 'zeit', dt: 1e-4, fenster: 0.01 };
const NETZ = { modus: 'zeit', dt: 5e-5, fenster: 0.04 };

// Masse an (x, y): Anschluss liegt 20 darüber
const M = (x, y) => B('gnd' + x + '_' + y, 'Masse', x, y + 20, '');

// Steuerkreis mit Schalter, Gate-/Basiswiderstand und Pull-down (Muster für Transistor-, MOSFET- und IGBT-Schalter)
// Quelle G2 (x=120), Schalter S1, Vorwiderstand R2 zum Steueranschluss bei (340,160), R3 vom Schalterausgang nach unten
const steuerkreis = (U, RV, mitPullDown) => ({
  teile: [B('g2', 'UQ', 120, 180, 'G2', { U }), B('s1', 'Schalter', 200, 140, 'S1'), B('r2', 'R', 300, 160, 'R2', { R: RV }),
    ...(mitPullDown ? [B('r3', 'R', 240, 200, 'R3', { R: 10000 }, 90)] : [])],
  draehte: [D([120, 140], [160, 140]), D([240, 140], [260, 140], [260, 160]), D([120, 220], [120, 240]), ...(mitPullDown ? [D([240, 140], [240, 160])] : [])],
});

const beispiele = [];

// 1 Diode mit Vorwiderstand
// I = (U − U_F) / R = (5 V − 0,7 V) / 220 Ω = 19,55 mA; U_D = U_F = 0,7 V; Sperrrichtung: I ≈ 0
beispiele.push({
  id: 'diode_arbeitspunkt', titel: N('Diode mit Vorwiderstand', 'Diode avec résistance série'),
  text: N('Links leitet D1 in Durchlassrichtung, rechts sperrt D2. Der Vorwiderstand begrenzt den Strom; an der leitenden Diode liegt nur die Schleusenspannung.',
    'À gauche, D1 conduit en sens direct, à droite D2 est bloquée. La résistance série limite le courant ; la diode passante ne présente que sa tension de seuil.'),
  frage: N('Was passiert, wenn du R1 auf 0 Ω stellst?', 'Que se passe-t-il si tu règles R1 à 0 Ω ?'),
  schaltung: S('Diode mit Vorwiderstand', [B('g1', 'UQ', 0, 140, 'G1', { U: 5 }), B('r1', 'R', 120, 80, 'R1', { R: 220 }, 90), B('d1', 'f7.D', 120, 160, 'D1', {}, 90),
    B('r2', 'R', 240, 80, 'R2', { R: 220 }, 90), B('d2', 'f7.D', 240, 160, 'D2', {}, 270), M(0, 240)],
  [D([0, 100], [0, 40], [240, 40]), D([0, 180], [0, 240], [240, 240]), D([120, 200], [120, 240]), D([240, 200], [240, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'D1', groesse: 'u' }, { name: 'D1', groesse: 'i' }],
  soll: [{ name: 'D1', groesse: 'i', wert: 0.019545 }, { name: 'D1', groesse: 'u', wert: 0.7 }, { name: 'D2', groesse: 'i', wert: 0, abs: 1e-6 }],
});

// 2 LED an 5 V, 12 V, 24 V
// I = (U − U_F) / R_V: rot (5 − 1,8) / 160 = 20,0 mA; grün (12 − 2,2) / 510 = 19,22 mA; blau (24 − 3,0) / 1100 = 19,09 mA
beispiele.push({
  id: 'led_vorwiderstand', titel: N('LED mit Vorwiderstand an 5 V, 12 V und 24 V', 'LED avec résistance série sous 5 V, 12 V et 24 V'),
  text: N('Drei LEDs verschiedener Farbe an drei Spannungen. Der Vorwiderstand ist jeweils so gewählt, dass etwa 20 mA fließen: R_V = (U − U_F) / I_F.',
    'Trois LED de couleurs différentes sous trois tensions. Chaque résistance série est choisie pour environ 20 mA : R_V = (U − U_F) / I_F.'),
  frage: N('Welcher Vorwiderstand wäre für eine weiße LED an 12 V nötig?', 'Quelle résistance série faudrait-il pour une LED blanche sous 12 V ?'),
  schaltung: S('LED mit Vorwiderstand', [
    B('g1', 'UQ', 0, 140, 'G1', { U: 5 }), B('r1', 'R', 120, 80, 'R1', { R: 160 }, 90), B('d1', 'f7.LED', 120, 160, 'D1', { farbe: 'rot' }, 90),
    B('g2', 'UQ', 240, 140, 'G2', { U: 12 }), B('r2', 'R', 360, 80, 'R2', { R: 510 }, 90), B('d2', 'f7.LED', 360, 160, 'D2', { farbe: 'gruen' }, 90),
    B('g3', 'UQ', 480, 140, 'G3', { U: 24 }), B('r3', 'R', 600, 80, 'R3', { R: 1100 }, 90), B('d3', 'f7.LED', 600, 160, 'D3', { farbe: 'blau' }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [120, 40]), D([240, 100], [240, 40], [360, 40]), D([480, 100], [480, 40], [600, 40]),
    D([0, 180], [0, 240], [600, 240]), D([240, 180], [240, 240]), D([480, 180], [480, 240]),
    D([120, 200], [120, 240]), D([360, 200], [360, 240]), D([600, 200], [600, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'D1', groesse: 'i' }, { name: 'D2', groesse: 'i' }, { name: 'D3', groesse: 'i' }],
  soll: [{ name: 'D1', groesse: 'i', wert: 0.02 }, { name: 'D2', groesse: 'i', wert: 0.019216 }, { name: 'D3', groesse: 'i', wert: 0.019091 }],
});

// 3 Z-Diode als Spannungsstabilisierung (S1 schaltet die Last zu)
// mit Last: U_Z = 5,1 V; I_L = U_Z / R_L = 5,1 / 330 = 15,45 mA; I_ges = (12 − 5,1) / 220 = 31,36 mA; I_Z = 31,36 − 15,45 = 15,91 mA
// Strom der Z-Diode zählt von Anode nach Katode, fließt hier also negativ.
beispiele.push({
  id: 'zdiode_stabilisierung', titel: N('Z-Diode als Spannungsstabilisierung', 'Diode Zener comme stabilisateur de tension'),
  text: N('Die Z-Diode hält die Spannung an der Last bei etwa 5,1 V (Anzeige P1). S1 schaltet die Last zu: der Strom durch R1 bleibt fast gleich, er teilt sich nur anders auf.',
    'La diode Zener maintient la tension de charge à environ 5,1 V (affichage P1). S1 branche la charge : le courant dans R1 reste presque le même, il se répartit autrement.'),
  frage: N('Was passiert, wenn R_L kleiner als 162 Ω wird?', 'Que se passe-t-il si R_L devient inférieure à 162 Ω ?'),
  schaltung: S('Z-Diode', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('r1', 'R', 100, 40, 'R1', { R: 220 }), B('z1', 'f7.Z', 200, 140, 'D1', { UZ: 5.1, rZ: 0.5 }, 270),
    B('p1', 'VM', 320, 140, 'P1', {}, 90), B('s1', 'Schalter', 460, 80, 'S1', {}, 90), B('rl', 'R', 460, 160, 'R2', { R: 330 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [460, 40]), D([200, 40], [200, 100]), D([320, 40], [320, 100]), D([0, 180], [0, 240], [460, 240]),
    D([200, 180], [200, 240]), D([320, 180], [320, 240]), D([460, 200], [460, 240])]),
  sim: GLEICH, ablauf: [{ t: 0.005, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'P1', groesse: 'u' }, { name: 'R1', groesse: 'i' }, { name: 'R2', groesse: 'i' }],
  soll: [{ name: 'R2', groesse: 'i', wert: 0.015455 }, { name: 'R1', groesse: 'i', wert: 0.031364 }, { name: 'D1', groesse: 'i', wert: -0.015909 }],
});

// 4 M1 mit ohmscher Last (ideale Diode U_F = 0)
// U_d = √2 · U / π = 0,45 · 12 V = 5,40 V; I_d = 5,40 V / 100 Ω = 54,0 mA; U_eff = Û / 2 = 12 · √2 / 2 = 8,49 V
beispiele.push({
  id: 'm1_ohmsch', titel: N('Einweggleichrichter M1 mit ohmscher Last', 'Redresseur simple alternance M1 sur charge résistive'),
  text: N('Nur die positiven Halbwellen erreichen die Last. Der Mittelwert ist U_d = 0,45 · U. Stelle U_F auf 0,7 V und beobachte, wie der Mittelwert sinkt.',
    'Seules les alternances positives atteignent la charge. La valeur moyenne vaut U_d = 0,45 · U. Règle U_F sur 0,7 V et observe la baisse de la valeur moyenne.'),
  frage: N('Welche Sperrspannung muss die Diode aushalten?', 'Quelle tension inverse la diode doit-elle supporter ?'),
  schaltung: S('M1', [B('g1', 'UW', 0, 140, 'G1', { U: 12 }), B('v1', 'f7.M1', 100, 40, 'D1', { UF: 0 }), B('r1', 'R', 200, 140, 'R1', { R: 100 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [200, 40], [200, 100]), D([0, 180], [0, 240], [200, 240]), D([200, 180], [200, 240])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 5.402 }, { name: 'R1', groesse: 'Im', wert: 0.05402 }, { name: 'R1', groesse: 'U', wert: 8.485 }],
});

// 5 M2 (Mittelpunkt, zwei Wicklungshälften je 12 V)
// U_d = 2 · √2 · U / π = 0,9 · 12 V = 10,80 V; I_d = 10,80 V / 100 Ω = 108 mA; U_eff = U = 12 V
beispiele.push({
  id: 'm2_mittelpunkt', titel: N('Mittelpunktgleichrichter M2', 'Redresseur à point milieu M2'),
  text: N('G1 und G2 bilden die beiden Hälften einer Trafowicklung mit Mittelanzapfung. Jede Diode leitet eine Halbwelle, die Last sieht beide: U_d = 0,9 · U.',
    'G1 et G2 représentent les deux moitiés d’un enroulement à point milieu. Chaque diode conduit une alternance, la charge reçoit les deux : U_d = 0,9 · U.'),
  frage: N('Welche Frequenz hat die Ausgangsspannung?', 'Quelle est la fréquence de la tension de sortie ?'),
  schaltung: S('M2', [B('g1', 'UW', 0, 80, 'G1', { U: 12 }), B('g2', 'UW', 0, 160, 'G2', { U: 12 }), B('v1', 'f7.M2', 140, 120, 'D1', { UF: 0 }),
    B('r1', 'R', 260, 140, 'R1', { R: 100 }, 90), M(40, 120)],
  [D([0, 40], [100, 40], [100, 80]), D([0, 120], [100, 120]), D([0, 200], [100, 200], [100, 160]), D([180, 100], [260, 100]), D([180, 140], [220, 140], [220, 180], [260, 180])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 10.804 }, { name: 'R1', groesse: 'Im', wert: 0.10804 }, { name: 'R1', groesse: 'U', wert: 12 }],
});

// Brückenaufbau für 6 und 7: G1 links, B2, wahlweise C1, Last R1
const bruecke = (UF, mitC) => S('B2', [B('g1', 'UW', 0, 140, 'G1', { U: 12 }), B('v1', 'f7.B2', 140, 140, 'D1', { UF }),
  ...(mitC ? [B('c1', 'C', 260, 160, 'C1', { C: 2200e-6, u0: 15 }, 90)] : []), B('r1', 'R', 340, 160, 'R1', { R: 100 }, 90), M(200, 240)],
[D([0, 100], [80, 100], [80, 120], [100, 120]), D([0, 180], [80, 180], [80, 160], [100, 160]), D([180, 120], [340, 120]),
  D([180, 160], [200, 160], [200, 240], [340, 240]), D([340, 200], [340, 240]), ...(mitC ? [D([260, 200], [260, 240])] : [])]);

// 6 B2 (ideal, U_F = 0)
// U_d = 0,9 · U = 0,9 · 12 V = 10,80 V; I_d = 108 mA; U_eff = 12 V
beispiele.push({
  id: 'b2_bruecke', titel: N('Brückengleichrichter B2', 'Pont redresseur B2'),
  text: N('Die Brücke richtet beide Halbwellen ohne Mittelanzapfung gleich, es leiten immer zwei Dioden in Reihe. Mit idealen Dioden gilt U_d = 0,9 · U.',
    'Le pont redresse les deux alternances sans point milieu ; deux diodes en série conduisent toujours. Avec des diodes idéales, U_d = 0,9 · U.'),
  frage: N('Wie groß wird U_d, wenn du U_F = 0,7 V einstellst?', 'Que devient U_d si tu règles U_F = 0,7 V ?'),
  schaltung: bruecke(0, false), sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 10.804 }, { name: 'R1', groesse: 'Im', wert: 0.10804 }, { name: 'R1', groesse: 'U', wert: 12 }],
});

// 7 B2 mit Glättungskondensator (U_F = 0,7 V)
// Û_d = √2 · 12 V − 2 · 0,7 V = 15,57 V; I ≈ 15,2 V / 100 Ω ≈ 0,152 A
// ΔU ≈ I / (2 · f · C) = 0,152 / (2 · 50 · 2200 µF) = 0,69 V; U_m ≈ Û_d − ΔU / 2 = 15,22 V; I_m = 0,152 A
beispiele.push({
  id: 'b2_glaettung', titel: N('Brückengleichrichter mit Glättungskondensator', 'Pont redresseur avec condensateur de lissage'),
  text: N('C1 lädt sich auf den Scheitelwert abzüglich 2 · U_F auf und versorgt die Last in den Lücken. Die Welligkeit beträgt etwa ΔU ≈ I / (2 · f · C).',
    'C1 se charge à la valeur de crête moins 2 · U_F et alimente la charge entre deux crêtes. L’ondulation vaut environ ΔU ≈ I / (2 · f · C).'),
  frage: N('Wie ändert sich die Welligkeit, wenn du C1 halbierst?', 'Comment varie l’ondulation si tu divises C1 par deux ?'),
  schaltung: bruecke(0.7, true), sim: NETZ, dauer: 0.2, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 15.22, tol: 0.03 }, { name: 'R1', groesse: 'Im', wert: 0.1522, tol: 0.03 }],
});

// 8 B6 an Drehstrom 230/400 V (ideal, U_F = 0)
// U_d = 1,35 · U_L = 3 · √2 · 400 V / π ≈ 3 · √6 · 230 V / π = 538,0 V; I_d = 538,0 V / 100 Ω = 5,38 A
beispiele.push({
  id: 'b6_drehstrom', titel: N('Drehstrom-Brückengleichrichter B6', 'Pont redresseur triphasé B6'),
  text: N('G1 bis G3 bilden ein Drehstromnetz 230/400 V. Die B6-Brücke liefert eine Gleichspannung mit sechs Kuppen je Periode, U_d = 1,35 · U_L.',
    'G1 à G3 forment un réseau triphasé 230/400 V. Le pont B6 fournit une tension continue à six bosses par période, U_d = 1,35 · U_L.'),
  frage: N('Was passiert mit U_d, wenn ein Außenleiter ausfällt?', 'Que devient U_d si une phase est coupée ?'),
  schaltung: S('B6', [B('g1', 'UW', 0, 200, 'G1', { U: 230, phi: 0 }), B('g2', 'UW', 160, 200, 'G2', { U: 230, phi: -120 }), B('g3', 'UW', 320, 200, 'G3', { U: 230, phi: -240 }),
    B('v1', 'f7.B6', 580, 140, 'D1', { UF: 0 }), B('r1', 'R', 720, 160, 'R1', { R: 100 }, 90), M(0, 280)],
  [D([0, 240], [0, 280], [320, 280]), D([160, 240], [160, 280]), D([320, 240], [320, 280]),
    D([0, 160], [0, 40], [500, 40], [500, 100], [540, 100]), D([160, 160], [160, 60], [480, 60], [480, 140], [540, 140]), D([320, 160], [320, 120], [460, 120], [460, 180], [540, 180]),
    D([620, 120], [720, 120]), D([620, 160], [660, 160], [660, 240], [720, 240], [720, 200])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'G1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 538.0 }, { name: 'R1', groesse: 'Im', wert: 5.380 }],
});

// 9 Transistor als Schalter mit Lampe
// R_Lampe = U_N² / P_N = 12² / 3 = 48 Ω; I_C = (12 V − 0,2 V) / 48 Ω = 245,8 mA; I_B,min = I_C / B = 2,46 mA
// R_B = 560 Ω: I_B = (5 V − 0,7 V) / 560 Ω = 7,68 mA ≈ 3 · I_B,min (Übersteuerung); U_CE = U_CEsat = 0,2 V
{
  const st = steuerkreis(5, 560, false);
  beispiele.push({
    id: 'transistor_schalter', titel: N('Transistor als Schalter mit Lampe', 'Transistor en commutation avec lampe'),
    text: N('S1 legt 5 V an den Basiswiderstand, der Transistor wird übersteuert und schaltet die 12-V-Lampe. Der Basisstrom ist etwa dreimal größer als I_C / B.',
      'S1 applique 5 V à la résistance de base, le transistor est saturé et commande la lampe 12 V. Le courant de base vaut environ trois fois I_C / B.'),
    frage: N('Was passiert, wenn du R2 auf 10 kΩ erhöhst?', 'Que se passe-t-il si tu portes R2 à 10 kΩ ?'),
    schaltung: S('Transistorschalter', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('p1', 'Lampe', 400, 80, 'P1', { Un: 12, Pn: 3 }, 90),
      B('t1', 'f7.NPN', 380, 160, 'T1', { B: 100 }), ...st.teile, M(0, 240)],
    [D([0, 100], [0, 40], [400, 40]), D([0, 180], [0, 240], [400, 240]), D([400, 200], [400, 240]), ...st.draehte]),
    sim: GLEICH, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 0.24583 }, { name: 'T1', groesse: 'u', wert: 0.2, tol: 0.03 }, { name: 'T1', groesse: 'iB', wert: 0.007679 }],
  });
}

// 10 Transistor mit Relaisspule und Freilaufdiode (Ansteuerung PWM 10 Hz, Tastgrad 0,5)
// eingeschaltet: I_L = (24 V − 0,2 V) / 240 Ω = 99,2 mA; τ = L / R = 0,5 H / 240 Ω = 2,1 ms (bei t = 0,14 s längst eingeschwungen)
// Freilaufdiode im Ein-Zustand gesperrt: I_D = 0; beim Abschalten steigt U_CE nur auf 24 V + 0,7 V
beispiele.push({
  id: 'transistor_freilauf', titel: N('Transistor mit Relaisspule und Freilaufdiode', 'Transistor avec bobine de relais et diode de roue libre'),
  text: N('Der Transistor schaltet eine Relaisspule (L1 mit Wicklungswiderstand R1). Beim Abschalten übernimmt D1 den Spulenstrom, U_CE steigt nur auf 24,7 V.',
    'Le transistor commande une bobine de relais (L1 avec résistance d’enroulement R1). À l’ouverture, D1 reprend le courant de la bobine, U_CE ne monte qu’à 24,7 V.'),
  frage: N('Was passiert beim Abschalten, wenn du D1 entfernst?', 'Que se passe-t-il à l’ouverture si tu retires D1 ?'),
  schaltung: S('Freilaufdiode', [B('g1', 'UQ', 0, 140, 'G1', { U: 24 }), B('l1', 'L', 400, 80, 'L1', { L: 0.5 }, 90), B('r1', 'R', 400, 160, 'R1', { R: 240 }, 90),
    B('d1', 'f7.D', 480, 120, 'D1', {}, 270), B('t1', 'f7.NPN', 380, 240, 'T1', { B: 100 }),
    B('g2', 'FG', 160, 280, 'G2', { form: 'pwm', Us: 5, f: 10, tast: 0.5 }), B('r2', 'R', 260, 240, 'R2', { R: 1000 }), M(0, 320)],
  [D([0, 100], [0, 40], [480, 40]), D([480, 40], [480, 80]), D([480, 160], [480, 200], [400, 200]), D([400, 280], [400, 320]),
    D([0, 180], [0, 320], [400, 320]), D([160, 240], [220, 240]), D([300, 240], [340, 240])]),
  sim: { modus: 'zeit', dt: 2e-5, fenster: 0.2 }, dauer: 0.14, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'L1', groesse: 'i' }, { name: 'D1', groesse: 'i' }],
  soll: [{ name: 'L1', groesse: 'i', wert: 0.09917 }, { name: 'T1', groesse: 'u', wert: 0.2, tol: 0.03 }, { name: 'D1', groesse: 'i', wert: 0, abs: 1e-4 }],
});

// 11 Emitterschaltung: Arbeitspunkt mit Basisspannungsteiler
// U_Th = 12 V · 10 k / 57 k = 2,105 V; R_Th = 47 k ∥ 10 k = 8,246 kΩ
// I_B = (U_Th − U_BE) / (R_Th + (B + 1) · R_E) = 1,405 V / (8,246 k + 201 · 470) = 13,68 µA
// I_C = B · I_B = 2,736 mA; I_E = 2,750 mA; U_CE = 12 − 2,736 m · 2,2 k − 2,750 m · 470 = 4,69 V
beispiele.push({
  id: 'emitterschaltung', titel: N('Emitterschaltung: Arbeitspunkt mit Basisspannungsteiler', 'Montage émetteur commun : point de repos par pont de base'),
  text: N('R1 und R2 legen die Basisspannung fest, R_E stabilisiert den Arbeitspunkt. U_CE liegt etwa in der Mitte zwischen 0 und 12 V, so kann das Signal nach beiden Seiten aussteuern.',
    'R1 et R2 fixent la tension de base, R_E stabilise le point de repos. U_CE se situe à peu près au milieu entre 0 et 12 V, le signal peut ainsi varier des deux côtés.'),
  frage: N('Wie stark ändert sich I_C, wenn B von 200 auf 400 steigt?', 'De combien varie I_C si B passe de 200 à 400 ?'),
  schaltung: S('Emitterschaltung', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('r1', 'R', 200, 80, 'R1', { R: 47000 }, 90), B('r2', 'R', 200, 240, 'R2', { R: 10000 }, 90),
    B('rc', 'R', 340, 80, 'R3', { R: 2200 }, 90), B('t1', 'f7.NPN', 320, 200, 'T1', { B: 200 }), B('re', 'R', 340, 280, 'R4', { R: 470 }, 90), M(0, 320)],
  [D([0, 140], [0, 40], [340, 40]), D([0, 220], [0, 320], [340, 320]), D([200, 120], [200, 200], [280, 200]), D([340, 120], [340, 160]), D([200, 280], [200, 320])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'T1', groesse: 'u' }],
  soll: [{ name: 'T1', groesse: 'i', wert: 2.736e-3 }, { name: 'T1', groesse: 'u', wert: 4.688 }, { name: 'T1', groesse: 'iB', wert: 13.68e-6 }],
});

// 12 MOSFET als Schalter mit Logikpegel (5 V, U_th = 2 V)
// R_Lampe = 12² / 6 = 24 Ω; I_D = 12 V / (24 Ω + 0,05 Ω) ≈ 0,499 A; U_DS = I_D · R_DSon = 0,499 · 0,05 = 25 mV
{
  const st = steuerkreis(5, 100, true);
  beispiele.push({
    id: 'mosfet_schalter', titel: N('MOSFET als Schalter mit Logikpegel', 'MOSFET en commutation commandé par niveau logique'),
    text: N('Ein 5-V-Logiksignal (G2, S1) steuert über R2 das Gate. R3 hält das Gate bei offenem S1 sicher auf 0 V. Eingeschaltet liegt am MOSFET nur I_D · R_DSon.',
      'Un signal logique 5 V (G2, S1) commande la grille via R2. R3 maintient la grille à 0 V quand S1 est ouvert. À l’état passant, le MOSFET ne présente que I_D · R_DSon.'),
    frage: N('Was passiert, wenn du die Schwellenspannung U_th auf 6 V stellst?', 'Que se passe-t-il si tu règles la tension de seuil U_th à 6 V ?'),
    schaltung: S('MOSFET-Schalter', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('p1', 'Lampe', 400, 80, 'P1', { Un: 12, Pn: 6 }, 90),
      B('t1', 'f7.NMOS', 380, 160, 'T1', { invers: false }), ...st.teile, M(0, 240)],
    [D([0, 100], [0, 40], [400, 40]), D([0, 180], [0, 240], [400, 240]), D([400, 200], [400, 240]), ...st.draehte]),
    sim: GLEICH, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'P1', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'i', wert: 0.5, tol: 0.01 }, { name: 'T1', groesse: 'u', wert: 0.025, tol: 0.02 }],
  });
}

// 13 MOSFET mit PWM an ohmsch-induktiver Last (1 kHz, Tastgrad D = 0,3, Freilaufdiode U_F = 0,7 V)
// τ = L / R = 50 mH / 10 Ω = 5 ms ≫ T = 1 ms → Strom fast glatt
// U_m = D · U − (1 − D) · U_F = 0,3 · 24 − 0,7 · 0,7 = 6,71 V (ohne Diodenspannung: D · U = 7,2 V)
// I_m = U_m / R = 0,671 A; Diode führt in der Aus-Zeit: I_D,m = (1 − D) · I_m = 0,470 A
beispiele.push({
  id: 'mosfet_pwm', titel: N('MOSFET mit PWM an ohmsch-induktiver Last', 'MOSFET en MLI sur charge résistive-inductive'),
  text: N('G2 schaltet den MOSFET mit 1 kHz. Die Spule glättet den Strom, die Last folgt dem Mittelwert U_m ≈ D · U. Ändere den Tastgrad und beobachte I_m.',
    'G2 commute le MOSFET à 1 kHz. La bobine lisse le courant, la charge suit la valeur moyenne U_m ≈ D · U. Modifie le rapport cyclique et observe I_m.'),
  frage: N('Welcher Mittelwert ergibt sich bei einem Tastgrad von 0,8?', 'Quelle valeur moyenne obtient-on avec un rapport cyclique de 0,8 ?'),
  schaltung: S('PWM', [B('g1', 'UQ', 0, 140, 'G1', { U: 24 }), B('r1', 'R', 400, 80, 'R1', { R: 10 }, 90), B('l1', 'L', 400, 160, 'L1', { L: 0.05 }, 90),
    B('d1', 'f7.D', 480, 120, 'D1', {}, 270), B('t1', 'f7.NMOS', 380, 240, 'T1', { invers: false }),
    B('g2', 'FG', 200, 280, 'G2', { form: 'pwm', Us: 10, f: 1000, tast: 0.3 }), B('r2', 'R', 280, 240, 'R2', { R: 10 }), M(0, 320)],
  [D([0, 100], [0, 40], [480, 40]), D([480, 40], [480, 80]), D([480, 160], [480, 200], [400, 200]), D([400, 280], [400, 320]),
    D([0, 180], [0, 320], [400, 320]), D([200, 240], [240, 240]), D([320, 240], [340, 240])]),
  sim: { modus: 'zeit', dt: 5e-6, fenster: 0.003 }, dauer: 0.05, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 0.671, tol: 0.02 }, { name: 'D1', groesse: 'Im', wert: 0.470, tol: 0.03 }],
});

// 14 Tiefsetzsteller (10 kHz, D = 0,5, Schottky U_F = 0,3 V, potentialgetrennte Gate-Ansteuerung G2 zwischen Gate und Source)
// ΔI_L = (U − U_a) · D · T / L = 12 · 0,5 · 100 µs / 2 mH = 0,3 A < 2 · I_a → nicht lückender Betrieb; ΔU_a ≈ ΔI_L / (8 · f · C) = 0,3 / (8 · 10 kHz · 22 µF) = 0,17 V
// U_a = D · U − (1 − D) · U_F = 0,5 · 24 − 0,5 · 0,3 = 11,85 V; I_a = 11,85 V / 10 Ω = 1,185 A
beispiele.push({
  id: 'tiefsetzsteller', titel: N('Tiefsetzsteller mit MOSFET', 'Hacheur abaisseur (buck) avec MOSFET'),
  text: N('Der MOSFET schaltet 24 V mit 10 kHz auf die Spule, in der Aus-Zeit führt die Schottky-Diode den Strom weiter. L und C glätten, am Ausgang liegt U_a ≈ D · U.',
    'Le MOSFET applique 24 V à la bobine à 10 kHz ; pendant la phase bloquée, la diode Schottky assure la continuité du courant. L et C lissent, la sortie vaut U_a ≈ D · U.'),
  frage: N('Was passiert mit U_a, wenn du R1 auf 100 Ω erhöhst?', 'Que devient U_a si tu portes R1 à 100 Ω ?'),
  schaltung: S('Tiefsetzsteller', [B('g1', 'UQ', 0, 140, 'G1', { U: 24 }), B('t1', 'f7.NMOS', 140, 60, 'T1', { invers: false }, 270),
    B('g2', 'FG', 140, 160, 'G2', { form: 'pwm', Us: 10, f: 10000, tast: 0.5 }), B('d1', 'f7.Schottky', 220, 140, 'D1', {}, 270),
    B('l1', 'L', 300, 40, 'L1', { L: 2e-3 }), B('c1', 'C', 420, 120, 'C1', { C: 22e-6, u0: 11.85 }, 90), B('r1', 'R', 500, 120, 'R1', { R: 10 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [100, 40]), D([140, 100], [140, 120]), D([140, 200], [180, 200], [180, 40]), D([180, 40], [260, 40]), D([220, 40], [220, 100]),
    D([340, 40], [500, 40]), D([420, 40], [420, 80]), D([500, 40], [500, 80]),
    D([0, 180], [0, 240], [500, 240]), D([220, 180], [220, 240]), D([420, 160], [420, 240]), D([500, 160], [500, 240])]),
  sim: { modus: 'zeit', dt: 1e-6, fenster: 1e-3 }, dauer: 0.02, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 11.85, tol: 0.02 }, { name: 'R1', groesse: 'Im', wert: 1.185, tol: 0.02 }],
});

// 15 IGBT als Schalter (Ansteuerung 15 V)
// I_C = (U − U_CEsat) / R = (48 V − 1,5 V) / 10 Ω = 4,65 A; U_CE ≈ U_CEsat = 1,5 V
{
  const st = steuerkreis(15, 100, true);
  beispiele.push({
    id: 'igbt_schalter', titel: N('IGBT als Schalter', 'IGBT en commutation'),
    text: N('Mit U_GE = 15 V schaltet der IGBT die 48-V-Last ein. Anders als beim MOSFET bleibt eine feste Durchlassspannung von etwa 1,5 V.',
      'Avec U_GE = 15 V, l’IGBT enclenche la charge 48 V. Contrairement au MOSFET, il subsiste une tension directe fixe d’environ 1,5 V.'),
    frage: N('Wie groß ist die Verlustleistung im IGBT?', 'Quelle est la puissance dissipée dans l’IGBT ?'),
    schaltung: S('IGBT', [B('g1', 'UQ', 0, 140, 'G1', { U: 48 }), B('r1', 'R', 400, 80, 'R1', { R: 10 }, 90),
      B('t1', 'f7.IGBT', 380, 160, 'T1'), ...st.teile, M(0, 240)],
    [D([0, 100], [0, 40], [400, 40]), D([0, 180], [0, 240], [400, 240]), D([400, 200], [400, 240]), ...st.draehte]),
    sim: GLEICH, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
    soll: [{ name: 'R1', groesse: 'i', wert: 4.65 }, { name: 'T1', groesse: 'u', wert: 1.5, tol: 0.04 }],
  });
}

// 16 Thyristor an Gleichspannung: Zünden mit S1, Löschen mit S2
// R_Lampe = 24² / 12 = 48 Ω; I = (24 V − 1 V) / 48 Ω = 0,479 A; U_AK = U_F = 1 V
// Zündstrom: I_G = 24 V / (1 kΩ + 100 Ω) = 21,8 mA > I_GT = 5 mA
beispiele.push({
  id: 'thyristor_gleich', titel: N('Thyristor an Gleichspannung', 'Thyristor sous tension continue'),
  text: N('Ein kurzer Druck auf S1 zündet den Thyristor, die Lampe bleibt danach an, obwohl kein Gatestrom mehr fließt. Erst S2 unterbricht den Strom und löscht ihn.',
    'Une brève pression sur S1 amorce le thyristor ; la lampe reste allumée bien que le courant de gâchette ait disparu. Seul S2 interrompt le courant et le bloque.'),
  frage: N('Warum geht die Lampe nicht aus, wenn du S1 loslässt?', 'Pourquoi la lampe ne s’éteint-elle pas quand tu relâches S1 ?'),
  schaltung: S('Thyristor', [B('g1', 'UQ', 0, 140, 'G1', { U: 24 }), B('s2', 'TasterO', 200, 40, 'S2'), B('p1', 'Lampe', 400, 80, 'P1', { Un: 24, Pn: 12 }, 90),
    B('v1', 'f7.TH', 400, 160, 'T1', {}, 90), B('s1', 'TasterS', 300, 100, 'S1', {}, 90), B('r1', 'R', 340, 180, 'R1', { R: 1000 }), M(0, 240)],
  [D([0, 100], [0, 40], [160, 40]), D([240, 40], [400, 40]), D([300, 40], [300, 60]), D([300, 140], [300, 180]),
    D([400, 200], [400, 240]), D([0, 180], [0, 240], [400, 240])]),
  sim: GLEICH, ablauf: [{ t: 0.01, name: 'S1', aktion: 'druck' }, { t: 0.02, name: 'S1', aktion: 'los' }], dauer: 0.05,
  oszi: [{ name: 'P1', groesse: 'i' }, { name: 'T1', groesse: 'u' }],
  soll: [{ name: 'P1', groesse: 'i', wert: 0.479 }, { name: 'T1', groesse: 'u', wert: 1.0, tol: 0.03 }],
});

// 17 Phasenanschnitt mit Thyristor (230 V, α = 90°, ohmsche Last)
// U_d = √2 · U / (2π) · (1 + cos α) = 0,225 · 230 V · (1 + 0) = 51,8 V
// U_eff = Û · √((π − α + sin 2α / 2) / (4π)) = 325,3 V · √(1/8) = 115,0 V
beispiele.push({
  id: 'thyristor_phasenanschnitt', titel: N('Phasenanschnitt mit Thyristor', 'Commande par angle de phase avec thyristor'),
  text: N('Der Zündimpulsgeber zündet den Thyristor in jeder positiven Halbwelle beim Winkel α. Bis zum Nulldurchgang leitet er, dann löscht er von selbst. Verschiebe α und beobachte U_d.',
    'Le générateur d’impulsions amorce le thyristor à l’angle α de chaque alternance positive. Il conduit jusqu’au passage par zéro puis se bloque seul. Déplace α et observe U_d.'),
  frage: N('Bei welchem Zündwinkel ist U_d halb so groß wie bei α = 0°?', 'Pour quel angle d’amorçage U_d vaut-elle la moitié de sa valeur pour α = 0° ?'),
  schaltung: S('Phasenanschnitt', [B('g1', 'UW', 0, 140, 'G1', { U: 230 }), B('r1', 'R', 400, 80, 'R1', { R: 100 }, 90), B('v1', 'f7.TH', 400, 160, 'T1', {}, 90),
    B('g2', 'f7.Zuend', 300, 220, 'G2', { alpha: 90, breite: 20 }), M(0, 260)],
  [D([0, 100], [0, 40], [400, 40]), D([300, 180], [380, 180]), D([400, 200], [400, 260]), D([0, 180], [0, 260], [400, 260])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'T1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 51.75, tol: 0.02 }, { name: 'R1', groesse: 'U', wert: 115.0, tol: 0.02 }],
});

// 18 OPV invertierender Verstärker
// V = −R_2 / R_1 = −47 k / 10 k = −4,7; Û_e = 1 V → Û_a = 4,7 V; U_a,eff = 4,7 V / √2 = 3,32 V; Mittelwert 0
beispiele.push({
  id: 'opv_invertierend', titel: N('OPV als invertierender Verstärker', 'AOP en amplificateur inverseur'),
  text: N('Die Ausgangsspannung ist um den Faktor R2 / R1 = 4,7 größer und gegenphasig zur Eingangsspannung. Der Minuseingang liegt praktisch auf 0 V (virtuelle Masse).',
    'La tension de sortie est 4,7 fois plus grande (R2 / R1) et en opposition de phase avec l’entrée. L’entrée inverseuse est pratiquement à 0 V (masse virtuelle).'),
  frage: N('Was passiert, wenn du Û_e auf 5 V erhöhst?', 'Que se passe-t-il si tu portes Û_e à 5 V ?'),
  schaltung: S('Invertierender Verstärker', [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 1000 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }),
    B('r2', 'R', 260, 60, 'R2', { R: 47000 }), B('n1', 'f7.OPV', 260, 140, 'N1'), B('rl', 'R', 400, 180, 'R3', { R: 10000 }, 90), M(0, 240)],
  [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([200, 120], [200, 60], [220, 60]), D([300, 60], [320, 60], [320, 140]), D([300, 140], [400, 140]),
    D([220, 160], [200, 160], [200, 240]), D([0, 200], [0, 240], [400, 240]), D([400, 220], [400, 240])]),
  sim: { modus: 'zeit', dt: 2.5e-6, fenster: 2e-3 }, dauer: 0.003, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'U', wert: 3.323 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.02 }],
});

// 19 OPV nichtinvertierender Verstärker
// V = 1 + R_2 / R_1 = 1 + 22 k / 10 k = 3,2; U_a = 3,2 · 2 V = 6,4 V; I_L = 6,4 V / 10 kΩ = 0,64 mA
beispiele.push({
  id: 'opv_nichtinvertierend', titel: N('OPV als nichtinvertierender Verstärker', 'AOP en amplificateur non inverseur'),
  text: N('Das Signal liegt am Pluseingang, der Spannungsteiler R2/R1 führt einen Teil der Ausgangsspannung zurück. Die Verstärkung ist V = 1 + R2 / R1, die Phase bleibt gleich.',
    'Le signal attaque l’entrée non inverseuse, le diviseur R2/R1 renvoie une partie de la sortie. Le gain vaut V = 1 + R2 / R1, sans inversion de phase.'),
  frage: N('Ab welcher Eingangsspannung erreicht der Ausgang die Grenze ±U_B?', 'À partir de quelle tension d’entrée la sortie atteint-elle la limite ±U_B ?'),
  schaltung: S('Nichtinvertierender Verstärker', [B('g1', 'UQ', 140, 240, 'G1', { U: 2 }), B('r1', 'R', 60, 200, 'R1', { R: 10000 }, 90), B('r2', 'R', 260, 60, 'R2', { R: 22000 }),
    B('n1', 'f7.OPV', 260, 140, 'N1'), B('rl', 'R', 400, 200, 'R3', { R: 10000 }, 90), M(60, 280)],
  [D([140, 200], [140, 160], [220, 160]), D([220, 120], [60, 120], [60, 160]), D([200, 120], [200, 60], [220, 60]), D([300, 60], [320, 60], [320, 140]),
    D([300, 140], [400, 140], [400, 160]), D([60, 240], [60, 280], [400, 280]), D([400, 240], [400, 280])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: 6.4 }, { name: 'R3', groesse: 'i', wert: 6.4e-4 }],
});

// 20 OPV als Komparator (Schwelle 2 V aus Spannungsteiler, Eingang Sinus Û = 5 V, 50 Hz, ±U_B = ±15 V)
// U_ref = 15 V · 2 k / 15 k = 2 V; hoch, solange 5 V · sin ωt > 2 V: Anteil (π − 2 · arcsin 0,4) / (2π) = 0,369
// U_a,eff = 15 V (immer ±15 V); U_a,m = 15 V · (2 · 0,369 − 1) = −3,93 V
beispiele.push({
  id: 'opv_komparator', titel: N('OPV als Komparator', 'AOP en comparateur'),
  text: N('Ohne Gegenkopplung kippt der Ausgang an die Grenze: +15 V, solange die Eingangsspannung über der Schwelle von 2 V liegt, sonst −15 V. Verschiebe die Schwelle mit R2.',
    'Sans contre-réaction, la sortie bascule en butée : +15 V tant que l’entrée dépasse le seuil de 2 V, sinon −15 V. Déplace le seuil avec R2.'),
  frage: N('Wie sieht der Ausgang aus, wenn die Schwelle 0 V beträgt?', 'À quoi ressemble la sortie si le seuil vaut 0 V ?'),
  schaltung: S('Komparator', [B('g2', 'UQ', 0, 160, 'G2', { U: 15 }), B('r1', 'R', 80, 80, 'R1', { R: 13000 }, 90), B('r2', 'R', 80, 160, 'R2', { R: 2000 }, 90),
    B('g1', 'FG', 180, 240, 'G1', { form: 'sin', Us: 5, f: 50 }), B('n1', 'f7.OPV', 300, 140, 'N1'), B('rl', 'R', 400, 200, 'R3', { R: 10000 }, 90), M(0, 280)],
  [D([0, 120], [0, 40], [80, 40]), D([80, 120], [260, 120]), D([180, 200], [180, 160], [260, 160]), D([340, 140], [400, 140], [400, 160]),
    D([0, 200], [0, 280], [400, 280]), D([80, 200], [80, 280]), D([400, 240], [400, 280])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'U', wert: 15 }, { name: 'N1', groesse: 'Um', wert: -3.93, tol: 0.04 }],
});

// 21 OPV als Spannungsfolger (Impedanzwandler)
// Teiler unbelastet: U_e = 10 V · 10 k / 20 k = 5 V; V = 1 → U_a = 5 V; I_L = 5 V / 100 Ω = 50 mA (kommt aus dem OPV, nicht aus dem Teiler)
beispiele.push({
  id: 'opv_folger', titel: N('OPV als Spannungsfolger', 'AOP en suiveur de tension'),
  text: N('Der Ausgang folgt dem Pluseingang mit V = 1. Der hochohmige Spannungsteiler wird nicht belastet, obwohl die 100-Ω-Last 50 mA aufnimmt.',
    'La sortie recopie l’entrée non inverseuse avec V = 1. Le diviseur à forte impédance n’est pas chargé, bien que la charge de 100 Ω absorbe 50 mA.'),
  frage: N('Welche Spannung läge an der Last ohne OPV direkt am Teiler?', 'Quelle tension aurait la charge branchée directement sur le diviseur, sans AOP ?'),
  schaltung: S('Spannungsfolger', [B('g1', 'UQ', 0, 160, 'G1', { U: 10 }), B('r1', 'R', 120, 80, 'R1', { R: 10000 }, 90), B('r2', 'R', 120, 200, 'R2', { R: 10000 }, 90),
    B('n1', 'f7.OPV', 260, 140, 'N1'), B('rl', 'R', 400, 200, 'R3', { R: 100 }, 90), M(0, 280)],
  [D([0, 120], [0, 40], [120, 40]), D([120, 120], [120, 160]), D([120, 160], [220, 160]), D([220, 120], [200, 120], [200, 60], [320, 60], [320, 140]),
    D([300, 140], [400, 140], [400, 160]), D([0, 200], [0, 280], [400, 280]), D([120, 240], [120, 280]), D([400, 240], [400, 280])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: 5 }, { name: 'R3', groesse: 'i', wert: 0.05 }],
});

export default beispiele;
