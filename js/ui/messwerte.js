// Messwerte für Tabelle, Zeiger und Dreiecke aus der Simulation. Kein DOM.
// Quellen erscheinen im Erzeugerpfeilsystem: Strom und Leistung mit umgekehrtem Vorzeichen (abgegeben = positiv).

const neg = (z) => ({ re: -z.re, im: -z.im });
const bet = (z) => Math.hypot(z.re, z.im);
const winkel = (z) => (Math.atan2(z.im, z.re) * 180) / Math.PI;
export const normWinkel = (w) => ((((w + 180) % 360) + 360) % 360) - 180;

export const zeigtWerte = (def) => !!def && !!def.netz && !def.masse && !def.deko;

// Zeile der Messwerttabelle: {U, I, P, Q?, S?, phi?, cos?, art:'eff'|'augen'|'gleich'}
export function zeile(sim, b, def) {
  if (!sim || !zeigtWerte(def)) return null;
  const vz = def.quelle ? -1 : 1;
  if (sim.modus === 'wechsel') {
    const w = sim.wert(b.id); if (!w) return null;
    const phi = w.phi;                     // Simulation liefert φ bei Quellen schon im Erzeugerpfeilsystem
    const ohne = w.u < 1e-12 || w.i < 1e-12;
    return { U: w.u, I: w.i, P: vz * w.p, Q: vz * w.q, S: w.s, phi: ohne ? null : phi, cos: ohne ? null : Math.cos((phi * Math.PI) / 180), art: 'eff' };
  }
  if (sim.modus === 'zeit' && sim.f) {
    const k = sim.kennwerte(b.id); if (!k) return null;
    return { U: k.U, I: k.I, P: vz * k.P, art: 'eff' };
  }
  const w = sim.wert(b.id); if (!w || w.u === undefined) return null;
  return { U: w.u, I: vz * w.i, P: vz * (w.p ?? w.u * w.i), art: sim.modus === 'zeit' ? 'augen' : 'gleich' };
}

// Zeiger eines Bauteils (Effektivwert-Zeiger, Strom bei Quellen umgekehrt) → {u, i} oder null
export function zeigerVon(sim, b, def) {
  const z = sim?.zeiger(b.id); if (!z) return null;
  return { u: z.u, i: def?.quelle ? neg(z.i) : z.i };
}
export const polar = (z) => ({ betrag: bet(z), winkel: winkel(z) });

// Leistungsdreieck: eines Bauteils oder der Gesamtschaltung (Summe der abgegebenen Leistung aller Quellen)
export function leistung(sim, s, katalog, bid = null) {
  if (!sim || sim.modus !== 'wechsel') return null;
  let P = 0, Q = 0, gefunden = false;
  for (const b of s.bauteile) {
    const def = katalog[b.typ];
    if (bid ? b.id !== bid : !def?.quelle) continue;
    const z = zeile(sim, b, def); if (!z) continue;
    P += z.P; Q += z.Q; gefunden = true;
  }
  if (!gefunden) return null;
  return { P, Q, S: Math.hypot(P, Q), phi: (Math.atan2(Q, P) * 180) / Math.PI };
}

// Größe für Oszilloskop: Verlauf mit Vorzeichen nach Erzeugerpfeil bei Quellen
export function verlaufVon(sim, b, def, groesse, n = 600) {
  const v = sim.verlauf(b.id, groesse, n);
  if (def?.quelle && groesse !== 'u') return { t: v.t, y: v.y.map((y) => -y) };
  return v;
}
export const einheitVon = (g) => (g === 'u' ? 'V' : g === 'i' ? 'A' : 'W');
