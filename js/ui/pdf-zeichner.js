// pdf-zeichner.js – Aufzeichnungs-Kontext: bildet die Befehle des Canvas 2D nach, die die Diagramme (Oszilloskop,
// Zeigerdiagramm, Taktplan, Sprungantwort) benutzen, und schreibt sie als Vektorbefehle in eine PDF-Seite.
// Übernommen aus der Geotafel (js/export/pdf-zeichner.js); Text über js/ui/schrift.js (Helvetica + Symbol).
//
//   const ctx = pdfKontext(pdf, seite, { basis });   // basis: Kontext-Einheit → Seite (pt, y nach unten)
//
// Nicht Gedecktes (Verläufe, Muster, Filter …) setzt brauchtRaster; der Export bettet das Diagramm dann als Bild ein.
import { zahl } from './pdf.js';
import { pdfText, breite as textBreite } from './schrift.js';


const EINS = [1, 0, 0, 1, 0, 0];

/// Matrixprodukt p · q (beide [a, b, c, d, e, f] wie im Canvas)
export function mal(p, q) {
  return [
    p[0] * q[0] + p[2] * q[1], p[1] * q[0] + p[3] * q[1],
    p[0] * q[2] + p[2] * q[3], p[1] * q[2] + p[3] * q[3],
    p[0] * q[4] + p[2] * q[5] + p[4], p[1] * q[4] + p[3] * q[5] + p[5],
  ];
}

const NAMEN = {
  black: [0, 0, 0], white: [255, 255, 255], red: [255, 0, 0], green: [0, 128, 0], blue: [0, 0, 255],
  gray: [128, 128, 128], grey: [128, 128, 128], yellow: [255, 255, 0], orange: [255, 165, 0],
};

/// CSS-Farbe → { r, g, b, a } (0 … 1) oder null, wenn unbekannt
export function leseFarbe(css) {
  if (typeof css !== 'string') return null;
  const s = css.trim().toLowerCase();
  if (s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  if (NAMEN[s]) { const [r, g, b] = NAMEN[s]; return { r: r / 255, g: g / 255, b: b / 255, a: 1 }; }
  let m = /^#([0-9a-f]{3,8})$/.exec(s);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const v = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
    return { r: v(0), g: v(2), b: v(4), a: h.length === 8 ? v(6) : 1 };
  }
  m = /^rgba?\(([^)]*)\)$/.exec(s);
  if (m) {
    const teile = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
    if (teile.length < 3) return null;
    const kanal = (t) => (t.endsWith('%') ? parseFloat(t) / 100 : parseFloat(t) / 255);
    const a = teile.length > 3 ? (teile[3].endsWith('%') ? parseFloat(teile[3]) / 100 : parseFloat(teile[3])) : 1;
    const f = { r: kanal(teile[0]), g: kanal(teile[1]), b: kanal(teile[2]), a };
    if (![f.r, f.g, f.b, f.a].every(Number.isFinite)) return null;
    for (const k of ['r', 'g', 'b', 'a']) f[k] = Math.max(0, Math.min(1, f[k]));
    return f;
  }
  return null;
}

/// Schrift aus ctx.font: { groesse (Einheiten des Kontexts), art ('normal' | 'fett' | 'kursiv' | 'fettkursiv') }
export function leseSchrift(font) {
  const s = String(font || '10px sans-serif');
  const m = /(\d*\.?\d+)px/.exec(s);
  const groesse = m ? parseFloat(m[1]) : 10;
  const vor = m ? s.slice(0, m.index) : s;
  const fett = /\b(bold|bolder|[6-9]00)\b/.test(vor);
  const kursiv = /\b(italic|oblique)\b/.test(vor);
  return { groesse, art: fett ? (kursiv ? 'fettkursiv' : 'fett') : (kursiv ? 'kursiv' : 'normal') };
}

/// Bézier-Stücke eines Bogens im Einheitskreis: Folge von [c1x, c1y, c2x, c2y, x, y] (je ≤ 90°)
function bogenStuecke(a0, sweep) {
  const n = Math.max(1, Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9));
  const d = sweep / n;
  const k = (4 / 3) * Math.tan(d / 4);
  const aus = [];
  for (let i = 0; i < n; i++) {
    const t0 = a0 + i * d, t1 = t0 + d;
    const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
    aus.push([c0 - k * s0, s0 + k * c0, c1 + k * s1, s1 - k * c1, c1, s1]);
  }
  return aus;
}

/// Überstrichener Winkel wie im Canvas (arc/ellipse)
function ueberstrichen(a0, a1, gegen) {
  const TAU = Math.PI * 2;
  if (!gegen) {
    if (a1 - a0 >= TAU) return TAU;
    let s = (a1 - a0) % TAU;
    if (s < 0) s += TAU;
    return s;
  }
  if (a0 - a1 >= TAU) return -TAU;
  let s = (a0 - a1) % TAU;
  if (s < 0) s += TAU;
  return -s;
}

const ZUSTAND = () => ({
  m: EINS.slice(), lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', miterLimit: 10, dash: [], dashOffset: 0,
  strokeStyle: '#000000', fillStyle: '#000000', globalAlpha: 1, font: '10px sans-serif', textAlign: 'start',
  textBaseline: 'alphabetic', direction: 'ltr',
});

const KAPPE = { butt: 0, round: 1, square: 2 };
const VERBINDUNG = { miter: 0, round: 1, bevel: 2 };

class Aufzeichner {
  constructor(pdf, seite, opt) {
    this.pdf = pdf;
    this.seite = seite;
    this.basis = opt.basis || EINS.slice();
    this.opt = opt;
    this.z = ZUSTAND();
    this.stapel = [];
    this.pfad = [];
    this.aktuell = null;       // aktueller Punkt in Seitenkoordinaten
    this.start = null;         // Anfang des Teilpfads
    this.brauchtRaster = false;
    this.gruende = [];
    this.bildNamen = new Map();
    this.canvas = { width: opt.breite || 0, height: opt.hoehe || 0 };
  }

  melde(grund) {
    this.brauchtRaster = true;
    if (!this.gruende.includes(grund)) this.gruende.push(grund);
  }

  aus(befehl) { this.seite.inhalt.push(befehl); }

  // MARK: Zustand

  get lineWidth() { return this.z.lineWidth; }
  set lineWidth(v) { if (Number.isFinite(v) && v > 0) this.z.lineWidth = v; }
  get lineCap() { return this.z.lineCap; }
  set lineCap(v) { if (v in KAPPE) this.z.lineCap = v; }
  get lineJoin() { return this.z.lineJoin; }
  set lineJoin(v) { if (v in VERBINDUNG) this.z.lineJoin = v; }
  get miterLimit() { return this.z.miterLimit; }
  set miterLimit(v) { if (Number.isFinite(v) && v > 0) this.z.miterLimit = v; }
  get lineDashOffset() { return this.z.dashOffset; }
  set lineDashOffset(v) { if (Number.isFinite(v)) this.z.dashOffset = v; }
  get strokeStyle() { return this.z.strokeStyle; }
  set strokeStyle(v) { if (typeof v === 'string') this.z.strokeStyle = v; else { this.melde('Verlauf oder Muster'); this.z.strokeStyle = v; } }
  get fillStyle() { return this.z.fillStyle; }
  set fillStyle(v) { if (typeof v === 'string') this.z.fillStyle = v; else { this.melde('Verlauf oder Muster'); this.z.fillStyle = v; } }
  get globalAlpha() { return this.z.globalAlpha; }
  set globalAlpha(v) { if (Number.isFinite(v) && v >= 0 && v <= 1) this.z.globalAlpha = v; }
  get font() { return this.z.font; }
  set font(v) { this.z.font = String(v); }
  get textAlign() { return this.z.textAlign; }
  set textAlign(v) { this.z.textAlign = String(v); }
  get textBaseline() { return this.z.textBaseline; }
  set textBaseline(v) { this.z.textBaseline = String(v); }
  get direction() { return this.z.direction; }
  set direction(v) { this.z.direction = String(v); }

  // harmlose Einstellungen; alles, was das Bild verändern würde, verlangt die Rasterseite
  get globalCompositeOperation() { return 'source-over'; }
  set globalCompositeOperation(v) { if (v !== 'source-over') this.melde('Mischmodus ' + v); }
  get filter() { return 'none'; }
  set filter(v) { if (v && v !== 'none') this.melde('Filter'); }
  get shadowBlur() { return 0; }
  set shadowBlur(v) { if (v > 0) this.melde('Schatten'); }
  get shadowOffsetX() { return 0; }
  set shadowOffsetX(v) { if (v) this.melde('Schatten'); }
  get shadowOffsetY() { return 0; }
  set shadowOffsetY(v) { if (v) this.melde('Schatten'); }
  get shadowColor() { return 'rgba(0, 0, 0, 0)'; }
  set shadowColor(v) { /* ohne Unschärfe und Versatz unsichtbar */ }
  get imageSmoothingEnabled() { return true; }
  set imageSmoothingEnabled(v) { /* PDF-Betrachter glätten selbst */ }
  get imageSmoothingQuality() { return 'high'; }
  set imageSmoothingQuality(v) { /* ebenso */ }
  get fontKerning() { return 'auto'; }
  set fontKerning(v) { /* ohne Wirkung */ }
  get letterSpacing() { return '0px'; }
  set letterSpacing(v) { if (v && parseFloat(v) !== 0) this.melde('Zeichenabstand'); }
  get wordSpacing() { return '0px'; }
  set wordSpacing(v) { if (v && parseFloat(v) !== 0) this.melde('Wortabstand'); }

  save() {
    this.stapel.push({ ...this.z, m: this.z.m.slice(), dash: this.z.dash.slice() });
    this.aus('q');
  }

  restore() {
    if (!this.stapel.length) return;
    this.z = this.stapel.pop();
    this.aus('Q');
  }

  // MARK: Transformation

  setTransform(a, b, c, d, e, f) {
    if (a && typeof a === 'object') { const m = a; this.z.m = [m.a, m.b, m.c, m.d, m.e, m.f].map((v) => (Number.isFinite(v) ? v : 0)); return; }
    if (a === undefined) { this.z.m = EINS.slice(); return; }
    if (![a, b, c, d, e, f].every(Number.isFinite)) return;
    this.z.m = [a, b, c, d, e, f];
  }
  resetTransform() { this.z.m = EINS.slice(); }
  getTransform() { const [a, b, c, d, e, f] = this.z.m; return { a, b, c, d, e, f, is2D: true }; }
  transform(a, b, c, d, e, f) { if ([a, b, c, d, e, f].every(Number.isFinite)) this.z.m = mal(this.z.m, [a, b, c, d, e, f]); }
  translate(x, y) { this.transform(1, 0, 0, 1, x, y); }
  scale(x, y) { this.transform(x, 0, 0, y, 0, 0); }
  rotate(w) { const c = Math.cos(w), s = Math.sin(w); this.transform(c, s, -s, c, 0, 0); }

  /// Gesamtabbildung Kontext → Seite
  gesamt() { return mal(this.basis, this.z.m); }
  punkt(x, y) {
    const t = this.gesamt();
    return [t[0] * x + t[2] * y + t[4], t[1] * x + t[3] * y + t[5]];
  }
  faktor() { const t = this.gesamt(); return Math.sqrt(Math.abs(t[0] * t[3] - t[1] * t[2])); }

  // MARK: Pfad

  beginPath() { this.pfad = []; this.aktuell = null; this.start = null; }

  moveTo(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const p = this.punkt(x, y);
    this.pfad.push(`${zahl(p[0])} ${zahl(p[1])} m`);
    this.aktuell = p;
    this.start = p;
  }

  lineTo(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (!this.aktuell) { this.moveTo(x, y); return; }
    const p = this.punkt(x, y);
    this.pfad.push(`${zahl(p[0])} ${zahl(p[1])} l`);
    this.aktuell = p;
  }

  /// Kurve mit Kontrollpunkten in Seitenkoordinaten
  kurve(c1, c2, p) {
    this.pfad.push(`${zahl(c1[0])} ${zahl(c1[1])} ${zahl(c2[0])} ${zahl(c2[1])} ${zahl(p[0])} ${zahl(p[1])} c`);
    this.aktuell = p;
  }

  bezierCurveTo(c1x, c1y, c2x, c2y, x, y) {
    if (![c1x, c1y, c2x, c2y, x, y].every(Number.isFinite)) return;
    if (!this.aktuell) this.moveTo(c1x, c1y);
    this.kurve(this.punkt(c1x, c1y), this.punkt(c2x, c2y), this.punkt(x, y));
  }

  quadraticCurveTo(cx, cy, x, y) {
    if (![cx, cy, x, y].every(Number.isFinite)) return;
    if (!this.aktuell) this.moveTo(cx, cy);
    const p0 = this.aktuell, q = this.punkt(cx, cy), p = this.punkt(x, y);
    this.kurve([p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1])],
      [p[0] + 2 / 3 * (q[0] - p[0]), p[1] + 2 / 3 * (q[1] - p[1])], p);
  }

  closePath() {
    if (!this.aktuell) return;
    this.pfad.push('h');
    this.aktuell = this.start;
  }

  rect(x, y, b, h) {
    if (![x, y, b, h].every(Number.isFinite)) return;
    this.moveTo(x, y);
    this.lineTo(x + b, y);
    this.lineTo(x + b, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }

  /// Ellipsenbogen in Kontextkoordinaten (Mitte, Halbachsen, Drehung, Winkel wie im Canvas)
  ellipse(x, y, rx, ry, drehung, a0, a1, gegen = false) {
    if (![x, y, rx, ry, drehung, a0, a1].every(Number.isFinite) || rx < 0 || ry < 0) return;
    const sweep = ueberstrichen(a0, a1, !!gegen);
    const c = Math.cos(drehung), s = Math.sin(drehung);
    const ort = (ux, uy) => { const px = ux * rx, py = uy * ry; return this.punkt(x + px * c - py * s, y + px * s + py * c); };
    const anfang = ort(Math.cos(a0), Math.sin(a0));
    if (this.aktuell) this.pfad.push(`${zahl(anfang[0])} ${zahl(anfang[1])} l`);
    else { this.pfad.push(`${zahl(anfang[0])} ${zahl(anfang[1])} m`); this.start = anfang; }
    this.aktuell = anfang;
    if (sweep === 0) return;
    for (const k of bogenStuecke(a0, sweep)) this.kurve(ort(k[0], k[1]), ort(k[2], k[3]), ort(k[4], k[5]));
  }

  arc(x, y, r, a0, a1, gegen = false) { this.ellipse(x, y, r, r, 0, a0, a1, gegen); }

  /// Bogen tangential an zwei Linien (wie im Canvas); Rechnung im Kontext-Koordinatensystem
  arcTo(x1, y1, x2, y2, r) {
    if (![x1, y1, x2, y2, r].every(Number.isFinite) || r < 0) return;
    if (!this.aktuell) { this.moveTo(x1, y1); return; }
    // aktuellen Punkt zurück in Kontextkoordinaten
    const t = this.gesamt();
    const det = t[0] * t[3] - t[1] * t[2];
    if (!det) return;
    const px = this.aktuell[0] - t[4], py = this.aktuell[1] - t[5];
    const x0 = (t[3] * px - t[2] * py) / det, y0 = (-t[1] * px + t[0] * py) / det;
    const ax = x0 - x1, ay = y0 - y1, bx = x2 - x1, by = y2 - y1;
    const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    const kreuz = ax * by - ay * bx;
    if (r === 0 || la === 0 || lb === 0 || Math.abs(kreuz) < 1e-12) { this.lineTo(x1, y1); return; }
    const winkel = Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / (la * lb))));
    const d = r / Math.tan(winkel / 2);
    const t0 = [x1 + ax / la * d, y1 + ay / la * d], t1 = [x1 + bx / lb * d, y1 + by / lb * d];
    // Mitte: senkrecht zur ersten Linie im Abstand r, auf der Seite der zweiten
    const nx = -ay / la, ny = ax / la;
    const seite = (nx * bx + ny * by) > 0 ? 1 : -1;
    const mx = t0[0] + nx * r * seite, my = t0[1] + ny * r * seite;
    const s0 = Math.atan2(t0[1] - my, t0[0] - mx), s1 = Math.atan2(t1[1] - my, t1[0] - mx);
    this.lineTo(t0[0], t0[1]);
    this.arc(mx, my, r, s0, s1, kreuz > 0);
  }

  roundRect(x, y, b, h, radien = 0) {
    if (![x, y, b, h].every(Number.isFinite)) return;
    let r = Array.isArray(radien) ? radien : [radien];
    r = r.map((v) => (typeof v === 'number' ? v : (v && Number.isFinite(v.x) ? v.x : 0)));
    const [tl, tr, br, bl] = r.length === 1 ? [r[0], r[0], r[0], r[0]] : r.length === 2 ? [r[0], r[1], r[0], r[1]]
      : r.length === 3 ? [r[0], r[1], r[2], r[1]] : r.slice(0, 4);
    const f = Math.min(1, Math.abs(b) / Math.max(1e-9, tl + tr, bl + br), Math.abs(h) / Math.max(1e-9, tl + bl, tr + br));
    const [a, c, d, e] = [tl * f, tr * f, br * f, bl * f];
    this.moveTo(x + a, y);
    this.lineTo(x + b - c, y);
    if (c) this.arc(x + b - c, y + c, c, -Math.PI / 2, 0);
    this.lineTo(x + b, y + h - d);
    if (d) this.arc(x + b - d, y + h - d, d, 0, Math.PI / 2);
    this.lineTo(x + e, y + h);
    if (e) this.arc(x + e, y + h - e, e, Math.PI / 2, Math.PI);
    this.lineTo(x, y + a);
    if (a) this.arc(x + a, y + a, a, Math.PI, Math.PI * 1.5);
    this.closePath();
    this.moveTo(x, y);
  }

  // MARK: Malen

  farbe(css, wofuer) {
    if (typeof css !== 'string') return null;
    let f = leseFarbe(css);
    if (!f && this.opt.farbeAufloesen) f = leseFarbe(this.opt.farbeAufloesen(css));
    if (!f) { this.melde('Farbe ' + css); return null; }
    return f;
  }

  /// Befehle für Deckkraft und Farbe; null, wenn unsichtbar
  farbBefehle(css, strich) {
    const f = this.farbe(css);
    if (!f) return null;
    const a = f.a * this.z.globalAlpha;
    if (a <= 0.001) return null;
    let s = '';
    if (a < 0.999) s += `/${strich ? this.pdf.zustand(a, 1) : this.pdf.zustand(1, a)} gs `;
    s += `${zahl(f.r)} ${zahl(f.g)} ${zahl(f.b)} ${strich ? 'RG' : 'rg'}`;
    return s;
  }

  strichBefehle() {
    const k = this.faktor();
    let s = `${zahl(this.z.lineWidth * k)} w ${KAPPE[this.z.lineCap]} J ${VERBINDUNG[this.z.lineJoin]} j ${zahl(this.z.miterLimit)} M`;
    const d = this.z.dash;
    if (d.length) s += ` [${d.map((v) => zahl(Math.max(v * k, 0.001))).join(' ')}] ${zahl(this.z.dashOffset * k)} d`;
    return s;
  }

  stroke(pfad) {
    if (pfad !== undefined) { this.melde('Path2D'); return; }
    if (!this.pfad.length) return;
    const f = this.farbBefehle(this.z.strokeStyle, true);
    if (!f) return;
    this.aus(`q ${f} ${this.strichBefehle()}\n${this.pfad.join(' ')} S Q`);
  }

  fill(a, b) {
    if (a !== undefined && typeof a !== 'string') { this.melde('Path2D'); return; }
    if (!this.pfad.length) return;
    const f = this.farbBefehle(this.z.fillStyle, false);
    if (!f) return;
    this.aus(`q ${f}\n${this.pfad.join(' ')} ${a === 'evenodd' ? 'f*' : 'f'} Q`);
  }

  clip(a) {
    if (a !== undefined && typeof a !== 'string') { this.melde('Path2D'); return; }
    if (!this.pfad.length) { this.aus('0 0 m h W n'); return; }
    this.aus(`${this.pfad.join(' ')} ${a === 'evenodd' ? 'W*' : 'W'} n`);
  }

  /// führt fn mit einem eigenen Pfad aus, ohne den aktuellen zu verändern
  mitEigenemPfad(fn) {
    const alt = [this.pfad, this.aktuell, this.start];
    this.beginPath();
    fn();
    [this.pfad, this.aktuell, this.start] = alt;
  }

  fillRect(x, y, b, h) { this.mitEigenemPfad(() => { this.rect(x, y, b, h); this.fill(); }); }
  strokeRect(x, y, b, h) { this.mitEigenemPfad(() => { this.rect(x, y, b, h); this.stroke(); }); }
  clearRect() { this.melde('clearRect'); }

  setLineDash(liste) {
    if (!Array.isArray(liste) || !liste.every((v) => Number.isFinite(v) && v >= 0)) return;
    const l = liste.length % 2 ? liste.concat(liste) : liste.slice();
    this.z.dash = l.every((v) => v === 0) ? [] : l;
  }
  getLineDash() { return this.z.dash.slice(); }

  // MARK: Text

  messe(text) {
    const { groesse, art } = leseSchrift(this.z.font);
    const w = textBreite(text, groesse, art === 'fett' || art === 'fettkursiv');
    return { width: w, actualBoundingBoxLeft: 0, actualBoundingBoxRight: w, actualBoundingBoxAscent: groesse * 0.72, actualBoundingBoxDescent: groesse * 0.21 };
  }

  measureText(text) { return this.messe(text); }

  /// Abstand von der gewählten Grundlinie zur alphabetischen (Kontexteinheiten, nach unten positiv), Helvetica
  grundlinie() {
    const g = leseSchrift(this.z.font).groesse;
    return { top: 0.76 * g, hanging: 0.72 * g, middle: 0.33 * g, alphabetic: 0, ideographic: -0.21 * g, bottom: -0.21 * g }[this.z.textBaseline] || 0;
  }

  text(text, x, y, strich) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const t = String(text);
    if (!t || strich) return;
    const f = this.farbe(this.z.fillStyle);
    if (!f) return;
    const a = f.a * this.z.globalAlpha;
    if (a <= 0.001) return;
    const { groesse, art } = leseSchrift(this.z.font);
    const al = this.z.textAlign;
    const anker = al === 'center' ? 'middle' : (al === 'right' || al === 'end') ? 'end' : 'start';
    const rgb = [f.r, f.g, f.b].map((v) => 1 - a * (1 - v));
    const r = pdfText(this.pdf, t, x, y + this.grundlinie(), { gr: groesse, fett: art === 'fett' || art === 'fettkursiv', kursiv: art === 'kursiv' || art === 'fettkursiv', anker, farbe: rgb.map(zahl).join(' ') });
    this.aus(`q ${this.gesamt().map(zahl).join(' ')} cm\n${r.befehle.join('\n')}\nQ`);
  }

  fillText(text, x, y) { this.text(text, x, y, false); }
  strokeText(text, x, y) { this.text(text, x, y, true); }

  // MARK: Bilder

  drawImage() { this.melde('Bild'); }

  // Verläufe und Muster: Ersatz, der die Rasterseite verlangt
  createLinearGradient() { this.melde('Verlauf'); return { addColorStop() {} }; }
  createRadialGradient() { this.melde('Verlauf'); return { addColorStop() {} }; }
  createConicGradient() { this.melde('Verlauf'); return { addColorStop() {} }; }
  createPattern() { this.melde('Muster'); return {}; }
}

/// Aufzeichnungs-Kontext für eine Seite; unbekannte Befehle und Eigenschaften setzen brauchtRaster
export function pdfKontext(pdf, seite, opt = {}) {
  const ziel = new Aufzeichner(pdf, seite, opt);
  return new Proxy(ziel, {
    get(t, p) {
      if (p in t) {
        const v = t[p];
        return typeof v === 'function' ? v.bind(t) : v;
      }
      if (typeof p === 'symbol' || p === 'then' || p === 'toJSON') return undefined;
      t.melde('unbekannt: ' + String(p));
      return () => undefined;
    },
    set(t, p, v) {
      if (p in t) { t[p] = v; return true; }
      t.melde('unbekannte Eigenschaft: ' + String(p));
      return true;
    },
  });
}

