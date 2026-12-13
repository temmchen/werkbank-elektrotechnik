// Texte der Oberfläche in Deutsch und Französisch. t('schluessel', a, b) ersetzt {0}, {1} …
// Bauteilnamen, Gruppen, Beispiele und Steckbriefe kommen aus den Bereichen ({de, fr}); nam(obj) wählt die Sprache.

export const TEXTE = {
  de: {
    titel: 'Werkbank Elektrotechnik',
    laden: 'Werkbank wird geladen …',
    zugangFehlt: 'Kein Zugang. Bitte anmelden.',
    // Leiste
    datei: 'Datei', neu: 'Neu', oeffnen: 'Öffnen …', speichern: 'Speichern', exportPng: 'Bild (PNG)', exportSvg: 'Zeichnung (SVG)',
    drucken: 'Drucken …', rueckgaengig: 'Rückgängig', wiederholen: 'Wiederholen',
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
    // Bode-Diagramm und Ortskurve
    bode: 'Bode-Diagramm', ortskurve: 'Ortskurve', betrag: 'Betrag', phase: 'Phase', grenzfrequenz: 'Grenzfrequenz',
    phasenreserve: 'Phasenreserve', amplitudenreserve: 'Amplitudenreserve', durchtritt: 'Durchtrittsfrequenz',
    phasenschnitt: 'Phasenschnittfrequenz', resonanz: 'Resonanzfrequenz', ueberhoehung: 'Überhöhung', minimum: 'Minimum', guete: 'Güte',
    bandbreite: 'Bandbreite', steigungUnten: 'Steigung unten', steigungOben: 'Steigung oben', verstaerkungUnten: 'Verstärkung unten',
    fqEingang: 'Eingang', fqAusgang: 'Ausgang', fqVon: 'von', fqBis: 'bis', fqOffen: 'offener Kreis', fqKreisWahl: 'Kreis',
    fqGeschlossen: 'geschlossener Kreis', fqAsymptoten: 'Asymptoten', fqKennwerte: 'Kennwerte', fqDek: 'dB/Dek',
    fqStabil: 'geschlossener Kreis stabil (φ_R > 0, A_R > 0)', fqInstabil: 'geschlossener Kreis instabil',
    fqKeineWahl: 'Kein Frequenzgang: Die Schaltung braucht eine Quelle (bzw. einen Signalblock) und einen Ausgang.',
    fqArbeitspunkt: 'Im Arbeitspunkt linearisiert: {0}', fqKritisch: 'kritischer Punkt −1', fqBereich: 'Bereich ungültig',
    fqRichtung: 'wachsende Frequenz', fqIn: 'in', fqBodeFilter: 'nur mit Bode-Diagramm',
    fq_nichtlinear: 'Frequenzgang nur für lineare Glieder (nichtlinear: {0}).', fq_quelle_fehlt: 'Quelle „{0}“ fehlt.',
    fq_aus_fehlt: 'Ausgang „{0}“ fehlt.', fq_ein_fehlt: 'Eingangsblock „{0}“ fehlt.', fq_kein_pfad: 'Vom Eingang führt kein Signalweg zum Ausgang.',
    fq_singulaer: 'Die Schaltung ist so nicht lösbar (Teil hängt in der Luft oder Quellen widersprechen sich).', fq_offen: 'Offener Anschluss: {0}',
    fq_unbekannt: 'Rechenfehler: {0}', fq_nichtlinear_netz: 'Frequenzgang nur für lineare Glieder.', fq_kein_kreis: 'Kein Regelkreis zum Auftrennen gefunden – gezeigt wird der Signalweg.',
    fq_arbeitspunkt: 'Arbeitspunkt nicht berechenbar; Halbleiter als gesperrt angenommen.',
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
    gespeichert: 'Gespeichert.', geoeffnet: 'Geöffnet: {0}', dateiFehler: 'Die Datei ist beschädigt oder kein gültiges JSON: {0}',
    autosaveGeladen: 'Letzte Sitzung wiederhergestellt.', unbekannterTyp: 'Unbekanntes Bauteil: {0}',
    beispielFehlt: 'Beispiel nicht gefunden: {0}', unbenannt: 'Schaltung',
    druckTitel: 'Schaltung', druckMesswerte: 'Messwerte', druckDiagramme: 'Diagramme', druckStand: 'Stand der Simulation: t = {0}, Betriebsart: {1}',
    kontext: 'Aktionen', schliessen: 'Schließen',
    // Bibliothek
    bibliothek: 'Bibliothek', bibOeffnen: 'Bibliothek öffnen', bibSuche: 'Suchen: Titel, Stichwort, Bauteil … (mehrere Wörter = alle)',
    bibStufe: 'Stufe', stufe: 'Stufe', stufe1: 'Grundlagen', stufe2: 'Aufbau', stufe3: 'Vertiefung', favoriten: 'Favoriten', favorit: 'Favorit',
    sortierung: 'Sortierung', sortReihe: 'Reihenfolge', sortName: 'Name', mehrfach: 'Auswählen', bibGliederung: 'Bereiche und Themen',
    bibAlle: 'Alle Beispiele', meine: 'Meine Schaltungen', treffer: '{0} Einträge', alsPdfAlle: 'Diese {0} als PDF', bibKeine: 'Nichts gefunden. Suchwörter oder Filter ändern.',
    gewaehlt: '{0} gewählt', alleWaehlen: 'Alle wählen', alsPdf: 'Als PDF (eine Seite je Schaltung)', fertig: 'Fertig', waehlen: 'Wählen',
    ablegen: 'Aktuelle Schaltung ablegen', ablegenName: 'Name der Schaltung in der Bibliothek:', sammelSichern: 'Alle sichern (eine Datei)', importieren: 'Importieren …',
    meineLeer: 'Noch keine eigenen Schaltungen. „Speichern“ oder „Aktuelle Schaltung ablegen“ legt sie hier ab.',
    oeffnenStarten: 'Öffnen und starten', oeffnenNur: 'Öffnen', umbenennen: 'Umbenennen', alsDatei: 'Als .wbe-Datei sichern', loeschenKurz: 'Löschen',
    loeschenFrage: '„{0}“ aus „Meine Schaltungen“ löschen?', zuletzt: 'Zuletzt geöffnet', zuletztLeer: 'Noch nichts geöffnet.', zurueck: 'Zurück',
    alsBildPdf: 'Als Bild/PDF exportieren', frageWas: 'Was passiert, wenn …?', bauteileListe: 'Bauteile', stichworte: 'Stichworte', allgemein: 'Allgemein',
    sammelDateiname: 'Meine-Schaltungen', importiert: '{0} Schaltungen in „Meine Schaltungen“ übernommen.', abgelegt: 'In „Meine Schaltungen“ abgelegt.',
    beschreibung: 'Beschreibung',
    vorfuehren: 'Ablauf vorführen', vorfuehrenStop: 'Vorführung beenden', vorfuehrungLaeuft: 'Der Ablauf wird vorgeführt …', vorfuehrungAbbruch: 'Vorführung abgebrochen.', vorfuehrungFertig: 'Vorführung beendet.',
    // Export
    exportDialog: 'Exportieren …', exportTitel: 'Exportieren', exFormat: 'Format', exZugeschnitten: 'nur Schaltung, zugeschnitten', exPapier: 'Papier',
    hoch: 'hoch', quer: 'quer', exInhalt: 'Inhalt', exSchaltung: 'Schaltung', exTitel: 'Titel und Beschreibung', exSchriftfeld: 'Schriftfeld',
    sfTitel: 'Titel', sfDatum: 'Datum', sfName: 'Name', sfKlasse: 'Klasse',
    exNurImLauf: 'Messwerte und Diagramme gibt es, sobald die Simulation gelaufen ist.', exNurAktuell: 'Messwerte und Diagramme nur für die geöffnete Schaltung.',
    exDarstellung: 'Darstellung', exFarbe: 'Farbe', exSw: 'Schwarz-Weiß', exNormal: 'Linien normal', exKraeftig: 'Linien kräftig', exRaster: 'Raster',
    exWerte: 'Werte neben den Zeichen', exLauf: 'Einfärbung aus dem Lauf', exVorschau: 'Vorschau der Seite', druckenKurz: 'Drucken', abbrechen: 'Abbrechen',
    exportieren: 'Exportieren', exMassstab: 'Schaltung {0} %', exSeiten: '{0} Seiten', exGeteilt: 'Schaltung auf zwei Seiten geteilt',
    exKlein: 'Hinweis: Schaltung kleiner als {0} %', exSammelInfo: '{0} Schaltungen, eine je Seite', pngVerkleinert: 'Das Bild war für dieses Gerät zu groß und wurde verkleinert.',
    teil: 'Teil', sammelTitel: 'Arbeitsmappe', sammelExport: 'Sammel-PDF ({0} Schaltungen)', sammelFertig: 'PDF mit {0} Seiten erstellt.',
    exportFertig: 'Export erstellt.', exportFehler: 'Der Export ist fehlgeschlagen.',
    // Datei
    speichernUnter: 'Speichern unter …', dateiTyp: 'Werkbank-Schaltung', zwischenablage: 'Zwischenablage', inBibliothek: 'In „Meine Schaltungen“ ablegen',
    dateiFremd: 'Keine Werkbank-Datei: {0}', dateiLeer: 'Die Datei ist leer: {0}', ungespeichert: 'ungespeicherte Änderungen',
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
      + 'Bibliothek (B): alle Beispiele mit Suche, Vorschau, Favoriten und „Meine Schaltungen“; Steckbriefe rechts.|'
      + 'Speichern (⌘S) legt eine .wbe-Datei ab und merkt sie unter „Meine Schaltungen“; .wbe-Dateien lassen sich aufs Fenster ziehen. Exportieren (⌘E): PNG, SVG, PDF in A4/A3.',
    hilfeKuerzel: '↵|Start / Pause;.|Ein Schritt;R|Drehen;M|Spiegeln;W|Draht ein/aus;Entf|Löschen;⌘Z / ⇧⌘Z|Rückgängig / Wiederholen;⌘C / ⌘V|Kopieren / Einfügen;⌘S / ⌘O|Speichern / Öffnen;⇧⌘S|Speichern unter;⌘E|Exportieren;⌘P|Drucken;B|Bibliothek;0|Einpassen;+ / −|Zoomen;Leertaste|Fläche verschieben;Esc|Abbrechen',
  },
  fr: {
    titel: 'Atelier d’électrotechnique',
    laden: 'Chargement de l’atelier …',
    zugangFehlt: 'Pas d’accès. Veuillez vous connecter.',
    datei: 'Fichier', neu: 'Nouveau', oeffnen: 'Ouvrir …', speichern: 'Enregistrer', exportPng: 'Image (PNG)', exportSvg: 'Dessin (SVG)',
    drucken: 'Imprimer …', rueckgaengig: 'Annuler', wiederholen: 'Rétablir',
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
    // Diagramme de Bode et lieu de Nyquist
    bode: 'Diagramme de Bode', ortskurve: 'Lieu de Nyquist', betrag: 'Gain', phase: 'Phase', grenzfrequenz: 'Fréquence de coupure',
    phasenreserve: 'Marge de phase', amplitudenreserve: 'Marge de gain', durchtritt: 'Pulsation de croisement (0 dB)',
    phasenschnitt: 'Pulsation à −180°', resonanz: 'Fréquence de résonance', ueberhoehung: 'Surélévation', minimum: 'Minimum', guete: 'Facteur de qualité',
    bandbreite: 'Bande passante', steigungUnten: 'Pente en bas', steigungOben: 'Pente en haut', verstaerkungUnten: 'Gain en bas',
    fqEingang: 'Entrée', fqAusgang: 'Sortie', fqVon: 'de', fqBis: 'à', fqOffen: 'boucle ouverte', fqKreisWahl: 'Boucle',
    fqGeschlossen: 'boucle fermée', fqAsymptoten: 'Asymptotes', fqKennwerte: 'Valeurs caractéristiques', fqDek: 'dB/déc',
    fqStabil: 'boucle fermée stable (φ_R > 0, A_R > 0)', fqInstabil: 'boucle fermée instable',
    fqKeineWahl: 'Pas de réponse en fréquence : le schéma a besoin d’une source (ou d’un bloc de signal) et d’une sortie.',
    fqArbeitspunkt: 'Linéarisé au point de fonctionnement : {0}', fqKritisch: 'point critique −1', fqBereich: 'Plage non valable',
    fqRichtung: 'fréquence croissante', fqIn: 'en', fqBodeFilter: 'seulement avec diagramme de Bode',
    fq_nichtlinear: 'Réponse en fréquence seulement pour des éléments linéaires (non linéaire : {0}).', fq_quelle_fehlt: 'La source « {0} » manque.',
    fq_aus_fehlt: 'La sortie « {0} » manque.', fq_ein_fehlt: 'Le bloc d’entrée « {0} » manque.', fq_kein_pfad: 'Aucun chemin de signal ne mène de l’entrée à la sortie.',
    fq_singulaer: 'Le schéma n’a pas de solution (élément en l’air ou sources contradictoires).', fq_offen: 'Borne ouverte : {0}',
    fq_unbekannt: 'Erreur de calcul : {0}', fq_nichtlinear_netz: 'Réponse en fréquence seulement pour des éléments linéaires.', fq_kein_kreis: 'Aucune boucle à ouvrir – le chemin du signal est affiché.',
    fq_arbeitspunkt: 'Point de fonctionnement non calculable ; semi-conducteurs supposés bloqués.',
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
    gespeichert: 'Enregistré.', geoeffnet: 'Ouvert : {0}', dateiFehler: 'Le fichier est endommagé ou n’est pas du JSON valable : {0}',
    autosaveGeladen: 'Dernière session restaurée.', unbekannterTyp: 'Composant inconnu : {0}',
    beispielFehlt: 'Exemple introuvable : {0}', unbenannt: 'Schéma',
    druckTitel: 'Schéma', druckMesswerte: 'Mesures', druckDiagramme: 'Diagrammes', druckStand: 'État de la simulation : t = {0}, mode : {1}',
    kontext: 'Actions', schliessen: 'Fermer',
    // Bibliothèque
    bibliothek: 'Bibliothèque', bibOeffnen: 'Ouvrir la bibliothèque', bibSuche: 'Chercher : titre, mot-clé, composant … (plusieurs mots = tous)',
    bibStufe: 'Niveau', stufe: 'Niveau', stufe1: 'Bases', stufe2: 'Approfondissement', stufe3: 'Expert', favoriten: 'Favoris', favorit: 'Favori',
    sortierung: 'Tri', sortReihe: 'Ordre', sortName: 'Nom', mehrfach: 'Sélectionner', bibGliederung: 'Domaines et thèmes',
    bibAlle: 'Tous les exemples', meine: 'Mes schémas', treffer: '{0} entrées', alsPdfAlle: 'Ces {0} en PDF', bibKeine: 'Aucun résultat. Modifier les mots ou les filtres.',
    gewaehlt: '{0} sélectionné(s)', alleWaehlen: 'Tout sélectionner', alsPdf: 'En PDF (un schéma par page)', fertig: 'Terminé', waehlen: 'Sélectionner',
    ablegen: 'Ranger le schéma actuel', ablegenName: 'Nom du schéma dans la bibliothèque :', sammelSichern: 'Tout sauvegarder (un fichier)', importieren: 'Importer …',
    meineLeer: 'Pas encore de schémas personnels. « Enregistrer » ou « Ranger le schéma actuel » les place ici.',
    oeffnenStarten: 'Ouvrir et démarrer', oeffnenNur: 'Ouvrir', umbenennen: 'Renommer', alsDatei: 'Sauvegarder en fichier .wbe', loeschenKurz: 'Supprimer',
    loeschenFrage: 'Supprimer « {0} » de « Mes schémas » ?', zuletzt: 'Ouverts récemment', zuletztLeer: 'Rien d’ouvert pour l’instant.', zurueck: 'Retour',
    alsBildPdf: 'Exporter en image/PDF', frageWas: 'Que se passe-t-il si … ?', bauteileListe: 'Composants', stichworte: 'Mots-clés', allgemein: 'Général',
    sammelDateiname: 'Mes-schemas', importiert: '{0} schémas ajoutés à « Mes schémas ».', abgelegt: 'Rangé dans « Mes schémas ».',
    beschreibung: 'Description',
    vorfuehren: 'Démonstration', vorfuehrenStop: 'Arrêter la démonstration', vorfuehrungLaeuft: 'Démonstration de la séquence …', vorfuehrungAbbruch: 'Démonstration interrompue.', vorfuehrungFertig: 'Démonstration terminée.',
    // Export
    exportDialog: 'Exporter …', exportTitel: 'Exporter', exFormat: 'Format', exZugeschnitten: 'schéma seul, recadré', exPapier: 'Papier',
    hoch: 'portrait', quer: 'paysage', exInhalt: 'Contenu', exSchaltung: 'Schéma', exTitel: 'Titre et description', exSchriftfeld: 'Cartouche',
    sfTitel: 'Titre', sfDatum: 'Date', sfName: 'Nom', sfKlasse: 'Classe',
    exNurImLauf: 'Mesures et diagrammes sont disponibles dès que la simulation a tourné.', exNurAktuell: 'Mesures et diagrammes seulement pour le schéma ouvert.',
    exDarstellung: 'Présentation', exFarbe: 'Couleur', exSw: 'Noir et blanc', exNormal: 'Traits normaux', exKraeftig: 'Traits épais', exRaster: 'Grille',
    exWerte: 'Valeurs à côté des symboles', exLauf: 'Coloration de la simulation', exVorschau: 'Aperçu de la page', druckenKurz: 'Imprimer', abbrechen: 'Annuler',
    exportieren: 'Exporter', exMassstab: 'Schéma {0} %', exSeiten: '{0} pages', exGeteilt: 'Schéma partagé sur deux pages',
    exKlein: 'Remarque : schéma réduit à moins de {0} %', exSammelInfo: '{0} schémas, un par page', pngVerkleinert: 'L’image était trop grande pour cet appareil et a été réduite.',
    teil: 'Partie', sammelTitel: 'Classeur', sammelExport: 'PDF groupé ({0} schémas)', sammelFertig: 'PDF de {0} pages créé.',
    exportFertig: 'Export créé.', exportFehler: 'L’export a échoué.',
    // Fichier
    speichernUnter: 'Enregistrer sous …', dateiTyp: 'Schéma de l’atelier', zwischenablage: 'Presse-papiers', inBibliothek: 'Ranger dans « Mes schémas »',
    dateiFremd: 'Pas un fichier de l’atelier : {0}', dateiLeer: 'Le fichier est vide : {0}', ungespeichert: 'modifications non enregistrées',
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
      + 'Bibliothèque (B) : tous les exemples avec recherche, aperçu, favoris et « Mes schémas » ; fiches à droite.|'
      + 'Enregistrer (⌘S) crée un fichier .wbe et le range dans « Mes schémas » ; on peut glisser des fichiers .wbe sur la fenêtre. Exporter (⌘E) : PNG, SVG, PDF en A4/A3.',
    hilfeKuerzel: '↵|Démarrer / Pause;.|Un pas;R|Tourner;M|Retourner;W|Fil oui/non;Suppr|Supprimer;⌘Z / ⇧⌘Z|Annuler / Rétablir;⌘C / ⌘V|Copier / Coller;⌘S / ⌘O|Enregistrer / Ouvrir;⇧⌘S|Enregistrer sous;⌘E|Exporter;⌘P|Imprimer;B|Bibliothèque;0|Ajuster;+ / −|Zoomer;Espace|Déplacer la surface;Échap|Annuler',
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
