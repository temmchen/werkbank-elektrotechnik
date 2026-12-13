// Export und Druck: Dialog (Format PNG | SVG | PDF, Papier A4 | A3, hoch | quer, Inhalt, Darstellung, Vorschau),
// echtes PDF ohne fremde Pakete, PNG mit 300 dpi, SVG im Seitenformat, Druck mit passender @page-Größe und
// Sammel-PDF aus der Bibliothek (eine Schaltung je Seite).
import { Z, hinweis } from './zustand.js';
import { t, nam, aktuelleSprache } from './texte.js';
import { schuetze } from './formel.js';
import { laden, dateiname } from './datei.js';
import { messwertDaten } from './seitenleiste.js';
import { aktiveBauteile } from './lauf.js';
import { aktiveDraehte } from './flaeche.js';
import { zeichneOszi } from './oszi.js';
import { zeichneZeiger } from './zeigerbild.js';
import { zeichneTaktplan } from './taktplan.js';
import { zeichneSprung } from './sprung.js';
import { zeichneBode } from './bode.js';
import { zeichneOrtskurve } from './ortskurve.js';
import { stelleFrequenzSicher } from './frequenzlauf.js';
import { leiteUm } from './diagramm.js';
import { katalog } from '../bereiche/index.js';
import { pdfKontext } from './pdf-zeichner.js';
import { PdfDokument, zahl } from './pdf.js';
import { planeBlatt, blattInsPdf, blattAlsSvg, schaltungZugeschnitten, diagrammFarben, swHuelle, diagrammPxMm, DIAGRAMME, exportEinst, merkeExportEinst } from './blatt.js';
import { MIN_K } from './seite.js';
import { symbol } from './symbole.js';

export { exportEinst, merkeExportEinst };

// ------------------------------------------------------------ Quellen
const ZEICHNER = { oszi: zeichneOszi, zeiger: zeichneZeiger, takt: zeichneTaktplan, sprung: zeichneSprung, bode: zeichneBode, ortskurve: zeichneOrtskurve };
function verfuegbareDiagramme() {
  // Bode-Diagramm und Ortskurve hängen nur an der Schaltung, nicht am Lauf
  const erg = stelleFrequenzSicher(), fq = erg && !erg.fehler && erg.x?.length ? ['bode', 'ortskurve'] : [];
  const sim = Z.sim; if (!sim) return fq;
  const d = [];
  if (Z.oszi.length) d.push('oszi');
  if (sim.modus === 'wechsel' && Z.zeigerWahl.length) d.push('zeiger');
  try { if (sim.schreiber?.spuren().length) d.push('takt'); } catch { /* egal */ }
  if (sim.regel?.aktiv && Z.s.bauteile.some((b) => katalog[b.typ]?.signal)) d.push('sprung');
  return [...d, ...fq];
}
/// Quelle „aktuelle Arbeit“ (mit Messwerten und Diagrammen, wenn die Simulation läuft)
export function quelleAktuell() {
  const aktivB = Z.sim ? aktiveBauteile() : new Set();
  return { s: Z.s, sim: Z.sim, titel: Z.s.titel || t('unbenannt'), text: Z.s.beschreibung ?? '', steckbrief: Z.steckbriefBeispiel ?? null,
    tabelle: messwertDaten(), diagramme: verfuegbareDiagramme(), aktivB, aktivD: Z.sim ? aktiveDraehte(aktivB) : new Set(), aktuell: true };
}
/// Quelle „Beispiel aus der Bibliothek“ (ohne Lauf; die aktuelle Arbeit bleibt unberührt)
export function quelleBeispiel(bsp) {
  const s = structuredClone(bsp.schaltung);
  for (const b of s.bauteile) { b.p ??= {}; b.z = {}; b.dreh ??= 0; }
  s.draehte ??= [];
  const text = [nam(bsp.text), bsp.frage ? `${t('frage')}: ${nam(bsp.frage)}` : ''].filter(Boolean).join('\n');
  return { s, sim: null, titel: nam(bsp.titel) || s.titel || '', text, steckbrief: bsp.steckbrief ?? null, tabelle: null, diagramme: [], aktuell: false };
}

// ------------------------------------------------------------ Diagramme zeichnen
function zeichneDiagramm(id, ziel, f) {
  const z = ZEICHNER[id]; if (!z) return;
  leiteUm({ ...ziel, farben: f });
  try { z(); } catch (e) { console.warn(e); } finally { leiteUm(null); }
}
/// Diagramm als Bild (dataURL) in der Größe b × h mm bei dpi
function diagrammBild(id, b, h, dpi, opt) {
  const PX = diagrammPxMm(id, b), w = b / PX, hh = h / PX;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round((b / 25.4) * dpi)); c.height = Math.max(1, Math.round((h / 25.4) * dpi));
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.setTransform(c.width / w, 0, 0, c.height / hh, 0, 0);
  const f = diagrammFarben(opt);
  zeichneDiagramm(id, { ctx: opt.sw ? swHuelle(ctx, f) : ctx, w, h: hh }, f);
  return c;
}
async function diagrammBilder(blatt, dpi) {
  const bilder = {};
  for (const seite of blatt.plan.seiten) for (const bl of seite.bloecke) {
    if (bl.art !== 'extra' || !DIAGRAMME.includes(bl.id)) continue;
    bilder[bl.id] = diagrammBild(bl.id, bl.b, bl.h - 4.5, dpi, blatt.opt).toDataURL('image/png');
  }
  return bilder;
}

// Zeichen ohne Platz in Helvetica/Symbol: als feine Bildmaske (600 dpi), malt mit der Textfarbe
function fremdHilfe(pdf) {
  const cache = new Map();
  return (text, gr, x, y) => {
    let e = cache.get(text);
    if (!e) {
      const px = 120, c = document.createElement('canvas'), cx = c.getContext('2d');
      cx.font = `${px}px Helvetica, Arial, sans-serif`;
      const m = cx.measureText(text), b = Math.ceil(m.width) + 4, h = Math.ceil(px * 1.25);
      c.width = b; c.height = h; cx.font = `${px}px Helvetica, Arial, sans-serif`; cx.fillStyle = '#000'; cx.fillText(text, 2, px);
      const d = cx.getImageData(0, 0, b, h).data, zeile = Math.ceil(b / 8), daten = new Uint8Array(zeile * h).fill(0xff);
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < b; xx++) if (d[(yy * b + xx) * 4 + 3] >= 128) daten[yy * zeile + (xx >> 3)] &= ~(0x80 >> (xx & 7));
      e = { name: pdf.bild({ breite: b, hoehe: h, bildmaske: true, daten }), b: b / px, h: h / px, oben: 1 };
      cache.set(text, e);
    }
    const w = e.b * gr, hh = e.h * gr, top = y - gr;
    return `q ${zahl(w)} 0 0 ${zahl(-hh)} ${zahl(x)} ${zahl(top + hh)} cm /${e.name} Do Q`;
  };
}

function base64Bytes(b64) { const s = atob(b64); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
function presser() {
  if (typeof CompressionStream !== 'function') return null;
  return async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
}

function pdfHilfe(pdf, blatt) {
  const fremd = fremdHilfe(pdf);
  return {
    fremd,
    diagramm(id, z) {
      const vorher = z.seite.inhalt.length, f = diagrammFarben(blatt.opt);
      const ctx = pdfKontext(pdf, z.seite, { basis: z.basis });
      zeichneDiagramm(id, { ctx: blatt.opt.sw ? swHuelle(ctx, f) : ctx, w: z.w, h: z.h }, f);
      if (ctx.brauchtRaster) {
        // nicht als Vektor darstellbar: als Bild mit 300 dpi
        z.seite.inhalt.length = vorher;
        const c = diagrammBild(id, z.b, z.hh, 300, blatt.opt);
        const name = pdf.bild({ breite: c.width, hoehe: c.height, farbraum: 'DeviceRGB', bits: 8, filter: 'DCTDecode', daten: base64Bytes(c.toDataURL('image/jpeg', 0.92).split(',')[1]) });
        z.seite.inhalt.push(`q ${zahl(z.b)} 0 0 ${zahl(-z.hh)} ${zahl(z.x)} ${zahl(z.y + z.hh)} cm /${name} Do Q`);
      }
    },
  };
}

/// PDF aus einer oder mehreren Quellen (Sammel-PDF: eineSeite je Quelle)
export async function erzeugePdf(quellen, opt) {
  const pdf = new PdfDokument({ titel: quellen.length === 1 ? quellen[0].titel : t('sammelTitel'), erzeuger: t('titel') });
  const hinweise = [];
  for (const q of quellen) {
    const blatt = planeBlatt(q, { ...opt, eineSeite: quellen.length > 1 });
    if (blatt.plan.hinweis) hinweise.push(q.titel);
    blattInsPdf(pdf, blatt, pdfHilfe(pdf, blatt));
  }
  const bytes = await pdf.bytes({ pressen: presser() });
  return { bytes, blob: new Blob([bytes], { type: 'application/pdf' }), seiten: pdf.seiten.length, hinweise };
}

function svgBild(svg) {
  return new Promise((ok, fehler) => {
    const bild = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    bild.onload = () => { URL.revokeObjectURL(url); ok(bild); };
    bild.onerror = (e) => { URL.revokeObjectURL(url); fehler(e); };
    bild.src = url;
  });
}
/// SVG → PNG mit fester Pixelgröße; zu große Leinwände (iPhone) werden schrittweise kleiner
export async function svgZuPng(svg, breite, hoehe) {
  const bild = await svgBild(svg);
  for (const f of [1, 0.7, 0.5]) {
    const c = document.createElement('canvas'); c.width = Math.round(breite * f); c.height = Math.round(hoehe * f);
    const ctx = c.getContext('2d'); if (!ctx) continue;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(bild, 0, 0, c.width, c.height);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
    if (blob) return { blob, breite: c.width, hoehe: c.height, verkleinert: f < 1 };
  }
  throw new Error('PNG');
}

const endung = (opt) => `_${opt.papier}_${opt.lage === 'quer' ? t('quer') : t('hoch')}`.replace(/\s+/g, '');

/// Export ausführen
export async function exportiere(quelle, opt, name = dateiname()) {
  const blatt = planeBlatt(quelle, opt);
  if (opt.format === 'pdf') {
    const r = await erzeugePdf([quelle], opt);
    laden(r.blob, name + endung(opt) + '.pdf');
    return { ...r, plan: blatt.plan };
  }
  if (opt.format === 'svg') {
    const seiten = opt.zugeschnitten ? [schaltungZugeschnitten(blatt)] : blattAlsSvg(blatt, await diagrammBilder(blatt, 150));
    seiten.forEach((s, i) => laden(new Blob([s], { type: 'image/svg+xml' }), name + (opt.zugeschnitten ? '' : endung(opt)) + (seiten.length > 1 ? `_${i + 1}` : '') + '.svg'));
    return { plan: blatt.plan, seiten: seiten.length };
  }
  // PNG mit 300 dpi
  if (opt.zugeschnitten) {
    const g = blatt.sch.grenzen, f = 300 / 96;
    const r = await svgZuPng(schaltungZugeschnitten(blatt), (g[2] - g[0]) * f, (g[3] - g[1]) * f);
    laden(r.blob, name + '.png');
    return { plan: blatt.plan, ...r };
  }
  const svgs = blattAlsSvg(blatt, await diagrammBilder(blatt, 300)), px = (mm) => Math.round((mm / 25.4) * 300);
  let letzt = null;
  for (let i = 0; i < svgs.length; i++) {
    letzt = await svgZuPng(svgs[i], px(blatt.plan.breite), px(blatt.plan.hoehe));
    laden(letzt.blob, name + endung(opt) + (svgs.length > 1 ? `_${i + 1}` : '') + '.png');
  }
  if (letzt?.verkleinert) hinweis(t('pngVerkleinert'), 4000);
  return { plan: blatt.plan, ...letzt };
}

// ------------------------------------------------------------ Druck
export async function drucke(quelle = null, opt = null) {
  const q = quelle ?? quelleAktuell(), o = opt ?? exportEinst();
  const blatt = planeBlatt(q, o);
  const svgs = blattAlsSvg(blatt, await diagrammBilder(blatt, 200));
  document.getElementById('druck')?.remove(); document.getElementById('druck-seite')?.remove();
  const d = document.createElement('div'); d.id = 'druck';
  d.innerHTML = svgs.map((s) => `<div class="druck-blatt">${s}</div>`).join('');
  const st = document.createElement('style'); st.id = 'druck-seite';
  st.textContent = `@page { size: ${blatt.plan.breite}mm ${blatt.plan.hoehe}mm; margin: 0; } #druck .druck-blatt svg { width: ${blatt.plan.breite}mm; height: ${blatt.plan.hoehe}mm; }`;
  document.head.appendChild(st); document.body.appendChild(d);
  document.documentElement.classList.add('druckt');
  const fertig = () => { document.documentElement.classList.remove('druckt'); d.remove(); st.remove(); removeEventListener('afterprint', fertig); };
  addEventListener('afterprint', fertig);
  setTimeout(() => { print(); }, 80);
}

// Schnellwege (ohne Dialog, mit den gemerkten Einstellungen)
export const exportierePng = () => exportiere(quelleAktuell(), { ...exportEinst(), format: 'png', zugeschnitten: true });
export const exportiereSvg = () => exportiere(quelleAktuell(), { ...exportEinst(), format: 'svg', zugeschnitten: true });

// ------------------------------------------------------------ Dialog
/// Exportdialog. quelle: Quelle (Vorgabe: aktuelle Arbeit); sammel: [Quellen] → nur PDF, eine Schaltung je Seite
export function zeigeExportDialog({ quelle = null, sammel = null, name = null } = {}) {
  if (document.querySelector('.export-schleier')) return;
  const q = quelle ?? (sammel ? sammel[0] : quelleAktuell());
  let o = exportEinst();
  if (sammel) o.format = 'pdf';
  const s = document.createElement('div'); s.className = 'export-schleier dialog-schleier';
  const wahl = (feld, werte) => `<div class="segment" role="radiogroup" data-feld="${feld}">${werte.map(([w, txt]) => `<button type="button" role="radio" data-wert="${w}">${schuetze(txt)}</button>`).join('')}</div>`;
  const haken = (feld, txt, extra = '') => `<label class="haken-feld"><input type="checkbox" data-feld="${feld}"${extra}> <span>${schuetze(txt)}</span></label>`;
  const nichtDa = (d) => !q.diagramme?.includes(d);
  s.innerHTML = `<div class="export-dialog" role="dialog" aria-modal="true" aria-labelledby="export-titel">
    <div class="export-kopf"><h2 id="export-titel">${sammel ? t('sammelExport', sammel.length) : t('exportTitel')}</h2>
      <button type="button" class="knopf klein zu" aria-label="${t('schliessen')}">${symbol('zu')}</button></div>
    <div class="export-rumpf">
      <form class="export-wahl" onsubmit="return false">
        <fieldset><legend>${t('exFormat')}</legend>${sammel ? '<p class="leise">PDF</p>' : wahl('format', [['png', 'PNG'], ['svg', 'SVG'], ['pdf', 'PDF']])}
          ${sammel ? '' : haken('zugeschnitten', t('exZugeschnitten'))}</fieldset>
        <fieldset><legend>${t('exPapier')}</legend>${wahl('papier', [['A4', 'A4'], ['A3', 'A3']])}${wahl('lage', [['hoch', t('hoch')], ['quer', t('quer')]])}</fieldset>
        <fieldset><legend>${t('exInhalt')}</legend>
          ${haken('schaltung', t('exSchaltung'), ' checked disabled')}
          ${haken('titel', t('exTitel'))}
          ${haken('schriftfeld', t('exSchriftfeld'))}
          <div class="schriftfeld-eingaben">
            <label class="feld"><span>${t('sfTitel')}</span><input type="text" data-text="sfTitel" placeholder="${schuetze(q.titel)}"></label>
            <label class="feld"><span>${t('sfDatum')}</span><input type="text" data-text="sfDatum" placeholder="${schuetze(new Date().toLocaleDateString(aktuelleSprache() === 'fr' ? 'fr-LU' : 'de-LU'))}"></label>
            <label class="feld"><span>${t('sfName')}</span><input type="text" data-text="sfName" autocomplete="name"></label>
            <label class="feld"><span>${t('sfKlasse')}</span><input type="text" data-text="sfKlasse"></label>
          </div>
          ${haken('tabelle', t('druckMesswerte'), q.tabelle ? '' : ' disabled')}
          ${haken('oszi', t('oszi'), nichtDa('oszi') ? ' disabled' : '')}
          ${haken('zeiger', t('zeigerdiagramm'), nichtDa('zeiger') ? ' disabled' : '')}
          ${haken('takt', t('taktplan'), nichtDa('takt') ? ' disabled' : '')}
          ${haken('sprung', t('sprung'), nichtDa('sprung') ? ' disabled' : '')}
          ${haken('bode', t('bode'), nichtDa('bode') ? ' disabled' : '')}
          ${haken('ortskurve', t('ortskurve'), nichtDa('ortskurve') ? ' disabled' : '')}
          ${haken('steckbrief', t('steckbrief'), q.steckbrief ? '' : ' disabled')}
          ${q.aktuell ? (q.sim ? '' : `<p class="leise klein">${t('exNurImLauf')}</p>`) : `<p class="leise klein">${t('exNurAktuell')}</p>`}
        </fieldset>
        <fieldset><legend>${t('exDarstellung')}</legend>
          ${wahl('sw', [['0', t('exFarbe')], ['1', t('exSw')]])}
          ${wahl('kraeftig', [['0', t('exNormal')], ['1', t('exKraeftig')]])}
          ${haken('raster', t('exRaster'))}${haken('werte', t('exWerte'))}${haken('lauf', t('exLauf'), q.sim ? '' : ' disabled')}
        </fieldset>
      </form>
      <div class="export-vorschau"><div class="vorschau-seiten" aria-label="${t('exVorschau')}"></div><p class="vorschau-info leise klein" aria-live="polite"></p></div>
    </div>
    <div class="export-fuss">
      <button type="button" class="knopf" data-tun="drucken">${symbol('drucken')}<span>${t('druckenKurz')}</span></button>
      <span class="raum"></span>
      <button type="button" class="knopf" data-tun="abbrechen">${t('abbrechen')}</button>
      <button type="button" class="knopf haupt" data-tun="export">${symbol('export')}<span>${t('exportieren')}</span></button>
    </div></div>`;
  document.body.appendChild(s);
  const dlg = s.querySelector('.export-dialog');
  const setze = () => {
    dlg.querySelectorAll('.segment').forEach((g) => g.querySelectorAll('[data-wert]').forEach((k) => {
      const v = o[g.dataset.feld]; k.setAttribute('aria-checked', String(v === true ? '1' : v === false ? '0' : v) === k.dataset.wert ? 'true' : 'false');
    }));
    dlg.querySelectorAll('input[type=checkbox][data-feld]').forEach((c) => { if (c.dataset.feld !== 'schaltung') c.checked = !!o[c.dataset.feld] && !c.disabled; });
    dlg.querySelectorAll('[data-text]').forEach((i) => { if (document.activeElement !== i) i.value = o[i.dataset.text] ?? ''; });
    dlg.querySelector('.schriftfeld-eingaben').hidden = !o.schriftfeld;
    const zug = dlg.querySelector('[data-feld="zugeschnitten"]'); if (zug) zug.closest('label').hidden = o.format === 'pdf';
  };
  // gesperrte Zusätze gelten als aus
  const wirksam = () => { const w = { ...o }; dlg.querySelectorAll('input[type=checkbox][data-feld]:disabled').forEach((c) => { if (c.dataset.feld !== 'schaltung') w[c.dataset.feld] = false; }); if (sammel) w.format = 'pdf'; return w; };
  let zeit = null;
  const vorschau = () => {
    clearTimeout(zeit);
    zeit = setTimeout(async () => {
      const w = wirksam(), blatt = planeBlatt(q, { ...w, eineSeite: !!sammel });
      let svgs;
      if (w.zugeschnitten && w.format !== 'pdf') svgs = [schaltungZugeschnitten(blatt)];
      else svgs = blattAlsSvg(blatt, await diagrammBilder(blatt, 72));
      const ziel = dlg.querySelector('.vorschau-seiten');
      ziel.innerHTML = svgs.map((x) => `<div class="vorschau-blatt">${x}</div>`).join('');
      ziel.dataset.lage = w.lage;
      const p = blatt.plan, info = [];
      if (!(w.zugeschnitten && w.format !== 'pdf')) info.push(`${w.papier} ${w.lage === 'quer' ? t('quer') : t('hoch')} · ${p.breite} × ${p.hoehe} mm`);
      info.push(t('exMassstab', Math.round(p.k * 100)));
      if (p.seiten.length > 1) info.push(t('exSeiten', p.seiten.length));
      if (p.stufe === 'geteilt') info.push(t('exGeteilt'));
      if (p.hinweis === 'klein') info.push(t('exKlein', Math.round(MIN_K * 100)));
      if (w.format === 'png' && !w.zugeschnitten) info.push(`${Math.round((p.breite / 25.4) * 300)} × ${Math.round((p.hoehe / 25.4) * 300)} px (300 dpi)`);
      if (sammel) info.push(t('exSammelInfo', sammel.length));
      dlg.querySelector('.vorschau-info').textContent = info.join(' · ');
    }, 120);
  };
  const neu = () => { merkeExportEinst(o); setze(); vorschau(); };
  dlg.querySelectorAll('.segment').forEach((g) => g.addEventListener('click', (e) => {
    const k = e.target.closest('[data-wert]'); if (!k) return;
    const f = g.dataset.feld; o[f] = f === 'sw' || f === 'kraeftig' ? k.dataset.wert === '1' : k.dataset.wert; neu();
  }));
  dlg.querySelectorAll('input[type=checkbox][data-feld]').forEach((c) => c.addEventListener('change', () => { o[c.dataset.feld] = c.checked; neu(); }));
  dlg.querySelectorAll('[data-text]').forEach((i) => i.addEventListener('input', () => { o[i.dataset.text] = i.value; merkeExportEinst(o); vorschau(); }));
  const zu = () => { s.remove(); removeEventListener('keydown', taste, true); };
  const taste = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); zu(); } };
  addEventListener('keydown', taste, true);
  s.addEventListener('click', async (e) => {
    if (e.target === s || e.target.closest('.zu') || e.target.closest('[data-tun="abbrechen"]')) { zu(); return; }
    const tun = e.target.closest('[data-tun]')?.dataset.tun; if (!tun) return;
    const w = wirksam();
    if (tun === 'drucken') { zu(); drucke(q, w); return; }
    if (tun === 'export') {
      const k = e.target.closest('button'); k.disabled = true;
      try {
        if (sammel) { const r = await erzeugePdf(sammel, w); laden(r.blob, (name || t('sammelTitel')) + endung(w) + '.pdf'); hinweis(t('sammelFertig', r.seiten)); }
        else { await exportiere(q, w, name ?? (q.aktuell ? dateiname() : (q.titel || 'schaltung').replace(/[\\/:*?"<>|]+/g, '_'))); hinweis(t('exportFertig')); }
        zu();
      } catch (err) { console.error(err); hinweis(t('exportFehler'), 4000); k.disabled = false; }
    }
  });
  setze(); vorschau();
  dlg.querySelector('[data-tun="export"]').focus();
}
