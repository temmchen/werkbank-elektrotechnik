// Taktplan / Zeitablaufdiagramm: Stufenspuren aus sim.schreiber.spuren() untereinander, gemeinsame Zeitachse, mitlaufend.
import { fmt } from '../core/einheit.js';
import { Z, an } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { farben, bereite, schoen, umgeleitet } from './diagramm.js';
import { istEchtzeit } from './lauf.js';

let el = {};
export function baueTaktplan(wurzel) {
  wurzel.innerHTML = `<div class="dg-flaeche"><canvas class="dg-canvas" aria-label="${t('taktplan')}"></canvas><div class="dg-leer leise"></div></div>`;
  el = { wurzel, canvas: wurzel.querySelector('canvas'), leer: wurzel.querySelector('.dg-leer') };
  new ResizeObserver(() => zeichneTaktplan()).observe(el.canvas);
  an('bild', zeichneTaktplan); an('lauf', zeichneTaktplan); an('einst', zeichneTaktplan); an('sprache', zeichneTaktplan);
}

// Sichtbare Zeitspanne: Schütz-, Digital- und Gleichstromschaltungen 10 s, sonst ein Fenster
export const spanne = (sim) => (istEchtzeit(sim) ? Math.max(10, sim.fenster) : sim.fenster);

export function zeichneTaktplan() {
  if (!el.canvas || (!umgeleitet() && el.wurzel.closest('[hidden]'))) return;
  const { ctx, w, h } = bereite(el.canvas), f = farben(), sp = aktuelleSprache(), gr = f.schriftGr, sim = Z.sim;
  const spuren = sim?.schreiber.spuren() ?? [];
  el.leer.textContent = !sim ? t('simAus') : spuren.length ? '' : t('keineSpuren');
  if (!spuren.length) return;
  const links = 70, rechts = 14, unten = 24, x0 = links, x1 = w - rechts, bw = x1 - x0;
  const T = spanne(sim), tE = Math.max(sim.t, T), tA = tE - T, X = (tt) => x0 + ((tt - tA) / T) * bw;
  const hoehe = Math.max(16, Math.min(40, (h - unten - 6) / spuren.length));
  // Zeitachse
  const d = schoen(T / 8);
  ctx.strokeStyle = f.gitter; ctx.fillStyle = f.leise; ctx.font = `${gr}px system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.lineWidth = 1;
  for (let tt = Math.ceil(tA / d) * d; tt <= tE + 1e-12; tt += d) { const x = X(tt); ctx.beginPath(); ctx.moveTo(x, 4); ctx.lineTo(x, h - unten); ctx.stroke(); ctx.textAlign = x > w - 30 ? 'right' : 'center'; ctx.fillText(fmt(tt, 's', 3, sp), Math.min(x, w - 2), h - unten + 4); }
  spuren.forEach((s, i) => {
    const yo = 6 + i * hoehe, yu = yo + hoehe - 6;
    const max = Math.max(1, ...s.punkte.map((p) => p[1]));
    const Y = (v) => yu - (v / max) * (yu - yo - 2);
    ctx.fillStyle = f.schrift; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(s.name, x0 - 8, (yo + yu) / 2);
    ctx.strokeStyle = f.gitter; ctx.beginPath(); ctx.moveTo(x0, yu); ctx.lineTo(x1, yu); ctx.stroke();
    ctx.strokeStyle = f.kanal[i % f.kanal.length]; ctx.lineWidth = f.linie; ctx.beginPath();
    let v = 0; const pk = s.punkte;
    for (const p of pk) if (p[0] <= tA) v = p[1];
    ctx.moveTo(x0, Y(v));
    for (const p of pk) { if (p[0] <= tA) continue; if (p[0] > tE) break; const x = X(p[0]); ctx.lineTo(x, Y(v)); v = p[1]; ctx.lineTo(x, Y(v)); }
    ctx.lineTo(X(Math.min(sim.t, tE)), Y(v)); ctx.stroke(); ctx.lineWidth = 1;
  });
}
export const taktplanBild = () => el.canvas;
