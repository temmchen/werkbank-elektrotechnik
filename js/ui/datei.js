// Datei: neu, öffnen (Auswahl, Ziehen aufs Fenster, Zwischenablage), speichern (.wbe; „Speichern“ in dieselbe Datei,
// „Speichern unter …“), Beispiele und eigene Schaltungen laden, „Zuletzt geöffnet“.
import { bereiche, katalog } from '../bereiche/index.js';
import { leer } from '../core/schaltung.js';
import { Z, ersetze, hinweis, melde, speichereAuto, setzeEinst } from './zustand.js';
import { t, nam, aktuelleSprache } from './texte.js';
import { kanaeleAusNamen, vorgabeKanaele } from './aktionen.js';
import { stoppe, starte } from './lauf.js';
import { einpassen, imFeld } from './flaeche.js';
import { schreibeDatei, liesDatei, liesSammlung, legeEigene, eigene, merkeZuletzt, importiereEigene, DateiFehler } from './wbe.js';
import { exportEinst, merkeExportEinst } from './blatt.js';

export const darfVerwerfen = () => !Z.geaendert || !Z.s.bauteile.length || confirm(t('verwerfen'));

function uebernimm(s, { oszi = [], zeiger = [], sim = {}, geaendert = false, datei = null, handle = null, eigeneId = null, steckbrief = null, ablauf = null, beispiel = null } = {}) {
  stoppe();
  ersetze(s, { geaendert });
  Z.simOpt = { ...sim }; Z.oszi = kanaeleAusNamen(oszi); Z.zeigerWahl = kanaeleAusNamen(zeiger);
  Z.bezug = null; Z.dreieck = null;
  Z.dateiName = datei; Z.dateiHandle = handle; Z.eigeneId = eigeneId; Z.steckbriefBeispiel = steckbrief; Z.ablauf = ablauf; Z.beispiel = beispiel; Z.beispielRef = null;
  const fremd = Z.s.bauteile.filter((b) => !katalog[b.typ]).map((b) => b.typ);
  if (fremd.length) hinweis(t('unbekannterTyp', [...new Set(fremd)].join(', ')), 6000);
  speichereAuto(); melde('kanaele'); melde('datei');
  requestAnimationFrame(einpassen);
}

export function neu() { if (!darfVerwerfen()) return; uebernimm(leer(t('unbenannt'))); Z.oszi = []; Z.zeigerWahl = []; melde('kanaele'); }

// ------------------------------------------------------------ Öffnen
const fehlerText = (e, name) => {
  const art = e instanceof DateiFehler ? e.art : 'json';
  return t(art === 'fremd' ? 'dateiFremd' : art === 'leer' ? 'dateiLeer' : 'dateiFehler', name ?? '');
};

/// Geprüften Dateiinhalt übernehmen. opt: { name, handle, eigeneId, lauf, fragen }
export function oeffneDaten(daten, { name = null, handle = null, eigeneId = null, lauf = false, fragen = true, merken = true } = {}) {
  let r;
  try { r = liesDatei(daten, katalog); } catch (e) { hinweis(fehlerText(e, name), 5000); return false; }
  if (fragen && !darfVerwerfen()) return false;
  // Betriebsart der Datei gilt (auch 'auto')
  if (r.sim.modus && ['auto', 'gleich', 'wechsel', 'zeit'].includes(r.sim.modus)) setzeEinst({ modus: 'auto' });
  uebernimm(r.s, { oszi: r.oszi, zeiger: r.zeiger, sim: r.sim, datei: name, handle, eigeneId });
  if (r.export) merkeExportEinst({ ...exportEinst(), ...r.export });
  if (merken) merkeZuletzt({ name: r.s.titel || name || t('unbenannt'), daten: typeof daten === 'string' ? JSON.parse(daten) : daten, quelle: eigeneId ? 'eigene' : 'datei', ref: eigeneId ?? name });
  if (lauf) { starte(); passeAnsichtenAn(); }
  return true;
}

/// Mehrere Dateien: [{ name, text, handle? }]. Eine Datei mit einer Schaltung wird geöffnet; mehrere (oder eine
/// Sammeldatei) landen in „Meine Schaltungen“, die erste wird geöffnet.
export function oeffneDateien(dateien) {
  const eintraege = [];
  for (const d of dateien) {
    try { for (const e of liesSammlung(d.text, katalog)) eintraege.push({ ...e, datei: d.name, handle: d.handle ?? null }); }
    catch (e) { hinweis(fehlerText(e, d.name), 5000); }
  }
  if (!eintraege.length) return false;
  if (eintraege.length === 1) {
    const e = eintraege[0];
    if (oeffneDaten(e.daten, { name: e.datei, handle: e.handle })) { hinweis(t('geoeffnet', e.datei)); return true; }
    return false;
  }
  const ids = importiereEigene(eintraege.map((e) => ({ name: e.name || e.datei.replace(/\.(wbe|json)$/i, ''), daten: e.daten })));
  melde('eigene');
  hinweis(t('importiert', ids.length), 4000);
  const erst = eigene().find((x) => x.id === ids[0]);
  if (erst) oeffneDaten(erst.daten, { name: erst.name, eigeneId: erst.id });
  return true;
}

export async function oeffnen() {
  if (Z.geaendert && Z.s.bauteile.length && !confirm(t('verwerfen'))) return;
  const sauber = () => { Z.geaendert = false; };
  if (typeof window.showOpenFilePicker === 'function') {
    try {
      const handles = await window.showOpenFilePicker({ multiple: true, types: [{ description: t('dateiTyp'), accept: { 'application/json': ['.wbe', '.json'] } }] });
      const dateien = [];
      for (const h of handles) { const f = await h.getFile(); dateien.push({ name: f.name, text: await f.text(), handle: h }); }
      sauber(); oeffneDateien(dateien);
    } catch (e) { if (e?.name !== 'AbortError') console.warn(e); }
    return;
  }
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = '.wbe,.json,application/json'; inp.multiple = true;
  inp.addEventListener('change', async () => {
    const fs = [...(inp.files ?? [])]; if (!fs.length) return;
    const dateien = []; for (const f of fs) dateien.push({ name: f.name, text: await f.text() });
    sauber(); oeffneDateien(dateien);
  });
  inp.click();
}

/// Ziehen aufs Fenster und Einfügen aus der Zwischenablage
export function installiereDateiwege() {
  const html = document.documentElement;
  addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.types ?? [])].includes('Files')) { e.preventDefault(); html.dataset.ziehen = '1'; } });
  addEventListener('dragleave', (e) => { if (!e.relatedTarget) delete html.dataset.ziehen; });
  addEventListener('drop', async (e) => {
    const fs = [...(e.dataTransfer?.files ?? [])]; delete html.dataset.ziehen;
    if (!fs.length) return;
    e.preventDefault();
    const dateien = []; for (const f of fs) dateien.push({ name: f.name, text: await f.text() });
    if (dateien.length === 1 && !darfVerwerfen()) return;
    Z.geaendert = false;
    oeffneDateien(dateien);
  });
  addEventListener('paste', (e) => {
    if (imFeld(e)) return;
    const text = e.clipboardData?.getData('text/plain') ?? '';
    if (!/"format"\s*:\s*"wbe/.test(text)) return;          // sonst gehört Einfügen den Bauteilen (⌘V)
    e.preventDefault(); e.stopImmediatePropagation();
    oeffneDateien([{ name: t('zwischenablage'), text }]);
  }, true);
}

// ------------------------------------------------------------ Speichern
const dateiname = () => (String(Z.s.titel || t('unbenannt')).replace(/[\\/:*?"<>|]+/g, '_').trim() || 'schaltung');
export function laden(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const istMobil = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent));

/// Datei ablegen: Teilen (iPhone/iPad → Dateien-App), sonst Download
export async function ablegen(blob, name) {
  if (istMobil() && navigator.canShare && typeof File === 'function') {
    const f = new File([blob], name, { type: blob.type || 'application/octet-stream' });
    if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: name }); return true; } catch (e) { if (e?.name === 'AbortError') return false; } }
  }
  laden(blob, name); return true;
}

export function aktuelleDaten() {
  const sim = { ...Z.simOpt }; if (Z.einst.modus !== 'auto') sim.modus = Z.einst.modus;
  return schreibeDatei({ s: Z.s, oszi: Z.oszi, zeiger: Z.zeigerWahl, sim, exportEinst: exportEinst() });
}

/// Speichern (unter = „Speichern unter …“). Merkt die Schaltung zusätzlich unter „Meine Schaltungen“.
export async function speichern({ unter = false } = {}) {
  const daten = aktuelleDaten(), text = JSON.stringify(daten, null, 1), name = dateiname() + '.wbe';
  let ok = false;
  try {
    if (typeof window.showSaveFilePicker === 'function') {
      let h = !unter ? Z.dateiHandle : null;
      if (!h) h = await window.showSaveFilePicker({ suggestedName: Z.dateiName && !unter ? Z.dateiName : name, types: [{ description: t('dateiTyp'), accept: { 'application/json': ['.wbe'] } }] });
      const w = await h.createWritable(); await w.write(text); await w.close();
      Z.dateiHandle = h; Z.dateiName = h.name; ok = true;
    } else ok = await ablegen(new Blob([text], { type: 'application/json' }), name);
  } catch (e) { if (e?.name === 'AbortError') return false; console.warn(e); laden(new Blob([text], { type: 'application/json' }), name); ok = true; }
  if (!ok) return false;
  Z.eigeneId = legeEigene(Z.s.titel || t('unbenannt'), daten, Z.eigeneId) ?? Z.eigeneId;
  merkeZuletzt({ name: Z.s.titel || t('unbenannt'), daten, quelle: 'datei', ref: Z.dateiName ?? name });
  Z.geaendert = false; melde('datei'); melde('eigene'); hinweis(t('gespeichert'));
  return true;
}
export const speichernUnter = () => speichern({ unter: true });

/// aktuelle Schaltung nur unter „Meine Schaltungen“ ablegen (ohne Datei)
export function inBibliothekAblegen(name = null) {
  const daten = aktuelleDaten();
  if (name) daten.titel = name;
  Z.eigeneId = legeEigene(name || Z.s.titel || t('unbenannt'), daten, name ? null : Z.eigeneId);
  melde('eigene'); hinweis(t('abgelegt'));
  return Z.eigeneId;
}
export { dateiname };

// ------------------------------------------------------------ Beispiele
const sprachText = (o, sp) => (o == null ? '' : typeof o === 'string' ? o : o[sp] ?? o.de ?? '');
const FRAGE = { de: 'Frage', fr: 'Question' };
export const beispielTitel = (bsp, sp) => sprachText(bsp.titel, sp);
export const beispielText = (bsp, sp) => [sprachText(bsp.text, sp), bsp.frage ? `${FRAGE[sp] ?? FRAGE.de}: ${sprachText(bsp.frage, sp)}` : ''].filter(Boolean).join('\n');
/// nach dem Sprachwechsel: Titel und Beschreibung des geladenen Beispiels übersetzen, wenn sie unverändert sind
export function folgeSprache() {
  const bsp = Z.beispiel; if (!bsp) return false;
  const sprachen = ['de', 'fr'], sp = aktuelleSprache();
  let geaendert = false;
  if (sprachen.some((x) => beispielTitel(bsp, x) === Z.s.titel)) { const n = beispielTitel(bsp, sp); if (n && n !== Z.s.titel) { Z.s.titel = n; geaendert = true; } }
  if (bsp.text && sprachen.some((x) => beispielText(bsp, x) === Z.s.beschreibung)) { const n = beispielText(bsp, sp); if (n !== Z.s.beschreibung) { Z.s.beschreibung = n; geaendert = true; } }
  if (geaendert) { speichereAuto(); melde('schaltung', { neuBauen: false }); melde('datei'); }
  return geaendert;
}
export function findeBeispiel(berId, id) { const ber = bereiche.find((b) => b.id === berId); return ber?.beispiele?.find((x) => x.id === id) ?? null; }
export function ladeBeispiel(berId, id, { fragen = true, lauf = true } = {}) {
  const bsp = findeBeispiel(berId, id);
  if (!bsp) { hinweis(t('beispielFehlt', berId + '/' + id), 4000); return false; }
  if (fragen && !darfVerwerfen()) return false;
  const s = structuredClone(bsp.schaltung), sp = aktuelleSprache();
  // Titel und Beschreibung in der aktuellen Sprache (beim Sprachwechsel folgen sie, solange niemand sie ändert)
  s.titel = beispielTitel(bsp, sp) || s.titel || '';
  if (bsp.text) s.beschreibung = beispielText(bsp, sp);
  uebernimm(s, { oszi: bsp.oszi ?? [], zeiger: bsp.zeiger ?? [], sim: bsp.sim ?? {}, steckbrief: bsp.steckbrief ?? null,
    ablauf: bsp.ablauf?.length ? { schritte: bsp.ablauf, dauer: bsp.dauer } : null, beispiel: bsp });
  Z.beispielRef = berId + '/' + id; speichereAuto();
  if (bsp.steckbrief) melde('steckbrief', bsp.steckbrief);      // Themen-Steckbrief des Beispiels im Reiter Steckbrief
  if (!Z.oszi.length || !Z.zeigerWahl.length) vorgabeKanaele();
  merkeZuletzt({ name: nam(bsp.titel), daten: { schaltung: { ...bsp.schaltung, titel: s.titel }, oszi: bsp.oszi ?? [], zeiger: bsp.zeiger ?? [], sim: bsp.sim ?? {} }, quelle: 'beispiel', ref: berId + '/' + id });
  if (lauf) { starte(); passeAnsichtenAn(); }
  return true;
}
/// Eintrag aus „Zuletzt geöffnet“
export function oeffneZuletzt(e, { lauf = false } = {}) {
  if (e.quelle === 'beispiel' && e.ref) { const [b, i] = e.ref.split('/'); if (findeBeispiel(b, i)) return ladeBeispiel(b, i, { lauf }); }
  if (e.quelle === 'eigene' && e.ref) { const x = eigene().find((y) => y.id === e.ref); if (x) return oeffneDaten(x.daten, { name: x.name, eigeneId: x.id, lauf }); }
  return oeffneDaten(e.daten, { name: e.name, lauf });
}
// Untere Ansichten passend zur Schaltung: Signalblöcke → Sprungantwort, Stufensignale → Taktplan,
// analog → Oszilloskop, Wechselstrom → Zeiger, Beispiel mit bode-Feld → Bode-Diagramm (höchstens drei)
export function passeAnsichtenAn() {
  const sim = Z.sim; if (!sim) return;
  const a = [];
  const stufen = Z.s.bauteile.some((b) => katalog[b.typ]?.takt) && (sim.schaltwerk?.aktiv || sim.digital?.aktiv || !sim.analog);
  if (sim.regel?.aktiv) a.push('sprung');
  if (stufen) a.push('takt');
  if (sim.analog && !(stufen && !sim.f && sim.modus !== 'zeit')) a.push('oszi');
  if (sim.modus === 'wechsel') a.push('zeiger');
  if (!a.length) a.push('oszi');
  // Beispiel mit bode-Feld: Bode-Diagramm sofort neben den anderen Ansichten (höchstens drei)
  const reihe = ['oszi', 'zeiger', 'takt', 'sprung'].filter((x) => a.includes(x)).slice(0, Z.beispiel?.bode ? 2 : 3);
  if (Z.beispiel?.bode) reihe.push('bode');
  setzeEinst({ ansichten: reihe, unten: true });
}
/// nach dem Wiederherstellen der letzten Sitzung: Bezug zum Beispiel (Übersetzung, Ablauf, Steckbrief) erneuern
export function erneuereBeispielBezug(ref) {
  if (!ref) return;
  const [b, i] = String(ref).split('/'), bsp = findeBeispiel(b, i); if (!bsp) return;
  Z.beispiel = bsp; Z.beispielRef = ref; Z.steckbriefBeispiel = bsp.steckbrief ?? null;
  Z.ablauf = bsp.ablauf?.length ? { schritte: bsp.ablauf, dauer: bsp.dauer } : null;
  folgeSprache(); melde('datei');
}
export function ladeSchaltung(s, opt = {}, { lauf = true } = {}) {
  uebernimm(structuredClone(s), opt);
  if (!Z.oszi.length || !Z.zeigerWahl.length) vorgabeKanaele();
  if (lauf) { starte(); passeAnsichtenAn(); }
}
