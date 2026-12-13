// Grundbauteile, die alle Bereiche benutzen: Quellen, R, L, C, Schalter, Messgeräte.
import { L, R, K, P, T, pfeil, widerstand, kondensator, spule, zweipolLinien } from '../../core/symbol.js';
import { fmt } from '../../core/einheit.js';
import steckbriefe from './steckbriefe.js';

const W = [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: 0 }];          // waagrechter Zweipol
const S = [{ id: 'a', x: 0, y: -40 }, { id: 'b', x: 0, y: 40 }];          // senkrechter Zweipol (a oben = Plus)
const senk = L(0, -40, 0, -16) + L(0, 16, 0, 40);
const N = (de, fr) => ({ de, fr });
const eff = (b, sim, g) => { const w = sim.wert(b.id); if (!w) return null; if (sim.modus === 'zeit' && sim.f) { const k = sim.kennwerte(b.id); return k ? k[g.toUpperCase()] : null; } return Math.abs(w[g]); };
const schalterBild = (zu) => L(-40, 0, -14, 0) + L(14, 0, 40, 0) + K(-14, 0, 2, 'fl') + K(14, 0, 2, 'fl') + (zu ? L(-14, 0, 15, -3, 'aktiv') + L(14, -6, 14, 0) : L(-14, 0, 12, -12));

const bauteile = [
  { typ: 'Masse', kb: 'GND', name: N('Bezugspunkt (Masse)', 'Masse (référence)'), gruppe: 'quellen', masse: true, ohneName: true, steckbrief: 'masse',
    pins: [{ id: 'a', x: 0, y: -20 }], box: [-14, -20, 14, 12], netz: () => [],
    zeichne: () => L(0, -20, 0, 0) + L(-12, 0, 12, 0) + L(-7, 5, 7, 5) + L(-3, 10, 3, 10) },
  { typ: 'UQ', kb: 'G', name: N('Gleichspannungsquelle', 'Source de tension continue'), gruppe: 'quellen', quelle: true, steckbrief: 'spannungsquelle',
    pins: S, box: [-20, -40, 20, 40], klemmen: { a: 'a', b: 'b', i: 'q' },
    param: [{ id: 'U', name: N('Quellenspannung', 'Tension de source'), einheit: 'V', std: 12, lauf: true }, { id: 'Ri', name: N('Innenwiderstand', 'Résistance interne'), einheit: 'Ω', std: 0, min: 0 }],
    netz: (b, k) => { const m = k.intern(); return [{ id: 'q', art: 'U', a: k('a'), b: m, U: b.p.U }, { id: 'ri', art: 'R', a: m, b: k('b'), R: Math.max(b.p.Ri, 1e-6) }]; },
    zeichne: () => senk + K(0, 0, 16) + L(0, -16, 0, 16) + T(-24, -18, '+', { gr: 13 }) },
  { typ: 'UW', kb: 'G', name: N('Wechselspannungsquelle', 'Source de tension alternative'), gruppe: 'quellen', quelle: true, steckbrief: 'wechselspannungsquelle',
    pins: S, box: [-20, -40, 20, 40], klemmen: { a: 'a', b: 'b', i: 'q' },
    param: [{ id: 'U', name: N('Effektivwert', 'Valeur efficace'), einheit: 'V', std: 230, lauf: true }, { id: 'f', name: N('Frequenz', 'Fréquence'), einheit: 'Hz', std: 50, min: 0.001, lauf: true },
      { id: 'phi', name: N('Nullphasenwinkel', 'Phase à l’origine'), einheit: '°', std: 0 }, { id: 'Ri', name: N('Innenwiderstand', 'Résistance interne'), einheit: 'Ω', std: 0, min: 0 }],
    netz: (b, k) => { const m = k.intern(); return [{ id: 'q', art: 'U', a: k('a'), b: m, U: b.p.U, form: 'sin', f: b.p.f, phi: b.p.phi }, { id: 'ri', art: 'R', a: m, b: k('b'), R: Math.max(b.p.Ri, 1e-6) }]; },
    zeichne: () => senk + K(0, 0, 16) + P('M-9 0 Q-4.5 -10 0 0 T9 0') },
  { typ: 'FG', kb: 'G', name: N('Funktionsgenerator', 'Générateur de fonctions'), gruppe: 'quellen', quelle: true, steckbrief: 'funktionsgenerator',
    pins: S, box: [-20, -40, 20, 40],
    param: [{ id: 'form', name: N('Kurvenform', 'Forme'), art: 'wahl', std: 'rechteck', wahl: [{ w: 'sin', name: N('Sinus', 'Sinus') }, { w: 'rechteck', name: N('Rechteck', 'Rectangle') }, { w: 'dreieck', name: N('Dreieck', 'Triangle') }, { w: 'pwm', name: N('PWM (0 … Û)', 'MLI (0 … Û)') }] },
      { id: 'Us', name: N('Scheitelwert Û', 'Valeur de crête Û'), einheit: 'V', std: 5, lauf: true }, { id: 'f', name: N('Frequenz', 'Fréquence'), einheit: 'Hz', std: 100, min: 0.001, lauf: true },
      { id: 'offset', name: N('Gleichanteil', 'Composante continue'), einheit: 'V', std: 0 }, { id: 'tast', name: N('Tastgrad', 'Rapport cyclique'), einheit: '', std: 0.5, min: 0, max: 1, lauf: true }],
    netz: (b, k) => [{ art: 'U', a: k('a'), b: k('b'), U: b.p.form === 'sin' ? b.p.Us / Math.SQRT2 : b.p.Us, form: b.p.form, f: b.p.f, offset: b.p.offset, tast: b.p.tast }],
    zeichne: (b) => senk + R(-16, -16, 32, 32) + P(b.p?.form === 'sin' ? 'M-10 0 Q-5 -12 0 0 T10 0' : b.p?.form === 'dreieck' ? 'M-10 6 L-5 -6 L0 6 L5 -6 L10 6' : b.p?.form === 'pwm' ? 'M-10 6 V-6 H-5 V6 H2 V-6 H7 V6 H10' : 'M-10 6 V-6 H0 V6 H10 V-6') },
  { typ: 'IQ', kb: 'G', name: N('Gleichstromquelle', 'Source de courant continu'), gruppe: 'quellen', quelle: true, steckbrief: 'stromquelle',
    pins: S, box: [-20, -40, 20, 40], param: [{ id: 'I', name: N('Quellenstrom', 'Courant de source'), einheit: 'A', std: 0.1, lauf: true }],
    netz: (b, k) => [{ art: 'I', a: k('b'), b: k('a'), I: b.p.I }],
    zeichne: () => senk + K(0, 0, 16) + L(-16, 0, 16, 0) + pfeil(-26, 12, -26, -12) },
  { typ: 'R', kb: 'R', name: N('Widerstand', 'Résistance'), gruppe: 'passiv', steckbrief: 'widerstand', pins: W, box: [-40, -12, 40, 12],
    param: [{ id: 'R', name: N('Widerstand', 'Résistance'), einheit: 'Ω', std: 100, min: 0, lauf: true }],
    netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: b.p.R }], zeichne: widerstand },
  { typ: 'C', kb: 'C', name: N('Kondensator', 'Condensateur'), gruppe: 'passiv', steckbrief: 'kondensator', pins: W, box: [-40, -16, 40, 16],
    param: [{ id: 'C', name: N('Kapazität', 'Capacité'), einheit: 'F', std: 10e-6, min: 0, lauf: true }, { id: 'u0', name: N('Anfangsspannung', 'Tension initiale'), einheit: 'V', std: 0 }],
    netz: (b, k) => [{ art: 'C', a: k('a'), b: k('b'), C: b.p.C, u0: b.p.u0 }], zeichne: kondensator },
  { typ: 'L', kb: 'L', name: N('Spule (ideal)', 'Bobine (idéale)'), gruppe: 'passiv', steckbrief: 'spule', pins: W, box: [-40, -12, 40, 12],
    param: [{ id: 'L', name: N('Induktivität', 'Inductance'), einheit: 'H', std: 0.1, min: 0, lauf: true }],
    netz: (b, k) => [{ art: 'L', a: k('a'), b: k('b'), L: b.p.L }], zeichne: spule },
  { typ: 'Poti', kb: 'R', name: N('Potentiometer', 'Potentiomètre'), gruppe: 'passiv', steckbrief: 'potentiometer',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: 0 }, { id: 's', x: 0, y: -40 }], box: [-40, -40, 40, 12],
    param: [{ id: 'R', name: N('Gesamtwiderstand', 'Résistance totale'), einheit: 'Ω', std: 1000, min: 0 }, { id: 'x', name: N('Schleiferstellung (0 … 1)', 'Position du curseur (0 … 1)'), einheit: '', std: 0.5, min: 0, max: 1, lauf: true, regler: true }],
    netz: (b, k) => [{ art: 'R', a: k('a'), b: k('s'), R: Math.max(b.p.R * b.p.x, 1e-3) }, { id: 'u', art: 'R', a: k('s'), b: k('b'), R: Math.max(b.p.R * (1 - b.p.x), 1e-3) }],
    zeichne: (b) => widerstand() + pfeil(0, -40, 0, -9) },
  { typ: 'Lampe', kb: 'P', name: N('Lampe', 'Lampe'), gruppe: 'passiv', steckbrief: 'lampe', pins: W, box: [-40, -16, 40, 16],
    param: [{ id: 'Un', name: N('Bemessungsspannung', 'Tension assignée'), einheit: 'V', std: 12 }, { id: 'Pn', name: N('Bemessungsleistung', 'Puissance assignée'), einheit: 'W', std: 3, min: 0.001 }],
    netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: b.p.Un ** 2 / b.p.Pn }],
    takt: (b, w) => (w && Math.abs(w.p) > 0.25 * b.p.Pn ? 1 : 0),
    zeichne: (b, lauf) => { const h = lauf?.w ? Math.min(1, Math.abs(lauf.w.p) / b.p.Pn) : 0; return zweipolLinien(14) + `<circle cx="0" cy="0" r="14" class="leucht" style="--hell:${h.toFixed(2)}"/>` + L(-10, -10, 10, 10) + L(-10, 10, 10, -10); } },
  { typ: 'Schalter', kb: 'S', name: N('Schalter', 'Interrupteur'), gruppe: 'schalter', steckbrief: 'schalter', pins: W, box: [-40, -16, 40, 10], bedien: 'schalter',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !!b.z.betaetigt }], zeichne: (b) => schalterBild(!!b.z?.betaetigt) },
  { typ: 'TasterS', kb: 'S', name: N('Taster (Schließer)', 'Bouton-poussoir (NO)'), gruppe: 'schalter', steckbrief: 'taster', pins: W, box: [-40, -24, 40, 10], bedien: 'taster',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !!b.z.betaetigt }],
    zeichne: (b) => schalterBild(!!b.z?.betaetigt) + L(0, -7, 0, -20) + L(-6, -20, 6, -20) },
  { typ: 'TasterO', kb: 'S', name: N('Taster (Öffner)', 'Bouton-poussoir (NF)'), gruppe: 'schalter', steckbrief: 'taster', pins: W, box: [-40, -24, 40, 10], bedien: 'taster',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !b.z.betaetigt }],
    zeichne: (b) => L(-40, 0, -14, 0) + L(14, 0, 40, 0) + L(14, 0, 14, -8) + (b.z?.betaetigt ? L(-14, 0, 12, -14) : L(-14, 0, 16, -7, 'aktiv')) + L(0, -8, 0, -20) + L(-6, -20, 6, -20) },
  { typ: 'Wechsler', kb: 'S', name: N('Wechselschalter', 'Va-et-vient'), gruppe: 'schalter', steckbrief: 'wechselschalter',
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: -20 }, { id: 'c', x: 40, y: 20 }], box: [-40, -24, 40, 24], bedien: 'schalter',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !b.z.betaetigt }, { id: 'u', art: 'S', a: k('a'), b: k('c'), zu: !!b.z.betaetigt }],
    zeichne: (b) => L(-40, 0, -14, 0) + L(14, -20, 40, -20) + L(14, 20, 40, 20) + K(-14, 0, 2, 'fl') + L(-14, 0, 14, b.z?.betaetigt ? 20 : -20, 'aktiv') },
  { typ: 'VM', kb: 'P', name: N('Spannungsmesser', 'Voltmètre'), gruppe: 'messen', steckbrief: 'voltmeter', pins: W, box: [-40, -16, 40, 16], messgeraet: true,
    netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: 1e7 }], anzeige: (b, sim, sp) => fmt(eff(b, sim, 'u'), 'V', 3, sp),
    zeichne: () => zweipolLinien(16) + K(0, 0, 16) + T(0, 5, 'V', { gr: 15 }) },
  { typ: 'AM', kb: 'P', name: N('Strommesser', 'Ampèremètre'), gruppe: 'messen', steckbrief: 'amperemeter', pins: W, box: [-40, -16, 40, 16], messgeraet: true,
    netz: (b, k) => [{ art: 'AM', a: k('a'), b: k('b') }], anzeige: (b, sim, sp) => fmt(eff(b, sim, 'i'), 'A', 3, sp),
    zeichne: () => zweipolLinien(16) + K(0, 0, 16) + T(0, 5, 'A', { gr: 15 }) },
  { typ: 'WM', kb: 'P', name: N('Leistungsmesser', 'Wattmètre'), gruppe: 'messen', steckbrief: 'wattmeter', messgeraet: true,
    pins: [{ id: 'a', x: -40, y: 0 }, { id: 'b', x: 40, y: 0 }, { id: 'u1', x: 0, y: -40 }, { id: 'u2', x: 0, y: 40 }], box: [-40, -40, 40, 40],
    netz: (b, k) => [{ art: 'AM', a: k('a'), b: k('b') }, { id: 'u', art: 'R', a: k('u1'), b: k('u2'), R: 1e7 }],
    // Wirkleistung aus Strompfad (a→b) und Spannungspfad (u1→u2)
    leistung: (b, sim) => {
      if (sim.modus === 'wechsel') { const i = sim.zeiger(b.id)?.i, u = sim.zeiger(b.id + '.u')?.u; return i && u ? u.re * i.re + u.im * i.im : null; }
      if (sim.modus === 'zeit' && sim.f) { const i = sim.verlauf(b.id, 'i', 0, 1 / sim.f).y, u = sim.verlauf(b.id + '.u', 'u', 0, 1 / sim.f).y; let s = 0; for (let n = 0; n < i.length; n++) s += u[n] * i[n]; return i.length ? s / i.length : null; }
      const i = sim.wert(b.id)?.i, u = sim.wert(b.id + '.u')?.u; return i == null || u == null ? null : u * i;
    },
    anzeige(b, sim, sp) { return fmt(this.leistung(b, sim), 'W', 3, sp); },
    zeichne: () => zweipolLinien(16) + L(0, -40, 0, -16) + L(0, 16, 0, 40) + K(0, 0, 16) + T(0, 5, 'W', { gr: 15 }) },
  { typ: 'Tastkopf', kb: 'φ', name: N('Messpunkt (Potential)', 'Point de mesure (potentiel)'), gruppe: 'messen', steckbrief: 'messpunkt', messgeraet: true,
    pins: [{ id: 'a', x: 0, y: 20 }], box: [-10, -12, 10, 20],
    netz: (b, k) => [{ art: 'R', a: k('a'), b: 0, R: 1e10 }], anzeige: (b, sim, sp) => fmt(sim.modus === 'zeit' ? sim.wert(b.id)?.u : eff(b, sim, 'u'), 'V', 3, sp),
    zeichne: () => L(0, 20, 0, 4) + K(0, -2, 6) },
  { typ: 'Text', kb: 'T', name: N('Beschriftung', 'Texte'), gruppe: 'messen', deko: true, ohneName: true, pins: [], box: [-10, -12, 60, 8],
    param: [{ id: 'text', name: N('Text', 'Texte'), art: 'text', std: 'Text' }], zeichne: (b) => T(0, 4, String(b.p?.text ?? '').replace(/[<&]/g, ''), { anker: 'start', gr: 14 }) },
];

export default {
  id: 'basis', name: N('Grundbauteile', 'Composants de base'),
  gruppen: [{ id: 'quellen', name: N('Quellen', 'Sources') }, { id: 'passiv', name: N('Widerstand, Spule, Kondensator', 'Résistance, bobine, condensateur') },
    { id: 'schalter', name: N('Schalter und Taster', 'Interrupteurs et boutons') }, { id: 'messen', name: N('Messen und Beschriften', 'Mesurer et annoter') }],
  bauteile, beispiele: [], steckbriefe,
};
