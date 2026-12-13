// Bibliothek: bildschirmfüllende Ansicht aller Beispiele (Gliederung Bereich → Thema, Suche, Filter, Sortierung,
// Kacheln mit Vorschaubild, Detail mit Öffnen/Starten/Export, Favoriten, Mehrfachauswahl → Sammel-PDF) und
// „Meine Schaltungen“ (eigene Schaltungen im Browser, Zuletzt geöffnet, Sammeldatei).
import { bereiche, katalog, steckbriefe } from '../bereiche/index.js';
import { Z, an, hinweis } from './zustand.js';
import { t, nam, aktuelleSprache } from './texte.js';
import { schuetze, formel } from './formel.js';
import { symbol } from './symbole.js';
import { schaltungSvg } from './zeichnen.js';
import { grenzen } from './geometrie.js';
import { eintraege, filtere, sortiere, gliedere, bauteilListe } from './bibliothek-logik.js';
import { eigene, loescheEigene, benenneEigene, sammelDatei, zuletzt, favoriten, schalteFavorit, liesSammlung, importiereEigene, DateiFehler } from './wbe.js';
import { ladeBeispiel, oeffneDaten, oeffneZuletzt, inBibliothekAblegen, ablegen, darfVerwerfen } from './datei.js';
import { zeigeExportDialog, quelleBeispiel } from './export.js';
import { steckbriefArtikel } from './seitenleiste.js';
import { vorfuehren } from './ablauf.js';

const html = document.documentElement;
const F = { frage: '', bereich: null, thema: null, stufen: new Set(), nurFavoriten: false, nurBode: false, sort: 'reihe', ansicht: 'alle' };
let el = null, liste = [], sichtbar = [], beobachter = null, auswahl = null;
const bildCache = new Map();

// ------------------------------------------------------------ Vorschaubild
/// Vorschau-SVG einer Schaltung (Farben aus dem Stil der Seite, daher hell und dunkel passend)
export function vorschauSvg(s, { gross = false } = {}) {
  if (!s?.bauteile?.length) return `<div class="bib-leer-bild">${symbol('bauteile')}</div>`;
  let teile;
  try { teile = schaltungSvg(s, katalog, { exportiert: true, ohneWerte: !gross, sprache: aktuelleSprache() }); } catch { return ''; }
  const g = grenzen(s, katalog, 24);
  if (teile.rahmen) { const r = teile.rahmen; g[0] = Math.min(g[0], r[0] - 6); g[1] = Math.min(g[1], r[1] - 6); g[2] = Math.max(g[2], r[2] + 6); g[3] = Math.max(g[3], r[3] + 6); }
  return `<svg class="vorschau-svg${gross ? ' gross' : ''}" viewBox="${g[0]} ${g[1]} ${g[2] - g[0]} ${g[3] - g[1]}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">`
    + `<g>${teile.draehte}</g><g>${teile.bauteile}</g><g>${teile.punkte}</g></svg>`;
}
function bildFuer(schluessel, s) {
  if (!bildCache.has(schluessel)) bildCache.set(schluessel, vorschauSvg(s));
  return bildCache.get(schluessel);
}

// ------------------------------------------------------------ Aufbau
export const bibliothekOffen = () => html.hasAttribute('data-bibliothek');

export function oeffneBibliothek(ansicht = null) {
  if (!el) baue();
  if (ansicht) F.ansicht = ansicht;
  html.setAttribute('data-bibliothek', '');
  el.wurzel.hidden = false;
  liste = eintraege(bereiche, katalog, aktuelleSprache());
  zeichneAlles();
  requestAnimationFrame(() => { if (!matchMedia('(pointer: coarse)').matches) el.suche.focus(); });
}
export function schliesseBibliothek() {
  if (!el) return;
  html.removeAttribute('data-bibliothek'); el.wurzel.hidden = true; schliesseDetail();
}

function baue() {
  const w = document.createElement('div');
  w.className = 'bib'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-labelledby', 'bib-titel');
  document.body.appendChild(w);
  el = { wurzel: w };
  w.addEventListener('click', klick);
  w.addEventListener('input', (e) => { if (e.target.matches('.bib-suche')) { F.frage = e.target.value; inhalt(); gliederung(); } });
  w.addEventListener('change', (e) => {
    if (e.target.matches('.bib-sort')) { F.sort = e.target.value; inhalt(); }
    if (e.target.matches('.bib-import')) importiere(e.target);
  });
  w.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!el.detail.hidden) schliesseDetail(); else if (auswahl) { auswahl = null; zeichneAlles(); } else schliesseBibliothek(); }
  });
  an('sprache', () => { if (bibliothekOffen()) { bildCache.clear(); liste = eintraege(bereiche, katalog, aktuelleSprache()); zeichneAlles(); } });
  an('eigene', () => { if (bibliothekOffen() && F.ansicht === 'meine') { gliederung(); inhalt(); } });
}

function zeichneAlles() {
  const w = el.wurzel;
  w.innerHTML = `<header class="bib-kopf">
      <h2 id="bib-titel">${symbol('buch')}<span>${t('bibliothek')}</span></h2>
      <input type="search" class="bib-suche" placeholder="${t('bibSuche')}" aria-label="${t('bibSuche')}" value="${schuetze(F.frage)}" autocomplete="off" spellcheck="false" enterkeyhint="search">
      <div class="bib-filter" role="group" aria-label="${t('bibStufe')}">
        ${[1, 2, 3].map((s) => `<button type="button" class="knopf klein chip" data-stufe="${s}" aria-pressed="${F.stufen.has(s)}" title="${t('stufe' + s)}"><b>${s}</b> <span>${t('stufe' + s)}</span></button>`).join('')}
        <button type="button" class="knopf klein chip" data-fav aria-pressed="${F.nurFavoriten}">★ <span>${t('favoriten')}</span></button>
        <button type="button" class="knopf klein chip" data-bode aria-pressed="${F.nurBode}" title="${t('fqBodeFilter')}"><b>Bode</b></button>
        <label class="wahl"><span class="nur-leser">${t('sortierung')}</span><select class="bib-sort"><option value="reihe"${F.sort === 'reihe' ? ' selected' : ''}>${t('sortReihe')}</option><option value="name"${F.sort === 'name' ? ' selected' : ''}>${t('sortName')}</option></select></label>
        <button type="button" class="knopf klein" data-auswahl aria-pressed="${!!auswahl}">${t('mehrfach')}</button>
      </div>
      <button type="button" class="knopf klein zu" data-zu aria-label="${t('schliessen')} (Esc)">${symbol('zu')}</button>
    </header>
    <div class="bib-rumpf">
      <nav class="bib-gliederung" aria-label="${t('bibGliederung')}"></nav>
      <main class="bib-inhalt" tabindex="-1"></main>
    </div>
    <div class="bib-leiste" hidden></div>
    <section class="bib-detail" hidden role="dialog" aria-modal="true" aria-labelledby="bib-detail-titel"></section>`;
  el.suche = w.querySelector('.bib-suche'); el.nav = w.querySelector('.bib-gliederung'); el.inhalt = w.querySelector('.bib-inhalt');
  el.detail = w.querySelector('.bib-detail'); el.leiste = w.querySelector('.bib-leiste');
  gliederung(); inhalt();
}

const aktuellerFilter = () => ({ ...F, favoriten: favoriten() });

function gliederung() {
  const ohneOrt = filtere(liste, { ...aktuellerFilter(), bereich: null, thema: null });
  const g = gliedere(ohneOrt), nE = eigene().length;
  const eintrag = (art, txt, zahl, attr, aktiv, kl = '') => `<li><button type="button" class="bib-ort ${kl}" ${attr} aria-current="${aktiv ? 'true' : 'false'}"><span>${schuetze(txt)}</span><span class="zahl">${zahl}</span></button></li>`;
  let h = '<ul>' + eintrag('alle', t('bibAlle'), ohneOrt.length, 'data-ort="alle"', F.ansicht === 'alle' && !F.bereich, 'stark')
    + eintrag('meine', t('meine'), nE, 'data-ort="meine"', F.ansicht === 'meine', 'stark') + '</ul>';
  for (const b of g) {
    const offen = F.bereich === b.id || F.frage || g.length <= 3;
    h += `<details class="bib-bereich"${offen ? ' open' : ''}><summary><button type="button" class="bib-ort" data-bereich="${b.id}" aria-current="${F.ansicht === 'alle' && F.bereich === b.id && !F.thema}"><span>${schuetze(b.name)}</span><span class="zahl">${b.zahl}</span></button></summary><ul>`
      + b.themen.map((th) => eintrag('thema', th.name, th.zahl, `data-bereich="${b.id}" data-thema="${schuetze(th.key)}"`, F.ansicht === 'alle' && F.bereich === b.id && F.thema === th.key)).join('') + '</ul></details>';
  }
  el.nav.innerHTML = h;
}

function inhalt() {
  if (beobachter) beobachter.disconnect();
  el.wurzel.querySelectorAll('[data-stufe]').forEach((k) => k.setAttribute('aria-pressed', String(F.stufen.has(+k.dataset.stufe))));
  el.wurzel.querySelector('[data-fav]')?.setAttribute('aria-pressed', String(F.nurFavoriten));
  el.wurzel.querySelector('[data-bode]')?.setAttribute('aria-pressed', String(F.nurBode));
  if (F.ansicht === 'meine') { meineAnsicht(); leiste(); return; }
  sichtbar = sortiere(filtere(liste, aktuellerFilter()), F.sort, aktuelleSprache());
  const fav = favoriten();
  const ort = F.bereich ? liste.find((e) => e.ber.id === F.bereich) : null;
  const ueber = ort ? (F.thema ? `${ort.bereichName} › ${liste.find((e) => e.ber.id === F.bereich && e.themaKey === F.thema)?.thema ?? ''}` : ort.bereichName) : t('bibAlle');
  let h = `<div class="bib-inhalt-kopf"><h3>${schuetze(ueber)} <span class="leise">${t('treffer', sichtbar.length)}</span></h3>`
    + (sichtbar.length ? `<button type="button" class="knopf klein" data-sammel="liste">${symbol('export')}<span>${t('alsPdfAlle', sichtbar.length)}</span></button>` : '') + '</div>';
  if (!sichtbar.length) h += `<p class="leise bib-nichts">${liste.length ? t('bibKeine') : t('keineBeispiele')}</p>`;
  h += '<ul class="bib-kacheln">' + sichtbar.map((e) => {
    const gew = auswahl?.has(e.schluessel);
    return `<li class="kachel${gew ? ' gewaehlt' : ''}" data-key="${schuetze(e.schluessel)}">
      <button type="button" class="kachel-knopf" data-detail="${schuetze(e.schluessel)}" aria-label="${schuetze(e.titel)}">
        <div class="kachel-bild" data-bild="${schuetze(e.schluessel)}"></div>
        <div class="kachel-text"><strong>${schuetze(e.titel)}</strong><span class="leise">${schuetze(e.bereichName)} · ${schuetze(e.thema)}</span></div>
      </button>
      ${e.stufe ? `<span class="stufe s${e.stufe}" title="${t('stufe' + e.stufe)}">${e.stufe}</span>` : ''}
      ${e.bode ? `<span class="bode-marke" title="${t('bode')}">Bode</span>` : ''}
      <button type="button" class="stern" data-stern="${schuetze(e.schluessel)}" aria-pressed="${fav.has(e.schluessel)}" aria-label="${t('favorit')}">${fav.has(e.schluessel) ? '★' : '☆'}</button>
      ${auswahl ? `<input type="checkbox" class="kachel-wahl" data-wahl="${schuetze(e.schluessel)}"${gew ? ' checked' : ''} aria-label="${t('waehlen')}">` : ''}
    </li>`;
  }).join('') + '</ul>';
  el.inhalt.innerHTML = h;
  // Vorschaubilder erst, wenn die Kachel sichtbar wird
  beobachter = new IntersectionObserver((ein) => {
    for (const x of ein) {
      if (!x.isIntersecting) continue;
      const d = x.target, e = liste.find((y) => y.schluessel === d.dataset.bild);
      if (e) d.innerHTML = bildFuer(e.schluessel, e.bsp.schaltung);
      beobachter.unobserve(d);
    }
  }, { root: el.inhalt, rootMargin: '300px' });
  el.inhalt.querySelectorAll('[data-bild]').forEach((d) => beobachter.observe(d));
  leiste();
}

function leiste() {
  if (!auswahl) { el.leiste.hidden = true; return; }
  el.leiste.hidden = false;
  el.leiste.innerHTML = `<span>${t('gewaehlt', auswahl.size)}</span>
    <button type="button" class="knopf klein" data-alle-waehlen>${t('alleWaehlen')}</button>
    <button type="button" class="knopf klein haupt" data-sammel="auswahl"${auswahl.size ? '' : ' disabled'}>${symbol('export')}<span>${t('alsPdf')}</span></button>
    <button type="button" class="knopf klein" data-auswahl-ende>${t('fertig')}</button>`;
}

// ------------------------------------------------------------ Meine Schaltungen
function meineAnsicht() {
  const l = eigene(), z = zuletzt();
  let h = `<div class="bib-inhalt-kopf"><h3>${t('meine')} <span class="leise">${t('treffer', l.length)}</span></h3>
    <div class="knopfreihe">
      <button type="button" class="knopf klein" data-ablegen${Z.s.bauteile.length ? '' : ' disabled'}>${symbol('speichern')}<span>${t('ablegen')}</span></button>
      <button type="button" class="knopf klein" data-sammel-datei${l.length ? '' : ' disabled'}>${symbol('export')}<span>${t('sammelSichern')}</span></button>
      <label class="knopf klein datei-knopf">${symbol('oeffnen')}<span>${t('importieren')}</span><input type="file" class="bib-import" accept=".wbe,.json,application/json" multiple hidden></label>
    </div></div>`;
  if (!l.length) h += `<p class="leise bib-nichts">${t('meineLeer')}</p>`;
  h += '<ul class="bib-kacheln">' + l.map((e) => `<li class="kachel eigen" data-eigen="${e.id}">
      <button type="button" class="kachel-knopf" data-eigen-oeffnen="${e.id}" aria-label="${schuetze(e.name)}">
        <div class="kachel-bild" data-eigen-bild="${e.id}"></div>
        <div class="kachel-text"><strong>${schuetze(e.name)}</strong><span class="leise">${new Date(e.datum).toLocaleString(aktuelleSprache() === 'fr' ? 'fr-LU' : 'de-LU', { dateStyle: 'short', timeStyle: 'short' })}</span></div>
      </button>
      <div class="kachel-aktionen">
        <button type="button" class="knopf klein" data-eigen-start="${e.id}" title="${t('oeffnenStarten')}">${symbol('start')}</button>
        <button type="button" class="knopf klein" data-eigen-name="${e.id}" title="${t('umbenennen')}">${symbol('stift')}</button>
        <button type="button" class="knopf klein" data-eigen-datei="${e.id}" title="${t('alsDatei')}">${symbol('speichern')}</button>
        <button type="button" class="knopf klein gefahr" data-eigen-weg="${e.id}" title="${t('loeschen')}">${symbol('loeschen')}</button>
      </div></li>`).join('') + '</ul>';
  if (z.length) {
    h += `<h3 class="bib-zwischen">${t('zuletzt')}</h3><ol class="bib-zuletzt">` + z.map((e, i) => `<li><button type="button" class="bib-ort" data-zuletzt="${i}"><span>${schuetze(e.name)}</span><span class="leise">${new Date(e.datum).toLocaleString(aktuelleSprache() === 'fr' ? 'fr-LU' : 'de-LU', { dateStyle: 'short', timeStyle: 'short' })}</span></button></li>`).join('') + '</ol>';
  }
  el.inhalt.innerHTML = h;
  beobachter = new IntersectionObserver((ein) => {
    for (const x of ein) {
      if (!x.isIntersecting) continue;
      const e = l.find((y) => y.id === x.target.dataset.eigenBild);
      if (e) { try { const r = liesSammlung(e.daten)[0]; x.target.innerHTML = vorschauSvg(r.daten.schaltung ?? r.daten); } catch { /* egal */ } }
      beobachter.unobserve(x.target);
    }
  }, { root: el.inhalt, rootMargin: '300px' });
  el.inhalt.querySelectorAll('[data-eigen-bild]').forEach((d) => beobachter.observe(d));
}

async function importiere(inp) {
  const fs = [...(inp.files ?? [])]; let n = 0;
  for (const f of fs) {
    try { n += importiereEigene(liesSammlung(await f.text(), katalog)).length; }
    catch (e) { hinweis(t(e instanceof DateiFehler && e.art === 'fremd' ? 'dateiFremd' : 'dateiFehler', f.name), 5000); }
  }
  if (n) hinweis(t('importiert', n), 4000);
  meineAnsicht(); gliederung();
}

// ------------------------------------------------------------ Detail
function detail(schluessel) {
  const e = liste.find((x) => x.schluessel === schluessel); if (!e) return;
  const b = e.bsp, fav = favoriten().has(e.schluessel), sp = aktuelleSprache();
  const teile = bauteilListe(b.schaltung, katalog, sp);
  const sb = b.steckbrief && steckbriefe[b.steckbrief] ? steckbriefArtikel(b.steckbrief) : '';
  el.detail.innerHTML = `<div class="bib-detail-karte">
    <header><button type="button" class="knopf klein" data-detail-zu aria-label="${t('zurueck')}">${symbol('zurueckPfeil')}<span>${t('zurueck')}</span></button>
      <span class="raum"></span>
      <button type="button" class="stern gross" data-stern="${schuetze(e.schluessel)}" aria-pressed="${fav}" aria-label="${t('favorit')}">${fav ? '★' : '☆'}</button></header>
    <div class="bib-detail-rumpf">
      <div class="bib-detail-bild">${vorschauSvg(b.schaltung, { gross: true })}</div>
      <div class="bib-detail-text">
        <h2 id="bib-detail-titel">${schuetze(e.titel)}</h2>
        <p class="leise">${schuetze(e.bereichName)} · ${schuetze(e.thema)}${e.stufe ? ` · ${t('stufe')} ${e.stufe} (${t('stufe' + e.stufe)})` : ''}</p>
        <div class="knopfreihe">
          <button type="button" class="knopf haupt" data-oeffnen="${schuetze(e.schluessel)}" data-lauf="1">${symbol('start')}<span>${t('oeffnenStarten')}</span></button>
          <button type="button" class="knopf" data-oeffnen="${schuetze(e.schluessel)}">${symbol('oeffnen')}<span>${t('oeffnenNur')}</span></button>
          <button type="button" class="knopf" data-export="${schuetze(e.schluessel)}">${symbol('export')}<span>${t('alsBildPdf')}</span></button>
          ${b.ablauf?.length ? `<button type="button" class="knopf" data-vorfuehren="${schuetze(e.schluessel)}">${symbol('vorfuehren')}<span>${t('vorfuehren')}</span></button>` : ''}
        </div>
        ${b.text ? `<p>${formel(nam(b.text))}</p>` : ''}
        ${b.frage ? `<p class="frage"><strong>${t('frageWas')}</strong> ${formel(nam(b.frage))}</p>` : ''}
        ${teile.length ? `<h3>${t('bauteileListe')}</h3><ul class="bib-teile">${teile.map((x) => `<li><span>${schuetze(x.name)}</span>${x.namen.length ? ` <span class="leise">${schuetze(x.namen.join(', '))}</span>` : ''}</li>`).join('')}</ul>` : ''}
        ${b.stichworte?.length ? `<p class="leise klein">${t('stichworte')}: ${schuetze(b.stichworte.join(', '))}</p>` : ''}
        ${sb ? `<h3>${t('steckbrief')}</h3>${sb}` : ''}
      </div>
    </div></div>`;
  el.detail.hidden = false;
  el.detail.querySelector('[data-oeffnen]').focus();
}
function schliesseDetail() { if (el?.detail) { el.detail.hidden = true; el.detail.innerHTML = ''; } }

// ------------------------------------------------------------ Klicks
function klick(e) {
  const z = (sel) => e.target.closest(sel);
  let k;
  if (z('[data-zu]')) { schliesseBibliothek(); return; }
  if ((k = z('[data-stufe]'))) { const s = +k.dataset.stufe; if (F.stufen.has(s)) F.stufen.delete(s); else F.stufen.add(s); gliederung(); inhalt(); return; }
  if (z('[data-fav]')) { F.nurFavoriten = !F.nurFavoriten; gliederung(); inhalt(); return; }
  if (z('[data-bode]')) { F.nurBode = !F.nurBode; gliederung(); inhalt(); return; }
  if ((k = z('[data-auswahl]'))) { auswahl = auswahl ? null : new Set(); F.ansicht = 'alle'; gliederung(); inhalt(); k.setAttribute('aria-pressed', String(!!auswahl)); return; }
  if (z('[data-auswahl-ende]')) { auswahl = null; el.wurzel.querySelector('[data-auswahl]')?.setAttribute('aria-pressed', 'false'); inhalt(); return; }
  if (z('[data-alle-waehlen]')) { auswahl = new Set(sichtbar.map((x) => x.schluessel)); inhalt(); return; }
  if ((k = z('[data-ort]'))) { F.ansicht = k.dataset.ort; F.bereich = null; F.thema = null; gliederung(); inhalt(); el.inhalt.scrollTop = 0; return; }
  if ((k = z('[data-bereich]'))) {
    e.preventDefault();
    F.ansicht = 'alle'; F.bereich = k.dataset.bereich; F.thema = k.dataset.thema ?? null;
    gliederung(); inhalt(); el.inhalt.scrollTop = 0; return;
  }
  if ((k = z('[data-stern]'))) {
    const an_ = schalteFavorit(k.dataset.stern);
    el.wurzel.querySelectorAll(`[data-stern="${CSS.escape(k.dataset.stern)}"]`).forEach((s) => { s.setAttribute('aria-pressed', String(an_)); s.textContent = an_ ? '★' : '☆'; });
    if (F.nurFavoriten) { gliederung(); inhalt(); }
    return;
  }
  if ((k = z('[data-wahl]'))) { const s = k.dataset.wahl; if (k.checked) auswahl.add(s); else auswahl.delete(s); k.closest('.kachel').classList.toggle('gewaehlt', k.checked); leiste(); return; }
  if ((k = z('[data-detail]'))) {
    if (auswahl) { const s = k.dataset.detail; if (auswahl.has(s)) auswahl.delete(s); else auswahl.add(s); const li = k.closest('.kachel'); li.classList.toggle('gewaehlt', auswahl.has(s)); const c = li.querySelector('.kachel-wahl'); if (c) c.checked = auswahl.has(s); leiste(); return; }
    detail(k.dataset.detail); return;
  }
  if (z('[data-detail-zu]')) { schliesseDetail(); return; }
  if ((k = z('[data-oeffnen]'))) {
    const [ber, id] = k.dataset.oeffnen.split('/');
    if (ladeBeispiel(ber, id, { lauf: !!k.dataset.lauf })) schliesseBibliothek();
    return;
  }
  if ((k = z('[data-vorfuehren]'))) {
    const [ber, id] = k.dataset.vorfuehren.split('/');
    if (ladeBeispiel(ber, id, { lauf: false })) { schliesseBibliothek(); requestAnimationFrame(() => vorfuehren()); }
    return;
  }
  if ((k = z('[data-export]'))) { const x = liste.find((y) => y.schluessel === k.dataset.export); if (x) zeigeExportDialog({ quelle: quelleBeispiel(x.bsp) }); return; }
  if ((k = z('[data-sammel]'))) {
    const wahl = k.dataset.sammel === 'auswahl' ? sichtbar.filter((x) => auswahl?.has(x.schluessel)) : sichtbar;
    if (wahl.length) zeigeExportDialog({ sammel: wahl.map((x) => quelleBeispiel(x.bsp)), name: F.thema ? wahl[0].thema : t('sammelTitel') });
    return;
  }
  // Meine Schaltungen
  if (z('[data-ablegen]')) { const n = prompt(t('ablegenName'), Z.s.titel || t('unbenannt')); if (n !== null) { inBibliothekAblegen(n.trim() || null); meineAnsicht(); gliederung(); } return; }
  if (z('[data-sammel-datei]')) { ablegen(new Blob([JSON.stringify(sammelDatei(), null, 1)], { type: 'application/json' }), t('sammelDateiname') + '.wbe'); return; }
  if ((k = z('[data-eigen-oeffnen]')) || (k = z('[data-eigen-start]'))) {
    const id = k.dataset.eigenOeffnen ?? k.dataset.eigenStart, x = eigene().find((y) => y.id === id); if (!x) return;
    if (oeffneDaten(x.daten, { name: x.name, eigeneId: x.id, lauf: !!k.dataset.eigenStart })) schliesseBibliothek();
    return;
  }
  if ((k = z('[data-eigen-name]'))) { const x = eigene().find((y) => y.id === k.dataset.eigenName); const n = x && prompt(t('umbenennen'), x.name); if (n && n.trim()) { benenneEigene(x.id, n.trim()); meineAnsicht(); } return; }
  if ((k = z('[data-eigen-datei]'))) { const x = eigene().find((y) => y.id === k.dataset.eigenDatei); if (x) ablegen(new Blob([JSON.stringify(x.daten, null, 1)], { type: 'application/json' }), x.name.replace(/[\\/:*?"<>|]+/g, '_') + '.wbe'); return; }
  if ((k = z('[data-eigen-weg]'))) { const x = eigene().find((y) => y.id === k.dataset.eigenWeg); if (x && confirm(t('loeschenFrage', x.name))) { loescheEigene(x.id); meineAnsicht(); gliederung(); } return; }
  if ((k = z('[data-zuletzt]'))) { const x = zuletzt()[+k.dataset.zuletzt]; if (x && darfVerwerfen()) { Z.geaendert = false; if (oeffneZuletzt(x)) schliesseBibliothek(); } return; }
}
