// Hilfen zum Aufbau der Stromlaufpläne (aufgelöste Darstellung) für die Beispiele. Raster 20.
// Strompfad: senkrecht bei x von einer Schiene (y0) nach unten; jede Stufe belegt 80 (Draht 20, Teil 40, Draht 20).
// Stufe: Teil { typ, name, p } oder Parallelgruppe { par: [zweig, …], dx } mit zweig = Teil oder [Teil, …] (Reihe).

export const LEITER = [-40, 0, 40];               // Lage von L1, L2, L3 zur Achse des Hauptstromkreises

export function plan(titel) {
  const s = { format: 'wbe', version: 1, titel, bauteile: [], draehte: [] };
  let nb = 0, nd = 0;
  const api = {
    s,
    teil(typ, name, x, y, p = {}) { s.bauteile.push({ id: 'b' + ++nb, typ, x, y, dreh: 0, name, p: { ...p } }); return api; },
    draht(...punkte) { s.draehte.push({ id: 'd' + ++nd, punkte }); return api; },
    // Strompfad von (x, y0) bis zur unteren Schiene yb
    pfad(x, y0, yb, stufen) {
      let y = y0;
      for (const st of stufen) {
        if (st.par) {
          const dx = st.dx ?? 60, zweige = st.par.map((z) => (Array.isArray(z) ? z : [z]));
          const H = 80 * Math.max(...zweige.map((z) => z.length)), xn = x + dx * (zweige.length - 1);
          api.draht([x, y], [xn, y]).draht([x, y + H], [xn, y + H]);
          zweige.forEach((z, j) => {
            const xj = x + dx * j; let yy = y;
            for (const t of z) { api.draht([xj, yy], [xj, yy + 20]).teil(t.typ, t.name, xj, yy + 40, t.p); yy += 80; api.draht([xj, yy - 20], [xj, yy]); }
            if (yy < y + H) api.draht([xj, yy], [xj, y + H]);
          });
          y += H;
        } else {
          api.draht([x, y], [x, y + 20]).teil(st.typ, st.name, x, y + 40, st.p).draht([x, y + 60], [x, y + 80]); y += 80;
        }
      }
      if (yb != null && yb > y) api.draht([x, y], [x, yb]);
      if (yb != null && yb < y) throw new Error(`Strompfad bei x = ${x} länger als die Schiene`);
      return y;
    },
    // Gleichspannungsquelle (Grundbauteil UQ) links zwischen den Schienen; untere Schiene bis xe, obere bis xo
    steuerDC(xq, y0, yb, xe, xo = xe, U = 24) {
      const ym = Math.round((y0 + yb) / 40) * 20;
      api.teil('UQ', 'G1', xq, ym, { U, Ri: 0 }).draht([xq, ym - 40], [xq, y0], [xo, y0]).draht([xq, ym + 40], [xq, yb], [xe, yb]);
      return api;
    },
    // Hauptstromkreis senkrecht bei x (Leiter L1, L2, L3 bei x − 40, x, x + 40): Netz (Mitte y), darunter dreipolige
    // Teile im Abstand 80 (40 Draht zwischen den Anschlüssen) und der Motor. teile: [{ typ, name, p }]; Rückgabe: y-Mitten
    haupt(x, y, teile, motor) {
      api.teil('f8.Netz', 'X1', x, y);
      const lage = []; let oben = y + 40;                                  // Unterkante des Vorgängers
      for (const t of teile) {
        const yc = oben + 60;
        for (const dx of LEITER) api.draht([x + dx, oben], [x + dx, yc - 20]);
        api.teil(t.typ, t.name, x, yc, t.p); lage.push(yc); oben = yc + 20;
      }
      if (motor) { const ym = oben + 80; for (const dx of LEITER) api.draht([x + dx, oben], [x + dx, ym - 40]); api.teil(motor.typ, motor.name, x, ym, motor.p); lage.push(ym); }
      return lage;
    },
  };
  return api;
}
// Kurzformen für Teile
export const t = (typ, name, p) => ({ typ: 'f8.' + typ, name, p });
