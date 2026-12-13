// Arbeitsfläche: SVG mit Raster, Zoom und Verschieben, Setzen und Bewegen von Bauteilen, Drähte ziehen,
// Rahmenauswahl, Bedienen im Lauf, Kontextmenü. Pointer Events für Maus, Finger und Stift.
import { katalog } from '../bereiche/index.js';
import { neueId, pinLage } from '../core/schaltung.js';
import { Z, an, melde, aendere, waehle, speichereAuto } from './zustand.js';
import { t, aktuelleSprache, nam } from './texte.js';
import { raste, fuehre, ersteRichtung, vereinfache, naechsterPin, naechsterDraht, weltBox, boxSchnitt, inBox,
  offenePins, aufStrecke, grenzen, gleich, schluessel } from './geometrie.js';
import { schaltungSvg } from './zeichnen.js';
import { aktiveBauteile, bediene, meldungen } from './lauf.js';
import { setzeBauteil, veraendereMitDraehten, mitgehendeDraehte, drehe, spiegle, loesche, kopiere, insOszi, insZeiger } from './aktionen.js';
import { zeigeMenue, schliesseMenue } from './menue.js';
import { symbol } from './symbole.js';
import { schuetze } from './formel.js';

const NS = 'http://www.w3.org/2000/svg';
export const ansicht = { x: 0, y: 0, z: 1 };
let el = {}, aktion = null, folge = null, leertaste = false, lang = null, schwebe = null;
const finger = new Map();

export function baueFlaeche(wurzel) {
  wurzel.innerHTML = `
    <svg id="zeichnung" xmlns="${NS}" role="img" aria-label="${t('titel')}">
      <defs><pattern id="raster" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="1.3" class="rasterpunkt"/><circle cx="20" cy="0" r="1.3" class="rasterpunkt"/><circle cx="0" cy="20" r="1.3" class="rasterpunkt"/><circle cx="20" cy="20" r="1.3" class="rasterpunkt"/></pattern></defs>
      <g id="welt"><rect id="rasterflaeche" fill="url(#raster)"/><g id="e-draehte"></g><g id="e-bauteile"></g><g id="e-punkte"></g><g id="e-pins"></g><g id="e-oben"></g></g>
    </svg>
    <div id="meldungen" aria-live="polite"></div>
    <div id="platzhinweis" hidden></div>
    <div class="flaechen-werkzeuge" role="toolbar">
      <button type="button" data-wz="auswahl" title="${t('wzAuswahl')}" aria-label="${t('wzAuswahl')}">${symbol('auswahl')}</button>
      <button type="button" data-wz="draht" title="${t('wzDraht')} (W)" aria-label="${t('wzDraht')}">${symbol('draht')}</button>
      <button type="button" data-wz="hand" title="${t('wzHand')}" aria-label="${t('wzHand')}">${symbol('hand')}</button>
      <span class="trenn"></span>
      <button type="button" data-zoom="1.25" title="${t('zoomEin')} (+)" aria-label="${t('zoomEin')}">${symbol('plus')}</button>
      <button type="button" data-zoom="0.8" title="${t('zoomAus')} (−)" aria-label="${t('zoomAus')}">${symbol('minus')}</button>
      <button type="button" data-einpassen title="${t('einpassen')} (0)" aria-label="${t('einpassen')}">${symbol('einpassen')}</button>
    </div>`;
  el = { wurzel, svg: wurzel.querySelector('svg'), welt: wurzel.querySelector('#welt'), raster: wurzel.querySelector('#rasterflaeche'),
    draehte: wurzel.querySelector('#e-draehte'), bauteile: wurzel.querySelector('#e-bauteile'), punkte: wurzel.querySelector('#e-punkte'),
    pins: wurzel.querySelector('#e-pins'), oben: wurzel.querySelector('#e-oben'), meldungen: wurzel.querySelector('#meldungen'),
    platz: wurzel.querySelector('#platzhinweis') };
  wurzel.querySelectorAll('[data-wz]').forEach((k) => k.addEventListener('click', () => setzeWerkzeug(k.dataset.wz)));
  wurzel.querySelectorAll('[data-zoom]').forEach((k) => k.addEventListener('click', () => { const r = el.svg.getBoundingClientRect(); zoome(+k.dataset.zoom, r.width / 2, r.height / 2); }));
  wurzel.querySelector('[data-einpassen]').addEventListener('click', einpassen);
  const s = el.svg;
  s.addEventListener('pointerdown', unten);
  s.addEventListener('pointermove', bewege);
  s.addEventListener('pointerup', oben);
  s.addEventListener('pointercancel', abbruch);
  s.addEventListener('wheel', rad, { passive: false });
  s.addEventListener('contextmenu', (e) => { e.preventDefault(); kontext(e); });
  s.addEventListener('dblclick', (e) => { if (folge) beendeFolge(); else { const id = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-id]')?.dataset.id; if (id) melde('reiter', 'eigenschaften'); } });
  new ResizeObserver(() => { setzeAnsicht(); }).observe(wurzel);
  addEventListener('keydown', (e) => { if (e.code === 'Space' && !imFeld(e)) { if (!leertaste) { leertaste = true; el.wurzel.classList.add('schieben'); } e.preventDefault(); } });
  addEventListener('keyup', (e) => { if (e.code === 'Space') { leertaste = false; el.wurzel.classList.remove('schieben'); } });
  an('bild', zeichne); an('auswahl', zeichne); an('einst', zeichne);
  an('lauf', () => { el.wurzel.classList.toggle('laeuft', !!Z.sim); zeichne(); });
  setzeWerkzeug(Z.werkzeug);
  setzeAnsicht();
}
export const imFeld = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? '') || e.target?.isContentEditable;

export function setzeWerkzeug(w) {
  Z.werkzeug = w; folge = null; zeichneOben();
  el.wurzel.querySelectorAll('[data-wz]').forEach((k) => k.setAttribute('aria-pressed', k.dataset.wz === w ? 'true' : 'false'));
  el.wurzel.dataset.werkzeug = w;
}
export function setzePlatzieren(typ) {
  Z.platzieren = typ; folge = null;
  el.platz.hidden = !typ;
  if (typ) el.platz.textContent = t('platzierenHinweis', nam(katalog[typ]?.name));
}

// ------------------------------------------------------------ Ansicht
function setzeAnsicht() {
  if (!el.svg) return;
  const { x, y, z } = ansicht;
  el.welt.setAttribute('transform', `translate(${x} ${y}) scale(${z})`);
  const r = el.svg.getBoundingClientRect(), w0 = -x / z, h0 = -y / z;
  el.raster.setAttribute('x', Math.floor(w0 / 20) * 20 - 20); el.raster.setAttribute('y', Math.floor(h0 / 20) * 20 - 20);
  el.raster.setAttribute('width', r.width / z + 60); el.raster.setAttribute('height', r.height / z + 60);
  el.raster.style.display = z < 0.35 ? 'none' : '';
}
export function zoome(f, sx, sy) {
  const z = Math.min(6, Math.max(0.15, ansicht.z * f)); f = z / ansicht.z;
  ansicht.x = sx - (sx - ansicht.x) * f; ansicht.y = sy - (sy - ansicht.y) * f; ansicht.z = z; setzeAnsicht();
}
export function einpassen() {
  const r = el.svg.getBoundingClientRect(); if (!r.width || !r.height) return;
  let [x1, y1, x2, y2] = grenzen(Z.s, katalog, 30);
  // Beschriftungen gehören mit ins Bild
  const rb = beschriftungsRahmen; if (rb) { x1 = Math.min(x1, rb[0]); y1 = Math.min(y1, rb[1]); x2 = Math.max(x2, rb[2]); y2 = Math.max(y2, rb[3]); }
  x1 -= 30; y1 -= 30; x2 += 30; y2 += 30;
  if (!Z.s.bauteile.length && !Z.s.draehte.length) { ansicht.z = 1; ansicht.x = r.width / 2; ansicht.y = r.height / 2; setzeAnsicht(); return; }
  const z = Math.min(Math.max(1.6, r.width / 1100), Math.max(0.2, Math.min(r.width / (x2 - x1), r.height / (y2 - y1))));
  ansicht.z = z; ansicht.x = r.width / 2 - ((x1 + x2) / 2) * z; ansicht.y = r.height / 2 - ((y1 + y2) / 2) * z; setzeAnsicht();
}
function weltVon(e) { const r = el.svg.getBoundingClientRect(); return [(e.clientX - r.left - ansicht.x) / ansicht.z, (e.clientY - r.top - ansicht.y) / ansicht.z]; }
function bildVon(e) { const r = el.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
const toleranz = (e) => (e.pointerType === 'mouse' ? 10 : 20) / ansicht.z;    // Trefferradius ≥ 20 px bei Finger und Stift

// Fangpunkt: Anschluss in der Nähe, sonst Punkt auf einem Draht, sonst Rasterpunkt
function fang(p, e) {
  const pin = naechsterPin(Z.s, katalog, p, toleranz(e)); if (pin) return { punkt: [pin.x, pin.y], pin };
  const dr = naechsterDraht(Z.s, p, toleranz(e) * 0.6); if (dr) return { punkt: dr.punkt, draht: dr.draht };
  return { punkt: [raste(p[0]), raste(p[1])] };
}

// ------------------------------------------------------------ Zeiger
function unten(e) {
  schliesseMenue();
  if (e.button === 2) return;
  el.svg.setPointerCapture?.(e.pointerId);
  finger.set(e.pointerId, bildVon(e));
  if (finger.size === 2 && e.pointerType === 'touch') { brichAktionAb(); const [a, b] = [...finger.values()]; aktion = { art: 'zwei', a, b, ansicht: { ...ansicht } }; return; }
  if (finger.size > 2) return;
  const p = weltVon(e), sb = bildVon(e);
  if (e.button === 1 || leertaste || Z.werkzeug === 'hand') { aktion = { art: 'schieben', sb, ox: ansicht.x, oy: ansicht.y }; return; }
  if (e.button === 2) return;
  if (Z.platzieren) { const typ = Z.platzieren; setzeBauteil(typ, raste(p[0]), raste(p[1])); if (!e.shiftKey) setzePlatzieren(null); return; }
  if (folge) { tippeFolge(p, e); return; }
  const bid = e.target.closest?.('[data-id]')?.dataset.id, did = e.target.closest?.('[data-draht]')?.dataset.draht;
  const b = bid && Z.s.bauteile.find((x) => x.id === bid), def = b && katalog[b.typ];
  // Bedienen im Lauf hat Vorrang vor Anschlüssen
  if (b && Z.sim && def?.bedien && !e.shiftKey) {
    if (def.bedien === 'taster') { bediene(b.id, 'druck'); aktion = { art: 'taster', bid: b.id }; }
    else aktion = { art: 'bedien', bid: b.id, sb };
    return;
  }
  const pin = naechsterPin(Z.s, katalog, p, toleranz(e));
  if (pin && !(b && Z.auswahl.has(b.id) && e.pointerType === 'mouse' && !pinNahGenug(pin, p, e))) {
    aktion = { art: 'draht', start: [pin.x, pin.y], vonPin: pin, ende: [pin.x, pin.y], erst: null, sb };
    return;
  }
  if (b) {
    if (!Z.auswahl.has(b.id)) waehle([b.id], e.shiftKey || e.metaKey || e.ctrlKey);
    else if (e.shiftKey || e.metaKey || e.ctrlKey) { waehle([b.id], true); return; }
    beginneBewegen(p, sb, b.id);
    if (e.pointerType !== 'mouse') lang = setTimeout(() => { if (aktion && !aktion.bewegt) { brichAktionAb(); kontext(e, b.id); } }, 550);
    return;
  }
  if (did) {
    const dr = naechsterDraht(Z.s, p, toleranz(e)) ?? { punkt: [raste(p[0]), raste(p[1])] };
    aktion = { art: 'draht', start: dr.punkt, vonDraht: did, ende: dr.punkt, erst: null, sb, shift: e.shiftKey };
    return;
  }
  if (Z.werkzeug === 'draht') { const q = [raste(p[0]), raste(p[1])]; aktion = { art: 'draht', start: q, ende: q, erst: null, sb, leer: true }; return; }
  if (e.pointerType === 'touch') { aktion = { art: 'schieben', sb, ox: ansicht.x, oy: ansicht.y, leer: true }; return; }
  aktion = { art: 'rahmen', start: p, ende: p, dazu: e.shiftKey };
}
// Bei gewählten Bauteilen startet ein Draht nur nahe am Anschluss (sonst wird das Bauteil verschoben)
const pinNahGenug = (pin, p, e) => Math.hypot(pin.x - p[0], pin.y - p[1]) <= toleranz(e) * 0.6;

function beginneBewegen(p, sb, bid) {
  const bt = Z.s.bauteile.filter((b) => Z.auswahl.has(b.id));
  aktion = { art: 'bewegen', start: p, sb, bid, bewegt: false, dx: 0, dy: 0,
    orig: bt.map((b) => ({ b, x: b.x, y: b.y })), draehte: JSON.parse(JSON.stringify(Z.s.draehte)), mit: mitgehendeDraehte(Z.s, bt) };
}

function bewege(e) {
  if (finger.has(e.pointerId)) finger.set(e.pointerId, bildVon(e));
  const p = weltVon(e), sb = bildVon(e);
  if (!aktion) { schwebeAn(p, e); return; }
  const weit = aktion.sb ? Math.hypot(sb[0] - aktion.sb[0], sb[1] - aktion.sb[1]) > 6 : true;
  switch (aktion.art) {
    case 'zwei': {
      if (finger.size < 2) return;
      const [a, b] = [...finger.values()], A = aktion;
      const d0 = Math.hypot(A.b[0] - A.a[0], A.b[1] - A.a[1]) || 1, d1 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const m0 = [(A.a[0] + A.b[0]) / 2, (A.a[1] + A.b[1]) / 2], m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const z = Math.min(6, Math.max(0.15, A.ansicht.z * d1 / d0)), f = z / A.ansicht.z;
      ansicht.z = z; ansicht.x = m1[0] - (m0[0] - A.ansicht.x) * f; ansicht.y = m1[1] - (m0[1] - A.ansicht.y) * f; setzeAnsicht();
      return;
    }
    case 'schieben': ansicht.x = aktion.ox + sb[0] - aktion.sb[0]; ansicht.y = aktion.oy + sb[1] - aktion.sb[1]; if (weit) aktion.bewegt = true; setzeAnsicht(); return;
    case 'bewegen': {
      if (!weit && !aktion.bewegt) return;
      clearTimeout(lang);
      const dx = raste(p[0] - aktion.start[0]), dy = raste(p[1] - aktion.start[1]);
      if (dx === aktion.dx && dy === aktion.dy) return;
      if (!aktion.bewegt) { Z.verlauf.merke(Z.s); aktion.bewegt = true; }
      aktion.dx = dx; aktion.dy = dy;
      // vom Ausgangszustand aus neu rechnen (Drähte rechtwinklig nachziehen)
      Z.s.draehte = JSON.parse(JSON.stringify(aktion.draehte));
      for (const o of aktion.orig) { o.b.x = o.x; o.b.y = o.y; }
      veraendereMitDraehten(Z.s, aktion.orig.map((o) => o.b), (b) => { const o = aktion.orig.find((q) => q.b === b); b.x = o.x + dx; b.y = o.y + dy; }, { mitbewegt: aktion.mit, dx, dy });
      zeichne();
      return;
    }
    case 'draht': {
      if (!weit && !aktion.bewegt) return;
      aktion.bewegt = true;
      const f = fang(p, e); aktion.ende = f.punkt;
      if (aktion.erst === null && !gleich(aktion.start, aktion.ende)) aktion.erst = ersteRichtung(aktion.start, p);
      zeichneOben(); return;
    }
    case 'rahmen': aktion.ende = p; zeichneOben(); return;
    case 'bedien': if (weit) aktion.bewegt = true; return;
    default:
  }
}

function oben(e) {
  finger.delete(e.pointerId); clearTimeout(lang);
  const A = aktion; if (!A) return;
  if (A.art === 'zwei') { if (finger.size === 0) aktion = null; return; }
  aktion = null;
  switch (A.art) {
    case 'schieben': if (A.leer && !A.bewegt) waehle([]); return;
    case 'taster': bediene(A.bid, 'los'); return;
    case 'bedien': if (!A.bewegt) bediene(A.bid, 'klick'); return;
    case 'bewegen':
      if (A.bewegt) { Z.s.draehte = Z.s.draehte.filter((d) => d.punkte.length >= 2); Z.geaendert = true; speichereAuto(); melde('schaltung', { neuBauen: true }); }
      else if (!(e.shiftKey || e.metaKey || e.ctrlKey) && Z.auswahl.size > 1) waehle([A.bid]);
      return;
    case 'draht':
      if (A.bewegt && !gleich(A.start, A.ende)) { legeDraht(fuehre(A.start, A.ende, A.erst ?? true)); return; }
      if (A.vonDraht && !A.bewegt) { waehle([A.vonDraht], A.shift); return; }
      // Antippen ohne Ziehen: Draht Punkt für Punkt legen
      folge = { punkte: [A.start], maus: A.start }; zeichneOben();
      return;
    case 'rahmen': {
      const [x1, x2] = [Math.min(A.start[0], A.ende[0]), Math.max(A.start[0], A.ende[0])], [y1, y2] = [Math.min(A.start[1], A.ende[1]), Math.max(A.start[1], A.ende[1])];
      zeichneOben();
      if ((x2 - x1) * ansicht.z < 4 && (y2 - y1) * ansicht.z < 4) { if (!A.dazu) waehle([]); return; }
      const r = [x1, y1, x2, y2], ids = [];
      for (const b of Z.s.bauteile) { const def = katalog[b.typ]; if (def && boxSchnitt(weltBox(b, def), r)) ids.push(b.id); }
      for (const d of Z.s.draehte) if (d.punkte.every((q) => inBox(q, r))) ids.push(d.id);
      waehle(ids, A.dazu);
      return;
    }
    default:
  }
}
function abbruch(e) { finger.delete(e.pointerId); clearTimeout(lang); if (aktion?.art === 'taster') bediene(aktion.bid, 'los'); brichAktionAb(); }
function brichAktionAb() {
  if (aktion?.art === 'bewegen' && aktion.bewegt) {
    for (const o of aktion.orig) { o.b.x = o.x; o.b.y = o.y; }
    Z.s.draehte = aktion.draehte;
    melde('schaltung', { neuBauen: true });
  }
  aktion = null; zeichneOben();
}

function legeDraht(punkte) {
  punkte = vereinfache(punkte); if (punkte.length < 2) return;
  aendere((s) => s.draehte.push({ id: neueId('d'), punkte }));
}
// Draht Punkt für Punkt: jedes Antippen setzt einen Knick; Anschluss, Draht oder doppeltes Antippen beendet
function tippeFolge(p, e) {
  const f = fang(p, e), letzter = folge.punkte[folge.punkte.length - 1];
  if (gleich(f.punkt, letzter)) { beendeFolge(); return; }
  const weg = fuehre(letzter, f.punkt, ersteRichtung(letzter, f.punkt));
  folge.punkte.push(...weg.slice(1));
  if (f.pin || f.draht || punktAufDraht(f.punkt)) beendeFolge(); else zeichneOben();
}
const punktAufDraht = (q) => Z.s.draehte.some((d) => d.punkte.some((x, i) => i && aufStrecke(q, d.punkte[i - 1], x)));
export const folgeAktiv = () => !!folge;
export function beendeFolge() { const f = folge; folge = null; if (f && f.punkte.length >= 2) legeDraht(f.punkte); zeichneOben(); }
export function brichFolgeAb() { const war = !!folge || !!aktion; folge = null; brichAktionAb(); return war; }

function rad(e) {
  e.preventDefault();
  const sb = bildVon(e);
  const pan = !e.ctrlKey && (Math.abs(e.deltaX) > 0.5 || (e.deltaMode === 0 && Math.abs(e.deltaY) < 30 && !Number.isInteger(e.deltaY)) || e.shiftKey);
  if (pan) { ansicht.x -= e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX; ansicht.y -= e.shiftKey && !e.deltaX ? 0 : e.deltaY; setzeAnsicht(); return; }
  zoome(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), sb[0], sb[1]);
}

function schwebeAn(p, e) {
  if (e.pointerType !== 'mouse') return;
  let neu = null;
  if (folge) { folge.maus = fang(p, e).punkt; zeichneOben(); return; }
  if (Z.platzieren) neu = { platz: [raste(p[0]), raste(p[1])] };
  else { const pin = naechsterPin(Z.s, katalog, p, toleranz(e)); if (pin) neu = { pin: [pin.x, pin.y] }; }
  if (JSON.stringify(neu) !== JSON.stringify(schwebe)) { schwebe = neu; zeichneOben(); }
}

// ------------------------------------------------------------ Kontextmenü
function kontext(e, bidVorgabe) {
  const bid = bidVorgabe ?? document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-id]')?.dataset.id;
  if (!bid) return;
  if (!Z.auswahl.has(bid)) waehle([bid]);
  const b = Z.s.bauteile.find((x) => x.id === bid), def = katalog[b?.typ]; if (!b) return;
  const eintr = [{ titel: true, text: (b.name ? b.name + ' – ' : '') + nam(def?.name) }];
  if (def?.netz && !def.masse) {
    eintr.push({ text: `${t('insOszi')}: U`, aktion: () => insOszi(bid, 'u') }, { text: `${t('insOszi')}: I`, aktion: () => insOszi(bid, 'i') }, { text: `${t('insOszi')}: P`, aktion: () => insOszi(bid, 'p') });
    eintr.push({ text: `${t('insZeiger')}: U`, aktion: () => insZeiger(bid, 'u') }, { text: `${t('insZeiger')}: I`, aktion: () => insZeiger(bid, 'i') });
    eintr.push({ trenner: true });
  }
  eintr.push({ text: t('drehen'), aktion: drehe }, { text: t('spiegeln'), aktion: spiegle }, { text: t('kopieren'), aktion: kopiere }, { text: t('loeschen'), aktion: loesche });
  if (def?.steckbrief) eintr.push({ trenner: true }, { text: t('steckbrief'), aktion: () => melde('reiter', 'steckbrief') });
  zeigeMenue(e.clientX, e.clientY, eintr);
}

// ------------------------------------------------------------ Zeichnen
// Drähte, die Strom führen: berührt der Draht Anschlüsse, entscheiden deren Bauteile; sonst sein Knoten
export function aktiveDraehte(aktivB) {
  const r = new Set(), sim = Z.sim; if (!sim) return r;
  const pins = []; for (const b of Z.s.bauteile) { const def = katalog[b.typ]; if (def) for (const p of pinLage(b, def)) pins.push({ bid: b.id, q: [p.x, p.y], key: b.id + '.' + p.id }); }
  const gruppeAktiv = new Map();
  for (const p of pins) { const g = sim.verb.gruppe.get(p.key); if (aktivB.has(p.bid)) gruppeAktiv.set(g, true); }
  for (const d of Z.s.draehte) {
    const an = pins.filter((p) => d.punkte.some((x, i) => (i ? aufStrecke(p.q, d.punkte[i - 1], x) : gleich(p.q, x))));
    if (an.length) { if (an.some((p) => aktivB.has(p.bid))) r.add(d.id); }
    else if (gruppeAktiv.get(sim.verb.punkte.get(schluessel(d.punkte[0])))) r.add(d.id);
  }
  return r;
}
function potentialFarben() {
  const r = new Map(), sim = Z.sim; if (!sim || !Z.einst.potential || !sim.erg?.v) return r;
  const werte = new Map();
  for (const d of Z.s.draehte) {
    const g = sim.verb.punkte.get(schluessel(d.punkte[0])), k = sim.plan.gruppeZuKnoten?.get(g); if (k === undefined) continue;
    const v = sim.erg.v[k]; if (v == null) continue;
    werte.set(d.id, typeof v === 'number' ? v : Math.hypot(v.re, v.im));
  }
  if (!werte.size) return r;
  const vs = [...werte.values()], lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || 1;
  for (const [id, v] of werte) r.set(id, `hsl(${Math.round(230 - 230 * (v - lo) / sp)} 80% 48%)`);
  return r;
}

let beschriftungsRahmen = null;
const schriftGroesse = () => parseFloat(getComputedStyle(el.svg).getPropertyValue('--bez')) || 13;
export function zeichne() {
  if (!el.svg) return;
  const aktivB = Z.sim ? aktiveBauteile() : new Set();
  const teile = schaltungSvg(Z.s, katalog, {
    sim: Z.sim, sprache: aktuelleSprache(), auswahl: Z.auswahl, aktivB, aktivD: aktiveDraehte(aktivB), farbeD: potentialFarben(),
    offen: new Set(offenePins(Z.s, katalog)), pins: true, schrift: schriftGroesse(),
  });
  beschriftungsRahmen = teile.rahmen;
  el.draehte.innerHTML = teile.draehte; el.bauteile.innerHTML = teile.bauteile; el.punkte.innerHTML = teile.punkte; el.pins.innerHTML = teile.pins;
  zeichneOben(); zeigeMeldungen();
}
function zeichneOben() {
  if (!el.oben) return;
  let h = '';
  if (aktion?.art === 'draht' && aktion.bewegt) h += `<polyline class="vorschau" points="${fuehre(aktion.start, aktion.ende, aktion.erst ?? true).map((q) => q.join(',')).join(' ')}"/><circle class="fang" cx="${aktion.ende[0]}" cy="${aktion.ende[1]}" r="6"/>`;
  if (aktion?.art === 'rahmen') { const [a, b] = [aktion.start, aktion.ende]; h += `<rect class="rahmen" x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(b[0] - a[0])}" height="${Math.abs(b[1] - a[1])}"/>`; }
  if (folge) {
    const l = folge.punkte[folge.punkte.length - 1], m = folge.maus ?? l;
    const alle = [...folge.punkte, ...fuehre(l, m, ersteRichtung(l, m)).slice(1)];
    h += `<polyline class="vorschau" points="${alle.map((q) => q.join(',')).join(' ')}"/>` + folge.punkte.map((q) => `<circle class="fang" cx="${q[0]}" cy="${q[1]}" r="4"/>`).join('');
  }
  if (!aktion && schwebe?.pin) h += `<circle class="fang" cx="${schwebe.pin[0]}" cy="${schwebe.pin[1]}" r="7"/>`;
  if (!aktion && schwebe?.platz && Z.platzieren) {
    const def = katalog[Z.platzieren];
    if (def) { let inh = ''; try { inh = def.zeichne({ id: 'vorschau', typ: Z.platzieren, x: 0, y: 0, dreh: 0, p: Object.fromEntries((def.param ?? []).map((q) => [q.id, q.std])), z: {} }, null); } catch { /* egal */ } h += `<g class="geist" transform="translate(${schwebe.platz[0]} ${schwebe.platz[1]})">${inh}</g>`; }
  }
  el.oben.innerHTML = h;
}
function zeigeMeldungen() {
  const m = meldungen(); const html = m.map((x) => {
    const wer = Array.isArray(x.wer) ? x.wer.join(', ') : x.text ?? '';
    const k = 'm_' + x.art; let s = t(k, wer); if (s === k) s = t('m_unbekannt', x.art + (wer ? ': ' + wer : ''));
    return `<div class="meldung ${x.art === 'offenPins' ? 'leise' : ''}">${schuetze(s)}</div>`;
  }).join('');
  if (el.meldungen.innerHTML !== html) el.meldungen.innerHTML = html;
}

// Bauteil aus der Bauteilleiste fallen lassen (Bildschirmkoordinaten); true, wenn es auf der Fläche landete
export function fallenLassen(typ, cx, cy) {
  const r = el.svg.getBoundingClientRect();
  if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) return false;
  const p = weltVon({ clientX: cx, clientY: cy });
  setzeBauteil(typ, raste(p[0]), raste(p[1]));
  return true;
}
// SVG-Element der aktuellen Zeichnung (für Export)
export const svgElement = () => el.svg;
