// Ablauf der Simulation im Browser: Aufbau, Bildschleife, Zeitmaßstab, Bedienen, Meldungen.
import { Simulation } from '../core/simulation.js';
import { katalog } from '../bereiche/index.js';
import { Z, an, melde } from './zustand.js';
import { offenePins } from './geometrie.js';
import { aktuelleSprache } from './texte.js';
import { vorgabeKanaele } from './aktionen.js';

export const TEMPI = [0.1, 0.25, 0.5, 1, 2, 5, 10];
const amp = new Map();            // abklingender Höchstwert |i| je Bauteil (für die Einfärbung)
let letzt = null, rahmen = null;

// Zeitmaßstab: simulierte Sekunden je Echtzeitsekunde (Fenster in etwa 3 s); Schütz-, Digital- und Gleichstrom in Echtzeit
export function massstab(sim) {
  if (!sim) return 1;
  if (sim.schaltwerk?.aktiv || sim.digital?.aktiv || sim.modus === 'gleich') return 1;
  return sim.fenster / 3;
}
export const istEchtzeit = (sim) => massstab(sim) === 1;

export function baue() {
  for (const b of Z.s.bauteile) { b.z ??= {}; delete b.z.an; delete b.z.erregt; }
  const modus = Z.einst.modus !== 'auto' ? Z.einst.modus : Z.simOpt.modus ?? 'auto';
  try { Z.sim = new Simulation(Z.s, katalog, { ...Z.simOpt, modus }); }
  catch (e) { console.warn(e); Z.sim = null; Z.meldungLauf = [{ art: 'unbekannt', text: e.message }]; }
  amp.clear();
  melde('lauf'); melde('bild');
}
export function starte() {
  if (!Z.sim) baue();
  if (!Z.sim) return;
  if (!Z.oszi.length || !Z.zeigerWahl.length) vorgabeKanaele();
  Z.laeuft = true; letzt = null;
  cancelAnimationFrame(rahmen); rahmen = requestAnimationFrame(bild);
  melde('lauf');
}
export function halte() { Z.laeuft = false; cancelAnimationFrame(rahmen); melde('lauf'); }
export function umschalten() { if (Z.laeuft) halte(); else starte(); }
export function schritt() {
  if (!Z.sim) baue(); if (!Z.sim) return;
  halte();
  rechne(Math.max(Z.sim.dt, Z.sim.fenster / 100));
  melde('bild');
}
export function zuruecksetzen() {
  const lief = Z.laeuft; halte();
  for (const b of Z.s.bauteile) b.z = {};
  Z.sim = null; amp.clear();
  if (lief) starte(); else { melde('lauf'); melde('bild'); }
}
export function stoppe() { halte(); Z.sim = null; for (const b of Z.s.bauteile) b.z = {}; amp.clear(); melde('lauf'); melde('bild'); }

// Rechnen mit Zeitbudget: bleibt die Rechnung hinter der Echtzeit, läuft die Simulation langsamer statt zu ruckeln.
// Die Stücke werden nach der gemessenen Rechenzeit je Zeitschritt bemessen, damit kein einzelner Aufruf von
// sim.weiter die Seite blockiert (wichtig bei kleinem dt oder langsamen Geräten).
const BUDGET = 12, STUECK_MS = 4;
let msJeSchritt = 0.02;
function rechne(dT) {
  const sim = Z.sim, t0 = performance.now(), dt = sim.dt > 0 ? sim.dt : dT;
  let rest = dT;
  while (rest > 1e-15) {
    const vergangen = performance.now() - t0; if (vergangen >= BUDGET) break;
    const schritte = Math.max(1, Math.floor(Math.min(STUECK_MS, BUDGET - vergangen) / msJeSchritt));
    const d = Math.min(rest, dt * schritte), a = performance.now();
    sim.weiter(d); rest -= d;
    const n = Math.max(1, d / dt), je = (performance.now() - a) / n;
    if (Number.isFinite(je)) msJeSchritt = Math.min(50, Math.max(1e-4, 0.7 * msJeSchritt + 0.3 * je));
  }
  merkeStrom();
}
// Je Bild höchstens 0,1 s Echtzeit nachholen (Hintergrund-Tab, langsames Gerät): die Simulation hinkt dann nach,
// statt nach einer Pause einen großen Zeitsprung in einem Stück zu rechnen.
function bild(ts) {
  if (!Z.laeuft || !Z.sim) return;
  const dt = letzt == null ? 1 / 60 : Math.min(0.1, Math.max(0, (ts - letzt) / 1000)); letzt = ts;
  try { rechne(Math.min(dt * massstab(Z.sim) * Z.einst.tempo, Z.sim.fenster / 2)); }
  catch (e) { console.warn(e); Z.meldungLauf = [{ art: 'unbekannt', text: e.message }]; halte(); }
  melde('bild');
  if (Z.laeuft) rahmen = requestAnimationFrame(bild);
}
// Sichtbarkeit: nach Rückkehr in den Tab nicht die verpasste Zeit nachrechnen
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { letzt = null; });

function merkeStrom() {
  const sim = Z.sim; if (!sim) return;
  for (const b of Z.s.bauteile) {
    const w = sim.wert(b.id); const i = w && typeof w.i === 'number' ? Math.abs(w.i) : 0;
    amp.set(b.id, Math.max(i, (amp.get(b.id) ?? 0) * 0.9));
  }
}
// Bauteile, die Strom führen, angezogen sind oder einen Ausgang auf 1 haben
export function aktiveBauteile() {
  const r = new Set(), sim = Z.sim; if (!sim) return r;
  let max = 0; for (const v of amp.values()) max = Math.max(max, v);
  const grenze = Math.max(1e-6, max * 1e-3);
  for (const b of Z.s.bauteile) {
    if ((amp.get(b.id) ?? 0) > grenze || b.z?.an) { r.add(b.id); continue; }
    const w = sim.wert(b.id); if (w?.pegel && Object.values(w.pegel).some(Boolean)) r.add(b.id);
  }
  return r;
}

// Bedienen im Lauf (Taster: druck/los, Schalter: klick)
export function bediene(bid, aktion) {
  if (!Z.sim) { if (!Z.laeuft) starte(); }
  if (!Z.sim) return false;
  const ok = Z.sim.bedienen(bid, aktion);
  melde('bild');
  return ok;
}

// Meldungen der Rechnung plus offene Anschlüsse aus der Zeichnung
export function meldungen() {
  const m = [...(Z.sim?.meldungen ?? []), ...Z.meldungLauf];
  const offen = offenePins(Z.s, katalog);
  if (offen.length) {
    // Bauteile ohne Namen (z. B. Masse) erscheinen mit ihrer Bezeichnung statt als „.a“
    const sp = aktuelleSprache(), bez = (d) => (typeof d?.name === 'object' ? d.name[sp] ?? d.name.de : d?.name);
    const namen = [...new Set(offen.map((k) => { const [bid, pin] = k.split('.'); const b = Z.s.bauteile.find((x) => x.id === bid); return b?.name ? b.name + '.' + pin : (bez(katalog[b?.typ]) ?? b?.typ ?? bid); }))];
    m.push({ art: 'offenPins', wer: namen });
  }
  return m;
}

an('schaltung', ({ neuBauen } = {}) => {
  Z.meldungLauf = [];
  if (!Z.sim) { melde('bild'); return; }
  if (neuBauen) { baue(); if (Z.laeuft) { letzt = null; } }
  else melde('bild');
});
