// Oszilloskop: bis 4 Kanäle (Bauteil + u/i/p), linke Achse für die erste Einheit, rechte für die zweite,
// Skalierung auto oder fest (Wert je Teilung), zwei Cursor mit Ablesewerten, Standbild.
import { katalog } from '../bereiche/index.js';
import { fmt, lies } from '../core/einheit.js';
import { Z, an } from './zustand.js';
import { t, aktuelleSprache } from './texte.js';
import { schuetze } from './formel.js';
import { verlaufVon, einheitVon } from './messwerte.js';
import { ausOszi } from './aktionen.js';
import { farben, bereite, schoen, textMitIndex, umgeleitet } from './diagramm.js';
import { groesstwerte } from './zeichnen.js';

const TEIL_X = 10, TEIL_Y = 8;
let el = {}, standbild = null;
const skala = { l: { auto: true, wert: 1 }, r: { auto: true, wert: 1 } };
const cursor = { a: null, b: null };           // Lage als Anteil des Fensters 0 … 1

export function baueOszi(wurzel) {
  wurzel.innerHTML = `<div class="dg-kopf"><div class="kanaele"></div>
    <div class="dg-knoepfe">
      <span class="achse" data-achse="l"><button type="button" class="knopf klein" data-auto="l"></button><input type="text" class="skala" data-skala="l" aria-label="l" inputmode="decimal"></span>
      <span class="achse" data-achse="r"><button type="button" class="knopf klein" data-auto="r"></button><input type="text" class="skala" data-skala="r" aria-label="r" inputmode="decimal"></span>
      <button type="button" class="knopf klein" data-standbild aria-pressed="false">${t('standbild')}</button>
      <button type="button" class="knopf klein" data-cursorweg>${t('cursorWeg')}</button>
    </div></div>
    <div class="dg-flaeche"><canvas class="dg-canvas" aria-label="${t('oszi')}"></canvas><div class="dg-leer leise"></div></div>
    <div class="dg-ablesung" aria-live="off"></div>`;
  el = { wurzel, kanaele: wurzel.querySelector('.kanaele'), canvas: wurzel.querySelector('canvas'), leer: wurzel.querySelector('.dg-leer'), ablesung: wurzel.querySelector('.dg-ablesung') };
  for (const a of ['l', 'r']) {
    wurzel.querySelector(`[data-auto="${a}"]`).addEventListener('click', () => { skala[a].auto = !skala[a].auto; kopf(); zeichneOszi(); });
    wurzel.querySelector(`[data-skala="${a}"]`).addEventListener('change', (e) => { const v = lies(e.target.value); if (v > 0) { skala[a].wert = v; skala[a].auto = false; } kopf(); zeichneOszi(); });
  }
  wurzel.querySelector('[data-standbild]').addEventListener('click', (e) => { standbild = standbild ? null : schnappschuss(); e.currentTarget.setAttribute('aria-pressed', standbild ? 'true' : 'false'); zeichneOszi(); });
  wurzel.querySelector('[data-cursorweg]').addEventListener('click', () => { cursor.a = cursor.b = null; zeichneOszi(); });
  el.kanaele.addEventListener('click', (e) => { const k = e.target.closest('[data-weg]'); if (k) ausOszi(+k.dataset.weg); });
  // Cursor setzen und ziehen
  let zieht = null;
  el.canvas.addEventListener('pointerdown', (e) => {
    const x = anteil(e); if (x == null) return;
    el.canvas.setPointerCapture(e.pointerId);
    if (cursor.a == null) { cursor.a = x; zieht = 'a'; }
    else if (cursor.b == null) { cursor.b = x; zieht = 'b'; }
    else zieht = Math.abs(cursor.a - x) < Math.abs(cursor.b - x) ? 'a' : 'b';
    cursor[zieht] = x; zeichneOszi();
  });
  el.canvas.addEventListener('pointermove', (e) => { if (zieht) { const x = anteil(e); if (x != null) { cursor[zieht] = x; zeichneOszi(); } } });
  el.canvas.addEventListener('pointerup', () => { zieht = null; });
  el.canvas.addEventListener('pointercancel', () => { zieht = null; });
  new ResizeObserver(() => zeichneOszi()).observe(el.canvas);
  an('bild', zeichneOszi); an('kanaele', () => { kopf(); zeichneOszi(); }); an('lauf', () => { if (!Z.sim) standbild = null; kopf(); zeichneOszi(); });
  an('einst', () => zeichneOszi());
  an('sprache', () => { wurzel.querySelector('[data-standbild]').textContent = t('standbild'); wurzel.querySelector('[data-cursorweg]').textContent = t('cursorWeg'); kopf(); zeichneOszi(); });
  kopf();
}
const RAND = { l: 56, r: 56, o: 10, u: 26 };
function anteil(e) { const r = el.canvas.getBoundingClientRect(), x = (e.clientX - r.left - RAND.l) / (r.width - RAND.l - RAND.r); return x < -0.02 || x > 1.02 ? null : Math.min(1, Math.max(0, x)); }

const bauteil = (bid) => Z.s.bauteile.find((b) => b.id === bid);
const kanalName = (k) => { const b = bauteil(k.bid); return `${k.groesse.toUpperCase()}_{${b?.name ?? '?'}}`; };

function achsenEinheiten(kanaele) {
  const e = kanaele.map((k) => einheitVon(k.groesse));
  const l = e.includes('V') ? 'V' : e[0] ?? 'V';
  const r = e.includes('A') && l !== 'A' ? 'A' : e.find((x) => x !== l) ?? null;
  return { l, r };
}

function kopf() {
  const f = farben(), { l, r } = achsenEinheiten(Z.oszi), sp = aktuelleSprache();
  el.kanaele.innerHTML = Z.oszi.map((k, i) => `<span class="kanal" style="--farbe:${f.kanal[i]}"><i></i>${schuetze(kanalName(k).replace(/_\{(.*)\}/, ' $1'))}<button type="button" data-weg="${i}" aria-label="${t('kanalWeg')}">✕</button></span>`).join('');
  for (const [a, einheit] of [['l', l], ['r', r]]) {
    const span = el.wurzel.querySelector(`[data-achse="${a}"]`); span.hidden = !einheit;
    const k = span.querySelector('button'), inp = span.querySelector('input');
    k.textContent = `${einheit ?? ''}: ${skala[a].auto ? t('skalaAuto') : t('skalaFest')}`; k.setAttribute('aria-pressed', skala[a].auto ? 'true' : 'false');
    if (document.activeElement !== inp) inp.value = fmt(skala[a].wert, (einheit ?? '') + '/div', 3, sp);
    inp.setAttribute('aria-label', `${einheit}/div`);
  }
}

function daten() {
  const sim = Z.sim; if (!sim) return null;
  // Rechenreste (z. B. pA in einem offenen Leiter) als 0 zeichnen statt sie auf volle Höhe zu skalieren
  const max = groesstwerte(sim, Z.s, katalog), G = { u: 'U', i: 'I', p: 'P' };
  const k = Z.oszi.map((kn) => {
    const b = bauteil(kn.bid); if (!b) return null;
    const v = verlaufVon(sim, b, katalog[b.typ], kn.groesse, 600), gm = max[G[kn.groesse]] ?? 0;
    const rest = gm > 0 && v.y.every((y) => Math.abs(y) < gm * 1e-9);
    return { ...kn, v: rest ? { t: v.t, y: v.y.map(() => 0) } : v };
  }).filter(Boolean);
  return { kanaele: k, tEnde: sim.t, fenster: sim.fenster, f: sim.f };
}
function schnappschuss() { const d = daten(); return d && JSON.parse(JSON.stringify(d)); }

// Wert eines Verlaufs zur Zeit t (linear zwischen den Punkten)
export function wertBei(v, t) {
  const T = v.t; if (!T.length) return null;
  if (t <= T[0]) return v.y[0]; if (t >= T[T.length - 1]) return v.y[T.length - 1];
  let lo = 0, hi = T.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (T[m] <= t) lo = m; else hi = m; }
  const u = (t - T[lo]) / (T[hi] - T[lo] || 1); return v.y[lo] + u * (v.y[hi] - v.y[lo]);
}

// Zeitpunkt für das drehende Zeigerdiagramm: Cursor A, sonst rechter Rand
export function zeigerZeit() {
  const d = standbild ?? (Z.sim ? { tEnde: Z.sim.t, fenster: Z.sim.fenster } : null); if (!d) return 0;
  return cursor.a != null ? d.tEnde - d.fenster + cursor.a * d.fenster : d.tEnde;
}

export function zeichneOszi() {
  if (!el.canvas || (!umgeleitet() && el.wurzel.closest('[hidden]'))) return;
  const { ctx, w, h } = bereite(el.canvas), f = farben(), sp = aktuelleSprache(), gr = f.schriftGr;
  const d = standbild ?? daten();
  el.leer.textContent = !Z.sim && !standbild ? t('simAus') : !Z.oszi.length ? t('keinKanal') : '';
  const x0 = RAND.l, x1 = w - RAND.r, y0 = RAND.o, y1 = h - RAND.u, bw = x1 - x0, bh = y1 - y0;
  if (bw < 20 || bh < 20) return;
  // Gitter
  ctx.strokeStyle = f.gitter; ctx.lineWidth = 1;
  for (let i = 0; i <= TEIL_X; i++) { const x = x0 + (bw * i) / TEIL_X; ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); }
  for (let i = 0; i <= TEIL_Y; i++) { const y = y0 + (bh * i) / TEIL_Y; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
  ctx.strokeStyle = f.rand; ctx.beginPath(); ctx.moveTo(x0, (y0 + y1) / 2); ctx.lineTo(x1, (y0 + y1) / 2); ctx.stroke();
  if (!d || !d.kanaele?.length) { el.ablesung.textContent = ''; return; }
  const ta = d.tEnde - d.fenster, X = (t) => x0 + ((t - ta) / d.fenster) * bw;
  const { l, r } = achsenEinheiten(d.kanaele);
  const achse = (k) => (einheitVon(k.groesse) === l ? 'l' : einheitVon(k.groesse) === r ? 'r' : 'x');
  // Skalen (Wert je Teilung)
  const teilung = {};
  for (const a of ['l', 'r', 'x']) {
    let m = 0; for (const k of d.kanaele) if (achse(k) === a) for (const y of k.v.y) m = Math.max(m, Math.abs(y));
    teilung[a] = a !== 'x' && !skala[a].auto ? skala[a].wert : m > 1e-12 ? schoen(m / (TEIL_Y / 2) * 1.12) : (skala[a]?.wert ?? 1);
    if (a !== 'x' && skala[a].auto && teilung[a] !== skala[a].wert) {
      skala[a].wert = teilung[a];
      const inp = el.wurzel.querySelector(`[data-skala="${a}"]`);
      if (document.activeElement !== inp) inp.value = fmt(teilung[a], ((a === 'l' ? l : r) ?? '') + '/div', 3, sp);
    }
  }
  const Y = (v, a) => (y0 + y1) / 2 - (v / (teilung[a] * TEIL_Y / 2)) * (bh / 2);
  // Achsenbeschriftung
  ctx.fillStyle = f.leise; ctx.font = `${gr}px system-ui, sans-serif`; ctx.textBaseline = 'middle';
  for (let i = 0; i <= TEIL_Y; i += 2) {
    const v = ((TEIL_Y / 2 - i) * 1), y = y0 + (bh * i) / TEIL_Y;
    // oberste und unterste Marke nach innen, damit sie nicht an die Zeitachse stoßen
    ctx.textBaseline = i === 0 ? 'top' : i === TEIL_Y ? 'bottom' : 'middle';
    ctx.textAlign = 'right'; ctx.fillText(fmt(v * teilung.l, l, 2, sp), x0 - 4, y);
    if (r) { ctx.textAlign = 'left'; ctx.fillText(fmt(v * teilung.r, r, 2, sp), x1 + 4, y); }
  }
  ctx.textBaseline = 'top';
  for (let i = 0; i <= TEIL_X; i += 2) { ctx.textAlign = i === 0 ? 'left' : i === TEIL_X ? 'right' : 'center'; ctx.fillText(fmt(ta + (d.fenster * i) / TEIL_X, 's', 3, sp), x0 + (bw * i) / TEIL_X, y1 + 5); }
  // Kurven
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, bw, bh); ctx.clip();
  ctx.lineWidth = f.linie; ctx.lineJoin = 'round';
  d.kanaele.forEach((k, i) => {
    const a = achse(k); ctx.strokeStyle = f.kanal[Z.oszi.findIndex((q) => q.bid === k.bid && q.groesse === k.groesse)] ?? f.kanal[i];
    ctx.beginPath(); let erst = true;
    const T = k.v.t, V = k.v.y, schritt = Math.max(1, Math.floor(T.length / (bw * 2)));
    for (let j = 0; j < T.length; j += schritt) { const x = X(T[j]), y = Y(V[j], a); if (erst) { ctx.moveTo(x, y); erst = false; } else ctx.lineTo(x, y); }
    ctx.stroke();
  });
  // Zeitmarke des drehenden Zeigerdiagramms
  if (Z.drehend && Z.sim?.modus === 'wechsel') { const xm = X(zeigerZeit()); ctx.strokeStyle = f.akzent; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xm, y0); ctx.lineTo(xm, y1); ctx.stroke(); ctx.setLineDash([]); }
  // Cursor
  const ablesen = [];
  for (const c of ['a', 'b']) {
    if (cursor[c] == null) continue;
    const x = x0 + cursor[c] * bw, tc = ta + cursor[c] * d.fenster;
    ctx.strokeStyle = f.schrift; ctx.lineWidth = 1.2; ctx.setLineDash(c === 'a' ? [] : [6, 4]);
    ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = f.schrift; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(c.toUpperCase(), x + 3, y0 + 2);
    ablesen.push(`<span><b>${c.toUpperCase()}</b> t = ${fmt(tc, 's', 4, sp)}` + d.kanaele.map((k) => ` · ${schuetze(kanalName(k).replace(/_\{(.*)\}/, ' $1'))} = ${fmt(wertBei(k.v, tc), einheitVon(k.groesse), 3, sp)}`).join('') + '</span>');
  }
  ctx.restore();
  if (cursor.a != null && cursor.b != null) { const dt = Math.abs(cursor.b - cursor.a) * d.fenster; ablesen.push(`<span>Δt = ${fmt(dt, 's', 3, sp)} · 1/Δt = ${fmt(dt ? 1 / dt : null, 'Hz', 3, sp)}</span>`); }
  const html = ablesen.join('');
  if (el.ablesung.innerHTML !== html) el.ablesung.innerHTML = html;
  // Kanalnamen in der Ecke
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // auf hinterlegtem Feld, damit Kurven am oberen Rand die Namen nicht verdecken
  let lx = x0 + 6, breite = 0;
  ctx.font = `${gr}px system-ui, sans-serif`;
  // Kanäle ohne eigene Achse (dritte Einheit, z. B. W neben V und A) nennen ihren Maßstab in der Legende
  const legende = (k) => kanalName(k) + (achse(k) === 'x' ? ` (${fmt(teilung.x, einheitVon(k.groesse) + '/div', 3, sp)})` : '');
  for (const k of d.kanaele) breite += ctx.measureText(legende(k).replace(/_\{(.*)\}/, '$1')).width + 12;
  ctx.globalAlpha = 0.85; ctx.fillStyle = f.grund; ctx.fillRect(x0 + 2, y0 + 2, breite + 4, gr * 1.6); ctx.globalAlpha = 1;
  d.kanaele.forEach((k, i) => { ctx.fillStyle = f.kanal[Z.oszi.findIndex((q) => q.bid === k.bid && q.groesse === k.groesse)] ?? f.kanal[i]; lx += textMitIndex(ctx, legende(k), lx, y0 + gr + 4, gr) + 12; });
}
export const oszilloskopBild = () => el.canvas;
