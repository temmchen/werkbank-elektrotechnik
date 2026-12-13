// Ablauf vorführen: spielt die Bedienfolge eines Beispiels (bsp.ablauf: [{ t, name, aktion }]) im Lauf zeitrichtig ab
// und hebt das bediente Bauteil kurz hervor. Abbrechbar (Knopf erneut, Esc oder Änderung der Schaltung).
import { Z, an, melde, waehle, hinweis } from './zustand.js';
import { t } from './texte.js';
import { katalog } from '../bereiche/index.js';
import { zuruecksetzen, starte, bediene } from './lauf.js';

let lauf = null;          // { schritte, i, ende, rahmen }
export const fuehrtVor = () => !!lauf;
export const hatAblauf = () => !!Z.ablauf?.schritte?.length;

/// Schritte nach der Zeit ordnen; Bauteil über den Namen (bedienbare zuerst)
export function ablaufPlan(schritte, s) {
  return [...(schritte ?? [])].sort((a, b) => a.t - b.t).map((a) => {
    const b = s.bauteile.find((x) => x.name === a.name && katalog[x.typ]?.bedien) ?? s.bauteile.find((x) => x.name === a.name);
    return { ...a, bid: b?.id ?? null };
  });
}

export function vorfuehren() {
  if (lauf) { beende(true); return; }
  if (!hatAblauf()) return;
  const schritte = ablaufPlan(Z.ablauf.schritte, Z.s);
  zuruecksetzen(); starte();
  if (!Z.sim) return;
  lauf = { schritte, i: 0, ende: Math.max(Z.ablauf.dauer ?? 0, (schritte.at(-1)?.t ?? 0) + 0.5), sim: Z.sim };
  hinweis(t('vorfuehrungLaeuft'), 2500);
  melde('vorfuehrung');
  lauf.rahmen = requestAnimationFrame(tick);
}
function tick() {
  if (!lauf) return;
  const sim = Z.sim;
  if (!sim || sim !== lauf.sim) { beende(true); return; }
  while (lauf.i < lauf.schritte.length && sim.t + 1e-9 >= lauf.schritte[lauf.i].t) {
    const a = lauf.schritte[lauf.i++];
    if (a.bid) {
      bediene(a.bid, a.aktion);
      waehle([a.bid]);
      setTimeout(() => { if (Z.auswahl.size === 1 && Z.auswahl.has(a.bid)) waehle([]); }, 700);
    }
  }
  if (lauf.i >= lauf.schritte.length && sim.t >= lauf.ende) { beende(false); return; }
  lauf.rahmen = requestAnimationFrame(tick);
}
export function beende(abgebrochen = false) {
  if (!lauf) return;
  cancelAnimationFrame(lauf.rahmen); lauf = null;
  hinweis(t(abgebrochen ? 'vorfuehrungAbbruch' : 'vorfuehrungFertig'));
  melde('vorfuehrung');
}
an('schaltung', ({ neu } = {}) => { if (neu && lauf) beende(true); });
