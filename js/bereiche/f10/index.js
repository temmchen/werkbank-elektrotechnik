// Bereich Regelungstechnik: Signalfluss mit Blockschaltbildern (Rechenschritt 1 ms).
import bauteile from './bauteile.js';
import beispiele from './beispiele.js';
import steckbriefe from './steckbriefe.js';

// Themen-Steckbrief je Beispiel (erscheint beim Laden im Reiter Steckbrief)
const THEMA = { 'sprung-p': 'f10.p', 'sprung-i': 'f10.i', 'sprung-d': 'f10.d', 'sprung-pt1': 'f10.pt1', 'sprung-pt2-aperiodisch': 'f10.pt2',
  'sprung-pt2-schwingend': 'f10.pt2', 'sprung-totzeit': 'f10.ptt', 'sprung-it1': 'f10.it1', 'regler-pi': 'f10.pi', 'regler-pd': 'f10.pd', 'regler-pid': 'f10.pid',
  'reihe-pt1': 'f10.pt1', 'offen-geschlossen': 'f10.regelkreis', 'kreis-p-pt1': 'f10.bleibend', 'kreis-pi-pt1': 'f10.regelkreis',
  'kreis-pi-pt2-stoerung': 'f10.fuehrung_stoerung', 'kreis-pid-ptt': 'f10.einstellen', 'zweipunkt-heizung': 'f10.zweipunkt', fuellstand: 'f10.regelkreis',
  'drehzahl-motor': 'f10.regelkreis', begrenzer: 'f10.begrenzer', 'rechteck-pt1': 'f10.pt1', summierstelle: 'f10.summe',
  'p-rampe-sinus': 'f10.p', 'i-rechteck': 'f10.i', 'd-rampe': 'f10.d', 'pt1-drei-t': 'f10.pt1', 'pt1-sinus': 'f10.frequenzgang', 'pt2-daempfung': 'f10.pt2',
  'ptt-pt1': 'f10.ptt', 'p-regler-kp': 'f10.p_regler' };
for (const b of beispiele) b.steckbrief ??= THEMA[b.id];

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
