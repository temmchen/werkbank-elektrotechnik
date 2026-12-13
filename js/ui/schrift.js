// Schriftmaße und Textsatz für Export und PDF. Kein DOM.
// Breiten der Standardschriften Helvetica, Helvetica-Bold und Symbol (Tausendstel der Schriftgröße, wie in den
// Schriftdateien der PDF-Standardschriften). Damit messen Seitenaufteilung, SVG-Seite und PDF gleich.
// Zeichen ohne Platz in WinAnsi kommen aus der Symbol-Schrift (Ω, φ, τ, π, ω, Δ, ∞, ≤, →, ∧, ∨ …); einige Formen
// zeichnet der Export selbst als Vektor (○, ≙, Überstrich U+0305); tiefgestellte Ziffern ₀…₉ werden zu kleinen
// tiefgestellten Ziffern. Was danach noch fehlt, meldet textLaeufe() mit art 'fremd'.
import { winAnsiByte, zahl } from './pdf.js';

// Helvetica und Helvetica-Bold, Zeichen 32 … 126
const H_ASCII = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556,
  278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722,
  667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556,
  333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
const B_ASCII = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556,
  333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722,
  667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611,
  389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584];
// WinAnsi ab 0x80: [normal, fett]; Buchstaben mit Akzent wie der Grundbuchstabe
const H_HOCH = {
  0x80: [556, 556], 0x82: [222, 278], 0x84: [333, 500], 0x85: [1000, 1000], 0x91: [222, 278], 0x92: [222, 278], 0x93: [333, 500], 0x94: [333, 500],
  0x95: [350, 350], 0x96: [556, 556], 0x97: [1000, 1000], 0xa0: [278, 278], 0xa7: [556, 556], 0xa9: [737, 737], 0xab: [556, 556], 0xac: [584, 584],
  0xae: [737, 737], 0xb0: [400, 400], 0xb1: [584, 584], 0xb2: [333, 333], 0xb3: [333, 333], 0xb5: [556, 611], 0xb7: [278, 278], 0xb9: [333, 333],
  0xbb: [556, 556], 0xbc: [834, 834], 0xbd: [834, 834], 0xd7: [584, 584], 0xdf: [611, 611], 0xf7: [584, 584],
};
const GRUND = (c) => String.fromCharCode(c).normalize('NFD')[0];

export function breiteZeichen(byte, fett = false) {
  if (byte >= 32 && byte <= 126) return (fett ? B_ASCII : H_ASCII)[byte - 32];
  if (H_HOCH[byte]) return H_HOCH[byte][fett ? 1 : 0];
  const g = GRUND(byte).charCodeAt(0);
  if (g >= 32 && g <= 126) return (fett ? B_ASCII : H_ASCII)[g - 32];
  return 556;
}

// Symbol-Schrift: Unicode → [Byte, Breite]
const S = (b, w) => [b, w];
export const SYMBOL = {
  0x391: S(0x41, 722), 0x392: S(0x42, 667), 0x393: S(0x47, 603), 0x394: S(0x44, 612), 0x2206: S(0x44, 612), 0x395: S(0x45, 611), 0x396: S(0x5a, 611),
  0x397: S(0x48, 722), 0x398: S(0x51, 741), 0x399: S(0x49, 333), 0x39a: S(0x4b, 722), 0x39b: S(0x4c, 686), 0x39c: S(0x4d, 889), 0x39d: S(0x4e, 722),
  0x39e: S(0x58, 645), 0x39f: S(0x4f, 722), 0x3a0: S(0x50, 768), 0x3a1: S(0x52, 556), 0x3a3: S(0x53, 592), 0x3a4: S(0x54, 611), 0x3a5: S(0x55, 690),
  0x3a6: S(0x46, 763), 0x3a7: S(0x43, 722), 0x3a8: S(0x59, 795), 0x3a9: S(0x57, 768), 0x2126: S(0x57, 768),
  0x3b1: S(0x61, 631), 0x3b2: S(0x62, 549), 0x3b3: S(0x67, 411), 0x3b4: S(0x64, 494), 0x3b5: S(0x65, 439), 0x3b6: S(0x7a, 494), 0x3b7: S(0x68, 603),
  0x3b8: S(0x71, 521), 0x3b9: S(0x69, 329), 0x3ba: S(0x6b, 549), 0x3bb: S(0x6c, 549), 0x3bc: S(0x6d, 576), 0x3bd: S(0x6e, 521), 0x3be: S(0x78, 493),
  0x3bf: S(0x6f, 549), 0x3c0: S(0x70, 549), 0x3c1: S(0x72, 549), 0x3c2: S(0x56, 439), 0x3c3: S(0x73, 603), 0x3c4: S(0x74, 439), 0x3c5: S(0x75, 576),
  0x3c6: S(0x6a, 603), 0x3d5: S(0x66, 521), 0x3c7: S(0x63, 549), 0x3c8: S(0x79, 686), 0x3c9: S(0x77, 686), 0x3d1: S(0x4a, 631),
  0x2212: S(0x2d, 549), 0x2032: S(0xa2, 247), 0x2033: S(0xb2, 411), 0x2264: S(0xa3, 549), 0x2265: S(0xb3, 549), 0x221e: S(0xa5, 713),
  0x2194: S(0xab, 1042), 0x2190: S(0xac, 987), 0x2191: S(0xad, 603), 0x2192: S(0xae, 987), 0x2193: S(0xaf, 603), 0x221d: S(0xb5, 713),
  0x2202: S(0xb6, 494), 0x2260: S(0xb9, 549), 0x2261: S(0xba, 549), 0x2248: S(0xbb, 549), 0x2297: S(0xc4, 768), 0x2295: S(0xc5, 768),
  0x2205: S(0xc6, 823), 0x2229: S(0xc7, 768), 0x222a: S(0xc8, 768), 0x2208: S(0xce, 713), 0x2209: S(0xcf, 713), 0x2220: S(0xd0, 768),
  0x2207: S(0xd1, 713), 0x220f: S(0xd5, 823), 0x221a: S(0xd6, 549), 0x22c5: S(0xd7, 250), 0x2227: S(0xd9, 603), 0x2228: S(0xda, 603),
  0x21d4: S(0xdb, 1042), 0x21d0: S(0xdc, 987), 0x21d2: S(0xde, 987), 0x2211: S(0xe5, 713), 0x222b: S(0xf2, 274), 0x2245: S(0x40, 549),
  0x2200: S(0x22, 713), 0x2203: S(0x24, 549), 0x2234: S(0x5c, 863), 0x22a5: S(0x5e, 658), 0x223c: S(0x7e, 549), 0x21b5: S(0xbf, 658),
  0x2219: S(0xd7, 250), 0x25ca: S(0xe0, 494),
};
// selbst gezeichnete Formen: Breite in Tausendstel
export const FORMEN = { 0x25cb: 760, 0x25cf: 760, 0x2259: 584, 0x2300: 700 };
const TIEF = '₀₁₂₃₄₅₆₇₈₉', HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/// Text → Läufe [{ art: 'helv'|'sym'|'form'|'fremd', text, bytes?: [..], breite (Tausendstel), tief?, hoch?, strich?: [von, bis] }]
/// Überstriche (U+0305) setzen beim vorhergehenden Zeichen strich: true; der Satz zeichnet darüber eine Linie.
export function textLaeufe(text, fett = false) {
  const zeichen = [];
  for (const z of String(text ?? '').normalize('NFC')) {
    const c = z.codePointAt(0);
    if (c === 0x305 || c === 0x304) { if (zeichen.length) zeichen[zeichen.length - 1].strich = true; continue; }
    if (c >= 0x300 && c <= 0x36f) continue;
    let e;
    const ti = TIEF.indexOf(z), ho = c >= 0x2070 && c <= 0x2079 && c !== 0x2072 && c !== 0x2073 ? HOCH.indexOf(z) : -1;
    if (ti >= 0) e = { art: 'helv', byte: 0x30 + ti, tief: true };
    else if (ho >= 0) e = { art: 'helv', byte: 0x30 + ho, hoch: true };
    else if (c === 0x207b) e = { art: 'sym', byte: 0x2d, breite: 549, hoch: true };
    else if (SYMBOL[c]) e = { art: 'sym', byte: SYMBOL[c][0], breite: SYMBOL[c][1] };
    else if (winAnsiByte(c) >= 0) e = { art: 'helv', byte: winAnsiByte(c) };
    else if (FORMEN[c]) e = { art: 'form', code: c, breite: FORMEN[c] };
    else e = { art: 'fremd', text: z, breite: 800 };
    if (e.art === 'helv') e.breite = breiteZeichen(e.byte, fett);
    if (e.tief || e.hoch) e.breite *= 0.7;
    e.z = z;
    zeichen.push(e);
  }
  // gleichartige Zeichen zu Läufen zusammenfassen
  const laeufe = [];
  for (const e of zeichen) {
    const l = laeufe[laeufe.length - 1];
    if (l && l.art === e.art && (e.art === 'helv' || e.art === 'sym') && !!l.tief === !!e.tief && !!l.hoch === !!e.hoch && !!l.strich === !!e.strich) {
      l.bytes.push(e.byte); l.breite += e.breite; l.text += e.z;
    } else laeufe.push({ art: e.art, bytes: e.byte != null ? [e.byte] : [], code: e.code, text: e.z, breite: e.breite, tief: !!e.tief, hoch: !!e.hoch, strich: !!e.strich });
  }
  return laeufe;
}

/// Breite eines Textes in derselben Einheit wie gr
export function breite(text, gr, fett = false) {
  let w = 0; for (const l of textLaeufe(text, fett)) w += l.breite; return (w / 1000) * gr;
}

// ------------------------------------------------------------ Formeltext
/// 'X_L = 2·π·f·L', 'U_{R1}', 'x^2' → Stücke [{ text, lage: 0 | -1 (tief) | 1 (hoch) }]
export function formelStuecke(text) {
  const s = String(text ?? ''), aus = [];
  const re = /([_^])(?:\{([^{}]*)\}|([A-Za-z0-9µαβγδεηθλμνπρστφωΩ]+|[+−-]?[0-9]+|.))/g;
  let p = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > p) aus.push({ text: s.slice(p, m.index), lage: 0 });
    aus.push({ text: m[2] ?? m[3], lage: m[1] === '_' ? -1 : 1 });
    p = re.lastIndex;
  }
  if (p < s.length) aus.push({ text: s.slice(p), lage: 0 });
  return aus.filter((x) => x.text);
}
export const FORMEL_KLEIN = 0.72;
export function formelBreite(text, gr, fett = false) {
  let w = 0; for (const st of formelStuecke(text)) w += breite(st.text, st.lage ? gr * FORMEL_KLEIN : gr, fett); return w;
}

/// Zeilenumbruch nach Wörtern (Formeltext); liefert Zeilen. Ein zu langes Wort wird hart getrennt.
export function umbrechen(text, maxBreite, gr, { fett = false, formel = true } = {}) {
  const messen = (s) => (formel ? formelBreite(s, gr, fett) : breite(s, gr, fett));
  const zeilen = [];
  for (const absatz of String(text ?? '').split('\n')) {
    const woerter = absatz.split(/\s+/).filter(Boolean);
    let z = '';
    for (const w of woerter) {
      const v = z ? z + ' ' + w : w;
      if (messen(v) <= maxBreite || !z) {
        if (!z && messen(w) > maxBreite) {
          // hart trennen
          let rest = w;
          while (messen(rest) > maxBreite && rest.length > 1) {
            let n = rest.length - 1; while (n > 1 && messen(rest.slice(0, n)) > maxBreite) n--;
            zeilen.push(rest.slice(0, n)); rest = rest.slice(n);
          }
          z = rest;
        } else z = v;
      } else { zeilen.push(z); z = w; }
    }
    zeilen.push(z);
  }
  return zeilen;
}

// ------------------------------------------------------------ PDF-Text
/// Bytes → PDF-Zeichenkette in runden Klammern
export function pdfZeichenkette(bytes) {
  let s = '(';
  for (const b of bytes) {
    if (b === 0x28 || b === 0x29 || b === 0x5c) s += '\\' + String.fromCharCode(b);
    else if (b >= 0x20 && b < 0x7f) s += String.fromCharCode(b);
    else s += '\\' + b.toString(8).padStart(3, '0');
  }
  return s + ')';
}

/// PDF-Befehle für einen Text (Zeichenkette oder schon zerlegte Stücke [{ text, lage }]). Koordinaten im aktuellen Raum mit y nach UNTEN (wie SVG; die Seite ist entsprechend
/// gespiegelt). opt: { gr, fett, kursiv, anker: 'start'|'middle'|'end', farbe: 'r g b', rand: { farbe, breite } | null,
///   formel: true (Index/Exponent), fremd(text, gr) → Befehle | null }
/// Liefert { befehle: [..], breite }
export function pdfText(pdf, text, x, y, opt = {}) {
  const gr = opt.gr ?? 10, fett = !!opt.fett;
  const stuecke = Array.isArray(text) ? text : opt.formel ? formelStuecke(text) : [{ text: String(text ?? ''), lage: 0 }];
  const teile = [];
  let w = 0;
  for (const st of stuecke) {
    const g = st.lage ? gr * FORMEL_KLEIN : gr, dy = st.lage === -1 ? gr * 0.28 : st.lage === 1 ? -gr * 0.38 : 0;
    for (const l of textLaeufe(st.text, fett)) {
      const gl = l.tief || l.hoch ? g * 0.7 : g, dl = dy + (l.tief ? g * 0.22 : l.hoch ? -g * 0.36 : 0);
      teile.push({ l, x: w, gr: gl, dy: dl }); w += (l.breite / 1000) * g;
    }
  }
  const x0 = opt.anker === 'middle' ? x - w / 2 : opt.anker === 'end' ? x - w : x;
  const befehle = [];
  const helv = pdf.schrift(fett ? (opt.kursiv ? 'fettkursiv' : 'fett') : (opt.kursiv ? 'kursiv' : 'normal'));
  const durchgaenge = opt.rand ? [true, false] : [false];
  for (const randLauf of durchgaenge) {
    const farbe = randLauf ? opt.rand.farbe : (opt.farbe ?? '0 0 0');
    let s = `q ${farbe} rg ${farbe} RG`;
    if (randLauf) s += ` ${zahl(opt.rand.breite)} w 1 j 1 J`;
    for (const { l, x: dx, gr: g, dy } of teile) {
      const px = x0 + dx, py = y + dy;
      if (l.art === 'helv' || l.art === 'sym') {
        const f = l.art === 'sym' ? pdf.schrift('symbol') : helv;
        s += `\nBT /${f} 1 Tf ${randLauf ? 1 : 0} Tr ${zahl(g)} 0 0 ${zahl(-g)} ${zahl(px)} ${zahl(py)} Tm ${pdfZeichenkette(l.bytes)} Tj ET`;
      } else if (l.art === 'form' && !randLauf) s += '\n' + formBefehl(l.code, px, py, g);
      else if (l.art === 'fremd' && !randLauf) {
        const f = opt.fremd ? opt.fremd(l.text, g, px, py) : null;
        s += '\n' + (f ?? `BT /${helv} 1 Tf 0 Tr ${zahl(g)} 0 0 ${zahl(-g)} ${zahl(px)} ${zahl(py)} Tm (?) Tj ET`);
      }
      if (l.strich && !randLauf) {
        const lw = (l.breite / 1000) * g, yy = py - g * (l.hoch ? 0.55 : 0.84);
        s += `\n${zahl(g * 0.06)} w 0 J ${zahl(px + g * 0.04)} ${zahl(yy)} m ${zahl(px + lw - g * 0.04)} ${zahl(yy)} l S`;
      }
    }
    befehle.push(s + '\nQ');
  }
  return { befehle, breite: w };
}

// Selbst gezeichnete Zeichen (y nach unten, Grundlinie bei py)
function formBefehl(code, px, py, g) {
  const k = (v) => zahl(v);
  const kreis = (cx, cy, r) => {
    const c = r * 0.5523;
    return `${k(cx + r)} ${k(cy)} m ${k(cx + r)} ${k(cy + c)} ${k(cx + c)} ${k(cy + r)} ${k(cx)} ${k(cy + r)} c ${k(cx - c)} ${k(cy + r)} ${k(cx - r)} ${k(cy + c)} ${k(cx - r)} ${k(cy)} c `
      + `${k(cx - r)} ${k(cy - c)} ${k(cx - c)} ${k(cy - r)} ${k(cx)} ${k(cy - r)} c ${k(cx + c)} ${k(cy - r)} ${k(cx + r)} ${k(cy - c)} ${k(cx + r)} ${k(cy)} c h`;
  };
  if (code === 0x25cb) return `${k(g * 0.07)} w ${kreis(px + g * 0.38, py - g * 0.34, g * 0.3)} S`;
  if (code === 0x25cf) return `${kreis(px + g * 0.38, py - g * 0.34, g * 0.3)} f`;
  if (code === 0x2300) return `${k(g * 0.07)} w ${kreis(px + g * 0.35, py - g * 0.34, g * 0.27)} S ${k(px + g * 0.08)} ${k(py - g * 0.04)} m ${k(px + g * 0.62)} ${k(py - g * 0.64)} l S`;
  if (code === 0x2259) {
    // „entspricht“: Gleichheitszeichen mit Dach
    const x1 = px + g * 0.07, x2 = px + g * 0.51, m = (x1 + x2) / 2;
    return `${k(g * 0.06)} w 0 J ${k(x1)} ${k(py - g * 0.22)} m ${k(x2)} ${k(py - g * 0.22)} l ${k(x1)} ${k(py - g * 0.4)} m ${k(x2)} ${k(py - g * 0.4)} l S `
      + `${k(m - g * 0.14)} ${k(py - g * 0.55)} m ${k(m)} ${k(py - g * 0.72)} l ${k(m + g * 0.14)} ${k(py - g * 0.55)} l S`;
  }
  return '';
}
