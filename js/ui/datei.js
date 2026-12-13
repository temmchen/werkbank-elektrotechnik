// Datei: neu, öffnen, speichern (.wbe), Beispiele laden.
import { bereiche, katalog } from '../bereiche/index.js';
import { leer, pruefeFormat } from '../core/schaltung.js';
import { Z, ersetze, hinweis, melde, speichereAuto, setzeEinst } from './zustand.js';
import { bereinigt } from './verlauf.js';
import { t, nam } from './texte.js';
import { kanaeleAusNamen, vorgabeKanaele } from './aktionen.js';
import { stoppe, starte } from './lauf.js';
import { einpassen } from './flaeche.js';

export const darfVerwerfen = () => !Z.geaendert || !Z.s.bauteile.length || confirm(t('verwerfen'));

function uebernimm(s, { oszi = [], zeiger = [], sim = {}, geaendert = false } = {}) {
  stoppe();
  ersetze(s, { geaendert });
  Z.simOpt = { ...sim }; Z.oszi = kanaeleAusNamen(oszi); Z.zeigerWahl = kanaeleAusNamen(zeiger);
  Z.bezug = null; Z.dreieck = null;
  const fremd = Z.s.bauteile.filter((b) => !katalog[b.typ]).map((b) => b.typ);
  if (fremd.length) hinweis(t('unbekannterTyp', [...new Set(fremd)].join(', ')), 5000);
  speichereAuto(); melde('kanaele');
  requestAnimationFrame(einpassen);
}

export function neu() { if (!darfVerwerfen()) return; uebernimm(leer(t('unbenannt'))); Z.oszi = []; Z.zeigerWahl = []; melde('kanaele'); }

export function oeffnen() {
  if (!darfVerwerfen()) return;
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.wbe,.json,application/json';
  inp.addEventListener('change', async () => {
    const f = inp.files?.[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      const s = pruefeFormat(d.schaltung ?? d);
      uebernimm(s, { oszi: d.oszi ?? [], zeiger: d.zeiger ?? [], sim: d.sim ?? {} });
      hinweis(t('geoeffnet', f.name));
    } catch { hinweis(t('dateiFehler'), 4000); }
  });
  inp.click();
}

const dateiname = () => (String(Z.s.titel || t('unbenannt')).replace(/[\\/:*?"<>|]+/g, '_').trim() || 'schaltung');
export function laden(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
export function speichern() {
  const nameVon = (bid) => Z.s.bauteile.find((b) => b.id === bid)?.name;
  const daten = { ...bereinigt(Z.s),
    oszi: Z.oszi.map((k) => ({ name: nameVon(k.bid), groesse: k.groesse })).filter((k) => k.name),
    zeiger: Z.zeigerWahl.map((k) => ({ name: nameVon(k.bid), groesse: k.groesse })).filter((k) => k.name),
    sim: Z.simOpt };
  laden(new Blob([JSON.stringify(daten, null, 1)], { type: 'application/json' }), dateiname() + '.wbe');
  Z.geaendert = false; hinweis(t('gespeichert'));
}
export { dateiname };

export function findeBeispiel(berId, id) { const ber = bereiche.find((b) => b.id === berId); return ber?.beispiele.find((x) => x.id === id) ?? null; }
export function ladeBeispiel(berId, id, { fragen = true, lauf = true } = {}) {
  const bsp = findeBeispiel(berId, id);
  if (!bsp) { hinweis(t('beispielFehlt', berId + '/' + id), 4000); return false; }
  if (fragen && !darfVerwerfen()) return false;
  const s = structuredClone(bsp.schaltung); s.titel ||= nam(bsp.titel);
  uebernimm(s, { oszi: bsp.oszi ?? [], zeiger: bsp.zeiger ?? [], sim: bsp.sim ?? {} });
  if (bsp.steckbrief) melde('steckbrief', bsp.steckbrief);      // Themen-Steckbrief des Beispiels im Reiter Steckbrief
  if (!Z.oszi.length || !Z.zeigerWahl.length) vorgabeKanaele();
  if (lauf) { starte(); passeAnsichtenAn(); }
  return true;
}
// Untere Ansichten passend zur Schaltung: Signalblöcke → Sprungantwort, Stufensignale → Taktplan,
// analog → Oszilloskop, Wechselstrom → Zeiger (höchstens drei)
export function passeAnsichtenAn() {
  const sim = Z.sim; if (!sim) return;
  const a = [];
  const stufen = Z.s.bauteile.some((b) => katalog[b.typ]?.takt) && (sim.schaltwerk?.aktiv || sim.digital?.aktiv || !sim.analog);
  if (sim.regel?.aktiv) a.push('sprung');
  if (stufen) a.push('takt');
  if (sim.analog && !(stufen && !sim.f && sim.modus !== 'zeit')) a.push('oszi');
  if (sim.modus === 'wechsel') a.push('zeiger');
  if (!a.length) a.push('oszi');
  setzeEinst({ ansichten: ['oszi', 'zeiger', 'takt', 'sprung'].filter((x) => a.includes(x)).slice(0, 3), unten: true });
}
export function ladeSchaltung(s, opt = {}, { lauf = true } = {}) {
  uebernimm(structuredClone(s), opt);
  if (!Z.oszi.length || !Z.zeigerWahl.length) vorgabeKanaele();
  if (lauf) { starte(); passeAnsichtenAn(); }
}
