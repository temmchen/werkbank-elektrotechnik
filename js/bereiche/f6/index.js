// Bereich f6 – Transformator: idealer Übertrager und realer Transformator (Ersatzschaltbild).
import { L, R, P, T } from '../../core/symbol.js';

const N = (de, fr) => ({ de, fr });
const PINS = [{ id: 'p1', x: -40, y: -40 }, { id: 'p2', x: -40, y: 40 }, { id: 's1', x: 40, y: -40 }, { id: 's2', x: 40, y: 40 }];
// Wicklung als Halbkreisbögen senkrecht zwischen y=-30 und y=30; seite -1 = Bögen nach rechts (primär), +1 = nach links (sekundär)
const wicklung = (x, s) => { let d = `M${x} -30`; for (let k = 0; k < 4; k++) d += ` a7.5 7.5 0 0 ${s < 0 ? 1 : 0} 0 15`; return P(d); };
const trafoBild = (b, extra = '') => L(-40, -40, -14, -40) + L(-14, -40, -14, -30) + L(-40, 40, -14, 40) + L(-14, 40, -14, 30)
  + L(40, -40, 14, -40) + L(14, -40, 14, -30) + L(40, 40, 14, 40) + L(14, 40, 14, 30)
  + wicklung(-14, -1) + wicklung(14, 1) + L(-3, -34, -3, 34) + L(3, -34, 3, 34)
  + `<circle cx="-22" cy="-30" r="2" class="fl"/><circle cx="22" cy="-30" r="2" class="fl"/>`
  + T(-30, -46, String(b.p?.N1 ?? ''), { gr: 9 }) + T(30, -46, String(b.p?.N2 ?? ''), { gr: 9 }) + extra;

const WINDUNGEN = [{ id: 'N1', name: N('Windungszahl primär N1', 'Nombre de spires primaire N1'), einheit: '', std: 1150, min: 1, lauf: true },
  { id: 'N2', name: N('Windungszahl sekundär N2', 'Nombre de spires secondaire N2'), einheit: '', std: 120, min: 1, lauf: true }];

const bauteile = [
  { typ: 'f6.Trafo', kb: 'T', name: N('Idealer Transformator', 'Transformateur idéal'), gruppe: 'f6.trafo', steckbrief: 'f6.trafo',
    pins: PINS, box: [-40, -56, 40, 44], param: WINDUNGEN,
    // Hauptelement: Übertrager, Werte primär; .w[1] sekundär
    netz: (b, k) => [{ art: 'TR', p1: k('p1'), p2: k('p2'), s1: k('s1'), s2: k('s2'), ue: b.p.N1 / b.p.N2 }],
    zeichne: (b) => trafoBild(b) },
  { typ: 'f6.TrafoReal', kb: 'T', name: N('Realer Transformator (Ersatzschaltbild)', 'Transformateur réel (schéma équivalent)'), gruppe: 'f6.trafo', steckbrief: 'f6.trafoReal',
    pins: PINS, box: [-40, -56, 40, 44], wert: false,      // Windungszahlen stehen im Zeichen; R1 neben dem Zeichen wäre irreführend
    // Vorgabe: Kleintransformator 230 V / 24 V, 100 VA (N1/N2 = 960/105 ≈ 9,14, Leerlauf ≈ 25 V, unter Bemessungslast ≈ 23 V)
    param: [{ ...WINDUNGEN[0], std: 960 }, { ...WINDUNGEN[1], std: 105 },
      { id: 'R1', name: N('Wicklungswiderstand primär R1', 'Résistance primaire R1'), einheit: 'Ω', std: 21, min: 1e-6 },
      { id: 'Ls1', name: N('Streuinduktivität primär Lσ1', 'Inductance de fuite primaire Lσ1'), einheit: 'H', std: 0.03183, min: 1e-9 },
      { id: 'R2', name: N('Wicklungswiderstand sekundär R2', 'Résistance secondaire R2'), einheit: 'Ω', std: 0.2512, min: 1e-6 },
      { id: 'Ls2', name: N('Streuinduktivität sekundär Lσ2', 'Inductance de fuite secondaire Lσ2'), einheit: 'H', std: 0.0003808, min: 1e-9 },
      { id: 'Lh', name: N('Hauptinduktivität L_h', 'Inductance magnétisante L_h'), einheit: 'H', std: 14.64, min: 1e-6 },
      { id: 'RFe', name: N('Eisenverlustwiderstand R_Fe', 'Résistance pertes fer R_Fe'), einheit: 'Ω', std: 13225, min: 1 }],
    klemmen: { a: 'p1', b: 'p2', i: 'r1' },        // Anzeige: Eingangsgrößen primär (U_1, I_1, P_1)
    // p1 – R1 – Lσ1 – m2 ; m2–p2: L_h ∥ R_Fe ∥ Übertrager ; Übertrager sekundär m3–s2 ; m3 – Lσ2 – m4 – R2 – s1
    netz: (b, k) => { const m1 = k.intern(), m2 = k.intern(), m3 = k.intern(), m4 = k.intern(), p = b.p;
      return [{ id: 'r1', art: 'R', a: k('p1'), b: m1, R: p.R1 }, { id: 'ls1', art: 'L', a: m1, b: m2, L: p.Ls1 },
        { id: 'lh', art: 'L', a: m2, b: k('p2'), L: p.Lh }, { id: 'rfe', art: 'R', a: m2, b: k('p2'), R: p.RFe },
        { id: 'tr', art: 'TR', p1: m2, p2: k('p2'), s1: m3, s2: k('s2'), ue: p.N1 / p.N2 },
        { id: 'ls2', art: 'L', a: m3, b: m4, L: p.Ls2 }, { id: 'r2', art: 'R', a: m4, b: k('s1'), R: p.R2 }]; },
    zeichne: (b) => trafoBild(b, R(-36, -8, 8, 16) + R(28, -8, 8, 16)) },
];

// ------------------------------------------------------------------ Beispiele
// Einheitlicher Aufbau: Quelle G1 (UW) links bei (60,200), Transformator T1 bei (240,200), Last rechts.
// Primär- und Sekundärseite bleiben galvanisch getrennt: Bezug ist der untere Pol der Quelle; die Sekundärseite
// hat keinen Draht zur Primärseite (der Kern hält sie über den Mindestleitwert je Knoten bestimmt).
const B = (id, typ, x, y, name, p = {}, dreh = 0) => ({ id, typ, x, y, dreh, name, p });
const sch = (titel, bauteile, linien) => ({ format: 'wbe', version: 1, titel, bauteile, draehte: linien.map((punkte, n) => ({ id: 'd' + (n + 1), punkte })) });
// Standardaufbau mit Strommesser P1 primär (bei 140,160) und P2 sekundär (bei 340,160), Last bei (440,200) senkrecht
const standard = (titel, quelle, trafo, last) => sch(titel, [quelle, B('p1', 'AM', 140, 160, 'P1'), trafo, B('p2', 'AM', 340, 160, 'P2'), last],
  [[[60, 160], [100, 160]], [[180, 160], [200, 160]], [[60, 240], [200, 240]], [[280, 160], [300, 160]], [[380, 160], [440, 160]], [[280, 240], [440, 240]]]);
const G = (U = 230, f = 50, Ri = 0) => B('g1', 'UW', 60, 200, 'G1', { U, f, Ri });

const beispiele = [
  // ü = N1/N2 = 1150/120 = 9,583; U_2 = 230/9,583 = 24,0 V; R = 5,76 Ω → I_2 = 24/5,76 = 4,167 A
  // I_1 = I_2/ü = 4,167/9,583 = 0,4348 A; P = U_2 · I_2 = 100 W = U_1 · I_1
  { id: 'ideal-ohmsch', titel: N('Idealer Transformator mit ohmscher Last', 'Transformateur idéal avec charge résistive'),
    text: N('Ein idealer Transformator setzt 230 V auf 24 V herab und speist einen Widerstand. Vergleiche Primär- und Sekundärstrom und die Leistung auf beiden Seiten.',
      'Un transformateur idéal abaisse 230 V à 24 V et alimente une résistance. Compare les courants primaire et secondaire et la puissance des deux côtés.'),
    frage: N('Was passiert mit I_1, wenn du R1 halbierst?', 'Que devient I_1 si tu divises R1 par deux ?'),
    schaltung: standard('Idealer Transformator', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1150, N2: 120 }), B('r1', 'R', 440, 200, 'R1', { R: 5.76 }, 90)),
    soll: [{ name: 'R1', groesse: 'u', wert: 24.0 }, { name: 'P2', groesse: 'i', wert: 4.167 }, { name: 'P1', groesse: 'i', wert: 0.4348 }, { name: 'R1', groesse: 'p', wert: 100 }, { name: 'T1', groesse: 'p', wert: 100 }] },

  // ü = 1000/100 = 10; R = 10 Ω → R′ = ü² · R = 100 · 10 = 1000 Ω; I_1 = 230/1000 = 0,230 A
  // Vergleich rechts: derselbe Netzstrom über R3 = 1000 Ω direkt; U_2 = 23 V, I_2 = 2,30 A
  { id: 'widerstandstransformation', titel: N('Widerstandstransformation R′ = ü² · R', 'Transformation d’impédance R′ = ü² · R'),
    text: N('Links speist ein Transformator mit ü = 10 einen Widerstand von 10 Ω, rechts liegt ein Widerstand von 1000 Ω direkt am Netz. Beide Quellen liefern denselben Strom.',
      'À gauche, un transformateur de rapport ü = 10 alimente une résistance de 10 Ω ; à droite, une résistance de 1000 Ω est branchée directement sur le réseau. Les deux sources débitent le même courant.'),
    frage: N('Welcher Widerstand wirkt auf der Primärseite bei ü = 5?', 'Quelle résistance voit-on au primaire pour ü = 5 ?'),
    schaltung: (() => { const s = standard('Widerstandstransformation', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1000, N2: 100 }), B('r1', 'R', 440, 200, 'R1', { R: 10 }, 90));
      s.bauteile.push(B('g2', 'UW', 560, 200, 'G2', { U: 230 }), B('p3', 'AM', 640, 160, 'P3'), B('r3', 'R', 720, 200, 'R3', { R: 1000 }, 90));
      s.draehte.push({ id: 'd7', punkte: [[560, 160], [600, 160]] }, { id: 'd8', punkte: [[680, 160], [720, 160]] }, { id: 'd9', punkte: [[560, 240], [720, 240]] }); return s; })(),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.23 }, { name: 'P3', groesse: 'i', wert: 0.23 }, { name: 'R1', groesse: 'u', wert: 23 }, { name: 'P2', groesse: 'i', wert: 2.3 }] },

  // Leerlauf (Vorgabewerte): X_h = 2·π·50·14,64 = 4599 Ω; I_µ = 230/4599 = 50,0 mA; I_Fe = 230/13225 = 17,4 mA
  // I_0 = √(50,0² + 17,4²) = 52,9 mA (Spannungsfall an R1, Lσ1 vernachlässigt); P_Fe = 230²/13225 = 4,00 W
  // U_20 = 230 · N2/N1 = 230 · 105/960 = 25,2 V
  { id: 'leerlauf', titel: N('Leerlaufversuch', 'Essai à vide'),
    text: N('Der reale Transformator liegt an Nennspannung, die Sekundärseite ist offen (nur der Spannungsmesser P2). Der kleine Leerlaufstrom deckt Magnetisierung und Eisenverluste.',
      'Le transformateur réel est sous tension nominale, le secondaire est ouvert (seul le voltmètre P2). Le faible courant à vide couvre la magnétisation et les pertes fer.'),
    frage: N('Warum misst man im Leerlauf praktisch nur die Eisenverluste?', 'Pourquoi mesure-t-on pratiquement uniquement les pertes fer à vide ?'),
    schaltung: sch('Leerlaufversuch', [G(), B('p1', 'AM', 140, 160, 'P1'), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('p2', 'VM', 360, 200, 'P2', {}, 90)],
      [[[60, 160], [100, 160]], [[180, 160], [200, 160]], [[60, 240], [200, 240]], [[280, 160], [360, 160]], [[280, 240], [360, 240]]]),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.0529, tol: 0.02 }, { name: 'T1', groesse: 'p', el: 'rfe', wert: 4.0, tol: 0.02 }, { name: 'T1', groesse: 'p', wert: 4.0, tol: 0.03 }, { name: 'P2', groesse: 'u', wert: 25.16, tol: 0.01 }] },

  // Kurzschluss (Querzweig vernachlässigt): R2′ = ü² · R2 = 9,143² · 0,2512 = 21,0 Ω; X2′ = 83,59 · 2·π·50·0,3808 mH = 10,0 Ω
  // Z_k = (21 + 21) + j(10 + 10) = 42 + j20 Ω → 46,52 Ω; für I_1n = 100 VA/230 V = 0,4348 A: U_k = 0,4348 · 46,52 = 20,2 V
  // u_k = 20,2/230 = 8,8 %; P_Cu = I_1² · 42 Ω = 7,94 W; I_2 = ü · I_1 = 9,143 · 0,4348 = 3,975 A
  { id: 'kurzschluss', titel: N('Kurzschlussversuch', 'Essai en court-circuit'),
    text: N('Die Sekundärseite ist über P2 kurzgeschlossen, die Primärspannung ist auf U_k = 20,2 V vermindert, sodass Nennstrom fließt. Die aufgenommene Leistung sind die Kupferverluste.',
      'Le secondaire est court-circuité via P2, la tension primaire est réduite à U_k = 20,2 V pour que le courant nominal circule. La puissance absorbée correspond aux pertes cuivre.'),
    frage: N('Was passiert, wenn du im Kurzschluss volle 230 V anlegst?', 'Que se passe-t-il si tu appliques 230 V en court-circuit ?'),
    schaltung: sch('Kurzschlussversuch', [G(20.2), B('p1', 'AM', 140, 160, 'P1'), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('p2', 'AM', 360, 200, 'P2', {}, 90)],
      [[[60, 160], [100, 160]], [[180, 160], [200, 160]], [[60, 240], [200, 240]], [[280, 160], [360, 160]], [[280, 240], [360, 240]]]),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.4348, tol: 0.015 }, { name: 'P2', groesse: 'i', wert: 3.975, tol: 0.015 }, { name: 'T1', groesse: 'p', wert: 7.94, tol: 0.03 }] },

  // Last R = 5,76 Ω (Querzweig für I_2 vernachlässigt): R′ = 83,59 · 5,76 = 481,5 Ω
  // I_1′ = 230/|(42 + 481,5) + j20| = 230/523,9 = 0,4390 A; U_2 = 0,4390 · 481,5/9,143 = 23,12 V; I_2 = 23,12/5,76 = 4,014 A
  // P_2 = 23,12 · 4,014 = 92,8 W; P_1 = P_2 + P_Cu + P_Fe = 92,8 + 0,439² · 42 + 4,0 = 104,9 W; η = 92,8/104,9 = 88 %
  { id: 'real-last', titel: N('Realer Transformator unter Last', 'Transformateur réel en charge'),
    text: N('Der Kleintransformator 230 V/24 V speist seine Bemessungslast. Die Sekundärspannung sinkt unter den Leerlaufwert; aus P_1 und P_2 folgt der Wirkungsgrad.',
      'Le petit transformateur 230 V/24 V alimente sa charge nominale. La tension secondaire descend sous la valeur à vide ; le rendement découle de P_1 et P_2.'),
    frage: N('Wie groß ist der Spannungsfall gegenüber dem Leerlauf?', 'Quelle est la chute de tension par rapport à la marche à vide ?'),
    schaltung: standard('Realer Transformator unter Last', G(), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('r1', 'R', 440, 200, 'R1', { R: 5.76 }, 90)),
    soll: [{ name: 'R1', groesse: 'u', wert: 23.12, tol: 0.01 }, { name: 'P2', groesse: 'i', wert: 4.014, tol: 0.01 }, { name: 'R1', groesse: 'p', wert: 92.8, tol: 0.015 }, { name: 'T1', groesse: 'p', wert: 104.9, tol: 0.015 }] },

  // Trenntransformator ü = 1: Körperwiderstand R_K = 1 kΩ zwischen Sekundärleiter und Erde (Primär-N):
  // kein geschlossener Kreis → I_K = 0. Ohne Trennung (rechts): I_K = 230/1000 = 0,230 A. Last 230 V an R1 = 529 Ω → 1 A
  { id: 'trenntransformator', titel: N('Trenntransformator (Schutztrennung)', 'Transformateur de séparation'),
    text: N('Links berührt eine Person (R2 = 1 kΩ) einen Leiter hinter dem Trenntransformator und steht auf Erde, rechts dieselbe Berührung direkt am Netz. Nur rechts fließt ein Körperstrom.',
      'À gauche, une personne (R2 = 1 kΩ) touche un conducteur derrière le transformateur de séparation en étant reliée à la terre ; à droite, le même contact directement sur le réseau. Seul à droite un courant traverse le corps.'),
    frage: N('Warum darf man an einen Trenntransformator nur ein Gerät anschließen?', 'Pourquoi ne doit-on brancher qu’un seul appareil sur un transformateur de séparation ?'),
    schaltung: (() => { const s = standard('Trenntransformator', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 500, N2: 500 }), B('r1', 'R', 440, 200, 'R1', { R: 529 }, 90));
      s.bauteile.push(B('r2', 'R', 400, 360, 'R2', { R: 1000 }, 90), B('g2', 'UW', 560, 260, 'G2', { U: 230 }), B('p3', 'AM', 680, 220, 'P3'), B('r3', 'R', 760, 260, 'R3', { R: 1000 }, 90));
      s.draehte.push({ id: 'd7', punkte: [[400, 160], [400, 320]] }, { id: 'd8', punkte: [[400, 400], [400, 440], [60, 440], [60, 240]] },
        { id: 'd9', punkte: [[560, 220], [640, 220]] }, { id: 'd10', punkte: [[720, 220], [760, 220]] }, { id: 'd11', punkte: [[560, 300], [760, 300]] }); return s; })(),
    soll: [{ name: 'R2', groesse: 'i', wert: 0, abs: 1e-6 }, { name: 'R1', groesse: 'i', wert: 0.4348 }, { name: 'P3', groesse: 'i', wert: 0.23 }] },

  // Anpassung: Verstärker U_0 = 20 V, R_i = 800 Ω, f = 1 kHz; Lautsprecher 8 Ω; ü = √(800/8) = 10 (N1/N2 = 1000/100)
  // R′ = 100 · 8 = 800 Ω = R_i → I_1 = 20/1600 = 12,5 mA; P = I_1² · 800 = 0,125 W (Maximum); U_2 = 10 V/10 = 1,0 V; I_2 = 0,125 A
  { id: 'lautsprecher', titel: N('Anpassung eines Lautsprechers', 'Adaptation d’un haut-parleur'),
    text: N('Ein Verstärker mit 800 Ω Innenwiderstand speist über einen Übertrager einen Lautsprecher von 8 Ω. Mit ü = 10 sieht der Verstärker genau 800 Ω und gibt die größte Leistung ab.',
      'Un amplificateur de résistance interne 800 Ω alimente un haut-parleur de 8 Ω via un transformateur. Avec ü = 10, l’amplificateur voit exactement 800 Ω et fournit la puissance maximale.'),
    frage: N('Verändere N2: Bei welchem Wert wird die Leistung am Lautsprecher am größten?', 'Modifie N2 : pour quelle valeur la puissance dans le haut-parleur est-elle maximale ?'),
    schaltung: standard('Lautsprecheranpassung', G(20, 1000, 800), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1000, N2: 100 }), B('r1', 'R', 440, 200, 'R1', { R: 8 }, 90)),
    soll: [{ name: 'P1', groesse: 'i', wert: 0.0125 }, { name: 'R1', groesse: 'p', wert: 0.125 }, { name: 'R1', groesse: 'u', wert: 1.0 }, { name: 'P2', groesse: 'i', wert: 0.125 }] },

  // Klingeltransformator 230 V/8 V: ü = 1150/40 = 28,75; U_2 = 230/28,75 = 8,0 V; Klingel 8 Ω → I_2 = 1,0 A (Taster gedrückt)
  // I_1 = 1,0/28,75 = 34,8 mA; P = 8 W
  { id: 'klingeltrafo', titel: N('Klingeltransformator', 'Transformateur de sonnerie'),
    text: N('Ein Klingeltransformator liefert 8 V; der Taster S1 im Sekundärkreis schaltet die Klingel (hier als Widerstand 8 Ω). Drücke S1 und beobachte beide Ströme.',
      'Un transformateur de sonnerie fournit 8 V ; le bouton S1 au secondaire commande la sonnerie (ici une résistance de 8 Ω). Appuie sur S1 et observe les deux courants.'),
    frage: N('Welcher Strom fließt primär, solange S1 nicht gedrückt ist?', 'Quel courant circule au primaire tant que S1 n’est pas actionné ?'),
    schaltung: (() => { const s = standard('Klingeltransformator', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1150, N2: 40 }), B('r1', 'R', 520, 200, 'R1', { R: 8 }, 90));
      s.bauteile.push(B('s1', 'TasterS', 440, 160, 'S1'));
      s.draehte[4] = { id: 'd5', punkte: [[380, 160], [400, 160]] }; s.draehte[5] = { id: 'd6', punkte: [[280, 240], [520, 240]] };
      s.draehte.push({ id: 'd7', punkte: [[480, 160], [520, 160]] }); return s; })(),
    ablauf: [{ t: 0.01, name: 'S1', aktion: 'druck' }], dauer: 0.04,
    soll: [{ name: 'P2', groesse: 'i', wert: 1.0 }, { name: 'P1', groesse: 'i', wert: 0.03478 }, { name: 'R1', groesse: 'p', wert: 8.0 }] },
];

// ------------------------------------------------------------------ Steckbriefe (de)
const steckbriefe = {
  'f6.trafo': { de: { titel: 'Idealer Transformator', was: 'Zwei Wicklungen auf einem verlustlosen Eisenkern; Spannungen im Verhältnis der Windungszahlen, Ströme umgekehrt.',
    formel: 'ü = N1/N2 = U_1/U_2 = I_2/I_1; S_1 = S_2', verhalten: 'Primär- und Sekundärseite sind galvanisch getrennt; die Leistung wird nur über das Magnetfeld übertragen.',
    einsatz: 'Grundmodell für Rechnungen mit ü, Netzteile, Anpassung, Trennung.', fehler: 'ü umgekehrt ansetzen: Bei Abwärtstransformation ist ü > 1 und I_2 > I_1.' } },
  'f6.trafoReal': { de: { titel: 'Realer Transformator (Ersatzschaltbild)', was: 'Idealer Übertrager mit Wicklungswiderständen R1, R2, Streuinduktivitäten Lσ1, Lσ2 und Querzweig aus L_h und R_Fe.',
    formel: 'R2′ = ü² · R2, X2′ = ü² · X2, P_Fe ≈ U_1²/R_Fe, P_Cu = I_1² · R1 + I_2² · R2', verhalten: 'Unter Last sinkt U_2 durch die Längsglieder; im Leerlauf fließt nur der kleine Magnetisierungsstrom.',
    einsatz: 'Spannungsfall, Wirkungsgrad, Leerlauf- und Kurzschlussversuch.', fehler: 'Sekundärgrößen nicht mit ü² auf die Primärseite umrechnen, bevor man sie addiert.' } },
  'f6.uebersetzung': { de: { titel: 'Übersetzungsverhältnis', was: 'Verhältnis der Windungszahlen; es bestimmt Spannungs-, Strom- und Widerstandsübersetzung.',
    formel: 'ü = N1/N2 = U_1/U_2 = I_2/I_1; R′ = ü² · R', verhalten: 'Eine Last R wirkt auf der Primärseite wie ü² · R; so passt man Lautsprecher an Verstärker an.',
    einsatz: 'Netztransformator, Klingeltransformator, Anpassungsübertrager, Messwandler.', fehler: 'Widerstände mit ü statt mit ü² übersetzen.' } },
  'f6.leerlauf': { de: { titel: 'Leerlaufversuch', was: 'Primär Nennspannung, sekundär offen; gemessen werden I_0, P_0 und U_20.',
    formel: 'P_0 ≈ P_Fe = U_1²/R_Fe; ü ≈ U_1/U_20; I_0 = √(I_Fe² + I_µ²)', verhalten: 'Der Leerlaufstrom beträgt nur wenige Prozent des Nennstroms und eilt der Spannung stark nach.',
    einsatz: 'Bestimmen der Eisenverluste und des Übersetzungsverhältnisses.', fehler: 'Im Leerlauf Kupferverluste ansetzen – bei I_0 sind sie vernachlässigbar.' } },
  'f6.kurzschluss': { de: { titel: 'Kurzschlussversuch', was: 'Sekundär kurzgeschlossen, Primärspannung so weit vermindert, dass Nennstrom fließt.',
    formel: 'u_k = U_k/U_1n · 100 %; P_k ≈ P_Cu = I_1n² · (R1 + R2′); Z_k = U_k/I_1n', verhalten: 'Wegen der kleinen Spannung ist der Eisenverlust vernachlässigbar; gemessen werden nur die Kupferverluste.',
    einsatz: 'Bestimmen von u_k, Kupferverlusten und Kurzschlussstrom I_k = I_n · 100 %/u_k.', fehler: 'Den Versuch mit voller Spannung beginnen: Der Kurzschlussstrom zerstört die Wicklung.' } },
};

// Themen-Steckbrief je Beispiel (erscheint beim Laden im Reiter Steckbrief)
const THEMA = { 'ideal-ohmsch': 'f6.uebersetzung', widerstandstransformation: 'f6.uebersetzung', leerlauf: 'f6.leerlauf', kurzschluss: 'f6.kurzschluss',
  'real-last': 'f6.trafoReal', trenntransformator: 'f6.trafo', lautsprecher: 'f6.uebersetzung', klingeltrafo: 'f6.trafoReal' };
for (const b of beispiele) b.steckbrief ??= THEMA[b.id];

export default {
  id: 'f6', name: N('Transformator', 'Transformateur'),
  gruppen: [{ id: 'f6.trafo', name: N('Transformatoren', 'Transformateurs') }],
  bauteile, beispiele, steckbriefe,
};
