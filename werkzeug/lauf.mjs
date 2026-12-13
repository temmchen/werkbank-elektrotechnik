// Beispiel ohne Oberfläche rechnen:  node werkzeug/lauf.mjs <bereich> [beispiel-id] [--t Sekunden]
import { bereiche, katalog } from '../js/bereiche/index.js';
import { Simulation } from '../js/core/simulation.js';
import { fmt } from '../js/core/einheit.js';
const [, , bid, ...rest] = process.argv; const ti = rest.indexOf('--t'); const T = ti >= 0 ? +rest[ti + 1] : null; const eid = rest[0]?.startsWith('--') ? null : rest[0];
const ber = bereiche.find((b) => b.id === bid); if (!ber) { console.log('Bereiche:', bereiche.map((b) => b.id).join(' ')); process.exit(1); }
for (const bsp of ber.beispiele) {
  if (eid && bsp.id !== eid) continue;
  const s = structuredClone(bsp.schaltung), sim = new Simulation(s, katalog, bsp.sim ?? {});
  for (const a of bsp.ablauf ?? []) { sim.weiter(Math.max(0, a.t - sim.t)); sim.bedienen((s.bauteile.find((b) => b.name === a.name && katalog[b.typ]?.bedien) ?? s.bauteile.find((b) => b.name === a.name))?.id, a.aktion); }
  sim.weiter(Math.max(0, (T ?? bsp.dauer ?? sim.fenster) - sim.t));
  console.log(`\n== ${bsp.id} · ${bsp.titel?.de} · Modus ${sim.modus} · t = ${fmt(sim.t, 's')} · Meldungen: ${JSON.stringify(sim.meldungen)}`);
  for (const b of s.bauteile) {
    const w = sim.wert(b.id); if (!w) continue;
    if (w.pegel) { console.log(`  ${b.name}: ${JSON.stringify(w.pegel)}`); continue; }
    if ('y' in w) { console.log(`  ${b.name}: y = ${w.y.toPrecision(5)}`); continue; }
    const k = sim.modus === 'zeit' ? sim.kennwerte(b.id) : null;
    console.log(`  ${b.name}: u = ${fmt(w.u, 'V', 4)}  i = ${fmt(w.i, 'A', 4)}  p = ${fmt(w.p, 'W', 4)}` + (w.phi !== undefined ? `  φ = ${fmt(w.phi, '°', 4)}  Q = ${fmt(w.q, 'var', 4)}` : '') + (k ? `  | eff U ${fmt(k.U, 'V', 4)} I ${fmt(k.I, 'A', 4)} P ${fmt(k.P, 'W', 4)} Mittel U ${fmt(k.Um, 'V', 4)}` : '') + (b.z && Object.keys(b.z).length ? '  z=' + JSON.stringify(b.z) : ''));
  }
}
