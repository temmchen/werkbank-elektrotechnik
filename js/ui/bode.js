// Bode-Diagramm: Betrag in dB und Phase in Grad übereinander über einer logarithmischen Frequenzachse
// (Dekadenraster), Ablesekreuz, Marken für Grenz-, Durchtritts- und Phasenschnittfrequenz, Phasen- und
// Amplitudenreserve, zuschaltbare Asymptoten. Kennwerte als Tabelle daneben (im Export im Bild).
import { fmt } from '../core/einheit.js';
import { Z, an } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { farben, bereite, textMitIndex, pfeilCanvas, umgeleitet } from './diagramm.js';
import { wahlHtml, bindeWahl, kennwertHtml, leerText, setzeCursor } from './frequenzlauf.js';
import { kennwertZeilen, wertBei, fnName, xText, dbText, gradText } from './frequenzwahl.js';

let el = {}, lage = null;

export function baueBode(wurzel) {
  wurzel.innerHTML = `<div class="dg-kopf fq-kopf"><div class="dg-knoepfe fq-wahl"></div></div>
    <div class="fq-rumpf"><div class="dg-flaeche"><canvas class="dg-canvas" aria-label="${t('bode')}"></canvas><div class="dg-leer leise"></div></div>
    <div class="fq-kennwerte" aria-live="polite"></div></div>
    <div class="dg-ablesung" aria-live="off"></div>`;
  el = { wurzel, wahl: wurzel.querySelector('.fq-wahl'), canvas: wurzel.querySelector('canvas'), leer: wurzel.querySelector('.dg-leer'),
    kennwerte: wurzel.querySelector('.fq-kennwerte'), ablesung: wurzel.querySelector('.dg-ablesung') };
  bindeWahl(el.wahl);
  // Ablesekreuz: antippen oder ziehen
  let zieht = false;
  const setze = (e) => { if (!lage) return; const L = lage.L0 + ((e.clientX - el.canvas.getBoundingClientRect().left - lage.x0) / lage.bw) * (lage.L1 - lage.L0); setzeCursor(10 ** Math.max(lage.L0, Math.min(lage.L1, L))); };
  el.canvas.addEventListener('pointerdown', (e) => { if (!lage) return; zieht = true; el.canvas.setPointerCapture(e.pointerId); setze(e); });
  el.canvas.addEventListener('pointermove', (e) => { if (zieht) setze(e); });
  el.canvas.addEventListener('pointerup', () => { zieht = false; });
  el.canvas.addEventListener('pointercancel', () => { zieht = false; });
  el.canvas.addEventListener('dblclick', () => setzeCursor(null));
  new ResizeObserver(() => zeichneBode()).observe(el.canvas);
  an('frequenz', () => { kopf(); zeichneBode(); });
  an('frequenzCursor', zeichneBode);
  an('einst', () => requestAnimationFrame(() => { kopf(); zeichneBode(); }));   // erst nachdem die Ansicht sichtbar ist
  an('bild', () => { if (!Z.laeuft) zeichneBode(); });
  kopf();
}

function kopf() {
  if (!el.wahl) return;
  if (!el.wahl.contains(document.activeElement)) el.wahl.innerHTML = wahlHtml(true);
  el.kennwerte.innerHTML = kennwertHtml();
  el.kennwerte.hidden = !el.kennwerte.innerHTML;
}

// ------------------------------------------------------------ Achsen
/// Schrittweite aus einer Liste, sodass höchstens n Teilungen in den Bereich passen
const stufe = (bereich, n, liste) => liste.find((s) => bereich / s <= n) ?? liste[liste.length - 1];
export function bodeAchsen(erg) {
  const gueltig = erg.db.filter((v) => v > -399);
  let hi = Math.max(...gueltig), lo = Math.min(...gueltig);
  if (erg.offen) { hi = Math.max(hi, 0); lo = Math.min(lo, 0); }
  lo = Math.max(lo, hi - 160);
  if (hi - lo < 20) { const m = (hi + lo) / 2; hi = m + 10; lo = m - 10; }
  let plo = Math.min(...erg.phi), phi_ = Math.max(...erg.phi);
  if (erg.offen) { plo = Math.min(plo, -180); phi_ = Math.max(phi_, -90); }
  if (phi_ - plo < 45) { const m = (phi_ + plo) / 2; phi_ = m + 22.5; plo = m - 22.5; }
  return { db: [lo, hi], phi: [plo, phi_] };
}

export function zeichneBode() {
  if (!el.canvas || (!umgeleitet() && el.wurzel.closest('[hidden]'))) return;
  const { ctx, w, h } = bereite(el.canvas), f = farben(), sp = aktuelleSprache(), gr = f.schriftGr, erg = Z.fq.erg;
  const leer = leerText();
  if (!umgeleitet()) el.leer.textContent = leer;
  lage = null;
  if (leer || !erg?.x?.length) { if (!umgeleitet()) el.ablesung.textContent = ''; return; }
  // Raum: links Zahlen, oben und zwischen den Feldern je eine Titelzeile, unten die Frequenzen; im Export rechts die Kennwerte
  const kw = umgeleitet() ? kennwertZeilen(erg, sp) : null;
  const tafel = kw && kw.zeilen.length ? Math.max(150, Math.min(w * 0.36, 260)) : 0;
  const zeile = gr + 8, x0 = Math.round(gr * 4.4), x1 = w - 10 - tafel, bw = x1 - x0;
  const yb1 = zeile, ybh = h - zeile - (gr + 10) - zeile, hb = ybh * 0.55, yb2 = yb1 + hb, yp1 = yb2 + zeile, yp2 = h - (gr + 10);
  if (bw < 60 || hb < 30 || yp2 - yp1 < 24) return;
  const L0 = Math.log10(erg.x[0]), L1 = Math.log10(erg.x[erg.x.length - 1]);
  const X = (x) => x0 + ((Math.log10(x) - L0) / (L1 - L0)) * bw;
  const ax = bodeAchsen(erg);
  const dbS = stufe(ax.db[1] - ax.db[0], Math.max(2, Math.floor(hb / (gr * 2.2))), [1, 2, 5, 10, 20, 40, 60, 100]);
  const dbLo = Math.floor(ax.db[0] / dbS) * dbS, dbHi = Math.ceil(ax.db[1] / dbS) * dbS;
  const phS = stufe(ax.phi[1] - ax.phi[0], Math.max(2, Math.floor((yp2 - yp1) / (gr * 2.2))), [5, 10, 15, 30, 45, 90, 180, 360, 720, 1440]);
  const phLo = Math.floor(ax.phi[0] / phS - 1e-9) * phS, phHi = Math.ceil(ax.phi[1] / phS + 1e-9) * phS;
  const Yb = (v) => yb2 - ((v - dbLo) / (dbHi - dbLo)) * hb, Yp = (v) => yp2 - ((v - phLo) / (phHi - phLo)) * (yp2 - yp1);
  lage = { x0, bw, L0, L1 };
  // Raster: Dekaden kräftig, Zwischenwerte 2 … 9 fein (wenn Platz)
  const dek = []; for (let k = Math.ceil(L0 - 1e-9); k <= Math.floor(L1 + 1e-9); k++) dek.push(k);
  const fein = bw / Math.max(1e-9, L1 - L0) > 70;
  ctx.lineWidth = 1;
  for (const [ya, yb] of [[yb1, yb2], [yp1, yp2]]) {
    ctx.strokeStyle = f.rand; ctx.strokeRect(x0, ya, bw, yb - ya);
    for (let k = Math.floor(L0); k <= Math.ceil(L1); k++) for (let m = 1; m < 10; m++) {
      const L = k + Math.log10(m); if (L < L0 - 1e-9 || L > L1 + 1e-9 || (m > 1 && !fein)) continue;
      ctx.strokeStyle = f.gitter; ctx.globalAlpha = m === 1 ? 1 : 0.5;
      const x = x0 + ((L - L0) / (L1 - L0)) * bw; ctx.beginPath(); ctx.moveTo(x, ya); ctx.lineTo(x, yb); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.font = `${gr}px system-ui, sans-serif`; ctx.fillStyle = f.leise; ctx.textAlign = 'right';
  // Teilungszahlen ganzzahlig; zu dicht stehende Zahlen auslassen (Linien bleiben)
  const ganz = (v, e = '') => (Number.isInteger(Math.round(v * 1e6) / 1e6) ? String(Math.round(v)) + (e ? ' ' + e : '') : fmt(v, e, 2, sp));
  const teilung = (lo, hi, s, Y, einheit, stark) => {
    let letzt = Infinity;
    for (let v = lo; v <= hi + 1e-9; v += s) {
      const y = Y(v); ctx.strokeStyle = stark(v) ? f.rand : f.gitter; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      if (letzt - y < gr * 1.25) continue;
      ctx.textBaseline = v === lo ? 'bottom' : v + s > hi + 1e-9 ? 'top' : 'middle'; ctx.fillText(ganz(v, einheit), x0 - 5, y); letzt = y;
    }
  };
  teilung(dbLo, dbHi, dbS, Yb, '', (v) => Math.abs(v) < 1e-9);
  teilung(phLo, phHi, phS, Yp, '°', (v) => Math.abs(v) < 1e-9 || (erg.offen && Math.abs(v + 180) < 1e-9));
  // Frequenzen an den Dekaden (bei Platzmangel jede zweite)
  const einheit = erg.achse === 'w' ? 's⁻¹' : 'Hz', breite = Math.max(...dek.map((k) => ctx.measureText(fmt(10 ** k, einheit, 3, sp)).width)) + 10;
  const jede = Math.max(1, Math.ceil(breite / (bw / Math.max(1e-9, L1 - L0))));
  ctx.textBaseline = 'top';
  let rechts = -Infinity;                         // rechter Rand der zuletzt gesetzten Zahl
  dek.forEach((k, i) => {
    if (i % jede) return;
    const x = X(10 ** k), txt = fmt(10 ** k, einheit, 3, sp), tb = ctx.measureText(txt).width;
    const links = Math.min(Math.max(x - tb / 2, x0 + 3), x1 + 8 - tb);   // am Rand nach innen schieben
    if (links < rechts + 8) return;                // sonst überdecken sich zwei Zahlen
    ctx.textAlign = 'left'; ctx.fillText(txt, links, yp2 + 5); rechts = links + tb;
  });
  ctx.textAlign = 'right'; ctx.fillStyle = f.schrift; ctx.font = `italic ${gr}px system-ui, sans-serif`;
  ctx.fillText(erg.achse === 'w' ? 'ω' : 'f', x0 - 5, yp2 + 5);
  // Titel der Felder (in den Titelzeilen, nicht über den Kurven)
  ctx.font = `600 ${gr}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const belegt = [];
  const titel = (txt, y) => { ctx.fillStyle = f.schrift; const b = textMitIndex(ctx, txt, x0, y, gr); belegt.push([x0, y - gr, x0 + b, y + gr]); };
  const fn = fnName(erg);
  titel(`${t('betrag')} |${fn}| ${t('fqIn')} dB`, yb1 - zeile / 2);
  ctx.font = `600 ${gr}px system-ui, sans-serif`;
  titel(`${t('phase')} φ ${t('fqIn')} °`, yp1 - zeile / 2);
  // Asymptoten
  ctx.save(); ctx.beginPath(); ctx.rect(x0, yb1, bw, hb); ctx.clip();
  if (Z.fq.asym && erg.asymptoten) {
    ctx.strokeStyle = f.leise; ctx.lineWidth = Math.max(1, f.linie * 0.6); ctx.setLineDash([6, 4]); ctx.beginPath();
    erg.asymptoten.stuecke.forEach((s, i) => { if (!i) ctx.moveTo(X(s.x1), Yb(s.db1)); ctx.lineTo(X(s.x2), Yb(s.db2)); });
    ctx.stroke(); ctx.setLineDash([]);
  }
  // Betrag
  ctx.strokeStyle = f.kanal[0]; ctx.lineWidth = f.linie; ctx.lineJoin = 'round'; ctx.beginPath();
  erg.x.forEach((x, i) => { const y = Yb(Math.max(erg.db[i], dbLo - 1000)); if (i) ctx.lineTo(X(x), y); else ctx.moveTo(X(x), y); });
  ctx.stroke(); ctx.restore();
  // Phase
  ctx.save(); ctx.beginPath(); ctx.rect(x0, yp1, bw, yp2 - yp1); ctx.clip();
  ctx.strokeStyle = f.kanal[1]; ctx.lineWidth = f.linie; ctx.lineJoin = 'round'; ctx.beginPath();
  erg.x.forEach((x, i) => { const y = Yp(erg.phi[i]); if (i) ctx.lineTo(X(x), y); else ctx.moveTo(X(x), y); });
  ctx.stroke(); ctx.restore();
  // Marken: Grenzfrequenzen bzw. Durchtritts- und Phasenschnittfrequenz
  const k = erg.kennwerte ?? {}, v = erg.achse === 'w' ? 'ω' : 'f', marken = [];
  if (erg.offen) {
    if (k.durchtritt) marken.push({ x: k.durchtritt, name: `${v}_D` });
    if (k.phasenschnitt) marken.push({ x: k.phasenschnitt, name: `${v}_{π}` });
  } else {
    const zwei = k.grenz?.length === 2;
    (k.grenz ?? []).slice(0, 4).forEach((g, i) => marken.push({ x: g.x, name: `${v}_{g${zwei ? (i ? 'o' : 'u') : ''}}` }));
    if (k.resonanz && !k.grenz?.some((g) => Math.abs(Math.log10(g.x / k.resonanz)) < 0.05)) marken.push({ x: k.resonanz, name: `${v}_0` });
  }
  ctx.font = `${gr}px system-ui, sans-serif`; ctx.textBaseline = 'middle';
  for (const m of marken) {
    const x = X(m.x); if (x < x0 || x > x1) continue;
    ctx.strokeStyle = f.akzent; ctx.lineWidth = 1.2; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(x, yb1); ctx.lineTo(x, yb2); ctx.moveTo(x, yp1); ctx.lineTo(x, yp2); ctx.stroke(); ctx.setLineDash([]);
    // Name in der oberen Titelzeile, ohne an den Titel oder andere Namen zu stoßen
    ctx.font = `${gr}px system-ui, sans-serif`;
    const tb = ctx.measureText(m.name.replace(/_\{?([^}]*)\}?/, '$1')).width + 2;
    let lx = Math.min(x1 - tb, Math.max(x0, x - tb / 2)); const y = yb1 - zeile / 2;
    for (let n = 0; n < 8 && belegt.some((r) => lx < r[2] + 4 && lx + tb > r[0] - 4 && y - gr / 2 < r[3] && y + gr / 2 > r[1]); n++) lx = belegt.filter((r) => lx < r[2] + 4 && lx + tb > r[0] - 4).reduce((a, r) => Math.max(a, r[2] + 6), lx);
    if (lx + tb > x1 + 8) continue;
    ctx.fillStyle = f.akzent; ctx.textAlign = 'left'; textMitIndex(ctx, m.name, lx, y, gr); belegt.push([lx, y - gr, lx + tb, y + gr]);
  }
  // Phasen- und Amplitudenreserve als Pfeile mit Namen auf der freien Seite
  const reservePfeil = (x, ya, yb, name, kurve, Ymap) => {
    if (!(x >= x0 && x <= x1) || Math.abs(yb - ya) < 6) return;
    ctx.strokeStyle = ctx.fillStyle = f.akzent; ctx.lineWidth = 1.5; pfeilCanvas(ctx, x, ya, x, yb, 8);
    const ym = (ya + yb) / 2, tb = ctx.measureText(name.replace('_', '')).width + 4;
    // Seite wählen: dort, wo die Kurve auf halber Höhe weiter weg ist
    let links = 0, rechts = 0;
    erg.x.forEach((xx, i) => { const px = X(xx), py = Ymap(kurve[i]); if (Math.abs(py - ym) < gr) { if (px < x) links = Math.max(links, px); else if (!rechts) rechts = px; } });
    const rechtsFrei = !rechts || rechts - x > tb + 8, linksFrei = !links || x - links > tb + 8;
    const lx = rechtsFrei || !linksFrei ? x + 5 : x - 5 - tb;
    if (lx < x0 || lx + tb > x1) return;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; textMitIndex(ctx, name, lx, ym, gr);
  };
  if (erg.offen && k.durchtritt && k.phasenreserve != null) reservePfeil(X(k.durchtritt), Yp(-180), Yp(k.phiDurchtritt), 'φ_R', erg.phi, Yp);
  if (erg.offen && k.phasenschnitt && Number.isFinite(k.amplitudenreserve)) reservePfeil(X(k.phasenschnitt), Yb(-k.amplitudenreserve), Yb(0), 'A_R', erg.db, Yb);
  // Ablesekreuz
  const c = Z.fq.cursor != null ? wertBei(erg, Z.fq.cursor) : null;
  if (c && !umgeleitet()) {
    const x = X(c.x);
    ctx.strokeStyle = f.schrift; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, yb1); ctx.lineTo(x, yb2); ctx.moveTo(x, yp1); ctx.lineTo(x, yp2); ctx.stroke();
    for (const [y, farbe] of [[Yb(c.db), f.kanal[0]], [Yp(c.phi), f.kanal[1]]]) {
      if (y < yb1 - 2 || y > yp2 + 2) continue;
      ctx.strokeStyle = farbe; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
      ctx.fillStyle = farbe; ctx.beginPath(); ctx.arc(x, y, 4, 0, 2 * Math.PI); ctx.fill();
    }
  }
  if (!umgeleitet()) {
    const txt = c ? `<span>${v} = ${xText(erg, c.x, sp)}</span><span>|${fn.replace('_0', '<sub>0</sub>')}| = ${dbText(c.db, sp)} (${fmt(10 ** (c.db / 20), '', 3, sp)})</span><span>φ = ${gradText(c.phi, sp)}</span>` : '';
    if (el.ablesung.innerHTML !== txt) el.ablesung.innerHTML = txt;
  }
  if (tafel) zeichneTafel(ctx, f, gr, w - tafel, 0, tafel, h, kw);
}

/// Kennwerte als Tafel rechts im Bild (Export)
export function zeichneTafel(ctx, f, gr, x, y, b, h, { zeilen, hinweise }) {
  const g = gr * 0.92, z = g * 1.45;
  ctx.strokeStyle = f.rand; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 0.5, y + 6); ctx.lineTo(x + 0.5, y + h - 6); ctx.stroke();
  ctx.fillStyle = f.schrift; ctx.font = `600 ${g}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let yy = y + z;
  ctx.fillText(t('fqKennwerte'), x + 8, yy); yy += z * 1.1;
  for (const [a, w] of zeilen) {
    if (yy + z * 2 > y + h) break;
    ctx.fillStyle = f.leise; ctx.font = `${g}px system-ui, sans-serif`; textMitIndex(ctx, a, x + 8, yy, g); yy += z * 0.95;
    ctx.fillStyle = f.schrift; ctx.font = `600 ${g}px system-ui, sans-serif`; textMitIndex(ctx, w, x + 14, yy, g); yy += z * 1.15;
  }
  ctx.fillStyle = f.leise;
  ctx.font = `${g * 0.9}px system-ui, sans-serif`;
  for (const hw of hinweise) for (const zeile of umbrich(ctx, hw, b - 16)) {
    if (yy + z * 0.5 > y + h) return;
    textMitIndex(ctx, zeile, x + 8, yy, g * 0.9); yy += z * 0.85;
  }
}
/// Zeilenumbruch an Leerzeichen (Indexzeichen _ und {} zählen nicht zur Breite); überlange Wörter werden gekürzt
function umbrich(ctx, s, b) {
  const breite = (w) => ctx.measureText(w.replace(/[_{}]/g, '')).width, aus = [];
  let zeile = '';
  for (const wort of s.split(' ')) {
    const neu = zeile ? zeile + ' ' + wort : wort;
    if (!zeile || breite(neu) <= b) zeile = neu; else { aus.push(zeile); zeile = wort; }
  }
  if (zeile) aus.push(zeile);
  return aus.map((z) => (breite(z) > b ? kuerze(ctx, z, b) : z));
}
const kuerze = (ctx, s, b) => { let x = s; while (x.length > 4 && ctx.measureText(x).width > b) x = x.slice(0, -2); return x === s ? s : x + '…'; };

export const bodeBild = () => el.canvas;
