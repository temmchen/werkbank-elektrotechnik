// Bereich Digitaltechnik: Verknüpfungsglieder, Flipflops, Zähler, Register, Anzeigen und Schaltnetze.
import { bauteile, gruppen } from './bauteile.js';
import { beispiele } from './beispiele.js';
import { steckbriefe } from './steckbriefe.js';

const kat = Object.fromEntries(bauteile.map((d) => [d.typ, d]));
export default { id: 'f9', name: { de: 'Digitaltechnik', fr: 'Électronique numérique' }, gruppen, bauteile, beispiele: beispiele(kat), steckbriefe };
