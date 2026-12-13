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
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000 },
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

// ============================================================ Erweiterung Bibliothek: Dioden
const SIN50 = { modus: 'zeit', dt: 2e-5, fenster: 0.04 };

// 22 Diodenkennlinie punktweise (Poti als Spannungssteller)
// Poti 1 kΩ, x = 0,3: R_oben = 300 Ω, R_unten = 700 Ω → U_0 = 5 V · 700 / 1000 = 3,5 V; R_i = 300 · 700 / 1000 = 210 Ω
// I = (U_0 − U_F) / (R_i + R_1) = (3,5 − 0,7) / (210 + 100) = 9,032 mA; U_D = U_F + r_F · I ≈ 0,700 V
beispiele.push({
  id: 'diode_kennlinie', titel: N('Diodenkennlinie punktweise aufnehmen', 'Relever point par point la caractéristique d’une diode'),
  text: N('Mit dem Potentiometer stellst du die Spannung vor R1 ein. Notiere für mehrere Schleiferstellungen U_D und I_D: unter 0,7 V fließt kein Strom, darüber steigt er steil an.',
    'Le potentiomètre règle la tension en amont de R1. Note U_D et I_D pour plusieurs positions du curseur : sous 0,7 V aucun courant ne circule, au-delà il monte fortement.'),
  frage: N('Warum bleibt U_D fast gleich, während I_D stark zunimmt?', 'Pourquoi U_D reste-t-elle presque constante alors que I_D augmente fortement ?'),
  schaltung: S('Diodenkennlinie', [B('g1', 'UQ', 0, 140, 'G1', { U: 5 }), B('rp', 'Poti', 120, 140, 'R1', { R: 1000, x: 0.3 }, 90), B('r2', 'R', 220, 140, 'R2', { R: 100 }),
    B('d1', 'f7.D', 300, 180, 'D1', {}, 90), M(0, 240)],
  [D([0, 100], [0, 40], [120, 40], [120, 100]), D([160, 140], [180, 140]), D([260, 140], [300, 140]), D([0, 180], [0, 240], [300, 240]), D([120, 180], [120, 240]), D([300, 220], [300, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'D1', groesse: 'u' }, { name: 'D1', groesse: 'i' }],
  soll: [{ name: 'D1', groesse: 'i', wert: 9.032e-3 }, { name: 'D1', groesse: 'u', wert: 0.7 }],
});

// 23 Verpolungsschutz
// richtig gepolt: I = (12 V − 0,7 V) / 100 Ω = 113 mA; verpolt: Diode sperrt, I = 0
beispiele.push({
  id: 'diode_verpolschutz', titel: N('Verpolungsschutz mit Diode', 'Protection contre l’inversion de polarité par diode'),
  text: N('Links ist die Quelle richtig angeschlossen, die Last bekommt 12 V − 0,7 V. Rechts ist G2 verpolt: D2 sperrt und schützt die Last.',
    'À gauche, la source est correctement branchée, la charge reçoit 12 V − 0,7 V. À droite, G2 est inversée : D2 bloque et protège la charge.'),
  frage: N('Welchen Nachteil hat der Verpolungsschutz im Normalbetrieb?', 'Quel inconvénient la protection présente-t-elle en fonctionnement normal ?'),
  schaltung: S('Verpolungsschutz', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('d1', 'f7.D', 100, 40, 'D1'), B('r1', 'R', 200, 140, 'R1', { R: 100 }, 90),
    B('g2', 'UQ', 320, 140, 'G2', { U: 12 }, 180), B('d2', 'f7.D', 420, 40, 'D2'), B('r2', 'R', 520, 140, 'R2', { R: 100 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [200, 40], [200, 100]), D([320, 100], [320, 40], [380, 40]), D([460, 40], [520, 40], [520, 100]),
    D([0, 180], [0, 240], [520, 240]), D([200, 180], [200, 240]), D([320, 180], [320, 240]), D([520, 180], [520, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R1', groesse: 'i' }, { name: 'R2', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'i', wert: 0.113 }, { name: 'R2', groesse: 'i', wert: 0, abs: 1e-6 }],
});

// 24 Dioden-ODER (zwei Quellen auf eine Last)
// die höhere Quelle gewinnt: U_L = 12 V − 0,7 V = 11,3 V; I = 11,3 V / 100 Ω = 113 mA; D2 sperrt (U_AK = 9 − 11,3 = −2,3 V)
beispiele.push({
  id: 'dioden_oder', titel: N('Dioden-ODER: zwei Quellen auf eine Last', 'OU à diodes : deux sources sur une charge'),
  text: N('Zwei Quellen speisen über je eine Diode dieselbe Last. Es leitet nur die Diode der höheren Spannung, die andere sperrt. So schaltet zum Beispiel eine Pufferbatterie ohne Umschalter zu.',
    'Deux sources alimentent la même charge, chacune via une diode. Seule la diode de la tension la plus élevée conduit, l’autre bloque. Ainsi, une batterie de secours prend le relais sans commutateur.'),
  frage: N('Was passiert, wenn du G1 auf 6 V stellst?', 'Que se passe-t-il si tu règles G1 à 6 V ?'),
  schaltung: S('Dioden-ODER', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('d1', 'f7.D', 100, 40, 'D1'), B('g2', 'UQ', 180, 180, 'G2', { U: 9 }), B('d2', 'f7.D', 260, 100, 'D2'),
    B('r1', 'R', 400, 140, 'R1', { R: 100 }, 90), M(0, 260)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [400, 40], [400, 100]), D([180, 140], [180, 100], [220, 100]), D([300, 100], [320, 100], [320, 40]),
    D([0, 180], [0, 260], [400, 260]), D([180, 220], [180, 260]), D([400, 180], [400, 260])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'D1', groesse: 'i' }, { name: 'D2', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'u', wert: 11.3 }, { name: 'D1', groesse: 'i', wert: 0.113 }, { name: 'D2', groesse: 'i', wert: 0, abs: 1e-6 }],
});

// 25 LED in Reihe und parallel, je mit Vorwiderstand
// Reihe: R_V = (12 − 2 · 1,8) / 20 mA = 420 Ω → I = 20 mA; parallel: jede LED eigener R_V = (12 − 1,8) / 20 mA = 510 Ω → I = 20 mA
beispiele.push({
  id: 'led_reihe_parallel', titel: N('LEDs in Reihe und parallel', 'LED en série et en parallèle'),
  text: N('Links liegen zwei LEDs mit einem gemeinsamen Vorwiderstand in Reihe, rechts hat jede LED ihren eigenen. In Reihe teilen sich die LEDs die Spannung, parallel braucht jede einen eigenen Vorwiderstand.',
    'À gauche, deux LED en série partagent une résistance série ; à droite, chaque LED a la sienne. En série, les LED se partagent la tension ; en parallèle, chacune a besoin de sa propre résistance.'),
  frage: N('Warum darf man zwei parallele LEDs nicht über einen einzigen Widerstand speisen?', 'Pourquoi ne faut-il pas alimenter deux LED en parallèle par une seule résistance ?'),
  schaltung: S('LED Reihe und parallel', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('r1', 'R', 120, 80, 'R1', { R: 420 }, 90), B('d1', 'f7.LED', 120, 160, 'D1', {}, 90),
    B('d2', 'f7.LED', 120, 240, 'D2', {}, 90), B('r2', 'R', 260, 80, 'R2', { R: 510 }, 90), B('d3', 'f7.LED', 260, 160, 'D3', {}, 90),
    B('r3', 'R', 400, 80, 'R3', { R: 510 }, 90), B('d4', 'f7.LED', 400, 160, 'D4', {}, 90), M(0, 320)],
  [D([0, 140], [0, 40], [400, 40]), D([0, 220], [0, 320], [400, 320]), D([120, 280], [120, 320]), D([260, 200], [260, 320]), D([400, 200], [400, 320])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'D1', groesse: 'i' }, { name: 'D3', groesse: 'i' }],
  soll: [{ name: 'D1', groesse: 'i', wert: 0.02 }, { name: 'D3', groesse: 'i', wert: 0.02 }, { name: 'D4', groesse: 'i', wert: 0.02 }],
});

// 26 Begrenzer mit Diode (Klipper, einseitig), Sinus Û = 10 V, 50 Hz
// positiver Scheitel (t = 65 ms): U_a = U_F = 0,7 V; I = (10 − 0,7) V / 1 kΩ = 9,3 mA; negative Halbwelle wird unverändert durchgelassen
beispiele.push({
  id: 'begrenzer_einfach', titel: N('Begrenzer mit Diode (Klipper)', 'Écrêteur à diode'),
  text: N('Die Diode schneidet die positive Halbwelle bei 0,7 V ab, die negative bleibt unverändert. R1 nimmt die Differenzspannung auf und begrenzt den Strom.',
    'La diode écrête l’alternance positive à 0,7 V, l’alternance négative reste inchangée. R1 absorbe la différence de tension et limite le courant.'),
  frage: N('Wie musst du D1 einbauen, damit die negative Halbwelle begrenzt wird?', 'Comment monter D1 pour écrêter l’alternance négative ?'),
  schaltung: S('Klipper', [B('g1', 'FG', 0, 140, 'G1', { form: 'sin', Us: 10, f: 50 }), B('r1', 'R', 100, 40, 'R1', { R: 1000 }), B('d1', 'f7.D', 200, 140, 'D1', {}, 90),
    B('p1', 'VM', 320, 140, 'P1', {}, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [320, 40], [320, 100]), D([200, 40], [200, 100]), D([0, 180], [0, 240], [320, 240]), D([200, 180], [200, 240]), D([320, 180], [320, 240])]),
  sim: SIN50, dauer: 0.065, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'u' }],
  soll: [{ name: 'P1', groesse: 'u', wert: 0.7 }, { name: 'D1', groesse: 'i', wert: 9.3e-3 }],
});

// 27 Beidseitiger Begrenzer mit zwei Z-Dioden gegeneinander (U_Z = 5,1 V, r_Z = 1 Ω)
// Grenze ±(U_Z + U_F) = ±5,8 V; im positiven Scheitel: U_a = (5,8 + 10 · 0,00101) / 1,00101 = 5,804 V; I = (10 − 5,804) / 1 kΩ = 4,196 mA
beispiele.push({
  id: 'begrenzer_zdioden', titel: N('Beidseitiger Begrenzer mit Z-Dioden', 'Écrêteur bilatéral à diodes Zener'),
  text: N('Zwei Z-Dioden gegeneinander begrenzen beide Halbwellen: eine arbeitet im Durchbruch, die andere in Durchlassrichtung. Die Ausgangsspannung bleibt zwischen −5,8 V und +5,8 V.',
    'Deux diodes Zener tête-bêche écrêtent les deux alternances : l’une travaille en avalanche, l’autre en direct. La tension de sortie reste entre −5,8 V et +5,8 V.'),
  frage: N('Welche Grenzen ergeben sich mit zwei 3,3-V-Z-Dioden?', 'Quelles limites obtient-on avec deux diodes Zener de 3,3 V ?'),
  schaltung: S('Z-Begrenzer', [B('g1', 'FG', 0, 140, 'G1', { form: 'sin', Us: 10, f: 50 }), B('r1', 'R', 100, 40, 'R1', { R: 1000 }),
    B('z1', 'f7.Z', 200, 100, 'D1', { UZ: 5.1, rZ: 1 }, 270), B('z2', 'f7.Z', 200, 180, 'D2', { UZ: 5.1, rZ: 1 }, 90), B('p1', 'VM', 320, 140, 'P1', {}, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [320, 40], [320, 100]), D([200, 40], [200, 60]), D([0, 180], [0, 240], [320, 240]), D([200, 220], [200, 240]), D([320, 180], [320, 240])]),
  sim: SIN50, dauer: 0.065, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'u' }],
  soll: [{ name: 'P1', groesse: 'u', wert: 5.804 }, { name: 'R1', groesse: 'i', wert: 4.196e-3 }],
});

// 28 Klemmschaltung (Pegelverschiebung), Sinus Û = 5 V, 1 kHz, C = 10 µF, R_L = 100 kΩ
// C lädt sich über D1 auf Û − U_F = 4,3 V; U_a = u_e − 4,3 V → Höchstwert 0,7 V, Tiefstwert −9,3 V, Mittelwert U_m = −4,3 V
// bei t = 20 ms (u_e = 0): U_a = −4,3 V; Entladung je Periode ΔU = 4,3 V / 100 kΩ · 1 ms / 10 µF = 4,3 mV (vernachlässigbar)
beispiele.push({
  id: 'klemmschaltung', titel: N('Klemmschaltung (Pegelverschiebung)', 'Circuit de clampage (décalage de niveau)'),
  text: N('C1 lädt sich über D1 auf den Scheitelwert auf und verschiebt die ganze Kurve nach unten: der Höchstwert liegt bei 0,7 V. Die Form bleibt gleich, nur der Gleichanteil ändert sich.',
    'C1 se charge à la valeur de crête via D1 et décale toute la courbe vers le bas : le maximum vaut 0,7 V. La forme reste la même, seule la composante continue change.'),
  frage: N('Was ändert sich, wenn du D1 umdrehst?', 'Que change l’inversion de D1 ?'),
  schaltung: S('Klemmschaltung', [B('g1', 'FG', 0, 140, 'G1', { form: 'sin', Us: 5, f: 1000 }), B('c1', 'C', 100, 40, 'C1', { C: 10e-6, u0: 4.3 }), B('d1', 'f7.D', 200, 140, 'D1', {}, 90),
    B('r1', 'R', 320, 140, 'R1', { R: 100000 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [320, 40], [320, 100]), D([200, 40], [200, 100]), D([0, 180], [0, 240], [320, 240]), D([200, 180], [200, 240]), D([320, 180], [320, 240])]),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 2e-3 }, dauer: 0.02, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: -4.3, tol: 0.02 }, { name: 'R1', groesse: 'u', wert: -4.3, tol: 0.02 }],
});

// 29 Spannungsverdoppler (Villard-Klemme + Spitzengleichrichter), Û = 10 V, 50 Hz, C = 100 µF, R_L = 10 kΩ
// Leerlauf: U_a = 2 · Û − 2 · U_F = 18,6 V; Last: I ≈ 18,6 V / 10 kΩ = 1,86 mA, ΔU ≈ I / (f · C) = 1,86 mA / (50 Hz · 100 µF) = 0,37 V
// Spannungsabfall unter Last (Kaskade mit n = 1 Stufe): ΔU_a = I / (f · C) · (2n³/3 + n²/2 − n/6) = 0,37 V · 1 = 0,37 V
// U_m ≈ 18,6 V − 0,37 V = 18,23 V; I_m = 18,23 V / 10 kΩ = 1,823 mA
beispiele.push({
  id: 'spannungsverdoppler', titel: N('Spannungsverdoppler (Villard)', 'Doubleur de tension (Villard)'),
  text: N('C1 und D1 klemmen die Wechselspannung nach oben, D2 und C2 richten den Spitzenwert gleich. Am Ausgang liegt fast die doppelte Scheitelspannung.',
    'C1 et D1 décalent la tension alternative vers le haut, D2 et C2 redressent la valeur de crête. La sortie atteint presque le double de la tension de crête.'),
  frage: N('Wie ändert sich die Ausgangsspannung, wenn R1 auf 1 kΩ sinkt?', 'Comment varie la tension de sortie si R1 descend à 1 kΩ ?'),
  schaltung: S('Spannungsverdoppler', [B('g1', 'FG', 0, 140, 'G1', { form: 'sin', Us: 10, f: 50 }), B('c1', 'C', 100, 40, 'C1', { C: 100e-6, u0: -9.3 }),
    B('d1', 'f7.D', 180, 140, 'D1', {}, 270), B('d2', 'f7.D', 260, 40, 'D2'), B('c2', 'C', 340, 140, 'C2', { C: 100e-6, u0: 18.6 }, 90),
    B('r1', 'R', 440, 140, 'R1', { R: 10000 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [220, 40]), D([180, 40], [180, 100]), D([300, 40], [440, 40], [440, 100]), D([340, 40], [340, 100]),
    D([0, 180], [0, 240], [440, 240]), D([180, 180], [180, 240]), D([340, 180], [340, 240]), D([440, 180], [440, 240])]),
  sim: SIN50, dauer: 0.3, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 18.23, tol: 0.02 }, { name: 'R1', groesse: 'Im', wert: 1.823e-3, tol: 0.02 }],
});

// 30 Z-Diode bei schwankender Eingangsspannung (10 V und 15 V, R_V = 100 Ω, U_Z = 5,1 V, r_Z = 0,5 Ω, R_L = 330 Ω)
// U = U_Z + r_Z · I_Z mit I_Z = (U_e − U) / R_V − U / R_L → U = (U_Z + r_Z · U_e / R_V) / (1 + r_Z / R_V + r_Z / R_L)
// 10 V: U = (5,1 + 0,05) / 1,006515 = 5,117 V; 15 V: U = (5,1 + 0,075) / 1,006515 = 5,142 V → ΔU = 25 mV bei ΔU_e = 5 V
beispiele.push({
  id: 'zdiode_eingang', titel: N('Z-Diode bei schwankender Eingangsspannung', 'Diode Zener avec tension d’entrée variable'),
  text: N('Beide Schaltungen sind gleich, nur die Eingangsspannung ist verschieden (10 V und 15 V). Die Lastspannung ändert sich trotzdem nur um etwa 25 mV, den Rest nimmt R_V auf.',
    'Les deux montages sont identiques, seule la tension d’entrée diffère (10 V et 15 V). La tension de charge ne varie pourtant que d’environ 25 mV, R_V absorbe le reste.'),
  frage: N('Bis zu welcher Eingangsspannung nach unten funktioniert die Stabilisierung noch?', 'Jusqu’à quelle tension d’entrée minimale la stabilisation fonctionne-t-elle encore ?'),
  schaltung: S('Z-Diode Eingang', [B('g1', 'UQ', 0, 140, 'G1', { U: 10 }), B('r1', 'R', 100, 40, 'R1', { R: 100 }), B('z1', 'f7.Z', 200, 140, 'D1', { UZ: 5.1, rZ: 0.5 }, 270),
    B('r2', 'R', 300, 140, 'R2', { R: 330 }, 90),
    B('g2', 'UQ', 420, 140, 'G2', { U: 15 }), B('r3', 'R', 520, 40, 'R3', { R: 100 }), B('z2', 'f7.Z', 620, 140, 'D2', { UZ: 5.1, rZ: 0.5 }, 270),
    B('r4', 'R', 720, 140, 'R4', { R: 330 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [300, 40], [300, 100]), D([200, 40], [200, 100]), D([420, 100], [420, 40], [480, 40]), D([560, 40], [720, 40], [720, 100]), D([620, 40], [620, 100]),
    D([0, 180], [0, 240], [720, 240]), D([200, 180], [200, 240]), D([300, 180], [300, 240]), D([420, 180], [420, 240]), D([620, 180], [620, 240]), D([720, 180], [720, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R2', groesse: 'u' }, { name: 'R4', groesse: 'u' }],
  soll: [{ name: 'R2', groesse: 'u', wert: 5.117 }, { name: 'R4', groesse: 'u', wert: 5.142 }],
});

// 31 Überspannungsschutz mit Z-Diode (U_Z = 15 V, r_Z = 0,1 Ω, R_V = 47 Ω, Gerät R_L = 1 kΩ)
// Normalbetrieb 12 V: Z-Diode sperrt, U = 12 V · 1000 / 1047 = 11,461 V
// Fehler 24 V: U = (15 + 0,1 · 24 / 47) / (1 + 0,1 / 47 + 0,1 / 1000) = 15,018 V; I_Z = (24 − 15,018) / 47 − 15,018 / 1000 = 176,1 mA
beispiele.push({
  id: 'ueberspannungsschutz', titel: N('Überspannungsschutz mit Z-Diode', 'Protection contre les surtensions par diode Zener'),
  text: N('Links arbeitet das Gerät R2 normal an 12 V, die Z-Diode sperrt. Rechts liegt eine fehlerhafte Spannung von 24 V an: D2 bricht durch und hält das Gerät bei etwa 15 V.',
    'À gauche, l’appareil R2 fonctionne normalement sous 12 V, la diode Zener bloque. À droite, une tension défectueuse de 24 V est appliquée : D2 entre en avalanche et maintient l’appareil à environ 15 V.'),
  frage: N('Welche Leistung muss D2 im Fehlerfall aushalten?', 'Quelle puissance D2 doit-elle supporter en cas de défaut ?'),
  schaltung: S('Überspannungsschutz', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('r1', 'R', 100, 40, 'R1', { R: 47 }), B('z1', 'f7.Z', 200, 140, 'D1', { UZ: 15, rZ: 0.1 }, 270),
    B('r2', 'R', 300, 140, 'R2', { R: 1000 }, 90),
    B('g2', 'UQ', 420, 140, 'G2', { U: 24 }), B('r3', 'R', 520, 40, 'R3', { R: 47 }), B('z2', 'f7.Z', 620, 140, 'D2', { UZ: 15, rZ: 0.1 }, 270),
    B('r4', 'R', 720, 140, 'R4', { R: 1000 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [300, 40], [300, 100]), D([200, 40], [200, 100]), D([420, 100], [420, 40], [480, 40]), D([560, 40], [720, 40], [720, 100]), D([620, 40], [620, 100]),
    D([0, 180], [0, 240], [720, 240]), D([200, 180], [200, 240]), D([300, 180], [300, 240]), D([420, 180], [420, 240]), D([620, 180], [620, 240]), D([720, 180], [720, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R2', groesse: 'u' }, { name: 'R4', groesse: 'u' }, { name: 'D2', groesse: 'i' }],
  soll: [{ name: 'R2', groesse: 'u', wert: 11.461 }, { name: 'R4', groesse: 'u', wert: 15.018 }, { name: 'D2', groesse: 'i', wert: -0.1761 }],
});

// ============================================================ Erweiterung Bibliothek: Gleichrichter und Netzteile
// Brücke B2 an G1 (links), Gleichstromseite ab x = 180: p bei (180,120), n bei (180,160); dx verschiebt den ganzen Aufbau
const brueckeTeile = (dx, U, UF, n = '') => [B('g1' + n, 'UW', dx, 140, 'G1' + n, { U }), B('v1' + n, 'f7.B2', dx + 140, 140, 'D1' + n, { UF })];
const brueckeDraehte = (dx) => [D([dx, 100], [dx + 80, 100], [dx + 80, 120], [dx + 100, 120]), D([dx, 180], [dx + 80, 180], [dx + 80, 160], [dx + 100, 160])];

// 32 M1 mit ohmsch-induktiver Last und Freilaufdiode (ideale Dioden, U = 12 V, R = 10 Ω, L = 0,5 H)
// U_d = 0,45 · U = 5,402 V (Freilaufdiode hält u_d in der negativen Halbwelle auf 0); I_d = U_d / R = 0,540 A; τ = L / R = 50 ms ≫ T
beispiele.push({
  id: 'm1_freilauf_rl', titel: N('M1 mit Spule und Freilaufdiode', 'Redresseur M1 avec bobine et diode de roue libre'),
  text: N('Die Spule glättet den Laststrom, in der negativen Halbwelle führt D2 den Strom weiter. Die Spannung am Ausgang bleibt die Einweg-Halbwelle, der Strom aber ist fast glatt.',
    'La bobine lisse le courant de charge ; pendant l’alternance négative, D2 assure la continuité du courant. La tension de sortie reste une demi-onde, mais le courant est presque continu.'),
  frage: N('Was passiert mit dem Strom, wenn du D2 entfernst?', 'Que devient le courant si tu retires D2 ?'),
  schaltung: S('M1 mit Freilauf', [B('g1', 'UW', 0, 140, 'G1', { U: 12 }), B('v1', 'f7.M1', 100, 40, 'D1', { UF: 0 }), B('d2', 'f7.D', 200, 140, 'D2', { UF: 0 }, 270),
    B('r1', 'R', 300, 80, 'R1', { R: 10 }, 90), B('l1', 'L', 300, 160, 'L1', { L: 0.5 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [300, 40]), D([200, 40], [200, 100]), D([0, 180], [0, 240], [300, 240]), D([200, 180], [200, 240]), D([300, 200], [300, 240])]),
  sim: NETZ, dauer: 0.4, oszi: [{ name: 'D2', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 0.5402, tol: 0.02 }, { name: 'R1', groesse: 'Um', wert: 5.402, tol: 0.02 }],
});

// 33 M1 mit Glättungskondensator (U = 12 V, U_F = 0,7 V, C = 2200 µF, R = 100 Ω)
// Û_d = √2 · 12 V − 0,7 V = 16,27 V; ΔU ≈ I / (f · C) = U_m / (100 Ω · 50 Hz · 2200 µF) = 0,0909 · U_m
// U_m = Û_d − ΔU / 2 → U_m = 16,27 V / 1,04545 = 15,56 V; I_m = 0,1556 A
beispiele.push({
  id: 'm1_glaettung', titel: N('Einweggleichrichter mit Glättungskondensator', 'Redresseur simple alternance avec condensateur de lissage'),
  text: N('C1 lädt sich in jeder positiven Halbwelle auf den Scheitelwert auf und speist die Last eine ganze Periode lang. Die Welligkeit ist doppelt so groß wie bei der Brücke: ΔU ≈ I / (f · C).',
    'C1 se charge à la valeur de crête à chaque alternance positive et alimente la charge pendant toute une période. L’ondulation est deux fois plus grande qu’avec le pont : ΔU ≈ I / (f · C).'),
  frage: N('Wie groß müsste C1 sein, damit die Welligkeit wie bei der Brücke wird?', 'Quelle capacité faudrait-il pour obtenir la même ondulation qu’avec le pont ?'),
  schaltung: S('M1 mit Glättung', [B('g1', 'UW', 0, 140, 'G1', { U: 12 }), B('v1', 'f7.M1', 100, 40, 'D1', { UF: 0.7 }), B('c1', 'C', 200, 140, 'C1', { C: 2200e-6, u0: 15.5 }, 90),
    B('r1', 'R', 300, 140, 'R1', { R: 100 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [300, 40], [300, 100]), D([200, 40], [200, 100]), D([0, 180], [0, 240], [300, 240]), D([200, 180], [200, 240]), D([300, 180], [300, 240])]),
  sim: NETZ, dauer: 0.3, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 15.56, tol: 0.03 }, { name: 'R1', groesse: 'Im', wert: 0.1556, tol: 0.03 }],
});

// 34 B2 mit ohmsch-induktiver Last (ideal, U = 12 V, R = 10 Ω, L = 0,2 H)
// U_d = 0,9 · U = 10,80 V; I_d = U_d / R = 1,080 A; τ = L / R = 20 ms → der Strom ist fast glatt (Stromglättung)
beispiele.push({
  id: 'b2_ohmsch_induktiv', titel: N('B2 mit ohmsch-induktiver Last', 'Pont B2 sur charge résistive-inductive'),
  text: N('Die Spule L1 glättet den Strom: Die Spannung u_d pulsiert wie bei ohmscher Last, der Strom schwankt nur noch wenig um I_d = U_d / R.',
    'La bobine L1 lisse le courant : la tension u_d pulse comme sur charge résistive, mais le courant ne varie plus que faiblement autour de I_d = U_d / R.'),
  frage: N('Wie ändert sich die Welligkeit des Stroms, wenn du L1 verdoppelst?', 'Comment varie l’ondulation du courant si tu doubles L1 ?'),
  schaltung: S('B2 ohmsch-induktiv', [...brueckeTeile(0, 12, 0), B('r1', 'R', 340, 160, 'R1', { R: 10 }, 90), B('l1', 'L', 340, 240, 'L1', { L: 0.2 }, 90), M(200, 320)],
  [...brueckeDraehte(0), D([180, 120], [340, 120]), D([180, 160], [200, 160], [200, 320], [340, 320]), D([340, 280], [340, 320])]),
  sim: NETZ, dauer: 0.2, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 1.080, tol: 0.02 }, { name: 'R1', groesse: 'Um', wert: 10.80, tol: 0.02 }],
});

// 35 Glättung im Vergleich: B2 mit 470 µF und 2200 µF (U = 12 V, U_F = 0,7 V, R = 100 Ω)
// Û_d = √2 · 12 − 2 · 0,7 = 15,57 V; ΔU ≈ I / (2 · f · C) = U_m / (R · 2f · C); U_m = Û_d − ΔU / 2
// 470 µF: ΔU = 0,2128 · U_m → U_m = 15,57 / 1,1064 = 14,07 V;  2200 µF: ΔU = 0,04545 · U_m → U_m = 15,57 / 1,0227 = 15,22 V
beispiele.push({
  id: 'b2_glaettung_vergleich', titel: N('Glättungskondensator: zwei Größen im Vergleich', 'Condensateur de lissage : deux valeurs comparées'),
  text: N('Zwei gleiche Brückengleichrichter, links mit 470 µF, rechts mit 2200 µF. Vergleiche die Welligkeit im Oszilloskop: der kleinere Kondensator entlädt sich zwischen den Kuppen viel stärker.',
    'Deux ponts identiques, à gauche avec 470 µF, à droite avec 2200 µF. Compare l’ondulation à l’oscilloscope : le petit condensateur se décharge bien plus entre deux crêtes.'),
  frage: N('Wie groß ist die Welligkeit links ungefähr in Volt?', 'Quelle est approximativement l’ondulation à gauche en volts ?'),
  schaltung: S('Glättung Vergleich', [...brueckeTeile(0, 12, 0.7), B('c1', 'C', 260, 160, 'C1', { C: 470e-6, u0: 14 }, 90), B('r1', 'R', 340, 160, 'R1', { R: 100 }, 90),
    ...brueckeTeile(440, 12, 0.7, 'b'), B('c2', 'C', 700, 160, 'C2', { C: 2200e-6, u0: 15 }, 90), B('r2', 'R', 780, 160, 'R2', { R: 100 }, 90), M(200, 240), M(640, 240)],
  [...brueckeDraehte(0), D([180, 120], [340, 120]), D([180, 160], [200, 160], [200, 240], [340, 240]), D([340, 200], [340, 240]), D([260, 200], [260, 240]),
    ...brueckeDraehte(440), D([620, 120], [780, 120]), D([620, 160], [640, 160], [640, 240], [780, 240]), D([780, 200], [780, 240]), D([700, 200], [700, 240])]),
  sim: NETZ, dauer: 0.3, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'R2', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 14.07, tol: 0.03 }, { name: 'R2', groesse: 'Um', wert: 15.22, tol: 0.03 }],
});

// 36 B2 mit RC-Siebglied (C1 = C2 = 2200 µF, R2 = 10 Ω, R1 = 100 Ω, U_F = 0,7 V)
// C1 sieht R_ges = 110 Ω: ΔU_1 = U_m1 / (110 · 100 · 2200 µ) = 0,0413 · U_m1 → U_m1 = 15,57 / 1,02066 = 15,26 V
// Ausgang (Teiler für Gleichanteil): U_m = 15,26 V · 100 / 110 = 13,87 V; Brummdämpfung ≈ 1 / (ω · R2 · C2) = 1 / (2π · 100 · 10 · 2200 µ) ≈ 0,07
beispiele.push({
  id: 'b2_siebglied', titel: N('Brückengleichrichter mit RC-Siebglied', 'Pont redresseur avec filtre RC'),
  text: N('Nach dem Ladekondensator C1 folgt ein Siebglied aus R2 und C2. Der Gleichanteil sinkt nur wenig, die Brummspannung wird aber auf etwa ein Vierzehntel gedämpft.',
    'Le condensateur réservoir C1 est suivi d’un filtre R2-C2. La composante continue baisse peu, mais l’ondulation est atténuée d’environ un facteur quatorze.'),
  frage: N('Warum nimmt man für R2 keinen großen Widerstand?', 'Pourquoi ne choisit-on pas une grande résistance pour R2 ?'),
  schaltung: S('Siebglied', [...brueckeTeile(0, 12, 0.7), B('c1', 'C', 260, 160, 'C1', { C: 2200e-6, u0: 15.2 }, 90), B('r2', 'R', 340, 120, 'R2', { R: 10 }),
    B('c2', 'C', 420, 160, 'C2', { C: 2200e-6, u0: 13.8 }, 90), B('r1', 'R', 500, 160, 'R1', { R: 100 }, 90), M(200, 240)],
  [...brueckeDraehte(0), D([180, 120], [300, 120]), D([380, 120], [500, 120]), D([180, 160], [200, 160], [200, 240], [500, 240]),
    D([260, 200], [260, 240]), D([420, 200], [420, 240]), D([500, 200], [500, 240])]),
  sim: NETZ, dauer: 0.3, oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 13.87, tol: 0.03 }, { name: 'C1', groesse: 'Um', wert: 15.26, tol: 0.03 }],
});

// 37 Netzteil komplett: Trafo 230 V / 15 V (N1/N2 = 920/60), B2 (U_F = 0,7 V), C1 = 1000 µF, R_V = 100 Ω, Z-Diode 12 V (r_Z = 0,5 Ω), Last 240 Ω
// Û_d = √2 · 15 V − 1,4 V = 19,81 V; Last: I_L = 12,01 V / 240 Ω = 50,0 mA
// I_V = (U_C − 12,01) / 100, U_C = Û_d − ΔU / 2 mit ΔU = I_V / (2f · C) = I_V / 0,1 → 105 · I_V = 7,80 → I_V = 74,3 mA, U_C,m = 19,44 V
// I_Z = 74,3 − 50,0 = 24,3 mA → U_a = 12 V + 0,5 Ω · 24,3 mA = 12,01 V
beispiele.push({
  id: 'netzteil_komplett', titel: N('Netzteil: Trafo, Brücke, Glättung, Z-Stabilisierung', 'Alimentation : transformateur, pont, lissage, stabilisation Zener'),
  text: N('Der Transformator setzt 230 V auf 15 V herunter, die Brücke richtet gleich, C1 glättet und die Z-Diode stabilisiert auf 12 V. Die Welligkeit an C1 ist fast 1 V, am Ausgang bleibt davon kaum etwas übrig.',
    'Le transformateur abaisse 230 V à 15 V, le pont redresse, C1 lisse et la diode Zener stabilise à 12 V. L’ondulation sur C1 approche 1 V ; à la sortie, il n’en reste presque rien.'),
  frage: N('Welche Leistung setzt R3 in Wärme um?', 'Quelle puissance R3 dissipe-t-elle en chaleur ?'),
  schaltung: S('Netzteil', [B('g1', 'UW', 0, 140, 'G1', { U: 230 }), B('t1', 'f6.Trafo', 120, 140, 'T1', { N1: 920, N2: 60 }), B('v1', 'f7.B2', 260, 140, 'D1', { UF: 0.7 }),
    B('c1', 'C', 360, 160, 'C1', { C: 1000e-6, u0: 19.4 }, 90), B('r3', 'R', 440, 120, 'R3', { R: 100 }), B('z1', 'f7.Z', 520, 160, 'D2', { UZ: 12, rZ: 0.5 }, 270),
    B('r2', 'R', 620, 160, 'R2', { R: 240 }, 90), M(0, 240), M(320, 240)],
  [D([0, 100], [80, 100]), D([0, 180], [0, 240]), D([0, 180], [80, 180]), D([160, 100], [200, 100], [200, 120], [220, 120]), D([160, 180], [200, 180], [200, 160], [220, 160]),
    D([300, 120], [400, 120]), D([480, 120], [620, 120]), D([300, 160], [320, 160], [320, 240], [620, 240]),
    D([360, 200], [360, 240]), D([520, 200], [520, 240]), D([620, 200], [620, 240])]),
  sim: NETZ, dauer: 0.3, oszi: [{ name: 'C1', groesse: 'u' }, { name: 'R2', groesse: 'u' }],
  soll: [{ name: 'R2', groesse: 'Um', wert: 12.01 }, { name: 'R2', groesse: 'Im', wert: 0.05005 }, { name: 'C1', groesse: 'Um', wert: 19.44, tol: 0.03 }],
});

// 38 Dreipuls-Mittelpunktschaltung M3 aus Einzeldioden (230/400 V, ideal, R = 100 Ω)
// U_d = 3 · √6 / (2π) · U_Str = 1,17 · 230 V = 269,0 V; I_d = 269,0 V / 100 Ω = 2,690 A
beispiele.push({
  id: 'm3_dreipuls', titel: N('Dreipuls-Mittelpunktschaltung M3', 'Redresseur triphasé à point milieu M3'),
  text: N('Jede Diode hängt an einem Außenleiter, die Last liegt zwischen dem gemeinsamen Katodenpunkt und dem Neutralleiter. Es leitet immer die Diode mit der höchsten Strangspannung: drei Kuppen je Periode, U_d = 1,17 · U.',
    'Chaque diode est reliée à une phase ; la charge est branchée entre le point commun des cathodes et le neutre. La diode de la tension simple la plus élevée conduit : trois bosses par période, U_d = 1,17 · U.'),
  frage: N('Wie groß ist der Strom im Neutralleiter im Mittel?', 'Quel est le courant moyen dans le neutre ?'),
  schaltung: S('M3', [B('g1', 'UW', 0, 200, 'G1', { U: 230, phi: 0 }), B('g2', 'UW', 160, 200, 'G2', { U: 230, phi: -120 }), B('g3', 'UW', 320, 200, 'G3', { U: 230, phi: -240 }),
    B('d1', 'f7.D', 500, 40, 'D1', { UF: 0 }), B('d2', 'f7.D', 500, 80, 'D2', { UF: 0 }), B('d3', 'f7.D', 500, 120, 'D3', { UF: 0 }), B('r1', 'R', 580, 180, 'R1', { R: 100 }, 90), M(0, 280)],
  [D([0, 160], [0, 40], [460, 40]), D([160, 160], [160, 80], [460, 80]), D([320, 160], [320, 120], [460, 120]),
    D([540, 40], [580, 40], [580, 140]), D([540, 80], [580, 80]), D([540, 120], [580, 120]),
    D([0, 240], [0, 280], [580, 280]), D([160, 240], [160, 280]), D([320, 240], [320, 280]), D([580, 220], [580, 280])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'G1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 269.0 }, { name: 'R1', groesse: 'Im', wert: 2.690 }],
});

// 39 B2 mit Freilaufdiode an Gleichstrommotor-Ersatz (U = 24 V, ideal; Motor R = 2 Ω, L = 50 mH, Gegenspannung 15 V)
// U_d = 0,9 · 24 V = 21,6 V; I_d = (U_d − U_q) / R = (21,6 − 15) / 2 = 3,3 A; U_R,m = 6,6 V
beispiele.push({
  id: 'b2_motor_freilauf', titel: N('Brückengleichrichter an Gleichstrommotor', 'Pont redresseur alimentant un moteur à courant continu'),
  text: N('Der Motor ist als Ersatzschaltung aus Wicklungswiderstand R1, Induktivität L1 und Gegenspannung G2 gezeichnet. Den Strom bestimmt nur die Differenz U_d − U_q; D2 führt ihn beim Abschalten weiter.',
    'Le moteur est représenté par son schéma équivalent : résistance d’induit R1, inductance L1 et force contre-électromotrice G2. Seule la différence U_d − U_q détermine le courant ; D2 le maintient à la coupure.'),
  frage: N('Was passiert mit dem Strom, wenn der Motor schneller dreht und U_q auf 20 V steigt?', 'Que devient le courant si le moteur accélère et que U_q monte à 20 V ?'),
  schaltung: S('B2 Motor', [...brueckeTeile(0, 24, 0), B('d2', 'f7.D', 300, 240, 'D2', {}, 270), B('r1', 'R', 400, 160, 'R1', { R: 2 }, 90), B('l1', 'L', 400, 240, 'L1', { L: 0.05 }, 90),
    B('g2', 'UQ', 400, 320, 'G2', { U: 15 }), M(200, 400)],
  [...brueckeDraehte(0), D([180, 120], [400, 120]), D([300, 120], [300, 200]), D([300, 280], [300, 400]), D([180, 160], [200, 160], [200, 400], [400, 400]), D([400, 360], [400, 400])]),
  sim: NETZ, dauer: 0.25, oszi: [{ name: 'R1', groesse: 'i' }, { name: 'D1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 3.3, tol: 0.02 }, { name: 'R1', groesse: 'Um', wert: 6.6, tol: 0.02 }],
});

// 40 Akku laden über Brückengleichrichter (U = 15 V, U_F = 0,7 V, R = 2 Ω, Akku 12 V)
// Strom fließt nur, solange |u| > U_0 = 12 V + 2 · 0,7 V = 13,4 V: sin θ_1 = 13,4 / 21,21 → θ_1 = 0,684 rad, cos θ_1 = 0,775
// R_ges = 2 Ω + 2 · 0,01 Ω = 2,02 Ω; I_m = (2 · Û · cos θ_1 − U_0 · (π − 2θ_1)) / (π · R_ges) = (32,89 − 23,77) / (π · 2,02) = 1,437 A
// Scheitelstrom î = (21,21 − 13,4) / 2,02 = 3,87 A
beispiele.push({
  id: 'akku_laden', titel: N('Akku laden über Brückengleichrichter', 'Charge d’un accumulateur par pont redresseur'),
  text: N('Der Akku G2 wirkt als Gegenspannung: Strom fließt nur in den Spitzen, wenn die gleichgerichtete Spannung über 13,4 V liegt. R1 begrenzt den Ladestrom.',
    'L’accumulateur G2 agit comme une tension opposée : le courant ne circule qu’aux crêtes, lorsque la tension redressée dépasse 13,4 V. R1 limite le courant de charge.'),
  frage: N('Wie lange dauert es, einen 7-Ah-Akku mit diesem Strom zu laden?', 'Combien de temps faut-il pour charger un accumulateur de 7 Ah avec ce courant ?'),
  schaltung: S('Akku laden', [...brueckeTeile(0, 15, 0.7), B('r1', 'R', 340, 160, 'R1', { R: 2 }, 90), B('g2', 'UQ', 340, 240, 'G2', { U: 12 }), M(200, 320)],
  [...brueckeDraehte(0), D([180, 120], [340, 120]), D([180, 160], [200, 160], [200, 320], [340, 320]), D([340, 280], [340, 320])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'R1', groesse: 'i' }, { name: 'G1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 1.437, tol: 0.02 }, { name: 'R1', groesse: 'u', wert: 0, abs: 1e-3 }],
});

// ============================================================ Erweiterung Bibliothek: Transistor als Schalter
// 41 Transistor schaltet eine LED (5 V)
// I_C = (5 V − U_F − U_CEsat) / R_1 = (5 − 1,8 − 0,2) / 150 Ω = 20,0 mA; I_B = (5 V − 0,7 V) / 10 kΩ = 0,43 mA > I_C / B = 0,2 mA
{
  const st = steuerkreis(5, 10000, false);
  beispiele.push({
    id: 'transistor_led', titel: N('Transistor schaltet eine LED', 'Transistor commandant une LED'),
    text: N('Ein kleiner Basisstrom von 0,43 mA schaltet über T1 einen LED-Strom von 20 mA. R1 begrenzt den LED-Strom, R2 den Basisstrom.',
      'Un faible courant de base de 0,43 mA commande via T1 un courant de LED de 20 mA. R1 limite le courant de la LED, R2 celui de la base.'),
    frage: N('Bis zu welchem Wert darfst du R2 erhöhen, damit T1 noch sicher durchschaltet?', 'Jusqu’à quelle valeur peux-tu augmenter R2 pour que T1 reste saturé ?'),
    schaltung: S('Transistor LED', [B('g1', 'UQ', 0, 140, 'G1', { U: 5 }), B('r1', 'R', 400, 0, 'R1', { R: 150 }, 90), B('d1', 'f7.LED', 400, 80, 'D1', {}, 90),
      B('t1', 'f7.NPN', 380, 160, 'T1', { B: 100 }), ...st.teile, M(0, 240)],
    [D([0, 100], [0, -40], [400, -40]), D([0, 180], [0, 240], [400, 240]), D([400, 200], [400, 240]), ...st.draehte]),
    sim: GLEICH, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'D1', groesse: 'i' }, { name: 'T1', groesse: 'u' }],
    soll: [{ name: 'D1', groesse: 'i', wert: 0.02 }, { name: 'T1', groesse: 'iB', wert: 4.3e-4 }],
  });
}

// 42 Dämmerungsschalter-Prinzip (Poti 10 kΩ statt Spannungsteiler mit LDR, x = 0,5 „dunkel“)
// U_0 = 12 V · 0,5 = 6 V; R_i = 10 kΩ · 0,5 · 0,5 = 2,5 kΩ; I_B = (6 − 0,7) / (2,5 k + 1 k) = 1,514 mA
// B · I_B = 200 · 1,514 mA = 303 mA > I_C = (12 − 0,2) / 48 Ω = 245,8 mA → gesättigt, Lampe an
beispiele.push({
  id: 'daemmerungsschalter', titel: N('Dämmerungsschalter (Prinzip)', 'Interrupteur crépusculaire (principe)'),
  text: N('Das Potentiometer ersetzt den Spannungsteiler aus Festwiderstand und Fotowiderstand. Bei x = 0,5 („dunkel“) schaltet T1 die Lampe ein; schiebe x gegen 1 („hell“), dann sinkt die Basisspannung unter 0,7 V und die Lampe geht aus.',
    'Le potentiomètre remplace le diviseur formé d’une résistance fixe et d’une photorésistance. Pour x = 0,5 (« sombre »), T1 allume la lampe ; pousse x vers 1 (« clair ») : la tension de base passe sous 0,7 V et la lampe s’éteint.'),
  frage: N('Ab welcher Schleiferstellung geht die Lampe aus?', 'À partir de quelle position du curseur la lampe s’éteint-elle ?'),
  schaltung: S('Dämmerungsschalter', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('rp', 'Poti', 160, 140, 'R1', { R: 10000, x: 0.5 }, 90), B('r2', 'R', 300, 160, 'R2', { R: 1000 }),
    B('p1', 'Lampe', 400, 80, 'P1', { Un: 12, Pn: 3 }, 90), B('t1', 'f7.NPN', 380, 160, 'T1', { B: 200 }), M(0, 240)],
  [D([0, 100], [0, 40], [400, 40]), D([160, 40], [160, 100]), D([200, 140], [220, 140], [220, 160], [260, 160]), D([0, 180], [0, 240], [400, 240]), D([160, 180], [160, 240]), D([400, 200], [400, 240])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'P1', groesse: 'i' }, { name: 'T1', groesse: 'u' }],
  soll: [{ name: 'P1', groesse: 'i', wert: 0.2458 }, { name: 'T1', groesse: 'iB', wert: 1.514e-3 }],
});

// 43 Zeitschalter: Kondensator an der Basis hält den Transistor nach dem Loslassen (C = 100 µF, R_B = 10 kΩ, τ = R_B · C = 1 s)
// gedrückt: u_C = 12 V − 100 Ω · (12 − 0,7) / 10 kΩ = 11,89 V; nach dem Loslassen u_C(t) = 0,7 V + 11,19 V · e^(−t/τ)
// t = 1 s nach dem Loslassen: u_C = 0,7 + 11,19 · 0,3679 = 4,815 V; I_B = 4,115 V / 10 kΩ = 0,41 mA
// LED-Strom (gesättigt, B · I_B = 41 mA): I = (12 − 1,8 − 0,2) / 470 Ω = 21,28 mA; aus bei I_B < I_C / B → u_C < 2,83 V → t ≈ τ · ln(11,19 / 2,13) = 1,66 s
beispiele.push({
  id: 'zeitschalter_rc', titel: N('Zeitschalter mit RC-Glied an der Basis', 'Minuterie avec circuit RC sur la base'),
  text: N('Ein Druck auf S1 lädt C1 auf. Nach dem Loslassen entlädt sich C1 über R2 in die Basis und hält die LED noch etwa 1,7 s an. Die Zeit wächst mit R2 · C1.',
    'Une pression sur S1 charge C1. Après relâchement, C1 se décharge via R2 dans la base et maintient la LED allumée encore environ 1,7 s. La durée croît avec R2 · C1.'),
  frage: N('Wie lange bleibt die LED an, wenn du C1 verdoppelst?', 'Combien de temps la LED reste-t-elle allumée si tu doubles C1 ?'),
  schaltung: S('Zeitschalter', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('s1', 'TasterS', 100, 40, 'S1'), B('r1', 'R', 200, 40, 'R1', { R: 100 }),
    B('c1', 'C', 260, 160, 'C1', { C: 100e-6 }, 90), B('r2', 'R', 320, 120, 'R2', { R: 10000 }), B('t1', 'f7.NPN', 400, 120, 'T1', { B: 100 }),
    B('r3', 'R', 420, -40, 'R3', { R: 470 }, 90), B('d1', 'f7.LED', 420, 40, 'D1', {}, 90), M(0, 240)],
  [D([0, 100], [0, -80], [420, -80]), D([0, 40], [60, 40]), D([140, 40], [160, 40]), D([240, 40], [260, 40], [260, 120]), D([260, 120], [280, 120]),
    D([0, 180], [0, 240], [420, 240]), D([260, 200], [260, 240]), D([420, 160], [420, 240])]),
  sim: { modus: 'zeit', dt: 5e-4, fenster: 3 }, ablauf: [{ t: 0.01, name: 'S1', aktion: 'druck' }, { t: 0.21, name: 'S1', aktion: 'los' }], dauer: 1.21,
  oszi: [{ name: 'C1', groesse: 'u' }, { name: 'D1', groesse: 'i' }],
  soll: [{ name: 'C1', groesse: 'u', wert: 4.815, tol: 0.02 }, { name: 'D1', groesse: 'i', wert: 0.02128 }],
});

// 44 Darlington-Schaltung aus zwei Transistoren (B je 100, R_B = 100 kΩ, Last 5 Ω an 12 V)
// I_B1 = (12 V − 2 · 0,7 V) / 100 kΩ = 0,106 mA; I_B2 = I_E1 = (B + 1) · I_B1 = 10,7 mA; I_C2 = B · I_B2 = 1,070 A
// I_Last = I_C1 + I_C2 = 10,6 mA + 1,070 A = 1,080 A (Gesamtverstärkung ≈ B² = 10 000); U_CE2 = 12 − 5,40 = 6,6 V → aktiv
beispiele.push({
  id: 'darlington', titel: N('Darlington-Schaltung', 'Montage Darlington'),
  text: N('Der Emitterstrom von T1 ist der Basisstrom von T2, die Verstärkungen multiplizieren sich: B_ges ≈ B1 · B2. Ein Basisstrom von 0,1 mA steuert so über 1 A.',
    'Le courant d’émetteur de T1 est le courant de base de T2 : les gains se multiplient, B_tot ≈ B1 · B2. Un courant de base de 0,1 mA commande ainsi plus de 1 A.'),
  frage: N('Welche Basis-Emitter-Spannung braucht die Darlington-Schaltung insgesamt?', 'Quelle tension base-émetteur le montage Darlington nécessite-t-il au total ?'),
  schaltung: S('Darlington', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('r1', 'R', 220, 120, 'R1', { R: 100000 }), B('t1', 'f7.NPN', 300, 120, 'T1', { B: 100 }),
    B('t2', 'f7.NPN', 420, 160, 'T2', { B: 100 }), B('r2', 'R', 440, 80, 'R2', { R: 5 }, 90), M(0, 280)],
  [D([0, 100], [0, 40], [440, 40]), D([180, 120], [140, 120], [140, 40]), D([320, 80], [360, 80], [360, 120], [440, 120]), D([320, 160], [380, 160]),
    D([0, 180], [0, 280], [440, 280]), D([440, 200], [440, 280])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R2', groesse: 'i' }, { name: 'T2', groesse: 'u' }],
  soll: [{ name: 'R2', groesse: 'i', wert: 1.080 }, { name: 'T2', groesse: 'iB', wert: 0.0107 }],
});

// 45 PNP-Transistor als Schalter gegen Plus (High-Side)
// S1 zieht die Basis über R1 = 1 kΩ auf 0 V: I_R1 = (12 − 0,7) V / 1 kΩ = 11,3 mA (Strom fließt von der Basis zu S1, im Pfeilsinn von R1 also −11,3 mA)
// Lampe: I = (12 V − 0,2 V) / 48 Ω = 245,8 mA
beispiele.push({
  id: 'pnp_schalter', titel: N('PNP-Transistor als Schalter gegen Plus', 'Transistor PNP en commutation côté plus'),
  text: N('Der Emitter liegt an Plus, die Lampe hängt zwischen Kollektor und Masse. S1 zieht die Basis nach unten, dann schaltet T1 durch; R2 hält die Basis bei offenem S1 auf Emitterpotential.',
    'L’émetteur est relié au plus, la lampe est branchée entre collecteur et masse. S1 tire la base vers le bas, T1 conduit ; R2 maintient la base au potentiel de l’émetteur quand S1 est ouvert.'),
  frage: N('Warum schaltet man Lasten in Fahrzeugen oft gegen Plus?', 'Pourquoi commute-t-on souvent les charges côté plus dans les véhicules ?'),
  schaltung: S('PNP-Schalter', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('r2', 'R', 240, 80, 'R2', { R: 10000 }, 90), B('s1', 'Schalter', 240, 200, 'S1', {}, 90),
    B('r1', 'R', 300, 120, 'R1', { R: 1000 }), B('t1', 'f7.PNP', 380, 120, 'T1', { B: 100 }), B('p1', 'Lampe', 400, 200, 'P1', { Un: 12, Pn: 3 }, 90), M(0, 280)],
  [D([0, 100], [0, 40], [400, 40], [400, 80]), D([240, 120], [260, 120]), D([240, 120], [240, 160]), D([0, 180], [0, 280], [400, 280]), D([240, 240], [240, 280]), D([400, 240], [400, 280])]),
  sim: GLEICH, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'P1', groesse: 'i' }, { name: 'T1', groesse: 'u' }],
  soll: [{ name: 'P1', groesse: 'i', wert: 0.2458 }, { name: 'R1', groesse: 'i', wert: -0.0113 }],
});

// 46 Transistor als Inverter (NICHT-Glied), Eingang Rechteck 0/5 V, 100 Hz, Tastgrad 0,5
// Eingang 0 V: T1 sperrt, U_a = 5 V; Eingang 5 V: I_B = 4,3 V / 10 kΩ = 0,43 mA, gesättigt, U_a = U_CEsat = 0,2 V, I_C = 4,8 V / 1 kΩ = 4,8 mA
// Mittelwerte: U_a,m = 0,5 · 5 V + 0,5 · 0,2 V = 2,6 V; I_C,m = 0,5 · 4,8 mA = 2,4 mA
beispiele.push({
  id: 'transistor_inverter', titel: N('Transistor als NICHT-Glied (Inverter)', 'Transistor en inverseur (porte NON)'),
  text: N('Liegt am Eingang 5 V, schaltet T1 durch und der Ausgang geht auf 0,2 V. Liegt der Eingang auf 0 V, sperrt T1 und R2 zieht den Ausgang auf 5 V. Das Oszilloskop zeigt die Umkehrung.',
    'Avec 5 V à l’entrée, T1 conduit et la sortie descend à 0,2 V. Avec 0 V à l’entrée, T1 bloque et R2 tire la sortie à 5 V. L’oscilloscope montre l’inversion.'),
  frage: N('Welcher Logikpegel liegt am Ausgang, wenn der Eingang offen bleibt?', 'Quel niveau logique la sortie prend-elle si l’entrée reste en l’air ?'),
  schaltung: S('Inverter', [B('g1', 'UQ', 0, 140, 'G1', { U: 5 }), B('g2', 'FG', 200, 200, 'G2', { form: 'pwm', Us: 5, f: 100, tast: 0.5 }), B('r1', 'R', 300, 160, 'R1', { R: 10000 }),
    B('r2', 'R', 400, 80, 'R2', { R: 1000 }, 90), B('t1', 'f7.NPN', 380, 160, 'T1', { B: 100 }), B('p1', 'VM', 500, 160, 'P1', {}, 90), M(0, 240)],
  [D([0, 100], [0, 40], [400, 40]), D([200, 160], [260, 160]), D([400, 120], [500, 120]), D([0, 180], [0, 240], [500, 240]), D([400, 200], [400, 240]), D([500, 200], [500, 240])]),
  sim: { modus: 'zeit', dt: 1e-5, fenster: 0.02 }, dauer: 0.03, oszi: [{ name: 'G2', groesse: 'u' }, { name: 'P1', groesse: 'u' }],
  soll: [{ name: 'P1', groesse: 'Um', wert: 2.6, tol: 0.02 }, { name: 'R2', groesse: 'Im', wert: 2.4e-3, tol: 0.02 }],
});

// 47 Astabile Kippstufe (Blinker): R_C = 1 kΩ, R_B = 47 kΩ, C = 1 µF an 12 V
// Halbperiode t = ln 2 · R_B · C = 0,693 · 47 kΩ · 1 µF = 32,6 ms → f = 1 / (2 · 32,6 ms) = 15,4 Hz
// Jeder Transistor ist eine Halbperiode gesperrt (U_CE ≈ 12 V) und eine gesättigt (0,2 V): U_CE,m ≈ (12 + 0,2) / 2 = 6,1 V
beispiele.push({
  id: 'astabile_kippstufe', titel: N('Astabile Kippstufe (Blinker)', 'Multivibrateur astable (clignotant)'),
  text: N('Zwei Transistoren schalten sich über C1 und C2 gegenseitig ab: immer leitet einer, der andere sperrt. Die Umschaltzeit bestimmt das Laden von C über R_B, t ≈ 0,69 · R_B · C.',
    'Deux transistors se bloquent mutuellement via C1 et C2 : l’un conduit toujours pendant que l’autre est bloqué. La durée de basculement dépend de la charge de C via R_B, t ≈ 0,69 · R_B · C.'),
  frage: N('Wie ändert sich die Blinkfrequenz, wenn du beide R_B halbierst?', 'Comment varie la fréquence de clignotement si tu divises les deux R_B par deux ?'),
  schaltung: S('Astabile Kippstufe', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('rb1', 'R', 120, 80, 'R1', { R: 47000 }, 90), B('rc1', 'R', 220, 80, 'R2', { R: 1000 }, 90),
    B('t1', 'f7.NPN', 200, 200, 'T1', { B: 100 }), B('c1', 'C', 320, 140, 'C1', { C: 1e-6, u0: 0 }), B('rb2', 'R', 400, 80, 'R3', { R: 47000 }, 90),
    B('rc2', 'R', 500, 80, 'R4', { R: 1000 }, 90), B('t2', 'f7.NPN', 480, 200, 'T2', { B: 100 }), B('c2', 'C', 320, 280, 'C2', { C: 1e-6, u0: 11 }), M(0, 320)],
  [D([0, 140], [0, 40], [500, 40]), D([120, 120], [120, 200], [160, 200]), D([220, 120], [220, 160]), D([220, 140], [280, 140]), D([360, 140], [400, 140]),
    D([400, 120], [400, 200], [440, 200]), D([500, 120], [500, 160]), D([500, 140], [540, 140], [540, 280], [360, 280]), D([280, 280], [80, 280], [80, 160], [120, 160]),
    D([0, 220], [0, 320], [500, 320]), D([220, 240], [220, 320]), D([500, 240], [500, 320])]),
  sim: { modus: 'zeit', dt: 2e-5, fenster: 0.1304 }, dauer: 0.5, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'T2', groesse: 'u' }],
  soll: [{ name: 'T1', groesse: 'Um', wert: 6.1, tol: 0.05 }, { name: 'T2', groesse: 'Um', wert: 6.1, tol: 0.05 }],
});

// ============================================================ Erweiterung Bibliothek: Transistor-Grundschaltungen
// 48 Emitterschaltung mit Kleinsignal (Arbeitspunkt wie Beispiel 11, Eingang Sinus Û = 0,5 V, 1 kHz, R_E nicht überbrückt, R_L = 100 kΩ)
// V = −B · (R_C ∥ R_L) / (r_B + (B + 1) · R_E) = −200 · 2153 Ω / (1 + 201 · 470 Ω) = −4,557 ≈ −R_C / R_E
// Û_a = 4,557 · 0,5 V = 2,279 V; U_a,eff = 2,279 V / √2 = 1,611 V; Gleichanteil an R_L: 0 (Koppelkondensator)
// Startwerte: U_B = 2,750 mA · 470 Ω + 0,7 V = 1,993 V (C1); U_C = 12 − 2,736 mA · 2,2 kΩ = 5,981 V (C2)
beispiele.push({
  id: 'emitterschaltung_kleinsignal', titel: N('Emitterschaltung als Kleinsignalverstärker', 'Montage émetteur commun en amplificateur petits signaux'),
  text: N('Über C1 kommt ein kleiner Sinus auf die Basis, an R_L erscheint er etwa 4,6-mal größer und gegenphasig. Die Verstärkung ist ungefähr R_C / R_E, die Koppelkondensatoren trennen die Gleichspannung ab.',
    'Un petit sinus arrive sur la base via C1 ; sur R_L, il apparaît environ 4,6 fois plus grand et en opposition de phase. Le gain vaut environ R_C / R_E ; les condensateurs de liaison bloquent le continu.'),
  frage: N('Ab welcher Eingangsamplitude wird das Ausgangssignal abgeschnitten?', 'À partir de quelle amplitude d’entrée le signal de sortie est-il écrêté ?'),
  schaltung: S('Kleinsignalverstärker', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('r1', 'R', 200, 80, 'R1', { R: 47000 }, 90), B('r2', 'R', 200, 240, 'R2', { R: 10000 }, 90),
    B('rc', 'R', 340, 80, 'R3', { R: 2200 }, 90), B('t1', 'f7.NPN', 320, 200, 'T1', { B: 200 }), B('re', 'R', 340, 280, 'R4', { R: 470 }, 90),
    B('g2', 'FG', 100, 260, 'G2', { form: 'sin', Us: 0.5, f: 1000 }), B('c1', 'C', 140, 200, 'C1', { C: 10e-6, u0: -1.993 }),
    B('c2', 'C', 420, 140, 'C2', { C: 10e-6, u0: 5.981 }), B('rl', 'R', 500, 180, 'R5', { R: 100000 }, 90), M(0, 320)],
  [D([0, 140], [0, 40], [340, 40]), D([0, 220], [0, 320], [500, 320]), D([200, 120], [200, 200], [280, 200]), D([340, 120], [340, 160]), D([200, 280], [200, 320]),
    D([100, 220], [100, 200]), D([180, 200], [200, 200]), D([100, 300], [100, 320]), D([340, 140], [380, 140]), D([460, 140], [500, 140]), D([500, 220], [500, 320])]),
  sim: { modus: 'zeit', dt: 2.5e-6, fenster: 2e-3 }, dauer: 0.01, oszi: [{ name: 'G2', groesse: 'u' }, { name: 'R5', groesse: 'u' }],
  soll: [{ name: 'R5', groesse: 'U', wert: 1.611, tol: 0.03 }, { name: 'R5', groesse: 'Um', wert: 0, abs: 0.05 }],
});

// 49 Kollektorschaltung (Emitterfolger): Basisteiler 10 k / 10 k an 12 V, R_E = 1 kΩ, Eingang Sinus Û = 1 V über C1
// U_Th = 6 V, R_Th = 5 kΩ; I_B = (6 − 0,7) / (5 k + 1 + 101 · 1 k) = 50,0 µA; I_E = 101 · I_B = 5,050 mA; U_E = 5,050 V
// V ≈ 1 → u_E = 5,050 V + 1 V · sin ωt; Effektivwert U = √(5,050² + 1² / 2) = 5,099 V
beispiele.push({
  id: 'kollektorschaltung', titel: N('Kollektorschaltung (Emitterfolger)', 'Montage collecteur commun (émetteur suiveur)'),
  text: N('Die Emitterspannung folgt der Basisspannung, immer 0,7 V tiefer. Die Spannungsverstärkung ist fast 1, der Strom aber wird um B + 1 verstärkt: die Schaltung ist ein Impedanzwandler.',
    'La tension d’émetteur suit la tension de base, toujours 0,7 V plus bas. Le gain en tension vaut presque 1, mais le courant est amplifié de B + 1 : le montage est un adaptateur d’impédance.'),
  frage: N('Wie groß ist der Eingangswiderstand an der Basis ungefähr?', 'Quelle est approximativement la résistance d’entrée sur la base ?'),
  schaltung: S('Emitterfolger', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('r1', 'R', 200, 80, 'R1', { R: 10000 }, 90), B('r2', 'R', 200, 240, 'R2', { R: 10000 }, 90),
    B('t1', 'f7.NPN', 320, 200, 'T1', { B: 100 }), B('re', 'R', 340, 280, 'R3', { R: 1000 }, 90),
    B('g2', 'FG', 100, 260, 'G2', { form: 'sin', Us: 1, f: 1000 }), B('c1', 'C', 140, 200, 'C1', { C: 10e-6, u0: -5.75 }), M(0, 320)],
  [D([0, 140], [0, 40], [340, 40], [340, 160]), D([0, 220], [0, 320], [340, 320]), D([200, 120], [200, 200], [280, 200]), D([200, 280], [200, 320]),
    D([100, 220], [100, 200]), D([180, 200], [200, 200]), D([100, 300], [100, 320])]),
  sim: { modus: 'zeit', dt: 2.5e-6, fenster: 2e-3 }, dauer: 0.01, oszi: [{ name: 'G2', groesse: 'u' }, { name: 'R3', groesse: 'u' }],
  soll: [{ name: 'R3', groesse: 'Um', wert: 5.050, tol: 0.01 }, { name: 'R3', groesse: 'U', wert: 5.099, tol: 0.01 }],
});

// 50 Konstantstromquelle mit Z-Diode und Transistor (U_Z = 5,1 V, R_E = 440 Ω, B = 100)
// I_E = (U_Z − U_BE) / R_E = (5,1 − 0,7) V / 440 Ω = 10,0 mA; I_C = B / (B + 1) · I_E = 9,90 mA, unabhängig von R_L
// Grenze: U_CE = 12 − 9,9 mA · R_L − 4,4 V > 0,2 V → R_L < 750 Ω
beispiele.push({
  id: 'konstantstromquelle', titel: N('Konstantstromquelle mit Transistor', 'Source de courant constant à transistor'),
  text: N('Die Z-Diode hält die Basis auf 5,1 V, am Emitterwiderstand liegen deshalb immer 4,4 V. Der Strom durch R_L ist so fest auf etwa 10 mA eingestellt, egal wie groß R_L ist.',
    'La diode Zener fixe la base à 5,1 V ; la résistance d’émetteur voit donc toujours 4,4 V. Le courant dans R_L est ainsi fixé à environ 10 mA, quelle que soit la valeur de R_L.'),
  frage: N('Bis zu welchem Lastwiderstand bleibt der Strom konstant?', 'Jusqu’à quelle résistance de charge le courant reste-t-il constant ?'),
  schaltung: S('Konstantstromquelle', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('r1', 'R', 200, 80, 'R1', { R: 1000 }, 90), B('z1', 'f7.Z', 200, 200, 'D1', { UZ: 5.1, rZ: 0.1 }, 270),
    B('rl', 'R', 340, 80, 'R2', { R: 470 }, 90), B('t1', 'f7.NPN', 320, 160, 'T1', { B: 100 }), B('re', 'R', 340, 240, 'R3', { R: 440 }, 90), M(0, 280)],
  [D([0, 140], [0, 40], [340, 40]), D([200, 120], [200, 160], [280, 160]), D([0, 220], [0, 280], [340, 280]), D([200, 240], [200, 280])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R2', groesse: 'i' }],
  soll: [{ name: 'R2', groesse: 'i', wert: 9.90e-3 }, { name: 'R3', groesse: 'u', wert: 4.40 }],
});

// 51 Einfacher Stromspiegel (zwei gleiche NPN, B = 100)
// I_ref = (12 V − 0,7 V) / 11,3 kΩ = 1,000 mA = I_C1 + 2 · I_B; I_C2 = I_C1 = I_ref · B / (B + 2) = 0,980 mA
beispiele.push({
  id: 'stromspiegel', titel: N('Einfacher Stromspiegel', 'Miroir de courant simple'),
  text: N('T1 ist als Diode geschaltet und stellt mit R1 einen Referenzstrom von 1 mA ein. T2 hat dieselbe Basis-Emitter-Spannung und „spiegelt“ diesen Strom in den Lastzweig.',
    'T1, monté en diode, fixe avec R1 un courant de référence de 1 mA. T2 a la même tension base-émetteur et « recopie » ce courant dans la branche de charge.'),
  frage: N('Wie ändert sich I_C2, wenn du R2 auf 1 kΩ verkleinerst?', 'Comment varie I_C2 si tu réduis R2 à 1 kΩ ?'),
  schaltung: S('Stromspiegel', [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }), B('r1', 'R', 180, 100, 'R1', { R: 11300 }, 90), { ...B('t1', 'f7.NPN', 200, 200, 'T1', { B: 100 }), spiegel: true },
    B('t2', 'f7.NPN', 360, 200, 'T2', { B: 100 }), B('rl', 'R', 380, 100, 'R2', { R: 4700 }, 90), M(0, 280)],
  [D([0, 140], [0, 40], [380, 40], [380, 60]), D([180, 40], [180, 60]), D([180, 140], [180, 160], [260, 160], [260, 200]), D([240, 200], [320, 200]), D([380, 140], [380, 160]),
    D([0, 220], [0, 280], [380, 280]), D([180, 240], [180, 280]), D([380, 240], [380, 280])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R2', groesse: 'i' }],
  soll: [{ name: 'R2', groesse: 'i', wert: 0.9804e-3 }, { name: 'R1', groesse: 'i', wert: 1.0e-3 }],
});

// ============================================================ Erweiterung Bibliothek: Leistungselektronik
// 52 MOSFET schaltet einen Gleichstrommotor (Ersatz: R = 2 Ω, L = 20 mH, Gegenspannung 12 V) mit Freilaufdiode
// I = (U − U_q) / (R + R_DSon) = (24 − 12) V / 2,05 Ω = 5,854 A; U_DS = 5,854 A · 0,05 Ω = 0,293 V; τ = L / R = 10 ms
{
  const st = steuerkreis(10, 100, true);
  beispiele.push({
    id: 'mosfet_motor', titel: N('MOSFET schaltet einen Gleichstrommotor', 'MOSFET commandant un moteur à courant continu'),
    text: N('S1 schaltet den MOSFET ein, der Motorstrom steigt mit τ = L / R auf (U − U_q) / R. Beim Ausschalten führt D1 den Strom weiter und schützt den MOSFET vor der Abschaltspannung der Wicklung.',
      'S1 rend le MOSFET passant ; le courant du moteur monte avec τ = L / R jusqu’à (U − U_q) / R. À l’ouverture, D1 maintient le courant et protège le MOSFET de la surtension de l’enroulement.'),
    frage: N('Was passiert mit dem Strom, wenn der Motor blockiert (U_q = 0)?', 'Que devient le courant si le moteur est bloqué (U_q = 0) ?'),
    schaltung: S('MOSFET Motor', [B('g1', 'UQ', 0, 140, 'G1', { U: 24 }), B('r1', 'R', 400, -80, 'R1', { R: 2 }, 90), B('l1', 'L', 400, 0, 'L1', { L: 0.02 }, 90),
      B('g3', 'UQ', 400, 80, 'G3', { U: 12 }), B('d1', 'f7.D', 480, 0, 'D1', {}, 270), B('t1', 'f7.NMOS', 380, 160, 'T1', { invers: false }), ...st.teile, M(0, 240)],
    [D([0, 100], [0, -120], [480, -120], [480, -40]), D([480, 40], [480, 120], [400, 120]), D([0, 180], [0, 240], [400, 240]), D([400, 200], [400, 240]), ...st.draehte]),
    sim: { modus: 'zeit', dt: 1e-4, fenster: 0.1 }, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.08, oszi: [{ name: 'R1', groesse: 'i' }, { name: 'T1', groesse: 'u' }],
    soll: [{ name: 'R1', groesse: 'i', wert: 5.854 }, { name: 'T1', groesse: 'u', wert: 0.2927, tol: 0.02 }],
  });
}

// 53 P-Kanal-MOSFET als High-Side-Schalter
// S1 zieht das Gate auf 0 V: U_GS = −12 V < −U_th → ein; Lampe 12 V / 6 W: R = 24 Ω, I = 12 V / (24 + 0,05) Ω = 0,499 A
// Pull-up R2: I = 12 V / 10 kΩ = 1,2 mA
beispiele.push({
  id: 'pmos_highside', titel: N('P-Kanal-MOSFET als High-Side-Schalter', 'MOSFET canal P en commutateur côté haut'),
  text: N('Die Source des P-Kanal-MOSFETs liegt an Plus. R2 hält das Gate auf Source-Potential (aus); S1 zieht es auf 0 V, dann ist U_GS = −12 V und die Lampe leuchtet.',
    'La source du MOSFET canal P est reliée au plus. R2 maintient la grille au potentiel de la source (bloqué) ; S1 la tire à 0 V, U_GS = −12 V et la lampe s’allume.'),
  frage: N('Welches Vorzeichen hat U_GS beim eingeschalteten P-Kanal-MOSFET?', 'Quel est le signe de U_GS lorsque le MOSFET canal P conduit ?'),
  schaltung: S('PMOS High-Side', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('r2', 'R', 240, 80, 'R2', { R: 10000 }, 90), B('s1', 'Schalter', 240, 200, 'S1', {}, 90),
    B('r1', 'R', 300, 120, 'R1', { R: 100 }), B('t1', 'f7.PMOS', 380, 120, 'T1', { invers: false }), B('p1', 'Lampe', 400, 200, 'P1', { Un: 12, Pn: 6 }, 90), M(0, 280)],
  [D([0, 100], [0, 40], [400, 40], [400, 80]), D([240, 120], [260, 120]), D([240, 120], [240, 160]), D([0, 180], [0, 280], [400, 280]), D([240, 240], [240, 280]), D([400, 240], [400, 280])]),
  sim: GLEICH, ablauf: [{ t: 0.002, name: 'S1', aktion: 'klick' }], dauer: 0.01, oszi: [{ name: 'P1', groesse: 'i' }],
  soll: [{ name: 'P1', groesse: 'i', wert: 0.499 }, { name: 'R2', groesse: 'i', wert: 1.2e-3 }],
});

// 54 PWM-Dimmer bei drei Tastgraden (Lampen 12 V / 6 W, R = 24 Ω, 1 kHz)
// I_m = D · U / (R + R_DSon) = D · 12 V / 24,05 Ω: D = 0,25 → 0,1247 A; D = 0,5 → 0,2495 A; D = 0,75 → 0,3742 A
// P = D · U² / R: 1,50 W; 2,99 W; 4,49 W
{
  const zweig = (dx, n, tg) => ({
    teile: [B('g' + (n + 1), 'FG', dx + 40, 200, 'G' + (n + 1), { form: 'pwm', Us: 10, f: 1000, tast: tg }), B('r' + n, 'R', dx + 100, 160, 'R' + n, { R: 100 }),
      B('t' + n, 'f7.NMOS', dx + 180, 160, 'T' + n, { invers: false }), B('p' + n, 'Lampe', dx + 200, 80, 'P' + n, { Un: 12, Pn: 6 }, 90)],
    draehte: [D([dx + 40, 160], [dx + 60, 160]), D([dx + 200, 200], [dx + 200, 240])],
  });
  const z = [zweig(0, 1, 0.25), zweig(240, 2, 0.5), zweig(480, 3, 0.75)];
  beispiele.push({
    id: 'pwm_dimmer', titel: N('PWM-Dimmer bei drei Tastgraden', 'Variateur MLI pour trois rapports cycliques'),
    text: N('Drei gleiche Lampen werden mit 1 kHz und den Tastgraden 0,25, 0,5 und 0,75 geschaltet. Mittelwert von Strom und Leistung wachsen proportional zum Tastgrad.',
      'Trois lampes identiques sont commutées à 1 kHz avec les rapports cycliques 0,25, 0,5 et 0,75. Les valeurs moyennes du courant et de la puissance croissent proportionnellement au rapport cyclique.'),
    frage: N('Warum flackert die Lampe bei 1 kHz nicht sichtbar?', 'Pourquoi la lampe ne scintille-t-elle pas visiblement à 1 kHz ?'),
    schaltung: S('PWM-Dimmer', [B('g1', 'UQ', -100, 140, 'G1', { U: 12 }), ...z.flatMap((x) => x.teile), M(-100, 240)],
    [D([-100, 100], [-100, 40], [680, 40]), D([-100, 180], [-100, 240], [680, 240]), ...z.flatMap((x) => x.draehte)]),
    sim: { modus: 'zeit', dt: 2e-6, fenster: 2e-3 }, dauer: 0.003, oszi: [{ name: 'P1', groesse: 'i' }, { name: 'P2', groesse: 'i' }, { name: 'P3', groesse: 'i' }],
    soll: [{ name: 'P1', groesse: 'Im', wert: 0.1247 }, { name: 'P2', groesse: 'Im', wert: 0.2495 }, { name: 'P3', groesse: 'P', wert: 4.49 }],
  });
}

// H-Brücke aus zwei Halbbrücken (oben P-Kanal, unten N-Kanal, Gates je Halbbrücke verbunden); Last R1 + L1 zwischen A (200,180) und B (520,180)
// steuerA/steuerB: Teile und Drähte am Gate-Knoten links (x = 100) bzw. rechts (x = 620)
const hBruecke = (titel, RL, LL, steuerA, steuerB) => S(titel, [B('g1', 'UQ', 0, 180, 'G1', { U: 12 }),
  B('t1', 'f7.PMOS', 180, 120, 'T1'), B('t2', 'f7.NMOS', 180, 240, 'T2'), { ...B('t3', 'f7.PMOS', 540, 120, 'T3'), spiegel: true }, { ...B('t4', 'f7.NMOS', 540, 240, 'T4'), spiegel: true },
  B('r1', 'R', 300, 180, 'R1', { R: RL }), B('l1', 'L', 420, 180, 'L1', { L: LL }), ...steuerA.teile, ...steuerB.teile, M(0, 320)],
[D([0, 140], [0, 40], [620, 40]), D([200, 80], [200, 40]), D([520, 80], [520, 40]), D([0, 220], [0, 320], [620, 320]), D([200, 280], [200, 320]), D([520, 280], [520, 320]),
  D([200, 160], [200, 200]), D([520, 160], [520, 200]), D([200, 180], [260, 180]), D([340, 180], [380, 180]), D([460, 180], [520, 180]),
  D([140, 120], [100, 120], [100, 240], [140, 240]), D([580, 120], [620, 120], [620, 240], [580, 240]), ...steuerA.draehte, ...steuerB.draehte]);

// 55 H-Brücke: Rechts- und Linkslauf eines Gleichstrommotors (Ersatz R = 4 Ω, L = 10 mH)
// S1 zu: Gate A = 12 V → T2 ein, T1 aus; S2 offen: Gate B = 0 V → T3 ein → Strom von B nach A: I = −12 V / (4 + 2 · 0,05) Ω = −2,927 A
// danach S1 offen, S2 zu: Strom von A nach B: I = +2,927 A; U_DS(T4) = 2,927 A · 0,05 Ω = 0,146 V
beispiele.push({
  id: 'h_bruecke', titel: N('H-Brücke: Rechts- und Linkslauf', 'Pont en H : marche avant et arrière'),
  text: N('Jede Halbbrücke hat oben einen P-Kanal- und unten einen N-Kanal-MOSFET mit gemeinsamem Gate. S1 und S2 legen fest, welche Seite des Motors an Plus liegt: so kehrt sich die Stromrichtung um.',
    'Chaque demi-pont comporte en haut un MOSFET canal P et en bas un canal N à grille commune. S1 et S2 déterminent quel côté du moteur est relié au plus : le sens du courant s’inverse.'),
  frage: N('Was passiert, wenn S1 und S2 gleichzeitig geschlossen sind?', 'Que se passe-t-il si S1 et S2 sont fermés en même temps ?'),
  schaltung: hBruecke('H-Brücke', 4, 0.01,
    { teile: [B('s1', 'Schalter', 100, 80, 'S1', {}, 90), B('r2', 'R', 100, 280, 'R2', { R: 10000 }, 90)], draehte: [] },
    { teile: [B('s2', 'Schalter', 620, 80, 'S2', {}, 90), B('r3', 'R', 620, 280, 'R3', { R: 10000 }, 90)], draehte: [] }),
  sim: { modus: 'zeit', dt: 1e-4, fenster: 0.1 }, ablauf: [{ t: 0.01, name: 'S1', aktion: 'klick' }, { t: 0.05, name: 'S1', aktion: 'klick' }, { t: 0.05, name: 'S2', aktion: 'klick' }],
  dauer: 0.1, oszi: [{ name: 'R1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'i', wert: 2.927 }, { name: 'T4', groesse: 'u', wert: 0.1463, tol: 0.02 }],
});

// 56 Wechselrichter-Prinzip: H-Brücke mit Rechteck-Ansteuerung (50 Hz) an R-L-Last (R = 10 Ω, L = 20 mH, τ = 2 ms)
// u_Last = ±12 V Rechteck; Endwert I_0 = 12 V / (10 + 0,1) Ω = 1,188 A; je Halbperiode h = 10 ms = 5 τ: i(t) = I_0 · (1 − k · e^(−t/τ)), k = 2 / (1 + e^(−5)) = 1,9866
// I_eff² = I_0² · (1 − 2k · τ/h · (1 − e^(−5)) + k² · τ/(2h) · (1 − e^(−10))) = I_0² · 0,6054 → I_eff = 0,778 · 1,188 A = 0,924 A; Mittelwert 0
beispiele.push({
  id: 'wechselrichter', titel: N('Wechselrichter-Prinzip mit H-Brücke', 'Principe de l’onduleur à pont en H'),
  text: N('G2 schaltet die linke Halbbrücke im 50-Hz-Takt, G3 die rechte genau gegenläufig. An der Last entsteht eine Rechteck-Wechselspannung ±12 V, die Spule rundet den Strom ab.',
    'G2 commute le demi-pont gauche à 50 Hz, G3 le demi-pont droit en opposition. La charge reçoit une tension alternative rectangulaire ±12 V, la bobine arrondit le courant.'),
  frage: N('Wie ändert sich die Stromform, wenn du L1 verzehnfachst?', 'Comment évolue la forme du courant si tu multiplies L1 par dix ?'),
  schaltung: hBruecke('Wechselrichter', 10, 0.02,
    { teile: [B('g2', 'FG', 100, 280, 'G2', { form: 'pwm', Us: 12, f: 50, tast: 0.5 })], draehte: [] },
    { teile: [B('g3', 'FG', 620, 80, 'G3', { form: 'pwm', Us: 12, f: 50, tast: 0.5 })], draehte: [] }),
  sim: { modus: 'zeit', dt: 2e-5, fenster: 0.04 }, dauer: 0.1, oszi: [{ name: 'R1', groesse: 'i' }, { name: 'G2', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'I', wert: 0.924, tol: 0.02 }, { name: 'R1', groesse: 'Im', wert: 0, abs: 0.02 }],
});

// 57 Hochsetzsteller (20 kHz, D = 0,5, L = 1 mH, C = 100 µF, R = 50 Ω, Schottky U_F = 0,3 V)
// U_a = U / (1 − D) − U_F = 12 V / 0,5 − 0,3 V = 23,7 V; I_a = 23,7 V / 50 Ω = 0,474 A; I_L = I_a / (1 − D) = 0,948 A
// ΔI_L = U · D · T / L = 12 · 0,5 · 50 µs / 1 mH = 0,3 A < 2 · I_L → nicht lückend
beispiele.push({
  id: 'hochsetzsteller', titel: N('Hochsetzsteller mit MOSFET', 'Hacheur élévateur (boost) avec MOSFET'),
  text: N('Ist T1 eingeschaltet, baut L1 Energie auf; schaltet T1 aus, addiert sich die Spulenspannung zur Eingangsspannung und lädt C1 über D1. Am Ausgang liegt U_a = U / (1 − D), hier etwa 24 V.',
    'Quand T1 conduit, L1 stocke de l’énergie ; quand T1 se bloque, la tension de la bobine s’ajoute à la tension d’entrée et charge C1 via D1. La sortie vaut U_a = U / (1 − D), ici environ 24 V.'),
  frage: N('Welche Ausgangsspannung ergibt sich bei D = 0,75?', 'Quelle tension de sortie obtient-on avec D = 0,75 ?'),
  schaltung: S('Hochsetzsteller', [B('g1', 'UQ', 0, 140, 'G1', { U: 12 }), B('l1', 'L', 100, 40, 'L1', { L: 1e-3 }), B('g2', 'FG', 100, 200, 'G2', { form: 'pwm', Us: 10, f: 20000, tast: 0.5 }),
    B('t1', 'f7.NMOS', 200, 160, 'T1', { invers: false }), B('d1', 'f7.Schottky', 300, 40, 'D1'), B('c1', 'C', 380, 140, 'C1', { C: 100e-6, u0: 23.7 }, 90),
    B('r1', 'R', 460, 140, 'R1', { R: 50 }, 90), M(0, 240)],
  [D([0, 100], [0, 40], [60, 40]), D([140, 40], [260, 40]), D([220, 40], [220, 120]), D([100, 160], [160, 160]), D([340, 40], [460, 40], [460, 100]), D([380, 40], [380, 100]),
    D([0, 180], [0, 240], [460, 240]), D([220, 200], [220, 240]), D([380, 180], [380, 240]), D([460, 180], [460, 240])]),
  sim: { modus: 'zeit', dt: 5e-7, fenster: 2e-4 }, dauer: 0.06, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'L1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 23.7, tol: 0.02 }, { name: 'L1', groesse: 'Im', wert: 0.948, tol: 0.03 }],
});

// 58 IGBT mit PWM an induktiver Last (48 V, 2 kHz, D = 0,6, R = 10 Ω, L = 20 mH, Freilaufdiode U_F = 0,7 V)
// U_m = D · (U − U_CEsat) − (1 − D) · U_F = 0,6 · 46,5 − 0,4 · 0,7 = 27,62 V; I_m = 2,762 A; Diode: I_D,m = (1 − D) · I_m = 1,105 A
beispiele.push({
  id: 'igbt_pwm', titel: N('IGBT mit PWM an induktiver Last', 'IGBT en MLI sur charge inductive'),
  text: N('Der IGBT schaltet mit 2 kHz, in der Aus-Zeit übernimmt D1 den Strom. Gegenüber dem MOSFET kostet die Durchlassspannung von 1,5 V etwas Mittelwert.',
    'L’IGBT commute à 2 kHz ; pendant la phase bloquée, D1 reprend le courant. Par rapport au MOSFET, la tension directe de 1,5 V réduit un peu la valeur moyenne.'),
  frage: N('Wie groß ist die Durchlassverlustleistung im IGBT ungefähr?', 'Quelle est approximativement la puissance perdue en conduction dans l’IGBT ?'),
  schaltung: S('IGBT PWM', [B('g1', 'UQ', 0, 140, 'G1', { U: 48 }), B('r1', 'R', 400, 80, 'R1', { R: 10 }, 90), B('l1', 'L', 400, 160, 'L1', { L: 0.02 }, 90),
    B('d1', 'f7.D', 480, 120, 'D1', {}, 270), B('t1', 'f7.IGBT', 380, 240, 'T1'),
    B('g2', 'FG', 200, 280, 'G2', { form: 'pwm', Us: 15, f: 2000, tast: 0.6 }), B('r2', 'R', 280, 240, 'R2', { R: 10 }), M(0, 320)],
  [D([0, 100], [0, 40], [480, 40]), D([480, 40], [480, 80]), D([480, 160], [480, 200], [400, 200]), D([400, 280], [400, 320]),
    D([0, 180], [0, 320], [400, 320]), D([200, 240], [240, 240]), D([320, 240], [340, 240])]),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 1e-3 }, dauer: 0.03, oszi: [{ name: 'T1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 2.762, tol: 0.02 }, { name: 'D1', groesse: 'Im', wert: 1.105, tol: 0.03 }],
});

// ============================================================ Erweiterung Bibliothek: Thyristor und Phasenanschnitt
// Phasenanschnitt wie Beispiel 17 mit anderem Zündwinkel
const anschnitt = (alpha) => S('Phasenanschnitt', [B('g1', 'UW', 0, 140, 'G1', { U: 230 }), B('r1', 'R', 400, 80, 'R1', { R: 100 }, 90), B('v1', 'f7.TH', 400, 160, 'T1', {}, 90),
  B('g2', 'f7.Zuend', 300, 220, 'G2', { alpha, breite: 20 }), M(0, 260)],
[D([0, 100], [0, 40], [400, 40]), D([300, 180], [380, 180]), D([400, 200], [400, 260]), D([0, 180], [0, 260], [400, 260])]);

// 59 Phasenanschnitt α = 45°
// U_d = √2 · U / (2π) · (1 + cos α) = 51,77 V · 1,7071 = 88,37 V; U_eff = Û · √((π − α + sin 2α / 2) / (4π)) = 325,3 V · √(2,8562 / 12,566) = 155,1 V
beispiele.push({
  id: 'phasenanschnitt_45', titel: N('Phasenanschnitt bei α = 45°', 'Commande par angle de phase pour α = 45°'),
  text: N('Früh gezündet: der Thyristor leitet den größten Teil der positiven Halbwelle. Vergleiche Mittel- und Effektivwert mit α = 90° und α = 135°.',
    'Amorçage précoce : le thyristor conduit la plus grande partie de l’alternance positive. Compare valeur moyenne et valeur efficace avec α = 90° et α = 135°.'),
  frage: N('Welche Leistung nimmt R1 bei α = 45° auf?', 'Quelle puissance R1 absorbe-t-elle pour α = 45° ?'),
  schaltung: anschnitt(45), sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 88.37, tol: 0.02 }, { name: 'R1', groesse: 'U', wert: 155.1, tol: 0.02 }],
});

// 60 Phasenanschnitt α = 135°
// U_d = 51,77 V · (1 + cos 135°) = 51,77 V · 0,2929 = 15,16 V; U_eff = 325,3 V · √((π/4 − 0,5) / (4π)) = 325,3 V · 0,1507 = 49,02 V
beispiele.push({
  id: 'phasenanschnitt_135', titel: N('Phasenanschnitt bei α = 135°', 'Commande par angle de phase pour α = 135°'),
  text: N('Spät gezündet: nur noch das Ende der positiven Halbwelle erreicht die Last. Der Mittelwert sinkt auf etwa 15 V, die Spannung springt beim Zünden von 0 auf 230 V.',
    'Amorçage tardif : seule la fin de l’alternance positive atteint la charge. La valeur moyenne tombe à environ 15 V ; à l’amorçage, la tension saute de 0 à 230 V.'),
  frage: N('Warum erzeugt der steile Spannungssprung Störungen im Netz?', 'Pourquoi le saut brusque de tension crée-t-il des perturbations sur le réseau ?'),
  schaltung: anschnitt(135), sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 15.16, tol: 0.03 }, { name: 'R1', groesse: 'U', wert: 49.02, tol: 0.03 }],
});

// 61 Gesteuerter Einweggleichrichter M1C mit R-L-Last und Freilaufdiode (230 V, α = 60°, R = 50 Ω, L = 1 H)
// Freilaufdiode → u_d wie bei ohmscher Last: U_d = 51,77 V · (1 + cos 60°) = 77,65 V; I_d = U_d / R = 1,553 A (Strom durch L geglättet)
beispiele.push({
  id: 'm1c_freilauf', titel: N('Gesteuerter Gleichrichter M1C mit Freilaufdiode', 'Redresseur commandé M1C avec diode de roue libre'),
  text: N('Der Thyristor wird bei α = 60° gezündet. Die Spule hält den Strom aufrecht; sobald die Netzspannung negativ wird, übernimmt D1 den Strom und der Thyristor löscht.',
    'Le thyristor est amorcé à α = 60°. La bobine maintient le courant ; dès que la tension du réseau devient négative, D1 reprend le courant et le thyristor se bloque.'),
  frage: N('Was geschieht ohne D1 mit der Spannung an der Last?', 'Que devient la tension de charge sans D1 ?'),
  schaltung: S('M1C', [B('g1', 'UW', 0, 140, 'G1', { U: 230 }), B('r1', 'R', 400, 0, 'R1', { R: 50 }, 90), B('l1', 'L', 400, 80, 'L1', { L: 1 }, 90),
    B('d1', 'f7.D', 480, 40, 'D1', {}, 270), B('v1', 'f7.TH', 400, 160, 'T1', {}, 90), B('g2', 'f7.Zuend', 300, 220, 'G2', { alpha: 60, breite: 20 }), M(0, 260)],
  [D([0, 100], [0, -40], [480, -40], [480, 0]), D([480, 80], [480, 120], [400, 120]), D([300, 180], [380, 180]), D([400, 200], [400, 260]), D([0, 180], [0, 260], [400, 260])]),
  sim: NETZ, dauer: 0.2, oszi: [{ name: 'R1', groesse: 'i' }, { name: 'T1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Im', wert: 1.553, tol: 0.02 }, { name: 'R1', groesse: 'Um', wert: 77.65, tol: 0.02 }],
});

// ============================================================ Erweiterung Bibliothek: Operationsverstärker
// Invertierender Grundaufbau: N1 bei (260,140), Minuseingang (220,120), Pluseingang (220,160) über (200,160) an Masse, Ausgang (300,140) auf R_L (400,180)
// rueck: Teile und Drähte im Rückführzweig (zwischen x = 200 und x = 320, oberhalb y = 120)
const opvInv = (titel, eingang, rueck, extraDraehte = []) => S(titel, [...eingang.teile, ...rueck.teile, B('n1', 'f7.OPV', 260, 140, 'N1'),
  B('rl', 'R', 400, 180, 'R9', { R: 10000 }, 90), M(0, 320)],
[...eingang.draehte, ...rueck.draehte, D([300, 140], [400, 140]), D([220, 160], [200, 160], [200, 320]), D([0, 320], [400, 320]), D([400, 220], [400, 320]), ...extraDraehte]);
const rZweig = (teile, ys) => ({ teile, draehte: [D([200, 120], [200, Math.min(...ys)]), D([320, 140], [320, Math.min(...ys)]), ...ys.flatMap((y) => [D([200, y], [220, y]), D([300, y], [320, y])])] });

// 62 Summierverstärker (U_1 = 1 V, U_2 = 2 V, alle Widerstände 10 kΩ)
// U_a = −R_3 · (U_1 / R_1 + U_2 / R_2) = −(1 + 2) V = −3 V; I_R3 = 3 V / 10 kΩ = 0,3 mA (vom Minuseingang zum Ausgang: i = +0,3 mA)
beispiele.push({
  id: 'opv_summierer', titel: N('OPV als Summierverstärker', 'AOP en sommateur'),
  text: N('Beide Eingangsströme fließen in die virtuelle Masse und gemeinsam durch R3. Bei gleichen Widerständen ist U_a = −(U_1 + U_2).',
    'Les deux courants d’entrée arrivent à la masse virtuelle et traversent ensemble R3. Avec des résistances égales, U_a = −(U_1 + U_2).'),
  frage: N('Wie musst du R2 wählen, damit U_2 doppelt so stark zählt?', 'Comment choisir R2 pour que U_2 compte double ?'),
  schaltung: opvInv('Summierer', { teile: [B('g1', 'UQ', 0, 180, 'G1', { U: 1 }), B('r1', 'R', 120, 120, 'R1', { R: 10000 }), B('g2', 'UQ', 40, 260, 'G2', { U: 2 }), B('r2', 'R', 120, 200, 'R2', { R: 10000 })],
    draehte: [D([0, 140], [0, 120], [80, 120]), D([160, 120], [220, 120]), D([40, 220], [40, 200], [80, 200]), D([160, 200], [180, 200], [180, 120]), D([0, 220], [0, 320]), D([40, 300], [40, 320])] },
  rZweig([B('r3', 'R', 260, 60, 'R3', { R: 10000 })], [60])),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: -3 }, { name: 'R3', groesse: 'i', wert: 3e-4 }],
});

// 63 Differenzverstärker (R_1 = R_3 = 10 kΩ, R_2 = R_4 = 47 kΩ, U_1 = 2 V am Minus-, U_2 = 3 V am Pluszweig)
// U_a = R_2 / R_1 · (U_2 − U_1) = 4,7 · 1 V = 4,7 V; I_L = 4,7 V / 10 kΩ = 0,47 mA
beispiele.push({
  id: 'opv_differenz', titel: N('OPV als Differenzverstärker', 'AOP en amplificateur différentiel'),
  text: N('Der Verstärker wertet nur die Differenz U_2 − U_1 aus, ein gemeinsamer Anteil beider Spannungen fällt heraus. Mit R2 / R1 = R4 / R3 gilt U_a = R2 / R1 · (U_2 − U_1).',
    'L’amplificateur ne traite que la différence U_2 − U_1 ; une composante commune aux deux tensions disparaît. Avec R2 / R1 = R4 / R3, U_a = R2 / R1 · (U_2 − U_1).'),
  frage: N('Was zeigt der Ausgang, wenn du beide Quellen auf 5 V stellst?', 'Qu’affiche la sortie si les deux sources sont réglées à 5 V ?'),
  schaltung: S('Differenzverstärker', [B('g1', 'UQ', 0, 180, 'G1', { U: 2 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }), B('g2', 'UQ', 60, 240, 'G2', { U: 3 }),
    B('r3', 'R', 140, 160, 'R3', { R: 10000 }), B('r4', 'R', 200, 220, 'R4', { R: 47000 }, 90), B('r2', 'R', 260, 60, 'R2', { R: 47000 }),
    B('n1', 'f7.OPV', 260, 140, 'N1'), B('rl', 'R', 400, 200, 'R5', { R: 10000 }, 90), M(0, 320)],
  [D([0, 140], [0, 120], [100, 120]), D([180, 120], [220, 120]), D([60, 200], [60, 160], [100, 160]), D([180, 160], [220, 160]), D([200, 160], [200, 180]),
    D([200, 120], [200, 60], [220, 60]), D([300, 60], [320, 60], [320, 140]), D([300, 140], [400, 140], [400, 160]),
    D([0, 220], [0, 320], [400, 320]), D([60, 280], [60, 320]), D([200, 260], [200, 320]), D([400, 240], [400, 320])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: 4.7 }, { name: 'R5', groesse: 'i', wert: 4.7e-4 }],
});

// 64 Strom-Spannungs-Wandler (Transimpedanzverstärker), I = 1 mA, R_1 = 4,7 kΩ
// Der Quellenstrom fließt in den Minuseingang (virtuelle Masse) und über R1 zum Ausgang: U_a = −I · R_1 = −1 mA · 4,7 kΩ = −4,7 V; i_R1 = +1 mA
beispiele.push({
  id: 'opv_strom_spannung', titel: N('OPV als Strom-Spannungs-Wandler', 'AOP en convertisseur courant-tension'),
  text: N('Ein Sensorstrom (hier die Stromquelle G1) fließt in die virtuelle Masse und vollständig über R1. Die Ausgangsspannung ist proportional zum Strom: U_a = −I · R1.',
    'Un courant de capteur (ici la source G1) arrive à la masse virtuelle et traverse entièrement R1. La tension de sortie est proportionnelle au courant : U_a = −I · R1.'),
  frage: N('Welchen Widerstand R1 brauchst du für 1 V je 10 µA (Fotodiode)?', 'Quelle résistance R1 faut-il pour 1 V par 10 µA (photodiode) ?'),
  schaltung: opvInv('Strom-Spannungs-Wandler', { teile: [B('g1', 'IQ', 140, 160, 'G1', { I: 1e-3 })], draehte: [D([140, 120], [220, 120]), D([140, 200], [140, 320])] },
    rZweig([B('r1', 'R', 260, 60, 'R1', { R: 4700 })], [60])),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: -4.7 }, { name: 'R1', groesse: 'i', wert: 1e-3 }],
});

// 65 Aktiver Tiefpass 1. Ordnung (R_1 = R_2 = 10 kΩ, C = 15,915 nF → f_g = 1 / (2π · R_2 · C) = 1 kHz), Eingang Sinus Û = 1 V bei 1 kHz
// |V| = (R_2 / R_1) / √(1 + (f / f_g)²) = 1 / √2 = 0,7071 → Û_a = 0,707 V, U_a,eff = 0,5 V; Mittelwert 0
beispiele.push({
  id: 'opv_tiefpass', titel: N('Aktiver Tiefpass 1. Ordnung', 'Filtre passe-bas actif du 1er ordre'),
  text: N('C1 parallel zu R2 senkt die Verstärkung bei hohen Frequenzen. Bei der Grenzfrequenz 1 kHz ist die Ausgangsamplitude auf das 0,707-Fache gefallen und um 135° gegen den Eingang verschoben.',
    'C1 en parallèle sur R2 réduit le gain aux fréquences élevées. À la fréquence de coupure de 1 kHz, l’amplitude de sortie est tombée à 0,707 fois et déphasée de 135° par rapport à l’entrée.'),
  frage: N('Welche Amplitude erwartest du bei 10 kHz?', 'Quelle amplitude attends-tu à 10 kHz ?'),
  schaltung: opvInv('Aktiver Tiefpass', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 1000 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 })],
    draehte: [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([0, 200], [0, 320])] },
  rZweig([B('r2', 'R', 260, 0, 'R2', { R: 10000 }), B('c1', 'C', 260, 60, 'C1', { C: 15.915e-9 })], [0, 60])),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 2e-3 }, dauer: 0.006, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000, fg: 1000 },
  soll: [{ name: 'N1', groesse: 'U', wert: 0.5, tol: 0.02 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.01 }],
});

// 66 Integrierer am Rechteck (±1 V, 1 kHz, R_1 = 10 kΩ, C = 100 nF, R_p = 100 kΩ gegen Weglaufen)
// Steigung Û / (R_1 · C) = 1 V / 1 ms; je Halbperiode h = 0,5 ms mit Begrenzung durch R_p (τ_p = R_p · C = 10 ms):
// Û_a = U · R_p / R_1 · tanh(h / (2τ_p)) = 10 V · tanh(0,025) = 0,250 V → Dreieck, U_eff = Û_a / √3 = 0,144 V
beispiele.push({
  id: 'opv_integrierer', titel: N('OPV als Integrierer', 'AOP en intégrateur'),
  text: N('Ein konstanter Eingangsstrom lädt C1 gleichmäßig, die Ausgangsspannung ändert sich linear: aus dem Rechteck wird ein Dreieck. R2 verhindert, dass der Ausgang langsam wegläuft.',
    'Un courant d’entrée constant charge C1 régulièrement, la tension de sortie varie linéairement : le rectangle devient un triangle. R2 empêche la sortie de dériver lentement.'),
  frage: N('Wie ändert sich die Dreieckamplitude, wenn du die Frequenz verdoppelst?', 'Comment varie l’amplitude du triangle si tu doubles la fréquence ?'),
  schaltung: opvInv('Integrierer', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'rechteck', Us: 1, f: 1000 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 })],
    draehte: [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([0, 200], [0, 320])] },
  rZweig([B('r2', 'R', 260, 0, 'R2', { R: 100000 }), B('c1', 'C', 260, 60, 'C1', { C: 100e-9 })], [0, 60])),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 2e-3 }, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 0.1, fmax: 100000, fg: 1 / (2 * Math.PI * 100000 * 100e-9) },
  soll: [{ name: 'N1', groesse: 'U', wert: 0.1443, tol: 0.02 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.01 }],
});

// 67 Schmitt-Trigger (invertierend, Rückführung R1 = 20 kΩ, R2 = 10 kΩ, ±U_B = ±15 V), Eingang Sinus Û = 10 V, 50 Hz
// Schaltschwellen ±U_B · R_2 / (R_1 + R_2) = ±15 V · 10 / 30 = ±5 V; Hysterese 10 V
// Umschalten nach −15 V bei u_e = +5 V steigend (30°); bei t = 62,5 ms (45°) ist U_a = −15 V; U_a,eff = 15 V
beispiele.push({
  id: 'schmitt_trigger', titel: N('Schmitt-Trigger (Komparator mit Hysterese)', 'Trigger de Schmitt (comparateur à hystérésis)'),
  text: N('Die Mitkopplung über R1 verschiebt die Schwelle je nach Ausgangszustand auf +5 V oder −5 V. Kleine Störungen am Eingang lassen den Ausgang deshalb nicht hin- und herflattern.',
    'La réaction positive via R1 place le seuil à +5 V ou −5 V selon l’état de la sortie. De petites perturbations à l’entrée ne font donc pas osciller la sortie.'),
  frage: N('Wie groß wird die Hysterese, wenn R1 auf 50 kΩ steigt?', 'Quelle est l’hystérésis si R1 passe à 50 kΩ ?'),
  schaltung: S('Schmitt-Trigger', [B('g1', 'FG', 140, 180, 'G1', { form: 'sin', Us: 10, f: 50 }), B('r2', 'R', 200, 240, 'R2', { R: 10000 }, 90), B('r1', 'R', 260, 200, 'R1', { R: 20000 }),
    B('n1', 'f7.OPV', 260, 140, 'N1'), B('rl', 'R', 400, 180, 'R3', { R: 10000 }, 90), M(140, 280)],
  [D([140, 140], [140, 120], [220, 120]), D([220, 160], [200, 160], [200, 200], [220, 200]), D([300, 200], [320, 200], [320, 140]), D([300, 140], [400, 140]),
    D([140, 220], [140, 280], [400, 280]), D([400, 220], [400, 280])]),
  sim: SIN50, dauer: 0.0625, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: -15 }, { name: 'N1', groesse: 'U', wert: 15 }],
});

// ============================================================ Erweiterung Bibliothek 0.11: Kippstufen, Komparatoren, Präzisionsschaltungen, Leistungselektronik
// Kippstufen mit zwei NPN: T1 links bei (180,260), T2 rechts bei (500,260), Kollektorwiderstände 1 kΩ an 12 V, Masse unten bei y = 400

// 68 Bistabile Kippstufe (Flipflop): R_C = 1 kΩ, Querwiderstände R_B = 10 kΩ, U = 12 V, B = 100
// C1 = 100 nF an der Basis von T1 legt die Einschaltlage fest (T1 sperrt zuerst, T2 leitet).
// S1 zieht die Basis von T2 kurz auf 0 V → T2 sperrt, T1 leitet und hält sich selbst:
// I_B1 = (U − U_BE) / (R_C2 + R_B) = 11,3 V / 11 kΩ = 1,027 mA; U_CE2 = U − R_C2 · I_B1 = 12 − 1,027 = 10,97 V; U_CE1 = U_CEsat = 0,2 V
beispiele.push({
  id: 'bistabile_kippstufe', titel: N('Bistabile Kippstufe (Flipflop mit zwei Transistoren)', 'Bascule bistable (à deux transistors)'),
  text: N('Jeder Transistor hält den anderen über einen Querwiderstand gesperrt, darum gibt es zwei stabile Lagen. S1 kippt die Schaltung, S2 kippt sie zurück; nach dem Loslassen bleibt der Zustand gespeichert.',
    'Chaque transistor maintient l’autre bloqué par une résistance croisée ; il existe donc deux états stables. S1 fait basculer le montage, S2 le ramène ; après relâchement, l’état reste mémorisé.'),
  frage: N('Was passiert, wenn du S1 und S2 gleichzeitig drückst?', 'Que se passe-t-il si tu appuies en même temps sur S1 et S2 ?'),
  schaltung: S('Bistabile Kippstufe', [B('g1', 'UQ', 0, 220, 'G1', { U: 12 }), B('rc1', 'R', 200, 80, 'R1', { R: 1000 }, 90), B('rc2', 'R', 520, 80, 'R2', { R: 1000 }, 90),
    B('t1', 'f7.NPN', 180, 260, 'T1', { B: 100 }), B('t2', 'f7.NPN', 500, 260, 'T2', { B: 100 }), B('rb2', 'R', 330, 180, 'R3', { R: 10000 }), B('rb1', 'R', 330, 140, 'R4', { R: 10000 }),
    B('s1', 'TasterS', 420, 320, 'S1', {}, 90), B('s2', 'TasterS', 100, 320, 'S2', {}, 90), B('c1', 'C', 60, 280, 'C1', { C: 100e-9 }, 90), M(0, 400)],
  [D([0, 180], [0, 40], [520, 40]), D([0, 260], [0, 400], [520, 400]), D([200, 120], [200, 220]), D([520, 120], [520, 220]), D([200, 300], [200, 400]), D([520, 300], [520, 400]),
    D([200, 180], [290, 180]), D([370, 180], [420, 180], [420, 260], [460, 260]), D([520, 140], [370, 140]), D([290, 140], [100, 140], [100, 260], [140, 260]),
    D([420, 260], [420, 280]), D([420, 360], [420, 400]), D([100, 260], [100, 280]), D([100, 360], [100, 400]), D([100, 200], [60, 200], [60, 240]), D([60, 320], [60, 400])]),
  sim: { modus: 'zeit', dt: 1e-5, fenster: 0.005 }, ablauf: [{ t: 0.002, name: 'S1', aktion: 'druck' }, { t: 0.003, name: 'S1', aktion: 'los' }], dauer: 0.005,
  oszi: [{ name: 'T1', groesse: 'u' }, { name: 'T2', groesse: 'u' }],
  soll: [{ name: 'T1', groesse: 'u', wert: 0.2, tol: 0.03 }, { name: 'T2', groesse: 'u', wert: 10.973 }, { name: 'T1', groesse: 'iB', wert: 1.0273e-3 }],
});

// 69 Monostabile Kippstufe: Ruhelage T2 leitend (R_B2 = 22 kΩ an +12 V), T1 gesperrt (R7 = 10 kΩ gegen Masse); C1 = 10 µF zwischen Kollektor T1 und Basis T2
// In Ruhe ist C1 auf U − U_BE = 11,3 V geladen (nach dem Einschalten etwa 0,4 s abwarten). S1 schaltet T1 über R6 ein (t = 0,5 s):
// Kollektor T1 → 0,2 V, Basis T2 springt auf 0,2 − 11,3 = −11,1 V und lädt über R_B2 gegen +12 V: u_B2 = 12 V − 23,1 V · e^{−t/τ}, τ = R_B2 · C = 0,22 s
// Kippzeit bis u_B2 = 0,7 V: t_i = τ · ln(23,1 / 11,3) = 0,22 s · 0,7151 = 0,157 s (Faustformel 0,69 · τ = 0,15 s)
// Auswertung 0,1 s nach dem Auslösen: u_B2 = 12 − 23,1 · e^{−0,4545} = −2,664 V → U_C1 = 0,2 + 2,664 = 2,864 V
// T2 gesperrt: U_CE2 = 12 − 1 kΩ · 11,3 V / 11 kΩ = 10,97 V; U_CE1 = 0,2 V
beispiele.push({
  id: 'monostabile_kippstufe', titel: N('Monostabile Kippstufe (Monoflop)', 'Bascule monostable (monoflop)'),
  text: N('In Ruhe leitet T2. Ein kurzer Druck auf S1 kippt die Schaltung: C1 legt die Basis von T2 auf eine negative Spannung, T2 sperrt etwa 0,16 s lang, bis sich C1 über R5 umgeladen hat. Danach kehrt die Schaltung von selbst in die Ruhelage zurück.',
    'Au repos, T2 conduit. Un bref appui sur S1 fait basculer le montage : C1 porte la base de T2 à une tension négative, T2 reste bloqué environ 0,16 s, jusqu’à ce que C1 se soit rechargé par R5. Ensuite le montage revient seul à l’état de repos.'),
  frage: N('Wie lange dauert der Impuls, wenn du C1 auf 4,7 µF verkleinerst?', 'Quelle est la durée de l’impulsion si tu réduis C1 à 4,7 µF ?'),
  schaltung: S('Monostabile Kippstufe', [B('g1', 'UQ', 0, 220, 'G1', { U: 12 }), B('rc1', 'R', 200, 80, 'R1', { R: 1000 }, 90), B('rc2', 'R', 520, 80, 'R2', { R: 1000 }, 90),
    B('t1', 'f7.NPN', 180, 260, 'T1', { B: 100 }), B('t2', 'f7.NPN', 500, 260, 'T2', { B: 100 }), B('c1', 'C', 320, 180, 'C1', { C: 10e-6, u0: 11.3 }),
    B('rb1', 'R', 330, 140, 'R4', { R: 10000 }), B('rb2', 'R', 420, 80, 'R5', { R: 22000 }, 90), B('s1', 'TasterS', 60, 120, 'S1', {}, 90), B('r6', 'R', 60, 220, 'R6', { R: 4700 }, 90), B('r7', 'R', 100, 320, 'R7', { R: 10000 }, 90), M(0, 400)],
  [D([0, 180], [0, 40], [520, 40]), D([0, 260], [0, 400], [520, 400]), D([200, 120], [200, 220]), D([520, 120], [520, 220]), D([200, 300], [200, 400]), D([520, 300], [520, 400]),
    D([200, 180], [280, 180]), D([360, 180], [420, 180]), D([420, 120], [420, 260], [460, 260]), D([520, 140], [370, 140]), D([290, 140], [100, 140], [100, 260], [140, 260]),
    D([60, 40], [60, 80]), D([60, 160], [60, 180]), D([60, 260], [100, 260]), D([100, 260], [100, 280]), D([100, 360], [100, 400])]),
  sim: { modus: 'zeit', dt: 1e-4, fenster: 0.8 }, ablauf: [{ t: 0.5, name: 'S1', aktion: 'druck' }, { t: 0.51, name: 'S1', aktion: 'los' }], dauer: 0.6,
  oszi: [{ name: 'T2', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
  soll: [{ name: 'T2', groesse: 'u', wert: 10.973 }, { name: 'T1', groesse: 'u', wert: 0.2, tol: 0.03 }, { name: 'C1', groesse: 'u', wert: 0.2 - (12 - 23.1 * Math.exp(-0.1 / 0.22)), tol: 0.02 }],
});

// 70 Längsregler: Z-Diode mit Längstransistor (U = 15 V, R_V = 1 kΩ, U_Z = 6,2 V, B = 100, R_L = 100 Ω)
// U_a = U_Z − U_BE = 6,2 − 0,7 = 5,5 V; I_L = 5,5 V / 100 Ω = 55 mA; I_B = I_E / (B + 1) = 0,545 mA
// I_RV = (15 − 6,2) V / 1 kΩ = 8,80 mA; I_Z = 8,80 − 0,545 = 8,26 mA (Strom von Anode nach Katode: −8,26 mA)
beispiele.push({
  id: 'laengsregler', titel: N('Spannungsstabilisierung mit Z-Diode und Längstransistor', 'Stabilisation de tension par diode Zener et transistor ballast'),
  text: N('Die Z-Diode legt die Basisspannung fest, der Transistor arbeitet als Emitterfolger und liefert den Laststrom. Die Z-Diode muss nur noch den kleinen Basisstrom aufbringen, die Ausgangsspannung liegt 0,7 V unter U_Z.',
    'La diode Zener fixe la tension de base, le transistor travaille en émetteur suiveur et fournit le courant de charge. La diode Zener ne fournit plus que le faible courant de base ; la tension de sortie vaut U_Z moins 0,7 V.'),
  frage: N('Welche Verlustleistung entsteht im Transistor?', 'Quelle puissance est dissipée dans le transistor ?'),
  schaltung: S('Längsregler', [B('g1', 'UQ', 0, 180, 'G1', { U: 15 }), B('r1', 'R', 160, 80, 'R1', { R: 1000 }, 90), B('z1', 'f7.Z', 160, 240, 'D1', { UZ: 6.2, rZ: 0.1 }, 270),
    B('t1', 'f7.NPN', 280, 160, 'T1', { B: 100 }), B('rl', 'R', 400, 240, 'R2', { R: 100 }, 90), B('p1', 'VM', 500, 240, 'P1', {}, 90), M(0, 320)],
  [D([0, 140], [0, 40], [300, 40], [300, 120]), D([160, 120], [160, 200]), D([160, 160], [240, 160]), D([300, 200], [500, 200]),
    D([0, 220], [0, 320], [500, 320], [500, 280]), D([160, 280], [160, 320]), D([400, 280], [400, 320])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'P1', groesse: 'u' }, { name: 'R2', groesse: 'i' }],
  soll: [{ name: 'R2', groesse: 'u', wert: 5.5 }, { name: 'R2', groesse: 'i', wert: 0.055 }, { name: 'D1', groesse: 'i', wert: -8.255e-3 }],
});

// 71 Gegentakt-Endstufe im B-Betrieb (NPN und PNP als Emitterfolger, ±12 V, Eingang Û = 5 V, 50 Hz, R_L = 100 Ω)
// Ausgang folgt dem Eingang um U_0 = U_BE = 0,7 V tiefer bzw. höher, für |u_e| < 0,7 V sperren beide (Übernahmeverzerrung).
// Leitwinkel ab θ_1 = arcsin(U_0 / Û) = arcsin 0,14 = 0,1405 rad
// U_eff² = (1/π) · [Û² · ((π − 2θ_1)/2 + sin 2θ_1 / 2) − 4 · Û · U_0 · cos θ_1 + U_0² · (π − 2θ_1)] = 8,519 V² → U_eff = 2,919 V
{
  const U0 = 0.7, Us = 5, t1 = Math.asin(U0 / Us);
  const Ueff = Math.sqrt((Us * Us * ((Math.PI - 2 * t1) / 2 + Math.sin(2 * t1) / 2) - 4 * Us * U0 * Math.cos(t1) + U0 * U0 * (Math.PI - 2 * t1)) / Math.PI);
  beispiele.push({
    id: 'gegentakt_b', titel: N('Gegentakt-Endstufe im B-Betrieb', 'Étage de sortie push-pull en classe B'),
    text: N('T1 liefert die positive, T2 die negative Halbwelle an den Lautsprecher-Ersatz R3. Solange der Eingang zwischen −0,7 V und +0,7 V liegt, leitet keiner: die Ausgangsspannung hat beim Nulldurchgang eine Stufe.',
      'T1 fournit l’alternance positive, T2 l’alternance négative à la charge R3 (haut-parleur). Tant que l’entrée reste entre −0,7 V et +0,7 V, aucun ne conduit : la tension de sortie présente un palier au passage par zéro.'),
    frage: N('Wie lässt sich die Übernahmeverzerrung beseitigen?', 'Comment supprimer la distorsion de croisement ?'),
    schaltung: S('Gegentakt B', [B('g1', 'UQ', 0, 120, 'G1', { U: 12 }), B('g2', 'UQ', 0, 240, 'G2', { U: 12 }), B('t1', 'f7.NPN', 300, 120, 'T1', { B: 100 }),
      B('t2', 'f7.PNP', 300, 240, 'T2', { B: 100 }), B('g3', 'FG', 140, 220, 'G3', { form: 'sin', Us: 5, f: 50 }), B('rl', 'R', 420, 240, 'R3', { R: 100 }, 90),
      M(-40, 180), M(140, 280), M(420, 300)],
    [D([0, 80], [0, 40], [320, 40], [320, 80]), D([0, 280], [0, 320], [320, 320], [320, 280]), D([0, 160], [0, 200]), D([0, 180], [-40, 180]),
      D([320, 160], [320, 200]), D([320, 180], [420, 180], [420, 200]), D([260, 120], [220, 120], [220, 240], [260, 240]), D([140, 180], [220, 180]),
      D([140, 260], [140, 280]), D([420, 280], [420, 300])]),
    sim: SIN50, dauer: 0.06, oszi: [{ name: 'G3', groesse: 'u' }, { name: 'R3', groesse: 'u' }],
    soll: [{ name: 'R3', groesse: 'U', wert: Ueff, tol: 0.01 }, { name: 'R3', groesse: 'Um', wert: 0, abs: 0.01 }],
  });
}

// ------------------------------------------------------------ Operationsverstärker: Komparatoren und Präzisionsschaltungen
// 72 Nichtinvertierender Schmitt-Trigger: R1 = 10 kΩ vom Eingang zum Pluseingang, R2 = 30 kΩ Mitkopplung, ±U_B = ±15 V, Sinus Û = 10 V, 50 Hz
// Kippen, wenn u_p = u_e · R2/(R1 + R2) + U_a · R1/(R1 + R2) = 0 → u_e = ∓U_B · R1/R2 = ∓5 V
// Auswertung bei t = 70 ms (3,5 Perioden, u_e = 0 V fallend): Ausgang noch +15 V (kippt erst bei −5 V);
// u_p = 15 V · 10/40 = 3,75 V; I_R1 = (0 − 3,75 V)/10 kΩ = −0,375 mA
beispiele.push({
  id: 'schmitt_nichtinvertierend', titel: N('Nichtinvertierender Schmitt-Trigger', 'Trigger de Schmitt non inverseur'),
  text: N('Das Eingangssignal kommt über R1 auf den Pluseingang, R2 koppelt den Ausgang mit. Der Ausgang springt bei +5 V auf +15 V und erst bei −5 V zurück: beim Nulldurchgang des Eingangs bleibt er, wo er war.',
    'Le signal d’entrée arrive sur l’entrée plus via R1, R2 réinjecte la sortie. La sortie passe à +15 V à +5 V et ne revient qu’à −5 V : au passage par zéro de l’entrée, elle reste dans son état.'),
  frage: N('Wie musst du R2 ändern, damit die Schwellen bei ±3 V liegen?', 'Comment modifier R2 pour placer les seuils à ±3 V ?'),
  schaltung: S('Schmitt-Trigger nichtinvertierend', [B('g1', 'FG', 100, 220, 'G1', { form: 'sin', Us: 10, f: 50 }), B('r1', 'R', 160, 160, 'R1', { R: 10000 }),
    B('r2', 'R', 260, 220, 'R2', { R: 30000 }), B('n1', 'f7.OPV', 260, 140, 'N1'), B('rl', 'R', 400, 180, 'R3', { R: 10000 }, 90), M(60, 300)],
  [D([100, 180], [100, 160], [120, 160]), D([200, 160], [220, 160]), D([200, 160], [200, 220], [220, 220]), D([300, 220], [320, 220], [320, 140]), D([300, 140], [400, 140]),
    D([220, 120], [200, 120], [200, 60], [60, 60], [60, 300], [400, 300]), D([100, 260], [100, 300]), D([400, 220], [400, 300])]),
  sim: SIN50, dauer: 0.07, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: 15 }, { name: 'R1', groesse: 'i', wert: -3.75e-4 }, { name: 'N1', groesse: 'U', wert: 15 }],
});

// 73 Rechteckgenerator mit OPV (astabiler Multivibrator): Mitkopplung R2 = R3 = 10 kΩ (β = 0,5), Gegenkopplung R1 = 10 kΩ an C1 = 100 nF
// C1 lädt zwischen −7,5 V und +7,5 V um; Periodendauer T = 2 · R1 · C · ln((1 + β)/(1 − β)) = 2 · 1 ms · ln 3 = 2,197 ms (f = 455 Hz)
// Ausgang ±15 V mit Tastgrad 0,5: U_eff = 15 V, Mittelwert über zwei Perioden 0 V
beispiele.push({
  id: 'opv_rechteckgenerator', titel: N('Rechteckgenerator mit OPV', 'Générateur de signaux rectangulaires à AOP'),
  text: N('Ein Schmitt-Trigger lädt über R1 seinen eigenen Kondensator C1. Erreicht u_C die Schaltschwelle ±7,5 V, kippt der Ausgang und C1 lädt in Gegenrichtung: es entsteht ein Rechteck mit T = 2 · R · C · ln 3.',
    'Un trigger de Schmitt charge son propre condensateur C1 via R1. Quand u_C atteint le seuil ±7,5 V, la sortie bascule et C1 se charge en sens inverse : on obtient un rectangle de période T = 2 · R · C · ln 3.'),
  frage: N('Welche Frequenz ergibt sich mit C1 = 47 nF?', 'Quelle fréquence obtient-on avec C1 = 47 nF ?'),
  schaltung: S('Rechteckgenerator', [B('n1', 'f7.OPV', 260, 140, 'N1'), B('r1', 'R', 260, 60, 'R1', { R: 10000 }), B('c1', 'C', 160, 200, 'C1', { C: 100e-9, u0: 1 }, 90),
    B('r2', 'R', 260, 200, 'R2', { R: 10000 }), B('r3', 'R', 200, 240, 'R3', { R: 10000 }, 90), B('rl', 'R', 400, 180, 'R9', { R: 10000 }, 90), M(160, 320)],
  [D([300, 140], [400, 140]), D([320, 140], [320, 60], [300, 60]), D([220, 60], [200, 60], [200, 120], [220, 120]), D([200, 120], [160, 120], [160, 160]),
    D([220, 160], [200, 160], [200, 200]), D([200, 200], [220, 200]), D([300, 200], [320, 200], [320, 140]), D([160, 240], [160, 320], [400, 320], [400, 220]), D([200, 280], [200, 320])]),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 2 * 2e-3 * Math.log(3) }, dauer: 0.03, oszi: [{ name: 'N1', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'U', wert: 15, tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.4 }],
});

// 74 Fensterkomparator: Schwellen 4 V und 8 V aus dem Teiler R1 = R2 = R3 = 4 kΩ an 12 V; Eingang Dreieck 0 … 12 V, 10 Hz
// N1 hoch, wenn u_e > 8 V (Anteil (12 − 8)/12 = 1/3 der Zeit), N2 hoch, wenn u_e < 4 V (ebenfalls 1/3): je U_m = 15 · 1/3 − 15 · 2/3 = −5 V
// Dioden-ODER: R4 erhält 15 V − 0,7 V = 14,3 V, solange u_e außerhalb des Fensters liegt (2/3 der Zeit): U_m = 2/3 · 14,3 V = 9,53 V
beispiele.push({
  id: 'fensterkomparator', titel: N('Fensterkomparator', 'Comparateur à fenêtre'),
  text: N('N1 meldet „zu hoch“ (u_e > 8 V), N2 meldet „zu tief“ (u_e < 4 V). Über die Dioden D1 und D2 erscheint am Ausgang R4 eine Spannung, sobald das Signal das Fenster verlässt; innerhalb des Fensters bleibt der Ausgang auf 0 V.',
    'N1 signale « trop haut » (u_e > 8 V), N2 signale « trop bas » (u_e < 4 V). Par les diodes D1 et D2, une tension apparaît sur la sortie R4 dès que le signal quitte la fenêtre ; à l’intérieur de la fenêtre, la sortie reste à 0 V.'),
  frage: N('Wie verschiebst du das Fenster auf 3 V bis 9 V?', 'Comment déplacer la fenêtre de 3 V à 9 V ?'),
  schaltung: S('Fensterkomparator', [B('g1', 'FG', 40, 200, 'G1', { form: 'dreieck', Us: 6, offset: 6, f: 10 }), B('g2', 'UQ', 140, 200, 'G2', { U: 12 }),
    B('r1', 'R', 240, 60, 'R1', { R: 4000 }, 90), B('r2', 'R', 240, 140, 'R2', { R: 4000 }, 90), B('r3', 'R', 240, 220, 'R3', { R: 4000 }, 90),
    B('n1', 'f7.OPV', 360, 120, 'N1'), B('n2', 'f7.OPV', 360, 280, 'N2'), B('d1', 'f7.D', 460, 120, 'D1'), B('d2', 'f7.D', 460, 280, 'D2'),
    B('rl', 'R', 600, 240, 'R4', { R: 10000 }, 90), M(40, 380)],
  [D([40, 160], [40, 0], [300, 0], [300, 140], [320, 140]), D([300, 140], [300, 260], [320, 260]), D([140, 160], [140, 20], [240, 20]),
    D([240, 100], [320, 100]), D([240, 180], [280, 180], [280, 300], [320, 300]), D([40, 240], [40, 380], [600, 380]), D([140, 240], [140, 380]), D([240, 260], [240, 380]),
    D([400, 120], [420, 120]), D([400, 280], [420, 280]), D([500, 120], [600, 120], [600, 200]), D([500, 280], [540, 280], [540, 160], [600, 160]), D([600, 280], [600, 380])]),
  sim: { modus: 'zeit', dt: 1e-4, fenster: 0.1 }, dauer: 0.2, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R4', groesse: 'u' }],
  soll: [{ name: 'R4', groesse: 'Um', wert: 9.533, tol: 0.015 }, { name: 'N1', groesse: 'Um', wert: -5, tol: 0.02 }, { name: 'N2', groesse: 'Um', wert: -5, tol: 0.02 }],
});

// 75 Präzisions-Einweggleichrichter (R1 = R2 = 10 kΩ, Sinus Û = 1 V, 50 Hz): kleiner als die Schleusenspannung, trotzdem exakt gleichgerichtet
// u_e > 0: D1 leitet, Ausgang des OPV −0,7 V, D2 sperrt → u_a = 0; u_e < 0: D2 leitet, u_a = −R2/R1 · u_e > 0
// Einweg aus Û = 1 V: U_m = Û/π = 0,3183 V; U_eff = Û/2 = 0,5 V
beispiele.push({
  id: 'praezisionsgleichrichter', titel: N('Präzisionsgleichrichter mit OPV', 'Redresseur de précision à AOP'),
  text: N('Eine einfache Diode würde ein Signal von 1 V Scheitelwert kaum gleichrichten. Hier liegen die Dioden im Gegenkopplungszweig: der OPV gleicht die Schleusenspannung aus, am Ausgang erscheinen die negativen Halbwellen exakt und umgepolt.',
    'Une simple diode ne redresserait presque pas un signal de 1 V crête. Ici les diodes sont dans la boucle de contre-réaction : l’AOP compense la tension de seuil, les alternances négatives apparaissent exactement et inversées en sortie.'),
  frage: N('Welche Spannung zeigt der Ausgang des OPV während der positiven Halbwelle?', 'Quelle tension présente la sortie de l’AOP pendant l’alternance positive ?'),
  schaltung: S('Präzisionsgleichrichter', [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 50 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }), B('n1', 'f7.OPV', 260, 140, 'N1'),
    B('d1', 'f7.D', 260, 60, 'D1'), B('d2', 'f7.D', 360, 140, 'D2'), B('r2', 'R', 260, 0, 'R2', { R: 10000 }), B('rl', 'R', 520, 180, 'R9', { R: 10000 }, 90), M(0, 320)],
  [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([200, 120], [200, 0], [220, 0]), D([200, 60], [220, 60]), D([300, 60], [320, 60], [320, 140]), D([300, 140], [320, 140]),
    D([400, 140], [520, 140]), D([440, 140], [440, 0], [300, 0]), D([220, 160], [200, 160], [200, 320]), D([0, 200], [0, 320], [520, 320], [520, 220])]),
  sim: SIN50, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R9', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  soll: [{ name: 'R9', groesse: 'Um', wert: 1 / Math.PI, tol: 0.01 }, { name: 'R9', groesse: 'U', wert: 0.5, tol: 0.01 }],
});

// 76 Präzisions-Zweiweggleichrichter (Betragsbildner): Stufe 1 wie 75 mit umgedrehten Dioden → u_1 = −u_e für u_e > 0, sonst 0
// Stufe 2 Summierer: u_a = −(R6/R3 · u_e + R6/R4 · u_1) mit R3 = R6 = 10 kΩ, R4 = 5 kΩ → u_a = −u_e − 2 · u_1 = |u_e|
// Sinus Û = 1 V: U_m = 2 · Û/π = 0,6366 V; U_eff = Û/√2 = 0,7071 V
beispiele.push({
  id: 'zweiweg_praezision', titel: N('Präzisions-Zweiweggleichrichter (Betragsbildner)', 'Redresseur double alternance de précision (valeur absolue)'),
  text: N('N1 bildet wie beim Einweg-Präzisionsgleichrichter die umgepolte positive Halbwelle. N2 addiert das Eingangssignal einfach und diese Halbwelle doppelt: heraus kommt der Betrag |u_e|, ohne Verlust durch Schleusenspannungen.',
    'N1 fournit, comme le redresseur simple alternance de précision, l’alternance positive inversée. N2 additionne une fois le signal d’entrée et deux fois cette alternance : on obtient la valeur absolue |u_e|, sans perte due aux tensions de seuil.'),
  frage: N('Warum muss R4 genau halb so groß wie R3 sein?', 'Pourquoi R4 doit-elle valoir exactement la moitié de R3 ?'),
  schaltung: S('Betragsbildner', [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 50 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }), B('n1', 'f7.OPV', 260, 140, 'N1'),
    B('d1', 'f7.D', 260, 60, 'D1', {}, 180), B('d2', 'f7.D', 360, 140, 'D2', {}, 180), B('r2', 'R', 260, 0, 'R2', { R: 10000 }),
    B('r4', 'R', 540, 140, 'R4', { R: 5000 }), B('r3', 'R', 540, 240, 'R3', { R: 10000 }), B('r6', 'R', 680, 60, 'R6', { R: 10000 }), B('n2', 'f7.OPV', 680, 160, 'N2'),
    B('rl', 'R', 820, 200, 'R9', { R: 10000 }, 90), M(0, 360)],
  [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([200, 120], [200, 0], [220, 0]), D([200, 60], [220, 60]), D([300, 60], [320, 60], [320, 140]), D([300, 140], [320, 140]),
    D([400, 140], [500, 140]), D([440, 140], [440, 0], [300, 0]), D([220, 160], [200, 160], [200, 360]), D([0, 200], [0, 360], [820, 360], [820, 240]),
    D([80, 120], [80, 280], [480, 280], [480, 240], [500, 240]), D([580, 140], [640, 140]), D([580, 240], [620, 240], [620, 140]),
    D([620, 140], [620, 60], [640, 60]), D([720, 60], [740, 60], [740, 160]), D([720, 160], [820, 160]), D([640, 180], [640, 200], [660, 200], [660, 360])]),
  sim: SIN50, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R9', groesse: 'u' }],
  soll: [{ name: 'R9', groesse: 'Um', wert: 2 / Math.PI, tol: 0.01 }, { name: 'R9', groesse: 'U', wert: Math.SQRT1_2, tol: 0.01 }],
});

// 77 Idealer Differenzierer am Sinus (Û = 1 V, 1 kHz, C1 = 100 nF, R2 = 10 kΩ)
// u_a = −R2 · C1 · du_e/dt = −R2 · C1 · ω · Û · cos ωt → Û_a = 1 ms · 6283 s⁻¹ · 1 V = 6,283 V, U_a,eff = 4,443 V (um 90° voreilend, invertiert)
// Strom durch R2 und C1: I = U_a,eff / R2 = 0,4443 mA
beispiele.push({
  id: 'opv_differenzierer', titel: N('OPV als Differenzierer', 'AOP en dérivateur'),
  text: N('Der Strom durch C1 ist proportional zur Änderungsgeschwindigkeit der Eingangsspannung, R2 setzt ihn in die Ausgangsspannung um. Aus dem Sinus wird ein Kosinus: die Ausgangsspannung ist um 90° verschoben und wächst mit der Frequenz.',
    'Le courant dans C1 est proportionnel à la vitesse de variation de la tension d’entrée, R2 le convertit en tension de sortie. Le sinus devient un cosinus : la tension de sortie est déphasée de 90° et croît avec la fréquence.'),
  frage: N('Welche Amplitude ergibt sich bei 2 kHz?', 'Quelle amplitude obtient-on à 2 kHz ?'),
  schaltung: opvInv('Differenzierer', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 1000 }), B('c1', 'C', 140, 120, 'C1', { C: 100e-9 })],
    draehte: [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([0, 200], [0, 320])] },
  rZweig([B('r2', 'R', 260, 60, 'R2', { R: 10000 })], [60])),
  sim: { modus: 'zeit', dt: 1e-6, fenster: 2e-3 }, dauer: 0.004, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000 },
  soll: [{ name: 'N1', groesse: 'U', wert: 1e-3 * 2 * Math.PI * 1000 / Math.SQRT2, tol: 0.01 }, { name: 'R2', groesse: 'I', wert: 1e-7 * 2 * Math.PI * 1000 / Math.SQRT2, tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.05 }],
});

// 77a Differenzierer mit Vorwiderstand am Dreieck (Û = 1 V, 1 kHz, R1 = 100 Ω, C1 = 100 nF, R2 = 10 kΩ)
// Ideal: u_a = −R2 · C1 · du/dt = ∓1 ms · 4000 V/s = ∓4 V. R1 begrenzt die Spitzen: jede Flanke stellt sich mit τ_1 = R1 · C1 = 10 µs ein,
// u_a = ±(4 V − 8 V · e^{−t/τ_1}); über die Halbperiode h = 0,5 ms: U_eff = 4 V · √(1 − 2 · τ_1/h) = 4 V · √0,96 = 3,919 V
// Grenzfrequenz, ab der R1 wirkt: f_g = 1/(2π · R1 · C1) = 15,9 kHz
beispiele.push({
  id: 'opv_differenzierer_rv', titel: N('Differenzierer mit Vorwiderstand', 'Dérivateur avec résistance série'),
  text: N('Am Dreieck liefert der Differenzierer ein Rechteck von ±4 V. Der kleine Vorwiderstand R1 begrenzt den Strom an den Knickstellen und macht die Schaltung stabil; die Flanken werden dadurch etwas verrundet.',
    'Avec un triangle, le dérivateur fournit un rectangle de ±4 V. La petite résistance série R1 limite le courant aux points anguleux et stabilise le montage ; les fronts sont un peu arrondis.'),
  frage: N('Oberhalb welcher Frequenz wirkt die Schaltung nur noch als invertierender Verstärker?', 'Au-dessus de quelle fréquence le montage n’est-il plus qu’un amplificateur inverseur ?'),
  schaltung: opvInv('Differenzierer mit Vorwiderstand', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'dreieck', Us: 1, f: 1000 }), B('r1', 'R', 80, 120, 'R1', { R: 100 }), B('c1', 'C', 160, 120, 'C1', { C: 100e-9 })],
    draehte: [D([0, 120], [40, 120]), D([200, 120], [220, 120]), D([0, 200], [0, 320])] },
  rZweig([B('r2', 'R', 260, 60, 'R2', { R: 10000 })], [60])),
  sim: { modus: 'zeit', dt: 2e-7, fenster: 2e-3 }, dauer: 0.003, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 1e6, fg: 1 / (2 * Math.PI * 1e-5) },
  soll: [{ name: 'N1', groesse: 'U', wert: 4 * Math.sqrt(0.96), tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.05 }],
});

// 78 Aktiver Hochpass 1. Ordnung (C1 = 15,915 nF, R1 = R2 = 10 kΩ → f_g = 1/(2π · R1 · C1) = 1 kHz), Eingang Sinus Û = 1 V bei 1 kHz
// |V| = (R2/R1) / √(1 + (f_g/f)²) = 1/√2 = 0,7071 → Û_a = 0,707 V, U_a,eff = 0,5 V; Mittelwert 0
beispiele.push({
  id: 'opv_hochpass', titel: N('Aktiver Hochpass 1. Ordnung', 'Filtre passe-haut actif du 1er ordre'),
  text: N('C1 vor R1 sperrt tiefe Frequenzen, hohe kommen mit der Verstärkung R2/R1 durch. An der Grenzfrequenz 1 kHz ist die Amplitude auf das 0,707-Fache gefallen.',
    'C1 placé avant R1 bloque les basses fréquences, les hautes passent avec le gain R2/R1. À la fréquence de coupure de 1 kHz, l’amplitude est tombée à 0,707 fois.'),
  frage: N('Welche Amplitude erwartest du bei 100 Hz?', 'Quelle amplitude attends-tu à 100 Hz ?'),
  schaltung: opvInv('Aktiver Hochpass', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 1000 }), B('c1', 'C', 80, 120, 'C1', { C: 15.915e-9 }), B('r1', 'R', 160, 120, 'R1', { R: 10000 })],
    draehte: [D([0, 120], [40, 120]), D([200, 120], [220, 120]), D([0, 200], [0, 320])] },
  rZweig([B('r2', 'R', 260, 60, 'R2', { R: 10000 })], [60])),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 2e-3 }, dauer: 0.006, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000, fg: 1000 },
  soll: [{ name: 'N1', groesse: 'U', wert: 0.5, tol: 0.02 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.01 }],
});

// ------------------------------------------------------------ Gleichrichter und Leistungselektronik
// 79 B6 mit Glättungskondensator (400 V Außenleiter, ideal U_F = 0, C = 1000 µF, R = 200 Ω)
// Û = √2 · 400 V = 565,7 V; I ≈ 565,7 V / 200 Ω = 2,83 A; Welligkeit (sechs Pulse je Periode) ΔU ≈ I / (6 · f · C) = 2,83 / 0,3 = 9,4 V
// U_m ≈ Û − ΔU/2 = 565,7 − 4,7 = 561,0 V; I_m = 561,0 V / 200 Ω = 2,805 A
beispiele.push({
  id: 'b6_glaettung', titel: N('B6-Brücke mit Glättungskondensator', 'Pont B6 avec condensateur de lissage'),
  text: N('Hinter der Drehstrombrücke lädt C1 auf den Scheitelwert der Außenleiterspannung. Weil sechs Kuppen je Periode nachladen, ist die Welligkeit sechsmal kleiner als beim Einweggleichrichter: U_d liegt fast bei 566 V.',
    'Derrière le pont triphasé, C1 se charge à la valeur de crête de la tension composée. Comme six bosses par période rechargent le condensateur, l’ondulation est six fois plus faible qu’en simple alternance : U_d vaut presque 566 V.'),
  frage: N('Wie groß wird U_d ohne C1, und wie groß mit C1 im Leerlauf?', 'Que vaut U_d sans C1, et avec C1 à vide ?'),
  schaltung: S('B6 mit Glättung', [B('g1', 'UW', 0, 200, 'G1', { U: 230, phi: 0 }), B('g2', 'UW', 160, 200, 'G2', { U: 230, phi: -120 }), B('g3', 'UW', 320, 200, 'G3', { U: 230, phi: -240 }),
    B('v1', 'f7.B6', 580, 140, 'D1', { UF: 0 }), B('c1', 'C', 700, 200, 'C1', { C: 1000e-6, u0: 560 }, 90), B('r1', 'R', 800, 200, 'R1', { R: 200 }, 90), M(0, 280)],
  [D([0, 240], [0, 280], [320, 280]), D([160, 240], [160, 280]), D([320, 240], [320, 280]),
    D([0, 160], [0, 40], [500, 40], [500, 100], [540, 100]), D([160, 160], [160, 60], [480, 60], [480, 140], [540, 140]), D([320, 160], [320, 120], [460, 120], [460, 180], [540, 180]),
    D([620, 120], [800, 120], [800, 160]), D([700, 120], [700, 160]), D([620, 160], [640, 160], [640, 280], [800, 280], [800, 240]), D([700, 240], [700, 280])]),
  sim: NETZ, dauer: 0.2, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 561.0, tol: 0.01 }, { name: 'R1', groesse: 'Im', wert: 2.805, tol: 0.01 }],
});

// 80 Spannungsverdoppler nach Delon (Zweiweg, U = 12 V, U_F = 0,7 V, C1 = C2 = 470 µF, R = 10 kΩ)
// Jeder Kondensator lädt in einer Halbwelle auf Û − U_F = 16,97 − 0,7 = 16,27 V; in Reihe: 32,54 V
// I ≈ 32,54 V / 10 kΩ = 3,25 mA; jeder Kondensator verliert je Periode ΔU = I / (f · C) = 3,25 mA / (50 Hz · 470 µF) = 0,14 V
// U_m ≈ 2 · (16,27 − 0,14/2) = 32,40 V; I_m = 3,24 mA
beispiele.push({
  id: 'spannungsverdoppler_delon', titel: N('Spannungsverdoppler nach Delon (Zweiweg)', 'Doubleur de tension de Delon (double alternance)'),
  text: N('In der positiven Halbwelle lädt D1 den Kondensator C1, in der negativen lädt D2 den Kondensator C2. Beide liegen für die Last in Reihe, am Ausgang erscheint fast der doppelte Scheitelwert.',
    'Pendant l’alternance positive, D1 charge C1 ; pendant l’alternance négative, D2 charge C2. Pour la charge, les deux sont en série : la sortie fournit presque le double de la valeur de crête.'),
  frage: N('Welche Frequenz hat die Brummspannung am Ausgang?', 'Quelle est la fréquence de l’ondulation en sortie ?'),
  schaltung: S('Delon', [B('g1', 'UW', 300, 220, 'G1', { U: 12 }), B('d1', 'f7.D', 200, 100, 'D1', {}, 270), B('d2', 'f7.D', 200, 260, 'D2', {}, 270),
    B('c1', 'C', 400, 100, 'C1', { C: 470e-6, u0: 16.27 }, 90), B('c2', 'C', 400, 260, 'C2', { C: 470e-6, u0: 16.27 }, 90), B('r1', 'R', 520, 180, 'R1', { R: 10000 }, 90), M(520, 320)],
  [D([200, 60], [200, 40], [520, 40], [520, 140]), D([400, 40], [400, 60]), D([200, 140], [200, 220]), D([200, 180], [300, 180]), D([400, 140], [400, 220]),
    D([300, 260], [340, 260], [340, 180], [400, 180]), D([200, 300], [200, 320], [520, 320], [520, 220]), D([400, 300], [400, 320])]),
  sim: NETZ, dauer: 0.2, oszi: [{ name: 'R1', groesse: 'u' }, { name: 'C1', groesse: 'u' }, { name: 'C2', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 32.40, tol: 0.01 }, { name: 'R1', groesse: 'Im', wert: 3.240e-3, tol: 0.01 }],
});

// 81 Halbgesteuerte Brücke B2HZ: zwei Thyristoren (gemeinsame Katode am Pluspol), zwei Dioden; α = 90°, R = 100 Ω, ideale Ventile
// U_d = 0,45 · U · (1 + cos α) = 0,45 · 230 V · 1 = 103,5 V; I_d = 1,035 A; U_eff = U · √(1 − α/π + sin 2α/(2π)) = 230 V · √0,5 = 162,6 V
beispiele.push({
  id: 'b2_halbgesteuert', titel: N('Halbgesteuerte Brücke B2HZ', 'Pont mixte B2HZ (semi-commandé)'),
  text: N('V1 leitet die positive, V2 die negative Halbwelle, jeweils erst ab dem Zündwinkel α. Die Dioden V3 und V4 schließen den Kreis zum Netz. Mit α lässt sich die Gleichspannung von 207 V bis 0 V verstellen.',
    'V1 conduit l’alternance positive, V2 l’alternance négative, chacun seulement à partir de l’angle d’amorçage α. Les diodes V3 et V4 ferment le circuit vers le réseau. Avec α, la tension continue se règle de 207 V à 0 V.'),
  frage: N('Welche Gleichspannung ergibt sich bei α = 60°?', 'Quelle tension continue obtient-on pour α = 60° ?'),
  schaltung: S('B2HZ', [B('g1', 'UW', 0, 180, 'G1', { U: 230 }), B('v1', 'f7.TH', 200, 120, 'V1', { UF: 0 }, 270), B('v2', 'f7.TH', 360, 120, 'V2', { UF: 0 }, 270),
    B('v3', 'f7.D', 200, 240, 'V3', { UF: 0 }, 270), B('v4', 'f7.D', 360, 240, 'V4', { UF: 0 }, 270),
    B('g2', 'f7.Zuend', 280, 100, 'G2', { alpha: 90, breite: 20 }, 180), B('g3', 'f7.Zuend', 440, 100, 'G3', { alpha: 270, breite: 20 }, 180),
    B('r1', 'R', 560, 160, 'R1', { R: 100 }, 90), M(0, 360)],
  [D([0, 140], [0, 120], [120, 120], [120, 180], [200, 180]), D([200, 160], [200, 200]), D([360, 160], [360, 200]),
    D([0, 220], [0, 360], [480, 360], [480, 180], [360, 180]), D([200, 80], [200, 40], [560, 40], [560, 120]), D([360, 80], [360, 40]),
    D([200, 280], [200, 300], [560, 300], [560, 200]), D([360, 280], [360, 300]),
    D([220, 100], [240, 100], [240, 160], [280, 160], [280, 140]), D([280, 60], [280, 40]), D([380, 100], [400, 100], [400, 160], [440, 160], [440, 140]), D([440, 60], [440, 40])]),
  sim: NETZ, dauer: 0.06, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }],
  soll: [{ name: 'R1', groesse: 'Um', wert: 230 * Math.SQRT2 / Math.PI, tol: 0.015 },
    { name: 'R1', groesse: 'U', wert: 230 * Math.SQRT1_2, tol: 0.015 }, { name: 'R1', groesse: 'Im', wert: 230 * Math.SQRT2 / Math.PI / 100, tol: 0.015 }],
});

// 82 IGBT-Halbbrücke (Wechselrichter-Grundschaltung): U_d = 2 × 100 V mit geerdeter Mitte, R = 10 Ω, L = 50 mH, Gegentakt-Ansteuerung 50 Hz
// Die Last liegt abwechselnd an +100 V und −100 V: Rechteck, U_eff = 100 V, Mittelwert 0
// Strom eingeschwungen: I_0 = U/R · tanh(T/4τ) = 10 A · tanh(1) = 7,616 A mit τ = L/R = 5 ms
// 5 ms nach dem Umschalten auf +100 V: i = U/R − (U/R + I_0) · e^{−1} = 10 − 17,616 · 0,3679 = 3,519 A
beispiele.push({
  id: 'igbt_halbbruecke', titel: N('IGBT-Halbbrücke als Wechselrichter', 'Demi-pont à IGBT en onduleur'),
  text: N('T1 und T2 schalten im Gegentakt: die Last liegt abwechselnd am Plus- und am Minuspol der geteilten Gleichspannung. Nach jedem Umschalten führen zuerst die Freilaufdioden den Spulenstrom weiter, bis er seine Richtung umkehrt.',
    'T1 et T2 commutent en opposition : la charge est reliée alternativement au pôle plus et au pôle moins de la tension continue divisée. Après chaque commutation, les diodes de roue libre conduisent d’abord le courant de la bobine jusqu’à ce qu’il change de sens.'),
  frage: N('Was geschieht, wenn beide IGBTs gleichzeitig leiten?', 'Que se passe-t-il si les deux IGBT conduisent en même temps ?'),
  schaltung: S('IGBT-Halbbrücke', [B('g1', 'UQ', 0, 120, 'G1', { U: 100 }), B('g2', 'UQ', 0, 240, 'G2', { U: 100 }),
    B('t1', 'f7.IGBT', 200, 100, 'T1', { UCEsat: 0 }), B('t2', 'f7.IGBT', 200, 260, 'T2', { UCEsat: 0 }), B('d1', 'f7.D', 280, 100, 'D1', { UF: 0 }, 270), B('d2', 'f7.D', 280, 260, 'D2', { UF: 0 }, 270),
    B('g3', 'FG', 120, 140, 'G3', { form: 'rechteck', Us: 15, f: 50 }), B('g4', 'FG', 120, 300, 'G4', { form: 'rechteck', Us: 15, f: 50 }, 180),
    B('r1', 'R', 380, 180, 'R1', { R: 10 }), B('l1', 'L', 460, 240, 'L1', { L: 0.05 }, 90), B('p1', 'VM', 320, 240, 'P1', {}, 90), M(-40, 400)],
  [D([0, 80], [0, 40], [280, 40], [280, 60]), D([220, 40], [220, 60]), D([0, 160], [0, 200]), D([0, 280], [0, 360], [280, 360], [280, 300]), D([220, 300], [220, 360]), D([120, 340], [120, 360]),
    D([220, 140], [220, 220]), D([120, 180], [220, 180]), D([220, 180], [340, 180]), D([280, 140], [280, 180]), D([280, 220], [280, 180]), D([120, 100], [160, 100]), D([120, 260], [160, 260]),
    D([420, 180], [460, 180], [460, 200]), D([320, 180], [320, 200]), D([320, 280], [320, 400]), D([460, 280], [460, 400], [-40, 400], [-40, 180], [0, 180])]),
  sim: { modus: 'zeit', dt: 2e-5, fenster: 0.04 }, dauer: 0.085, oszi: [{ name: 'P1', groesse: 'u' }, { name: 'R1', groesse: 'i' }],
  soll: [{ name: 'P1', groesse: 'U', wert: 100, tol: 0.01 }, { name: 'R1', groesse: 'i', wert: 10 - 17.6159 * Math.exp(-1), tol: 0.02 }, { name: 'R1', groesse: 'Im', wert: 0, abs: 0.05 }],
});

// ------------------------------------------------------------ Operationsverstärker: Rechenschaltungen, aktive Filter 2. Ordnung, Regler, Generatoren, Versorgung
const SK_F0 = 1 / (2 * Math.PI * 1e4 * Math.sqrt(20e-9 * 10e-9));          // Sallen-Key mit R = 10 kΩ, C = 20 nF / 10 nF: 1125,4 Hz
const MFB = { R1: 50000, R2: 2668, R3: 100000, C: 10e-9 };
const MFB_F0 = Math.sqrt((MFB.R1 + MFB.R2) / (MFB.R1 * MFB.R2 * MFB.R3)) / (2 * Math.PI * MFB.C);   // ≈ 1000 Hz

// 83 Nichtinvertierender Summierer (U_1 = 2 V, U_2 = 4 V über R1 = R2 = 10 kΩ an den Pluseingang, R3 = R4 = 10 kΩ → V = 2)
// u_p = (U_1 + U_2) / 2 = 3 V (Mittelwert, beide Widerstände gleich); U_a = (1 + R3/R4) · u_p = 2 · 3 V = 6 V
// I_R1 = (U_1 − u_p) / R1 = (2 − 3) V / 10 kΩ = −0,1 mA (Strom fließt von G2 über R2 und R1 nach G1)
beispiele.push({
  id: 'opv_summierer_nichtinv', titel: N('Nichtinvertierender Summierer', 'Sommateur non inverseur'),
  text: N('R1 und R2 bilden am Pluseingang den Mittelwert der beiden Spannungen, der nichtinvertierende Verstärker mit V = 1 + R3/R4 = 2 macht daraus die Summe – ohne Vorzeichenumkehr.',
    'R1 et R2 forment sur l’entrée plus la moyenne des deux tensions ; l’amplificateur non inverseur de gain V = 1 + R3/R4 = 2 en fait la somme, sans inversion de signe.'),
  frage: N('Wie musst du R3 wählen, wenn du drei Eingänge addieren willst?', 'Comment choisir R3 pour additionner trois entrées ?'),
  schaltung: S('Nichtinvertierender Summierer', [B('g1', 'UQ', 0, 240, 'G1', { U: 2 }), B('r1', 'R', 120, 160, 'R1', { R: 10000 }), B('g2', 'UQ', 60, 280, 'G2', { U: 4 }),
    B('r2', 'R', 120, 220, 'R2', { R: 10000 }), B('n1', 'f7.OPV', 260, 140, 'N1'), B('r3', 'R', 260, 60, 'R3', { R: 10000 }), B('r4', 'R', 120, 60, 'R4', { R: 10000 }),
    B('rl', 'R', 400, 180, 'R9', { R: 10000 }, 90), M(60, 80), M(0, 320)],
  [D([0, 200], [0, 160], [80, 160]), D([60, 240], [60, 220], [80, 220]), D([160, 160], [220, 160]), D([160, 220], [180, 220], [180, 160]),
    D([220, 120], [200, 120], [200, 60], [220, 60]), D([160, 60], [200, 60]), D([80, 60], [60, 60], [60, 80]), D([300, 60], [320, 60], [320, 140]), D([300, 140], [400, 140]),
    D([0, 280], [0, 320], [400, 320], [400, 220])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: 6 }, { name: 'R1', groesse: 'i', wert: -1e-4 }],
});

// 84 Instrumentenverstärker aus drei OPV (U_1 = 1,0 V, U_2 = 1,1 V, R1 = R2 = 10 kΩ, R_G = 2 kΩ, Subtrahierer R3 … R6 = 10 kΩ)
// Eingangsstufe: Strom durch R_G: I = (U_1 − U_2) / R_G = −0,1 V / 2 kΩ = −50 µA (von oben nach unten gezählt)
// u_a1 = U_1 + R1 · I = 1,0 − 0,5 = 0,5 V; u_a2 = U_2 − R2 · I = 1,1 + 0,5 = 1,6 V → Differenz verstärkt um 1 + 2 · R1/R_G = 11, Gleichtakt um 1
// Subtrahierer: U_a = R5/R3 · (u_a2 − u_a1) = 1,1 V = 11 · (U_2 − U_1)
beispiele.push({
  id: 'instrumentenverstaerker', titel: N('Instrumentenverstärker', 'Amplificateur d’instrumentation'),
  text: N('N1 und N2 verstärken nur die Differenz der Eingangsspannungen (Faktor 1 + 2 · R1/R_G = 11), die gemeinsame Spannung von 1 V geht unverstärkt durch. N3 bildet daraus die Differenz: am Ausgang stehen 11 · 0,1 V = 1,1 V. Beide Eingänge sind hochohmig.',
    'N1 et N2 n’amplifient que la différence des tensions d’entrée (facteur 1 + 2 · R1/R_G = 11) ; la tension commune de 1 V passe sans gain. N3 en forme la différence : la sortie vaut 11 · 0,1 V = 1,1 V. Les deux entrées sont à haute impédance.'),
  frage: N('Welchen Wert muss R_G haben, damit die Verstärkung 101 beträgt?', 'Quelle valeur doit avoir R_G pour un gain de 101 ?'),
  schaltung: S('Instrumentenverstärker', [B('n1', 'f7.OPV', 260, 100, 'N1'), B('n2', 'f7.OPV', 260, 300, 'N2'), B('n3', 'f7.OPV', 540, 200, 'N3'),
    B('g1', 'UQ', 180, 190, 'G1', { U: 1.0 }), B('g2', 'UQ', 100, 360, 'G2', { U: 1.1 }), B('rg', 'R', 120, 180, 'R7', { R: 2000 }, 90),
    B('r1', 'R', 260, 40, 'R1', { R: 10000 }), B('r2', 'R', 260, 240, 'R2', { R: 10000 }), B('r3', 'R', 420, 180, 'R3', { R: 10000 }), B('r4', 'R', 420, 220, 'R4', { R: 10000 }),
    B('r5', 'R', 540, 120, 'R5', { R: 10000 }), B('r6', 'R', 480, 300, 'R6', { R: 10000 }, 90), B('rl', 'R', 680, 260, 'R9', { R: 10000 }, 90), M(180, 240), M(100, 400)],
  [D([220, 80], [120, 80], [120, 140]), D([120, 220], [120, 280], [220, 280]), D([220, 120], [180, 120], [180, 150]), D([180, 230], [180, 240]),
    D([200, 80], [200, 40], [220, 40]), D([300, 40], [320, 40], [320, 100]), D([200, 280], [200, 240], [220, 240]), D([300, 240], [320, 240], [320, 300]),
    D([100, 320], [220, 320]), D([300, 100], [360, 100], [360, 180], [380, 180]), D([300, 300], [360, 300], [360, 220], [380, 220]),
    D([460, 180], [500, 180]), D([460, 220], [500, 220]), D([480, 220], [480, 260]), D([480, 180], [480, 120], [500, 120]), D([580, 120], [600, 120], [600, 200]),
    D([580, 200], [680, 200], [680, 220]), D([100, 400], [680, 400], [680, 300]), D([480, 340], [480, 400])]),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'N3', groesse: 'u' }],
  soll: [{ name: 'N3', groesse: 'u', wert: 1.1 }, { name: 'N1', groesse: 'u', wert: 0.5 }, { name: 'N2', groesse: 'u', wert: 1.6 }, { name: 'R7', groesse: 'i', wert: -5e-5 }],
});

// 85 Spitzenwertgleichrichter mit OPV (Sinus Û = 2 V, 50 Hz, C1 = 1 µF, R_L = 1 MΩ, τ = R_L · C1 = 1 s)
// Der OPV gleicht die Schleusenspannung der Diode aus: C1 lädt exakt auf Û = 2 V. Zwischen den Spitzen entlädt R_L den Kondensator:
// Abfall je Periode ΔU = Û · (1 − e^{−T/τ}) = 2 V · (1 − e^{−0,02}) = 0,040 V → U_m ≈ Û − ΔU/2 = 1,980 V
beispiele.push({
  id: 'spitzenwertgleichrichter', titel: N('Spitzenwertgleichrichter mit OPV', 'Détecteur de crête à AOP'),
  text: N('Solange die Eingangsspannung über der Kondensatorspannung liegt, lädt der OPV über D1 den Kondensator nach – exakt bis zum Scheitelwert, ohne Verlust durch die Schleusenspannung. Danach sperrt D1 und C1 hält den Wert, nur R_L entlädt ihn langsam.',
    'Tant que la tension d’entrée dépasse celle du condensateur, l’AOP recharge C1 par D1, exactement jusqu’à la valeur de crête, sans perte due à la tension de seuil. Ensuite D1 se bloque et C1 garde la valeur ; seule R_L le décharge lentement.'),
  frage: N('Was ändert sich, wenn du R_L auf 100 kΩ verkleinerst?', 'Que change une réduction de R_L à 100 kΩ ?'),
  schaltung: S('Spitzenwertgleichrichter', [B('g1', 'FG', 100, 200, 'G1', { form: 'sin', Us: 2, f: 50 }), B('n1', 'f7.OPV', 260, 140, 'N1'), B('d1', 'f7.D', 360, 140, 'D1'),
    B('c1', 'C', 440, 200, 'C1', { C: 1e-6, u0: 1.98 }, 90), B('rl', 'R', 520, 200, 'R9', { R: 1e6 }, 90), M(100, 320)],
  [D([100, 160], [220, 160]), D([300, 140], [320, 140]), D([400, 140], [520, 140], [520, 160]), D([440, 140], [440, 160]), D([220, 120], [200, 120], [200, 60], [420, 60], [420, 140]),
    D([100, 240], [100, 320], [520, 320], [520, 240]), D([440, 240], [440, 320])]),
  sim: { modus: 'zeit', dt: 2e-5, fenster: 0.04 }, dauer: 0.1, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
  soll: [{ name: 'C1', groesse: 'Um', wert: 2 - 2 * (1 - Math.exp(-0.02)) / 2, tol: 0.004 }],
});

// 86 Konstantstromquelle mit OPV (Last im Rückführzweig): U = 1 V, R1 = 1 kΩ, Last R2 = 4,7 kΩ
// Virtuelle Masse am Minuseingang: I = U / R1 = 1 mA, unabhängig von der Last; U_a = −R2 · I = −4,7 V
// Grenze: der Strom bleibt konstant, solange R2 · I < U_B, also bis R2 = 15 kΩ
beispiele.push({
  id: 'opv_konstantstrom', titel: N('Konstantstromquelle mit OPV', 'Source de courant constant à AOP'),
  text: N('Die Last R2 liegt im Rückführzweig. Weil der Minuseingang auf 0 V gehalten wird, fließt durch R1 und damit durch die Last immer I = U / R1 = 1 mA – gleich, wie groß R2 ist. Ändere R2 und beobachte den Strom.',
    'La charge R2 est placée dans la boucle de contre-réaction. Comme l’entrée moins est maintenue à 0 V, le courant dans R1, donc dans la charge, vaut toujours I = U / R1 = 1 mA, quelle que soit R2. Modifie R2 et observe le courant.'),
  frage: N('Bis zu welchem Lastwiderstand bleibt der Strom konstant?', 'Jusqu’à quelle résistance de charge le courant reste-t-il constant ?'),
  schaltung: opvInv('Konstantstromquelle', { teile: [B('g1', 'UQ', 0, 180, 'G1', { U: 1 }), B('r1', 'R', 140, 120, 'R1', { R: 1000 })],
    draehte: [D([0, 140], [0, 120], [100, 120]), D([180, 120], [220, 120]), D([0, 220], [0, 320])] },
  rZweig([B('r2', 'R', 260, 60, 'R2', { R: 4700 })], [60])),
  sim: GLEICH, dauer: 0.01, oszi: [{ name: 'R2', groesse: 'i' }, { name: 'N1', groesse: 'u' }],
  soll: [{ name: 'R2', groesse: 'i', wert: 1e-3 }, { name: 'N1', groesse: 'u', wert: -4.7 }],
});

// 87 Sallen-Key-Tiefpass 2. Ordnung (Butterworth, V = 1): R1 = R2 = 10 kΩ, C1 = 20 nF (zum Ausgang), C2 = 10 nF (gegen Masse)
// f_0 = 1 / (2π · R · √(C1 · C2)) = 1 / (2π · 10 kΩ · 14,14 nF) = 1125 Hz; Güte Q = √(C1 · C2) / (2 · C2) = 0,707 (Butterworth)
// Bei f = f_0 ist |H| = Q = 0,707 → Û_a = 0,707 V, U_a,eff = 0,5 V; oberhalb fällt |H| mit 40 dB je Dekade
beispiele.push({
  id: 'sallen_key_tiefpass', titel: N('Sallen-Key-Tiefpass 2. Ordnung', 'Filtre passe-bas de Sallen-Key du 2e ordre'),
  text: N('Zwei RC-Glieder hintereinander, der Spannungsfolger koppelt über C1 zurück. So entsteht ein Tiefpass 2. Ordnung mit flachem Durchlassbereich (Butterworth): bei f_0 = 1125 Hz liegt die Verstärkung bei 0,707, darüber fällt sie doppelt so steil wie beim RC-Glied.',
    'Deux cellules RC en cascade, le suiveur réinjecte par C1. On obtient un passe-bas du 2e ordre à bande passante plate (Butterworth) : à f_0 = 1125 Hz le gain vaut 0,707, au-delà il chute deux fois plus vite qu’avec une cellule RC.'),
  frage: N('Welche Verstärkung erwartest du bei 11,25 kHz?', 'Quel gain attends-tu à 11,25 kHz ?'),
  schaltung: S('Sallen-Key-Tiefpass', [B('g1', 'FG', 0, 240, 'G1', { form: 'sin', Us: 1, f: SK_F0 }), B('r1', 'R', 100, 180, 'R1', { R: 10000 }), B('r2', 'R', 220, 180, 'R2', { R: 10000 }),
    B('c1', 'C', 160, 100, 'C1', { C: 20e-9 }, 90), B('c2', 'C', 280, 240, 'C2', { C: 10e-9 }, 90), B('n1', 'f7.OPV', 360, 160, 'N1'), B('rl', 'R', 500, 200, 'R9', { R: 10000 }, 90), M(0, 320)],
  [D([0, 200], [0, 180], [60, 180]), D([140, 180], [180, 180]), D([160, 180], [160, 140]), D([260, 180], [320, 180]), D([280, 180], [280, 200]),
    D([160, 60], [420, 60], [420, 160]), D([320, 140], [300, 140], [300, 100], [420, 100]), D([400, 160], [500, 160]), D([0, 280], [0, 320], [500, 320], [500, 240]), D([280, 280], [280, 320])]),
  sim: { modus: 'zeit', dt: 1e-6, fenster: 2 / SK_F0 }, dauer: 0.012, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000, f0: SK_F0 },
  soll: [{ name: 'N1', groesse: 'U', wert: 0.5, tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.01 }],
});

// 88 Sallen-Key-Hochpass 2. Ordnung (Butterworth, V = 1): C1 = C2 = 10 nF, R1 = 10 kΩ (zum Ausgang), R2 = 20 kΩ (gegen Masse)
// f_0 = 1 / (2π · C · √(R1 · R2)) = 1 / (2π · 10 nF · 14,14 kΩ) = 1125 Hz; Q = √(R1 · R2) / (2 · R1) = 0,707
// Bei f = f_0: |H| = Q = 0,707 → U_a,eff = 0,5 V
beispiele.push({
  id: 'sallen_key_hochpass', titel: N('Sallen-Key-Hochpass 2. Ordnung', 'Filtre passe-haut de Sallen-Key du 2e ordre'),
  text: N('Wie beim Sallen-Key-Tiefpass, nur sind Widerstände und Kondensatoren vertauscht. Tiefe Frequenzen werden mit 40 dB je Dekade gedämpft, bei f_0 = 1125 Hz beträgt die Verstärkung 0,707.',
    'Comme pour le passe-bas de Sallen-Key, mais résistances et condensateurs sont permutés. Les basses fréquences sont atténuées de 40 dB par décade ; à f_0 = 1125 Hz le gain vaut 0,707.'),
  frage: N('Warum muss R2 doppelt so groß wie R1 sein?', 'Pourquoi R2 doit-elle valoir le double de R1 ?'),
  schaltung: S('Sallen-Key-Hochpass', [B('g1', 'FG', 0, 240, 'G1', { form: 'sin', Us: 1, f: SK_F0 }), B('c1', 'C', 100, 180, 'C1', { C: 10e-9 }), B('c2', 'C', 220, 180, 'C2', { C: 10e-9 }),
    B('r1', 'R', 160, 100, 'R1', { R: 10000 }, 90), B('r2', 'R', 280, 240, 'R2', { R: 20000 }, 90), B('n1', 'f7.OPV', 360, 160, 'N1'), B('rl', 'R', 500, 200, 'R9', { R: 10000 }, 90), M(0, 320)],
  [D([0, 200], [0, 180], [60, 180]), D([140, 180], [180, 180]), D([160, 180], [160, 140]), D([260, 180], [320, 180]), D([280, 180], [280, 200]),
    D([160, 60], [420, 60], [420, 160]), D([320, 140], [300, 140], [300, 100], [420, 100]), D([400, 160], [500, 160]), D([0, 280], [0, 320], [500, 320], [500, 240]), D([280, 280], [280, 320])]),
  sim: { modus: 'zeit', dt: 1e-6, fenster: 2 / SK_F0 }, dauer: 0.012, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000, f0: SK_F0 },
  soll: [{ name: 'N1', groesse: 'U', wert: 0.5, tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.01 }],
});

// 89 Aktiver Bandpass 1. Ordnung (Hochpass am Eingang, Tiefpass in der Rückführung): R1 = R2 = 10 kΩ, C1 = 100 nF, C2 = 1 nF
// f_u = 1 / (2π · R1 · C1) = 159,2 Hz; f_o = 1 / (2π · R2 · C2) = 15,92 kHz; Mittenfrequenz √(f_u · f_o) = 1592 Hz
// |H| = (R2/R1) · (f/f_u) / √(1 + (f/f_u)²) · 1 / √(1 + (f/f_o)²) = 10/√101 · 1/√1,01 = 0,9901 → U_a,eff = 0,9901 · 0,7071 V = 0,7001 V
beispiele.push({
  id: 'opv_bandpass', titel: N('Aktiver Bandpass 1. Ordnung', 'Filtre passe-bande actif du 1er ordre'),
  text: N('C1 vor R1 sperrt tiefe Frequenzen (f_u = 159 Hz), C2 parallel zu R2 dämpft hohe (f_o = 15,9 kHz). Dazwischen verstärkt die Schaltung mit V = −R2/R1 = −1.',
    'C1 placé avant R1 bloque les basses fréquences (f_u = 159 Hz), C2 en parallèle sur R2 atténue les hautes (f_o = 15,9 kHz). Entre les deux, le montage amplifie avec V = −R2/R1 = −1.'),
  frage: N('Wie verschiebst du die obere Grenzfrequenz auf 3,4 kHz (Telefonband)?', 'Comment placer la fréquence de coupure haute à 3,4 kHz (bande téléphonique) ?'),
  schaltung: opvInv('Aktiver Bandpass', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 1591.5 }), B('c1', 'C', 80, 120, 'C1', { C: 100e-9 }), B('r1', 'R', 160, 120, 'R1', { R: 10000 })],
    draehte: [D([0, 120], [40, 120]), D([200, 120], [220, 120]), D([0, 200], [0, 320])] },
  rZweig([B('c2', 'C', 260, 0, 'C2', { C: 1e-9 }), B('r2', 'R', 260, 60, 'R2', { R: 10000 })], [0, 60])),
  sim: { modus: 'zeit', dt: 1e-6, fenster: 2 / 1591.5 }, dauer: 0.016, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 1, fmax: 1e6, fu: 159.15, fo: 15915 },
  soll: [{ name: 'N1', groesse: 'U', wert: Math.SQRT1_2 * 10 / Math.sqrt(101) / Math.sqrt(1.01), tol: 0.01 }],
});

// 90 Bandpass 2. Ordnung mit Mehrfachgegenkopplung: R1 = 50 kΩ, R2 = 2,668 kΩ (gegen Masse), R3 = 100 kΩ (Rückführung), C1 = C2 = 10 nF
// f_0 = 1 / (2π · C) · √((R1 + R2) / (R1 · R2 · R3)) = 1000 Hz; Verstärkung bei f_0: A_0 = −R3 / (2 · R1) = −1
// Güte Q = π · f_0 · R3 · C = 3,14; Bandbreite B = f_0 / Q = 318 Hz → bei f_0: U_a,eff = 0,7071 V
beispiele.push({
  id: 'opv_bandpass_mfb', titel: N('Bandpass 2. Ordnung (Mehrfachgegenkopplung)', 'Filtre passe-bande du 2e ordre (contre-réaction multiple)'),
  text: N('Zwei Kondensatoren und drei Widerstände um einen OPV ergeben einen schmalen Bandpass: nur Frequenzen um f_0 = 1 kHz kommen mit voller Amplitude durch, die Bandbreite beträgt etwa 320 Hz.',
    'Deux condensateurs et trois résistances autour d’un AOP forment un passe-bande étroit : seules les fréquences autour de f_0 = 1 kHz passent avec toute leur amplitude ; la bande passante vaut environ 320 Hz.'),
  frage: N('Wie ändert sich die Güte, wenn du R3 verdoppelst?', 'Comment varie le facteur de qualité si tu doubles R3 ?'),
  schaltung: opvInv('Bandpass MFB', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: MFB_F0 }), B('r1', 'R', 60, 120, 'R1', { R: MFB.R1 }),
    B('c1', 'C', 160, 120, 'C1', { C: MFB.C }), B('r2', 'R', 120, 200, 'R2', { R: MFB.R2 }, 90), B('c2', 'C', 260, 0, 'C2', { C: MFB.C })],
    draehte: [D([0, 120], [20, 120]), D([100, 120], [120, 120]), D([120, 120], [120, 160]), D([120, 240], [120, 320]), D([200, 120], [220, 120]),
      D([120, 120], [120, 0], [220, 0]), D([300, 0], [340, 0], [340, 140]), D([0, 200], [0, 320])] },
  rZweig([B('r3', 'R', 260, 60, 'R3', { R: MFB.R3 })], [60])),
  sim: { modus: 'zeit', dt: 1e-6, fenster: 2 / MFB_F0 }, dauer: 0.03, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 10, fmax: 100000, f0: MFB_F0 },
  soll: [{ name: 'N1', groesse: 'U', wert: Math.SQRT1_2, tol: 0.01 }],
});

// 91 PI-Regler mit OPV: R1 = 10 kΩ, Rückführung R2 = 10 kΩ in Reihe mit C1 = 1 µF; Sprung der Regelabweichung e = 1 V bei t = 0
// u_a(t) = −(R2/R1 · e + e · t / (R1 · C1)) = −(1 V + 100 V/s · t): Sprung auf −1 V (P-Anteil K_P = 1), dann Rampe (T_N = R2 · C1 = 10 ms)
// t = 50 ms: u_a = −(1 + 5) V = −6 V; U_C1 = I · t / C1 = 0,1 mA · 50 ms / 1 µF = 5 V
beispiele.push({
  id: 'opv_pi_regler', titel: N('PI-Regler mit OPV', 'Régulateur PI à AOP'),
  text: N('R2 sorgt für den Proportionalanteil (Sprung um K_P · e), C1 integriert die Regelabweichung auf: solange e ansteht, läuft der Ausgang rampenförmig weiter. Nachstellzeit T_N = R2 · C1 = 10 ms.',
    'R2 fournit la part proportionnelle (saut de K_P · e), C1 intègre l’écart de réglage : tant que e subsiste, la sortie continue en rampe. Temps d’intégration T_N = R2 · C1 = 10 ms.'),
  frage: N('Nach welcher Zeit erreicht der Ausgang die Begrenzung bei −15 V?', 'Après combien de temps la sortie atteint-elle la limite de −15 V ?'),
  schaltung: opvInv('PI-Regler', { teile: [B('g1', 'UQ', 0, 180, 'G1', { U: 1 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }), B('r2', 'R', 240, 60, 'R2', { R: 10000 }), B('c1', 'C', 340, 60, 'C1', { C: 1e-6 })],
    draehte: [D([0, 140], [0, 120], [100, 120]), D([180, 120], [220, 120]), D([0, 220], [0, 320]), D([200, 120], [200, 60]), D([280, 60], [300, 60]), D([380, 60], [400, 60], [400, 140])] },
  { teile: [], draehte: [] }),
  sim: { modus: 'zeit', dt: 1e-4, fenster: 0.05 }, dauer: 0.05, oszi: [{ name: 'N1', groesse: 'u' }, { name: 'C1', groesse: 'u' }],
  soll: [{ name: 'N1', groesse: 'u', wert: -6, tol: 0.01 }, { name: 'C1', groesse: 'u', wert: 5, tol: 0.01 }],
});

// 92 PD-Regler mit OPV: Eingang R1 = 10 kΩ parallel C1 = 1 µF, Rückführung R2 = 10 kΩ; Sinus Û = 1 V bei f = 15,92 Hz
// H = −R2 · (1/R1 + jω · C1) = −K_P · (1 + jω · T_V) mit K_P = 1, T_V = R1 · C1 = 10 ms; bei ω = 1/T_V (f = 15,92 Hz): |H| = √2
// U_a,eff = √2 · 0,7071 V = 1,000 V; der Ausgang eilt dem (invertierten) Eingang um 45° vor
beispiele.push({
  id: 'opv_pd_regler', titel: N('PD-Regler mit OPV', 'Régulateur PD à AOP'),
  text: N('C1 parallel zu R1 lässt schnelle Änderungen stärker durch: zum Proportionalanteil K_P = R2/R1 kommt ein Anteil, der mit der Änderungsgeschwindigkeit wächst (Vorhaltzeit T_V = R1 · C1 = 10 ms). Bei f = 1/(2π · T_V) sind beide Anteile gleich groß.',
    'C1 en parallèle sur R1 laisse mieux passer les variations rapides : à la part proportionnelle K_P = R2/R1 s’ajoute une part qui croît avec la vitesse de variation (temps de dérivation T_V = R1 · C1 = 10 ms). À f = 1/(2π · T_V), les deux parts sont égales.'),
  frage: N('Wie groß ist die Verstärkung bei 159 Hz?', 'Quel est le gain à 159 Hz ?'),
  schaltung: opvInv('PD-Regler', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 15.915 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }), B('c1', 'C', 140, 60, 'C1', { C: 1e-6 })],
    draehte: [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([100, 120], [100, 60]), D([180, 60], [180, 120]), D([0, 200], [0, 320])] },
  rZweig([B('r2', 'R', 260, 0, 'R2', { R: 10000 })], [0])),
  sim: { modus: 'zeit', dt: 5e-5, fenster: 2 / 15.915 }, dauer: 0.2, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 0.1, fmax: 10000, fg: 15.915 },
  soll: [{ name: 'N1', groesse: 'U', wert: 1, tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.01 }],
});

// 93 PID-Regler mit OPV: Eingang R1 = 10 kΩ ∥ C1 = 1 µF, Rückführung R2 = 10 kΩ in Reihe mit C2 = 10 µF; Sinus Û = 1 V
// H = −(R2 + 1/(jω · C2)) · (1/R1 + jω · C1) = −[(R2/R1 + C1/C2) + jω · R2 · C1 + 1/(jω · R1 · C2)]
// K_P = 1 + 0,1 = 1,1; D-Anteil ω · 10 ms, I-Anteil 1/(ω · 0,1 s); beide heben sich bei ω = 1/√(10 ms · 0,1 s) = 31,62 s⁻¹ (f = 5,033 Hz) auf: |H| = 1,1
// U_a,eff = 1,1 · 0,7071 V = 0,7778 V. C2 startet mit −0,316 V, damit das Integral ohne Gleichanteil anläuft (u_C2 = −Û/(ω · R1 · C2) beim Nulldurchgang).
beispiele.push({
  id: 'opv_pid_regler', titel: N('PID-Regler mit OPV', 'Régulateur PID à AOP'),
  text: N('Die Schaltung vereint alle drei Anteile: R2/R1 wirkt proportional, C1 am Eingang differenzierend, C2 in der Rückführung integrierend. Bei f = 5 Hz heben sich D- und I-Anteil gerade auf, es bleibt die Verstärkung K_P = 1,1.',
    'Le montage réunit les trois actions : R2/R1 agit de façon proportionnelle, C1 à l’entrée en dérivée, C2 dans la contre-réaction en intégrale. À f = 5 Hz, les actions D et I se compensent exactement ; il reste le gain K_P = 1,1.'),
  frage: N('Welcher Anteil überwiegt bei 0,5 Hz, welcher bei 50 Hz?', 'Quelle action domine à 0,5 Hz, laquelle à 50 Hz ?'),
  schaltung: opvInv('PID-Regler', { teile: [B('g1', 'FG', 0, 160, 'G1', { form: 'sin', Us: 1, f: 5.0329 }), B('r1', 'R', 140, 120, 'R1', { R: 10000 }), B('c1', 'C', 140, 60, 'C1', { C: 1e-6 }),
    B('r2', 'R', 240, 0, 'R2', { R: 10000 }), B('c2', 'C', 340, 0, 'C2', { C: 10e-6, u0: -1 / (1e-5 * 2 * Math.PI * 5.0329 * 1e4) })],
    draehte: [D([0, 120], [100, 120]), D([180, 120], [220, 120]), D([100, 120], [100, 60]), D([180, 60], [180, 120]), D([0, 200], [0, 320]),
      D([200, 120], [200, 0]), D([280, 0], [300, 0]), D([380, 0], [400, 0], [400, 140])] },
  { teile: [], draehte: [] }),
  sim: { modus: 'zeit', dt: 1e-4, fenster: 2 / 5.0329 }, dauer: 0.6, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
  bode: { quelle: 'G1', aus: { name: 'N1', groesse: 'u' }, fmin: 0.01, fmax: 1000, f0: 5.0329 },
  soll: [{ name: 'N1', groesse: 'U', wert: 1.1 * Math.SQRT1_2, tol: 0.01 }, { name: 'N1', groesse: 'Um', wert: 0, abs: 0.02 }],
});

// 94 Dreieck-Rechteck-Generator: N1 nichtinvertierender Schmitt-Trigger (R1 = 10 kΩ, R2 = 20 kΩ), N2 Integrierer (R3 = 10 kΩ, C1 = 100 nF)
// Schaltschwellen für den Dreieckausgang: ±U_B · R1/R2 = ±7,5 V; Steigung U_B / (R3 · C1) = 15 V / 1 ms
// Periodendauer T = 4 · R3 · C1 · R1/R2 = 4 · 1 ms · 0,5 = 2 ms (f = 500 Hz); Dreieck Û = 7,5 V → U_eff = 7,5 V / √3 = 4,330 V; Rechteck U_eff = 15 V
beispiele.push({
  id: 'dreieckgenerator', titel: N('Dreieck-Rechteck-Generator (Funktionsgenerator)', 'Générateur triangle-rectangle (générateur de fonctions)'),
  text: N('Der Integrierer N2 macht aus dem Rechteck des Schmitt-Triggers N1 eine Rampe. Erreicht die Rampe ±7,5 V, kippt N1 und die Rampe läuft zurück: N1 liefert ein Rechteck, N2 ein Dreieck mit 500 Hz.',
    'L’intégrateur N2 transforme le rectangle du trigger de Schmitt N1 en rampe. Quand la rampe atteint ±7,5 V, N1 bascule et la rampe repart en sens inverse : N1 fournit un rectangle, N2 un triangle à 500 Hz.'),
  frage: N('Wie änderst du die Frequenz, ohne die Dreieckamplitude zu verändern?', 'Comment modifier la fréquence sans changer l’amplitude du triangle ?'),
  schaltung: S('Dreieckgenerator', [B('n1', 'f7.OPV', 260, 140, 'N1'), B('r1', 'R', 160, 200, 'R1', { R: 10000 }), B('r2', 'R', 260, 240, 'R2', { R: 20000 }),
    B('n2', 'f7.OPV', 520, 140, 'N2'), B('r3', 'R', 400, 120, 'R3', { R: 10000 }), B('c1', 'C', 520, 60, 'C1', { C: 100e-9, u0: 1 }), M(140, 120), M(460, 200)],
  [D([220, 120], [140, 120]), D([200, 200], [200, 160], [220, 160]), D([200, 200], [200, 240], [220, 240]), D([300, 240], [320, 240], [320, 140]),
    D([300, 140], [340, 140], [340, 120], [360, 120]), D([440, 120], [480, 120]), D([460, 120], [460, 60], [480, 60]), D([560, 60], [580, 60], [580, 140]),
    D([480, 160], [460, 160], [460, 200]), D([560, 140], [600, 140], [600, 320], [100, 320], [100, 200], [120, 200])]),
  sim: { modus: 'zeit', dt: 2e-6, fenster: 4e-3 }, dauer: 0.02, oszi: [{ name: 'N1', groesse: 'u' }, { name: 'N2', groesse: 'u' }],
  soll: [{ name: 'N2', groesse: 'U', wert: 7.5 / Math.sqrt(3), tol: 0.01 }, { name: 'N1', groesse: 'U', wert: 15, tol: 0.01 }, { name: 'N2', groesse: 'Um', wert: 0, abs: 0.1 }],
});

// 95 Übersteuerung an der symmetrischen Versorgung: invertierender Verstärker V = −R2/R1 = −10 an ±12 V (Aussteuerreserve ΔU = 1 V → Grenzen ±11 V)
// Eingang Sinus Û = 2 V: ungestört wären Û_a = 20 V; der Ausgang klippt bei ±11 V ab dem Winkel θ = arcsin(11/20) = 33,4°
// U_eff² = (2/π) · [400 V² · (θ/2 − sin 2θ / 4) + 121 V² · (π/2 − θ)] = 91,80 V² → U_eff = 9,581 V (ohne Begrenzung 14,14 V)
// t = 65 ms (Scheitel des Eingangs): u_a = −11 V
{
  const th = Math.asin(11 / 20), Ueff = Math.sqrt((2 / Math.PI) * (400 * (th / 2 - Math.sin(2 * th) / 4) + 121 * (Math.PI / 2 - th)));
  beispiele.push({
    id: 'opv_uebersteuerung', titel: N('Übersteuerung: der Ausgang klippt an der Versorgung', 'Saturation : la sortie est écrêtée par l’alimentation'),
    text: N('Der OPV kann am Ausgang nicht mehr liefern, als seine Versorgung hergibt. Mit V = −10 bräuchte ein Eingang von 2 V eine Ausgangsamplitude von 20 V, die Versorgung ±12 V lässt aber nur ±11 V zu: die Kuppen werden abgeschnitten. Stelle G2 auf ±15 V und vergleiche.',
      'L’AOP ne peut fournir en sortie plus que ce que permet son alimentation. Avec V = −10, une entrée de 2 V exigerait une amplitude de sortie de 20 V, mais l’alimentation ±12 V n’autorise que ±11 V : les crêtes sont écrêtées. Règle G2 sur ±15 V et compare.'),
    frage: N('Bis zu welcher Eingangsamplitude bleibt der Ausgang unverzerrt?', 'Jusqu’à quelle amplitude d’entrée la sortie reste-t-elle sans distorsion ?'),
    schaltung: S('Übersteuerung', [B('g1', 'FG', 0, 200, 'G1', { form: 'sin', Us: 2, f: 50 }), B('r1', 'R', 140, 140, 'R1', { R: 10000 }), B('r2', 'R', 260, 60, 'R2', { R: 100000 }),
      B('n1', 'f7.OPVV', 260, 160, 'N1', { dU: 1 }), B('g2', 'f7.Netzteil2', 480, 160, 'G2', { UB: 12 }), M(0, 260), M(200, 200), M(540, 180)],
    [D([0, 160], [0, 140], [100, 140]), D([180, 140], [220, 140]), D([200, 140], [200, 60], [220, 60]), D([300, 60], [340, 60], [340, 160]), D([300, 160], [340, 160]),
      D([220, 180], [200, 180], [200, 200]), D([0, 240], [0, 260]), D([260, 120], [260, 100], [480, 100]), D([260, 200], [260, 240], [480, 240], [480, 220]),
      D([520, 160], [540, 160], [540, 180])]),
    sim: SIN50, dauer: 0.065, oszi: [{ name: 'G1', groesse: 'u' }, { name: 'N1', groesse: 'u' }],
    soll: [{ name: 'N1', groesse: 'u', wert: -11, tol: 0.005 }, { name: 'N1', groesse: 'U', wert: Ueff, tol: 0.01 }],
  });
}

// ============================================================ Bibliotheksfelder: Thema, Stufe (1 Grundlagen, 2 Aufbau, 3 Vertiefung), Stichworte, Steckbrief
// Reihenfolge dieser Liste = Reihenfolge in der Bibliothek (nach Thema, vom Einfachen zum Schweren).
const THEMA = {
  dioden: N('Dioden', 'Diodes'), gleichrichter: N('Gleichrichter und Netzteile', 'Redresseurs et alimentations'),
  schalter: N('Transistor als Schalter', 'Transistor en commutation'), verstaerker: N('Transistor-Grundschaltungen', 'Montages de base à transistor'),
  leistung: N('Leistungselektronik', 'Électronique de puissance'), thyristor: N('Thyristor und Phasenanschnitt', 'Thyristor et commande de phase'),
  opv: N('Operationsverstärker', 'Amplificateurs opérationnels'),
};
const BIB = [
  ['diode_arbeitspunkt', 'dioden', 1, 'f7.diode', ['Diode', 'Durchlassrichtung', 'Sperrrichtung', 'Vorwiderstand', 'Schleusenspannung']],
  ['diode_kennlinie', 'dioden', 1, 'f7.diode', ['Kennlinie', 'Diodenkennlinie', 'Potentiometer', 'Messreihe', 'U-I-Kennlinie']],
  ['led_vorwiderstand', 'dioden', 1, 'f7.led', ['LED', 'Leuchtdiode', 'Vorwiderstand berechnen', 'Farbe']],
  ['led_reihe_parallel', 'dioden', 1, 'f7.led', ['LED', 'Reihenschaltung', 'Parallelschaltung', 'Vorwiderstand']],
  ['diode_verpolschutz', 'dioden', 1, 'f7.diode', ['Verpolungsschutz', 'Verpolschutz', 'falsch gepolt', 'Schutzdiode']],
  ['dioden_oder', 'dioden', 2, 'f7.diode', ['Dioden-ODER', 'Entkopplung', 'Pufferbatterie', 'zwei Quellen', 'Notstrom']],
  ['zdiode_stabilisierung', 'dioden', 2, 'f7.zdiode', ['Z-Diode', 'Zenerdiode', 'Stabilisierung', 'Laständerung', 'Konstantspannung']],
  ['zdiode_eingang', 'dioden', 2, 'f7.zdiode', ['Z-Diode', 'Zenerdiode', 'Eingangsspannung schwankt', 'Stabilisierung', 'Glättungsfaktor']],
  ['ueberspannungsschutz', 'dioden', 2, 'f7.zdiode', ['Überspannungsschutz', 'Z-Diode', 'Schutzschaltung', 'Spannungsbegrenzung']],
  ['begrenzer_einfach', 'dioden', 2, 'f7.begrenzer', ['Begrenzer', 'Klipper', 'Clipper', 'Abschneiden', 'Wechselspannung']],
  ['begrenzer_zdioden', 'dioden', 2, 'f7.begrenzer', ['Begrenzer', 'beidseitig', 'Z-Diode', 'Klipper', 'Eingangsschutz']],
  ['klemmschaltung', 'dioden', 3, 'f7.begrenzer', ['Klemmschaltung', 'Clamp', 'Pegelverschiebung', 'Gleichanteil', 'Kondensator']],
  ['spannungsverdoppler', 'dioden', 3, 'f7.verdoppler', ['Spannungsverdoppler', 'Villard', 'Greinacher', 'Delon', 'Kaskade', 'Hochspannung']],
  ['m1_ohmsch', 'gleichrichter', 1, 'f7.einweg', ['M1', 'Einweggleichrichter', 'Einpuls', 'Halbwelle', 'Mittelwert']],
  ['m2_mittelpunkt', 'gleichrichter', 1, 'f7.mittelpunkt', ['M2', 'Mittelpunktschaltung', 'Zweipuls', 'Mittelanzapfung']],
  ['b2_bruecke', 'gleichrichter', 1, 'f7.bruecke', ['B2', 'Brückengleichrichter', 'Graetz', 'Zweiweg', 'Vollweg']],
  ['m1_glaettung', 'gleichrichter', 2, 'f7.glaettung', ['M1', 'Glättung', 'Ladekondensator', 'Welligkeit', 'Brummspannung']],
  ['b2_glaettung', 'gleichrichter', 2, 'f7.glaettung', ['B2', 'Glättung', 'Ladekondensator', 'Elko', 'Welligkeit']],
  ['b2_glaettung_vergleich', 'gleichrichter', 2, 'f7.glaettung', ['Glättung', 'Kondensator', 'Vergleich', 'Welligkeit', 'Brummspannung']],
  ['b2_siebglied', 'gleichrichter', 2, 'f7.glaettung', ['Siebglied', 'RC-Glied', 'Brummspannung', 'Siebung', 'B2']],
  ['m1_freilauf_rl', 'gleichrichter', 2, 'f7.freilauf', ['M1', 'Freilaufdiode', 'induktive Last', 'Stromglättung', 'Spule']],
  ['b2_ohmsch_induktiv', 'gleichrichter', 2, 'f7.bruecke', ['B2', 'ohmsch-induktiv', 'Stromglättung', 'Spule', 'Drossel']],
  ['m3_dreipuls', 'gleichrichter', 2, 'f7.b6', ['M3', 'Dreipuls', 'Mittelpunktschaltung', 'Drehstrom', 'Sternpunkt']],
  ['b6_drehstrom', 'gleichrichter', 2, 'f7.b6', ['B6', 'Drehstrombrücke', 'Sechspuls', 'Drehstrom', 'Gleichrichter']],
  ['netzteil_komplett', 'gleichrichter', 3, 'f7.netzteil', ['Netzteil', 'Trafo', 'Transformator', 'B2', 'Z-Diode', 'Stabilisierung']],
  ['b6_glaettung', 'gleichrichter', 2, 'f7.glaettung', ['B6', 'Glättung', 'Drehstrom', 'Ladekondensator', 'Zwischenkreis', 'Umrichter']],
  ['spannungsverdoppler_delon', 'gleichrichter', 3, 'f7.verdoppler', ['Spannungsverdoppler', 'Delon', 'Zweiweg', 'Greinacher', 'Hochspannung']],
  ['b2_motor_freilauf', 'gleichrichter', 3, 'f7.freilauf', ['Gleichstrommotor', 'Gegenspannung', 'B2', 'Freilaufdiode', 'Ankerkreis']],
  ['akku_laden', 'gleichrichter', 3, 'f7.bruecke', ['Akku laden', 'Ladegerät', 'Batterie', 'Gegenspannung', 'Ladestrom']],
  ['transistor_schalter', 'schalter', 1, 'f7.transistorschalter', ['Transistor', 'NPN', 'Schalter', 'Lampe', 'Übersteuerung']],
  ['transistor_led', 'schalter', 1, 'f7.transistorschalter', ['Transistor', 'NPN', 'LED', 'Basisvorwiderstand', 'Schalter']],
  ['transistor_inverter', 'schalter', 1, 'f7.transistorschalter', ['NICHT', 'Inverter', 'Negation', 'Logikgatter', 'Transistor']],
  ['pnp_schalter', 'schalter', 2, 'f7.pnp', ['PNP', 'High-Side', 'gegen Plus', 'Transistor', 'Schalter']],
  ['daemmerungsschalter', 'schalter', 2, 'f7.transistorschalter', ['Dämmerungsschalter', 'LDR', 'Fotowiderstand', 'Spannungsteiler', 'Poti']],
  ['transistor_freilauf', 'schalter', 2, 'f7.freilauf', ['Relais', 'Freilaufdiode', 'Spule', 'Abschaltspannung', 'Transistor']],
  ['darlington', 'schalter', 2, 'f7.npn', ['Darlington', 'Stromverstärkung', 'zwei Transistoren', 'Leistungstransistor']],
  ['zeitschalter_rc', 'schalter', 3, 'f7.transistorschalter', ['Zeitschalter', 'Ausschaltverzögerung', 'RC-Glied', 'Treppenlicht', 'Kondensator']],
  ['astabile_kippstufe', 'schalter', 3, 'f7.kippstufe', ['astabile Kippstufe', 'Multivibrator', 'Blinker', 'Taktgeber', 'Oszillator']],
  ['bistabile_kippstufe', 'schalter', 3, 'f7.bistabil', ['bistabile Kippstufe', 'Flipflop', 'Speicher', 'Setzen', 'Rücksetzen', 'zwei Transistoren']],
  ['monostabile_kippstufe', 'schalter', 3, 'f7.monostabil', ['monostabile Kippstufe', 'Monoflop', 'Impulsverlängerung', 'Zeitglied', 'Kippzeit']],
  ['emitterschaltung', 'verstaerker', 2, 'f7.verstaerker', ['Emitterschaltung', 'Arbeitspunkt', 'Basisspannungsteiler', 'Gegenkopplung']],
  ['emitterschaltung_kleinsignal', 'verstaerker', 3, 'f7.verstaerker', ['Emitterschaltung', 'Verstärker', 'Kleinsignal', 'Spannungsverstärkung', 'Koppelkondensator']],
  ['kollektorschaltung', 'verstaerker', 2, 'f7.verstaerker', ['Kollektorschaltung', 'Emitterfolger', 'Impedanzwandler', 'Spannungsfolger']],
  ['konstantstromquelle', 'verstaerker', 2, 'f7.konstantstrom', ['Konstantstromquelle', 'Stromquelle', 'Z-Diode', 'Emitterwiderstand']],
  ['stromspiegel', 'verstaerker', 3, 'f7.konstantstrom', ['Stromspiegel', 'Stromquelle', 'Referenzstrom', 'Transistorpaar']],
  ['laengsregler', 'verstaerker', 2, 'f7.laengsregler', ['Längsregler', 'Längstransistor', 'Spannungsstabilisierung', 'Z-Diode', 'Serienregler', 'Netzteil']],
  ['gegentakt_b', 'verstaerker', 3, 'f7.gegentakt', ['Gegentakt', 'B-Betrieb', 'Endstufe', 'Übernahmeverzerrung', 'komplementär', 'Push-Pull']],
  ['mosfet_schalter', 'leistung', 1, 'f7.nmos', ['MOSFET', 'N-Kanal', 'Logikpegel', 'Schalter', 'Pull-down']],
  ['pmos_highside', 'leistung', 2, 'f7.pmos', ['MOSFET', 'P-Kanal', 'High-Side', 'gegen Plus', 'Pull-up']],
  ['igbt_schalter', 'leistung', 1, 'f7.igbt', ['IGBT', 'Schalter', 'Durchlassspannung', 'Leistungshalbleiter']],
  ['mosfet_motor', 'leistung', 2, 'f7.freilauf', ['MOSFET', 'Gleichstrommotor', 'Freilaufdiode', 'Motor', 'Gegenspannung']],
  ['pwm_dimmer', 'leistung', 2, 'f7.pwm', ['PWM', 'Dimmer', 'Tastgrad', 'Pulsweitenmodulation', 'Helligkeit']],
  ['mosfet_pwm', 'leistung', 2, 'f7.pwm', ['PWM', 'MOSFET', 'induktive Last', 'Tastgrad', 'Drehzahlsteller']],
  ['igbt_pwm', 'leistung', 2, 'f7.pwm', ['IGBT', 'PWM', 'induktive Last', 'Freilaufdiode']],
  ['h_bruecke', 'leistung', 3, 'f7.hbruecke', ['H-Brücke', 'Vollbrücke', 'Rechts-Links-Lauf', 'Drehrichtungsumkehr', 'Motor']],
  ['igbt_halbbruecke', 'leistung', 3, 'f7.halbbruecke', ['Halbbrücke', 'IGBT', 'Wechselrichter', 'Freilaufdiode', 'Umrichter', 'Gegentakt']],
  ['wechselrichter', 'leistung', 3, 'f7.hbruecke', ['Wechselrichter', 'H-Brücke', 'Rechteck', 'Inverter', 'Umrichter']],
  ['tiefsetzsteller', 'leistung', 3, 'f7.pwm', ['Tiefsetzsteller', 'Buck', 'Abwärtswandler', 'Schaltregler', 'DC-DC']],
  ['hochsetzsteller', 'leistung', 3, 'f7.hochsetzsteller', ['Hochsetzsteller', 'Boost', 'Aufwärtswandler', 'Schaltregler', 'DC-DC']],
  ['thyristor_gleich', 'thyristor', 1, 'f7.thyristor', ['Thyristor', 'Zünden', 'Löschen', 'Haltestrom', 'Selbsthaltung']],
  ['phasenanschnitt_45', 'thyristor', 2, 'f7.phasenanschnitt', ['Phasenanschnitt', 'Zündwinkel', '45°', 'Thyristor', 'Effektivwert']],
  ['thyristor_phasenanschnitt', 'thyristor', 2, 'f7.phasenanschnitt', ['Phasenanschnitt', 'Zündwinkel', '90°', 'Dimmer', 'Thyristor']],
  ['phasenanschnitt_135', 'thyristor', 2, 'f7.phasenanschnitt', ['Phasenanschnitt', 'Zündwinkel', '135°', 'Netzrückwirkung', 'Thyristor']],
  ['m1c_freilauf', 'thyristor', 3, 'f7.phasenanschnitt', ['M1C', 'gesteuerter Gleichrichter', 'Freilaufdiode', 'induktive Last', 'Thyristor']],
  ['b2_halbgesteuert', 'thyristor', 3, 'f7.b2gesteuert', ['B2HZ', 'halbgesteuert', 'gesteuerte Brücke', 'Thyristor', 'Zündwinkel', 'Gleichstromsteller']],
  ['opv_komparator', 'opv', 1, 'f7.opv_grund', ['OPV', 'Komparator', 'Schwellwertschalter', 'Vergleicher']],
  ['opv_folger', 'opv', 1, 'f7.opv_grund', ['OPV', 'Spannungsfolger', 'Impedanzwandler', 'Puffer']],
  ['opv_invertierend', 'opv', 1, 'f7.opv_grund', ['OPV', 'invertierender Verstärker', 'Umkehrverstärker', 'virtuelle Masse']],
  ['opv_nichtinvertierend', 'opv', 1, 'f7.opv_grund', ['OPV', 'nichtinvertierender Verstärker', 'Elektrometerverstärker', 'Verstärkung']],
  ['opv_summierer', 'opv', 2, 'f7.opv_rechnen', ['OPV', 'Summierer', 'Addierer', 'Mischpult', 'Summierverstärker']],
  ['opv_differenz', 'opv', 2, 'f7.opv_rechnen', ['OPV', 'Differenzverstärker', 'Subtrahierer', 'Gleichtakt', 'Messbrücke']],
  ['opv_strom_spannung', 'opv', 2, 'f7.opv_rechnen', ['OPV', 'Strom-Spannungs-Wandler', 'Transimpedanz', 'I-U-Wandler', 'Fotodiode']],
  ['schmitt_trigger', 'opv', 2, 'f7.schmitt', ['Schmitt-Trigger', 'Hysterese', 'Komparator', 'Mitkopplung', 'Schaltschwelle']],
  ['schmitt_nichtinvertierend', 'opv', 2, 'f7.schmitt', ['Schmitt-Trigger', 'nichtinvertierend', 'Hysterese', 'Komparator', 'Mitkopplung']],
  ['fensterkomparator', 'opv', 2, 'f7.fensterkomparator', ['Fensterkomparator', 'Fensterdiskriminator', 'Grenzwert', 'zu hoch', 'zu tief', 'Überwachung']],
  ['opv_rechteckgenerator', 'opv', 3, 'f7.schmitt', ['Rechteckgenerator', 'astabile Kippstufe', 'Multivibrator', 'Oszillator', 'Taktgeber']],
  ['praezisionsgleichrichter', 'opv', 3, 'f7.praezision', ['Präzisionsgleichrichter', 'idealer Gleichrichter', 'kleine Signale', 'Einweg', 'Schleusenspannung']],
  ['zweiweg_praezision', 'opv', 3, 'f7.praezision', ['Betragsbildner', 'Zweiweg', 'Präzisionsgleichrichter', 'Absolutwert', 'Messgleichrichter']],
  ['opv_hochpass', 'opv', 3, 'f7.opv_filter', ['OPV', 'aktiver Hochpass', 'Filter', 'Grenzfrequenz', 'Hochpass']],
  ['opv_tiefpass', 'opv', 3, 'f7.opv_filter', ['OPV', 'aktiver Tiefpass', 'Filter', 'Grenzfrequenz', 'Tiefpass']],
  ['opv_integrierer', 'opv', 3, 'f7.opv_filter', ['OPV', 'Integrierer', 'Integrator', 'Dreieck', 'Rechteck']],
  ['opv_differenzierer', 'opv', 3, 'f7.opv_differenzierer', ['OPV', 'Differenzierer', 'Differentiator', 'Ableitung', 'Dreieck', 'Rechteck']],
  ['opv_differenzierer_rv', 'opv', 3, 'f7.opv_differenzierer', ['OPV', 'Differenzierer', 'Vorwiderstand', 'stabil', 'Dreieck', 'Rechteck']],
  ['opv_summierer_nichtinv', 'opv', 2, 'f7.opv_rechnen', ['OPV', 'Summierer', 'nichtinvertierend', 'Addierer', 'Mittelwert']],
  ['instrumentenverstaerker', 'opv', 3, 'f7.instrumentenverstaerker', ['Instrumentenverstärker', 'Messverstärker', 'Differenzverstärker', 'Gleichtaktunterdrückung', 'drei OPV', 'Sensor']],
  ['opv_konstantstrom', 'opv', 2, 'f7.opv_rechnen', ['OPV', 'Konstantstromquelle', 'Stromquelle', 'Last im Rückführzweig', 'U-I-Wandler']],
  ['spitzenwertgleichrichter', 'opv', 3, 'f7.praezision', ['Spitzenwertgleichrichter', 'Spitzenwertmesser', 'Peak-Detektor', 'Scheitelwert', 'Halteglied']],
  ['opv_bandpass', 'opv', 3, 'f7.opv_filter', ['OPV', 'aktiver Bandpass', 'Filter', 'Mittenfrequenz', 'Bandbreite']],
  ['sallen_key_tiefpass', 'opv', 3, 'f7.filter2', ['Sallen-Key', 'Tiefpass 2. Ordnung', 'Butterworth', 'aktives Filter', '40 dB je Dekade']],
  ['sallen_key_hochpass', 'opv', 3, 'f7.filter2', ['Sallen-Key', 'Hochpass 2. Ordnung', 'Butterworth', 'aktives Filter', '40 dB je Dekade']],
  ['opv_bandpass_mfb', 'opv', 3, 'f7.filter2', ['Bandpass 2. Ordnung', 'Mehrfachgegenkopplung', 'MFB', 'Güte', 'Bandbreite', 'Resonanz']],
  ['opv_pi_regler', 'opv', 3, 'f7.opv_regler', ['PI-Regler', 'OPV', 'Nachstellzeit', 'Integralanteil', 'Regelung']],
  ['opv_pd_regler', 'opv', 3, 'f7.opv_regler', ['PD-Regler', 'OPV', 'Vorhaltzeit', 'Differentialanteil', 'Regelung']],
  ['opv_pid_regler', 'opv', 3, 'f7.opv_regler', ['PID-Regler', 'OPV', 'Nachstellzeit', 'Vorhaltzeit', 'Regelung']],
  ['dreieckgenerator', 'opv', 3, 'f7.funktionsgenerator', ['Dreieckgenerator', 'Funktionsgenerator', 'Schmitt-Trigger', 'Integrierer', 'Rechteck', 'Oszillator']],
  ['opv_uebersteuerung', 'opv', 2, 'f7.netzteil2', ['Übersteuerung', 'Begrenzung', 'Clipping', 'Versorgung', '±U_B', 'Aussteuergrenze']],
];
const geordnet = BIB.map(([id, thema, stufe, steckbrief, stichworte]) => {
  const b = beispiele.find((x) => x.id === id); if (!b) throw new Error('Beispiel fehlt in BIB: ' + id);
  return Object.assign(b, { thema: THEMA[thema], stufe, stichworte, steckbrief });
});
for (const b of beispiele) if (!geordnet.includes(b)) throw new Error('Beispiel ohne Bibliotheksfelder: ' + b.id);

export default geordnet;
