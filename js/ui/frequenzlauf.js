// Gemeinsamer Zustand von Bode-Diagramm und Ortskurve: Auswahl (Eingang, Ausgang, Bereich), Rechnung bei jeder
// Änderung der Schaltung, gemeinsamer Ablesepunkt, Auswahlleiste und Kennwerttabelle als HTML.
import { katalog } from '../bereiche/index.js';
import { lies, fmt } from '../core/einheit.js';
import { Z, an, melde } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { schuetze, formel } from './formel.js';
import { vorgabeWahl, wahlPasst, rechneWahl, kandidaten, kennwertZeilen, fehlerText } from './frequenzwahl.js';

// wahl: Auswahl · erg: Ergebnis · cursor: Ablesestelle (Frequenz bzw. Kreisfrequenz) · asym: Asymptoten zeigen
Z.fq = { wahl: null, erg: null, cursor: null, asym: false, neu: true, schmutz: true };
const sichtbar = () => Z.einst.unten && Z.einst.ansichten.some((a) => a === 'bode' || a === 'ortskurve');

let zeit = null;
export function planeFrequenz(neu = false) {
  if (neu) Z.fq.neu = true;
  Z.fq.schmutz = true;
  clearTimeout(zeit);
  zeit = setTimeout(() => { if (sichtbar()) rechneFrequenz(); }, 40);
}
/// Rechnet, wenn nötig (auch für den Export ohne sichtbare Ansicht)
export function stelleFrequenzSicher() { if (Z.fq.schmutz) rechneFrequenz(); return Z.fq.erg; }

export function rechneFrequenz() {
  const s = Z.s, bode = Z.beispiel?.bode ?? null;
  if (Z.fq.neu || !wahlPasst(s, katalog, Z.fq.wahl)) {
    const ausBeispiel = bode ? vorgabeWahl(s, katalog, bode) : null;
    Z.fq.wahl = ausBeispiel && (Z.fq.neu || wahlPasst(s, katalog, ausBeispiel)) ? ausBeispiel : vorgabeWahl(s, katalog);
    if (Z.fq.neu) Z.fq.cursor = null;
  }
  Z.fq.neu = false; Z.fq.schmutz = false;
  Z.fq.erg = rechneWahl(s, katalog, Z.fq.wahl);
  melde('frequenz');
}
export function setzeWahl(teil) { if (!Z.fq.wahl) return; Object.assign(Z.fq.wahl, teil); rechneFrequenz(); }
export function setzeCursor(x) { Z.fq.cursor = x; melde('frequenzCursor'); }

an('schaltung', ({ neu } = {}) => planeFrequenz(!!neu));
an('datei', () => planeFrequenz());
an('einst', () => { if (Z.fq.schmutz && sichtbar()) planeFrequenz(); });
an('sprache', () => melde('frequenz'));

// ------------------------------------------------------------ Auswahlleiste
const opt = (werte, wahl) => werte.map((n) => `<option value="${schuetze(n)}"${n === wahl ? ' selected' : ''}>${schuetze(n)}</option>`).join('');

/// HTML der Auswahl (Eingang, Ausgang, Kreis offen/geschlossen, Bereich); mitAsym: Knopf „Asymptoten“
export function wahlHtml(mitAsym) {
  const w = Z.fq.wahl, sp = aktuelleSprache();
  if (!w) return '';
  const k = kandidaten(Z.s, katalog), regel = w.art === 'regel', einheit = regel ? 's⁻¹' : 'Hz';
  const min = regel ? w.wmin : w.fmin, max = regel ? w.wmax : w.fmax;
  return `<label class="klein-feld"><span class="wort">${t('fqEingang')}</span> <select data-fq="ein" aria-label="${t('fqEingang')}">${opt(k.ein, regel ? w.ein : w.quelle)}</select></label>
    <label class="klein-feld"><span class="wort">${t('fqAusgang')}</span> <select data-fq="aus" aria-label="${t('fqAusgang')}">${opt(k.aus, regel ? w.aus : w.aus?.name)}</select>${regel ? ''
      : `<select data-fq="groesse" aria-label="${t('fqAusgang')}"><option value="u"${w.aus?.groesse !== 'i' ? ' selected' : ''}>U</option><option value="i"${w.aus?.groesse === 'i' ? ' selected' : ''}>I</option></select>`}</label>
    ${regel ? `<button type="button" class="knopf klein" data-fq-offen aria-pressed="${w.offen ? 'true' : 'false'}" title="${t('fqKreisWahl')}">${t(w.offen ? 'fqOffen' : 'fqGeschlossen')}</button>` : ''}
    <label class="klein-feld"><span class="wort">${t('fqVon')}</span> <input type="text" class="fq-bereich" data-fq="min" inputmode="decimal" aria-label="${t('fqVon')}" value="${schuetze(fmt(min, einheit, 3, sp))}"></label>
    <label class="klein-feld"><span class="wort">${t('fqBis')}</span> <input type="text" class="fq-bereich" data-fq="max" inputmode="decimal" aria-label="${t('fqBis')}" value="${schuetze(fmt(max, einheit, 3, sp))}"></label>
    ${mitAsym ? `<button type="button" class="knopf klein" data-fq-asym aria-pressed="${Z.fq.asym ? 'true' : 'false'}">${t('fqAsymptoten')}</button>` : ''}`;
}

/// Ereignisse der Auswahlleiste an einen Behälter binden
export function bindeWahl(behaelter) {
  behaelter.addEventListener('change', (e) => {
    const f = e.target.dataset?.fq, w = Z.fq.wahl; if (!f || !w) return;
    const regel = w.art === 'regel';
    if (f === 'ein') setzeWahl(regel ? { ein: e.target.value } : { quelle: e.target.value });
    else if (f === 'aus') setzeWahl(regel ? { aus: e.target.value } : { aus: { ...w.aus, name: e.target.value } });
    else if (f === 'groesse') setzeWahl({ aus: { ...w.aus, groesse: e.target.value } });
    else if (f === 'min' || f === 'max') {
      const v = lies(e.target.value), a = regel ? 'w' : 'f', neu = { [a + 'min']: w[a + 'min'], [a + 'max']: w[a + 'max'] };
      neu[a + f] = v;
      if (v > 0 && neu[a + 'max'] > neu[a + 'min'] * 1.01 && neu[a + 'max'] / neu[a + 'min'] <= 1e9) setzeWahl(neu);
      else { e.target.setCustomValidity(t('fqBereich')); e.target.reportValidity(); setTimeout(() => e.target.setCustomValidity(''), 1500); melde('frequenz'); }
    }
  });
  behaelter.addEventListener('click', (e) => {
    if (e.target.closest('[data-fq-offen]')) setzeWahl({ offen: !Z.fq.wahl.offen });
    else if (e.target.closest('[data-fq-asym]')) { Z.fq.asym = !Z.fq.asym; melde('frequenz'); }
  });
}

/// Kennwerttabelle als HTML
export function kennwertHtml() {
  const erg = Z.fq.erg;
  if (!erg || erg.fehler) return '';
  const { zeilen, hinweise } = kennwertZeilen(erg, aktuelleSprache());
  return `<table class="fq-tabelle"><caption>${t('fqKennwerte')}</caption><tbody>`
    + zeilen.map(([a, b]) => `<tr><th scope="row">${formel(a)}</th><td>${formel(b)}</td></tr>`).join('') + '</tbody></table>'
    + hinweise.map((h) => `<p class="fq-hinweis leise">${formel(h)}</p>`).join('');
}

/// Text für die leere Fläche (keine Auswahl oder Fehler)
export function leerText() {
  if (!Z.fq.wahl) return t('fqKeineWahl');
  return fehlerText(Z.fq.erg);
}
