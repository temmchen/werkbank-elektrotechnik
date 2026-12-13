// Komplexe Zahlen als {re, im}.
export const K = (re = 0, im = 0) => ({ re, im });
export const plus = (a, b) => K(a.re + b.re, a.im + b.im);
export const minus = (a, b) => K(a.re - b.re, a.im - b.im);
export const mal = (a, b) => K(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
export const durch = (a, b) => { const n = b.re * b.re + b.im * b.im; return K((a.re * b.re + a.im * b.im) / n, (a.im * b.re - a.re * b.im) / n); };
export const konj = (a) => K(a.re, -a.im);
export const betrag = (a) => Math.hypot(a.re, a.im);
export const winkel = (a) => Math.atan2(a.im, a.re);            // rad
export const grad = (a) => Math.atan2(a.im, a.re) * 180 / Math.PI;
export const polar = (r, phiGrad) => K(r * Math.cos(phiGrad * Math.PI / 180), r * Math.sin(phiGrad * Math.PI / 180));
export const skal = (a, k) => K(a.re * k, a.im * k);
