// Frequenzgang für Bode-Diagramm und Ortskurve. Kein DOM.
//
// Netzwerke (elektrische Schaltungen): H(f) = U_aus / U_q mit der Wechselstromrechnung ac() aus netz.js. Je Frequenz
// wird die gewählte Quelle zur Sinusquelle 1 V (bzw. 1 A) dieser Frequenz, alle anderen unabhängigen Quellen werden
// zu null (Gleichquellen sind im Wechselstrombild ohnehin kurzgeschlossen bzw. offen). Halbleiter werden im
// Arbeitspunkt (Gleichstromrechnung) durch ihr Kleinsignal-Ersatzbild ersetzt, der Operationsverstärker ist immer
// linear (spannungsgesteuerte Quelle mit V0).
//   bode: { quelle: 'G1', aus: { name: 'C1', groesse: 'u' | 'i' }, fmin, fmax }      (Hz)
//
// Regelkreise (Signalblöcke): Je Kreisfrequenz ein lineares komplexes Gleichungssystem der Blockausgänge:
// x_Block = Σ G_k(jω) · x_Eingang_k. Anregung 1 am Ausgang des Blocks „ein“, betrachtet der Ausgang des Blocks „aus“.
// offen: true trennt die Rückführung am Vergleicher auf (offener Kreis G0).
//   bode: { ein: 'W1', aus: 'G2', offen: true | false, wmin, wmax }                  (rad/s)
//
// Ergebnis: { art: 'netz' | 'regel', achse: 'f' | 'w', x: [], re: [], im: [], db: [], phi: [] (Grad, stetig),
//            offen, kennwerte, asymptoten, linearisiert: [{ name, zust }], fehler?, wer? }
import { ac, dc } from './netz.js';
import { verbinde, knotenplan, netzliste } from './schaltung.js';
import { loese } from './linear.js';

export const DB3 = 10 * Math.log10(2);          // 3,0103 dB
const DB_MIN = -400;                            // |H| = 0 → −400 dB statt −∞

// ---------------------------------------------------------------- Frequenzraster
/// Logarithmisch verteilte Werte von min bis max (beide enthalten)
export function logRaster(min, max, proDekade = 100, hoechstens = 1500) {
  if (!(min > 0) || !(max > min)) throw new Error('Frequenzbereich ungültig');
  const a = Math.log10(min), b = Math.log10(max);
  const n = Math.max(3, Math.min(hoechstens, Math.ceil((b - a) * proDekade) + 1));
  return Array.from({ length: n }, (_, k) => 10 ** (a + ((b - a) * k) / (n - 1)));
}

// ---------------------------------------------------------------- Phase stetig entfalten
/// Phasen (Grad, je Punkt in (−180, 180]) zu einem stetigen Verlauf. Der Anfangszweig richtet sich nach der
/// Steigung des Betrags am unteren Ende: k Integratoren (−20·k dB/Dek) → Phase nahe −90°·k.
export function entfalte(roh, steigungAnfang = 0) {
  const n = roh.length, phi = new Array(n); if (!n) return phi;
  const ziel = -90 * Math.round(-steigungAnfang / 20);
  let p = roh[0];
  // gleich weit entfernt (z. B. invertierender Integrierer: +90° statt −270°): Hauptwert behalten
  while (p - ziel > 185) p -= 360;
  while (ziel - p > 185) p += 360;
  phi[0] = p;
  for (let k = 1; k < n; k++) {
    let d = roh[k] - roh[k - 1];
    d -= 360 * Math.round(d / 360);
    phi[k] = phi[k - 1] + d;
  }
  return phi;
}

// ---------------------------------------------------------------- Ergebnis aus komplexen Werten
function fertig(art, x, H, opt = {}) {
  const re = H.map((h) => h.re), im = H.map((h) => h.im);
  const db = H.map((h) => { const b = Math.hypot(h.re, h.im); return b > 0 ? Math.max(DB_MIN, 20 * Math.log10(b)) : DB_MIN; });
  const roh = H.map((h) => Math.atan2(h.im, h.re) * 180 / Math.PI);
  const L = x.map(Math.log10);
  const e = Math.min(x.length - 1, Math.max(1, L.findIndex((l) => l >= L[0] + 0.3)));
  const s0 = (db[e] - db[0]) / (L[e] - L[0] || 1);
  const phi = entfalte(roh, Number.isFinite(s0) ? s0 : 0);
  const erg = { art, achse: art === 'netz' ? 'f' : 'w', x, re, im, db, phi, offen: !!opt.offen, linearisiert: opt.linearisiert ?? [], meldungen: opt.meldungen ?? [] };
  erg.kennwerte = kennwerte(erg);
  erg.asymptoten = asymptoten(erg);
  return erg;
}
const fehler = (art, f, wer) => ({ art, achse: art === 'netz' ? 'f' : 'w', fehler: f, wer, x: [], re: [], im: [], db: [], phi: [], kennwerte: null, asymptoten: null, linearisiert: [], meldungen: [] });

// ---------------------------------------------------------------- Netzwerke
const finde = (s, name) => s.bauteile.find((b) => b.name === name) ?? s.bauteile.find((b) => b.id === name);
const klon = (e) => { const c = { ...e }; if (e.w) c.w = e.w.map((w) => ({ ...w })); if (e.L && Array.isArray(e.L)) c.L = e.L.map((r) => [...r]); return c; };
const GAUS = 1e-9, RAUS = 1 / GAUS;

// Halbleiter im Arbeitspunkt durch lineare Ersatzelemente ersetzen (Kleinsignal); liefert [Elemente]
function ersatz(e, zust) {
  const R = (id, a, b, r) => ({ id, art: 'R', a, b, R: r, von: e.von });
  switch (e.art) {
    case 'D': return [R(e.id, e.a, e.k, zust === 'durch' ? Math.max(e.rF ?? 0.05, 1e-4) : zust === 'z' ? Math.max(e.rZ ?? 1, 1e-4) : RAUS)];
    case 'T': {
      const rB = Math.max(e.rB ?? 10, 1e-3), B = e.B ?? 100;
      if (zust === 'aktiv') return [R(e.id, e.c, e.e, RAUS), R(e.id + '#be', e.b, e.e, rB), { id: e.id + '#gm', art: 'G', a: e.c, b: e.e, cp: e.b, cn: e.e, g: B / rB, von: e.von }];
      if (zust === 'satt') return [R(e.id, e.c, e.e, Math.max(e.rS ?? 0.1, 1e-4)), R(e.id + '#be', e.b, e.e, rB)];
      return [R(e.id, e.c, e.e, RAUS), R(e.id + '#be', e.b, e.e, RAUS)];
    }
    case 'M': return [R(e.id, e.d, e.s, zust === 'ein' ? Math.max(e.Ron ?? 0.05, 1e-4) : RAUS)];
    case 'IG': return [R(e.id, e.c, e.e, zust === 'ein' ? Math.max(e.r ?? 0.05, 1e-4) : RAUS)];
    case 'TH': return [R(e.id, e.a, e.k, zust === 'ein' ? Math.max(e.rF ?? 0.05, 1e-4) : RAUS), R(e.id + '#gk', e.g, e.k, e.RG ?? 100)];
    case 'OP': return [{ id: e.id, art: 'E', a: e.o, b: 0, cp: e.p, cn: e.n, v: e.V0 ?? 1e5, von: e.von }];
    default: return [klon(e)];
  }
}
const HALBLEITER = new Set(['D', 'T', 'M', 'IG', 'TH']);

/// Netzliste für die Frequenzrechnung: Halbleiter im Arbeitspunkt linearisiert, OPV linear.
/// Liefert { el, linearisiert: [{ id, von, art, zust }], dcFehler? }
export function linearesNetz(netz) {
  const hl = netz.el.filter((e) => HALBLEITER.has(e.art));
  let ap = null, dcFehler = null;
  if (hl.length) {
    // Arbeitspunkt: Gleichstromrechnung mit den Gleichanteilen der Quellen; OPV dabei schon linear, damit
    // Integrierer und Filter mit OPV nicht in die Begrenzung laufen
    const vor = { n: netz.n, el: netz.el.map((e) => (e.art === 'OP' ? ersatz(e)[0] : klon(e))) };
    ap = dc(vor);
    if (ap.fehler) { dcFehler = ap.fehler; ap = null; }
  }
  const el = [], linearisiert = [];
  for (const e of netz.el) {
    if (HALBLEITER.has(e.art)) {
      const zust = ap?.el?.[e.id]?.zust ?? 'aus';
      linearisiert.push({ id: e.id, von: e.von, art: e.art, zust });
      el.push(...ersatz(e, zust));
    } else el.push(...ersatz(e));
  }
  return { n: netz.n, el, linearisiert, dcFehler };
}

// Wert der Ausgangsgröße eines Bauteils aus einem ac-Ergebnis (komplex). Spannung zwischen den Anschlüssen
// (Klemmen bzw. a → b); liegt der erste Anschluss am Bezug und der zweite nicht, zählt die Spannung gegen den Bezug
// (Pfeil vom Bauteil zur Masse) – der Strom dann in derselben Richtung.
function ausgangsPlan(b, def, plan) {
  const k = (pin) => plan.knoten.get(b.id + '.' + pin);
  let pa = null, pb = null, iEl = b.id;
  if (def.klemmen) { pa = def.klemmen.a; pb = def.klemmen.b; iEl = b.id + '.' + def.klemmen.i; }
  else if (def.pins.length === 1) pa = def.pins[0].id;
  else if (def.pins.length === 2) { pa = def.pins[0].id; pb = def.pins[1].id; }
  let ka = pa != null ? k(pa) : null, kb = pb != null ? k(pb) : 0, dreh = false;
  if (pa != null && pb != null && ka === 0 && kb !== 0) { [ka, kb] = [kb, ka]; dreh = true; }
  return { ka, kb, iEl, dreh };
}
function ausgangsWert(erg, ap, groesse) {
  if (groesse === 'i') {
    let r = erg.el[ap.iEl];
    if (!r) { const id = Object.keys(erg.el).find((x) => x.startsWith(ap.iEl + '.')); r = id ? erg.el[id] : null; }
    if (!r) return null;
    return ap.dreh ? { re: -r.i.re, im: -r.i.im } : r.i;
  }
  if (ap.ka == null) { const r = erg.el[ap.iEl]; return r ? r.u : null; }
  const va = erg.v[ap.ka], vb = erg.v[ap.kb ?? 0];
  return { re: va.re - vb.re, im: va.im - vb.im };
}

/// Frequenzgang eines Netzwerks. wahl: { quelle, aus: { name, groesse }, fmin, fmax, proDekade? }
export function frequenzgangNetz(s, katalog, wahl) {
  const q = finde(s, wahl.quelle), a = wahl.aus && finde(s, wahl.aus.name);
  if (!q) return fehler('netz', 'quelle_fehlt', wahl.quelle);
  if (!a) return fehler('netz', 'aus_fehlt', wahl.aus?.name);
  const groesse = wahl.aus.groesse === 'i' ? 'i' : 'u';
  let plan, netz;
  try {
    for (const b of s.bauteile) { b.p ??= {}; b.z ??= {}; for (const pd of katalog[b.typ]?.param ?? []) if (b.p[pd.id] === undefined) b.p[pd.id] = pd.std; }
    plan = knotenplan(s, katalog); netz = netzliste(s, katalog, plan);
  } catch (e) { return fehler('netz', 'offen', e.message); }
  const lin = linearesNetz(netz);
  const anregung = lin.el.find((e) => e.von === q.id && (e.art === 'U' || e.art === 'I'));
  if (!anregung) return fehler('netz', 'quelle_fehlt', wahl.quelle);
  for (const e of lin.el) {
    if (e.art !== 'U' && e.art !== 'I') continue;
    if (e === anregung) { e.form = 'sin'; e.phi = 0; e.offset = 0; if (e.art === 'U') e.U = 1; else e.I = 1; }
    else e.form = 'dc';
  }
  const ap = ausgangsPlan(a, katalog[a.typ], plan);
  if (ap.ka === undefined) return fehler('netz', 'aus_fehlt', wahl.aus.name);
  const f = logRaster(wahl.fmin ?? 10, wahl.fmax ?? 1e5, wahl.proDekade);
  const H = [];
  for (const fk of f) {
    anregung.f = fk;
    const erg = ac({ n: lin.n, el: lin.el }, fk);
    if (erg.fehler) return fehler('netz', erg.fehler);
    const w = ausgangsWert(erg, ap, groesse);
    if (!w || !Number.isFinite(w.re) || !Number.isFinite(w.im)) return fehler('netz', 'singulaer');
    H.push(w);
  }
  const namen = new Map(s.bauteile.map((b) => [b.id, b.name ?? b.id]));
  const meldungen = lin.dcFehler ? [{ art: 'arbeitspunkt', text: lin.dcFehler }] : [];
  return fertig('netz', f, H, { linearisiert: lin.linearisiert.map((x) => ({ name: namen.get(x.von) ?? x.id, art: x.art, zust: x.zust })), meldungen });
}

// ---------------------------------------------------------------- Regelkreise
// Übertragungsart eines Blocks: { art: 'G', G } | { art: 'vz', g: [Faktor je Eingang] } | { art: 'fest', g: [...] }
// | { art: 'quelle' } | null (nichtlinear bzw. ohne Frequenzgang)
function blockArt(def, p) {
  const sg = def.signal, G = def.G ?? sg.G;
  if (!sg.ein.length) return { art: 'quelle' };
  // Summierstelle: Vorzeichen-Parameter s<pin> je Eingang (Vorrang vor einem G mit nur einem Wert)
  if (sg.ein.length > 1 && sg.ein.every((pin) => p['s' + pin] === '+' || p['s' + pin] === '-')) return { art: 'vz', g: sg.ein.map((pin) => (p['s' + pin] === '-' ? -1 : 1)) };
  if (typeof G === 'function') return { art: 'G', G };
  // gedächtnisloser Block ohne Zustand: linear, wenn y(e) = Σ g_k·e_k für kleine und große Werte stimmt
  if (sg.direkt !== false && !sg.init && !sg.nach) {
    try {
      const n = sg.ein.length, y = (e) => sg.y(e, {}, p, 0, 1e-3)[0];
      if (Math.abs(y(new Array(n).fill(0))) > 1e-12) return null;
      const g = [];
      for (let k = 0; k < n; k++) {
        const ein = (v) => { const e = new Array(n).fill(0); e[k] = v; return y(e); };
        const g1 = ein(1);
        for (const v of [0.01, -1, 7, -300, 1e4]) if (Math.abs(ein(v) - g1 * v) > 1e-9 * Math.max(1, Math.abs(g1 * v))) return null;
        g.push(g1);
      }
      return { art: 'fest', g };
    } catch { return null; }
  }
  return null;
}
function verstaerkung(art, k, w, p) {
  if (art.art === 'G') { const r = art.G(p, w); const z = Array.isArray(r) ? r[k] : r; return { re: z?.re ?? 0, im: z?.im ?? 0 }; }
  return { re: art.g[k], im: 0 };
}

/// Blockschaltbild auflösen: Blöcke, Verbindungen (von → nach, Eingang k), Arten
export function blockplan(s, katalog) {
  const verb = verbinde(s, katalog), bl = [];
  for (const b of s.bauteile) {
    const def = katalog[b.typ]; if (!def?.signal) continue;
    b.p ??= {}; for (const pd of def.param ?? []) if (b.p[pd.id] === undefined) b.p[pd.id] = pd.std;
    bl.push({ b, def, ein: def.signal.ein.map((pin) => verb.gruppe.get(b.id + '.' + pin)), aus: verb.gruppe.get(b.id + '.' + def.signal.aus[0]), art: blockArt(def, b.p) });
  }
  const treiber = new Map(); bl.forEach((x, i) => { if (x.aus !== undefined && !treiber.has(x.aus)) treiber.set(x.aus, i); });
  const kanten = [];
  bl.forEach((x, j) => x.ein.forEach((g, k) => { const i = treiber.get(g); if (i !== undefined) kanten.push({ von: i, nach: j, k }); }));
  return { bl, kanten };
}
const erreichbar = (start, n, kanten, rueck = false) => {
  const da = new Set([start]), offen = [start];
  while (offen.length) { const i = offen.pop(); for (const e of kanten) { const [a, b] = rueck ? [e.nach, e.von] : [e.von, e.nach]; if (a === i && !da.has(b)) { da.add(b); offen.push(b); } } }
  return da;
};
// Rückführung am Vergleicher: erste Summierstelle in Signalrichtung ab „ein“, deren Eingang auf einem Kreis liegt;
// aufgetrennt werden ihre Kreis-Eingänge mit „−“ (sonst alle Kreis-Eingänge).
function rueckfuehrung(plan, start) {
  const { bl, kanten } = plan, folge = [start], da = new Set([start]);
  for (let q = 0; q < folge.length; q++) for (const e of kanten) if (e.von === folge[q] && !da.has(e.nach)) { da.add(e.nach); folge.push(e.nach); }
  for (const j of folge) {
    const x = bl[j]; if (x.ein.length < 2) continue;
    const kreis = kanten.filter((e) => e.nach === j && erreichbar(j, bl.length, kanten).has(e.von));
    if (!kreis.length) continue;
    const minus = kreis.filter((e) => x.art?.art === 'vz' ? x.art.g[e.k] < 0 : x.b.p['s' + x.def.signal.ein[e.k]] === '-');
    return minus.length ? minus : kreis;
  }
  return [];
}

/// Frequenzgang eines Blockschaltbilds. wahl: { ein, aus, offen, wmin, wmax, proDekade? }
export function frequenzgangRegel(s, katalog, wahl) {
  const plan = blockplan(s, katalog), { bl } = plan;
  const idx = (name) => { const b = finde(s, name); return b ? bl.findIndex((x) => x.b === b) : -1; };
  const ie = idx(wahl.ein), ia = idx(wahl.aus);
  if (ie < 0) return fehler('regel', 'ein_fehlt', wahl.ein);
  if (ia < 0) return fehler('regel', 'aus_fehlt', wahl.aus);
  let kanten = plan.kanten.filter((e) => e.nach !== ie);         // Anregung ersetzt den Eingang des Blocks „ein“
  const meldungen = [];
  if (wahl.offen) {
    const weg = rueckfuehrung({ bl, kanten }, ie);
    if (weg.length) kanten = kanten.filter((e) => !weg.includes(e)); else meldungen.push({ art: 'kein_kreis' });
  }
  const vor = erreichbar(ie, bl.length, kanten), rueck = erreichbar(ia, bl.length, kanten, true);
  if (!vor.has(ia)) return fehler('regel', 'kein_pfad');
  const pfad = [...vor].filter((i) => rueck.has(i));
  const ohne = pfad.filter((i) => i !== ie && !bl[i].art);
  if (ohne.length) return fehler('regel', 'nichtlinear', ohne.map((i) => bl[i].b.name ?? bl[i].b.id));
  const nr = new Map(pfad.map((i, k) => [i, k])), N = pfad.length;
  const w = logRaster(wahl.wmin ?? 0.01, wahl.wmax ?? 100, wahl.proDekade), H = [];
  const kantenIn = pfad.map((i) => kanten.filter((e) => e.nach === i && nr.has(e.von)));
  for (const wk of w) {
    // [Re; Im]-Form: (I − G) x = b
    const A = Array.from({ length: 2 * N }, () => new Float64Array(2 * N)), z = new Float64Array(2 * N);
    pfad.forEach((i, r) => {
      A[r][r] = 1; A[r + N][r + N] = 1;
      if (i === ie) { z[r] = 1; return; }
      const x = bl[i];
      for (const e of kantenIn[r]) {
        const g = verstaerkung(x.art, e.k, wk, x.b.p), c = nr.get(e.von);
        A[r][c] -= g.re; A[r][c + N] += g.im; A[r + N][c] -= g.im; A[r + N][c + N] -= g.re;
      }
    });
    const loes = loese(A, z);
    if (!loes) return fehler('regel', 'singulaer');
    H.push({ re: loes[nr.get(ia)], im: loes[nr.get(ia) + N] });
  }
  return fertig('regel', w, H, { offen: !!wahl.offen && !meldungen.length, meldungen });
}

/// Einstieg: wählt nach dem bode-Feld (ein/aus-Blöcke → Regelkreis, sonst Netzwerk)
export function frequenzgang(s, katalog, bode) {
  if (!bode) return null;
  return bode.ein != null ? frequenzgangRegel(s, katalog, bode) : frequenzgangNetz(s, katalog, bode);
}

// ---------------------------------------------------------------- Kennwerte
/// Schnittpunkte einer Kurve mit einem Pegel (logarithmisch interpoliert): [{ x, k, u, steigt }]
export function schnitte(x, y, pegel) {
  const r = [];
  for (let k = 0; k < x.length - 1; k++) {
    const a = y[k] - pegel, b = y[k + 1] - pegel;
    if (a === 0 && k > 0) continue;
    if ((a <= 0 && b > 0) || (a >= 0 && b < 0) || (a === 0 && k === 0)) {
      const u = a === b ? 0 : a / (a - b), L = Math.log10(x[k]) + u * (Math.log10(x[k + 1]) - Math.log10(x[k]));
      r.push({ x: 10 ** L, k, u, steigt: b > a });
    }
  }
  return r;
}
const bei = (y, s) => y[s.k] + s.u * (y[s.k + 1] - y[s.k]);
/// Steigung in dB/Dekade zwischen zwei Indizes
function steigung(x, db, i, j) { const d = Math.log10(x[j]) - Math.log10(x[i]); return d ? (db[j] - db[i]) / d : 0; }

/// Kennwerte: Grenzfrequenzen (−3 dB), Resonanz/Überhöhung/Güte, Steigungen; beim offenen Kreis Durchtritts-
/// frequenz, Phasenreserve, Phasenschnittfrequenz und Amplitudenreserve.
export function kennwerte(erg) {
  const { x, db, phi } = erg, n = x.length; if (n < 3) return null;
  const L = x.map(Math.log10);
  const iU = Math.min(n - 1, Math.max(1, L.findIndex((l) => l >= L[0] + 0.3)));
  let iO = n - 1; while (iO > 0 && L[iO] > L[n - 1] - 0.3) iO--; iO = Math.max(0, Math.min(iO, n - 2));
  const k = { dbAnfang: db[0], dbEnde: db[n - 1], phiAnfang: phi[0], phiEnde: phi[n - 1],
    steigungAnfang: steigung(x, db, 0, iU), steigungEnde: steigung(x, db, iO, n - 1), grenz: [] };
  if (erg.offen) {
    const d = schnitte(x, db, 0), dt = d.find((s) => !s.steigt) ?? d[0];
    if (dt) { k.durchtritt = dt.x; k.phiDurchtritt = bei(phi, dt); k.phasenreserve = 180 + k.phiDurchtritt; }
    const p = schnitte(x, phi, -180)[0];
    if (p) { k.phasenschnitt = p.x; k.amplitudenreserve = -bei(db, p); k.amplitudenreserveFaktor = 10 ** (k.amplitudenreserve / 20); }
    else k.amplitudenreserve = Infinity;
    k.stabil = k.phasenreserve > 0 && k.amplitudenreserve > 0;
    return k;
  }
  // Bezugspegel: flaches Ende (Durchlassbereich), sonst Höchstwert (Bandpass)
  const flachA = Math.abs(k.steigungAnfang) < 3, flachE = Math.abs(k.steigungEnde) < 3;
  let iMax = 0; for (let i = 1; i < n; i++) if (db[i] > db[iMax]) iMax = i;
  const innen = iMax > 1 && iMax < n - 2;
  let bezug;
  if (flachA && flachE) bezug = Math.max(db[0], db[n - 1]);
  else if (flachA) bezug = db[0];
  else if (flachE) bezug = db[n - 1];
  else bezug = db[iMax];
  k.bezug = bezug;
  if (innen && (bezug === db[iMax] || db[iMax] > bezug + 0.1)) {
    k.resonanz = x[iMax]; k.phiResonanz = phi[iMax];
    // genauer: Parabel durch drei Punkte (log f)
    const a = db[iMax - 1], b = db[iMax], c = db[iMax + 1], q = a - 2 * b + c;
    if (q < 0) {
      const u = 0.5 * (a - c) / q, j = u >= 0 ? iMax + 1 : iMax - 1, v = Math.abs(u);
      k.resonanz = 10 ** (L[iMax] + v * (L[j] - L[iMax])); k.dbResonanz = b - 0.25 * (a - c) * u; k.phiResonanz = phi[iMax] + v * (phi[j] - phi[iMax]);
    } else k.dbResonanz = b;
    if (bezug !== db[iMax]) { k.ueberhoehung = k.dbResonanz - bezug; k.ueberhoehungFaktor = 10 ** (k.ueberhoehung / 20); }
  }
  // Sperrstelle (Minimum im Innern, z. B. Parallelschwingkreis, Bandsperre, PID): als Resonanz mit k.sperre
  if (k.resonanz == null) {
    let iMin = 0; for (let i = 1; i < n; i++) if (db[i] < db[iMin]) iMin = i;
    if (iMin > 1 && iMin < n - 2 && db[iMin] < Math.min(db[0], db[n - 1]) - 6) {
      const a = db[iMin - 1], b = db[iMin], c = db[iMin + 1], q = a - 2 * b + c;
      k.resonanz = x[iMin]; k.dbResonanz = b; k.phiResonanz = phi[iMin]; k.sperre = true;
      if (q > 0) {
        const u = 0.5 * (a - c) / q, j = u >= 0 ? iMin + 1 : iMin - 1, v = Math.abs(u);
        k.resonanz = 10 ** (L[iMin] + v * (L[j] - L[iMin])); k.dbResonanz = b - 0.25 * (a - c) * u; k.phiResonanz = phi[iMin] + v * (phi[j] - phi[iMin]);
      }
      if (!flachA && !flachE) return k;          // ohne flachen Durchlassbereich keine −3-dB-Grenzen
    }
  }
  const pegel = (k.ueberhoehung == null && k.resonanz != null && !k.sperre ? k.dbResonanz : bezug) - DB3;
  for (const s of schnitte(x, db, pegel)) k.grenz.push({ x: s.x, phi: bei(phi, s), steigt: s.steigt });
  // Kurve liegt ganz über dem Bezug (z. B. Strom einer RC-/RL-Parallelschaltung, PD-Glied): Grenze bei +3 dB
  if (!k.grenz.length && k.resonanz == null && (flachA || flachE)) {
    for (const s of schnitte(x, db, bezug + DB3)) k.grenz.push({ x: s.x, phi: bei(phi, s), steigt: s.steigt, plus: true });
  }
  if (k.grenz.length >= 2 && k.resonanz != null && k.ueberhoehung == null) {
    const u = k.grenz.filter((g) => g.x < k.resonanz).pop(), o = k.grenz.find((g) => g.x > k.resonanz);
    if (u && o) { k.bandbreite = o.x - u.x; k.guete = k.resonanz / k.bandbreite; }
  }
  return k;
}

// ---------------------------------------------------------------- Asymptoten (Betrag)
/// Geradenzug mit Steigungen n·20 dB/Dek: [{ x1, db1, x2, db2, steigung }] und Eckfrequenzen
export function asymptoten(erg) {
  const { x, db } = erg, n = x.length; if (n < 5) return null;
  const L = x.map(Math.log10), s = new Array(n);
  // Steigung als Sekante über ±0,2 Dekaden: glättet Resonanzspitzen, die nicht zur Asymptote gehören
  const h = Math.max(1, Math.round(0.2 / ((L[n - 1] - L[0]) / (n - 1))));
  for (let k = 0; k < n; k++) { const a = Math.max(0, k - h), b = Math.min(n - 1, k + h); s[k] = (db[b] - db[a]) / (L[b] - L[a]); }
  if (db.some((v) => v <= DB_MIN + 1)) return null;
  // Abschnitte gleicher gerundeter Steigung
  let ab = [];
  for (let k = 0; k < n; k++) {
    const r = 20 * Math.round(s[k] / 20) || 0;
    if (ab.length && ab[ab.length - 1].r === r) ab[ab.length - 1].b = k; else ab.push({ r, a: k, b: k });
  }
  const laenge = (q) => L[q.b] - L[q.a];
  for (let schutz = 0; ab.length > 1 && schutz < 1000; schutz++) {
    let m = -1; for (let i = 0; i < ab.length; i++) if (laenge(ab[i]) < 0.25 && (m < 0 || laenge(ab[i]) < laenge(ab[m]))) m = i;
    if (m < 0) break;
    const l = ab[m - 1], r = ab[m + 1];
    const ziel = !l ? r : !r ? l : Math.abs(l.r - ab[m].r) <= Math.abs(r.r - ab[m].r) ? l : r;
    ziel.a = Math.min(ziel.a, ab[m].a); ziel.b = Math.max(ziel.b, ab[m].b); ab.splice(m, 1);
    for (let i = ab.length - 1; i > 0; i--) if (ab[i].r === ab[i - 1].r) { ab[i - 1].b = ab[i].b; ab.splice(i, 1); }
  }
  // Resonanzspitze (auf, steiler ab) bzw. Einbruch (ab, steiler auf) gehört nicht zur Asymptote: beide Stücke weg
  for (let i = 1; i + 2 < ab.length; i++) {
    const [a, b, c, d] = [ab[i - 1].r, ab[i].r, ab[i + 1].r, ab[i + 2].r];
    if ((b > Math.max(a, d) && c < Math.min(a, d)) || (b < Math.min(a, d) && c > Math.max(a, d))) {
      ab[i - 1].b = ab[i].b; ab[i + 2].a = ab[i + 1].a;
      ab.splice(i, 2); i = 0;
      for (let j = ab.length - 1; j > 0; j--) if (ab[j].r === ab[j - 1].r) { ab[j - 1].b = ab[j].b; ab.splice(j, 1); }
    }
  }
  // kurze Spitze zwischen zwei Abschnitten, deren Steigung um 40 dB/Dek (konjugiert komplexes Paar) springt
  for (let i = 1; i + 1 < ab.length; i++) {
    const [a, b, c] = [ab[i - 1].r, ab[i].r, ab[i + 1].r];
    if ((b > Math.max(a, c) && a - c >= 40) || (b < Math.min(a, c) && c - a >= 40)) {
      ab[i - 1].b = ab[i].b; ab.splice(i, 1); i = 0;
      for (let j = ab.length - 1; j > 0; j--) if (ab[j].r === ab[j - 1].r) { ab[j - 1].b = ab[j].b; ab.splice(j, 1); }
    }
  }
  if (ab.some((q) => Math.abs(q.r) > 120)) return null;
  // je Abschnitt eine Gerade durch den Punkt, an dem die Kurve der Steigung am nächsten kommt
  const ger = ab.map((q) => {
    let best = q.a; for (let k = q.a; k <= q.b; k++) if (Math.abs(s[k] - q.r) < Math.abs(s[best] - q.r)) best = k;
    return { r: q.r, c: db[best] - q.r * L[best], a: q.a, b: q.b };
  });
  const ecken = [];
  for (let i = 0; i < ger.length - 1; i++) {
    const g = ger[i], h = ger[i + 1];
    let Le = (h.c - g.c) / (g.r - h.r);
    if (!Number.isFinite(Le) || Le < L[0] || Le > L[n - 1] || (ecken.length && Le <= ecken[ecken.length - 1])) Le = (L[g.b] + L[h.a]) / 2;
    ecken.push(Le);
  }
  const stuecke = ger.map((g, i) => {
    const l1 = i ? ecken[i - 1] : L[0], l2 = i < ecken.length ? ecken[i] : L[n - 1];
    return { x1: 10 ** l1, db1: g.r * l1 + g.c, x2: 10 ** l2, db2: g.r * l2 + g.c, steigung: g.r };
  });
  return { stuecke, ecken: ecken.map((l) => 10 ** l) };
}

// ---------------------------------------------------------------- Vorgabe-Bereich
/// Frequenzbereich aus den Bauteilwerten (Zeitkonstanten, Resonanzen), auf Dekaden gerundet
export function bereichNetz(s, katalog) {
  let netz; try { netz = netzliste(s, katalog); } catch { return { fmin: 10, fmax: 1e5 }; }
  const R = netz.el.filter((e) => e.art === 'R' && e.R < 1e8).map((e) => e.R).sort((a, b) => a - b), Rm = R.length ? R[R.length >> 1] : 1e3;
  const C = netz.el.filter((e) => e.art === 'C').map((e) => e.C), Lw = netz.el.filter((e) => e.art === 'L').map((e) => e.L), f = [];
  for (const c of C) for (const r of R.length ? R : [Rm]) f.push(1 / (2 * Math.PI * r * c));
  for (const l of Lw) for (const r of R.length ? R : [Rm]) f.push(r / (2 * Math.PI * l));
  for (const c of C) for (const l of Lw) f.push(1 / (2 * Math.PI * Math.sqrt(l * c)));
  const g = f.filter((v) => v > 0 && Number.isFinite(v));
  if (!g.length) return { fmin: 10, fmax: 1e5 };
  return { fmin: 10 ** Math.floor(Math.log10(Math.min(...g)) - 2), fmax: 10 ** Math.ceil(Math.log10(Math.max(...g)) + 2) };
}
/// Kreisfrequenzbereich aus den Zeitparametern der Blöcke (T, T1, T2, Tn, Tv, TI, Tt), auf Dekaden gerundet
export function bereichRegel(s, katalog) {
  const w = [];
  for (const b of s.bauteile) {
    if (!katalog[b.typ]?.signal) continue;
    for (const pd of katalog[b.typ].param ?? []) {
      if (!/^T/.test(pd.id) || pd.einheit !== 's') continue;
      const v = b.p?.[pd.id] ?? pd.std; if (v > 0) w.push(1 / v);
    }
  }
  if (!w.length) return { wmin: 0.01, wmax: 100 };
  return { wmin: 10 ** Math.floor(Math.log10(Math.min(...w)) - 2), wmax: 10 ** Math.ceil(Math.log10(Math.max(...w)) + 2) };
}
