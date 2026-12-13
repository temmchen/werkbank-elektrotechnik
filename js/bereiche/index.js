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
