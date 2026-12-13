// Beispiele der Regelungstechnik. Sollwerte von Hand aus der geschlossenen Lösung gerechnet (Rechnung als Kommentar).
// Hinweis: Das Regelwerk rechnet in Schritten von 1 ms; der Wert bei t = dauer stammt aus dem letzten Schritt (t − 1 ms).
const N = (de, fr) => ({ de, fr });
let nr = 0;
const D = (...punkte) => ({ id: 'd' + ++nr, punkte });
const B = (typ, name, x, y, p = {}) => ({ id: name.toLowerCase().replace(/[^a-z0-9]/g, '_'), typ: 'f10.' + typ, x, y, dreh: 0, name, p });

// Blöcke in einer Zeile ab x0 im Abstand 120 (Eingang −40, Ausgang +40), nacheinander verdrahtet
function kette(y0, liste, x0 = 0) {
  const bauteile = [], draehte = [];
  liste.forEach(([typ, name, p], k) => {
    const x = x0 + 120 * k; bauteile.push(B(typ, name, x, y0, p));
    if (k) draehte.push(D([x - 80, y0], [x - 40, y0]));
  });
  return { bauteile, draehte };
}
// Rückführung: vom Draht hinter dem Block in Spalte kA (Abzweig bei x + 60) zum unteren Eingang der Summierstelle in Spalte kS
const rueck = (y0, kA, kS, tiefe = 80, x0 = 0) => { const xa = x0 + 120 * kA + 60, xs = x0 + 120 * kS; return D([xa, y0], [xa, y0 + tiefe], [xs, y0 + tiefe], [xs, y0 + 40]); };
// Störgröße unter die Summierstelle in Spalte kS führen
const stoer = (y0, kS, p, name = 'z', x0 = 0) => { const xs = x0 + 120 * kS; return { b: B('Stoerung', name, xs - 80, y0 + 80, p), d: D([xs - 40, y0 + 80], [xs, y0 + 80], [xs, y0 + 40]) }; };
const schaltung = (titel, ...teile) => ({ format: 'wbe', version: 1, titel, bauteile: teile.flatMap((t) => t.bauteile ?? []), draehte: teile.flatMap((t) => t.draehte ?? []) });
const y = (...namen) => namen.map((name) => ({ name, groesse: 'y' }));

export default [
  // P-Glied: y = K_P · h = 2 · 1 = 2 (sofort, ohne Verzögerung)
  { id: 'sprung-p', titel: N('Sprungantwort P-Glied', 'Réponse indicielle élément P'),
    text: N('Der Eingang springt bei t = 0,5 s von 0 auf 1. Der Ausgang folgt sofort mit dem K_P-fachen Wert. Ändere K_P und beobachte die Höhe der Stufe.',
      'L’entrée passe de 0 à 1 à t = 0,5 s. La sortie suit immédiatement avec K_P fois la valeur. Modifie K_P et observe la hauteur du palier.'),
    frage: N('Was passiert, wenn K_P kleiner als 1 ist?', 'Que se passe-t-il si K_P est inférieur à 1 ?'),
    schaltung: schaltung('P-Glied', kette(0, [['Sprung', 'G1', { h: 1, t0: 0.5 }], ['P', 'G2', { KP: 2 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 2, soll: [{ name: 'G2', groesse: 'y', wert: 2 }, { name: 'P1', groesse: 'y', wert: 2 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // I-Glied: y(t) = K_I · h · t = 0,5 · 1 · 4 s = 2
  { id: 'sprung-i', titel: N('Sprungantwort I-Glied', 'Réponse indicielle élément I'),
    text: N('Ein konstanter Eingang lässt den Ausgang gleichmäßig ansteigen. Die Steigung ist K_I · h. Nach T_I = 1/K_I hat der Ausgang die Höhe des Eingangs erreicht.',
      'Une entrée constante fait croître la sortie régulièrement. La pente vaut K_I · h. Après T_I = 1/K_I, la sortie atteint la valeur de l’entrée.'),
    frage: N('Was passiert, wenn der Eingang wieder auf 0 geht?', 'Que se passe-t-il si l’entrée revient à 0 ?'),
    schaltung: schaltung('I-Glied', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['I', 'G2', { KI: 0.5 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 4, soll: [{ name: 'G2', groesse: 'y', wert: 2 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // D-Glied mit Verzögerung: y(t) = K_D/T_1 · h · e^(−t/T_1) = 1/0,5 · e^(−1) = 0,7358 bei t = 0,5 s
  { id: 'sprung-d', titel: N('Sprungantwort D-Glied (mit Verzögerung)', 'Réponse indicielle élément D (avec retard)'),
    text: N('Das D-Glied reagiert nur auf Änderungen: Beim Sprung entsteht eine Spitze K_D/T_1, die mit T_1 abklingt. Bleibt der Eingang konstant, ist der Ausgang null.',
      'L’élément D ne réagit qu’aux variations : l’échelon donne une pointe K_D/T_1 qui décroît avec T_1. Si l’entrée reste constante, la sortie est nulle.'),
    frage: N('Was passiert, wenn T_1 sehr klein wird?', 'Que se passe-t-il si T_1 devient très petit ?'),
    schaltung: schaltung('D-Glied', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['D', 'G2', { KD: 1, T1: 0.5 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 0.5, soll: [{ name: 'G2', groesse: 'y', wert: 0.7358 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // PT1: y(T) = K · h · (1 − e^(−1)) = 2 · 0,6321 = 1,2642 (63 % des Endwerts nach t = T)
  { id: 'sprung-pt1', titel: N('Sprungantwort PT1-Glied', 'Réponse indicielle élément PT1'),
    text: N('Der Ausgang steigt verzögert an und nähert sich K · h. Nach einer Zeitkonstante T sind 63 % des Endwerts erreicht, nach 5 T praktisch alles.',
      'La sortie monte avec retard et tend vers K · h. Après une constante de temps T, 63 % de la valeur finale sont atteints, après 5 T pratiquement tout.'),
    frage: N('Wo liest du T im Verlauf ab?', 'Où lis-tu T sur la courbe ?'),
    schaltung: schaltung('PT1-Glied', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT1', 'G2', { K: 2, T: 0.5 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 0.5, soll: [{ name: 'G2', groesse: 'y', wert: 1.2642 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // PT2 aperiodisch (T_1 = 0,5 s, T_2 = 0,2 s): y(t) = K · [1 − (T_1 e^(−t/T_1) − T_2 e^(−t/T_2)) / (T_1 − T_2)]
  // t = 1 s: (0,5 · 0,13534 − 0,2 · 0,006738) / 0,3 = 0,22107 → y = 0,7789
  { id: 'sprung-pt2-aperiodisch', titel: N('Sprungantwort PT2-Glied, aperiodisch', 'Réponse indicielle élément PT2, apériodique'),
    text: N('Zwei Zeitkonstanten hintereinander: Der Verlauf beginnt waagrecht (Wendepunkt) und läuft ohne Überschwingen auf den Endwert. Die Dämpfung ist größer als 1.',
      'Deux constantes de temps en série : la courbe démarre horizontalement (point d’inflexion) et atteint la valeur finale sans dépassement. L’amortissement est supérieur à 1.'),
    frage: N('Was passiert, wenn T_2 gegen null geht?', 'Que se passe-t-il si T_2 tend vers zéro ?'),
    schaltung: schaltung('PT2 aperiodisch', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT2', 'G2', { form: 'T1T2', K: 1, T1: 0.5, T2: 0.2 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 1, soll: [{ name: 'G2', groesse: 'y', wert: 0.7789 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // PT2 schwingend (T = 0,1 s → ω_0 = 10 s⁻¹, D = 0,2): Überschwingweite ü = e^(−π·D/√(1−D²)) = e^(−0,6413) = 0,5266
  // Zeitpunkt des Maximums t_m = π / (ω_0 · √(1−D²)) = π / 9,798 = 0,3206 s → y_max = 1,5266
  { id: 'sprung-pt2-schwingend', titel: N('Sprungantwort PT2-Glied, schwingend', 'Réponse indicielle élément PT2, oscillant'),
    text: N('Bei kleiner Dämpfung D schwingt der Ausgang über den Endwert hinaus und pendelt sich ein. Die Überschwingweite hängt nur von D ab.',
      'Avec un faible amortissement D, la sortie dépasse la valeur finale et oscille avant de se stabiliser. Le dépassement ne dépend que de D.'),
    frage: N('Ab welcher Dämpfung verschwindet das Überschwingen?', 'À partir de quel amortissement le dépassement disparaît-il ?'),
    schaltung: schaltung('PT2 schwingend', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT2', 'G2', { form: 'D', K: 1, T: 0.1, D: 0.2 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), sim: { fenster: 3 }, dauer: 0.321, soll: [{ name: 'G2', groesse: 'y', wert: 1.5266 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // Totzeit T_t = 0,5 s: Sprung: y = h = 1 für t ≥ T_t; Rampe (m = 1/s): y(t) = m · (t − T_t) = 1 · (2 − 0,5) = 1,5
  { id: 'sprung-totzeit', titel: N('Totzeitglied: Sprung und Rampe', 'Retard pur : échelon et rampe'),
    text: N('Das Totzeitglied gibt den Eingang unverändert, aber um T_t später aus – wie ein Förderband. Oben ein Sprung, unten eine Rampe: beide Verläufe sind um T_t nach rechts verschoben.',
      'Le retard pur restitue l’entrée inchangée, mais T_t plus tard – comme un tapis roulant. En haut un échelon, en bas une rampe : les deux courbes sont décalées de T_t vers la droite.'),
    frage: N('Warum ist eine Totzeit im Regelkreis so unangenehm?', 'Pourquoi un temps mort est-il si gênant dans une boucle de régulation ?'),
    schaltung: schaltung('Totzeit', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PTt', 'G2', { Tt: 0.5 }], ['Anzeige', 'P1']]),
      kette(120, [['Rampe', 'G3', { m: 1, t0: 0 }], ['PTt', 'G4', { Tt: 0.5 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'G2', 'G3', 'G4'), dauer: 2, soll: [{ name: 'G2', groesse: 'y', wert: 1 }, { name: 'G4', groesse: 'y', wert: 1.5 }] },

  // IT1 (K_I = 1/s, T = 0,5 s): y(t) = K_I · h · [t − T · (1 − e^(−t/T))] = 2 − 0,5 · (1 − e^(−4)) = 1,5092
  { id: 'sprung-it1', titel: N('Sprungantwort IT1-Glied', 'Réponse indicielle élément IT1'),
    text: N('Das IT1-Glied integriert verzögert: Der Anstieg beginnt sanft und wird dann zur Geraden mit der Steigung K_I · h. Die Gerade schneidet die Zeitachse bei t = T.',
      'L’élément IT1 intègre avec retard : la montée démarre doucement puis devient une droite de pente K_I · h. La droite coupe l’axe du temps en t = T.'),
    frage: N('Wo kommt so ein Verhalten bei einem Motor vor?', 'Où rencontre-t-on ce comportement sur un moteur ?'),
    schaltung: schaltung('IT1-Glied', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['IT1', 'G2', { KI: 1, T: 0.5 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 2, soll: [{ name: 'G2', groesse: 'y', wert: 1.5092 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // PI-Regler (K_P = 2, T_n = 1 s): Sprung e = 1: y = K_P · (1 + t/T_n) = 2 · (1 + 2) = 6 bei t = 2 s
  // Rampe e = m · t (m = 0,5/s): y = K_P · (m·t + m·t²/(2·T_n)) = 2 · (1 + 1) = 4
  { id: 'regler-pi', titel: N('Sprung- und Rampenantwort PI-Regler', 'Réponses indicielle et à la rampe du régulateur PI'),
    text: N('Oben: Der PI-Regler springt auf K_P · e und integriert dann weiter. Nach der Nachstellzeit T_n hat der I-Anteil den P-Anteil verdoppelt – so liest man T_n ab. Unten: dieselbe Wirkung bei einer Rampe.',
      'En haut : le régulateur PI saute à K_P · e puis continue d’intégrer. Après le temps T_n, la part I a doublé la part P – c’est ainsi qu’on lit T_n. En bas : même effet avec une rampe.'),
    frage: N('Was ändert sich, wenn du T_n halbierst?', 'Que change la division de T_n par deux ?'),
    schaltung: schaltung('PI-Regler', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PI', 'K1', { KP: 2, Tn: 1 }], ['Anzeige', 'P1']]),
      kette(120, [['Rampe', 'G2', { m: 0.5, t0: 0 }], ['PI', 'K2', { KP: 2, Tn: 1 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'K1', 'G2', 'K2'), dauer: 2, soll: [{ name: 'K1', groesse: 'y', wert: 6 }, { name: 'K2', groesse: 'y', wert: 4 }] },

  // PD-Regler (K_P = 1, T_v = 0,5 s, T_1 = 0,1 s): Sprung: y = K_P · (1 + T_v/T_1 · e^(−t/T_1)) = 1 + 5 · e^(−2) = 1,6767 bei t = 0,2 s
  // Rampe (m = 1/s): y = K_P · m · (t + T_v · (1 − e^(−t/T_1))) = 0,2 + 0,5 · 0,8647 = 0,6323
  { id: 'regler-pd', titel: N('Sprung- und Rampenantwort PD-Regler', 'Réponses indicielle et à la rampe du régulateur PD'),
    text: N('Der D-Anteil reagiert auf die Änderung: beim Sprung eine kurze Spitze, bei der Rampe ein Vorsprung. Die Rampenantwort ist gegenüber dem reinen P-Anteil um die Vorhaltzeit T_v vorverlegt.',
      'La part D réagit à la variation : une brève pointe pour l’échelon, une avance pour la rampe. La réponse à la rampe est avancée du temps T_v par rapport à la seule part P.'),
    frage: N('Warum baut man den D-Anteil mit einer kleinen Verzögerung T_1?', 'Pourquoi réalise-t-on la part D avec un petit retard T_1 ?'),
    schaltung: schaltung('PD-Regler', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PD', 'K1', { KP: 1, Tv: 0.5, T1: 0.1 }], ['Anzeige', 'P1']]),
      kette(120, [['Rampe', 'G2', { m: 1, t0: 0 }], ['PD', 'K2', { KP: 1, Tv: 0.5, T1: 0.1 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'K1', 'G2', 'K2'), dauer: 0.2, sim: { fenster: 2 }, soll: [{ name: 'K1', groesse: 'y', wert: 1.6767 }, { name: 'K2', groesse: 'y', wert: 0.6323 }] },

  // PID-Regler (K_P = 1, T_n = 1 s, T_v = 0,2 s, T_1 = 0,02 s): Sprung: y = K_P · (1 + t/T_n + T_v/T_1 · e^(−t/T_1)) = 1 + 1 + 10 · e^(−50) = 2 bei t = 1 s
  // Rampe (m = 1/s): y = K_P · m · (t + t²/(2·T_n) + T_v · (1 − e^(−t/T_1))) = 1 + 0,5 + 0,2 = 1,7
  { id: 'regler-pid', titel: N('Sprung- und Rampenantwort PID-Regler', 'Réponses indicielle et à la rampe du régulateur PID'),
    text: N('Der PID-Regler vereint alle drei Anteile: Spitze (D), Stufe (P) und Anstieg (I). Verstelle T_n und T_v und erkenne, welcher Teil des Verlaufs sich ändert.',
      'Le régulateur PID réunit les trois actions : pointe (D), palier (P) et montée (I). Modifie T_n et T_v et repère quelle partie de la courbe change.'),
    frage: N('Welcher Anteil sorgt dafür, dass keine bleibende Regelabweichung entsteht?', 'Quelle action supprime l’écart permanent ?'),
    schaltung: schaltung('PID-Regler', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PID', 'K1', { KP: 1, Tn: 1, Tv: 0.2, T1: 0.02 }], ['Anzeige', 'P1']]),
      kette(120, [['Rampe', 'G2', { m: 1, t0: 0 }], ['PID', 'K2', { KP: 1, Tn: 1, Tv: 0.2, T1: 0.02 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'K1', 'G2', 'K2'), dauer: 1, sim: { fenster: 2 }, soll: [{ name: 'K1', groesse: 'y', wert: 2 }, { name: 'K2', groesse: 'y', wert: 1.7 }] },

  // Zwei PT1 in Reihe (K_1 = 2, T_1 = 0,5 s; K_2 = 1,5, T_2 = 0,2 s): erstes Glied y_1 = 2 · (1 − e^(−2)) = 1,7293 bei t = 1 s
  // gesamt PT2 mit K = K_1 · K_2 = 3: y = 3 · [1 − (0,5 e^(−2) − 0,2 e^(−5)) / 0,3] = 3 · 0,7789 = 2,3368
  { id: 'reihe-pt1', titel: N('Reihenschaltung zweier PT1-Glieder', 'Deux éléments PT1 en série'),
    text: N('Zwei PT1-Glieder hintereinander ergeben ein PT2-Glied: Die Beiwerte multiplizieren sich, der Anstieg beginnt waagrecht. Vergleiche die Verläufe nach dem ersten und dem zweiten Glied.',
      'Deux éléments PT1 en série forment un PT2 : les gains se multiplient, la montée démarre horizontalement. Compare les courbes après le premier et le second élément.'),
    frage: N('Was ergibt sich bei drei gleichen PT1-Gliedern?', 'Qu’obtient-on avec trois éléments PT1 identiques ?'),
    schaltung: schaltung('Reihe PT1', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT1', 'G2', { K: 2, T: 0.5 }], ['PT1', 'G3', { K: 1.5, T: 0.2 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2', 'G3'), dauer: 1, sim: { fenster: 4 }, soll: [{ name: 'G2', groesse: 'y', wert: 1.7293 }, { name: 'G3', groesse: 'y', wert: 2.3368 }] },

  // Offener Kreis: x = K_P · K_S · w · (1 − e^(−t/T)) = 4 · (1 − e^(−3)) = 3,8009 bei t = 3 s
  // Geschlossener Kreis (K_0 = K_P · K_S = 4): x = K_0/(1+K_0) · w · (1 − e^(−(1+K_0)·t/T)) = 0,8 · (1 − e^(−15)) = 0,8
  { id: 'offen-geschlossen', titel: N('Offener gegen geschlossenen Kreis', 'Boucle ouverte contre boucle fermée'),
    text: N('Oben eine Steuerung (offener Kreis): Der Ausgang wird viermal so groß wie der Sollwert. Unten derselbe Regler mit Rückführung: Der Kreis ist fünfmal schneller und kommt nahe an w heran.',
      'En haut une commande (boucle ouverte) : la sortie vaut quatre fois la consigne. En bas le même régulateur avec retour : la boucle est cinq fois plus rapide et s’approche de w.'),
    frage: N('Was passiert in beiden Fällen, wenn sich K_S der Strecke ändert?', 'Que se passe-t-il dans les deux cas si le gain K_S du système varie ?'),
    schaltung: schaltung('Offen und geschlossen', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PRegler', 'K1', { KP: 4 }], ['PT1', 'G2', { K: 1, T: 1 }], ['Anzeige', 'P1']]),
      kette(160, [['Sprung', 'G3', { h: 1, t0: 0 }], ['Summe2', 'K2'], ['PRegler', 'K3', { KP: 4 }], ['PT1', 'G4', { K: 1, T: 1 }], ['Anzeige', 'P2']]),
      { draehte: [rueck(160, 3, 1)] }),
    oszi: y('G1', 'G2', 'G4'), dauer: 3, sim: { fenster: 4 }, soll: [{ name: 'G2', groesse: 'y', wert: 3.8009 }, { name: 'G4', groesse: 'y', wert: 0.8 }] },

  // P-Regler + PT1-Strecke (K_P = 2, K_S = 1,5 → K_0 = 3, w = 1): bleibende Regelabweichung e = w / (1 + K_0) = 0,25
  // x = w − e = 0,75; y = K_P · e = 0,5 (Zeitkonstante des Kreises T/(1+K_0) = 0,125 s, nach 3 s eingeschwungen)
  { id: 'kreis-p-pt1', titel: N('Regelkreis: P-Regler und PT1-Strecke', 'Boucle : régulateur P et système PT1'),
    text: N('Der P-Regler braucht eine Regeldifferenz, um eine Stellgröße zu liefern: Es bleibt die Abweichung e = w/(1 + K_0). Vergrößere K_P am Regler und beobachte, wie e kleiner wird.',
      'Le régulateur P a besoin d’un écart pour fournir une grandeur de réglage : il reste l’écart e = w/(1 + K_0). Augmente K_P et observe la diminution de e.'),
    frage: N('Warum lässt sich die Abweichung mit K_P allein nie ganz beseitigen?', 'Pourquoi l’écart ne peut-il jamais être supprimé avec K_P seul ?'),
    schaltung: schaltung('P-Regler mit PT1', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 2 }], ['PT1', 'G1', { K: 1.5, T: 0.5 }], ['Anzeige', 'P1']]),
      { draehte: [rueck(0, 3, 1)] }),
    oszi: y('W1', 'K1', 'G1'), dauer: 3, sim: { fenster: 3 }, soll: [{ name: 'G1', groesse: 'y', wert: 0.75 }, { name: 'K1', groesse: 'y', wert: 0.25 }, { name: 'K2', groesse: 'y', wert: 0.5 }] },

  // PI-Regler + PT1 (K_P = 2, T_n = T = 0,5 s, K_S = 1): T_n kompensiert T → G_0 = K_P·K_S/(T_n·s), geschlossen PT1 mit T_w = T_n/(K_P·K_S) = 0,25 s
  // x(t) = w · (1 − e^(−t/T_w)) = 1 − e^(−4) = 0,9817 bei t = 1 s; y = x/K_S · (1 + T·s) → y = 1 + e^(−4) = 1,0183
  { id: 'kreis-pi-pt1', titel: N('Regelkreis: PI-Regler und PT1-Strecke', 'Boucle : régulateur PI et système PT1'),
    text: N('Mit dem I-Anteil verschwindet die bleibende Regelabweichung: x erreicht w genau. Hier ist T_n gleich der Streckenzeitkonstante gewählt, der Kreis verhält sich wie ein PT1-Glied mit T_n/(K_P·K_S).',
      'Avec la part I, l’écart permanent disparaît : x atteint exactement w. Ici T_n est égal à la constante de temps du système, la boucle se comporte comme un PT1 de constante T_n/(K_P·K_S).'),
    frage: N('Was passiert, wenn T_n viel kleiner gewählt wird?', 'Que se passe-t-il si T_n est choisi beaucoup plus petit ?'),
    schaltung: schaltung('PI-Regler mit PT1', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 2, Tn: 0.5 }], ['PT1', 'G1', { K: 1, T: 0.5 }], ['Anzeige', 'P1']]),
      { draehte: [rueck(0, 3, 1)] }),
    oszi: y('W1', 'K2', 'G1'), dauer: 1, sim: { fenster: 3 }, soll: [{ name: 'G1', groesse: 'y', wert: 0.9817 }, { name: 'K2', groesse: 'y', wert: 1.0183 }] },

  // PI-Regler + PT2 (K_P = 1, T_n = 0,5 s; K_S = 1, T_1 = 0,5 s, T_2 = 0,1 s), Störgröße z = 0,5 bei t = 4 s am Streckeneingang
  // Beharrung mit I-Anteil: x = w = 1; Stellgröße y = w/K_S − z = 1 − 0,5 = 0,5
  { id: 'kreis-pi-pt2-stoerung', titel: N('PI-Regler und PT2-Strecke mit Störgrößensprung', 'Régulateur PI et système PT2 avec échelon de perturbation'),
    text: N('Zuerst regelt der Kreis den Sollwert aus (Führungsverhalten). Bei t = 4 s greift eine Störgröße z am Streckeneingang an: x weicht kurz ab, der Regler nimmt y zurück, bis x wieder gleich w ist (Störverhalten).',
      'La boucle atteint d’abord la consigne (comportement en poursuite). À t = 4 s, une perturbation z agit à l’entrée du système : x s’écarte brièvement, le régulateur réduit y jusqu’à ce que x soit de nouveau égal à w (comportement en régulation).'),
    frage: N('Was wäre mit einem reinen P-Regler nach der Störung?', 'Que se passerait-il avec un simple régulateur P après la perturbation ?'),
    schaltung: (() => { const z = stoer(0, 3, { h: 0.5, t0: 4 }); return schaltung('PI mit PT2 und Störung',
      kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 1, Tn: 0.5 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['PT2', 'G1', { form: 'T1T2', K: 1, T1: 0.5, T2: 0.1 }], ['Anzeige', 'P1']]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'z', 'K2', 'G1'), dauer: 8, sim: { fenster: 6 }, soll: [{ name: 'G1', groesse: 'y', wert: 1 }, { name: 'K2', groesse: 'y', wert: 0.5 }] },

  // PID-Regler + PT1-Tt-Strecke (K_S = 1, T = 1 s, T_t = 0,2 s; K_P = 1,5, T_n = 1 s, T_v = 0,1 s): I-Anteil → x = w = 1, y = w/K_S = 1
  { id: 'kreis-pid-ptt', titel: N('PID-Regler und Strecke mit Totzeit', 'Régulateur PID et système avec temps mort'),
    text: N('Die Strecke besteht aus einer Totzeit und einem PT1-Glied, wie bei einem Durchlauferhitzer mit langer Leitung. Der Regler sieht die Wirkung erst nach T_t; erhöhe K_P und beobachte, wann der Kreis zu schwingen beginnt.',
      'Le système comporte un temps mort et un élément PT1, comme un chauffe-eau avec une longue conduite. Le régulateur ne voit l’effet qu’après T_t ; augmente K_P et observe quand la boucle commence à osciller.'),
    frage: N('Warum darf K_P bei großer Totzeit nur klein sein?', 'Pourquoi K_P doit-il rester faible en présence d’un grand temps mort ?'),
    schaltung: schaltung('PID mit Totzeit', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PID', 'K2', { KP: 1.5, Tn: 1, Tv: 0.1, T1: 0.01 }], ['PTt', 'G1', { Tt: 0.2 }], ['PT1', 'G2', { K: 1, T: 1 }], ['Anzeige', 'P1']]),
      { draehte: [rueck(0, 4, 1)] }),
    oszi: y('W1', 'K2', 'G2'), dauer: 10, soll: [{ name: 'G2', groesse: 'y', wert: 1 }, { name: 'K2', groesse: 'y', wert: 1 }] },

  // Zweipunktregler (Heizung): PT1 mit K = 100 °C bei voller Leistung, T = 2 s; w = 60 °C, Schaltdifferenz 4 K
  // x pendelt zwischen w − 2 = 58 °C und w + 2 = 62 °C (Aufheizen 2·ln(42/38) = 0,20 s, Abkühlen 2·ln(62/58) = 0,13 s)
  { id: 'zweipunkt-heizung', titel: N('Zweipunktregler: Heizung', 'Régulateur tout ou rien : chauffage'),
    text: N('Der Zweipunktregler schaltet die Heizung nur ein oder aus. Die Temperatur pendelt deshalb dauernd um den Sollwert, die Breite des Bands ist die Schaltdifferenz. Verkleinere die Hysterese und beobachte die Schalthäufigkeit.',
      'Le régulateur tout ou rien ne fait que mettre le chauffage en marche ou à l’arrêt. La température oscille donc en permanence autour de la consigne, la largeur de la bande est le différentiel. Réduis l’hystérésis et observe la fréquence de commutation.'),
    frage: N('Was passiert, wenn die Hysterese null ist?', 'Que se passe-t-il si l’hystérésis est nulle ?'),
    schaltung: schaltung('Zweipunkt-Heizung', kette(0, [['Sollwert', 'W1', { w: 60 }], ['Summe2', 'K1'], ['Zweipunkt', 'K2', { yEin: 1, yAus: 0, H: 4 }], ['PT1', 'G1', { K: 100, T: 2 }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { draehte: [rueck(0, 3, 1)] }),
    oszi: y('W1', 'G1'), dauer: 6, sim: { fenster: 6 }, soll: [{ name: 'G1', groesse: 'y', wert: 60, abs: 2.2 }, { name: 'K1', groesse: 'y', wert: 0, abs: 2.2 }, { name: 'W1', groesse: 'y', wert: 60 }] },

  // Füllstand: I-Strecke (K_I = 0,5 1/s) mit P-Regler (K_P = 2): Kreis PT1 mit T_w = 1/(K_P·K_I) = 1 s
  // Entnahme z = −0,1 bei t = 3 s am Streckeneingang: Beharrung y + z = 0 → y = 0,1; e = y/K_P = 0,05 → x = 0,95 (Rest e^(−6) vernachlässigbar)
  { id: 'fuellstand', titel: N('Füllstandsregelung (I-Strecke, P-Regler)', 'Régulation de niveau (système I, régulateur P)'),
    text: N('Ein Behälter integriert den Zufluss: Er ist eine I-Strecke, deshalb genügt ein P-Regler für den Sollwert. Ab t = 3 s wird Wasser entnommen – jetzt bleibt eine kleine Abweichung, weil das Ventil offen bleiben muss.',
      'Un réservoir intègre le débit entrant : c’est un système I, un régulateur P suffit donc pour la consigne. À partir de t = 3 s on prélève de l’eau – il reste alors un petit écart, car la vanne doit rester ouverte.'),
    frage: N('Wie verschwindet die Abweichung bei Entnahme?', 'Comment supprimer l’écart en cas de prélèvement ?'),
    schaltung: (() => { const z = stoer(0, 3, { h: -0.1, t0: 3 }); return schaltung('Füllstand',
      kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 2 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['I', 'G1', { KI: 0.5 }], ['Anzeige', 'P1', { einheit: 'm' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'G1'), dauer: 9, sim: { fenster: 6 }, soll: [{ name: 'G1', groesse: 'y', wert: 0.95 }, { name: 'K2', groesse: 'y', wert: 0.1 }] },

  // Drehzahl: Motor als PT2 (K_S = 100 min⁻¹/V, T_1 = 0,5 s mechanisch, T_2 = 0,05 s elektrisch), PI-Regler K_P = 0,05 V/min⁻¹, T_n = 0,5 s,
  // Stellgröße begrenzt auf ±24 V. Laststoß z = −2 V bei t = 3 s. Beharrung: n = w = 1000 min⁻¹; y = w/K_S − z = 10 + 2 = 12 V
  { id: 'drehzahl-motor', titel: N('Drehzahlregelung eines Gleichstrommotors mit Laststoß', 'Régulation de vitesse d’un moteur à courant continu avec à-coup de charge'),
    text: N('Der Motor ist eine PT2-Strecke aus mechanischer und elektrischer Zeitkonstante. Beim Anlauf steht die Stellspannung an der Begrenzung 24 V; bei t = 3 s bremst eine Last, die Drehzahl sinkt kurz und der PI-Regler erhöht die Spannung auf 12 V.',
      'Le moteur est un système PT2 composé des constantes de temps mécanique et électrique. Au démarrage la tension de commande est limitée à 24 V ; à t = 3 s une charge freine, la vitesse baisse brièvement et le régulateur PI augmente la tension à 12 V.'),
    frage: N('Was passiert ohne Begrenzung beim Anlauf?', 'Que se passe-t-il au démarrage sans limitation ?'),
    schaltung: (() => { const z = stoer(0, 3, { h: -2, t0: 3 }, 'Last'); return schaltung('Drehzahlregelung',
      kette(0, [['Sollwert', 'W1', { w: 1000 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.05, Tn: 0.5, begr: true, ymax: 24, ymin: -24 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['PT2', 'M1', { form: 'T1T2', K: 100, T1: 0.5, T2: 0.05 }], ['Anzeige', 'P1', { einheit: 'min⁻¹' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'M1'), dauer: 6, sim: { fenster: 6 }, soll: [{ name: 'M1', groesse: 'y', wert: 1000 }, { name: 'K2', groesse: 'y', wert: 12 }] },

  // Begrenzer: Sinus Û = 2, f = 1 Hz; bei t = 0,25 s ist y_Sinus = 2 · sin(π/2) = 2, nach dem Begrenzer y = y_max = 1
  { id: 'begrenzer', titel: N('Begrenzer', 'Limiteur'),
    text: N('Der Begrenzer lässt das Signal zwischen Unter- und Obergrenze unverändert durch und schneidet alles darüber ab. So wirkt jedes Stellglied mit endlicher Leistung.',
      'Le limiteur laisse passer le signal entre les limites et coupe tout ce qui dépasse. Tout actionneur de puissance finie agit ainsi.'),
    frage: N('Wo in der Werkstatt begegnet dir eine solche Begrenzung?', 'Où rencontres-tu une telle limitation à l’atelier ?'),
    schaltung: schaltung('Begrenzer', kette(0, [['Sinus', 'G1', { A: 2, f: 1 }], ['Begrenzer', 'K1', { ymax: 1, ymin: -1 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'K1'), dauer: 0.25, sim: { fenster: 3 }, soll: [{ name: 'G1', groesse: 'y', wert: 2 }, { name: 'K1', groesse: 'y', wert: 1 }] },

  // Rechteck (0/1, f = 0,5 Hz, Tastgrad 0,5) an PT1 (T = 0,2 s): kurz vor der fallenden Flanke (t = 1 s) y = 1 − e^(−5) = 0,9933
  { id: 'rechteck-pt1', titel: N('Rechtecksignal an einem PT1-Glied', 'Signal rectangulaire sur un élément PT1'),
    text: N('Jede Flanke des Rechtecks wirkt wie ein Sprung: Das PT1-Glied lädt und entlädt sich mit der Zeitkonstante T. Ist T groß gegenüber der Periodendauer, glättet das Glied das Signal.',
      'Chaque front du signal rectangulaire agit comme un échelon : l’élément PT1 se charge et se décharge avec la constante de temps T. Si T est grand devant la période, l’élément lisse le signal.'),
    frage: N('Was passiert, wenn T = 2 s ist?', 'Que se passe-t-il si T = 2 s ?'),
    schaltung: schaltung('Rechteck an PT1', kette(0, [['Rechteck', 'G1', { hoch: 1, tief: 0, f: 0.5, tast: 0.5 }], ['PT1', 'G2', { K: 1, T: 0.2 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 1, sim: { fenster: 6 }, soll: [{ name: 'G2', groesse: 'y', wert: 0.9933 }, { name: 'G1', groesse: 'y', wert: 1 }] },

  // Summierstelle mit drei Eingängen: y = +5 − 2 + 1 = 4
  { id: 'summierstelle', titel: N('Summierstelle mit drei Eingängen', 'Sommateur à trois entrées'),
    text: N('Die Summierstelle addiert ihre Eingänge mit dem eingestellten Vorzeichen. Im Regelkreis bildet sie mit + und − die Regeldifferenz e = w − x.',
      'Le sommateur additionne ses entrées avec le signe choisi. Dans une boucle, avec + et −, il forme l’écart e = w − x.'),
    frage: N('Welches Vorzeichen braucht die Rückführung im Regelkreis?', 'Quel signe faut-il pour le retour dans une boucle ?'),
    schaltung: schaltung('Summierstelle', kette(0, [['Konstante', 'G1', { c: 5 }], ['Summe3', 'K1', { sa: '+', sb: '-', sc: '+' }], ['Anzeige', 'P1']]),
      { bauteile: [B('Konstante', 'G2', 40, 120, { c: 2 }), B('Konstante', 'G3', 40, -120, { c: 1 })], draehte: [D([80, 120], [120, 120], [120, 40]), D([80, -120], [120, -120], [120, -40])] }),
    oszi: y('K1'), dauer: 1, sim: { fenster: 2 }, soll: [{ name: 'K1', groesse: 'y', wert: 4 }, { name: 'P1', groesse: 'y', wert: 4 }] },
];
