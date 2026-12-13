// Sprungantwort: Verläufe der Signalblöcke (Regelungstechnik) aus sim.regel.verlauf(id, 0, t0).
import { katalog } from '../bereiche/index.js';
import { fmt } from '../core/einheit.js';
import { Z, an } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { schuetze } from './formel.js';
import { farben, bereite, schoen, umgeleitet } from './diagramm.js';

let el = {};
const aus = new Set();            // abgewählte Blöcke

export function baueSprung(wurzel) {
  wurzel.innerHTML = `<div class="dg-kopf"><div class="kanaele"></div></div>
    <div class="dg-flaeche"><canvas class="dg-canvas" aria-label="${t('sprung')}"></canvas><div class="dg-leer leise"></div></div>`;
  el = { wurzel, kanaele: wurzel.querySelector('.kanaele'), canvas: wurzel.querySelector('canvas'), leer: wurzel.querySelector('.dg-leer') };
  el.kanaele.addEventListener('click', (e) => { const k = e.target.closest('[data-block]'); if (!k) return; const id = k.dataset.block; if (aus.has(id)) aus.delete(id); else aus.add(id); kopf(); zeichneSprung(); });
  new ResizeObserver(() => zeichneSprung()).observe(el.canvas);
  an('bild', zeichneSprung); an('lauf', () => { kopf(); zeichneSprung(); }); an('schaltung', kopf); an('einst', zeichneSprung); an('sprache', zeichneSprung);
  kopf();
}
const bloecke = () => Z.s.bauteile.filter((b) => katalog[b.typ]?.signal);

function kopf() {
  const f = farben();
  el.kanaele.innerHTML = bloecke().map((b, i) => `<button type="button" class="kanal" data-block="${b.id}" aria-pressed="${aus.has(b.id) ? 'false' : 'true'}" style="--farbe:${f.kanal[i % f.kanal.length]}"><i></i>${schuetze(b.name ?? b.typ)}</button>`).join('');
}

export function zeichneSprung() {
  if (!el.canvas || (!umgeleitet() && el.wurzel.closest('[hidden]'))) return;
  const { ctx, w, h } = bereite(el.canvas), f = farben(), sp = aktuelleSprache(), gr = f.schriftGr, sim = Z.sim;
  const alle = bloecke();
  el.leer.textContent = !alle.length ? t('keineBloecke') : !sim ? t('simAus') : '';
  if (!sim || !alle.length || !sim.regel?.aktiv) return;
  const kurven = alle.map((b, i) => ({ b, i, v: sim.regel.verlauf(b.id, 0, 0) })).filter((k) => !aus.has(k.b.id) && k.v.t.length);
  if (!kurven.length) return;
  const x0 = 62, x1 = w - 14, y0 = 10, y1 = h - 26, bw = x1 - x0, bh = y1 - y0;
  let tmax = 0, lo = 0, hi = 0;
  for (const k of kurven) { tmax = Math.max(tmax, k.v.t[k.v.t.length - 1]); for (const y of k.v.y) { lo = Math.min(lo, y); hi = Math.max(hi, y); } }
  tmax = Math.max(tmax, sim.fenster ?? 1); const dy = schoen((hi - lo || 1) / 5); lo = Math.floor(lo / dy) * dy; hi = Math.ceil(hi / dy) * dy || dy;
  const X = (tt) => x0 + (tt / tmax) * bw, Y = (v) => y1 - ((v - lo) / (hi - lo)) * bh;
  ctx.strokeStyle = f.gitter; ctx.fillStyle = f.leise; ctx.font = `${gr}px system-ui, sans-serif`; ctx.lineWidth = 1;
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let v = lo; v <= hi + dy * 1e-6; v += dy) {
    const y = Y(v); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.textBaseline = Math.abs(v - lo) < dy * 1e-6 ? 'bottom' : Math.abs(v - hi) < dy * 1e-6 ? 'top' : 'middle';
    ctx.fillText(fmt(Math.abs(v) < dy * 1e-6 ? 0 : v, '', 3, sp), x0 - 4, y);
  }
  const dx = schoen(tmax / 8); ctx.textBaseline = 'top';
  for (let tt = 0; tt <= tmax + dx * 1e-6; tt += dx) {
    const x = X(tt); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
    ctx.textAlign = tt === 0 ? 'left' : x > x1 - 30 ? 'right' : 'center'; ctx.fillText(fmt(tt, 's', 3, sp), x, y1 + 4);
  }
  // Achsen: Ausgangsgröße y (bezogen, ohne Einheit) über der Zeit t
  ctx.fillStyle = f.schrift; ctx.font = `italic ${gr}px system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
  ctx.fillText('y', 6, y0); ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText('t', x1, y1 - 2);
  ctx.font = `${gr}px system-ui, sans-serif`;
  ctx.lineWidth = f.linie;
  for (const k of kurven) {
    ctx.strokeStyle = f.kanal[k.i % f.kanal.length]; ctx.beginPath();
    const n = k.v.t.length, schritt = Math.max(1, Math.floor(n / (bw * 2)));
    for (let j = 0; j < n; j += schritt) { const x = X(k.v.t[j]), y = Y(k.v.y[j]); if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
  }
}
export const sprungBild = () => el.canvas;
