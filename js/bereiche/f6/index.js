// Bereich f6 – Transformator: idealer Übertrager und realer Transformator (Ersatzschaltbild).
import { L, R, K, P, T } from '../../core/symbol.js';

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
  // Spartransformator (ideal): eine Wicklung N1 zwischen p1 und dem gemeinsamen Leiter, Anzapfung bei N2 → s1.
  // p2 und s2 sind leitend verbunden (Strommesser 0 V), Eingang und Ausgang also nicht getrennt.
  { typ: 'f6.Spartrafo', kb: 'T', name: N('Spartransformator', 'Autotransformateur'), gruppe: 'f6.trafo', steckbrief: 'f6.spartrafo',
    pins: PINS, box: [-40, -56, 40, 44], param: [{ ...WINDUNGEN[0], name: N('Windungszahl gesamt N1', 'Nombre de spires total N1'), std: 230 }, { ...WINDUNGEN[1], name: N('Windungszahl bis Anzapfung N2', 'Nombre de spires jusqu’à la prise N2'), std: 180 }],
    netz: (b, k) => [{ art: 'TR', p1: k('p1'), p2: k('p2'), s1: k('s1'), s2: k('p2'), ue: b.p.N1 / b.p.N2 }, { id: 'nn', art: 'AM', a: k('p2'), b: k('s2') }],
    zeichne: (b) => L(-40, -40, 0, -40) + L(0, -40, 0, -30) + wicklung(0, 1) + L(0, 30, 0, 40) + L(-40, 40, 40, 40) + L(-8, -34, -8, 34)
      + L(40, -40, 16, -40) + L(16, -40, 16, -4) + P('M16 -4 L4 -4 M9 -8 L4 -4 L9 0') + T(-24, -46, String(b.p?.N1 ?? ''), { gr: 9 }) + T(30, -46, String(b.p?.N2 ?? ''), { gr: 9 }) },
  // Transformator mit Mittelanzapfung: zwei gleiche Sekundärwicklungen N2 in Reihe (s1–m und m–s2), aus zwei idealen Übertragern
  { typ: 'f6.TrafoMitte', kb: 'T', name: N('Transformator mit Mittelanzapfung', 'Transformateur à point milieu'), gruppe: 'f6.trafo', steckbrief: 'f6.trafoMitte',
    pins: [...PINS.slice(0, 3), { id: 'm', x: 40, y: 0 }, PINS[3]], box: [-40, -56, 40, 44],
    param: [{ ...WINDUNGEN[0], std: 1150 }, { ...WINDUNGEN[1], name: N('Windungszahl je Sekundärhälfte N2', 'Nombre de spires par demi-secondaire N2'), std: 60 }],
    netz: (b, k) => [{ art: 'TR', p1: k('p1'), p2: k('p2'), s1: k('s1'), s2: k('m'), ue: b.p.N1 / b.p.N2 }, { id: 't2', art: 'TR', p1: k('p1'), p2: k('p2'), s1: k('m'), s2: k('s2'), ue: b.p.N1 / b.p.N2 }],
    zeichne: (b) => { const halb = (y0) => P(`M14 ${y0} a7.5 7.5 0 0 0 0 15 a7.5 7.5 0 0 0 0 15`);
      return L(-40, -40, -14, -40) + L(-14, -40, -14, -30) + L(-40, 40, -14, 40) + L(-14, 40, -14, 30) + wicklung(-14, -1) + L(-3, -34, -3, 34) + L(3, -34, 3, 34)
        + L(40, -40, 14, -40) + L(14, -40, 14, -30) + halb(-30) + halb(0) + L(14, 0, 40, 0) + L(40, 40, 14, 40) + L(14, 40, 14, 30)
        + T(-30, -46, String(b.p?.N1 ?? ''), { gr: 9 }) + T(30, -46, `2×${b.p?.N2 ?? ''}`, { gr: 9 }); } },
  drehtrafo('f6.DrehtrafoYy0', 'Yy0'),
  drehtrafo('f6.DrehtrafoDy5', 'Dy5'),
];

// Drehstromtransformator aus drei idealen Übertragern (je Schenkel N1/N2). Primär 1U, 1V, 1W; sekundär Stern 2U, 2V, 2W, 2N.
// Yy0: Schenkel k primär zwischen Außenleiter und innerem Sternpunkt, sekundär gleichsinnig → U_2U,N phasengleich mit U_1U,N.
// Dy5: Schenkel primär an U_1U1V, U_1V1W, U_1W1U, sekundär gegensinnig → U_2U,N = −U_1U1V/ü eilt U_1U,N um 150° nach.
function drehtrafo(typ, gruppe) {
  const Y = gruppe === 'Yy0';
  return { typ, kb: 'T', name: N(`Drehstromtransformator ${gruppe}`, `Transformateur triphasé ${gruppe}`), gruppe: 'f6.trafo', steckbrief: 'f6.drehstromtrafo',
    pins: [{ id: '1U', x: -60, y: -40 }, { id: '1V', x: -60, y: 0 }, { id: '1W', x: -60, y: 40 }, { id: '2U', x: 60, y: -60 }, { id: '2V', x: 60, y: -20 }, { id: '2W', x: 60, y: 20 }, { id: '2N', x: 60, y: 60 }],
    box: [-60, -70, 60, 70],
    param: [{ ...WINDUNGEN[0], name: N('Windungszahl je Schenkel primär N1', 'Nombre de spires primaire par colonne N1'), std: Y ? 1000 : 1732 },
      { ...WINDUNGEN[1], name: N('Windungszahl je Schenkel sekundär N2', 'Nombre de spires secondaire par colonne N2'), std: Y ? 500 : 1000 }],
    netz: (b, k) => { const ue = b.p.N1 / b.p.N2, s = k.intern(), P1 = ['1U', '1V', '1W'], S2 = ['2U', '2V', '2W'];
      return P1.map((a, n) => ({ ...(n ? { id: 't' + (n + 1) } : {}), art: 'TR', p1: k(a), p2: Y ? s : k(P1[(n + 1) % 3]), s1: Y ? k(S2[n]) : k('2N'), s2: Y ? k('2N') : k(S2[n]), ue })); },
    zeichne: () => {
      const ein = [[-40, -10], [0, 0], [40, 10]].map(([y, z]) => L(-60, y, -46, y) + L(-46, y, -35, z)).join('');
      const aus = [[-60, -15], [-20, -5], [20, 5], [60, 15]].map(([y, z]) => L(60, y, 46, y) + L(46, y, 35, z)).join('');
      const stern = (x) => L(x, 0, x, 9) + L(x, 0, x - 8, -5) + L(x, 0, x + 8, -5);
      return ein + aus + K(-12, 0, 24) + K(12, 0, 24) + (Y ? stern(-20) : P('M-20 -8 L-28 6 L-12 6 Z')) + stern(20) + T(0, 40, gruppe, { gr: 11 });
    } };
}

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
  ...NEU(),
];

function NEU() {
  const dazu = (s, teile, linien) => { s.bauteile.push(...teile); for (const p of linien) s.draehte.push({ id: 'd' + (s.draehte.length + 1), punkte: p }); return s; };
  // Transformator mit größerer Streuung für Spannungsänderung bei Last: R1 = 5 Ω, Lσ1 = 0,1 H; R2 = R1/ü², Lσ2 = Lσ1/ü² (ü = 960/105 = 9,143, ü² = 83,59)
  const STREU = { R1: 5, Ls1: 0.1, R2: 0.05981, Ls2: 0.001196 };
  // Drehstromnetz (Quelle aus f5) für die Drehstromtransformatoren; Leiter L1 y=140, L2 y=180, L3 y=220, N y=260
  const drehstrom = (titel, typ, p) => sch(titel, [B('g1', 'f5.Quelle', 60, 200, 'G1'), B('t1', typ, 360, 180, 'T1', p), B('e1', 'f5.Stern', 520, 400, 'E1', { art: 'R', R: 23 }), B('p1', 'VM', 360, 80, 'P1')],
    [[[100, 140], [300, 140]], [[100, 180], [300, 180]], [[100, 220], [300, 220]], [[100, 260], [600, 260]],
      [[420, 120], [480, 120], [480, 320]], [[420, 160], [520, 160], [520, 320]], [[420, 200], [560, 200], [560, 320]], [[420, 240], [600, 240], [600, 320]],
      [[280, 140], [280, 80], [320, 80]], [[400, 80], [440, 80], [440, 120]]]);
  return [
  // Aufwärts: ü = N1/N2 = 230/400 = 0,575; U_2 = 230/0,575 = 400 V; R = 400 Ω → I_2 = 1,0 A; I_1 = I_2/ü = 1,0/0,575 = 1,739 A; P = 400 W
  { id: 'ideal-aufwaerts', titel: N('Idealer Transformator aufwärts', 'Transformateur idéal élévateur'),
    text: N('Die Sekundärwicklung hat mehr Windungen als die Primärwicklung: Der Transformator setzt 230 V auf 400 V herauf. Dafür ist der Primärstrom größer als der Sekundärstrom.',
      'Le secondaire a plus de spires que le primaire : le transformateur élève 230 V à 400 V. En contrepartie, le courant primaire est plus grand que le courant secondaire.'),
    frage: N('Gewinnt man mit einem Aufwärtstransformator Leistung?', 'Gagne-t-on de la puissance avec un transformateur élévateur ?'),
    schaltung: standard('Transformator aufwärts', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 230, N2: 400 }), B('r1', 'R', 440, 200, 'R1', { R: 400 }, 90)),
    soll: [{ name: 'R1', groesse: 'u', wert: 400 }, { name: 'P2', groesse: 'i', wert: 1.0 }, { name: 'P1', groesse: 'i', wert: 1.739 }] },

  // Übersetzung aus Messung: U_1 = 230 V, U_2 = 230 · 240/920 = 60,0 V → ü = U_1/U_2 = 3,833 = N1/N2; R = 60 Ω → I_2 = 1,0 A
  { id: 'uebersetzung-messen', titel: N('Übersetzungsverhältnis aus Messwerten', 'Rapport de transformation à partir de mesures'),
    text: N('P1 misst die Primärspannung, P2 die Sekundärspannung. Aus beiden Anzeigen bestimmst du ü und damit das Verhältnis der Windungszahlen.',
      'P1 mesure la tension primaire, P2 la tension secondaire. À partir des deux indications, tu détermines ü et donc le rapport des nombres de spires.'),
    frage: N('Wie viele Windungen hat die Sekundärwicklung, wenn die Primärwicklung 920 Windungen hat?', 'Combien de spires a le secondaire si le primaire en a 920 ?'),
    schaltung: sch('Übersetzung messen', [G(), B('p1', 'VM', 140, 200, 'P1', {}, 90), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 920, N2: 240 }), B('p2', 'VM', 340, 200, 'P2', {}, 90), B('r1', 'R', 440, 200, 'R1', { R: 60 }, 90)],
      [[[60, 160], [140, 160]], [[140, 160], [200, 160]], [[60, 240], [140, 240]], [[140, 240], [200, 240]], [[280, 160], [340, 160]], [[340, 160], [440, 160]], [[280, 240], [340, 240]], [[340, 240], [440, 240]]]),
    soll: [{ name: 'P1', groesse: 'u', wert: 230 }, { name: 'P2', groesse: 'u', wert: 60.0 }, { name: 'R1', groesse: 'i', wert: 1.0 }] },

  // Zwei Lasten: ü = 1150/120 = 9,583; U_2 = 24,0 V; R1 = 5,76 Ω → 4,167 A; R2 = 11,52 Ω → 2,083 A; I_2 = 6,250 A
  // I_1 = 6,250/9,583 = 0,6522 A; P = 24·6,25 = 150 W
  { id: 'ideal-mehrere-lasten', titel: N('Idealer Transformator mit zwei Lasten', 'Transformateur idéal avec deux charges'),
    text: N('Zwei Verbraucher von 100 W und 50 W hängen parallel an der 24-V-Seite. Der Sekundärstrom ist die Summe beider Ströme; der Primärstrom wächst im selben Verhältnis mit.',
      'Deux récepteurs de 100 W et 50 W sont en parallèle côté 24 V. Le courant secondaire est la somme des deux courants ; le courant primaire augmente dans le même rapport.'),
    frage: N('Wie groß ist der Primärstrom, wenn du R2 abklemmst?', 'Quel est le courant primaire si tu débranches R2 ?'),
    schaltung: dazu(standard('Zwei Lasten', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1150, N2: 120 }), B('r1', 'R', 440, 200, 'R1', { R: 5.76 }, 90)),
      [B('r2', 'R', 520, 200, 'R2', { R: 11.52 }, 90)], [[[440, 160], [520, 160]], [[440, 240], [520, 240]]]),
    soll: [{ name: 'P2', groesse: 'i', wert: 6.25 }, { name: 'P1', groesse: 'i', wert: 0.6522 }, { name: 'R2', groesse: 'p', wert: 50 }] },

  // Halogentrafo 230 V/12 V: ü = 1150/60 = 19,17; U_2 = 12,0 V; Lampe 12 V/50 W → I_2 = 50/12 = 4,167 A; I_1 = 4,167/19,17 = 0,2174 A
  { id: 'halogentrafo', titel: N('Halogentransformator 230 V/12 V', 'Transformateur pour halogène 230 V/12 V'),
    text: N('Ein Transformator versorgt eine Halogenlampe 12 V/50 W. Auf der Niederspannungsseite fließt ein großer Strom, im Netz nur ein kleiner.',
      'Un transformateur alimente une lampe halogène 12 V/50 W. Côté basse tension circule un courant important, côté réseau seulement un faible courant.'),
    frage: N('Warum brauchen die Leitungen zur 12-V-Lampe einen größeren Querschnitt als die Netzleitung?', 'Pourquoi les fils vers la lampe 12 V doivent-ils avoir une plus grande section que le câble réseau ?'),
    schaltung: standard('Halogentransformator', G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1150, N2: 60 }), B('e1', 'Lampe', 440, 200, 'E1', { Un: 12, Pn: 50 }, 90)),
    soll: [{ name: 'E1', groesse: 'u', wert: 12.0 }, { name: 'P2', groesse: 'i', wert: 4.167 }, { name: 'P1', groesse: 'i', wert: 0.2174 }] },

  // Teillast (halbe Bemessungslast R = 11,52 Ω), Querzweig für den Laststrom vernachlässigt: R′ = 83,59·11,52 = 963,0 Ω
  // I_1′ = 230/|(42 + 963,0) + j20| = 230/1005,2 = 0,2288 A; U_2 = 0,2288·963,0/9,143 = 24,10 V; P_2 = 24,10²/11,52 = 50,4 W
  // P_1 = P_2 + I_1′²·42 + P_Fe = 50,4 + 2,20 + 4,0 = 56,6 W; η = 50,4/56,6 = 89,0 % (bei Bemessungslast 88 %)
  { id: 'wirkungsgrad-teillast', titel: N('Wirkungsgrad bei Teillast', 'Rendement à charge partielle'),
    text: N('Der Kleintransformator speist nur die halbe Bemessungslast. Die Kupferverluste sinken auf ein Viertel, die Eisenverluste bleiben gleich; der Wirkungsgrad ist sogar etwas besser als bei Volllast.',
      'Le petit transformateur n’alimente que la moitié de sa charge nominale. Les pertes cuivre tombent au quart, les pertes fer restent les mêmes ; le rendement est même un peu meilleur qu’à pleine charge.'),
    frage: N('Bei welcher Last ist der Wirkungsgrad am größten?', 'Pour quelle charge le rendement est-il maximal ?'),
    schaltung: standard('Teillast', G(), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('r1', 'R', 440, 200, 'R1', { R: 11.52 }, 90)),
    soll: [{ name: 'R1', groesse: 'u', wert: 24.10, tol: 0.015 }, { name: 'R1', groesse: 'p', wert: 50.4, tol: 0.02 }, { name: 'T1', groesse: 'p', wert: 56.6, tol: 0.015 }] },

  // Streutrafo (STREU), induktive Last R = 4,608 Ω, L = 11,0 mH (X_L = 3,456 Ω, Z = 5,76 Ω, cos φ = 0,8); Querzweig vernachlässigt
  // Z_k = (5 + 5) + j(31,42 + 31,42) = 10 + j62,83 Ω; Z_Last′ = 83,59·(4,608 + j3,456) = 385,2 + j288,9 Ω
  // I_1′ = 230/|395,2 + j351,7| = 230/529,0 = 0,4348 A; U_2 = 0,4348·481,5/9,143 = 22,90 V (Leerlauf 25,16 V); I_2 = 22,90/5,76 = 3,976 A
  { id: 'real-induktiv', titel: N('Spannungsänderung bei induktiver Last', 'Variation de tension en charge inductive'),
    text: N('Ein Transformator mit merklicher Streuung speist eine ohmsch-induktive Last mit cos φ = 0,8. Die Sekundärspannung sinkt deutlich unter den Leerlaufwert von 25,2 V.',
      'Un transformateur à fuites notables alimente une charge résistive-inductive de cos φ = 0,8. La tension secondaire descend nettement sous la valeur à vide de 25,2 V.'),
    frage: N('Was ändert sich, wenn du L1 durch einen Kondensator ersetzt?', 'Que change-t-il si tu remplaces L1 par un condensateur ?'),
    schaltung: dazu(standard('Induktive Last', G(), B('t1', 'f6.TrafoReal', 240, 200, 'T1', STREU), B('r1', 'R', 480, 160, 'R1', { R: 4.608 })),
      [B('l1', 'L', 560, 200, 'L1', { L: 0.011 }, 90), B('p3', 'VM', 400, 200, 'P3', {}, 90)], [[[520, 160], [560, 160]], [[440, 240], [560, 240]]]),
    zeiger: [{ name: 'P3', groesse: 'u' }, { name: 'P2', groesse: 'i' }],
    soll: [{ name: 'P3', groesse: 'u', wert: 22.90, tol: 0.015 }, { name: 'P2', groesse: 'i', wert: 3.976, tol: 0.015 }] },

  // Gleicher Streutrafo, kapazitive Last R = 4,608 Ω, C = 921 µF (X_C = 3,456 Ω): Z_Last′ = 385,2 − j288,9 Ω
  // I_1′ = 230/|395,2 − j226,1| = 230/455,3 = 0,5052 A; U_2 = 0,5052·481,5/9,143 = 26,60 V > U_20 = 25,16 V; I_2 = 26,60/5,76 = 4,618 A
  { id: 'real-kapazitiv', titel: N('Spannungserhöhung bei kapazitiver Last', 'Élévation de tension en charge capacitive'),
    text: N('Derselbe Transformator speist jetzt eine ohmsch-kapazitive Last. Die Sekundärspannung steigt über den Leerlaufwert, weil der kapazitive Strom an der Streuinduktivität eine Spannung erzeugt, die sich zur Quellenspannung addiert.',
      'Le même transformateur alimente maintenant une charge résistive-capacitive. La tension secondaire dépasse la valeur à vide, car le courant capacitif crée sur l’inductance de fuite une tension qui s’ajoute à celle de la source.'),
    frage: N('Warum kann das bei langen, schwach belasteten Kabeln gefährlich werden?', 'Pourquoi cela peut-il devenir dangereux pour de longs câbles peu chargés ?'),
    schaltung: dazu(standard('Kapazitive Last', G(), B('t1', 'f6.TrafoReal', 240, 200, 'T1', STREU), B('r1', 'R', 480, 160, 'R1', { R: 4.608 })),
      [B('c1', 'C', 560, 200, 'C1', { C: 921e-6 }, 90), B('p3', 'VM', 400, 200, 'P3', {}, 90)], [[[520, 160], [560, 160]], [[440, 240], [560, 240]]]),
    zeiger: [{ name: 'P3', groesse: 'u' }, { name: 'P2', groesse: 'i' }],
    soll: [{ name: 'P3', groesse: 'u', wert: 26.60, tol: 0.015 }, { name: 'P2', groesse: 'i', wert: 4.618, tol: 0.015 }] },

  // Kurzschluss bei Nennspannung: Z_k = 46,52 Ω (siehe Kurzschlussversuch) → I_1k = 230/46,52 = 4,944 A = I_1n/u_k = 0,4348/0,088
  // I_2k = ü·I_1k = 9,143·4,944 = 45,20 A (rund elfmal Nennstrom)
  { id: 'kurzschlussstrom', titel: N('Kurzschlussstrom bei Nennspannung', 'Courant de court-circuit sous tension nominale'),
    text: N('Die Sekundärseite ist bei voller Netzspannung kurzgeschlossen. Den Strom begrenzt nur die Kurzschlussimpedanz; je kleiner u_k, desto größer der Kurzschlussstrom.',
      'Le secondaire est court-circuité sous pleine tension réseau. Seule l’impédance de court-circuit limite le courant ; plus u_k est petit, plus le courant de court-circuit est grand.'),
    frage: N('Wie groß wäre I_k bei einem Transformator mit u_k = 4 %?', 'Quelle serait I_k pour un transformateur avec u_k = 4 % ?'),
    schaltung: sch('Kurzschlussstrom', [G(), B('p1', 'AM', 140, 160, 'P1'), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('p2', 'AM', 360, 200, 'P2', {}, 90)],
      [[[60, 160], [100, 160]], [[180, 160], [200, 160]], [[60, 240], [200, 240]], [[280, 160], [360, 160]], [[280, 240], [360, 240]]]),
    soll: [{ name: 'P1', groesse: 'i', wert: 4.944, tol: 0.015 }, { name: 'P2', groesse: 'i', wert: 45.20, tol: 0.015 }] },

  // Parallelbetrieb zweier gleicher Kleintransformatoren (gleiches ü, gleiches u_k) an R = 2,88 Ω (200 W):
  // je Transformator wirkt R′ = 2·83,59·2,88 = 481,5 Ω wie bei Bemessungslast → U_2 = 23,12 V, I_2 je Transformator = 23,12/5,76 = 4,014 A
  { id: 'parallelbetrieb', titel: N('Parallelbetrieb zweier Transformatoren', 'Fonctionnement en parallèle de deux transformateurs'),
    text: N('Zwei gleiche Transformatoren speisen gemeinsam eine Last von 200 W. Bei gleichem Übersetzungsverhältnis und gleicher Kurzschlussspannung teilen sie sich den Strom genau zur Hälfte.',
      'Deux transformateurs identiques alimentent ensemble une charge de 200 W. Avec le même rapport et la même tension de court-circuit, ils se partagent exactement le courant.'),
    frage: N('Was passiert, wenn T2 eine andere Windungszahl N2 hat?', 'Que se passe-t-il si T2 a un nombre de spires N2 différent ?'),
    schaltung: sch('Parallelbetrieb', [G(), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('t2', 'f6.TrafoReal', 240, 360, 'T2'), B('p2', 'AM', 340, 160, 'P2'), B('p3', 'AM', 340, 320, 'P3'), B('r1', 'R', 560, 200, 'R1', { R: 2.88 }, 90)],
      [[[60, 160], [200, 160]], [[160, 160], [160, 320], [200, 320]], [[60, 240], [200, 240]], [[120, 240], [120, 400], [200, 400]],
        [[280, 160], [300, 160]], [[380, 160], [560, 160]], [[280, 240], [560, 240]], [[280, 320], [300, 320]], [[380, 320], [480, 320], [480, 160]], [[280, 400], [520, 400], [520, 240]]]),
    soll: [{ name: 'P2', groesse: 'i', wert: 4.014, tol: 0.015 }, { name: 'P3', groesse: 'i', wert: 4.014, tol: 0.015 }, { name: 'R1', groesse: 'u', wert: 23.12, tol: 0.015 }] },

  // Mittelanzapfung 230 V/2 × 12 V: ü = 1150/60 = 19,17 je Hälfte → U = 12,0 V; R1 = 12 Ω → 1,0 A; R2 = 6 Ω → 2,0 A
  // Strom im Mittelleiter = I_R2 − I_R1 = 1,0 A; P = 12 + 24 = 36 W → I_1 = 36/230 = 0,1565 A
  { id: 'mittelanzapfung', titel: N('Transformator mit Mittelanzapfung', 'Transformateur à point milieu'),
    text: N('Die Sekundärwicklung hat in der Mitte einen dritten Anschluss: Zwischen Mitte und jedem Ende liegen 12 V, zwischen den Enden 24 V. Im Mittelleiter fließt nur der Unterschied der beiden Lastströme.',
      'Le secondaire possède une prise au milieu : entre le milieu et chaque extrémité on a 12 V, entre les extrémités 24 V. Le conducteur du milieu ne porte que la différence des deux courants de charge.'),
    frage: N('Welcher Strom fließt in P2, wenn R1 und R2 gleich groß sind?', 'Quel courant traverse P2 si R1 et R2 sont égales ?'),
    schaltung: sch('Mittelanzapfung', [G(), B('p1', 'AM', 140, 160, 'P1'), B('t1', 'f6.TrafoMitte', 240, 200, 'T1'), B('p2', 'AM', 340, 200, 'P2'), B('r1', 'R', 440, 200, 'R1', { R: 12 }, 90), B('r2', 'R', 440, 280, 'R2', { R: 6 }, 90)],
      [[[60, 160], [100, 160]], [[180, 160], [200, 160]], [[60, 240], [200, 240]], [[280, 160], [440, 160]], [[280, 200], [300, 200]], [[380, 200], [400, 200], [400, 240], [440, 240]], [[280, 240], [280, 320], [440, 320]]]),
    soll: [{ name: 'P2', groesse: 'i', wert: 1.0 }, { name: 'P1', groesse: 'i', wert: 0.1565 }, { name: 'R2', groesse: 'u', wert: 12.0 }] },

  // Spartrafo 230 V → 180 V (N1 = 230, N2 = 180): R = 36 Ω → I_2 = 180/36 = 5,0 A; I_1 = I_2·N2/N1 = 3,913 A; P = 900 W
  // Im gemeinsamen Wicklungsteil fließt nur I_2 − I_1 = 1,087 A; Bauleistung S_B = S·(1 − U_2/U_1) = 900·0,217 = 195,7 VA
  { id: 'spartrafo', titel: N('Spartransformator', 'Autotransformateur'),
    text: N('Der Spartransformator hat nur eine Wicklung mit Anzapfung; Eingang und Ausgang sind leitend verbunden. Er überträgt 900 W, muss aber nur für einen Bruchteil davon gebaut sein.',
      'L’autotransformateur n’a qu’un enroulement avec une prise ; l’entrée et la sortie sont reliées électriquement. Il transmet 900 W mais ne doit être dimensionné que pour une fraction de cette puissance.'),
    frage: N('Warum darf man einen Spartransformator nicht als Sicherheitstransformator verwenden?', 'Pourquoi ne peut-on pas utiliser un autotransformateur comme transformateur de sécurité ?'),
    schaltung: standard('Spartransformator', G(), B('t1', 'f6.Spartrafo', 240, 200, 'T1', { N1: 230, N2: 180 }), B('r1', 'R', 440, 200, 'R1', { R: 36 }, 90)),
    soll: [{ name: 'R1', groesse: 'u', wert: 180 }, { name: 'P2', groesse: 'i', wert: 5.0 }, { name: 'P1', groesse: 'i', wert: 3.913 }] },

  // Ohne Transformatoren (links): R_Leitung = 2·2 Ω, Last 23 Ω: I = 230/27 = 8,519 A; U_Last = 8,519·23 = 195,9 V; P_V je Leiter = 8,519²·2 = 145,2 W
  // Mit 230 V → 2300 V → 230 V (rechts, ü = 1 : 10 und 10 : 1): Last wirkt auf der Leitung wie 100·23 = 2300 Ω
  // I_L = 2300/(2300 + 4) = 0,9983 A; P_V je Leiter = 0,9983²·2 = 1,993 W; U_Last = 0,9983·2300/10 = 229,6 V
  { id: 'energieuebertragung', titel: N('Energieübertragung mit Hochspannung', 'Transport d’énergie en haute tension'),
    text: N('Links wird die Last über eine Leitung mit 2 × 2 Ω direkt gespeist, rechts wird die Spannung vorher auf 2300 V herauf- und am Ende wieder heruntergesetzt. Vergleiche Lastspannung und Leitungsverluste.',
      'À gauche, la charge est alimentée directement par une ligne de 2 × 2 Ω ; à droite, la tension est d’abord élevée à 2300 V puis abaissée à l’arrivée. Compare la tension de charge et les pertes en ligne.'),
    frage: N('Um welchen Faktor sinken die Verluste, wenn die Spannung verzehnfacht wird?', 'De quel facteur les pertes diminuent-elles si la tension est multipliée par dix ?'),
    schaltung: sch('Energieübertragung', [G(), B('r1', 'R', 160, 160, 'R1', { R: 2 }), B('r2', 'R', 160, 240, 'R2', { R: 2 }), B('r3', 'R', 240, 200, 'R3', { R: 23 }, 90),
      B('g2', 'UW', 360, 200, 'G2', { U: 230 }), B('t1', 'f6.Trafo', 440, 200, 'T1', { N1: 100, N2: 1000 }), B('r4', 'R', 560, 160, 'R4', { R: 2 }), B('r5', 'R', 560, 240, 'R5', { R: 2 }),
      B('t2', 'f6.Trafo', 680, 200, 'T2', { N1: 1000, N2: 100 }), B('r6', 'R', 800, 200, 'R6', { R: 23 }, 90)],
      [[[60, 160], [120, 160]], [[200, 160], [240, 160]], [[60, 240], [120, 240]], [[200, 240], [240, 240]],
        [[360, 160], [400, 160]], [[360, 240], [400, 240]], [[480, 160], [520, 160]], [[600, 160], [640, 160]], [[480, 240], [520, 240]], [[600, 240], [640, 240]], [[720, 160], [800, 160]], [[720, 240], [800, 240]]]),
    soll: [{ name: 'R3', groesse: 'u', wert: 195.9 }, { name: 'R1', groesse: 'p', wert: 145.2 }, { name: 'R6', groesse: 'u', wert: 229.6 }, { name: 'R4', groesse: 'p', wert: 1.993 }] },

  // Stromwandler 100 A/5 A (N1 = 1, N2 = 20): Laststrom I_1 = 230/4,6 = 50 A; I_2 = I_1·N1/N2 = 50/20 = 2,5 A
  // Sekundär nahezu kurzgeschlossen (Strommesser) → Spannung an der Primärwicklung ≈ 0
  { id: 'stromwandler', titel: N('Stromwandler', 'Transformateur de courant'),
    text: N('Die Primärwicklung des Stromwandlers liegt mit einer Windung in Reihe mit der Last, die Sekundärwicklung speist den Strommesser P2. P2 zeigt den Laststrom im Verhältnis 20 : 1 verkleinert.',
      'Le primaire du transformateur de courant, une seule spire, est en série avec la charge ; le secondaire alimente l’ampèremètre P2. P2 indique le courant de charge réduit dans le rapport 20 : 1.'),
    frage: N('Warum darf man den Sekundärkreis eines Stromwandlers im Betrieb nie öffnen?', 'Pourquoi ne faut-il jamais ouvrir le secondaire d’un transformateur de courant en service ?'),
    schaltung: sch('Stromwandler', [G(), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 1, N2: 20 }), B('r1', 'R', 140, 240, 'R1', { R: 4.6 }), B('p2', 'AM', 340, 200, 'P2', {}, 90)],
      [[[60, 160], [200, 160]], [[60, 240], [100, 240]], [[180, 240], [200, 240]], [[280, 160], [340, 160]], [[280, 240], [340, 240]]]),
    soll: [{ name: 'R1', groesse: 'i', wert: 50 }, { name: 'P2', groesse: 'i', wert: 2.5 }, { name: 'T1', groesse: 'u', wert: 0, abs: 0.05 }] },

  // Spannungswandler 10 kV/100 V (N1/N2 = 100): U_2 = 10000/100 = 100 V
  { id: 'spannungswandler', titel: N('Spannungswandler', 'Transformateur de tension'),
    text: N('Ein Spannungswandler setzt die Mittelspannung von 10 kV auf 100 V herab, damit ein gewöhnlicher Spannungsmesser gefahrlos messen kann. Der Messwert wird mit ü = 100 zurückgerechnet.',
      'Un transformateur de tension abaisse la moyenne tension de 10 kV à 100 V, pour qu’un voltmètre ordinaire puisse mesurer sans danger. La valeur est recalculée avec ü = 100.'),
    frage: N('Warum darf man die Sekundärseite eines Spannungswandlers nicht kurzschließen?', 'Pourquoi ne faut-il pas court-circuiter le secondaire d’un transformateur de tension ?'),
    schaltung: sch('Spannungswandler', [G(10000), B('p1', 'VM', 140, 200, 'P1', {}, 90), B('t1', 'f6.Trafo', 240, 200, 'T1', { N1: 10000, N2: 100 }), B('p2', 'VM', 340, 200, 'P2', {}, 90)],
      [[[60, 160], [140, 160]], [[140, 160], [200, 160]], [[60, 240], [140, 240]], [[140, 240], [200, 240]], [[280, 160], [340, 160]], [[280, 240], [340, 240]]]),
    soll: [{ name: 'P2', groesse: 'u', wert: 100 }, { name: 'P1', groesse: 'u', wert: 10000 }] },

  // Yy0, N1/N2 = 1000/500 = 2 je Schenkel: U_2U,N = 230/2 = 115 V∠0° (phasengleich); Last 23 Ω → I_2 = 5,0 A, I_1 = 2,5 A
  // P1 zwischen L1 und 2U (2N mit N verbunden): |230∠0° − 115∠0°| = 115 V
  { id: 'drehtrafo-yy0', titel: N('Drehstromtransformator Yy0', 'Transformateur triphasé Yy0'),
    text: N('Drei Übertrager bilden einen Drehstromtransformator in Stern-Stern-Schaltung. Primär- und Sekundärspannungen sind phasengleich (Kennzahl 0); das Zeigerbild zeigt U_1N und U_2N in derselben Richtung.',
      'Trois transformateurs monophasés forment un transformateur triphasé étoile-étoile. Les tensions primaires et secondaires sont en phase (indice 0) ; le diagramme montre U_1N et U_2N dans la même direction.'),
    frage: N('Was zeigt P1 an, wenn N1 = N2 ist?', 'Qu’indique P1 si N1 = N2 ?'),
    schaltung: drehstrom('Drehstromtransformator Yy0', 'f6.DrehtrafoYy0', { N1: 1000, N2: 500 }),
    zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'E1', groesse: 'u' }],
    soll: [{ name: 'E1', groesse: 'u', wert: 115 }, { name: 'E1', groesse: 'i', wert: 5.0 }, { name: 'P1', groesse: 'u', wert: 115 }] },

  // Dy5, N1/N2 = 1732/1000: Schenkel primär an U_L = 398,37 V → U_2U,N = 398,37/1,732 = 230,0 V; Last 23 Ω → I_2 = 10,0 A
  // U_2U,N = −U_1U1V/ü = 230∠(30° − 180°) = 230∠−150° → eilt U_1U,N um 150° = 5 · 30° nach (Kennzahl 5)
  // P1 zwischen L1 und 2U: |230∠0° − 230∠−150°| = 2·230·sin 75° = 444,3 V
  { id: 'drehtrafo-dy5', titel: N('Drehstromtransformator Dy5 (Phasenlage 150°)', 'Transformateur triphasé Dy5 (déphasage 150°)'),
    text: N('Primär in Dreieck, sekundär in Stern: Jede Sekundärspannung ist um 150° gegen die zugehörige Primärsternspannung gedreht. Das ist die übliche Schaltung von Ortsnetztransformatoren.',
      'Primaire en triangle, secondaire en étoile : chaque tension secondaire est tournée de 150° par rapport à la tension simple primaire correspondante. C’est le couplage habituel des transformateurs de distribution.'),
    frage: N('Warum darf man einen Dy5- und einen Yy0-Transformator nicht parallel schalten?', 'Pourquoi ne peut-on pas mettre en parallèle un transformateur Dy5 et un Yy0 ?'),
    schaltung: drehstrom('Drehstromtransformator Dy5', 'f6.DrehtrafoDy5', { N1: 1732, N2: 1000 }),
    zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'E1', groesse: 'u' }],
    soll: [{ name: 'E1', groesse: 'u', wert: 230.0 }, { name: 'E1', groesse: 'i', wert: 10.0 }, { name: 'P1', groesse: 'u', wert: 444.3 }] },
  ];
}

// ------------------------------------------------------------------ Erweiterung 0.11: Wirkungsgrad-Maximum, Dy5 mit einphasiger Last
// Größter Wirkungsgrad, wenn Kupfer- und Eisenverluste gleich sind (Kleintransformator wie oben, Querzweig für den Laststrom vernachlässigt)
// P_Fe = U_1²/R_Fe = 230²/13 225 = 4,00 W; R_k = R1 + ü² · R2 = 21 + 83,59 · 0,2512 = 42 Ω; X_k = 2 · 2π · 50 · 0,03183 = 20 Ω
// P_Cu = P_Fe → I_1′ = √(4,00 W/42 Ω) = 0,3086 A; |Z| = 230/0,3086 = 745,3 Ω → 42 + R′ = √(745,3² − 20²) = 745,0 Ω → R′ = 703,0 Ω
// R = R′/ü² = 703,0/83,59 = 8,41 Ω; U_2 = I_1′ · R′/ü = 0,3086 · 703,0/9,143 = 23,73 V; P_2 = 23,73²/8,41 = 66,95 W
// P_1 = 66,95 + 4,00 + 4,00 = 74,95 W; η = 89,3 % (Bemessungslast 88 %, halbe Last 89,0 %)
beispiele.push({ id: 'wirkungsgrad-maximum', titel: N('Größter Wirkungsgrad: Kupferverluste gleich Eisenverluste', 'Rendement maximal : pertes cuivre égales aux pertes fer'),
  text: N('Die Last ist so gewählt, dass die Kupferverluste in den Wicklungen genau so groß sind wie die Eisenverluste im Kern (je 4 W). Bei dieser Belastung von etwa 70 % der Bemessungsleistung arbeitet der Transformator mit dem besten Wirkungsgrad.',
    'La charge est choisie de sorte que les pertes cuivre dans les enroulements soient exactement égales aux pertes fer dans le noyau (4 W chacune). Avec cette charge d’environ 70 % de la puissance nominale, le transformateur fonctionne avec le meilleur rendement.'),
  frage: N('Warum legt man Verteiltransformatoren auf ihr Wirkungsgrad-Maximum bei Teillast aus?', 'Pourquoi dimensionne-t-on les transformateurs de distribution pour un rendement maximal à charge partielle ?'),
  schaltung: standard('Wirkungsgrad-Maximum', G(), B('t1', 'f6.TrafoReal', 240, 200, 'T1'), B('r1', 'R', 440, 200, 'R1', { R: 8.41 }, 90)),
  zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'P1', groesse: 'i' }, { name: 'R1', groesse: 'u' }, { name: 'P2', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'u', wert: 23.73, tol: 0.015 }, { name: 'R1', groesse: 'p', wert: 66.95, tol: 0.02 }, { name: 'T1', groesse: 'p', wert: 74.95, tol: 0.015 }] });

// Dy5 (N1/N2 = 1732/1000) mit einer einzigen Last R1 = 23 Ω zwischen 2U und 2N; 2V und 2W nur mit Spannungsmessern
// U_2U,N = U_1U1V/ü = 398,4 V/1,732 = 230 V → I_2U = 10 A. Der Schenkel U liegt primär an 1U–1V: I_Wicklung = 10 A/1,732 = 5,774 A
// Außenleiterströme: I_1U = I_1V = 5,774 A (gegenphasig), I_1W = 0 – die einphasige Last belastet nur zwei Außenleiter, aber gleichmäßiger als bei Yy0
// Die unbelasteten Stränge behalten 230 V (idealer Transformator)
beispiele.push({ id: 'dy5-einphasig', titel: N('Dy5 mit einphasiger Last', 'Dy5 avec charge monophasée'),
  text: N('Nur der Strang 2U ist belastet. Weil die Primärwicklung des Schenkels U zwischen den Außenleitern L1 und L2 liegt, führen genau diese beiden Leiter den Strom, L3 bleibt stromlos. Deshalb verträgt der Dy5-Transformator einphasige Lasten im Ortsnetz gut.',
    'Seule la phase 2U est chargée. Comme l’enroulement primaire de la colonne U est branché entre les phases L1 et L2, ce sont exactement ces deux conducteurs qui portent le courant ; L3 reste sans courant. C’est pourquoi le transformateur Dy5 supporte bien les charges monophasées du réseau de distribution.'),
  frage: N('Welche Außenleiter führen Strom, wenn nur 2V belastet wird?', 'Quelles phases portent du courant si seule 2V est chargée ?'),
  schaltung: sch('Dy5 einphasig', [B('g1', 'f5.Quelle', 60, 200, 'G1'), B('p1', 'AM', 200, 140, 'P1'), B('p2', 'AM', 200, 180, 'P2'), B('p3', 'AM', 200, 220, 'P3'),
    B('t1', 'f6.DrehtrafoDy5', 360, 180, 'T1', { N1: 1732, N2: 1000 }), B('p5', 'VM', 480, 240, 'P5', {}, 90), B('p4', 'VM', 540, 240, 'P4', {}, 90), B('r1', 'R', 600, 220, 'R1', { R: 23 }, 90)],
  [[[100, 140], [160, 140]], [[240, 140], [300, 140]], [[100, 180], [160, 180]], [[240, 180], [300, 180]], [[100, 220], [160, 220]], [[240, 220], [300, 220]],
    [[420, 120], [600, 120], [600, 180]], [[420, 160], [540, 160], [540, 200]], [[420, 200], [480, 200]], [[420, 240], [440, 240], [440, 320]],
    [[100, 260], [120, 260], [120, 320], [600, 320], [600, 260]], [[480, 280], [480, 320]], [[540, 280], [540, 320]]]),
  zeiger: [{ name: 'G1', groesse: 'u' }, { name: 'R1', groesse: 'u' }, { name: 'P1', groesse: 'i' }, { name: 'P2', groesse: 'i' }],
  soll: [{ name: 'R1', groesse: 'u', wert: 230 }, { name: 'R1', groesse: 'i', wert: 10 }, { name: 'P1', groesse: 'i', wert: 10 / 1.732 }, { name: 'P2', groesse: 'i', wert: 10 / 1.732 },
    { name: 'P3', groesse: 'i', wert: 0, abs: 1e-3 }, { name: 'P4', groesse: 'u', wert: 230 }, { name: 'P5', groesse: 'u', wert: 230 }] });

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
  'f6.spartrafo': { de: { titel: 'Spartransformator', was: 'Transformator mit nur einer Wicklung und Anzapfung; Ein- und Ausgang sind leitend verbunden.',
    formel: 'U_1/U_2 = N1/N2; Bauleistung S_B = S · (1 − U_2/U_1)', verhalten: 'Im gemeinsamen Wicklungsteil fließt nur die Differenz von Eingangs- und Ausgangsstrom; der Rest der Leistung fließt leitend durch.',
    einsatz: 'Stelltransformatoren, Anpassen von Netzspannungen mit kleinem Unterschied, Anlasstransformatoren.', fehler: 'Ihn als Trenn- oder Sicherheitstransformator einsetzen: Es gibt keine galvanische Trennung.' } },
  'f6.trafoMitte': { de: { titel: 'Transformator mit Mittelanzapfung', was: 'Zwei gleiche Sekundärwicklungen in Reihe; der gemeinsame Punkt ist als dritter Anschluss herausgeführt.',
    formel: 'U_s1,m = U_m,s2 = U_1 · N2/N1; U_s1,s2 = 2 · U_1 · N2/N1; I_m = I_unten − I_oben', verhalten: 'Bei gleicher Belastung beider Hälften ist der Mittelleiter stromlos.',
    einsatz: 'Netzteile mit symmetrischer Spannung (±12 V), Mittelpunkt-Gleichrichter.', fehler: 'Die Spannung zwischen den Enden mit der Spannung einer Hälfte verwechseln.' } },
  'f6.drehstromtrafo': { de: { titel: 'Drehstromtransformator', was: 'Drei Wicklungspaare auf drei Schenkeln; primär und sekundär in Stern (Y, y), Dreieck (D, d) oder Zickzack geschaltet.',
    formel: 'Kennzahl · 30° = Phasenverschiebung U_1N → U_2N; Dy: U_1L/U_2L = √3 · N1/N2', verhalten: 'Bei Yy0 sind Primär- und Sekundärspannung phasengleich, bei Dy5 eilt die Sekundärspannung um 150° nach.',
    einsatz: 'Ortsnetztransformatoren (meist Dy5), Kraftwerks- und Netzkupplungstransformatoren.', fehler: 'Transformatoren verschiedener Kennzahl parallel schalten: Es fließen sehr große Ausgleichsströme.' } },
  'f6.wirkungsgrad': { de: { titel: 'Wirkungsgrad des Transformators', was: 'Verhältnis von abgegebener zu aufgenommener Wirkleistung; Verluste sind Eisen- und Kupferverluste.',
    formel: 'η = P_2/(P_2 + P_Fe + P_Cu); P_Cu ~ (Last)², P_Fe ≈ konstant', verhalten: 'Der Wirkungsgrad ist am größten, wenn Kupfer- und Eisenverluste gleich groß sind.',
    einsatz: 'Auslegung von Netztransformatoren, die meist im Teillastbereich laufen.', fehler: 'Annehmen, dass der Wirkungsgrad bei Volllast immer am besten ist.' } },
  'f6.spannungsaenderung': { de: { titel: 'Spannungsänderung unter Last', was: 'Unterschied zwischen Leerlauf- und Lastspannung, verursacht durch Wicklungswiderstand und Streuinduktivität.',
    formel: 'ΔU ≈ I · (R_k · cos φ + X_k · sin φ) (auf eine Seite bezogen)', verhalten: 'Bei induktiver Last sinkt die Spannung stark, bei kapazitiver Last kann sie über den Leerlaufwert steigen.',
    einsatz: 'Bemessen von Transformatoren und Netzen, Blindleistungskompensation.', fehler: 'Nur mit dem Wicklungswiderstand rechnen und die Streuung vergessen.' } },
  'f6.parallelbetrieb': { de: { titel: 'Parallelbetrieb von Transformatoren', was: 'Mehrere Transformatoren speisen gemeinsam dieselbe Sammelschiene.',
    formel: 'Bedingungen: gleiche Übersetzung, gleiche Kennzahl, ähnliche u_k (Abweichung ≤ 10 %), Leistungsverhältnis ≤ 3 : 1', verhalten: 'Die Last teilt sich umgekehrt zu den Kurzschlussspannungen auf.',
    einsatz: 'Erhöhen der Leistung einer Station, Reserve bei Ausfall eines Transformators.', fehler: 'Verschiedene Übersetzungen parallel schalten: Schon im Leerlauf fließt ein Ausgleichsstrom.' } },
  'f6.energieuebertragung': { de: { titel: 'Energieübertragung mit Hochspannung', was: 'Die Spannung wird für den Transport herauf- und beim Verbraucher wieder heruntergesetzt.',
    formel: 'P_V = I² · R_L; bei gleicher Leistung I ~ 1/U → P_V ~ 1/U²', verhalten: 'Zehnfache Spannung bedeutet ein Hundertstel der Leitungsverluste.',
    einsatz: 'Übertragungs- und Verteilnetze (380 kV, 220 kV, 65 kV, 20 kV, 400 V).', fehler: 'Die Verluste mit U²/R_L rechnen: Maßgebend ist der Spannungsfall auf der Leitung, nicht die Netzspannung.' } },
  'f6.messwandler': { de: { titel: 'Messwandler', was: 'Transformatoren, die große Ströme oder hohe Spannungen auf messbare Werte (5 A, 1 A bzw. 100 V) umsetzen und trennen.',
    formel: 'Stromwandler: I_2 = I_1 · N1/N2; Spannungswandler: U_2 = U_1 · N2/N1', verhalten: 'Der Stromwandler arbeitet fast im Kurzschluss, der Spannungswandler fast im Leerlauf.',
    einsatz: 'Zähler und Schutzgeräte in Mittel- und Hochspannungsanlagen, Strommessung großer Ströme.', fehler: 'Einen Stromwandler sekundär offen lassen: Es entstehen gefährlich hohe Spannungen.' } },
  'f6.trenntrafo': { de: { titel: 'Trenntransformator (Schutztrennung)', was: 'Transformator mit ü = 1 und verstärkter Isolierung; der Sekundärkreis hat keine Verbindung zur Erde.',
    formel: 'U_2 = U_1; Körperstrom bei Berührung eines Leiters: I_K ≈ 0', verhalten: 'Berührt man einen Sekundärleiter, schließt sich kein Stromkreis über die Erde.',
    einsatz: 'Arbeiten in engen leitfähigen Räumen, Rasiersteckdosen, Prüfplätze.', fehler: 'Mehrere Geräte anschließen: Bei zwei Fehlern an verschiedenen Leitern ist der Schutz aufgehoben.' } },
};

// Themen-Steckbrief je Beispiel (erscheint beim Laden im Reiter Steckbrief)
const THEMA = { 'ideal-ohmsch': 'f6.uebersetzung', widerstandstransformation: 'f6.uebersetzung', leerlauf: 'f6.leerlauf', kurzschluss: 'f6.kurzschluss',
  'real-last': 'f6.trafoReal', trenntransformator: 'f6.trafo', lautsprecher: 'f6.uebersetzung', klingeltrafo: 'f6.trafoReal' };
Object.assign(THEMA, { 'ideal-aufwaerts': 'f6.uebersetzung', 'uebersetzung-messen': 'f6.uebersetzung', 'ideal-mehrere-lasten': 'f6.trafo', halogentrafo: 'f6.trafo',
  'wirkungsgrad-teillast': 'f6.wirkungsgrad', 'wirkungsgrad-maximum': 'f6.wirkungsgrad', 'dy5-einphasig': 'f6.drehstromtrafo', 'real-induktiv': 'f6.spannungsaenderung', 'real-kapazitiv': 'f6.spannungsaenderung', kurzschlussstrom: 'f6.kurzschluss',
  parallelbetrieb: 'f6.parallelbetrieb', mittelanzapfung: 'f6.trafoMitte', spartrafo: 'f6.spartrafo', energieuebertragung: 'f6.energieuebertragung',
  stromwandler: 'f6.messwandler', spannungswandler: 'f6.messwandler', 'drehtrafo-yy0': 'f6.drehstromtrafo', 'drehtrafo-dy5': 'f6.drehstromtrafo', trenntransformator: 'f6.trenntrafo', klingeltrafo: 'f6.trafo' });
for (const b of beispiele) b.steckbrief = THEMA[b.id] ?? b.steckbrief;

// ------------------------------------------------------------------ Bibliothek: Thema, Stufe, Stichworte; Reihenfolge
const TH = { ideal: N('Idealer Transformator', 'Transformateur idéal'), real: N('Realer Transformator', 'Transformateur réel'),
  praxis: N('Transformatoren in der Praxis', 'Transformateurs dans la pratique'), uebertragung: N('Energieübertragung und Messwandler', 'Transport d’énergie et transformateurs de mesure'),
  drehstrom: N('Drehstromtransformator', 'Transformateur triphasé') };
const BIB = [
  ['ideal-ohmsch', 'ideal', 1, ['Transformator', 'Trafo', 'abwärts', 'Übersetzungsverhältnis', 'Windungszahl', '230 V auf 24 V']],
  ['ideal-aufwaerts', 'ideal', 1, ['Transformator', 'aufwärts', 'hochtransformieren', 'Spannung erhöhen', 'Übersetzungsverhältnis']],
  ['uebersetzung-messen', 'ideal', 1, ['Übersetzungsverhältnis', 'messen', 'Windungszahl bestimmen', 'Spannungsmesser', 'ü']],
  ['ideal-mehrere-lasten', 'ideal', 1, ['mehrere Verbraucher', 'Parallelschaltung', 'Primärstrom', 'Sekundärstrom', 'Leistung']],
  ['widerstandstransformation', 'ideal', 2, ['Widerstandstransformation', 'ü hoch zwei', 'Impedanz', 'Ersatzwiderstand primär']],
  ['lautsprecher', 'ideal', 3, ['Anpassung', 'Leistungsanpassung', 'Lautsprecher', 'Ausgangsübertrager', 'Verstärker']],
  ['leerlauf', 'real', 2, ['Leerlaufversuch', 'Leerlaufstrom', 'Eisenverluste', 'Magnetisierungsstrom', 'Leerlaufspannung']],
  ['kurzschluss', 'real', 2, ['Kurzschlussversuch', 'Kurzschlussspannung', 'u_k', 'Kupferverluste', 'Nennstrom']],
  ['real-last', 'real', 2, ['realer Transformator', 'Belastung', 'Spannungsfall', 'Wirkungsgrad', 'Ersatzschaltbild']],
  ['wirkungsgrad-teillast', 'real', 2, ['Wirkungsgrad', 'Teillast', 'halbe Last', 'Kupferverluste', 'Eisenverluste']],
  ['wirkungsgrad-maximum', 'real', 3, ['Wirkungsgrad', 'Maximum', 'Kupferverluste gleich Eisenverluste', 'optimale Last', 'Teillast']],
  ['real-induktiv', 'real', 2, ['Spannungsänderung', 'induktive Last', 'Streuung', 'Spannungsfall', 'cos phi']],
  ['real-kapazitiv', 'real', 3, ['Spannungserhöhung', 'kapazitive Last', 'Spannung steigt', 'Streuinduktivität', 'Ferranti']],
  ['kurzschlussstrom', 'real', 3, ['Kurzschlussstrom', 'Dauerkurzschlussstrom', 'u_k', 'Kurzschluss bei Nennspannung']],
  ['parallelbetrieb', 'real', 3, ['Parallelbetrieb', 'zwei Transformatoren', 'Lastaufteilung', 'gleiche Kurzschlussspannung']],
  ['klingeltrafo', 'praxis', 1, ['Klingeltransformator', 'Klingeltrafo', 'Türklingel', 'Kleinspannung', '8 V']],
  ['halogentrafo', 'praxis', 1, ['Halogentrafo', 'Halogenlampe', '12 V', 'Kleinspannung', 'Lampentrafo']],
  ['trenntransformator', 'praxis', 2, ['Trenntransformator', 'Schutztrennung', 'Trenntrafo', 'galvanische Trennung', 'Körperstrom']],
  ['mittelanzapfung', 'praxis', 2, ['Mittelanzapfung', 'zwei Sekundärwicklungen', 'Netzteil', 'symmetrische Spannung', 'Mittelleiter']],
  ['spartrafo', 'praxis', 2, ['Spartransformator', 'Spartrafo', 'Autotransformator', 'Stelltrafo', 'Bauleistung', 'Durchgangsleistung']],
  ['energieuebertragung', 'uebertragung', 2, ['Energieübertragung', 'Hochspannung', 'Leitungsverluste', 'Fernleitung', 'hochtransformieren']],
  ['stromwandler', 'uebertragung', 2, ['Stromwandler', 'Messwandler', 'Strommessung', '100/5 A', 'Zangenstrom']],
  ['spannungswandler', 'uebertragung', 2, ['Spannungswandler', 'Messwandler', 'Mittelspannung', 'Spannungsmessung', '10 kV']],
  ['drehtrafo-yy0', 'drehstrom', 3, ['Drehstromtransformator', 'Stern-Stern', 'Yy0', 'Schaltgruppe', 'Kennzahl']],
  ['drehtrafo-dy5', 'drehstrom', 3, ['Drehstromtransformator', 'Dreieck-Stern', 'Dy5', 'Schaltgruppe', 'Phasenverschiebung 150°', 'Ortsnetztrafo']],
  ['dy5-einphasig', 'drehstrom', 3, ['Dy5', 'einphasige Last', 'Schieflast', 'Außenleiterströme', 'Ortsnetztrafo']],
];
{ const nach = new Map(beispiele.map((b) => [b.id, b])), neu = BIB.map(([id, th, stufe, stichworte]) => Object.assign(nach.get(id), { thema: TH[th], stufe, stichworte }));
  if (neu.length !== beispiele.length) throw new Error('f6: Bibliotheksliste unvollständig');
  beispiele.splice(0, beispiele.length, ...neu); }

export default {
  id: 'f6', name: N('Transformator', 'Transformateur'),
  gruppen: [{ id: 'f6.trafo', name: N('Transformatoren', 'Transformateurs') }],
  bauteile, beispiele, steckbriefe,
};
