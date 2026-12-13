// Beispiele der Digitaltechnik. Erwartete Pegel von Hand aus Wahrheitstabelle bzw. Zählfolge (Kommentar je Beispiel).
// Reihenfolge in der Bibliothek: nach Thema (TH), innerhalb des Themas nach Stufe, sonst in der Reihenfolge der Liste.
import { aufbau } from './aufbau.js';

const sw = (n, x, y) => ({ n, typ: 'f9.Schalter', x, y });
const ts = (n, x, y) => ({ n, typ: 'f9.Taster', x, y });
const led = (n, x, y) => ({ n, typ: 'f9.LED', x, y });
const tl = (n, typ, x, y, p) => ({ n, typ: 'f9.' + typ, x, y, p });
const klick = (t, ...namen) => namen.map((name, k) => ({ t: t + k * 0.1, name, aktion: 'klick' }));
// n Taktimpulse am Taster ab t0, je 0,1 s
const takte = (name, n, t0 = 0.1) => { const a = []; for (let k = 0; k < n; k++) a.push({ t: t0 + 0.1 * k, name, aktion: 'druck' }, { t: t0 + 0.1 * k + 0.05, name, aktion: 'los' }); return a; };
const ende = (ab) => Math.max(0.1, ...ab.map((a) => a.t)) + 0.1;
const druck = (t, name) => ({ t, name, aktion: 'druck' }), los = (t, name) => ({ t, name, aktion: 'los' });

const TH = {
  grund: { de: 'Grundglieder', fr: 'Portes de base' },
  netz: { de: 'Schaltnetze', fr: 'Circuits combinatoires' },
  rechen: { de: 'Rechenschaltungen', fr: 'Circuits arithmétiques' },
  code: { de: 'Codierer und Decoder', fr: 'Codeurs et décodeurs' },
  ff: { de: 'Flipflops', fr: 'Bascules' },
  zaehler: { de: 'Zähler', fr: 'Compteurs' },
  register: { de: 'Register', fr: 'Registres' },
  anw: { de: 'Anwendungen', fr: 'Applications' },
};
const REIHE = Object.keys(TH);

export function beispiele(kat) {
  const B = (o) => {
    const ablauf = o.ablauf ?? [];
    return { id: o.id, titel: o.titel, text: o.text, frage: o.frage, thema: TH[o.th], stufe: o.st, stichworte: o.sw, steckbrief: o.sb,
      schaltung: aufbau(o.titel.de, kat, o.teile, o.netze, o.wege), ablauf, dauer: o.dauer ?? ende(ablauf), soll: o.soll };
  };
  const zweiEingaenge = (id, typ, de, fr, ablauf, y, textDe, textFr, frageDe, frageFr, x) => B({
    id, titel: { de, fr }, text: { de: textDe, fr: textFr }, frage: { de: frageDe, fr: frageFr }, th: 'grund', ...x,
    teile: [sw('A', 0, 0), sw('B', 0, 80), tl('D1', typ, 200, 40), led('P1', 360, 40)],
    netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['D1.y', 'P1.a']], ablauf,
    soll: [{ name: 'D1', groesse: 'pegel.y', wert: y }, { name: 'P1', groesse: 'z.an', wert: y }],
  });
  const dreiEingaenge = (id, typ, de, fr, ablauf, y, textDe, textFr, frageDe, frageFr, x) => B({
    id, titel: { de, fr }, text: { de: textDe, fr: textFr }, frage: { de: frageDe, fr: frageFr }, th: 'grund', ...x,
    teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 160), tl('D1', typ, 200, 80), led('P1', 360, 80)],
    netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['C.y', 'D1.c'], ['D1.y', 'P1.a']], ablauf,
    soll: [{ name: 'D1', groesse: 'pegel.y', wert: y }, { name: 'P1', groesse: 'z.an', wert: y }],
  });
  // Modulo-Zähler: Zählerbaustein, UND-Glied erkennt den Stand m und setzt sofort zurück
  const modulo = (id, m, qa, qb, anz, n, x) => B({
    id, th: 'zaehler', sb: 'f9.modulo', ...x,
    teile: [ts('T', 0, 60), tl('A1', 'ZaehlerV', 220, 100), tl('D1', 'UND2', 420, 300), tl('P1', anz, 560, 100)],
    netze: [['T.y', 'A1.C'], ...['Q0', 'Q1', 'Q2', 'Q3'].map((q, k) => ['A1.' + q, 'P1.' + 'ABCD'[k], ...(q === qa ? ['D1.a'] : q === qb ? ['D1.b'] : [])]), ['D1.y', 'A1.R']],
    ablauf: takte('T', n),
    soll: [{ name: 'A1', groesse: 'z.n', wert: n % m }, { name: 'P1', groesse: 'z.n', wert: n % m }, { name: 'D1', groesse: 'pegel.y', wert: 0 }],
  });
  // Würfel-Decoder für den Zählerstand c = 0 … 5 (Augen p = c + 1):
  // a (Mitte) = p ungerade = Q̅0; b = p ≥ 2 = Q0 ∨ Q1 ∨ Q2; c = p ≥ 4 = Q2 ∨ (Q1 ∧ Q0); d = p = 6 = Q2 ∧ Q0
  const wuerfelTeile = [tl('A1', 'ZaehlerV', 420, 100), tl('D1', 'UND2', 620, 460), tl('D2', 'NICHT', 640, -60), tl('D3', 'ODER3', 640, 40), tl('D4', 'UND2', 640, 160),
    tl('D5', 'ODER2', 840, 180), tl('D6', 'UND2', 640, 300), tl('P1', 'Wuerfel', 1060, 100)];
  const wuerfelNetze = [['A1.Q0', 'D2.a', 'D3.a', 'D4.b', 'D6.b'], ['A1.Q1', 'D3.b', 'D4.a', 'D1.a'], ['A1.Q2', 'D3.c', 'D5.a', 'D6.a', 'D1.b'], ['D1.y', 'A1.R'],
    ['D2.y', 'P1.A'], ['D3.y', 'P1.B'], ['D4.y', 'D5.b'], ['D5.y', 'P1.C'], ['D6.y', 'P1.D']];

  const liste = [
    // ================================================================ Grundglieder
    // A = 1, B = 1 → Y = A ∧ B = 1
    zweiEingaenge('und', 'UND2', 'UND-Glied', 'Porte ET', klick(0.1, 'A', 'B'), 1,
      'Zwei Eingabeschalter steuern ein UND-Glied, die LED zeigt den Ausgang Y. Schalte A und B in allen vier Kombinationen und stelle die Wahrheitstabelle auf.',
      'Deux interrupteurs commandent une porte ET, la LED affiche la sortie Y. Essaie les quatre combinaisons de A et B et dresse la table de vérité.',
      'Was passiert, wenn nur einer der beiden Schalter auf 1 steht?', 'Que se passe-t-il si un seul des deux interrupteurs est à 1 ?',
      { st: 1, sb: 'f9.und', sw: ['UND', 'Gatter', 'Konjunktion', 'Wahrheitstabelle', 'Reihenschaltung'] }),
    // A = 0, B = 1 → Y = A ∨ B = 1
    zweiEingaenge('oder', 'ODER2', 'ODER-Glied', 'Porte OU', klick(0.1, 'B'), 1,
      'Das ODER-Glied gibt 1 aus, sobald mindestens ein Eingang 1 ist. Prüfe alle Kombinationen von A und B.',
      'La porte OU donne 1 dès qu’au moins une entrée vaut 1. Vérifie toutes les combinaisons de A et B.',
      'Wann leuchtet die LED nicht?', 'Quand la LED reste-t-elle éteinte ?',
      { st: 1, sb: 'f9.oder', sw: ['ODER', 'Gatter', 'Disjunktion', 'Wahrheitstabelle', 'Parallelschaltung'] }),
    // A = 1 → Y = A̅ = 0
    B({
      id: 'nicht', th: 'grund', st: 1, sb: 'f9.nicht', sw: ['NICHT', 'Negation', 'Inverter', 'Gatter', 'Umkehrung'],
      titel: { de: 'NICHT-Glied', fr: 'Porte NON' },
      text: { de: 'Das NICHT-Glied kehrt den Pegel um: Aus 0 wird 1 und aus 1 wird 0. Schalte A um und beobachte beide LEDs.', fr: 'La porte NON inverse le niveau : 0 devient 1 et 1 devient 0. Bascule A et observe les deux LED.' },
      frage: { de: 'Was ergibt zweimal NICHT hintereinander?', fr: 'Que donnent deux portes NON en série ?' },
      teile: [sw('A', 0, 0), tl('D1', 'NICHT', 200, 0), led('P1', 360, 0), led('P2', 360, 80)],
      netze: [['A.y', 'D1.a', 'P2.a'], ['D1.y', 'P1.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // A = 1, B = 1 → Y = Überstrich(A ∧ B) = 0
    zweiEingaenge('nand', 'NAND2', 'NAND-Glied', 'Porte NON-ET', klick(0.1, 'A', 'B'), 0,
      'Das NAND-Glied ist ein UND mit negiertem Ausgang (Kreis am Ausgang). Vergleiche seine Wahrheitstabelle mit der des UND-Glieds.',
      'La porte NON-ET est un ET avec sortie inversée (cercle à la sortie). Compare sa table de vérité à celle de la porte ET.',
      'Bei welcher einzigen Kombination ist der Ausgang 0?', 'Pour quelle seule combinaison la sortie vaut-elle 0 ?',
      { st: 1, sb: 'f9.nand', sw: ['NAND', 'NICHT-UND', 'Gatter', 'UND', 'Negation'] }),
    // A = 1, B = 0 → Y = Überstrich(A ∨ B) = 0
    zweiEingaenge('nor', 'NOR2', 'NOR-Glied', 'Porte NON-OU', klick(0.1, 'A'), 0,
      'Das NOR-Glied ist ein ODER mit negiertem Ausgang. Die LED leuchtet nur, wenn beide Schalter auf 0 stehen.',
      'La porte NON-OU est un OU avec sortie inversée. La LED ne s’allume que si les deux interrupteurs sont à 0.',
      'Was zeigt die LED direkt nach dem Start?', 'Qu’affiche la LED juste après le démarrage ?',
      { st: 1, sb: 'f9.nor', sw: ['NOR', 'NICHT-ODER', 'Gatter', 'ODER', 'Negation'] }),
    // A = 1, B = 0 → Y = A ⊕ B = 1
    zweiEingaenge('xor', 'XOR2', 'XOR-Glied (Exklusiv-ODER)', 'Porte OU exclusif', klick(0.1, 'A'), 1,
      'Das XOR-Glied gibt 1 aus, wenn die Eingänge verschieden sind. Schalte beide Eingänge auf 1 und beobachte die LED.',
      'La porte OU exclusif donne 1 si les entrées sont différentes. Mets les deux entrées à 1 et observe la LED.',
      'Worin unterscheidet sich XOR vom ODER?', 'En quoi le OU exclusif diffère-t-il du OU ?',
      { st: 1, sb: 'f9.xor', sw: ['XOR', 'Exklusiv-ODER', 'Antivalenz', 'Gatter', 'Ungleichheit'] }),
    // A = 1, B = 1 → Y = Überstrich(A ⊕ B) = 1
    zweiEingaenge('xnor', 'XNOR2', 'XNOR-Glied (Äquivalenz)', 'Porte NON-OU exclusif', klick(0.1, 'A', 'B'), 1,
      'Das XNOR-Glied gibt 1 aus, wenn beide Eingänge gleich sind. Es ist ein XOR mit negiertem Ausgang.',
      'La porte NON-OU exclusif donne 1 si les deux entrées sont égales. C’est un OU exclusif avec sortie inversée.',
      'Bei welchen beiden Kombinationen leuchtet die LED?', 'Pour quelles deux combinaisons la LED est-elle allumée ?',
      { st: 1, sb: 'f9.xnor', sw: ['XNOR', 'Äquivalenz', 'Gleichheit', 'Gatter', 'Vergleich'] }),
    // A = B = C = 1 → Y = A ∧ B ∧ C = 1
    dreiEingaenge('und3', 'UND3', 'UND-Glied mit drei Eingängen', 'Porte ET à trois entrées', klick(0.1, 'A', 'B', 'C'), 1,
      'Das UND-Glied mit drei Eingängen gibt nur 1 aus, wenn alle drei Schalter auf 1 stehen. Die Wahrheitstabelle hat 2^3 = 8 Zeilen.',
      'La porte ET à trois entrées ne donne 1 que si les trois interrupteurs sont à 1. La table de vérité a 2^3 = 8 lignes.',
      'In wie vielen der acht Zeilen ist Y = 1?', 'Dans combien des huit lignes a-t-on Y = 1 ?',
      { st: 1, sb: 'f9.und', sw: ['UND', 'drei Eingänge', 'Gatter', 'Wahrheitstabelle'] }),
    // nur C = 1 → Y = A ∨ B ∨ C = 1
    dreiEingaenge('oder3', 'ODER3', 'ODER-Glied mit drei Eingängen', 'Porte OU à trois entrées', klick(0.1, 'C'), 1,
      'Ein einziger Eingang auf 1 genügt, damit das ODER-Glied 1 ausgibt. Prüfe die acht Zeilen der Wahrheitstabelle.',
      'Une seule entrée à 1 suffit pour que la porte OU donne 1. Vérifie les huit lignes de la table de vérité.',
      'In welcher Zeile ist Y = 0?', 'Dans quelle ligne a-t-on Y = 0 ?',
      { st: 1, sb: 'f9.oder', sw: ['ODER', 'drei Eingänge', 'Gatter', 'Wahrheitstabelle'] }),
    // A = B = 1, C = 0 → Y = Überstrich(A ∧ B ∧ C) = 1
    dreiEingaenge('nand3', 'NAND3', 'NAND-Glied mit drei Eingängen', 'Porte NON-ET à trois entrées', klick(0.1, 'A', 'B'), 1,
      'Das NAND-Glied mit drei Eingängen gibt nur dann 0 aus, wenn alle drei Eingänge 1 sind. Schalte zum Schluss auch C ein.',
      'La porte NON-ET à trois entrées ne donne 0 que si les trois entrées sont à 1. Mets enfin C à 1 aussi.',
      'Wie viele Einsen enthält die Ausgangsspalte der Wahrheitstabelle?', 'Combien de 1 contient la colonne de sortie de la table ?',
      { st: 1, sb: 'f9.nand', sw: ['NAND', 'drei Eingänge', 'Gatter', 'NICHT-UND'] }),
    // A ein und wieder aus → A = B = C = 0 → Y = Überstrich(A ∨ B ∨ C) = 1
    dreiEingaenge('nor3', 'NOR3', 'NOR-Glied mit drei Eingängen', 'Porte NON-OU à trois entrées', klick(0.1, 'A', 'A'), 1,
      'Das NOR-Glied mit drei Eingängen gibt nur 1 aus, wenn alle Eingänge 0 sind. Schalte nacheinander A, B und C ein und wieder aus.',
      'La porte NON-OU à trois entrées ne donne 1 que si toutes les entrées sont à 0. Mets successivement A, B et C à 1 puis à 0.',
      'Welcher Melder würde sich mit einem NOR-Glied als „alles in Ordnung“-Anzeige bauen lassen?', 'Quel voyant « tout est normal » pourrait-on réaliser avec une porte NON-OU ?',
      { st: 1, sb: 'f9.nor', sw: ['NOR', 'drei Eingänge', 'Gatter', 'NICHT-ODER'] }),
    // NAND mit verbundenen Eingängen: Y = Überstrich(A ∧ A) = A̅; A = 1 → Y = 0
    B({
      id: 'nicht-aus-nand', th: 'grund', st: 2, sb: 'f9.universal', sw: ['NICHT', 'NAND', 'Inverter', 'Universalglied', 'Gatter'],
      titel: { de: 'NICHT aus einem NAND-Glied', fr: 'Porte NON réalisée avec une porte NON-ET' },
      text: { de: 'Beide Eingänge des NAND-Glieds liegen an A. Damit gilt Y = A̅: Das NAND wirkt als NICHT-Glied.', fr: 'Les deux entrées de la porte NON-ET sont reliées à A. On a donc Y = A̅ : la porte NON-ET fonctionne comme une porte NON.' },
      frage: { de: 'Welche Zeilen der NAND-Wahrheitstabelle werden hier überhaupt benutzt?', fr: 'Quelles lignes de la table de la porte NON-ET sont utilisées ici ?' },
      teile: [sw('A', 0, 40), tl('D1', 'NAND2', 200, 40), led('P1', 360, 40)],
      netze: [['A.y', 'D1.a', 'D1.b'], ['D1.y', 'P1.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),
    // NOR mit verbundenen Eingängen: Y = Überstrich(A ∨ A) = A̅; A = 1 → Y = 0
    B({
      id: 'nicht-aus-nor', th: 'grund', st: 2, sb: 'f9.universal', sw: ['NICHT', 'NOR', 'Inverter', 'Universalglied', 'Gatter'],
      titel: { de: 'NICHT aus einem NOR-Glied', fr: 'Porte NON réalisée avec une porte NON-OU' },
      text: { de: 'Auch das NOR-Glied wird mit verbundenen Eingängen zum NICHT-Glied. Schalte A und vergleiche mit dem NICHT-Glied.', fr: 'La porte NON-OU devient elle aussi une porte NON si ses entrées sont reliées. Bascule A et compare avec la porte NON.' },
      frage: { de: 'Ginge es auch, den zweiten Eingang fest auf 0 zu legen?', fr: 'Serait-il possible de mettre la deuxième entrée à 0 en permanence ?' },
      teile: [sw('A', 0, 40), tl('D1', 'NOR2', 200, 40), led('P1', 360, 40)],
      netze: [['A.y', 'D1.a', 'D1.b'], ['D1.y', 'P1.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),
    // UND aus NAND: D1 = Überstrich(A ∧ B), D2 = D̅1 = A ∧ B. A = B = 1 → D1 = 0, D2 = 1
    B({
      id: 'und-aus-nand', th: 'grund', st: 2, sb: 'f9.universal', sw: ['UND', 'NAND', 'Universalglied', 'NAND-Technik', 'Gatter'],
      titel: { de: 'UND nur aus NAND-Gliedern', fr: 'Porte ET avec des portes NON-ET seulement' },
      text: { de: 'Ein NAND und ein nachgeschaltetes NAND als NICHT ergeben ein UND. Die doppelte Negation hebt sich auf.', fr: 'Une porte NON-ET suivie d’une porte NON-ET montée en NON donne une porte ET. La double négation s’annule.' },
      frage: { de: 'Wie viele NAND-Glieder braucht ein UND mit drei Eingängen?', fr: 'Combien de portes NON-ET faut-il pour un ET à trois entrées ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), tl('D1', 'NAND2', 200, 40), tl('D2', 'NAND2', 400, 40), led('P1', 560, 40)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['D1.y', 'D2.a', 'D2.b'], ['D2.y', 'P1.a']], ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // ODER aus NAND: Y = Überstrich(A̅ ∧ B̅) = A ∨ B (De Morgan). A = 0, B = 1 → D1 = 1, D2 = 0, Y = 1
    B({
      id: 'oder-aus-nand', th: 'grund', st: 2, sb: 'f9.universal', sw: ['ODER', 'NAND', 'Universalglied', 'De Morgan', 'NAND-Technik'],
      titel: { de: 'ODER nur aus NAND-Gliedern', fr: 'Porte OU avec des portes NON-ET seulement' },
      text: { de: 'Zwei NAND-Glieder negieren A und B, das dritte NAND verknüpft A̅ und B̅. Nach De Morgan ergibt das A ∨ B.', fr: 'Deux portes NON-ET inversent A et B, la troisième combine A̅ et B̅. D’après De Morgan, on obtient A ∨ B.' },
      frage: { de: 'Was ergibt sich, wenn man die beiden vorderen NAND weglässt?', fr: 'Qu’obtient-on si l’on supprime les deux portes NON-ET d’entrée ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NAND2', 200, 0), tl('D2', 'NAND2', 200, 160), tl('D3', 'NAND2', 400, 80), led('P1', 560, 80)],
      netze: [['A.y', 'D1.a', 'D1.b'], ['B.y', 'D2.a', 'D2.b'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'P1.a']], ablauf: klick(0.1, 'B'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D3', groesse: 'pegel.y', wert: 1 }],
    }),
    // UND aus NOR: Y = Überstrich(A̅ ∨ B̅) = A ∧ B. A = B = 1 → D1 = 0, D2 = 0, Y = 1
    B({
      id: 'und-aus-nor', th: 'grund', st: 2, sb: 'f9.universal', sw: ['UND', 'NOR', 'Universalglied', 'De Morgan', 'NOR-Technik'],
      titel: { de: 'UND nur aus NOR-Gliedern', fr: 'Porte ET avec des portes NON-OU seulement' },
      text: { de: 'Zwei NOR-Glieder bilden A̅ und B̅, das dritte NOR liefert A ∧ B. Prüfe die vier Kombinationen.', fr: 'Deux portes NON-OU forment A̅ et B̅, la troisième donne A ∧ B. Vérifie les quatre combinaisons.' },
      frage: { de: 'Welches Gesetz steckt hinter dieser Schaltung?', fr: 'Quelle loi se cache derrière ce montage ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NOR2', 200, 0), tl('D2', 'NOR2', 200, 160), tl('D3', 'NOR2', 400, 80), led('P1', 560, 80)],
      netze: [['A.y', 'D1.a', 'D1.b'], ['B.y', 'D2.a', 'D2.b'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'P1.a']], ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D3', groesse: 'pegel.y', wert: 1 }],
    }),
    // ODER aus NOR: D1 = Überstrich(A ∨ B), D2 = D̅1 = A ∨ B. A = 1 → D1 = 0, D2 = 1
    B({
      id: 'oder-aus-nor', th: 'grund', st: 2, sb: 'f9.universal', sw: ['ODER', 'NOR', 'Universalglied', 'NOR-Technik', 'Gatter'],
      titel: { de: 'ODER nur aus NOR-Gliedern', fr: 'Porte OU avec des portes NON-OU seulement' },
      text: { de: 'Ein NOR mit nachgeschaltetem NOR als NICHT ergibt ein ODER. So lässt sich jede Schaltung allein aus NOR-Gliedern bauen.', fr: 'Une porte NON-OU suivie d’une porte NON-OU montée en NON donne une porte OU. Tout montage peut ainsi être réalisé uniquement avec des NON-OU.' },
      frage: { de: 'Wie viele NOR-Glieder braucht ein NICHT, UND und ODER zusammen?', fr: 'Combien de portes NON-OU faut-il pour un NON, un ET et un OU ensemble ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), tl('D1', 'NOR2', 200, 40), tl('D2', 'NOR2', 400, 40), led('P1', 560, 40)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['D1.y', 'D2.a', 'D2.b'], ['D2.y', 'P1.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // De Morgan: Überstrich(A ∧ B) = A̅ ∨ B̅. A = 1, B = 0: links NAND = 1; rechts A̅ = 0, B̅ = 1 → ODER = 1
    B({
      id: 'de-morgan-nand', th: 'grund', st: 2, sb: 'f9.demorgan', sw: ['De Morgan', 'NAND', 'ODER', 'NICHT', 'Umformung', 'Gleichwertig'],
      titel: { de: 'De Morgan: NAND = ODER mit negierten Eingängen', fr: 'De Morgan : NON-ET = OU à entrées inversées' },
      text: { de: 'Oben bildet ein NAND-Glied Überstrich(A ∧ B), unten verknüpft ein ODER die negierten Eingänge A̅ und B̅. Beide LEDs zeigen in allen vier Fällen dasselbe.', fr: 'En haut, une porte NON-ET forme le complément de A ∧ B ; en bas, une porte OU combine A̅ et B̅. Les deux LED affichent la même chose dans les quatre cas.' },
      frage: { de: 'Wie lautet die zweite Regel von De Morgan für das NOR-Glied?', fr: 'Quelle est la seconde loi de De Morgan pour la porte NON-OU ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NAND2', 420, -100), tl('D2', 'NICHT', 220, 60), tl('D3', 'NICHT', 220, 200), tl('D4', 'ODER2', 420, 140),
        led('P1', 600, -100), led('P2', 600, 140)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D3.a'], ['D2.y', 'D4.a'], ['D3.y', 'D4.b'], ['D1.y', 'P1.a'], ['D4.y', 'P2.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }],
    }),
    // De Morgan: Überstrich(A ∨ B) = A̅ ∧ B̅. A ein und wieder aus, B = 0: NOR = 1; A̅ = B̅ = 1 → UND = 1
    B({
      id: 'de-morgan-nor', th: 'grund', st: 2, sb: 'f9.demorgan', sw: ['De Morgan', 'NOR', 'UND', 'NICHT', 'Umformung', 'Gleichwertig'],
      titel: { de: 'De Morgan: NOR = UND mit negierten Eingängen', fr: 'De Morgan : NON-OU = ET à entrées inversées' },
      text: { de: 'Oben ein NOR-Glied, unten ein UND mit vorgeschalteten NICHT-Gliedern. Beide Schaltungen sind gleichwertig: Überstrich(A ∨ B) = A̅ ∧ B̅.', fr: 'En haut une porte NON-OU, en bas une porte ET précédée de portes NON. Les deux montages sont équivalents : le complément de A ∨ B vaut A̅ ∧ B̅.' },
      frage: { de: 'Welche der beiden Schaltungen braucht weniger Bausteine?', fr: 'Lequel des deux montages nécessite le moins de composants ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NOR2', 420, -100), tl('D2', 'NICHT', 220, 60), tl('D3', 'NICHT', 220, 200), tl('D4', 'UND2', 420, 140),
        led('P1', 600, -100), led('P2', 600, 140)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D3.a'], ['D2.y', 'D4.a'], ['D3.y', 'D4.b'], ['D1.y', 'P1.a'], ['D4.y', 'P2.a']], ablauf: klick(0.1, 'A', 'A'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'D4', groesse: 'pegel.y', wert: 1 }],
    }),
    // A = B = 1: Antivalenz A ⊕ B = 0, Äquivalenz = 1
    B({
      id: 'aequivalenz-antivalenz', th: 'grund', st: 2, sb: 'f9.xnor', sw: ['Äquivalenz', 'Antivalenz', 'XOR', 'XNOR', 'Gleichheit', 'Vergleich'],
      titel: { de: 'Äquivalenz und Antivalenz', fr: 'Équivalence et antivalence' },
      text: { de: 'Dieselben Eingänge steuern ein XOR (Antivalenz, „ungleich“) und ein XNOR (Äquivalenz, „gleich“). Es leuchtet immer genau eine der beiden LEDs.', fr: 'Les mêmes entrées commandent un OU exclusif (antivalence, « différent ») et un NON-OU exclusif (équivalence, « égal »). Une seule des deux LED est toujours allumée.' },
      frage: { de: 'Warum können beide LEDs nie gleichzeitig leuchten?', fr: 'Pourquoi les deux LED ne peuvent-elles jamais être allumées en même temps ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'XOR2', 220, 0), tl('D2', 'XNOR2', 220, 160), led('P1', 400, 0), led('P2', 400, 160)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D2.b'], ['D1.y', 'P1.a'], ['D2.y', 'P2.a']], ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // XOR aus vier NAND: N1 = Überstrich(A∧B), N2 = Überstrich(A∧N1), N3 = Überstrich(B∧N1), Y = Überstrich(N2∧N3). A = 1, B = 0: N1 = 1, N2 = 0, N3 = 1, Y = 1
    B({
      id: 'xor-nand', th: 'grund', st: 3, sb: 'f9.universal', sw: ['XOR', 'NAND', 'Universalglied', 'Antivalenz', 'NAND-Technik'],
      titel: { de: 'XOR aus vier NAND-Gliedern', fr: 'OU exclusif avec quatre portes NON-ET' },
      text: { de: 'Mit NAND-Gliedern lässt sich jede Schaltfunktion aufbauen. Vier NAND ergeben ein XOR; verfolge die Zwischenpegel N1 bis N3 für jede Eingangskombination.', fr: 'Toute fonction logique peut être réalisée avec des portes NON-ET. Quatre NON-ET forment un OU exclusif ; suis les niveaux intermédiaires pour chaque combinaison.' },
      frage: { de: 'Welchen Pegel hat D1 bei A = B = 1?', fr: 'Quel est le niveau de D1 pour A = B = 1 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NAND2', 200, 80), tl('D2', 'NAND2', 400, 0), tl('D3', 'NAND2', 400, 160), tl('D4', 'NAND2', 600, 80), led('P1', 760, 80)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D3.b'], ['D1.y', 'D2.b', 'D3.a'], ['D2.y', 'D4.a'], ['D3.y', 'D4.b'], ['D4.y', 'P1.a']],
      ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D4', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),

    // ================================================================ Schaltnetze
    // Y = (A ∧ B) ∨ C̅; A = 1, B = 1, C = 1 → A ∧ B = 1, C̅ = 0, Y = 1
    B({
      id: 'verknuepfung', th: 'netz', st: 1, sb: 'f9.wahrheitstabelle', sw: ['Schaltfunktion', 'Verknüpfung', 'Wahrheitstabelle', 'UND', 'ODER', 'NICHT'],
      titel: { de: 'Verknüpfungsschaltung Y = (A ∧ B) ∨ C̅', fr: 'Circuit combinatoire Y = (A ∧ B) ∨ C̅' },
      text: { de: 'Drei Glieder bilden die Schaltfunktion Y = (A ∧ B) ∨ C̅. Stelle die Wahrheitstabelle mit acht Zeilen auf und prüfe sie Zeile für Zeile.', fr: 'Trois portes réalisent la fonction Y = (A ∧ B) ∨ C̅. Établis la table de vérité à huit lignes et vérifie-la ligne par ligne.' },
      frage: { de: 'Warum leuchtet die LED nach dem Start, obwohl alle Schalter auf 0 stehen?', fr: 'Pourquoi la LED est-elle allumée au démarrage alors que tous les interrupteurs sont à 0 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 200), tl('D1', 'UND2', 200, 40), tl('D2', 'NICHT', 200, 200), tl('D3', 'ODER2', 400, 120), led('P1', 560, 120)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['C.y', 'D2.a'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Alarm: Y = (T ∨ F) ∧ S. S = 1, F = 1 → T ∨ F = 1, Y = 1
    B({
      id: 'alarmanlage', th: 'netz', st: 1, sb: 'f9.und', sw: ['Alarmanlage', 'Alarm', 'Schwellwert', 'Tür', 'Fenster', 'UND', 'ODER', 'scharf schalten'],
      titel: { de: 'Alarmanlage: Tür ODER Fenster UND scharf', fr: 'Alarme : porte OU fenêtre ET activée' },
      text: { de: 'Der Alarm P1 kommt, wenn die Anlage scharf ist (S) und die Tür T oder das Fenster F offen ist: Y = (T ∨ F) ∧ S. Öffne Tür und Fenster bei ausgeschalteter und bei scharfer Anlage.', fr: 'L’alarme P1 se déclenche si l’installation est activée (S) et si la porte T ou la fenêtre F est ouverte : Y = (T ∨ F) ∧ S. Ouvre la porte et la fenêtre avec l’alarme désactivée puis activée.' },
      frage: { de: 'Was ändert sich, wenn man die Klammer weglässt und Y = T ∨ F ∧ S baut?', fr: 'Que change le fait d’omettre la parenthèse et de réaliser Y = T ∨ F ∧ S ?' },
      teile: [sw('T', 0, 0), sw('F', 0, 80), sw('S', 0, 200), tl('D1', 'ODER2', 200, 40), tl('D2', 'UND2', 400, 120), led('P1', 560, 120)],
      netze: [['T.y', 'D1.a'], ['F.y', 'D1.b'], ['D1.y', 'D2.a'], ['S.y', 'D2.b'], ['D2.y', 'P1.a']], ablauf: klick(0.1, 'S', 'F'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Kreuzschaltung: Y = A ⊕ B ⊕ C; A = B = C = 1 → 1 ⊕ 1 ⊕ 1 = 1
    B({
      id: 'kreuzschaltung', th: 'netz', st: 1, sb: 'f9.xor', sw: ['Wechselschaltung', 'Kreuzschaltung', 'XOR', 'Treppenhaus', 'Flurlicht'],
      titel: { de: 'Wechsel- und Kreuzschaltung als Logik', fr: 'Va-et-vient et permutateur en logique' },
      text: { de: 'Jeder der drei Schalter A, B, C (drei Lichtschalter im Flur) schaltet die Lampe um. Logisch ist das Y = A ⊕ B ⊕ C; mit nur A und B ergibt sich die Wechselschaltung.', fr: 'Chacun des trois interrupteurs A, B, C (couloir) inverse l’état de la lampe. En logique : Y = A ⊕ B ⊕ C ; avec A et B seuls, c’est le va-et-vient.' },
      frage: { de: 'Was passiert, wenn man zwei Schalter gleichzeitig umlegt?', fr: 'Que se passe-t-il si l’on bascule deux interrupteurs en même temps ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 200), tl('D1', 'XOR2', 200, 40), tl('D2', 'XOR2', 400, 120), led('P1', 560, 120)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['D1.y', 'D2.a'], ['C.y', 'D2.b'], ['D2.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Mehrheit: Y = (A∧B) ∨ (A∧C) ∨ (B∧C); A = C = 1, B = 0 → A∧C = 1 → Y = 1
    B({
      id: 'mehrheit-2-aus-3', th: 'netz', st: 2, sb: 'f9.wahrheitstabelle', sw: ['Mehrheit', '2 aus 3', 'Abstimmung', 'Majorität', 'UND', 'ODER'],
      titel: { de: 'Mehrheitsschaltung 2 aus 3', fr: 'Circuit majoritaire 2 sur 3' },
      text: { de: 'Die LED leuchtet, sobald mindestens zwei der drei Schalter auf 1 stehen. Je ein UND-Glied prüft ein Paar, das ODER fasst die drei Paare zusammen.', fr: 'La LED s’allume dès qu’au moins deux des trois interrupteurs sont à 1. Chaque porte ET teste une paire, la porte OU réunit les trois paires.' },
      frage: { de: 'Wo setzt man eine 2-aus-3-Auswahl in Sicherheitstechnik ein?', fr: 'Où utilise-t-on une logique 2 sur 3 en technique de sécurité ?' },
      teile: [sw('A', 0, -20), sw('B', 0, 100), sw('C', 0, 260), tl('D1', 'UND2', 240, 0), tl('D2', 'UND2', 240, 120), tl('D3', 'UND2', 240, 240), tl('D4', 'ODER3', 440, 120), led('P1', 600, 120)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D3.a'], ['C.y', 'D2.b', 'D3.b'], ['D1.y', 'D4.a'], ['D2.y', 'D4.b'], ['D3.y', 'D4.c'], ['D4.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Parität: P = A ⊕ B ⊕ C ⊕ D; A = B = C = 1 → D1 = 0, D2 = 1, P = 1 (ungerade Zahl von Einsen)
    B({
      id: 'paritaet', th: 'netz', st: 2, sb: 'f9.paritaet', sw: ['Parität', 'Paritätsbit', 'XOR', 'Fehlererkennung', 'ungerade'],
      titel: { de: 'Paritätsprüfer für 4 Bit', fr: 'Contrôleur de parité 4 bits' },
      text: { de: 'Drei XOR-Glieder melden, ob eine ungerade Zahl von Schaltern auf 1 steht. Schalte die Eingänge einzeln um: Jede Änderung kehrt die LED um.', fr: 'Trois portes OU exclusif indiquent si un nombre impair d’interrupteurs est à 1. Bascule les entrées une à une : chaque changement inverse la LED.' },
      frage: { de: 'Warum erkennt die Paritätsprüfung zwei gleichzeitige Fehler nicht?', fr: 'Pourquoi le contrôle de parité ne détecte-t-il pas deux erreurs simultanées ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 160), sw('D', 0, 240), tl('D1', 'XOR2', 200, 40), tl('D2', 'XOR2', 200, 200), tl('D3', 'XOR2', 400, 120), led('P1', 560, 120)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['C.y', 'D2.a'], ['D.y', 'D2.b'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Rechts = S1 ∧ S̅2 ∧ F̅, Links = S2 ∧ S̅1 ∧ F̅. S1 ein, S2 ein, S1 aus → S1 = 0, S2 = 1, F = 0: Rechts 0, Links 1
    B({
      id: 'motorfreigabe', th: 'netz', st: 2, sb: 'f9.und', sw: ['Verriegelung', 'Motor', 'Rechtslauf', 'Linkslauf', 'Wendeschaltung', 'Störung', 'Freigabe'],
      titel: { de: 'Motorfreigabe mit Verriegelung', fr: 'Validation moteur avec verrouillage' },
      text: { de: 'S1 fordert Rechtslauf, S2 Linkslauf an; F meldet eine Störung. Jede Richtung wird nur freigegeben, wenn die Gegenrichtung nicht angefordert ist und keine Störung vorliegt (gegenseitige Verriegelung als Logik).', fr: 'S1 demande la rotation à droite, S2 à gauche ; F signale un défaut. Chaque sens n’est validé que si le sens opposé n’est pas demandé et en l’absence de défaut (verrouillage mutuel en logique).' },
      frage: { de: 'Was passiert, wenn S1 und S2 gleichzeitig eingeschaltet sind?', fr: 'Que se passe-t-il si S1 et S2 sont enclenchés en même temps ?' },
      teile: [sw('S1', 0, 0), sw('S2', 0, 160), sw('F', 0, 320), tl('D1', 'NICHT', 220, 60), tl('D2', 'NICHT', 220, 200), tl('D3', 'NICHT', 220, 320),
        tl('D4', 'UND3', 440, 40), tl('D5', 'UND3', 440, 220), led('P1', 600, 40), led('P2', 600, 220)],
      netze: [['S1.y', 'D1.a', 'D4.a'], ['S2.y', 'D2.a', 'D5.b'], ['F.y', 'D3.a'], ['D1.y', 'D5.a'], ['D2.y', 'D4.b'], ['D3.y', 'D4.c', 'D5.c'], ['D4.y', 'P1.a'], ['D5.y', 'P2.a']],
      ablauf: klick(0.1, 'S1', 'S2', 'S1'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'D1', groesse: 'pegel.y', wert: 1 }],
    }),
    // Prioritätslogik: Y1 = E1, Y2 = E2 ∧ E̅1, Y3 = E3 ∧ E̅1 ∧ E̅2. E2 = E3 = 1 → Y1 = 0, Y2 = 1, Y3 = 0
    B({
      id: 'prioritaet', th: 'netz', st: 2, sb: 'f9.prio', sw: ['Priorität', 'Vorrang', 'Verriegelung', 'Rangfolge', 'UND', 'NICHT'],
      titel: { de: 'Prioritätslogik für drei Anforderungen', fr: 'Logique de priorité pour trois demandes' },
      text: { de: 'Drei Anforderungen E1 bis E3 haben eine feste Rangfolge: E1 vor E2 vor E3. Es leuchtet immer nur die LED der wichtigsten anstehenden Anforderung.', fr: 'Trois demandes E1 à E3 ont un ordre fixe : E1 avant E2 avant E3. Seule la LED de la demande la plus importante en attente s’allume.' },
      frage: { de: 'Was passiert, wenn zusätzlich E1 eingeschaltet wird?', fr: 'Que se passe-t-il si l’on enclenche en plus E1 ?' },
      teile: [sw('E1', 0, 0), sw('E2', 0, 120), sw('E3', 0, 240), tl('D1', 'NICHT', 200, 60), tl('D2', 'NICHT', 200, 180), tl('D3', 'UND2', 420, 140), tl('D4', 'UND3', 420, 260),
        led('P1', 580, 0), led('P2', 580, 140), led('P3', 580, 260)],
      netze: [['E1.y', 'D1.a', 'P1.a'], ['E2.y', 'D2.a', 'D3.b'], ['E3.y', 'D4.c'], ['D1.y', 'D3.a', 'D4.a'], ['D2.y', 'D4.b'], ['D3.y', 'P2.a'], ['D4.y', 'P3.a']],
      ablauf: klick(0.1, 'E2', 'E3'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 0 }],
    }),
    // 2-zu-1-Multiplexer: Y = (E0 ∧ S̅) ∨ (E1 ∧ S). E1 = 1, S = 1 → D3 = 1, Y = 1
    B({
      id: 'mux-glieder', th: 'netz', st: 2, sb: 'f9.mux41', sw: ['Multiplexer', 'Datenwähler', 'Umschalter', 'Auswahl', 'UND', 'ODER'],
      titel: { de: '2-zu-1-Multiplexer aus Gliedern', fr: 'Multiplexeur 2 vers 1 avec portes' },
      text: { de: 'Der Steuereingang S wählt, welcher Dateneingang zum Ausgang durchgeschaltet wird: S = 0 → E0, S = 1 → E1. Die Gleichung lautet Y = (E0 ∧ S̅) ∨ (E1 ∧ S).', fr: 'L’entrée de commande S choisit l’entrée de données transmise à la sortie : S = 0 → E0, S = 1 → E1. L’équation est Y = (E0 ∧ S̅) ∨ (E1 ∧ S).' },
      frage: { de: 'Wie viele Steuereingänge braucht ein Multiplexer für acht Kanäle?', fr: 'Combien d’entrées de commande faut-il pour un multiplexeur à huit voies ?' },
      teile: [sw('E0', 0, 0), sw('E1', 0, 120), sw('S', 0, 260), tl('D1', 'NICHT', 220, 260), tl('D2', 'UND2', 420, 20), tl('D3', 'UND2', 420, 140), tl('D4', 'ODER2', 620, 80), led('P1', 780, 80)],
      netze: [['E0.y', 'D2.a'], ['E1.y', 'D3.a'], ['S.y', 'D1.a', 'D3.b'], ['D1.y', 'D2.b'], ['D2.y', 'D4.a'], ['D3.y', 'D4.b'], ['D4.y', 'P1.a']],
      ablauf: klick(0.1, 'E1', 'S'),
      soll: [{ name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D3', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // 4-zu-1-MUX: E2 = 1, S1 = 1, S0 = 0 → Kanal 2 → Y = E2 = 1
    B({
      id: 'mux-baustein', th: 'netz', st: 2, sb: 'f9.mux41', sw: ['Multiplexer', 'MUX', 'Datenwähler', 'Kanal', 'Auswahl'],
      titel: { de: '4-zu-1-Multiplexer als Baustein', fr: 'Multiplexeur 4 vers 1 en bloc' },
      text: { de: 'S1 und S0 bilden die Kanalnummer k = S0 + 2·S1, der Multiplexer schaltet den Eingang Dk auf Y. Lege an E0 bis E3 verschiedene Pegel und wähle die Kanäle nacheinander.', fr: 'S1 et S0 forment le numéro de voie k = S0 + 2·S1, le multiplexeur transmet l’entrée Dk sur Y. Mets des niveaux différents sur E0 à E3 et sélectionne les voies l’une après l’autre.' },
      frage: { de: 'Welcher Kanal ist bei S1 = 1, S0 = 1 gewählt?', fr: 'Quelle voie est sélectionnée pour S1 = 1, S0 = 1 ?' },
      teile: [sw('S0', 0, 20), sw('S1', 0, 60), sw('E0', 0, 100), sw('E1', 0, 140), sw('E2', 0, 180), sw('E3', 0, 220), tl('A1', 'MUX4', 260, 120), led('P1', 460, 120)],
      netze: [['S0.y', 'A1.S0'], ['S1.y', 'A1.S1'], ['E0.y', 'A1.D0'], ['E1.y', 'A1.D1'], ['E2.y', 'A1.D2'], ['E3.y', 'A1.D3'], ['A1.Y', 'P1.a']],
      ablauf: klick(0.1, 'E2', 'S1'),
      soll: [{ name: 'A1', groesse: 'pegel.Y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // 1-zu-2-Demultiplexer: Y0 = E ∧ S̅, Y1 = E ∧ S. E = 1, S = 1 → Y0 = 0, Y1 = 1
    B({
      id: 'demux-glieder', th: 'netz', st: 2, sb: 'f9.demux4', sw: ['Demultiplexer', 'Datenverteiler', 'Verteiler', 'UND', 'NICHT'],
      titel: { de: '1-zu-2-Demultiplexer aus Gliedern', fr: 'Démultiplexeur 1 vers 2 avec portes' },
      text: { de: 'Der Demultiplexer verteilt das Datensignal E auf einen von zwei Ausgängen: S = 0 → Y0, S = 1 → Y1. Er ist das Gegenstück zum Multiplexer.', fr: 'Le démultiplexeur aiguille le signal E vers l’une des deux sorties : S = 0 → Y0, S = 1 → Y1. C’est l’inverse du multiplexeur.' },
      frage: { de: 'Was zeigen beide LEDs, wenn E = 0 ist?', fr: 'Qu’affichent les deux LED si E = 0 ?' },
      teile: [sw('E', 0, 0), sw('S', 0, 160), tl('D1', 'NICHT', 200, 160), tl('D2', 'UND2', 400, 20), tl('D3', 'UND2', 400, 160), led('P1', 560, 20), led('P2', 560, 160)],
      netze: [['E.y', 'D2.a', 'D3.a'], ['S.y', 'D1.a', 'D3.b'], ['D1.y', 'D2.b'], ['D2.y', 'P1.a'], ['D3.y', 'P2.a']],
      ablauf: klick(0.1, 'E', 'S'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // 1-zu-4-DEMUX: E = 1, S1 = 1, S0 = 0 → Y2 = 1, übrige 0
    B({
      id: 'demux-baustein', th: 'netz', st: 2, sb: 'f9.demux4', sw: ['Demultiplexer', 'DEMUX', 'Datenverteiler', 'Kanal'],
      titel: { de: '1-zu-4-Demultiplexer als Baustein', fr: 'Démultiplexeur 1 vers 4 en bloc' },
      text: { de: 'Der Pegel von E erscheint an dem Ausgang, dessen Nummer S0 + 2·S1 ist. Schalte E ein und wähle mit S0 und S1 nacheinander alle vier Ausgänge.', fr: 'Le niveau de E apparaît sur la sortie dont le numéro vaut S0 + 2·S1. Mets E à 1 et sélectionne successivement les quatre sorties avec S0 et S1.' },
      frage: { de: 'Wie unterscheidet sich der Demultiplexer vom 2-zu-4-Decoder?', fr: 'En quoi le démultiplexeur diffère-t-il du décodeur 2 vers 4 ?' },
      teile: [sw('S0', 0, 20), sw('S1', 0, 60), sw('E', 0, 120), tl('A1', 'DEMUX4', 260, 80), led('P1', 460, 20), led('P2', 460, 60), led('P3', 460, 100), led('P4', 460, 140)],
      netze: [['S0.y', 'A1.S0'], ['S1.y', 'A1.S1'], ['E.y', 'A1.D'], ['A1.Y0', 'P1.a'], ['A1.Y1', 'P2.a'], ['A1.Y2', 'P3.a'], ['A1.Y3', 'P4.a']],
      ablauf: klick(0.1, 'E', 'S1'),
      soll: [{ name: 'A1', groesse: 'pegel.Y2', wert: 1 }, { name: 'A1', groesse: 'pegel.Y0', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // 1-Bit-Vergleicher: A>B = A ∧ B̅, A=B = Überstrich(A ⊕ B), A<B = A̅ ∧ B. A = 0, B = 1 → 0, 0, 1
    B({
      id: 'vergleicher-glieder', th: 'netz', st: 2, sb: 'f9.vergleicher', sw: ['Vergleicher', 'Komparator', 'größer', 'kleiner', 'gleich', 'XNOR'],
      titel: { de: '1-Bit-Vergleicher aus Gliedern', fr: 'Comparateur 1 bit avec portes' },
      text: { de: 'Drei Glieder vergleichen die Bits A und B: A > B = A ∧ B̅, A = B mit dem XNOR, A < B = A̅ ∧ B. Es leuchtet immer genau eine LED.', fr: 'Trois portes comparent les bits A et B : A > B = A ∧ B̅, A = B avec le NON-OU exclusif, A < B = A̅ ∧ B. Une seule LED est toujours allumée.' },
      frage: { de: 'Welche LED leuchtet direkt nach dem Start?', fr: 'Quelle LED est allumée juste après le démarrage ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 200), tl('D1', 'NICHT', 200, 40), tl('D2', 'NICHT', 200, 160), tl('D3', 'UND2', 420, 0), tl('D4', 'XNOR2', 420, 100), tl('D5', 'UND2', 420, 200),
        led('P1', 580, 0), led('P2', 580, 100), led('P3', 580, 200)],
      netze: [['A.y', 'D3.a', 'D4.a', 'D2.a'], ['B.y', 'D5.b', 'D4.b', 'D1.a'], ['D1.y', 'D3.b'], ['D2.y', 'D5.a'], ['D3.y', 'P1.a'], ['D4.y', 'P2.a'], ['D5.y', 'P3.a']],
      ablauf: klick(0.1, 'B'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // DNF: Y = A̅∧B∧C ∨ A∧B̅∧C ∨ A∧B∧C = C ∧ (A ∨ B). A = 1, C = 1, B = 0 → Minterm A∧B̅∧C = 1 → Y = 1; vereinfacht: A ∨ B = 1, ∧ C = 1
    B({
      id: 'dnf-vereinfacht', th: 'netz', st: 3, sb: 'f9.dnf', sw: ['DNF', 'Normalform', 'Minterm', 'Vereinfachung', 'KV-Diagramm', 'Schaltfunktion', 'Gleichung'],
      titel: { de: 'Gleichung → Schaltung: DNF und vereinfachte Form', fr: 'Équation → montage : FND et forme simplifiée' },
      text: { de: 'Oben ist Y = A̅∧B∧C ∨ A∧B̅∧C ∨ A∧B∧C direkt aus der Wahrheitstabelle aufgebaut (disjunktive Normalform), unten die vereinfachte Form Y = C ∧ (A ∨ B). Prüfe alle acht Kombinationen: Beide LEDs zeigen stets dasselbe.', fr: 'En haut, Y = A̅∧B∧C ∨ A∧B̅∧C ∨ A∧B∧C est réalisée directement à partir de la table de vérité (forme normale disjonctive), en bas la forme simplifiée Y = C ∧ (A ∨ B). Teste les huit combinaisons : les deux LED affichent toujours la même chose.' },
      frage: { de: 'Wie viele Glieder spart die vereinfachte Form?', fr: 'Combien de portes la forme simplifiée économise-t-elle ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 120), sw('C', 0, 240), tl('D1', 'NICHT', 200, 60), tl('D2', 'NICHT', 200, 180), tl('D3', 'UND3', 420, 40), tl('D4', 'UND3', 420, 160), tl('D5', 'UND3', 420, 280),
        tl('D6', 'ODER3', 620, 160), led('P1', 780, 160), tl('D7', 'ODER2', 420, 420), tl('D8', 'UND2', 620, 440), led('P2', 780, 440)],
      netze: [['A.y', 'D1.a', 'D4.a', 'D5.a', 'D7.a'], ['B.y', 'D2.a', 'D3.b', 'D5.b', 'D7.b'], ['C.y', 'D3.c', 'D4.c', 'D5.c', 'D8.b'], ['D1.y', 'D3.a'], ['D2.y', 'D4.b'],
        ['D3.y', 'D6.a'], ['D4.y', 'D6.b'], ['D5.y', 'D6.c'], ['D6.y', 'P1.a'], ['D7.y', 'D8.a'], ['D8.y', 'P2.a']],
      ablauf: klick(0.1, 'A', 'C'),
      soll: [{ name: 'D4', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'D3', groesse: 'pegel.y', wert: 0 }],
    }),
    // A = 0101 = 5, B = 0100 = 4 → A > B
    B({
      id: 'vergleicher-4bit', th: 'netz', st: 3, sb: 'f9.vergl4', sw: ['Vergleicher', 'Komparator', '4 Bit', 'größer', 'kleiner', 'gleich', 'Dualzahl'],
      titel: { de: '4-Bit-Vergleicher', fr: 'Comparateur 4 bits' },
      text: { de: 'Mit A0 … A3 und B0 … B3 stellst du zwei Dualzahlen von 0 bis 15 ein, der Vergleicher meldet A > B, A = B oder A < B. Entscheidend ist das höchstwertige Bit, in dem sich A und B unterscheiden.', fr: 'Avec A0 … A3 et B0 … B3, tu règles deux nombres binaires de 0 à 15 ; le comparateur indique A > B, A = B ou A < B. C’est le bit de poids le plus fort où A et B diffèrent qui décide.' },
      frage: { de: 'Welche LED leuchtet bei A = 1000 und B = 0111?', fr: 'Quelle LED s’allume pour A = 1000 et B = 0111 ?' },
      teile: [sw('A0', 0, 20), sw('A1', 0, 60), sw('A2', 0, 100), sw('A3', 0, 140), sw('B0', 0, 180), sw('B1', 0, 220), sw('B2', 0, 260), sw('B3', 0, 300),
        tl('D1', 'Vergl4', 260, 160), led('P1', 460, 120), led('P2', 460, 160), led('P3', 460, 200)],
      netze: [['A0.y', 'D1.A0'], ['A1.y', 'D1.A1'], ['A2.y', 'D1.A2'], ['A3.y', 'D1.A3'], ['B0.y', 'D1.B0'], ['B1.y', 'D1.B1'], ['B2.y', 'D1.B2'], ['B3.y', 'D1.B3'],
        ['D1.GR', 'P1.a'], ['D1.GL', 'P2.a'], ['D1.KL', 'P3.a']],
      ablauf: klick(0.1, 'A0', 'A2', 'B2'),
      soll: [{ name: 'D1', groesse: 'pegel.GR', wert: 1 }, { name: 'D1', groesse: 'pegel.GL', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),

    // ================================================================ Rechenschaltungen
    // Halbaddierer: A = B = 1 → Σ = A ⊕ B = 0, CO = A ∧ B = 1
    B({
      id: 'halbaddierer', th: 'rechen', st: 1, sb: 'f9.ha', sw: ['Halbaddierer', 'Addierer', 'Addition', 'Übertrag', 'Summe', 'Dualzahl'],
      titel: { de: 'Halbaddierer', fr: 'Demi-additionneur' },
      text: { de: 'Der Halbaddierer addiert zwei Bits: Σ = A ⊕ B, Übertrag CO = A ∧ B. Prüfe 1 + 1 = 10 (dual).', fr: 'Le demi-additionneur additionne deux bits : Σ = A ⊕ B, retenue CO = A ∧ B. Vérifie 1 + 1 = 10 (binaire).' },
      frage: { de: 'Warum genügt ein Halbaddierer nicht für mehrstellige Zahlen?', fr: 'Pourquoi un demi-additionneur ne suffit-il pas pour des nombres à plusieurs chiffres ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), tl('A1', 'HA', 220, 40), led('P1', 400, 20), led('P2', 400, 100)],
      netze: [['A.y', 'A1.A'], ['B.y', 'A1.B'], ['A1.S', 'P1.a'], ['A1.C', 'P2.a']],
      ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'A1', groesse: 'pegel.S', wert: 0 }, { name: 'A1', groesse: 'pegel.C', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // Halbaddierer aus XOR und UND: A = B = 1 → Σ = 0, CO = 1
    B({
      id: 'halbaddierer-glieder', th: 'rechen', st: 1, sb: 'f9.ha', sw: ['Halbaddierer', 'XOR', 'UND', 'Übertrag', 'Addition'],
      titel: { de: 'Halbaddierer aus XOR und UND', fr: 'Demi-additionneur avec OU exclusif et ET' },
      text: { de: 'Ein XOR-Glied bildet die Summe, ein UND-Glied den Übertrag. Vergleiche die Wahrheitstabelle mit der Addition 0 + 0, 0 + 1, 1 + 0 und 1 + 1.', fr: 'Une porte OU exclusif forme la somme, une porte ET la retenue. Compare la table de vérité avec les additions 0 + 0, 0 + 1, 1 + 0 et 1 + 1.' },
      frage: { de: 'Welches Glied bräuchte man, wenn man nur wissen will, ob A + B ≥ 1 ist?', fr: 'Quelle porte faudrait-il si l’on voulait seulement savoir si A + B ≥ 1 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 120), tl('D1', 'XOR2', 220, 40), tl('D2', 'UND2', 220, 160), led('P1', 380, 40), led('P2', 380, 160)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D2.b'], ['D1.y', 'P1.a'], ['D2.y', 'P2.a']], ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }],
    }),
    // Volladdierer aus zwei HA und ODER: A = B = C = 1 → 1 + 1 + 1 = 11₂: Σ = 1, CO = 1
    B({
      id: 'volladdierer', th: 'rechen', st: 2, sb: 'f9.va', sw: ['Volladdierer', 'Halbaddierer', 'Übertrag', 'Addition', 'Carry'],
      titel: { de: 'Volladdierer aus zwei Halbaddierern', fr: 'Additionneur complet avec deux demi-additionneurs' },
      text: { de: 'Zwei Halbaddierer und ein ODER-Glied addieren drei Bits A, B und den Übertrag C. Vergleiche mit dem Volladdierer-Baustein darunter, der dieselben Eingänge hat.', fr: 'Deux demi-additionneurs et une porte OU additionnent trois bits A, B et la retenue C. Compare avec le bloc additionneur complet en dessous, qui a les mêmes entrées.' },
      frage: { de: 'Welche Ausgänge ergeben sich für A = 1, B = 0, C = 1?', fr: 'Quelles sorties obtient-on pour A = 1, B = 0, C = 1 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 200), tl('A1', 'HA', 220, 40), tl('A2', 'HA', 440, 120), tl('D1', 'ODER2', 640, 160), tl('A3', 'VA', 440, 320),
        led('P1', 820, 100), led('P2', 820, 160), led('P3', 820, 300), led('P4', 820, 360)],
      netze: [['A.y', 'A1.A', 'A3.A'], ['B.y', 'A1.B', 'A3.B'], ['C.y', 'A2.B', 'A3.CI'], ['A1.S', 'A2.A'], ['A1.C', 'D1.a'], ['A2.C', 'D1.b'],
        ['A2.S', 'P1.a'], ['D1.y', 'P2.a'], ['A3.S', 'P3.a'], ['A3.CO', 'P4.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'A3', groesse: 'pegel.S', wert: 1 }, { name: 'A3', groesse: 'pegel.CO', wert: 1 }],
    }),
    // Volladdierer aus Gliedern: A = 1, B = 0, C = 1 → D1 = A ⊕ B = 1, Σ = 1 ⊕ 1 = 0; D3 = A ∧ B = 0, D4 = D1 ∧ C = 1, CO = 1
    B({
      id: 'volladdierer-glieder', th: 'rechen', st: 2, sb: 'f9.va', sw: ['Volladdierer', 'XOR', 'UND', 'ODER', 'Übertrag', 'Addition'],
      titel: { de: 'Volladdierer aus Gliedern', fr: 'Additionneur complet avec portes' },
      text: { de: 'Zwei XOR bilden die Summe Σ = A ⊕ B ⊕ C, zwei UND und ein ODER den Übertrag CO = (A ∧ B) ∨ (C ∧ (A ⊕ B)). Prüfe alle acht Zeilen gegen die Addition A + B + C.', fr: 'Deux OU exclusif forment la somme Σ = A ⊕ B ⊕ C, deux ET et un OU la retenue CO = (A ∧ B) ∨ (C ∧ (A ⊕ B)). Vérifie les huit lignes avec l’addition A + B + C.' },
      frage: { de: 'Warum darf man das ODER-Glied hier auch durch ein XOR ersetzen?', fr: 'Pourquoi peut-on ici remplacer la porte OU par un OU exclusif ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 260), tl('D1', 'XOR2', 200, 40), tl('D3', 'UND2', 200, 160), tl('D2', 'XOR2', 420, 80), tl('D4', 'UND2', 420, 240),
        tl('D5', 'ODER2', 620, 200), led('P1', 780, 80), led('P2', 780, 200)],
      netze: [['A.y', 'D1.a', 'D3.a'], ['B.y', 'D1.b', 'D3.b'], ['C.y', 'D2.b', 'D4.b'], ['D1.y', 'D2.a', 'D4.a'], ['D3.y', 'D5.a'], ['D4.y', 'D5.b'], ['D2.y', 'P1.a'], ['D5.y', 'P2.a']],
      ablauf: klick(0.1, 'A', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D5', groesse: 'pegel.y', wert: 1 }],
    }),
    // 2-Bit-Addierer: A = 11₂ = 3, B = 01₂ = 1 → 3 + 1 = 4 = 100₂: Σ0 = 0, Σ1 = 0, CO = 1
    B({
      id: 'addierer-2bit', th: 'rechen', st: 2, sb: 'f9.va', sw: ['Addierer', '2 Bit', 'Übertragskette', 'Ripple-Carry', 'Halbaddierer', 'Volladdierer'],
      titel: { de: '2-Bit-Addierer mit Übertragskette', fr: 'Additionneur 2 bits avec propagation de retenue' },
      text: { de: 'Ein Halbaddierer addiert die Einerstelle, ein Volladdierer die Zweierstelle samt Übertrag. Stelle A = 3 und B = 1 ein und verfolge den Übertrag bis CO.', fr: 'Un demi-additionneur additionne le bit de poids 1, un additionneur complet le bit de poids 2 avec la retenue. Règle A = 3 et B = 1 et suis la retenue jusqu’à CO.' },
      frage: { de: 'Was ist die größte Summe, die dieser Addierer ausgeben kann?', fr: 'Quelle est la plus grande somme que cet additionneur peut fournir ?' },
      teile: [sw('A0', 0, 20), sw('B0', 0, 60), sw('A1', 0, 180), sw('B1', 0, 240), tl('D1', 'HA', 260, 40), tl('D2', 'VA', 500, 200), led('P1', 700, 20), led('P2', 700, 180), led('P3', 700, 260)],
      netze: [['A0.y', 'D1.A'], ['B0.y', 'D1.B'], ['A1.y', 'D2.A'], ['B1.y', 'D2.B'], ['D1.C', 'D2.CI'], ['D1.S', 'P1.a'], ['D2.S', 'P2.a'], ['D2.CO', 'P3.a']],
      ablauf: klick(0.1, 'A0', 'A1', 'B0'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Inkrementierer aus vier HA mit B0 = 1: A = 0111 = 7 → 7 + 1 = 8 = 1000₂; alle Überträge bis Stelle 2 sind 1
    B({
      id: 'inkrementierer', th: 'rechen', st: 2, sb: 'f9.ha', sw: ['Inkrementierer', 'plus eins', 'Halbaddierer', 'Übertragskette', 'Zähler'],
      titel: { de: 'Inkrementierer: A + 1 aus Halbaddierern', fr: 'Incrémenteur : A + 1 avec demi-additionneurs' },
      text: { de: 'Vier Halbaddierer in Kette addieren 1 zur Zahl A. Der Übertrag läuft so weit durch, wie in A Einsen von rechts her stehen; die Hex-Anzeige zeigt A + 1.', fr: 'Quatre demi-additionneurs en chaîne ajoutent 1 au nombre A. La retenue se propage tant que A contient des 1 à partir de la droite ; l’afficheur hexadécimal montre A + 1.' },
      frage: { de: 'Was zeigt die Anzeige bei A = 1111, und was meldet P2?', fr: 'Qu’affiche l’afficheur pour A = 1111 et que signale P2 ?' },
      teile: [sw('A0', 0, 20), tl('G1', 'Pegel', 0, 60, { w: 1 }), sw('A1', 0, 140), sw('A2', 0, 260), sw('A3', 0, 380),
        tl('D1', 'HA', 260, 40), tl('D2', 'HA', 460, 160), tl('D3', 'HA', 660, 280), tl('D4', 'HA', 860, 400), tl('P1', 'Hex', 1100, 200), led('P2', 1100, 400)],
      netze: [['A0.y', 'D1.A'], ['G1.y', 'D1.B'], ['A1.y', 'D2.A'], ['A2.y', 'D3.A'], ['A3.y', 'D4.A'], ['D1.C', 'D2.B'], ['D2.C', 'D3.B'], ['D3.C', 'D4.B'],
        ['D1.S', 'P1.A'], ['D2.S', 'P1.B'], ['D3.S', 'P1.C'], ['D4.S', 'P1.D'], ['D4.C', 'P2.a']],
      ablauf: klick(0.1, 'A0', 'A1', 'A2'),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 8 }, { name: 'D3', groesse: 'pegel.C', wert: 1 }, { name: 'D4', groesse: 'pegel.S', wert: 1 }],
    }),
    // 4-Bit-Addierer: A = 0111 = 7, B = 0101 = 5 → 12 = 1100₂ (Hex C), CO = 0
    B({
      id: 'addierer-4bit', th: 'rechen', st: 3, sb: 'f9.add4', sw: ['Addierer', '4 Bit', 'Rechenwerk', 'Übertrag', 'Hex', 'Dualzahl'],
      titel: { de: '4-Bit-Addierer mit Hex-Anzeige', fr: 'Additionneur 4 bits avec afficheur hexadécimal' },
      text: { de: 'Der Baustein enthält vier Volladdierer mit Übertragskette. Stelle mit A0 … A3 und B0 … B3 zwei Zahlen von 0 bis 15 ein; die Anzeige zeigt die Summe, P2 den Übertrag über 15 hinaus.', fr: 'Le bloc contient quatre additionneurs complets en chaîne. Règle deux nombres de 0 à 15 avec A0 … A3 et B0 … B3 ; l’afficheur montre la somme, P2 la retenue au-delà de 15.' },
      frage: { de: 'Was zeigen Anzeige und P2 bei 9 + 8?', fr: 'Qu’affichent l’afficheur et P2 pour 9 + 8 ?' },
      teile: [sw('A0', 0, 20), sw('A1', 0, 60), sw('A2', 0, 100), sw('A3', 0, 140), sw('B0', 0, 180), sw('B1', 0, 220), sw('B2', 0, 260), sw('B3', 0, 300), tl('G1', 'Pegel', 0, 340, { w: 0 }),
        tl('D1', 'ADD4', 260, 180), tl('P1', 'Hex', 540, 180), led('P2', 540, 320)],
      netze: [['A0.y', 'D1.A0'], ['A1.y', 'D1.A1'], ['A2.y', 'D1.A2'], ['A3.y', 'D1.A3'], ['B0.y', 'D1.B0'], ['B1.y', 'D1.B1'], ['B2.y', 'D1.B2'], ['B3.y', 'D1.B3'], ['G1.y', 'D1.CI'],
        ['D1.S0', 'P1.A'], ['D1.S1', 'P1.B'], ['D1.S2', 'P1.C'], ['D1.S3', 'P1.D'], ['D1.CO', 'P2.a']],
      ablauf: klick(0.1, 'A0', 'A1', 'A2', 'B0', 'B2'),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 12 }, { name: 'D1', groesse: 'pegel.S0', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 0 }],
    }),
    // Subtrahierer: M = 1 → B wird über XOR negiert, CI = 1: A − B = A + B̅ + 1.
    // A = 0110 = 6, B = 0010 = 2: B̅ = 1101 = 13; 6 + 13 + 1 = 20 = 1 0100₂ → Σ = 4, CO = 1 (kein Borgen)
    B({
      id: 'addierer-subtrahierer', th: 'rechen', st: 3, sb: 'f9.zweierkomplement', sw: ['Subtrahierer', 'Zweierkomplement', 'Subtraktion', 'Addierer', 'XOR', 'minus'],
      titel: { de: 'Addierer/Subtrahierer mit Zweierkomplement', fr: 'Additionneur/soustracteur par complément à deux' },
      text: { de: 'Mit M = 0 addiert die Schaltung A + B. Mit M = 1 kehren die XOR-Glieder alle Bits von B um und CI wird 1: Das ergibt A + B̅ + 1 = A − B.', fr: 'Avec M = 0, le montage additionne A + B. Avec M = 1, les portes OU exclusif inversent tous les bits de B et CI passe à 1 : on obtient A + B̅ + 1 = A − B.' },
      frage: { de: 'Was zeigt die Anzeige bei 2 − 6, und wie liest man das Ergebnis?', fr: 'Qu’affiche l’afficheur pour 2 − 6 et comment lire le résultat ?' },
      teile: [sw('A0', 0, 20), sw('A1', 0, 60), sw('A2', 0, 100), sw('A3', 0, 140), sw('B0', 0, 180), sw('B1', 0, 260), sw('B2', 0, 340), sw('B3', 0, 420), sw('M', 0, 520),
        tl('D2', 'XOR2', 240, 200), tl('D3', 'XOR2', 240, 280), tl('D4', 'XOR2', 240, 360), tl('D5', 'XOR2', 240, 440),
        tl('D1', 'ADD4', 520, 180), tl('P1', 'Hex', 780, 180), led('P2', 780, 320)],
      netze: [['A0.y', 'D1.A0'], ['A1.y', 'D1.A1'], ['A2.y', 'D1.A2'], ['A3.y', 'D1.A3'], ['B0.y', 'D2.a'], ['B1.y', 'D3.a'], ['B2.y', 'D4.a'], ['B3.y', 'D5.a'],
        ['M.y', 'D2.b', 'D3.b', 'D4.b', 'D5.b', 'D1.CI'], ['D2.y', 'D1.B0'], ['D3.y', 'D1.B1'], ['D4.y', 'D1.B2'], ['D5.y', 'D1.B3'],
        ['D1.S0', 'P1.A'], ['D1.S1', 'P1.B'], ['D1.S2', 'P1.C'], ['D1.S3', 'P1.D'], ['D1.CO', 'P2.a']],
      ablauf: klick(0.1, 'A1', 'A2', 'B1', 'M'),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 4 }, { name: 'D1', groesse: 'pegel.CO', wert: 1 }, { name: 'D3', groesse: 'pegel.y', wert: 0 }],
    }),

    // ================================================================ Codierer und Decoder
    // 2-zu-4-Decoder aus Gliedern: Y0 = A̅0∧A̅1, Y1 = A0∧A̅1, Y2 = A̅0∧A1, Y3 = A0∧A1. A1 = 1, A0 = 0 → Y2 = 1
    B({
      id: 'decoder-glieder', th: 'code', st: 2, sb: 'f9.dec24', sw: ['Decoder', '2 zu 4', 'Adressdecoder', 'UND', 'NICHT', '1 aus 4'],
      titel: { de: '2-zu-4-Decoder aus Gliedern', fr: 'Décodeur 2 vers 4 avec portes' },
      text: { de: 'Jedes UND-Glied erkennt genau eine Kombination von A1 und A0, die NICHT-Glieder liefern die negierten Eingänge. So leuchtet immer genau eine der vier LEDs.', fr: 'Chaque porte ET reconnaît exactement une combinaison de A1 et A0, les portes NON fournissent les entrées inversées. Ainsi une seule des quatre LED est allumée.' },
      frage: { de: 'Wie viele UND-Glieder braucht ein 3-zu-8-Decoder?', fr: 'Combien de portes ET faut-il pour un décodeur 3 vers 8 ?' },
      teile: [sw('A0', 0, 0), sw('A1', 0, 120), tl('D1', 'NICHT', 200, 40), tl('D2', 'NICHT', 200, 160), tl('D3', 'UND2', 420, 0), tl('D4', 'UND2', 420, 100), tl('D5', 'UND2', 420, 200), tl('D6', 'UND2', 420, 300),
        led('P1', 580, 0), led('P2', 580, 100), led('P3', 580, 200), led('P4', 580, 300)],
      netze: [['A0.y', 'D1.a', 'D4.a', 'D6.a'], ['A1.y', 'D2.a', 'D5.b', 'D6.b'], ['D1.y', 'D3.a', 'D5.a'], ['D2.y', 'D3.b', 'D4.b'],
        ['D3.y', 'P1.a'], ['D4.y', 'P2.a'], ['D5.y', 'P3.a'], ['D6.y', 'P4.a']],
      ablauf: klick(0.1, 'A1'),
      soll: [{ name: 'D5', groesse: 'pegel.y', wert: 1 }, { name: 'D3', groesse: 'pegel.y', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // 1-Bit-Vergleicher und 2-zu-4-Decoder: A = 1, B = 0 → A>B = 1, A=B = 0; Decoder n = A + 2·B = 1 → Y1 = 1
    B({
      id: 'vergleicher-decoder', th: 'code', st: 1, sb: 'f9.dec24', sw: ['Decoder', 'Vergleicher', 'Komparator', '2 zu 4'],
      titel: { de: 'Vergleicher und Decoder', fr: 'Comparateur et décodeur' },
      text: { de: 'Der Vergleicher meldet A > B, A = B oder A < B; der Decoder setzt genau den Ausgang auf 1, dessen Nummer A + 2·B ist. Probiere alle vier Kombinationen.', fr: 'Le comparateur indique A > B, A = B ou A < B ; le décodeur met à 1 la sortie dont le numéro vaut A + 2·B. Essaie les quatre combinaisons.' },
      frage: { de: 'Wie viele Ausgänge hat ein Decoder mit drei Eingängen?', fr: 'Combien de sorties a un décodeur à trois entrées ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), tl('A1', 'Vergleicher', 240, 40), tl('A2', 'Dec24', 240, 280),
        led('P1', 440, 0), led('P2', 440, 40), led('P3', 440, 80), led('P4', 440, 220), led('P5', 440, 260), led('P6', 440, 300), led('P7', 440, 340)],
      netze: [['A.y', 'A1.A', 'A2.A0'], ['B.y', 'A1.B', 'A2.A1'], ['A1.GR', 'P1.a'], ['A1.GL', 'P2.a'], ['A1.KL', 'P3.a'],
        ['A2.Y0', 'P4.a'], ['A2.Y1', 'P5.a'], ['A2.Y2', 'P6.a'], ['A2.Y3', 'P7.a']],
      ablauf: klick(0.1, 'A'),
      soll: [{ name: 'A1', groesse: 'pegel.GR', wert: 1 }, { name: 'A1', groesse: 'pegel.GL', wert: 0 }, { name: 'P5', groesse: 'z.an', wert: 1 }],
    }),
    // Balkenanzeige (Thermometercode): L1 = A0 ∨ A1 (n ≥ 1), L2 = A1 (n ≥ 2), L3 = A0 ∧ A1 (n = 3). n = 2 → 1, 1, 0
    B({
      id: 'balkenanzeige', th: 'code', st: 1, sb: 'f9.dec24', sw: ['Balkenanzeige', 'Füllstand', 'Thermometercode', 'Pegelanzeige', 'Codewandler'],
      titel: { de: 'Füllstandsanzeige als Balken', fr: 'Indicateur de niveau à barre' },
      text: { de: 'Eine 2-Bit-Zahl n (0 … 3) wird als Leuchtbalken angezeigt: Bei n = 2 leuchten die beiden unteren LEDs. Die Umsetzung braucht nur ein ODER- und ein UND-Glied.', fr: 'Un nombre de 2 bits n (0 … 3) est affiché sous forme de barre lumineuse : pour n = 2, les deux LED du bas sont allumées. La conversion ne demande qu’une porte OU et une porte ET.' },
      frage: { de: 'Wie viele LEDs bräuchte eine Balkenanzeige für eine 3-Bit-Zahl?', fr: 'Combien de LED faudrait-il pour une barre affichant un nombre de 3 bits ?' },
      teile: [sw('A0', 0, 0), sw('A1', 0, 120), tl('D1', 'UND2', 220, -60), tl('D2', 'ODER2', 220, 180), led('P3', 400, -60), led('P2', 400, 60), led('P1', 400, 180)],
      netze: [['A0.y', 'D1.a', 'D2.a'], ['A1.y', 'D1.b', 'D2.b', 'P2.a'], ['D1.y', 'P3.a'], ['D2.y', 'P1.a']],
      ablauf: klick(0.1, 'A1'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 0 }],
    }),
    // BCD-7-Segment und Hex: A = B = C = 1 → 7 (beide); dazu D = 1 → 15: BCD dunkel (−1), Hex F
    B({
      id: 'bcd-7segment', th: 'code', st: 1, sb: 'f9.bcd7', sw: ['7-Segment', 'Siebensegment', 'BCD', 'Decoder', 'Ziffer', 'Pseudotetrade', 'Hex'],
      titel: { de: 'BCD-zu-7-Segment-Decoder mit Schaltern', fr: 'Décodeur DCB 7 segments avec interrupteurs' },
      text: { de: 'Die Schalter A (1), B (2), C (4) und D (8) stellen eine Dualzahl ein, die oben als BCD-Ziffer und unten als Hex-Ziffer erscheint. Ab 10 bleibt die BCD-Anzeige dunkel, die Hex-Anzeige zeigt A bis F.', fr: 'Les interrupteurs A (1), B (2), C (4) et D (8) règlent un nombre binaire, affiché en haut comme chiffre DCB et en bas comme chiffre hexadécimal. À partir de 10, l’afficheur DCB reste éteint, l’afficheur hexadécimal montre A à F.' },
      frage: { de: 'Welche Segmente leuchten bei der Ziffer 4?', fr: 'Quels segments sont allumés pour le chiffre 4 ?' },
      teile: [sw('A', 0, 20), sw('B', 0, 60), sw('C', 0, 100), sw('D', 0, 140), tl('P1', 'BCD7', 280, 80), tl('P2', 'Hex', 280, 300)],
      netze: [['A.y', 'P1.A', 'P2.A'], ['B.y', 'P1.B', 'P2.B'], ['C.y', 'P1.C', 'P2.C'], ['D.y', 'P1.D', 'P2.D']],
      ablauf: klick(0.1, 'A', 'B', 'C', 'D'),
      soll: [{ name: 'P1', groesse: 'z.n', wert: -1 }, { name: 'P2', groesse: 'z.n', wert: 15 }],
    }),
    // 3-zu-8-Decoder: A0 = 1, A2 = 1 → n = 1 + 4 = 5 → Y5 = 1
    B({
      id: 'decoder-3-8', th: 'code', st: 2, sb: 'f9.dec38', sw: ['Decoder', '3 zu 8', 'Adressdecoder', '1 aus 8', 'Dualzahl'],
      titel: { de: '3-zu-8-Decoder', fr: 'Décodeur 3 vers 8' },
      text: { de: 'Die drei Schalter bilden die Dualzahl n = A0 + 2·A1 + 4·A2, der Decoder setzt den Ausgang Yn auf 1. Schalte alle acht Kombinationen durch und beobachte, wie der Lichtpunkt wandert.', fr: 'Les trois interrupteurs forment le nombre binaire n = A0 + 2·A1 + 4·A2 ; le décodeur met la sortie Yn à 1. Parcours les huit combinaisons et observe le point lumineux.' },
      frage: { de: 'Welche LED leuchtet bei A2 = 1, A1 = 1, A0 = 0?', fr: 'Quelle LED est allumée pour A2 = 1, A1 = 1, A0 = 0 ?' },
      teile: [sw('A0', 0, 100), sw('A1', 0, 140), sw('A2', 0, 180), tl('D1', 'Dec38', 260, 140),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => led('P' + (k + 1), 460, 40 * k))],
      netze: [['A0.y', 'D1.A0'], ['A1.y', 'D1.A1'], ['A2.y', 'D1.A2'], ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ['D1.Y' + k, 'P' + (k + 1) + '.a'])],
      ablauf: klick(0.1, 'A0', 'A2'),
      soll: [{ name: 'D1', groesse: 'pegel.Y5', wert: 1 }, { name: 'P6', groesse: 'z.an', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),
    // Prioritätscodierer: E1 = E2 = 1 → höchster Eingang 2 = 10₂: A1 = 1, A0 = 0, V = 1
    B({
      id: 'prioritaetscodierer', th: 'code', st: 2, sb: 'f9.prio', sw: ['Prioritätscodierer', 'Codierer', 'Encoder', 'Priorität', 'Vorrang'],
      titel: { de: 'Prioritätscodierer', fr: 'Encodeur de priorité' },
      text: { de: 'Der Codierer gibt die Nummer des höchsten eingeschalteten Eingangs als Dualzahl A1 A0 aus, V zeigt an, dass überhaupt ein Eingang aktiv ist. Schalte mehrere Eingänge gleichzeitig ein.', fr: 'L’encodeur fournit le numéro de l’entrée active la plus haute sous forme binaire A1 A0 ; V indique qu’au moins une entrée est active. Enclenche plusieurs entrées à la fois.' },
      frage: { de: 'Warum braucht man den Ausgang V?', fr: 'Pourquoi a-t-on besoin de la sortie V ?' },
      teile: [sw('E0', 0, 20), sw('E1', 0, 60), sw('E2', 0, 100), sw('E3', 0, 140), tl('D1', 'Prio', 260, 80), led('P1', 460, 40), led('P2', 460, 80), led('P3', 460, 120)],
      netze: [['E0.y', 'D1.E0'], ['E1.y', 'D1.E1'], ['E2.y', 'D1.E2'], ['E3.y', 'D1.E3'], ['D1.A0', 'P1.a'], ['D1.A1', 'P2.a'], ['D1.V', 'P3.a']],
      ablauf: klick(0.1, 'E1', 'E2'),
      soll: [{ name: 'D1', groesse: 'pegel.A1', wert: 1 }, { name: 'D1', groesse: 'pegel.A0', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Dual → Gray: G2 = B2, G1 = B2 ⊕ B1, G0 = B1 ⊕ B0. B = 101 → G = 1, 1, 1
    B({
      id: 'dual-gray', th: 'code', st: 2, sb: 'f9.gray', sw: ['Gray-Code', 'Codewandler', 'Dualcode', 'XOR', 'Drehgeber'],
      titel: { de: 'Codewandler Dual → Gray', fr: 'Transcodeur binaire → Gray' },
      text: { de: 'Je ein XOR vergleicht zwei benachbarte Dualstellen: G1 = B2 ⊕ B1, G0 = B1 ⊕ B0, das höchste Bit bleibt. Zähle mit den Schaltern von 0 bis 7: Im Gray-Code ändert sich jedes Mal nur eine LED.', fr: 'Chaque OU exclusif compare deux bits binaires voisins : G1 = B2 ⊕ B1, G0 = B1 ⊕ B0, le bit de poids fort reste. Compte de 0 à 7 avec les interrupteurs : en code Gray, une seule LED change à chaque pas.' },
      frage: { de: 'Warum verwendet man den Gray-Code bei Drehgebern?', fr: 'Pourquoi utilise-t-on le code Gray pour les codeurs rotatifs ?' },
      teile: [sw('B2', 0, 0), sw('B1', 0, 120), sw('B0', 0, 240), tl('D1', 'XOR2', 220, 60), tl('D2', 'XOR2', 220, 180), led('P3', 400, -40), led('P2', 400, 60), led('P1', 400, 180)],
      netze: [['B2.y', 'D1.a', 'P3.a'], ['B1.y', 'D1.b', 'D2.a'], ['B0.y', 'D2.b'], ['D1.y', 'P2.a'], ['D2.y', 'P1.a']],
      ablauf: klick(0.1, 'B2', 'B0'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Gray → Dual: B2 = G2, B1 = G2 ⊕ G1, B0 = B1 ⊕ G0. G = 111 → B1 = 0, B0 = 1 → B = 101 = 5
    B({
      id: 'gray-dual', th: 'code', st: 2, sb: 'f9.gray', sw: ['Gray-Code', 'Codewandler', 'Dualcode', 'XOR', 'Rückwandlung'],
      titel: { de: 'Codewandler Gray → Dual', fr: 'Transcodeur Gray → binaire' },
      text: { de: 'Für die Rückwandlung laufen die XOR-Glieder in Kette: Jede Dualstelle ist die nächsthöhere Dualstelle XOR die Gray-Stelle. Gib den Gray-Code 111 ein und lies die Dualzahl ab.', fr: 'Pour la conversion inverse, les portes OU exclusif sont en chaîne : chaque bit binaire vaut le bit binaire supérieur OU exclusif le bit Gray. Entre le code Gray 111 et lis le nombre binaire.' },
      frage: { de: 'Warum ist die Rückwandlung langsamer als die Hinwandlung?', fr: 'Pourquoi la conversion inverse est-elle plus lente que la conversion directe ?' },
      teile: [sw('G2', 0, 0), sw('G1', 0, 120), sw('G0', 0, 240), tl('D1', 'XOR2', 220, 60), tl('D2', 'XOR2', 420, 180), led('P3', 580, -40), led('P2', 580, 60), led('P1', 580, 180)],
      netze: [['G2.y', 'D1.a', 'P3.a'], ['G1.y', 'D1.b'], ['G0.y', 'D2.b'], ['D1.y', 'D2.a', 'P2.a'], ['D2.y', 'P1.a']],
      ablauf: klick(0.1, 'G2', 'G1', 'G0'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Würfel-Decoder: 4 Takte → c = 4 (100₂) → p = 5 Augen: a = Q̅0 = 1, b = 1, c = Q2 = 1, d = Q2 ∧ Q0 = 0 → 1 + 2 + 2 = 5
    B({
      id: 'wuerfel-decoder', th: 'code', st: 3, sb: 'f9.wuerfel', sw: ['Würfel', 'Würfeldecoder', 'Würfelanzeige', 'Decoder', 'Modulo 6', 'Zähler'],
      titel: { de: 'Würfel-Decoder: Zähler → Würfelaugen', fr: 'Décodeur de dé : compteur → points du dé' },
      text: { de: 'Der Zähler läuft von 0 bis 5 (Modulo 6), die Glieder setzen den Stand in vier Leuchtgruppen um: Mitte, zwei Diagonalen und das mittlere Paar. Tippe T und prüfe, dass die Würfelaugen 1 bis 6 erscheinen.', fr: 'Le compteur va de 0 à 5 (modulo 6), les portes convertissent l’état en quatre groupes de points : centre, deux diagonales et paire du milieu. Appuie sur T et vérifie que les faces 1 à 6 apparaissent.' },
      frage: { de: 'Warum leuchtet der Mittelpunkt genau bei Q0 = 0?', fr: 'Pourquoi le point central est-il allumé exactement pour Q0 = 0 ?' },
      teile: [ts('T', 200, 60), ...wuerfelTeile], netze: [['T.y', 'A1.C'], ...wuerfelNetze],
      ablauf: takte('T', 4),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 4 }, { name: 'P1', groesse: 'z.augen', wert: 5 }, { name: 'D6', groesse: 'pegel.y', wert: 0 }],
    }),

    // ================================================================ Flipflops
    // Q = Überstrich(R ∨ Q̅), Q̅ = Überstrich(S ∨ Q). R tippen → Q = 0; S tippen → Q = 1, Q̅ = 0 (bleibt nach dem Loslassen)
    B({
      id: 'rs-nor', th: 'ff', st: 1, sb: 'f9.rs', sw: ['RS-Flipflop', 'NOR', 'Speicher', 'Setzen', 'Rücksetzen', 'Latch', 'Selbsthaltung'],
      titel: { de: 'RS-Flipflop aus zwei NOR-Gliedern', fr: 'Bascule RS avec deux portes NON-OU' },
      text: { de: 'Zwei rückgekoppelte NOR-Glieder speichern ein Bit. Tippe S (Setzen) und R (Rücksetzen) und beobachte, dass Q nach dem Loslassen erhalten bleibt. Drückst du S und R zugleich, sind Q und Q̅ beide 0: Das ist der verbotene Zustand, denn Q̅ ist dann nicht mehr die Negation von Q.', fr: 'Deux portes NON-OU rebouclées mémorisent un bit. Appuie sur S (mise à 1) puis R (mise à 0) : Q reste mémorisé après relâchement. Si S et R sont appuyés ensemble, Q et Q̅ valent tous deux 0 : c’est l’état interdit, car Q̅ n’est plus le complément de Q.' },
      frage: { de: 'Was passiert, wenn S und R gleichzeitig gedrückt sind?', fr: 'Que se passe-t-il si S et R sont appuyés en même temps ?' },
      teile: [ts('S', 0, 160), ts('R', 0, 0), tl('D1', 'NOR2', 200, 20), tl('D2', 'NOR2', 200, 140), led('P1', 400, 20), led('P2', 400, 140)],
      netze: [['R.y', 'D1.a'], ['S.y', 'D2.b'], ['D1.y', 'P1.a', 'D2.a'], ['D2.y', 'P2.a', 'D1.b']],
      // Rückkopplung über Kreuz wie im Schulbuch: Q geht zum oberen Eingang von D2, Q̅ zum unteren Eingang von D1
      wege: { 2: [[[240, 20], [360, 20]], [[280, 20], [280, 70], [140, 70], [140, 120], [160, 120]]],
        3: [[[240, 140], [360, 140]], [[300, 140], [300, 90], [120, 90], [120, 40], [160, 40]]] },
      ablauf: [...takte('R', 1, 0.1), ...takte('S', 1, 0.3)],
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Baustein: S ein, S aus → Q = 1 gespeichert; dann S und R ein → R hat Vorrang: Q = 0, Q̅ = 1
    B({
      id: 'rs-baustein', th: 'ff', st: 1, sb: 'f9.rs', sw: ['RS-Flipflop', 'Speicher', 'rücksetzdominant', 'Vorrang', 'Setzen', 'Rücksetzen'],
      titel: { de: 'RS-Flipflop als Baustein', fr: 'Bascule RS en bloc' },
      text: { de: 'Das RS-Flipflop als Baustein verhält sich wie die NOR-Schaltung: Setzen mit S, Rücksetzen mit R. Bei S = R = 1 setzt sich R durch (rücksetzdominant): Q = 0 und Q̅ = 1.', fr: 'La bascule RS en bloc se comporte comme le montage à NON-OU : mise à 1 par S, mise à 0 par R. Pour S = R = 1, R l’emporte : Q = 0 et Q̅ = 1.' },
      frage: { de: 'Welchen Zustand hat Q, wenn danach zuerst R auf 0 geht?', fr: 'Quel est l’état de Q si R repasse d’abord à 0 ?' },
      teile: [sw('S', 0, 0), sw('R', 0, 80), tl('K1', 'RS', 200, 40), led('P1', 400, 20), led('P2', 400, 100)],
      netze: [['S.y', 'K1.S'], ['R.y', 'K1.R'], ['K1.Q', 'P1.a'], ['K1.QN', 'P2.a']],
      ablauf: [...klick(0.1, 'S', 'S'), ...klick(0.4, 'S', 'R')],
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 0 }, { name: 'K1', groesse: 'pegel.QN', wert: 1 }, { name: 'K1', groesse: 'z.q', wert: 0 }],
    }),
    // Selbsthaltung: S1 (Ein) tippen → Q = 1 hält; S0 (Aus) und S1 gleichzeitig gedrückt → Aus hat Vorrang: Q = 0
    B({
      id: 'selbsthaltung', th: 'ff', st: 1, sb: 'f9.rs', sw: ['Selbsthaltung', 'Schütz', 'Ein-Aus', 'RS-Flipflop', 'Motor', 'Aus dominant', 'Schütztechnik'],
      titel: { de: 'Selbsthaltung als RS-Flipflop', fr: 'Auto-maintien réalisé par une bascule RS' },
      text: { de: 'Das RS-Flipflop ersetzt die Selbsthaltung eines Schützes: S1 (Ein) setzt, S0 (Aus) setzt zurück, P1 zeigt den „Motor“. Weil R Vorrang hat, gewinnt Aus, wenn beide Taster gedrückt sind, wie ein Öffner in Reihe zur Selbsthaltung.', fr: 'La bascule RS remplace l’auto-maintien d’un contacteur : S1 (marche) met à 1, S0 (arrêt) remet à 0, P1 représente le « moteur ». Comme R est prioritaire, l’arrêt l’emporte si les deux boutons sont appuyés, comme un contact à ouverture en série.' },
      frage: { de: 'Welcher Schaltung in der Schütztechnik entspräche ein setzdominantes Flipflop?', fr: 'À quel montage à contacteurs correspondrait une bascule à mise à 1 prioritaire ?' },
      teile: [ts('S1', 0, 20), ts('S0', 0, 60), tl('K1', 'RS', 200, 40), led('P1', 400, 20)],
      netze: [['S1.y', 'K1.S'], ['S0.y', 'K1.R'], ['K1.Q', 'P1.a']],
      ablauf: [...takte('S1', 1, 0.1), druck(0.3, 'S0'), druck(0.35, 'S1')],
      soll: [{ name: 'K1', groesse: 'z.q', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),
    // NAND-Flipflop mit NICHT davor: S tippen → S̅ = 0 → Q = 1; R tippen → Q = 0; S tippen → Q = 1, Q̅ = 0
    B({
      id: 'rs-nand', th: 'ff', st: 2, sb: 'f9.rs', sw: ['RS-Flipflop', 'NAND', 'Speicher', 'aktiv 0', 'Latch'],
      titel: { de: 'RS-Flipflop aus NAND-Gliedern', fr: 'Bascule RS avec portes NON-ET' },
      text: { de: 'Zwei rückgekoppelte NAND-Glieder bilden ebenfalls einen Speicher, reagieren aber auf 0 an den Eingängen (S̅ und R̅). Die NICHT-Glieder davor machen daraus wieder Eingänge, die mit 1 setzen und rücksetzen.', fr: 'Deux portes NON-ET rebouclées forment aussi une mémoire, mais réagissent à un 0 sur les entrées (S̅ et R̅). Les portes NON placées devant redonnent des entrées actives à 1.' },
      frage: { de: 'Welcher Zustand ist beim NAND-Flipflop verboten?', fr: 'Quel état est interdit pour la bascule à portes NON-ET ?' },
      teile: [ts('S', 0, 0), ts('R', 0, 160), tl('D1', 'NICHT', 200, 0), tl('D2', 'NICHT', 200, 160), tl('D3', 'NAND2', 400, 20), tl('D4', 'NAND2', 400, 140), led('P1', 600, 20), led('P2', 600, 140)],
      netze: [['S.y', 'D1.a'], ['R.y', 'D2.a'], ['D1.y', 'D3.a'], ['D2.y', 'D4.b'], ['D3.y', 'P1.a', 'D4.a'], ['D4.y', 'P2.a', 'D3.b']],
      wege: { 4: [[[440, 20], [560, 20]], [[480, 20], [480, 70], [340, 70], [340, 120], [360, 120]]],
        5: [[[440, 140], [560, 140]], [[500, 140], [500, 90], [320, 90], [320, 40], [360, 40]]] },
      ablauf: [...takte('S', 1, 0.1), ...takte('R', 1, 0.3), ...takte('S', 1, 0.5)],
      soll: [{ name: 'D3', groesse: 'pegel.y', wert: 1 }, { name: 'D4', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // RS mit Taktzustandssteuerung: S = 1 (C = 0, keine Wirkung); C-Impuls → Q = 1; S = 0, R = 1 ohne C → Q bleibt 1
    B({
      id: 'rs-taktgesteuert', th: 'ff', st: 2, sb: 'f9.rslatch', sw: ['RS-Flipflop', 'taktgesteuert', 'Taktzustandssteuerung', 'Latch', 'Freigabe', 'NAND'],
      titel: { de: 'RS-Flipflop mit Taktzustandssteuerung', fr: 'Bascule RS commandée par niveau d’horloge' },
      text: { de: 'Die beiden vorderen NAND-Glieder lassen S und R nur durch, solange C = 1 ist. Stelle S ein, gib dann einen Taktimpuls C; danach bleibt R ohne Takt wirkungslos.', fr: 'Les deux portes NON-ET d’entrée ne laissent passer S et R que tant que C = 1. Règle S, puis donne une impulsion C ; ensuite R reste sans effet sans horloge.' },
      frage: { de: 'Was passiert, wenn R = 1 ist und C gedrückt gehalten wird?', fr: 'Que se passe-t-il si R = 1 et que C reste appuyé ?' },
      teile: [sw('S', 0, -20), ts('C', 0, 80), sw('R', 0, 180), tl('D1', 'NAND2', 200, 0), tl('D2', 'NAND2', 200, 160), tl('D3', 'NAND2', 400, 20), tl('D4', 'NAND2', 400, 140), led('P1', 600, 20), led('P2', 600, 140)],
      netze: [['S.y', 'D1.a'], ['C.y', 'D1.b', 'D2.a'], ['R.y', 'D2.b'], ['D1.y', 'D3.a'], ['D2.y', 'D4.b'], ['D3.y', 'P1.a', 'D4.a'], ['D4.y', 'P2.a', 'D3.b']],
      wege: { 5: [[[440, 20], [560, 20]], [[480, 20], [480, 70], [340, 70], [340, 120], [360, 120]]],
        6: [[[440, 140], [560, 140]], [[500, 140], [500, 90], [320, 90], [320, 40], [360, 40]]] },
      ablauf: [...klick(0.1, 'S'), ...takte('C', 1, 0.3), ...klick(0.5, 'S', 'R')],
      soll: [{ name: 'D3', groesse: 'pegel.y', wert: 1 }, { name: 'D4', groesse: 'pegel.y', wert: 0 }, { name: 'D2', groesse: 'pegel.y', wert: 1 }],
    }),
    // D-Latch: C = 1 (durchlässig), D = 1 → Q = 1; C = 0 (gesperrt), D = 0 → Q bleibt 1
    B({
      id: 'd-latch', th: 'ff', st: 2, sb: 'f9.dlatch', sw: ['D-Latch', 'Auffangregister', 'taktgesteuert', 'Datenspeicher', 'transparent'],
      titel: { de: 'D-Latch', fr: 'Verrou D' },
      text: { de: 'Solange C = 1 ist, folgt Q dem Eingang D (das Latch ist durchlässig). Mit C = 0 wird der letzte Wert festgehalten, Änderungen an D bleiben ohne Wirkung.', fr: 'Tant que C = 1, Q suit l’entrée D (le verrou est transparent). Avec C = 0, la dernière valeur est conservée et les changements de D restent sans effet.' },
      frage: { de: 'Was zeigt Q, wenn D bei C = 1 mehrmals wechselt?', fr: 'Qu’affiche Q si D change plusieurs fois pendant que C = 1 ?' },
      teile: [sw('D', 0, 20), sw('C', 0, 60), tl('K1', 'DLatch', 200, 40), led('P1', 400, 20), led('P2', 400, 60)],
      netze: [['D.y', 'K1.D'], ['C.y', 'K1.C'], ['K1.Q', 'P1.a'], ['K1.QN', 'P2.a']],
      ablauf: klick(0.1, 'C', 'D', 'C', 'D'),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'z.q', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 0 }],
    }),
    // C gedrückt (Flanke bei D = 0), dann D = 1 bei C = 1: Latch Q = 1, Flipflop Q = 0
    B({
      id: 'latch-flipflop', th: 'ff', st: 2, sb: 'f9.flanke', sw: ['D-Flipflop', 'D-Latch', 'Flankensteuerung', 'Pegelsteuerung', 'Vergleich', 'Flanke'],
      titel: { de: 'Pegel- und Flankensteuerung im Vergleich', fr: 'Commande par niveau et par front comparées' },
      text: { de: 'D-Latch und D-Flipflop bekommen dieselben Signale D und C. Halte C gedrückt und schalte dann D um: Das Latch folgt sofort, das Flipflop hat seinen Wert schon bei der steigenden Flanke übernommen.', fr: 'Le verrou D et la bascule D reçoivent les mêmes signaux D et C. Maintiens C appuyé puis bascule D : le verrou suit aussitôt, la bascule a déjà mémorisé sa valeur au front montant.' },
      frage: { de: 'Wann übernimmt das D-Flipflop den neuen Wert von D?', fr: 'Quand la bascule D prend-elle en compte la nouvelle valeur de D ?' },
      teile: [sw('D', 0, 0), ts('C', 0, 120), tl('K1', 'DLatch', 220, 20), tl('K2', 'DFF', 220, 160), led('P1', 400, 0), led('P2', 400, 140)],
      netze: [['D.y', 'K1.D', 'K2.D'], ['C.y', 'K1.C', 'K2.C'], ['K1.Q', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: [druck(0.1, 'C'), ...klick(0.2, 'D')], dauer: 0.3,
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 0 }],
    }),
    // T = 1: 3 Takte → Q 0→1→0→1; T = 0: 2 Takte → Q bleibt 1
    B({
      id: 't-flipflop', th: 'ff', st: 2, sb: 'f9.tff', sw: ['T-Flipflop', 'Toggle', 'Kippen', 'Frequenzteiler', 'Flanke'],
      titel: { de: 'T-Flipflop', fr: 'Bascule T' },
      text: { de: 'Bei T = 1 kippt das Flipflop mit jeder steigenden Flanke an C, bei T = 0 bleibt es stehen. Gib drei Takte mit T = 1, schalte T aus und gib zwei weitere.', fr: 'Avec T = 1, la bascule change d’état à chaque front montant sur C ; avec T = 0, elle reste figée. Donne trois impulsions avec T = 1, mets T à 0 et donne-en deux de plus.' },
      frage: { de: 'Wie oft wechselt Q bei zehn Takten mit T = 1?', fr: 'Combien de fois Q change-t-il pour dix impulsions avec T = 1 ?' },
      teile: [sw('T', 0, 20), ts('C', 0, 60), tl('K1', 'TFF', 200, 40), led('P1', 400, 20)],
      netze: [['T.y', 'K1.T'], ['C.y', 'K1.C'], ['K1.Q', 'P1.a']],
      ablauf: [...klick(0.05, 'T'), ...takte('C', 3, 0.1), ...klick(0.45, 'T'), ...takte('C', 2, 0.5)],
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'z.q', wert: 1 }],
    }),
    // JK: J = 1 → 1 Takt setzt (Q = 1); J = 0, K = 1 → 1 Takt setzt zurück (Q = 0); J = K = 1 → 3 Takte kippen 0→1→0→1
    B({
      id: 'jk-betriebsarten', th: 'ff', st: 2, sb: 'f9.jkff', sw: ['JK-Flipflop', 'Betriebsarten', 'Setzen', 'Rücksetzen', 'Speichern', 'Kippen'],
      titel: { de: 'JK-Flipflop in allen vier Betriebsarten', fr: 'Bascule JK dans ses quatre modes' },
      text: { de: 'Mit J und K wählst du die Betriebsart: Speichern (00), Rücksetzen (01), Setzen (10) und Kippen (11). Der Takt T löst die Änderung erst bei der steigenden Flanke aus.', fr: 'J et K choisissent le mode : mémorisation (00), mise à 0 (01), mise à 1 (10) et basculement (11). L’horloge T ne déclenche le changement qu’au front montant.' },
      frage: { de: 'Warum ist beim JK-Flipflop die Kombination J = K = 1 erlaubt, beim RS-Flipflop S = R = 1 aber nicht?', fr: 'Pourquoi la combinaison J = K = 1 est-elle permise pour la bascule JK, alors que S = R = 1 ne l’est pas pour la bascule RS ?' },
      teile: [sw('J', 0, -40), ts('T', 0, 40), sw('K', 0, 120), tl('G1', 'Pegel', 0, 200, { w: 0 }), tl('K1', 'JKFF', 220, 40), led('P1', 400, 20), led('P2', 400, 60)],
      netze: [['J.y', 'K1.J'], ['T.y', 'K1.C'], ['K.y', 'K1.K'], ['G1.y', 'K1.S', 'K1.R'], ['K1.Q', 'P1.a'], ['K1.QN', 'P2.a']],
      ablauf: [...klick(0.05, 'J'), ...takte('T', 1, 0.2), ...klick(0.35, 'J', 'K'), ...takte('T', 1, 0.6), ...klick(0.75, 'J'), ...takte('T', 3, 0.9)],
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'pegel.QN', wert: 0 }],
    }),
    // J = K = 1: Kippen bei jeder Flanke; 5 Takte → Q = 1
    B({
      id: 'jk-toggle', th: 'ff', st: 2, sb: 'f9.jkff', sw: ['JK-Flipflop', 'Kippbetrieb', 'Toggle', 'Frequenzteiler'],
      titel: { de: 'JK-Flipflop im Kippbetrieb', fr: 'Bascule JK en mode basculement' },
      text: { de: 'Mit J = K = 1 wechselt das JK-Flipflop bei jeder steigenden Taktflanke seinen Zustand. S und R liegen fest auf 0; tippe den Takt T und zähle die Wechsel.', fr: 'Avec J = K = 1, la bascule JK change d’état à chaque front montant. S et R sont fixés à 0 ; appuie sur l’horloge T et compte les changements.' },
      frage: { de: 'Was ändert sich, wenn K auf 0 gelegt wird?', fr: 'Que change le fait de mettre K à 0 ?' },
      teile: [tl('G1', 'Pegel', 0, -40, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 160, { w: 0 }), tl('K1', 'JKFF', 220, 40), led('P1', 400, 20)],
      netze: [['G1.y', 'K1.J', 'K1.K'], ['T.y', 'K1.C'], ['G2.y', 'K1.S', 'K1.R'], ['K1.Q', 'P1.a']],
      ablauf: takte('T', 5),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'pegel.QN', wert: 0 }],
    }),
    // Frequenzteiler: D = Q̅ jedes D-Flipflops; 3 Takte: K1 0→1→0→1, K2 kippt bei steigender Flanke von Q̅1 (2. Takt) → Q1 = 1, Q2 = 1
    B({
      id: 'd-teiler', th: 'ff', st: 2, sb: 'f9.dff', sw: ['D-Flipflop', 'Frequenzteiler', 'Teiler', 'Flanke', 'halbe Frequenz'],
      titel: { de: 'D-Flipflop als Frequenzteiler', fr: 'Bascule D en diviseur de fréquence' },
      text: { de: 'Mit D = Q̅ kippt das D-Flipflop bei jeder steigenden Taktflanke: Q hat die halbe Taktfrequenz. Die zweite Stufe teilt nochmals durch 2; beobachte das Zeitablaufdiagramm.', fr: 'Avec D = Q̅, la bascule D change d’état à chaque front montant : Q a la moitié de la fréquence d’horloge. Le second étage divise encore par 2 ; observe le chronogramme.' },
      frage: { de: 'Welche Frequenz hat Q2 bei einem Takt von 8 Hz?', fr: 'Quelle est la fréquence de Q2 pour une horloge de 8 Hz ?' },
      teile: [ts('T', 0, 40), tl('K1', 'DFF', 200, 20), tl('K2', 'DFF', 400, 20), led('P1', 600, -60), led('P2', 600, 0)],
      netze: [['T.y', 'K1.C'], ['K1.QN', 'K1.D', 'K2.C'], ['K2.QN', 'K2.D'], ['K1.Q', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // Taktgeber 2 Hz: Takt = 1, wenn Bruchteil(t·f) ≥ 0,5; steigende Flanken bei t = 0,25 s und 0,75 s.
    // Bei t = 0,9 s: Bruchteil(1,8) = 0,8 → Takt = 1. Q1 kippt zweimal → 0; Q2 kippt bei der 2. Flanke (Q̅1 steigt) → 1.
    B({
      id: 'taktgeber-zeitablauf', th: 'ff', st: 2, sb: 'f9.zeitablauf', sw: ['Taktgeber', 'Zeitablaufdiagramm', 'Impulsdiagramm', 'Frequenzteiler', 'Messpunkt'],
      titel: { de: 'Taktgeber und Zeitablaufdiagramm', fr: 'Générateur d’horloge et chronogramme' },
      text: { de: 'Ein Taktgeber mit 2 Hz treibt zwei D-Flipflops als Frequenzteiler; die Messpunkte zeichnen Takt, Q1 und Q2 im Zeitablaufdiagramm auf. Lass die Zeit laufen und lies die Frequenzen ab.', fr: 'Un générateur d’horloge à 2 Hz pilote deux bascules D en diviseurs de fréquence ; les points de mesure tracent l’horloge, Q1 et Q2 dans le chronogramme. Laisse le temps s’écouler et lis les fréquences.' },
      frage: { de: 'Um welchen Faktor ist die Frequenz von Q2 kleiner als die Taktfrequenz?', fr: 'De quel facteur la fréquence de Q2 est-elle plus petite que celle de l’horloge ?' },
      teile: [tl('G1', 'Takt', 0, 40, { f: 2 }), tl('K1', 'DFF', 200, 20), tl('K2', 'DFF', 400, 20), tl('X1', 'Messpunkt', 620, -80), tl('X2', 'Messpunkt', 620, -20), tl('X3', 'Messpunkt', 620, 40)],
      netze: [['G1.y', 'K1.C', 'X1.a'], ['K1.QN', 'K1.D', 'K2.C'], ['K2.QN', 'K2.D'], ['K1.Q', 'X2.a'], ['K2.Q', 'X3.a']],
      ablauf: [], dauer: 0.9,
      soll: [{ name: 'G1', groesse: 'pegel.y', wert: 1 }, { name: 'K1', groesse: 'pegel.Q', wert: 0 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'X3', groesse: 'z.v', wert: 1 }],
    }),
    // Teiler 2/4/8: Takt 8 Hz, Flanken bei (k + ½)/8 s; bis t = 0,9 s: k + ½ ≤ 7,2 → 7 Flanken = 111₂ → Q1 = Q2 = Q3 = 1;
    // Takt bei 0,9 s: Bruchteil(7,2) = 0,2 < 0,5 → 0
    B({
      id: 'frequenzteiler-8', th: 'ff', st: 2, sb: 'f9.tff', sw: ['Frequenzteiler', 'Teiler 2 4 8', 'T-Flipflop', 'Zeitablaufdiagramm', 'Taktgeber'],
      titel: { de: 'Frequenzteiler 2 : 4 : 8', fr: 'Diviseur de fréquence 2 : 4 : 8' },
      text: { de: 'Drei T-Flipflops mit T = 1 halbieren die Frequenz Stufe für Stufe: 8 Hz am Takt ergeben 4 Hz, 2 Hz und 1 Hz. Das Zeitablaufdiagramm zeigt alle vier Spuren übereinander.', fr: 'Trois bascules T avec T = 1 divisent la fréquence par deux à chaque étage : 8 Hz à l’horloge donnent 4 Hz, 2 Hz et 1 Hz. Le chronogramme montre les quatre traces superposées.' },
      frage: { de: 'Wie viele Stufen braucht man, um aus 32 768 Hz genau 1 Hz zu machen?', fr: 'Combien d’étages faut-il pour obtenir exactement 1 Hz à partir de 32 768 Hz ?' },
      teile: [tl('G1', 'Pegel', 0, -140, { w: 1 }), tl('G2', 'Takt', 0, 40, { f: 8 }), tl('K1', 'TFF', 200, 20), tl('K2', 'TFF', 400, 20), tl('K3', 'TFF', 600, 20),
        tl('X1', 'Messpunkt', 140, -60), tl('X2', 'Messpunkt', 320, -60), tl('X3', 'Messpunkt', 520, -60), tl('X4', 'Messpunkt', 720, -60)],
      netze: [['G1.y', 'K1.T', 'K2.T', 'K3.T'], ['G2.y', 'K1.C', 'X1.a'], ['K1.QN', 'K2.C'], ['K2.QN', 'K3.C'], ['K1.Q', 'X2.a'], ['K2.Q', 'X3.a'], ['K3.Q', 'X4.a']],
      ablauf: [], dauer: 0.9,
      soll: [{ name: 'X1', groesse: 'z.v', wert: 0 }, { name: 'X2', groesse: 'z.v', wert: 1 }, { name: 'X4', groesse: 'z.v', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }],
    }),
    // Master-Slave: D = 1 bei C = 0 → Master folgt (Q_M = 1), Slave hält 0; C = 1 → Slave übernimmt 1; D = 0 bei C = 1 → Master gesperrt: beide bleiben 1
    B({
      id: 'master-slave', th: 'ff', st: 3, sb: 'f9.masterslave', sw: ['Master-Slave', 'D-Latch', 'Flankensteuerung', 'Zwischenspeicher', 'Flipflop-Aufbau'],
      titel: { de: 'Master-Slave-Prinzip aus zwei D-Latches', fr: 'Principe maître-esclave avec deux verrous D' },
      text: { de: 'Der Master ist bei C = 0 offen, der Slave bei C = 1. Beim Wechsel von C auf 1 schließt der Master und der Slave übernimmt dessen Wert: Zusammen verhalten sich die beiden Latches wie ein flankengesteuertes D-Flipflop.', fr: 'Le maître est transparent pour C = 0, l’esclave pour C = 1. Au passage de C à 1, le maître se ferme et l’esclave reprend sa valeur : ensemble, les deux verrous se comportent comme une bascule D commandée par front.' },
      frage: { de: 'Was zeigt P2, wenn D bei gedrücktem C wechselt?', fr: 'Qu’affiche P2 si D change pendant que C est appuyé ?' },
      teile: [sw('D', 0, 0), ts('C', 0, 80), tl('D1', 'NICHT', 180, 80), tl('K1', 'DLatch', 340, 20), tl('K2', 'DLatch', 560, 40), led('P1', 740, -60), led('P2', 740, 20)],
      netze: [['D.y', 'K1.D'], ['C.y', 'D1.a', 'K2.C'], ['D1.y', 'K1.C'], ['K1.Q', 'K2.D', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: [...klick(0.1, 'D'), druck(0.2, 'C'), ...klick(0.3, 'D')], dauer: 0.4,
      soll: [{ name: 'K1', groesse: 'z.q', wert: 1 }, { name: 'K2', groesse: 'z.q', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // Entprellen: S1 prellt dreimal (setzt dreimal) → Q 0→1 nur einmal → Zähler 1; S2 (Ruhekontakt) → Q = 0; S1 prellt zweimal → Zähler 2
    B({
      id: 'entprellen', th: 'ff', st: 3, sb: 'f9.entprellen', sw: ['Entprellen', 'Prellen', 'Taster', 'RS-Flipflop', 'Wechselkontakt', 'Zähler'],
      titel: { de: 'Taster entprellen mit RS-Flipflop', fr: 'Antirebond d’un bouton avec une bascule RS' },
      text: { de: 'S1 und S2 stehen für die beiden Kontakte eines Wechseltasters: Beim Drücken prellt der Kontakt S1 und schließt mehrmals kurz hintereinander. Das RS-Flipflop wird dabei nur mehrfach gesetzt, der Zähler zählt pro Tastendruck genau einmal.', fr: 'S1 et S2 représentent les deux contacts d’un bouton inverseur : à l’appui, le contact S1 rebondit et se ferme plusieurs fois de suite. La bascule RS est seulement remise à 1 plusieurs fois, le compteur compte exactement une fois par appui.' },
      frage: { de: 'Was würde der Zähler zeigen, wenn S1 direkt am Takteingang läge?', fr: 'Qu’afficherait le compteur si S1 était relié directement à l’entrée d’horloge ?' },
      teile: [ts('S1', 0, 20), ts('S2', 0, 60), tl('G1', 'Pegel', 0, 160, { w: 0 }), tl('K1', 'RS', 200, 40), tl('A1', 'ZaehlerV', 440, 80), tl('P1', 'Hex', 700, 80)],
      netze: [['S1.y', 'K1.S'], ['S2.y', 'K1.R'], ['K1.Q', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: [...takte('S1', 3, 0.1).map((a, k) => ({ ...a, t: 0.1 + k * 0.02 })), ...takte('S2', 1, 0.3), ...takte('S1', 2, 0.5).map((a, k) => ({ ...a, t: 0.5 + k * 0.02 }))],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 2 }, { name: 'K1', groesse: 'z.q', wert: 1 }, { name: 'P1', groesse: 'z.n', wert: 2 }],
    }),

    // ================================================================ Zähler
    // Asynchron 2 Bit: 3 Takte → 3 = 11₂
    B({
      id: 'zaehler-asynchron-2bit', th: 'zaehler', st: 1, sb: 'f9.asynchron', sw: ['Aufwärtszähler', 'Vorwärts', 'asynchron', 'T-Flipflop', '2 Bit', 'Dualzähler'],
      titel: { de: 'Asynchroner 2-Bit-Vorwärtszähler', fr: 'Compteur asynchrone 2 bits' },
      text: { de: 'Zwei T-Flipflops mit T = 1 zählen von 0 bis 3: Die zweite Stufe wird vom Q̅ der ersten getaktet. Tippe T und lies die Dualzahl an P2 P1 ab.', fr: 'Deux bascules T avec T = 1 comptent de 0 à 3 : le second étage est piloté par Q̅ du premier. Appuie sur T et lis le nombre binaire sur P2 P1.' },
      frage: { de: 'Was zeigt der Zähler nach dem vierten Takt?', fr: 'Qu’affiche le compteur après la quatrième impulsion ?' },
      teile: [tl('G1', 'Pegel', 0, -100, { w: 1 }), ts('T', 0, 40), tl('K1', 'TFF', 200, 20), tl('K2', 'TFF', 400, 20), led('P1', 320, -60), led('P2', 520, -60)],
      netze: [['G1.y', 'K1.T', 'K2.T'], ['T.y', 'K1.C'], ['K1.QN', 'K2.C'], ['K1.Q', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // Synchroner Zähler: 7 Takte → n = 7 = 0111₂, Anzeige 7
    B({
      id: 'zaehler-7seg', th: 'zaehler', st: 1, sb: 'f9.zaehlerV', sw: ['Aufwärtszähler', 'Vorwärts', 'synchron', '7-Segment', 'Zählerbaustein', 'Pseudotetrade'],
      titel: { de: 'Synchroner Vorwärtszähler mit 7-Segment-Anzeige', fr: 'Compteur synchrone avec afficheur 7 segments' },
      text: { de: 'Der Zählerbaustein zählt bei jeder steigenden Flanke um eins weiter, der Decoder zeigt den Stand als Ziffer. Ab 10 erscheint keine Ziffer mehr (Pseudotetraden), nach 15 folgt 0; mit R wird zurückgesetzt.', fr: 'Le compteur avance d’une unité à chaque front montant, le décodeur affiche la valeur. À partir de 10, plus aucun chiffre ne s’affiche (pseudo-tétrades), après 15 vient 0 ; R remet à zéro.' },
      frage: { de: 'Was zeigt die Anzeige nach dem 12. Takt?', fr: 'Qu’affiche l’afficheur après la 12e impulsion ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('A1', 'ZaehlerV', 220, 40), tl('P1', 'BCD7', 440, 40)],
      netze: [['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: takte('T', 7),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 7 }, { name: 'A1', groesse: 'pegel.Q2', wert: 1 }, { name: 'P1', groesse: 'z.n', wert: 7 }],
    }),
    // Rückwärts: 0 → 15 → 14 → 13 nach 3 Takten = 1101₂ = D
    B({
      id: 'zaehler-rueckwaerts', th: 'zaehler', st: 1, sb: 'f9.zaehlerR', sw: ['Abwärtszähler', 'Rückwärts', 'Rückwärtszähler', 'Countdown', 'Hex'],
      titel: { de: 'Rückwärtszähler mit Hex-Anzeige', fr: 'Décompteur avec afficheur hexadécimal' },
      text: { de: 'Der Rückwärtszähler zählt bei jeder Flanke um eins zurück; nach 0 folgt 15 (F). Die Hex-Anzeige zeigt alle 16 Zustände von 0 bis F.', fr: 'Le décompteur recule d’une unité à chaque front ; après 0 vient 15 (F). L’afficheur hexadécimal montre les 16 états de 0 à F.' },
      frage: { de: 'Welche Dualzahl steht an Q3…Q0 nach drei Takten?', fr: 'Quel nombre binaire lit-on sur Q3…Q0 après trois impulsions ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('A1', 'ZaehlerR', 220, 40), tl('P1', 'Hex', 440, 40)],
      netze: [['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: takte('T', 3),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 13 }, { name: 'A1', groesse: 'pegel.Q1', wert: 0 }, { name: 'P1', groesse: 'z.n', wert: 13 }],
    }),
    // Asynchron: Taktgeber 10 Hz an K1, Q̅ jeder Stufe taktet die nächste (T = 1) → aufwärts.
    // Steigende Flanken bei t = 0,05 s, 0,15 s, … → bis t = 1,1 s genau 11 Flanken = 1011₂: Q0 = 1, Q1 = 1, Q2 = 0, Q3 = 1
    B({
      id: 'zaehler-asynchron', th: 'zaehler', st: 2, sb: 'f9.asynchron', sw: ['Aufwärtszähler', 'Vorwärts', 'asynchron', 'T-Flipflop', '4 Bit', 'Dualzähler', 'Frequenzteiler'],
      titel: { de: 'Asynchroner 4-Bit-Zähler aus T-Flipflops', fr: 'Compteur asynchrone 4 bits à bascules T' },
      text: { de: 'Vier T-Flipflops mit T = 1 bilden einen Dualzähler: Jede Stufe wird vom Q̅ der vorigen getaktet. Der Taktgeber liefert 10 Takte je Sekunde; nach 1,1 s steht 11 = 1011 an Q3 Q2 Q1 Q0. Verfolge im Zeitablaufdiagramm, wie jede Stufe die Frequenz halbiert.', fr: 'Quatre bascules T avec T = 1 forment un compteur binaire : chaque étage est piloté par Q̅ du précédent. Le générateur fournit 10 impulsions par seconde ; après 1,1 s, on lit 11 = 1011 sur Q3 Q2 Q1 Q0. Observe dans le chronogramme comment chaque étage divise la fréquence par deux.' },
      frage: { de: 'Warum heißt der Zähler asynchron?', fr: 'Pourquoi ce compteur est-il dit asynchrone ?' },
      // jede Leuchte direkt über ihrer Kippstufe (P1 = Q0 … P4 = Q3)
      teile: [tl('G1', 'Pegel', 0, -140, { w: 1 }), tl('G2', 'Takt', 0, 40, { f: 10 }), tl('K1', 'TFF', 200, 20), tl('K2', 'TFF', 400, 20), tl('K3', 'TFF', 600, 20), tl('K4', 'TFF', 800, 20),
        led('P1', 320, -60), led('P2', 520, -60), led('P3', 720, -60), led('P4', 920, -60)],
      netze: [['G1.y', 'K1.T', 'K2.T', 'K3.T', 'K4.T'], ['G2.y', 'K1.C'], ['K1.QN', 'K2.C'], ['K2.QN', 'K3.C'], ['K3.QN', 'K4.C'],
        ['K1.Q', 'P1.a'], ['K2.Q', 'P2.a'], ['K3.Q', 'P3.a'], ['K4.Q', 'P4.a']],
      dauer: 1.1, ablauf: [],
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 0 }, { name: 'P4', groesse: 'z.an', wert: 1 }],
    }),
    // Asynchron rückwärts: Takt der nächsten Stufe aus Q (steigt, wenn die Stufe von 0 auf 1 kippt).
    // 000 → 1. Takt: Q0 0→1 → Q1 0→1 → Q2 0→1 = 111 (7); 2. Takt: 110 (6); 3. Takt: Q0 0→1 → Q1 1→0 = 101 (5)
    B({
      id: 'zaehler-asynchron-rueckwaerts', th: 'zaehler', st: 2, sb: 'f9.asynchron', sw: ['Abwärtszähler', 'Rückwärts', 'asynchron', 'T-Flipflop', '3 Bit', 'Dualzähler'],
      titel: { de: 'Asynchroner 3-Bit-Rückwärtszähler', fr: 'Décompteur asynchrone 3 bits' },
      text: { de: 'Wird jede Stufe vom Q statt vom Q̅ der vorigen getaktet, zählt die Kette rückwärts: 0, 7, 6, 5 … Vergleiche die Verdrahtung mit dem Vorwärtszähler.', fr: 'Si chaque étage est piloté par Q au lieu de Q̅ du précédent, la chaîne décompte : 0, 7, 6, 5 … Compare le câblage avec celui du compteur.' },
      frage: { de: 'Wie müsste man umverdrahten, damit wieder vorwärts gezählt wird?', fr: 'Comment recâbler pour compter à nouveau en avant ?' },
      teile: [tl('G1', 'Pegel', 0, -140, { w: 1 }), ts('T', 0, 40), tl('K1', 'TFF', 200, 20), tl('K2', 'TFF', 400, 20), tl('K3', 'TFF', 600, 20),
        led('P1', 340, -100), led('P2', 540, -100), led('P3', 740, -100)],
      netze: [['G1.y', 'K1.T', 'K2.T', 'K3.T'], ['T.y', 'K1.C'], ['K1.Q', 'K2.C', 'P1.a'], ['K2.Q', 'K3.C', 'P2.a'], ['K3.Q', 'P3.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Synchron 2 Bit mit JK: J1 = K1 = 1, J2 = K2 = Q1. Folge 00, 01, 10, 11; 3 Takte → 11
    B({
      id: 'zaehler-synchron-jk2', th: 'zaehler', st: 2, sb: 'f9.asynchron', sw: ['Aufwärtszähler', 'Vorwärts', 'synchron', 'JK-Flipflop', '2 Bit'],
      titel: { de: 'Synchroner 2-Bit-Zähler aus JK-Flipflops', fr: 'Compteur synchrone 2 bits à bascules JK' },
      text: { de: 'Beide JK-Flipflops hängen am selben Takt. Das erste kippt immer (J = K = 1), das zweite nur, wenn Q1 = 1 ist; so schalten alle Bits gleichzeitig.', fr: 'Les deux bascules JK reçoivent la même horloge. La première bascule toujours (J = K = 1), la seconde seulement si Q1 = 1 ; ainsi tous les bits changent en même temps.' },
      frage: { de: 'Welche Bedingung braucht das dritte Flipflop eines 3-Bit-Zählers?', fr: 'Quelle condition faut-il pour la troisième bascule d’un compteur 3 bits ?' },
      teile: [tl('G1', 'Pegel', 0, -40, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 200, { w: 0 }), tl('K1', 'JKFF', 220, 40), tl('K2', 'JKFF', 500, 40), led('P1', 400, -80), led('P2', 680, -80)],
      netze: [['G1.y', 'K1.J', 'K1.K'], ['T.y', 'K1.C', 'K2.C'], ['G2.y', 'K1.S', 'K1.R', 'K2.S', 'K2.R'], ['K1.Q', 'K2.J', 'K2.K', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }],
    }),
    // Synchron 3 Bit: J3 = K3 = Q1 ∧ Q2. 5 Takte → 101: Q1 = 1, Q2 = 0, Q3 = 1
    B({
      id: 'zaehler-synchron-jk3', th: 'zaehler', st: 3, sb: 'f9.asynchron', sw: ['Aufwärtszähler', 'Vorwärts', 'synchron', 'JK-Flipflop', '3 Bit', 'UND'],
      titel: { de: 'Synchroner 3-Bit-Zähler aus JK-Flipflops', fr: 'Compteur synchrone 3 bits à bascules JK' },
      text: { de: 'Das dritte Flipflop darf nur kippen, wenn Q1 und Q2 beide 1 sind; das UND-Glied bildet diese Bedingung. Zähle von 0 bis 7 und beobachte, dass alle LEDs gleichzeitig wechseln.', fr: 'La troisième bascule ne doit basculer que si Q1 et Q2 valent tous deux 1 ; la porte ET forme cette condition. Compte de 0 à 7 et observe que toutes les LED changent en même temps.' },
      frage: { de: 'Was wäre die Bedingung für ein viertes Flipflop?', fr: 'Quelle serait la condition pour une quatrième bascule ?' },
      teile: [tl('G1', 'Pegel', 0, -40, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 200, { w: 0 }), tl('K1', 'JKFF', 220, 40), tl('K2', 'JKFF', 480, 40), tl('D1', 'UND2', 680, -40),
        tl('K3', 'JKFF', 880, 40), led('P1', 400, -120), led('P2', 660, -140), led('P3', 1060, -80)],
      netze: [['G1.y', 'K1.J', 'K1.K'], ['T.y', 'K1.C', 'K2.C', 'K3.C'], ['G2.y', 'K1.S', 'K1.R', 'K2.S', 'K2.R', 'K3.S', 'K3.R'], ['K1.Q', 'K2.J', 'K2.K', 'D1.a', 'P1.a'],
        ['K2.Q', 'D1.b', 'P2.a'], ['D1.y', 'K3.J', 'K3.K'], ['K3.Q', 'P3.a']],
      ablauf: takte('T', 5),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 0 }, { name: 'K3', groesse: 'pegel.Q', wert: 1 }],
    }),
    // Modulo 6: Rücksetzen bei 6 = 0110₂ (Q1 ∧ Q2). 8 Takte → 8 mod 6 = 2
    modulo('modulo-6', 6, 'Q1', 'Q2', 'BCD7', 8, {
      st: 2, sw: ['Modulo 6', 'Rücksetzen', 'Aufwärtszähler', 'Würfel', 'Zählerbaustein', 'UND'],
      titel: { de: 'Modulo-6-Zähler durch Rücksetzen', fr: 'Compteur modulo 6 par remise à zéro' },
      text: { de: 'Sobald der Zähler den Stand 6 = 0110 erreicht, gibt das UND-Glied (Q1 ∧ Q2) einen Rücksetzimpuls: Der Zähler läuft 0 … 5. Beim Baustein mit R aktiv 0 nimmt man an dieser Stelle ein NAND-Glied.', fr: 'Dès que le compteur atteint 6 = 0110, la porte ET (Q1 ∧ Q2) donne une impulsion de remise à zéro : le compteur va de 0 à 5. Avec un compteur à remise à zéro active à 0, on utilise ici une porte NON-ET.' },
      frage: { de: 'Warum genügt es, nur Q1 und Q2 abzufragen?', fr: 'Pourquoi suffit-il de tester seulement Q1 et Q2 ?' },
    }),
    // Modulo 10: Rücksetzen bei 10 = 1010₂ (Q1 ∧ Q3). 13 Takte → 3
    modulo('modulo-10', 10, 'Q1', 'Q3', 'BCD7', 13, {
      st: 2, sw: ['Modulo 10', 'Dekade', 'Rücksetzen', 'Aufwärtszähler', 'BCD', 'UND'],
      titel: { de: 'Modulo-10-Zähler (Dekade) durch Rücksetzen', fr: 'Compteur modulo 10 (décade) par remise à zéro' },
      text: { de: 'Beim Stand 10 = 1010 sind Q1 und Q3 zum ersten Mal gleichzeitig 1; das UND-Glied setzt den Zähler sofort auf 0. So entsteht aus dem Dualzähler ein Dezimalzähler 0 … 9.', fr: 'À l’état 10 = 1010, Q1 et Q3 valent 1 en même temps pour la première fois ; la porte ET remet immédiatement le compteur à 0. Le compteur binaire devient ainsi un compteur décimal 0 … 9.' },
      frage: { de: 'Welche Bits müsste das UND-Glied für einen Modulo-12-Zähler abfragen?', fr: 'Quels bits la porte ET devrait-elle tester pour un compteur modulo 12 ?' },
    }),
    // Modulo 12: Rücksetzen bei 12 = 1100₂ (Q2 ∧ Q3). 14 Takte → 2
    modulo('modulo-12', 12, 'Q2', 'Q3', 'Hex', 14, {
      st: 2, sw: ['Modulo 12', 'Rücksetzen', 'Uhr', 'Stunden', 'Aufwärtszähler', 'UND'],
      titel: { de: 'Modulo-12-Zähler (Stundenzähler)', fr: 'Compteur modulo 12 (heures)' },
      text: { de: 'Beim Stand 12 = 1100 setzt das UND-Glied aus Q2 und Q3 den Zähler zurück; die Hex-Anzeige zeigt 0 bis B. Ein solcher Zähler zählt zum Beispiel die Stunden einer Uhr.', fr: 'À l’état 12 = 1100, la porte ET formée de Q2 et Q3 remet le compteur à zéro ; l’afficheur hexadécimal montre 0 à B. Un tel compteur compte par exemple les heures d’une horloge.' },
      frage: { de: 'Wie zählt eine Uhr von 1 bis 12 statt von 0 bis 11?', fr: 'Comment une horloge compte-t-elle de 1 à 12 au lieu de 0 à 11 ?' },
    }),
    // V/R̅ = 1: 5 Takte → 5; V/R̅ = 0: 2 Takte → 3; LD = 1 lädt D = 0101₂ = 5, LD = 0; 1 Takt abwärts → 4 = 0100₂
    B({
      id: 'zaehler-vorrueck', th: 'zaehler', st: 2, sb: 'f9.zaehlerVR', sw: ['Vorwärts', 'Rückwärts', 'Aufwärtszähler', 'Abwärtszähler', 'Umschalter', 'Laden', 'Vorwahl'],
      titel: { de: 'Vor-/Rückwärtszähler mit Umschalter und Laden', fr: 'Compteur-décompteur avec sélecteur et chargement' },
      text: { de: 'Mit U wählst du die Zählrichtung (1 = vorwärts), mit L lädst du den Wert an D3…D0 (hier fest 0101 = 5), mit R setzt du auf 0. Zähle hoch, wechsle die Richtung und lade den Startwert.', fr: 'U choisit le sens de comptage (1 = croissant), L charge la valeur présente sur D3…D0 (ici 0101 = 5), R remet à 0. Compte, change de sens puis charge la valeur initiale.' },
      frage: { de: 'Wozu braucht man das parallele Laden bei einem Countdown?', fr: 'À quoi sert le chargement parallèle pour un compte à rebours ?' },
      teile: [ts('T', 0, -100), sw('U', 0, -40), sw('L', 0, 20), sw('R', 0, 80), tl('G1', 'Pegel', 0, 180, { w: 1 }), tl('G2', 'Pegel', 0, 260, { w: 0 }), tl('A1', 'ZaehlerVR', 260, 40), tl('P1', 'Hex', 500, 40)],
      netze: [['T.y', 'A1.C'], ['U.y', 'A1.U'], ['L.y', 'A1.L'], ['R.y', 'A1.R'], ['G1.y', 'A1.D0', 'A1.D2'], ['G2.y', 'A1.D1', 'A1.D3'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: [...klick(0.1, 'U'), ...takte('T', 5, 0.2), ...klick(0.8, 'U'), ...takte('T', 2, 0.9), ...klick(1.2, 'L', 'L'), ...takte('T', 1, 1.5)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 4 }, { name: 'A1', groesse: 'pegel.Q2', wert: 1 }, { name: 'A1', groesse: 'pegel.Q0', wert: 0 }],
    }),
    // Zwei Dekaden, synchron: EN der Zehner = CO der Einer. 23 Takte → Einer 3, Zehner 2
    B({
      id: 'dekade-00-99', th: 'zaehler', st: 2, sb: 'f9.dekade', sw: ['Dekadenzähler', '00 bis 99', 'BCD', 'Übertrag', 'Kaskade', 'Aufwärtszähler'],
      titel: { de: 'Dekadenzähler 00 … 99', fr: 'Compteur décimal 00 … 99' },
      text: { de: 'Zwei BCD-Zähler am gleichen Takt bilden einen Zähler von 00 bis 99: Der Übertrag CO der Einerstelle (bei 9) gibt die Zehnerstelle frei. Tippe T und beobachte den Wechsel von 09 auf 10.', fr: 'Deux compteurs DCB sur la même horloge comptent de 00 à 99 : la retenue CO des unités (à 9) valide les dizaines. Appuie sur T et observe le passage de 09 à 10.' },
      frage: { de: 'Warum ist dieser Zähler synchron, obwohl er zwei Bausteine hat?', fr: 'Pourquoi ce compteur est-il synchrone bien qu’il ait deux blocs ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('G1', 'Pegel', 0, 160, { w: 1 }), tl('A1', 'Dekade', 260, 40), tl('A2', 'Dekade', 260, 320),
        tl('P1', 'BCD7', 520, 40), tl('P2', 'BCD7', 520, 320)],
      netze: [['T.y', 'A1.C', 'A2.C'], ['R.y', 'A1.R', 'A2.R'], ['G1.y', 'A1.E'], ['A1.CO', 'A2.E'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D']],
      ablauf: takte('T', 23),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 3 }, { name: 'P2', groesse: 'z.n', wert: 2 }, { name: 'A1', groesse: 'pegel.CO', wert: 0 }],
    }),
    // Vorwahl 0110 = 6 laden, rückwärts zählen; ODER über Q gibt den Takt nur bei n ≠ 0 frei.
    // 8 Takte: 6 → 5, 4, 3, 2, 1, 0 (nach 6 Takten), die letzten 2 Takte sind gesperrt → n = 0, Null-LED an
    B({
      id: 'vorwahlzaehler', th: 'zaehler', st: 3, sb: 'f9.vorwahl', sw: ['Vorwahlzähler', 'Countdown', 'Abwärtszähler', 'Rückwärts', 'Laden', 'Timer', 'Stückzahl'],
      titel: { de: 'Vorwahlzähler: Laden und rückwärts bis 0', fr: 'Compteur à présélection : chargement et décomptage jusqu’à 0' },
      text: { de: 'Mit W0 … W3 stellst du den Startwert ein, L lädt ihn in den Zähler, der dann rückwärts zählt. Das ODER-Glied über alle Bits gibt den Takt nur frei, solange der Stand nicht 0 ist; bei 0 bleibt der Zähler stehen und P2 meldet das Ende.', fr: 'Avec W0 … W3, tu règles la valeur de départ, L la charge dans le compteur qui décompte ensuite. La porte OU sur tous les bits ne laisse passer l’horloge que tant que l’état n’est pas 0 ; à 0, le compteur s’arrête et P2 signale la fin.' },
      frage: { de: 'Was würde ohne das ODER-Glied nach dem Stand 0 passieren?', fr: 'Que se passerait-il après l’état 0 sans la porte OU ?' },
      teile: [ts('T', 0, 0), tl('G1', 'Pegel', 0, 60, { w: 0 }), sw('L', 0, 100), sw('W0', 0, 180), sw('W1', 0, 220), sw('W2', 0, 260), sw('W3', 0, 300),
        tl('D1', 'UND2', 160, 20), tl('A1', 'ZaehlerVR', 300, 160), tl('P1', 'Hex', 560, 160), tl('D2', 'ODER4', 560, 420), tl('D3', 'NICHT', 760, 420), led('P2', 920, 420)],
      netze: [['T.y', 'D1.a'], ['D1.y', 'A1.C'], ['G1.y', 'A1.U', 'A1.R'], ['L.y', 'A1.L'], ['W0.y', 'A1.D0'], ['W1.y', 'A1.D1'], ['W2.y', 'A1.D2'], ['W3.y', 'A1.D3'],
        ['A1.Q0', 'P1.A', 'D2.a'], ['A1.Q1', 'P1.B', 'D2.b'], ['A1.Q2', 'P1.C', 'D2.c'], ['A1.Q3', 'P1.D', 'D2.d'], ['D2.y', 'D1.b', 'D3.a'], ['D3.y', 'P2.a']],
      ablauf: [...klick(0.1, 'W1', 'W2', 'L', 'L'), ...takte('T', 8, 0.6)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }],
    }),
    // Sekunden 00 … 59: Takt 50 Hz, Flanken bei 0,01 s + k·0,02 s; bis 1,5 s: 75 Flanken.
    // Einer 75 mod 10 = 5; Zehner zählen 7 Überträge, Rücksetzen bei 6 (Q1 ∧ Q2) → 7 mod 6 = 1 → Anzeige 15
    B({
      id: 'sekundenzaehler', th: 'zaehler', st: 3, sb: 'f9.modulo', sw: ['Sekundenzähler', '00 bis 59', 'Uhr', 'Modulo 6', 'Modulo 60', 'Dekadenzähler', 'Minute'],
      titel: { de: 'Sekundenzähler 00 … 59', fr: 'Compteur de secondes 00 … 59' },
      text: { de: 'Die Einerstelle zählt 0 … 9, die Zehnerstelle wird beim Stand 6 über das UND-Glied zurückgesetzt: Zusammen zählen sie 00 … 59. Der Takt läuft hier mit 50 Hz statt 1 Hz, damit man nicht eine Minute warten muss.', fr: 'Les unités comptent 0 … 9, les dizaines sont remises à zéro à l’état 6 par la porte ET : ensemble, elles comptent 00 … 59. L’horloge tourne ici à 50 Hz au lieu de 1 Hz pour ne pas devoir attendre une minute.' },
      frage: { de: 'Was folgt auf 59, und welche Stelle müsste man für die Minuten anhängen?', fr: 'Que vient-il après 59, et quel étage faudrait-il ajouter pour les minutes ?' },
      teile: [tl('G2', 'Takt', 0, 0, { f: 50 }), sw('R', 0, 80), tl('G1', 'Pegel', 0, 160, { w: 1 }), tl('D2', 'ODER2', 140, 380), tl('A1', 'Dekade', 300, 40), tl('A2', 'Dekade', 300, 320),
        tl('P1', 'BCD7', 560, 40), tl('P2', 'BCD7', 560, 320), tl('D1', 'UND2', 560, 540)],
      netze: [['G2.y', 'A1.C', 'A2.C'], ['R.y', 'A1.R', 'D2.a'], ['G1.y', 'A1.E'], ['A1.CO', 'A2.E'], ['D2.y', 'A2.R'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B', 'D1.a'], ['A2.Q2', 'P2.C', 'D1.b'], ['A2.Q3', 'P2.D'], ['D1.y', 'D2.b']],
      ablauf: [], dauer: 1.5,
      soll: [{ name: 'P1', groesse: 'z.n', wert: 5 }, { name: 'P2', groesse: 'z.n', wert: 1 }, { name: 'A2', groesse: 'z.n', wert: 1 }],
    }),
    // 000 … 999: Takt 100 Hz, Flanken bei 0,005 s + k·0,01 s; bis 1,23 s: 123 Flanken → 1, 2, 3
    B({
      id: 'dekade-000-999', th: 'zaehler', st: 3, sb: 'f9.dekade', sw: ['Dekadenzähler', '000 bis 999', 'BCD', 'Übertrag', 'Kaskade', 'dreistellig'],
      titel: { de: 'Dekadenzähler 000 … 999', fr: 'Compteur décimal 000 … 999' },
      text: { de: 'Drei BCD-Zähler am gleichen Takt: Jede Stelle gibt mit ihrem Übertrag CO die nächste frei. Der Taktgeber liefert 100 Hz, nach 1,23 s steht 123 auf der Anzeige.', fr: 'Trois compteurs DCB sur la même horloge : chaque étage valide le suivant par sa retenue CO. Le générateur fournit 100 Hz ; après 1,23 s, l’afficheur indique 123.' },
      frage: { de: 'Wann ist der Übertrag CO der Zehnerstelle 1?', fr: 'Quand la retenue CO des dizaines vaut-elle 1 ?' },
      teile: [tl('G2', 'Takt', 0, 0, { f: 100 }), sw('R', 0, 80), tl('G1', 'Pegel', 0, 160, { w: 1 }), tl('A1', 'Dekade', 260, 40), tl('A2', 'Dekade', 260, 320), tl('A3', 'Dekade', 260, 600),
        tl('P1', 'BCD7', 520, 40), tl('P2', 'BCD7', 520, 320), tl('P3', 'BCD7', 520, 600)],
      netze: [['G2.y', 'A1.C', 'A2.C', 'A3.C'], ['R.y', 'A1.R', 'A2.R', 'A3.R'], ['G1.y', 'A1.E'], ['A1.CO', 'A2.E'], ['A2.CO', 'A3.E'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D'],
        ['A3.Q0', 'P3.A'], ['A3.Q1', 'P3.B'], ['A3.Q2', 'P3.C'], ['A3.Q3', 'P3.D']],
      ablauf: [], dauer: 1.23,
      soll: [{ name: 'P1', groesse: 'z.n', wert: 3 }, { name: 'P2', groesse: 'z.n', wert: 2 }, { name: 'P3', groesse: 'z.n', wert: 1 }],
    }),

    // ================================================================ Register
    // Schieberegister: E = 1, 1 Takt → 0001; E = 0, 2 Takte → 0100: Q2 = 1, sonst 0
    B({
      id: 'lauflicht', th: 'register', st: 1, sb: 'f9.schiebe', sw: ['Schieberegister', 'Lauflicht', 'Schieben', 'Lichtpunkt'],
      titel: { de: 'Schieberegister als Lauflicht', fr: 'Registre à décalage en chenillard' },
      text: { de: 'Bei jeder Taktflanke rückt der Inhalt des Schieberegisters eine Stelle weiter, an Q0 wird der Pegel von E übernommen. Lege E für einen Takt auf 1 und lass den Lichtpunkt durchlaufen.', fr: 'À chaque front d’horloge, le contenu du registre avance d’une position ; Q0 reprend le niveau de E. Mets E à 1 pendant une impulsion et fais défiler le point lumineux.' },
      frage: { de: 'Wie entsteht ein endloses Lauflicht?', fr: 'Comment obtenir un chenillard sans fin ?' },
      teile: [sw('E', 0, -40), ts('T', 0, 40), sw('R', 0, 120), tl('A1', 'Schiebe', 220, 40), led('P1', 420, -20), led('P2', 420, 20), led('P3', 420, 60), led('P4', 420, 100)],
      netze: [['E.y', 'A1.DS'], ['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q0', 'P1.a'], ['A1.Q1', 'P2.a'], ['A1.Q2', 'P3.a'], ['A1.Q3', 'P4.a']],
      ablauf: [...klick(0.1, 'E'), ...takte('T', 1, 0.2), ...klick(0.4, 'E'), ...takte('T', 2, 0.5)],
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }, { name: 'A1', groesse: 'z.n', wert: 4 }],
    }),
    // Seriell ein, parallel aus: Bits 1, 0, 1, 1 nacheinander eingeschoben → n = ((1·2 + 0)·2 + 1)·2 + 1 = 11 = 1011₂ (Hex b)
    B({
      id: 'seriell-parallel', th: 'register', st: 1, sb: 'f9.schiebe', sw: ['Schieberegister', 'Seriell-Parallel-Wandler', 'seriell', 'parallel', 'Datenübertragung'],
      titel: { de: 'Schieberegister: seriell ein, parallel aus', fr: 'Registre à décalage : entrée série, sortie parallèle' },
      text: { de: 'Vier Bits kommen nacheinander über eine einzige Leitung E an und stehen nach vier Takten gleichzeitig an Q0 … Q3. Schiebe 1, 0, 1, 1 ein und lies das Ergebnis an der Hex-Anzeige ab.', fr: 'Quatre bits arrivent l’un après l’autre sur une seule ligne E et sont disponibles ensemble sur Q0 … Q3 après quatre impulsions. Fais entrer 1, 0, 1, 1 et lis le résultat sur l’afficheur hexadécimal.' },
      frage: { de: 'Welches Bit steht nach vier Takten an Q3, das erste oder das letzte?', fr: 'Quel bit se trouve sur Q3 après quatre impulsions, le premier ou le dernier ?' },
      teile: [sw('E', 0, 0), ts('T', 0, 40), tl('G1', 'Pegel', 0, 120, { w: 0 }), tl('A1', 'Schiebe', 220, 40), tl('P1', 'Hex', 440, 40)],
      netze: [['E.y', 'A1.DS'], ['T.y', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: [...klick(0.05, 'E'), ...takte('T', 1, 0.1), ...klick(0.25, 'E'), ...takte('T', 1, 0.3), ...klick(0.45, 'E'), ...takte('T', 2, 0.5)],
      soll: [{ name: 'P1', groesse: 'z.n', wert: 11 }, { name: 'A1', groesse: 'pegel.Q3', wert: 1 }, { name: 'A1', groesse: 'pegel.Q2', wert: 0 }],
    }),
    // Verzögerung: Takt 5 Hz, Flanken bei 0,1 s, 0,3 s, 0,5 s, 0,7 s, 0,9 s. E = 1 nur von 0,2 s bis 0,4 s → bei 0,3 s übernommen,
    // dann 0,5 / 0,7 / 0,9 s weitergeschoben → bei 1,0 s steht die 1 an Q3: n = 1000₂ = 8
    B({
      id: 'schieberegister-verzoegerung', th: 'register', st: 2, sb: 'f9.schiebe', sw: ['Schieberegister', 'Verzögerung', 'Zeitablaufdiagramm', 'Takte', 'Laufzeit'],
      titel: { de: 'Schieberegister als Verzögerung', fr: 'Registre à décalage en ligne à retard' },
      text: { de: 'Ein kurzer Impuls an E erscheint an Q3 genau vier Takte später. Vergleiche im Zeitablaufdiagramm die Spuren von E und Q3.', fr: 'Une brève impulsion sur E apparaît sur Q3 exactement quatre impulsions d’horloge plus tard. Compare dans le chronogramme les traces de E et de Q3.' },
      frage: { de: 'Wie lange ist die Verzögerung bei einem Takt von 5 Hz?', fr: 'Quelle est la durée du retard pour une horloge de 5 Hz ?' },
      teile: [sw('E', 0, 0), tl('G2', 'Takt', 0, 40, { f: 5 }), tl('G1', 'Pegel', 0, 120, { w: 0 }), tl('A1', 'Schiebe', 260, 40), tl('X1', 'Messpunkt', 120, -60), tl('X2', 'Messpunkt', 460, 100)],
      netze: [['E.y', 'A1.DS', 'X1.a'], ['G2.y', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q3', 'X2.a']],
      ablauf: klick(0.2, 'E', 'E'), dauer: 1.0,
      soll: [{ name: 'A1', groesse: 'z.n', wert: 8 }, { name: 'X2', groesse: 'z.v', wert: 1 }, { name: 'X1', groesse: 'z.v', wert: 0 }],
    }),
    // Ringzähler: Start während des 1. Takts → 0001; danach DS = Q3: 0010, 0100, 1000, 0001, 0010 (6 Takte) → n = 2
    B({
      id: 'ringzaehler', th: 'register', st: 2, sb: 'f9.ringzaehler', sw: ['Ringzähler', 'Schieberegister', 'Lauflicht', 'endlos', 'Rückführung', 'Teiler durch 4'],
      titel: { de: 'Ringzähler aus Schieberegister', fr: 'Compteur en anneau avec registre à décalage' },
      text: { de: 'Q3 ist über das ODER-Glied auf den Eingang zurückgeführt: Eine einmal eingeschobene 1 läuft endlos im Kreis. Halte Start während des ersten Takts gedrückt und tippe dann weiter T.', fr: 'Q3 est ramené sur l’entrée par la porte OU : un 1 introduit une fois tourne sans fin. Maintiens Start pendant la première impulsion puis continue d’appuyer sur T.' },
      frage: { de: 'Was passiert, wenn Start während zwei Takten gedrückt bleibt?', fr: 'Que se passe-t-il si Start reste appuyé pendant deux impulsions ?' },
      teile: [ts('S1', 0, 20), ts('T', 0, 100), tl('G1', 'Pegel', 0, 180, { w: 0 }), tl('D1', 'ODER2', 200, 40), tl('A1', 'Schiebe', 400, 100),
        led('P1', 620, 20), led('P2', 620, 60), led('P3', 620, 100), led('P4', 620, 140)],
      netze: [['S1.y', 'D1.a'], ['D1.y', 'A1.DS'], ['T.y', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q0', 'P1.a'], ['A1.Q1', 'P2.a'], ['A1.Q2', 'P3.a'], ['A1.Q3', 'P4.a', 'D1.b']],
      ablauf: [druck(0.1, 'S1'), ...takte('T', 1, 0.15), los(0.25, 'S1'), ...takte('T', 5, 0.3)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 2 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P4', groesse: 'z.an', wert: 0 }],
    }),
    // Johnson: DS = Q̅3. 0000 → 0001 → 0011 → 0111 → 1111 → 1110 (5 Takte) → n = 14
    B({
      id: 'johnson-zaehler', th: 'register', st: 2, sb: 'f9.ringzaehler', sw: ['Johnson-Zähler', 'Möbius-Zähler', 'Schieberegister', 'Teiler durch 8', 'Rückführung'],
      titel: { de: 'Johnson-Zähler', fr: 'Compteur Johnson' },
      text: { de: 'Wird Q3 negiert auf den Eingang zurückgeführt, füllt sich das Register mit Einsen und leert sich wieder: 8 Zustände mit nur 4 Flipflops. Jeder Ausgang hat ein Achtel der Taktfrequenz.', fr: 'Si Q3 est ramené inversé sur l’entrée, le registre se remplit de 1 puis se vide : 8 états avec seulement 4 bascules. Chaque sortie a un huitième de la fréquence d’horloge.' },
      frage: { de: 'Warum ändert sich bei jedem Takt nur ein einziges Bit?', fr: 'Pourquoi un seul bit change-t-il à chaque impulsion ?' },
      teile: [ts('T', 0, 100), tl('G1', 'Pegel', 0, 180, { w: 0 }), tl('D1', 'NICHT', 200, 40), tl('A1', 'Schiebe', 400, 100),
        led('P1', 620, 20), led('P2', 620, 60), led('P3', 620, 100), led('P4', 620, 140)],
      netze: [['D1.y', 'A1.DS'], ['T.y', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q0', 'P1.a'], ['A1.Q1', 'P2.a'], ['A1.Q2', 'P3.a'], ['A1.Q3', 'P4.a', 'D1.a']],
      ablauf: takte('T', 5),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 14 }, { name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P4', groesse: 'z.an', wert: 1 }],
    }),
    // Lauflicht vor/zurück: U = 1, 5 Takte → 5; U = 0, 2 Takte → 3 → Decoder Y3 = 1
    B({
      id: 'lauflicht-vor-rueck', th: 'register', st: 3, sb: 'f9.dec38', sw: ['Lauflicht', 'Vorwärts', 'Rückwärts', 'Vor-Rückwärtszähler', 'Decoder', '3 zu 8', 'Richtung'],
      titel: { de: 'Lauflicht vorwärts und rückwärts', fr: 'Chenillard dans les deux sens' },
      text: { de: 'Ein Vor-/Rückwärtszähler und ein 3-zu-8-Decoder lassen einen Lichtpunkt über acht LEDs wandern. Mit U wählst du die Laufrichtung, ohne den Lichtpunkt zu verlieren.', fr: 'Un compteur-décompteur et un décodeur 3 vers 8 font défiler un point lumineux sur huit LED. U choisit le sens de défilement sans perdre le point lumineux.' },
      frage: { de: 'Warum lässt sich das mit dem einfachen Schieberegister nicht so leicht bauen?', fr: 'Pourquoi est-ce moins simple à réaliser avec le registre à décalage simple ?' },
      teile: [ts('T', 0, 20), sw('U', 0, 60), tl('G1', 'Pegel', 0, 180, { w: 0 }), tl('A1', 'ZaehlerVR', 260, 160), tl('D1', 'Dec38', 560, 140),
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => led('P' + (k + 1), 760, 40 * k))],
      netze: [['T.y', 'A1.C'], ['U.y', 'A1.U'], ['G1.y', 'A1.D0', 'A1.L', 'A1.R', 'A1.D1', 'A1.D2', 'A1.D3'], ['A1.Q0', 'D1.A0'], ['A1.Q1', 'D1.A1'], ['A1.Q2', 'D1.A2'],
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ['D1.Y' + k, 'P' + (k + 1) + '.a'])],
      ablauf: [...klick(0.05, 'U'), ...takte('T', 5, 0.1), ...klick(0.65, 'U'), ...takte('T', 2, 0.7)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 3 }, { name: 'D1', groesse: 'pegel.Y3', wert: 1 }, { name: 'P4', groesse: 'z.an', wert: 1 }],
    }),

    // ================================================================ Anwendungen
    // Code 1010 (B1 = B3 = 1 fest): A1, A3 ein → A = 1010 = B → A=B = 1; Taster S1 gedrückt → Türöffner P1 = 1
    B({
      id: 'zugangscode', th: 'anw', st: 2, sb: 'f9.vergl4', sw: ['Zugangscode', 'Codeschloss', 'Vergleicher', 'Türöffner', 'Sicherheit', 'UND'],
      titel: { de: 'Zugangscode mit Vergleicher', fr: 'Code d’accès avec comparateur' },
      text: { de: 'Der eingestellte Code A3 … A0 wird mit dem festen Code 1010 an B verglichen. Nur wenn beide gleich sind und der Taster S1 gedrückt wird, zieht der Türöffner P1 an.', fr: 'Le code réglé A3 … A0 est comparé au code fixe 1010 sur B. La gâche P1 n’est actionnée que si les deux sont égaux et que le bouton S1 est appuyé.' },
      frage: { de: 'Wie viele Versuche braucht man höchstens, um den Code zu erraten?', fr: 'Combien d’essais faut-il au maximum pour deviner le code ?' },
      teile: [sw('A0', 0, 20), sw('A1', 0, 60), sw('A2', 0, 100), sw('A3', 0, 140), tl('G2', 'Pegel', 0, 180, { w: 0 }), tl('G1', 'Pegel', 0, 220, { w: 1 }), ts('S1', 0, 360),
        tl('D1', 'Vergl4', 260, 160), tl('D2', 'UND2', 480, 180), led('P2', 480, 80), led('P1', 640, 180)],
      netze: [['A0.y', 'D1.A0'], ['A1.y', 'D1.A1'], ['A2.y', 'D1.A2'], ['A3.y', 'D1.A3'], ['G2.y', 'D1.B0', 'D1.B2'], ['G1.y', 'D1.B1', 'D1.B3'],
        ['D1.GL', 'D2.a', 'P2.a'], ['S1.y', 'D2.b'], ['D2.y', 'P1.a']],
      ablauf: [...klick(0.1, 'A1', 'A3'), druck(0.4, 'S1')],
      soll: [{ name: 'D1', groesse: 'pegel.GL', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Ampel: Zählerstand n = Q1 Q0: 0 Rot, 1 Rot+Gelb, 2 Grün, 3 Gelb. Rot = Q̅1, Gelb = Q0, Grün = Q1 ∧ Q̅0.
    // 6 Takte → n = 6 = 0110₂ → Q1 = 1, Q0 = 0: Rot 0, Gelb 0, Grün 1
    B({
      id: 'ampel', th: 'anw', st: 2, sb: 'f9.zaehlerV', sw: ['Ampel', 'Ampelsteuerung', 'Verkehrsampel', 'Zähler', 'Ablaufsteuerung'],
      titel: { de: 'Ampelsteuerung mit Zähler', fr: 'Commande de feux avec compteur' },
      text: { de: 'Die beiden unteren Zählerbits durchlaufen 0, 1, 2, 3 für Rot, Rot-Gelb, Grün und Gelb. Rot = Q̅1, Gelb = Q0, Grün = Q1 ∧ Q̅0; tippe T und verfolge die Ampelphasen.', fr: 'Les deux bits de poids faible du compteur parcourent 0, 1, 2, 3 pour rouge, rouge-jaune, vert et jaune. Rouge = Q̅1, jaune = Q0, vert = Q1 ∧ Q̅0 ; appuie sur T et suis les phases.' },
      frage: { de: 'Wie müsste man die Schaltung ändern, damit Grün doppelt so lang leuchtet?', fr: 'Comment modifier le montage pour que le vert dure deux fois plus longtemps ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('A1', 'ZaehlerV', 220, 40), tl('D1', 'NICHT', 440, -40), tl('D2', 'NICHT', 440, 60), tl('D3', 'UND2', 640, 120),
        led('P1', 820, -40), led('P2', 820, 40), led('P3', 820, 120), tl('X1', 'Messpunkt', 400, 200), tl('X2', 'Messpunkt', 400, 260)],
      netze: [['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q1', 'D1.a', 'D3.a', 'X2.a'], ['A1.Q0', 'D2.a', 'P2.a', 'X1.a'], ['D1.y', 'P1.a'], ['D2.y', 'D3.b'], ['D3.y', 'P3.a']],
      ablauf: takte('T', 6),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Stoppuhr: Takt 10 Hz (Flanken 0,05 s + k·0,1 s). Start 0,1 s, Stopp 0,82 s → freigegeben für 0,15 … 0,75 s = 7 Flanken → 0,7 s
    B({
      id: 'stoppuhr', th: 'anw', st: 3, sb: 'f9.dekade', sw: ['Stoppuhr', 'Start', 'Stopp', 'Reset', 'Zeitmessung', 'Dekadenzähler', 'RS-Flipflop'],
      titel: { de: 'Stoppuhr mit Start, Stopp und Rücksetzen', fr: 'Chronomètre avec marche, arrêt et remise à zéro' },
      text: { de: 'Start setzt das RS-Flipflop, dessen Ausgang die Zehntelstelle freigibt; Stopp setzt es zurück und hält die Anzeige an. Der Taktgeber liefert 10 Hz, die Anzeige zeigt also Sekunden und Zehntelsekunden; R stellt auf 0.', fr: 'Marche met la bascule RS à 1, sa sortie valide les dixièmes ; Arrêt la remet à 0 et fige l’affichage. Le générateur fournit 10 Hz, l’affichage indique donc secondes et dixièmes ; R remet à 0.' },
      frage: { de: 'Wie genau misst diese Stoppuhr höchstens?', fr: 'Quelle est la précision maximale de ce chronomètre ?' },
      teile: [tl('G1', 'Takt', 0, 0, { f: 10 }), ts('S1', 0, 40), ts('S2', 0, 80), sw('R', 0, 160), tl('K1', 'RS', 200, 60), tl('A1', 'Dekade', 460, 40), tl('A2', 'Dekade', 460, 320),
        tl('P1', 'BCD7', 720, 40), tl('P2', 'BCD7', 720, 320)],
      netze: [['G1.y', 'A1.C', 'A2.C'], ['S1.y', 'K1.S'], ['S2.y', 'K1.R'], ['R.y', 'A1.R', 'A2.R'], ['K1.Q', 'A1.E'], ['A1.CO', 'A2.E'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D']],
      ablauf: [...takte('S1', 1, 0.1), ...takte('S2', 1, 0.82)], dauer: 1.0,
      soll: [{ name: 'A1', groesse: 'z.n', wert: 7 }, { name: 'P2', groesse: 'z.n', wert: 0 }, { name: 'K1', groesse: 'z.q', wert: 0 }],
    }),
    // Fußgängerampel: Takt 2 Hz (Flanken 0,25 / 0,75 / 1,25 / 1,75 s). F bei 0,1 s → K1 = 1 gibt den Zähler frei.
    // 0,25 s → n = 1, 0,75 s → n = 2. Bei 1,0 s: Q1 = 1, Q0 = 0 → Auto rot, Fußgänger grün; Auto grün = NOR(Q0, Q1) = 0
    // (bei n = 4 setzt Q2 Zähler und Anforderung zurück → Grundstellung)
    B({
      id: 'ampel-fussgaenger', th: 'anw', st: 3, sb: 'f9.dekade', sw: ['Ampel', 'Fußgängerampel', 'Bedarfsampel', 'Anforderung', 'RS-Flipflop', 'Zähler'],
      titel: { de: 'Fußgängerampel mit Anforderung', fr: 'Feu piéton sur demande' },
      text: { de: 'Ohne Anforderung haben die Autos Grün. Der Taster F setzt das RS-Flipflop, das den Zähler freigibt: Gelb, Fußgänger grün, Rot-Gelb; beim Stand 4 setzt Q2 Zähler und Anforderung zurück.', fr: 'Sans demande, les voitures ont le vert. Le bouton F met la bascule RS à 1, ce qui valide le compteur : jaune, piétons au vert, rouge-jaune ; à l’état 4, Q2 remet le compteur et la demande à zéro.' },
      frage: { de: 'Was passiert, wenn F während der Grünphase der Fußgänger nochmals gedrückt wird?', fr: 'Que se passe-t-il si F est de nouveau appuyé pendant le vert piétons ?' },
      teile: [tl('G1', 'Takt', 0, 0, { f: 2 }), ts('F', 0, 100), tl('K1', 'RS', 200, 120), tl('A1', 'Dekade', 440, 40),
        tl('D1', 'NOR2', 700, -60), tl('D2', 'NICHT', 700, 60), tl('D3', 'UND2', 880, 100), tl('D4', 'NICHT', 1060, 200),
        led('P1', 1220, -140), led('P2', 1220, -100), led('P3', 1220, -60), led('P4', 1220, 100), led('P5', 1220, 200)],
      netze: [['G1.y', 'A1.C'], ['F.y', 'K1.S'], ['K1.Q', 'A1.E'], ['A1.Q2', 'A1.R', 'K1.R'],
        ['A1.Q0', 'D1.a', 'D2.a', 'P2.a'], ['A1.Q1', 'D1.b', 'D3.a', 'P1.a'], ['D1.y', 'P3.a'], ['D2.y', 'D3.b'], ['D3.y', 'P4.a', 'D4.a'], ['D4.y', 'P5.a']],
      ablauf: takte('F', 1, 0.1), dauer: 1.0,
      soll: [{ name: 'A1', groesse: 'z.n', wert: 2 }, { name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 0 }, { name: 'P4', groesse: 'z.an', wert: 1 }],
    }),
    // Elektronischer Würfel: Takt 50 Hz (Flanken 0,01 s + k·0,02 s) über UND mit S1. S1 gedrückt 0,1 … 0,3 s → Flanken 0,11 … 0,29 s = 10
    // → 10 mod 6 = 4 → 5 Augen (a = 1, b = 1, c = 1, d = 0)
    B({
      id: 'wuerfel', th: 'anw', st: 3, sb: 'f9.wuerfel', sw: ['Würfel', 'elektronischer Würfel', 'Zufall', 'Taktgeber', 'Modulo 6', 'Würfelanzeige'],
      titel: { de: 'Elektronischer Würfel', fr: 'Dé électronique' },
      text: { de: 'Solange S1 gedrückt ist, lässt das UND-Glied den schnellen Takt zum Zähler durch, der 0 … 5 durchläuft. Beim Loslassen bleibt er auf einem nicht vorhersehbaren Stand stehen, der Decoder zeigt die Würfelaugen.', fr: 'Tant que S1 est appuyé, la porte ET laisse passer l’horloge rapide vers le compteur, qui parcourt 0 … 5. Au relâchement, il s’arrête sur un état imprévisible et le décodeur affiche les points du dé.' },
      frage: { de: 'Warum ist das Ergebnis praktisch zufällig, obwohl die Schaltung genau festgelegt ist?', fr: 'Pourquoi le résultat est-il pratiquement aléatoire alors que le montage est entièrement déterminé ?' },
      teile: [tl('G1', 'Takt', 0, 40, { f: 50 }), ts('S1', 0, 100), tl('D7', 'UND2', 220, 60), ...wuerfelTeile], netze: [['G1.y', 'D7.a'], ['S1.y', 'D7.b'], ['D7.y', 'A1.C'], ...wuerfelNetze],
      ablauf: [druck(0.1, 'S1'), los(0.3, 'S1')], dauer: 0.4,
      soll: [{ name: 'A1', groesse: 'z.n', wert: 4 }, { name: 'P1', groesse: 'z.augen', wert: 5 }, { name: 'D3', groesse: 'pegel.y', wert: 1 }],
    }),
    // Schrittkette: S0 → Schritt 1; B1 → Schritt 2 (löscht 1); B2 → Schritt 3 (löscht 2) → K3 = 1, K1 = K2 = 0
    B({
      id: 'schrittkette', th: 'anw', st: 3, sb: 'f9.schrittkette', sw: ['Schrittkette', 'Ablaufsteuerung', 'GRAFCET', 'RS-Flipflop', 'Weiterschaltbedingung', 'Schritt'],
      titel: { de: 'Schrittkette mit drei Schritten', fr: 'Séquenceur à trois étapes' },
      text: { de: 'Jeder Schritt ist ein RS-Flipflop: Er wird gesetzt, wenn der vorige Schritt aktiv ist und die Weiterschaltbedingung (B1, B2) erfüllt ist, und vom folgenden Schritt zurückgesetzt. S0 startet die Kette, B3 beendet Schritt 3.', fr: 'Chaque étape est une bascule RS : elle est mise à 1 si l’étape précédente est active et la réceptivité (B1, B2) vraie, et remise à 0 par l’étape suivante. S0 démarre la séquence, B3 termine l’étape 3.' },
      frage: { de: 'Was passiert, wenn man B2 drückt, solange Schritt 1 aktiv ist?', fr: 'Que se passe-t-il si l’on appuie sur B2 pendant que l’étape 1 est active ?' },
      teile: [ts('S0', 0, 20), ts('B1', 0, 180), ts('B2', 0, 340), ts('B3', 0, 500), tl('K1', 'RS', 200, 40), tl('D1', 'UND2', 400, 160), tl('K2', 'RS', 600, 200), tl('D2', 'UND2', 800, 320), tl('K3', 'RS', 1000, 360),
        led('P1', 400, -60), led('P2', 800, 100), led('P3', 1200, 340)],
      netze: [['S0.y', 'K1.S'], ['K1.Q', 'D1.a', 'P1.a'], ['B1.y', 'D1.b'], ['D1.y', 'K2.S'], ['K2.Q', 'D2.a', 'P2.a', 'K1.R'], ['B2.y', 'D2.b'], ['D2.y', 'K3.S'], ['K3.Q', 'P3.a', 'K2.R'], ['B3.y', 'K3.R']],
      ablauf: [...takte('S0', 1, 0.1), ...takte('B1', 1, 0.3), ...takte('B2', 1, 0.5)],
      soll: [{ name: 'K3', groesse: 'z.q', wert: 1 }, { name: 'K1', groesse: 'z.q', wert: 0 }, { name: 'K2', groesse: 'z.q', wert: 0 }],
    }),

    // ================================================================ Ergänzungen der Bibliothek (Grundglieder bis Anwendungen)
    // Zeitablauf aller Grundglieder: A = Takt 1 Hz, B = Takt 2 Hz → in jeder Sekunde die Zeilen 00, 01, 10, 11 der Wahrheitstabelle.
    // t = 0,6 s: A = 1 (Bruchteil 0,6 ≥ 0,5), B = 0 (Bruchteil 1,2 → 0,2 < 0,5) → UND 0, ODER 1, NAND 1, NOR 0, XOR 1, XNOR 0
    B({
      id: 'grundglieder-zeitablauf', th: 'grund', st: 1, sb: 'f9.zeitablauf', sw: ['Zeitablaufdiagramm', 'Impulsdiagramm', 'Grundglieder', 'Wahrheitstabelle', 'UND', 'ODER', 'NAND', 'NOR', 'XOR', 'XNOR', 'Taktgeber'],
      titel: { de: 'Alle Grundglieder im Zeitablaufdiagramm', fr: 'Toutes les portes de base dans le chronogramme' },
      text: { de: 'Zwei Taktgeber mit 1 Hz und 2 Hz liefern A und B; in jeder Sekunde laufen so die vier Zeilen 00, 01, 10, 11 der Wahrheitstabelle durch. Die Messpunkte zeichnen UND, ODER, NAND, NOR, XOR und XNOR übereinander auf: Lies die Wahrheitstabelle jedes Glieds aus dem Zeitablaufdiagramm ab.', fr: 'Deux générateurs à 1 Hz et 2 Hz fournissent A et B ; chaque seconde, les quatre lignes 00, 01, 10, 11 de la table de vérité défilent. Les points de mesure tracent ET, OU, NON-ET, NON-OU, OU exclusif et NON-OU exclusif les uns sous les autres : lis la table de vérité de chaque porte dans le chronogramme.' },
      frage: { de: 'Welche beiden Spuren sind in jedem Augenblick genau entgegengesetzt?', fr: 'Quelles traces sont exactement opposées à chaque instant ?' },
      teile: [tl('A', 'Takt', 0, 100, { f: 1 }), tl('B', 'Takt', 0, 340, { f: 2 }), tl('X1', 'Messpunkt', 140, -100), tl('X2', 'Messpunkt', 140, 540),
        ...['UND2', 'ODER2', 'NAND2', 'NOR2', 'XOR2', 'XNOR2'].map((typ, k) => tl('D' + (k + 1), typ, 300, -20 + 100 * k)),
        ...[3, 4, 5, 6, 7, 8].map((k) => tl('X' + k, 'Messpunkt', 480, -20 + 100 * (k - 3)))],
      netze: [['A.y', 'D1.a', 'D2.a', 'D3.a', 'D4.a', 'D5.a', 'D6.a', 'X1.a'], ['B.y', 'D1.b', 'D2.b', 'D3.b', 'D4.b', 'D5.b', 'D6.b', 'X2.a'],
        ...[1, 2, 3, 4, 5, 6].map((k) => ['D' + k + '.y', 'X' + (k + 2) + '.a'])],
      ablauf: [], dauer: 0.6,
      soll: [{ name: 'X3', groesse: 'z.v', wert: 0 }, { name: 'X4', groesse: 'z.v', wert: 1 }, { name: 'X5', groesse: 'z.v', wert: 1 }, { name: 'X6', groesse: 'z.v', wert: 0 },
        { name: 'X7', groesse: 'z.v', wert: 1 }, { name: 'X8', groesse: 'z.v', wert: 0 }, { name: 'X1', groesse: 'z.v', wert: 1 }],
    }),
    // NOR aus NAND: D1 = A̅, D2 = B̅, D3 = Überstrich(A̅ ∧ B̅) = A ∨ B, D4 = Überstrich(D3) = Überstrich(A ∨ B).
    // B ein und wieder aus → A = B = 0: D1 = D2 = 1, D3 = 0, D4 = 1
    B({
      id: 'nor-aus-nand', th: 'grund', st: 2, sb: 'f9.universal', sw: ['NOR', 'NAND', 'NAND-Technik', 'Universalglied', 'De Morgan'],
      titel: { de: 'NOR nur aus NAND-Gliedern', fr: 'Porte NON-OU avec des portes NON-ET seulement' },
      text: { de: 'Die ODER-Schaltung aus drei NAND-Gliedern bekommt ein viertes NAND als NICHT dahinter: Zusammen ergibt das Überstrich(A ∨ B). Damit sind NICHT, UND, ODER, NAND und NOR allein aus NAND-Gliedern gebaut.', fr: 'Le montage OU à trois portes NON-ET est suivi d’une quatrième porte NON-ET montée en NON : l’ensemble donne le complément de A ∨ B. NON, ET, OU, NON-ET et NON-OU sont ainsi réalisés uniquement avec des portes NON-ET.' },
      frage: { de: 'Wie viele NAND-Glieder braucht ein NOR mit drei Eingängen?', fr: 'Combien de portes NON-ET faut-il pour un NON-OU à trois entrées ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NAND2', 200, 0), tl('D2', 'NAND2', 200, 160), tl('D3', 'NAND2', 400, 80), tl('D4', 'NAND2', 600, 80), led('P1', 760, 80)],
      netze: [['A.y', 'D1.a', 'D1.b'], ['B.y', 'D2.a', 'D2.b'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'D4.a', 'D4.b'], ['D4.y', 'P1.a']], ablauf: klick(0.1, 'B', 'B'),
      soll: [{ name: 'D3', groesse: 'pegel.y', wert: 0 }, { name: 'D4', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // NAND aus NOR: D1 = A̅, D2 = B̅, D3 = Überstrich(A̅ ∨ B̅) = A ∧ B, D4 = Überstrich(A ∧ B). A = B = 1: D1 = D2 = 0, D3 = 1, D4 = 0
    B({
      id: 'nand-aus-nor', th: 'grund', st: 2, sb: 'f9.universal', sw: ['NAND', 'NOR', 'NOR-Technik', 'Universalglied', 'De Morgan'],
      titel: { de: 'NAND nur aus NOR-Gliedern', fr: 'Porte NON-ET avec des portes NON-OU seulement' },
      text: { de: 'Drei NOR-Glieder bilden nach De Morgan A ∧ B, das vierte NOR negiert das Ergebnis. So entsteht ein NAND allein aus NOR-Gliedern; schalte A und B in allen vier Kombinationen.', fr: 'Trois portes NON-OU forment A ∧ B d’après De Morgan, la quatrième inverse le résultat. On obtient ainsi une porte NON-ET uniquement avec des portes NON-OU ; essaie les quatre combinaisons de A et B.' },
      frage: { de: 'Welche Zwischenleitung führt das UND-Ergebnis?', fr: 'Quelle liaison intermédiaire porte le résultat ET ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NOR2', 200, 0), tl('D2', 'NOR2', 200, 160), tl('D3', 'NOR2', 400, 80), tl('D4', 'NOR2', 600, 80), led('P1', 760, 80)],
      netze: [['A.y', 'D1.a', 'D1.b'], ['B.y', 'D2.a', 'D2.b'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'D4.a', 'D4.b'], ['D4.y', 'P1.a']], ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'D3', groesse: 'pegel.y', wert: 1 }, { name: 'D4', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),
    // XNOR aus vier NOR: N1 = Überstrich(A ∨ B), N2 = Überstrich(A ∨ N1), N3 = Überstrich(B ∨ N1), Y = Überstrich(N2 ∨ N3).
    // A = 1, B = 0: N1 = 0, N2 = 0, N3 = 1, Y = 0 (A und B verschieden → Äquivalenz 0)
    B({
      id: 'xnor-aus-nor', th: 'grund', st: 3, sb: 'f9.universal', sw: ['XNOR', 'Äquivalenz', 'NOR', 'NOR-Technik', 'Universalglied'],
      titel: { de: 'XNOR aus vier NOR-Gliedern', fr: 'NON-OU exclusif avec quatre portes NON-OU' },
      text: { de: 'Spiegelbildlich zum XOR aus vier NAND ergeben vier NOR-Glieder ein XNOR (Äquivalenz). Verfolge die Zwischenpegel für alle vier Kombinationen; ein fünftes NOR als NICHT machte daraus ein XOR.', fr: 'Symétriquement au OU exclusif à quatre portes NON-ET, quatre portes NON-OU donnent un NON-OU exclusif (équivalence). Suis les niveaux intermédiaires pour les quatre combinaisons ; une cinquième porte NON-OU montée en NON en ferait un OU exclusif.' },
      frage: { de: 'Welchen Pegel hat D1 bei A = B = 0?', fr: 'Quel est le niveau de D1 pour A = B = 0 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NOR2', 200, 80), tl('D2', 'NOR2', 400, 0), tl('D3', 'NOR2', 400, 160), tl('D4', 'NOR2', 600, 80), led('P1', 760, 80)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D3.b'], ['D1.y', 'D2.b', 'D3.a'], ['D2.y', 'D4.a'], ['D3.y', 'D4.b'], ['D4.y', 'P1.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'D3', groesse: 'pegel.y', wert: 1 }, { name: 'D4', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),
    // KV-Tafel Segment e (BCD, Gewichte A = 1, B = 2, C = 4, D = 8): e = 1 bei 0, 2, 6, 8; 10 … 15 sind Redundanzen (×).
    // Zusammenfassung im KV-Diagramm: e = A̅ ∧ B ∨ A̅ ∧ C̅. Stand 6 (B = C = 1): A̅ ∧ B = 1 → e = 1; A̅ ∧ C̅ = 0
    B({
      id: 'kv-segment-e', th: 'netz', st: 3, sb: 'f9.kv', sw: ['KV-Diagramm', 'KV-Tafel', 'Karnaugh', 'Redundanz', 'don’t care', '7-Segment', 'Vereinfachung', 'Schaltnetz-Entwurf'],
      titel: { de: 'KV-Tafel mit Redundanzen: Segment e', fr: 'Tableau de Karnaugh avec indifférences : segment e' },
      text: { de: 'Segment e einer 7-Segment-Anzeige leuchtet bei den Ziffern 0, 2, 6 und 8. Die Pseudotetraden 10 … 15 kommen nicht vor und dürfen im KV-Diagramm beliebig gesetzt werden; so bleibt e = A̅ ∧ B ∨ A̅ ∧ C̅ übrig, ganz ohne D. Stelle alle Ziffern ein und vergleiche P2 mit Segment e der Anzeige.', fr: 'Le segment e d’un afficheur 7 segments s’allume pour les chiffres 0, 2, 6 et 8. Les pseudo-tétrades 10 … 15 n’apparaissent pas et peuvent être choisies librement dans le tableau de Karnaugh ; il reste e = A̅ ∧ B ∨ A̅ ∧ C̅, sans D. Règle tous les chiffres et compare P2 au segment e de l’afficheur.' },
      frage: { de: 'Wie lautet e ohne Ausnutzen der Redundanzen?', fr: 'Quelle serait l’équation de e sans exploiter les indifférences ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 160), sw('D', 0, 240), tl('D1', 'NICHT', 220, 0), tl('D2', 'NICHT', 220, 160), tl('D3', 'UND2', 420, 40), tl('D4', 'UND2', 420, 180),
        tl('D5', 'ODER2', 620, 100), led('P2', 780, 100), tl('P1', 'BCD7', 520, 440)],
      netze: [['A.y', 'D1.a', 'P1.A'], ['B.y', 'D3.b', 'P1.B'], ['C.y', 'D2.a', 'P1.C'], ['D.y', 'P1.D'], ['D1.y', 'D3.a', 'D4.a'], ['D2.y', 'D4.b'], ['D3.y', 'D5.a'], ['D4.y', 'D5.b'], ['D5.y', 'P2.a']],
      ablauf: klick(0.1, 'B', 'C'),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 6 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'D3', groesse: 'pegel.y', wert: 1 }, { name: 'D4', groesse: 'pegel.y', wert: 0 }],
    }),
    // 3 aus 4: Y = A∧B∧C ∨ A∧B∧D ∨ A∧C∧D ∨ B∧C∧D (vier Blöcke im KV-Diagramm). A, B, D ein → A∧B∧D = 1 → Y = 1; A∧B∧C = 0
    B({
      id: 'mehrheit-3-aus-4', th: 'netz', st: 2, sb: 'f9.kv', sw: ['Mehrheit', '3 aus 4', 'KV-Diagramm', 'Abstimmung', 'Majorität', 'UND', 'ODER'],
      titel: { de: 'Mehrheitsschaltung 3 aus 4', fr: 'Circuit majoritaire 3 sur 4' },
      text: { de: 'Die LED leuchtet, wenn mindestens drei der vier Schalter auf 1 stehen. Im KV-Diagramm liegen die fünf Einsen in vier Dreierblöcken; jeder Block ist ein UND-Glied mit drei Eingängen, das ODER fasst sie zusammen.', fr: 'La LED s’allume si au moins trois des quatre interrupteurs sont à 1. Dans le tableau de Karnaugh, les cinq 1 forment quatre groupements ; chaque groupement est une porte ET à trois entrées, la porte OU les réunit.' },
      frage: { de: 'Warum gibt es keinen größeren Block als drei Variablen?', fr: 'Pourquoi n’y a-t-il pas de groupement plus grand ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 120), sw('C', 0, 240), sw('D', 0, 360), tl('D1', 'UND3', 280, -20), tl('D2', 'UND3', 280, 120), tl('D3', 'UND3', 280, 260), tl('D4', 'UND3', 280, 400),
        tl('D5', 'ODER4', 500, 190), led('P1', 660, 190)],
      netze: [['A.y', 'D1.a', 'D2.a', 'D3.a'], ['B.y', 'D1.b', 'D2.b', 'D4.a'], ['C.y', 'D1.c', 'D3.b', 'D4.b'], ['D.y', 'D2.c', 'D3.c', 'D4.c'],
        ['D1.y', 'D5.a'], ['D2.y', 'D5.b'], ['D3.y', 'D5.c'], ['D4.y', 'D5.d'], ['D5.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'B', 'D'),
      soll: [{ name: 'D2', groesse: 'pegel.y', wert: 1 }, { name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Multiplexer als Funktionsgeber: S0 = A, S1 = B wählen D0 = 0, D1 = C, D2 = C, D3 = 1 → Y = Mehrheit(A, B, C).
    // A = 1, B = 0, C = 1 → Kanal 1 → Y = C = 1
    B({
      id: 'mux-schaltfunktion', th: 'netz', st: 3, sb: 'f9.mux41', sw: ['Multiplexer', 'Schaltfunktion', 'Funktionsgeber', 'Mehrheit', 'Datenselektor'],
      titel: { de: 'Schaltfunktion mit einem Multiplexer', fr: 'Fonction logique réalisée avec un multiplexeur' },
      text: { de: 'A und B wählen einen der vier Dateneingänge, an denen 0, C, C und 1 liegen. So bildet ein einziger 4-zu-1-Multiplexer die Mehrheitsfunktion 2 aus 3 ganz ohne weitere Glieder. Vergleiche mit der Wahrheitstabelle der Mehrheitsschaltung.', fr: 'A et B choisissent une des quatre entrées de données, qui reçoivent 0, C, C et 1. Un seul multiplexeur 4 vers 1 réalise ainsi la fonction majorité 2 sur 3 sans autre porte. Compare avec la table de vérité du circuit majoritaire.' },
      frage: { de: 'Was müsste an D0 … D3 liegen, damit Y = A ⊕ B ⊕ C wird?', fr: 'Que faudrait-il appliquer sur D0 … D3 pour obtenir Y = A ⊕ B ⊕ C ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 40), tl('G1', 'Pegel', 0, 120, { w: 0 }), sw('C', 0, 200), tl('G2', 'Pegel', 0, 280, { w: 1 }), tl('D1', 'MUX4', 260, 100), led('P1', 460, 100)],
      netze: [['A.y', 'D1.S0'], ['B.y', 'D1.S1'], ['G1.y', 'D1.D0'], ['C.y', 'D1.D1', 'D1.D2'], ['G2.y', 'D1.D3'], ['D1.Y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.Y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Codierer 1 … 7 → Dualzahl: A0 = 1 ∨ 3 ∨ 5 ∨ 7, A1 = 2 ∨ 3 ∨ 6 ∨ 7, A2 = 4 ∨ 5 ∨ 6 ∨ 7. Taste 6 → 110₂: A0 = 0, A1 = 1, A2 = 1
    B({
      id: 'codierer-dezimal-dual', th: 'code', st: 1, sb: 'f9.codierer', sw: ['Codierer', 'Encoder', 'Tastatur', 'Dezimal', 'Dualzahl', 'ODER'],
      titel: { de: 'Codierer: Taste 1 … 7 als Dualzahl', fr: 'Codeur : touche 1 … 7 en nombre binaire' },
      text: { de: 'Jede der sieben Tasten erscheint als dreistellige Dualzahl an P3 P2 P1. Ein Ausgangsbit ist das ODER aller Tasten, in deren Dualzahl diese Stelle 1 ist. Drücke die Tasten nacheinander und lies die Dualzahl ab.', fr: 'Chacune des sept touches apparaît comme nombre binaire à trois chiffres sur P3 P2 P1. Un bit de sortie est le OU de toutes les touches dont le nombre binaire a un 1 à cette position. Appuie sur les touches l’une après l’autre et lis le nombre binaire.' },
      frage: { de: 'Was zeigt der Codierer, wenn 3 und 4 gleichzeitig gedrückt sind?', fr: 'Qu’affiche le codeur si 3 et 4 sont appuyés en même temps ?' },
      teile: [...[1, 2, 3, 4, 5, 6, 7].map((k) => sw('S' + k, 0, 60 * (k - 1))), tl('D1', 'ODER4', 320, 20), tl('D2', 'ODER4', 320, 180), tl('D3', 'ODER4', 320, 340),
        led('P1', 480, 20), led('P2', 480, 180), led('P3', 480, 340)],
      netze: [['S1.y', 'D1.a'], ['S2.y', 'D2.a'], ['S3.y', 'D1.b', 'D2.b'], ['S4.y', 'D3.a'], ['S5.y', 'D1.c', 'D3.b'], ['S6.y', 'D2.c', 'D3.c'], ['S7.y', 'D1.d', 'D2.d', 'D3.d'],
        ['D1.y', 'P1.a'], ['D2.y', 'P2.a'], ['D3.y', 'P3.a']],
      ablauf: klick(0.1, 'S6'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Sender: P = A ⊕ B ⊕ C; A = B = 1, C = 0 → P = 0. Störung F kippt A auf der Leitung: A' = A ⊕ F = 0.
    // Empfänger: A' ⊕ B ⊕ C ⊕ P = 0 ⊕ 1 ⊕ 0 ⊕ 0 = 1 → Fehler gemeldet
    B({
      id: 'paritaet-sender-empfaenger', th: 'netz', st: 3, sb: 'f9.paritaet', sw: ['Parität', 'Paritätsgenerator', 'Paritätsprüfer', 'Übertragung', 'Fehlererkennung', 'XOR', 'Störung'],
      titel: { de: 'Paritätsbit: Sender, Leitung und Empfänger', fr: 'Bit de parité : émetteur, ligne et récepteur' },
      text: { de: 'Der Sender bildet aus A, B und C das Paritätsbit P (gerade Parität). Auf der Leitung kann der Schalter F das Bit A verfälschen; der Empfänger prüft alle vier Bits und meldet an P2 einen Fehler. Stelle Daten ein und schalte dann F ein.', fr: 'L’émetteur forme le bit de parité P (parité paire) à partir de A, B et C. Sur la ligne, l’interrupteur F peut fausser le bit A ; le récepteur contrôle les quatre bits et signale une erreur sur P2. Règle des données puis active F.' },
      frage: { de: 'Was meldet der Empfänger, wenn zusätzlich auch B verfälscht würde?', fr: 'Que signale le récepteur si B était faussé en plus ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 160), sw('F', 0, 300), tl('D1', 'XOR2', 200, 40), tl('D2', 'XOR2', 400, 100), led('P1', 600, 20),
        tl('D3', 'XOR2', 200, 280), tl('D4', 'XOR2', 400, 260), tl('D5', 'XOR2', 600, 240), tl('D6', 'XOR2', 800, 200), led('P2', 960, 200)],
      netze: [['A.y', 'D1.a', 'D3.a'], ['B.y', 'D1.b', 'D4.b'], ['C.y', 'D2.b', 'D5.b'], ['F.y', 'D3.b'], ['D1.y', 'D2.a'], ['D2.y', 'P1.a', 'D6.b'],
        ['D3.y', 'D4.a'], ['D4.y', 'D5.a'], ['D5.y', 'D6.a'], ['D6.y', 'P2.a']],
      ablauf: klick(0.1, 'A', 'B', 'F'),
      soll: [{ name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D3', groesse: 'pegel.y', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),

    // ---------------------------------------------------------------- Kippglieder
    // Prellender Taster direkt am Zähler: je Drücken n = 3 Schließungen des Kontakts 14 (Prellzeit 20 ms), beim Loslassen keine.
    // Zwei Tastendrücke → 2 · 3 = 6 Flanken → Zählerstand 6
    B({
      id: 'prellen-zaehler', th: 'ff', st: 2, sb: 'f9.entprellen', sw: ['Prellen', 'Kontaktprellen', 'Taster', 'Zähler', 'Fehlzählung', 'Entprellen'],
      titel: { de: 'Prellender Taster zählt falsch', fr: 'Un bouton à rebonds fausse le comptage' },
      text: { de: 'Der Kontakt eines echten Tasters federt beim Schließen zurück und schließt mehrmals kurz hintereinander (hier dreimal in 20 ms). Hängt er direkt am Takteingang, zählt der Zähler jede dieser Flanken. Drücke S1 zweimal und vergleiche die Anzeige mit der Zahl der Tastendrücke; im Zeitablaufdiagramm siehst du die Prellimpulse.', fr: 'Le contact d’un vrai bouton rebondit à la fermeture et se ferme plusieurs fois de suite (ici trois fois en 20 ms). Relié directement à l’entrée d’horloge, le compteur compte chacun de ces fronts. Appuie deux fois sur S1 et compare l’affichage au nombre d’appuis ; le chronogramme montre les rebonds.' },
      frage: { de: 'Wie lange muss eine Entprellung den Kontakt mindestens „überhören“?', fr: 'Pendant combien de temps au moins un antirebond doit-il ignorer le contact ?' },
      teile: [{ n: 'S1', typ: 'f9.TasterPrell', x: 0, y: 60, p: { n: 3, tp: 20 } }, tl('G1', 'Pegel', 0, 180, { w: 0 }), tl('A1', 'ZaehlerV', 240, 80), tl('P1', 'Hex', 500, 80)],
      netze: [['S1.NO', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: [druck(0.1, 'S1'), los(0.3, 'S1'), druck(0.5, 'S1'), los(0.7, 'S1')], dauer: 0.9,
      soll: [{ name: 'A1', groesse: 'z.n', wert: 6 }, { name: 'P1', groesse: 'z.n', wert: 6 }],
    }),
    // Entprellen mit RS-Flipflop: Kontakt 14 an S, Kontakt 12 an R. Beim Drücken öffnet 12 sofort (R = 0); die erste Schließung von 14 setzt Q,
    // weitere Prellimpulse setzen nur nochmals. Beim Loslassen prellt 12 und setzt mehrfach zurück. Zwei Drücke: roh 2 · 3 = 6, entprellt 2
    B({
      id: 'entprellen-wechseltaster', th: 'ff', st: 3, sb: 'f9.entprellen', sw: ['Entprellen', 'Prellen', 'RS-Flipflop', 'Wechseltaster', 'Wechselkontakt', 'Zähler'],
      titel: { de: 'Wechseltaster mit RS-Flipflop entprellen', fr: 'Antirebond d’un bouton inverseur avec une bascule RS' },
      text: { de: 'Der Schließer 14 des prellenden Wechseltasters setzt das RS-Flipflop, der Öffner 12 setzt es zurück. Während der Schließer prellt, ist der Öffner schon offen; die Prellimpulse setzen das Flipflop nur erneut. A1 zählt den rohen Kontakt, A2 den entprellten Ausgang Q.', fr: 'Le contact à fermeture 14 du bouton inverseur à rebonds met la bascule RS à 1, le contact à ouverture 12 la remet à 0. Pendant que le contact à fermeture rebondit, celui à ouverture est déjà ouvert ; les rebonds ne font que remettre la bascule à 1. A1 compte le contact brut, A2 la sortie Q sans rebonds.' },
      frage: { de: 'Warum braucht diese Entprellung einen Wechsler und keinen einfachen Schließer?', fr: 'Pourquoi cet antirebond nécessite-t-il un inverseur et non un simple contact à fermeture ?' },
      teile: [{ n: 'S1', typ: 'f9.TasterPrell', x: 0, y: 60, p: { n: 3, tp: 20 } }, tl('K1', 'RS', 220, 60), tl('G1', 'Pegel', 0, 240, { w: 0 }), tl('A2', 'ZaehlerV', 480, 100), tl('P2', 'Hex', 740, 100),
        tl('A1', 'ZaehlerV', 480, 380), tl('P1', 'Hex', 740, 380)],
      netze: [['S1.NO', 'K1.S', 'A1.C'], ['S1.NC', 'K1.R'], ['K1.Q', 'A2.C'], ['G1.y', 'A2.R', 'A1.R'],
        ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: [druck(0.1, 'S1'), los(0.3, 'S1'), druck(0.5, 'S1'), los(0.7, 'S1')], dauer: 0.9,
      soll: [{ name: 'A2', groesse: 'z.n', wert: 2 }, { name: 'A1', groesse: 'z.n', wert: 6 }, { name: 'K1', groesse: 'z.q', wert: 0 }],
    }),
    // Entprellen mit Monoflop (T = 50 ms > Prellzeit 20 ms, nicht nachtriggerbar): die erste Flanke startet den Impuls, die folgenden
    // Prellflanken fallen in den laufenden Impuls → ein Zählimpuls je Drücken. Zwei Drücke → 2
    B({
      id: 'entprellen-monoflop', th: 'ff', st: 3, sb: 'f9.entprellen', sw: ['Entprellen', 'Prellen', 'Monoflop', 'Schließer', 'Zähler', 'Impulsdauer'],
      titel: { de: 'Schließer mit Monoflop entprellen', fr: 'Antirebond d’un contact à fermeture avec un monostable' },
      text: { de: 'Hat der Taster nur einen Schließer, hilft ein Monoflop: Die erste Flanke startet einen Impuls von 50 ms, die weiteren Prellflanken fallen in diesen Impuls und werden überhört. Die Impulsdauer muss länger als die Prellzeit sein.', fr: 'Si le bouton n’a qu’un contact à fermeture, un monostable aide : le premier front lance une impulsion de 50 ms, les rebonds suivants tombent dans cette impulsion et sont ignorés. La durée de l’impulsion doit dépasser la durée des rebonds.' },
      frage: { de: 'Was passiert, wenn T kürzer als die Prellzeit eingestellt wird?', fr: 'Que se passe-t-il si T est réglé plus court que la durée des rebonds ?' },
      teile: [{ n: 'S1', typ: 'f9.TasterPrell', x: 0, y: 60, p: { n: 3, tp: 20 } }, tl('M1', 'Monoflop', 220, 40, { T: 0.05, nach: false }), tl('G1', 'Pegel', 0, 200, { w: 0 }),
        tl('A1', 'ZaehlerV', 460, 80), tl('P1', 'Hex', 720, 80)],
      netze: [['S1.NO', 'M1.A'], ['M1.Q', 'A1.C'], ['G1.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: [druck(0.1, 'S1'), los(0.3, 'S1'), druck(0.5, 'S1'), los(0.7, 'S1')], dauer: 0.9,
      soll: [{ name: 'A1', groesse: 'z.n', wert: 2 }, { name: 'P1', groesse: 'z.n', wert: 2 }, { name: 'M1', groesse: 'z.q', wert: 0 }],
    }),
    // T aus D: D = T ⊕ Q. T = 1: 3 Takte → Q 0→1→0→1; T = 0: 2 Takte → Q bleibt 1; D = 0 ⊕ 1 = 1
    B({
      id: 't-aus-d', th: 'ff', st: 2, sb: 'f9.ffumbau', sw: ['T-Flipflop', 'D-Flipflop', 'XOR', 'Umbau', 'Toggle'],
      titel: { de: 'T-Flipflop aus D-Flipflop und XOR', fr: 'Bascule T réalisée avec une bascule D et un OU exclusif' },
      text: { de: 'Das XOR-Glied legt D = T ⊕ Q an: Bei T = 0 wird Q wieder eingelesen (Speichern), bei T = 1 der negierte Wert (Kippen). Gib Takte mit T = 1 und mit T = 0.', fr: 'La porte OU exclusif applique D = T ⊕ Q : avec T = 0, Q est relu (mémorisation), avec T = 1 c’est la valeur inversée (basculement). Donne des impulsions avec T = 1 puis avec T = 0.' },
      frage: { de: 'Womit könnte man das XOR ersetzen, wenn T immer 1 ist?', fr: 'Par quoi pourrait-on remplacer le OU exclusif si T vaut toujours 1 ?' },
      teile: [sw('T', 0, 0), ts('C', 0, 120), tl('D1', 'XOR2', 200, 20), tl('K1', 'DFF', 420, 40), led('P1', 620, 20)],
      netze: [['T.y', 'D1.a'], ['C.y', 'K1.C'], ['D1.y', 'K1.D'], ['K1.Q', 'P1.a', 'D1.b']],
      ablauf: [...klick(0.05, 'T'), ...takte('C', 3, 0.1), ...klick(0.45, 'T'), ...takte('C', 2, 0.5)],
      soll: [{ name: 'K1', groesse: 'z.q', wert: 1 }, { name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // D aus JK: J = D, K = D̅. D = 1, Takt → Q = 1; D = 0, Takt → Q = 0; D = 1, Takt → Q = 1, Q̅ = 0
    B({
      id: 'd-aus-jk', th: 'ff', st: 2, sb: 'f9.ffumbau', sw: ['D-Flipflop', 'JK-Flipflop', 'Umbau', 'NICHT', 'Datenspeicher'],
      titel: { de: 'D-Flipflop aus JK-Flipflop', fr: 'Bascule D réalisée avec une bascule JK' },
      text: { de: 'Mit J = D und K = D̅ kann das JK-Flipflop nur noch setzen oder rücksetzen: Bei der Taktflanke übernimmt Q den Wert von D. Wechsle D und gib nach jedem Wechsel einen Takt.', fr: 'Avec J = D et K = D̅, la bascule JK ne peut plus que mettre à 1 ou à 0 : au front d’horloge, Q prend la valeur de D. Change D et donne une impulsion après chaque changement.' },
      frage: { de: 'Welche Betriebsarten des JK-Flipflops kommen hier nie vor?', fr: 'Quels modes de la bascule JK n’apparaissent jamais ici ?' },
      teile: [sw('D', 0, -20), ts('C', 0, 60), tl('G1', 'Pegel', 0, 200, { w: 0 }), tl('D1', 'NICHT', 140, 80), tl('K1', 'JKFF', 340, 60), led('P1', 520, 40), led('P2', 520, 80)],
      netze: [['D.y', 'K1.J', 'D1.a'], ['C.y', 'K1.C'], ['D1.y', 'K1.K'], ['G1.y', 'K1.S', 'K1.R'], ['K1.Q', 'P1.a'], ['K1.QN', 'P2.a']],
      ablauf: [...klick(0.05, 'D'), ...takte('C', 1, 0.1), ...klick(0.25, 'D'), ...takte('C', 1, 0.3), ...klick(0.45, 'D'), ...takte('C', 1, 0.5)],
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'pegel.QN', wert: 0 }],
    }),
    // Monoflops (T = 0,5 s), Taster bei 0,1 s und 0,4 s: nicht nachtriggerbar 0,1 … 0,6 s; nachtriggerbar 0,1 … 0,9 s.
    // t = 0,75 s: M1 = 0, M2 = 1
    B({
      id: 'monoflop-nachtriggern', th: 'ff', st: 2, sb: 'f9.monoflop', sw: ['Monoflop', 'monostabil', 'nachtriggerbar', 'Impuls', 'Zeitglied', 'Impulsdauer'],
      titel: { de: 'Monoflop: nachtriggerbar und nicht nachtriggerbar', fr: 'Monostable : redéclenchable et non redéclenchable' },
      text: { de: 'Beide Monoflops geben bei der steigenden Flanke von S1 einen Impuls von 0,5 s. Ein zweiter Druck während des Impulses wird von M1 überhört, M2 beginnt die Zeit neu. Vergleiche im Zeitablaufdiagramm die Impulslängen.', fr: 'Les deux monostables donnent une impulsion de 0,5 s au front montant de S1. Un second appui pendant l’impulsion est ignoré par M1, M2 redémarre la temporisation. Compare la durée des impulsions dans le chronogramme.' },
      frage: { de: 'Welche Sorte braucht ein Treppenhauslicht?', fr: 'Quel type faut-il pour une minuterie d’escalier ?' },
      teile: [ts('S1', 0, 100), tl('M1', 'Monoflop', 220, 20, { T: 0.5, nach: false }), tl('M2', 'Monoflop', 220, 180, { T: 0.5, nach: true }), led('P1', 420, 0), led('P2', 420, 160)],
      netze: [['S1.y', 'M1.A', 'M2.A'], ['M1.Q', 'P1.a'], ['M2.Q', 'P2.a']],
      ablauf: [...takte('S1', 1, 0.1), ...takte('S1', 1, 0.4)], dauer: 0.75,
      soll: [{ name: 'M1', groesse: 'z.q', wert: 0 }, { name: 'M2', groesse: 'z.q', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),

    // ---------------------------------------------------------------- Zähler
    // EN = 0: 3 Takte ohne Wirkung → 0; EN = 1: 5 Takte → 5; R̅ = 0 (Taster über NICHT) → 0; 2 Takte → 2. TC = EN ∧ (n = 15) = 0
    B({
      id: 'zaehler-freigabe-ruecksetzen', th: 'zaehler', st: 1, sb: 'f9.zaehlerEN', sw: ['Freigabe', 'Enable', 'EN', 'Rücksetzen', 'Reset', 'R̅', 'aktiv 0', 'Synchronzähler', 'Zählerbaustein'],
      titel: { de: 'Zähler mit Freigabe (EN) und Rücksetzen (R̅)', fr: 'Compteur avec validation (EN) et remise à zéro (R̅)' },
      text: { de: 'Der Zähler zählt nur, solange die Freigabe EN = 1 ist. Der Rücksetzeingang R̅ ist aktiv 0: Er muss im Betrieb an 1 liegen, hier über ein NICHT-Glied am Taster R. Gib Takte bei gesperrtem und bei freigegebenem Zähler und setze dann zurück.', fr: 'Le compteur ne compte que tant que la validation EN = 1. L’entrée de remise à zéro R̅ est active à 0 : elle doit être à 1 en fonctionnement, ici par une porte NON derrière le bouton R. Donne des impulsions avec le compteur bloqué puis validé, puis remets à zéro.' },
      frage: { de: 'Was passiert, wenn R̅ offen bleibt?', fr: 'Que se passe-t-il si R̅ reste en l’air ?' },
      teile: [sw('E', 0, 0), ts('T', 0, 40), tl('G1', 'Pegel', 0, 80, { w: 1 }), ts('R', 0, 200), tl('D1', 'NICHT', 140, 200), tl('A1', 'ZaehlerEN', 300, 60), tl('P1', 'Hex', 560, 60), led('P2', 520, 240)],
      netze: [['E.y', 'A1.E'], ['T.y', 'A1.C'], ['G1.y', 'A1.U'], ['R.y', 'D1.a'], ['D1.y', 'A1.RN'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A1.TC', 'P2.a']],
      ablauf: [...takte('T', 3, 0.1), ...klick(0.45, 'E'), ...takte('T', 5, 0.5), ...takte('R', 1, 1.0), ...takte('T', 2, 1.2)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 2 }, { name: 'P1', groesse: 'z.n', wert: 2 }, { name: 'A1', groesse: 'pegel.TC', wert: 0 }],
    }),
    // Modulo 5 mit R̅: NAND erkennt 5 = 0101₂ (Q0 ∧ Q2) und zieht R̅ auf 0 → Folge 0 … 4. 7 Takte → 7 mod 5 = 2
    B({
      id: 'modulo-5-ruecksetzen', th: 'zaehler', st: 2, sb: 'f9.modulo', sw: ['Modulo 5', 'Rücksetzlogik', 'NAND', 'R̅', 'aktiv 0', 'Synchronzähler', 'Teiler durch 5'],
      titel: { de: 'Modulo-5-Zähler mit NAND an R̅', fr: 'Compteur modulo 5 avec porte NON-ET sur R̅' },
      text: { de: 'Beim Zählerbaustein mit Rücksetzeingang R̅ (aktiv 0) erkennt ein NAND-Glied den Stand 5 = 0101 und setzt sofort zurück; der Zähler läuft 0 … 4. Der Stand 5 besteht dabei nur für einen Augenblick.', fr: 'Avec un compteur à remise à zéro R̅ (active à 0), une porte NON-ET détecte l’état 5 = 0101 et remet aussitôt à zéro ; le compteur va de 0 à 4. L’état 5 n’existe qu’un instant.' },
      frage: { de: 'Warum nimmt man hier ein NAND und kein UND?', fr: 'Pourquoi utilise-t-on ici une porte NON-ET et non une porte ET ?' },
      teile: [tl('G1', 'Pegel', 0, 40, { w: 1 }), ts('T', 0, 100), tl('A1', 'ZaehlerEN', 260, 100), tl('D1', 'NAND2', 480, 340), tl('P1', 'BCD7', 600, 100)],
      netze: [['G1.y', 'A1.E', 'A1.U'], ['T.y', 'A1.C'], ['A1.Q0', 'P1.A', 'D1.a'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C', 'D1.b'], ['A1.Q3', 'P1.D'], ['D1.y', 'A1.RN']],
      ablauf: takte('T', 7),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 2 }, { name: 'P1', groesse: 'z.n', wert: 2 }, { name: 'D1', groesse: 'pegel.y', wert: 1 }],
    }),
    // Rückwärts Modulo 6: Nach 0 folgt kurz 15 = 1111₂, das UND4 lädt D = 0101₂ = 5. Folge 5, 4, 3, 2, 1, 0, 5, … ; 8 Takte ab 0 → 4
    B({
      id: 'modulo-6-rueckwaerts', th: 'zaehler', st: 3, sb: 'f9.modulo', sw: ['Modulo 6', 'Rückwärtszähler', 'Abwärtszähler', 'Laden', 'Vorwahl', 'Rücksetzlogik', 'Countdown'],
      titel: { de: 'Rückwärtszähler Modulo 6 durch Laden', fr: 'Décompteur modulo 6 par chargement' },
      text: { de: 'Ein Rückwärtszähler lässt sich nicht einfach zurücksetzen. Stattdessen erkennt das UND-Glied den Stand 15, der nach 0 kurz auftritt, und lädt sofort den Startwert 5: Der Zähler läuft 5, 4, 3, 2, 1, 0 und beginnt von vorn.', fr: 'Un décompteur ne peut pas simplement être remis à zéro. La porte ET détecte plutôt l’état 15, qui apparaît brièvement après 0, et charge aussitôt la valeur initiale 5 : le compteur parcourt 5, 4, 3, 2, 1, 0 et recommence.' },
      frage: { de: 'Welchen Wert müsste man laden, damit ein Rückwärtszähler Modulo 10 entsteht?', fr: 'Quelle valeur faudrait-il charger pour obtenir un décompteur modulo 10 ?' },
      teile: [ts('T', 0, -100), tl('G1', 'Pegel', 0, 0, { w: 0 }), tl('G2', 'Pegel', 0, 120, { w: 1 }), tl('A1', 'ZaehlerVR', 260, 40), tl('D1', 'UND4', 500, 300), tl('P1', 'Hex', 540, 40)],
      netze: [['T.y', 'A1.C'], ['G1.y', 'A1.U', 'A1.R', 'A1.D1', 'A1.D3'], ['G2.y', 'A1.D0', 'A1.D2'], ['D1.y', 'A1.L'],
        ['A1.Q0', 'P1.A', 'D1.a'], ['A1.Q1', 'P1.B', 'D1.b'], ['A1.Q2', 'P1.C', 'D1.c'], ['A1.Q3', 'P1.D', 'D1.d']],
      ablauf: takte('T', 8),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 4 }, { name: 'P1', groesse: 'z.n', wert: 4 }, { name: 'D1', groesse: 'pegel.y', wert: 0 }],
    }),
    // Asynchrone Dekade aus JK-Flipflops (J = K = 1, Takt der nächsten Stufe aus Q̅): bei 10 = 1010₂ setzt UND(Q1, Q3) alle Stufen zurück.
    // 13 Takte → 13 mod 10 = 3 = 0011₂
    B({
      id: 'dekade-asynchron-jk', th: 'zaehler', st: 2, sb: 'f9.asynchron', sw: ['Dekadenzähler', 'asynchron', 'JK-Flipflop', 'Modulo 10', 'Rücksetzlogik', 'BCD', 'Vorwärts'],
      titel: { de: 'Asynchroner Dekadenzähler aus JK-Flipflops', fr: 'Compteur décimal asynchrone à bascules JK' },
      text: { de: 'Vier JK-Flipflops im Kippbetrieb zählen asynchron vorwärts. Erreicht die Kette den Stand 10 = 1010, setzt das UND-Glied über die R-Eingänge alle Stufen zurück: Es entsteht ein BCD-Zähler 0 … 9.', fr: 'Quatre bascules JK en mode basculement comptent de façon asynchrone. Quand la chaîne atteint l’état 10 = 1010, la porte ET remet tous les étages à zéro par les entrées R : on obtient un compteur DCB 0 … 9.' },
      frage: { de: 'Warum kann bei einem asynchronen Zähler kurz ein falscher Stand auftreten?', fr: 'Pourquoi un compteur asynchrone peut-il afficher brièvement un état faux ?' },
      teile: [tl('G1', 'Pegel', 0, -100, { w: 1 }), ts('T', 0, 60), tl('G2', 'Pegel', 0, 240, { w: 0 }), tl('K1', 'JKFF', 220, 60), tl('K2', 'JKFF', 480, 60), tl('K3', 'JKFF', 740, 60), tl('K4', 'JKFF', 1000, 60),
        tl('D1', 'UND2', 1200, 340), tl('P1', 'BCD7', 1260, 60)],
      netze: [['G1.y', 'K1.J', 'K1.K', 'K2.J', 'K2.K', 'K3.J', 'K3.K', 'K4.J', 'K4.K'], ['T.y', 'K1.C'], ['G2.y', 'K1.S', 'K2.S', 'K3.S', 'K4.S'],
        ['K1.QN', 'K2.C'], ['K2.QN', 'K3.C'], ['K3.QN', 'K4.C'], ['D1.y', 'K1.R', 'K2.R', 'K3.R', 'K4.R'],
        ['K1.Q', 'P1.A'], ['K2.Q', 'P1.B', 'D1.a'], ['K3.Q', 'P1.C'], ['K4.Q', 'P1.D', 'D1.b']],
      ablauf: takte('T', 13),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 3 }, { name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'K4', groesse: 'pegel.Q', wert: 0 }],
    }),
    // Asynchron rückwärts Modulo 6 (Takt der nächsten Stufe aus Q): 000 → 111 → UND3 setzt Q0, Q2 und setzt Q1 zurück → 101 = 5.
    // Folge 5, 4, 3, 2, 1, 0, 5, …; 8 Takte → 4 = 100₂
    B({
      id: 'asynchron-rueckwaerts-modulo-6', th: 'zaehler', st: 3, sb: 'f9.asynchron', sw: ['asynchron', 'Rückwärtszähler', 'Abwärtszähler', 'Modulo 6', 'JK-Flipflop', 'Setzen', 'Rücksetzen'],
      titel: { de: 'Asynchroner Rückwärtszähler Modulo 6', fr: 'Décompteur asynchrone modulo 6' },
      text: { de: 'Jede Stufe wird vom Q der vorigen getaktet, die Kette zählt also rückwärts. Nach 0 erscheint kurz 7 = 111; das UND-Glied setzt daraufhin Q1 zurück und lässt Q0 und Q2 gesetzt: Der Stand springt auf 5.', fr: 'Chaque étage est piloté par Q du précédent, la chaîne décompte donc. Après 0 apparaît brièvement 7 = 111 ; la porte ET remet alors Q1 à 0 et laisse Q0 et Q2 à 1 : l’état passe à 5.' },
      frage: { de: 'Welche S- und R-Eingänge müsste das UND-Glied für Modulo 5 ansteuern?', fr: 'Quelles entrées S et R la porte ET devrait-elle commander pour un modulo 5 ?' },
      teile: [tl('G1', 'Pegel', 0, -100, { w: 1 }), ts('T', 0, 60), tl('G2', 'Pegel', 0, 240, { w: 0 }), tl('K1', 'JKFF', 220, 60), tl('K2', 'JKFF', 480, 60), tl('K3', 'JKFF', 740, 60),
        tl('D1', 'UND3', 940, 320), led('P1', 360, -100), led('P2', 620, -100), led('P3', 880, -100)],
      netze: [['G1.y', 'K1.J', 'K1.K', 'K2.J', 'K2.K', 'K3.J', 'K3.K'], ['T.y', 'K1.C'], ['G2.y', 'K1.R', 'K2.S', 'K3.R'], ['D1.y', 'K1.S', 'K2.R', 'K3.S'],
        ['K1.Q', 'K2.C', 'P1.a', 'D1.a'], ['K2.Q', 'K3.C', 'P2.a', 'D1.b'], ['K3.Q', 'P3.a', 'D1.c']],
      ablauf: takte('T', 8),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }, { name: 'D1', groesse: 'pegel.y', wert: 0 }],
    }),
    // Synchron rückwärts 3 Bit: J1 = K1 = 1, J2 = K2 = Q̅1, J3 = K3 = Q̅1 ∧ Q̅2 = Überstrich(Q1 ∨ Q2). 000 → 111 → 110 → 101 (3 Takte)
    B({
      id: 'synchron-rueckwaerts-jk3', th: 'zaehler', st: 2, sb: 'f9.synchron', sw: ['Synchronzähler', 'synchron', 'Rückwärtszähler', 'Abwärtszähler', 'JK-Flipflop', '3 Bit', 'NOR'],
      titel: { de: 'Synchroner 3-Bit-Rückwärtszähler aus JK-Flipflops', fr: 'Décompteur synchrone 3 bits à bascules JK' },
      text: { de: 'Alle Flipflops hängen am selben Takt. Beim Rückwärtszählen kippt eine Stufe, wenn alle niedrigeren Stufen 0 sind: Stufe 2 bei Q̅1, Stufe 3 bei Q̅1 ∧ Q̅2, gebildet mit einem NOR-Glied.', fr: 'Toutes les bascules reçoivent la même horloge. En décomptage, un étage bascule si tous les étages inférieurs valent 0 : l’étage 2 pour Q̅1, l’étage 3 pour Q̅1 ∧ Q̅2, formé par une porte NON-OU.' },
      frage: { de: 'Was ändert sich gegenüber dem synchronen Vorwärtszähler?', fr: 'Qu’est-ce qui change par rapport au compteur synchrone ?' },
      teile: [tl('G1', 'Pegel', 0, -40, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 200, { w: 0 }), tl('K1', 'JKFF', 220, 40), tl('K2', 'JKFF', 480, 40), tl('D1', 'NOR2', 680, -40),
        tl('K3', 'JKFF', 880, 40), led('P1', 400, -120), led('P2', 660, -140), led('P3', 1060, -80)],
      netze: [['G1.y', 'K1.J', 'K1.K'], ['T.y', 'K1.C', 'K2.C', 'K3.C'], ['G2.y', 'K1.S', 'K1.R', 'K2.S', 'K2.R', 'K3.S', 'K3.R'], ['K1.QN', 'K2.J', 'K2.K'],
        ['K1.Q', 'D1.a', 'P1.a'], ['K2.Q', 'D1.b', 'P2.a'], ['D1.y', 'K3.J', 'K3.K'], ['K3.Q', 'P3.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 0 }, { name: 'K3', groesse: 'pegel.Q', wert: 1 }],
    }),
    // Synchron vor/rück 2 Bit: J2 = K2 = Überstrich(Q1 ⊕ U) (U = 1 → Q1, U = 0 → Q̅1). U = 1: 3 Takte → 11; U = 0: 1 Takt → 10
    B({
      id: 'synchron-vorrueck-jk2', th: 'zaehler', st: 3, sb: 'f9.synchron', sw: ['Synchronzähler', 'Vorwärts', 'Rückwärts', 'Vor-Rückwärtszähler', 'JK-Flipflop', 'XNOR', 'Zählrichtung'],
      titel: { de: 'Synchroner 2-Bit-Vor-/Rückwärtszähler', fr: 'Compteur-décompteur synchrone 2 bits' },
      text: { de: 'Das XNOR-Glied wählt die Kippbedingung der zweiten Stufe: Bei U = 1 kippt sie mit Q1 (vorwärts), bei U = 0 mit Q̅1 (rückwärts). Zähle hoch, stelle U auf 0 und zähle wieder herunter.', fr: 'La porte NON-OU exclusif choisit la condition de basculement du second étage : pour U = 1, il bascule avec Q1 (comptage), pour U = 0 avec Q̅1 (décomptage). Compte, mets U à 0 puis décompte.' },
      frage: { de: 'Was zeigt der Zähler, wenn bei 00 rückwärts gezählt wird?', fr: 'Qu’affiche le compteur si l’on décompte à partir de 00 ?' },
      teile: [sw('U', 0, -120), tl('G1', 'Pegel', 0, -40, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 200, { w: 0 }), tl('K1', 'JKFF', 220, 40), tl('D1', 'XNOR2', 440, -60),
        tl('K2', 'JKFF', 640, 40), led('P1', 420, 160), led('P2', 820, -60)],
      netze: [['U.y', 'D1.b'], ['G1.y', 'K1.J', 'K1.K'], ['T.y', 'K1.C', 'K2.C'], ['G2.y', 'K1.S', 'K1.R', 'K2.S', 'K2.R'], ['K1.Q', 'D1.a', 'P1.a'], ['D1.y', 'K2.J', 'K2.K'], ['K2.Q', 'P2.a']],
      ablauf: [...klick(0.05, 'U'), ...takte('T', 3, 0.1), ...klick(0.45, 'U'), ...takte('T', 1, 0.5)],
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 0 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'D1', groesse: 'pegel.y', wert: 1 }],
    }),
    // Synchron Modulo 3: J1 = Q̅2, K1 = 1; J2 = Q1, K2 = 1. Folge 00 → 01 → 10 → 00; 4 Takte → 01 (Q1 = 1, Q2 = 0)
    B({
      id: 'synchron-modulo-3', th: 'zaehler', st: 2, sb: 'f9.synchron', sw: ['Synchronzähler', 'Modulo 3', 'Teiler durch 3', 'JK-Flipflop', 'Frequenzteiler', 'Zustandsfolge'],
      titel: { de: 'Synchroner Modulo-3-Zähler (Teiler durch 3)', fr: 'Compteur synchrone modulo 3 (diviseur par 3)' },
      text: { de: 'Zwei JK-Flipflops am gemeinsamen Takt durchlaufen nur die Zustände 00, 01 und 10. Der Zustand 11 wird durch J1 = Q̅2 ausgeschlossen; jeder Ausgang hat ein Drittel der Taktfrequenz.', fr: 'Deux bascules JK sur la même horloge ne parcourent que les états 00, 01 et 10. L’état 11 est exclu par J1 = Q̅2 ; chaque sortie a un tiers de la fréquence d’horloge.' },
      frage: { de: 'Wie stellt man die Ansteuerung in einer Zustandstabelle auf?', fr: 'Comment établit-on les commandes dans une table des états ?' },
      teile: [tl('G1', 'Pegel', 0, 120, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 200, { w: 0 }), tl('K1', 'JKFF', 260, 40), tl('K2', 'JKFF', 560, 40), led('P1', 460, -120), led('P2', 760, -120)],
      netze: [['G1.y', 'K1.K', 'K2.K'], ['T.y', 'K1.C', 'K2.C'], ['G2.y', 'K1.S', 'K1.R', 'K2.S', 'K2.R'], ['K2.QN', 'K1.J'], ['K1.Q', 'K2.J', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: takte('T', 4),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 0 }],
    }),
    // BCD rückwärts (V/R̅ = 0): 0 → 9 → 8 → 7 nach 3 Takten; TC = EN ∧ (n = 0) = 0
    B({
      id: 'dekade-rueckwaerts', th: 'zaehler', st: 2, sb: 'f9.zaehlerEN', sw: ['Dekadenzähler', 'BCD', 'Rückwärtszähler', 'Abwärtszähler', 'Countdown', '9 bis 0', 'Endwert'],
      titel: { de: 'BCD-Rückwärtszähler 9 … 0', fr: 'Décompteur DCB 9 … 0' },
      text: { de: 'Mit V/R̅ = 0 zählt der BCD-Zähler rückwärts: Nach 0 folgt 9. Der Ausgang TC meldet den Endwert 0 und kann die nächste Stelle freigeben. Schalte U ein, um wieder vorwärts zu zählen.', fr: 'Avec V/R̅ = 0, le compteur DCB décompte : après 0 vient 9. La sortie TC signale la valeur finale 0 et peut valider l’étage suivant. Active U pour compter à nouveau.' },
      frage: { de: 'Bei welchem Stand ist TC beim Vorwärtszählen 1?', fr: 'Pour quel état TC vaut-il 1 en comptage ?' },
      teile: [tl('G1', 'Pegel', 0, 0, { w: 1 }), ts('T', 0, 40), sw('U', 0, 120), tl('A1', 'DekadeEN', 260, 60), tl('P1', 'BCD7', 520, 60), led('P2', 480, 240)],
      netze: [['G1.y', 'A1.E', 'A1.RN'], ['T.y', 'A1.C'], ['U.y', 'A1.U'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A1.TC', 'P2.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 7 }, { name: 'P1', groesse: 'z.n', wert: 7 }, { name: 'A1', groesse: 'pegel.TC', wert: 0 }],
    }),
    // Zwei BCD-Stufen, TC der Einer an EN der Zehner. Vorwärts 12 Takte → 12; rückwärts: 11, 10, dann TC = 1 (Einer 0) → Zehner 1 → 0, Einer 9 → 09
    B({
      id: 'dekade-vorrueck-00-99', th: 'zaehler', st: 3, sb: 'f9.zaehlerEN', sw: ['Dekadenzähler', 'Vor-Rückwärtszähler', '00 bis 99', 'BCD', 'Kaskade', 'Übertrag', 'synchron'],
      titel: { de: 'Vor-/Rückwärts-Dekadenzähler 00 … 99', fr: 'Compteur-décompteur décimal 00 … 99' },
      text: { de: 'Zwei BCD-Zähler am gleichen Takt; TC der Einerstelle gibt die Zehnerstelle frei, beim Vorwärtszählen bei 9, beim Rückwärtszählen bei 0. Zähle bis 12, schalte U aus und zähle über 10 hinweg auf 09 zurück.', fr: 'Deux compteurs DCB sur la même horloge ; TC des unités valide les dizaines, à 9 en comptage, à 0 en décomptage. Compte jusqu’à 12, désactive U et décompte au-delà de 10 jusqu’à 09.' },
      frage: { de: 'Was folgt beim Rückwärtszählen auf 00?', fr: 'Que vient-il après 00 en décomptage ?' },
      teile: [tl('G1', 'Pegel', 0, -20, { w: 1 }), ts('T', 0, 20), sw('U', 0, 60), tl('A1', 'DekadeEN', 300, 40), tl('A2', 'DekadeEN', 300, 340), tl('P1', 'BCD7', 560, 40), tl('P2', 'BCD7', 560, 340)],
      netze: [['G1.y', 'A1.E', 'A1.RN', 'A2.RN'], ['T.y', 'A1.C', 'A2.C'], ['U.y', 'A1.U', 'A2.U'], ['A1.TC', 'A2.E'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D']],
      ablauf: [...klick(0.05, 'U'), ...takte('T', 12, 0.1), ...klick(1.35, 'U'), ...takte('T', 3, 1.4)],
      soll: [{ name: 'P1', groesse: 'z.n', wert: 9 }, { name: 'P2', groesse: 'z.n', wert: 0 }, { name: 'A1', groesse: 'pegel.TC', wert: 0 }],
    }),
    // 8 Bit aus zwei 4-Bit-Stufen: Takt 200 Hz, steigende Flanken bei (k + ½)/200 s; bis 0,3 s: k + ½ ≤ 60 → k = 0 … 59 → 60 Flanken.
    // 60 = 0011 1100₂ → untere Stelle C (12), obere Stelle 3
    B({
      id: 'zaehler-8bit-kaskade', th: 'zaehler', st: 3, sb: 'f9.zaehlerEN', sw: ['8 Bit', 'Kaskade', 'Synchronzähler', 'Übertrag', 'TC', 'Freigabe', 'Hex', '0 bis 255'],
      titel: { de: '8-Bit-Synchronzähler aus zwei Stufen', fr: 'Compteur synchrone 8 bits à deux étages' },
      text: { de: 'Der Endwert-Ausgang TC der unteren Stufe (Stand 15) gibt die obere Stufe frei; beide hängen am gleichen Takt von 200 Hz. Nach 0,3 s zeigen die beiden Hex-Anzeigen 3C = 60.', fr: 'La sortie de fin de comptage TC de l’étage inférieur (état 15) valide l’étage supérieur ; les deux reçoivent la même horloge de 200 Hz. Après 0,3 s, les deux afficheurs hexadécimaux indiquent 3C = 60.' },
      frage: { de: 'Wie lange dauert ein voller Durchlauf 0 … 255 bei 200 Hz?', fr: 'Combien de temps dure un cycle complet 0 … 255 à 200 Hz ?' },
      teile: [tl('G1', 'Pegel', 0, -20, { w: 1 }), tl('G2', 'Takt', 0, 20, { f: 200 }), tl('A1', 'ZaehlerEN', 300, 40), tl('A2', 'ZaehlerEN', 300, 340), tl('P1', 'Hex', 560, 40), tl('P2', 'Hex', 560, 340)],
      netze: [['G1.y', 'A1.E', 'A1.U', 'A1.RN', 'A2.U', 'A2.RN'], ['G2.y', 'A1.C', 'A2.C'], ['A1.TC', 'A2.E'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D']],
      ablauf: [], dauer: 0.3,
      soll: [{ name: 'P1', groesse: 'z.n', wert: 12 }, { name: 'P2', groesse: 'z.n', wert: 3 }, { name: 'A1', groesse: 'pegel.TC', wert: 0 }],
    }),

    // ---------------------------------------------------------------- Register
    // Johnson aus drei D-Flipflops: D1 = Q̅3, D2 = Q1, D3 = Q2. 000 → 100 → 110 → 111 → 011 (4 Takte): Q1 = 0, Q2 = 1, Q3 = 1
    B({
      id: 'johnson-d-flipflops', th: 'register', st: 2, sb: 'f9.ringzaehler', sw: ['Johnson-Zähler', 'D-Flipflop', 'Modulo 6', 'Schieberegister', 'Teiler durch 6', 'Rückführung'],
      titel: { de: 'Johnson-Zähler aus drei D-Flipflops', fr: 'Compteur Johnson à trois bascules D' },
      text: { de: 'Drei D-Flipflops bilden ein Schieberegister, Q̅ der letzten Stufe geht auf den Eingang zurück. Es entstehen 2 · 3 = 6 Zustände, bei jedem Takt ändert sich nur ein Bit.', fr: 'Trois bascules D forment un registre à décalage, Q̅ du dernier étage est ramené sur l’entrée. On obtient 2 · 3 = 6 états, un seul bit change à chaque impulsion.' },
      frage: { de: 'Wie viele Zustände hat ein Johnson-Zähler mit fünf Flipflops?', fr: 'Combien d’états a un compteur Johnson à cinq bascules ?' },
      teile: [ts('T', 0, 40), tl('K1', 'DFF', 200, 20), tl('K2', 'DFF', 400, 20), tl('K3', 'DFF', 600, 20), led('P1', 320, -80), led('P2', 520, -80), led('P3', 720, -80)],
      netze: [['T.y', 'K1.C', 'K2.C', 'K3.C'], ['K3.QN', 'K1.D'], ['K1.Q', 'K2.D', 'P1.a'], ['K2.Q', 'K3.D', 'P2.a'], ['K3.Q', 'P3.a']],
      ablauf: takte('T', 4),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // PISO: S1 S0 = 11 lädt D = 1011₂ (D0 = 1, D1 = 1, D2 = 0, D3 = 1) → n = 11. S1 S0 = 01 (rechts, DR = 0): 2 Takte →
    // ((11·2) mod 16 = 6), (6·2 = 12) → n = 12 = 1100₂; serieller Ausgang Q3 = 1
    B({
      id: 'piso-schieberegister', th: 'register', st: 2, sb: 'f9.schiebeU', sw: ['Schieberegister', 'PISO', 'Parallel-Seriell-Wandler', 'parallel laden', 'seriell', 'Datenübertragung'],
      titel: { de: 'Schieberegister: parallel ein, seriell aus', fr: 'Registre à décalage : entrée parallèle, sortie série' },
      text: { de: 'Mit S1 = S0 = 1 lädt der Takt das Wort an D3 … D0 auf einmal (parallel), mit S1 = 0, S0 = 1 schiebt jeder Takt eine Stelle nach rechts. Am letzten Ausgang Q3 erscheinen die Bits nacheinander: So wird ein paralleles Wort über eine einzige Leitung gesendet.', fr: 'Avec S1 = S0 = 1, l’impulsion charge le mot présent sur D3 … D0 d’un coup (en parallèle) ; avec S1 = 0, S0 = 1, chaque impulsion décale d’une position vers la droite. Les bits apparaissent l’un après l’autre sur la dernière sortie Q3 : un mot parallèle est ainsi envoyé sur une seule ligne.' },
      frage: { de: 'In welcher Reihenfolge erscheinen D0 … D3 an Q3?', fr: 'Dans quel ordre D0 … D3 apparaissent-ils sur Q3 ?' },
      teile: [tl('G1', 'Pegel', 0, 20, { w: 0 }), sw('S0', 0, 60), sw('S1', 0, 100), ts('T', 0, 140), tl('G3', 'Pegel', 0, 200, { w: 0 }), tl('G2', 'Pegel', 0, 280, { w: 1 }),
        tl('G4', 'Pegel', 0, 340, { w: 0 }), tl('G5', 'Pegel', 0, 380, { w: 1 }), tl('A1', 'SchiebeU', 300, 200), tl('P1', 'Hex', 600, 200), tl('X1', 'Messpunkt', 600, 340)],
      netze: [['G1.y', 'A1.R'], ['S0.y', 'A1.S0'], ['S1.y', 'A1.S1'], ['T.y', 'A1.C'], ['G3.y', 'A1.DR', 'A1.DL'], ['G2.y', 'A1.D0', 'A1.D1'], ['G4.y', 'A1.D2'], ['G5.y', 'A1.D3'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D', 'X1.a']],
      ablauf: [...klick(0.05, 'S0', 'S1'), ...takte('T', 1, 0.3), ...klick(0.45, 'S1'), ...takte('T', 2, 0.5)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 12 }, { name: 'P1', groesse: 'z.n', wert: 12 }, { name: 'X1', groesse: 'z.v', wert: 1 }],
    }),
    // Links/rechts im Ring: DR = Q3, DL = Q0. Laden 0001 → n = 1; rechts (S1 S0 = 01), 2 Takte → 4; links (10), 3 Takte: 4 → 2 → 1 → 8
    B({
      id: 'schieberegister-links-rechts', th: 'register', st: 3, sb: 'f9.schiebeU', sw: ['Schieberegister', 'links', 'rechts', 'Lauflicht', 'Ringschieben', 'Rotieren', 'Richtung'],
      titel: { de: 'Lauflicht links und rechts im Ring', fr: 'Chenillard à gauche et à droite en anneau' },
      text: { de: 'Das Universal-Schieberegister schiebt mit S1 S0 = 01 nach rechts und mit 10 nach links; Q3 ist auf DR und Q0 auf DL zurückgeführt, der Lichtpunkt läuft also im Kreis. Lade zuerst 0001 (S1 = S0 = 1) und wechsle dann die Richtung.', fr: 'Le registre à décalage universel décale vers la droite avec S1 S0 = 01 et vers la gauche avec 10 ; Q3 est ramené sur DR et Q0 sur DL, le point lumineux tourne donc en anneau. Charge d’abord 0001 (S1 = S0 = 1), puis change de sens.' },
      frage: { de: 'Was geschieht bei S1 = S0 = 0?', fr: 'Que se passe-t-il pour S1 = S0 = 0 ?' },
      teile: [tl('G1', 'Pegel', 0, 20, { w: 0 }), sw('S0', 0, 60), sw('S1', 0, 100), ts('T', 0, 140), tl('G2', 'Pegel', 0, 260, { w: 1 }), tl('A1', 'SchiebeU', 300, 200),
        led('P1', 520, 140), led('P2', 520, 180), led('P3', 520, 220), led('P4', 520, 260)],
      netze: [['G1.y', 'A1.R', 'A1.D1', 'A1.D2', 'A1.D3'], ['S0.y', 'A1.S0'], ['S1.y', 'A1.S1'], ['T.y', 'A1.C'], ['G2.y', 'A1.D0'],
        ['A1.Q0', 'P1.a', 'A1.DL'], ['A1.Q1', 'P2.a'], ['A1.Q2', 'P3.a'], ['A1.Q3', 'P4.a', 'A1.DR']],
      ablauf: [...klick(0.05, 'S0', 'S1'), ...takte('T', 1, 0.3), ...klick(0.45, 'S1'), ...takte('T', 2, 0.5), ...klick(0.75, 'S0', 'S1'), ...takte('T', 3, 1.0)],
      soll: [{ name: 'A1', groesse: 'z.n', wert: 8 }, { name: 'P4', groesse: 'z.an', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 0 }],
    }),

    // ---------------------------------------------------------------- Anwendungen
    // Zweihand: Fenster M1 (T = 0,5 s) ab der ersten Taste. S1 ab 0,1 s, S2 erst bei 0,8 s → Fenster vorbei → kein Hub.
    // Beide los, dann S1 bei 1,2 s, S2 bei 1,4 s (im Fenster 1,2 … 1,7 s): UND3 = 1 setzt K1; R = Überstrich(S1 ∧ S2) = 0 → K1 = 1
    B({
      id: 'zweihandsteuerung', th: 'anw', st: 3, sb: 'f9.zweihand', sw: ['Zweihandsteuerung', 'Zweihandbedienung', 'Presse', 'Sicherheit', 'Monoflop', 'Zeitfenster', 'RS-Flipflop', 'Arbeitsschutz'],
      titel: { de: 'Zweihandsteuerung mit Zeitfenster', fr: 'Commande bimanuelle avec fenêtre de temps' },
      text: { de: 'Die Presse P1 läuft nur, wenn beide Taster innerhalb von 0,5 s gedrückt werden; das Monoflop öffnet das Zeitfenster mit der ersten Taste. Lässt man eine Taste los, setzt das NAND-Glied sofort zurück. Im Ablauf wird zuerst zu spät, dann richtig gedrückt.', fr: 'La presse P1 ne fonctionne que si les deux boutons sont appuyés en moins de 0,5 s ; le monostable ouvre la fenêtre de temps au premier bouton. Si l’on relâche un bouton, la porte NON-ET remet aussitôt à zéro. Dans la séquence, on appuie d’abord trop tard, puis correctement.' },
      frage: { de: 'Warum genügt ein einfaches UND aus S1 und S2 nicht?', fr: 'Pourquoi une simple porte ET entre S1 et S2 ne suffit-elle pas ?' },
      teile: [ts('S1', 0, 0), ts('S2', 0, 200), tl('D1', 'ODER2', 200, 100), tl('M1', 'Monoflop', 400, 100, { T: 0.5, nach: false }), tl('D2', 'UND3', 620, 20),
        tl('D3', 'NAND2', 620, 240), tl('K1', 'RS', 820, 60), led('P1', 1000, 40)],
      netze: [['S1.y', 'D1.a', 'D2.a', 'D3.a'], ['S2.y', 'D1.b', 'D2.c', 'D3.b'], ['D1.y', 'M1.A'], ['M1.Q', 'D2.b'], ['D2.y', 'K1.S'], ['D3.y', 'K1.R'], ['K1.Q', 'P1.a']],
      ablauf: [druck(0.1, 'S1'), druck(0.8, 'S2'), los(0.9, 'S1'), los(1.0, 'S2'), druck(1.2, 'S1'), druck(1.4, 'S2')], dauer: 1.6,
      soll: [{ name: 'K1', groesse: 'z.q', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'M1', groesse: 'z.q', wert: 1 }],
    }),
    // Treppenhaus: Monoflop nachtriggerbar, T = 1 s (statt einiger Minuten). S1 bei 0,1 s, S3 bei 0,8 s → Licht bis 1,8 s; bei t = 1,5 s an
    B({
      id: 'treppenhausautomat', th: 'anw', st: 1, sb: 'f9.monoflop', sw: ['Treppenhausautomat', 'Treppenlicht', 'Zeitschalter', 'Monoflop', 'nachtriggerbar', 'Flurlicht'],
      titel: { de: 'Treppenhausautomat mit Monoflop', fr: 'Minuterie d’escalier avec monostable' },
      text: { de: 'Jeder der drei Taster startet über das ODER-Glied das Monoflop, das Licht P1 brennt eine feste Zeit (hier 1 s statt einiger Minuten). Weil das Monoflop nachtriggerbar ist, beginnt die Zeit bei jedem Tastendruck neu.', fr: 'Chacun des trois boutons lance le monostable par la porte OU, la lumière P1 reste allumée un temps fixe (ici 1 s au lieu de quelques minutes). Comme le monostable est redéclenchable, la temporisation recommence à chaque appui.' },
      frage: { de: 'Wann geht das Licht aus, wenn bei 0,8 s nochmals gedrückt wird?', fr: 'Quand la lumière s’éteint-elle si l’on appuie de nouveau à 0,8 s ?' },
      teile: [ts('S1', 0, 0), ts('S2', 0, 80), ts('S3', 0, 160), tl('D1', 'ODER3', 200, 80), tl('M1', 'Monoflop', 400, 80, { T: 1, nach: true }), led('P1', 600, 60)],
      netze: [['S1.y', 'D1.a'], ['S2.y', 'D1.b'], ['S3.y', 'D1.c'], ['D1.y', 'M1.A'], ['M1.Q', 'P1.a']],
      ablauf: [...takte('S1', 1, 0.1), ...takte('S3', 1, 0.8)], dauer: 1.5,
      soll: [{ name: 'M1', groesse: 'z.q', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Moore-Automat „zweimal 1“: Zustände S0 = 00, S1 = 01, S2 = 10 (Q1 Q0). D0 = X ∧ Überstrich(Q0 ∨ Q1), D1 = X ∧ (Q0 ∨ Q1), Y = Q1.
    // X = 1, Takt → S1; X = 0, Takt → S0; X = 1, Takt → S1; Takt → S2 → Y = 1
    B({
      id: 'moore-automat', th: 'anw', st: 3, sb: 'f9.automat', sw: ['Automat', 'Moore', 'Schaltwerk', 'Zustandsdiagramm', 'Folgeerkennung', 'D-Flipflop', 'Zustandsfolge'],
      titel: { de: 'Moore-Automat: zweimal 1 erkennen', fr: 'Automate de Moore : reconnaître deux 1 successifs' },
      text: { de: 'Der Automat hat drei Zustände: S0 (noch keine 1), S1 (eine 1) und S2 (mindestens zwei 1 nacheinander). Zwei D-Flipflops speichern den Zustand, die Glieder davor bilden die Übergänge, der Ausgang Y = Q1 hängt nur vom Zustand ab (Moore). Gib X bei jedem Takt vor und verfolge das Zustandsdiagramm.', fr: 'L’automate a trois états : S0 (pas encore de 1), S1 (un 1) et S2 (au moins deux 1 de suite). Deux bascules D mémorisent l’état, les portes placées devant forment les transitions, la sortie Y = Q1 ne dépend que de l’état (Moore). Règle X à chaque impulsion et suis le diagramme d’états.' },
      frage: { de: 'Warum kann der Zustand 11 nie erreicht werden?', fr: 'Pourquoi l’état 11 ne peut-il jamais être atteint ?' },
      teile: [sw('X', 0, 0), ts('T', 0, 400), tl('D1', 'NOR2', 240, 120), tl('D2', 'UND2', 420, 20), tl('D3', 'ODER2', 240, 320), tl('D4', 'UND2', 420, 220),
        tl('K1', 'DFF', 620, 40), tl('K2', 'DFF', 620, 240), led('P2', 820, 0), led('P1', 820, 200)],
      netze: [['X.y', 'D2.a', 'D4.a'], ['T.y', 'K1.C', 'K2.C'], ['K1.Q', 'D1.a', 'D3.a', 'P2.a'], ['K2.Q', 'D1.b', 'D3.b', 'P1.a'], ['D1.y', 'D2.b'], ['D3.y', 'D4.b'], ['D2.y', 'K1.D'], ['D4.y', 'K2.D']],
      ablauf: [...klick(0.05, 'X'), ...takte('T', 1, 0.1), ...klick(0.25, 'X'), ...takte('T', 1, 0.3), ...klick(0.45, 'X'), ...takte('T', 2, 0.5)],
      soll: [{ name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'pegel.Q', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
  ];
  // stabil sortieren: Thema, dann Stufe
  return liste.map((b, k) => [b, k]).sort((x, y) => REIHE.indexOf(Object.keys(TH).find((t) => TH[t] === x[0].thema)) - REIHE.indexOf(Object.keys(TH).find((t) => TH[t] === y[0].thema))
    || x[0].stufe - y[0].stufe || x[1] - y[1]).map((x) => x[0]);
}
