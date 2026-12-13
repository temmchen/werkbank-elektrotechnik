// Bauteile der Digitaltechnik (Schaltzeichen nach EN 60617-12). Zustand liegt in b.z (init gibt b.z zurück).
import { L, R, K, P, T, pfeil } from '../../core/symbol.js';

const G = { ein: 'f9.ein', glied: 'f9.glied', speicher: 'f9.speicher', zaehler: 'f9.zaehler', anzeige: 'f9.anzeige', netz: 'f9.netzwerk' };

// Beschriftung; '~' vor einem Zeichen setzt den Überstrich (Negation), z. B. '~Q', 'V/~R'
export function schrift(x, y, txt, anker = 'middle', gr = 10) {
  const zeichen = []; let neg = false;
  for (const c of txt) { if (c === '~') { neg = true; continue; } zeichen.push([c, neg]); neg = false; }
  const bw = gr * 0.62, w = zeichen.length * bw, x0 = anker === 'start' ? x : anker === 'end' ? x - w : x - w / 2;
  let s = T(x, y, zeichen.map((z) => z[0]).join(''), { anker, gr });
  zeichen.forEach(([, n], k) => { if (n) s += L(+(x0 + k * bw + 0.5).toFixed(1), y - gr, +(x0 + (k + 1) * bw - 0.5).toFixed(1), y - gr); });
  return s;
}
const bit = (v) => (v ? 1 : 0);
// Flanke 0 → 1 am Eingang c; beim Start (erster Zeitpunkt) wird nur gemerkt, damit das Einschwingen keine Flanke zählt
function flanke(z, c, t, schl = 'alt') {
  z.t0 ??= t;
  const ja = t > z.t0 || z.bereit ? z[schl] === 0 && c === 1 : false;
  if (t > z.t0) z.bereit = true;
  z[schl] = c; return ja;
}
const bits = (n, k) => (n >> k) & 1;

// Allgemeiner Kasten: Rumpf von (-w, y1) bis (w, y2); Eingänge links bei x = -w-20, Ausgänge rechts bei x = w+20.
// ein/aus: [id, y, beschriftung?, art?]  art: 'takt' (Dreieck) | 'neg' (Kreis)
function kasten(o) {
  const w = o.w ?? 20, [y1, y2] = o.h, xe = -w - 20, xa = w + 20;
  const pins = [...o.ein.map(([id, y]) => ({ id, x: xe, y })), ...o.aus.map(([id, y]) => ({ id, x: xa, y }))];
  const def = {
    typ: o.typ, kb: o.kb ?? 'D', name: o.name, gruppe: o.gruppe, steckbrief: o.sb, pins,
    box: [xe, y1, xa, y2], rumpf: [-w, y1, w, y2], param: o.param ?? [], offenErlaubt: o.aus.map((a) => a[0]),
    digital: { ein: o.ein.map((e) => e[0]), aus: o.aus.map((a) => a[0]), init: (b) => Object.assign(b.z, { t0: undefined, bereit: false, alt: null }, o.init?.(b) ?? {}), schritt: o.schritt },
    zeichne(b, lauf) {
      const pg = lauf?.w?.pegel ?? {}, ei = lauf?.w?.ein ?? {};
      let s = R(-w, y1, 2 * w, y2 - y1);
      for (const [id, y, lab, art] of o.ein) {
        s += L(xe, y, -w, y, ei[id] ? 'aktiv' : '');
        if (art === 'takt') s += P(`M${-w} ${y - 5}L${-w + 7} ${y}L${-w} ${y + 5}`);
        if (lab) s += schrift(-w + (art === 'takt' ? 9 : 3), y + 4, lab, 'start');
      }
      for (const [id, y, lab, art] of o.aus) {
        const kl = pg[id] ? 'aktiv' : '';
        s += art === 'neg' ? K(w + 4, y, 4, kl) + L(w + 8, y, xa, y, kl) : L(w, y, xa, y, kl);
        if (lab) s += schrift(w - 3, y + 4, lab, 'end');
      }
      if (o.symbol) s += schrift(0, y1 + 14, o.symbol, 'middle', o.symbolGr ?? 12);
      if (o.bild) s += o.bild(b, lauf);
      return s;
    },
  };
  return Object.assign(def, o.extra ?? {});
}

// ------------------------------------------------------------------ Eingabe und Anzeige
const pegelVon = (b, lauf) => (lauf?.w?.pegel?.y ?? (b.z?.betaetigt ? 1 : 0));
const eingabe = (typ, bedien, name, sb) => ({
  typ, kb: 'S', name, gruppe: G.ein, steckbrief: sb, bedien,
  pins: [{ id: 'y', x: 40, y: 0 }], box: [-20, -14, 40, 14], rumpf: [-20, -14, 20, 14],
  digital: { ein: [], aus: ['y'], schritt: (e, z, b) => ({ y: bit(b.z.betaetigt) }) },
  takt: (b, w) => w?.pegel?.y ?? 0,
  zeichne(b, lauf) {
    const v = pegelVon(b, lauf);
    const knopf = bedien === 'taster' ? L(-6, -6, -6, 6) + L(-10, -6, -2, -6) : '';
    return R(-20, -14, 40, 28) + knopf + T(8, 4, v ? '1' : '0', { gr: 12 }) + L(20, 0, 40, 0, v ? 'aktiv' : '')
      + (bedien === 'schalter' ? L(-14, 6, -2, -6) + K(-14, 6, 2) : '');
  },
});

const LED = {
  typ: 'f9.LED', kb: 'P', name: { de: 'Leuchtanzeige (LED)', fr: 'Voyant (LED)' }, gruppe: G.anzeige, steckbrief: 'f9.led',
  pins: [{ id: 'a', x: -40, y: 0 }], box: [-40, -14, 14, 14], rumpf: [-12, -14, 14, 14],
  digital: { ein: ['a'], aus: [], init: (b) => Object.assign(b.z, { an: 0 }), schritt: (e, z) => { z.an = e.a; return {}; } },
  takt: (b, w) => w?.z?.an ?? 0,
  zeichne(b, lauf) {
    const an = lauf?.w?.z?.an ?? 0;
    return L(-40, 0, -10, 0, an ? 'aktiv' : '') + `<circle cx="0" cy="0" r="10" class="leucht" style="--hell:${an}"/>`
      + L(-7, -7, 7, 7) + L(-7, 7, 7, -7) + pfeil(6, -12, 14, -20) + pfeil(10, -8, 18, -16);
  },
};
const MESS = {
  typ: 'f9.Messpunkt', kb: 'P', name: { de: 'Messpunkt (Zeitablaufdiagramm)', fr: 'Point de mesure (chronogramme)' }, gruppe: G.anzeige, steckbrief: 'f9.messpunkt',
  pins: [{ id: 'a', x: -20, y: 0 }], box: [-20, -10, 12, 10], rumpf: [-8, -10, 12, 10],
  digital: { ein: ['a'], aus: [], init: (b) => Object.assign(b.z, { v: 0 }), schritt: (e, z) => { z.v = e.a; return {}; } },
  takt: (b, w) => w?.z?.v ?? 0,
  zeichne(b, lauf) { const v = lauf?.w?.z?.v ?? 0; return L(-20, 0, -6, 0, v ? 'aktiv' : '') + K(0, 0, 6) + P('M-3 3L-3 -3L3 -3L3 3'); },
};
const PEGEL = {
  typ: 'f9.Pegel', kb: 'G', name: { de: 'Fester Pegel 0/1', fr: 'Niveau fixe 0/1' }, gruppe: G.ein, steckbrief: 'f9.pegel',
  param: [{ id: 'w', name: { de: 'Pegel', fr: 'Niveau' }, einheit: '', std: 1, art: 'wahl', wahl: [{ w: 0, name: '0' }, { w: 1, name: '1' }] }],
  pins: [{ id: 'y', x: 40, y: 0 }], box: [-20, -12, 40, 12], rumpf: [-20, -12, 20, 12],
  digital: { ein: [], aus: ['y'], schritt: (e, z, b) => ({ y: bit(+b.p.w) }) },
  zeichne(b) { const v = bit(+(b.p?.w ?? 1)); return R(-20, -12, 40, 24) + T(0, 4, v ? '1' : '0', { gr: 12 }) + L(20, 0, 40, 0, v ? 'aktiv' : ''); },
};
const TAKT = {
  typ: 'f9.Takt', kb: 'G', name: { de: 'Taktgeber', fr: 'Générateur d’horloge' }, gruppe: G.ein, steckbrief: 'f9.takt',
  param: [{ id: 'f', name: { de: 'Frequenz', fr: 'Fréquence' }, einheit: 'Hz', std: 1, min: 0.01, max: 1000, lauf: true }],
  pins: [{ id: 'y', x: 40, y: 0 }], box: [-20, -14, 40, 14], rumpf: [-20, -14, 20, 14],
  // Takt beginnt mit 0, steigende Flanken bei t = (k + ½)/f
  digital: { ein: [], aus: ['y'], schritt: (e, z, b, t) => ({ y: ((t * (+b.p.f || 1)) % 1) >= 0.5 ? 1 : 0 }) },
  takt: (b, w) => w?.pegel?.y ?? 0,
  zeichne(b, lauf) { const v = lauf?.w?.pegel?.y ?? 0; return R(-20, -14, 40, 28) + P('M-14 6L-7 6L-7 -6L0 -6L0 6L7 6L7 -6L14 -6') + L(20, 0, 40, 0, v ? 'aktiv' : ''); },
};

// Prellender Wechseltaster: Schließer 14 und Öffner 12 an einem gemeinsamen Kontakt 11 (Pegel 1 = Kontakt geschlossen).
// Beim Drücken öffnet der Öffner sofort, der Schließer schließt n-mal kurz hintereinander, bevor er geschlossen bleibt;
// beim Loslassen öffnet der Schließer sofort und der Öffner prellt ebenso. Prellzeit t_p in ms, je Teilstück mindestens 2 ms.
const prellt = (dt, p) => { const n = Math.max(1, Math.round(+p.n || 1)), d = Math.max(0.002, (+p.tp || 0) / 1000 / (2 * n - 1)), k = Math.floor((dt + 1e-9) / d);
  return k >= 2 * n - 1 ? 1 : k % 2 === 0 ? 1 : 0; };
const PRELL = {
  typ: 'f9.TasterPrell', kb: 'S', name: { de: 'Prellender Wechseltaster', fr: 'Bouton inverseur à rebonds' }, gruppe: G.ein, steckbrief: 'f9.prelltaster', bedien: 'taster',
  param: [{ id: 'n', name: { de: 'Zahl der Prellungen', fr: 'Nombre de rebonds' }, einheit: '', std: 3, min: 1, max: 10 },
    { id: 'tp', name: { de: 'Prellzeit t_p', fr: 'Durée des rebonds t_p' }, einheit: 'ms', std: 20, min: 2, max: 200 }],
  pins: [{ id: 'NO', x: 40, y: -20 }, { id: 'NC', x: 40, y: 20 }], box: [-20, -34, 40, 34], rumpf: [-20, -34, 20, 34], offenErlaubt: ['NO', 'NC'],
  digital: { ein: [], aus: ['NO', 'NC'], init: (b) => Object.assign(b.z, { zu: !!b.z.betaetigt, tw: -1 }),
    schritt: (e, z, b, t) => {
      const zu = !!b.z.betaetigt; if (zu !== z.zu) { z.zu = zu; z.tw = t; }
      const dt = t - z.tw, prell = z.tw >= 0 ? prellt(dt, b.p) : 1;
      return zu ? { NO: prell, NC: 0 } : { NO: 0, NC: z.tw >= 0 ? prell : 1 };
    } },
  takt: (b, w) => w?.pegel?.NO ?? 0,
  zeichne(b, lauf) {
    const pg = lauf?.w?.pegel ?? {}, zu = lauf ? pg.NO : 0;
    // Kontaktbild: gemeinsamer Kontakt links, Schließer oben, Öffner unten; Wippe mit Betätigung
    return R(-20, -34, 40, 68) + L(-12, 12, -12, 22) + L(-16, -26, -8, -26) + L(-12, -26, -12, -16)
      + (zu ? L(-12, 12, 10, -12) : L(-12, 12, 10, 18)) + L(10, -20, 20, -20) + L(10, 20, 20, 20)
      + L(20, -20, 40, -20, pg.NO ? 'aktiv' : '') + L(20, 20, 40, 20, pg.NC ? 'aktiv' : '')
      + T(14, -24, '14', { gr: 7, anker: 'middle' }) + T(14, 30, '12', { gr: 7, anker: 'middle' });
  },
};

// ------------------------------------------------------------------ Verknüpfungsglieder
const EINGANG_Y = { 1: [0], 2: [-20, 20], 3: [-20, 0, 20], 4: [-40, -20, 20, 40] };
const IDS = ['a', 'b', 'c', 'd'];
const GLIED = {
  UND: { sym: '&', f: (v) => v.every(Boolean), neg: false, de: 'UND', fr: 'ET', sb: 'f9.und' },
  ODER: { sym: '≥1', f: (v) => v.some(Boolean), neg: false, de: 'ODER', fr: 'OU', sb: 'f9.oder' },
  NAND: { sym: '&', f: (v) => v.every(Boolean), neg: true, de: 'NAND', fr: 'NON-ET', sb: 'f9.nand' },
  NOR: { sym: '≥1', f: (v) => v.some(Boolean), neg: true, de: 'NOR', fr: 'NON-OU', sb: 'f9.nor' },
  XOR: { sym: '=1', f: (v) => v.filter(Boolean).length % 2 === 1, neg: false, de: 'XOR (Exklusiv-ODER)', fr: 'OU exclusif (XOR)', sb: 'f9.xor' },
  XNOR: { sym: '=1', f: (v) => v.filter(Boolean).length % 2 === 1, neg: true, de: 'XNOR (Äquivalenz)', fr: 'NON-OU exclusif (XNOR)', sb: 'f9.xnor' },
  NICHT: { sym: '1', f: (v) => v[0], neg: true, de: 'NICHT', fr: 'NON', sb: 'f9.nicht' },
};
function glied(art, n) {
  const g = GLIED[art], ys = EINGANG_Y[n], ids = IDS.slice(0, n), h = n === 4 ? 50 : 30;
  return kasten({
    typ: `f9.${art}${art === 'NICHT' ? '' : n}`, name: { de: art === 'NICHT' || art.startsWith('X') ? g.de : `${g.de} mit ${n} Eingängen`, fr: art === 'NICHT' || art.startsWith('X') ? g.fr : `${g.fr} à ${n} entrées` },
    gruppe: G.glied, sb: g.sb, w: 20, h: [-h, h], symbol: g.sym,
    ein: ids.map((id, k) => [id, ys[k]]), aus: [['y', 0, '', g.neg ? 'neg' : '']],
    schritt: (e) => { const v = bit(g.f(ids.map((id) => e[id]))); return { y: g.neg ? 1 - v : v }; },
  });
}
const glieder = [];
for (const art of ['UND', 'ODER', 'NAND', 'NOR']) for (const n of [2, 3, 4]) glieder.push(glied(art, n));
glieder.push(glied('NICHT', 1), glied('XOR', 2), glied('XNOR', 2));

// ------------------------------------------------------------------ Speicherglieder
const QQ = [['Q', -20, 'Q'], ['QN', 20, '~Q']];
const ausQ = (q, nq = 1 - q) => ({ Q: q, QN: nq });
const speicher = [
  kasten({
    typ: 'f9.RS', name: { de: 'RS-Flipflop (rücksetzdominant)', fr: 'Bascule RS (reset prioritaire)' }, gruppe: G.speicher, sb: 'f9.rs', h: [-30, 30], symbol: '',
    ein: [['S', -20, 'S'], ['R', 20, 'R']], aus: QQ, init: () => ({ q: 0 }),
    // rücksetzdominant: R hat Vorrang (S = R = 1 → Q = 0, Q̅ = 1); Q̅ ist immer die Negation von Q
    schritt: (e, z) => { if (e.R) z.q = 0; else if (e.S) z.q = 1; return ausQ(z.q); },
  }),
  kasten({
    typ: 'f9.RSLatch', name: { de: 'RS-Latch, taktzustandsgesteuert', fr: 'Verrou RS à niveau d’horloge' }, gruppe: G.speicher, sb: 'f9.rslatch', h: [-30, 30],
    ein: [['S', -20, '1S'], ['C', 0, 'C1'], ['R', 20, '1R']], aus: QQ, init: () => ({ q: 0 }),
    schritt: (e, z) => { if (e.C) { if (e.R) z.q = 0; else if (e.S) z.q = 1; } return ausQ(z.q); },
  }),
  kasten({
    typ: 'f9.DLatch', name: { de: 'D-Latch, taktzustandsgesteuert', fr: 'Verrou D à niveau d’horloge' }, gruppe: G.speicher, sb: 'f9.dlatch', h: [-30, 30],
    ein: [['D', -20, '1D'], ['C', 20, 'C1']], aus: QQ, init: () => ({ q: 0 }),
    schritt: (e, z) => { if (e.C) z.q = e.D; return ausQ(z.q); },
  }),
  kasten({
    typ: 'f9.DFF', name: { de: 'D-Flipflop (positive Flanke)', fr: 'Bascule D (front montant)' }, gruppe: G.speicher, sb: 'f9.dff', h: [-30, 30],
    ein: [['D', -20, '1D'], ['C', 20, 'C1', 'takt']], aus: QQ, init: () => ({ q: 0 }),
    schritt: (e, z, b, t) => { if (flanke(z, e.C, t)) z.q = e.D; return ausQ(z.q); },
  }),
  kasten({
    typ: 'f9.JKFF', name: { de: 'JK-Flipflop (Flanke, mit Setzen/Rücksetzen)', fr: 'Bascule JK (front, avec mise à 1/à 0)' }, gruppe: G.speicher, sb: 'f9.jkff', h: [-50, 50],
    ein: [['S', -40, 'S'], ['J', -20, '1J'], ['C', 0, 'C1', 'takt'], ['K', 20, '1K'], ['R', 40, 'R']], aus: QQ, init: () => ({ q: 0 }),
    schritt: (e, z, b, t) => {
      const f = flanke(z, e.C, t);
      if (e.R) z.q = 0; else if (e.S) z.q = 1;
      else if (f) z.q = e.J && e.K ? 1 - z.q : e.J ? 1 : e.K ? 0 : z.q;
      return ausQ(z.q);
    },
  }),
  kasten({
    typ: 'f9.TFF', name: { de: 'T-Flipflop (positive Flanke)', fr: 'Bascule T (front montant)' }, gruppe: G.speicher, sb: 'f9.tff', h: [-30, 30],
    ein: [['T', -20, '1T'], ['C', 20, 'C1', 'takt']], aus: QQ, init: () => ({ q: 0 }),
    schritt: (e, z, b, t) => { if (flanke(z, e.C, t) && e.T) z.q = 1 - z.q; return ausQ(z.q); },
  }),
  // Monoflop: steigende Flanke an A startet einen Impuls der Dauer T; nachtriggerbar verlängert jede weitere Flanke den Impuls
  kasten({
    typ: 'f9.Monoflop', name: { de: 'Monoflop (monostabile Kippstufe)', fr: 'Monostable (bascule monostable)' }, gruppe: G.speicher, sb: 'f9.monoflop', h: [-30, 30],
    param: [{ id: 'T', name: { de: 'Impulsdauer T', fr: 'Durée de l’impulsion T' }, einheit: 's', std: 0.5, min: 0.001, max: 100 },
      { id: 'nach', name: { de: 'Nachtriggerbar', fr: 'Redéclenchable' }, art: 'bool', std: false }],
    ein: [['A', 0, '', 'takt']], aus: QQ, init: () => ({ q: 0, ab: -Infinity }), symbol: '1',
    bild: () => P('M-10 14L-4 14L-4 4L4 4L4 14L10 14'),
    schritt: (e, z, b, t) => {
      const T = +b.p.T || 0.5;
      if (flanke(z, e.A, t) && (b.p.nach || t >= z.ab + T - 1e-9)) z.ab = t;
      z.q = t < z.ab + T - 1e-9 ? 1 : 0; return ausQ(z.q);
    },
    extra: { takt: (b, w) => w?.z?.q ?? 0 },
  }),
];

// ------------------------------------------------------------------ Zähler und Register
const ausN = (n) => ({ Q0: bits(n, 0), Q1: bits(n, 1), Q2: bits(n, 2), Q3: bits(n, 3) });
const Q4 = [['Q0', -60, 'Q0'], ['Q1', -20, 'Q1'], ['Q2', 20, 'Q2'], ['Q3', 60, 'Q3']];
const STAND = { takt: (b, w) => w?.z?.n ?? 0 };                     // Zählerstand als Stufenspur im Zeitablaufdiagramm
const zaehler = [
  kasten({
    typ: 'f9.ZaehlerV', name: { de: '4-Bit-Vorwärtszähler', fr: 'Compteur 4 bits (comptage)' }, gruppe: G.zaehler, sb: 'f9.zaehlerV', w: 40, h: [-80, 80], symbol: 'CTR4',
    ein: [['C', -40, 'C+', 'takt'], ['R', 40, 'R']], aus: Q4, init: () => ({ n: 0 }), extra: STAND,
    schritt: (e, z, b, t) => { const f = flanke(z, e.C, t); if (e.R) z.n = 0; else if (f) z.n = (z.n + 1) % 16; return ausN(z.n); },
  }),
  kasten({
    typ: 'f9.ZaehlerR', name: { de: '4-Bit-Rückwärtszähler', fr: 'Compteur 4 bits (décomptage)' }, gruppe: G.zaehler, sb: 'f9.zaehlerR', w: 40, h: [-80, 80], symbol: 'CTR4',
    ein: [['C', -40, 'C−', 'takt'], ['R', 40, 'R']], aus: Q4, init: () => ({ n: 0 }), extra: STAND,
    schritt: (e, z, b, t) => { const f = flanke(z, e.C, t); if (e.R) z.n = 0; else if (f) z.n = (z.n + 15) % 16; return ausN(z.n); },
  }),
  kasten({
    typ: 'f9.ZaehlerVR', name: { de: '4-Bit-Vor-/Rückwärtszähler mit Laden', fr: 'Compteur-décompteur 4 bits avec chargement' }, gruppe: G.zaehler, sb: 'f9.zaehlerVR', w: 40, h: [-160, 160], symbol: 'CTR4',
    ein: [['C', -140, 'C', 'takt'], ['U', -100, 'V/~R'], ['L', -60, 'LD'], ['R', -20, 'R'], ['D0', 20, 'D0'], ['D1', 60, 'D1'], ['D2', 100, 'D2'], ['D3', 140, 'D3']],
    aus: Q4, init: () => ({ n: 0 }), extra: STAND,
    // R vor LD (beide pegelgesteuert), sonst zählt die steigende Flanke auf (U = 1) oder ab (U = 0)
    schritt: (e, z, b, t) => {
      const f = flanke(z, e.C, t);
      if (e.R) z.n = 0; else if (e.L) z.n = e.D0 + 2 * e.D1 + 4 * e.D2 + 8 * e.D3; else if (f) z.n = (z.n + (e.U ? 1 : 15)) % 16;
      return ausN(z.n);
    },
  }),
  kasten({
    typ: 'f9.Dekade', name: { de: 'Dekadenzähler (BCD) mit Übertrag', fr: 'Compteur décimal (DCB) avec retenue' }, gruppe: G.zaehler, sb: 'f9.dekade', w: 40, h: [-100, 100], symbol: 'CTRDIV10',
    ein: [['C', -40, 'C+', 'takt'], ['E', 0, 'EN'], ['R', 40, 'R']], aus: [...Q4, ['CO', 80, 'CO']], init: () => ({ n: 0 }), extra: STAND,
    // zählt nur bei EN = 1; CO = 1 bei Zählerstand 9 und EN = 1 (synchrone Kaskade: CO an EN der nächsten Stelle)
    schritt: (e, z, b, t) => { const f = flanke(z, e.C, t); if (e.R) z.n = 0; else if (f && e.E) z.n = (z.n + 1) % 10; return { ...ausN(z.n), CO: bit(z.n === 9 && e.E) }; },
  }),
  kasten({
    typ: 'f9.Schiebe', name: { de: '4-Bit-Schieberegister (seriell ein, parallel aus)', fr: 'Registre à décalage 4 bits (entrée série, sortie parallèle)' }, gruppe: G.zaehler, sb: 'f9.schiebe', w: 40, h: [-80, 80], symbol: 'SRG4',
    ein: [['DS', -40, '1D'], ['C', 0, 'C1/→', 'takt'], ['R', 40, 'R']], aus: Q4, init: () => ({ n: 0 }),
    schritt: (e, z, b, t) => { const f = flanke(z, e.C, t); if (e.R) z.n = 0; else if (f) z.n = ((z.n << 1) | e.DS) & 15; return ausN(z.n); },
  }),
];
// Synchronzähler mit Freigabe EN, Zählrichtung V/R̅ und asynchronem Rücksetzen R̅ (aktiv 0, muss im Betrieb an 1 liegen).
// TC (Endwert): 1 bei EN = 1 und Stand m − 1 (vorwärts) bzw. 0 (rückwärts); an EN der nächsten Stufe ergibt das eine synchrone Kaskade.
const zaehlerEN = (typ, m, symbol, name, sb) => kasten({
  typ, name, gruppe: G.zaehler, sb, w: 40, h: [-80, 120], symbol,
  ein: [['E', -60, 'EN'], ['C', -20, 'C1', 'takt'], ['U', 20, 'V/~R'], ['RN', 60, '~R']], aus: [...Q4, ['TC', 100, 'TC']], init: () => ({ n: 0 }), extra: STAND,
  schritt: (e, z, b, t) => {
    const f = flanke(z, e.C, t);
    if (!e.RN) z.n = 0; else if (f && e.E) z.n = (z.n + (e.U ? 1 : m - 1)) % m;
    return { ...ausN(z.n), TC: bit(e.E && (e.U ? z.n === m - 1 : z.n === 0)) };
  },
});
zaehler.push(
  zaehlerEN('f9.ZaehlerEN', 16, 'CTR4', { de: '4-Bit-Synchronzähler mit Freigabe, Richtung und R̅', fr: 'Compteur synchrone 4 bits avec validation, sens et R̅' }, 'f9.zaehlerEN'),
  zaehlerEN('f9.DekadeEN', 10, 'CTRDIV10', { de: 'BCD-Synchronzähler (vor/rück) mit Freigabe und R̅', fr: 'Compteur DCB synchrone (haut/bas) avec validation et R̅' }, 'f9.zaehlerEN'),
  // Universal-Schieberegister: S1 S0 = 00 halten, 01 rechts (DR → Q0 → Q3), 10 links (DL → Q3 → Q0), 11 parallel laden; R asynchron
  kasten({
    typ: 'f9.SchiebeU', name: { de: '4-Bit-Universal-Schieberegister (links, rechts, parallel laden)', fr: 'Registre à décalage universel 4 bits (gauche, droite, chargement parallèle)' },
    gruppe: G.zaehler, sb: 'f9.schiebeU', w: 40, h: [-200, 200], symbol: 'SRG4',
    ein: [['R', -180, 'R'], ['S0', -140, 'S0'], ['S1', -100, 'S1'], ['C', -60, 'C1', 'takt'], ['DR', -20, 'DR'], ['DL', 20, 'DL'], ['D0', 60, 'D0'], ['D1', 100, 'D1'], ['D2', 140, 'D2'], ['D3', 180, 'D3']],
    aus: Q4, init: () => ({ n: 0 }),
    schritt: (e, z, b, t) => {
      const f = flanke(z, e.C, t), m = e.S0 + 2 * e.S1;
      if (e.R) z.n = 0;
      else if (f) z.n = m === 1 ? ((z.n << 1) | e.DR) & 15 : m === 2 ? (z.n >> 1) | (e.DL << 3) : m === 3 ? e.D0 + 2 * e.D1 + 4 * e.D2 + 8 * e.D3 : z.n;
      return ausN(z.n);
    },
  }),
);

// ------------------------------------------------------------------ Anzeigen und Schaltnetze
// Segmente a…g je Ziffer 0…F
const SEG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg', 'abcefg', 'cdefg', 'adef', 'bcdeg', 'adefg', 'aefg'];
function segmente(n, x0, y0) {
  const an = n === null ? '' : SEG[n] ?? '', w = 26, h = 32, lage = {
    a: [0, 0, w, 0], b: [w, 0, w, h], c: [w, h, w, 2 * h], d: [0, 2 * h, w, 2 * h], e: [0, h, 0, 2 * h], f: [0, 0, 0, h], g: [0, h, w, h] };
  let s = '';
  for (const k in lage) {
    const [a, b, c, d] = lage[k], ein = an.includes(k);
    s += `<line x1="${x0 + a}" y1="${y0 + b}" x2="${x0 + c}" y2="${y0 + d}" stroke-width="5" stroke-linecap="round"${ein ? ' class="leucht" style="--hell:1"' : ' opacity="0.12"'}/>`;
  }
  return s;
}
const EIN4 = [['A', -60, '1'], ['B', -20, '2'], ['C', 20, '4'], ['D', 60, '8']];
const wert4 = (e) => e.A + 2 * e.B + 4 * e.C + 8 * e.D;
const anzeigen = [
  kasten({
    typ: 'f9.BCD7', kb: 'P', name: { de: 'BCD-zu-7-Segment-Decoder mit Anzeige', fr: 'Décodeur DCB 7 segments avec afficheur' }, gruppe: G.anzeige, sb: 'f9.bcd7', w: 40, h: [-80, 80], symbol: 'BCD/7',
    ein: EIN4, aus: [], init: () => ({ n: 0 }),
    // Pseudotetraden 10…15 bleiben dunkel (z.n = −1)
    schritt: (e, z) => { const n = wert4(e); z.n = n <= 9 ? n : -1; return {}; },
    bild: (b, lauf) => { const n = lauf?.w?.z?.n ?? 0; return segmente(n >= 0 ? n : null, -10, -40); },
  }),
  kasten({
    typ: 'f9.Hex', kb: 'P', name: { de: 'Hex-Anzeige 4 Bit', fr: 'Afficheur hexadécimal 4 bits' }, gruppe: G.anzeige, sb: 'f9.hex', w: 40, h: [-80, 80], symbol: 'HEX',
    ein: EIN4, aus: [], init: () => ({ n: 0 }),
    schritt: (e, z) => { z.n = wert4(e); return {}; },
    bild: (b, lauf) => segmente(lauf?.w?.z?.n ?? 0, -10, -40),
  }),
  kasten({
    typ: 'f9.Dec24', name: { de: '2-zu-4-Decoder', fr: 'Décodeur 2 vers 4' }, gruppe: G.netz, sb: 'f9.dec24', w: 40, h: [-80, 80], symbol: 'X/Y',
    ein: [['A0', -20, '1'], ['A1', 20, '2']], aus: [['Y0', -60, '0'], ['Y1', -20, '1'], ['Y2', 20, '2'], ['Y3', 60, '3']],
    schritt: (e) => { const n = e.A0 + 2 * e.A1; return { Y0: bit(n === 0), Y1: bit(n === 1), Y2: bit(n === 2), Y3: bit(n === 3) }; },
  }),
  kasten({
    typ: 'f9.MUX4', name: { de: '4-zu-1-Multiplexer', fr: 'Multiplexeur 4 vers 1' }, gruppe: G.netz, sb: 'f9.mux41', w: 40, h: [-120, 120], symbol: 'MUX',
    ein: [['S0', -100, 'S0'], ['S1', -60, 'S1'], ['D0', -20, 'D0'], ['D1', 20, 'D1'], ['D2', 60, 'D2'], ['D3', 100, 'D3']], aus: [['Y', 0, 'Y']],
    schritt: (e) => ({ Y: e['D' + (e.S0 + 2 * e.S1)] }),
  }),
  kasten({
    typ: 'f9.HA', name: { de: 'Halbaddierer', fr: 'Demi-additionneur' }, gruppe: G.netz, sb: 'f9.ha', w: 40, h: [-40, 40], symbol: 'HA',
    ein: [['A', -20, 'A'], ['B', 20, 'B']], aus: [['S', -20, 'Σ'], ['C', 20, 'CO']],
    schritt: (e) => ({ S: e.A ^ e.B, C: e.A & e.B }),
  }),
  kasten({
    typ: 'f9.VA', name: { de: 'Volladdierer', fr: 'Additionneur complet' }, gruppe: G.netz, sb: 'f9.va', w: 40, h: [-40, 40], symbol: 'Σ',
    ein: [['A', -20, 'A'], ['B', 0, 'B'], ['CI', 20, 'CI']], aus: [['S', -20, 'Σ'], ['CO', 20, 'CO']],
    schritt: (e) => { const s = e.A + e.B + e.CI; return { S: s & 1, CO: s >> 1 }; },
  }),
  kasten({
    typ: 'f9.Vergleicher', name: { de: '1-Bit-Vergleicher', fr: 'Comparateur 1 bit' }, gruppe: G.netz, sb: 'f9.vergleicher', w: 40, h: [-40, 40], symbol: 'COMP',
    ein: [['A', -20, 'A'], ['B', 20, 'B']], aus: [['GR', -20, 'A>B'], ['GL', 0, 'A=B'], ['KL', 20, 'A<B']],
    schritt: (e) => ({ GR: bit(e.A > e.B), GL: bit(e.A === e.B), KL: bit(e.A < e.B) }),
  }),
  kasten({
    typ: 'f9.Dec38', name: { de: '3-zu-8-Decoder', fr: 'Décodeur 3 vers 8' }, gruppe: G.netz, sb: 'f9.dec38', w: 40, h: [-160, 160], symbol: 'X/Y',
    ein: [['A0', -40, '1'], ['A1', 0, '2'], ['A2', 40, '4']],
    aus: [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ['Y' + k, -140 + 40 * k, String(k)]),
    schritt: (e) => { const n = e.A0 + 2 * e.A1 + 4 * e.A2, a = {}; for (let k = 0; k < 8; k++) a['Y' + k] = bit(n === k); return a; },
  }),
  kasten({
    typ: 'f9.DEMUX4', name: { de: '1-zu-4-Demultiplexer', fr: 'Démultiplexeur 1 vers 4' }, gruppe: G.netz, sb: 'f9.demux4', w: 40, h: [-80, 80], symbol: 'DX',
    ein: [['S0', -60, 'S0'], ['S1', -20, 'S1'], ['D', 40, 'D']], aus: [['Y0', -60, '0'], ['Y1', -20, '1'], ['Y2', 20, '2'], ['Y3', 60, '3']],
    // der Dateneingang D erscheint am gewählten Ausgang k = S0 + 2·S1, alle anderen bleiben 0
    schritt: (e) => { const k = e.S0 + 2 * e.S1, a = {}; for (let j = 0; j < 4; j++) a['Y' + j] = bit(j === k && e.D); return a; },
  }),
  kasten({
    typ: 'f9.Prio', name: { de: 'Prioritätscodierer 4 zu 2', fr: 'Encodeur de priorité 4 vers 2' }, gruppe: G.netz, sb: 'f9.prio', w: 40, h: [-80, 80], symbol: 'HPRI',
    ein: [['E0', -60, '0'], ['E1', -20, '1'], ['E2', 20, '2'], ['E3', 60, '3']], aus: [['A0', -40, '1'], ['A1', 0, '2'], ['V', 40, 'V']],
    // höchster aktiver Eingang gewinnt; V = 1, sobald irgendein Eingang 1 ist
    schritt: (e) => { const k = e.E3 ? 3 : e.E2 ? 2 : e.E1 ? 1 : 0; return { A0: bits(k, 0), A1: bits(k, 1), V: bit(e.E0 || e.E1 || e.E2 || e.E3) }; },
  }),
  kasten({
    typ: 'f9.ADD4', name: { de: '4-Bit-Addierer', fr: 'Additionneur 4 bits' }, gruppe: G.netz, sb: 'f9.add4', w: 40, h: [-180, 180], symbol: 'Σ',
    ein: [['A0', -160, 'A0'], ['A1', -120, 'A1'], ['A2', -80, 'A2'], ['A3', -40, 'A3'], ['B0', 0, 'B0'], ['B1', 40, 'B1'], ['B2', 80, 'B2'], ['B3', 120, 'B3'], ['CI', 160, 'CI']],
    aus: [['S0', -60, 'Σ0'], ['S1', -20, 'Σ1'], ['S2', 20, 'Σ2'], ['S3', 60, 'Σ3'], ['CO', 120, 'CO']],
    schritt: (e) => { const s = e.A0 + 2 * e.A1 + 4 * e.A2 + 8 * e.A3 + e.B0 + 2 * e.B1 + 4 * e.B2 + 8 * e.B3 + e.CI; return { S0: bits(s, 0), S1: bits(s, 1), S2: bits(s, 2), S3: bits(s, 3), CO: bits(s, 4) }; },
  }),
  kasten({
    typ: 'f9.Vergl4', name: { de: '4-Bit-Vergleicher', fr: 'Comparateur 4 bits' }, gruppe: G.netz, sb: 'f9.vergl4', w: 40, h: [-160, 160], symbol: 'COMP',
    ein: [['A0', -140, 'A0'], ['A1', -100, 'A1'], ['A2', -60, 'A2'], ['A3', -20, 'A3'], ['B0', 20, 'B0'], ['B1', 60, 'B1'], ['B2', 100, 'B2'], ['B3', 140, 'B3']],
    aus: [['GR', -40, 'A>B'], ['GL', 0, 'A=B'], ['KL', 40, 'A<B']],
    schritt: (e) => { const a = e.A0 + 2 * e.A1 + 4 * e.A2 + 8 * e.A3, b = e.B0 + 2 * e.B1 + 4 * e.B2 + 8 * e.B3; return { GR: bit(a > b), GL: bit(a === b), KL: bit(a < b) }; },
  }),
  kasten({
    typ: 'f9.Wuerfel', kb: 'P', name: { de: 'Würfelanzeige (7 Leuchtpunkte)', fr: 'Afficheur de dé (7 points)' }, gruppe: G.anzeige, sb: 'f9.wuerfel', w: 40, h: [-80, 80],
    // a Mitte, b Diagonale (oben links, unten rechts), c Gegendiagonale, d Mittelpaar links/rechts
    ein: [['A', -60, 'a'], ['B', -20, 'b'], ['C', 20, 'c'], ['D', 60, 'd']], aus: [], init: () => ({ augen: 0, a: 0, b: 0, c: 0, d: 0 }),
    schritt: (e, z) => { Object.assign(z, { a: e.A, b: e.B, c: e.C, d: e.D, augen: e.A + 2 * (e.B + e.C + e.D) }); return {}; },
    bild: (b, lauf) => {
      const z = lauf?.w?.z ?? {}, p = (x, y, v) => `<circle cx="${x}" cy="${y}" r="6" class="leucht" style="--hell:${v ? 1 : 0}"/>`;
      return R(-14, -36, 50, 72) + p(18, 0, z.a) + p(0, -24, z.b) + p(36, 24, z.b) + p(36, -24, z.c) + p(0, 24, z.c) + p(0, 0, z.d) + p(36, 0, z.d);
    },
  }),
];

export const gruppen = [
  { id: G.ein, name: { de: 'Eingaben', fr: 'Entrées' } },
  { id: G.glied, name: { de: 'Verknüpfungsglieder', fr: 'Portes logiques' } },
  { id: G.speicher, name: { de: 'Flipflops', fr: 'Bascules' } },
  { id: G.zaehler, name: { de: 'Zähler und Register', fr: 'Compteurs et registres' } },
  { id: G.netz, name: { de: 'Schaltnetze', fr: 'Circuits combinatoires' } },
  { id: G.anzeige, name: { de: 'Anzeigen', fr: 'Affichages' } },
];
export const bauteile = [
  eingabe('f9.Schalter', 'schalter', { de: 'Eingabeschalter (rastend)', fr: 'Interrupteur d’entrée' }, 'f9.schalter'),
  eingabe('f9.Taster', 'taster', { de: 'Eingabetaster', fr: 'Bouton-poussoir d’entrée' }, 'f9.taster'),
  PRELL, PEGEL, TAKT, LED, MESS, ...glieder, ...speicher, ...zaehler, ...anzeigen,
];
