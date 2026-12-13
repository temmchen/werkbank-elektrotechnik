// Bereich Elektronik: Dioden, Gleichrichter, Transistoren, Thyristor, Operationsverstärker.
import bauteile from './bauteile.js';
import beispiele from './beispiele.js';
import steckbriefe from './steckbriefe.js';

const N = (de, fr) => ({ de, fr });

export default {
  id: 'f7', name: N('Elektronik', 'Électronique'),
  gruppen: [{ id: 'dioden', name: N('Dioden', 'Diodes') }, { id: 'gleichrichter', name: N('Gleichrichter', 'Redresseurs') },
    { id: 'transistoren', name: N('Transistoren und Thyristor', 'Transistors et thyristor') }, { id: 'opv', name: N('Operationsverstärker', 'Amplificateurs opérationnels') },
    { id: 'ansteuerung', name: N('Ansteuerung', 'Commande') }],
  bauteile, beispiele, steckbriefe,
};
