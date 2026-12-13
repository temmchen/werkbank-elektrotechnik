// Bereich Regelungstechnik: Signalfluss mit Blockschaltbildern (Rechenschritt 1 ms).
import bauteile from './bauteile.js';
import beispiele from './beispiele.js';
import steckbriefe from './steckbriefe.js';

export default {
  id: 'f10',
  name: { de: 'Regelungstechnik', fr: 'Régulation' },
  gruppen: [
    { id: 'quellen', name: { de: 'Signalquellen', fr: 'Sources de signal' } },
    { id: 'verknuepfung', name: { de: 'Summierstellen', fr: 'Sommateurs' } },
    { id: 'glieder', name: { de: 'Übertragungsglieder', fr: 'Éléments de transfert' } },
    { id: 'regler', name: { de: 'Regler', fr: 'Régulateurs' } },
    { id: 'anzeige', name: { de: 'Anzeige', fr: 'Affichage' } },
  ],
  bauteile, beispiele, steckbriefe,
};
