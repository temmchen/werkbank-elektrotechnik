// Reine Geometrie der Arbeitsfläche: Raster, Drahtführung, Treffer, Drähte nachziehen, Verbindungspunkte. Kein DOM.
import { drehe, pinLage } from '../core/schaltung.js';

export const RASTER = 20;
export const raste = (v, r = RASTER) => Math.round(v / r) * r;
export const gleich = (a, b) => a[0] === b[0] && a[1] === b[1];
export const schluessel = (p) => p[0] + ',' + p[1];

// Doppelte und auf einer Geraden liegende Zwischenpunkte entfernen
export function vereinfache(punkte) {
  const p = [];
  for (const q of punkte) if (!p.length || !gleich(p[p.length - 1], q)) p.push([q[0], q[1]]);
  for (let i = p.length - 2; i >= 1; i--) {
    const a = p[i - 1], b = p[i], c = p[i + 1];
    if ((a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1])) p.splice(i, 1);
  }
  return p;
}

// Rechtwinklige Führung von a nach b mit höchstens einem Knick. erstWaagrecht: zuerst in x-Richtung.
export function fuehre(a, b, erstWaagrecht = true) {
  if (a[0] === b[0] || a[1] === b[1]) return vereinfache([a, b]);
  const k = erstWaagrecht ? [b[0], a[1]] : [a[0], b[1]];
  return vereinfache([a, k, b]);
}
// Richtung des ersten Abschnitts aus der Zugbewegung
export const ersteRichtung = (a, b) => Math.abs(b[0] - a[0]) >= Math.abs(b[1] - a[1]);

export function istRechtwinklig(punkte) {
  for (let i = 1; i < punkte.length; i++) if (punkte[i][0] !== punkte[i - 1][0] && punkte[i][1] !== punkte[i - 1][1]) return false;
  return true;
}

// Liegt p auf der Strecke a–b (achsparallel, Endpunkte eingeschlossen)?
export function aufStrecke(p, a, b) {
  return (b[0] - a[0]) * (p[1] - a[1]) === (b[1] - a[1]) * (p[0] - a[0])
    && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
}
// Abstand Punkt–Strecke
export function abstandStrecke(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy;
  const u = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0;
  return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy);
}

// Umriss eines Bauteils in Weltkoordinaten [x1, y1, x2, y2]
export function weltBox(b, def) {
  const bx = def.box ?? [-20, -20, 20, 20];
  const e = [[bx[0], bx[1]], [bx[2], bx[1]], [bx[0], bx[3]], [bx[2], bx[3]]].map(([x, y]) => drehe(x, y, b.dreh ?? 0, b.spiegel));
  const xs = e.map((q) => q[0] + b.x), ys = e.map((q) => q[1] + b.y);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
export const inBox = (p, bx, r = 0) => p[0] >= bx[0] - r && p[0] <= bx[2] + r && p[1] >= bx[1] - r && p[1] <= bx[3] + r;
export const boxSchnitt = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];

// Alle Anschlüsse: [{key:'bid.pin', bid, pin, x, y}]
export function allePins(s, katalog) {
  const r = [];
  for (const b of s.bauteile) { const def = katalog[b.typ]; if (!def) continue; for (const p of pinLage(b, def)) r.push({ key: b.id + '.' + p.id, bid: b.id, pin: p.id, x: p.x, y: p.y }); }
  return r;
}

// Nächster Anschluss innerhalb von tol (Weltmaß)
export function naechsterPin(s, katalog, p, tol) {
  let best = null, bd = tol;
  for (const q of allePins(s, katalog)) { const d = Math.hypot(q.x - p[0], q.y - p[1]); if (d <= bd) { bd = d; best = q; } }
  return best;
}
// Nächster Draht innerhalb von tol: { draht, index (Abschnitt), punkt (gerastert auf dem Draht) }
export function naechsterDraht(s, p, tol) {
  let best = null, bd = tol;
  for (const d of s.draehte ?? []) for (let k = 1; k < d.punkte.length; k++) {
    const a = d.punkte[k - 1], b = d.punkte[k], ab = abstandStrecke(p, a, b);
    if (ab <= bd) {
      bd = ab;
      // Punkt auf dem Abschnitt im Raster
      const q = a[0] === b[0] ? [a[0], Math.min(Math.max(raste(p[1]), Math.min(a[1], b[1])), Math.max(a[1], b[1]))]
        : [Math.min(Math.max(raste(p[0]), Math.min(a[0], b[0])), Math.max(a[0], b[0])), a[1]];
      best = { draht: d, index: k, punkt: q };
    }
  }
  return best;
}

// Verbindungspunkte: Stellen, an denen mindestens drei Enden zusammentreffen (Anschlüsse, Drahtenden;
// ein Drahtpunkt mitten auf einem anderen Draht zählt dort doppelt). → [[x,y], …]
export function verbindungspunkte(s, katalog) {
  const zahl = new Map(), add = (p, n = 1) => { const k = schluessel(p); zahl.set(k, (zahl.get(k) ?? 0) + n); };
  for (const q of allePins(s, katalog)) add([q.x, q.y]);
  const draehte = s.draehte ?? [];
  for (const d of draehte) d.punkte.forEach((p, i) => add(p, i === 0 || i === d.punkte.length - 1 ? 1 : 2));
  // Enden und Anschlüsse, die mitten auf einem fremden Abschnitt liegen
  const kandidaten = [...zahl.keys()].map((k) => k.split(',').map(Number));
  for (const d of draehte) for (let k = 1; k < d.punkte.length; k++) {
    const a = d.punkte[k - 1], b = d.punkte[k];
    for (const p of kandidaten) if (!gleich(p, a) && !gleich(p, b) && aufStrecke(p, a, b)) add(p, 2);
  }
  return [...zahl].filter(([, n]) => n >= 3).map(([k]) => k.split(',').map(Number));
}

// Offene Anschlüsse: weder an einem Draht noch an einem anderen Anschluss → ['bid.pin', …]
export function offenePins(s, katalog) {
  const pins = allePins(s, katalog), zahl = new Map();
  for (const q of pins) { const k = q.x + ',' + q.y; zahl.set(k, (zahl.get(k) ?? 0) + 1); }
  const r = [];
  for (const q of pins) {
    const def = katalog[s.bauteile.find((b) => b.id === q.bid)?.typ];
    if (def?.offenErlaubt?.includes(q.pin) || def?.deko) continue;
    const p = [q.x, q.y];
    if (zahl.get(q.x + ',' + q.y) > 1) continue;
    if ((s.draehte ?? []).some((d) => d.punkte.some((x, i) => i && aufStrecke(p, d.punkte[i - 1], x)) || (d.punkte.length === 1 && gleich(d.punkte[0], p)))) continue;
    r.push(q.key);
  }
  return r;
}

// Drähte nachziehen, wenn Anschlüsse sich bewegen. lagen: Map 'x,y' (alt) → [x,y] (neu).
// Drahtenden auf einer alten Lage wandern mit; ein Knick hält den Draht rechtwinklig.
// mitbewegt: Set von Draht-ids, die als Ganzes verschoben werden (dx, dy).
// meiden: Umrisse [x1,y1,x2,y2] (z. B. der gedrehten Bauteile); ein Knick, der quer durch ein Zeichen führen würde,
// wird auf die andere Ecke gelegt.
const durchBox = (a, b, bx) => { const x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0]), y1 = Math.min(a[1], b[1]), y2 = Math.max(a[1], b[1]);
  return x1 < bx[2] - 2 && x2 > bx[0] + 2 && y1 < bx[3] - 2 && y2 > bx[1] + 2; };
export function ziehNach(draehte, lagen, mitbewegt = new Set(), dx = 0, dy = 0, meiden = []) {
  for (const d of draehte) {
    if (mitbewegt.has(d.id)) { d.punkte = d.punkte.map(([x, y]) => [x + dx, y + dy]); continue; }
    let p = d.punkte.map((q) => [q[0], q[1]]), neu = false;
    const letzt = d.punkte.length - 1;
    for (const ende of letzt ? [letzt, 0] : [0]) {          // zuerst das hintere Ende: Einfügen dort verschiebt vorne nichts
      const alt = d.punkte[ende], n = lagen.get(schluessel(alt)); if (!n) continue;
      neu = true;
      if (!letzt) { p[0] = n; continue; }
      const iEnde = ende === 0 ? 0 : p.length - 1, iNb = ende === 0 ? 1 : p.length - 2, nachbar = p[iNb];
      const altNb = d.punkte[ende === 0 ? 1 : letzt - 1];
      // Lag der Abschnitt zum Nachbarn waagrecht, bleibt die Ankunft am Nachbarn waagrecht
      const waag = alt[1] === altNb[1] && alt[0] !== altNb[0];
      p[iEnde] = n;
      if (n[0] !== nachbar[0] && n[1] !== nachbar[1]) {
        let knick = waag ? [n[0], nachbar[1]] : [nachbar[0], n[1]];
        const anders = waag ? [nachbar[0], n[1]] : [n[0], nachbar[1]];
        const stoesst = (k) => meiden.some((bx) => durchBox(n, k, bx) || durchBox(k, nachbar, bx));
        if (meiden.length && stoesst(knick) && !stoesst(anders)) knick = anders;
        p.splice(ende === 0 ? 1 : p.length - 1, 0, knick);
      }
    }
    if (neu) d.punkte = vereinfache(p);
  }
  return draehte.filter((d) => d.punkte.length >= 2);
}

// Bauteil drehen bzw. spiegeln um seinen Mittelpunkt (Schritt 90°)
export const gedreht = (dreh, um = 90) => (((dreh ?? 0) + um) % 360 + 360) % 360;

// Grenzen der ganzen Schaltung (für Einpassen und Export)
export function grenzen(s, katalog, rand = 40) {
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const b of s.bauteile) { const def = katalog[b.typ]; if (!def) continue; const bx = weltBox(b, def); x1 = Math.min(x1, bx[0]); y1 = Math.min(y1, bx[1]); x2 = Math.max(x2, bx[2]); y2 = Math.max(y2, bx[3]); }
  for (const d of s.draehte ?? []) for (const [x, y] of d.punkte) { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
  if (!Number.isFinite(x1)) return [-200, -150, 200, 150];
  return [x1 - rand, y1 - rand, x2 + rand, y2 + rand];
}
