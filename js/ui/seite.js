// Seitenaufteilung für Export und Druck (Millimeter, Ursprung links oben). Kein DOM.
// Die Schaltung wird auf die Seite eingepasst: Ränder 12 mm, Maßstab höchstens 200 % und mindestens 35 %
// (100 % = eine Schaltungseinheit je CSS-Pixel, 20 Einheiten Raster = 5,3 mm). Passt sie mit den Zusätzen
// (Tabelle, Diagramme, Steckbrief) nicht, kommen die Zusätze auf eine eigene Seite; reicht das nicht, wird die
// Schaltung auf zwei Seiten geteilt; ist sie selbst dann noch zu klein, bleibt es dabei und es gibt einen Hinweis.
import { umbrechen } from './schrift.js';

export const PAPIER = { A4: [210, 297], A3: [297, 420] };
export const PT = 72 / 25.4;                 // Punkt je mm
export const EINHEIT_MM = 25.4 / 96;         // mm je Schaltungseinheit bei 100 %
export const RAND = 12, MIN_K = 0.35, MAX_K = 2, ABSTAND = 5;
export const SCHRIFTFELD = { b: 100, h: 20 };
export const KOPF = { titel: 15, text: 9.5 };   // Schriftgrößen in pt

export function seitenGroesse(papier = 'A4', lage = 'hoch') {
  const [a, b] = PAPIER[papier] ?? PAPIER.A4;
  return lage === 'quer' ? [b, a] : [a, b];
}
export const seitenGroessePt = (papier, lage) => seitenGroesse(papier, lage).map((v) => v * PT);

/// Maßstab (1 = 100 %), mit dem eine Schaltung der Größe gb × gh (Einheiten) in fb × fh mm passt, höchstens MAX_K
export function einpassen(gb, gh, fb, fh) {
  if (!(gb > 0) || !(gh > 0) || !(fb > 0) || !(fh > 0)) return 0;
  return Math.min(fb / (gb * EINHEIT_MM), fh / (gh * EINHEIT_MM), MAX_K);
}

/// Kopf (Titel + Beschreibung) → { zeilenTitel, zeilenText, h } in mm für die Breite b
export function kopfSatz(kopf, b) {
  if (!kopf || (!kopf.titel && !kopf.text)) return { titel: [], text: [], h: 0 };
  const mm = (pt) => pt / PT;
  const titel = kopf.titel ? umbrechen(kopf.titel, b, mm(KOPF.titel), { fett: true }) : [];
  const text = kopf.text ? umbrechen(kopf.text, b, mm(KOPF.text)) : [];
  const h = titel.length * mm(KOPF.titel) * 1.25 + (text.length ? 1.5 + text.length * mm(KOPF.text) * 1.35 : 0) + 3;
  return { titel, text, h };
}

// Zusätze in einem Raster anordnen. extras: [{ id, hoehe(b) → mm, breit?: true }]. Liefert { bloecke, h }
function raster(extras, x, y, b, spalten) {
  const bloecke = [];
  const sb = (b - (spalten - 1) * ABSTAND) / spalten;
  let zy = y, i = 0;
  while (i < extras.length) {
    const reihe = [];
    if (extras[i].breit) reihe.push({ e: extras[i++], b, x });
    else while (reihe.length < spalten && i < extras.length && !extras[i].breit) { reihe.push({ e: extras[i], b: sb, x: x + reihe.length * (sb + ABSTAND) }); i++; }
    const h = Math.max(...reihe.map((r) => r.e.hoehe(r.b)));
    for (const r of reihe) bloecke.push({ art: 'extra', id: r.e.id, x: r.x, y: zy, b: r.b, h });
    zy += h + ABSTAND;
  }
  return { bloecke, h: bloecke.length ? zy - y - ABSTAND : 0 };
}
function stapel(extras, x, y, b) {
  const bloecke = []; let zy = y;
  for (const e of extras) { const h = e.hoehe(b); bloecke.push({ art: 'extra', id: e.id, x, y: zy, b, h }); zy += h + ABSTAND; }
  return { bloecke, h: bloecke.length ? zy - y - ABSTAND : 0 };
}

// Schaltung mittig in eine Fläche setzen
function schaltungsBlock(grenzen, x, y, b, h, k) {
  const gb = grenzen[2] - grenzen[0], gh = grenzen[3] - grenzen[1];
  const w = gb * EINHEIT_MM * k, hh = gh * EINHEIT_MM * k;
  return { art: 'schaltung', x: x + (b - w) / 2, y: y + (h - hh) / 2, b: w, h: hh, k, grenzen: [...grenzen] };
}

/// Plan aller Seiten.
/// opt: { papier, lage, kopf: {titel, text}, schriftfeld: bool, grenzen: [x1,y1,x2,y2], extras: [...], eineSeite?: nie teilen }
/// Liefert { breite, hoehe (mm), seiten: [{ bloecke }], k, stufe: 'eine'|'zusaetze'|'geteilt', hinweis: ''|'klein' }
export function plane(opt) {
  const [B, H] = seitenGroesse(opt.papier, opt.lage);
  const ix = RAND, iy = RAND, iw = B - 2 * RAND, ih = H - 2 * RAND;
  const g = opt.grenzen ?? [0, 0, 100, 100], gb = g[2] - g[0], gh = g[3] - g[1];
  const extras = opt.extras ?? [];
  const kopf = kopfSatz(opt.kopf, iw);
  const fussH = opt.schriftfeld ? SCHRIFTFELD.h + ABSTAND : 0;
  const kopfBlock = () => (kopf.h ? [{ art: 'kopf', x: ix, y: iy, b: iw, h: kopf.h, titel: kopf.titel, text: kopf.text }] : []);
  const fussBlock = () => (opt.schriftfeld ? [{ art: 'schriftfeld', x: ix + iw - SCHRIFTFELD.b, y: iy + ih - SCHRIFTFELD.h, b: SCHRIFTFELD.b, h: SCHRIFTFELD.h }] : []);
  const ry = iy + kopf.h, rh = ih - kopf.h - fussH;

  // Stufe 1: alles auf einer Seite – Zusätze darunter oder daneben, was die größere Schaltung ergibt
  const kandidaten = [];
  if (!extras.length) kandidaten.push({ k: einpassen(gb, gh, iw, rh), sx: ix, sy: ry, sb: iw, sh: rh, extra: [] });
  else {
    const spalten = iw >= 250 ? 3 : 2;
    const u = raster(extras, ix, 0, iw, Math.min(spalten, extras.filter((e) => !e.breit).length || 1));
    const shU = rh - u.h - ABSTAND;
    if (shU > 20) kandidaten.push({ k: einpassen(gb, gh, iw, shU), sx: ix, sy: ry, sb: iw, sh: shU, extra: u.bloecke.map((bl) => ({ ...bl, y: bl.y + ry + shU + ABSTAND })) });
    if (opt.lage === 'quer' || B > H) {
      const cw = Math.max(90, iw * 0.38), n = stapel(extras, 0, ry, cw);
      if (n.h <= rh) kandidaten.push({ k: einpassen(gb, gh, iw - cw - ABSTAND, rh), sx: ix, sy: ry, sb: iw - cw - ABSTAND, sh: rh, extra: n.bloecke.map((bl) => ({ ...bl, x: ix + iw - cw })) });
    }
  }
  kandidaten.sort((a, b) => b.k - a.k);
  const best = kandidaten[0];
  if (best && best.k >= MIN_K) {
    return { breite: B, hoehe: H, k: best.k, stufe: 'eine', hinweis: '',
      seiten: [{ bloecke: [...kopfBlock(), schaltungsBlock(g, best.sx, best.sy, best.sb, best.sh, best.k), ...best.extra, ...fussBlock()] }] };
  }
  // Stufe 2: Zusätze auf eine eigene Seite
  const seiten = [];
  const zusatzSeite = () => {
    if (!extras.length) return;
    const r = raster(extras, ix, iy + kopf.h, iw, Math.min(iw >= 250 ? 3 : 2, extras.filter((e) => !e.breit).length || 1));
    seiten.push({ bloecke: [...kopfBlock(), ...r.bloecke, ...fussBlock()] });
  };
  const k2 = einpassen(gb, gh, iw, rh);
  if (k2 >= MIN_K || opt.eineSeite) {
    seiten.push({ bloecke: [...kopfBlock(), schaltungsBlock(g, ix, ry, iw, rh, k2), ...fussBlock()] });
    zusatzSeite();
    return { breite: B, hoehe: H, k: k2, stufe: 'zusaetze', hinweis: k2 < MIN_K ? 'klein' : '', seiten };
  }
  // Stufe 3: Schaltung auf zwei Seiten teilen (entlang der Richtung, in der sie über die Seite hinausgeht)
  const ueber = 20, quer = gb / iw >= gh / rh;
  const teile = quer
    ? [[g[0], g[1], g[0] + gb / 2 + ueber, g[3]], [g[0] + gb / 2 - ueber, g[1], g[2], g[3]]]
    : [[g[0], g[1], g[2], g[1] + gh / 2 + ueber], [g[0], g[1] + gh / 2 - ueber, g[2], g[3]]];
  const k3 = Math.min(...teile.map((t) => einpassen(t[2] - t[0], t[3] - t[1], iw, rh)));
  if (k3 > k2) {
    teile.forEach((t, i) => seiten.push({ bloecke: [...kopfBlock(), { ...schaltungsBlock(t, ix, ry, iw, rh, k3), teil: i + 1, teile: 2 }, ...fussBlock()] }));
    zusatzSeite();
    return { breite: B, hoehe: H, k: k3, stufe: 'geteilt', hinweis: k3 < MIN_K ? 'klein' : '', seiten };
  }
  seiten.push({ bloecke: [...kopfBlock(), schaltungsBlock(g, ix, ry, iw, rh, k2), ...fussBlock()] });
  zusatzSeite();
  return { breite: B, hoehe: H, k: k2, stufe: 'zusaetze', hinweis: 'klein', seiten };
}
