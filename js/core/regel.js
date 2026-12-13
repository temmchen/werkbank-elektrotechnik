// Signalfluss (Regelungstechnik): Blöcke mit festen Zeitschritten. Kein DOM.
// def.signal = { ein:[pin…], aus:[pin…], direkt: bool, init?(p) → z,
//                y(e, z, p, t, dt) → [Wert je Ausgang]     (bei direkt:false ist e = null: Ausgang nur aus dem Zustand)
//                nach?(e, z, p, dt, t)                      (Zustand fortschreiben, e = Eingangswerte als Array) }
export class Regelwerk {
  constructor(s, katalog, verb, { dt = 1e-3, puffer = 6000 } = {}) {
    this.dt = dt; this.t = 0; this.teile = []; this.wert = new Map(); this.schleife = false; this.N = puffer;
    this.tb = new Float64Array(puffer); this.kopf = 0; this.zahl = 0;
    for (const b of s.bauteile) {
      const d = katalog[b.typ]?.signal; if (!d) continue;
      b.p ??= {}; for (const pd of katalog[b.typ].param ?? []) if (b.p[pd.id] === undefined) b.p[pd.id] = pd.std;
      const g = (pin) => verb.gruppe.get(b.id + '.' + pin);
      this.teile.push({ b, d, ein: d.ein.map(g), aus: d.aus.map(g), z: d.init ? d.init(b.p) : {}, y: d.aus.map(() => 0), buf: d.aus.map(() => new Float32Array(puffer)) });
    }
    const quelle = new Map(); for (const t of this.teile) for (const n of t.aus) quelle.set(n, t);
    // Reihenfolge der direkten Blöcke (topologisch); Rest einer algebraischen Schleife hinten anhängen
    const direkt = this.teile.filter((t) => t.d.direkt !== false), fertig = new Set(), folge = [];
    let fort = true;
    while (fort) {
      fort = false;
      for (const t of direkt) {
        if (fertig.has(t)) continue;
        if (t.ein.every((n) => { const q = quelle.get(n); return !q || q.d.direkt === false || fertig.has(q); })) { fertig.add(t); folge.push(t); fort = true; }
      }
    }
    for (const t of direkt) if (!fertig.has(t)) { folge.push(t); this.schleife = true; }
    this.traege = this.teile.filter((t) => t.d.direkt === false); this.folge = folge;
  }
  get aktiv() { return this.teile.length > 0; }
  schritt() {
    const { dt } = this, t = this.t;
    const lies = (teil) => teil.ein.map((n) => this.wert.get(n) ?? 0);
    const setze = (teil, y) => { teil.y = y; teil.aus.forEach((n, k) => this.wert.set(n, y[k] ?? 0)); };
    for (const teil of this.traege) setze(teil, teil.d.y(null, teil.z, teil.b.p, t, dt, teil.b));
    for (const teil of this.folge) setze(teil, teil.d.y(lies(teil), teil.z, teil.b.p, t, dt, teil.b));
    for (const teil of this.teile) { teil.e = lies(teil); teil.d.nach?.(teil.e, teil.z, teil.b.p, dt, t); teil.buf.forEach((b, k) => { b[this.kopf] = teil.y[k] ?? 0; }); }
    this.tb[this.kopf] = t; this.kopf = (this.kopf + 1) % this.N; this.zahl = Math.min(this.zahl + 1, this.N);
    this.t = t + dt;
  }
  // Verlauf eines Ausgangs: { t:[], y:[] } der letzten Punkte ab Zeit t0
  verlauf(bid, k = 0, t0 = -Infinity) {
    const teil = this.teile.find((x) => x.b.id === bid), T = [], Y = []; if (!teil) return { t: T, y: Y };
    for (let i = this.zahl; i > 0; i--) { const j = (this.kopf - i + this.N) % this.N; if (this.tb[j] >= t0) { T.push(this.tb[j]); Y.push(teil.buf[k][j]); } }
    return { t: T, y: Y };
  }
  ausgang(bid, k = 0) { return this.teile.find((x) => x.b.id === bid)?.y[k] ?? 0; }
  eingang(bid, k = 0) { return this.teile.find((x) => x.b.id === bid)?.e?.[k] ?? 0; }
}
