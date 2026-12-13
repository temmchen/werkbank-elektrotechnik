// Zahlen mit Vorsatz lesen und schreiben. Kein DOM.
const VOR = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
const FAKTOR = { G: 1e9, M: 1e6, k: 1e3, K: 1e3, m: 1e-3, 'µ': 1e-6, u: 1e-6, n: 1e-9, p: 1e-12 };
const OHNE_VORSATZ = new Set(['°', '%', '', 's⁻¹', 'min⁻¹']);

// fmt(4700, 'Ω') → '4,70 kΩ'; stellen = gültige Ziffern; sprache 'de'|'fr' → Komma, 'en' → Punkt
export function fmt(wert, einheit = '', stellen = 3, sprache = 'de') {
  if (wert == null || !Number.isFinite(wert)) return '–';
  const komma = (s) => (sprache === 'en' ? s : s.replace('.', ','));
  const a = Math.abs(wert);
  if (a < 1e-15) return komma('0') + (einheit ? ' ' + einheit : '');
  let f = 1, v = '';
  if (!OHNE_VORSATZ.has(einheit)) for (const [g, k] of VOR) { if (a >= g * 0.9995 || g === 1e-12) { f = g; v = k; break; } }
  const x = wert / f, ganz = Math.max(1, Math.floor(Math.log10(Math.abs(x)) + 1e-9) + 1);
  return komma(x.toFixed(Math.max(0, stellen - ganz))) + (einheit || v ? ' ' + v + einheit : '');
}
// lies('4k7') = 4700, lies('2,2 µF') = 2.2e-6, lies('100n') = 1e-7. NaN bei Unsinn.
export function lies(text) {
  if (typeof text === 'number') return text;
  let s = String(text).trim().replace(/\s+/g, '').replace(',', '.');
  let m = s.match(/^([+-]?\d+)([GMkKmµunp])(\d+)/);                 // 4k7
  if (m) return parseFloat(m[1] + '.' + m[3]) * FAKTOR[m[2]];
  m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([GMkKmµunp]?)/);
  if (!m) return NaN;
  return parseFloat(m[1]) * (m[2] ? FAKTOR[m[2]] : 1);
}
export const gradFmt = (phi, sprache = 'de') => fmt(phi, '°', 3, sprache);
