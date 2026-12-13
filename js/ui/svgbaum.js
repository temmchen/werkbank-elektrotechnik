// SVG-Text der Schaltung (js/ui/zeichnen.js) → Baum → Stil auflösen → PDF-Befehle oder flaches SVG mit festen
// Farben. Dieselben Zeichenbefehle wie am Bildschirm; gedeckt sind die Elemente, die die Schaltzeichen benutzen:
// g, line, rect, circle, ellipse, path (M L H V C S Q T A Z, auch relativ), polyline, polygon, text (+ tspan).
// Kein DOM.
import { zahl } from './pdf.js';
import { pdfText, breite as textBreite, FORMEL_KLEIN } from './schrift.js';
import { schuetze } from './formel.js';

// ------------------------------------------------------------ Lesen
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const entschluessle = (s) => String(s).replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m));

/// SVG-Text → Baum { name, attr, kinder: [Knoten | Text] }
export function liesSvg(text) {
  const wurzel = { name: '#wurzel', attr: {}, kinder: [] }, stapel = [wurzel];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(text))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[5] !== undefined) { if (m[5].trim() || stapel.at(-1).name === 'text' || stapel.at(-1).name === 'tspan') stapel.at(-1).kinder.push(entschluessle(m[5])); continue; }
    if (m[1]) { while (stapel.length > 1 && stapel.pop().name !== m[2]); continue; }
    const attr = {};
    for (const a of m[3].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attr[a[1]] = entschluessle(a[2] ?? a[3]);
    const k = { name: m[2], attr, kinder: [] };
    stapel.at(-1).kinder.push(k);
    if (!m[4]) stapel.push(k);
  }
  return wurzel;
}

// ------------------------------------------------------------ Transformation
export const EINS = [1, 0, 0, 1, 0, 0];
export function mal(p, q) {
  return [p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1], p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3],
    p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5]];
}
export function liesTransform(s) {
  let m = EINS;
  for (const t of String(s ?? '').matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const a = t[2].split(/[\s,]+/).filter(Boolean).map(Number);
    let q = EINS;
    switch (t[1]) {
      case 'translate': q = [1, 0, 0, 1, a[0] || 0, a[1] || 0]; break;
      case 'scale': q = [a[0], 0, 0, a[1] ?? a[0], 0, 0]; break;
      case 'rotate': {
        const w = ((a[0] || 0) * Math.PI) / 180, c = Math.cos(w), sn = Math.sin(w);
        q = [c, sn, -sn, c, 0, 0];
        if (a.length >= 3) q = mal(mal([1, 0, 0, 1, a[1], a[2]], q), [1, 0, 0, 1, -a[1], -a[2]]);
        break;
      }
      case 'matrix': if (a.length === 6) q = a; break;
      default:
    }
    m = mal(m, q);
  }
  return m;
}

// ------------------------------------------------------------ Pfade
/// Pfaddaten → Liste absoluter Befehle [['M',x,y], ['L',x,y], ['C',x1,y1,x2,y2,x,y], ['Z']]
export function liesPfad(d) {
  const tok = String(d ?? '').match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) ?? [];
  const aus = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, lc = null, lq = null;
  const n = () => +tok[i++];
  const zahlFolgt = () => i < tok.length && !/[A-Za-z]/.test(tok[i]);
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    else if (!cmd) { i++; continue; }
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'Z') { aus.push(['Z']); x = sx; y = sy; lc = lq = null; continue; }
    if (!zahlFolgt()) { continue; }
    do {
      const ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'M') { x = ox + n(); y = oy + n(); aus.push(['M', x, y]); sx = x; sy = y; cmd = rel ? 'l' : 'L'; lc = lq = null; break; }
      if (C === 'L') { x = ox + n(); y = oy + n(); aus.push(['L', x, y]); lc = lq = null; }
      else if (C === 'H') { x = ox + n(); aus.push(['L', x, y]); lc = lq = null; }
      else if (C === 'V') { y = (rel ? y : 0) + n(); aus.push(['L', x, y]); lc = lq = null; }
      else if (C === 'C') { const a = [ox + n(), oy + n(), ox + n(), oy + n(), ox + n(), oy + n()]; aus.push(['C', ...a]); lc = [a[2], a[3]]; lq = null; x = a[4]; y = a[5]; }
      else if (C === 'S') { const c1 = lc ? [2 * x - lc[0], 2 * y - lc[1]] : [x, y]; const a = [ox + n(), oy + n(), ox + n(), oy + n()]; aus.push(['C', ...c1, ...a]); lc = [a[0], a[1]]; lq = null; x = a[2]; y = a[3]; }
      else if (C === 'Q') { const q = [ox + n(), oy + n()], e = [ox + n(), oy + n()]; aus.push(quad(x, y, q, e)); lq = q; lc = null; x = e[0]; y = e[1]; }
      else if (C === 'T') { const q = lq ? [2 * x - lq[0], 2 * y - lq[1]] : [x, y], e = [ox + n(), oy + n()]; aus.push(quad(x, y, q, e)); lq = q; lc = null; x = e[0]; y = e[1]; }
      else if (C === 'A') {
        const rx = n(), ry = n(), rot = n(), gross = n(), sweep = n(), ex = ox + n(), ey = oy + n();
        for (const c of bogen(x, y, rx, ry, rot, !!gross, !!sweep, ex, ey)) aus.push(c);
        x = ex; y = ey; lc = lq = null;
      } else { i++; }
    } while (zahlFolgt());
  }
  return aus;
}
const quad = (x, y, q, e) => ['C', x + (2 / 3) * (q[0] - x), y + (2 / 3) * (q[1] - y), e[0] + (2 / 3) * (q[0] - e[0]), e[1] + (2 / 3) * (q[1] - e[1]), e[0], e[1]];

// Ellipsenbogen (SVG-Endpunktform) → Bézierstücke
export function bogen(x1, y1, rx, ry, rotGrad, gross, sweep, x2, y2) {
  if (x1 === x2 && y1 === y2) return [];
  rx = Math.abs(rx); ry = Math.abs(ry);
  if (!rx || !ry) return [['L', x2, y2]];
  const phi = (rotGrad * Math.PI) / 180, c = Math.cos(phi), s = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x1p = c * dx + s * dy, y1p = -s * dx + c * dy;
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) { rx *= Math.sqrt(lam); ry *= Math.sqrt(lam); }
  const zaehler = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p, nenner = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let f = Math.sqrt(Math.max(0, zaehler / nenner)); if (gross === sweep) f = -f;
  const cxp = (f * rx * y1p) / ry, cyp = (-f * ry * x1p) / rx;
  const cx = c * cxp - s * cyp + (x1 + x2) / 2, cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const winkel = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
  const t1 = winkel(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let dt = winkel((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!sweep && dt > 0) dt -= 2 * Math.PI; else if (sweep && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(1, Math.ceil(Math.abs(dt) / (Math.PI / 2) - 1e-9)), d = dt / n, k = (4 / 3) * Math.tan(d / 4);
  const pkt = (ux, uy) => [cx + rx * ux * c - ry * uy * s, cy + rx * ux * s + ry * uy * c];
  const aus = [];
  for (let j = 0; j < n; j++) {
    const a0 = t1 + j * d, a1 = a0 + d, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
    aus.push(['C', ...pkt(c0 - k * s0, s0 + k * c0), ...pkt(c1 + k * s1, s1 - k * c1), ...pkt(c1, s1)]);
  }
  const letzt = aus[aus.length - 1]; letzt[5] = x2; letzt[6] = y2;
  return aus;
}

function kreisPfad(cx, cy, rx, ry) {
  const k = 0.5522847498, ox = rx * k, oy = ry * k;
  return [['M', cx + rx, cy], ['C', cx + rx, cy + oy, cx + ox, cy + ry, cx, cy + ry], ['C', cx - ox, cy + ry, cx - rx, cy + oy, cx - rx, cy],
    ['C', cx - rx, cy - oy, cx - ox, cy - ry, cx, cy - ry], ['C', cx + ox, cy - ry, cx + rx, cy - oy, cx + rx, cy], ['Z']];
}

// ------------------------------------------------------------ Farben
/// CSS-Farbe → [r, g, b] (0…1) und Deckkraft; unbekannt → null
export function farbe(css) {
  const s = String(css ?? '').trim().toLowerCase();
  if (!s || s === 'none' || s === 'transparent') return null;
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) { let h = m[1]; if (h.length <= 4) h = [...h].map((c) => c + c).join(''); const v = (i) => parseInt(h.slice(i, i + 2), 16) / 255; return { rgb: [v(0), v(2), v(4)], a: h.length === 8 ? v(6) : 1 }; }
  m = /^rgba?\(([^)]*)\)$/.exec(s);
  if (m) { const t = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat); return { rgb: [t[0] / 255, t[1] / 255, t[2] / 255], a: t[3] ?? 1 }; }
  m = /^hsla?\(([^)]*)\)$/.exec(s);
  if (m) {
    const t = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat), h = ((t[0] % 360) + 360) % 360, sa = t[1] / 100, l = t[2] / 100;
    const f = (n) => { const k = (n + h / 30) % 12, a = sa * Math.min(l, 1 - l); return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return { rgb: [f(0), f(8), f(4)], a: t[3] ?? 1 };
  }
  const namen = { black: [0, 0, 0], white: [1, 1, 1] };
  return namen[s] ? { rgb: namen[s], a: 1 } : null;
}
/// mit Weiß mischen (Deckkraft auf weißem Papier)
export const mische = (rgb, a) => rgb.map((v) => 1 - a * (1 - v));
export const hex = (rgb) => '#' + rgb.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('');
const grau = (rgb) => { const g = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]; return [g, g, g]; };

// ------------------------------------------------------------ Stil
/// Stil-Vorgaben für den Export der Schaltung.
/// opt: { sw: Schwarz-Weiß, lauf: Einfärbung im Lauf, kraeftig, farben: { schrift, leise, akzent, strom, leucht } }
export function stilVorgabe(opt = {}) {
  const f = { schrift: '#15171b', leise: '#545a65', akzent: '#1a5bc4', strom: '#d4351c', leucht: '#ffc400', ...(opt.farben ?? {}) };
  if (opt.sw) for (const k of ['schrift', 'leise', 'akzent', 'strom']) f[k] = '#000000';
  return { sw: !!opt.sw, lauf: !!opt.lauf, strich: opt.kraeftig ? 3 : 2, f };
}
const klassen = (k) => new Set(String(k.attr.class ?? '').split(/\s+/).filter(Boolean));

// Stil eines Knotens aus dem geerbten Stil e
function stilVon(k, e, V, imBt) {
  const kl = klassen(k), s = { ...e };
  if (k.name === 'text' || k.name === 'tspan') { if (k.name === 'text') { s.fill = 'currentColor'; s.stroke = null; } }
  else if (k.name !== 'g' && k.name !== 'svg') { s.fill = null; s.stroke = 'currentColor'; s.sw = V.strich; s.cap = 1; s.join = 1; }
  if (kl.has('fl')) s.fill = 'currentColor';
  if (kl.has('tx')) s.stroke = null;
  if (kl.has('knoten')) { s.fill = 'currentColor'; s.stroke = null; }
  if (kl.has('bez')) { s.gr = 13; s.halo = true; }
  if (kl.has('name')) s.fett = true;
  if (kl.has('anzeige')) { s.fett = true; s.fill = V.f.akzent; }
  if (kl.has('wert')) s.fill = V.f.leise;
  if (kl.has('draht')) s.sw = V.strich;
  if (V.lauf) {
    if (kl.has('bt') && kl.has('aktiv')) s.btAktiv = true;
    if (k.name === 'g' && kl.has('zeichen') && e.btAktiv) { s.color = V.f.strom; if (V.sw) s.dick = 1.6; }
    if (imBt && kl.has('aktiv') && k.name !== 'g') { s.color = V.f.strom; if (V.sw) s.dick = 1.6; }
    if (kl.has('draht') && kl.has('aktiv')) { s.stroke = V.f.strom; s.dick = V.sw ? 1.8 : 1.4; }
  }
  const a = k.attr;
  if (a.fill) s.fill = a.fill === 'none' ? null : a.fill;
  if (a.stroke) s.stroke = a.stroke === 'none' ? null : a.stroke;
  if (a['stroke-width']) s.sw = parseFloat(a['stroke-width']);
  if (a['stroke-dasharray']) s.dash = a['stroke-dasharray'] === 'none' ? null : a['stroke-dasharray'].split(/[\s,]+/).map(Number).filter(Number.isFinite);
  if (a['stroke-linecap']) s.cap = { butt: 0, round: 1, square: 2 }[a['stroke-linecap']] ?? 1;
  if (a.opacity) s.op = (e.op ?? 1) * parseFloat(a.opacity);
  if (a['font-size']) s.gr = parseFloat(a['font-size']);
  if (a['font-weight']) s.fett = /bold|[6-9]00/.test(a['font-weight']);
  if (a['text-anchor']) s.anker = a['text-anchor'];
  if (a.color) s.color = a.color;
  if (a.style) {
    for (const [, p, v] of a.style.matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) {
      if (p === 'stroke') s.stroke = v.trim(); else if (p === 'fill') s.fill = v.trim(); else if (p === '--hell') s.hell = parseFloat(v);
    }
  }
  if (kl.has('leucht')) {
    const h = Math.max(0, Math.min(1, s.hell ?? 0));
    s.fill = h > 0.01 ? hex(V.sw ? mische([0.55, 0.55, 0.55], h * 0.5) : mische(farbe(V.f.leucht).rgb, h)) : null;
  }
  return s;
}

/// konkrete Farbe [r,g,b] (auf Weiß gemischt) oder null
function loese(css, s, V) {
  if (!css) return null;
  const c = farbe(css === 'currentColor' ? s.color : css);
  if (!c) return null;
  let rgb = mische(c.rgb, c.a * (s.op ?? 1));
  if (V.sw) rgb = grau(rgb);
  return rgb;
}

// ------------------------------------------------------------ Durchlauf
/// Baum mit aufgelöstem Stil durchlaufen; besuch(knoten, stil, matrix) für Formen und Texte
function durchlaufe(k, e, m, V, besuch, imBt = false) {
  if (typeof k === 'string') return;
  if (k.name === 'style' || k.name === 'defs' || k.name === 'title') return;
  const s = stilVon(k, e, V, imBt);
  const mk = k.attr.transform ? mal(m, liesTransform(k.attr.transform)) : m;
  const bt = imBt || klassen(k).has('bt');
  if (k.name === 'g' || k.name === 'svg' || k.name === '#wurzel') { for (const c of k.kinder) durchlaufe(c, s, mk, V, besuch, bt); return; }
  besuch(k, s, mk);
}

// Form → Pfadbefehle (lokale Koordinaten)
export function formPfad(k) {
  const a = k.attr, z = (n, std = 0) => (a[n] === undefined ? std : parseFloat(a[n]));
  switch (k.name) {
    case 'line': return [['M', z('x1'), z('y1')], ['L', z('x2'), z('y2')]];
    case 'rect': { const x = z('x'), y = z('y'), w = z('width'), h = z('height'); if (!(w > 0 && h > 0)) return []; return [['M', x, y], ['L', x + w, y], ['L', x + w, y + h], ['L', x, y + h], ['Z']]; }
    case 'circle': return z('r') > 0 ? kreisPfad(z('cx'), z('cy'), z('r'), z('r')) : [];
    case 'ellipse': return z('rx') > 0 && z('ry') > 0 ? kreisPfad(z('cx'), z('cy'), z('rx'), z('ry')) : [];
    case 'path': return liesPfad(a.d);
    case 'polyline': case 'polygon': {
      const p = String(a.points ?? '').split(/[\s,]+/).filter(Boolean).map(Number), aus = [];
      for (let i = 0; i + 1 < p.length; i += 2) aus.push([i ? 'L' : 'M', p[i], p[i + 1]]);
      if (k.name === 'polygon' && aus.length) aus.push(['Z']);
      return aus;
    }
    default: return null;
  }
}

// Text eines <text>-Knotens als Stücke [{ text, lage }]
function textStuecke(k) {
  const aus = [];
  const geh = (n, lage) => {
    for (const c of n.kinder) {
      if (typeof c === 'string') aus.push({ text: c, lage });
      else if (c.name === 'tspan') { const bs = c.attr['baseline-shift']; geh(c, bs === 'sub' ? -1 : bs === 'super' ? 1 : lage); }
    }
  };
  geh(k, 0);
  // Weißraum wie in SVG: Folgen zusammenfassen
  for (const st of aus) st.text = st.text.replace(/\s+/g, ' ');
  if (aus.length) { aus[0].text = aus[0].text.replace(/^ /, ''); aus[aus.length - 1].text = aus[aus.length - 1].text.replace(/ $/, ''); }
  return aus.filter((x) => x.text);
}

// ------------------------------------------------------------ PDF
const rgbText = (rgb) => rgb.map(zahl).join(' ');

/// Schaltungs-SVG (Text oder Baum) als PDF-Befehle. matrix: SVG-Einheiten → Seite (pt, y nach unten; die Seite
/// trägt die Spiegelung). opt wie stilVorgabe(); dazu fremd(text, gr, x, y) für fehlende Zeichen.
export function svgZuPdf(pdf, svg, matrix, opt = {}) {
  const V = stilVorgabe(opt), baum = typeof svg === 'string' ? liesSvg(svg) : svg;
  const aus = [];
  const start = { color: V.f.schrift, fill: null, stroke: null, sw: V.strich, cap: 1, join: 1, gr: 16, anker: 'start', op: 1 };
  durchlaufe(baum, start, matrix, V, (k, s, m) => {
    const cm = `${m.map(zahl).join(' ')} cm`;
    if (k.name === 'text') {
      const st = textStuecke(k); if (!st.length) return;
      const fill = loese(s.fill, s, V); if (!fill) return;
      const x = parseFloat(k.attr.x ?? 0), y = parseFloat(k.attr.y ?? 0);
      const t = pdfText(pdf, st, x, y, { gr: s.gr, fett: s.fett, anker: s.anker, farbe: rgbText(fill), rand: s.halo ? { farbe: '1 1 1', breite: 3 } : null, fremd: opt.fremd });
      aus.push(`q ${cm}\n${t.befehle.join('\n')}\nQ`);
      return;
    }
    const pfad = formPfad(k); if (!pfad || !pfad.length) return;
    const fill = loese(s.fill, s, V), stroke = loese(s.stroke, s, V);
    if (!fill && !stroke) return;
    const ops = pfad.map((c) => (c[0] === 'Z' ? 'h' : c[0] === 'M' ? `${zahl(c[1])} ${zahl(c[2])} m` : c[0] === 'L' ? `${zahl(c[1])} ${zahl(c[2])} l` : `${c.slice(1).map(zahl).join(' ')} c`)).join(' ');
    let kopf = `q ${cm}`;
    if (fill) kopf += ` ${rgbText(fill)} rg`;
    if (stroke) {
      kopf += ` ${rgbText(stroke)} RG ${zahl(s.sw * (s.dick ?? 1))} w ${s.cap ?? 1} J ${s.join ?? 1} j`;
      if (s.dash?.length) kopf += ` [${s.dash.map(zahl).join(' ')}] 0 d`;
    }
    aus.push(`${kopf}\n${ops} ${fill && stroke ? 'B' : fill ? 'f' : 'S'} Q`);
  });
  return aus;
}

// ------------------------------------------------------------ flaches SVG
/// Schaltungs-SVG mit festen Farben und Strichen (ohne Klassen und <style>), für SVG-Seiten und Bilder.
/// Liefert den Inhalt einer Gruppe (ohne äußeres <svg>).
export function svgFlach(svg, opt = {}) {
  const V = stilVorgabe(opt), baum = typeof svg === 'string' ? liesSvg(svg) : svg;
  let aus = '';
  const start = { color: V.f.schrift, fill: null, stroke: null, sw: V.strich, cap: 1, join: 1, gr: 16, anker: 'start', op: 1 };
  durchlaufe(baum, start, EINS, V, (k, s, m) => {
    const tr = m === EINS ? '' : ` transform="matrix(${m.map((v) => +v.toFixed(5)).join(' ')})"`;
    if (k.name === 'text') {
      const st = textStuecke(k); if (!st.length) return;
      const fill = loese(s.fill, s, V); if (!fill) return;
      const inhalt = st.map((x) => (x.lage ? `<tspan baseline-shift="${x.lage < 0 ? 'sub' : 'super'}" font-size="${Math.round(FORMEL_KLEIN * 100)}%">${schuetze(x.text)}</tspan>` : schuetze(x.text))).join('');
      aus += `<text${tr} x="${k.attr.x ?? 0}" y="${k.attr.y ?? 0}" font-family="Helvetica, Arial, sans-serif" font-size="${s.gr}"${s.fett ? ' font-weight="bold"' : ''} text-anchor="${s.anker ?? 'start'}" fill="${hex(fill)}"`
        + (s.halo ? ' stroke="#ffffff" stroke-width="3" stroke-linejoin="round" paint-order="stroke"' : '') + `>${inhalt}</text>`;
      return;
    }
    const pfad = formPfad(k); if (!pfad || !pfad.length) return;
    const fill = loese(s.fill, s, V), stroke = loese(s.stroke, s, V);
    if (!fill && !stroke) return;
    const d = pfad.map((c) => c[0] + c.slice(1).map((v) => +v.toFixed(3)).join(' ')).join('');
    aus += `<path${tr} d="${d}" fill="${fill ? hex(fill) : 'none'}"` + (stroke ? ` stroke="${hex(stroke)}" stroke-width="${+(s.sw * (s.dick ?? 1)).toFixed(3)}" stroke-linecap="${['butt', 'round', 'square'][s.cap ?? 1]}" stroke-linejoin="${['miter', 'round', 'bevel'][s.join ?? 1]}"` + (s.dash?.length ? ` stroke-dasharray="${s.dash.join(' ')}"` : '') : '') + '/>';
  });
  return aus;
}

/// grobe Breite eines Textknotens (für Tests und Vorschau)
export const textknotenBreite = (k, gr = 13) => textStuecke(k).reduce((w, st) => w + textBreite(st.text, st.lage ? gr * FORMEL_KLEIN : gr), 0);
