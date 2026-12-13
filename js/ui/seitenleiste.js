// Seitenleiste mit Reitern: Eigenschaften, Messwerte, Steckbrief, Beispiele.
import { bereiche, katalog, steckbriefe } from '../bereiche/index.js';
import { fmt, lies } from '../core/einheit.js';
import { Z, an, melde, aendere, speichereAuto, waehle } from './zustand.js';
import { t, nam, aktuelleSprache } from './texte.js';
import { schuetze, formel } from './formel.js';
import { zeile, zeigtWerte } from './messwerte.js';
import { drehe, spiegle, loesche, kopiere, insOszi, insZeiger, gewaehlteBauteile } from './aktionen.js';
import { ladeBeispiel } from './datei.js';
import { groesstwerte, istRest } from './zeichnen.js';
import { symbol } from './symbole.js';

const REITER = ['eigenschaften', 'messwerte', 'steckbrief', 'beispiele'];
let el = {}, letzteTabelle = 0;

export function baueSeitenleiste(wurzel) {
  wurzel.innerHTML = `<div class="leiste-kopf"><div class="reiter" role="tablist">${REITER.map((r) => `<button type="button" role="tab" data-reiter="${r}">${t(r)}</button>`).join('')}</div>
    <button type="button" class="schublade-zu" aria-label="${t('schliessen')}">✕</button></div>
    ${REITER.map((r) => `<section class="tafel" role="tabpanel" data-tafel="${r}" hidden></section>`).join('')}`;
  el = { wurzel };
  for (const r of REITER) el[r] = wurzel.querySelector(`[data-tafel="${r}"]`);
  wurzel.querySelectorAll('[data-reiter]').forEach((k) => k.addEventListener('click', () => zeigeReiter(k.dataset.reiter)));
  wurzel.querySelector('.schublade-zu').addEventListener('click', () => document.documentElement.removeAttribute('data-schublade'));
  an('reiter', (r) => { zeigeReiter(r); if (matchMedia('(max-width: 760px)').matches) document.documentElement.dataset.schublade = 'rechts'; });
  an('auswahl', () => { eigenschaften(); steckbrief(); });
  an('schaltung', ({ neu } = {}) => { if (!el.eigenschaften.contains(document.activeElement)) eigenschaften(); if (neu) beispiele(); messwerte(); });
  an('lauf', () => { eigenschaften(); messwerte(); });
  an('bild', () => { const j = performance.now(); if (j - letzteTabelle > 250) { letzteTabelle = j; messwerte(); } });
  an('steckbrief', (k) => { zeigeSteckbrief(k); });
  an('sprache', () => { wurzel.querySelectorAll('[data-reiter]').forEach((k) => { k.textContent = t(k.dataset.reiter); }); alles(); });
  zeigeReiter(Z.reiter);
  alles();
}
function alles() { eigenschaften(); messwerte(); steckbrief(); beispiele(); }

export function zeigeReiter(r) {
  Z.reiter = r;
  if (r === 'messwerte') requestAnimationFrame(messwerte);
  el.wurzel.querySelectorAll('[data-reiter]').forEach((k) => k.setAttribute('aria-selected', k.dataset.reiter === r ? 'true' : 'false'));
  for (const x of REITER) el[x].hidden = x !== r;
}

// ------------------------------------------------------------ Eigenschaften
function knopf(sym, text, fn, kl = '') { const k = document.createElement('button'); k.type = 'button'; k.className = 'knopf ' + kl; k.innerHTML = (sym ? symbol(sym) : '') + `<span>${schuetze(text)}</span>`; k.addEventListener('click', fn); return k; }

function eigenschaften() {
  const f = el.eigenschaften; f.innerHTML = '';
  const bt = gewaehlteBauteile(), dr = Z.s.draehte.filter((d) => Z.auswahl.has(d.id));
  if (!bt.length && !dr.length) {
    f.innerHTML = `<label class="feld"><span>${t('schaltungTitel')}</span><input type="text" class="titel" value="${schuetze(Z.s.titel ?? '')}"></label>
      <label class="feld"><span>${t('beschreibung')}</span><textarea class="beschreibung" rows="4">${schuetze(Z.s.beschreibung ?? '')}</textarea></label><p class="leise">${t('nichtsGewaehlt')}</p>`;
    f.querySelector('.titel').addEventListener('change', (e) => { aendere((s) => { s.titel = e.target.value; }, { neuBauen: false }); melde('datei'); });
    f.querySelector('.beschreibung').addEventListener('change', (e) => aendere((s) => { s.beschreibung = e.target.value.trim() || undefined; if (!s.beschreibung) delete s.beschreibung; }, { neuBauen: false }));
    return;
  }
  const reihe = document.createElement('div'); reihe.className = 'knopfreihe';
  if (bt.length + dr.length > 1 || !bt.length) {
    f.insertAdjacentHTML('beforeend', `<p><strong>${bt.length + dr.length > 1 ? t('mehrere', bt.length + dr.length) : t('draht')}</strong></p>`);
    if (bt.length) reihe.append(knopf('drehen', t('drehen'), drehe), knopf('spiegeln', t('spiegeln'), spiegle), knopf('kopieren', t('kopieren'), kopiere));
    reihe.append(knopf('loeschen', t('loeschen'), loesche, 'gefahr'));
    f.appendChild(reihe); return;
  }
  const b = bt[0], def = katalog[b.typ];
  if (!def) { f.innerHTML = `<p>${t('unbekannterTyp', schuetze(b.typ))}</p>`; f.appendChild(knopf('loeschen', t('loeschen'), loesche, 'gefahr')); return; }
  f.insertAdjacentHTML('beforeend', `<p class="bt-typ">${schuetze(nam(def.name))}</p>`);
  if (!def.ohneName) {
    const l = document.createElement('label'); l.className = 'feld';
    l.innerHTML = `<span>${t('name')}</span><input type="text" value="${schuetze(b.name ?? '')}" autocomplete="off" spellcheck="false">`;
    l.querySelector('input').addEventListener('change', (e) => { const v = e.target.value.trim(); if (v) aendere(() => { b.name = v; }); });
    f.appendChild(l);
  }
  for (const pd of def.param ?? []) f.appendChild(paramFeld(b, def, pd));
  if (def.bedien) f.insertAdjacentHTML('beforeend', `<p class="leise">${t('bedienHinweis')}</p>`);
  reihe.append(knopf('drehen', t('drehen'), drehe), knopf('spiegeln', t('spiegeln'), spiegle), knopf('kopieren', t('kopieren'), kopiere), knopf('loeschen', t('loeschen'), loesche, 'gefahr'));
  f.appendChild(reihe);
  if (def.netz && !def.masse) {
    const k = document.createElement('div'); k.className = 'kanalwahl';
    k.innerHTML = `<div><span>${symbol('oszi')} ${t('insOszi')}</span>${['u', 'i', 'p'].map((g) => `<button type="button" class="knopf klein" data-o="${g}">${g.toUpperCase()}</button>`).join('')}</div>
      <div><span>${symbol('zeiger')} ${t('insZeiger')}</span>${['u', 'i'].map((g) => `<button type="button" class="knopf klein" data-z="${g}">${g.toUpperCase()}</button>`).join('')}</div>`;
    k.querySelectorAll('[data-o]').forEach((x) => x.addEventListener('click', () => insOszi(b.id, x.dataset.o)));
    k.querySelectorAll('[data-z]').forEach((x) => x.addEventListener('click', () => insZeiger(b.id, x.dataset.z)));
    f.appendChild(k);
  }
}

// Parameter setzen; läuft die Simulation und ist der Parameter im Lauf änderbar, übernimmt sie ihn ohne Neuaufbau
function setzeParam(b, pd, v, { merken = true } = {}) {
  const imLauf = !!Z.sim && !!pd.lauf;
  aendere(() => { b.p[pd.id] = v; }, { merken, neuBauen: !imLauf });
  if (imLauf) Z.sim.setzeParameter(b.id, pd.id, v);
}

function paramFeld(b, def, pd) {
  const art = pd.art ?? 'zahl', sp = aktuelleSprache(), v = b.p?.[pd.id] ?? pd.std;
  const l = document.createElement('label'); l.className = 'feld';
  const titel = `<span>${schuetze(nam(pd.name))}${pd.einheit ? ` <em>(${schuetze(pd.einheit)})</em>` : ''}</span>`;
  if (art === 'wahl') {
    l.innerHTML = titel + `<select>${(pd.wahl ?? []).map((w) => `<option value="${schuetze(w.w)}"${w.w === v ? ' selected' : ''}>${schuetze(nam(w.name) || w.w)}</option>`).join('')}</select>`;
    l.querySelector('select').addEventListener('change', (e) => { const w = (pd.wahl ?? []).find((x) => String(x.w) === e.target.value); setzeParam(b, pd, w ? w.w : e.target.value); });
  } else if (art === 'bool') {
    l.classList.add('schalter-feld');
    l.innerHTML = `<input type="checkbox"${v ? ' checked' : ''}>` + titel;
    l.querySelector('input').addEventListener('change', (e) => setzeParam(b, pd, e.target.checked));
  } else if (art === 'text') {
    l.innerHTML = titel + `<input type="text" value="${schuetze(v ?? '')}">`;
    l.querySelector('input').addEventListener('change', (e) => setzeParam(b, pd, e.target.value));
  } else {
    l.innerHTML = titel + `<input type="text" inputmode="decimal" autocomplete="off" spellcheck="false" value="${schuetze(fmt(v, pd.einheit ?? '', 4, sp))}"><small class="fehlertext" aria-live="polite"></small>`;
    const inp = l.querySelector('input'), fehler = l.querySelector('.fehlertext');
    inp.addEventListener('change', () => {
      const x = lies(inp.value);
      let msg = '';
      if (!Number.isFinite(x)) msg = t('ungueltig');
      else if (pd.min !== undefined && x < pd.min) msg = t('bereichMin', fmt(pd.min, pd.einheit ?? '', 3, sp));
      else if (pd.max !== undefined && x > pd.max) msg = t('bereichMax', fmt(pd.max, pd.einheit ?? '', 3, sp));
      fehler.textContent = msg; inp.classList.toggle('fehler', !!msg);
      if (msg) return;
      setzeParam(b, pd, x);
      inp.value = fmt(x, pd.einheit ?? '', 4, sp);
      if (rg) rg.value = x;
    });
    inp.addEventListener('focus', () => inp.select());
    let rg = null;
    if (pd.regler) {
      const weit = 2 * Math.abs(Number(v) || 0);                         // Bereich wächst mit, wenn das Beispiel einen größeren Wert mitbringt
      const lo = pd.min == null ? 0 : Math.min(pd.min, -weit), hi = Math.max(pd.max ?? Math.max(1, 2 * Math.abs(pd.std)), weit);
      rg = document.createElement('input'); rg.type = 'range'; rg.min = lo; rg.max = hi; rg.step = (hi - lo) / 200; rg.value = v; rg.className = 'regler';
      rg.setAttribute('aria-label', nam(pd.name));
      let gemerkt = false;
      rg.addEventListener('input', () => {
        const x = +rg.value;
        if (!gemerkt) { Z.verlauf.merke(Z.s); gemerkt = true; }
        b.p[pd.id] = x; inp.value = fmt(x, pd.einheit ?? '', 4, sp);
        if (Z.sim) { if (pd.lauf) Z.sim.setzeParameter(b.id, pd.id, x); else melde('schaltung', { neuBauen: true }); }
        melde('bild');
      });
      rg.addEventListener('change', () => { gemerkt = false; Z.geaendert = true; speichereAuto(); if (!Z.sim) melde('schaltung', { neuBauen: false }); });
      l.appendChild(rg);
    }
  }
  return l;
}

// ------------------------------------------------------------ Messwerte
function messwerte() {
  const f = el.messwerte; if (f.hidden && !document.documentElement.classList.contains('druckt')) return;
  f.innerHTML = messwertTabelle();
  f.querySelectorAll('tr[data-id]').forEach((tr) => tr.addEventListener('click', () => waehle([tr.dataset.id])));
}
// Messwerte als Daten (auch für Export und PDF): { spalten: [[Kopf, Schlüssel, Einheit], …], zeilen: [{ b, z }], hinweis } oder null
export function messwertDaten() {
  const sim = Z.sim, sp = aktuelleSprache();
  if (!sim) return null;
  const max = groesstwerte(sim, Z.s, katalog);
  const wechsel = sim.modus === 'wechsel';
  const spalten = wechsel ? [[['U', 'U', 'V'], ['I', 'I', 'A'], ['φ', 'phi', '°']], [['P', 'P', 'W'], ['Q', 'Q', 'var'], ['S', 'S', 'VA'], ['cos φ', 'cos', '']]] : [[['U', 'U', 'V'], ['I', 'I', 'A'], ['P', 'P', 'W']]];
  const daten = []; let quelle = false, art = 'gleich';
  for (const b of Z.s.bauteile) {
    const def = katalog[b.typ]; if (!zeigtWerte(def)) continue;
    const z = zeile(sim, b, def); if (!z) continue;
    if (def.quelle) quelle = true; art = z.art; daten.push({ b, z });
  }
  if (!daten.length) return null;
  const wert = (z, g, e) => (g === 'cos' ? (z.cos == null ? '–' : fmt(z.cos, '', 3, sp)) : z[g] == null ? '–' : fmt(istRest(z[g], max[g]) ? 0 : z[g], e, 3, sp));
  const hinweis = `${art === 'eff' ? t('mwEff') : art === 'augen' ? t('mwAugen') : ''} ${quelle ? t('mwHinweisQuelle') : ''}`.trim();
  return { spalten, zeilen: daten, wert, hinweis };
}
export function messwertTabelle() {
  const d = messwertDaten();
  if (!d) return `<p class="leise">${t('keineMesswerte')}</p>`;
  const tabellen = d.spalten.map((sp_) => `<div class="tabelle-huelle"><table class="messwerte"><thead><tr><th>${t('mwBauteil')}</th>${sp_.map(([k]) => `<th>${k}</th>`).join('')}</tr></thead><tbody>`
    + d.zeilen.map(({ b, z }) => `<tr data-id="${b.id}"${Z.auswahl.has(b.id) ? ' class="gewaehlt"' : ''}><th>${schuetze(b.name ?? '')}</th>${sp_.map(([, g, e]) => `<td>${d.wert(z, g, e)}</td>`).join('')}</tr>`).join('')
    + '</tbody></table></div>').join('');
  return tabellen + `<p class="leise klein">${d.hinweis}</p>`;
}

// ------------------------------------------------------------ Steckbrief
// Oben der aktuelle Steckbrief (gewähltes Bauteil, sonst Thema des geladenen Beispiels oder Wahl aus der Liste),
// darunter alle Steckbriefe nach Bereich gegliedert und durchsuchbar – auch Themen ohne eigenes Bauteil.
let sbAktuell = null, sbSuche = '';
const bauteilSteckbriefe = () => new Set(Object.values(katalog).map((d) => d.steckbrief).filter(Boolean));
const sbText = (x) => x?.[aktuelleSprache()] ?? x?.de;
export function zeigeSteckbrief(schluessel) { if (schluessel && steckbriefe[schluessel]) { sbAktuell = schluessel; steckbrief(); } }

export function steckbriefArtikel(k, ersatzTitel = '') {
  const x = sbText(steckbriefe[k]); if (!x) return '';
  const teil = (f, titel, kl = '') => (x[f] ? `<h4>${t(titel)}</h4><p class="${kl}">${formel(x[f])}</p>` : '');
  return `<article class="steckbrief"><h3>${formel(x.titel ?? ersatzTitel)}</h3>${teil('was', 'sbWas')}${teil('formel', 'sbFormel', 'formel')}${teil('verhalten', 'sbVerhalten')}${teil('einsatz', 'sbEinsatz')}${teil('fehler', 'sbFehler')}</article>`;
}
function steckbrief() {
  const f = el.steckbrief, b = gewaehlteBauteile()[0], def = b && katalog[b.typ];
  let oben = '';
  if (def && def.steckbrief && steckbriefe[def.steckbrief]) { sbAktuell = def.steckbrief; oben = steckbriefArtikel(def.steckbrief, nam(def.name)); }
  else if (def) oben = `<h3>${schuetze(nam(def.name))}</h3><p class="leise">${t('keinSteckbrief')}</p>`;
  else if (sbAktuell && steckbriefe[sbAktuell]) oben = steckbriefArtikel(sbAktuell);
  else oben = `<p class="leise">${t('steckbriefWaehlen')}</p>`;
  const suche = f.querySelector('.sb-suche');
  const offen = new Set([...f.querySelectorAll('details.bereich[open]')].map((d) => d.dataset.ber));
  f.innerHTML = `<div class="sb-oben">${oben}</div><h3 class="sb-alle">${t('sbAlle')}</h3>
    <input type="search" class="sb-suche" placeholder="${t('sbSuche')}" aria-label="${t('sbSuche')}" value="${schuetze(sbSuche)}" autocomplete="off" spellcheck="false">
    <div class="sb-liste"></div>`;
  const inp = f.querySelector('.sb-suche');
  inp.addEventListener('input', () => {
    sbSuche = inp.value; sbListe(f.querySelector('.sb-liste'), offen);
    // Treffer sichtbar machen: Suchfeld an den oberen Rand der Seitenleiste rollen
    if (sbSuche.trim()) f.querySelector('.sb-alle')?.scrollIntoView({ block: 'start' });
  });
  if (suche && document.activeElement === suche) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  sbListe(f.querySelector('.sb-liste'), offen);
}
function sbListe(ziel, offen = new Set()) {
  const mitBauteil = bauteilSteckbriefe(), q = sbSuche.trim().toLowerCase();
  const passt = (k) => { if (!q) return true; const x = sbText(steckbriefe[k]) ?? {}; return [x.titel, x.was, x.formel, x.verhalten, x.einsatz, k].join(' ').toLowerCase().includes(q); };
  let html = '';
  for (const ber of bereiche) {
    const ks = Object.keys(ber.steckbriefe ?? {}).filter(passt); if (!ks.length) continue;
    const eintrag = (k) => `<li><button type="button" class="sb-eintrag${k === sbAktuell ? ' aktuell' : ''}" data-sb="${schuetze(k)}">${formel(sbText(steckbriefe[k])?.titel ?? k)}</button></li>`;
    const themen = ks.filter((k) => !mitBauteil.has(k)), teile = ks.filter((k) => mitBauteil.has(k));
    const auf = q || offen.has(ber.id) || ks.includes(sbAktuell);
    html += `<details class="bereich" data-ber="${ber.id}"${auf ? ' open' : ''}><summary>${schuetze(nam(ber.name))} <span class="zahl">${ks.length}</span></summary>`
      + (themen.length ? `<h5>${t('sbThemen')}</h5><ul class="sb-gruppe">${themen.map(eintrag).join('')}</ul>` : '')
      + (teile.length ? `<h5>${t('sbBauteile')}</h5><ul class="sb-gruppe">${teile.map(eintrag).join('')}</ul>` : '') + '</details>';
  }
  ziel.innerHTML = html || `<p class="leise">${t('sbKeineTreffer')}</p>`;
  ziel.querySelectorAll('[data-sb]').forEach((k) => k.addEventListener('click', () => {
    sbAktuell = k.dataset.sb;
    if (gewaehlteBauteile().length) waehle([]); else steckbrief();
    el.steckbrief.scrollTop = 0;
  }));
}

// ------------------------------------------------------------ Beispiele
function beispiele() {
  const f = el.beispiele, mit = bereiche.filter((b) => b.beispiele?.length);
  const kopf = `<div class="knopfreihe bib-einstieg"><button type="button" class="knopf haupt" data-bib-oeffnen>${symbol('buch')}<span>${t('bibOeffnen')}</span></button></div>`;
  if (!mit.length) { f.innerHTML = kopf + `<p class="leise">${t('keineBeispiele')}</p>`; f.querySelector('[data-bib-oeffnen]').addEventListener('click', bibOeffnen); return; }
  f.innerHTML = kopf + mit.map((ber) => `<details class="bereich"><summary>${schuetze(nam(ber.name))} <span class="zahl">${ber.beispiele.length}</span></summary>`
    + ber.beispiele.map((bsp) => `<div class="beispiel"><h4>${schuetze(nam(bsp.titel))}</h4>${bsp.text ? `<p>${formel(nam(bsp.text))}</p>` : ''}`
      + `${bsp.frage ? `<p class="frage"><strong>${t('frage')}:</strong> ${formel(nam(bsp.frage))}</p>` : ''}`
      + `<div class="knopfreihe"><button type="button" class="knopf" data-ber="${ber.id}" data-bsp="${schuetze(bsp.id)}">${t('bspLaden')}</button>`
      + (bsp.steckbrief && steckbriefe[bsp.steckbrief] ? `<button type="button" class="knopf" data-zeige-sb="${schuetze(bsp.steckbrief)}">${t('steckbrief')}</button>` : '') + '</div></div>').join('') + '</details>').join('');
  f.querySelectorAll('[data-zeige-sb]').forEach((k) => k.addEventListener('click', () => { if (gewaehlteBauteile().length) waehle([]); zeigeSteckbrief(k.dataset.zeigeSb); zeigeReiter('steckbrief'); }));
  f.querySelectorAll('[data-bsp]').forEach((k) => k.addEventListener('click', () => { if (ladeBeispiel(k.dataset.ber, k.dataset.bsp)) document.documentElement.removeAttribute('data-schublade'); }));
  f.querySelector('[data-bib-oeffnen]').addEventListener('click', bibOeffnen);
}
function bibOeffnen() {
  document.documentElement.removeAttribute('data-schublade');
  import('./bibliothek.js').then((m) => m.oeffneBibliothek());
}
