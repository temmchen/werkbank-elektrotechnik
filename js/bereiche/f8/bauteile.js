// Schütztechnik: Bauteile in aufgelöster Darstellung (EN 60617), senkrecht, Zulauf oben, Anschlüsse im Raster 20.
import { L, R, K, P, T, kontakt as kontaktGrund } from '../../core/symbol.js';

const N = (de, fr) => ({ de, fr });
const ZWEI = [{ id: 'a', x: 0, y: -20 }, { id: 'b', x: 0, y: 20 }];           // senkrechter Zweipol, a = Zulauf
// dreipolige Geräte: Leiter im Abstand 40 (L1 links, L2 Mitte, L3 rechts), Zulauf oben 1-3-5, Abgang unten 2-4-6
const DREI = [{ id: '1', x: -40, y: -20 }, { id: '2', x: -40, y: 20 }, { id: '3', x: 0, y: -20 }, { id: '4', x: 0, y: 20 }, { id: '5', x: 40, y: -20 }, { id: '6', x: 40, y: 20 }];
const POLE = [-40, 0, 40];
const g = (inhalt, kl = '') => `<g${kl ? ` class="${kl}"` : ''}>${inhalt}</g>`;
const verschiebe = (x, inhalt) => `<g transform="translate(${x} 0)">${inhalt}</g>`;
const strich = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-dasharray="3 2"/>`;

// ------------------------------------------------------------------ Parameter
const pUn = (std) => ({ id: 'Un', name: N('Bemessungsspannung der Spule', 'Tension assignée de la bobine'), einheit: 'V', std });
const pRs = (std) => ({ id: 'Rs', name: N('Spulenwiderstand', 'Résistance de la bobine'), einheit: 'Ω', std, min: 1 });
const pAc = { id: 'ac', name: N('Wechselspannungsspule', 'Bobine à courant alternatif'), art: 'bool', std: false };
const pT = (std) => ({ id: 'T', name: N('Verzögerungszeit', 'Temporisation'), einheit: 's', std, min: 0.01 });

// ------------------------------------------------------------------ Spulen (Antriebe)
const spulenNetz = (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: b.p.Rs }];
const spulenBild = (b, zusatz = '') => {
  const an = !!b.z?.an;
  return L(0, -20, 0, -8) + L(0, 8, 0, 20) + R(-14, -8, 28, 16, an ? 'aktiv' : '') + zusatz;
};
const spule = (typ, kb, name, schalt, zusatz, std = {}) => ({
  typ, kb, name, gruppe: 'antriebe', steckbrief: typ, pins: ZWEI, box: [-30, -20, 16, 20], schalt,
  param: [pUn(24), pRs(480), pAc, ...(schalt.art === 'zeit' ? [pT(std.T ?? 3)] : [])],
  netz: spulenNetz, takt: (b) => (b.z.an ? 1 : 0),
  zeichne: (b) => spulenBild(b, zusatz),
});

// ------------------------------------------------------------------ Kontakte
// Schließer geschlossen: Schaltstück schräg am festen Kontakt mit kurzem Anschlag, damit er im Lauf als Kontakt erkennbar bleibt
// (senkrecht gezeichnet ginge er in der Leitung unter); sonst Zeichen nach EN 60617 aus dem Grundbaustein.
const kontakt = (art, zu) => (art === 'S' && zu ? L(0, -20, 0, -10) + L(0, 10, 0, 20) + L(-6, -10, 0, -10) + L(0, 10, -5, -10) : kontaktGrund(art, zu));
const kontaktNetz = (oeffner) => (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: oeffner ? !b.z.betaetigt : !!b.z.betaetigt }];
const kontaktBild = (art, b, extra = '') => {
  const zu = art === 'O' ? !b.z?.betaetigt : !!b.z?.betaetigt;
  return g(kontakt(art, zu), zu ? 'aktiv' : '') + extra;
};
// Verzögerungszeichen („Fallschirm“) am beweglichen Kontakt; an = verzögert beim Anziehen
const fallschirm = (b) => (b.p?.art === 'ab' ? P('M-14 -4 A6 6 0 0 0 -2 -4') + L(-8, -10, -8, -4) : P('M-14 2 A6 6 0 0 1 -2 2') + L(-8, -4, -8, 2));
const pVerz = { id: 'art', name: N('Verzögerung', 'Temporisation'), art: 'wahl', std: 'an', wahl: [{ w: 'an', name: N('beim Anziehen', 'à l’enclenchement') }, { w: 'ab', name: N('beim Abfallen', 'au déclenchement') }] };

// Wechsler: c Zulauf oben, nc Öffnerseite unten, no Schließerseite unten rechts
const wechslerBild = (b) => {
  const bet = !!b.z?.betaetigt;
  return L(0, -20, 0, -8) + L(0, 20, 0, 8) + L(0, 8, -6, 8) + L(20, 20, 20, 8) + L(20, 8, 12, 8)
    + (bet ? L(0, -8, 12, 7, 'aktiv') : L(0, -8, -6, 7, 'aktiv'));
};

// ------------------------------------------------------------------ Taster und Schalter (senkrecht)
const knopf = (x = -20) => P(`M${x + 4} -7 H${x} V7 H${x + 4}`);
const tasterBild = (art, b, kopf) => kontaktBild(art, b, strich(-5, 0, -16, 0) + kopf);
const rast = P('M-12 -6 L-9 -2 L-12 2');                       // Rastung
const pilz = P('M-17 -9 A9 9 0 0 0 -17 9 Z');                    // Pilzkopf (Not-Halt)
const rolle = K(-20, 0, 4) + L(-16, 0, -14, 0);                  // Rolle des Endschalters


// Fühler: rastend umschaltbar (Klick), Kontaktart wählbar
const pKontakt = (std) => ({ id: 'kontakt', name: N('Kontaktart', 'Type de contact'), art: 'wahl', std, wahl: [{ w: 'S', name: N('Schließer', 'À fermeture') }, { w: 'O', name: N('Öffner', 'À ouverture') }] });
const fuehler = (typ, name, kopf) => ({ typ, kb: 'B', name, gruppe: 'befehl', steckbrief: typ, pins: ZWEI, box: [-32, -20, 14, 20], bedien: 'schalter', param: [pKontakt('S')],
  takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => kontaktNetz(b.p.kontakt === 'O')(b, k), zeichne: (b) => tasterBild(b.p?.kontakt === 'O' ? 'O' : 'S', b, kopf) });

// ------------------------------------------------------------------ Drehstrommotor
// Strangzeiger: im Wechselstrommodus aus der Lösung, im Zeitverlauf aus der letzten Periode (Grundschwingung)
function strangZeiger(sim, id) {
  if (sim.modus === 'wechsel') return sim.zeiger(id)?.i ?? null;
  if (sim.modus === 'zeit' && sim.f) {
    const v = sim.verlauf(id, 'i', 0, 1 / sim.f); if (v.y.length < 20) return null;
    const w = 2 * Math.PI * sim.f; let re = 0, im = 0;
    for (let n = 0; n < v.y.length; n++) { re += v.y[n] * Math.sin(w * v.t[n]); im += v.y[n] * Math.cos(w * v.t[n]); }
    const f = Math.SQRT2 / v.y.length; return { re: re * f, im: im * f };
  }
  return null;
}
// Drehrichtung aus der Phasenfolge der Strangströme U → V: −120° = rechts (+1), +120° = links (−1), sonst 0
// (Taktplan-Spur des Motors: läuft = 1, steht = 0; die Drehrichtung steht in der Anzeige und am Pfeil)
function motorZustand(b, sim, strang) {
  const iu = strangZeiger(sim, b.id), iv = strangZeiger(sim, b.id + '.' + strang);
  const Z = Math.hypot(b.p.R, 2 * Math.PI * 50 * b.p.L), grenze = 0.05 * 230 / Z;
  let r = 0;
  if (iu && iv && Math.hypot(iu.re, iu.im) > grenze && Math.hypot(iv.re, iv.im) > grenze) {
    let d = (Math.atan2(iv.im, iv.re) - Math.atan2(iu.im, iu.re)) * 180 / Math.PI; d = ((d + 540) % 360) - 180;
    r = Math.abs(d + 120) < 30 ? 1 : Math.abs(d - 120) < 30 ? -1 : 0;
  }
  b.z.richtung = r; b.z.laeuft = r !== 0 ? 1 : 0;
  return r;
}
const pMotor = [
  { id: 'R', name: N('Wirkwiderstand je Strang', 'Résistance par phase'), einheit: 'Ω', std: 40, min: 0.1 },
  { id: 'L', name: N('Induktivität je Strang', 'Inductance par phase'), einheit: 'H', std: 0.0955, min: 0 },
  { id: 'k', name: N('Stromfaktor bei blockierter Welle bzw. im Anlauf', 'Facteur de courant rotor bloqué ou au démarrage'), einheit: '', std: 3, min: 1 },
  { id: 'TA', name: N('Hochlaufzeit (0 = ohne Anlaufstrom)', 'Durée de démarrage (0 = sans courant de démarrage)'), einheit: 's', std: 0, min: 0 },
  { id: 'last', name: N('Belastet (Phasenausfall: Strom steigt)', 'En charge (perte de phase : le courant augmente)'), art: 'bool', std: false },
];
// Stromfaktor: blockiert (bedien 'schalter') oder im Anlauf (TA > 0, noch nicht hochgelaufen) → k-facher Strom;
// Zweiphasenlauf unter Last → halbe Strangimpedanz (Schaltwerk, art 'motor')
const faktor = (b) => (b.z.betaetigt ? b.p.k : +b.p.TA > 0 ? (!b.z.an ? b.p.k : b.z.zweiph ? 2 : 1) : 1);
const strang = (b, a, e, id) => { const f = faktor(b), m = id.m; return [{ ...(id.r ? { id: id.r } : {}), art: 'R', a, b: m, R: b.p.R / f }, { id: id.l, art: 'L', a: m, b: e, L: b.p.L / f }]; };
const schaltMotor = { art: 'motor', straenge: ['', 'v', 'w'] };
// Drehrichtungspfeil rechts außen am Kreis (rechts = im Uhrzeigersinn, von oben nach unten)
const motorBild = (b) => {
  const r = b.z?.richtung ?? 0, kl = r ? 'aktiv' : '';
  const dreh = r === 1 ? P('M30 -14 A32 32 0 0 1 30 14', kl) + P('M30 14 l-5 -6 l7 -1 Z', 'fl ' + kl) : r === -1 ? P('M30 14 A32 32 0 0 0 30 -14', kl) + P('M30 -14 l-5 6 l7 1 Z', 'fl ' + kl) : '';
  return K(0, 0, 24, kl) + T(0, 0, 'M', { gr: 14 }) + T(0, 13, '3~', { gr: 10 }) + dreh;
};
// Zuleitungen U, V, W (oben, s = −1) bzw. U2, V2, W2 (unten, s = 1) vom Abstand 40 auf den Kreis
const motorLeitungen = (s) => P(`M-40 ${40 * s} V${30 * s} L-17 ${17 * s}`) + L(0, 40 * s, 0, 24 * s) + P(`M40 ${40 * s} V${30 * s} L17 ${17 * s}`);
const motorText = (b, sp) => {
  const r = b.z?.richtung ?? 0, fr = sp === 'fr', hoch = +b.p?.TA > 0;
  if (hoch && b.z?.zweiph) return fr ? 'deux phases, surcharge' : 'zwei Phasen, Überlast';
  if (hoch && b.z?.an && !r) return fr ? 'ralentit (sans champ tournant)' : 'läuft aus (ohne Drehfeld)';
  if (hoch && !b.z?.an && r) return fr ? 'démarre' : 'läuft an';
  return r === 1 ? (fr ? 'tourne à droite' : 'läuft rechts') : r === -1 ? (fr ? 'tourne à gauche' : 'läuft links') : (fr ? 'arrêt' : 'steht');
};
// Drehsinn aus den symmetrischen Komponenten dreier Strangströme (a = 1∠120°): Mitsystem I_1 = (I_a + a·I_b + a²·I_c)/3,
// Gegensystem I_2 = (I_a + a²·I_b + a·I_c)/3; überwiegt I_1 → rechts (+1), I_2 → links (−1), sonst kein Drehfeld (0)
function drehsinn(ia, ib, ic, grenze) {
  if (!ia || !ib || !ic) return 0;
  const c = -0.5, s = Math.sqrt(3) / 2, dreh = (z, k) => (k === 1 ? { re: c * z.re - s * z.im, im: s * z.re + c * z.im } : { re: c * z.re + s * z.im, im: -s * z.re + c * z.im });
  const sum = (x, y, z) => Math.hypot(x.re + y.re + z.re, x.im + y.im + z.im) / 3;
  const i1 = sum(ia, dreh(ib, 1), dreh(ic, 2)), i2 = sum(ia, dreh(ib, 2), dreh(ic, 1));
  return Math.max(i1, i2) < grenze ? 0 : i1 > 1.2 * i2 ? 1 : i2 > 1.2 * i1 ? -1 : 0;
}
// Dahlandermotor: Stufe aus den Strömen der beiden Hälften des Strangs a (1U–2U und 2U–1V):
// gleicher Strom (Reihe) → Dreieck, niedrige Drehzahl (1); entgegengesetzt (parallel ab 2U) → Doppelstern, hohe Drehzahl (2)
function dahlanderZustand(b, sim) {
  const z = (e) => strangZeiger(sim, e ? b.id + '.' + e : b.id), a1 = z(''), a2 = z('a2'), b1 = z('b1'), c1 = z('c1');
  const Zh = Math.hypot(b.p.R, 2 * Math.PI * 50 * b.p.L), grenze = 0.02 * 230 / Zh;
  let stufe = 0;
  if (a1 && a2 && Math.hypot(a1.re, a1.im) + Math.hypot(a2.re, a2.im) > 2 * grenze) {
    const d = Math.hypot(a1.re - a2.re, a1.im - a2.im), s = Math.hypot(a1.re + a2.re, a1.im + a2.im);
    stufe = d < 0.1 * s ? 1 : s < 0.1 * d ? 2 : 0;
  }
  const r = stufe ? drehsinn(a1, b1, c1, grenze) : 0, f = sim.f ?? 50, p = stufe === 2 ? b.p.p / 2 : b.p.p;
  b.z.stufe = r ? stufe : 0; b.z.richtung = r; b.z.laeuft = r ? 1 : 0;
  b.z.n = r ? Math.round(60 * f / p * (1 - b.p.s)) : 0;
  return b.z.stufe;
}
// Wahlschalter mit drei Stellungen: jeder Klick dreht eine Raste weiter, über 0 (0 → H → 0 → A → 0 …)
const FOLGE3 = ['0', 'H', '0', 'A'];
function stellung3(b) {
  const z = b.z;
  if (z.idx === undefined) { const s = b.p.stellung ?? '0'; z.idx = s === 'H' ? 1 : s === 'A' ? 3 : 0; z.alt = !!z.betaetigt; }
  if (!!z.betaetigt !== z.alt) { z.alt = !!z.betaetigt; z.idx = (z.idx + 1) % 4; }
  const st = FOLGE3[z.idx]; z.stufe = st === 'H' ? 1 : st === 'A' ? 2 : 0;
  return st;
}

// ------------------------------------------------------------------ Bauteile
export const bauteile = [
  // Drehstromnetz 3/N~ 400/230 V 50 Hz; PE nur gezeichnet
  { typ: 'f8.Netz', kb: 'X', name: N('Drehstromnetz 3/N/PE ~ 400/230 V', 'Réseau triphasé 3/N/PE ~ 400/230 V'), gruppe: 'versorgung', steckbrief: 'f8.Netz', quelle: true, bezugPin: 'N', offenErlaubt: ['N'],
    pins: [{ id: 'L1', x: -40, y: 40 }, { id: 'L2', x: 0, y: 40 }, { id: 'L3', x: 40, y: 40 }, { id: 'N', x: 100, y: 0 }], box: [-60, -20, 100, 40],
    param: [{ id: 'U', name: N('Strangspannung (L–N)', 'Tension simple (L–N)'), einheit: 'V', std: 230 }, { id: 'f', name: N('Frequenz', 'Fréquence'), einheit: 'Hz', std: 50, min: 1 }],
    netz: (b, k) => [
      { art: 'U', a: k('L1'), b: k('N'), U: b.p.U, form: 'sin', f: b.p.f, phi: 0 },
      { id: 'l2', art: 'U', a: k('L2'), b: k('N'), U: b.p.U, form: 'sin', f: b.p.f, phi: -120 },
      { id: 'l3', art: 'U', a: k('L3'), b: k('N'), U: b.p.U, form: 'sin', f: b.p.f, phi: 120 }],
    zeichne: () => R(-56, -20, 136, 30) + T(12, -7, '3/N/PE ~ 50 Hz', { gr: 10 }) + T(12, 6, '400/230 V', { gr: 10 })
      + L(-40, 10, -40, 40) + L(0, 10, 0, 40) + L(40, 10, 40, 40) + L(80, 0, 100, 0) + L(66, 10, 66, 22) + L(60, 22, 72, 22) + L(62, 26, 70, 26) + L(64, 30, 68, 30)
      + T(-36, 34, 'L1', { gr: 9, anker: 'start' }) + T(4, 34, 'L2', { gr: 9, anker: 'start' }) + T(44, 34, 'L3', { gr: 9, anker: 'start' }) + T(96, -5, 'N', { gr: 9 }) + T(74, 34, 'PE', { gr: 9, anker: 'start' }) },

  // Antriebe
  { ...spule('f8.Schuetzspule', 'Q', N('Schützspule', 'Bobine de contacteur'), { art: 'spule' }, '') },
  { ...spule('f8.Relaisspule', 'K', N('Hilfsschütz-/Relaisspule', 'Bobine de relais auxiliaire'), { art: 'spule' }, '') },
  { ...spule('f8.ZeitAn', 'K', N('Zeitrelais anzugverzögert', 'Relais temporisé au travail'), { art: 'zeit', typ: 'an' }, R(-28, -8, 14, 16) + L(-28, -8, -14, 8) + L(-28, 8, -14, -8)) },
  { ...spule('f8.ZeitAb', 'K', N('Zeitrelais abfallverzögert', 'Relais temporisé au repos'), { art: 'zeit', typ: 'ab' }, R(-28, -8, 14, 16, 'fl')) },
  { ...spule('f8.Stromstoss', 'K', N('Stromstoßschalter (Spule)', 'Télérupteur (bobine)'), { art: 'stromstoss' }, R(-28, -8, 14, 16) + P('M-25 4 H-21 V-4 H-17')) },

  // Kontakte (gehören über den Namen zur Spule bzw. zum Schutzgerät)
  { typ: 'f8.Schliesser', kb: 'K', name: N('Schließer (Kontakt)', 'Contact à fermeture (NO)'), gruppe: 'kontakte', steckbrief: 'f8.Schliesser', pins: ZWEI, box: [-14, -20, 10, 20], schalt: { art: 'kontakt' },
    netz: kontaktNetz(false), zeichne: (b) => kontaktBild('S', b) },
  { typ: 'f8.Oeffner', kb: 'K', name: N('Öffner (Kontakt)', 'Contact à ouverture (NF)'), gruppe: 'kontakte', steckbrief: 'f8.Oeffner', pins: ZWEI, box: [-10, -20, 14, 20], schalt: { art: 'kontakt' },
    netz: kontaktNetz(true), zeichne: (b) => kontaktBild('O', b) },
  { typ: 'f8.Wechsler', kb: 'K', name: N('Wechsler (Kontakt)', 'Contact inverseur'), gruppe: 'kontakte', steckbrief: 'f8.Wechsler', schalt: { art: 'kontakt' },
    pins: [{ id: 'c', x: 0, y: -20 }, { id: 'nc', x: 0, y: 20 }, { id: 'no', x: 20, y: 20 }], box: [-10, -20, 24, 20],
    netz: (b, k) => [{ art: 'S', a: k('c'), b: k('nc'), zu: !b.z.betaetigt }, { id: 'no', art: 'S', a: k('c'), b: k('no'), zu: !!b.z.betaetigt }], zeichne: wechslerBild },
  { typ: 'f8.SchliesserZ', kb: 'K', name: N('Schließer, zeitverzögert', 'Contact à fermeture temporisé'), gruppe: 'kontakte', steckbrief: 'f8.KontaktZ', pins: ZWEI, box: [-16, -20, 10, 20], schalt: { art: 'kontakt' },
    param: [pVerz], netz: kontaktNetz(false), zeichne: (b) => kontaktBild('S', b, fallschirm(b)) },
  { typ: 'f8.OeffnerZ', kb: 'K', name: N('Öffner, zeitverzögert', 'Contact à ouverture temporisé'), gruppe: 'kontakte', steckbrief: 'f8.KontaktZ', pins: ZWEI, box: [-16, -20, 14, 20], schalt: { art: 'kontakt' },
    param: [pVerz], netz: kontaktNetz(true), zeichne: (b) => kontaktBild('O', b, fallschirm(b)) },
  { typ: 'f8.Hauptkontakt', kb: 'Q', name: N('Hauptkontakte dreipolig (1-2, 3-4, 5-6)', 'Contacts principaux tripolaires (1-2, 3-4, 5-6)'), gruppe: 'kontakte', steckbrief: 'f8.Hauptkontakt', pins: DREI, box: [-52, -20, 46, 20], schalt: { art: 'kontakt' },
    netz: (b, k) => ['1', '3', '5'].map((p, n) => ({ ...(n ? { id: 'p' + (n + 1) } : {}), art: 'S', a: k(p), b: k(String(+p + 1)), zu: !!b.z.betaetigt })),
    zeichne: (b) => { const zu = !!b.z?.betaetigt; return POLE.map((x) => verschiebe(x, g(kontakt('S', zu), zu ? 'aktiv' : ''))).join('') + strich(zu ? -40 : -45, -1, zu ? 40 : 35, -1); } },

  // Befehlsgeräte
  { typ: 'f8.TasterS', kb: 'S', name: N('Taster Schließer', 'Bouton-poussoir à fermeture'), gruppe: 'befehl', steckbrief: 'f8.Taster', pins: ZWEI, box: [-24, -20, 10, 20], bedien: 'taster',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: kontaktNetz(false), zeichne: (b) => tasterBild('S', b, knopf()) },
  { typ: 'f8.TasterO', kb: 'S', name: N('Taster Öffner', 'Bouton-poussoir à ouverture'), gruppe: 'befehl', steckbrief: 'f8.Taster', pins: ZWEI, box: [-24, -20, 14, 20], bedien: 'taster',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: kontaktNetz(true), zeichne: (b) => tasterBild('O', b, knopf()) },
  { typ: 'f8.Rastschalter', kb: 'S', name: N('Schalter, rastend (Schließer)', 'Interrupteur à accrochage (NO)'), gruppe: 'befehl', steckbrief: 'f8.Rastschalter', pins: ZWEI, box: [-24, -20, 10, 20], bedien: 'schalter',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: kontaktNetz(false), zeichne: (b) => tasterBild('S', b, knopf() + rast) },
  { typ: 'f8.NotHalt', kb: 'S', name: N('Not-Halt (rastender Öffner)', 'Arrêt d’urgence (NF à accrochage)'), gruppe: 'befehl', steckbrief: 'f8.NotHalt', pins: ZWEI, box: [-26, -20, 14, 20], bedien: 'schalter',
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: kontaktNetz(true), zeichne: (b) => tasterBild('O', b, pilz + rast) },
  { typ: 'f8.Endschalter', kb: 'B', name: N('Endschalter (Positionsschalter)', 'Interrupteur de position (fin de course)'), gruppe: 'befehl', steckbrief: 'f8.Endschalter', pins: ZWEI, box: [-26, -20, 14, 20], bedien: 'taster',
    param: [{ id: 'kontakt', name: N('Kontaktart', 'Type de contact'), art: 'wahl', std: 'S', wahl: [{ w: 'S', name: N('Schließer', 'À fermeture') }, { w: 'O', name: N('Öffner', 'À ouverture') }] }],
    takt: (b) => (b.z.betaetigt ? 1 : 0), netz: (b, k) => kontaktNetz(b.p.kontakt === 'O')(b, k), zeichne: (b) => tasterBild(b.p?.kontakt === 'O' ? 'O' : 'S', b, rolle) },

  // Schutzgeräte
  { typ: 'f8.Motorschutz', kb: 'F', name: N('Motorschutzrelais (Überlastrelais)', 'Relais thermique (de surcharge)'), gruppe: 'schutz', steckbrief: 'f8.Motorschutz', pins: DREI, box: [-52, -20, 50, 20],
    schalt: { art: 'schutz', faktor: 1.2, pole: ['', 'p2', 'p3'] }, bedien: 'reset',
    param: [{ id: 'In', name: N('Einstellstrom', 'Courant de réglage'), einheit: 'A', std: 5, min: 0.01 }, { id: 'T', name: N('Auslösezeit bei Überlast', 'Temps de déclenchement en surcharge'), einheit: 's', std: 2, min: 0.01 },
      { id: 'Rh', name: N('Widerstand des Heizleiters je Pol (0 = ideal)', 'Résistance de l’élément chauffant par pôle (0 = idéal)'), einheit: 'Ω', std: 0, min: 0 }],
    // ideal als Strommesser; mit Heizleiterwiderstand Rh > 0 als Widerstand (nötig, wenn ein Schütz das Relais überbrückt)
    netz: (b, k) => [['1', '2', ''], ['3', '4', 'p2'], ['5', '6', 'p3']].map(([a, z, id]) => ({ ...(id ? { id } : {}), ...(b.p.Rh > 0 ? { art: 'R', R: b.p.Rh } : { art: 'AM' }), a: k(a), b: k(z) })),
    takt: (b) => (b.z.an ? 1 : 0),
    zeichne: (b) => R(-50, -10, 100, 20, b.z?.an ? 'aktiv' : '') + POLE.map((x) => P(`M${x} -20 V-10 M${x} -6 H${x + 5} V6 H${x} M${x} 10 V20`)).join('') },
  { typ: 'f8.Ruecksteller', kb: 'F', name: N('Rückstelltaste (Schutzgerät)', 'Bouton de réarmement'), gruppe: 'schutz', steckbrief: 'f8.Motorschutz', bedien: 'reset', deko: true, pins: [], box: [-16, -12, 16, 12],
    zeichne: () => R(-12, -8, 24, 16) + T(0, 4, 'R', { gr: 11 }) },
  { typ: 'f8.Sicherung1', kb: 'F', name: N('Sicherung / Leitungsschutzschalter einpolig', 'Fusible / disjoncteur unipolaire'), gruppe: 'schutz', steckbrief: 'f8.Sicherung', pins: ZWEI, box: [-10, -20, 10, 20],
    schalt: { art: 'schutz', faktor: 1.45 }, bedien: 'reset',
    param: [{ id: 'In', name: N('Bemessungsstrom', 'Courant assigné'), einheit: 'A', std: 10, min: 0.01 }, { id: 'T', name: N('Auslösezeit bei Überstrom', 'Temps de déclenchement'), einheit: 's', std: 0.1, min: 0.001 }],
    takt: (b) => (b.z.an ? 1 : 0),
    netz: (b, k) => [{ art: 'S', a: k('a'), b: k('b'), zu: !b.z.an }],
    zeichne: (b) => L(0, -20, 0, 20, b.z?.an ? '' : '') + R(-6, -12, 12, 24, b.z?.an ? 'aktiv' : '') },
  { typ: 'f8.Sicherung3', kb: 'F', name: N('Sicherung / Leitungsschutzschalter dreipolig', 'Fusible / disjoncteur tripolaire'), gruppe: 'schutz', steckbrief: 'f8.Sicherung', pins: DREI, box: [-48, -20, 48, 20],
    schalt: { art: 'schutz', faktor: 1.45, pole: ['', 'p2', 'p3'] }, bedien: 'reset',
    param: [{ id: 'In', name: N('Bemessungsstrom', 'Courant assigné'), einheit: 'A', std: 16, min: 0.01 }, { id: 'T', name: N('Auslösezeit bei Überstrom', 'Temps de déclenchement'), einheit: 's', std: 0.1, min: 0.001 }],
    takt: (b) => (b.z.an ? 1 : 0),
    netz: (b, k) => ['1', '3', '5'].map((p, n) => ({ ...(n ? { id: 'p' + (n + 1) } : {}), art: 'S', a: k(p), b: k(String(+p + 1)), zu: !b.z.an })),
    zeichne: (b) => POLE.map((x) => L(x, -20, x, 20) + R(x - 5, -12, 10, 24, b.z?.an ? 'aktiv' : '')).join('') },

  // Melde- und Verbrauchsgeräte
  { typ: 'f8.Leuchte', kb: 'P', name: N('Meldeleuchte', 'Voyant lumineux'), gruppe: 'verbraucher', steckbrief: 'f8.Leuchte', pins: ZWEI, box: [-14, -20, 14, 20],
    param: [{ id: 'Un', name: N('Bemessungsspannung', 'Tension assignée'), einheit: 'V', std: 24 }, { id: 'Pn', name: N('Bemessungsleistung', 'Puissance assignée'), einheit: 'W', std: 2, min: 0.001 }],
    netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: b.p.Un ** 2 / b.p.Pn }],
    takt: (b, w) => (w && Math.abs(w.p) > 0.25 * b.p.Pn ? 1 : 0),
    zeichne: (b, lauf) => { const h = lauf?.w ? Math.min(1, Math.abs(lauf.w.p) / b.p.Pn) : 0; return L(0, -20, 0, -10) + L(0, 10, 0, 20) + `<circle cx="0" cy="0" r="10" class="leucht" style="--hell:${h.toFixed(2)}"/>` + L(-7, -7, 7, 7) + L(-7, 7, 7, -7); } },
  { typ: 'f8.Motor', kb: 'M', name: N('Drehstrommotor (U, V, W)', 'Moteur triphasé (U, V, W)'), gruppe: 'verbraucher', steckbrief: 'f8.Motor', bedien: 'schalter', schalt: schaltMotor,
    pins: [{ id: 'U', x: -40, y: -40 }, { id: 'V', x: 0, y: -40 }, { id: 'W', x: 40, y: -40 }], box: [-44, -40, 44, 28], param: pMotor,
    netz: (b, k) => { const s = k.intern(), m1 = k.intern(), m2 = k.intern(), m3 = k.intern();
      return [...strang(b, k('U'), s, { m: m1, l: 'lu' }), ...strang(b, k('V'), s, { m: m2, r: 'v', l: 'lv' }), ...strang(b, k('W'), s, { m: m3, r: 'w', l: 'lw' })]; },
    takt: (b, w, sim) => Math.abs(motorZustand(b, sim, 'v')), anzeige: (b, sim, sp) => motorText(b, sp),
    zeichne: (b) => motorLeitungen(-1) + motorBild(b) },
  { typ: 'f8.Motor6', kb: 'M', name: N('Drehstrommotor, sechs Klemmen (Stern-Dreieck)', 'Moteur triphasé à six bornes (étoile-triangle)'), gruppe: 'verbraucher', steckbrief: 'f8.Motor', bedien: 'schalter', schalt: schaltMotor,
    pins: [{ id: 'U1', x: -40, y: -40 }, { id: 'V1', x: 0, y: -40 }, { id: 'W1', x: 40, y: -40 }, { id: 'U2', x: -40, y: 40 }, { id: 'V2', x: 0, y: 40 }, { id: 'W2', x: 40, y: 40 }], box: [-44, -40, 44, 40], param: pMotor,
    netz: (b, k) => { const m1 = k.intern(), m2 = k.intern(), m3 = k.intern();
      return [...strang(b, k('U1'), k('U2'), { m: m1, l: 'lu' }), ...strang(b, k('V1'), k('V2'), { m: m2, r: 'v', l: 'lv' }), ...strang(b, k('W1'), k('W2'), { m: m3, r: 'w', l: 'lw' })]; },
    takt: (b, w, sim) => Math.abs(motorZustand(b, sim, 'v')), anzeige: (b, sim, sp) => motorText(b, sp),
    zeichne: (b) => motorLeitungen(-1) + motorLeitungen(1) + motorBild(b)
      + T(-44, -30, 'U1', { gr: 8, anker: 'end' }) + T(44, -30, 'W1', { gr: 8, anker: 'start' }) + T(-44, 36, 'U2', { gr: 8, anker: 'end' }) + T(44, 36, 'W2', { gr: 8, anker: 'start' }) },

  // Fühler (Kennbuchstabe B): von Hand umschaltbar (Klick), Kontaktart wählbar
  fuehler('f8.Niveauschalter', N('Niveauschalter (Schwimmerschalter)', 'Interrupteur de niveau (à flotteur)'), K(-24, -3, 4) + P('M-31 5 q2 -3 4 0 t4 0 t4 0')),
  fuehler('f8.Druckschalter', N('Druckschalter (Druckwächter)', 'Pressostat'), R(-31, -7, 14, 14) + T(-24, 4, 'p', { gr: 10 })),
  fuehler('f8.Thermostat', N('Thermostat (Temperaturschalter)', 'Thermostat'), R(-31, -7, 14, 14) + T(-24, 4, 'ϑ', { gr: 10 })),
  // Wahlschalter rastend als Wechsler: Ruhe = Hand (c–nc), betätigt = Automatik (c–no)
  { typ: 'f8.Wahlschalter', kb: 'S', name: N('Wahlschalter Hand/Automatik (rastender Wechsler)', 'Sélecteur manuel/automatique (inverseur à accrochage)'), gruppe: 'befehl', steckbrief: 'f8.Wahlschalter', bedien: 'schalter',
    pins: [{ id: 'c', x: 0, y: -20 }, { id: 'nc', x: 0, y: 20 }, { id: 'no', x: 20, y: 20 }], box: [-24, -20, 24, 20],
    takt: (b) => (b.z.betaetigt ? 1 : 0),
    netz: (b, k) => [{ art: 'S', a: k('c'), b: k('nc'), zu: !b.z.betaetigt }, { id: 'no', art: 'S', a: k('c'), b: k('no'), zu: !!b.z.betaetigt }],
    zeichne: (b) => wechslerBild(b) + strich(-3, 0, -16, 0) + knopf() + rast + T(-8, 19, 'H', { gr: 8 }) + T(24, 6, 'A', { gr: 8, anker: 'start' }) },
  // Hupe / Summer
  { typ: 'f8.Hupe', kb: 'P', name: N('Hupe (akustischer Melder)', 'Avertisseur sonore (klaxon)'), gruppe: 'verbraucher', steckbrief: 'f8.Hupe', pins: ZWEI, box: [-16, -20, 12, 20],
    param: [{ id: 'Un', name: N('Bemessungsspannung', 'Tension assignée'), einheit: 'V', std: 24 }, { id: 'Pn', name: N('Bemessungsleistung', 'Puissance assignée'), einheit: 'W', std: 5, min: 0.001 }],
    netz: (b, k) => [{ art: 'R', a: k('a'), b: k('b'), R: b.p.Un ** 2 / b.p.Pn }],
    takt: (b, w) => (w && Math.abs(w.p) > 0.25 * b.p.Pn ? 1 : 0),
    zeichne: (b, lauf) => { const an = lauf?.w && Math.abs(lauf.w.p) > 0.25 * b.p.Pn; return L(0, -20, 0, -8) + L(0, 8, 0, 20) + R(-4, -8, 8, 16, an ? 'aktiv' : '') + P('M-4 -8 L-13 -14 V14 L-4 8', an ? 'aktiv' : ''); } },
  // dreipoliger Widerstand (Anlasswiderstand, Heizstränge)
  { typ: 'f8.Widerstand3', kb: 'R', name: N('Widerstand dreipolig (Anlasswiderstand, Heizung)', 'Résistance tripolaire (démarrage, chauffage)'), gruppe: 'verbraucher', steckbrief: 'f8.Widerstand3', pins: DREI, box: [-48, -20, 48, 20],
    param: [{ id: 'R', name: N('Widerstand je Strang', 'Résistance par phase'), einheit: 'Ω', std: 20, min: 0.001 }],
    netz: (b, k) => ['1', '3', '5'].map((p, n) => ({ ...(n ? { id: 'p' + (n + 1) } : {}), art: 'R', a: k(p), b: k(String(+p + 1)), R: b.p.R })),
    zeichne: () => POLE.map((x) => L(x, -20, x, -12) + L(x, 12, x, 20) + R(x - 6, -12, 12, 24)).join('') },
  // Fehlerstelle zum Ausprobieren: Kurzschluss (schließt beim Klick über R) oder Leiterunterbrechung (öffnet beim Klick)
  { typ: 'f8.Fehler', kb: 'X', name: N('Fehlerstelle (Kurzschluss / Unterbrechung)', 'Défaut (court-circuit / coupure)'), gruppe: 'schutz', steckbrief: 'f8.Fehler', pins: ZWEI, box: [-12, -20, 12, 20], bedien: 'schalter',
    param: [{ id: 'art', name: N('Fehlerart', 'Type de défaut'), art: 'wahl', std: 'kurzschluss', wahl: [{ w: 'kurzschluss', name: N('Kurzschluss beim Klick', 'Court-circuit au clic') }, { w: 'unterbrechung', name: N('Unterbrechung beim Klick', 'Coupure au clic') }] },
      { id: 'R', name: N('Widerstand der Fehlerstelle', 'Résistance du défaut'), einheit: 'Ω', std: 0.5, min: 0.001 }],
    takt: (b) => (b.z.betaetigt ? 1 : 0),
    netz: (b, k) => { const m = k.intern(), zu = b.p.art === 'unterbrechung' ? !b.z.betaetigt : !!b.z.betaetigt;
      return [{ art: 'S', a: k('a'), b: m, zu }, { id: 'r', art: 'R', a: m, b: k('b'), R: b.p.art === 'unterbrechung' ? 0.001 : b.p.R }]; },
    zeichne: (b) => { const zu = b.p?.art === 'unterbrechung' ? !b.z?.betaetigt : !!b.z?.betaetigt;
      return L(0, -20, 0, -8) + L(0, 8, 0, 20) + (zu ? L(0, -8, 0, 8, 'aktiv') : '') + P('M10 -12 L2 -1 H8 L0 10', b.z?.betaetigt ? 'aktiv' : '') + P('M0 10 l1 -6 l4 3 Z', 'fl'); } },

  // Dahlandermotor (polumschaltbar Δ/YY): je Strang zwei gleiche Wicklungshälften mit Mittelanzapfung.
  // Ecken 1U, 1V, 1W (oben), Anzapfungen 2U, 2V, 2W (unten). Niedrige Drehzahl: Netz an 1U-1V-1W, 2U-2V-2W offen (Dreieck,
  // je Strang zwei Hälften in Reihe). Hohe Drehzahl: Netz an 2U-2V-2W, 1U-1V-1W verbunden (Doppelstern YY, Hälften parallel).
  { typ: 'f8.Dahlander', kb: 'M', name: N('Dahlandermotor (polumschaltbar, Δ/YY)', 'Moteur Dahlander (à couplage de pôles, Δ/YY)'), gruppe: 'verbraucher', steckbrief: 'f8.Dahlander',
    pins: [{ id: '1U', x: -40, y: -40 }, { id: '1V', x: 0, y: -40 }, { id: '1W', x: 40, y: -40 }, { id: '2U', x: -40, y: 40 }, { id: '2V', x: 0, y: 40 }, { id: '2W', x: 40, y: 40 }], box: [-44, -40, 44, 40],
    offenErlaubt: ['1U', '1V', '1W', '2U', '2V', '2W'],
    param: [{ id: 'R', name: N('Wirkwiderstand je Wicklungshälfte', 'Résistance par demi-enroulement'), einheit: 'Ω', std: 32, min: 0.1 },
      { id: 'L', name: N('Induktivität je Wicklungshälfte', 'Inductance par demi-enroulement'), einheit: 'H', std: 0.076394, min: 0 },
      { id: 'p', name: N('Polpaarzahl bei niedriger Drehzahl', 'Nombre de paires de pôles en petite vitesse'), einheit: '', std: 2, min: 2 },
      { id: 's', name: N('Schlupf', 'Glissement'), einheit: '', std: 0.04, min: 0, max: 0.5 }],
    // Hälften: a1 1U–2U, a2 2U–1V; b1 1V–2V, b2 2V–1W; c1 1W–2W, c2 2W–1U (Hauptelement: R der Hälfte a1)
    netz: (b, k) => {
      const h = [['1U', '2U', 'a1'], ['2U', '1V', 'a2'], ['1V', '2V', 'b1'], ['2V', '1W', 'b2'], ['1W', '2W', 'c1'], ['2W', '1U', 'c2']], el = [];
      for (const [a, z, id] of h) { const m = k.intern(); el.push({ ...(id === 'a1' ? {} : { id }), art: 'R', a: k(a), b: m, R: b.p.R }, { id: 'l' + id, art: 'L', a: m, b: k(z), L: b.p.L }); }
      return el;
    },
    takt: (b, w, sim) => dahlanderZustand(b, sim),
    anzeige: (b, sim, sp) => (b.z?.n ? `n = ${b.z.n} ${sp === 'fr' ? 'tr/min' : '1/min'}` : sp === 'fr' ? 'arrêt' : 'steht'),
    zeichne: (b) => motorLeitungen(-1) + motorLeitungen(1) + motorBild(b) + T(-26, 3, 'Δ/YY', { gr: 7, anker: 'end' })
      + T(-44, -30, '1U', { gr: 8, anker: 'end' }) + T(44, -30, '1W', { gr: 8, anker: 'start' }) + T(-44, 36, '2U', { gr: 8, anker: 'end' }) + T(44, 36, '2W', { gr: 8, anker: 'start' }) },

  // Wischrelais: Kontakte schalten nur kurz (Zeit T) beim Erregen (Einschaltwischer) bzw. beim Abschalten (Ausschaltwischer)
  { ...spule('f8.Wischrelais', 'K', N('Wischrelais (Ein- oder Ausschaltwischer)', 'Relais à impulsion (à l’enclenchement ou au déclenchement)'), { art: 'wisch' },
    R(-28, -8, 14, 16) + P('M-25 4 H-23 V-4 H-19 V4 H-17')),
    param: [pUn(24), pRs(480), pAc, pT(2), { id: 'art', name: N('Wischen', 'Impulsion'), art: 'wahl', std: 'ein', wahl: [{ w: 'ein', name: N('beim Einschalten', 'à l’enclenchement') }, { w: 'aus', name: N('beim Ausschalten', 'au déclenchement') }] }] },
  // Wischkontakt: Schließer eines Wischrelais (Zeichen mit Wischpfeil am beweglichen Kontakt)
  { typ: 'f8.Wischkontakt', kb: 'K', name: N('Wischkontakt (Schließer eines Wischrelais)', 'Contact à impulsion (NO d’un relais à impulsion)'), gruppe: 'kontakte', steckbrief: 'f8.Wischrelais', pins: ZWEI, box: [-18, -20, 10, 20], schalt: { art: 'kontakt' },
    netz: kontaktNetz(false), zeichne: (b) => kontaktBild('S', b, P('M-16 4 L-10 -4 M-10 -4 l-1 5 M-10 -4 l-5 2')) },

  // Wahlschalter mit drei Rastungen Hand – 0 – Automatik: zwei Schließer (H: c–h, A: c–a), in 0 beide offen
  { typ: 'f8.Wahlschalter3', kb: 'S', name: N('Wahlschalter Hand – 0 – Automatik (drei Stellungen)', 'Sélecteur manuel – 0 – automatique (trois positions)'), gruppe: 'befehl', steckbrief: 'f8.Wahlschalter3', bedien: 'schalter',
    pins: [{ id: 'c', x: 0, y: -20 }, { id: 'h', x: 0, y: 20 }, { id: 'a', x: 40, y: 20 }], box: [-26, -20, 50, 20],
    param: [{ id: 'stellung', name: N('Stellung beim Start', 'Position au départ'), art: 'wahl', std: '0', wahl: [{ w: 'H', name: N('Hand', 'Manuel') }, { w: '0', name: N('Aus (0)', 'Arrêt (0)') }, { w: 'A', name: N('Automatik', 'Automatique') }] }],
    takt: (b) => b.z.stufe ?? 0,
    anzeige: (b, sim, sp) => { const s = FOLGE3[b.z?.idx ?? 0]; return s === 'H' ? (sp === 'fr' ? 'manuel' : 'Hand') : s === 'A' ? (sp === 'fr' ? 'automatique' : 'Automatik') : '0'; },
    netz: (b, k) => { const st = stellung3(b); return [{ art: 'S', a: k('c'), b: k('h'), zu: st === 'H' }, { id: 'a', art: 'S', a: k('c'), b: k('a'), zu: st === 'A' }]; },
    zeichne: (b) => { const st = b.z?.idx !== undefined ? FOLGE3[b.z.idx] : b.p?.stellung ?? '0';
      return L(0, -20, 40, -20) + [[0, st === 'H'], [40, st === 'A']].map(([x, zu]) => verschiebe(x, g(kontakt('S', zu), zu ? 'aktiv' : ''))).join('')
        + strich(-4, 0, 36, 0) + strich(-6, 0, -14, 0) + K(-19, 0, 5) + L(-19, -5, -19, 5)
        + T(-6, 17, 'H', { gr: 8, anker: 'end' }) + T(44, 13, 'A', { gr: 8, anker: 'start' }); } },
];
