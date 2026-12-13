// Export: Schaltung als PNG und SVG, Druckansicht auf einem A4-Blatt (Schaltung + Messwerte + Diagramme).
import { katalog } from '../bereiche/index.js';
import { fmt } from '../core/einheit.js';
import { Z, melde } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { svgDatei, schaltungSvg } from './zeichnen.js';
import { grenzen } from './geometrie.js';
import { schuetze } from './formel.js';
import { laden, dateiname } from './datei.js';
import { messwertTabelle } from './seitenleiste.js';
import { oszilloskopBild } from './oszi.js';
import { zeigerBild } from './zeigerbild.js';
import { taktplanBild } from './taktplan.js';
import { sprungBild } from './sprung.js';

// Grenzen samt Beschriftung (Lage der Namen, Werte und Anzeigen wie auf der Arbeitsfläche)
function exportGrenzen() {
  const g = grenzen(Z.s, katalog, 24);
  const r = schaltungSvg(Z.s, katalog, { sim: Z.sim, sprache: aktuelleSprache(), exportiert: true }).rahmen;
  if (r) { g[0] = Math.min(g[0], r[0] - 12); g[1] = Math.min(g[1], r[1] - 12); g[2] = Math.max(g[2], r[2] + 12); g[3] = Math.max(g[3], r[3] + 12); }
  return g;
}
const svgText = () => svgDatei(Z.s, katalog, exportGrenzen(), { sim: Z.sim, sprache: aktuelleSprache() });

export function exportiereSvg() { laden(new Blob([svgText()], { type: 'image/svg+xml' }), dateiname() + '.svg'); }

export function svgZuPng(svg, faktor = 2) {
  return new Promise((ok, fehler) => {
    const bild = new Image(), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    bild.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.ceil(bild.width * faktor); c.height = Math.ceil(bild.height * faktor);
      const ctx = c.getContext('2d'); ctx.scale(faktor, faktor); ctx.drawImage(bild, 0, 0);
      URL.revokeObjectURL(url); c.toBlob((b) => (b ? ok(b) : fehler(new Error('PNG'))), 'image/png');
    };
    bild.onerror = (e) => { URL.revokeObjectURL(url); fehler(e); };
    bild.src = url;
  });
}
export async function exportierePng() { laden(await svgZuPng(svgText(), 3), dateiname() + '.png'); }

// Diagramme hell zeichnen und als Bild übernehmen
function diagrammBilder() {
  const h = document.documentElement, thema = h.dataset.thema;
  h.dataset.thema = 'hell'; melde('bild');
  const bilder = [];
  for (const [c, name] of [[oszilloskopBild(), 'oszi'], [zeigerBild(), 'zeigerdiagramm'], [taktplanBild(), 'taktplan'], [sprungBild(), 'sprung']]) {
    if (!c || c.closest('[hidden]') || !c.width || !Z.sim) continue;
    try { bilder.push(`<figure><img src="${c.toDataURL('image/png')}" alt=""><figcaption>${t(name)}</figcaption></figure>`); } catch { /* egal */ }
  }
  h.dataset.thema = thema; melde('bild');
  return bilder;
}

export function drucke() {
  document.getElementById('druck')?.remove();
  const d = document.createElement('div'); d.id = 'druck';
  const sp = aktuelleSprache(), bilder = diagrammBilder();
  d.innerHTML = `<h1>${schuetze(Z.s.titel || t('druckTitel'))}</h1>
    <div class="druck-schaltung">${svgText()}</div>
    ${Z.sim ? `<p class="druck-stand">${t('druckStand', fmt(Z.sim.t, 's', 3, sp), t(Z.sim.modus))}</p><h2>${t('druckMesswerte')}</h2>${messwertTabelle()}` : ''}
    ${bilder.length ? `<h2>${t('druckDiagramme')}</h2><div class="druck-bilder">${bilder.join('')}</div>` : ''}`;
  document.body.appendChild(d);
  document.documentElement.classList.add('druckt');
  const fertig = () => { document.documentElement.classList.remove('druckt'); d.remove(); removeEventListener('afterprint', fertig); };
  addEventListener('afterprint', fertig);
  setTimeout(() => { print(); }, 50);
}
