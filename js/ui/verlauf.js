// Rückgängig und Wiederholen über Schnappschüsse der Schaltung (ohne Laufzeitzustand b.z). Kein DOM.

// Kopie der Schaltung zum Speichern: ohne b.z, ohne leere Felder
export function bereinigt(s) {
  return {
    format: 'wbe', version: 1, titel: s.titel ?? '', ...(s.beschreibung ? { beschreibung: s.beschreibung } : {}),
    bauteile: s.bauteile.map(({ z, ...b }) => JSON.parse(JSON.stringify(b))),
    draehte: (s.draehte ?? []).map((d) => ({ id: d.id, punkte: d.punkte.map((p) => [p[0], p[1]]) })),
  };
}
export const text = (s) => JSON.stringify(bereinigt(s));

export class Verlauf {
  constructor(max = 200) { this.max = max; this.zurueckStapel = []; this.vorStapel = []; }
  // Stand VOR einer Änderung merken
  merke(s) {
    const t = text(s);
    if (this.zurueckStapel[this.zurueckStapel.length - 1] === t) return;
    this.zurueckStapel.push(t); if (this.zurueckStapel.length > this.max) this.zurueckStapel.shift();
    this.vorStapel.length = 0;
  }
  get kannZurueck() { return this.zurueckStapel.length > 0; }
  get kannVor() { return this.vorStapel.length > 0; }
  // liefert die wiederhergestellte Schaltung oder null
  zurueck(aktuell) {
    if (!this.zurueckStapel.length) return null;
    this.vorStapel.push(text(aktuell));
    return JSON.parse(this.zurueckStapel.pop());
  }
  vor(aktuell) {
    if (!this.vorStapel.length) return null;
    this.zurueckStapel.push(text(aktuell));
    return JSON.parse(this.vorStapel.pop());
  }
  leeren() { this.zurueckStapel.length = 0; this.vorStapel.length = 0; }
}
