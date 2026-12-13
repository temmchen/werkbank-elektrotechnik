// Hilfen zum Aufbau der Beispielschaltungen (auch von f3 und f4 benutzt).
// Drahtpunkte dürfen als [x, y] oder als [bauteil, 'pin'] angegeben werden; die Lage des Anschlusses wird
// aus Grundlage, Drehung und Spiegelung berechnet. Schräge Drahtstücke werden sofort gemeldet.
import { drehe } from '../../core/schaltung.js';
import basis from '../basis/index.js';

const pinTafel = new Map();
export const meldePins = (bauteile) => { for (const d of bauteile) pinTafel.set(d.typ, d.pins); };
meldePins(basis.bauteile);

export const N = (de, fr) => ({ de, fr });

export function aufbau(titel) {
  let nr = 0; const bauteile = [], draehte = [];
  const lage = (b, pin) => {
    const p = pinTafel.get(b.typ)?.find((q) => q.id === pin); if (!p) throw new Error(`${titel}: ${b.typ}.${pin} unbekannt`);
    const [x, y] = drehe(p.x, p.y, b.dreh, b.spiegel); return [b.x + x, b.y + y];
  };
  return {
    // Bauteil: typ, Name, Mitte, Parameter, Drehung (90 = senkrecht, Anschluss a oben), Spiegelung
    b(typ, name, x, y, p = {}, dreh = 0, spiegel = false) {
      const t = { id: 'b' + ++nr, typ, x, y, dreh, name, p }; if (spiegel) t.spiegel = true; bauteile.push(t); return t;
    },
    d(...punkte) {
      const q = punkte.map((p) => (typeof p[0] === 'number' ? p : lage(p[0], p[1])));
      for (let k = 1; k < q.length; k++) if (q[k][0] !== q[k - 1][0] && q[k][1] !== q[k - 1][1]) throw new Error(`${titel}: Draht schräg ${q[k - 1]} → ${q[k]}`);
      draehte.push({ id: 'd' + (draehte.length + 1), punkte: q });
    },
    pin: lage,
    fertig: () => ({ format: 'wbe', version: 1, titel, bauteile, draehte }),
  };
}
