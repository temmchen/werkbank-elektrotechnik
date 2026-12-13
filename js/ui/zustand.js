// Gemeinsamer Zustand der Oberfläche, Ereignisse, Änderungen mit Rückgängig und Autospeichern.
import { leer, pruefeFormat } from '../core/schaltung.js';
import { Verlauf, bereinigt } from './verlauf.js';

const AUTO = 'werkbank.autosave', EINST = 'werkbank.einst';

export const Z = {
  s: leer(),
  auswahl: new Set(),             // Bauteil- und Draht-ids
  verlauf: new Verlauf(),
  einst: { sprache: 'de', thema: 'auto', beamer: false, potential: false, modus: 'auto', tempo: 1, unten: true,
    ansichten: ['oszi', 'zeiger'], untenHoehe: 320, rechts: true, links: true },
  sim: null, laeuft: false, simOpt: {}, meldungLauf: [],
  oszi: [],                       // [{bid, groesse}]
  zeigerWahl: [],                 // [{bid, groesse}]
  bezug: null, drehend: false, dreieck: null,
  geaendert: false, werkzeug: 'auswahl', platzieren: null, ablage: null, reiter: 'eigenschaften',
};

// ------------------------------------------------------------ Ereignisse
const hoerer = new Map();
export function an(name, fn) { if (!hoerer.has(name)) hoerer.set(name, []); hoerer.get(name).push(fn); }
export function melde(name, ...a) { for (const fn of hoerer.get(name) ?? []) { try { fn(...a); } catch (e) { console.error(e); } } }

// ------------------------------------------------------------ Änderungen
// fn(s) ändert die Schaltung. neuBauen=false: nur Parameter, die die laufende Simulation selbst übernimmt.
export function aendere(fn, { merken = true, neuBauen = true } = {}) {
  if (merken) Z.verlauf.merke(Z.s);
  fn(Z.s);
  Z.geaendert = true;
  speichereAuto();
  melde('schaltung', { neuBauen });
}
export function ersetze(s, { geaendert = false, verlaufLeeren = true } = {}) {
  Z.s = pruefeFormat(s); Z.auswahl.clear();
  if (verlaufLeeren) Z.verlauf.leeren();
  Z.geaendert = geaendert;
  speichereAuto();
  melde('schaltung', { neuBauen: true, neu: true });
  melde('auswahl');
}
export function rueckgaengig() { const s = Z.verlauf.zurueck(Z.s); if (s) wiederher(s); }
export function wiederholen() { const s = Z.verlauf.vor(Z.s); if (s) wiederher(s); }
function wiederher(s) {
  Z.s = pruefeFormat(s);
  for (const id of [...Z.auswahl]) if (!Z.s.bauteile.some((b) => b.id === id) && !Z.s.draehte.some((d) => d.id === id)) Z.auswahl.delete(id);
  Z.geaendert = true; speichereAuto();
  melde('schaltung', { neuBauen: true }); melde('auswahl');
}

export function waehle(ids, dazu = false) {
  if (!dazu) Z.auswahl.clear();
  for (const id of ids) { if (dazu && Z.auswahl.has(id) && ids.length === 1) Z.auswahl.delete(id); else Z.auswahl.add(id); }
  melde('auswahl');
}

// ------------------------------------------------------------ Speichern im Browser
let zeitAuto = null;
export function speichereAuto() {
  clearTimeout(zeitAuto);
  zeitAuto = setTimeout(() => {
    try { localStorage.setItem(AUTO, JSON.stringify({ s: bereinigt(Z.s), oszi: Z.oszi, zeiger: Z.zeigerWahl, simOpt: Z.simOpt, beispiel: Z.beispielRef ?? null })); } catch { /* voll oder gesperrt */ }
  }, 300);
}
export function ladeAuto() {
  try { const d = JSON.parse(localStorage.getItem(AUTO) ?? 'null'); return d?.s?.format === 'wbe' ? d : null; } catch { return null; }
}
export function speichereEinst() { try { localStorage.setItem(EINST, JSON.stringify(Z.einst)); } catch { /* egal */ } }
export function ladeEinst() { try { Object.assign(Z.einst, JSON.parse(localStorage.getItem(EINST) ?? '{}')); } catch { /* egal */ } }
export function setzeEinst(teil) { Object.assign(Z.einst, teil); speichereEinst(); melde('einst', teil); }

// ------------------------------------------------------------ Hinweise (kurz eingeblendet)
export function hinweis(text, dauer = 2600) { melde('hinweis', text, dauer); }
