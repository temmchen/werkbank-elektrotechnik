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

const ALT = [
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

// ------------------------------------------------------------ Hilfen für die Bibliothek
// Regelkreis in einer Zeile mit Rückführung vom Block in Spalte kA zur Summierstelle in Spalte kS
const kreis = (y0, liste, kA, kS = 1, tiefe = 80) => { const k = kette(y0, liste); k.draehte.push(rueck(y0, kA, kS, tiefe)); return k; };
// gespiegeltes Glied (Signal läuft von rechts nach links, z. B. in der Rückführung)
const BS = (typ, name, x, yy, p) => ({ ...B(typ, name, x, yy, p), spiegel: true });
// Parallelschaltung: Quelle bei x = 0, Glieder bei x = 180 (Zeilen y0, y0 + 100, y0 − 100), Summierstelle bei 360, Anzeige bei 480
function parallel(y0, [qt, qn, qp], glieder, anzeige = 'P1') {
  const n = glieder.length, dy = [0, 100, -100];
  const bauteile = [B(qt, qn, 0, y0, qp), B(n === 3 ? 'Summe3' : 'Summe2', 'K1', 360, y0, n === 3 ? { sa: '+', sb: '+', sc: '+' } : { sa: '+', sb: '+' }), B('Anzeige', anzeige, 480, y0)];
  const draehte = [D([40, y0], [140, y0]), D([220, y0], [320, y0]), D([400, y0], [440, y0])];
  glieder.forEach(([typ, name, p], k) => {
    bauteile.push(B(typ, name, 180, y0 + dy[k], p));
    if (k) { draehte.push(D([100, y0], [100, y0 + dy[k]], [140, y0 + dy[k]])); draehte.push(D([220, y0 + dy[k]], [360, y0 + dy[k]], [360, y0 + Math.sign(dy[k]) * 40])); }
  });
  return { bauteile, draehte };
}
const yy = (name, wert, mehr = {}) => ({ name, groesse: 'y', wert, ...mehr });

const NEU = [
  // ======================================================== Übertragungsglieder
  // Rampe m = 0,5/s an P (K_P = 2): y = K_P · m · t = 2 · 0,5 · 2,5 = 2,5 bei t = 2,5 s
  // Sinus Û = 1, f = 0,5 Hz an P (K_P = 2): y = 2 · sin(2·π·0,5·2,5) = 2 · sin(2,5·π) = 2
  { id: 'p-rampe-sinus', titel: N('P-Glied an Rampe und Sinus', 'Élément P avec rampe et sinus'),
    text: N('Das P-Glied verstärkt jedes Signal mit K_P, ohne die Form zu ändern: Die Rampe wird steiler, der Sinus höher, aber nicht verschoben. So arbeitet ein idealer Messverstärker oder ein Hebel.',
      'L’élément P amplifie tout signal par K_P sans en changer la forme : la rampe devient plus raide, le sinus plus grand, mais sans décalage. Ainsi fonctionne un amplificateur de mesure idéal ou un levier.'),
    frage: N('Gibt es beim P-Glied eine Phasenverschiebung?', 'L’élément P provoque-t-il un déphasage ?'),
    schaltung: schaltung('P-Glied an Rampe und Sinus', kette(0, [['Rampe', 'G1', { m: 0.5, t0: 0 }], ['P', 'G2', { KP: 2 }], ['Anzeige', 'P1']]),
      kette(120, [['Sinus', 'G3', { A: 1, f: 0.5 }], ['P', 'G4', { KP: 2 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'G2', 'G3', 'G4'), dauer: 2.5, sim: { fenster: 5 }, soll: [yy('G2', 2.5), yy('G4', 2)] },

  // Rechteck ±1, f = 0,5 Hz an I (K_I = 2/s): 0 … 1 s steigt y mit 2/s auf 2, danach fällt y mit 2/s: y(1,5 s) = 2 − 2 · 0,5 = 1
  { id: 'i-rechteck', titel: N('I-Glied an Rechtecksignal', 'Élément I avec signal rectangulaire'),
    text: N('Ein Rechteck zwischen +1 und −1 lässt das I-Glied abwechselnd auf- und abintegrieren: Am Ausgang entsteht ein Dreieck. So erzeugt ein Funktionsgenerator aus einem Rechteck ein Dreiecksignal.',
      'Un signal rectangulaire entre +1 et −1 fait intégrer l’élément I alternativement vers le haut et vers le bas : la sortie est un triangle. C’est ainsi qu’un générateur de fonctions produit un signal triangulaire.'),
    frage: N('Was passiert, wenn der Tastgrad nicht 0,5 ist?', 'Que se passe-t-il si le rapport cyclique n’est pas 0,5 ?'),
    schaltung: schaltung('I-Glied an Rechteck', kette(0, [['Rechteck', 'G1', { hoch: 1, tief: -1, f: 0.5, tast: 0.5 }], ['I', 'G2', { KI: 2 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 1.5, sim: { fenster: 6 }, soll: [yy('G2', 1), yy('G1', -1)] },

  // Rampe m = 2/s an D (K_D = 0,5 s): ideal y = K_D · m = 1; mit T_1 = 0,2 s: y = K_D · m · (1 − e^(−t/T_1)) = 1 · (1 − e^(−10)) = 1,0 bei t = 2 s
  { id: 'd-rampe', titel: N('D-Glied an einer Rampe', 'Élément D avec une rampe'),
    text: N('Die Rampe ändert sich gleichmäßig, das D-Glied liefert deshalb einen konstanten Wert K_D · m. Oben das ideale D-Glied, unten das DT1-Glied mit Verzögerung T_1, das den Endwert erst nach einigen T_1 erreicht. So misst ein Tachogenerator aus dem Weg die Geschwindigkeit.',
      'La rampe varie régulièrement, l’élément D fournit donc une valeur constante K_D · m. En haut l’élément D idéal, en bas l’élément DT1 avec retard T_1, qui n’atteint la valeur finale qu’après quelques T_1. C’est ainsi qu’on obtient la vitesse à partir de la position.'),
    frage: N('Was liefert das D-Glied bei einem Sinus?', 'Que fournit l’élément D pour un sinus ?'),
    schaltung: schaltung('D-Glied an Rampe', kette(0, [['Rampe', 'G1', { m: 2, t0: 0 }], ['D', 'G2', { KD: 0.5, T1: 0 }], ['Anzeige', 'P1']]),
      kette(120, [['Rampe', 'G3', { m: 2, t0: 0 }], ['D', 'G4', { KD: 0.5, T1: 0.2 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'G2', 'G4'), dauer: 2, sim: { fenster: 3 }, soll: [yy('G2', 1), yy('G4', 1)] },

  // PT1 mit T = 1/(2·π) s = 0,159 s an Sinus f = 1 Hz → ω·T = 1: Amplitude 1/√2 = 0,707, Phase −45°
  // t = 3,375 s: Eingang sin(2·π·3,375) = sin(135°) = 0,707; Ausgang 0,707 · sin(135° − 45°) = 0,707 (Einschwingen e^(−21) vorbei)
  { id: 'pt1-sinus', titel: N('PT1-Glied an Sinus: Amplitude und Phase', 'Élément PT1 avec sinus : amplitude et phase'),
    text: N('Bei der Kreisfrequenz ω = 1/T antwortet das PT1-Glied mit 70,7 % der Amplitude und läuft um 45° (ein Achtel Periode) nach. Erhöhe die Frequenz: Der Ausgang wird kleiner und läuft weiter nach. So glättet ein RC-Tiefpass Störungen auf einer Messleitung.',
      'À la pulsation ω = 1/T, l’élément PT1 répond avec 70,7 % de l’amplitude et un retard de 45° (un huitième de période). Augmente la fréquence : la sortie diminue et retarde davantage. Ainsi un passe-bas RC lisse les perturbations d’une ligne de mesure.'),
    frage: N('Wie groß ist die Amplitude bei ω = 10/T?', 'Quelle est l’amplitude pour ω = 10/T ?'),
    schaltung: schaltung('PT1 an Sinus', kette(0, [['Sinus', 'G1', { A: 1, f: 1 }], ['PT1', 'G2', { K: 1, T: 0.159155 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2'), dauer: 3.375, sim: { fenster: 3 }, soll: [yy('G2', 0.7071, { tol: 0.02 }), yy('G1', 0.7071, { tol: 0.02 })] },

  // drei PT1 (K = 1) mit T = 0,25 s / 0,5 s / 1 s bei t = 1 s: 1 − e^(−4) = 0,9817; 1 − e^(−2) = 0,8647; 1 − e^(−1) = 0,6321
  { id: 'pt1-drei-t', titel: N('PT1-Glieder mit drei Zeitkonstanten', 'Éléments PT1 avec trois constantes de temps'),
    text: N('Drei PT1-Glieder mit gleichem K, aber T = 0,25 s, 0,5 s und 1 s. Alle erreichen denselben Endwert, aber verschieden schnell: Nach t = T sind es jeweils 63 %. Ein kleiner Heizlüfter hat ein kleines T, ein Kachelofen ein großes.',
      'Trois éléments PT1 de même K, mais T = 0,25 s, 0,5 s et 1 s. Tous atteignent la même valeur finale, mais plus ou moins vite : après t = T, chacun en est à 63 %. Un petit radiateur soufflant a un petit T, un poêle en faïence un grand.'),
    frage: N('Wie lange dauert es jeweils bis 99 %?', 'Combien de temps faut-il à chacun pour atteindre 99 % ?'),
    schaltung: schaltung('PT1 drei Zeitkonstanten', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT1', 'G2', { K: 1, T: 0.25 }], ['Anzeige', 'P1']]),
      kette(120, [['Sprung', 'G3', { h: 1, t0: 0 }], ['PT1', 'G4', { K: 1, T: 0.5 }], ['Anzeige', 'P2']]),
      kette(240, [['Sprung', 'G5', { h: 1, t0: 0 }], ['PT1', 'G6', { K: 1, T: 1 }], ['Anzeige', 'P3']])),
    oszi: y('G2', 'G4', 'G6'), dauer: 1, sim: { fenster: 5 }, soll: [yy('G2', 0.9817), yy('G4', 0.8647), yy('G6', 0.6321)] },

  // PT2 mit T = 0,1 s (ω_0 = 10/s), t = 0,3 s:
  // D < 1: y = 1 − e^(−D·ω_0·t) · [cos(ω_d·t) + D/√(1−D²) · sin(ω_d·t)], ω_d = ω_0·√(1−D²): D = 0,2 → 1,5151; D = 0,5 → 1,1244; D = 0,7 → 0,9653
  // D = 1: y = 1 − (1 + ω_0·t) · e^(−ω_0·t) = 1 − 4 · e^(−3) = 0,8009
  // D = 2: T_1,2 = T/(D ∓ √(D²−1)) = 0,0268 s und 0,3732 s; y = 1 − (T_2·e^(−t/T_2) − T_1·e^(−t/T_1))/(T_2 − T_1) = 0,5178
  { id: 'pt2-daempfung', titel: N('PT2-Glieder mit fünf Dämpfungen', 'Éléments PT2 avec cinq amortissements'),
    text: N('Fünf PT2-Glieder mit gleichem T, aber D = 0,2 / 0,5 / 0,7 / 1 / 2. Bei kleinem D schwingt der Ausgang stark über, bei D = 0,7 nur wenig, ab D = 1 gar nicht mehr, und bei D = 2 wird er träge. Stoßdämpfer im Auto und Zeigermessgeräte stellt man auf etwa D = 0,7 ein.',
      'Cinq éléments PT2 de même T, mais D = 0,2 / 0,5 / 0,7 / 1 / 2. Avec un petit D, la sortie dépasse fortement, avec D = 0,7 un peu, à partir de D = 1 plus du tout, et avec D = 2 elle devient lente. On règle les amortisseurs de voiture et les appareils à aiguille vers D = 0,7.'),
    frage: N('Welche Dämpfung erreicht den Endwert am schnellsten ohne großes Überschwingen?', 'Quel amortissement atteint le plus vite la valeur finale sans grand dépassement ?'),
    schaltung: schaltung('PT2 fünf Dämpfungen', ...[0.2, 0.5, 0.7, 1, 2].map((d, k) => kette(120 * k, [['Sprung', 'G' + (2 * k + 1), { h: 1, t0: 0 }], ['PT2', 'G' + (2 * k + 2), { form: 'D', K: 1, T: 0.1, D: d }], ['Anzeige', 'P' + (k + 1)]]))),
    oszi: y('G2', 'G4', 'G6', 'G8', 'G10'), dauer: 0.3, sim: { fenster: 2 },
    soll: [yy('G2', 1.5151), yy('G4', 1.1244), yy('G6', 0.9653), yy('G8', 0.8009), yy('G10', 0.5178)] },

  // Totzeit T_t = 0,5 s, dann PT1 (K = 2, T = 1 s): y(t) = K · (1 − e^(−(t − T_t)/T)) = 2 · (1 − e^(−1,5)) = 1,5537 bei t = 2 s
  { id: 'ptt-pt1', titel: N('PT1-Glied mit Totzeit', 'Élément PT1 avec temps mort'),
    text: N('Erst passiert während T_t gar nichts, dann steigt der Ausgang wie beim PT1-Glied. Mit diesem Ersatzmodell beschreibt man viele Strecken: Ofen, Wärmetauscher, Förderband mit Waage.',
      'D’abord rien ne se passe pendant T_t, puis la sortie monte comme pour un PT1. Ce modèle simplifié décrit de nombreux systèmes : four, échangeur de chaleur, tapis roulant avec balance.'),
    frage: N('Wie liest du T_t und T aus dem Verlauf ab?', 'Comment lis-tu T_t et T sur la courbe ?'),
    schaltung: schaltung('PT1 mit Totzeit', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PTt', 'G2', { Tt: 0.5, K: 1 }], ['PT1', 'G3', { K: 2, T: 1 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'G2', 'G3'), dauer: 2, sim: { fenster: 6 }, soll: [yy('G2', 1), yy('G3', 1.5537)] },

  // drei gleiche PT1 (K = 1, T = 1 s): nach zwei Gliedern y = 1 − (1 + t/T) · e^(−t/T) = 1 − 4 · e^(−3) = 0,8009 bei t = 3 s
  // nach drei Gliedern y = 1 − (1 + t/T + t²/(2·T²)) · e^(−t/T) = 1 − 8,5 · e^(−3) = 0,5768; Wendetangente: T_u ≈ 0,8 s, T_g ≈ 3,7 s
  { id: 'pt3-wendetangente', titel: N('PT3-Strecke aus drei PT1-Gliedern (Wendetangente)', 'Système PT3 de trois éléments PT1 (tangente d’inflexion)'),
    text: N('Mit jedem weiteren PT1-Glied beginnt die Sprungantwort flacher und wird S-förmig. Am Wendepunkt der letzten Kurve legt man die Tangente an und liest Verzugszeit T_u ≈ 0,8 s und Ausgleichszeit T_g ≈ 3,7 s ab. So kennzeichnet man Heizungsstrecken für die Reglereinstellung.',
      'Avec chaque élément PT1 supplémentaire, la réponse démarre plus à plat et prend une forme en S. Au point d’inflexion de la dernière courbe, on trace la tangente et on lit le temps de retard T_u ≈ 0,8 s et le temps d’établissement T_g ≈ 3,7 s. On caractérise ainsi les systèmes de chauffage pour régler le régulateur.'),
    frage: N('Ist diese Strecke nach T_g/T_u gut regelbar?', 'Ce système est-il facile à régler d’après T_g/T_u ?'),
    steckbrief: 'f10.wendetangente',
    schaltung: schaltung('PT3', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT1', 'G2', { K: 1, T: 1 }], ['PT1', 'G3', { K: 1, T: 1 }], ['PT1', 'G4', { K: 1, T: 1 }], ['Anzeige', 'P1']])),
    oszi: y('G2', 'G3', 'G4'), dauer: 3, sim: { fenster: 6 }, soll: [yy('G2', 0.9502), yy('G3', 0.8009), yy('G4', 0.5768)] },

  // Totzone b = 0,5 an Sinus Û = 2, f = 1 Hz: bei t = 0,25 s Eingang 2, Ausgang 2 − 0,5 = 1,5
  { id: 'totzone-sinus', titel: N('Totzone an einem Sinus', 'Zone morte avec un sinus'),
    text: N('Kleine Werte zwischen −0,5 und +0,5 kommen nicht durch, darüber folgt der Ausgang um 0,5 kleiner. Der Sinus verliert seine Mitte. So wirkt die Lose in einem Zahnradgetriebe oder die Haftreibung eines Ventils.',
      'Les petites valeurs entre −0,5 et +0,5 ne passent pas, au-delà la sortie suit avec 0,5 de moins. Le sinus perd sa partie centrale. C’est l’effet du jeu dans un engrenage ou du frottement d’adhérence d’une vanne.'),
    frage: N('Was sieht man, wenn die Amplitude kleiner als 0,5 ist?', 'Que voit-on si l’amplitude est inférieure à 0,5 ?'),
    steckbrief: 'f10.totzone',
    schaltung: schaltung('Totzone', kette(0, [['Sinus', 'G1', { A: 2, f: 1 }], ['Totzone', 'K1', { b: 0.5 }], ['Anzeige', 'P1']])),
    oszi: y('G1', 'K1'), dauer: 0.25, sim: { fenster: 3 }, soll: [yy('G1', 2), yy('K1', 1.5)] },

  // ======================================================== Zusammenschaltung
  // P (K_P = 2) parallel I (K_I = 2/s): y = 2 + 2 · t = 6 bei t = 2 s; PI-Regler K_P = 2, T_n = K_P/K_I = 1 s: y = 2 · (1 + 2) = 6
  { id: 'parallel-pi', titel: N('P- und I-Glied parallel ergeben einen PI-Regler', 'Éléments P et I en parallèle : régulateur PI'),
    text: N('Oben werden ein P-Glied und ein I-Glied parallel geschaltet und addiert, unten arbeitet der fertige PI-Regler mit K_P = 2 und T_n = K_P/K_I = 1 s. Beide Verläufe sind gleich. So ist ein PI-Regler mit Operationsverstärkern aufgebaut.',
      'En haut, un élément P et un élément I sont montés en parallèle et additionnés ; en bas, le régulateur PI avec K_P = 2 et T_n = K_P/K_I = 1 s. Les deux courbes sont identiques. C’est ainsi qu’on réalise un régulateur PI avec des amplificateurs opérationnels.'),
    frage: N('Wie groß muss K_I für T_n = 0,5 s sein?', 'Quelle doit être la valeur de K_I pour T_n = 0,5 s ?'),
    steckbrief: 'f10.zusammenschaltung',
    schaltung: schaltung('P + I = PI', parallel(0, ['Sprung', 'G1', { h: 1, t0: 0 }], [['P', 'G2', { KP: 2 }], ['I', 'G3', { KI: 2 }]]),
      kette(220, [['Sprung', 'G4', { h: 1, t0: 0 }], ['PI', 'K2', { KP: 2, Tn: 1 }], ['Anzeige', 'P2']])),
    oszi: y('K1', 'K2'), dauer: 2, sim: { fenster: 4 }, soll: [yy('K1', 6), yy('K2', 6)] },

  // P (K_P = 1) parallel DT1 (K_D = 0,5 s, T_1 = 0,1 s): y = 1 + K_D/T_1 · e^(−t/T_1) = 1 + 5 · e^(−2) = 1,6767 bei t = 0,2 s
  // PD-Regler K_P = 1, T_v = K_D/K_P = 0,5 s, T_1 = 0,1 s: derselbe Wert 1,6767
  { id: 'parallel-pd', titel: N('P- und D-Glied parallel ergeben einen PD-Regler', 'Éléments P et D en parallèle : régulateur PD'),
    text: N('Ein P-Glied und ein D-Glied mit kleiner Verzögerung werden addiert. Das Ergebnis gleicht dem fertigen PD-Regler darunter mit T_v = K_D/K_P. Die Spitze beim Sprung kommt vom D-Anteil, die Stufe danach vom P-Anteil.',
      'Un élément P et un élément D avec un petit retard sont additionnés. Le résultat est identique au régulateur PD en dessous avec T_v = K_D/K_P. La pointe à l’échelon vient de la part D, le palier ensuite de la part P.'),
    frage: N('Welche Höhe hat die Spitze direkt nach dem Sprung?', 'Quelle est la hauteur de la pointe juste après l’échelon ?'),
    steckbrief: 'f10.zusammenschaltung',
    schaltung: schaltung('P + D = PD', parallel(0, ['Sprung', 'G1', { h: 1, t0: 0 }], [['P', 'G2', { KP: 1 }], ['D', 'G3', { KD: 0.5, T1: 0.1 }]]),
      kette(220, [['Sprung', 'G4', { h: 1, t0: 0 }], ['PD', 'K2', { KP: 1, Tv: 0.5, T1: 0.1 }], ['Anzeige', 'P2']])),
    oszi: y('K1', 'K2'), dauer: 0.2, sim: { fenster: 2 }, soll: [yy('K1', 1.6767), yy('K2', 1.6767)] },

  // P (1) + I (K_I = 1/s) + DT1 (K_D = 0,2 s, T_1 = 0,02 s): y = 1 + t + 10 · e^(−t/0,02) = 2 bei t = 1 s; PID K_P = 1, T_n = 1 s, T_v = 0,2 s: ebenfalls 2
  { id: 'parallel-pid', titel: N('P-, I- und D-Glied parallel ergeben einen PID-Regler', 'Éléments P, I et D en parallèle : régulateur PID'),
    text: N('Drei Glieder parallel und eine Summierstelle mit drei Eingängen bilden die Parallelform des PID-Reglers. Unten zum Vergleich der fertige PID-Regler mit T_n = K_P/K_I und T_v = K_D/K_P. In jedem Kompaktregler steckt dieser Aufbau als Rechenvorschrift.',
      'Trois éléments en parallèle et un sommateur à trois entrées forment la structure parallèle du régulateur PID. En bas, pour comparer, le régulateur PID avec T_n = K_P/K_I et T_v = K_D/K_P. Chaque régulateur compact contient cette structure sous forme de calcul.'),
    frage: N('Welches Glied musst du weglassen, um einen PI-Regler zu erhalten?', 'Quel élément faut-il supprimer pour obtenir un régulateur PI ?'),
    steckbrief: 'f10.zusammenschaltung',
    schaltung: schaltung('P + I + D = PID', parallel(0, ['Sprung', 'G1', { h: 1, t0: 0 }], [['P', 'G2', { KP: 1 }], ['I', 'G3', { KI: 1 }], ['D', 'G4', { KD: 0.2, T1: 0.02 }]]),
      kette(220, [['Sprung', 'G5', { h: 1, t0: 0 }], ['PID', 'K2', { KP: 1, Tn: 1, Tv: 0.2, T1: 0.02 }], ['Anzeige', 'P2']])),
    oszi: y('K1', 'K2'), dauer: 1, sim: { fenster: 3 }, soll: [yy('K1', 2), yy('K2', 2)] },

  // PT1 (K = 4, T = 1 s) offen: y = 4 · (1 − e^(−0,2)) = 0,7251 bei t = 0,2 s
  // mit Gegenkopplung: K_g = K/(1+K) = 0,8, T_g = T/(1+K) = 0,2 s → y = 0,8 · (1 − e^(−1)) = 0,5057
  { id: 'gegenkopplung-pt1', titel: N('PT1-Glied mit Gegenkopplung', 'Élément PT1 avec contre-réaction'),
    text: N('Oben das PT1-Glied allein, unten dasselbe Glied mit Gegenkopplung. Mit Rückführung wird es fünfmal schneller, der Endwert sinkt aber von 4 auf 0,8. Diesen Tausch Verstärkung gegen Schnelligkeit nutzt jeder gegengekoppelte Verstärker.',
      'En haut l’élément PT1 seul, en bas le même élément avec contre-réaction. Avec retour il devient cinq fois plus rapide, mais la valeur finale passe de 4 à 0,8. Tout amplificateur à contre-réaction utilise cet échange gain contre rapidité.'),
    frage: N('Was passiert mit K = 99?', 'Que se passe-t-il avec K = 99 ?'),
    steckbrief: 'f10.rueckfuehrung',
    schaltung: schaltung('PT1 mit Gegenkopplung', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PT1', 'G2', { K: 4, T: 1 }], ['Anzeige', 'P1']]),
      kreis(140, [['Sprung', 'G3', { h: 1, t0: 0 }], ['Summe2', 'K1'], ['PT1', 'G4', { K: 4, T: 1 }], ['Anzeige', 'P2']], 2)),
    oszi: y('G2', 'G4'), dauer: 0.2, sim: { fenster: 2 }, soll: [yy('G2', 0.7251), yy('G4', 0.5057)] },

  // I-Glied (K_I = 2/s) mit Gegenkopplung: PT1 mit K = 1, T = 1/K_I = 0,5 s → y = 1 − e^(−1) = 0,6321 bei t = 0,5 s; Vergleich PT1 (1; 0,5 s): ebenso
  { id: 'i-rueckfuehrung', titel: N('I-Glied mit Rückführung wird zum PT1-Glied', 'Élément I avec retour : élément PT1'),
    text: N('Ein Integrierer, dessen Ausgang von seinem Eingang abgezogen wird, läuft nicht mehr weg, sondern auf den Eingangswert. Das Ergebnis ist ein PT1-Glied mit T = 1/K_I, wie unten zum Vergleich. So verhält sich ein Behälter mit Abfluss am Boden.',
      'Un intégrateur dont la sortie est soustraite de son entrée ne diverge plus, il tend vers la valeur d’entrée. Le résultat est un élément PT1 avec T = 1/K_I, comme en bas pour comparer. C’est le comportement d’un réservoir avec écoulement au fond.'),
    frage: N('Welche Zeitkonstante entsteht mit K_I = 4/s?', 'Quelle constante de temps obtient-on avec K_I = 4/s ?'),
    steckbrief: 'f10.rueckfuehrung',
    schaltung: schaltung('I mit Rückführung', kreis(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['Summe2', 'K1'], ['I', 'G2', { KI: 2 }], ['Anzeige', 'P1']], 2),
      kette(140, [['Sprung', 'G3', { h: 1, t0: 0 }], ['PT1', 'G4', { K: 1, T: 0.5 }], ['Anzeige', 'P2']])),
    oszi: y('G2', 'G4'), dauer: 0.5, sim: { fenster: 3 }, soll: [yy('G2', 0.6321), yy('G4', 0.6321)] },

  // Mitkopplung: PT1 (K = 2, T = 1 s) mit positiver Rückführung über Begrenzer ±5, Eingang 0,1:
  // ohne Begrenzung T·y' = −y + 2·(0,1 + y) → y = 0,2 · (e^t − 1); y = 5 bei t = ln 26 = 3,258 s
  // danach Rückführung 5: PT1 läuft auf 2 · 5,1 = 10,2: y = 10,2 − 5,2 · e^(−(6 − 3,258)) = 9,865 bei t = 6 s; Begrenzer 5
  { id: 'mitkopplung', titel: N('Mitkopplung mit Begrenzung', 'Réaction positive avec limitation'),
    text: N('Hier wird der Ausgang mit positivem Vorzeichen zurückgeführt: Schon ein kleiner Eingang schaukelt sich immer weiter auf, bis der Begrenzer greift. So entsteht das Pfeifen, wenn ein Mikrofon den eigenen Lautsprecher hört, und so kippt ein Schmitt-Trigger.',
      'Ici la sortie est renvoyée avec un signe positif : même une petite entrée s’amplifie sans cesse jusqu’à ce que le limiteur intervienne. C’est l’origine du sifflement quand un micro capte son propre haut-parleur, et c’est ainsi que bascule un trigger de Schmitt.'),
    frage: N('Was ändert sich, wenn du das Vorzeichen unten auf − stellst?', 'Que change le signe − en bas du sommateur ?'),
    steckbrief: 'f10.rueckfuehrung',
    schaltung: schaltung('Mitkopplung', kreis(0, [['Sprung', 'G1', { h: 0.1, t0: 0 }], ['Summe2', 'K1', { sa: '+', sb: '+' }], ['PT1', 'G2', { K: 2, T: 1 }], ['Begrenzer', 'K2', { ymax: 5, ymin: -5 }], ['Anzeige', 'P1']], 3)),
    oszi: y('G2', 'K2'), dauer: 6, sim: { fenster: 6 }, soll: [yy('K2', 5), yy('G2', 9.865, { tol: 0.02 })] },

  // ======================================================== Regler
  // P-Regler an Sprung e = 1: y = K_P · e = 0,5 / 1 / 2
  { id: 'p-regler-kp', titel: N('P-Regler mit drei Werten von K_P', 'Régulateur P avec trois valeurs de K_P'),
    text: N('Drei P-Regler bekommen dieselbe Regeldifferenz e = 1. Die Stellgröße ist sofort K_P · e, ohne jede Verzögerung. K_P heißt deshalb auch Verstärkung; am Kompaktregler wird manchmal der Proportionalbereich X_p = 100 %/K_P eingestellt.',
      'Trois régulateurs P reçoivent le même écart e = 1. La grandeur de réglage vaut immédiatement K_P · e, sans retard. K_P s’appelle donc aussi gain ; sur un régulateur compact, on règle parfois la bande proportionnelle X_p = 100 %/K_P.'),
    frage: N('Welcher Proportionalbereich gehört zu K_P = 2?', 'Quelle bande proportionnelle correspond à K_P = 2 ?'),
    schaltung: schaltung('P-Regler drei K_P', ...[0.5, 1, 2].map((kp, k) => kette(120 * k, [['Sprung', 'G' + (k + 1), { h: 1, t0: 0.5 }], ['PRegler', 'K' + (k + 1), { KP: kp }], ['Anzeige', 'P' + (k + 1)]]))),
    oszi: y('K1', 'K2', 'K3'), dauer: 2, sim: { fenster: 3 }, soll: [yy('K1', 0.5), yy('K2', 1), yy('K3', 2)] },

  // PI-Regler K_P = 1 an Sprung e = 1: y = 1 + t/T_n bei t = 2 s: T_n = 0,5 s → 5; 1 s → 3; 2 s → 2
  { id: 'pi-tn', titel: N('PI-Regler mit drei Nachstellzeiten', 'Régulateur PI avec trois temps d’action intégrale'),
    text: N('Gleiches K_P, aber T_n = 0,5 s, 1 s und 2 s. Je kleiner T_n, desto steiler steigt der I-Anteil: Der Regler wird schneller, aber im Kreis auch unruhiger. Die Gerade schneidet die Zeitachse bei t = −T_n, so liest man T_n ab.',
      'Même K_P, mais T_n = 0,5 s, 1 s et 2 s. Plus T_n est petit, plus la part I monte vite : le régulateur devient plus rapide, mais aussi plus nerveux dans la boucle. La droite coupe l’axe du temps en t = −T_n, c’est ainsi qu’on lit T_n.'),
    frage: N('Was passiert mit T_n gegen unendlich?', 'Que se passe-t-il si T_n tend vers l’infini ?'),
    steckbrief: 'f10.pi',
    schaltung: schaltung('PI drei T_n', ...[0.5, 1, 2].map((tn, k) => kette(120 * k, [['Sprung', 'G' + (k + 1), { h: 1, t0: 0 }], ['PI', 'K' + (k + 1), { KP: 1, Tn: tn }], ['Anzeige', 'P' + (k + 1)]]))),
    oszi: y('K1', 'K2', 'K3'), dauer: 2, sim: { fenster: 3 }, soll: [yy('K1', 5), yy('K2', 3), yy('K3', 2)] },

  // PD-Regler K_P = 1, T_1 = 0,05 s an Rampe m = 1/s: y = m · (t + T_v · (1 − e^(−t/T_1))) = 1 + T_v bei t = 1 s → 1,25 / 1,5 / 2 (Rest e^(−20))
  // Hinweis: Der D-Anteil rechnet im 1-ms-Raster um etwa dt/(2·T_1) = 1 % zu groß, daher tol 2 %.
  { id: 'pd-tv', titel: N('PD-Regler mit drei Vorhaltzeiten', 'Régulateur PD avec trois temps d’action dérivée'),
    text: N('An der Rampe zeigt sich der Vorhalt: Der PD-Regler liegt um T_v · m über dem reinen P-Anteil, er ist dem P-Regler um T_v voraus. Größeres T_v bremst einen Kreis früher ab, verstärkt aber auch Messrauschen.',
      'Avec la rampe, on voit l’avance : le régulateur PD se situe T_v · m au-dessus de la seule part P, il a une avance de T_v sur le régulateur P. Un T_v plus grand freine la boucle plus tôt, mais amplifie aussi le bruit de mesure.'),
    frage: N('Wie liest du T_v aus der Rampenantwort ab?', 'Comment lis-tu T_v sur la réponse à la rampe ?'),
    steckbrief: 'f10.pd',
    schaltung: schaltung('PD drei T_v', ...[0.25, 0.5, 1].map((tv, k) => kette(120 * k, [['Rampe', 'G' + (k + 1), { m: 1, t0: 0 }], ['PD', 'K' + (k + 1), { KP: 1, Tv: tv, T1: 0.05 }], ['Anzeige', 'P' + (k + 1)]]))),
    oszi: y('G1', 'K1', 'K2', 'K3'), dauer: 1, sim: { fenster: 2 }, soll: [yy('K1', 1.25, { tol: 0.02 }), yy('K2', 1.5, { tol: 0.02 }), yy('K3', 2, { tol: 0.02 })] },

  // Wind-up: PT1-Strecke (K_S = 1, T = 1 s), K_P = 2, T_n = 0,5 s (K_I = K_P/T_n = 4/s), Stellgröße begrenzt auf ±1,2, w = 1
  // Beharrung (I-Anteil): x = w = 1, y = w/K_S = 1 in beiden Kreisen
  { id: 'windup', titel: N('Wind-up: PI-Regler mit und ohne Anti-Wind-up', 'Emballement intégral : régulateur PI avec et sans anti-emballement'),
    text: N('Oben ist der PI-Regler aus P- und I-Glied mit nachgeschaltetem Begrenzer aufgebaut: Während die Stellgröße am Anschlag steht, integriert der I-Anteil weiter, und x schwingt weit über. Unten hält der fertige PI-Regler die Integration an der Begrenzung an (Anti-Wind-up). Das ist bei jedem Anfahren mit begrenzter Heizleistung oder Motorspannung wichtig.',
      'En haut, le régulateur PI est formé d’un élément P et d’un élément I suivis d’un limiteur : pendant que la grandeur de réglage est en butée, la part I continue d’intégrer et x dépasse fortement. En bas, le régulateur PI arrête l’intégration en limite (anti-emballement). C’est important à chaque démarrage avec une puissance de chauffe ou une tension de moteur limitée.'),
    frage: N('Warum ist das Überschwingen oben so viel größer?', 'Pourquoi le dépassement est-il beaucoup plus grand en haut ?'),
    steckbrief: 'f10.windup',
    schaltung: schaltung('Wind-up', {
      bauteile: [B('Sollwert', 'W1', 0, 0, { w: 1 }), B('Summe2', 'K1', 120, 0), B('P', 'G1', 280, 0, { KP: 2 }), B('I', 'G2', 280, 100, { KI: 4 }), B('Summe2', 'K2', 400, 0, { sa: '+', sb: '+' }),
        B('Begrenzer', 'K3', 520, 0, { ymax: 1.2, ymin: -1.2 }), B('PT1', 'G3', 640, 0, { K: 1, T: 1 }), B('Anzeige', 'P1', 760, 0)],
      draehte: [D([40, 0], [80, 0]), D([160, 0], [240, 0]), D([200, 0], [200, 100], [240, 100]), D([320, 0], [360, 0]), D([320, 100], [400, 100], [400, 40]),
        D([440, 0], [480, 0]), D([560, 0], [600, 0]), D([680, 0], [720, 0]), D([700, 0], [700, 180], [120, 180], [120, 40])] },
      kreis(280, [['Sollwert', 'W2', { w: 1 }], ['Summe2', 'K4'], ['PI', 'K5', { KP: 2, Tn: 0.5, begr: true, ymax: 1.2, ymin: -1.2 }], ['PT1', 'G4', { K: 1, T: 1 }], ['Anzeige', 'P2']], 3)),
    oszi: y('W1', 'G3', 'G4', 'K3'), dauer: 15, sim: { fenster: 6 }, soll: [yy('G3', 1), yy('G4', 1), yy('K5', 1)] },

  // ======================================================== Regelkreise
  // P-Regler an PT1 (K_S = 1, T = 1 s): x = K_0/(1 + K_0) · w mit K_0 = K_P: K_P = 1 → 0,5; 4 → 0,8; 9 → 0,9
  { id: 'bleibend-kp', titel: N('Bleibende Regelabweichung bei drei K_P', 'Écart permanent pour trois valeurs de K_P'),
    text: N('Drei gleiche Regelkreise mit P-Regler und PT1-Strecke, nur K_P ist verschieden. Mit K_P = 1 bleibt die Hälfte als Abweichung, mit K_P = 9 noch ein Zehntel. Der Kreis wird mit größerem K_P zugleich schneller.',
      'Trois boucles identiques avec régulateur P et système PT1, seul K_P diffère. Avec K_P = 1, la moitié reste comme écart, avec K_P = 9 encore un dixième. La boucle devient en même temps plus rapide avec un K_P plus grand.'),
    frage: N('Welches K_P bräuchte man für 1 % Abweichung?', 'Quel K_P faudrait-il pour un écart de 1 % ?'),
    steckbrief: 'f10.bleibend',
    schaltung: schaltung('Bleibende Abweichung drei K_P', ...[1, 4, 9].map((kp, k) => kreis(160 * k, [['Sollwert', 'W' + (k + 1), { w: 1 }], ['Summe2', 'K' + (2 * k + 1)], ['PRegler', 'K' + (2 * k + 2), { KP: kp }], ['PT1', 'G' + (k + 1), { K: 1, T: 1 }], ['Anzeige', 'P' + (k + 1)]], 3))),
    oszi: y('G1', 'G2', 'G3'), dauer: 5, sim: { fenster: 5 }, soll: [yy('G1', 0.5), yy('G2', 0.8), yy('G3', 0.9)] },

  // P-Regler (K_P = 4) an PT1 (K_S = 1, T = 1 s), Störung z = −0,5 bei t = 3 s am Streckeneingang:
  // x = K_S · (y + z), y = K_P · (w − x) → x = (K_P·w + z)/(1 + K_P) = 3,5/5 = 0,7; y = 4 · 0,3 = 1,2
  { id: 'kreis-p-pt1-stoerung', titel: N('P-Regler und PT1-Strecke mit Störgrößensprung', 'Régulateur P et système PT1 avec échelon de perturbation'),
    text: N('Zuerst stellt sich x = 0,8 ein (Führungssprung). Bei t = 3 s greift eine Störung am Streckeneingang an: Der P-Regler erhöht y, gleicht aber nur vier Fünftel aus, x bleibt bei 0,7. Ein P-geregelter Lüfter wird so bei Verschmutzung etwas langsamer.',
      'D’abord x = 0,8 s’établit (échelon de consigne). À t = 3 s, une perturbation agit à l’entrée du système : le régulateur P augmente y, mais ne compense que quatre cinquièmes, x reste à 0,7. Un ventilateur régulé en P ralentit ainsi un peu quand il s’encrasse.'),
    frage: N('Wie groß wäre x nach der Störung mit K_P = 9?', 'Quelle serait la valeur de x après la perturbation avec K_P = 9 ?'),
    steckbrief: 'f10.fuehrung_stoerung',
    schaltung: (() => { const z = stoer(0, 3, { h: -0.5, t0: 3 }); return schaltung('P mit PT1 und Störung',
      kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 4 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['PT1', 'G1', { K: 1, T: 1 }], ['Anzeige', 'P1']]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'z', 'K2', 'G1'), dauer: 6, sim: { fenster: 6 }, soll: [yy('G1', 0.7), yy('K2', 1.2)] },

  // I-Regler (K_I = 0,5/s) an PT1 (K_S = 1, T = 1 s): T·s² + s + K_I = 0 → ω_0 = √(K_I/T) = 0,707/s, D = 1/(2·√(K_I·T)) = 0,707
  // Beharrung: x = w = 1, y = w/K_S = 1 (Rest e^(−D·ω_0·t) = e^(−10) bei t = 20 s)
  { id: 'kreis-i-pt1', titel: N('Regelkreis: I-Regler und PT1-Strecke', 'Boucle : régulateur I et système PT1'),
    text: N('Der I-Regler beseitigt die Abweichung vollständig, ist aber langsam: Er beginnt erst mit y = 0 und baut die Stellgröße nach und nach auf. Mit K_I = 0,5/s schwingt x leicht über (D = 0,7). I-Regler findet man bei sehr schnellen Strecken, etwa Durchflussregelungen.',
      'Le régulateur I supprime totalement l’écart, mais il est lent : il démarre avec y = 0 et construit la grandeur de réglage petit à petit. Avec K_I = 0,5/s, x dépasse légèrement (D = 0,7). On trouve des régulateurs I sur des systèmes très rapides, par exemple les régulations de débit.'),
    frage: N('Was passiert, wenn K_I viermal größer wird?', 'Que se passe-t-il si K_I devient quatre fois plus grand ?'),
    steckbrief: 'f10.regelkreis',
    schaltung: schaltung('I-Regler mit PT1', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['I', 'K2', { KI: 0.5 }], ['PT1', 'G1', { K: 1, T: 1 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'K2', 'G1'), dauer: 20, sim: { fenster: 6 }, soll: [yy('G1', 1), yy('K2', 1)] },

  // PD-Regler (K_P = 4, T_v = 0,2 s) an PT2 (K_S = 1, T_1 = 1 s, T_2 = 0,2 s): Beharrung wie P: x = K_0/(1+K_0) = 0,8; e = 0,2; y = K_P · e = 0,8
  { id: 'kreis-pd-pt2', titel: N('Regelkreis: PD-Regler und PT2-Strecke', 'Boucle : régulateur PD et système PT2'),
    text: N('Der D-Anteil dämpft den Kreis: Mit T_v = T_2 schwingt x trotz K_P = 4 kaum über. Im Beharrungszustand wirkt nur der P-Anteil, deshalb bleibt wie beim P-Regler eine Abweichung von 0,2. PD-Regler setzt man bei Lageregelungen ein, wo der I-Anteil schon in der Strecke steckt.',
      'La part D amortit la boucle : avec T_v = T_2, x dépasse à peine malgré K_P = 4. En régime établi, seule la part P agit, il reste donc comme avec le régulateur P un écart de 0,2. On utilise les régulateurs PD pour les asservissements de position, où l’intégration est déjà dans le système.'),
    frage: N('Was passiert mit T_v = 0?', 'Que se passe-t-il avec T_v = 0 ?'),
    steckbrief: 'f10.pd',
    schaltung: schaltung('PD mit PT2', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PD', 'K2', { KP: 4, Tv: 0.2, T1: 0.02 }], ['PT2', 'G1', { form: 'T1T2', K: 1, T1: 1, T2: 0.2 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'G1'), dauer: 10, sim: { fenster: 5 }, soll: [yy('G1', 0.8), yy('K1', 0.2), yy('K2', 0.8)] },

  // P-Regler (K_P = 0,5) an IT1 (K_I = 1/s, T = 0,5 s): 0,5·s² + s + 0,5 = 0 → (s + 1)² → D = 1, ω_0 = 1/s
  // x(t) = 1 − (1 + t) · e^(−t) = 1 − 5 · e^(−4) = 0,9084 bei t = 4 s; y = K_P · (1 − x) = 0,5 · 5 · e^(−4) = 0,0458
  { id: 'kreis-p-it1', titel: N('Positionsregelung: P-Regler und IT1-Strecke', 'Asservissement de position : régulateur P et système IT1'),
    text: N('Ein Motor mit Spindel ist eine IT1-Strecke: Die Spannung bestimmt die Drehzahl, die Position integriert sie. Schon der P-Regler fährt genau auf die Sollposition, weil der Motor bei e = 0 einfach stehen bleibt. Mit K_P = 0,5 fährt die Achse gerade ohne Überschwingen ein (aperiodischer Grenzfall).',
      'Un moteur avec vis est un système IT1 : la tension fixe la vitesse, la position l’intègre. Le régulateur P suffit pour atteindre exactement la position de consigne, car le moteur s’arrête simplement quand e = 0. Avec K_P = 0,5, l’axe arrive juste sans dépassement (cas apériodique critique).'),
    frage: N('Was passiert mit K_P = 2?', 'Que se passe-t-il avec K_P = 2 ?'),
    steckbrief: 'f10.it1',
    schaltung: schaltung('Positionsregelung', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 0.5 }], ['IT1', 'G1', { KI: 1, T: 0.5 }], ['Anzeige', 'P1', { einheit: 'mm' }]], 3)),
    oszi: y('W1', 'K2', 'G1'), dauer: 4, sim: { fenster: 6 }, soll: [yy('G1', 0.9084), yy('K2', 0.0458)] },

  // PI-Regler (K_P = 1, T_n = 1 s) an I-Strecke (K_I = 2/s): s² + K_P·K_I·s + K_P·K_I/T_n = s² + 2·s + 2 → D = 0,707
  // Entnahme z = −0,1 bei t = 4 s: Beharrung y + z = 0 → y = 0,1; x = w = 1 (I-Anteil im Regler)
  { id: 'fuellstand-pi', titel: N('Füllstand ohne bleibende Abweichung (PI-Regler)', 'Niveau sans écart permanent (régulateur PI)'),
    text: N('Derselbe Behälter wie bei der P-Regelung, jetzt mit PI-Regler. Bei der Entnahme ab t = 4 s sinkt der Füllstand kurz und kehrt genau auf w zurück, weil der I-Anteil das Ventil so weit öffnet, wie Wasser abfließt. Wasserwerke regeln so den Pegel im Hochbehälter.',
      'Le même réservoir qu’avec le régulateur P, maintenant avec un régulateur PI. Lors du prélèvement à partir de t = 4 s, le niveau baisse brièvement puis revient exactement à w, car la part I ouvre la vanne autant que l’eau s’écoule. Les services des eaux régulent ainsi le niveau du château d’eau.'),
    frage: N('Warum darf T_n hier nicht zu klein sein?', 'Pourquoi T_n ne doit-il pas être trop petit ici ?'),
    steckbrief: 'f10.fuehrung_stoerung',
    schaltung: (() => { const z = stoer(0, 3, { h: -0.1, t0: 4 }); return schaltung('Füllstand PI',
      kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 1, Tn: 1 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['I', 'G1', { KI: 2 }], ['Anzeige', 'P1', { einheit: 'm' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'G1'), dauer: 12, sim: { fenster: 6 }, soll: [yy('G1', 1), yy('K2', 0.1, { abs: 0.003 })] },

  // Kreis öffnen: P-Regler K_P = 4, PT1 (K_S = 1, T = 1 s); geschlossen x = 0,8 (T_w = 0,2 s, bei t = 3 s eingeschwungen)
  // Schalter öffnet bei t = 3 s: e = w = 1, y = 4 → x(t) = 4 − (4 − 0,8) · e^(−(t − 3)/T) = 4 − 3,2 · e^(−3) = 3,8407 bei t = 6 s
  { id: 'kreis-oeffnen', titel: N('Regelkreis im Lauf öffnen', 'Ouvrir la boucle en fonctionnement'),
    text: N('Bis t = 3 s ist der Kreis geschlossen und x steht bei 0,8. Dann öffnet der Schalter die Rückführung: Der Regler sieht x nicht mehr, aus der Regelung wird eine Steuerung, und x läuft auf das Vierfache des Sollwerts. Ein Fühlerbruch an einer Heizung hat dieselbe Wirkung.',
      'Jusqu’à t = 3 s, la boucle est fermée et x vaut 0,8. Puis l’interrupteur ouvre le retour : le régulateur ne voit plus x, la régulation devient une commande et x tend vers quatre fois la consigne. Une rupture de sonde sur un chauffage a le même effet.'),
    frage: N('Wie schützt man eine Anlage gegen einen Fühlerbruch?', 'Comment protège-t-on une installation contre une rupture de sonde ?'),
    steckbrief: 'f10.schalter',
    schaltung: schaltung('Kreis öffnen', { ...kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 4 }], ['PT1', 'G1', { K: 1, T: 1 }], ['Anzeige', 'P1']]) },
      { bauteile: [BS('Schalter', 'S1', 300, 80, { zu: true, tUm: 3 })], draehte: [D([420, 0], [420, 80], [340, 80]), D([260, 80], [120, 80], [120, 40])] }),
    oszi: y('W1', 'K1', 'G1'), dauer: 6, sim: { fenster: 6 }, soll: [yy('G1', 3.8407), yy('K1', 1), yy('S1', 0)] },

  // Störgrößenaufschaltung: P-Regler K_P = 4, PT1 (K_S = 1, T = 1 s), Störung z = −0,5 bei t = 3 s am Streckeneingang, gemessen und mit −1 aufgeschaltet
  // Streckeneingang y_R − z + z = y_R → x = K_P/(1 + K_P) · w = 0,8 bleibt; Aufschaltung liefert −z = 0,5
  { id: 'stoergroessenaufschaltung', titel: N('Störgrößenaufschaltung', 'Compensation de la perturbation'),
    text: N('Die Störung z wird gemessen und mit umgekehrtem Vorzeichen zur Reglerstellgröße addiert. Sie hebt sich am Streckeneingang auf, x bleibt bei t = 3 s ruhig bei 0,8. Stelle K_P der Aufschaltung G2 auf 0 und vergleiche mit dem Beispiel ohne Aufschaltung (x fällt auf 0,7). Heizungen nutzen so den Außenfühler.',
      'La perturbation z est mesurée et ajoutée avec le signe inverse à la sortie du régulateur. Elle s’annule à l’entrée du système, x reste calme à 0,8 à t = 3 s. Mets K_P de la compensation G2 à 0 et compare avec l’exemple sans compensation (x descend à 0,7). Les chauffages utilisent ainsi la sonde extérieure.'),
    frage: N('Was passiert, wenn z nur ungenau gemessen wird?', 'Que se passe-t-il si z n’est mesuré qu’imprécisément ?'),
    steckbrief: 'f10.vorsteuerung',
    schaltung: schaltung('Störgrößenaufschaltung', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 4 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['Summe2', 'K4', { sa: '+', sb: '+' }], ['PT1', 'G1', { K: 1, T: 1 }], ['Anzeige', 'P1']]),
      { bauteile: [B('Stoerung', 'z', 160, 200, { h: -0.5, t0: 3 }), B('P', 'G2', 300, 100, { KP: -1 })],
        draehte: [D([200, 200], [480, 200], [480, 40]), D([220, 200], [220, 100], [260, 100]), D([340, 100], [360, 100], [360, 40]), rueck(0, 5, 1, 260)] }),
    oszi: y('z', 'G2', 'K2', 'G1'), dauer: 6, sim: { fenster: 6 }, soll: [yy('G1', 0.8), yy('G2', 0.5), yy('K2', 0.8)] },

  // Vorsteuerung: PI (K_P = 0,5, T_n = T = 1 s) an PT1 (K_S = 1, T = 1 s), Vorsteuerung y_v = w/K_S = 1
  // G_0 = a/s mit a = K_P·K_S/T = 0,5/s; X/W = (a·(1 + T·s) + s)/((s + a)·(1 + T·s)) → x(t) = 1 + e^(−0,5·t) − 2·e^(−t)
  // t = 1 s: x = 1 + 0,6065 − 0,7358 = 0,8708 (ohne Vorsteuerung: 1 − e^(−0,5) = 0,3935)
  { id: 'vorsteuerung', titel: N('Vorsteuerung aus dem Sollwert', 'Commande anticipatrice à partir de la consigne'),
    text: N('Der Sollwert wird über G2 = 1/K_S direkt auf den Streckeneingang gegeben, der Regler muss nur noch den Rest liefern. x erreicht nach 1 s schon 87 % statt 39 % ohne Vorsteuerung (G2 auf 0 stellen). Werkzeugmaschinen und Roboter steuern so Drehzahl und Moment vor.',
      'La consigne est appliquée directement à l’entrée du système par G2 = 1/K_S, le régulateur ne fournit plus que le reste. Après 1 s, x atteint déjà 87 % au lieu de 39 % sans commande anticipatrice (mettre G2 à 0). Les machines-outils et les robots anticipent ainsi la vitesse et le couple.'),
    frage: N('Warum schwingt x mit Vorsteuerung etwas über?', 'Pourquoi x dépasse-t-il un peu avec la commande anticipatrice ?'),
    steckbrief: 'f10.vorsteuerung',
    schaltung: schaltung('Vorsteuerung', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.5, Tn: 1 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['PT1', 'G1', { K: 1, T: 1 }], ['Anzeige', 'P1']]),
      { bauteile: [B('P', 'G2', 240, 100, { KP: 1 })], draehte: [D([60, 0], [60, 100], [200, 100]), D([280, 100], [360, 100], [360, 40]), rueck(0, 4, 1, 160)] }),
    oszi: y('W1', 'K2', 'G1'), dauer: 1, sim: { fenster: 6 }, soll: [yy('G1', 0.8708), yy('G2', 1)] },

  // Kaskade: innen PI (K_P = 1, T_n = 0,05 s) kompensiert PT1 (T = 0,05 s) → innerer Kreis PT1 mit 0,05 s
  // außen PI (K_P = 5, T_n = 1 s) kompensiert PT1 (K = 1, T = 1 s). Beharrung: n = w = 1, i = i_soll = n/K = 1
  { id: 'kaskade', titel: N('Kaskadenregelung: Strom- und Drehzahlregler', 'Régulation en cascade : courant et vitesse'),
    text: N('Der äußere Drehzahlregler K2 gibt den Sollwert für den inneren Stromregler K4 vor. Der Stromkreis (elektrische Zeitkonstante 0,05 s) ist zwanzigmal schneller als die Mechanik (1 s). So sind alle geregelten Antriebe aufgebaut; der Stromsollwert lässt sich begrenzen und schützt den Motor.',
      'Le régulateur de vitesse extérieur K2 fournit la consigne du régulateur de courant intérieur K4. La boucle de courant (constante de temps électrique 0,05 s) est vingt fois plus rapide que la mécanique (1 s). Tous les entraînements régulés sont construits ainsi ; la consigne de courant peut être limitée et protège le moteur.'),
    frage: N('Welchen Kreis stellt man zuerst ein?', 'Quelle boucle règle-t-on en premier ?'),
    steckbrief: 'f10.kaskade',
    schaltung: schaltung('Kaskade', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 5, Tn: 1 }], ['Summe2', 'K3'], ['PI', 'K4', { KP: 1, Tn: 0.05 }], ['PT1', 'G1', { K: 1, T: 0.05 }], ['PT1', 'G2', { K: 1, T: 1 }], ['Anzeige', 'P1', { einheit: 'min⁻¹' }]]),
      { draehte: [rueck(0, 5, 3, 80), rueck(0, 6, 1, 160)] }),
    oszi: y('W1', 'K2', 'G1', 'G2'), dauer: 5, sim: { fenster: 5 }, soll: [yy('G2', 1), yy('G1', 1)] },

  // ======================================================== Einstellung und Stabilität
  // P-Regler an drei PT1 (K = 1, T = 1 s): K_krit = 8, ω_krit = √3/T → T_krit = 2·π/√3 = 3,63 s; x pendelt um 8/9 = 0,889 mit Amplitude bis 0,89
  { id: 'stabilitaetsgrenze', titel: N('Stabilitätsgrenze: Dauerschwingung bei K_krit', 'Limite de stabilité : oscillation entretenue à K_krit'),
    text: N('P-Regler an einer PT3-Strecke mit K_P = K_krit = 8: Der Kreis schwingt dauernd mit gleicher Amplitude und der Periode T_krit ≈ 3,6 s. Mit K_P = 6 klingt die Schwingung ab, mit K_P = 10 wächst sie. Diesen Schwingversuch benutzt die Einstellregel nach Ziegler-Nichols.',
      'Régulateur P sur un système PT3 avec K_P = K_krit = 8 : la boucle oscille en permanence avec une amplitude constante et une période T_krit ≈ 3,6 s. Avec K_P = 6 l’oscillation s’amortit, avec K_P = 10 elle croît. La méthode de Ziegler-Nichols utilise cet essai d’oscillation.'),
    frage: N('Miss T_krit im Verlauf. Stimmt 2·π/√3 s?', 'Mesure T_krit sur la courbe. Retrouves-tu 2·π/√3 s ?'),
    steckbrief: 'f10.stabilitaet',
    schaltung: schaltung('Stabilitätsgrenze', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 8 }], ['PT1', 'G1', { K: 1, T: 1 }], ['PT1', 'G2', { K: 1, T: 1 }], ['PT1', 'G3', { K: 1, T: 1 }], ['Anzeige', 'P1']], 5)),
    oszi: y('W1', 'G3'), dauer: 20, sim: { fenster: 6 }, soll: [yy('G3', 0.889, { abs: 1 }), yy('W1', 1)] },

  // Ziegler-Nichols (Schwingversuch) an derselben PT3-Strecke: K_krit = 8, T_krit = 3,628 s
  // PID: K_P = 0,6 · K_krit = 4,8; T_n = 0,5 · T_krit = 1,81 s; T_v = 0,12 · T_krit = 0,435 s. Beharrung x = w = 1, y = 1
  { id: 'ziegler-nichols', titel: N('Einstellung nach Ziegler-Nichols', 'Réglage selon Ziegler-Nichols'),
    text: N('Aus dem Schwingversuch (K_krit = 8, T_krit = 3,63 s) folgen für den PID-Regler K_P = 0,6 · K_krit = 4,8, T_n = 0,5 · T_krit = 1,81 s und T_v = 0,12 · T_krit = 0,44 s. Der Kreis regelt schnell aus, schwingt aber merklich über – typisch für Ziegler-Nichols. In der Praxis nimmt man diese Werte als Startpunkt und verfeinert sie.',
      'L’essai d’oscillation (K_krit = 8, T_krit = 3,63 s) donne pour le régulateur PID K_P = 0,6 · K_krit = 4,8, T_n = 0,5 · T_krit = 1,81 s et T_v = 0,12 · T_krit = 0,44 s. La boucle se stabilise vite mais dépasse nettement – typique de Ziegler-Nichols. En pratique, on prend ces valeurs comme point de départ et on les affine.'),
    frage: N('Welche Werte ergibt Ziegler-Nichols für einen PI-Regler (0,45 · K_krit; 0,85 · T_krit)?', 'Quelles valeurs Ziegler-Nichols donne-t-il pour un régulateur PI (0,45 · K_krit ; 0,85 · T_krit) ?'),
    steckbrief: 'f10.einstellen',
    schaltung: schaltung('Ziegler-Nichols', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PID', 'K2', { KP: 4.8, Tn: 1.81, Tv: 0.435, T1: 0.02 }], ['PT1', 'G1', { K: 1, T: 1 }], ['PT1', 'G2', { K: 1, T: 1 }], ['PT1', 'G3', { K: 1, T: 1 }], ['Anzeige', 'P1']], 5)),
    oszi: y('W1', 'G3'), dauer: 30, sim: { fenster: 6 }, soll: [yy('G3', 1), yy('K2', 1)] },

  // Chien-Hrones-Reswick (aperiodisch, Führung) an PT1-Tt (K_S = 1, T_g ≈ T = 2 s, T_u ≈ T_t = 0,4 s):
  // PI: K_P = 0,35 · T_g/(K_S · T_u) = 0,35 · 5 = 1,75; T_n = 1,2 · T_g = 2,4 s. Beharrung x = w = 1, y = 1
  { id: 'chien-hrones-reswick', titel: N('Einstellung nach Chien-Hrones-Reswick', 'Réglage selon Chien-Hrones-Reswick'),
    text: N('Die Strecke mit T_u = 0,4 s und T_g = 2 s wird mit dem PI-Regler nach Chien-Hrones-Reswick (aperiodischer Verlauf, Führung) eingestellt: K_P = 0,35 · T_g/(K_S · T_u) = 1,75 und T_n = 1,2 · T_g = 2,4 s. x läuft ohne Überschwingen auf w. So stellt man etwa eine Ofen- oder Trocknerregelung ein, bei der Überschwingen schadet.',
      'Le système avec T_u = 0,4 s et T_g = 2 s est réglé avec un régulateur PI selon Chien-Hrones-Reswick (réponse apériodique, poursuite) : K_P = 0,35 · T_g/(K_S · T_u) = 1,75 et T_n = 1,2 · T_g = 2,4 s. x atteint w sans dépassement. On règle ainsi un four ou un séchoir pour lesquels un dépassement est nuisible.'),
    frage: N('Was ändert sich mit der Regel „20 % Überschwingen“ (K_P = 0,6 · T_g/(K_S · T_u), T_n = T_g)?', 'Que change la règle « 20 % de dépassement » (K_P = 0,6 · T_g/(K_S · T_u), T_n = T_g) ?'),
    steckbrief: 'f10.einstellen',
    schaltung: schaltung('Chien-Hrones-Reswick', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 1.75, Tn: 2.4 }], ['PTt', 'G1', { Tt: 0.4, K: 1 }], ['PT1', 'G2', { K: 1, T: 2 }], ['Anzeige', 'P1']], 4)),
    oszi: y('W1', 'K2', 'G2'), dauer: 20, sim: { fenster: 6 }, soll: [yy('G2', 1), yy('K2', 1)] },

  // ======================================================== Unstetige Regler
  // Zweipunkt an PT1 (K = 100 °C, T = 2 s), w = 60 °C: Schaltdifferenz H = 1 K → x zwischen 59,5 und 60,5 °C; H = 6 K → zwischen 57 und 63 °C
  { id: 'zweipunkt-hysterese', titel: N('Zweipunktregler mit kleiner und großer Hysterese', 'Régulateur tout ou rien avec petite et grande hystérésis'),
    text: N('Oben Schaltdifferenz 1 K, unten 6 K. Mit kleiner Hysterese bleibt die Temperatur nahe am Sollwert, aber der Regler schaltet sehr oft – das verschleißt Relais und Brenner. Bügeleisen und Kühlschrank arbeiten mit großer Hysterese.',
      'En haut différentiel 1 K, en bas 6 K. Avec une petite hystérésis, la température reste proche de la consigne, mais le régulateur commute très souvent – cela use les relais et les brûleurs. Les fers à repasser et les réfrigérateurs travaillent avec une grande hystérésis.'),
    frage: N('Zähle die Schaltspiele in 2 s in beiden Kreisen.', 'Compte les commutations en 2 s dans les deux boucles.'),
    steckbrief: 'f10.zweipunkt',
    schaltung: schaltung('Zweipunkt Hysterese', kreis(0, [['Sollwert', 'W1', { w: 60 }], ['Summe2', 'K1'], ['Zweipunkt', 'K2', { yEin: 1, yAus: 0, H: 1 }], ['PT1', 'G1', { K: 100, T: 2 }], ['Anzeige', 'P1', { einheit: '°C' }]], 3),
      kreis(160, [['Sollwert', 'W2', { w: 60 }], ['Summe2', 'K3'], ['Zweipunkt', 'K4', { yEin: 1, yAus: 0, H: 6 }], ['PT1', 'G2', { K: 100, T: 2 }], ['Anzeige', 'P2', { einheit: '°C' }]], 3)),
    oszi: y('G1', 'G2'), dauer: 6, sim: { fenster: 6 }, soll: [yy('G1', 60, { abs: 0.6 }), yy('G2', 60, { abs: 3.1 })] },

  // Zweipunkt (H = 4 K) an PT1 (100 °C, T = 2 s) mit Totzeit 0,2 s, w = 60 °C:
  // nach dem Ausschalten bei 62 °C heizt es noch T_t weiter: x = 100 − 38 · e^(−0,1) = 65,6 °C; nach dem Einschalten bei 58 °C kühlt es weiter: 58 · e^(−0,1) = 52,5 °C
  // Band 52,5 … 65,6 °C, Mitte 59,0 °C
  { id: 'zweipunkt-totzeit', titel: N('Zweipunktregler an einer Strecke mit Totzeit', 'Régulateur tout ou rien sur un système à temps mort'),
    text: N('Wegen der Totzeit merkt der Regler das Umschalten erst 0,2 s später: Die Temperatur schießt über die Schaltpunkte hinaus, die Schwingbreite ist mit etwa 13 K mehr als dreimal so groß wie die Hysterese. So pendelt eine Fußbodenheizung mit langer Leitung weit um den Sollwert.',
      'À cause du temps mort, le régulateur ne remarque la commutation que 0,2 s plus tard : la température dépasse les seuils, l’amplitude d’oscillation d’environ 13 K est plus de trois fois l’hystérésis. Un chauffage par le sol avec une longue conduite oscille ainsi largement autour de la consigne.'),
    frage: N('Hilft eine kleinere Hysterese hier viel?', 'Une hystérésis plus petite aide-t-elle beaucoup ici ?'),
    steckbrief: 'f10.zweipunkt',
    schaltung: schaltung('Zweipunkt mit Totzeit', kreis(0, [['Sollwert', 'W1', { w: 60 }], ['Summe2', 'K1'], ['Zweipunkt', 'K2', { yEin: 1, yAus: 0, H: 4 }], ['PTt', 'G1', { Tt: 0.2, K: 1 }], ['PT1', 'G2', { K: 100, T: 2 }], ['Anzeige', 'P1', { einheit: '°C' }]], 4)),
    oszi: y('W1', 'G2'), dauer: 8, sim: { fenster: 6 }, soll: [yy('G2', 59, { abs: 6.8 }), yy('W1', 60)] },

  // Zweipunkt mit Rückführung: PT1-Rückführung (K_r = 1, T_r = 0,1 s) um den Schalter (H = 0,2), Strecke PT1 (100 °C, T = 2 s), w = 60 °C
  // quasistetig: mittlere Regeldifferenz e ≈ K_r · ȳ, x = 100 · ȳ → 60 − x = x/100 → x = 59,41 °C; Rückführung ≈ ȳ = 0,594
  { id: 'zweipunkt-rueckfuehrung', titel: N('Zweipunktregler mit Rückführung', 'Régulateur tout ou rien avec retour'),
    text: N('Ein PT1-Glied führt die Schaltstellung auf den Eingang des Zweipunktreglers zurück. Der Regler taktet nun schnell, die mittlere Heizleistung passt sich an, und die Temperatur liegt fast ruhig bei 59,4 °C – wie bei einem P-Regler mit kleiner Abweichung. Elektronische Thermostate mit „thermischer Rückführung“ arbeiten so.',
      'Un élément PT1 renvoie l’état de commutation à l’entrée du régulateur tout ou rien. Le régulateur commute alors rapidement, la puissance moyenne s’adapte et la température reste presque stable à 59,4 °C – comme avec un régulateur P avec un petit écart. Les thermostats électroniques à « retour thermique » fonctionnent ainsi.'),
    frage: N('Was passiert mit K_r = 0 (Rückführung aus)?', 'Que se passe-t-il avec K_r = 0 (retour coupé) ?'),
    steckbrief: 'f10.zweipunkt',
    schaltung: schaltung('Zweipunkt mit Rückführung', kette(0, [['Sollwert', 'W1', { w: 60 }], ['Summe2', 'K1'], ['Summe2', 'K2'], ['Zweipunkt', 'K3', { yEin: 1, yAus: 0, H: 0.2 }], ['PT1', 'G1', { K: 100, T: 2 }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { bauteile: [BS('PT1', 'G2', 320, 80, { K: 1, T: 0.1 })], draehte: [D([420, 0], [420, 80], [360, 80]), D([280, 80], [240, 80], [240, 40]), rueck(0, 4, 1, 160)] }),
    oszi: y('W1', 'K3', 'G1'), dauer: 8, sim: { fenster: 6 }, soll: [yy('G1', 59.41, { abs: 0.5 }), yy('G2', 0.594, { abs: 0.15 })] },

  // Dreipunktregler (±1, tote Zone X_t = 0,1, H = 0,02) mit Stellmotor (I-Glied K_I = 0,5/s), w = 0,6:
  // Motor fährt mit 0,5/s und hält, sobald |e| < X_t/2 − H/2 = 0,04 → x zwischen w − 0,05 und w + 0,05; y = 0 (Halt)
  { id: 'dreipunkt-stellmotor', titel: N('Dreipunktregler mit Stellmotor', 'Régulateur à trois positions avec servomoteur'),
    text: N('Der Dreipunktregler kennt Auf, Halt und Zu. Der Stellmotor (I-Strecke) fährt das Ventil mit gleicher Geschwindigkeit auf und bleibt stehen, sobald x in der toten Zone um w liegt. Verstelle w im Lauf und sieh zu, wie der Motor nachfährt. So arbeiten Mischventile und Lüftungsklappen.',
      'Le régulateur à trois positions connaît ouvrir, arrêt et fermer. Le servomoteur (système I) ouvre la vanne à vitesse constante et s’arrête dès que x se trouve dans la zone morte autour de w. Modifie w en fonctionnement et regarde le moteur suivre. Ainsi fonctionnent les vannes mélangeuses et les volets de ventilation.'),
    frage: N('Was passiert, wenn die tote Zone null ist?', 'Que se passe-t-il si la zone morte est nulle ?'),
    steckbrief: 'f10.dreipunkt',
    schaltung: schaltung('Dreipunkt mit Stellmotor', kreis(0, [['Sollwert', 'W1', { w: 0.6 }], ['Summe2', 'K1'], ['Dreipunkt', 'K2', { yAuf: 1, yZu: -1, Xt: 0.1, H: 0.02 }], ['I', 'G1', { KI: 0.5 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'K2', 'G1'), dauer: 4, sim: { fenster: 4 }, soll: [yy('G1', 0.6, { abs: 0.05 }), yy('K2', 0)] },

  // Dreipunktregler Heizen/Aus/Kühlen (±1, X_t = 2 K, H = 0,4 K) an PT1 (K = 20 K, T = 2 s), Umgebung 30 °C, w = 22 °C
  // Kühlen ab e < −1,2 K (x > 23,2 °C), Halt ab |e| < 0,8 K → x pendelt zwischen 22,8 und 23,2 °C
  // Umgebung ab t = 6 s 30 − 16 = 14 °C: Heizen ab x < 20,8 °C, Halt ab x > 21,2 °C → x zwischen 20,8 und 21,2 °C (Mitte 21 °C)
  { id: 'dreipunkt-klima', titel: N('Dreipunktregler Heizen/Aus/Kühlen', 'Régulateur à trois positions chauffer/arrêt/refroidir'),
    text: N('Ein Klimagerät mit Heizen, Aus und Kühlen hält einen Raum bei 22 °C, obwohl die Umgebung 30 °C hat. In der toten Zone von ±1 K arbeitet es gar nicht, darüber kühlt es. Ab t = 6 s fällt die Umgebung auf 14 °C, jetzt heizt dasselbe Gerät.',
      'Un climatiseur avec chauffage, arrêt et refroidissement maintient une pièce à 22 °C alors que l’extérieur est à 30 °C. Dans la zone morte de ±1 K il ne fait rien, au-dessus il refroidit. À partir de t = 6 s, l’extérieur descend à 14 °C, et le même appareil chauffe.'),
    frage: N('Warum spart die tote Zone Energie?', 'Pourquoi la zone morte économise-t-elle de l’énergie ?'),
    steckbrief: 'f10.dreipunkt',
    schaltung: schaltung('Dreipunkt Klima', kette(0, [['Sollwert', 'W1', { w: 22 }], ['Summe2', 'K1'], ['Dreipunkt', 'K2', { yAuf: 1, yZu: -1, Xt: 2, H: 0.4 }], ['PT1', 'G1', { K: 20, T: 2 }], ['Summe3', 'K3', { sa: '+', sb: '+', sc: '+' }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { bauteile: [B('Stoerung', 'z', 400, 80, { h: -16, t0: 6 }), B('Konstante', 'G2', 400, -80, { c: 30 })],
        draehte: [D([440, 80], [480, 80], [480, 40]), D([440, -80], [480, -80], [480, -40]), rueck(0, 4, 1, 160)] }),
    oszi: y('W1', 'K2', 'K3'), dauer: 12, sim: { fenster: 6 }, soll: [yy('K3', 21, { abs: 0.4 }), yy('z', -16)] },

  // ======================================================== Anwendungen
  // Raumtemperatur: Heizung y in % (0 … 100 %), Strecke Totzeit 0,3 s + PT1 (K_S = 0,2 K/%, T = 2 s), Außentemperatur 5 °C, Fenster auf: z = −2 K bei t = 5 s
  // PI: K_P = 5 %/K, T_n = T = 2 s (K_P · K_S = 1). Beharrung x = w = 21 °C; y = (21 − 5 + 2)/0,2 = 90 % (vorher 80 %). Zeit gerafft.
  { id: 'raumtemperatur', titel: N('Raumtemperaturregelung', 'Régulation de la température ambiante'),
    text: N('Der PI-Regler hält den Raum bei 21 °C, die Heizung liefert 0 … 100 % Leistung, draußen sind 5 °C. Bei t = 5 s wird ein Fenster gekippt (−2 K): Die Temperatur sinkt kurz, der Regler erhöht die Heizleistung von 80 % auf 90 %. Die Zeit ist gerafft, in Wirklichkeit dauert das Minuten.',
      'Le régulateur PI maintient la pièce à 21 °C, le chauffage fournit 0 … 100 % de puissance, dehors il fait 5 °C. À t = 5 s on bascule une fenêtre (−2 K) : la température baisse brièvement, le régulateur augmente la puissance de 80 % à 90 %. Le temps est accéléré, en réalité cela dure des minutes.'),
    frage: N('Was passiert, wenn draußen −15 °C sind?', 'Que se passe-t-il s’il fait −15 °C dehors ?'),
    steckbrief: 'f10.regelkreis',
    schaltung: (() => { const z = stoer(0, 5, { h: -2, t0: 5 }, 'Fenster'); return schaltung('Raumtemperatur',
      kette(0, [['Sollwert', 'W1', { w: 21 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 5, Tn: 2, begr: true, ymax: 100, ymin: 0 }], ['PTt', 'G1', { Tt: 0.3, K: 1 }], ['PT1', 'G2', { K: 0.2, T: 2 }], ['Summe3', 'K3', { sa: '+', sb: '+', sc: '+' }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { bauteile: [z.b, B('Konstante', 'G3', 520, -80, { c: 5 })], draehte: [z.d, D([560, -80], [600, -80], [600, -40]), rueck(0, 5, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'K3'), dauer: 14, sim: { fenster: 6 }, soll: [yy('K3', 21), yy('K2', 90)] },

  // Backofen: Zweipunkt (H = 4 K) an PT1 (K = 250 °C bei voller Leistung, T = 3 s) mit Totzeit 0,2 s, w = 200 °C
  // Überschwingen oben: 250 − 48 · e^(−0,2/3) = 205,1 °C; unten 198 · e^(−0,2/3) = 185,2 °C → Band 185 … 205 °C, Mitte 195 °C
  { id: 'backofen', titel: N('Backofen mit Zweipunktregler', 'Four avec régulateur tout ou rien'),
    text: N('Der Heizstab des Backofens wird nur ein- und ausgeschaltet. Wegen der Totzeit zwischen Heizstab und Fühler pendelt die Temperatur zwischen etwa 185 °C und 205 °C um den eingestellten Wert 200 °C. Kontrolllampe am Herd = Stellgröße.',
      'La résistance du four est seulement enclenchée et déclenchée. À cause du temps mort entre la résistance et la sonde, la température oscille entre environ 185 °C et 205 °C autour de la valeur réglée de 200 °C. Le voyant du four = grandeur de réglage.'),
    frage: N('Warum liegt der Mittelwert unter 200 °C?', 'Pourquoi la valeur moyenne est-elle inférieure à 200 °C ?'),
    steckbrief: 'f10.zweipunkt',
    schaltung: schaltung('Backofen', kreis(0, [['Sollwert', 'W1', { w: 200 }], ['Summe2', 'K1'], ['Zweipunkt', 'K2', { yEin: 1, yAus: 0, H: 4 }], ['PTt', 'G1', { Tt: 0.2, K: 1 }], ['PT1', 'G2', { K: 250, T: 3 }], ['Anzeige', 'P1', { einheit: '°C' }]], 4)),
    oszi: y('W1', 'K2', 'G2'), dauer: 10, sim: { fenster: 6 }, soll: [yy('G2', 195, { abs: 10.5 }), yy('W1', 200)] },

  // Füllstand mit Zu- und Ablauf: Behälter h' = K_I · (q_zu − k · h) mit K_I = 2 1/(m²) gerafft, k = 0,5 → PT1 mit K = 1/k = 2 m, T = 1/(K_I·k) = 1 s
  // PI K_P = 0,5, T_n = 1 s (K_P · K = 1, T_n = T). Beharrung h = w = 1 m, Zulauf q_zu = k · h = 0,5
  { id: 'fuellstand-ablauf', titel: N('Füllstand mit Zu- und Ablauf', 'Niveau avec arrivée et écoulement'),
    text: N('Aus dem Behälter fließt umso mehr ab, je höher der Pegel steht (innere Rückführung über G2). Der PI-Regler stellt den Zulauf so ein, dass der Pegel genau 1 m beträgt: Zulauf = Ablauf = 0,5. So arbeiten Pufferbehälter in Kläranlagen und Brauereien.',
      'Plus le niveau est haut, plus le réservoir se vide (retour intérieur par G2). Le régulateur PI règle l’arrivée pour que le niveau soit exactement 1 m : arrivée = écoulement = 0,5. Ainsi fonctionnent les bassins tampons des stations d’épuration et des brasseries.'),
    frage: N('Wie ändert sich der Zulauf, wenn der Abfluss größer wird (k = 1)?', 'Comment change l’arrivée si l’écoulement augmente (k = 1) ?'),
    steckbrief: 'f10.rueckfuehrung',
    schaltung: schaltung('Füllstand mit Ablauf', kette(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.5, Tn: 1, begr: true, ymax: 2, ymin: 0 }], ['Summe2', 'K3'], ['I', 'G1', { KI: 2 }], ['Anzeige', 'P1', { einheit: 'm' }]]),
      { bauteile: [BS('P', 'G2', 460, 80, { KP: 0.5 })], draehte: [D([540, 0], [540, 80], [500, 80]), D([420, 80], [360, 80], [360, 40]), D([540, 80], [540, 160], [120, 160], [120, 40])] }),
    oszi: y('W1', 'K2', 'G1'), dauer: 8, sim: { fenster: 6 }, soll: [yy('G1', 1), yy('K2', 0.5), yy('G2', 0.5)] },

  // Druckluftkessel: Kompressor ein/aus (Zweipunkt, Förderung 1), Entnahme 0,4, Kessel I-Glied K_I = 2 bar/s (gerafft), Anfangsdruck 6 bar
  // w = 7 bar, Schaltdifferenz 1 bar → Druck zwischen 6,5 und 7,5 bar (Sägezahn: steigt mit 1,2 bar/s, fällt mit 0,8 bar/s)
  { id: 'kompressor', titel: N('Druckregelung eines Kompressors', 'Régulation de pression d’un compresseur'),
    text: N('Der Druckschalter schaltet den Kompressor bei 6,5 bar ein und bei 7,5 bar aus. Weil der Kessel die Luftmenge integriert, steigt und fällt der Druck geradlinig – ein Sägezahn. Erhöhe die Entnahme und beobachte, wie die Laufzeit des Kompressors wächst.',
      'Le pressostat enclenche le compresseur à 6,5 bar et le déclenche à 7,5 bar. Comme la cuve intègre le débit d’air, la pression monte et descend en ligne droite – une dent de scie. Augmente le prélèvement et observe l’allongement du temps de marche du compresseur.'),
    frage: N('Was passiert, wenn die Entnahme größer als die Förderung ist?', 'Que se passe-t-il si le prélèvement dépasse le débit du compresseur ?'),
    steckbrief: 'f10.zweipunkt',
    schaltung: (() => { const z = stoer(0, 3, { h: -0.4, t0: 0 }, 'Entnahme'); return schaltung('Kompressor',
      kette(0, [['Sollwert', 'W1', { w: 7 }], ['Summe2', 'K1'], ['Zweipunkt', 'K2', { yEin: 1, yAus: 0, H: 1 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['I', 'G1', { KI: 2, y0: 6 }], ['Anzeige', 'P1', { einheit: 'bar' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'G1'), dauer: 10, sim: { fenster: 6 }, soll: [yy('G1', 7, { abs: 0.55 }), yy('W1', 7)] },

  // Tempomat: Fahrzeug PT1 (K_S = 1,5 km/h je %, T = 2 s gerafft), Motorleistung y in % (0 … 100 %), w = 100 km/h
  // PI: K_P = 2 %/(km/h), T_n = 1 s (s² + 2·s + 1,5 = 0, D = 0,82). Steigung z = −20 % bei t = 5 s. Beharrung v = 100 km/h, y = 100/1,5 + 20 = 86,67 %
  { id: 'tempomat', titel: N('Tempomat mit Steigung', 'Régulateur de vitesse avec montée'),
    text: N('Der Tempomat hält 100 km/h. Bei t = 5 s beginnt eine Steigung, die wie ein Fünftel weniger Motorleistung wirkt: Das Auto wird kurz langsamer, der PI-Regler gibt mehr Gas (von 67 % auf 87 %), bis wieder 100 km/h erreicht sind. Beim Anfahren steht die Leistung an der Grenze 100 %.',
      'Le régulateur de vitesse maintient 100 km/h. À t = 5 s commence une montée qui agit comme un cinquième de puissance en moins : la voiture ralentit brièvement, le régulateur PI accélère (de 67 % à 87 %) jusqu’à retrouver 100 km/h. Au démarrage, la puissance est en butée à 100 %.'),
    frage: N('Was passiert bei einer Steigung, die mehr als 33 % Leistung braucht?', 'Que se passe-t-il avec une montée qui demande plus de 33 % de puissance ?'),
    steckbrief: 'f10.fuehrung_stoerung',
    schaltung: (() => { const z = stoer(0, 3, { h: -20, t0: 5 }, 'Steigung'); return schaltung('Tempomat',
      kette(0, [['Sollwert', 'W1', { w: 100 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 2, Tn: 1, begr: true, ymax: 100, ymin: 0 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['PT1', 'G1', { K: 1.5, T: 2 }], ['Anzeige', 'P1', { einheit: 'km/h' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'G1'), dauer: 14, sim: { fenster: 6 }, soll: [yy('G1', 100), yy('K2', 86.67)] },

  // Netzteil: Leistungsteil mit LC-Glättung als PT2 (K = 2, T_1 = 0,1 s, T_2 = 0,02 s), PI K_P = 0,5, T_n = 0,1 s, Sollspannung 12 V
  // Laststoß z = −0,5 bei t = 1 s am Eingang des Leistungsteils. Beharrung U = 12 V, y = 12/2 + 0,5 = 6,5
  { id: 'netzteil', titel: N('Spannungsregelung eines Netzteils', 'Régulation de tension d’une alimentation'),
    text: N('Das geregelte Netzteil hält 12 V am Ausgang. Bei t = 1 s wird eine Last zugeschaltet, die Spannung bricht kurz ein und der PI-Regler stellt sie in wenigen Zehntelsekunden wieder her. Labornetzteile und Ladegeräte arbeiten so (in Wirklichkeit in Millisekunden).',
      'L’alimentation régulée maintient 12 V en sortie. À t = 1 s une charge est enclenchée, la tension chute brièvement et le régulateur PI la rétablit en quelques dixièmes de seconde. Les alimentations de laboratoire et les chargeurs fonctionnent ainsi (en réalité en millisecondes).'),
    frage: N('Was passiert mit einem P-Regler statt PI?', 'Que se passe-t-il avec un régulateur P au lieu du PI ?'),
    steckbrief: 'f10.fuehrung_stoerung',
    schaltung: (() => { const z = stoer(0, 3, { h: -0.5, t0: 1 }, 'Last'); return schaltung('Netzteil',
      kette(0, [['Sollwert', 'W1', { w: 12 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.5, Tn: 0.1 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['PT2', 'G1', { form: 'T1T2', K: 2, T1: 0.1, T2: 0.02 }], ['Anzeige', 'P1', { einheit: 'V' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'G1'), dauer: 3, sim: { fenster: 3 }, soll: [yy('G1', 12), yy('K2', 6.5)] },

  // Durchfluss: Ventil und Rohr PT1 (K_S = 0,5 (l/min)/%, T = 0,5 s), Messumformer PT1 (K = 1, T = 0,2 s) in der Rückführung
  // PI K_P = 1 %/(l/min), T_n = 0,5 s. Beharrung Q = w = 20 l/min, Messwert 20 l/min, Ventilstellung y = 20/0,5 = 40 %
  { id: 'durchfluss', titel: N('Durchflussregelung mit Messverzögerung', 'Régulation de débit avec retard de mesure'),
    text: N('Das Regelventil wirkt mit T = 0,5 s auf den Durchfluss, der Messumformer G2 in der Rückführung verzögert den Messwert um 0,2 s. Der Regler sieht deshalb einen geglätteten, späten Wert, und der wahre Durchfluss schwingt etwas weiter über als der gemessene. Solche Kreise gibt es in jeder Chemie- und Wasseraufbereitungsanlage.',
      'La vanne de régulation agit sur le débit avec T = 0,5 s, le transmetteur G2 dans le retour retarde la mesure de 0,2 s. Le régulateur voit donc une valeur lissée et tardive, et le débit réel dépasse un peu plus que la mesure. On trouve de telles boucles dans toute installation chimique ou de traitement d’eau.'),
    frage: N('Was passiert, wenn der Messumformer 1 s Verzögerung hat?', 'Que se passe-t-il si le transmetteur a un retard de 1 s ?'),
    steckbrief: 'f10.regelkreis',
    schaltung: schaltung('Durchfluss', kette(0, [['Sollwert', 'W1', { w: 20 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 1, Tn: 0.5, begr: true, ymax: 100, ymin: 0 }], ['PT1', 'G1', { K: 0.5, T: 0.5 }], ['Anzeige', 'P1', { einheit: 'l/min' }]]),
      { bauteile: [BS('PT1', 'G2', 280, 80, { K: 1, T: 0.2 })], draehte: [D([420, 0], [420, 80], [320, 80]), D([240, 80], [120, 80], [120, 40])] }),
    oszi: y('W1', 'G1', 'G2'), dauer: 6, sim: { fenster: 6 }, soll: [yy('G1', 20), yy('G2', 20), yy('K2', 40)] },

  // Heizungsmischer: Vorlauf = Rücklauf + y · (Kessel − Rücklauf) = 30 °C + y · 40 K, Mischer und Leitung Totzeit 0,5 s + PT1 (T = 1 s), y = 0 … 1
  // PI K_P = 0,025 1/K, T_n = 1 s (K_P · 40 = 1). w = 45 °C: y = 15/40 = 0,375; Rücklauf steigt bei t = 5 s um 5 K → y = 10/40 = 0,25
  { id: 'heizungsmischer', titel: N('Vorlauftemperatur mit Mischventil', 'Température de départ avec vanne mélangeuse'),
    text: N('Das Mischventil mischt heißes Kesselwasser (70 °C) und Rücklaufwasser (30 °C), der PI-Regler hält den Vorlauf bei 45 °C. Bei t = 5 s kommt das Rücklaufwasser 5 K wärmer zurück: Der Vorlauf steigt kurz an, und der Regler nimmt das Ventil von 37,5 % auf 25 % zurück. So arbeitet der Mischerkreis einer Fußbodenheizung.',
      'La vanne mélangeuse mélange l’eau chaude de la chaudière (70 °C) et l’eau de retour (30 °C), le régulateur PI maintient le départ à 45 °C. À t = 5 s, l’eau de retour revient 5 K plus chaude : le départ monte brièvement et le régulateur ramène la vanne de 37,5 % à 25 %. Ainsi fonctionne le circuit mélangé d’un chauffage par le sol.'),
    frage: N('Welche Vorlauftemperatur ist höchstens möglich?', 'Quelle température de départ maximale est possible ?'),
    steckbrief: 'f10.regelkreis',
    schaltung: (() => { const z = stoer(0, 5, { h: 5, t0: 5 }, 'Rücklauf'); return schaltung('Heizungsmischer',
      kette(0, [['Sollwert', 'W1', { w: 45 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.025, Tn: 1, begr: true, ymax: 1, ymin: 0 }], ['PTt', 'G1', { Tt: 0.5, K: 1 }], ['PT1', 'G2', { K: 40, T: 1 }], ['Summe3', 'K3', { sa: '+', sb: '+', sc: '+' }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { bauteile: [z.b, B('Konstante', 'G3', 520, -80, { c: 30 })], draehte: [z.d, D([560, -80], [600, -80], [600, -40]), rueck(0, 5, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'K3'), dauer: 14, sim: { fenster: 6 }, soll: [yy('K3', 45), yy('K2', 0.25)] },
];


// ------------------------------------------------------------ Ergänzungen: Frequenzgang, neue Glieder, Einsatzbeispiele
// Sinus u = Û · sin(ω·t) am Glied G(jω) = |G|·e^(jφ): eingeschwungen y = Û · |G| · sin(ω·t + φ). Gemessen wird im Scheitel von y
// (ω·t + φ = π/2 + 2·π·N), dort hängt der Wert kaum vom Rechenschritt ab. dauer = Scheitelzeit + 1 ms, weil der letzte Schritt bei t − 1 ms liegt.
const fg = (id, titel, text, frage, glied, p, quelle, dauer, soll, bode) => ({
  id, titel, text, frage, steckbrief: 'f10.frequenzgang',
  schaltung: schaltung(titel.de, kette(0, [['Sinus', 'G1', quelle], [glied, 'G2', p], ['Anzeige', 'P1']])),
  oszi: y('G1', 'G2'), dauer, sim: { fenster: 3 }, soll, bode: { ein: 'G1', aus: 'G2', offen: false, ...bode } });
const MEHR = [
  // P-Glied: G = K_P = 2 bei allen Frequenzen: |G| = 2 (6,02 dB), φ = 0°. f = 1 Hz, Scheitel bei t = 2,25 s: y = 2, u = 1
  fg('frequenzgang-p', N('Frequenzgang P-Glied', 'Réponse fréquentielle élément P'),
    N('Das P-Glied verstärkt jede Frequenz gleich: Im Bode-Diagramm ist der Betrag eine waagrechte Linie bei 20·lg 2 = 6 dB, die Phase bleibt 0°. Im Zeitverlauf liegen die Scheitel von Ein- und Ausgang genau übereinander.',
      'L’élément P amplifie toutes les fréquences de la même façon : dans le diagramme de Bode, le module est une droite horizontale à 20·lg 2 = 6 dB, la phase reste 0°. Dans le temps, les crêtes de l’entrée et de la sortie coïncident.'),
    N('Wie sieht die Ortskurve des P-Glieds aus?', 'À quoi ressemble le lieu de transfert de l’élément P ?'),
    'P', { KP: 2 }, { A: 1, f: 1 }, 2.251, [yy('G2', 2), yy('G1', 1)], { wmin: 0.1, wmax: 100 }),
  // I-Glied K_I = 2·π 1/s: G = K_I/(jω) → |G| = 1 bei ω_D = K_I = 2·π s⁻¹ (f = 1 Hz), φ = −90° immer; Betrag fällt mit 20 dB je Dekade.
  // Zeitverlauf: y = K_I · ∫ sin(ω·t) dt = (K_I/ω) · (1 − cos ω·t) = 1 − cos(2·π·t) (Gleichanteil 1 vom Start); t = 2,5 s: y = 2, u = 0
  fg('frequenzgang-i', N('Frequenzgang I-Glied', 'Réponse fréquentielle élément I'),
    N('Beim I-Glied fällt der Betrag mit 20 dB je Dekade und schneidet die 0-dB-Linie bei ω = K_I; die Phase ist immer −90°. Im Zeitverlauf liegt der Scheitel von y eine Viertelperiode hinter dem von u; der Gleichanteil 1 stammt vom Start der Integration.',
      'Pour l’élément I, le module diminue de 20 dB par décade et coupe la droite 0 dB en ω = K_I ; la phase vaut toujours −90°. Dans le temps, la crête de y suit celle de u d’un quart de période ; la composante continue 1 provient du début de l’intégration.'),
    N('Was zeigt der Betrag bei ω = 10 · K_I?', 'Que vaut le module pour ω = 10 · K_I ?'),
    'I', { KI: 2 * Math.PI }, { A: 1, f: 1 }, 2.501, [yy('G2', 2), yy('G1', 0, { abs: 0.01 })], { wmin: 0.1, wmax: 100 }),
  // DT1 (K_D = 1 s, T_1 = 0,1 s): G = jω·K_D/(1 + jωT_1); Eckfrequenz ω_E = 1/T_1 = 10 s⁻¹: |G| = 10/√2 = 7,071, φ = 90° − 45° = 45°.
  // ω = 10 s⁻¹ (f = 1,5915 Hz), Scheitel bei 10·t + π/4 = π/2 + 8·π → t = 2,5918 s: y = 7,071; u = sin(π/4) = 0,707
  fg('frequenzgang-dt1', N('Frequenzgang D-Glied mit Verzögerung (DT1)', 'Réponse fréquentielle élément D avec retard (DT1)'),
    N('Das DT1-Glied steigt im Bode-Diagramm mit 20 dB je Dekade an und knickt bei der Eckfrequenz ω_E = 1/T_1 in die Waagrechte K_D/T_1 ab; die Phase sinkt von +90° auf 0°. Bei ω_E sind es genau 45°: y eilt u um ein Achtel der Periode voraus.',
      'L’élément DT1 monte de 20 dB par décade dans le diagramme de Bode et devient horizontal (K_D/T_1) à la pulsation de coupure ω_E = 1/T_1 ; la phase passe de +90° à 0°. À ω_E, elle vaut exactement 45° : y est en avance d’un huitième de période sur u.'),
    N('Warum verstärkt ein ideales D-Glied hochfrequentes Rauschen so stark?', 'Pourquoi un élément D idéal amplifie-t-il autant le bruit à haute fréquence ?'),
    'D', { KD: 1, T1: 0.1 }, { A: 1, f: 10 / (2 * Math.PI) }, 2.5928, [yy('G2', 7.071), yy('G1', 0.7071, { tol: 0.02 })], { wmin: 0.1, wmax: 1000 }),
  // PT1 (K = 1, T = 0,5 s): Eckfrequenz ω_E = 1/T = 2 s⁻¹: |G| = 1/√2 = 0,7071 (−3 dB), φ = −45°; darüber −20 dB je Dekade.
  // ω = 2 s⁻¹ (f = 0,3183 Hz), Scheitel bei 2·t − π/4 = π/2 + 6·π → t = 10,6029 s: y = 0,7071; u = sin(3·π/4) = 0,7071
  fg('frequenzgang-pt1', N('Frequenzgang PT1-Glied', 'Réponse fréquentielle élément PT1'),
    N('Unterhalb der Eckfrequenz ω_E = 1/T lässt das PT1-Glied das Signal fast unverändert durch, darüber fällt der Betrag mit 20 dB je Dekade. Bei ω_E ist der Betrag um 3 dB gesunken und die Phase −45°; die Ortskurve ist ein Halbkreis.',
      'En dessous de la pulsation de coupure ω_E = 1/T, l’élément PT1 transmet le signal presque sans changement ; au-dessus, le module diminue de 20 dB par décade. À ω_E, le module a baissé de 3 dB et la phase vaut −45° ; le lieu de transfert est un demi-cercle.'),
    N('Wie groß ist die Phase bei ω = 10 · ω_E?', 'Quelle est la phase pour ω = 10 · ω_E ?'),
    'PT1', { K: 1, T: 0.5 }, { A: 1, f: 1 / Math.PI }, 10.6039, [yy('G2', 0.7071), yy('G1', 0.7071, { tol: 0.02 })], { wmin: 0.02, wmax: 200 }),
  // PT2 (K = 1, T = 0,2 s → ω_0 = 5 s⁻¹, D = 0,2): bei ω_0 ist |G| = 1/(2·D) = 2,5 (Resonanzüberhöhung 8 dB), φ = −90°; darüber −40 dB je Dekade.
  // ω = 5 s⁻¹, Scheitel bei 5·t − π/2 = π/2 + 24·π → t = 5·π = 15,708 s: y = 2,5; u = sin(25·π) = 0 (Einschwingen e^(−D·ω_0·t) = e^(−15,7) vorbei)
  fg('frequenzgang-pt2', N('Frequenzgang PT2-Glied mit Resonanz', 'Réponse fréquentielle élément PT2 avec résonance'),
    N('Bei kleiner Dämpfung zeigt das PT2-Glied eine Resonanzüberhöhung: Bei der Kennkreisfrequenz ω_0 = 1/T ist der Betrag 1/(2·D), hier 2,5. Die Phase ist dort −90° und läuft bis −180°, oberhalb fällt der Betrag mit 40 dB je Dekade.',
      'Avec un faible amortissement, l’élément PT2 présente une surtension : à la pulsation propre ω_0 = 1/T, le module vaut 1/(2·D), ici 2,5. La phase y vaut −90° et tend vers −180° ; au-dessus, le module diminue de 40 dB par décade.'),
    N('Ab welcher Dämpfung gibt es keine Überhöhung mehr (D = 1/√2)?', 'À partir de quel amortissement n’y a-t-il plus de surtension (D = 1/√2) ?'),
    'PT2', { form: 'D', K: 1, T: 0.2, D: 0.2 }, { A: 1, f: 5 / (2 * Math.PI) }, 15.709, [yy('G2', 2.5), yy('G1', 0, { abs: 0.02 })], { wmin: 0.1, wmax: 100 }),
  // PI (K_P = 1, T_n = 0,5 s): G = K_P · (1 + 1/(jωT_n)); Eckfrequenz 1/T_n = 2 s⁻¹: G = 1 − j → |G| = √2 = 1,414 (3 dB), φ = −45°.
  // Zeitverlauf bei ω = 2 s⁻¹: y = sin 2t + (1 − cos 2t)/(ω·T_n) = 1 + sin 2t − cos 2t; Scheitel bei 2t − π/4 = π/2 + 6·π → t = 10,6029 s: y = 1 + √2 = 2,414
  fg('frequenzgang-pi', N('Frequenzgang PI-Regler', 'Réponse fréquentielle régulateur PI'),
    N('Unterhalb der Eckfrequenz 1/T_n wirkt der PI-Regler wie ein I-Glied (−20 dB je Dekade, −90°), oberhalb wie ein P-Glied (K_P, 0°). Bei ω = 1/T_n ist die Phase −45°; der Gleichanteil im Zeitverlauf stammt wieder vom Start der Integration.',
      'En dessous de la pulsation de coupure 1/T_n, le régulateur PI agit comme un élément I (−20 dB par décade, −90°), au-dessus comme un élément P (K_P, 0°). À ω = 1/T_n, la phase vaut −45° ; la composante continue vient du début de l’intégration.'),
    N('Wo liegt die Eckfrequenz bei T_n = 2 s?', 'Où se trouve la pulsation de coupure pour T_n = 2 s ?'),
    'PI', { KP: 1, Tn: 0.5 }, { A: 1, f: 1 / Math.PI }, 10.6039, [yy('G2', 2.4142), yy('G1', 0.7071, { tol: 0.02 })], { wmin: 0.02, wmax: 200 }),
  // PD (K_P = 1, T_v = 0,5 s, T_1 = 0,05 s): G = K_P · (1 + jωT_v/(1 + jωT_1)); ω = 1/T_v = 2 s⁻¹: G = 1 + j/(1 + 0,1j) = 1,0990 + 0,9901j
  // → |G| = 1,4792, φ = 42,0° = 0,7334 rad. Scheitel bei 2·t + 0,7334 = π/2 + 4·π → t = 6,7019 s: y = 1,4792
  fg('frequenzgang-pd', N('Frequenzgang PD-Regler', 'Réponse fréquentielle régulateur PD'),
    N('Der PD-Regler lässt tiefe Frequenzen mit K_P durch und hebt ab der Eckfrequenz 1/T_v Betrag und Phase an (Phasenvorhalt); die Verzögerung T_1 begrenzt den Anstieg bei hohen Frequenzen auf K_P · (1 + T_v/T_1). Bei ω = 1/T_v eilt y um gut 42° vor.',
      'Le régulateur PD transmet les basses fréquences avec K_P et augmente module et phase à partir de la pulsation de coupure 1/T_v (avance de phase) ; le retard T_1 limite la montée aux hautes fréquences à K_P · (1 + T_v/T_1). À ω = 1/T_v, y est en avance d’un peu plus de 42°.'),
    N('Warum hebt man mit dem PD-Anteil die Phasenreserve eines Regelkreises an?', 'Pourquoi l’action PD augmente-t-elle la marge de phase d’une boucle ?'),
    'PD', { KP: 1, Tv: 0.5, T1: 0.05 }, { A: 1, f: 1 / Math.PI }, 6.7029, [yy('G2', 1.4792), yy('P1', 1.4792)], { wmin: 0.02, wmax: 2000 }),
  // PID (K_P = 1, T_n = 1 s, T_v = 0,25 s, T_1 = 0,01 s): bei ω = 1/√(T_n·T_v) = 2 s⁻¹ heben sich I- und D-Anteil auf:
  // G = 1 − 0,5j + 0,5j/(1 + 0,02j) = 1,0100 − 0,0002j → |G| = 1,010, φ ≈ 0°. Gleichanteil des I-Anteils (1 − cos ωt)/(ω·T_n) → +0,5.
  // Scheitel bei 2·t = π/2 + 4·π → t = 7,0686 s: y = 0,5 + 1,010 = 1,510
  fg('frequenzgang-pid', N('Frequenzgang PID-Regler', 'Réponse fréquentielle régulateur PID'),
    N('Der Betrag des PID-Reglers hat die Form einer Wanne: links fällt er wie beim I-Anteil, rechts steigt er wie beim D-Anteil. Im Minimum bei ω = 1/√(T_n·T_v) heben sich I und D auf, die Phase ist 0° und der Betrag K_P. Genau diese Frequenz liegt am Eingang.',
      'Le module du régulateur PID a la forme d’une cuvette : à gauche il diminue comme l’action I, à droite il monte comme l’action D. Au minimum, en ω = 1/√(T_n·T_v), I et D se compensent, la phase vaut 0° et le module K_P. C’est précisément la fréquence appliquée à l’entrée.'),
    N('Wo knickt der Betrag rechts wegen T_1 wieder ab?', 'Où le module s’infléchit-il à nouveau à droite à cause de T_1 ?'),
    'PID', { KP: 1, Tn: 1, Tv: 0.25, T1: 0.01 }, { A: 1, f: 1 / Math.PI }, 7.0696, [yy('G2', 1.51), yy('P1', 1.51)], { wmin: 0.01, wmax: 1000 }),
  // Totzeit T_t = 0,25 s: G = e^(−jωT_t): |G| = 1 (0 dB) immer, φ = −ω·T_t; f = 1 Hz → φ = −2·π·0,25 = −90°.
  // y = sin(2·π·(t − 0,25)); t = 2,5 s: y = sin(4,5·π) = 1, u = sin(5·π) = 0
  fg('frequenzgang-totzeit', N('Frequenzgang Totzeitglied', 'Réponse fréquentielle retard pur'),
    N('Die Totzeit lässt den Betrag unverändert (0 dB), aber die Phase −ω·T_t wächst mit der Frequenz ohne Grenze. Bei 1 Hz und T_t = 0,25 s ist y genau eine Viertelperiode zu spät; die Ortskurve ist ein Kreis um den Nullpunkt.',
      'Le retard pur ne modifie pas le module (0 dB), mais la phase −ω·T_t croît sans limite avec la fréquence. À 1 Hz et T_t = 0,25 s, y a exactement un quart de période de retard ; le lieu de transfert est un cercle autour de l’origine.'),
    N('Bei welcher Frequenz beträgt die Phase −180°?', 'À quelle fréquence la phase vaut-elle −180° ?'),
    'PTt', { Tt: 0.25, K: 1 }, { A: 1, f: 1 }, 2.501, [yy('G2', 1), yy('G1', 0, { abs: 0.01 })], { wmin: 0.1, wmax: 100 }),
  // Allpass T = 1/(2·π) s: |G| = 1, φ = −2·arctan(ω·T); f = 1 Hz → ω·T = 1 → φ = −90°. y = −cos(2·π·t); t = 5,5 s: y = 1, u = 0
  fg('frequenzgang-allpass', N('Frequenzgang Allpass', 'Réponse fréquentielle passe-tout'),
    N('Der Allpass lässt alle Frequenzen mit gleichem Betrag durch und verschiebt nur die Phase von 0° bis −180°. Bei ω = 1/T sind es −90°: Ein- und Ausgang sind gleich groß, y ist um eine Viertelperiode verschoben.',
      'Le passe-tout transmet toutes les fréquences avec le même module et ne fait que déphaser, de 0° à −180°. En ω = 1/T, le déphasage vaut −90° : entrée et sortie ont la même amplitude, y est décalé d’un quart de période.'),
    N('Wodurch unterscheidet sich der Allpass im Bode-Diagramm von einer Totzeit?', 'En quoi le passe-tout se distingue-t-il d’un retard pur dans le diagramme de Bode ?'),
    'Allpass', { K: 1, T: 1 / (2 * Math.PI) }, { A: 1, f: 1 }, 5.501, [yy('G2', 1), yy('G1', 0, { abs: 0.01 })], { wmin: 0.1, wmax: 1000 }),

  // Allpass (K = 1, T = 0,5 s): y = 1 − 2·e^(−t/T): Start bei −1, Nulldurchgang bei T·ln 2 = 0,35 s; t = 2 s: 1 − 2·e^(−4) = 0,9634.
  // Totzeit T_t = 2·T = 1 s (Padé-Näherung e^(−sT_t) ≈ (1 − sT_t/2)/(1 + sT_t/2)): t = 2 s → y = 1
  { id: 'sprung-allpass', titel: N('Sprungantwort Allpass und Totzeit', 'Réponse indicielle passe-tout et retard pur'),
    text: N('Der Allpass antwortet auf den Sprung zuerst in die falsche Richtung (−1) und läuft dann auf +1. Darunter eine Totzeit T_t = 2·T: Der Allpass ist ihre einfachste Näherung mit gleicher Phase bei tiefen Frequenzen. Solches „nichtminimalphasiges“ Verhalten zeigt der Wasserstand in einer Dampftrommel.',
      'Le passe-tout répond d’abord à l’échelon dans le mauvais sens (−1) puis tend vers +1. En dessous, un retard pur T_t = 2·T : le passe-tout en est l’approximation la plus simple, avec la même phase aux basses fréquences. Le niveau d’eau dans un ballon de chaudière présente ce comportement « à non-minimum de phase ».'),
    frage: N('Warum ist eine Strecke mit Allpassverhalten schwer zu regeln?', 'Pourquoi un système à comportement passe-tout est-il difficile à régler ?'),
    steckbrief: 'f10.allpass',
    schaltung: schaltung('Allpass', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['Allpass', 'G2', { K: 1, T: 0.5 }], ['Anzeige', 'P1']]),
      kette(120, [['Sprung', 'G3', { h: 1, t0: 0 }], ['PTt', 'G4', { Tt: 1, K: 1 }], ['Anzeige', 'P2']])),
    oszi: y('G1', 'G2', 'G4'), dauer: 2, sim: { fenster: 3 }, soll: [yy('G2', 0.9634), yy('G4', 1)], bode: { ein: 'G1', aus: 'G2', offen: false, wmin: 0.05, wmax: 50 } },

  // PTn (K = 1, T = 0,25 s): y = 1 − e^(−t/T) · Σ_{k=0}^{n−1} (t/T)^k/k!; t = 1 s → t/T = 4, e^(−4) = 0,018316:
  // n = 1: 1 − 0,0183 = 0,9817; n = 2: 1 − 0,0183 · 5 = 0,9084; n = 4: 1 − 0,0183 · (1 + 4 + 8 + 10,667) = 0,5665
  { id: 'sprung-ptn', titel: N('Sprungantwort PTn-Glied für n = 1, 2, 4', 'Réponse indicielle élément PTn pour n = 1, 2, 4'),
    text: N('n gleiche PT1-Glieder hintereinander bilden ein PTn-Glied. Je höher die Ordnung, desto später und steiler steigt der Ausgang an: Die Verzugszeit T_u wächst, die Kurve sieht immer mehr wie eine Totzeit mit PT1 aus. So verhalten sich Öfen, lange Rohrleitungen und Wärmetauscher.',
      'n éléments PT1 identiques en série forment un élément PTn. Plus l’ordre est élevé, plus la sortie monte tard et raide : le temps de retard T_u augmente, la courbe ressemble de plus en plus à un retard pur suivi d’un PT1. Fours, longues conduites et échangeurs de chaleur se comportent ainsi.'),
    frage: N('Wie groß ist der Endwert bei n = 8?', 'Quelle est la valeur finale pour n = 8 ?'),
    steckbrief: 'f10.ptn',
    schaltung: schaltung('PTn', ...[1, 2, 4].map((n, k) => kette(120 * k, [['Sprung', 'G' + (2 * k + 1), { h: 1, t0: 0 }], ['PTn', 'G' + (2 * k + 2), { K: 1, T: 0.25, n }], ['Anzeige', 'P' + (k + 1)]]))),
    oszi: y('G2', 'G4', 'G6'), dauer: 1, sim: { fenster: 3 }, soll: [yy('G2', 0.9817), yy('G4', 0.9084), yy('G6', 0.5665)], bode: { ein: 'G5', aus: 'G6', offen: false, wmin: 0.1, wmax: 100 } },

  // Multiplizierer: oben y = sin(2·π·t) · 0,5 · t; t = 2,25 s: 1 · 1,125 = 1,125. Unten 3 · 2 = 6 (K = 1)
  { id: 'multiplizierer', titel: N('Multiplizierer', 'Multiplicateur'),
    text: N('Der Multiplizierer bildet das Produkt seiner beiden Eingänge. Oben wird ein Sinus mit einer Rampe multipliziert, seine Amplitude wächst gleichmäßig; unten ergeben die Konstanten 3 und 2 den Wert 6. So berechnet man Leistung P = U · I oder verändert eine Verstärkung im Lauf.',
      'Le multiplicateur forme le produit de ses deux entrées. En haut, un sinus est multiplié par une rampe, son amplitude croît régulièrement ; en bas, les constantes 3 et 2 donnent 6. On calcule ainsi une puissance P = U · I ou on modifie un gain en fonctionnement.'),
    frage: N('Warum hat ein Multiplizierer keinen Frequenzgang?', 'Pourquoi un multiplicateur n’a-t-il pas de réponse fréquentielle ?'),
    steckbrief: 'f10.mult',
    schaltung: schaltung('Multiplizierer', kette(0, [['Sinus', 'G1', { A: 1, f: 1 }], ['Mult', 'K1', { K: 1 }], ['Anzeige', 'P1']]),
      kette(200, [['Konstante', 'G3', { c: 3 }], ['Mult', 'K2', { K: 1 }], ['Anzeige', 'P2']]),
      { bauteile: [B('Rampe', 'G2', 40, 80, { m: 0.5, t0: 0 }), B('Konstante', 'G4', 40, 280, { c: 2 })], draehte: [D([80, 80], [120, 80], [120, 40]), D([80, 280], [120, 280], [120, 240])] }),
    oszi: y('G1', 'G2', 'K1'), dauer: 2.251, sim: { fenster: 3 }, soll: [yy('K1', 1.125), yy('K2', 6)] },

  // Heizleistung P = U²/R (R = 5 Ω → Faktor 0,2 1/Ω) an thermischer Strecke PT1 (K = 2 K/W, T = 1 s), w = 40 K Übertemperatur.
  // Beharrung (I-Anteil): x = 40 K → P = 40/2 = 20 W → U = √(20 · 5) = 10 V
  { id: 'heizleistung-quadratisch', titel: N('Heizung mit quadratischer Stellgröße P = U²/R', 'Chauffage à grandeur de réglage quadratique P = U²/R'),
    text: N('Der PI-Regler stellt die Spannung U am Heizwiderstand, die Heizleistung ist aber P = U²/R – der Multiplizierer bildet U · U. Die Strecke ist damit nichtlinear: Bei kleiner Spannung wirkt eine Änderung von U kaum, bei großer stark. Im Beharrungszustand liegen 10 V an, die 20 W heizen um 40 K auf.',
      'Le régulateur PI règle la tension U aux bornes de la résistance chauffante, mais la puissance vaut P = U²/R – le multiplicateur forme U · U. Le système devient non linéaire : à faible tension, une variation de U agit peu, à forte tension beaucoup. En régime établi, 10 V sont appliqués et les 20 W chauffent de 40 K.'),
    frage: N('Warum regelt man in der Praxis oft die Leistung statt der Spannung (Schwingungspaketsteuerung)?', 'Pourquoi règle-t-on souvent la puissance plutôt que la tension en pratique (commande par trains d’ondes) ?'),
    steckbrief: 'f10.mult',
    schaltung: schaltung('Heizleistung', kette(0, [['Sollwert', 'W1', { w: 40 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.25, Tn: 1, begr: true, ymax: 20, ymin: 0 }], ['Mult', 'K3', { K: 0.2 }], ['PT1', 'G1', { K: 2, T: 1 }], ['Anzeige', 'P1', { einheit: 'K' }]]),
      { draehte: [D([300, 0], [300, 40], [360, 40]), rueck(0, 4, 1)] }),
    oszi: y('W1', 'K2', 'K3', 'G1'), dauer: 15, sim: { fenster: 6 }, soll: [yy('G1', 40), yy('K2', 10), yy('K3', 20)] },

  // PID ideal (T_1 = 0) und real (T_1 = 0,1 s), K_P = 1, T_n = 1 s, T_v = 0,5 s, Sprung e = 1:
  // ideal: y = K_P · (1 + t/T_n) nach dem Nadelimpuls → t = 0,2 s: 1,2; real (PIDT1): y = K_P · (1 + t/T_n + T_v/T_1 · e^(−t/T_1)) = 1,2 + 5 · e^(−2) = 1,8767
  { id: 'pid-ideal-real', titel: N('PID-Regler ideal und real (PIDT1)', 'Régulateur PID idéal et réel (PIDT1)'),
    text: N('Oben der ideale PID-Regler: Der D-Anteil antwortet auf den Sprung mit einem einzigen Nadelimpuls, danach bleiben P und I. Unten der reale PID-Regler (PIDT1) mit T_1 = 0,1 s: Der D-Anteil springt auf K_P · T_v/T_1 und klingt mit T_1 ab. Jeder echte Regler ist real, weil kein Stellglied einen unendlich hohen Impuls liefern kann.',
      'En haut le régulateur PID idéal : l’action D répond à l’échelon par une seule impulsion très brève, puis restent P et I. En bas le régulateur PID réel (PIDT1) avec T_1 = 0,1 s : l’action D saute à K_P · T_v/T_1 et décroît avec T_1. Tout régulateur réel est de ce type, car aucun actionneur ne peut fournir une impulsion infinie.'),
    frage: N('Welche Fläche hat die D-Spitze in beiden Fällen?', 'Quelle est l’aire de la pointe D dans les deux cas ?'),
    steckbrief: 'f10.pid',
    schaltung: schaltung('PID ideal und real', kette(0, [['Sprung', 'G1', { h: 1, t0: 0 }], ['PID', 'K1', { KP: 1, Tn: 1, Tv: 0.5, T1: 0 }], ['Anzeige', 'P1']]),
      kette(120, [['Sprung', 'G2', { h: 1, t0: 0 }], ['PID', 'K2', { KP: 1, Tn: 1, Tv: 0.5, T1: 0.1 }], ['Anzeige', 'P2']])),
    oszi: y('K1', 'K2'), dauer: 0.2, sim: { fenster: 1 }, soll: [yy('K1', 1.2), yy('K2', 1.8767)], bode: { ein: 'G2', aus: 'K2', offen: false, wmin: 0.05, wmax: 500 } },

  // I-Regler (K_I = 0,5 1/s) an PT2 (K = 1, T_1 = 1 s, T_2 = 0,5 s): stabil, da K_I · K = 0,5 < (T_1 + T_2)/(T_1·T_2) = 3.
  // Beharrung: x = w = 1, y = w/K = 1
  { id: 'kreis-i-pt2', titel: N('Regelkreis: I-Regler und PT2-Strecke', 'Boucle : régulateur I et système PT2'),
    text: N('Der reine I-Regler beseitigt die Regelabweichung vollständig, ist aber langsam: Er beginnt bei y = 0 und baut die Stellgröße erst nach und nach auf. An einer PT2-Strecke darf K_I nicht zu groß werden, sonst schwingt der Kreis (Grenze K_I · K = (T_1 + T_2)/(T_1 · T_2) = 3 1/s).',
      'Le régulateur I pur supprime complètement l’écart, mais il est lent : il part de y = 0 et n’établit la grandeur de réglage que progressivement. Sur un système PT2, K_I ne doit pas être trop grand, sinon la boucle oscille (limite K_I · K = (T_1 + T_2)/(T_1 · T_2) = 3 1/s).'),
    frage: N('Was passiert mit K_I = 3 1/s?', 'Que se passe-t-il avec K_I = 3 1/s ?'),
    steckbrief: 'f10.regelkreis',
    schaltung: schaltung('I-Regler mit PT2', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['I', 'K2', { KI: 0.5 }], ['PT2', 'G1', { form: 'T1T2', K: 1, T1: 1, T2: 0.5 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'K2', 'G1'), dauer: 30, sim: { fenster: 6 }, soll: [yy('G1', 1), yy('K2', 1)],
    // offen: G_0 = K_I/(jω) · 1/((1 + jω)(1 + 0,5jω)); Phase −180° bei ω_π = 1/√(T_1·T_2) = 1,414 s⁻¹, |G_0(ω_π)| = 0,5/(1,414 · 1,5) = 0,236 → A_R = 4,24 (12,5 dB)
    bode: { ein: 'W1', aus: 'G1', offen: true, wmin: 0.01, wmax: 100 } },

  // PID an PT2 (K = 1, T_1 = 1 s, T_2 = 0,5 s) mit T_n = T_1 + T_2 = 1,5 s und T_v = T_1·T_2/(T_1 + T_2) = 0,333 s: Zähler K_P·(1 + sT_1)(1 + sT_2)/(sT_n)
  // kürzt beide Zeitkonstanten → G_0 = K_P·K/(s·T_n) = 2/s, geschlossen PT1 mit T_w = T_n/(K_P·K) = 0,5 s. t = 1 s: x = 1 − e^(−2) = 0,8647.
  // Stellgröße y = x · (1 + sT_1)(1 + sT_2)/K = x + 1,5·x' + 0,5·x'' = 1 nach dem Anfangsimpuls
  { id: 'kreis-pid-pt2', titel: N('PID-Regler an PT2-Strecke: Kompensation', 'Régulateur PID sur système PT2 : compensation'),
    text: N('Mit T_n = T_1 + T_2 und T_v = T_1·T_2/(T_1 + T_2) kürzt der PID-Regler beide Zeitkonstanten der Strecke: Der offene Kreis wird ein reines I-Glied, der geschlossene Kreis ein PT1-Glied mit T_w = 0,5 s. Nach dem kurzen Anfangsimpuls des D-Anteils bleibt die Stellgröße bei 1. Diese Einstellung verwendet man bei Temperatur- und Lageregelungen mit zwei deutlichen Zeitkonstanten.',
      'Avec T_n = T_1 + T_2 et T_v = T_1·T_2/(T_1 + T_2), le régulateur PID compense les deux constantes de temps du système : la boucle ouverte devient un simple élément I, la boucle fermée un PT1 de constante T_w = 0,5 s. Après la brève impulsion initiale de l’action D, la grandeur de réglage reste à 1. On utilise ce réglage pour des régulations de température et de position à deux constantes de temps marquées.'),
    frage: N('Wie groß ist die Phasenreserve dieses Kreises?', 'Quelle est la marge de phase de cette boucle ?'),
    steckbrief: 'f10.pid',
    schaltung: schaltung('PID mit PT2', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PID', 'K2', { KP: 3, Tn: 1.5, Tv: 1 / 3, T1: 0.01 }], ['PT2', 'G1', { form: 'T1T2', K: 1, T1: 1, T2: 0.5 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'G1'), dauer: 1, sim: { fenster: 3 }, soll: [yy('G1', 0.8647), yy('K2', 1, { tol: 0.02 })],
    // offen: G_0 = 2/(jω) (bis auf T_1 = 0,01 s) → ω_D = 2 s⁻¹, φ_R = 90° − arctan(0,02) = 88,9°
    bode: { ein: 'W1', aus: 'G1', offen: true, wmin: 0.01, wmax: 1000 } },

  // Phasenreserve: P-Regler an PT2 (K_S = 2, T_1 = 1 s, T_2 = 0,2 s). Gewählt ω_D = 2 s⁻¹: |G_0| = K_P · 2/√((1 + 4)(1 + 0,16)) = 1
  // → K_P = √5,8/2 = 1,2042; φ(ω_D) = −arctan 2 − arctan 0,4 = −63,43° − 21,80° = −85,24° → φ_R = 180° − 85,24° = 94,8°; A_R unendlich (Phase nie −180°).
  // Beharrung: K_0 = K_P · K_S = 2,4083 → x = K_0/(1 + K_0) = 0,7066, e = 0,2934, y = K_P · e = 0,3533
  { id: 'phasenreserve-pt2', titel: N('Phasenreserve im Bode-Diagramm', 'Marge de phase dans le diagramme de Bode'),
    text: N('Im Bode-Diagramm des offenen Kreises liest man bei der Durchtrittsfrequenz ω_D (Betrag 0 dB) die Phase ab; ihr Abstand zu −180° ist die Phasenreserve φ_R. Hier ist K_P so gewählt, dass ω_D = 2 s⁻¹ wird: φ_R = 94,8°, der Kreis schwingt kaum über. Faustregel: φ_R ≥ 45° für gutes Führungsverhalten.',
      'Dans le diagramme de Bode de la boucle ouverte, on lit la phase à la pulsation de coupure ω_D (module 0 dB) ; son écart à −180° est la marge de phase φ_R. Ici, K_P est choisi pour que ω_D = 2 s⁻¹ : φ_R = 94,8°, la boucle ne dépasse presque pas. Règle pratique : φ_R ≥ 45° pour un bon comportement en poursuite.'),
    frage: N('Wie ändern sich ω_D und φ_R, wenn K_P verdoppelt wird?', 'Comment ω_D et φ_R changent-ils si K_P est doublé ?'),
    steckbrief: 'f10.reserve',
    schaltung: schaltung('Phasenreserve', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 1.2042 }], ['PT2', 'G1', { form: 'T1T2', K: 2, T1: 1, T2: 0.2 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'K2', 'G1'), dauer: 10, sim: { fenster: 6 }, soll: [yy('G1', 0.7066), yy('K1', 0.2934), yy('K2', 0.3533)],
    bode: { ein: 'W1', aus: 'G1', offen: true, wmin: 0.01, wmax: 100 } },

  // Amplitudenreserve: P-Regler (K_P = 2) an PT3 (n = 3, T = 1 s, K = 1). Phase −180° bei 3·arctan ω = 180° → ω_π = √3 = 1,732 s⁻¹,
  // |G_S(ω_π)| = 1/(1 + 3)^(3/2) = 1/8 → K_krit = 8, A_R = 8/2 = 4 (12,0 dB). Durchtritt: 2/(1 + ω²)^(3/2) = 1 → ω_D = √(2^(2/3) − 1) = 0,7664 s⁻¹,
  // φ = −3 · arctan 0,7664 = −112,4° → φ_R = 67,6°. Beharrung: x = 2/3 = 0,6667, e = 1/3
  { id: 'amplitudenreserve-pt3', titel: N('Amplitudenreserve und kritische Verstärkung', 'Marge de gain et gain critique'),
    text: N('Bei der Frequenz ω_π, bei der die Phase des offenen Kreises −180° erreicht, liest man den Betrag ab: Sein Abstand zu 0 dB ist die Amplitudenreserve A_R. Für das PT3-Glied liegt ω_π bei √3/T, dort ist der Betrag 1/8; mit K_P = 2 bleibt A_R = 4 (12 dB), mit K_P = 8 schwingt der Kreis dauernd.',
      'À la pulsation ω_π, où la phase de la boucle ouverte atteint −180°, on lit le module : son écart à 0 dB est la marge de gain A_R. Pour l’élément PT3, ω_π vaut √3/T et le module y vaut 1/8 ; avec K_P = 2, il reste A_R = 4 (12 dB), avec K_P = 8 la boucle oscille en permanence.'),
    frage: N('Welche Phasenreserve bleibt bei K_P = 4?', 'Quelle marge de phase reste-t-il avec K_P = 4 ?'),
    steckbrief: 'f10.reserve',
    schaltung: schaltung('Amplitudenreserve', kreis(0, [['Sollwert', 'W1', { w: 1 }], ['Summe2', 'K1'], ['PRegler', 'K2', { KP: 2 }], ['PTn', 'G1', { K: 1, T: 1, n: 3 }], ['Anzeige', 'P1']], 3)),
    oszi: y('W1', 'G1'), dauer: 25, sim: { fenster: 6 }, soll: [yy('G1', 0.6667), yy('K1', 0.3333)],
    bode: { ein: 'W1', aus: 'G1', offen: true, wmin: 0.01, wmax: 100 } },

  // Kühlschrank: Zweipunktregler mit vertauschtem Vergleich e' = x − w (kühlen, wenn zu warm). Kühlleistung y = −1 → x → 20 °C − 30 K = −10 °C (T = 2 s, gerafft).
  // Ein bei x > w + H/2 = 6 °C, aus bei x < 4 °C. Erstes Abkühlen von 20 °C auf 4 °C: 2 s · ln(30/14) = 1,52 s; danach pendelt x zwischen 4 und 6 °C
  { id: 'kuehlschrank', titel: N('Kühlschrank mit Zweipunktregler', 'Réfrigérateur avec régulateur tout ou rien'),
    text: N('Der Thermostat schaltet den Kompressor ein, sobald es im Kühlschrank wärmer als 6 °C ist, und bei 4 °C wieder aus. Weil hier gekühlt wird, ist der Vergleich vertauscht: e = x − w. Die Umgebungstemperatur 20 °C kommt über die Summierstelle hinzu; die Zeit ist stark gerafft.',
      'Le thermostat enclenche le compresseur dès que la température dépasse 6 °C dans le réfrigérateur et le déclenche à 4 °C. Comme on refroidit, la comparaison est inversée : e = x − w. La température ambiante de 20 °C s’ajoute par le sommateur ; le temps est fortement accéléré.'),
    frage: N('Was ändert sich, wenn die Tür lange offen steht?', 'Que change une porte restée longtemps ouverte ?'),
    steckbrief: 'f10.zweipunkt',
    schaltung: schaltung('Kühlschrank', kette(0, [['Sollwert', 'W1', { w: 5 }], ['Summe2', 'K1', { sa: '-', sb: '+' }], ['Zweipunkt', 'K2', { yEin: -1, yAus: 0, H: 2 }], ['PT1', 'G1', { K: 30, T: 2 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { bauteile: [B('Konstante', 'G2', 400, 80, { c: 20 })], draehte: [D([440, 80], [480, 80], [480, 40]), rueck(0, 4, 1, 160)] }),
    oszi: y('W1', 'K2', 'K3'), dauer: 6, sim: { fenster: 6 }, soll: [yy('K3', 5, { abs: 1.1 }), yy('W1', 5)] },

  // Bügeleisen: Bimetall-Zweipunktregler, w = 160 °C, H = 10 K; Heizplatte PT1 (K = 250 K, T = 3 s, gerafft) über Raumtemperatur 20 °C.
  // Erstes Aufheizen auf 165 °C: 3 s · ln(250/105) = 2,60 s; danach pendelt x zwischen 155 und 165 °C
  { id: 'buegeleisen', titel: N('Bügeleisen mit Bimetallregler', 'Fer à repasser avec régulateur à bilame'),
    text: N('Das Bimetall im Bügeleisen ist ein Zweipunktregler: Es öffnet den Heizkreis bei 165 °C und schließt ihn bei 155 °C wieder (Stufe „Wolle“). Die Kontrolllampe zeigt die Stellgröße. Die Zeit ist stark gerafft; in Wirklichkeit dauert das Aufheizen etwa eine Minute.',
      'Le bilame du fer à repasser est un régulateur tout ou rien : il ouvre le circuit de chauffage à 165 °C et le referme à 155 °C (position « laine »). Le voyant indique la grandeur de réglage. Le temps est fortement accéléré ; en réalité, la chauffe dure environ une minute.'),
    frage: N('Warum bleibt der Mittelwert nicht genau bei 160 °C?', 'Pourquoi la valeur moyenne ne reste-t-elle pas exactement à 160 °C ?'),
    steckbrief: 'f10.zweipunkt',
    schaltung: schaltung('Bügeleisen', kette(0, [['Sollwert', 'W1', { w: 160 }], ['Summe2', 'K1'], ['Zweipunkt', 'K2', { yEin: 1, yAus: 0, H: 10 }], ['PT1', 'G1', { K: 250, T: 3 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['Anzeige', 'P1', { einheit: '°C' }]]),
      { bauteile: [B('Konstante', 'G2', 400, 80, { c: 20 })], draehte: [D([440, 80], [480, 80], [480, 40]), rueck(0, 4, 1, 160)] }),
    oszi: y('W1', 'K2', 'K3'), dauer: 12, sim: { fenster: 6 }, soll: [yy('K3', 160, { abs: 5.5 }), yy('W1', 160)] },

  // Lageregelung: Vorschubachse IT1 (K_I = 1 (m/s)/V, T = 0,2 s), PD-Regler K_P = 10 V/m, T_1 = 0,02 s, T_v = T − T_1 = 0,18 s:
  // PD = K_P · (1 + s(T_v + T_1))/(1 + sT_1) kürzt T → G_0 = K_P·K_I/(s(1 + sT_1)); geschlossen 0,02·s² + s + 10: D = 1/(2·√(0,02·10)) = 1,12 (aperiodisch).
  // Beharrung (I-Strecke): x = w = 0,1 m, y = 0
  { id: 'lageregelung-pd', titel: N('Lageregelung einer Vorschubachse mit PD-Regler', 'Asservissement de position d’un axe d’avance avec régulateur PD'),
    text: N('Motor und Spindel bilden eine IT1-Strecke: Die Spannung bestimmt die Geschwindigkeit, die Lage ist ihr Integral. Weil die Strecke selbst integriert, braucht der Regler keinen I-Anteil; der PDT1-Regler kürzt mit T_v die Motorzeitkonstante, die Achse fährt ohne Überschwingen 100 mm weit. So arbeiten Werkzeugmaschinen und Roboterachsen.',
      'Moteur et vis forment un système IT1 : la tension fixe la vitesse, la position en est l’intégrale. Comme le système intègre lui-même, le régulateur n’a pas besoin d’action I ; le régulateur PDT1 compense la constante de temps du moteur avec T_v, l’axe parcourt 100 mm sans dépassement. Ainsi fonctionnent machines-outils et axes de robots.'),
    frage: N('Was passiert bei einer Last, die dauernd gegen die Achse drückt?', 'Que se passe-t-il avec une charge qui pousse en permanence contre l’axe ?'),
    steckbrief: 'f10.pd',
    schaltung: schaltung('Lageregelung PD', kreis(0, [['Sollwert', 'W1', { w: 0.1 }], ['Summe2', 'K1'], ['PD', 'K2', { KP: 10, Tv: 0.18, T1: 0.02 }], ['IT1', 'G1', { KI: 1, T: 0.2 }], ['Anzeige', 'P1', { einheit: 'm' }]], 3)),
    oszi: y('W1', 'G1'), dauer: 3, sim: { fenster: 3 }, soll: [yy('G1', 0.1), yy('K2', 0, { abs: 1e-3 })],
    // offen: G_0 ≈ 10/(jω · (1 + 0,02jω)) → ω_D ≈ 9,8 s⁻¹ (10/(ω·√(1 + 0,0004ω²)) = 1), φ_R = 90° − arctan(0,196) = 78,9°
    bode: { ein: 'W1', aus: 'G1', offen: true, wmin: 0.1, wmax: 1000 } },

  // Druckerhöhungsanlage: Pumpe und Leitung PT2 (K = 2 bar, T_1 = 1 s, T_2 = 0,3 s), PI K_P = 0,5, T_n = T_1 = 1 s (K_P · K = 1).
  // Entnahme z = −1 bar bei t = 8 s am Streckenausgang. Beharrung: x = w = 4 bar, Pumpendrehzahl y = (w − z)/K = (4 + 1)/2 = 2,5
  { id: 'wasserdruck', titel: N('Druckregelung einer Druckerhöhungsanlage', 'Régulation de pression d’un surpresseur'),
    text: N('Der PI-Regler stellt die Drehzahl der Pumpe so, dass im Netz 4 bar anliegen. Bei t = 8 s wird viel Wasser entnommen, der Druck bricht ein; der I-Anteil erhöht die Drehzahl, bis wieder genau 4 bar erreicht sind. PI-Regler sind der Standard für Druck, Durchfluss und Drehzahl.',
      'Le régulateur PI règle la vitesse de la pompe pour obtenir 4 bar dans le réseau. À t = 8 s, on prélève beaucoup d’eau, la pression chute ; l’action I augmente la vitesse jusqu’à retrouver exactement 4 bar. Le régulateur PI est la norme pour la pression, le débit et la vitesse.'),
    frage: N('Warum nimmt man hier keinen D-Anteil?', 'Pourquoi n’utilise-t-on pas d’action D ici ?'),
    steckbrief: 'f10.pi',
    schaltung: (() => { const z = stoer(0, 4, { h: -1, t0: 8 }, 'Entnahme'); return schaltung('Wasserdruck',
      kette(0, [['Sollwert', 'W1', { w: 4 }], ['Summe2', 'K1'], ['PI', 'K2', { KP: 0.5, Tn: 1 }], ['PT2', 'G1', { form: 'T1T2', K: 2, T1: 1, T2: 0.3 }], ['Summe2', 'K3', { sa: '+', sb: '+' }], ['Anzeige', 'P1', { einheit: 'bar' }]]),
      { bauteile: [z.b], draehte: [z.d, rueck(0, 4, 1, 160)] }); })(),
    oszi: y('W1', 'K2', 'K3'), dauer: 20, sim: { fenster: 6 }, soll: [yy('K3', 4), yy('K2', 2.5)] },
];

// Bode-Diagramm und Ortskurve für vorhandene Regelkreise (offen: Rückführung am Vergleicher aufgetrennt). Kennwerte von Hand:
const BODE = {
  // G_0 = K_P·K_S/(1 + jωT) = 3/(1 + 0,5jω): |G_0| = 1 bei ω_D = √((9 − 1)/0,25) = 5,66 s⁻¹, φ = −arctan(2,83) = −70,5° → φ_R = 109,5°
  'kreis-p-pt1': { ein: 'W1', aus: 'G1', offen: true, wmin: 0.1, wmax: 100 },
  // geschlossen: PT1 mit T_w = 0,25 s → Eckfrequenz 4 s⁻¹ (−3 dB, −45°); offen wäre G_0 = 4/(jω), ω_D = 4 s⁻¹, φ_R = 90°
  'kreis-pi-pt1': { ein: 'W1', aus: 'G1', offen: false, wmin: 0.1, wmax: 100 },
  // G_0 = K_P · 1,5/((1 + 0,5jω)(1 + 0,1jω)) mit PI: Phase erreicht −180° erst für ω → ∞ → A_R unendlich
  'kreis-pi-pt2-stoerung': { ein: 'W1', aus: 'G1', offen: true, wmin: 0.01, wmax: 100 },
  // G_0 = 1,5 · (1 + 1/(jω) + 0,1jω/(1 + 0,01jω)) · e^(−0,2jω)/(1 + jω): Totzeit dreht die Phase ohne Grenze → endliche A_R
  'kreis-pid-ptt': { ein: 'W1', aus: 'G2', offen: true, wmin: 0.01, wmax: 100 },
  // K_P = K_krit = 8 an PT3: bei ω_π = √3 = 1,732 s⁻¹ ist |G_0| = 8/8 = 1 und φ = −180° → φ_R = 0°, A_R = 1 (Stabilitätsgrenze)
  'stabilitaetsgrenze': { ein: 'W1', aus: 'G3', offen: true, wmin: 0.01, wmax: 100 },
  'ziegler-nichols': { ein: 'W1', aus: 'G3', offen: true, wmin: 0.01, wmax: 100 },
  // PI 1,75 · (1 + 1/(2,4jω)) an e^(−0,4jω)/(1 + 2jω)
  'chien-hrones-reswick': { ein: 'W1', aus: 'G2', offen: true, wmin: 0.01, wmax: 100 },
  'offen-geschlossen': { ein: 'G3', aus: 'G4', offen: false, wmin: 0.1, wmax: 100 },
};

// ------------------------------------------------------------ Bibliothek: Thema, Stufe, Stichworte; Reihenfolge = Reihenfolge in der Bibliothek
const TH = {
  glieder: N('Übertragungsglieder', 'Éléments de transfert'),
  zusammen: N('Zusammenschaltung', 'Association d’éléments'),
  regler: N('Regler', 'Régulateurs'),
  kreise: N('Regelkreise', 'Boucles de régulation'),
  einstellen: N('Einstellung und Stabilität', 'Réglage et stabilité'),
  unstetig: N('Unstetige Regler', 'Régulateurs discontinus'),
  anwendung: N('Anwendungen', 'Applications'),
  frequenz: N('Frequenzgang', 'Réponse fréquentielle'),
};
const META = [
  ['glieder', [
    ['sprung-p', 1, 'Sprungantwort, P-Glied, Proportionalglied, Verstärker, K_P'],
    ['p-rampe-sinus', 1, 'P-Glied, Rampe, Sinus, Verstärkung, Proportionalglied'],
    ['sprung-i', 1, 'Sprungantwort, I-Glied, Integrierglied, Integrator, K_I, T_I'],
    ['i-rechteck', 1, 'I-Glied, Rechteck, Dreieck, Integrator, Funktionsgenerator'],
    ['sprung-d', 1, 'Sprungantwort, D-Glied, Differenzierer, DT1, Ableitung'],
    ['d-rampe', 2, 'D-Glied, DT1, Rampe, Ableitung, Geschwindigkeit, Differenzierer'],
    ['sprung-pt1', 1, 'Sprungantwort, PT1, Verzögerung, Zeitkonstante, 63 %, Tiefpass'],
    ['pt1-drei-t', 1, 'PT1, Zeitkonstante, Vergleich, Sprungantwort, Verzögerung'],
    ['rechteck-pt1', 1, 'PT1, Rechteck, Laden, Entladen, Glättung, Tiefpass'],
    ['pt1-sinus', 2, 'PT1, Sinus, Frequenzgang, Amplitude, Phasenverschiebung, 45 Grad, Tiefpass, Bode'],
    ['sprung-pt2-aperiodisch', 2, 'Sprungantwort, PT2, aperiodisch, zwei Zeitkonstanten, Wendepunkt'],
    ['sprung-pt2-schwingend', 2, 'Sprungantwort, PT2, Schwingung, Dämpfung, Überschwingen, Eigenfrequenz'],
    ['pt2-daempfung', 2, 'PT2, Dämpfung, Vergleich, Überschwingen, aperiodischer Grenzfall, Stoßdämpfer'],
    ['sprung-totzeit', 1, 'Totzeit, PTt, Förderband, Verzögerung, Sprung, Rampe'],
    ['ptt-pt1', 2, 'Totzeit, PT1, PTt, Ersatzmodell, Strecke, Ofen'],
    ['pt3-wendetangente', 2, 'PT3, Wendetangente, Verzugszeit, Ausgleichszeit, T_u, T_g, Regelbarkeit, Strecke höherer Ordnung'],
    ['sprung-ptn', 2, 'PTn, Strecke höherer Ordnung, Verzugszeit, Ofen, Wärmetauscher, Sprungantwort'],
    ['sprung-allpass', 3, 'Allpass, nichtminimalphasig, Totzeit, Padé, Dampftrommel, falsche Richtung, Sprungantwort'],
    ['sprung-it1', 2, 'Sprungantwort, IT1, Integrierglied mit Verzögerung, Motor, Position'],
    ['begrenzer', 1, 'Begrenzer, Sättigung, Kennlinie, Stellgrößenbegrenzung, nichtlinear'],
    ['totzone-sinus', 2, 'Totzone, Ansprechschwelle, Lose, Getriebespiel, Haftreibung, nichtlinear, Kennlinie'],
  ]],
  ['zusammen', [
    ['summierstelle', 1, 'Summierstelle, Vergleicher, Addierer, Regeldifferenz, Vorzeichen'],
    ['multiplizierer', 1, 'Multiplizierer, Produkt, Leistung, veränderliche Verstärkung, nichtlinear'],
    ['reihe-pt1', 1, 'Reihenschaltung, PT1, PT2, Hintereinanderschaltung, Multiplikation'],
    ['parallel-pi', 2, 'Parallelschaltung, P-Glied, I-Glied, PI-Regler, Nachstellzeit'],
    ['parallel-pd', 2, 'Parallelschaltung, P-Glied, D-Glied, PD-Regler, Vorhaltzeit'],
    ['parallel-pid', 2, 'Parallelschaltung, PID-Regler, Parallelform, Summierstelle, drei Anteile'],
    ['gegenkopplung-pt1', 2, 'Gegenkopplung, Rückführung, PT1, schneller, Verstärker'],
    ['i-rueckfuehrung', 2, 'Rückführung, I-Glied, PT1, Gegenkopplung, Behälter mit Abfluss'],
    ['mitkopplung', 3, 'Mitkopplung, positive Rückführung, Aufschaukeln, Begrenzer, Rückkopplung, Pfeifen, Schmitt-Trigger, instabil'],
  ]],
  ['regler', [
    ['p-regler-kp', 1, 'P-Regler, K_P, Proportionalbereich, Verstärkung, Vergleich'],
    ['regler-pi', 1, 'PI-Regler, Sprungantwort, Rampe, Nachstellzeit, T_n'],
    ['pi-tn', 2, 'PI-Regler, Nachstellzeit, T_n, Vergleich, I-Anteil'],
    ['regler-pd', 2, 'PD-Regler, Sprungantwort, Rampe, Vorhaltzeit, T_v'],
    ['pd-tv', 2, 'PD-Regler, Vorhaltzeit, T_v, Rampe, Vorhalt, Vergleich'],
    ['regler-pid', 2, 'PID-Regler, Sprungantwort, Rampe, Nachstellzeit, Vorhaltzeit'],
    ['pid-ideal-real', 2, 'PID ideal, PID real, PIDT1, D-Anteil, Verzögerung, Nadelimpuls'],
    ['windup', 3, 'Wind-up, Anti-Wind-up, Begrenzung, PI-Regler, Sättigung, Überschwingen, Integrator'],
  ]],
  ['kreise', [
    ['offen-geschlossen', 1, 'Steuerung, Regelung, offener Kreis, geschlossener Kreis, Rückführung'],
    ['kreis-p-pt1', 1, 'Regelkreis, P-Regler, PT1, bleibende Regelabweichung'],
    ['bleibend-kp', 1, 'bleibende Regelabweichung, P-Regler, K_P, Vergleich, Regelkreis'],
    ['kreis-p-pt1-stoerung', 2, 'Störgröße, Störverhalten, P-Regler, PT1, Führungsverhalten, Last'],
    ['kreis-i-pt1', 2, 'I-Regler, PT1, Regelkreis, keine Abweichung, langsam'],
    ['kreis-pi-pt1', 2, 'PI-Regler, PT1, Kompensation, Regelkreis, ohne bleibende Abweichung'],
    ['kreis-i-pt2', 2, 'I-Regler, PT2, Regelkreis, langsam, Stabilität, keine bleibende Abweichung'],
    ['kreis-pid-pt2', 2, 'PID-Regler, PT2, Kompensation, Polkürzung, Einstellung, Temperatur, Lage'],
    ['kreis-pd-pt2', 2, 'PD-Regler, PT2, Dämpfung, bleibende Regelabweichung, Regelkreis'],
    ['kreis-pi-pt2-stoerung', 2, 'PI-Regler, PT2, Störgröße, Führungsverhalten, Störverhalten'],
    ['kreis-p-it1', 2, 'Positionsregelung, Lageregelung, IT1, P-Regler, Achse, aperiodischer Grenzfall'],
    ['fuellstand-pi', 2, 'Füllstand, I-Strecke, PI-Regler, Entnahme, Störgröße, Behälter'],
    ['kreis-oeffnen', 2, 'Schalter, Kreis öffnen, Fühlerbruch, Steuerung, Regelung, Hand/Automatik'],
    ['stoergroessenaufschaltung', 3, 'Störgrößenaufschaltung, Störgröße, Kompensation, Außenfühler, Vorsteuerung'],
    ['vorsteuerung', 3, 'Vorsteuerung, Führungsverhalten, Sollwert, schneller, PI-Regler'],
    ['kaskade', 3, 'Kaskadenregelung, Stromregler, Drehzahlregler, Antrieb, innerer Kreis, äußerer Kreis'],
  ]],
  ['einstellen', [
    ['kreis-pid-ptt', 2, 'PID-Regler, Totzeit, PT1, Einstellung, Schwingen'],
    ['stabilitaetsgrenze', 3, 'Stabilität, Stabilitätsgrenze, Dauerschwingung, K_krit, T_krit, PT3, instabil'],
    ['ziegler-nichols', 3, 'Ziegler-Nichols, Einstellregel, Schwingversuch, PID-Regler, K_krit, T_krit, PT3'],
    ['chien-hrones-reswick', 3, 'Chien-Hrones-Reswick, Einstellregel, T_u, T_g, PI-Regler, Totzeit, aperiodisch'],
  ]],
  ['unstetig', [
    ['zweipunkt-heizung', 1, 'Zweipunktregler, Hysterese, Schaltdifferenz, Heizung, Thermostat, ein/aus'],
    ['zweipunkt-hysterese', 1, 'Zweipunktregler, Hysterese, Schaltdifferenz, Schalthäufigkeit, Vergleich'],
    ['zweipunkt-totzeit', 2, 'Zweipunktregler, Totzeit, Schwingbreite, Überschwingen, Fußbodenheizung'],
    ['zweipunkt-rueckfuehrung', 3, 'Zweipunktregler, Rückführung, quasistetig, Takten, thermische Rückführung'],
    ['dreipunkt-stellmotor', 2, 'Dreipunktregler, Stellmotor, Auf/Halt/Zu, tote Zone, Ventil, I-Strecke'],
    ['dreipunkt-klima', 2, 'Dreipunktregler, Heizen/Aus/Kühlen, Klimagerät, tote Zone, Störgröße'],
  ]],
  ['anwendung', [
    ['raumtemperatur', 2, 'Raumtemperatur, Heizung, PI-Regler, Fenster, Außentemperatur, Totzeit'],
    ['backofen', 1, 'Backofen, Herd, Zweipunktregler, Temperatur, Totzeit, Heizstab'],
    ['fuellstand', 1, 'Füllstand, Behälter, I-Strecke, P-Regler, Entnahme, Schwimmer'],
    ['fuellstand-ablauf', 2, 'Füllstand, Zulauf, Ablauf, Behälter, PI-Regler, Pufferbehälter'],
    ['kompressor', 1, 'Kompressor, Druckluft, Druckschalter, Zweipunktregler, Sägezahn, Kessel'],
    ['tempomat', 2, 'Tempomat, Geschwindigkeitsregler, Auto, Steigung, Störgröße, PI-Regler'],
    ['netzteil', 2, 'Netzteil, Spannungsregler, Laststoß, PI-Regler, Ladegerät'],
    ['durchfluss', 2, 'Durchfluss, Regelventil, Messumformer, Messverzögerung, PI-Regler'],
    ['heizungsmischer', 2, 'Mischventil, Vorlauftemperatur, Heizung, Fußbodenheizung, PI-Regler'],
    ['kuehlschrank', 1, 'Kühlschrank, Kühlen, Zweipunktregler, Thermostat, Kompressor, Hysterese'],
    ['buegeleisen', 1, 'Bügeleisen, Bimetall, Zweipunktregler, Temperatur, Kontrolllampe'],
    ['wasserdruck', 2, 'Druckregelung, Druckerhöhung, Pumpe, PI-Regler, Entnahme, Wasserversorgung'],
    ['lageregelung-pd', 2, 'Lageregelung, Positionsregelung, Vorschubachse, PD-Regler, PDT1, IT1, Werkzeugmaschine'],
    ['heizleistung-quadratisch', 3, 'Heizleistung, Multiplizierer, quadratisch, nichtlinear, PI-Regler, Heizwiderstand'],
    ['drehzahl-motor', 3, 'Drehzahlregelung, Gleichstrommotor, Laststoß, PI-Regler, Begrenzung, Antrieb'],
  ]],
  ['frequenz', [
    ['frequenzgang-p', 1, 'Frequenzgang, Bode-Diagramm, P-Glied, Amplitudengang, Phasengang, Ortskurve'],
    ['frequenzgang-i', 2, 'Frequenzgang, Bode-Diagramm, I-Glied, Integrierer, −20 dB je Dekade, −90 Grad'],
    ['frequenzgang-pt1', 1, 'Frequenzgang, Bode-Diagramm, PT1, Eckfrequenz, Tiefpass, −3 dB, 45 Grad, Halbkreis'],
    ['frequenzgang-dt1', 2, 'Frequenzgang, Bode-Diagramm, D-Glied, DT1, Hochpass, Eckfrequenz, Vorhalt'],
    ['frequenzgang-pt2', 2, 'Frequenzgang, Bode-Diagramm, PT2, Resonanz, Überhöhung, Dämpfung, Kennkreisfrequenz'],
    ['frequenzgang-totzeit', 2, 'Frequenzgang, Bode-Diagramm, Totzeit, Phasendrehung, Ortskurve Kreis'],
    ['frequenzgang-allpass', 3, 'Frequenzgang, Bode-Diagramm, Allpass, Phasenschieber, nichtminimalphasig'],
    ['frequenzgang-pi', 2, 'Frequenzgang, Bode-Diagramm, PI-Regler, Eckfrequenz, Nachstellzeit'],
    ['frequenzgang-pd', 2, 'Frequenzgang, Bode-Diagramm, PD-Regler, Phasenvorhalt, Vorhaltzeit'],
    ['frequenzgang-pid', 3, 'Frequenzgang, Bode-Diagramm, PID-Regler, Wanne, Nachstellzeit, Vorhaltzeit'],
    ['phasenreserve-pt2', 3, 'Phasenreserve, Durchtrittsfrequenz, Bode-Diagramm, offener Kreis, Stabilität, Nyquist'],
    ['amplitudenreserve-pt3', 3, 'Amplitudenreserve, Verstärkungsreserve, kritische Verstärkung, Bode-Diagramm, Nyquist, PT3'],
  ]],
];
const alle = new Map([...ALT, ...NEU, ...MEHR].map((b) => [b.id, b]));
const liste = [];
for (const [th, eintraege] of META) for (const [id, stufe, wort] of eintraege) {
  const b = alle.get(id); if (!b) throw new Error('f10: Beispiel ' + id + ' fehlt');
  alle.delete(id); liste.push({ ...b, ...(BODE[id] && !b.bode ? { bode: BODE[id] } : {}), thema: TH[th], stufe, stichworte: wort.split(', ') });
}
if (alle.size) throw new Error('f10: ohne Thema: ' + [...alle.keys()].join(', '));
export default liste;
