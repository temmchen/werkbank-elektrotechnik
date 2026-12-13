// Bearbeiten der Schaltung: setzen, drehen, spiegeln, löschen, kopieren, einfügen; Kanäle für Oszilloskop und Zeiger.
import { katalog } from '../bereiche/index.js';
import { pinLage, neueId, freierName } from '../core/schaltung.js';
import { Z, aendere, waehle, melde, speichereAuto } from './zustand.js';
import { ziehNach, gedreht, schluessel, weltBox } from './geometrie.js';

export const gewaehlteBauteile = () => Z.s.bauteile.filter((b) => Z.auswahl.has(b.id));
export const gewaehlteDraehte = () => (Z.s.draehte ?? []).filter((d) => Z.auswahl.has(d.id));

export function neuesBauteil(s, typ, x, y) {
  const def = katalog[typ];
  return { id: neueId('b'), typ, x, y, dreh: 0, spiegel: false, name: def.ohneName ? '' : freierName(s, def.kb ?? 'X'),
    p: Object.fromEntries((def.param ?? []).map((q) => [q.id, q.std])), z: {} };
}
export function setzeBauteil(typ, x, y) {
  if (!katalog[typ]) return null;
  let b = null;
  aendere((s) => { b = neuesBauteil(s, typ, x, y); s.bauteile.push(b); });
  waehle([b.id]);
  return b;
}

// Bauteile verändern und angeschlossene Drahtenden mitnehmen. fn(b) ändert Lage/Drehung eines Bauteils.
export function veraendereMitDraehten(s, bauteile, fn, { mitbewegt = new Set(), dx = 0, dy = 0 } = {}) {
  const lagen = new Map(), meiden = [];
  for (const b of bauteile) {
    const def = katalog[b.typ]; if (!def) { fn(b); continue; }
    const vor = pinLage(b, def); fn(b); const nach = pinLage(b, def);
    vor.forEach((p, k) => { if (p.x !== nach[k].x || p.y !== nach[k].y) lagen.set(schluessel([p.x, p.y]), [nach[k].x, nach[k].y]); });
    meiden.push(weltBox(b, def));
  }
  s.draehte = ziehNach(s.draehte ?? [], lagen, mitbewegt, dx, dy, meiden);
}

export function drehe() {
  const bt = gewaehlteBauteile(); if (!bt.length) return;
  aendere((s) => veraendereMitDraehten(s, bt, (b) => { b.dreh = gedreht(b.dreh, 90); }));
}
export function spiegle() {
  const bt = gewaehlteBauteile(); if (!bt.length) return;
  aendere((s) => veraendereMitDraehten(s, bt, (b) => { b.spiegel = !b.spiegel; }));
}
export function loesche() {
  if (!Z.auswahl.size) return;
  const weg = new Set(Z.auswahl);
  aendere((s) => { s.bauteile = s.bauteile.filter((b) => !weg.has(b.id)); s.draehte = s.draehte.filter((d) => !weg.has(d.id)); });
  Z.oszi = Z.oszi.filter((k) => !weg.has(k.bid)); Z.zeigerWahl = Z.zeigerWahl.filter((k) => !weg.has(k.bid));
  Z.auswahl.clear(); melde('auswahl'); melde('kanaele');
}

// Drähte, die mit den Bauteilen mitgehen: gewählte und solche, deren beide Enden an Anschlüssen der Bauteile liegen
export function mitgehendeDraehte(s, bauteile) {
  const pins = new Set();
  for (const b of bauteile) { const def = katalog[b.typ]; if (def) for (const p of pinLage(b, def)) pins.add(schluessel([p.x, p.y])); }
  return new Set((s.draehte ?? []).filter((d) => Z.auswahl.has(d.id) || (pins.has(schluessel(d.punkte[0])) && pins.has(schluessel(d.punkte[d.punkte.length - 1])))).map((d) => d.id));
}

export function kopiere() {
  const bt = gewaehlteBauteile(); if (!bt.length && !gewaehlteDraehte().length) return false;
  const mit = mitgehendeDraehte(Z.s, bt);
  Z.ablage = JSON.parse(JSON.stringify({ bauteile: bt.map(({ z, ...b }) => b), draehte: Z.s.draehte.filter((d) => mit.has(d.id)) }));
  Z.ablage.versatz = 0;
  try { localStorage.setItem('werkbank.ablage', JSON.stringify(Z.ablage)); } catch { /* egal */ }
  return true;
}
export function ausschneiden() { if (kopiere()) loesche(); }
export function einfuegen() {
  let a = Z.ablage;
  if (!a) { try { a = JSON.parse(localStorage.getItem('werkbank.ablage') ?? 'null'); } catch { a = null; } }
  if (!a) return;
  a.versatz = (a.versatz ?? 0) + 40; Z.ablage = a;
  const v = a.versatz, neu = [];
  aendere((s) => {
    for (const q of a.bauteile) {
      if (!katalog[q.typ]) continue;
      const def = katalog[q.typ], b = { ...JSON.parse(JSON.stringify(q)), id: neueId('b'), x: q.x + v, y: q.y + v, z: {} };
      if (!def.ohneName) b.name = freierName(s, def.kb ?? 'X');
      s.bauteile.push(b); neu.push(b.id);
    }
    for (const d of a.draehte) { const n = { id: neueId('d'), punkte: d.punkte.map(([x, y]) => [x + v, y + v]) }; s.draehte.push(n); neu.push(n.id); }
  });
  waehle(neu);
}
export function alleWaehlen() { waehle([...Z.s.bauteile.map((b) => b.id), ...Z.s.draehte.map((d) => d.id)]); }

// ------------------------------------------------------------ Kanäle
export function insOszi(bid, groesse) {
  if (Z.oszi.some((k) => k.bid === bid && k.groesse === groesse)) return;
  Z.oszi.push({ bid, groesse }); if (Z.oszi.length > 4) Z.oszi.shift();
  speichereAuto(); melde('kanaele');
}
export function ausOszi(i) { Z.oszi.splice(i, 1); speichereAuto(); melde('kanaele'); }
export function insZeiger(bid, groesse) {
  if (Z.zeigerWahl.some((k) => k.bid === bid && k.groesse === groesse)) return;
  Z.zeigerWahl.push({ bid, groesse }); if (Z.zeigerWahl.length > 8) Z.zeigerWahl.shift();
  speichereAuto(); melde('kanaele');
}
export function ausZeiger(i) { Z.zeigerWahl.splice(i, 1); speichereAuto(); melde('kanaele'); }
// Kanäle aus einem Beispiel ({name, groesse}) in Bauteil-ids übersetzen
export function kanaeleAusNamen(liste = []) {
  return liste.map((k) => ({ bid: Z.s.bauteile.find((b) => b.name === k.name)?.id, groesse: k.groesse ?? 'u' })).filter((k) => k.bid);
}
// Vorgabe, wenn keine Kanäle gewählt sind: Spannung und Strom der ersten Quelle
export function vorgabeKanaele() {
  const q = Z.s.bauteile.find((b) => katalog[b.typ]?.quelle && katalog[b.typ]?.netz);
  if (!Z.oszi.length && q) Z.oszi = [{ bid: q.id, groesse: 'u' }, { bid: q.id, groesse: 'i' }];
  if (!Z.zeigerWahl.length && q) Z.zeigerWahl = [{ bid: q.id, groesse: 'u' }, { bid: q.id, groesse: 'i' }];
  melde('kanaele');
}
