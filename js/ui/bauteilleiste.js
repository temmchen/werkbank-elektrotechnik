// Bauteilleiste: Bereich → Gruppe → Bauteil, mit Suche und Vorschaubild aus zeichne().
// Setzen: Ziehen auf die Arbeitsfläche oder Antippen und danach auf die Fläche tippen.
import { bereiche, katalog } from '../bereiche/index.js';
import { an, Z } from './zustand.js';
import { t, nam } from './texte.js';
import { schuetze } from './formel.js';
import { setzePlatzieren, fallenLassen } from './flaeche.js';

let wurzel = null, liste = null, suche = null, geist = null;
const offeneBereiche = new Set(['basis']);

export function vorschauSvg(def) {
  const b = { id: 'v', typ: def.typ, x: 0, y: 0, dreh: 0, name: '', p: Object.fromEntries((def.param ?? []).map((q) => [q.id, q.std])), z: {} };
  let inh = ''; try { inh = def.zeichne(b, null) ?? ''; } catch { inh = ''; }
  const [x1, y1, x2, y2] = def.box ?? [-20, -20, 20, 20], r = 6;
  return `<svg class="vorschau-bt" viewBox="${x1 - r} ${y1 - r} ${x2 - x1 + 2 * r} ${y2 - y1 + 2 * r}" aria-hidden="true">${inh}</svg>`;
}

export function baueBauteilleiste(el) {
  wurzel = el;
  el.innerHTML = `<div class="leiste-kopf"><h2>${t('bauteile')}</h2><button type="button" class="schublade-zu" aria-label="${t('schliessen')}">✕</button></div>
    <input type="search" class="suche" placeholder="${t('suche')}" aria-label="${t('suche')}">
    <div class="bt-liste" role="list"></div>`;
  liste = el.querySelector('.bt-liste'); suche = el.querySelector('.suche');
  suche.addEventListener('input', fuelle);
  el.querySelector('.schublade-zu').addEventListener('click', () => document.documentElement.removeAttribute('data-schublade'));
  liste.addEventListener('pointerdown', ziehStart);
  liste.addEventListener('keydown', (e) => { const k = e.target.closest?.('[data-typ]'); if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); waehleTyp(k.dataset.typ); } });
  an('sprache', () => { el.querySelector('h2').textContent = t('bauteile'); suche.placeholder = t('suche'); fuelle(); });
  fuelle();
}

function fuelle() {
  const q = (suche.value ?? '').trim().toLowerCase();
  let html = '', treffer = 0;
  for (const ber of bereiche) {
    if (!ber.bauteile.length && !ber.auch?.length) continue;
    const passt = (d) => !q || [d.name?.de, d.name?.fr, d.typ, d.kb].some((x) => String(x ?? '').toLowerCase().includes(q));
    const gruppen = (ber.gruppen?.length ? ber.gruppen : [{ id: null, name: ber.name }]).map((g) => ({ g, teile: ber.bauteile.filter((d) => (g.id == null || d.gruppe === g.id) && passt(d)) }));
    const ohne = ber.bauteile.filter((d) => passt(d) && !(ber.gruppen ?? []).some((g) => g.id === d.gruppe));
    if (ber.gruppen?.length && ohne.length) gruppen.push({ g: { name: { de: 'Weitere', fr: 'Autres' } }, teile: ohne });
    // Grundbauteile, die zu diesem Bereich gehören, stehen unter denselben Gruppennamen wie bei den Grundbauteilen
    for (const g of ber.auchGruppen ?? []) gruppen.push({ g, teile: (ber.auch ?? []).filter((d) => d.gruppe === g.id && passt(d)) });
    const zahl = gruppen.reduce((n, x) => n + x.teile.length, 0); if (!zahl) continue;
    treffer += zahl;
    const offen = q || offeneBereiche.has(ber.id);
    html += `<details class="bereich" data-bereich="${ber.id}"${offen ? ' open' : ''}><summary>${schuetze(nam(ber.name))}</summary>`;
    for (const { g, teile } of gruppen) {
      if (!teile.length) continue;
      html += `<div class="gruppe"><h3>${schuetze(nam(g.name))}</h3><div class="kacheln">`;
      for (const d of teile) html += `<button type="button" class="bt-kachel${Z.platzieren === d.typ ? ' gewaehlt' : ''}" role="listitem" data-typ="${schuetze(d.typ)}" title="${schuetze(nam(d.name))}">${vorschauSvg(d)}<span>${schuetze(nam(d.name))}</span></button>`;
      html += '</div></div>';
    }
    html += '</details>';
  }
  liste.innerHTML = treffer ? html : `<p class="leise">${t('keineTreffer')}</p>`;
  liste.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) offeneBereiche.add(d.dataset.bereich); else offeneBereiche.delete(d.dataset.bereich); }));
}

function waehleTyp(typ) {
  setzePlatzieren(Z.platzieren === typ ? null : typ);
  liste.querySelectorAll('.bt-kachel').forEach((k) => k.classList.toggle('gewaehlt', k.dataset.typ === Z.platzieren));
  if (Z.platzieren) document.documentElement.removeAttribute('data-schublade');
}

// Ziehen aus der Leiste: ab 8 px Bewegung erscheint ein Geist; Loslassen über der Fläche setzt das Bauteil
function ziehStart(e) {
  const k = e.target.closest('[data-typ]'); if (!k || e.button > 0) return;
  const typ = k.dataset.typ, x0 = e.clientX, y0 = e.clientY; let zieht = false;
  try { k.setPointerCapture(e.pointerId); } catch { /* egal */ }
  const bewege = (ev) => {
    if (!zieht && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8) {
      // senkrechtes Wischen mit dem Finger scrollt die Liste
      if (ev.pointerType === 'touch' && Math.abs(ev.clientY - y0) > Math.abs(ev.clientX - x0)) { aufraeumen(); return; }
      zieht = true; geist = document.createElement('div'); geist.className = 'zieh-geist'; geist.innerHTML = vorschauSvg(katalog[typ]); document.body.appendChild(geist);
      k.setPointerCapture?.(ev.pointerId);
    }
    if (zieht) { geist.style.left = ev.clientX + 'px'; geist.style.top = ev.clientY + 'px'; }
  };
  const los = (ev) => {
    aufraeumen();
    if (zieht) { if (fallenLassen(typ, ev.clientX, ev.clientY)) document.documentElement.removeAttribute('data-schublade'); }
    else if (ev.type === 'pointerup') waehleTyp(typ);
  };
  const aufraeumen = () => { k.removeEventListener('pointermove', bewege); k.removeEventListener('pointerup', los); k.removeEventListener('pointercancel', los); geist?.remove(); geist = null; };
  k.addEventListener('pointermove', bewege); k.addEventListener('pointerup', los); k.addEventListener('pointercancel', los);
}
export const aktualisiereLeiste = () => liste && fuelle();
