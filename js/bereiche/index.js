// Alle Bereiche und der gemeinsame Katalog (typ → Definition).
import basis from './basis/index.js';
import f2 from './f2/index.js'; import f3 from './f3/index.js'; import f4 from './f4/index.js';
import f5 from './f5/index.js'; import f6 from './f6/index.js'; import f7 from './f7/index.js';
import fr from './steckbriefe.fr.js';
import f8 from './f8/index.js'; import f9 from './f9/index.js'; import f10 from './f10/index.js';

export const bereiche = [basis, f2, f3, f4, f5, f6, f7, f8, f9, f10];
export const katalog = {};
export const steckbriefe = {};
for (const b of bereiche) {
  for (const d of b.bauteile) { if (katalog[d.typ]) throw new Error('Typ doppelt: ' + d.typ); d.bereich = b.id; katalog[d.typ] = d; }
  for (const k in b.steckbriefe) { if (steckbriefe[k]) throw new Error('Steckbrief doppelt: ' + k); steckbriefe[k] = b.steckbriefe[k]; }
}
for (const k in fr) if (steckbriefe[k]) steckbriefe[k].fr = fr[k];

// Grundbauteile, die ein Bereich zusätzlich in seiner eigenen Liste zeigt: alles, was seine Schaltungen verwenden,
// dazu Messgeräte und Beschriftung. So liegen z. B. bei der Wechselstromtechnik R, L, C und die Quelle gleich dabei.
const immer = { f2: [], f3: [], f4: ['FG', 'Poti', 'TasterS', 'Wechsler'], f5: [], f6: ['Schalter'], f7: ['Wechsler'] };
for (const b of bereiche) {
  if (b === basis) continue;
  const w = new Set();
  for (const e of b.beispiele ?? []) for (const t of e.schaltung?.bauteile ?? []) if (katalog[t.typ]?.bereich === 'basis') w.add(t.typ);
  if (immer[b.id]) for (const typ of [...immer[b.id], 'Masse', 'VM', 'AM', 'WM', 'Tastkopf', 'Text']) w.add(typ);
  b.auch = basis.bauteile.filter((d) => w.has(d.typ));
  b.auchGruppen = basis.gruppen;
}
