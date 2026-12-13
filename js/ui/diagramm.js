// Gemeinsames für die Diagramme auf Canvas: Größe und Auflösung, Farben aus dem Stil, Teilungen.

export const KANALFARBEN = ['--k1', '--k2', '--k3', '--k4', '--k5', '--k6', '--k7', '--k8'];

// Umleitung für den Export: Die Zeichner malen dann in einen fremden Kontext (Bild in Druckgröße oder PDF-Aufzeichner)
// mit eigener Größe und eigenen Farben. ziel = { ctx, w, h, farben? } oder null.
let umleitung = null;
export function leiteUm(ziel) { umleitung = ziel; }
export const umgeleitet = () => !!umleitung;

export function farben() {
  if (umleitung?.farben) return umleitung.farben;
  const cs = getComputedStyle(document.documentElement), v = (n, s) => cs.getPropertyValue(n).trim() || s;
  return { grund: v('--flaeche', '#fff'), schrift: v('--schrift', '#111'), leise: v('--schrift-leise', '#555'), rand: v('--rand', '#bbb'),
    gitter: v('--gitter', 'rgba(128,128,128,.25)'), akzent: v('--akzent', '#1a5bc4'), kanal: KANALFARBEN.map((k, i) => v(k, ['#d4351c', '#1a5bc4', '#1e8a3a', '#a2489c'][i % 4])),
    linie: parseFloat(v('--linie-diagramm', '2')) || 2, schriftGr: parseFloat(v('--schrift-diagramm', '12')) || 12 };
}

// Canvas auf Elementgröße und Gerätepixel bringen; liefert ctx in CSS-Pixeln
export function bereite(canvas) {
  if (umleitung) return { ctx: umleitung.ctx, w: umleitung.w, h: umleitung.h };
  const r = canvas.getBoundingClientRect(), f = devicePixelRatio || 1;
  const w = Math.max(1, Math.round(r.width * f)), h = Math.max(1, Math.round(r.height * f));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d'); ctx.setTransform(f, 0, 0, f, 0, 0); ctx.clearRect(0, 0, r.width, r.height);
  return { ctx, w: r.width, h: r.height };
}

// Schöne Zahl ≥ x aus 1, 2, 5 · 10^n
export function schoen(x) {
  if (!(x > 0) || !Number.isFinite(x)) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(x))), m = x / e;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * e;
}

// Feinere Stufung für Zeigermaßstäbe: 1; 1,2; 1,5; 2; 2,5; 3; 4; 5; 6; 8 · 10^n
export function schoenFein(x) {
  if (!(x > 0) || !Number.isFinite(x)) return 1;
  const e = Math.pow(10, Math.floor(Math.log10(x))), m = x / e;
  return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => m <= s + 1e-9) ?? 10) * e;
}

// Text mit Index: 'U_R1 = 5 V' → U mit tiefgestelltem R1
export function textMitIndex(ctx, s, x, y, gr) {
  const teile = String(s).split(/_\{([^}]*)\}|_([A-Za-z0-9]+)/);
  let px = x;
  const anker = ctx.textAlign; ctx.textAlign = 'left';
  // Breite vorab für zentrierte oder rechtsbündige Ausgabe
  let breite = 0;
  for (let i = 0; i < teile.length; i++) { const t = teile[i]; if (t === undefined) continue; const idx = i % 3 !== 0; ctx.font = `${idx ? gr * 0.75 : gr}px system-ui, sans-serif`; breite += ctx.measureText(t).width; }
  if (anker === 'center') px -= breite / 2; else if (anker === 'right' || anker === 'end') px -= breite;
  for (let i = 0; i < teile.length; i++) {
    const t = teile[i]; if (t === undefined || t === '') continue; const idx = i % 3 !== 0;
    ctx.font = `${idx ? gr * 0.75 : gr}px system-ui, sans-serif`;
    ctx.fillText(t, px, idx ? y + gr * 0.3 : y); px += ctx.measureText(t).width;
  }
  ctx.textAlign = anker;
  return breite;
}

export function pfeilCanvas(ctx, x1, y1, x2, y2, spitze = 9) {
  const a = Math.atan2(y2 - y1, x2 - x1), l = Math.hypot(x2 - x1, y2 - y1);
  if (l < 1) return;
  const s = Math.min(spitze, l * 0.5);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - s * 0.7 * Math.cos(a), y2 - s * 0.7 * Math.sin(a)); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - s * Math.cos(a - 0.4), y2 - s * Math.sin(a - 0.4)); ctx.lineTo(x2 - s * Math.cos(a + 0.4), y2 - s * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
}
