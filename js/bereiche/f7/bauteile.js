// Bereich Elektronik: Halbleiter-Bauteile (Schaltzeichen EN 60617, Anschlüsse im Raster 20).
// Kennbuchstaben wie in den Schulbüchern: D Dioden und Gleichrichter, T Transistoren und Thyristoren, N Operationsverstärker.
import { L, R, K, P, T, pfeil } from '../../core/symbol.js';

const N = (de, fr) => ({ de, fr });
const W = [{ id: 'a', x: -40, y: 0 }, { id: 'k', x: 40, y: 0 }];            // Diode waagrecht: Anode links, Katode rechts
const kl = (an) => (an ? 'aktiv' : '');
const zust = (lauf) => lauf?.w?.zust;

// Diodenkörper waagrecht zwischen (-40,0) und (40,0); balken = Zusatz am Katodenbalken
const diodeBild = (an, balken = L(10, -10, 10, 10, kl(an))) =>
  L(-40, 0, -10, 0) + L(10, 0, 40, 0) + P('M-10 -10 L10 0 L-10 10 Z', kl(an)) + balken;

const pUF = (std) => ({ id: 'UF', name: N('Schleusenspannung U_F', 'Tension de seuil U_F'), einheit: 'V', std, min: 0 });

// LED-Farben → Schleusenspannung
const LED_UF = { rot: 1.8, gelb: 2.0, gruen: 2.2, blau: 3.0, weiss: 3.2 };
const LED_WAHL = [{ w: 'rot', name: N('Rot (1,8 V)', 'Rouge (1,8 V)') }, { w: 'gelb', name: N('Gelb (2,0 V)', 'Jaune (2,0 V)') },
  { w: 'gruen', name: N('Grün (2,2 V)', 'Vert (2,2 V)') }, { w: 'blau', name: N('Blau (3,0 V)', 'Bleu (3,0 V)') }, { w: 'weiss', name: N('Weiß (3,2 V)', 'Blanc (3,2 V)') }];

// Gleichrichterblock: Rechteck mit Diagonale, ~ oben links und = unten rechts (EN 60617), leuchtet, sobald eine Diode leitet.
// Die Bauform (M1, B2, B6) steht klein unter dem =; die Anschlüsse beschriften ~, + und − außen an den Zuleitungen.
const blockBild = (b, lauf, ids, h, text) => {
  const an = !!lauf && ids.some((x) => lauf.sim.wert(x ? b.id + '.' + x : b.id)?.zust === 'durch');
  return R(-22, -h, 44, 2 * h, kl(an)) + L(-22, h, 22, -h) + T(-10, -h + 15, '~', { gr: 16 }) + T(11, h - 15, '=', { gr: 16 }) + T(11, h - 3, text, { gr: 8 });
};
const anschluss = (x, y, z) => T(x, y - 4, z, { gr: 11 });          // Kennzeichen über der Zuleitung
const wechselPins = (...ys) => ys.map((y) => anschluss(-32, y, '~')).join('');
const plusMinus = (yp, yn) => anschluss(32, yp, '+') + anschluss(32, yn, '−');

// Bipolartransistor: Basis (-40,0), oben/unten (20,∓40); bei NPN Emitter unten, bei PNP Emitter oben
const bipolarBild = (pnp, an) => {
  const c = kl(an);
  return K(4, 0, 24) + L(-40, 0, -6, 0) + L(-6, -14, -6, 14) + L(-6, -7, 20, -22, c) + L(20, -22, 20, -40, c) + L(-6, 7, 20, 22, c) + L(20, 22, 20, 40, c)
    + (pnp ? pfeil(20, -22, 3, -12, c) : pfeil(-6, 7, 13, 18, c));
};
// MOSFET (Anreicherung): Gate (-40,0), oben/unten (20,∓40); N-Kanal Drain oben, P-Kanal Source oben
const mosfetBild = (pk, an, invers) => {
  const c = kl(an), sOben = pk;
  return L(-40, 0, -12, 0) + L(-12, -14, -12, 14) + L(-4, -16, -4, -8, c) + L(-4, -4, -4, 4, c) + L(-4, 8, -4, 16, c)
    + L(-4, -12, 20, -12, c) + L(20, -12, 20, -40, c) + L(-4, 12, 20, 12, c) + L(20, 12, 20, 40, c)
    + L(-4, 0, 20, 0) + (sOben ? L(20, 0, 20, -12) : L(20, 0, 20, 12)) + (pk ? pfeil(-4, 0, 14, 0) : pfeil(18, 0, -3, 0))
    + (invers ? L(20, -26, 34, -26) + L(34, -26, 34, -6) + L(28, -6, 40, -6) + P('M28 6 L40 6 L34 -6 Z') + L(34, 6, 34, 26) + L(34, 26, 20, 26) : '');
};
const igbtBild = (an) => {
  const c = kl(an);
  return L(-40, 0, -12, 0) + L(-12, -14, -12, 14) + L(-4, -14, -4, 14, c) + L(-4, -7, 20, -22, c) + L(20, -22, 20, -40, c)
    + L(-4, 7, 20, 22, c) + L(20, 22, 20, 40, c) + pfeil(-4, 7, 15, 19, c);
};

const transPins = (oben, unten, st = 'b') => [{ id: st, x: -40, y: 0 }, { id: oben, x: 20, y: -40 }, { id: unten, x: 20, y: 40 }];
const pB = { id: 'B', name: N('Stromverstärkung B', 'Gain en courant B'), einheit: '', std: 100, min: 1 };
const pUBE = { id: 'UBE', name: N('Basis-Emitter-Spannung U_BE', 'Tension base-émetteur U_BE'), einheit: 'V', std: 0.7, min: 0 };
const pUCEsat = { id: 'UCEsat', name: N('Sättigungsspannung U_CEsat', 'Tension de saturation U_CEsat'), einheit: 'V', std: 0.2, min: 0 };
const pUth = (std) => ({ id: 'Uth', name: N('Schwellenspannung U_th', 'Tension de seuil U_th'), einheit: 'V', std, min: 0 });
const pRon = { id: 'Ron', name: N('Einschaltwiderstand R_DSon', 'Résistance à l’état passant R_DSon'), einheit: 'Ω', std: 0.05, min: 0.0001 };
const pInv = { id: 'invers', name: N('Inversdiode', 'Diode de corps'), art: 'bool', std: true };

const bauteile = [
  // ------------------------------------------------------------ Dioden
  { typ: 'f7.D', kb: 'D', name: N('Diode', 'Diode'), gruppe: 'dioden', steckbrief: 'f7.diode', pins: W, box: [-40, -12, 40, 12],
    param: [pUF(0.7)],
    netz: (b, k) => [{ art: 'D', a: k('a'), k: k('k'), UF: b.p.UF, rF: 0.01 }],
    zeichne: (b, lauf) => diodeBild(zust(lauf) === 'durch') },
  { typ: 'f7.Z', kb: 'D', name: N('Z-Diode', 'Diode Zener'), gruppe: 'dioden', steckbrief: 'f7.zdiode', pins: W, box: [-40, -12, 40, 12],
    param: [{ id: 'UZ', name: N('Z-Spannung U_Z', 'Tension Zener U_Z'), einheit: 'V', std: 5.1, min: 0.1 },
      { id: 'rZ', name: N('Z-Widerstand r_Z', 'Résistance dynamique r_Z'), einheit: 'Ω', std: 1, min: 0.001 }, pUF(0.7)],
    netz: (b, k) => [{ art: 'D', a: k('a'), k: k('k'), UF: b.p.UF, rF: 0.01, UZ: b.p.UZ, rZ: b.p.rZ }],
    zeichne: (b, lauf) => { const an = !!zust(lauf) && zust(lauf) !== 'aus'; return diodeBild(an, L(10, -10, 10, 10, kl(an)) + L(10, 10, 16, 10, kl(an)) + L(4, -10, 10, -10, kl(an))); } },
  { typ: 'f7.LED', kb: 'D', name: N('Leuchtdiode (LED)', 'Diode électroluminescente (LED)'), gruppe: 'dioden', steckbrief: 'f7.led', pins: W, box: [-40, -26, 40, 16],
    param: [{ id: 'farbe', name: N('Farbe', 'Couleur'), art: 'wahl', std: 'rot', wahl: LED_WAHL },
      { id: 'In', name: N('Bemessungsstrom I_N', 'Courant assigné I_N'), einheit: 'A', std: 0.02, min: 0.001 }],
    netz: (b, k) => [{ art: 'D', a: k('a'), k: k('k'), UF: LED_UF[b.p.farbe] ?? 2, rF: 0.01 }],
    zeichne: (b, lauf) => {
      const h = lauf?.w ? Math.min(1, Math.max(0, lauf.w.i) / (b.p?.In || 0.02)) : 0;
      return `<circle cx="0" cy="0" r="15" class="leucht" style="--hell:${h.toFixed(2)}"/>` + diodeBild(zust(lauf) === 'durch') + pfeil(2, -12, 12, -22) + pfeil(9, -9, 19, -19);
    } },
  { typ: 'f7.Schottky', kb: 'D', name: N('Schottky-Diode', 'Diode Schottky'), gruppe: 'dioden', steckbrief: 'f7.schottky', pins: W, box: [-40, -12, 40, 12],
    param: [pUF(0.3)],
    netz: (b, k) => [{ art: 'D', a: k('a'), k: k('k'), UF: b.p.UF, rF: 0.01 }],
    zeichne: (b, lauf) => { const c = kl(zust(lauf) === 'durch'); return diodeBild(!!c, P('M16 -6 V-10 H10 V10 H4 V6', c)); } },

  // ------------------------------------------------------------ Gleichrichterblöcke
  { typ: 'f7.M1', kb: 'D', name: N('Einweggleichrichter M1', 'Redresseur simple alternance M1'), gruppe: 'gleichrichter', steckbrief: 'f7.einweg',
    pins: [{ id: 'w', x: -40, y: 0 }, { id: 'p', x: 40, y: 0 }], box: [-40, -20, 40, 20], param: [pUF(0.7)],
    netz: (b, k) => [{ art: 'D', a: k('w'), k: k('p'), UF: b.p.UF, rF: 0.01 }],
    zeichne: (b, lauf) => L(-40, 0, -22, 0) + L(22, 0, 40, 0) + blockBild(b, lauf, [null], 20, 'M1') + wechselPins(0) + anschluss(32, 0, '+') },
  { typ: 'f7.M2', kb: 'D', name: N('Mittelpunktgleichrichter M2', 'Redresseur à point milieu M2'), gruppe: 'gleichrichter', steckbrief: 'f7.mittelpunkt',
    pins: [{ id: 'u1', x: -40, y: -40 }, { id: 'm', x: -40, y: 0 }, { id: 'u2', x: -40, y: 40 }, { id: 'p', x: 40, y: -20 }, { id: 'n', x: 40, y: 20 }],
    box: [-40, -50, 40, 50], param: [pUF(0.7)],
    // n ist innen mit der Mittelanzapfung m verbunden (sehr kleiner Widerstand, damit ein äußerer Draht m–n nichts stört)
    netz: (b, k) => [{ art: 'D', a: k('u1'), k: k('p'), UF: b.p.UF, rF: 0.01 }, { id: 'd2', art: 'D', a: k('u2'), k: k('p'), UF: b.p.UF, rF: 0.01 },
      { id: 'm', art: 'R', a: k('m'), b: k('n'), R: 1e-4 }],
    zeichne: (b, lauf) => L(-40, -40, -22, -40) + L(-40, 0, -22, 0) + L(-40, 40, -22, 40) + L(22, -20, 40, -20) + L(22, 20, 40, 20)
      + blockBild(b, lauf, [null, 'd2'], 50, 'M2') + wechselPins(-40, 40) + anschluss(-32, 0, 'M') + plusMinus(-20, 20) },
  { typ: 'f7.B2', kb: 'D', name: N('Brückengleichrichter B2', 'Pont redresseur B2'), gruppe: 'gleichrichter', steckbrief: 'f7.bruecke',
    pins: [{ id: 'w1', x: -40, y: -20 }, { id: 'w2', x: -40, y: 20 }, { id: 'p', x: 40, y: -20 }, { id: 'n', x: 40, y: 20 }], box: [-40, -30, 40, 30], param: [pUF(0.7)],
    netz: (b, k) => {
      const d = (id, a, kk) => ({ id, art: 'D', a: k(a), k: k(kk), UF: b.p.UF, rF: 0.01 });
      return [d(undefined, 'w1', 'p'), d('d2', 'w2', 'p'), d('d3', 'n', 'w1'), d('d4', 'n', 'w2')];
    },
    zeichne: (b, lauf) => L(-40, -20, -22, -20) + L(-40, 20, -22, 20) + L(22, -20, 40, -20) + L(22, 20, 40, 20)
      + blockBild(b, lauf, [null, 'd2', 'd3', 'd4'], 30, 'B2') + wechselPins(-20, 20) + plusMinus(-20, 20) },
  { typ: 'f7.B6', kb: 'D', name: N('Drehstrom-Brückengleichrichter B6', 'Pont redresseur triphasé B6'), gruppe: 'gleichrichter', steckbrief: 'f7.b6',
    pins: [{ id: 'l1', x: -40, y: -40 }, { id: 'l2', x: -40, y: 0 }, { id: 'l3', x: -40, y: 40 }, { id: 'p', x: 40, y: -20 }, { id: 'n', x: 40, y: 20 }],
    box: [-40, -50, 40, 50], param: [pUF(0.7)],
    netz: (b, k) => {
      const d = (id, a, kk) => ({ id, art: 'D', a: k(a), k: k(kk), UF: b.p.UF, rF: 0.01 });
      return [d(undefined, 'l1', 'p'), d('d2', 'l2', 'p'), d('d3', 'l3', 'p'), d('d4', 'n', 'l1'), d('d5', 'n', 'l2'), d('d6', 'n', 'l3')];
    },
    zeichne: (b, lauf) => L(-40, -40, -22, -40) + L(-40, 0, -22, 0) + L(-40, 40, -22, 40) + L(22, -20, 40, -20) + L(22, 20, 40, 20)
      + blockBild(b, lauf, [null, 'd2', 'd3', 'd4', 'd5', 'd6'], 50, 'B6')
      + anschluss(-32, -40, 'L1') + anschluss(-32, 0, 'L2') + anschluss(-32, 40, 'L3') + plusMinus(-20, 20) },

  // ------------------------------------------------------------ Transistoren
  { typ: 'f7.NPN', kb: 'T', name: N('Transistor NPN', 'Transistor NPN'), gruppe: 'transistoren', steckbrief: 'f7.npn',
    pins: transPins('c', 'e'), box: [-40, -40, 28, 40], param: [pB, pUBE, pUCEsat],
    netz: (b, k) => [{ art: 'T', b: k('b'), c: k('c'), e: k('e'), B: b.p.B, UBE: b.p.UBE, UCEsat: b.p.UCEsat, rB: 1, rS: 0.01 }],
    zeichne: (b, lauf) => bipolarBild(false, !!zust(lauf) && zust(lauf) !== 'aus') },
  { typ: 'f7.PNP', kb: 'T', name: N('Transistor PNP', 'Transistor PNP'), gruppe: 'transistoren', steckbrief: 'f7.pnp',
    pins: transPins('e', 'c'), box: [-40, -40, 28, 40], param: [pB, pUBE, pUCEsat],
    netz: (b, k) => [{ art: 'T', b: k('b'), c: k('c'), e: k('e'), B: b.p.B, UBE: b.p.UBE, UCEsat: b.p.UCEsat, rB: 1, rS: 0.01, pnp: true }],
    zeichne: (b, lauf) => bipolarBild(true, !!zust(lauf) && zust(lauf) !== 'aus') },
  { typ: 'f7.NMOS', kb: 'T', name: N('MOSFET N-Kanal', 'MOSFET canal N'), gruppe: 'transistoren', steckbrief: 'f7.nmos',
    pins: transPins('d', 's', 'g'), box: [-40, -40, 40, 40], param: [pUth(2), pRon, pInv],
    netz: (b, k) => [{ art: 'M', g: k('g'), d: k('d'), s: k('s'), Uth: b.p.Uth, Ron: b.p.Ron },
      ...(b.p.invers ? [{ id: 'dinv', art: 'D', a: k('s'), k: k('d'), UF: 0.7, rF: 0.01 }] : [])],
    zeichne: (b, lauf) => mosfetBild(false, zust(lauf) === 'ein', !!b.p?.invers) },
  { typ: 'f7.PMOS', kb: 'T', name: N('MOSFET P-Kanal', 'MOSFET canal P'), gruppe: 'transistoren', steckbrief: 'f7.pmos',
    pins: transPins('s', 'd', 'g'), box: [-40, -40, 40, 40], param: [pUth(2), pRon, pInv],
    netz: (b, k) => [{ art: 'M', g: k('g'), d: k('d'), s: k('s'), Uth: b.p.Uth, Ron: b.p.Ron, p: true },
      ...(b.p.invers ? [{ id: 'dinv', art: 'D', a: k('d'), k: k('s'), UF: 0.7, rF: 0.01 }] : [])],
    zeichne: (b, lauf) => mosfetBild(true, zust(lauf) === 'ein', !!b.p?.invers) },
  { typ: 'f7.IGBT', kb: 'T', name: N('IGBT', 'IGBT'), gruppe: 'transistoren', steckbrief: 'f7.igbt',
    pins: transPins('c', 'e', 'g'), box: [-40, -40, 28, 40],
    param: [pUth(5), { id: 'UCEsat', name: N('Durchlassspannung U_CEsat', 'Tension de saturation U_CEsat'), einheit: 'V', std: 1.5, min: 0 }],
    netz: (b, k) => [{ art: 'IG', g: k('g'), c: k('c'), e: k('e'), Uth: b.p.Uth, UCEsat: b.p.UCEsat, r: 0.01 }],
    zeichne: (b, lauf) => igbtBild(zust(lauf) === 'ein') },
  { typ: 'f7.TH', kb: 'T', name: N('Thyristor', 'Thyristor'), gruppe: 'transistoren', steckbrief: 'f7.thyristor',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'k', x: 40, y: 0 }, { id: 'g', x: 20, y: 20 }], box: [-40, -12, 40, 20],
    param: [pUF(1), { id: 'IGT', name: N('Zündstrom I_GT', 'Courant d’amorçage I_GT'), einheit: 'A', std: 0.005, min: 0 },
      { id: 'IH', name: N('Haltestrom I_H', 'Courant de maintien I_H'), einheit: 'A', std: 0.001, min: 0 }],
    netz: (b, k) => [{ art: 'TH', a: k('a'), k: k('k'), g: k('g'), UF: b.p.UF, rF: 0.05, IGT: b.p.IGT, IH: b.p.IH, RG: 100 }],
    zeichne: (b, lauf) => diodeBild(zust(lauf) === 'ein') + L(10, 8, 20, 18) + L(20, 18, 20, 20) },

  // ------------------------------------------------------------ Operationsverstärker
  { typ: 'f7.OPV', kb: 'N', name: N('Operationsverstärker', 'Amplificateur opérationnel'), gruppe: 'opv', steckbrief: 'f7.opv',
    pins: [{ id: 'n', x: -40, y: -20 }, { id: 'p', x: -40, y: 20 }, { id: 'o', x: 40, y: 0 }], box: [-40, -30, 40, 30],
    param: [{ id: 'UB', name: N('Versorgung ±U_B', 'Alimentation ±U_B'), einheit: 'V', std: 15, min: 0.1 },
      { id: 'V0', name: N('Leerlaufverstärkung V_0', 'Gain en boucle ouverte V_0'), einheit: '', std: 1e5, min: 1 }],
    netz: (b, k) => [{ art: 'OP', p: k('p'), n: k('n'), o: k('o'), Umax: b.p.UB, Umin: -b.p.UB, V0: b.p.V0 }],
    zeichne: (b, lauf) => R(-20, -30, 40, 60) + L(-40, -20, -20, -20) + L(-40, 20, -20, 20) + L(20, 0, 40, 0, kl(!!zust(lauf) && zust(lauf) !== 'lin'))
      + T(-12, -16, '−', { gr: 13 }) + T(-12, 25, '+', { gr: 13 }) + P('M0 -22 L12 -14 L0 -6 Z') + T(9, 14, '∞', { gr: 12 }) },

  // OPV mit Versorgungsanschlüssen: Aussteuergrenze folgt der angeschlossenen Versorgung (φ(+U_B) − ΔU bzw. φ(−U_B) + ΔU)
  { typ: 'f7.OPVV', kb: 'N', name: N('Operationsverstärker mit Versorgungsanschlüssen', 'Amplificateur opérationnel avec bornes d’alimentation'), gruppe: 'opv', steckbrief: 'f7.opv_versorgung',
    pins: [{ id: 'n', x: -40, y: -20 }, { id: 'p', x: -40, y: 20 }, { id: 'o', x: 40, y: 0 }, { id: 'vp', x: 0, y: -40 }, { id: 'vn', x: 0, y: 40 }], box: [-40, -40, 40, 40],
    param: [{ id: 'dU', name: N('Aussteuerreserve ΔU (Abstand zur Versorgung)', 'Réserve de sortie ΔU (écart à l’alimentation)'), einheit: 'V', std: 1, min: 0 },
      { id: 'V0', name: N('Leerlaufverstärkung V_0', 'Gain en boucle ouverte V_0'), einheit: '', std: 1e5, min: 1 }],
    netz: (b, k) => [{ art: 'OP', p: k('p'), n: k('n'), o: k('o'), vp: k('vp'), vn: k('vn'), dU: b.p.dU, V0: b.p.V0 }],
    zeichne: (b, lauf) => R(-20, -30, 40, 60) + L(-40, -20, -20, -20) + L(-40, 20, -20, 20) + L(20, 0, 40, 0, kl(!!zust(lauf) && zust(lauf) !== 'lin'))
      + L(0, -40, 0, -30) + L(0, 30, 0, 40) + T(-12, -16, '−', { gr: 13 }) + T(-12, 25, '+', { gr: 13 }) + P('M0 -22 L12 -14 L0 -6 Z') + T(9, 14, '∞', { gr: 12 })
      + T(7, -33, '+', { gr: 8 }) + T(7, 39, '−', { gr: 8 }) },

  // ------------------------------------------------------------ Ansteuerung
  // Symmetrische Spannungsversorgung ±U_B: zwei gleiche Gleichspannungsquellen in Reihe, Mitte = 0 V
  { typ: 'f7.Netzteil2', kb: 'G', name: N('Symmetrische Spannungsversorgung ±U_B', 'Alimentation symétrique ±U_B'), gruppe: 'ansteuerung', steckbrief: 'f7.netzteil2', quelle: true,
    pins: [{ id: 'p', x: 0, y: -60 }, { id: 'm', x: 40, y: 0 }, { id: 'n', x: 0, y: 60 }], box: [-24, -60, 40, 60],
    param: [{ id: 'UB', name: N('Versorgungsspannung U_B (je Hälfte)', 'Tension d’alimentation U_B (par moitié)'), einheit: 'V', std: 15, art: 'wahl',
      wahl: [5, 9, 12, 15].map((w) => ({ w, name: N(`±${w} V`, `±${w} V`) })) }],
    netz: (b, k) => [{ art: 'U', a: k('p'), b: k('m'), U: b.p.UB }, { id: 'n', art: 'U', a: k('m'), b: k('n'), U: b.p.UB }],
    zeichne: () => L(0, -60, 0, -46) + L(0, 46, 0, 60) + R(-20, -46, 40, 92) + L(20, 0, 40, 0) + K(0, -23, 11) + L(0, -34, 0, -12) + K(0, 23, 11) + L(0, 12, 0, 34)
      + T(-8, -38, '+', { gr: 10 }) + T(-8, 44, '−', { gr: 10 }) + T(30, -4, '0', { gr: 9 }) },

  { typ: 'f7.Zuend', kb: 'G', name: N('Zündimpulsgeber', 'Générateur d’impulsions d’amorçage'), gruppe: 'ansteuerung', steckbrief: 'f7.zuendgeraet', quelle: true,
    pins: [{ id: 'a', x: 0, y: -40 }, { id: 'b', x: 0, y: 40 }], box: [-20, -40, 20, 40],
    param: [{ id: 'alpha', name: N('Zündwinkel α', 'Angle d’amorçage α'), einheit: '°', std: 90, min: 0, max: 360, lauf: true, regler: true },
      { id: 'breite', name: N('Impulsbreite', 'Largeur d’impulsion'), einheit: '°', std: 20, min: 1, max: 180 },
      { id: 'Us', name: N('Impulsspannung', 'Tension d’impulsion'), einheit: 'V', std: 5 },
      { id: 'f', name: N('Netzfrequenz', 'Fréquence du réseau'), einheit: 'Hz', std: 50, min: 0.001 }],
    // Rechteck mit Phasenlage: hoch, solange der Netzwinkel zwischen α und α + Breite liegt, sonst 0 V
    netz: (b, k) => [{ art: 'U', a: k('a'), b: k('b'), U: b.p.Us, form: 'rechteck', f: b.p.f, phi: -b.p.alpha, tast: b.p.breite / 360, unten: 0 }],
    zeichne: () => L(0, -40, 0, -16) + L(0, 16, 0, 40) + R(-16, -16, 32, 32) + P('M-11 8 H-3 V-4 H1 V8 H11') + T(0, -6, 'α', { gr: 9 }) },
];

export default bauteile;
