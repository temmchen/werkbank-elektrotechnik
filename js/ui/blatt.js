// Seiten für Export und Druck: Inhalt sammeln (Quelle), Seiten planen (seite.js) und als PDF, SVG oder PNG
// ausgeben. Die Schaltung kommt aus denselben Zeichenbefehlen wie am Bildschirm (zeichnen.js → svgbaum.js),
// die Diagramme zeichnen ihre eigenen Zeichner in einen PDF-Aufzeichner (Vektor) oder in ein Bild in Druckauflösung.
// Einheiten der Seiten: Millimeter, Ursprung links oben.
import { katalog, steckbriefe } from '../bereiche/index.js';
import { grenzen as schaltGrenzen } from './geometrie.js';
import { schaltungSvg } from './zeichnen.js';
import { svgZuPdf, svgFlach, mal } from './svgbaum.js';
import { PdfDokument, zahl } from './pdf.js';
import { pdfText, umbrechen, formelStuecke, FORMEL_KLEIN, breite as textBreite } from './schrift.js';
import { plane, PT, EINHEIT_MM, seitenGroesse } from './seite.js';
import { schuetze } from './formel.js';
import { t, nam, aktuelleSprache } from './texte.js';

export const DIAGRAMME = ['oszi', 'zeiger', 'takt', 'sprung', 'bode', 'ortskurve'];
const DIAGRAMM_TITEL = { oszi: 'oszi', zeiger: 'zeigerdiagramm', takt: 'taktplan', sprung: 'sprung', bode: 'bode', ortskurve: 'ortskurve' };
// mm je Diagramm-Pixel: höchstens 0,25 (12 px Schrift ≈ 8,5 pt); schmale Felder bekommen mehr Pixel, damit Achsen
// und Beschriftungen der Diagramme Platz haben (Zeigerdiagramm braucht wegen der Beschriftungen am meisten)
// Bode-Diagramm und Ortskurve tragen im Export rechts die Kennwerte und brauchen darum ebenfalls mehr Pixel
export const diagrammPxMm = (id, b) => Math.min(0.25, b / (id === 'zeiger' || id === 'bode' || id === 'ortskurve' ? 600 : 500));
const GR_KLEIN = 8 / PT, GR_TAB = 7.5 / PT;  // Schriftgrößen in mm

export const EXPORT_VORGABE = {
  format: 'pdf', papier: 'A4', lage: 'hoch', titel: true, schriftfeld: true, tabelle: true, oszi: true, zeiger: true, takt: true,
  sprung: true, bode: true, ortskurve: true, steckbrief: false, sw: false, kraeftig: false, raster: false, werte: true, lauf: true, zugeschnitten: false,
  sfName: '', sfKlasse: '', sfDatum: '', sfTitel: '',
};

const EXPORT_SPEICHER = 'werkbank.export';
export function exportEinst() {
  try { return { ...EXPORT_VORGABE, ...JSON.parse(localStorage.getItem(EXPORT_SPEICHER) ?? '{}') }; } catch { return { ...EXPORT_VORGABE }; }
}
export function merkeExportEinst(e) { try { localStorage.setItem(EXPORT_SPEICHER, JSON.stringify(e)); } catch { /* egal */ } }

// ------------------------------------------------------------ Schaltung
/// SVG-Teile der Schaltung und ihre Grenzen (samt Beschriftung)
export function schaltungTeile(s, { sim = null, aktivB, aktivD, werte = true, sprache = aktuelleSprache() } = {}) {
  const teile = schaltungSvg(s, katalog, { sim, sprache, exportiert: true, ohneWerte: !werte, aktivB: aktivB ?? new Set(), aktivD: aktivD ?? new Set() });
  const g = schaltGrenzen(s, katalog, 16), r = teile.rahmen;
  if (r) { g[0] = Math.min(g[0], r[0] - 8); g[1] = Math.min(g[1], r[1] - 8); g[2] = Math.max(g[2], r[2] + 8); g[3] = Math.max(g[3], r[3] + 8); }
  return { svg: `<g>${teile.draehte}</g><g>${teile.bauteile}</g><g>${teile.punkte}</g>`, grenzen: g };
}
function rasterSvg(g) {
  let s = '';
  const a = (v) => Math.ceil(v / 20) * 20;
  for (let x = a(g[0]); x <= g[2]; x += 20) s += `<line x1="${x}" y1="${g[1]}" x2="${x}" y2="${g[3]}" stroke="#d9dde4" stroke-width="0.6"/>`;
  for (let y = a(g[1]); y <= g[3]; y += 20) s += `<line x1="${g[0]}" y1="${y}" x2="${g[2]}" y2="${y}" stroke="#d9dde4" stroke-width="0.6"/>`;
  return `<g>${s}</g>`;
}

// ------------------------------------------------------------ Zusätze
/// Inhalt der Zusätze für die Seitenplanung. quelle: { tabelle: messwertDaten() | null, steckbrief: Schlüssel | null,
/// diagramme: ['oszi', …] } (nur, was es gibt und gewählt ist)
export function zusaetze(quelle, opt) {
  const ex = [];
  const tab = quelle.tabelle;
  if (opt.tabelle && tab) {
    const spalten = tab.spalten.flat();
    ex.push({ id: 'tabelle', breit: spalten.length > 4, hoehe: () => 5 + (tab.zeilen.length + 1) * 4.2 + (tab.hinweis ? 4.5 : 0) });
  }
  // Bode-Diagramm (zwei Felder übereinander) etwas höher, Ortskurve fast quadratisch
  const hoch = { bode: [55, 105, 0.7], ortskurve: [50, 100, 0.66] };
  for (const d of DIAGRAMME) if (opt[d] && quelle.diagramme?.includes(d)) { const [lo, hi, k] = hoch[d] ?? [38, 80, 0.56]; ex.push({ id: d, hoehe: (b) => Math.max(lo, Math.min(hi, b * k)) }); }
  const sb = quelle.steckbrief && steckbriefe[quelle.steckbrief];
  if (opt.steckbrief && sb) ex.push({ id: 'steckbrief', hoehe: (b) => steckbriefSatz(quelle.steckbrief, b).h });
  return ex;
}

const SB_FELDER = [['was', 'sbWas'], ['formel', 'sbFormel'], ['verhalten', 'sbVerhalten'], ['einsatz', 'sbEinsatz'], ['fehler', 'sbFehler']];
function steckbriefSatz(k, b) {
  const x = steckbriefe[k]?.[aktuelleSprache()] ?? steckbriefe[k]?.de ?? {};
  const zeilen = [];       // { text, fett, gr, abstand }
  zeilen.push({ text: x.titel ?? k, fett: true, gr: 9 / PT, vor: 0 });
  for (const [f, titel] of SB_FELDER) {
    if (!x[f]) continue;
    zeilen.push({ text: t(titel), fett: true, gr: GR_KLEIN, vor: 1.2 });
    for (const z of umbrechen(x[f], b, GR_KLEIN)) zeilen.push({ text: z, gr: GR_KLEIN, vor: 0 });
  }
  let h = 0; for (const z of zeilen) h += z.vor + z.gr * 1.3;
  return { zeilen, h: h + 1 };
}

// ------------------------------------------------------------ Plan
/// quelle: { s, sim, titel, text, steckbrief, tabelle, diagramme, aktivB, aktivD }
export function planeBlatt(quelle, opt) {
  const sch = schaltungTeile(quelle.s, { sim: quelle.sim, aktivB: opt.lauf ? quelle.aktivB : null, aktivD: opt.lauf ? quelle.aktivD : null, werte: opt.werte });
  const plan = plane({ papier: opt.papier, lage: opt.lage, kopf: opt.titel ? { titel: quelle.titel, text: quelle.text } : null, schriftfeld: opt.schriftfeld,
    grenzen: sch.grenzen, extras: zusaetze(quelle, opt), eineSeite: opt.eineSeite });
  return { plan, sch, quelle, opt };
}

// ------------------------------------------------------------ Schriftfeld
function schriftfeldWerte(blatt) {
  const o = blatt.opt;
  const datum = o.sfDatum || new Date().toLocaleDateString(aktuelleSprache() === 'fr' ? 'fr-LU' : 'de-LU');
  return [[t('sfTitel'), o.sfTitel || blatt.quelle.titel || ''], [t('sfDatum'), datum], [t('sfName'), o.sfName || ''], [t('sfKlasse'), o.sfKlasse || '']];
}

// ------------------------------------------------------------ PDF
const SCHWARZ = '0 0 0', LEISE = '0.33 0.35 0.4', LINIE = '0.55 0.57 0.62';

/// Seiten eines Blatts in ein PdfDokument schreiben. hilfe: { diagramm(id, ctx, w, h, opt) → bool, fremd? }
export function blattInsPdf(pdf, blatt, hilfe = {}) {
  const { plan } = blatt;
  const [B, H] = [plan.breite, plan.hoehe];
  plan.seiten.forEach((seite, n) => {
    const s = pdf.neueSeite(B * PT, H * PT);
    // Raum: mm, y nach unten
    s.inhalt.push(`q ${zahl(PT)} 0 0 ${zahl(-PT)} 0 ${zahl(H * PT)} cm`);
    const text = (txt, x, y, o = {}) => { s.inhalt.push(...pdfText(pdf, txt, x, y, { farbe: SCHWARZ, fremd: hilfe.fremd, ...o }).befehle); };
    for (const bl of seite.bloecke) blockPdf(pdf, s, bl, blatt, text, hilfe);
    if (plan.seiten.length > 1) text(`${n + 1} / ${plan.seiten.length}`, B / 2, H - 5, { gr: GR_KLEIN, anker: 'middle', farbe: LEISE });
    s.inhalt.push('Q');
  });
}

function blockPdf(pdf, s, bl, blatt, text, hilfe) {
  const o = blatt.opt, aus = (x) => s.inhalt.push(x);
  if (bl.art === 'kopf') {
    let y = bl.y;
    for (const z of bl.titel) { y += (15 / PT) * 0.95; text(z, bl.x, y, { gr: 15 / PT, fett: true }); y += (15 / PT) * 0.3; }
    if (bl.text.length) y += 1.5;
    for (const z of bl.text) { y += (9.5 / PT) * 1.0; text(z, bl.x, y, { gr: 9.5 / PT, formel: true, farbe: '0.15 0.16 0.2' }); y += (9.5 / PT) * 0.35; }
  } else if (bl.art === 'schaltung') {
    const k = bl.k * EINHEIT_MM, g = bl.grenzen;
    const m = [k, 0, 0, k, bl.x - g[0] * k, bl.y - g[1] * k];
    aus(`q ${zahl(bl.x)} ${zahl(bl.y)} ${zahl(bl.b)} ${zahl(bl.h)} re W n`);
    let svg = blatt.sch.svg;
    if (o.raster) svg = rasterSvg(g) + svg;
    for (const op of svgZuPdf(pdf, svg, m, { sw: o.sw, lauf: o.lauf, kraeftig: o.kraeftig, fremd: hilfe.fremd })) aus(op);
    aus('Q');
    if (bl.teile) text(`${t('teil')} ${bl.teil}/${bl.teile}`, bl.x + bl.b, bl.y + bl.h + 3.5, { gr: GR_KLEIN, anker: 'end', farbe: LEISE });
  } else if (bl.art === 'schriftfeld') {
    const w = schriftfeldWerte(blatt), zh = bl.h / 2, sb = bl.b / 2;
    aus(`q ${LINIE} RG 0.3 w ${zahl(bl.x)} ${zahl(bl.y)} ${zahl(bl.b)} ${zahl(bl.h)} re S ${zahl(bl.x)} ${zahl(bl.y + zh)} m ${zahl(bl.x + bl.b)} ${zahl(bl.y + zh)} l ${zahl(bl.x + sb)} ${zahl(bl.y)} m ${zahl(bl.x + sb)} ${zahl(bl.y + bl.h)} l S Q`);
    w.forEach(([kopf, wert], i) => {
      const x = bl.x + (i % 2) * sb + 1.5, y = bl.y + Math.floor(i / 2) * zh;
      text(kopf, x, y + 2.8, { gr: 6 / PT, farbe: LEISE });
      text(kuerze(wert, sb - 3, 10 / PT), x, y + zh - 2, { gr: 10 / PT, fett: i === 0 });
    });
  } else if (bl.art === 'extra') {
    if (bl.id === 'tabelle') tabellePdf(bl, blatt, text, aus);
    else if (bl.id === 'steckbrief') {
      const st = steckbriefSatz(blatt.quelle.steckbrief, bl.b);
      let y = bl.y;
      for (const z of st.zeilen) { y += z.vor + z.gr; text(z.text, bl.x, y, { gr: z.gr, fett: z.fett, formel: !z.fett }); y += z.gr * 0.3; }
    } else {
      text(t(DIAGRAMM_TITEL[bl.id]), bl.x, bl.y + 3, { gr: GR_KLEIN, fett: true });
      const dy = bl.y + 4.5, dh = bl.h - 4.5;
      aus(`q ${LINIE} RG 0.25 w ${zahl(bl.x)} ${zahl(dy)} ${zahl(bl.b)} ${zahl(dh)} re S Q`);
      aus(`q ${zahl(bl.x)} ${zahl(dy)} ${zahl(bl.b)} ${zahl(dh)} re W n`);
      const px = diagrammPxMm(bl.id, bl.b);
      hilfe.diagramm?.(bl.id, { pdf, seite: s, basis: [px, 0, 0, px, bl.x, dy], w: bl.b / px, h: dh / px, x: bl.x, y: dy, b: bl.b, hh: dh });
      aus('Q');
    }
  }
}

function kuerze(text, b, gr) {
  let s = String(text ?? '');
  if (textBreite(s, gr) <= b) return s;
  while (s.length > 1 && textBreite(s + '…', gr) > b) s = s.slice(0, -1);
  return s + '…';
}

function tabelleLage(bl, tab) {
  const spalten = tab.spalten.flat(), erste = Math.min(28, bl.b * 0.22), rest = (bl.b - erste) / spalten.length;
  return { spalten, erste, rest };
}
function tabellePdf(bl, blatt, text, aus) {
  const tab = blatt.quelle.tabelle, { spalten, erste, rest } = tabelleLage(bl, tab);
  text(t('druckMesswerte'), bl.x, bl.y + 3, { gr: GR_KLEIN, fett: true });
  let y = bl.y + 5 + 4.2;
  const zeile = (zellen, fett) => {
    text(zellen[0], bl.x + 1, y - 1.2, { gr: GR_TAB, fett: true });
    zellen.slice(1).forEach((z, i) => text(z, bl.x + erste + (i + 1) * rest - 1, y - 1.2, { gr: GR_TAB, fett, anker: 'end' }));
    aus(`q ${LINIE} RG 0.15 w ${zahl(bl.x)} ${zahl(y)} m ${zahl(bl.x + bl.b)} ${zahl(y)} l S Q`);
    y += 4.2;
  };
  zeile([t('mwBauteil'), ...spalten.map((s) => s[0])], true);
  for (const { b, z } of tab.zeilen) zeile([b.name ?? '', ...spalten.map(([, g, e]) => tab.wert(z, g, e))], false);
  if (tab.hinweis) text(tab.hinweis, bl.x, y + 0.5, { gr: 6.5 / PT, farbe: LEISE });
}

// ------------------------------------------------------------ SVG
const svgEsc = schuetze;
let SVG_NR = 0;            // eindeutige Namen der Ausschnitte, auch wenn mehrere Seiten im Dokument stehen
function svgText(txt, x, y, { gr, fett = false, anker = 'start', farbe = '#000', formel = false } = {}) {
  const st = formel ? formelStuecke(txt) : [{ text: String(txt ?? ''), lage: 0 }];
  const inhalt = st.map((x_) => (x_.lage ? `<tspan baseline-shift="${x_.lage < 0 ? 'sub' : 'super'}" font-size="${gr * FORMEL_KLEIN}">${svgEsc(x_.text)}</tspan>` : svgEsc(x_.text))).join('');
  return `<text x="${+x.toFixed(3)}" y="${+y.toFixed(3)}" font-size="${+gr.toFixed(3)}"${fett ? ' font-weight="bold"' : ''} text-anchor="${anker}" fill="${farbe}">${inhalt}</text>`;
}

/// Seiten eines Blatts als SVG-Texte (mm). bilder: { [diagramm-id]: dataURL } für die Diagramme
export function blattAlsSvg(blatt, bilder = {}) {
  const { plan, opt } = blatt, [B, H] = [plan.breite, plan.hoehe];
  return plan.seiten.map((seite, n) => {
    let s = '';
    for (const bl of seite.bloecke) {
      if (bl.art === 'kopf') {
        let y = bl.y;
        for (const z of bl.titel) { y += (15 / PT) * 0.95; s += svgText(z, bl.x, y, { gr: 15 / PT, fett: true }); y += (15 / PT) * 0.3; }
        if (bl.text.length) y += 1.5;
        for (const z of bl.text) { y += (9.5 / PT); s += svgText(z, bl.x, y, { gr: 9.5 / PT, formel: true, farbe: '#262933' }); y += (9.5 / PT) * 0.35; }
      } else if (bl.art === 'schaltung') {
        const k = bl.k * EINHEIT_MM, g = bl.grenzen, id = `wbc${++SVG_NR}`;
        let svg = blatt.sch.svg; if (opt.raster) svg = rasterSvg(g) + svg;
        s += `<clipPath id="${id}"><rect x="${bl.x}" y="${bl.y}" width="${bl.b}" height="${bl.h}"/></clipPath>`
          + `<g clip-path="url(#${id})"><g transform="matrix(${k} 0 0 ${k} ${bl.x - g[0] * k} ${bl.y - g[1] * k})">${svgFlach(svg, { sw: opt.sw, lauf: opt.lauf, kraeftig: opt.kraeftig })}</g></g>`;
        if (bl.teile) s += svgText(`${t('teil')} ${bl.teil}/${bl.teile}`, bl.x + bl.b, bl.y + bl.h + 3.5, { gr: GR_KLEIN, anker: 'end', farbe: '#555a66' });
      } else if (bl.art === 'schriftfeld') {
        const w = schriftfeldWerte(blatt), zh = bl.h / 2, sb = bl.b / 2;
        s += `<g fill="none" stroke="#8c919e" stroke-width="0.3"><rect x="${bl.x}" y="${bl.y}" width="${bl.b}" height="${bl.h}"/><path d="M${bl.x} ${bl.y + zh}H${bl.x + bl.b}M${bl.x + sb} ${bl.y}V${bl.y + bl.h}"/></g>`;
        w.forEach(([kopf, wert], i) => {
          const x = bl.x + (i % 2) * sb + 1.5, y = bl.y + Math.floor(i / 2) * zh;
          s += svgText(kopf, x, y + 2.8, { gr: 6 / PT, farbe: '#555a66' }) + svgText(kuerze(wert, sb - 3, 10 / PT), x, y + zh - 2, { gr: 10 / PT, fett: i === 0 });
        });
      } else if (bl.art === 'extra') {
        if (bl.id === 'tabelle') {
          const tab = blatt.quelle.tabelle, { spalten, erste, rest } = tabelleLage(bl, tab);
          s += svgText(t('druckMesswerte'), bl.x, bl.y + 3, { gr: GR_KLEIN, fett: true });
          let y = bl.y + 5 + 4.2;
          const zeile = (zellen, fett) => {
            s += svgText(zellen[0], bl.x + 1, y - 1.2, { gr: GR_TAB, fett: true });
            zellen.slice(1).forEach((z, i) => { s += svgText(z, bl.x + erste + (i + 1) * rest - 1, y - 1.2, { gr: GR_TAB, fett, anker: 'end' }); });
            s += `<line x1="${bl.x}" y1="${y}" x2="${bl.x + bl.b}" y2="${y}" stroke="#8c919e" stroke-width="0.15"/>`;
            y += 4.2;
          };
          zeile([t('mwBauteil'), ...spalten.map((x) => x[0])], true);
          for (const { b, z } of tab.zeilen) zeile([b.name ?? '', ...spalten.map(([, g, e]) => tab.wert(z, g, e))], false);
          if (tab.hinweis) s += svgText(tab.hinweis, bl.x, y + 0.5, { gr: 6.5 / PT, farbe: '#555a66' });
        } else if (bl.id === 'steckbrief') {
          const st = steckbriefSatz(blatt.quelle.steckbrief, bl.b);
          let y = bl.y;
          for (const z of st.zeilen) { y += z.vor + z.gr; s += svgText(z.text, bl.x, y, { gr: z.gr, fett: z.fett, formel: !z.fett }); y += z.gr * 0.3; }
        } else {
          const dy = bl.y + 4.5, dh = bl.h - 4.5;
          s += svgText(t(DIAGRAMM_TITEL[bl.id]), bl.x, bl.y + 3, { gr: GR_KLEIN, fett: true });
          if (bilder[bl.id]) s += `<image x="${bl.x}" y="${dy}" width="${bl.b}" height="${dh}" preserveAspectRatio="none" href="${bilder[bl.id]}"/>`;
          s += `<rect x="${bl.x}" y="${dy}" width="${bl.b}" height="${dh}" fill="none" stroke="#8c919e" stroke-width="0.25"/>`;
        }
      }
    }
    if (plan.seiten.length > 1) s += svgText(`${n + 1} / ${plan.seiten.length}`, B / 2, H - 5, { gr: GR_KLEIN, anker: 'middle', farbe: '#555a66' });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${B}mm" height="${H}mm" viewBox="0 0 ${B} ${H}" font-family="Helvetica, Arial, sans-serif">`
      + `<rect width="${B}" height="${H}" fill="#fff"/>${s}</svg>`;
  });
}

/// Schaltung allein als SVG, zugeschnitten (Einheiten = CSS-Pixel bei 100 %)
export function schaltungZugeschnitten(blatt) {
  const { sch, opt } = blatt, g = sch.grenzen, w = g[2] - g[0], h = g[3] - g[1];
  let svg = sch.svg; if (opt.raster) svg = rasterSvg(g) + svg;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${g[0]} ${g[1]} ${w} ${h}" width="${w}" height="${h}" font-family="Helvetica, Arial, sans-serif">`
    + `<rect x="${g[0]}" y="${g[1]}" width="${w}" height="${h}" fill="#fff"/>${svgFlach(svg, { sw: opt.sw, lauf: opt.lauf, kraeftig: opt.kraeftig })}</svg>`;
}

/// Farben der Diagramme im Export (immer heller Grund; Schwarz-Weiß mit Graustufen und Strichmustern)
export function diagrammFarben(opt) {
  const linie = opt.kraeftig ? 2.6 : 1.7;
  if (opt.sw) return { grund: '#ffffff', schrift: '#000000', leise: '#333333', rand: '#777777', gitter: 'rgba(0,0,0,0.16)', akzent: '#000000',
    kanal: ['#000000', '#333333', '#111111', '#555555', '#222222', '#444444', '#666666', '#000001'], linie, schriftGr: 12 };
  return { grund: '#ffffff', schrift: '#15171b', leise: '#545a65', rand: '#c4c9d2', gitter: 'rgba(80,90,110,0.2)', akzent: '#1a5bc4',
    kanal: ['#d4351c', '#1a5bc4', '#1e8a3a', '#a2489c', '#b86e00', '#00838f', '#6d4c41', '#5e35b1'], linie, schriftGr: 12 };
}
const MUSTER = [[], [6, 3], [2, 2.5], [8, 3, 2, 3], [4, 4], [10, 3], [1.5, 3], [6, 2, 2, 2]];
/// Hülle um einen Zeichenkontext: in Schwarz-Weiß bekommen die Kanäle Strichmuster statt Farben
export function swHuelle(ctx, f) {
  return new Proxy(ctx, {
    get(z, p) {
      if (p === 'stroke') return (...a) => {
        const i = f.kanal.indexOf(String(z.strokeStyle).toLowerCase());
        const eigen = z.getLineDash ? z.getLineDash().length : 0;
        if (i > 0 && !eigen) { z.setLineDash(MUSTER[i % MUSTER.length]); z.stroke(...a); z.setLineDash([]); } else z.stroke(...a);
      };
      const v = z[p]; return typeof v === 'function' ? v.bind(z) : v;
    },
    set(z, p, v) { z[p] = v; return true; },
  });
}

export const seitenMass = seitenGroesse;
export { PdfDokument };
