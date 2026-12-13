// Ortskurve (Nyquist): Im über Re mit gleicher Achsteilung, Frequenz als Parameter mit Marken an den Dekaden,
// Pfeile in Richtung wachsender Frequenz, kritischer Punkt −1 und Einheitskreis beim offenen Kreis, Ablesepunkt.
import { fmt } from '../core/einheit.js';
import { Z, an } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { farben, bereite, schoen, textMitIndex, pfeilCanvas, umgeleitet } from './diagramm.js';
import { wahlHtml, bindeWahl, kennwertHtml, leerText, setzeCursor } from './frequenzlauf.js';
import { kennwertZeilen, wertBei, fnName, xText, dbText, gradText } from './frequenzwahl.js';
import { zeichneTafel } from './bode.js';

let el = {}, lage = null;

export function baueOrtskurve(wurzel) {
  wurzel.innerHTML = `<div class="dg-kopf fq-kopf"><div class="dg-knoepfe fq-wahl"></div></div>
    <div class="fq-rumpf"><div class="dg-flaeche"><canvas class="dg-canvas" aria-label="${t('ortskurve')}"></canvas><div class="dg-leer leise"></div></div>
    <div class="fq-kennwerte" aria-live="polite"></div></div>
    <div class="dg-ablesung" aria-live="off"></div>`;
  el = { wurzel, wahl: wurzel.querySelector('.fq-wahl'), canvas: wurzel.querySelector('canvas'), leer: wurzel.querySelector('.dg-leer'),
    kennwerte: wurzel.querySelector('.fq-kennwerte'), ablesung: wurzel.querySelector('.dg-ablesung') };
  bindeWahl(el.wahl);
  // Ablesepunkt: nächster Kurvenpunkt zum Finger
  let zieht = false;
  const setze = (e) => {
    if (!lage) return;
    const r = el.canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    let best = -1, d = Infinity;
    lage.pkt.forEach(([x, y], i) => { const q = (x - px) ** 2 + (y - py) ** 2; if (q < d) { d = q; best = i; } });
    if (best >= 0) setzeCursor(Z.fq.erg.x[best]);
  };
  el.canvas.addEventListener('pointerdown', (e) => { if (!lage) return; zieht = true; el.canvas.setPointerCapture(e.pointerId); setze(e); });
  el.canvas.addEventListener('pointermove', (e) => { if (zieht) setze(e); });
  el.canvas.addEventListener('pointerup', () => { zieht = false; });
  el.canvas.addEventListener('pointercancel', () => { zieht = false; });
  el.canvas.addEventListener('dblclick', () => setzeCursor(null));
  new ResizeObserver(() => zeichneOrtskurve()).observe(el.canvas);
  an('frequenz', () => { kopf(); zeichneOrtskurve(); });
  an('frequenzCursor', zeichneOrtskurve);
  an('einst', () => requestAnimationFrame(() => { kopf(); zeichneOrtskurve(); }));   // erst nachdem die Ansicht sichtbar ist
  an('bild', () => { if (!Z.laeuft) zeichneOrtskurve(); });
  kopf();
}

function kopf() {
  if (!el.wahl) return;
  if (!el.wahl.contains(document.activeElement)) el.wahl.innerHTML = wahlHtml(false);
  el.kennwerte.innerHTML = kennwertHtml();
  el.kennwerte.hidden = !el.kennwerte.innerHTML;
}

/// Sichtbarer Ausschnitt (Re, Im): Ursprung immer, beim offenen Kreis auch −1; Äste ins Unendliche (Integrator)
/// werden abgeschnitten (Grenze: achtfacher Median des Betrags)
export function ortsAusschnitt(erg) {
  const b = erg.re.map((r, i) => Math.hypot(r, erg.im[i])), sortiert = [...b].sort((x, y) => x - y);
  const kappe = Math.max(1.2 * (erg.offen ? 1 : 0), 8 * sortiert[sortiert.length >> 1], sortiert[0] * 1.5);
  let r0 = 0, r1 = 0, i0 = 0, i1 = 0;
  erg.re.forEach((r, i) => { if (b[i] > kappe) return; r0 = Math.min(r0, r); r1 = Math.max(r1, r); i0 = Math.min(i0, erg.im[i]); i1 = Math.max(i1, erg.im[i]); });
  if (erg.offen) { r0 = Math.min(r0, -1.2); r1 = Math.max(r1, 0.3); i0 = Math.min(i0, -0.3); i1 = Math.max(i1, 0.3); }
  const d = Math.max(r1 - r0, i1 - i0, 1e-12), rand = 0.08 * d;
  return { re: [r0 - rand, r1 + rand], im: [i0 - rand, i1 + rand] };
}

// Schneidet die Strecke p–q das Rechteck r = [x1, y1, x2, y2]? (Liang-Barsky)
function trifft(p, q, r) {
  let t0 = 0, t1 = 1; const dx = q[0] - p[0], dy = q[1] - p[1];
  for (const [pp, qq] of [[-dx, p[0] - r[0]], [dx, r[2] - p[0]], [-dy, p[1] - r[1]], [dy, r[3] - p[1]]]) {
    if (pp === 0) { if (qq < 0) return false; continue; }
    const u = qq / pp; if (pp < 0) { if (u > t1) return false; if (u > t0) t0 = u; } else { if (u < t0) return false; if (u < t1) t1 = u; }
  }
  return true;
}

export function zeichneOrtskurve() {
  if (!el.canvas || (!umgeleitet() && el.wurzel.closest('[hidden]'))) return;
  const { ctx, w, h } = bereite(el.canvas), f = farben(), sp = aktuelleSprache(), gr = f.schriftGr, erg = Z.fq.erg;
  const leer = leerText();
  if (!umgeleitet()) el.leer.textContent = leer;
  lage = null;
  if (leer || !erg?.x?.length) { if (!umgeleitet()) el.ablesung.textContent = ''; return; }
  const kw = umgeleitet() ? kennwertZeilen(erg, sp) : null;
  const tafel = kw && kw.zeilen.length ? Math.max(150, Math.min(w * 0.36, 260)) : 0;
  // Feld: links Zahlen (Im), unten Zahlen (Re), oben eine Zeile für „Im“
  const zeile = gr + 8, fx0 = Math.round(gr * 4.2), fx1 = w - 10 - tafel, fy0 = zeile, fy1 = h - (gr + 10);
  if (fx1 - fx0 < 60 || fy1 - fy0 < 60) return;
  const a = ortsAusschnitt(erg);
  // gleiche Teilung: Maßstab nach der knapperen Richtung, Ausschnitt in der anderen erweitern
  const k = Math.min((fx1 - fx0) / (a.re[1] - a.re[0]), (fy1 - fy0) / (a.im[1] - a.im[0]));
  const mr = (a.re[0] + a.re[1]) / 2, mi = (a.im[0] + a.im[1]) / 2, cx = (fx0 + fx1) / 2, cy = (fy0 + fy1) / 2;
  const X = (r) => cx + (r - mr) * k, Y = (i) => cy - (i - mi) * k;
  const re0 = mr - (cx - fx0) / k, re1 = mr + (fx1 - cx) / k, im0 = mi - (fy1 - cy) / k, im1 = mi + (cy - fy0) / k;
  const schritt = schoen(Math.max(re1 - re0, im1 - im0) / Math.max(2, Math.min((fx1 - fx0) / (gr * 5), (fy1 - fy0) / (gr * 2.4))));
  // Raster und Achsen
  ctx.lineWidth = 1; ctx.strokeStyle = f.rand; ctx.strokeRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
  ctx.font = `${gr}px system-ui, sans-serif`; ctx.fillStyle = f.leise;
  const zahl = (v) => fmt(Math.abs(v) < schritt * 1e-6 ? 0 : v, '', 3, sp);
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  let letzt = -Infinity;
  for (let v = Math.ceil(re0 / schritt) * schritt; v <= re1 + 1e-12; v += schritt) {
    const x = X(v); ctx.strokeStyle = Math.abs(v) < schritt * 1e-6 ? f.rand : f.gitter; ctx.beginPath(); ctx.moveTo(x, fy0); ctx.lineTo(x, fy1); ctx.stroke();
    const tb = ctx.measureText(zahl(v)).width; if (x - tb / 2 < letzt + 6 || x + tb / 2 > fx1 + 4 || x - tb / 2 < fx0 - 4) continue;
    ctx.fillText(zahl(v), x, fy1 + 5); letzt = x + tb / 2;
  }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let v = Math.ceil(im0 / schritt) * schritt; v <= im1 + 1e-12; v += schritt) {
    const y = Y(v); ctx.strokeStyle = Math.abs(v) < schritt * 1e-6 ? f.rand : f.gitter; ctx.beginPath(); ctx.moveTo(fx0, y); ctx.lineTo(fx1, y); ctx.stroke();
    if (y < fy0 + gr / 2 || y > fy1 - gr / 2) continue;
    ctx.fillText(zahl(v), fx0 - 5, y);
  }
  ctx.fillStyle = f.schrift; ctx.font = `italic ${gr}px system-ui, sans-serif`;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText('Im', fx0 - 5, zeile / 2);
  ctx.textBaseline = 'top'; ctx.fillText('Re', fx0 - 5, fy1 + 5);
  const fn = fnName(erg);
  ctx.font = `600 ${gr}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const titelB = textMitIndex(ctx, `${t('ortskurve')} ${fn}(j${erg.achse === 'w' ? 'ω' : 'ω'})`, fx0, zeile / 2, gr);
  const belegt = [[fx0, 0, fx0 + titelB, zeile]];
  ctx.save(); ctx.beginPath(); ctx.rect(fx0, fy0, fx1 - fx0, fy1 - fy0); ctx.clip();
  // Einheitskreis und kritischer Punkt beim offenen Kreis
  if (erg.offen) { ctx.strokeStyle = f.gitter; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(X(0), Y(0), k, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]); }
  // Kurve
  const pkt = erg.re.map((r, i) => [X(r), Y(erg.im[i])]);
  lage = { pkt };
  ctx.strokeStyle = f.kanal[0]; ctx.lineWidth = f.linie; ctx.lineJoin = 'round'; ctx.beginPath();
  const weit = 4 * Math.max(w, h);
  pkt.forEach(([x, y], i) => { const xx = Math.max(-weit, Math.min(weit, x)), yy = Math.max(-weit, Math.min(weit, y)); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); });
  ctx.stroke();
  // Richtungspfeile bei 30 % und 70 % des sichtbaren Bogens
  const drin = (p) => p[0] >= fx0 && p[0] <= fx1 && p[1] >= fy0 && p[1] <= fy1;
  const laengen = [0]; for (let i = 1; i < pkt.length; i++) laengen.push(laengen[i - 1] + (drin(pkt[i]) && drin(pkt[i - 1]) ? Math.hypot(pkt[i][0] - pkt[i - 1][0], pkt[i][1] - pkt[i - 1][1]) : 0));
  const ges = laengen[laengen.length - 1];
  ctx.fillStyle = f.kanal[0];
  if (ges > 80) for (const anteil of [0.3, 0.7]) {
    const i = laengen.findIndex((l) => l >= anteil * ges); if (i < 1) continue;
    let j = i; while (j < pkt.length - 1 && Math.hypot(pkt[j][0] - pkt[i][0], pkt[j][1] - pkt[i][1]) < 24) j++;
    pfeilCanvas(ctx, pkt[i][0], pkt[i][1], pkt[j][0], pkt[j][1], 10 + 1.5 * f.linie);
    belegt.push([pkt[j][0] - 10, pkt[j][1] - 10, pkt[j][0] + 10, pkt[j][1] + 10]);
  }
  // Frequenzmarken an den Dekaden: Punkt und Beschriftung quer zur Kurve, ohne Kurve und andere Texte zu treffen
  const L0 = Math.log10(erg.x[0]), L1 = Math.log10(erg.x[erg.x.length - 1]);
  ctx.font = `${gr}px system-ui, sans-serif`; ctx.textBaseline = 'middle';
  const einheit = erg.achse === 'w' ? 's⁻¹' : 'Hz';
  if (erg.offen) belegt.push([X(-1) - gr, Y(0) - gr, X(-1) + gr, Y(0) + gr]);
  const marken = [];
  for (let d = Math.ceil(L0 - 1e-9); d <= Math.floor(L1 + 1e-9); d++) marken.push(10 ** d);
  if (marken.length < 3) for (let d = Math.floor(L0); d <= Math.ceil(L1); d++) for (const m of [2, 5]) { const x = m * 10 ** d; if (x > erg.x[0] && x < erg.x[erg.x.length - 1]) marken.push(x); }
  marken.sort((p, q) => p - q);
  for (const fx of marken) {
    const c = wertBei(erg, fx); if (!c) continue;
    const px = X(c.re), py = Y(c.im); if (!drin([px, py])) continue;
    ctx.fillStyle = f.kanal[0]; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 2 * Math.PI); ctx.fill();
    // Tangente aus den Nachbarpunkten
    const i = Math.max(1, Math.min(pkt.length - 2, erg.x.findIndex((x) => x >= fx)));
    let tx = pkt[i + 1][0] - pkt[i - 1][0], ty = pkt[i + 1][1] - pkt[i - 1][1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
    const txt = fmt(fx, einheit, 3, sp), tb = ctx.measureText(txt).width, th = gr * 1.2;
    let gesetzt = false;
    for (const s of [1, -1]) for (const abstand of [8, 16]) {
      if (gesetzt) break;
      const nx = -ty * s, ny = tx * s, ax = px + nx * abstand, ay = py + ny * abstand;
      const lx = nx >= 0 ? ax : ax - tb, rect = [lx - 2, ay - th / 2, lx + tb + 2, ay + th / 2];
      if (rect[0] < fx0 || rect[2] > fx1 || rect[1] < fy0 || rect[3] > fy1) continue;
      if (belegt.some((r) => rect[0] < r[2] && rect[2] > r[0] && rect[1] < r[3] && rect[3] > r[1])) continue;
      let stoss = false; for (let q = 1; q < pkt.length && !stoss; q++) if (trifft(pkt[q - 1], pkt[q], rect)) stoss = true;
      if (stoss) continue;
      ctx.fillStyle = f.leise; ctx.textAlign = 'left'; ctx.fillText(txt, lx, ay); belegt.push(rect); gesetzt = true;
    }
  }
  // kritischer Punkt −1
  if (erg.offen) {
    const x = X(-1), y = Y(0), s = 6;
    ctx.strokeStyle = f.akzent; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x - s, y + s); ctx.lineTo(x + s, y - s); ctx.stroke();
    ctx.font = `600 ${gr}px system-ui, sans-serif`; const txt = '−1', tb = ctx.measureText(txt).width;
    for (const [lx, ly] of [[x - tb - 8, y - gr], [x - tb - 8, y + gr], [x + 8, y - gr], [x + 8, y + gr]]) {
      const rect = [lx - 2, ly - gr * 0.6, lx + tb + 2, ly + gr * 0.6];
      let stoss = rect[0] < fx0 || rect[2] > fx1 || belegt.some((r) => rect[0] < r[2] && rect[2] > r[0] && rect[1] < r[3] && rect[3] > r[1]);
      for (let q = 1; q < pkt.length && !stoss; q++) if (trifft(pkt[q - 1], pkt[q], rect)) stoss = true;
      if (stoss) continue;
      ctx.fillStyle = f.akzent; ctx.textAlign = 'left'; ctx.fillText(txt, lx, ly); break;
    }
  }
  // Ablesepunkt
  const c = Z.fq.cursor != null ? wertBei(erg, Z.fq.cursor) : null;
  if (c && !umgeleitet()) {
    const x = X(c.re), y = Y(c.im);
    ctx.strokeStyle = f.schrift; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6, 0, 2 * Math.PI); ctx.stroke();
  }
  ctx.restore();
  if (!umgeleitet()) {
    const v = erg.achse === 'w' ? 'ω' : 'f', fnH = fn.replace('_0', '<sub>0</sub>');
    const txt = c ? `<span>${v} = ${xText(erg, c.x, sp)}</span><span>Re = ${fmt(c.re, '', 3, sp)}</span><span>Im = ${fmt(c.im, '', 3, sp)}</span><span>|${fnH}| = ${fmt(10 ** (c.db / 20), '', 3, sp)} (${dbText(c.db, sp)})</span><span>φ = ${gradText(c.phi, sp)}</span>` : '';
    if (el.ablesung.innerHTML !== txt) el.ablesung.innerHTML = txt;
  }
  if (tafel) zeichneTafel(ctx, f, gr, w - tafel, 0, tafel, h, kw);
}

export const ortskurveBild = () => el.canvas;
