// Beispiele der Digitaltechnik. Erwartete Pegel von Hand aus Wahrheitstabelle bzw. Zählfolge (Kommentar je Beispiel).
import { aufbau } from './aufbau.js';

const sw = (n, x, y) => ({ n, typ: 'f9.Schalter', x, y });
const ts = (n, x, y) => ({ n, typ: 'f9.Taster', x, y });
const led = (n, x, y) => ({ n, typ: 'f9.LED', x, y });
const tl = (n, typ, x, y, p) => ({ n, typ: 'f9.' + typ, x, y, p });
const klick = (t, ...namen) => namen.map((name, k) => ({ t: t + k * 0.1, name, aktion: 'klick' }));
// n Taktimpulse am Taster ab t0, je 0,1 s
const takte = (name, n, t0 = 0.1) => { const a = []; for (let k = 0; k < n; k++) a.push({ t: t0 + 0.1 * k, name, aktion: 'druck' }, { t: t0 + 0.1 * k + 0.05, name, aktion: 'los' }); return a; };
const ende = (ab) => Math.max(0.1, ...ab.map((a) => a.t)) + 0.1;

export function beispiele(kat) {
  const B = (o) => {
    const ablauf = o.ablauf ?? [];
    return { id: o.id, titel: o.titel, text: o.text, frage: o.frage, schaltung: aufbau(o.titel.de, kat, o.teile, o.netze, o.wege), ablauf, dauer: o.dauer ?? ende(ablauf), soll: o.soll };
  };
  const zweiEingaenge = (id, typ, de, fr, ablauf, y, textDe, textFr, frageDe, frageFr) => B({
    id, titel: { de, fr }, text: { de: textDe, fr: textFr }, frage: { de: frageDe, fr: frageFr },
    teile: [sw('A', 0, 0), sw('B', 0, 80), tl('D1', typ, 200, 40), led('P1', 360, 40)],
    netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['D1.y', 'P1.a']], ablauf,
    soll: [{ name: 'D1', groesse: 'pegel.y', wert: y }, { name: 'P1', groesse: 'z.an', wert: y }],
  });
  return [
    // A = 1, B = 1 → Y = A ∧ B = 1
    zweiEingaenge('und', 'UND2', 'UND-Glied', 'Porte ET', klick(0.1, 'A', 'B'), 1,
      'Zwei Eingabeschalter steuern ein UND-Glied, die LED zeigt den Ausgang Y. Schalte A und B in allen vier Kombinationen und stelle die Wahrheitstabelle auf.',
      'Deux interrupteurs commandent une porte ET, la LED affiche la sortie Y. Essaie les quatre combinaisons de A et B et dresse la table de vérité.',
      'Was passiert, wenn nur einer der beiden Schalter auf 1 steht?', 'Que se passe-t-il si un seul des deux interrupteurs est à 1 ?'),
    // A = 0, B = 1 → Y = A ∨ B = 1
    zweiEingaenge('oder', 'ODER2', 'ODER-Glied', 'Porte OU', klick(0.1, 'B'), 1,
      'Das ODER-Glied gibt 1 aus, sobald mindestens ein Eingang 1 ist. Prüfe alle Kombinationen von A und B.',
      'La porte OU donne 1 dès qu’au moins une entrée vaut 1. Vérifie toutes les combinaisons de A et B.',
      'Wann leuchtet die LED nicht?', 'Quand la LED reste-t-elle éteinte ?'),
    // A = 1, B = 1 → Y = (A ∧ B)‾ = 0
    zweiEingaenge('nand', 'NAND2', 'NAND-Glied', 'Porte NON-ET', klick(0.1, 'A', 'B'), 0,
      'Das NAND-Glied ist ein UND mit negiertem Ausgang (Kreis am Ausgang). Vergleiche seine Wahrheitstabelle mit der des UND-Glieds.',
      'La porte NON-ET est un ET avec sortie inversée (cercle à la sortie). Compare sa table de vérité à celle de la porte ET.',
      'Bei welcher einzigen Kombination ist der Ausgang 0?', 'Pour quelle seule combinaison la sortie vaut-elle 0 ?'),
    // A = 1, B = 0 → Y = (A ∨ B)‾ = 0
    zweiEingaenge('nor', 'NOR2', 'NOR-Glied', 'Porte NON-OU', klick(0.1, 'A'), 0,
      'Das NOR-Glied ist ein ODER mit negiertem Ausgang. Die LED leuchtet nur, wenn beide Schalter auf 0 stehen.',
      'La porte NON-OU est un OU avec sortie inversée. La LED ne s’allume que si les deux interrupteurs sont à 0.',
      'Was zeigt die LED direkt nach dem Start?', 'Qu’affiche la LED juste après le démarrage ?'),
    // A = 1, B = 0 → Y = A ⊕ B = 1
    zweiEingaenge('xor', 'XOR2', 'XOR-Glied (Exklusiv-ODER)', 'Porte OU exclusif', klick(0.1, 'A'), 1,
      'Das XOR-Glied gibt 1 aus, wenn die Eingänge verschieden sind. Schalte beide Eingänge auf 1 und beobachte die LED.',
      'La porte OU exclusif donne 1 si les entrées sont différentes. Mets les deux entrées à 1 et observe la LED.',
      'Worin unterscheidet sich XOR vom ODER?', 'En quoi le OU exclusif diffère-t-il du OU ?'),
    // A = 1 → Y = A̅ = 0
    B({
      id: 'nicht', titel: { de: 'NICHT-Glied', fr: 'Porte NON' },
      text: { de: 'Das NICHT-Glied kehrt den Pegel um: Aus 0 wird 1 und aus 1 wird 0. Schalte A um und beobachte beide LEDs.', fr: 'La porte NON inverse le niveau : 0 devient 1 et 1 devient 0. Bascule A et observe les deux LED.' },
      frage: { de: 'Was ergibt zweimal NICHT hintereinander?', fr: 'Que donnent deux portes NON en série ?' },
      teile: [sw('A', 0, 0), tl('D1', 'NICHT', 200, 0), led('P1', 360, 0), led('P2', 360, 80)],
      netze: [['A.y', 'D1.a', 'P2.a'], ['D1.y', 'P1.a']], ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // Y = (A ∧ B) ∨ C̅; A = 1, B = 1, C = 1 → A ∧ B = 1, C̅ = 0, Y = 1
    B({
      id: 'verknuepfung', titel: { de: 'Verknüpfungsschaltung Y = (A ∧ B) ∨ C̅', fr: 'Circuit combinatoire Y = (A ∧ B) ∨ C̅' },
      text: { de: 'Drei Glieder bilden die Schaltfunktion Y = (A ∧ B) ∨ C̅. Stelle die Wahrheitstabelle mit acht Zeilen auf und prüfe sie Zeile für Zeile.', fr: 'Trois portes réalisent la fonction Y = (A ∧ B) ∨ C̅. Établis la table de vérité à huit lignes et vérifie-la ligne par ligne.' },
      frage: { de: 'Warum leuchtet die LED nach dem Start, obwohl alle Schalter auf 0 stehen?', fr: 'Pourquoi la LED est-elle allumée au démarrage alors que tous les interrupteurs sont à 0 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 200), tl('D1', 'UND2', 200, 40), tl('D2', 'NICHT', 200, 200), tl('D3', 'ODER2', 400, 120), led('P1', 560, 120)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['C.y', 'D2.a'], ['D1.y', 'D3.a'], ['D2.y', 'D3.b'], ['D3.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // XOR aus vier NAND: N1 = (A∧B)‾, N2 = (A∧N1)‾, N3 = (B∧N1)‾, Y = (N2∧N3)‾. A = 1, B = 0: N1 = 1, N2 = 0, N3 = 1, Y = 1
    B({
      id: 'xor-nand', titel: { de: 'XOR aus vier NAND-Gliedern', fr: 'OU exclusif avec quatre portes NON-ET' },
      text: { de: 'Mit NAND-Gliedern lässt sich jede Schaltfunktion aufbauen. Vier NAND ergeben ein XOR; verfolge die Zwischenpegel N1 bis N3 für jede Eingangskombination.', fr: 'Toute fonction logique peut être réalisée avec des portes NON-ET. Quatre NON-ET forment un OU exclusif ; suis les niveaux intermédiaires pour chaque combinaison.' },
      frage: { de: 'Welchen Pegel hat D1 bei A = B = 1?', fr: 'Quel est le niveau de D1 pour A = B = 1 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 160), tl('D1', 'NAND2', 200, 80), tl('D2', 'NAND2', 400, 0), tl('D3', 'NAND2', 400, 160), tl('D4', 'NAND2', 600, 80), led('P1', 760, 80)],
      netze: [['A.y', 'D1.a', 'D2.a'], ['B.y', 'D1.b', 'D3.b'], ['D1.y', 'D2.b', 'D3.a'], ['D2.y', 'D4.a'], ['D3.y', 'D4.b'], ['D4.y', 'P1.a']],
      ablauf: klick(0.1, 'A'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'D4', groesse: 'pegel.y', wert: 1 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Kreuzschaltung: Y = A ⊕ B ⊕ C; A = B = C = 1 → 1 ⊕ 1 ⊕ 1 = 1
    B({
      id: 'kreuzschaltung', titel: { de: 'Wechsel- und Kreuzschaltung als Logik', fr: 'Va-et-vient et permutateur en logique' },
      text: { de: 'Jeder der drei Schalter A, B, C (drei Lichtschalter im Flur) schaltet die Lampe um. Logisch ist das Y = A ⊕ B ⊕ C; mit nur A und B ergibt sich die Wechselschaltung.', fr: 'Chacun des trois interrupteurs A, B, C (couloir) inverse l’état de la lampe. En logique : Y = A ⊕ B ⊕ C ; avec A et B seuls, c’est le va-et-vient.' },
      frage: { de: 'Was passiert, wenn man zwei Schalter gleichzeitig umlegt?', fr: 'Que se passe-t-il si l’on bascule deux interrupteurs en même temps ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 200), tl('D1', 'XOR2', 200, 40), tl('D2', 'XOR2', 400, 120), led('P1', 560, 120)],
      netze: [['A.y', 'D1.a'], ['B.y', 'D1.b'], ['D1.y', 'D2.a'], ['C.y', 'D2.b'], ['D2.y', 'P1.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Q = (R ∨ Q̅)‾, Q̅ = (S ∨ Q)‾. R tippen → Q = 0; S tippen → Q = 1, Q̅ = 0 (bleibt nach dem Loslassen)
    B({
      id: 'rs-nor', titel: { de: 'RS-Flipflop aus zwei NOR-Gliedern', fr: 'Bascule RS avec deux portes NON-OU' },
      text: { de: 'Zwei rückgekoppelte NOR-Glieder speichern ein Bit. Tippe S (Setzen) und R (Rücksetzen) und beobachte, dass Q nach dem Loslassen erhalten bleibt.', fr: 'Deux portes NON-OU rebouclées mémorisent un bit. Appuie sur S (mise à 1) puis R (mise à 0) : Q reste mémorisé après relâchement.' },
      frage: { de: 'Was passiert, wenn S und R gleichzeitig gedrückt sind?', fr: 'Que se passe-t-il si S et R sont appuyés en même temps ?' },
      teile: [ts('S', 0, 160), ts('R', 0, 0), tl('D1', 'NOR2', 200, 20), tl('D2', 'NOR2', 200, 140), led('P1', 400, 20), led('P2', 400, 140)],
      netze: [['R.y', 'D1.a'], ['S.y', 'D2.b'], ['D1.y', 'P1.a', 'D2.a'], ['D2.y', 'P2.a', 'D1.b']],
      // Rückkopplung über Kreuz wie im Schulbuch: Q geht zum oberen Eingang von D2, Q̅ zum unteren Eingang von D1
      wege: { 2: [[[240, 20], [360, 20]], [[280, 20], [280, 70], [140, 70], [140, 120], [160, 120]]],
        3: [[[240, 140], [360, 140]], [[300, 140], [300, 90], [120, 90], [120, 40], [160, 40]]] },
      ablauf: [...takte('R', 1, 0.1), ...takte('S', 1, 0.3)],
      soll: [{ name: 'D1', groesse: 'pegel.y', wert: 1 }, { name: 'D2', groesse: 'pegel.y', wert: 0 }, { name: 'P1', groesse: 'z.an', wert: 1 }],
    }),
    // Baustein: S ein, S aus → Q = 1 gespeichert; dann S und R ein → R hat Vorrang: Q = 0, Q̅ = 0
    B({
      id: 'rs-baustein', titel: { de: 'RS-Flipflop als Baustein', fr: 'Bascule RS en bloc' },
      text: { de: 'Das RS-Flipflop als Baustein verhält sich wie die NOR-Schaltung: Setzen mit S, Rücksetzen mit R. Bei S = R = 1 setzt sich R durch (rücksetzdominant).', fr: 'La bascule RS en bloc se comporte comme le montage à NON-OU : mise à 1 par S, mise à 0 par R. Pour S = R = 1, R l’emporte.' },
      frage: { de: 'Welchen Zustand hat Q, wenn danach zuerst R auf 0 geht?', fr: 'Quel est l’état de Q si R repasse d’abord à 0 ?' },
      teile: [sw('S', 0, 0), sw('R', 0, 80), tl('K1', 'RS', 200, 40), led('P1', 400, 20), led('P2', 400, 100)],
      netze: [['S.y', 'K1.S'], ['R.y', 'K1.R'], ['K1.Q', 'P1.a'], ['K1.QN', 'P2.a']],
      ablauf: [...klick(0.1, 'S', 'S'), ...klick(0.4, 'S', 'R')],
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 0 }, { name: 'K1', groesse: 'pegel.QN', wert: 0 }, { name: 'K1', groesse: 'z.q', wert: 0 }],
    }),
    // Frequenzteiler: D = Q̅ jedes D-Flipflops; 3 Takte: K1 0→1→0→1, K2 kippt bei steigender Flanke von Q̅1 (2. Takt) → Q1 = 1, Q2 = 1
    B({
      id: 'd-teiler', titel: { de: 'D-Flipflop als Frequenzteiler', fr: 'Bascule D en diviseur de fréquence' },
      text: { de: 'Mit D = Q̅ kippt das D-Flipflop bei jeder steigenden Taktflanke: Q hat die halbe Taktfrequenz. Die zweite Stufe teilt nochmals durch 2; beobachte das Zeitablaufdiagramm.', fr: 'Avec D = Q̅, la bascule D change d’état à chaque front montant : Q a la moitié de la fréquence d’horloge. Le second étage divise encore par 2 ; observe le chronogramme.' },
      frage: { de: 'Welche Frequenz hat Q2 bei einem Takt von 8 Hz?', fr: 'Quelle est la fréquence de Q2 pour une horloge de 8 Hz ?' },
      teile: [ts('T', 0, 40), tl('K1', 'DFF', 200, 20), tl('K2', 'DFF', 400, 20), led('P1', 600, -60), led('P2', 600, 0)],
      netze: [['T.y', 'K1.C'], ['K1.QN', 'K1.D', 'K2.C'], ['K2.QN', 'K2.D'], ['K1.Q', 'P1.a'], ['K2.Q', 'P2.a']],
      ablauf: takte('T', 3),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // J = K = 1: Kippen bei jeder Flanke; 5 Takte → Q = 1
    B({
      id: 'jk-toggle', titel: { de: 'JK-Flipflop im Kippbetrieb', fr: 'Bascule JK en mode basculement' },
      text: { de: 'Mit J = K = 1 wechselt das JK-Flipflop bei jeder steigenden Taktflanke seinen Zustand. S und R liegen fest auf 0; tippe den Takt T und zähle die Wechsel.', fr: 'Avec J = K = 1, la bascule JK change d’état à chaque front montant. S et R sont fixés à 0 ; appuie sur l’horloge T et compte les changements.' },
      frage: { de: 'Was ändert sich, wenn K auf 0 gelegt wird?', fr: 'Que change le fait de mettre K à 0 ?' },
      teile: [tl('G1', 'Pegel', 0, -40, { w: 1 }), ts('T', 0, 40), tl('G2', 'Pegel', 0, 160, { w: 0 }), tl('K1', 'JKFF', 220, 40), led('P1', 400, 20)],
      netze: [['G1.y', 'K1.J', 'K1.K'], ['T.y', 'K1.C'], ['G2.y', 'K1.S', 'K1.R'], ['K1.Q', 'P1.a']],
      ablauf: takte('T', 5),
      soll: [{ name: 'K1', groesse: 'pegel.Q', wert: 1 }, { name: 'K1', groesse: 'pegel.QN', wert: 0 }],
    }),
    // Asynchron: Taktgeber 10 Hz an K1, Q̅ jeder Stufe taktet die nächste (T = 1) → aufwärts.
    // Steigende Flanken bei t = 0,05 s, 0,15 s, … → bis t = 1,1 s genau 11 Flanken = 1011₂: Q0 = 1, Q1 = 1, Q2 = 0, Q3 = 1
    B({
      id: 'zaehler-asynchron', titel: { de: 'Asynchroner 4-Bit-Zähler aus T-Flipflops', fr: 'Compteur asynchrone 4 bits à bascules T' },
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
    // Synchroner Zähler: 7 Takte → n = 7 = 0111₂, Anzeige 7
    B({
      id: 'zaehler-7seg', titel: { de: 'Synchroner Vorwärtszähler mit 7-Segment-Anzeige', fr: 'Compteur synchrone avec afficheur 7 segments' },
      text: { de: 'Der Zählerbaustein zählt bei jeder steigenden Flanke um eins weiter, der Decoder zeigt den Stand als Ziffer. Ab 10 erscheint keine Ziffer mehr (Pseudotetraden), nach 15 folgt 0; mit R wird zurückgesetzt.', fr: 'Le compteur avance d’une unité à chaque front montant, le décodeur affiche la valeur. À partir de 10, plus aucun chiffre ne s’affiche (pseudo-tétrades), après 15 vient 0 ; R remet à zéro.' },
      frage: { de: 'Was zeigt die Anzeige nach dem 12. Takt?', fr: 'Qu’affiche l’afficheur après la 12e impulsion ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('A1', 'ZaehlerV', 220, 40), tl('P1', 'BCD7', 440, 40)],
      netze: [['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: takte('T', 7),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 7 }, { name: 'A1', groesse: 'pegel.Q2', wert: 1 }, { name: 'P1', groesse: 'z.n', wert: 7 }],
    }),
    // Rückwärts: 0 → 15 → 14 → 13 nach 3 Takten = 1101₂ = D
    B({
      id: 'zaehler-rueckwaerts', titel: { de: 'Rückwärtszähler mit Hex-Anzeige', fr: 'Décompteur avec afficheur hexadécimal' },
      text: { de: 'Der Rückwärtszähler zählt bei jeder Flanke um eins zurück; nach 0 folgt 15 (F). Die Hex-Anzeige zeigt alle 16 Zustände von 0 bis F.', fr: 'Le décompteur recule d’une unité à chaque front ; après 0 vient 15 (F). L’afficheur hexadécimal montre les 16 états de 0 à F.' },
      frage: { de: 'Welche Dualzahl steht an Q3…Q0 nach drei Takten?', fr: 'Quel nombre binaire lit-on sur Q3…Q0 après trois impulsions ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('A1', 'ZaehlerR', 220, 40), tl('P1', 'Hex', 440, 40)],
      netze: [['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D']],
      ablauf: takte('T', 3),
      soll: [{ name: 'A1', groesse: 'z.n', wert: 13 }, { name: 'A1', groesse: 'pegel.Q1', wert: 0 }, { name: 'P1', groesse: 'z.n', wert: 13 }],
    }),
    // V/R̅ = 1: 5 Takte → 5; V/R̅ = 0: 2 Takte → 3; LD = 1 lädt D = 0101₂ = 5, LD = 0; 1 Takt abwärts → 4 = 0100₂
    B({
      id: 'zaehler-vorrueck', titel: { de: 'Vor-/Rückwärtszähler mit Umschalter und Laden', fr: 'Compteur-décompteur avec sélecteur et chargement' },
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
      id: 'dekade-00-99', titel: { de: 'Dekadenzähler 00 … 99', fr: 'Compteur décimal 00 … 99' },
      text: { de: 'Zwei BCD-Zähler am gleichen Takt bilden einen Zähler von 00 bis 99: Der Übertrag CO der Einerstelle (bei 9) gibt die Zehnerstelle frei. Tippe T und beobachte den Wechsel von 09 auf 10.', fr: 'Deux compteurs DCB sur la même horloge comptent de 00 à 99 : la retenue CO des unités (à 9) valide les dizaines. Appuie sur T et observe le passage de 09 à 10.' },
      frage: { de: 'Warum ist dieser Zähler synchron, obwohl er zwei Bausteine hat?', fr: 'Pourquoi ce compteur est-il synchrone bien qu’il ait deux blocs ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('G1', 'Pegel', 0, 160, { w: 1 }), tl('A1', 'Dekade', 260, 40), tl('A2', 'Dekade', 260, 320),
        tl('P1', 'BCD7', 520, 40), tl('P2', 'BCD7', 520, 320)],
      netze: [['T.y', 'A1.C', 'A2.C'], ['R.y', 'A1.R', 'A2.R'], ['G1.y', 'A1.E'], ['A1.CO', 'A2.E'],
        ['A1.Q0', 'P1.A'], ['A1.Q1', 'P1.B'], ['A1.Q2', 'P1.C'], ['A1.Q3', 'P1.D'], ['A2.Q0', 'P2.A'], ['A2.Q1', 'P2.B'], ['A2.Q2', 'P2.C'], ['A2.Q3', 'P2.D']],
      ablauf: takte('T', 23),
      soll: [{ name: 'P1', groesse: 'z.n', wert: 3 }, { name: 'P2', groesse: 'z.n', wert: 2 }, { name: 'A1', groesse: 'pegel.CO', wert: 0 }],
    }),
    // Schieberegister: E = 1, 1 Takt → 0001; E = 0, 2 Takte → 0100: Q2 = 1, sonst 0
    B({
      id: 'lauflicht', titel: { de: 'Schieberegister als Lauflicht', fr: 'Registre à décalage en chenillard' },
      text: { de: 'Bei jeder Taktflanke rückt der Inhalt des Schieberegisters eine Stelle weiter, an Q0 wird der Pegel von E übernommen. Lege E für einen Takt auf 1 und lass den Lichtpunkt durchlaufen.', fr: 'À chaque front d’horloge, le contenu du registre avance d’une position ; Q0 reprend le niveau de E. Mets E à 1 pendant une impulsion et fais défiler le point lumineux.' },
      frage: { de: 'Wie entsteht ein endloses Lauflicht?', fr: 'Comment obtenir un chenillard sans fin ?' },
      teile: [sw('E', 0, -40), ts('T', 0, 40), sw('R', 0, 120), tl('A1', 'Schiebe', 220, 40), led('P1', 420, -20), led('P2', 420, 20), led('P3', 420, 60), led('P4', 420, 100)],
      netze: [['E.y', 'A1.DS'], ['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q0', 'P1.a'], ['A1.Q1', 'P2.a'], ['A1.Q2', 'P3.a'], ['A1.Q3', 'P4.a']],
      ablauf: [...klick(0.1, 'E'), ...takte('T', 1, 0.2), ...klick(0.4, 'E'), ...takte('T', 2, 0.5)],
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }, { name: 'A1', groesse: 'z.n', wert: 4 }],
    }),
    // Halbaddierer: A = B = 1 → Σ = A ⊕ B = 0, Ü = A ∧ B = 1
    B({
      id: 'halbaddierer', titel: { de: 'Halbaddierer', fr: 'Demi-additionneur' },
      text: { de: 'Der Halbaddierer addiert zwei Bits: Σ = A ⊕ B, Übertrag CO = A ∧ B. Prüfe 1 + 1 = 10 (dual).', fr: 'Le demi-additionneur additionne deux bits : Σ = A ⊕ B, retenue CO = A ∧ B. Vérifie 1 + 1 = 10 (binaire).' },
      frage: { de: 'Warum genügt ein Halbaddierer nicht für mehrstellige Zahlen?', fr: 'Pourquoi un demi-additionneur ne suffit-il pas pour des nombres à plusieurs chiffres ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), tl('A1', 'HA', 220, 40), led('P1', 400, 20), led('P2', 400, 100)],
      netze: [['A.y', 'A1.A'], ['B.y', 'A1.B'], ['A1.S', 'P1.a'], ['A1.C', 'P2.a']],
      ablauf: klick(0.1, 'A', 'B'),
      soll: [{ name: 'A1', groesse: 'pegel.S', wert: 0 }, { name: 'A1', groesse: 'pegel.C', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }],
    }),
    // Volladdierer aus zwei HA und ODER: A = B = C = 1 → 1 + 1 + 1 = 11₂: Σ = 1, CO = 1
    B({
      id: 'volladdierer', titel: { de: 'Volladdierer aus zwei Halbaddierern', fr: 'Additionneur complet avec deux demi-additionneurs' },
      text: { de: 'Zwei Halbaddierer und ein ODER-Glied addieren drei Bits A, B und den Übertrag C. Vergleiche mit dem Volladdierer-Baustein darunter, der dieselben Eingänge hat.', fr: 'Deux demi-additionneurs et une porte OU additionnent trois bits A, B et la retenue C. Compare avec le bloc additionneur complet en dessous, qui a les mêmes entrées.' },
      frage: { de: 'Welche Ausgänge ergeben sich für A = 1, B = 0, C = 1?', fr: 'Quelles sorties obtient-on pour A = 1, B = 0, C = 1 ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), sw('C', 0, 200), tl('A1', 'HA', 220, 40), tl('A2', 'HA', 440, 120), tl('D1', 'ODER2', 640, 160), tl('A3', 'VA', 440, 320),
        led('P1', 820, 100), led('P2', 820, 160), led('P3', 820, 300), led('P4', 820, 360)],
      netze: [['A.y', 'A1.A', 'A3.A'], ['B.y', 'A1.B', 'A3.B'], ['C.y', 'A2.B', 'A3.CI'], ['A1.S', 'A2.A'], ['A1.C', 'D1.a'], ['A2.C', 'D1.b'],
        ['A2.S', 'P1.a'], ['D1.y', 'P2.a'], ['A3.S', 'P3.a'], ['A3.CO', 'P4.a']],
      ablauf: klick(0.1, 'A', 'B', 'C'),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 1 }, { name: 'P2', groesse: 'z.an', wert: 1 }, { name: 'A3', groesse: 'pegel.S', wert: 1 }, { name: 'A3', groesse: 'pegel.CO', wert: 1 }],
    }),
    // 1-Bit-Vergleicher und 2-zu-4-Decoder: A = 1, B = 0 → A>B = 1, A=B = 0; Decoder n = A + 2·B = 1 → Y1 = 1
    B({
      id: 'vergleicher-decoder', titel: { de: 'Vergleicher und Decoder', fr: 'Comparateur et décodeur' },
      text: { de: 'Der Vergleicher meldet A > B, A = B oder A < B; der Decoder setzt genau den Ausgang auf 1, dessen Nummer A + 2·B ist. Probiere alle vier Kombinationen.', fr: 'Le comparateur indique A > B, A = B ou A < B ; le décodeur met à 1 la sortie dont le numéro vaut A + 2·B. Essaie les quatre combinaisons.' },
      frage: { de: 'Wie viele Ausgänge hat ein Decoder mit drei Eingängen?', fr: 'Combien de sorties a un décodeur à trois entrées ?' },
      teile: [sw('A', 0, 0), sw('B', 0, 80), tl('A1', 'Vergleicher', 240, 40), tl('A2', 'Dec24', 240, 280),
        led('P1', 440, 0), led('P2', 440, 40), led('P3', 440, 80), led('P4', 440, 220), led('P5', 440, 260), led('P6', 440, 300), led('P7', 440, 340)],
      netze: [['A.y', 'A1.A', 'A2.A0'], ['B.y', 'A1.B', 'A2.A1'], ['A1.GR', 'P1.a'], ['A1.GL', 'P2.a'], ['A1.KL', 'P3.a'],
        ['A2.Y0', 'P4.a'], ['A2.Y1', 'P5.a'], ['A2.Y2', 'P6.a'], ['A2.Y3', 'P7.a']],
      ablauf: klick(0.1, 'A'),
      soll: [{ name: 'A1', groesse: 'pegel.GR', wert: 1 }, { name: 'A1', groesse: 'pegel.GL', wert: 0 }, { name: 'P5', groesse: 'z.an', wert: 1 }],
    }),
    // Ampel: Zählerstand n = Q1 Q0: 0 Rot, 1 Rot+Gelb, 2 Grün, 3 Gelb. Rot = Q̅1, Gelb = Q0, Grün = Q1 ∧ Q̅0.
    // 6 Takte → n = 6 = 0110₂ → Q1 = 1, Q0 = 0: Rot 0, Gelb 0, Grün 1
    B({
      id: 'ampel', titel: { de: 'Ampelsteuerung mit Zähler', fr: 'Commande de feux avec compteur' },
      text: { de: 'Die beiden unteren Zählerbits durchlaufen 0, 1, 2, 3 für Rot, Rot-Gelb, Grün und Gelb. Rot = Q̅1, Gelb = Q0, Grün = Q1 ∧ Q̅0; tippe T und verfolge die Ampelphasen.', fr: 'Les deux bits de poids faible du compteur parcourent 0, 1, 2, 3 pour rouge, rouge-jaune, vert et jaune. Rouge = Q̅1, jaune = Q0, vert = Q1 ∧ Q̅0 ; appuie sur T et suis les phases.' },
      frage: { de: 'Wie müsste man die Schaltung ändern, damit Grün doppelt so lang leuchtet?', fr: 'Comment modifier le montage pour que le vert dure deux fois plus longtemps ?' },
      teile: [ts('T', 0, 0), sw('R', 0, 80), tl('A1', 'ZaehlerV', 220, 40), tl('D1', 'NICHT', 440, -40), tl('D2', 'NICHT', 440, 60), tl('D3', 'UND2', 640, 120),
        led('P1', 820, -40), led('P2', 820, 40), led('P3', 820, 120), tl('X1', 'Messpunkt', 400, 200), tl('X2', 'Messpunkt', 400, 260)],
      netze: [['T.y', 'A1.C'], ['R.y', 'A1.R'], ['A1.Q1', 'D1.a', 'D3.a', 'X2.a'], ['A1.Q0', 'D2.a', 'P2.a', 'X1.a'], ['D1.y', 'P1.a'], ['D2.y', 'D3.b'], ['D3.y', 'P3.a']],
      ablauf: takte('T', 6),
      soll: [{ name: 'P1', groesse: 'z.an', wert: 0 }, { name: 'P2', groesse: 'z.an', wert: 0 }, { name: 'P3', groesse: 'z.an', wert: 1 }],
    }),
    // Taktgeber 2 Hz: Takt = 1, wenn Bruchteil(t·f) ≥ 0,5; steigende Flanken bei t = 0,25 s und 0,75 s.
    // Bei t = 0,9 s: Bruchteil(1,8) = 0,8 → Takt = 1. Q1 kippt zweimal → 0; Q2 kippt bei der 2. Flanke (Q̅1 steigt) → 1.
    B({
      id: 'taktgeber-zeitablauf', titel: { de: 'Taktgeber und Zeitablaufdiagramm', fr: 'Générateur d’horloge et chronogramme' },
      text: { de: 'Ein Taktgeber mit 2 Hz treibt zwei D-Flipflops als Frequenzteiler; die Messpunkte zeichnen Takt, Q1 und Q2 im Zeitablaufdiagramm auf. Lass die Zeit laufen und lies die Frequenzen ab.', fr: 'Un générateur d’horloge à 2 Hz pilote deux bascules D en diviseurs de fréquence ; les points de mesure tracent l’horloge, Q1 et Q2 dans le chronogramme. Laisse le temps s’écouler et lis les fréquences.' },
      frage: { de: 'Um welchen Faktor ist die Frequenz von Q2 kleiner als die Taktfrequenz?', fr: 'De quel facteur la fréquence de Q2 est-elle plus petite que celle de l’horloge ?' },
      teile: [tl('G1', 'Takt', 0, 40, { f: 2 }), tl('K1', 'DFF', 200, 20), tl('K2', 'DFF', 400, 20), tl('X1', 'Messpunkt', 620, -80), tl('X2', 'Messpunkt', 620, -20), tl('X3', 'Messpunkt', 620, 40)],
      netze: [['G1.y', 'K1.C', 'X1.a'], ['K1.QN', 'K1.D', 'K2.C'], ['K2.QN', 'K2.D'], ['K1.Q', 'X2.a'], ['K2.Q', 'X3.a']],
      ablauf: [], dauer: 0.9,
      soll: [{ name: 'G1', groesse: 'pegel.y', wert: 1 }, { name: 'K1', groesse: 'pegel.Q', wert: 0 }, { name: 'K2', groesse: 'pegel.Q', wert: 1 }, { name: 'X3', groesse: 'z.v', wert: 1 }],
    }),
  ];
}
