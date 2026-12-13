// Bausteine für Schaltzeichen (EN 60617). Liefern SVG-Text in Bauteilkoordinaten (Raster 20, Ursprung = Bauteilmitte).
// Farben kommen aus dem Stil: Linien 'currentColor'. Klassen: 'fl' = gefüllt, 'tx' = Beschriftung im Zeichen,
// 'aktiv' = stromführend/angezogen (färbt die Oberfläche ein), 'leucht' = leuchtet.
export const L = (x1, y1, x2, y2, kl = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${kl ? ` class="${kl}"` : ''}/>`;
export const R = (x, y, w, h, kl = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${kl ? ` class="${kl}"` : ''}/>`;
export const K = (cx, cy, r, kl = '') => `<circle cx="${cx}" cy="${cy}" r="${r}"${kl ? ` class="${kl}"` : ''}/>`;
export const P = (d, kl = '') => `<path d="${d}"${kl ? ` class="${kl}"` : ''}/>`;
export const T = (x, y, text, { anker = 'middle', gr = 11, kl = 'tx' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anker}" font-size="${gr}" class="${kl}">${text}</text>`;
export const punkt = (x, y) => `<circle cx="${x}" cy="${y}" r="3" class="fl"/>`;
export const pfeil = (x1, y1, x2, y2, kl = '') => {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 7, w = 0.45;
  return L(x1, y1, x2, y2, kl) + `<path d="M${x2} ${y2}L${(x2 - s * Math.cos(a - w)).toFixed(1)} ${(y2 - s * Math.sin(a - w)).toFixed(1)}L${(x2 - s * Math.cos(a + w)).toFixed(1)} ${(y2 - s * Math.sin(a + w)).toFixed(1)}Z" class="fl${kl ? ' ' + kl : ''}"/>`;
};
// Häufige Formen, waagrecht zwischen (-40,0) und (40,0)
export const zweipolLinien = (halb = 20) => L(-40, 0, -halb, 0) + L(halb, 0, 40, 0);
export const widerstand = () => zweipolLinien(20) + R(-20, -8, 40, 16);
export const kondensator = () => zweipolLinien(4) + L(-4, -14, -4, 14) + L(4, -14, 4, 14);
export const spule = () => zweipolLinien(20) + R(-20, -8, 40, 16, 'fl');
export const quelleKreis = () => zweipolLinien(16) + K(0, 0, 16);
// Kontakt senkrecht zwischen (0,-20) und (0,20): art 'S' Schließer, 'O' Öffner; zu = geschlossen gezeichnet
export const kontakt = (art = 'S', zu = false) => L(0, -20, 0, -10) + L(0, 10, 0, 20)
  + (art === 'O' ? L(0, -10, 8, -10) + (zu ? L(0, 10, 6, -10) : L(0, 10, 12, -8)) : (zu ? L(0, 10, 0, -10) : L(0, 10, -10, -8)));
// Antriebsspule (Rechteck) senkrecht zwischen (0,-20) und (0,20)
export const antrieb = () => L(0, -20, 0, -8) + L(0, 8, 0, 20) + R(-14, -8, 28, 16);
