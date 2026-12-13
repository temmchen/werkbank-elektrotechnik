// Obere Leiste: Datei, Rückgängig, Lauf, Tempo, Betriebsart, Sprache, Ansicht.
import { fmt } from '../core/einheit.js';
import { Z, an, melde, setzeEinst, rueckgaengig, wiederholen } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { symbol } from './symbole.js';
import { zeigeMenue } from './menue.js';
import { neu, oeffnen, speichern } from './datei.js';
import { exportierePng, exportiereSvg, drucke } from './export.js';
import { umschalten, schritt, zuruecksetzen, TEMPI, baue, istEchtzeit } from './lauf.js';
import { einpassen } from './flaeche.js';
import { schuetze } from './formel.js';

let el = {};
const k = (id, sym, titel, extra = '') => `<button type="button" class="ik" data-k="${id}" title="${titel}" aria-label="${titel}" ${extra}>${symbol(sym)}<span class="ik-text">${titel}</span></button>`;

export function baueLeiste(wurzel) {
  el.wurzel = wurzel;
  baue_();
  an('sprache', baue_);
  an('lauf', status); an('bild', zeit); an('schaltung', status); an('einst', status);
}
function baue_() {
  const w = el.wurzel;
  w.innerHTML = `
    <div class="gruppe-l">
      ${k('links', 'bauteile', t('bauteile'), 'data-schmal')}
      <span class="marke">${t('titel')}</span>
      ${k('datei', 'menue', t('datei'), 'aria-haspopup="menu"')}
      ${k('zurueck', 'zurueck', t('rueckgaengig') + ' (⌘Z)')}
      ${k('vor', 'vor', t('wiederholen') + ' (⇧⌘Z)')}
    </div>
    <div class="gruppe-m">
      ${k('lauf', 'start', t('start') + ' (↵)', 'data-haupt')}
      ${k('schritt', 'schritt', t('schritt') + ' (.)')}
      ${k('reset', 'reset', t('zuruecksetzen'))}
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
  w.querySelector('[data-k="datei"]').addEventListener('click', (e) => zeigeMenue(0, 0, [
    { text: t('neu'), aktion: neu, kuerzel: '⌘N' }, { text: t('oeffnen'), aktion: oeffnen, kuerzel: '⌘O' }, { text: t('speichern'), aktion: speichern, kuerzel: '⌘S' },
    { trenner: true }, { text: t('exportPng'), aktion: exportierePng }, { text: t('exportSvg'), aktion: exportiereSvg }, { text: t('drucken'), aktion: drucke, kuerzel: '⌘P' },
  ], { anker: e.currentTarget }));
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
  zeit();
}
function zeit() {
  const z = el.wurzel?.querySelector('.zeit'); if (!z) return;
  const s = Z.sim ? `t = ${fmt(Z.sim.t, 's', 3, aktuelleSprache())} · ${t(Z.sim.modus)}${istEchtzeit(Z.sim) ? ' · ' + t('echtzeit') : ''}` : '';
  if (z.textContent !== s) z.textContent = s;
}

// Kurze eingebaute Hilfe: Bedienung in zehn Zeilen und die Tastenkürzel (Esc, Klick daneben oder ✕ schließt)
export function zeigeHilfe() {
  if (document.querySelector('.hilfe-schleier')) return;
  const zeilen = t('hilfeZeilen').split('|'), kuerzel = t('hilfeKuerzel').split(';').map((z) => z.split('|'));
  const s = document.createElement('div'); s.className = 'hilfe-schleier';
  s.innerHTML = `<div class="hilfe" role="dialog" aria-modal="true" aria-labelledby="hilfe-titel">
    <button type="button" class="knopf klein zu" aria-label="${t('schliessen')}">${symbol('zu')}</button>
    <h2 id="hilfe-titel">${t('hilfeTitel')}</h2><ol>${zeilen.map((z) => `<li>${schuetze(z)}</li>`).join('')}</ol>
    <h3>${t('kuerzel')}</h3><table>${kuerzel.map(([a, b]) => `<tr><td>${schuetze(a)}</td><td>${schuetze(b)}</td></tr>`).join('')}</table></div>`;
  const zu = () => { s.remove(); removeEventListener('keydown', taste, true); };
  const taste = (e) => { if (e.key === 'Escape' || e.key === '?') { e.preventDefault(); e.stopPropagation(); zu(); } };
  s.addEventListener('click', (e) => { if (e.target === s || e.target.closest('.zu')) zu(); });
  addEventListener('keydown', taste, true);
  document.body.appendChild(s);
  s.querySelector('.zu').focus();
}
