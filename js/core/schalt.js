// Schaltwerk: Spulen, Zeitrelais, Stromstoßschalter, Schutzgeräte und ihre Kontakte. Kein DOM.
// Geber (def.schalt.art): 'spule' | 'zeit' (def.schalt.typ 'an'|'ab', Zeit b.p.T) | 'stromstoss' | 'schutz' |
// 'wisch' (Wischrelais: b.p.art 'ein' = Kontakte schalten beim Erregen für T um, 'aus' = beim Abschalten für T) |
// 'motor' (Hochlauf eines Motors, nur mit b.p.TA > 0: b.z.an = hochgelaufen, b.z.zweiph = Zweiphasenlauf unter Last).
// Kontakte (def.schalt.art === 'kontakt') gehören zum Geber mit gleichem Namen (b.name); das Schaltwerk setzt
// b.z.betaetigt. Geber-Zustand: b.z.an (angezogen bzw. ausgelöst), b.z.erregt (Spule unter Spannung).
const TAU = 0.02;

export class Schaltwerk {
  constructor(s, katalog) {
    this.geber = []; this.kontakte = []; this.plan = [];            // plan: [{t, b, an}]
    for (const b of s.bauteile) {
      const sch = katalog[b.typ]?.schalt; if (!sch) continue;
      b.z ??= {};
      if (sch.art === 'kontakt') this.kontakte.push(b);
      else { this.geber.push({ b, sch, huell: 0, seit: null }); b.z.an ??= false; b.z.erregt = false; }
    }
    this.folge();
  }
  get aktiv() { return this.geber.length > 0; }
  folge() {
    let neu = false;
    for (const k of this.kontakte) {
      const g = this.geber.find((x) => x.b.name === k.name), soll = !!g?.b.z.an;
      if (k.z.betaetigt !== soll) { k.z.betaetigt = soll; neu = true; }
    }
    return neu;
  }
  naechstes() { return this.plan.length ? Math.min(...this.plan.map((p) => p.t)) : Infinity; }
  // Fällige geplante Wechsel ausführen. true = Kontakte haben sich geändert.
  faellig(t) {
    let neu = false;
    this.plan = this.plan.filter((p) => { if (p.t > t + 1e-12) return true; const f = p.feld ?? 'an'; if (p.g.b.z[f] !== p.an) { p.g.b.z[f] = p.an; neu = true; } return false; });
    return neu ? this.folge() || true : false;
  }
  setze(g, an, t) { this.plan = this.plan.filter((p) => p.g !== g); if (g.b.z.an !== an || t > 0) this.plan.push({ g, an, t }); }
  // Zustandsfeld b.z[feld] zum Zeitpunkt tz auf wert bringen; ist es schon so, entfällt ein offener Wechsel
  plane(g, feld, wert, tz) {
    const offen = this.plan.find((p) => p.g === g && (p.feld ?? 'an') === feld);
    if (!!g.b.z[feld] === wert) { if (offen) this.plan = this.plan.filter((p) => p !== offen); return; }
    if (offen && offen.an === wert) return;
    this.plan = this.plan.filter((p) => p !== offen); this.plan.push({ g, an: wert, t: tz, feld });
  }
  // Motor mit Hochlauf (Ersatzmodell ohne Mechanik): Ein stehender Motor zieht den Anlaufstrom (Strangimpedanz / k).
  // Mit Strom in allen Strängen (Drehfeld) ist er nach TA hochgelaufen; ohne Strom läuft er in TA aus.
  // Fehlt eine Phase, läuft ein stehender Motor nicht an (kein Anzugsmoment); ein laufender läuft weiter, unter Last
  // (b.p.last) mit halber Strangimpedanz: gleiche Leistung aus zwei Leitern → Leiterstrom √3 · I_n.
  motor(g, wert, t, modus, dt) {
    const b = g.b, TA = +b.p.TA || 0; if (!(TA > 0)) return;
    const st = g.sch.straenge ?? [''], Zn = Math.hypot(b.p.R ?? 1, 2 * Math.PI * 50 * (b.p.L ?? 0)) || 1, grenze = 0.02 * 230 / Zn;
    g.hs ??= st.map(() => 0);
    const n = st.filter((s, j) => {
      let i = Math.abs(wert(s ? b.id + '.' + s : b.id)?.i ?? 0);
      if (modus === 'zeit') { g.hs[j] = Math.max(i, g.hs[j] * Math.exp(-dt / TAU)); i = g.hs[j] / Math.SQRT2; }
      return i > grenze;
    }).length;
    const drei = n === st.length, an = n === 0 ? false : drei ? true : !!b.z.an;
    this.plane(g, 'an', an, t + TA);
    this.plane(g, 'zweiph', n > 0 && !drei && an && !!b.p.last, t + (g.sch.tLast ?? 0.2));
  }
  // Nach jeder Lösung: wert(bid) → {u,i} (Augenblickswerte im Zeitverlauf, sonst Gleich- bzw. Effektivwerte).
  // modus 'zeit' | 'gleich' | 'wechsel'. dt nur im Zeitverlauf.
  nach(wert, t, modus, dt = 0) {
    for (const g of this.geber) {
      const b = g.b, sch = g.sch; let w = wert(b.id) ?? { u: 0, i: 0 };
      if (sch.art === 'motor') { this.motor(g, wert, t, modus, dt); continue; }
      if (sch.art === 'schutz') {
        // mehrpolige Schutzgeräte: größter Strom aller Pole (schalt.pole = ['', 'p2', 'p3'] → Grundelemente bid, bid.p2, bid.p3)
        if (sch.pole) w = { u: w.u, i: Math.max(...sch.pole.map((p) => Math.abs(wert(p ? b.id + '.' + p : b.id)?.i ?? 0))) };
        const zu = Math.abs(w.i) > (b.p.In ?? 1) * (sch.faktor ?? 1.2), ie = modus === 'zeit' ? Math.abs(w.i) : Math.abs(w.i);
        if (modus === 'zeit') { g.huell = Math.max(ie, g.huell * Math.exp(-dt / TAU)); }
        const ueber = modus === 'zeit' ? g.huell > (b.p.In ?? 1) * (sch.faktor ?? 1.2) * (b.p.ac === false ? 1 : Math.SQRT2) : zu;
        if (ueber && !b.z.an) { if (g.seit == null) { g.seit = t; this.setze(g, true, t + (b.p.T ?? sch.T ?? 0.2)); } }
        else if (!ueber && !b.z.an) { g.seit = null; this.plan = this.plan.filter((p) => p.g !== g); }
        continue;
      }
      let eff = Math.abs(w.u);
      if (modus === 'zeit') { g.huell = Math.max(eff, g.huell * Math.exp(-dt / TAU)); eff = g.huell / (b.p.ac ? Math.SQRT2 : 1); }
      const Un = b.p.Un ?? 24, erregt = b.z.erregt ? eff > (sch.uAb ?? 0.4) * Un : eff > (sch.uAn ?? 0.75) * Un;
      if (erregt === b.z.erregt) continue;
      b.z.erregt = erregt;
      const tAn = sch.tAn ?? 0.01, tAb = sch.tAb ?? 0.01;
      if (sch.art === 'spule') this.setze(g, erregt, t + (erregt ? tAn : tAb));
      else if (sch.art === 'zeit') {
        const T = b.p.T ?? 1;
        if (sch.typ === 'an' || b.p.typ === 'an') this.setze(g, erregt, t + (erregt ? T : tAb));
        else this.setze(g, erregt, t + (erregt ? tAn : T));
      } else if (sch.art === 'stromstoss' && erregt) this.setze(g, !b.z.an, t + tAn);
      else if (sch.art === 'wisch') {
        // Einschaltwischer: beim Erregen für T umschalten; Ausschaltwischer: beim Abschalten für T umschalten
        const aus = (b.p.art ?? sch.typ) === 'aus', T = b.p.T ?? 1, t0 = t + (erregt ? tAn : tAb);
        this.plan = this.plan.filter((p) => p.g !== g);
        if (erregt !== aus) this.plan.push({ g, an: true, t: t0 }, { g, an: false, t: t0 + T });
        else this.plan.push({ g, an: false, t: t0 });
      }
    }
  }
  ruecksetzen(name) { for (const g of this.geber) if (g.sch.art === 'schutz' && (!name || g.b.name === name)) { g.b.z.an = false; g.seit = null; g.huell = 0; } return this.folge(); }
}

// Schreiber für Stufensignale (Taktplan, Zeitablaufdiagramm): hält nur Wechsel fest.
export class Schreiber {
  constructor() { this.spur = new Map(); }
  notiere(id, name, t, wert) {
    let s = this.spur.get(id); if (!s) { s = { id, name, punkte: [] }; this.spur.set(id, s); }
    const l = s.punkte[s.punkte.length - 1];
    if (!l || l[1] !== wert) s.punkte.push([t, wert]);
  }
  spuren() { return [...this.spur.values()]; }
  leeren() { this.spur.clear(); }
}
