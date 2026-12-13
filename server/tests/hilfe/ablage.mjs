// Nachgebildete Ablage für die Tests: verhält sich wie der Speicher eines Durable Objects (get/put/delete/list),
// liegt aber nur im Arbeitsspeicher. Werte werden wie dort kopiert (structuredClone), nie geteilt.
export class TestAblage {
  constructor() { this.daten = new Map(); }
  async get(k) { return this.daten.has(k) ? structuredClone(this.daten.get(k)) : undefined; }
  async put(k, v) { this.daten.set(k, structuredClone(v)); }
  async delete(k) {
    if (Array.isArray(k)) { let n = 0; for (const x of k) if (this.daten.delete(x)) n++; return n; }
    return this.daten.delete(k);
  }
  async list({ prefix = '' } = {}) {
    const aus = new Map();
    for (const k of [...this.daten.keys()].sort()) if (k.startsWith(prefix)) aus.set(k, structuredClone(this.daten.get(k)));
    return aus;
  }
  /** Alle gespeicherten Texte (für die Prüfung, dass keine IP o. Ä. gespeichert wird). */
  alsText() { return JSON.stringify([...this.daten]); }
}
