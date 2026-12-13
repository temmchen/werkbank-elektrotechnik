// Zeigerdiagramm: Spannungs- und Stromzeiger (Effektivwerte) gewählter Bauteile mit getrennten Maßstäben,
// Bezugszeiger, „drehend“ (Winkel ω·t synchron zur Zeitmarke im Oszilloskop) und Leistungsdreieck.
import { katalog } from '../bereiche/index.js';
import { fmt } from '../core/einheit.js';
import { Z, an, melde } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { schuetze } from './formel.js';
import { zeigerVon, polar, leistung, normWinkel } from './messwerte.js';
import { ausZeiger } from './aktionen.js';
import { farben, bereite, schoenFein, textMitIndex, pfeilCanvas, umgeleitet } from './diagramm.js';
import { zeigerZeit } from './oszi.js';
import { groesstwerte, istRest } from './zeichnen.js';

let el = {};

export function baueZeiger(wurzel) {
  wurzel.innerHTML = `<div class="dg-kopf"><div class="kanaele"></div>
    <div class="dg-knoepfe">
      <label class="klein-feld">${t('bezug')} <select data-bezug></select></label>
      <button type="button" class="knopf klein" data-drehend aria-pressed="false">${t('drehend')}</button>
      <label class="klein-feld">${t('dreieck')} <select data-dreieck></select></label>
    </div></div>
    <div class="dg-flaeche"><canvas class="dg-canvas" aria-label="${t('zeigerdiagramm')}"></canvas><div class="dg-leer leise"></div></div>`;
  el = { wurzel, kanaele: wurzel.querySelector('.kanaele'), canvas: wurzel.querySelector('canvas'), leer: wurzel.querySelector('.dg-leer'),
    bezug: wurzel.querySelector('[data-bezug]'), dreieck: wurzel.querySelector('[data-dreieck]'), drehend: wurzel.querySelector('[data-drehend]') };
  el.bezug.addEventListener('change', () => { Z.bezug = el.bezug.value || null; zeichneZeiger(); });
  el.dreieck.addEventListener('change', () => { Z.dreieck = el.dreieck.value || null; zeichneZeiger(); });
  el.drehend.addEventListener('click', () => { Z.drehend = !Z.drehend; el.drehend.setAttribute('aria-pressed', Z.drehend ? 'true' : 'false'); el.bezug.disabled = Z.drehend; melde('bild'); });
  el.kanaele.addEventListener('click', (e) => { const k = e.target.closest('[data-weg]'); if (k) ausZeiger(+k.dataset.weg); });
  new ResizeObserver(() => zeichneZeiger()).observe(el.canvas);
  an('bild', zeichneZeiger); an('kanaele', () => { kopf(); zeichneZeiger(); }); an('schaltung', kopf); an('lauf', () => { kopf(); zeichneZeiger(); });
  an('einst', zeichneZeiger);
  an('sprache', () => { el.drehend.textContent = t('drehend'); kopf(); zeichneZeiger(); });
  kopf();
}

const bauteil = (bid) => Z.s.bauteile.find((b) => b.id === bid);
const kurz = (k) => `${k.groesse.toUpperCase()} ${bauteil(k.bid)?.name ?? '?'}`;

function kopf() {
  const f = farben();
  el.kanaele.innerHTML = Z.zeigerWahl.map((k, i) => `<span class="kanal" style="--farbe:${f.kanal[i % f.kanal.length]}"><i></i>${schuetze(kurz(k))}<button type="button" data-weg="${i}" aria-label="${t('kanalWeg')}">✕</button></span>`).join('');
  const bz = Z.bezug;
  el.bezug.innerHTML = `<option value="">${t('ohne')}</option>` + Z.zeigerWahl.map((k) => { const v = k.bid + ':' + k.groesse; return `<option value="${v}"${v === bz ? ' selected' : ''}>${schuetze(kurz(k))}</option>`; }).join('');
  const kandidaten = Z.s.bauteile.filter((b) => katalog[b.typ]?.netz && !katalog[b.typ]?.masse && !katalog[b.typ]?.messgeraet);
  el.dreieck.innerHTML = `<option value="">${t('aus')}</option><option value="gesamt"${Z.dreieck === 'gesamt' ? ' selected' : ''}>${t('gesamt')}</option>`
    + kandidaten.map((b) => `<option value="${b.id}"${Z.dreieck === b.id ? ' selected' : ''}>${schuetze(b.name ?? b.typ)}</option>`).join('');
  el.bezug.disabled = Z.drehend;
}

export function zeichneZeiger() {
  if (!el.canvas || (!umgeleitet() && el.wurzel.closest('[hidden]'))) return;
  const { ctx, w, h } = bereite(el.canvas), f = farben(), sp = aktuelleSprache(), gr = f.schriftGr, sim = Z.sim;
  if (!sim) { el.leer.textContent = t('simAus'); return; }
  if (sim.modus !== 'wechsel') { el.leer.textContent = t('zeigerNurWechsel'); return; }
  el.leer.textContent = Z.zeigerWahl.length ? '' : t('keinZeiger');
  const dreieck = Z.dreieck ? leistung(sim, Z.s, katalog, Z.dreieck === 'gesamt' ? null : Z.dreieck) : null;
  const bz = dreieck ? Math.max(160, w * 0.38) : 0, zw = w - bz;
  // Zeiger sammeln
  const liste = [], max = groesstwerte(sim, Z.s, katalog);
  Z.zeigerWahl.forEach((k, i) => {
    const b = bauteil(k.bid), z = b && zeigerVon(sim, b, katalog[b.typ]); if (!z) return;
    let w = k.groesse === 'u' ? z.u : z.i;
    if (istRest(Math.hypot(w.re, w.im), max[k.groesse === 'u' ? 'U' : 'I'])) w = { re: 0, im: 0 };      // Rechenrest → 0
    liste.push({ k, i, name: `${k.groesse.toUpperCase()}_{${b.name ?? ''}}`, z: w, farbe: f.kanal[i % f.kanal.length] });
  });
  // Drehung: Bezugszeiger auf 0°, oder drehend mit ω·t (ohne Bezug)
  let dreh = 0;
  if (Z.drehend) dreh = (2 * Math.PI * (sim.f ?? 0) * zeigerZeit()) % (2 * Math.PI);
  else if (Z.bezug) { const r = liste.find((x) => x.k.bid + ':' + x.k.groesse === Z.bezug); if (r) dreh = -Math.atan2(r.z.im, r.z.re); }
  const maxU = Math.max(0, ...liste.filter((x) => x.k.groesse === 'u').map((x) => Math.hypot(x.z.re, x.z.im)));
  const maxI = Math.max(0, ...liste.filter((x) => x.k.groesse === 'i').map((x) => Math.hypot(x.z.re, x.z.im)));
  // Kreis so groß wie möglich; rechts und links bleibt Platz für die Beschriftungen
  const rad = Math.max(20, Math.min(zw / 2 - 150, h / 2 - 18)), cx = zw / 2, cy = h / 2;
  const mU = schoenFein((maxU || 1) * 1.05), mI = schoenFein((maxI || 1) * 1.05);           // Wert, der dem Radius entspricht
  // Achsen und Kreis
  ctx.strokeStyle = f.gitter; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx - rad - 10, cy); ctx.lineTo(cx + rad + 10, cy); ctx.moveTo(cx, cy - rad - 10); ctx.lineTo(cx, cy + rad + 10); ctx.stroke();
  ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = f.leise; ctx.font = `${gr}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  let ly = h - 8;
  if (maxI) { ctx.fillText(`○ ≙ ${fmt(mI, 'A', 2, sp)}`, 6, ly); ly -= gr + 4; }
  if (maxU) ctx.fillText(`○ ≙ ${fmt(mU, 'V', 2, sp)}`, 6, ly);
  if (Z.drehend) { ctx.textAlign = 'right'; ctx.fillText(`ω·t = ${fmt(normWinkel((dreh * 180) / Math.PI), '°', 3, sp)}`, zw - 6, h - 8); }
  // Zeiger (y nach oben); Beschriftungen weichen einander senkrecht aus
  const belegt = [];
  for (const x of liste) {
    const { betrag, winkel } = polar(x.z), a = Math.atan2(x.z.im, x.z.re) + dreh;
    const l = (betrag / (x.k.groesse === 'u' ? mU : mI)) * rad, ex = cx + l * Math.cos(a), ey = cy - l * Math.sin(a);
    ctx.strokeStyle = ctx.fillStyle = x.farbe; ctx.lineWidth = f.linie + (x.k.groesse === 'u' ? 0.5 : 0);
    if (x.k.groesse === 'i') ctx.setLineDash([7, 4]);
    pfeilCanvas(ctx, cx, cy, ex, ey, 10 + f.linie); ctx.setLineDash([]);
    if (Z.drehend) { ctx.globalAlpha = 0.5; ctx.setLineDash([2, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(cx, ey); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    let lw = Z.bezug || Z.drehend ? normWinkel(winkel + (dreh * 180) / Math.PI) : winkel; if (Math.abs(lw) < 0.05) lw = 0;
    const txt = `${x.name} = ${fmt(betrag, x.k.groesse === 'u' ? 'V' : 'A', 3, sp)} ∠ ${fmt(lw, '°', 3, sp)}`;
    const rechts = Math.cos(a) >= 0;
    ctx.textAlign = rechts ? 'left' : 'right'; ctx.textBaseline = 'middle';
    ctx.font = `${gr}px system-ui, sans-serif`; const tb = ctx.measureText(txt.replace(/_\{([^}]*)\}/g, '$1')).width;
    const tx = Math.max(rechts ? 4 : tb + 4, Math.min(rechts ? zw - tb - 4 : zw - 4, ex + (rechts ? 8 : -8)));
    let ty = Math.max(gr, Math.min(h - gr, ey + (Math.sin(a) >= 0 ? -10 : 12)));
    const kasten = (y) => [rechts ? tx : tx - tb, y - gr * 0.7, rechts ? tx + tb : tx, y + gr * 0.7];
    const stoesst = (y) => belegt.some((r) => { const k = kasten(y); return k[0] < r[2] && k[2] > r[0] && k[1] < r[3] && k[3] > r[1]; });
    for (let n = 0; n < 12 && stoesst(ty); n++) ty += (Math.sin(a) >= 0 ? -1 : 1) * (gr * 1.4);
    belegt.push(kasten(ty));
    textMitIndex(ctx, txt, tx, ty, gr);
  }
  if (dreieck) zeichneDreieck(ctx, f, sp, gr, zw, 0, bz, h, dreieck);
}

function zeichneDreieck(ctx, f, sp, gr, x0, y0, w, h, { P, Q, S, phi }) {
  ctx.strokeStyle = f.rand; ctx.beginPath(); ctx.moveTo(x0 + 0.5, 8); ctx.lineTo(x0 + 0.5, h - 8); ctx.stroke();
  ctx.fillStyle = f.schrift; ctx.font = `600 ${gr}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  ctx.fillText(t('dreieck') + (Z.dreieck === 'gesamt' ? ` (${t('gesamt')})` : ` (${Z.s.bauteile.find((b) => b.id === Z.dreieck)?.name ?? ''})`), x0 + w / 2, 6);
  const m = Math.max(Math.abs(P), Math.abs(Q), 1e-12), rand = 40, verf = Math.min(w - 2 * rand - 30, h - 2 * rand - 20);
  const k = verf / m, px = Math.abs(P) * k * Math.sign(P || 1), qy = Q * k;
  const ax = x0 + rand + (P < 0 ? Math.abs(px) : 0), ay = Q >= 0 ? h - rand : rand + 20;
  const bx = ax + px, by = ay, cx2 = bx, cy2 = ay - qy;
  ctx.lineWidth = f.linie;
  ctx.strokeStyle = ctx.fillStyle = f.kanal[0]; pfeilCanvas(ctx, ax, ay, bx, by);
  ctx.strokeStyle = ctx.fillStyle = f.kanal[1]; pfeilCanvas(ctx, bx, by, cx2, cy2);
  ctx.strokeStyle = ctx.fillStyle = f.kanal[2]; pfeilCanvas(ctx, ax, ay, cx2, cy2);
  ctx.font = `${gr}px system-ui, sans-serif`; ctx.textBaseline = 'middle';
  ctx.fillStyle = f.kanal[0]; ctx.textAlign = 'center'; ctx.fillText(`P = ${fmt(P, 'W', 3, sp)}`, (ax + bx) / 2, ay + (Q >= 0 ? 14 : -14));
  ctx.fillStyle = f.kanal[1]; ctx.textAlign = 'left'; ctx.fillText(`Q = ${fmt(Q, 'var', 3, sp)}`, Math.max(bx, ax) + 6, (by + cy2) / 2);
  ctx.fillStyle = f.kanal[2]; ctx.textAlign = 'right'; ctx.fillText(`S = ${fmt(S, 'VA', 3, sp)}`, (ax + cx2) / 2 - 6, (ay + cy2) / 2 - 6);
  ctx.fillStyle = f.leise; ctx.textAlign = 'left'; ctx.fillText(`φ = ${fmt(phi, '°', 3, sp)} · cos φ = ${fmt(Math.cos((phi * Math.PI) / 180), '', 3, sp)}`, x0 + 8, h - 12);
}
export const zeigerBild = () => el.canvas;
