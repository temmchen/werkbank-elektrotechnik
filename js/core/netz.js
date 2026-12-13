// Rechenkern: modifizierte Knotenanalyse für Gleichstrom (dc), Wechselstrom komplex (ac) und Zeitverlauf (Zeitlauf).
// Netzliste: { n: Anzahl Knoten (Knoten 0 = Bezug), el: [Element, ...] }.
// Jedes Element hat { id, art, ... }. Strom i eines Elements zählt von Anschluss a nach b durch das Element
// (Verbraucherpfeil); bei Quellen ist a der Pluspol.
// Elementarten siehe docs/PLAN.md, Abschnitt „Grundelemente“.
import { loese } from './linear.js';

const GMIN = 1e-12;      // Leitwert jedes Knotens gegen Bezug (hält lose Teile bestimmt)
const GAUS = 1e-9;       // gesperrtes Halbleiter-/Schaltelement
const RZU = 1e-3;        // geschlossener Schalter
const RKL = 1e-6;        // Kleinstwiderstand in Zweiggleichungen
const W2 = Math.SQRT2;

// ---------------------------------------------------------------- Quellen
export function quellwert(e, t) {
  const U = e.U ?? e.I ?? 0, f = e.f ?? 50, off = e.offset ?? 0;
  switch (e.form ?? 'dc') {
    case 'dc': return U;
    case 'sin': return off + W2 * U * Math.sin(2 * Math.PI * f * t + (e.phi ?? 0) * Math.PI / 180);
    case 'rechteck': { const x = ((f * t + (e.phi ?? 0) / 360) % 1 + 1) % 1; return off + (x < (e.tast ?? 0.5) ? U : (e.unten ?? -U)); }
    case 'dreieck': { const x = ((f * t + (e.phi ?? 0) / 360) % 1 + 1) % 1; return off + U * (x < 0.25 ? 4 * x : x < 0.75 ? 2 - 4 * x : 4 * x - 4); }
    case 'puls': return off + (t >= (e.t0 ?? 0) && t < (e.t1 ?? Infinity) ? U : 0);
    case 'pwm': { const x = ((f * t + (e.phi ?? 0) / 360) % 1 + 1) % 1; return off + (x < (e.tast ?? 0.5) ? U : 0); }
    default: return U;
  }
}
function quelleDc(e) { return (e.form ?? 'dc') === 'sin' ? (e.offset ?? 0) : quellwert(e, 0); }

// ---------------------------------------------------------------- Gleichungssystem (reell oder komplex)
class Sys {
  constructor(N, komplex) {
    this.N = N; this.k = komplex; const M = komplex ? 2 * N : N;
    this.A = Array.from({ length: M }, () => new Float64Array(M)); this.z = new Float64Array(M);
  }
  add(r, c, re, im = 0) {
    if (r < 0 || c < 0) return;
    this.A[r][c] += re;
    if (this.k) { const N = this.N; this.A[r + N][c + N] += re; if (im) { this.A[r][c + N] -= im; this.A[r + N][c] += im; } }
  }
  rhs(r, re, im = 0) { if (r < 0) return; this.z[r] += re; if (this.k && im) this.z[r + this.N] += im; }
  g(a, b, re, im = 0) { a--; b--; this.add(a, a, re, im); this.add(b, b, re, im); this.add(a, b, -re, -im); this.add(b, a, -re, -im); }
  i(a, b, re, im = 0) { this.rhs(a - 1, -re, -im); this.rhs(b - 1, re, im); }          // Strom a→b durch das Element
  zweig(a, b, j) { a--; b--; this.add(a, j, 1); this.add(j, a, 1); this.add(b, j, -1); this.add(j, b, -1); }
  vccs(a, b, cp, cn, g) { a--; b--; cp--; cn--; this.add(a, cp, g); this.add(a, cn, -g); this.add(b, cp, -g); this.add(b, cn, g); }
  loese() { return loese(this.A, this.z); }
}

function zweigZahl(e, modus) {
  switch (e.art) {
    case 'U': case 'AM': case 'L': case 'E': case 'TR': case 'OP': return 1;
    case 'LK': return e.w.length;
    default: return 0;
  }
}

// Vorgabewerte der Halbleitermodelle
const dUF = (e) => e.UF ?? 0.7, drF = (e) => Math.max(e.rF ?? 0.05, 1e-4);
function zustandStart(e) {
  switch (e.art) { case 'D': case 'T': case 'M': case 'IG': return 'aus'; case 'OP': return 'lin'; default: return null; }
}

// ---------------------------------------------------------------- Stempel
function stempel(s, e, c, m) {
  const { a, b } = e, md = c.modus;
  switch (e.art) {
    case 'R': s.g(a, b, 1 / Math.max(e.R, RKL)); break;
    case 'S': if (e.zu) s.g(a, b, 1 / RZU); break;
    case 'C':
      if (md === 'ac') s.g(a, b, 0, c.w * e.C);
      else if (md === 'tr') { const G = (c.be ? 1 : 2) * e.C / c.dt; s.g(a, b, G); s.i(a, b, -(G * m.u + (c.be ? 0 : m.i))); }
      break;
    case 'L': {
      const j = e.j; s.zweig(a, b, j);
      if (md === 'dc') s.add(j, j, -RKL);
      else if (md === 'ac') s.add(j, j, -RKL, -c.w * e.L);
      else { const f = (c.be ? 1 : 2) * e.L / c.dt; s.add(j, j, -f); s.rhs(j, -(c.be ? 0 : m.u) - f * m.i); }
      break;
    }
    case 'LK': {
      const n = e.w.length;
      for (let k = 0; k < n; k++) {
        const j = e.j + k; s.zweig(e.w[k].a, e.w[k].b, j);
        if (md === 'dc') { s.add(j, j, -RKL); continue; }
        let r = md === 'tr' && !c.be ? -m.u[k] : 0;
        for (let q = 0; q < n; q++) {
          const Lkq = e.L[k][q];
          if (md === 'ac') s.add(j, e.j + q, k === q ? -RKL : 0, -c.w * Lkq);
          else { const f = (c.be ? 1 : 2) * Lkq / c.dt; s.add(j, e.j + q, -f); r -= f * m.i[q]; }
        }
        if (md === 'tr') s.rhs(j, r);
      }
      break;
    }
    case 'U': case 'AM': {
      const j = e.j; s.zweig(a, b, j);
      if (e.art === 'AM') break;
      if (md === 'dc') s.rhs(j, quelleDc(e));
      else if (md === 'tr') s.rhs(j, quellwert(e, c.t));
      else if ((e.form ?? 'dc') === 'sin' && Math.abs((e.f ?? 50) - c.f) < 1e-9 * c.f) { const p = (e.phi ?? 0) * Math.PI / 180; s.rhs(j, e.U * Math.cos(p), e.U * Math.sin(p)); }
      break;
    }
    case 'I': {
      if (md === 'dc') s.i(a, b, quelleDc(e));
      else if (md === 'tr') s.i(a, b, quellwert(e, c.t));
      else if ((e.form ?? 'dc') === 'sin') { const p = (e.phi ?? 0) * Math.PI / 180; s.i(a, b, e.I * Math.cos(p), e.I * Math.sin(p)); }
      break;
    }
    case 'E': { const j = e.j; s.zweig(a, b, j); s.add(j, e.cp - 1, -e.v); s.add(j, e.cn - 1, e.v); break; }
    case 'G': s.vccs(a, b, e.cp, e.cn, e.g); break;
    case 'TR': {                                   // idealer Übertrager, ue = N1/N2
      const j = e.j, ue = e.ue;
      s.add(e.p1 - 1, j, 1); s.add(j, e.p1 - 1, 1); s.add(e.p2 - 1, j, -1); s.add(j, e.p2 - 1, -1);
      s.add(e.s1 - 1, j, -ue); s.add(j, e.s1 - 1, -ue); s.add(e.s2 - 1, j, ue); s.add(j, e.s2 - 1, ue);
      s.add(j, j, -RKL);
      break;
    }
    case 'D': {
      const k = e.k;
      if (m.zust === 'durch') { const G = 1 / drF(e); s.g(a, k, G); s.i(a, k, -dUF(e) * G); }
      else if (m.zust === 'z') { const G = 1 / Math.max(e.rZ ?? 1, 1e-4); s.g(a, k, G); s.i(a, k, e.UZ * G); }
      else s.g(a, k, GAUS);
      break;
    }
    case 'T': {                                    // Bipolartransistor, Knoten b (Basis), c, e
      const sg = e.pnp ? -1 : 1, B = e.B ?? 100, UBE = e.UBE ?? 0.7, rB = Math.max(e.rB ?? 10, 1e-3), Us = e.UCEsat ?? 0.2, rS = Math.max(e.rS ?? 0.1, 1e-4);
      const nb = e.b, nc = e.c, ne = e.e;
      if (m.zust === 'aus') { s.g(nb, ne, GAUS); s.g(nc, ne, GAUS); break; }
      s.g(nb, ne, 1 / rB); s.i(nb, ne, -sg * UBE / rB);
      if (m.zust === 'aktiv') { s.vccs(nc, ne, nb, ne, B / rB); s.i(nc, ne, -sg * B * UBE / rB); s.g(nc, ne, GAUS); }
      else { s.g(nc, ne, 1 / rS); s.i(nc, ne, -sg * Us / rS); }
      break;
    }
    case 'M': s.g(e.d, e.s, m.zust === 'ein' ? 1 / Math.max(e.Ron ?? 0.05, 1e-4) : GAUS); break;
    case 'IG': {
      if (m.zust === 'ein') { const G = 1 / Math.max(e.r ?? 0.05, 1e-4); s.g(e.c, e.e, G); s.i(e.c, e.e, -(e.UCEsat ?? 1.5) * G); }
      else s.g(e.c, e.e, GAUS);
      break;
    }
    case 'TH': {
      s.g(e.g, e.k, 1 / (e.RG ?? 100));
      if (m.gez) { const G = 1 / drF(e); s.g(a, e.k, G); s.i(a, e.k, -(e.UF ?? 1) * G); } else s.g(a, e.k, GAUS);
      break;
    }
    case 'OP': {                                   // wahlweise vp, vn (Versorgungsknoten) und dU: Aussteuergrenzen φ(vp) − dU und φ(vn) + dU statt Umax/Umin
      const j = e.j, o = e.o - 1;
      s.add(o, j, 1); s.add(j, o, 1);
      if (m.zust === 'lin') { const V = e.V0 ?? 1e5; s.add(j, e.p - 1, -V); s.add(j, e.n - 1, V); }
      else if (m.zust === 'hoch' && e.vp != null) { s.add(j, e.vp - 1, -1); s.rhs(j, -(e.dU ?? 0)); }      // Grenze folgt der Versorgung: u_o = φ(vp) − ΔU
      else if (m.zust === 'tief' && e.vn != null) { s.add(j, e.vn - 1, -1); s.rhs(j, e.dU ?? 0); }        // u_o = φ(vn) + ΔU
      else s.rhs(j, m.zust === 'hoch' ? (e.Umax ?? 13.5) : (e.Umin ?? -(e.Umax ?? 13.5)));
      break;
    }
    default: throw new Error('Unbekannte Elementart: ' + e.art);
  }
}

// Zustand der Kennlinien-Elemente nach einer Lösung prüfen; true = geändert
function pruefe(e, v, x, m) {
  const E = 1e-9;
  switch (e.art) {
    case 'D': {
      const u = v(e.a) - v(e.k), UF = dUF(e), UZ = e.UZ; let z;
      if (m.zust === 'durch') z = u >= UF - E ? 'durch' : (UZ != null && u < -UZ ? 'z' : 'aus');
      else if (m.zust === 'z') z = u <= -UZ + E ? 'z' : (u > UF ? 'durch' : 'aus');
      else z = u > UF + E ? 'durch' : (UZ != null && u < -UZ - E ? 'z' : 'aus');
      if (z !== m.zust) { m.zust = z; return true; } return false;
    }
    case 'T': {
      const sg = e.pnp ? -1 : 1, B = e.B ?? 100, UBE = e.UBE ?? 0.7, rB = Math.max(e.rB ?? 10, 1e-3), Us = e.UCEsat ?? 0.2, rS = Math.max(e.rS ?? 0.1, 1e-4);
      const ube = sg * (v(e.b) - v(e.e)), uce = sg * (v(e.c) - v(e.e)); let z = m.zust;
      if (m.zust === 'aus') { if (ube > UBE + E) z = 'aktiv'; }
      else if (ube < UBE - E) z = 'aus';
      else if (m.zust === 'aktiv') { if (uce < Us - E) z = 'satt'; }
      else if ((uce - Us) / rS > B * (ube - UBE) / rB + E) z = 'aktiv';
      if (z !== m.zust) { m.zust = z; return true; } return false;
    }
    case 'M': {
      const ugs = (e.p ? -1 : 1) * (v(e.g) - v(e.s)), z = ugs > (e.Uth ?? 2) ? 'ein' : 'aus';
      if (z !== m.zust) { m.zust = z; return true; } return false;
    }
    case 'IG': {
      const z = (v(e.g) - v(e.e) > (e.Uth ?? 5)) && (v(e.c) - v(e.e) > (e.UCEsat ?? 1.5) + (m.zust === 'ein' ? -E : E)) ? 'ein' : 'aus';
      if (z !== m.zust) { m.zust = z; return true; } return false;
    }
    case 'TH': {
      const uak = v(e.a) - v(e.k), UF = e.UF ?? 1;
      if (!m.gez) { if (uak > UF + E && (v(e.g) - v(e.k)) / (e.RG ?? 100) > (e.IGT ?? 0.005)) { m.gez = true; return true; } return false; }
      if ((uak - UF) / drF(e) < (e.IH ?? 0.001)) { m.gez = false; return true; } return false;
    }
    case 'OP': {
      const V = e.V0 ?? 1e5, U0 = e.Umax ?? 13.5, Up = e.vp != null ? v(e.vp) - (e.dU ?? 0) : U0, Um = e.vn != null ? v(e.vn) + (e.dU ?? 0) : (e.Umin ?? -U0), ud = V * (v(e.p) - v(e.n)); let z = m.zust;
      if (m.zust === 'lin') { const uo = v(e.o); if (uo > Up + E) z = 'hoch'; else if (uo < Um - E) z = 'tief'; }
      else if (m.zust === 'hoch') { if (ud < Up - E) z = ud < Um ? 'tief' : 'lin'; }
      else if (ud > Um + E) z = ud > Up ? 'hoch' : 'lin';
      // Springt der Ausgang innerhalb einer Lösung mehrfach zwischen hoch und tief hin und her (Verlassen der Begrenzung bei Gegenkopplung),
      // liegt die Lösung im linearen Bereich dazwischen
      if ((z === 'hoch' && m.zust === 'tief') || (z === 'tief' && m.zust === 'hoch')) { m.kipp = (m.kipp ?? 0) + 1; if (m.kipp > 2) z = 'lin'; }
      if (z !== m.zust) { m.zust = z; return true; } return false;
    }
  }
  return false;
}

function strom(e, v, x, c, m) {                    // Strom a→b nach der Lösung (reell)
  const n1 = (c.n1), u = v(e.a) - v(e.b);
  switch (e.art) {
    case 'R': return u / Math.max(e.R, RKL);
    case 'S': return e.zu ? u / RZU : 0;
    case 'C': if (c.modus !== 'tr') return 0; { const G = (c.be ? 1 : 2) * e.C / c.dt; return G * (u - m.u) - (c.be ? 0 : m.i); }
    case 'L': case 'U': case 'AM': case 'E': return x[e.j];
    case 'I': return c.modus === 'dc' ? quelleDc(e) : quellwert(e, c.t);
    case 'G': return e.g * (v(e.cp) - v(e.cn));
    case 'D': { const ud = v(e.a) - v(e.k); return m.zust === 'durch' ? (ud - dUF(e)) / drF(e) : m.zust === 'z' ? (ud + e.UZ) / Math.max(e.rZ ?? 1, 1e-4) : ud * GAUS; }
    case 'M': return (v(e.d) - v(e.s)) * (m.zust === 'ein' ? 1 / Math.max(e.Ron ?? 0.05, 1e-4) : GAUS);
    case 'IG': return m.zust === 'ein' ? (v(e.c) - v(e.e) - (e.UCEsat ?? 1.5)) / Math.max(e.r ?? 0.05, 1e-4) : 0;
    case 'TH': return m.gez ? (v(e.a) - v(e.k) - (e.UF ?? 1)) / drF(e) : 0;
    default: return 0;
  }
}

function spannungsPaar(e) {                        // Knotenpaar, über dem u des Elements gemessen wird
  switch (e.art) {
    case 'D': case 'TH': return [e.a, e.k];
    case 'T': case 'IG': return [e.c, e.e];
    case 'M': return [e.d, e.s];
    case 'OP': return [e.o, 0];
    case 'TR': return [e.p1, e.p2];
    case 'LK': return [e.w[0].a, e.w[0].b];
    default: return [e.a, e.b];
  }
}

function vorbereiten(netz, mem) {
  let j = netz.n - 1;
  for (const e of netz.el) {
    const z = zweigZahl(e); if (z) { e.j = j; j += z; }
    if (!mem.has(e.id)) {
      const m = { zust: zustandStart(e) };
      if (e.art === 'C') { m.u = e.u0 ?? 0; m.i = 0; }
      if (e.art === 'L') { m.i = e.i0 ?? 0; m.u = 0; }
      if (e.art === 'LK') { m.i = e.w.map(() => 0); m.u = e.w.map(() => 0); }
      if (e.art === 'TH') m.gez = false;
      mem.set(e.id, m);
    }
  }
  return j;
}

// Eine reelle Lösung (dc oder ein Zeitschritt) mit Zustandsiteration.
function loeseReell(netz, c, mem) {
  const N = vorbereiten(netz, mem), n1 = netz.n - 1;
  let x = null, wechsel = false;
  for (const m of mem.values()) if (m.kipp) m.kipp = 0;
  for (let it = 0; it < 80; it++) {
    const s = new Sys(N, false);
    for (let k = 0; k < n1; k++) s.A[k][k] += GMIN;
    for (const e of netz.el) stempel(s, e, c, mem.get(e.id));
    x = s.loese();
    if (!x) return { fehler: 'singulaer' };
    const v = (k) => (k > 0 ? x[k - 1] : 0);
    let geaendert = false;
    for (const e of netz.el) {
      if (zustandStart(e) === null && e.art !== 'TH') continue;
      if (pruefe(e, v, x, mem.get(e.id))) { geaendert = true; if (it > 40) break; }
    }
    if (!geaendert) break;
    wechsel = true;
    if (it === 79) return { fehler: 'keine_konvergenz' };
  }
  const v = (k) => (k > 0 ? x[k - 1] : 0);
  const erg = { v: Array.from({ length: netz.n }, (_, k) => v(k)), el: {}, wechsel };
  for (const e of netz.el) {
    const m = mem.get(e.id), [pa, pb] = spannungsPaar(e), u = v(pa) - v(pb); let i;
    if (e.art === 'T') {
      const sg = e.pnp ? -1 : 1, B = e.B ?? 100, UBE = e.UBE ?? 0.7, rB = Math.max(e.rB ?? 10, 1e-3);
      const ube = sg * (v(e.b) - v(e.e)), uce = sg * (v(e.c) - v(e.e));
      const iB = m.zust === 'aus' ? 0 : (ube - UBE) / rB;
      const iC = m.zust === 'aktiv' ? B * iB : m.zust === 'satt' ? (uce - (e.UCEsat ?? 0.2)) / Math.max(e.rS ?? 0.1, 1e-4) : 0;
      erg.el[e.id] = { u, i: sg * iC, p: u * sg * iC + sg * ube * iB, iB: sg * iB, iC: sg * iC, uBE: sg * ube, zust: m.zust };
      continue;
    }
    if (e.art === 'LK') {
      erg.el[e.id] = { u, i: x[e.j], p: 0, w: e.w.map((w, k) => ({ u: v(w.a) - v(w.b), i: x[e.j + k] })) };
      continue;
    }
    if (e.art === 'TR') {
      const u2 = v(e.s1) - v(e.s2);
      erg.el[e.id] = { u, i: x[e.j], p: 0, w: [{ u, i: x[e.j] }, { u: u2, i: -e.ue * x[e.j] }] };
      continue;
    }
    if (e.art === 'OP') { erg.el[e.id] = { u, i: -x[e.j], p: 0, zust: m.zust }; continue; }   // i = Strom aus dem Ausgang in die Last
    i = strom(e, v, x, c, m);
    erg.el[e.id] = { u, i, p: u * i };
    if (m.zust) erg.el[e.id].zust = m.zust;
    if (e.art === 'TH') erg.el[e.id].zust = m.gez ? 'ein' : 'aus';
    if (Math.abs(i) > 1e4) erg.kurzschluss = true;
  }
  return erg;
}

// ---------------------------------------------------------------- Gleichstrom (stationär)
export function dc(netz, mem = new Map()) {
  return loeseReell(netz, { modus: 'dc', t: 0 }, mem);
}

// ---------------------------------------------------------------- Wechselstrom komplex (Effektivwert-Zeiger)
const NICHTLINEAR = new Set(['D', 'T', 'M', 'IG', 'TH', 'OP']);
export function istLinear(netz) { return !netz.el.some((e) => NICHTLINEAR.has(e.art)); }
export function grundfrequenz(netz) {
  for (const e of netz.el) if ((e.art === 'U' || e.art === 'I') && (e.form ?? 'dc') === 'sin') return e.f ?? 50;
  return null;
}
export function ac(netz, f = grundfrequenz(netz)) {
  if (!istLinear(netz)) return { fehler: 'nichtlinear' };
  if (!f) return { fehler: 'keine_frequenz' };
  const mem = new Map(), N = vorbereiten(netz, mem), n1 = netz.n - 1, c = { modus: 'ac', f, w: 2 * Math.PI * f };
  const s = new Sys(N, true);
  for (let k = 0; k < n1; k++) s.add(k, k, GMIN);
  for (const e of netz.el) stempel(s, e, c, mem.get(e.id));
  const x = s.loese();
  if (!x) return { fehler: 'singulaer' };
  const X = (k) => ({ re: x[k], im: x[k + N] });
  const v = (k) => (k > 0 ? X(k - 1) : { re: 0, im: 0 });
  const dU = (a, b) => { const p = v(a), q = v(b); return { re: p.re - q.re, im: p.im - q.im }; };
  const erg = { f, v: Array.from({ length: netz.n }, (_, k) => v(k)), el: {} };
  const fertig = (u, i) => ({ u, i, s: { re: u.re * i.re + u.im * i.im, im: u.im * i.re - u.re * i.im } });
  for (const e of netz.el) {
    const [pa, pb] = spannungsPaar(e), u = dU(pa, pb); let i = { re: 0, im: 0 };
    switch (e.art) {
      case 'R': { const g = 1 / Math.max(e.R, RKL); i = { re: u.re * g, im: u.im * g }; break; }
      case 'S': if (e.zu) i = { re: u.re / RZU, im: u.im / RZU }; break;
      case 'C': { const b = c.w * e.C; i = { re: -u.im * b, im: u.re * b }; break; }
      case 'L': case 'U': case 'AM': case 'E': i = X(e.j); break;
      case 'I': { const p = (e.phi ?? 0) * Math.PI / 180; if ((e.form ?? 'dc') === 'sin') i = { re: e.I * Math.cos(p), im: e.I * Math.sin(p) }; break; }
      case 'G': { const uc = dU(e.cp, e.cn); i = { re: uc.re * e.g, im: uc.im * e.g }; break; }
      case 'LK': { const o = fertig(u, X(e.j)); o.w = e.w.map((w, k) => fertig(dU(w.a, w.b), X(e.j + k))); erg.el[e.id] = o; continue; }
      case 'TR': { const i1 = X(e.j), o = fertig(u, i1); o.w = [fertig(u, i1), fertig(dU(e.s1, e.s2), { re: -e.ue * i1.re, im: -e.ue * i1.im })]; erg.el[e.id] = o; continue; }
    }
    erg.el[e.id] = fertig(u, i);
    if (Math.hypot(i.re, i.im) > 1e4) erg.kurzschluss = true;
  }
  return erg;
}

// ---------------------------------------------------------------- Zeitverlauf
// Trapezregel; nach einem Schaltereignis (Netzwechsel, Zustandswechsel) ein Schritt implizit Euler gegen Klingeln.
export class Zeitlauf {
  constructor(netz, { dt = 1e-4, start = 'null', mem = new Map() } = {}) {
    this.dt = dt; this.t = 0; this.mem = mem; this.netz = netz; this.euler = true; this.erg = null;
    vorbereiten(netz, mem);
    if (start === 'dc') {
      const e0 = loeseReell(netz, { modus: 'dc', t: 0 }, mem);
      if (!e0.fehler) for (const e of netz.el) {
        const m = mem.get(e.id), r = e0.el[e.id];
        if (e.art === 'C') { m.u = r.u; m.i = 0; }
        if (e.art === 'L') { m.i = r.i; m.u = 0; }
        if (e.art === 'LK') { m.i = r.w.map((w) => w.i); m.u = r.w.map(() => 0); }
      }
    }
  }
  setzeNetz(netz) { this.netz = netz; this.euler = true; }
  schritt() {
    const t = this.t + this.dt, netz = this.netz;
    let c = { modus: 'tr', t, dt: this.dt, be: this.euler };
    const merke = this.euler ? null : new Map([...this.mem].map(([k, m]) => [k, { zust: m.zust, gez: m.gez }]));
    let erg = loeseReell(netz, c, this.mem);
    if (!erg.fehler && erg.wechsel && !this.euler) {         // Ereignis im Schritt: mit Euler wiederholen
      for (const [k, m] of merke) { const o = this.mem.get(k); o.zust = m.zust; if (m.gez !== undefined) o.gez = m.gez; }
      c = { ...c, be: true };
      erg = loeseReell(netz, c, this.mem);
    }
    if (erg.fehler) { this.erg = erg; return erg; }
    for (const e of netz.el) {
      const m = this.mem.get(e.id), r = erg.el[e.id];
      if (e.art === 'C' || e.art === 'L') { m.u = r.u; m.i = r.i; }
      else if (e.art === 'LK') { m.u = r.w.map((w) => w.u); m.i = r.w.map((w) => w.i); }
    }
    this.euler = erg.wechsel;
    this.t = t; erg.t = t; this.erg = erg;
    return erg;
  }
}
