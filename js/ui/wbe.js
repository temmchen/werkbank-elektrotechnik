// Werkbank-Dateien (.wbe) lesen und schreiben, Sammeldatei aller eigenen Schaltungen, „Meine Schaltungen“ und
// „Zuletzt geöffnet“ im Browser-Speicher. Kein DOM (Speicher wird übergeben, Vorgabe localStorage).
import { bereinigt } from './verlauf.js';

export const SAMMEL_FORMAT = 'wbe-sammlung';
const EIGENE = 'werkbank.eigene', ZULETZT = 'werkbank.zuletzt', FAVORITEN = 'werkbank.favoriten';
export const ZULETZT_MAX = 10;

export class DateiFehler extends Error {
  constructor(art, text = '') { super(text || art); this.art = art; }     // art: 'json' | 'fremd' | 'leer'
}

/// Inhalt einer .wbe-Datei: Schaltung (ohne Laufzustand b.z), Titel, Beschreibung, Kanäle, Betriebsart und
/// Fenster, Exporteinstellungen
export function schreibeDatei({ s, oszi = [], zeiger = [], sim = {}, exportEinst = null }) {
  const nameVon = (bid) => s.bauteile.find((b) => b.id === bid)?.name;
  const kanal = (k) => ({ name: nameVon(k.bid), groesse: k.groesse });
  const d = { ...bereinigt(s),
    oszi: oszi.map(kanal).filter((k) => k.name),
    zeiger: zeiger.map(kanal).filter((k) => k.name),
    sim: { ...sim } };
  if (exportEinst) d.export = { ...exportEinst };
  return d;
}

/// Dateitext → { s, oszi, zeiger, sim, export, unbekannt: [typ] }; wirft DateiFehler
export function liesDatei(text, katalog = null) {
  let d;
  if (typeof text === 'string') {
    const roh = text.replace(/^﻿/, '').trim();
    if (!roh) throw new DateiFehler('leer');
    try { d = JSON.parse(roh); } catch { throw new DateiFehler('json'); }
  } else d = text;
  return pruefe(d, katalog);
}
function pruefe(d, katalog) {
  if (!d || typeof d !== 'object') throw new DateiFehler('fremd');
  const s = d.schaltung && typeof d.schaltung === 'object' ? d.schaltung : d;
  if (s.format !== 'wbe' || !Array.isArray(s.bauteile)) throw new DateiFehler('fremd');
  const sauber = {
    format: 'wbe', version: s.version ?? 1, titel: typeof s.titel === 'string' ? s.titel : '',
    bauteile: s.bauteile.filter((b) => b && typeof b === 'object' && typeof b.typ === 'string').map((b, i) => ({
      ...b, id: String(b.id ?? 'b' + (i + 1)), x: +b.x || 0, y: +b.y || 0, dreh: [0, 90, 180, 270].includes(b.dreh) ? b.dreh : 0, p: b.p && typeof b.p === 'object' ? { ...b.p } : {}, z: {},
    })),
    draehte: (Array.isArray(s.draehte) ? s.draehte : []).filter((w) => Array.isArray(w?.punkte) && w.punkte.length >= 2)
      .map((w, i) => ({ id: String(w.id ?? 'd' + (i + 1)), punkte: w.punkte.map((p) => [+p[0] || 0, +p[1] || 0]) })),
  };
  if (typeof s.beschreibung === 'string' && s.beschreibung) sauber.beschreibung = s.beschreibung;
  const quelle = d.schaltung ? d : s;
  const kanaele = (l) => (Array.isArray(l) ? l.filter((k) => k && typeof k.name === 'string' && ['u', 'i', 'p'].includes(k.groesse)).map((k) => ({ name: k.name, groesse: k.groesse })) : []);
  const unbekannt = katalog ? [...new Set(sauber.bauteile.filter((b) => !katalog[b.typ]).map((b) => b.typ))] : [];
  return { s: sauber, oszi: kanaele(quelle.oszi), zeiger: kanaele(quelle.zeiger), sim: quelle.sim && typeof quelle.sim === 'object' ? { ...quelle.sim } : {},
    export: quelle.export && typeof quelle.export === 'object' ? { ...quelle.export } : null, unbekannt };
}

/// Sammeldatei oder Einzeldatei → [{ name, daten }] (daten = Dateiinhalt wie schreibeDatei); wirft DateiFehler
export function liesSammlung(text, katalog = null) {
  let d;
  try { d = typeof text === 'string' ? JSON.parse(text.replace(/^﻿/, '')) : text; } catch { throw new DateiFehler('json'); }
  if (d?.format === SAMMEL_FORMAT && Array.isArray(d.schaltungen)) {
    const aus = [];
    for (const e of d.schaltungen) { try { const r = pruefe(e.daten ?? e, katalog); aus.push({ name: e.name || r.s.titel || '', daten: e.daten ?? e, unbekannt: r.unbekannt }); } catch { /* einzelne kaputte Einträge überspringen */ } }
    if (!aus.length) throw new DateiFehler('leer');
    return aus;
  }
  const r = pruefe(d, katalog);
  return [{ name: r.s.titel || '', daten: d, unbekannt: r.unbekannt }];
}

// ------------------------------------------------------------ Speicher
const speicher = () => (typeof localStorage !== 'undefined' ? localStorage : null);
function lies(sp, k, std) { try { return JSON.parse(sp?.getItem(k) ?? 'null') ?? std; } catch { return std; } }
function schreib(sp, k, v) { try { sp?.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
const neueId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/// Meine Schaltungen: [{ id, name, datum (ISO), daten }]
export const eigene = (sp = speicher()) => lies(sp, EIGENE, []).filter((e) => e && e.id && e.daten);
export function legeEigene(name, daten, id = null, sp = speicher()) {
  const l = eigene(sp), datum = new Date().toISOString();
  const alt = id ? l.find((e) => e.id === id) : null;
  if (alt) { alt.name = name || alt.name; alt.daten = daten; alt.datum = datum; }
  else l.unshift({ id: id ?? neueId(), name: name || 'Schaltung', datum, daten });
  if (!schreib(sp, EIGENE, l)) return null;
  return alt?.id ?? l[0].id;
}
export function loescheEigene(id, sp = speicher()) { schreib(sp, EIGENE, eigene(sp).filter((e) => e.id !== id)); }
export function benenneEigene(id, name, sp = speicher()) {
  const l = eigene(sp), e = l.find((x) => x.id === id); if (!e || !name) return;
  e.name = name; if (e.daten) e.daten.titel = name; schreib(sp, EIGENE, l);
}
export const sammelDatei = (sp = speicher()) => ({ format: SAMMEL_FORMAT, version: 1, datum: new Date().toISOString(), schaltungen: eigene(sp).map(({ name, datum, daten }) => ({ name, datum, daten })) });
/// Einträge übernehmen; gleiche Namen mit gleichem Inhalt werden nicht doppelt angelegt. Liefert die neuen ids
export function importiereEigene(eintraege, sp = speicher()) {
  const vorhanden = eigene(sp), ids = [];
  for (const e of eintraege) {
    const gleich = vorhanden.find((v) => v.name === e.name && JSON.stringify(v.daten) === JSON.stringify(e.daten));
    if (gleich) { ids.push(gleich.id); continue; }
    const id = legeEigene(e.name, e.daten, null, sp); if (id) ids.push(id);
  }
  return ids;
}

/// Zuletzt geöffnet: [{ name, datum, daten, quelle?: 'datei'|'beispiel'|'eigene', ref? }], höchstens 10
export const zuletzt = (sp = speicher()) => lies(sp, ZULETZT, []).filter((e) => e && e.daten);
export function merkeZuletzt(eintrag, sp = speicher()) {
  const l = zuletzt(sp).filter((e) => !(e.name === eintrag.name && (e.ref ?? null) === (eintrag.ref ?? null)));
  l.unshift({ ...eintrag, datum: new Date().toISOString() });
  schreib(sp, ZULETZT, l.slice(0, ZULETZT_MAX));
}

/// Favoriten: Menge der Schlüssel 'bereich/id'
export const favoriten = (sp = speicher()) => new Set(lies(sp, FAVORITEN, []));
export function schalteFavorit(schluessel, sp = speicher()) {
  const f = favoriten(sp); if (f.has(schluessel)) f.delete(schluessel); else f.add(schluessel);
  schreib(sp, FAVORITEN, [...f]); return f.has(schluessel);
}
