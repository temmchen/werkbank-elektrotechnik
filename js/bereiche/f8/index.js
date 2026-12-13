// Bereich f8: Schütztechnik (Steuerungen mit Schützen, Relais, Zeitrelais, Motorschutz, Drehstrommotor)
import { bauteile } from './bauteile.js';
import { beispiele } from './beispiele.js';
import steckbriefe from './steckbriefe.js';

const N = (de, fr) => ({ de, fr });

export default {
  id: 'f8', name: N('Schütztechnik', 'Technique des contacteurs'),
  gruppen: [
    { id: 'versorgung', name: N('Versorgung', 'Alimentation') },
    { id: 'antriebe', name: N('Spulen und Zeitrelais', 'Bobines et relais temporisés') },
    { id: 'kontakte', name: N('Kontakte', 'Contacts') },
    { id: 'befehl', name: N('Taster, Schalter, Endschalter', 'Boutons, interrupteurs, fins de course') },
    { id: 'schutz', name: N('Schutzgeräte', 'Appareils de protection') },
    { id: 'verbraucher', name: N('Meldeleuchten und Motoren', 'Voyants et moteurs') },
  ],
  bauteile, beispiele, steckbriefe,
};
