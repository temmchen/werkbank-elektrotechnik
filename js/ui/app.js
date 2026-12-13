// Start der Werkbank: Zugang prüfen, Einstellungen, Aufbau der Oberfläche, Adressparameter, Tastaturkürzel.
// Adressparameter: ?beispiel=<bereich>/<id> · ?bibliothek=1 · ?probe=1 · ?thema=hell|dunkel · ?sprache=de|fr · ?beamer=1 · ?leer=1
import { pruefeZugang } from '../zugang/tor.js';
import { Z, an, melde, ladeEinst, ladeAuto, rueckgaengig, wiederholen, ersetze } from './zustand.js';
import { t, setzeSprache } from './texte.js';
import { baueLeiste, zeigeHilfe } from './leiste.js';
import { baueBauteilleiste, aktualisiereLeiste } from './bauteilleiste.js';
import { baueFlaeche, zoome, einpassen, imFeld, setzeWerkzeug, setzePlatzieren, brichFolgeAb, beendeFolge, folgeAktiv, zeichne } from './flaeche.js';
import { baueSeitenleiste } from './seitenleiste.js';
import { baueUnten } from './unten.js';
import { drehe, spiegle, loesche, kopiere, einfuegen, ausschneiden, alleWaehlen } from './aktionen.js';
import { neu, oeffnen, speichern, speichernUnter, ladeBeispiel, ladeSchaltung, installiereDateiwege, folgeSprache, erneuereBeispielBezug } from './datei.js';
import { drucke, zeigeExportDialog } from './export.js';
import { oeffneBibliothek, bibliothekOffen } from './bibliothek.js';
import { fuehrtVor, beende as beendeVorfuehrung } from './ablauf.js';
import { umschalten, schritt } from './lauf.js';
import { PROBE } from './probe.js';

const html = document.documentElement;
const dunkelSystem = matchMedia('(prefers-color-scheme: dark)');

function wendeEinstAn() {
  html.dataset.thema = Z.einst.thema === 'auto' ? (dunkelSystem.matches ? 'dunkel' : 'hell') : Z.einst.thema;
  html.toggleAttribute('data-beamer', !!Z.einst.beamer);
  html.toggleAttribute('data-links-zu', !Z.einst.links);
}

async function start() {
  const lade = document.getElementById('start');
  const q = new URLSearchParams(location.search);
  ladeEinst();
  if (q.get('thema')) Z.einst.thema = q.get('thema');
  if (q.get('sprache')) Z.einst.sprache = q.get('sprache');
  if (q.has('beamer')) Z.einst.beamer = q.get('beamer') !== '0';
  setzeSprache(Z.einst.sprache); wendeEinstAn();
  if (lade) lade.textContent = t('laden');
  let zugang = null;
  try { zugang = await pruefeZugang(); } catch (e) { console.warn(e); }
  if (!zugang?.frei) { if (lade) lade.textContent = t('zugangFehlt'); return; }
  lade?.remove();
  document.getElementById('app').hidden = false;

  baueLeiste(document.getElementById('leiste'));
  baueBauteilleiste(document.getElementById('links'));
  baueFlaeche(document.getElementById('flaeche'));
  baueSeitenleiste(document.getElementById('rechts'));
  baueUnten(document.getElementById('unten'));

  an('einst', (teil = {}) => {
    wendeEinstAn();
    if ('sprache' in teil) { setzeSprache(Z.einst.sprache); folgeSprache(); melde('sprache'); aktualisiereLeiste(); zeichne(); melde('datei'); }
  });
  dunkelSystem.addEventListener('change', () => { wendeEinstAn(); melde('bild'); });
  an('hinweis', zeigeHinweis);
  document.querySelector('.schublade-schleier')?.addEventListener('click', () => html.removeAttribute('data-schublade'));
  tasten();
  installiereDateiwege();

  // Schaltung: Adressparameter, sonst letzte Sitzung
  const bsp = q.get('beispiel');
  if (q.get('probe')) ladeSchaltung(PROBE.schaltung, { oszi: PROBE.oszi, zeiger: PROBE.zeiger, sim: PROBE.sim });
  else if (bsp) { const [ber, id] = bsp.split('/'); ladeBeispiel(ber, id, { fragen: false }); }
  else if (!q.has('leer')) {
    const a = ladeAuto();
    if (a && a.s.bauteile.length) {
      try { ersetze(a.s, { geaendert: true }); Z.simOpt = a.simOpt ?? {}; Z.oszi = (a.oszi ?? []).filter((k) => Z.s.bauteile.some((b) => b.id === k.bid)); Z.zeigerWahl = (a.zeiger ?? []).filter((k) => Z.s.bauteile.some((b) => b.id === k.bid)); erneuereBeispielBezug(a.beispiel); melde('kanaele'); zeigeHinweis(t('autosaveGeladen')); requestAnimationFrame(einpassen); }
      catch (e) { console.warn(e); }
    }
  }
  melde('bild'); melde('datei');
  if (q.get('bibliothek') && q.get('bibliothek') !== '0') oeffneBibliothek();
  if (!Z.s.bauteile.length) requestAnimationFrame(() => { const r = document.getElementById('flaeche').getBoundingClientRect(); zoome(1, r.width / 2, r.height / 2); einpassen(); });
}

let hinweisZeit = null;
function zeigeHinweis(text, dauer = 2600) {
  const h = document.getElementById('hinweis'); if (!h) return;
  h.textContent = text; h.hidden = false; clearTimeout(hinweisZeit); hinweisZeit = setTimeout(() => { h.hidden = true; }, dauer);
}

function tasten() {
  addEventListener('keydown', (e) => {
    if (imFeld(e)) { if (e.key === 'Escape') e.target.blur(); return; }
    if (bibliothekOffen() || document.querySelector('.dialog-schleier')) return;   // eigene Tasten
    const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase();
    let ok = true;
    if (mod && k === 'z' && !e.shiftKey) rueckgaengig();
    else if (mod && (k === 'y' || (k === 'z' && e.shiftKey))) wiederholen();
    else if (mod && k === 'c') kopiere();
    else if (mod && k === 'x') ausschneiden();
    else if (mod && k === 'v') einfuegen();
    else if (mod && k === 'a') alleWaehlen();
    else if (mod && k === 's' && e.shiftKey) speichernUnter();
    else if (mod && k === 's') speichern();
    else if (mod && k === 'e') zeigeExportDialog();
    else if (mod && k === 'o') oeffnen();
    else if (mod && k === 'p') drucke();
    else if (mod && e.altKey && k === 'n') neu();
    else if (mod) ok = false;
    else if (e.key === '?' || k === 'f1') zeigeHilfe();
    else if (k === 'b' && !e.altKey) oeffneBibliothek();
    else if (k === 'r') drehe();
    else if (k === 'm') spiegle();
    else if (k === 'delete' || k === 'backspace') loesche();
    else if (k === 'enter') { if (!beendeFolgeWennAktiv()) umschalten(); }
    else if (k === '.') schritt();
    else if (k === 'w') setzeWerkzeug(Z.werkzeug === 'draht' ? 'auswahl' : 'draht');
    else if (k === 'v' || k === 'a') setzeWerkzeug('auswahl');
    else if (k === 'h') setzeWerkzeug('hand');
    else if (k === '+' || k === '=') { const r = document.getElementById('flaeche').getBoundingClientRect(); zoome(1.25, r.width / 2, r.height / 2); }
    else if (k === '-') { const r = document.getElementById('flaeche').getBoundingClientRect(); zoome(0.8, r.width / 2, r.height / 2); }
    else if (k === '0') einpassen();
    else if (k === 'escape') {
      if (fuehrtVor()) beendeVorfuehrung(true);
      else if (Z.platzieren) setzePlatzieren(null);
      else if (!brichFolgeAb()) { if (html.dataset.schublade) html.removeAttribute('data-schublade'); else { Z.auswahl.clear(); melde('auswahl'); } }
      aktualisiereLeiste();
    } else ok = false;
    if (ok) e.preventDefault();
  });
}
function beendeFolgeWennAktiv() { if (folgeAktiv()) { beendeFolge(); return true; } return false; }

start();

// Offline-Betrieb nur auf der veröffentlichten Seite (https), nicht beim lokalen Entwickeln
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
