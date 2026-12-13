// Texte der Oberfläche in Deutsch und Französisch. t('schluessel', a, b) ersetzt {0}, {1} …
// Bauteilnamen, Gruppen, Beispiele und Steckbriefe kommen aus den Bereichen ({de, fr}); nam(obj) wählt die Sprache.

export const TEXTE = {
  de: {
    titel: 'Werkbank Elektrotechnik',
    laden: 'Werkbank wird geladen …',
    zugangFehlt: 'Kein Zugang. Bitte anmelden.',
    // Leiste
    datei: 'Datei', neu: 'Neu', oeffnen: 'Öffnen …', speichern: 'Speichern', exportPng: 'Bild (PNG)', exportSvg: 'Zeichnung (SVG)',
    drucken: 'Druckansicht (A4)', rueckgaengig: 'Rückgängig', wiederholen: 'Wiederholen',
    start: 'Start', pause: 'Pause', schritt: 'Schritt', zuruecksetzen: 'Zurücksetzen', tempo: 'Tempo', echtzeit: 'Echtzeit',
    betriebsart: 'Betriebsart', auto: 'automatisch', gleich: 'Gleichstrom', wechsel: 'Wechselstrom (Zeiger)', zeit: 'Zeitverlauf',
    sprache: 'Sprache', ansicht: 'Ansicht', thema: 'Farben', themaAuto: 'wie System', hell: 'hell', dunkel: 'dunkel',
    beamer: 'Beamer (dicke Linien, große Schrift)', potential: 'Potentiale einfärben', einpassen: 'Schaltung einpassen',
    untenZeigen: 'Messgeräte unten zeigen', bauteile: 'Bauteile', seitenleiste: 'Seitenleiste', mehr: 'Mehr',
    // Werkzeuge der Fläche
    wzAuswahl: 'Auswählen', wzDraht: 'Draht ziehen', wzHand: 'Verschieben', zoomEin: 'Vergrößern', zoomAus: 'Verkleinern',
    // Bauteilleiste
    suche: 'Bauteil suchen …', keineTreffer: 'Kein Bauteil gefunden.', platzierenHinweis: '{0}: auf die Arbeitsfläche tippen (Esc bricht ab)',
    // Seitenleiste
    eigenschaften: 'Eigenschaften', messwerte: 'Messwerte', steckbrief: 'Steckbrief', beispiele: 'Beispiele',
    nichtsGewaehlt: 'Nichts ausgewählt. Bauteil antippen, um es zu bearbeiten.', schaltungTitel: 'Titel der Schaltung',
    name: 'Name', typ: 'Bauteil', drehen: 'Drehen (R)', spiegeln: 'Spiegeln (M)', loeschen: 'Löschen (Entf)', kopieren: 'Kopieren', einfuegen: 'Einfügen',
    draht: 'Draht', mehrere: '{0} Teile ausgewählt', insOszi: 'ins Oszilloskop', insZeiger: 'ins Zeigerdiagramm',
    ungueltig: 'Ungültige Eingabe', bereichMin: 'mindestens {0}', bereichMax: 'höchstens {0}',
    an: 'an', aus: 'aus', bedienHinweis: 'Im Lauf antippen zum Bedienen.',
    keineMesswerte: 'Messwerte erscheinen, sobald die Simulation läuft.', mwBauteil: 'Bauteil',
    mwHinweisQuelle: 'Quellen im Erzeugerpfeilsystem: abgegebene Leistung positiv.', mwEff: 'Effektivwerte über eine Periode.', mwAugen: 'Augenblickswerte.',
    keinSteckbrief: 'Zu diesem Bauteil gibt es noch keinen Steckbrief.', steckbriefWaehlen: 'Bauteil auswählen, um seinen Steckbrief zu sehen.',
    sbWas: 'Was ist das?', sbFormel: 'Formel', sbVerhalten: 'Verhalten', sbEinsatz: 'Einsatz', sbFehler: 'Typische Fehler',
    keineBeispiele: 'Noch keine Beispiele vorhanden.', bspLaden: 'Laden', frage: 'Frage',
    verwerfen: 'Die aktuelle Schaltung hat ungespeicherte Änderungen. Verwerfen?',
    // Unten
    oszi: 'Oszilloskop', zeigerdiagramm: 'Zeigerdiagramm', taktplan: 'Taktplan / Zeitablauf', sprung: 'Sprungantwort',
    einklappen: 'Einklappen', ausklappen: 'Ausklappen',
    kanal: 'Kanal', kanalWeg: 'Kanal entfernen', keinKanal: 'Kein Kanal. Bauteil wählen und „ins Oszilloskop“ antippen.',
    skalaAuto: 'auto', skalaFest: 'fest', standbild: 'Standbild', cursor: 'Cursor', cursorWeg: 'Cursor löschen',
    zeigerNurWechsel: 'Das Zeigerdiagramm gibt es nur im Wechselstrombetrieb (sinusförmige Quellen einer Frequenz).',
    keinZeiger: 'Keine Zeiger gewählt. Bauteil wählen und „ins Zeigerdiagramm“ antippen.',
    bezug: 'Bezug', drehend: 'drehend', dreieck: 'Leistungsdreieck', gesamt: 'Gesamtschaltung', ohne: 'keiner',
    keineSpuren: 'Keine Stufensignale. Schalter, Taster, Schütze, Lampen und Digitalbausteine erscheinen hier im Lauf.',
    keineBloecke: 'Keine Signalblöcke in der Schaltung.',
    simAus: 'Simulation steht. Mit „Start“ beginnen.',
    // Meldungen
    m_singulaer: 'Die Schaltung ist nicht lösbar: Ein Teil hängt in der Luft oder Quellen widersprechen sich.',
    m_kurzschluss: 'Kurzschluss! Der Strom ist unrealistisch groß.',
    m_offen: 'Offener Anschluss: {0}',
    m_offenPins: 'Nicht angeschlossen: {0}',
    m_keine_konvergenz: 'Die Rechnung findet keinen stabilen Zustand (Halbleiter). Werte prüfen.',
    m_nichtlinear: 'Wechselstrom-Zeigerrechnung geht nur mit linearen Bauteilen. Betriebsart „Zeitverlauf“ wählen.',
    m_keine_frequenz: 'Keine Wechselquelle gefunden: Wechselstrombetrieb nicht möglich.',
    m_digital_konflikt: 'Zwei Digitalausgänge treiben dieselbe Leitung: {0}',
    m_digital_schwingt: 'Die Digitalschaltung schwingt (keine stabile Lage).',
    m_algebraische_schleife: 'Signalfluss ohne Verzögerung im Kreis (algebraische Schleife).',
    m_unbekannt: 'Hinweis der Rechnung: {0}',
    // Datei
    gespeichert: 'Gespeichert.', geoeffnet: 'Geöffnet: {0}', dateiFehler: 'Die Datei ist keine Werkbank-Datei.',
    autosaveGeladen: 'Letzte Sitzung wiederhergestellt.', unbekannterTyp: 'Unbekanntes Bauteil: {0}',
    beispielFehlt: 'Beispiel nicht gefunden: {0}', unbenannt: 'Schaltung',
    druckTitel: 'Schaltung', druckMesswerte: 'Messwerte', druckDiagramme: 'Diagramme', druckStand: 'Stand der Simulation: t = {0}, Betriebsart: {1}',
    kontext: 'Aktionen', schliessen: 'Schließen',
    // Steckbriefe als Liste, Hilfe
    sbSuche: 'Steckbrief suchen …', sbAlle: 'Alle Steckbriefe', sbKeineTreffer: 'Kein Steckbrief gefunden.', sbBauteile: 'Bauteile', sbThemen: 'Themen',
    hilfe: 'Hilfe', hilfeTitel: 'Kurzanleitung', kuerzel: 'Tastenkürzel',
    hilfeZeilen: 'Bauteil aus der linken Leiste auf die Fläche ziehen oder antippen und dann auf die Fläche tippen.|'
      + 'Draht: an einem Anschluss ziehen; oder Anschluss antippen und Punkt für Punkt weitertippen (Doppeltippen beendet).|'
      + 'Auswählen: Bauteil antippen; mehrere mit Rahmen oder Umschalttaste. Verschieben durch Ziehen.|'
      + 'Werte ändern: Bauteil wählen, rechts unter „Eigenschaften“ eintragen (z. B. 4k7, 10m, 2,2µ).|'
      + 'Start (↵) rechnet die Schaltung; Taster und Schalter im Lauf antippen.|'
      + 'Messwerte stehen rechts; Oszilloskop und Zeigerdiagramm unten (Kanäle über das Bauteil hinzufügen).|'
      + 'Langes Drücken oder Rechtsklick auf ein Bauteil öffnet das Menü (Drehen, Spiegeln, Kanäle).|'
      + 'Ansicht: Zoomen mit zwei Fingern, Rad oder +/−; „Einpassen“ (0) zeigt die ganze Schaltung.|'
      + 'Beispiele und Steckbriefe findest du in den Reitern rechts.|'
      + 'Datei: Speichern legt eine .wbe-Datei ab; die letzte Sitzung bleibt im Browser erhalten.',
    hilfeKuerzel: '↵|Start / Pause;.|Ein Schritt;R|Drehen;M|Spiegeln;W|Draht ein/aus;Entf|Löschen;⌘Z / ⇧⌘Z|Rückgängig / Wiederholen;⌘C / ⌘V|Kopieren / Einfügen;⌘S / ⌘O|Speichern / Öffnen;0|Einpassen;+ / −|Zoomen;Leertaste|Fläche verschieben;Esc|Abbrechen',
  },
  fr: {
    titel: 'Atelier d’électrotechnique',
    laden: 'Chargement de l’atelier …',
    zugangFehlt: 'Pas d’accès. Veuillez vous connecter.',
    datei: 'Fichier', neu: 'Nouveau', oeffnen: 'Ouvrir …', speichern: 'Enregistrer', exportPng: 'Image (PNG)', exportSvg: 'Dessin (SVG)',
    drucken: 'Aperçu avant impression (A4)', rueckgaengig: 'Annuler', wiederholen: 'Rétablir',
    start: 'Démarrer', pause: 'Pause', schritt: 'Pas', zuruecksetzen: 'Réinitialiser', tempo: 'Vitesse', echtzeit: 'Temps réel',
    betriebsart: 'Mode de calcul', auto: 'automatique', gleich: 'Courant continu', wechsel: 'Courant alternatif (phaseurs)', zeit: 'Régime temporel',
    sprache: 'Langue', ansicht: 'Affichage', thema: 'Couleurs', themaAuto: 'comme le système', hell: 'clair', dunkel: 'sombre',
    beamer: 'Projecteur (traits épais, grande police)', potential: 'Colorer les potentiels', einpassen: 'Ajuster le schéma',
    untenZeigen: 'Afficher les appareils de mesure', bauteile: 'Composants', seitenleiste: 'Panneau latéral', mehr: 'Plus',
    wzAuswahl: 'Sélectionner', wzDraht: 'Tirer un fil', wzHand: 'Déplacer la vue', zoomEin: 'Agrandir', zoomAus: 'Réduire',
    suche: 'Chercher un composant …', keineTreffer: 'Aucun composant trouvé.', platzierenHinweis: '{0} : toucher la zone de travail (Échap pour annuler)',
    eigenschaften: 'Propriétés', messwerte: 'Mesures', steckbrief: 'Fiche', beispiele: 'Exemples',
    nichtsGewaehlt: 'Rien de sélectionné. Toucher un composant pour le modifier.', schaltungTitel: 'Titre du schéma',
    name: 'Nom', typ: 'Composant', drehen: 'Tourner (R)', spiegeln: 'Miroir (M)', loeschen: 'Supprimer (Suppr)', kopieren: 'Copier', einfuegen: 'Coller',
    draht: 'Fil', mehrere: '{0} éléments sélectionnés', insOszi: 'vers l’oscilloscope', insZeiger: 'vers le diagramme de Fresnel',
    ungueltig: 'Saisie non valable', bereichMin: 'au moins {0}', bereichMax: 'au plus {0}',
    an: 'marche', aus: 'arrêt', bedienHinweis: 'Pendant la simulation, toucher pour actionner.',
    keineMesswerte: 'Les mesures apparaissent dès que la simulation tourne.', mwBauteil: 'Composant',
    mwHinweisQuelle: 'Sources en convention générateur : puissance fournie positive.', mwEff: 'Valeurs efficaces sur une période.', mwAugen: 'Valeurs instantanées.',
    keinSteckbrief: 'Pas encore de fiche pour ce composant.', steckbriefWaehlen: 'Sélectionner un composant pour voir sa fiche.',
    sbWas: 'Qu’est-ce que c’est ?', sbFormel: 'Formule', sbVerhalten: 'Comportement', sbEinsatz: 'Utilisation', sbFehler: 'Erreurs typiques',
    keineBeispiele: 'Pas encore d’exemples.', bspLaden: 'Charger', frage: 'Question',
    verwerfen: 'Le schéma actuel contient des modifications non enregistrées. Les abandonner ?',
    oszi: 'Oscilloscope', zeigerdiagramm: 'Diagramme de Fresnel', taktplan: 'Chronogramme', sprung: 'Réponse indicielle',
    einklappen: 'Replier', ausklappen: 'Déplier',
    kanal: 'Voie', kanalWeg: 'Retirer la voie', keinKanal: 'Aucune voie. Choisir un composant puis « vers l’oscilloscope ».',
    skalaAuto: 'auto', skalaFest: 'fixe', standbild: 'Figer', cursor: 'Curseur', cursorWeg: 'Effacer les curseurs',
    zeigerNurWechsel: 'Le diagramme de Fresnel n’existe qu’en courant alternatif (sources sinusoïdales d’une seule fréquence).',
    keinZeiger: 'Aucun phaseur choisi. Choisir un composant puis « vers le diagramme de Fresnel ».',
    bezug: 'Référence', drehend: 'tournant', dreieck: 'Triangle des puissances', gesamt: 'Circuit entier', ohne: 'aucune',
    keineSpuren: 'Pas de signaux logiques. Interrupteurs, boutons, contacteurs, lampes et portes apparaissent ici pendant la simulation.',
    keineBloecke: 'Pas de blocs de signal dans le schéma.',
    simAus: 'Simulation arrêtée. Appuyer sur « Démarrer ».',
    m_singulaer: 'Le circuit n’a pas de solution : une partie est en l’air ou des sources se contredisent.',
    m_kurzschluss: 'Court-circuit ! Le courant est irréaliste.',
    m_offen: 'Borne non raccordée : {0}',
    m_offenPins: 'Non raccordé : {0}',
    m_keine_konvergenz: 'Le calcul ne trouve pas d’état stable (semi-conducteurs). Vérifier les valeurs.',
    m_nichtlinear: 'Le calcul par phaseurs exige des composants linéaires. Choisir « Régime temporel ».',
    m_keine_frequenz: 'Aucune source alternative : courant alternatif impossible.',
    m_digital_konflikt: 'Deux sorties logiques pilotent la même ligne : {0}',
    m_digital_schwingt: 'Le circuit logique oscille (pas d’état stable).',
    m_algebraische_schleife: 'Boucle de signal sans retard (boucle algébrique).',
    m_unbekannt: 'Remarque du calcul : {0}',
    gespeichert: 'Enregistré.', geoeffnet: 'Ouvert : {0}', dateiFehler: 'Ce fichier n’est pas un fichier de l’atelier.',
    autosaveGeladen: 'Dernière session restaurée.', unbekannterTyp: 'Composant inconnu : {0}',
    beispielFehlt: 'Exemple introuvable : {0}', unbenannt: 'Schéma',
    druckTitel: 'Schéma', druckMesswerte: 'Mesures', druckDiagramme: 'Diagrammes', druckStand: 'État de la simulation : t = {0}, mode : {1}',
    kontext: 'Actions', schliessen: 'Fermer',
    // Fiches en liste, aide
    sbSuche: 'Chercher une fiche …', sbAlle: 'Toutes les fiches', sbKeineTreffer: 'Aucune fiche trouvée.', sbBauteile: 'Composants', sbThemen: 'Thèmes',
    hilfe: 'Aide', hilfeTitel: 'Mode d’emploi', kuerzel: 'Raccourcis clavier',
    hilfeZeilen: 'Faire glisser un composant de la barre de gauche sur la surface, ou le toucher puis toucher la surface.|'
      + 'Fil : tirer depuis une borne ; ou toucher une borne puis poser point par point (double toucher pour terminer).|'
      + 'Sélectionner : toucher le composant ; plusieurs avec un cadre ou la touche Maj. Déplacer en faisant glisser.|'
      + 'Modifier une valeur : sélectionner le composant et saisir à droite sous « Propriétés » (p. ex. 4k7, 10m, 2,2µ).|'
      + 'Démarrer (↵) calcule le circuit ; toucher boutons-poussoirs et interrupteurs pendant la simulation.|'
      + 'Les mesures sont à droite ; oscilloscope et diagramme vectoriel en bas (ajouter des voies depuis le composant).|'
      + 'Appui long ou clic droit sur un composant : menu (tourner, retourner, voies).|'
      + 'Vue : zoomer à deux doigts, avec la molette ou +/− ; « Ajuster » (0) montre tout le schéma.|'
      + 'Exemples et fiches se trouvent dans les onglets à droite.|'
      + 'Fichier : Enregistrer crée un fichier .wbe ; la dernière session reste dans le navigateur.',
    hilfeKuerzel: '↵|Démarrer / Pause;.|Un pas;R|Tourner;M|Retourner;W|Fil oui/non;Suppr|Supprimer;⌘Z / ⇧⌘Z|Annuler / Rétablir;⌘C / ⌘V|Copier / Coller;⌘S / ⌘O|Enregistrer / Ouvrir;0|Ajuster;+ / −|Zoomer;Espace|Déplacer la surface;Échap|Annuler',
  },
};

let sprache = 'de';
export const aktuelleSprache = () => sprache;
export function setzeSprache(s) { sprache = TEXTE[s] ? s : 'de'; if (typeof document !== 'undefined') document.documentElement.lang = sprache; }
export function t(k, ...a) {
  const s = TEXTE[sprache][k] ?? TEXTE.de[k] ?? k;
  return a.length ? s.replace(/\{(\d)\}/g, (_, n) => a[+n] ?? '') : s;
}
// Name aus einem Objekt {de, fr}
export const nam = (o) => (o == null ? '' : typeof o === 'string' ? o : o[sprache] ?? o.de ?? '');
