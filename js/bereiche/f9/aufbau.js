// Aufbauhilfe für die Beispiele der Digitaltechnik: Bauteile setzen und Netze rechtwinklig verdrahten.
// teile: [{ n:'A', typ, x, y, p? }]; netze: [['A.y', 'D1.a', …]] (erster Eintrag = treibender Ausgang).
// wege (wahlweise): { netznummer: [[[x, y], …], …] } legt die Drähte eines Netzes von Hand fest; die übrigen Wege meiden sie.
// Weitere Ziele eines Netzes zweigen vom schon verlegten Draht ab (ein Knotenpunkt statt paralleler Drähte).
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

export function aufbau(titel, kat, teile, netze, wege) {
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
      if (x2 >= r[0] && x1 <= r[2] && y2 >= r[1] && y1 <= r[3]) return false;   // auch nicht am Rand entlang
    }
    for (const t of strecken) {
      if (t.n === n) continue;
      if (kollinear(s, t.s) || auf(s[0], ...t.s) || auf(s[1], ...t.s) || auf(t.s[0], ...s) || auf(t.s[1], ...s)) return false;
    }
    return true;
  };
  const weg = (pk, n, eigene) => { for (let k = 1; k < pk.length; k++) if (!frei([pk[k - 1], pk[k]], n, eigene)) return false; return true; };
  const laenge = (pk) => { let l = 0; for (let k = 1; k < pk.length; k++) l += Math.abs(pk[k][0] - pk[k - 1][0]) + Math.abs(pk[k][1] - pk[k - 1][1]); return l + 30 * (pk.length - 2); };
  const sauber = (pk) => pk.filter((p, k) => k === 0 || p[0] !== pk[k - 1][0] || p[1] !== pk[k - 1][1]);
  // Rasterpunkte auf den schon gelegten Strecken eines Netzes (Abzweige für weitere Ziele)
  const pinPunkt = new Set([...lage.values()].map((p) => p.join(',')));
  const punkteVon = (n) => { const r = []; for (const t of strecken) if (t.n === n) {
    const [a, b] = t.s, m = Math.floor((Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1])) / 20), dx = Math.sign(b[0] - a[0]) * 20, dy = Math.sign(b[1] - a[1]) * 20;
    for (let k = 0; k <= m; k++) r.push([a[0] + k * dx, a[1] + k * dy]); r.push(b); }
    return [...new Map(r.filter((p) => !pinPunkt.has(p.join(','))).map((p) => [p.join(','), p])).values()]; };
  netze.forEach((netz, n) => {
    const eigene = new Set(netz), quelle = lage.get(netz[0]) ?? (() => { throw new Error('Aufbau: Anschluss ' + netz[0]); })();
    const manuell = wege?.[n];
    if (manuell) {                                        // von Hand gelegte Wege (z. B. Rückkopplungen über Kreuz)
      for (const pk of manuell) { for (let k = 1; k < pk.length; k++) strecken.push({ s: [pk[k - 1], pk[k]], n }); draehte.push({ id: 'd' + (draehte.length + 1), punkte: pk }); }
      return;
    }
    for (const ziel of netz.slice(1)) {
      const zl = lage.get(ziel); if (!zl) throw new Error('Aufbau: Anschluss ' + ziel);
      const [zx, zy] = zl; let best = null;
      const pruefe = (pk) => { pk = sauber(pk); if (pk.length < 2) return; const l = laenge(pk); if ((!best || l < best.l) && weg(pk, n, eigene)) best = { pk, l }; };
      // Startpunkte: der treibende Anschluss (mit Stummel 20) und jeder Punkt des schon verlegten Netzes (Abzweig)
      const starts = [{ p: quelle, ab: 20 }, ...punkteVon(n).map((p) => ({ p, ab: 0 }))];
      // 1) waagrecht – senkrecht – waagrecht, Ziel von links
      for (const { p: [px, py], ab } of starts) for (let c = px + ab; c < zx; c += 20) pruefe([[px, py], [c, py], [c, zy], [zx, zy]]);
      // 2) über eine Sammelzeile, nächstgelegene Zeilen zuerst (auch zwischen den Bauteilen)
      if (!best) {
        const zeilen = []; for (let y = yMin - 320; y <= yMax + 320; y += 20) zeilen.push(y);
        zeilen.sort((a, b) => Math.abs(a - (quelle[1] + zy) / 2) - Math.abs(b - (quelle[1] + zy) / 2));
        const knicke = [{ p: quelle, ab: 20 }, ...punkteVon(n).map((p) => ({ p, ab: 0 }))];
        for (const yb of zeilen) {
          for (const { p: [px, py], ab } of knicke) for (let c1 = px + ab; c1 <= px + 200; c1 += 20) for (let c2 = zx - 20; c2 >= zx - 240; c2 -= 20)
            pruefe([[px, py], [c1, py], [c1, yb], [c2, yb], [c2, zy], [zx, zy]]);
          if (best) break;
        }
      }
      if (!best) { throw new Error(`Aufbau ${titel}: kein Weg ${netz[0]} → ${ziel}`); }
      const pk = best.pk;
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
