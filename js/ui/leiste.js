// Obere Leiste: Datei, Rückgängig, Lauf, Tempo, Betriebsart, Sprache, Ansicht.
import { fmt } from '../core/einheit.js';
import { Z, an, melde, setzeEinst, rueckgaengig, wiederholen } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { symbol } from './symbole.js';
import { zeigeMenue } from './menue.js';
import { neu, oeffnen, speichern, speichernUnter, inBibliothekAblegen, oeffneZuletzt, darfVerwerfen } from './datei.js';
import { drucke, zeigeExportDialog } from './export.js';
import { oeffneBibliothek } from './bibliothek.js';
import { zuletzt } from './wbe.js';
import { vorfuehren, fuehrtVor, hatAblauf } from './ablauf.js';
import { umschalten, schritt, zuruecksetzen, TEMPI, baue, istEchtzeit } from './lauf.js';
import { einpassen } from './flaeche.js';
import { schuetze } from './formel.js';

let el = {};
const k = (id, sym, titel, extra = '') => `<button type="button" class="ik" data-k="${id}" title="${titel}" aria-label="${titel}" ${extra}>${symbol(sym)}<span class="ik-text">${titel}</span></button>`;

export function baueLeiste(wurzel) {
  el.wurzel = wurzel;
  baue_();
  an('sprache', baue_);
  an('lauf', status); an('bild', zeit); an('schaltung', status); an('einst', status); an('datei', status); an('vorfuehrung', status);
}
function baue_() {
  const w = el.wurzel;
  w.innerHTML = `
    <div class="gruppe-l">
      ${k('links', 'bauteile', t('bauteile'), 'data-schmal')}
      <span class="marke">${t('titel')}</span>
      <button type="button" class="ik betont" data-k="bibliothek" title="${t('bibliothek')} (B)" aria-label="${t('bibliothek')} (B)">${symbol('buch')}<span class="ik-text">${t('bibliothek')}</span></button>
      ${k('datei', 'menue', t('datei'), 'aria-haspopup="menu"')}
      ${k('oeffnen', 'oeffnen', t('oeffnen') + ' (⌘O)', 'data-datei')}
      ${k('speichern', 'speichern', t('speichern') + ' (⌘S)', 'data-datei')}
      <span class="dok-titel" aria-live="polite"></span>
      ${k('zurueck', 'zurueck', t('rueckgaengig') + ' (⌘Z)')}
      ${k('vor', 'vor', t('wiederholen') + ' (⇧⌘Z)')}
    </div>
    <div class="gruppe-m">
      ${k('lauf', 'start', t('start') + ' (↵)', 'data-haupt')}
      ${k('schritt', 'schritt', t('schritt') + ' (.)')}
      ${k('reset', 'reset', t('zuruecksetzen'))}
      ${k('vorfuehren', 'vorfuehren', t('vorfuehren'), 'hidden')}
      <label class="wahl" title="${t('tempo')}"><span class="nur-leser">${t('tempo')}</span><select data-w="tempo">${TEMPI.map((x) => `<option value="${x}">×${String(x).replace('.', ',')}</option>`).join('')}</select></label>
      <label class="wahl" title="${t('betriebsart')}"><span class="nur-leser">${t('betriebsart')}</span><select data-w="modus">${['auto', 'gleich', 'wechsel', 'zeit'].map((m) => `<option value="${m}">${t(m)}</option>`).join('')}</select></label>
      <span class="zeit" aria-live="off"></span>
    </div>
    <div class="gruppe-r">
      <label class="wahl" title="${t('sprache')}"><span class="nur-leser">${t('sprache')}</span><select data-w="sprache"><option value="de">DE</option><option value="fr">FR</option></select></label>
      ${k('hilfe', 'hilfe', t('hilfe') + ' (?)', 'aria-haspopup="dialog"')}
      ${k('ansicht', 'auge', t('ansicht'), 'aria-haspopup="menu"')}
      ${k('rechts', 'seite', t('seitenleiste'), 'data-schmal')}
    </div>`;
  w.querySelector('[data-k="links"]').addEventListener('click', () => schublade('links'));
  w.querySelector('[data-k="rechts"]').addEventListener('click', () => schublade('rechts'));
  w.querySelector('[data-k="bibliothek"]').addEventListener('click', () => oeffneBibliothek());
  w.querySelector('[data-k="oeffnen"]').addEventListener('click', oeffnen);
  w.querySelector('[data-k="speichern"]').addEventListener('click', () => speichern());
  w.querySelector('[data-k="vorfuehren"]').addEventListener('click', vorfuehren);
  w.querySelector('[data-k="datei"]').addEventListener('click', (e) => {
    const z = zuletzt();
    zeigeMenue(0, 0, [
      { text: t('neu'), aktion: neu, kuerzel: '⌥⌘N' }, { text: t('oeffnen'), aktion: oeffnen, kuerzel: '⌘O' },
      { text: t('speichern'), aktion: () => speichern(), kuerzel: '⌘S' }, { text: t('speichernUnter'), aktion: speichernUnter, kuerzel: '⇧⌘S' },
      { text: t('inBibliothek'), aktion: () => inBibliothekAblegen(), aus: !Z.s.bauteile.length },
      { trenner: true }, { text: t('bibliothek'), aktion: () => oeffneBibliothek(), kuerzel: 'B' }, { text: t('meine'), aktion: () => oeffneBibliothek('meine') },
      { trenner: true }, { text: t('exportDialog'), aktion: () => zeigeExportDialog(), kuerzel: '⌘E' }, { text: t('drucken'), aktion: () => drucke(), kuerzel: '⌘P' },
      ...(z.length ? [{ trenner: true }, { titel: true, text: t('zuletzt') }, ...z.map((x) => ({ text: x.name, aktion: () => { if (darfVerwerfen()) { Z.geaendert = false; oeffneZuletzt(x); } } }))] : []),
    ], { anker: e.currentTarget });
  });
  w.querySelector('[data-k="hilfe"]').addEventListener('click', zeigeHilfe);
  w.querySelector('[data-k="zurueck"]').addEventListener('click', rueckgaengig);
  w.querySelector('[data-k="vor"]').addEventListener('click', wiederholen);
  w.querySelector('[data-k="lauf"]').addEventListener('click', umschalten);
  w.querySelector('[data-k="schritt"]').addEventListener('click', schritt);
  w.querySelector('[data-k="reset"]').addEventListener('click', zuruecksetzen);
  w.querySelector('[data-w="tempo"]').addEventListener('change', (e) => setzeEinst({ tempo: +e.target.value }));
  w.querySelector('[data-w="modus"]').addEventListener('change', (e) => { setzeEinst({ modus: e.target.value }); if (Z.sim) baue(); });
  w.querySelector('[data-w="sprache"]').addEventListener('change', (e) => setzeEinst({ sprache: e.target.value }));
  w.querySelector('[data-k="ansicht"]').addEventListener('click', (e) => zeigeMenue(0, 0, [
    { titel: true, text: t('thema') },
    ...['auto', 'hell', 'dunkel'].map((x) => ({ text: x === 'auto' ? t('themaAuto') : t(x), an: Z.einst.thema === x, aktion: () => setzeEinst({ thema: x }) })),
    { trenner: true },
    { text: t('beamer'), an: !!Z.einst.beamer, aktion: () => setzeEinst({ beamer: !Z.einst.beamer }) },
    { text: t('potential'), an: !!Z.einst.potential, aktion: () => { setzeEinst({ potential: !Z.einst.potential }); melde('bild'); } },
    { text: t('untenZeigen'), an: !!Z.einst.unten, aktion: () => setzeEinst({ unten: !Z.einst.unten }) },
    { text: t('einpassen'), aktion: einpassen, kuerzel: '0' },
  ], { anker: e.currentTarget }));
  status();
}
function schublade(seite) {
  const h = document.documentElement;
  if (h.dataset.schublade === seite) h.removeAttribute('data-schublade'); else h.dataset.schublade = seite;
}
function status() {
  const w = el.wurzel; if (!w) return;
  const lk = w.querySelector('[data-k="lauf"]');
  lk.innerHTML = symbol(Z.laeuft ? 'pause' : 'start') + `<span class="ik-text">${t(Z.laeuft ? 'pause' : 'start')}</span>`;
  lk.title = t(Z.laeuft ? 'pause' : 'start') + ' (↵)'; lk.setAttribute('aria-label', lk.title); lk.setAttribute('aria-pressed', Z.laeuft ? 'true' : 'false');
  w.querySelector('[data-k="zurueck"]').disabled = !Z.verlauf.kannZurueck;
  w.querySelector('[data-k="vor"]').disabled = !Z.verlauf.kannVor;
  w.querySelector('[data-w="tempo"]').value = String(Z.einst.tempo);
  w.querySelector('[data-w="modus"]').value = Z.einst.modus;
  w.querySelector('[data-w="sprache"]').value = aktuelleSprache();
  // Titel der Schaltung, ungespeicherte Änderungen mit Punkt
  const dt = w.querySelector('.dok-titel'), titel = Z.s.titel || t('unbenannt'), offen = Z.geaendert && Z.s.bauteile.length > 0;
  dt.textContent = (offen ? '● ' : '') + titel; dt.title = offen ? `${titel} – ${t('ungespeichert')}` : titel;
  document.title = (offen ? '● ' : '') + titel + ' – ' + t('titel');
  const vf = w.querySelector('[data-k="vorfuehren"]');
  vf.hidden = !hatAblauf();
  vf.setAttribute('aria-pressed', fuehrtVor() ? 'true' : 'false');
  vf.title = t(fuehrtVor() ? 'vorfuehrenStop' : 'vorfuehren'); vf.setAttribute('aria-label', vf.title);
  vf.querySelector('.ik-text').textContent = vf.title;
  zeit();
}
function zeit() {
  const z = el.wurzel?.querySelector('.zeit'); if (!z) return;
  const s = Z.sim ? `t = ${fmt(Z.sim.t, 's', 3, aktuelleSprache())} · ${t(Z.sim.modus)}${istEchtzeit(Z.sim) ? ' · ' + t('echtzeit') : ''}` : '';
  if (z.textContent !== s) z.textContent = s;
}

// Handbuch als PDF: online im Ordner handbuch/, in der Stick-Fassung im selben Ordner wie die Datei
function handbuchLinks() {
  const ort = globalThis.__WERKBANK_STICK === true ? '' : 'handbuch/';
  const fr = aktuelleSprache() === 'fr';
  const paare = [['Handbuch-Werkbank-Elektrotechnik.pdf', fr ? 'Manuel en allemand (PDF)' : 'Handbuch (PDF)'], ['Manuel-Werkbank-Elektrotechnik.pdf', fr ? 'Manuel (PDF)' : 'Handbuch französisch (PDF)']];
  if (fr) paare.reverse();
  return paare.map(([d, n]) => `<a href="${ort}${d}" target="_blank" rel="noopener">${n}</a>`).join(' · ');
}

// Kurze eingebaute Hilfe: Bedienung in zehn Zeilen und die Tastenkürzel (Esc, Klick daneben oder ✕ schließt)
export function zeigeHilfe() {
  if (document.querySelector('.hilfe-schleier')) return;
  const zeilen = t('hilfeZeilen').split('|'), kuerzel = t('hilfeKuerzel').split(';').map((z) => z.split('|'));
  const s = document.createElement('div'); s.className = 'hilfe-schleier';
  s.innerHTML = `<div class="hilfe" role="dialog" aria-modal="true" aria-labelledby="hilfe-titel">
    <button type="button" class="knopf klein zu" aria-label="${t('schliessen')}">${symbol('zu')}</button>
    <h2 id="hilfe-titel">${t('hilfeTitel')}</h2><ol>${zeilen.map((z) => `<li>${schuetze(z)}</li>`).join('')}</ol>
    <h3>${t('kuerzel')}</h3><table>${kuerzel.map(([a, b]) => `<tr><td>${schuetze(a)}</td><td>${schuetze(b)}</td></tr>`).join('')}</table>
    <p class="hilfe-handbuch">${handbuchLinks()}</p></div>`;
  const zu = () => { s.remove(); removeEventListener('keydown', taste, true); };
  const taste = (e) => { if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); e.stopPropagation(); zu(); } };
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.zu')) zu(); });
  addEventListener('keydown', taste, true);
  document.body.appendChild(s);
  s.querySelector('.zu').focus();
}
