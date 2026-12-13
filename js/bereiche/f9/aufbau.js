// Aufbauhilfe für die Beispiele der Digitaltechnik: Bauteile setzen und Netze rechtwinklig verdrahten.
// teile: [{ n:'A', typ, x, y, p? }]; netze: [['A.y', 'D1.a', …]] (erster Eintrag = treibender Ausgang).
// Die Wege meiden fremde Anschlüsse, fremde Drähte (keine Berührung, keine gemeinsamen Strecken) und Bauteilrümpfe.

import { verbinde } from '../../core/schaltung.js';

const auf = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) === (b[1] - a[1]) * (p[0] - a[0])
  && p[0] >= Math.min(a[0], b[0]) && p[0] <= Math.max(a[0], b[0]) && p[1] >= Math.min(a[1], b[1]) && p[1] <= Math.max(a[1], b[1]);
const kollinear = (s, t) => {
  const waag = (q) => q[0][1] === q[1][1];
  if (waag(s) !== waag(t)) return false;
  const i = waag(s) ? 1 : 0, j = 1 - i; if (s[0][i] !== t[0][i]) return false;
  const [a1, a2] = [s[0][j], s[1][j]].sort((x, y) => x - y), [b1, b2] = [t[0][j], t[1][j]].sort((x, y) => x - y);
  return Math.max(a1, b1) <= Math.min(a2, b2);
};

export function aufbau(titel, kat, teile, netze) {
  const bauteile = teile.map((t, k) => ({ id: 'b' + (k + 1), typ: t.typ, x: t.x, y: t.y, dreh: 0, name: t.n, p: { ...(t.p ?? {}) } }));
  const lage = new Map(), stummel = new Map(), rumpf = [];   // stummel: Punkt 20 vor jedem Anschluss bleibt fremden Drähten frei
  let yMin = Infinity, yMax = -Infinity;
  for (const b of bauteile) {
    const d = kat[b.typ]; if (!d) throw new Error('Aufbau: Typ ' + b.typ);
    for (const p of d.pins) { lage.set(b.name + '.' + p.id, [b.x + p.x, b.y + p.y]); stummel.set(b.name + '.' + p.id, [b.x + p.x + (p.x < 0 ? -20 : 20), b.y + p.y]); }
    const r = d.rumpf ?? d.box; rumpf.push([b.x + r[0], b.y + r[1], b.x + r[2], b.y + r[3]]);
    yMin = Math.min(yMin, b.y + d.box[1]); yMax = Math.max(yMax, b.y + d.box[3]);
  }
  const strecken = [];                       // { s:[[x,y],[x,y]], n:netznummer }
  const draehte = [];
  const frei = (s, n, eigene) => {
    if (s[0][0] === s[1][0] && s[0][1] === s[1][1]) return true;
    for (const [k, p] of lage) if (!eigene.has(k) && auf(p, s[0], s[1])) return false;
    for (const [k, p] of stummel) if (!eigene.has(k) && auf(p, s[0], s[1])) return false;
    for (const r of rumpf) {
      const x1 = Math.min(s[0][0], s[1][0]), x2 = Math.max(s[0][0], s[1][0]), y1 = Math.min(s[0][1], s[1][1]), y2 = Math.max(s[0][1], s[1][1]);
      if (x2 > r[0] && x1 < r[2] && y2 > r[1] && y1 < r[3]) return false;
    }
    for (const t of strecken) {
      if (t.n === n) continue;
      if (kollinear(s, t.s) || auf(s[0], ...t.s) || auf(s[1], ...t.s) || auf(t.s[0], ...s) || auf(t.s[1], ...s)) return false;
    }
    return true;
  };
  const weg = (pk, n, eigene) => { for (let k = 1; k < pk.length; k++) if (!frei([pk[k - 1], pk[k]], n, eigene)) return false; return true; };
  netze.forEach((netz, n) => {
    const eigene = new Set(netz), [qx, qy] = lage.get(netz[0]) ?? (() => { throw new Error('Aufbau: Anschluss ' + netz[0]); })();
    for (const ziel of netz.slice(1)) {
      const zl = lage.get(ziel); if (!zl) throw new Error('Aufbau: Anschluss ' + ziel);
      const [zx, zy] = zl; let gefunden = null;
      // 1) direkt: waagrecht – senkrecht – waagrecht
      for (let c = qx + 20; !gefunden && c < zx; c += 20) {
        const pk = [[qx, qy], [c, qy], [c, zy], [zx, zy]];
        if (weg(pk, n, eigene)) gefunden = pk;
      }
      // 2) über eine Sammelzeile unter oder über der Schaltung
      const zeilen = []; for (let k = 0; k < 16; k++) { zeilen.push(yMax + 20 + 20 * k); zeilen.push(yMin - 20 - 20 * k); }
      for (const yb of zeilen) {
        if (gefunden) break;
        for (let c1 = qx + 20; !gefunden && c1 <= qx + 200; c1 += 20) for (let c2 = zx - 20; !gefunden && c2 >= zx - 200; c2 -= 20) {
          const pk = [[qx, qy], [c1, qy], [c1, yb], [c2, yb], [c2, zy], [zx, zy]];
          if (weg(pk, n, eigene)) gefunden = pk;
        }
      }
      if (!gefunden) { throw new Error(`Aufbau ${titel}: kein Weg ${netz[0]} → ${ziel}`); }
      const pk = gefunden.filter((p, k) => k === 0 || p[0] !== gefunden[k - 1][0] || p[1] !== gefunden[k - 1][1]);
      for (let k = 1; k < pk.length; k++) strecken.push({ s: [pk[k - 1], pk[k]], n });
      draehte.push({ id: 'd' + (draehte.length + 1), punkte: pk });
    }
  });
  const s = { format: 'wbe', version: 1, titel, bauteile, draehte };
  // Gegenprobe: jedes Netz genau eine Gruppe, verschiedene Netze verschiedene Gruppen
  const v = verbinde(s, kat), id = (k) => { const [n, p] = k.split('.'); return v.gruppe.get(bauteile.find((b) => b.name === n).id + '.' + p); }, gesehen = new Map();
  netze.forEach((netz, n) => { for (const k of netz) { const g = id(k); if (g !== id(netz[0])) throw new Error(`Aufbau ${titel}: ${k} getrennt`); if (gesehen.has(g) && gesehen.get(g) !== n) throw new Error(`Aufbau ${titel}: ${k} mit fremdem Netz verbunden`); gesehen.set(g, n); } });
  return s;
}
