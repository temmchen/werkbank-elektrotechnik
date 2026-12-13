// Digitalteil: ereignisgesteuert mit einer Einheitsverzögerung je Durchlauf. Kein DOM.
// def.digital = { ein:[pin…], aus:[pin…], init?(b) → Zustand, schritt(e, z, b, t) → {pin: 0|1} }
// e: {pin: 0|1} (offene Eingänge = 0). z ist frei veränderbar (z. B. Taktflanke merken).
export class Digitalwerk {
  constructor(s, katalog, verb) {
    this.teile = []; this.netz = new Map(); this.schwingt = false; this.konflikt = [];
    const treiber = new Map();
    for (const b of s.bauteile) {
      const d = katalog[b.typ]?.digital; if (!d) continue;
      b.z ??= {};
      const g = (pin) => verb.gruppe.get(b.id + '.' + pin);
      const teil = { b, d, ein: d.ein.map((p) => [p, g(p)]), aus: d.aus.map((p) => [p, g(p)]), z: d.init ? d.init(b) : {}, a: {} };
      for (const [p, n] of teil.aus) { if (treiber.has(n)) this.konflikt.push(b.name ?? b.id); treiber.set(n, teil); this.netz.set(n, 0); teil.a[p] = 0; }
      for (const [, n] of teil.ein) if (!this.netz.has(n)) this.netz.set(n, 0);
      this.teile.push(teil);
    }
  }
  get aktiv() { return this.teile.length > 0; }
  weiter(t) {
    this.schwingt = false;
    for (let it = 0; it < 400; it++) {
      const neu = [];
      for (const teil of this.teile) {
        const e = {}; for (const [p, n] of teil.ein) e[p] = this.netz.get(n) ? 1 : 0;
        teil.e = e;
        const a = teil.d.schritt(e, teil.z, teil.b, t) ?? {};
        // gleichzeitig schalten; schwingt eine symmetrische Rückkopplung (RS aus zwei NOR beim Einschalten), der Reihe nach
        for (const [p, n] of teil.aus) { const v = a[p] ? 1 : 0; teil.a[p] = v; if (this.netz.get(n) !== v) { neu.push([n, v]); if (it > 60) this.netz.set(n, v); } }
      }
      if (!neu.length) return;
      for (const [n, v] of neu) this.netz.set(n, v);
    }
    this.schwingt = true;
  }
  pegel(bid, pin) { const t = this.teile.find((x) => x.b.id === bid); if (!t) return 0; return pin in t.a ? t.a[pin] : (t.e?.[pin] ?? 0); }
  zustand(bid) { return this.teile.find((x) => x.b.id === bid)?.z; }
}
