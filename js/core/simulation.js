// Ablaufsteuerung: verbindet Schaltung, Rechenkern, Schaltwerk, Digital- und Regelwerk. Kein DOM.
import { dc, ac, Zeitlauf, istLinear } from './netz.js';
import { verbinde, knotenplan, netzliste } from './schaltung.js';
import { Schaltwerk, Schreiber } from './schalt.js';
import { Digitalwerk } from './digital.js';
import { Regelwerk } from './regel.js';

const PUFFER = 8000, W2 = Math.SQRT2;
const bet = (z) => Math.hypot(z.re, z.im), arg = (z) => Math.atan2(z.im, z.re);

export class Simulation {
  // opt: { modus: 'auto'|'gleich'|'wechsel'|'zeit', dt, fenster, start: 'null'|'dc' }
  constructor(schaltung, katalog, opt = {}) {
    this.s = schaltung; this.kat = katalog; this.opt = opt; this.t = 0; this.meldungen = [];
    for (const b of schaltung.bauteile) { b.z ??= {}; b.p ??= {}; for (const pd of katalog[b.typ]?.param ?? []) if (b.p[pd.id] === undefined) b.p[pd.id] = pd.std; }
    this.plan = knotenplan(schaltung, katalog); this.verb = this.plan.verb;
    this.mem = new Map(); this.schmutz = true; this.erg = null; this.zeigerErg = null;
    this.schaltwerk = new Schaltwerk(schaltung, katalog);
    this.digital = new Digitalwerk(schaltung, katalog, this.verb);
    this.schreiber = new Schreiber();
    this.analog = schaltung.bauteile.some((b) => katalog[b.typ]?.netz);
    this.baue();
    this.modus = this.waehleModus(opt.modus ?? 'auto');
    const fs = this.netz.el.filter((e) => (e.art === 'U' || e.art === 'I') && e.form && e.form !== 'dc' && e.form !== 'puls').map((e) => e.f ?? 50);
    this.f = fs.length ? Math.min(...fs) : null; const fmax = fs.length ? Math.max(...fs) : null;
    const tau = this.zeitkonstanten();
    this.fenster = opt.fenster ?? (this.f ? 2 / this.f : tau ? 6 * tau.max : 0.1);
    this.dt = opt.dt ?? (fmax ? Math.min(1 / (fmax * 400), this.fenster / 800) : tau ? Math.min(tau.min / 50, this.fenster / 800) : this.fenster / 800);
    this.regel = new Regelwerk(schaltung, katalog, this.verb, { dt: opt.dtRegel ?? 1e-3 });
    if (this.regel.aktiv && !this.analog) this.fenster = opt.fenster ?? 10;
    if (this.modus === 'zeit') this.zl = new Zeitlauf(this.netz, { dt: this.dt, start: opt.start ?? 'null', mem: this.mem });
    this.buf = new Map(); this.tb = new Float64Array(PUFFER); this.kopf = 0; this.zahl = 0;
    if (this.digital.konflikt.length) this.meldungen.push({ art: 'digital_konflikt', wer: this.digital.konflikt });
    if (this.regel.schleife) this.meldungen.push({ art: 'algebraische_schleife' });
    this.rechne(0);
  }
  baue() {
    try { this.netz = netzliste(this.s, this.kat, this.plan); } catch (e) { this.netz = { n: 1, el: [] }; this.meldungen.push({ art: 'offen', text: e.message }); }
    this.schmutz = false;
  }
  waehleModus(w) {
    if (w !== 'auto') return w;
    const el = this.netz.el, quellen = el.filter((e) => e.art === 'U' || e.art === 'I');
    const sin = quellen.filter((e) => (e.form ?? 'dc') === 'sin'), andere = quellen.filter((e) => !['dc', 'sin'].includes(e.form ?? 'dc'));
    const speicher = el.some((e) => e.art === 'C' || e.art === 'L' || e.art === 'LK');
    if (!istLinear(this.netz) && (sin.length || andere.length || speicher)) return 'zeit';
    if (andere.length) return 'zeit';
    if (sin.length) return new Set(sin.map((e) => e.f ?? 50)).size === 1 && sin.length === quellen.length ? 'wechsel' : 'zeit';
    return speicher ? 'zeit' : 'gleich';
  }
  zeitkonstanten() {
    const el = this.netz.el, R = el.filter((e) => e.art === 'R').map((e) => e.R).sort((a, b) => a - b); if (!R.length) return null;
    const Rm = R[R.length >> 1], t = [];
    for (const e of el) { if (e.art === 'C') t.push(Rm * e.C); if (e.art === 'L') t.push(e.L / Rm); }
    return t.length ? { min: Math.min(...t), max: Math.max(...t) } : null;
  }
  // ------------------------------------------------------------ Rechnen
  loese() {
    if (this.schmutz) { this.baue(); this.zl?.setzeNetz(this.netz); }
    if (!this.analog) { this.pruefeFehler(null); return; }
    if (this.modus === 'gleich') this.erg = dc(this.netz, this.mem);
    else if (this.modus === 'wechsel') { this.zeigerErg = ac(this.netz, this.f); this.erg = this.zeigerErg; }
    this.klemmen(this.erg);
    this.pruefeFehler(this.erg);
  }
  // Bauteile mit def.klemmen = {a, b, i}: u zwischen den Anschlüssen a und b, i aus dem Grundelement 'bid.<i>'
  klemmen(e) {
    if (!e?.el || e.fehler) return;
    for (const b of this.s.bauteile) {
      const kl = this.kat[b.typ]?.klemmen; if (!kl) continue;
      const ka = this.plan.knoten.get(b.id + '.' + kl.a), kb = this.plan.knoten.get(b.id + '.' + kl.b), ri = e.el[b.id + '.' + kl.i]; if (ka === undefined || kb === undefined || !ri) continue;
      const va = e.v[ka], vb = e.v[kb];
      if (this.modus === 'wechsel') { const u = { re: va.re - vb.re, im: va.im - vb.im }, i = ri.i; e.el[b.id] = { u, i, s: { re: u.re * i.re + u.im * i.im, im: u.im * i.re - u.re * i.im } }; }
      else { const u = va - vb; e.el[b.id] = { u, i: ri.i, p: u * ri.i }; }
    }
  }
  pruefeFehler(e) {
    this.meldungen = this.meldungen.filter((m) => !m.lauf);
    if (e?.fehler) this.meldungen.push({ art: e.fehler, lauf: true });
    if (e?.kurzschluss) this.meldungen.push({ art: 'kurzschluss', lauf: true });
    if (this.digital.schwingt) this.meldungen.push({ art: 'digital_schwingt', lauf: true });
  }
  nachSchaltwerk(dt = 0) {
    if (!this.schaltwerk.aktiv || !this.erg || this.erg.fehler) return;
    this.schaltwerk.nach((id) => this.wertFuerSchaltwerk(id), this.t, this.modus, dt);
  }
  wertFuerSchaltwerk(id) {
    const r = this.erg?.el?.[id]; if (!r) return null;
    return this.modus === 'wechsel' ? { u: bet(r.u), i: bet(r.i) } : r;
  }
  // Stationär rechnen samt Folge der Schaltwerk-Ereignisse zum Zeitpunkt t
  rechne() {
    this.digital.weiter(this.t);
    if (this.modus === 'zeit') { this.schreibe(); return; }
    this.loese(); this.nachSchaltwerk(); this.schreibe();
  }
  weiter(dT) {
    const ziel = this.t + dT;
    if (this.modus === 'zeit' && this.analog) {
      while (this.t < ziel - 1e-12) {
        if (this.schaltwerk.faellig(this.t)) this.schmutz = true;
        if (this.schmutz) { this.baue(); this.zl.setzeNetz(this.netz); }
        const e = this.zl.schritt(); this.erg = e; this.t = this.zl.t; this.klemmen(e);
        if (e.fehler) { this.pruefeFehler(e); this.t = ziel; break; }
        this.nachSchaltwerk(this.dt); this.digital.weiter(this.t); this.regelBis(this.t); this.puffere(e); this.schreibe();
      }
      this.pruefeFehler(this.erg);
      return;
    }
    for (let schutz = 0; schutz < 2000000; schutz++) {
      // Digitalteil in kleinen Schritten, damit keine Taktflanke verloren geht
      const tn = Math.min(ziel, this.schaltwerk.naechstes(), this.digital.aktiv ? this.t + (this.opt.dtDigital ?? 1e-3) : Infinity);
      this.regelBis(tn); this.t = Math.max(this.t, tn);
      const neu = this.schaltwerk.faellig(this.t);
      if (neu) this.schmutz = true;
      if (neu || this.schmutz || schutz === 0) { this.digital.weiter(this.t); this.loese(); this.nachSchaltwerk(); this.schreibe(); }
      else if (this.digital.aktiv) { this.digital.weiter(this.t); this.schreibe(); }
      if (this.t >= ziel - 1e-12 && this.schaltwerk.naechstes() > this.t) break;
    }
    this.digital.weiter(this.t); this.puffere(this.erg); this.schreibe();
  }
  regelBis(t) { if (this.regel.aktiv) while (this.regel.t < t - 1e-12) this.regel.schritt(); }
  // ------------------------------------------------------------ Aufzeichnen
  puffere(e) {
    if (!e?.el || this.modus === 'wechsel') return;
    for (const id in e.el) {
      let b = this.buf.get(id); if (!b) { b = { u: new Float32Array(PUFFER), i: new Float32Array(PUFFER) }; this.buf.set(id, b); }
      b.u[this.kopf] = e.el[id].u; b.i[this.kopf] = e.el[id].i;
    }
    this.tb[this.kopf] = this.t; this.kopf = (this.kopf + 1) % PUFFER; this.zahl = Math.min(this.zahl + 1, PUFFER);
  }
  schreibe() {
    const schon = new Set();                                   // gleichnamige Teile (zwei Kontakte eines Tasters) nur einmal
    for (const b of this.s.bauteile) {
      const def = this.kat[b.typ]; if (!def?.takt) continue;
      if (b.name) { if (schon.has(b.name)) continue; schon.add(b.name); }
      const v = def.takt(b, this.wert(b.id), this);
      if (v !== undefined && v !== null) this.schreiber.notiere(b.id, b.name ?? b.id, this.t, +v);
    }
  }
  // ------------------------------------------------------------ Abfragen
  // Augenblicks- bzw. stationäre Werte eines Bauteils (oder Grundelements 'bid.x').
  // gleich/zeit: {u,i,p,…}; wechsel: {u,i (Effektivwerte), p, q, s, phi (Grad, φ = φu − φi), zeiger:{u,i}, w?}
  wert(id) {
    if (this.kat[this.s.bauteile.find((b) => b.id === id)?.typ]?.digital) return { pegel: this.digital.teile.find((x) => x.b.id === id)?.a ?? {}, ein: this.digital.teile.find((x) => x.b.id === id)?.e ?? {}, z: this.digital.zustand(id) };
    if (this.kat[this.s.bauteile.find((b) => b.id === id)?.typ]?.signal) return { y: this.regel.ausgang(id), e: this.regel.eingang(id) };
    const r = this.erg?.el?.[id]; if (!r) return null;
    if (this.modus !== 'wechsel') return r;
    const U = bet(r.u), I = bet(r.i), qu = this.kat[this.s.bauteile.find((b) => b.id === id)?.typ]?.quelle;
    // φ = φu − φi; bei Quellen im Erzeugerpfeil (Strom aus dem Pluspol), damit dort der Winkel der Gesamtschaltung steht
    let phi = (arg(r.u) - arg(r.i)) * 180 / Math.PI + (qu ? 180 : 0); phi = ((phi + 540) % 360) - 180;
    return { u: U, i: I, p: r.s.re, q: r.s.im, s: U * I, phi: U < 1e-12 || I < 1e-12 ? 0 : phi, zeiger: { u: r.u, i: r.i }, w: r.w };
  }
  zeiger(id) { const r = this.zeigerErg?.el?.[id]; return r ? { u: r.u, i: r.i, s: r.s, w: r.w } : null; }
  // Potential eines Anschlusses ('bid.pin'); im Wechselmodus Zeiger {re,im}
  potential(pinKey) { const k = this.plan.knoten.get(pinKey); return k === undefined || !this.erg?.v ? null : this.erg.v[k]; }
  // Verlauf über das Fenster [t − fenster, t]: { t:[], y:[] }. groesse 'u' | 'i' | 'p'
  verlauf(id, groesse = 'u', n = 600, fenster = this.fenster) {
    const T = [], Y = [];
    if (this.modus === 'wechsel') {
      const r = this.zeigerErg?.el?.[id]; if (!r) return { t: T, y: Y };
      const w = 2 * Math.PI * this.f, u = r.u, i = r.i;
      for (let k = 0; k <= n; k++) {
        const t = this.t - fenster + (fenster * k) / n; T.push(t);
        const uu = W2 * bet(u) * Math.sin(w * t + arg(u)), ii = W2 * bet(i) * Math.sin(w * t + arg(i));
        Y.push(groesse === 'u' ? uu : groesse === 'i' ? ii : uu * ii);
      }
      return { t: T, y: Y };
    }
    const b = this.buf.get(id); if (!b) return { t: T, y: Y };
    const t0 = this.t - fenster;
    for (let k = this.zahl; k > 0; k--) {
      const j = (this.kopf - k + PUFFER) % PUFFER; if (this.tb[j] < t0) continue;
      T.push(this.tb[j]); Y.push(groesse === 'u' ? b.u[j] : groesse === 'i' ? b.i[j] : b.u[j] * b.i[j]);
    }
    return { t: T, y: Y };
  }
  // Mittel-, Effektivwert, Wirkleistung über die letzte volle Periode (Zeitverlauf) bzw. das Fenster
  kennwerte(id) {
    if (this.modus === 'wechsel') { const w = this.wert(id); return w ? { U: w.u, I: w.i, P: w.p, Um: 0, Im: 0 } : null; }
    const v = this.verlauf(id, 'u', 0, this.f ? 1 / this.f : this.fenster), c = this.verlauf(id, 'i', 0, this.f ? 1 / this.f : this.fenster), n = v.y.length; if (!n) return null;
    let su = 0, si = 0, qu = 0, qi = 0, p = 0;
    for (let k = 0; k < n; k++) { su += v.y[k]; si += c.y[k]; qu += v.y[k] ** 2; qi += c.y[k] ** 2; p += v.y[k] * c.y[k]; }
    return { U: Math.sqrt(qu / n), I: Math.sqrt(qi / n), P: p / n, Um: su / n, Im: si / n };
  }
  // ------------------------------------------------------------ Bedienen
  // aktion: 'druck' | 'los' | 'klick'. Bauteile gleichen Namens mit def.bedien schalten gemeinsam.
  bedienen(id, aktion = 'klick') {
    const b = this.s.bauteile.find((x) => x.id === id), def = this.kat[b?.typ]; if (!def?.bedien) return false;
    if (def.bedien === 'reset') { this.schaltwerk.ruecksetzen(b.name); this.schmutz = true; this.rechne(); return true; }
    const neu = def.bedien === 'taster' ? aktion === 'druck' ? true : aktion === 'los' ? false : !b.z.betaetigt : aktion === 'los' ? b.z.betaetigt : !b.z.betaetigt;
    for (const x of this.s.bauteile) if (x === b || (x.name === b.name && this.kat[x.typ]?.bedien === def.bedien)) x.z.betaetigt = neu;
    this.schmutz = true;
    if (this.modus !== 'zeit') this.rechne(); else this.digital.weiter(this.t);
    return true;
  }
  // Parameter im Lauf ändern (z. B. Poti, Frequenz)
  setzeParameter(id, pid, wert) { const b = this.s.bauteile.find((x) => x.id === id); if (!b) return; b.p[pid] = wert; this.schmutz = true; if (this.modus !== 'zeit') this.rechne(); }
}

// Einmalige Berechnung ohne Zeit (für Tests, Werkzeuge, Übungen)
export function berechne(schaltung, katalog, opt = {}) { return new Simulation(schaltung, katalog, opt); }
