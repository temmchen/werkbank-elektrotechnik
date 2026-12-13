# Abnahme Werkbank Elektrotechnik

Prüfstand: Commit `6ac73db` („README, Lizenz und Änderungsliste“, Version 0.9.0), geprüft am 13.12.2026.
Während der Prüfung lagen im Arbeitsbaum fremde, nicht festgeschriebene Änderungen (PDF-Ausgabe, f9/f10 u. a.).
In diesem Zwischenstand lädt die Seite nicht: `./beispiele.js does not provide an export named 'default'`.
Darum laufen alle Tests, Browserläufe und Bedienproben gegen eine saubere Kopie von `6ac73db`.
Der Zwischenstand selbst ist nicht Gegenstand dieser Abnahme.

## Übersicht

| Abschnitt | geprüft | in Ordnung | Befunde (hoch/mittel/niedrig) |
| --- | --- | --- | --- |
| 1 Zweitrechnung | 73 Beispiele, 122 Größen selbst gerechnet; dazu 20 Logik- und Zustandsfälle von Hand nachvollzogen; Vorzeichen von φ, P und Q | alle 122 Größen: Simulation ≤ 1,2 % von der eigenen Rechnung; alle Logikfälle richtig | 0 / 0 / 4 |
| 2 Steckbriefe | DE: alle 166 überflogen, ≥ 8 je Bereich genau gelesen (f3 alle 4, f6 alle 5); FR: 35 genau gegen Glossar gelesen | DE fachlich weitgehend richtig | 0 / 3 / 3 |
| 3 Browser | alle 143 Beispiele (Playwright, Chromium) ohne Konsolenfehler, Seitenfehler, fehlgeschlagene Anfragen oder Meldungen; 27 Beispiele (3 je Bereich) in FR und dunkel mit Bild; Bedienung f8, f9, f10 | Selbsthaltung, Zähler und Reset gehen; Darstellung dunkel lesbar | 0 / 2 / 2 |
| 4 Zugang | `server/src` (alle Module), `js/zugang`, `zugang/`, `wrangler.jsonc`, `docs/ZUGANG.md`; 27/27 Tests; eigene Angriffsproben (16 Fälle); Geheimnissuche samt Historie | kein Zutritt ohne gültiges Zeichen; Signatur, Ablauf, Sperre, Einrichtungssperre, CORS, Größen- und Ratenbegrenzung greifen; ZUGANG.md stimmt mit dem Code | 0 / 0 / 3 |
| 5 Offline, Verpackung | `sw.js` gegen Dateibaum und Netzanfragen, beide Manifeste, Symbole, Pfade, fremde Adressen, Werkzeugnamen, README, LICENSE | 87 Dateien vollständig, alle Pfade relativ, keine fremden Adressen, keine Werkzeugnamen, Symbole echte PNG (180/192/512), README und MIT-Lizenz vorhanden | 0 / 0 / 3 |
| 6 Testlage | `werkzeug/pruefen.sh`, `node werkzeug/lage.mjs`, Bauteile ohne Beispiel, dünne Bereiche | 206 bestanden, 0 Fehler; lage: 0 Befunde | 0 / 0 / 2 |

Hoch: 0 · Mittel: 5 · Niedrig: 17

## Befunde

### Hoch

Keine.

### Mittel

**M1 – Schaltungstitel bleiben in Französisch deutsch** (Abschnitt 3)
- Stelle: alle Bereiche, `schaltung.titel` der Beispiele (z. B. `js/bereiche/f5/index.js` Z. 91 `sch(titel, …)`); `js/ui/datei.js` Z. 63 `s.titel ||= nam(bsp.titel)` greift nie, weil der Titel schon gesetzt ist.
- Beobachtung: Alle 143 Beispiele bringen einen festen deutschen Titel mit. Mit `sprache=fr` steht im Feld „Titre du schéma“ z. B. „Wendeschützschaltung mit Schütz- und T…“, „Stern unsymmetrisch ohne N“ oder „PI-Regler mit PT1“. Derselbe Text wird Dateiname beim Speichern und Überschrift des Druckblatts.
- Nachstellen: `?beispiel=f8/wendeschuetz&sprache=fr` öffnen, Reiter „Propriétés“.

**M2 – Sollwertschieber f10 lässt übliche Sollwerte nicht zu** (Abschnitt 3)
- Stelle: `js/bereiche/f10/bauteile.js` Z. 80 (`regler: true, min: -1000, max: 1000`) mit `js/ui/seitenleiste.js` Z. 124 (`step = (hi − lo)/200`).
- Beobachtung: Der Schieber hat die Schrittweite 10. Der Standardwert w = 1 und alle Werte zwischen −10 und 10 außer 0 sind damit nicht einstellbar; schon eine kleine Bewegung springt auf 0 oder ±10. Die Kopplung selbst funktioniert: Bei w = 20 zeigt P1 im Kreis P-Regler/PT1 15,0 (Soll 0,75 · 20).
- Nachstellen: `?beispiel=f10/kreis-p-pt1`, W1 antippen, Schieber im Reiter „Eigenschaften“ bewegen.

**M3 – RS-Baustein „rücksetzdominant“ gibt bei S = R = 1 beide Ausgänge 0** (Abschnitt 2)
- Stelle: `f9.RS` in `js/bereiche/f9/bauteile.js`, Steckbrief `f9.rs`, Beispiel `f9/rs-baustein` (soll Q = 0, QN = 0).
- Beobachtung: Bei Vorrang von R erwartet man Q = 0 und Q̅ = 1. Der Baustein setzt beide auf 0 (wie ein NOR-Latch im verbotenen Zustand), nennt sich aber rücksetzdominant. Die Formelzeile des Steckbriefs beginnt mit der setzdominanten Form „Q_neu = S ∨ (R̅ ∧ Q)“ und ist dadurch missverständlich.
- Nachstellen: `node werkzeug/lauf.mjs f9` und Beispiel `rs-baustein` ansehen; Steckbrief „RS-Flipflop“ öffnen.

**M4 – Deutsche Reste in französischen Steckbriefen** (Abschnitt 2)
- Stelle: `js/bereiche/steckbriefe.fr.js`.
- Beobachtung (Auswahl): f5 leiterbruch, Formel „Stern ohne N, Bruch L1 … Dreieck, Bruch L1“; f8 Schliesser/Oeffner „zu = Antrieb angezogen“, „zu = NICHT Antrieb angezogen“; f8 Motorschutz „I_{einstell}“; f8 SternDreieck „I_{L,Stern}/I_{L,Dreieck}“; f9 „élément NICHT“, „élément ODER“, „RS-Flipflop“, „D-/JK-/T-Flipflop“, „D-Latch“, „n_{neu}“ (Zähler, Dekade); f2 maschen „ΣI_{zu} = ΣI_{ab}“; f10 „e_bleibend“, „y_ein/y_aus“.
- Nachstellen: `?sprache=fr`, Reiter „Fiche“ der genannten Bauteile.

**M5 – Sinnfehler in französischen Steckbriefen** (Abschnitt 2)
- Stelle: `js/bereiche/steckbriefe.fr.js`.
- Beobachtung: f4 resonanz nennt den Reihenschwingkreis „circuit bouchon“; ein circuit bouchon ist aber der Parallel-Sperrkreis. f6 trafoReal: „Transducteur idéal“ statt Transformateur; das Feld „fehler“ ist sinnverkehrt („Ne pas convertir …“). f10 pi und pid: „temps de réglage T_n“ statt „temps d’intégration“ (temps de réglage ist die Ausregelzeit).
- Nachstellen: wie M4.

### Niedrig

**N1 – soll-Werte teils genähert** (Abschnitt 1). Alle liegen in der Toleranz, die Simulation trifft die exakte Rechnung besser:
f6/real-last soll 23,12 V / 4,014 A / 104,9 W, exakt 23,04 / 4,000 / 104,23; f6/leerlauf soll 0,0529 A / 25,16 W, exakt 0,05275 / 25,06;
f6/kurzschluss soll 3,975 / 0,4348 / 7,94, exakt 3,963 / 0,4351 / 7,927; f8/stern-dreieck soll 13,86 A / 8 A mit 400 V gerechnet, das Netz hat
230 V · √3 = 398,4 V (exakt 13,80 / 7,967). Nachstellen: Rechnung in der Tabelle unten.

**N2 – Schwacher Test f10/zweipunkt-heizung** (Abschnitt 1). soll G1 = 60 und K1 = 0 mit `abs: 2,2`; die Simulation liefert 61,67. Die Toleranz deckt fast die ganze Schalthysterese ab.

**N3 – Phasenanschnitt etwas zu hoch** (Abschnitt 1). f7/thyristor_phasenanschnitt: U_m = 51,90 V, ideal (ohne Durchlassspannung) 51,77 V. Mit U_F müsste der Wert eher kleiner sein. Vermutlich zündet die Simulation einen Zeitschritt zu früh (0,25 %).

**N4 – Restwerte in den Messwerten** (Abschnitt 1/3). Bei offenem Kreis zeigt die Tabelle z. B. G1 „49,1 pA, 1,18 nW“, S0 „24,9 pA“; im Zeigerbild „I_X1 = 1,10 nA“. Fachlich null; ein Abschneiden unter einer Anzeigeschwelle wäre ruhiger. Nachstellen: `?beispiel=f8/selbsthaltung-aus`, Reiter „Messwerte“.

**N5 – Zwei Pfeilsysteme zwischen Kern und Oberfläche** (Abschnitt 1). `sim.wert()` liefert für Quellen p und q im Verbraucherpfeil (abgebend negativ), φ aber im Erzeugerpfeil (+180°, `js/core/simulation.js` Z. 150 f.). Die Oberfläche zeigt einheitlich das Erzeugerpfeilsystem und sagt das unter der Tabelle. Für Schüler stimmig; für Entwickler eine Falle (kommentiert).

**N6 – Unklare Stellen in deutschen Steckbriefen** (Abschnitt 2). f2.sterndreieck, Feld „fehler“: „oder durch R_Δ statt 3 geteilt“ ist unverständlich; Tastgrad heißt im Funktionsgenerator „g“, in f7.pwm „D“; f8.Selbsthaltung „Q1 = (S1 ODER Q1) UND S0“ ist mehrdeutig, weil S0 ein Öffner ist (gemeint: UND NICHT betätigt S0); f9.zaehlerVR nennt „V/R̅“, der Anschluss heißt „U“; f5.stern, Feld „fehler“: der Satz zu R-C ist missglückt.

**N7 – Sprachliche Kleinigkeiten in französischen Steckbriefen** (Abschnitt 2). „Noeud“ statt „Nœud“, „pôle moins“, MLI und PWM gemischt, Titel „bouton-poussoir“ klein, „ne peut plus être éteint“, „Sursaut de tension“, „(Unidirectionnel …)“, „dimmer“, „Porte ET“ neben „Fonction OU“, „boucle P“ für eine P-Strecke, „conduite commune“, „Comportement de guidage“, „Paliers“.

**N8 – Fehlende Glossarbegriffe vereinheitlichen** (Abschnitt 2). Zu N7: Der Glossar `docs/GLOSSAR.md` legt nicht alle wiederkehrenden Begriffe fest (Tastgrad, Strecke, Führungsverhalten), daher die uneinheitlichen Übersetzungen.

**N9 – Beispielabläufe werden in der Oberfläche nicht vorgespielt** (Abschnitt 3). 55 Beispiele haben ein `ablauf` (Taster, Takte, Schalter), das nur die Tests ausführen. Im Browser startet das Beispiel im Ausgangszustand. Ein Beispiel wie f9/zaehler-7seg zeigt also 0 statt 7, f4/kompensation 4,52 A statt 3,75 A. Die Texte fordern zum Bedienen auf, darum ist das vertretbar. Ein Knopf „Ablauf vorspielen“ würde die nachgerechneten Werte sichtbar machen.

**N10 – Zustandsbeschriftung unter der Zoomleiste** (Abschnitt 3). f8/wendeschuetz bei 1440 × 900: Die Beschriftung „arrêt“ unter M1 wird teils von der schwebenden Werkzeugleiste unten links verdeckt.

**N11 – Freigabe-Manifest nicht im Offline-Speicher** (Abschnitt 5). `werkzeug/sw-liste.mjs` nimmt nur `.js|css|svg|png|json|html` auf; `zugang/manifest.webmanifest` fehlt in `sw.js`. Die Freigabeseite braucht ohnehin Netz, daher ohne Folgen.

**N12 – Docstring des Testservers veraltet** (Abschnitt 5). `werkzeug/serve.py` nennt „python3 web/tools/serve.py“ und „http://127.0.0.1:8742/web/“; richtig ist `werkzeug/serve.py`, Seite unter `/`.

**N13 – docs/STATUS.md veraltet** (Abschnitt 5). Dort steht weiter „In Arbeit: Oberfläche, Bereiche F2–F10, Zugang“ und „Offen: … Französisch, Offline …“, obwohl 0.9.0 das enthält.

**N14 – Lokale Ursprünge im Betrieb zugelassen** (Abschnitt 4). `ORIGINS` enthält `http://127.0.0.1:*` und `http://localhost:*`. Eine fremde lokale Seite kann so die Gast-Schnittstellen aufrufen. Passkeys bleiben durch die RP-ID geschützt, und Zeichen bekommt nur, wer zugelassen ist. ZUGANG.md nennt das Entfernen als Wahlschritt. Für den Betrieb empfiehlt es sich.

**N15 – Neue Anfrage mit bekannter Gerätekennung gibt neuen Abholschlüssel** (Abschnitt 4). `anfrage` mit vorhandenem Gast für dieselbe Einladung und Gerätekennung stellt einen neuen Abholschlüssel aus. Wer Einladungscode und Gerätekennung (128 Bit Zufall, nur im localStorage) kennt, könnte das Zeichen eines zugelassenen Geräts abholen. Praktisch nur bei Zugriff auf das Gerät.

**N16 – Begrenzer nur je Instanz im Speicher** (Abschnitt 4). Zähler gehen beim Neustart des Durable Object verloren; fehlt `CF-Connecting-IP`, teilen sich alle Aufrufer den Schlüssel „lokal“. Für den Zweck ausreichend, im Betrieb hinter Cloudflare immer gesetzt.

**N17 – Lücken in der Testabdeckung** (Abschnitt 6). 18 der 130 Katalogbauteile kommen in keinem Beispiel vor: IQ, Text, f7.PNP, f7.PMOS, f8.Relaisspule, f8.Endschalter, f9.UND3, f9.UND4, f9.ODER3, f9.ODER4, f9.NAND3, f9.NAND4, f9.NOR3, f9.NOR4, f9.XNOR2, f9.RSLatch, f9.DLatch, f9.MUX4. Dünn sind f3 (8 Beispiele, 4 Steckbriefe) und f6 (8 Beispiele, 5 Steckbriefe). Zum Vergleich: f2 15, f4 15, f5 12, f7 21, f8 17, f9 24, f10 23 Beispiele.

## Nachweise je Abschnitt

1. **Zweitrechnung:** Netzliste aus der Zeichnung selbst ausgelesen (eigene Verbindungslogik, gegen `verbinde()` abgeglichen), mit Schulformeln gerechnet, dann mit der Simulation und `soll` verglichen. Die Pflichtliste ist vollständig abgedeckt. Logikfälle von Hand: Selbsthaltung aus/ein; Wendeschütz (Q2 tauscht L1 und L3, doppelte Verriegelung, Drehrichtung −1); Stern-Dreieck (U1-W2, V1-U2, W1-V2, Umschaltung bei 3,2 s, Strom 4,6 A gegen 13,80 A, Verhältnis 3,0); Motorschutz löst aus und P2 leuchtet; Zähler 7, rückwärts 13, vor/rück 4, Dekade 23; rs-nor Q = 1; Ampel nach 6 Takten grün; D-Teiler 3; JK 1; asynchron 11; Lauflicht, Addierer, Vergleicher, Taktgeber. Vorzeichen: φ = φu − φi, induktiv positiv, kapazitiv negativ; Quelle in der Oberfläche im Erzeugerpfeil (abgegebene Leistung positiv).
2. **Steckbriefe:** Hausregeln aus PLAN §7 eingehalten (Spannungspfeil, φ für Potentiale, kein V_A, nur R/X_L/X_C, Dezimalkomma, NICHT als Querstrich, kein „¬“). Ausnahme: siehe N6.
3. **Browser:** 143/143 laufen an (Startknopf gedrückt, kein Fehler, keine Meldung). FR/dunkel: f2 teiler-last, bruecke-verstimmt, sicherung; f3 c-laden, l-aus, schwingkreis; f4 rlc-reihe, kompensation, leistung; f5 stern-unsym-ohne-n, leiterbruch-dreieck, motor-stern; f6 real-last, leerlauf, klingeltrafo; f7 zdiode_stabilisierung, b2_glaettung, opv_invertierend; f8 selbsthaltung-aus, wendeschuetz, stern-dreieck; f9 rs-nor, dekade-00-99, ampel; f10 sprung-pt2-schwingend, kreis-pi-pt1, drehzahl-motor. Bis auf M1 keine deutschen Reste auf der Oberfläche. Bedienung: f8 S1 drücken → Q1 zieht an und hält, P1 2,00 W; S0 → aus. f9 zaehler-7seg: drei Takte mit der Maus → Zähler 3, R setzt zurück. f10 siehe M2.
4. **Zugang:** Eigene Proben gegen Router und Logik: Verwaltung ohne oder mit erfundenem Token 401; fremder Ursprung 403, kein CORS-Kopf; `http://127.0.0.1:80.evil.com` 403; ohne Ursprung 403; Einrichtung mit falschem Code 403, nach erstem Passkey `einrichtung_gesperrt`; Zeichen mit verlängertem Inhalt oder ohne Signatur ungültig; abgelaufenes Zeichen ungültig; 31. Passkey-Aufruf je Minute 429; Körper über 16 KB 413. WebAuthn prüft Typ, Challenge, Ursprung, crossOrigin, RP-ID-Hash, UP und UV, Signatur (ES256/RS256) und Zähler. Namen werden im Client nur über `textContent` gesetzt; einziges `innerHTML` ist das selbst erzeugte QR-SVG. Geheimnisse: nur Platzhalter in `server/.dev.vars.example`, `.dev.vars` ist ausgeschlossen und nie festgeschrieben.
5. **Offline:** `sw.js` (Version `0.9.0-1c21906627`) entspricht genau dem Dateibaum. Alle 74 verschiedenen Dateien, die der Browser beim Lauf der 143 Beispiele anfragte, stehen in der Liste. Die Prüfsumme stimmt mit einem Neulauf überein, also ist `sw.js` aktuell. Er wird nur unter https registriert. `index.html` und `manifest.webmanifest` nutzen nur relative Pfade.
6. **Testlage:** `werkzeug/pruefen.sh`: 206 bestanden, 0 Fehler. `node werkzeug/lage.mjs`: 0 Befunde. `node --test tests/zugang*.test.mjs`: 27 bestanden.

## Zweitrechnung

Eigene Rechnung mit Schulformeln aus der Schaltung, ohne die Werte der Simulation. Größen nach Bauteil und Messgröße (u, i in V, A; Um Mittelwert; y Signal). Die Abweichung ist auf die eigene Rechnung bezogen.

| Beispiel | Größe | eigene Rechnung | Simulation | soll | Abweichung eigen ↔ Sim. |
| --- | --- | ---: | ---: | ---: | ---: |
| f2/gemischt-a | R1 u | 10,909 | 10,909 | 10,909 | < 0,01 % |
| f2/gemischt-a | R3 i | 0,043636 | 0,043636 | 0,043636 | < 0,01 % |
| f2/teiler-last | P1 u | 2,2834 | 2,283 | 2,2834 | 0,02 % |
| f2/teiler-last | R1 i | 9,717e−4 | 9,717e−4 | 9,717e−4 | < 0,01 % |
| f2/teiler-leer | P1 u | 3,8367 | 3,8355 | 3,8367 | 0,03 % |
| f2/bruecke-verstimmt | P1 u | 3,2 | 3,1996 | 3,2 | 0,01 % |
| f2/bruecke-verstimmt | R3 i | 0,0048 | 0,0047999 | 0,0048 | < 0,01 % |
| f2/bruecke-abgeglichen | P1 u | 0 | 2,666e−9 | 0 | abs. 2,666e−9 |
| f2/zwei-maschen | R1 i | 0,38182 | 0,38182 | 0,38182 | < 0,01 % |
| f2/zwei-maschen | R2 i | 0,10909 | 0,10909 | 0,10909 | < 0,01 % |
| f2/zwei-maschen | R3 u | 8,1818 | 8,1818 | 8,1818 | < 0,01 % |
| f2/stern-dreieck | P1 i | 0,68571 | 0,68571 | 0,68571 | < 0,01 % |
| f2/stern-dreieck | P2 i | 0,68571 | 0,68571 | 0,68571 | < 0,01 % |
| f2/innenwiderstand | R1 p | 18 | 18 | 18 | < 0,01 % |
| f3/c-laden | C1 u | 7,5854 | 7,5853 | 7,5854 | < 0,01 % |
| f3/c-entladen | C1 u | 4,4146 | 4,4147 | 4,4146 | < 0,01 % |
| f3/l-ein | L1 i | 0,075854 | 0,075852 | 0,075854 | < 0,01 % |
| f3/l-aus | L1 i | 0,044146 | 0,044003 | 0,044146 | 0,32 % |
| f3/l-aus | R2 u | −20,748 | −20,681 | −20,748 | 0,32 % |
| f3/tau-vergleich | C1 u | 11,891 | 11,891 | 11,891 | < 0,01 % |
| f3/tau-vergleich | C2 u | 7,5854 | 7,5854 | 7,5854 | < 0,01 % |
| f3/schwingkreis | C1 u | 16,047 | 16,046 | 16,047 | < 0,01 % |
| f4/rl-reihe | P1 i | 1,6738 | 1,6738 | 1,6738 | < 0,01 % |
| f4/rl-reihe | L1 u | 157,75 | 157,75 | 157,75 | < 0,01 % |
| f4/rl-reihe | G1 q | −264,04 | −264,04 | −264,04 | < 0,01 % |
| f4/rl-reihe | G1 phi | 43,304 | 43,304 | null | < 0,01 % |
| f4/rc-reihe | P1 i | 0,59441 | 0,59441 | 0,59441 | < 0,01 % |
| f4/rc-reihe | C1 u | 189,21 | 189,21 | 189,21 | < 0,01 % |
| f4/rc-reihe | G1 phi | −55,35 | −55,35 | null | < 0,01 % |
| f4/rlc-reihe | P1 i | 2,2825 | 2,2825 | 2,2825 | < 0,01 % |
| f4/rlc-reihe | L1 u | 358,54 | 358,54 | 358,54 | < 0,01 % |
| f4/rlc-reihe | C1 u | 330,25 | 330,25 | 330,25 | < 0,01 % |
| f4/rlc-reihe | G1 phi | 7,0648 | 7,0648 | null | < 0,01 % |
| f4/rlc-parallel | P1 i | 2,4166 | 2,4166 | 2,4166 | < 0,01 % |
| f4/rlc-parallel | G1 q | −170,58 | −170,58 | −170,58 | < 0,01 % |
| f4/rlc-parallel | G1 phi | 17,872 | 17,872 | null | < 0,01 % |
| f4/gemischt-a | P1 i | 0,70587 | 0,70587 | 0,70587 | < 0,01 % |
| f4/gemischt-a | L1 i | 1,3936 | 1,3936 | 1,3936 | < 0,01 % |
| f4/gemischt-b | P1 i | 3,3068 | 3,3068 | 3,3069 | < 0,01 % |
| f4/resonanz | L1 u | 31,623 | 31,623 | 31,623 | < 0,01 % |
| f4/kompensation | P1 i | 3,7544 | 3,7544 | 3,7544 | < 0,01 % |
| f4/kompensation | G1 q | −276,8 | −276,8 | −276,8 | < 0,01 % |
| f4/kompensation | G1 phi | 18,696 | 18,696 | null | < 0,01 % |
| f4/leistung | R1 p | 324,92 | 324,92 | 324,92 | < 0,01 % |
| f4/leistung | L1 q | 425,32 | 425,32 | 425,32 | < 0,01 % |
| f4/leistung | G1 s | 535,23 | 535,24 | 535,23 | < 0,01 % |
| f4/reale-spule | L1 phi | 72,343 | 72,343 | 72,343 | < 0,01 % |
| f4/reale-spule | P1 i | 1,3952 | 1,3953 | 1,3952 | < 0,01 % |
| f5/stern-ohmsch | P1 u | 398,37 | 398,37 | 398,37 | < 0,01 % |
| f5/dreieck-ohmsch | P1 i | 6,9 | 6,9 | 6,9 | < 0,01 % |
| f5/stern-rl | E1 phi | 53,13 | 53,13 | 53,13 | < 0,01 % |
| f5/stern-unsym-n | P1 i | 3,0426 | 3,0426 | 3,043 | < 0,01 % |
| f5/stern-unsym-ohne-n | P1 u | 86,932 | 86,932 | 86,93 | < 0,01 % |
| f5/stern-unsym-ohne-n | R1 u | 260,8 | 260,8 | 260,8 | < 0,01 % |
| f5/stern-unsym-ohne-n | R2 i | 3,0114 | 3,0114 | 3,011 | < 0,01 % |
| f5/stern-unsym-ohne-n | R3 i | 1,5057 | 1,5057 | 1,506 | < 0,01 % |
| f5/dreieck-unsym | P1 i | 5,27 | 5,27 | 5,27 | < 0,01 % |
| f5/dreieck-unsym | P2 i | 10,54 | 10,54 | 10,54 | < 0,01 % |
| f5/dreieck-unsym | P3 i | 9,1278 | 9,1278 | 9,128 | < 0,01 % |
| f5/leiterbruch-stern-ohne-n | P1 u | 115 | 115 | 115 | < 0,01 % |
| f5/leiterbruch-stern-ohne-n | E1.r2 i | 1,9919 | 1,9919 | 1,992 | < 0,01 % |
| f5/leiterbruch-dreieck | P2 i | 5,9756 | 5,9756 | 5,976 | < 0,01 % |
| f5/motor-dreieck | P1 i | 8,2496 | 8,2494 | 8,25 | < 0,01 % |
| f5/motor-stern | P1 i | 2,7499 | 2,7499 | 2,75 | < 0,01 % |
| f6/ideal-ohmsch | R1 u | 24 | 24 | 24 | < 0,01 % |
| f6/leerlauf | P1 i | 0,052747 | 0,052747 | 0,0529 | < 0,01 % |
| f6/leerlauf | P2 u | 25,062 | 25,062 | 25,16 | < 0,01 % |
| f6/kurzschluss | P1 i | 0,43507 | 0,43506 | 0,4348 | < 0,01 % |
| f6/kurzschluss | P2 i | 3,9628 | 3,9628 | 3,975 | < 0,01 % |
| f6/kurzschluss | T1 p | 7,9274 | 7,9274 | 7,94 | < 0,01 % |
| f6/real-last | R1 u | 23,039 | 23,039 | 23,12 | < 0,01 % |
| f6/real-last | P2 i | 3,9999 | 3,9999 | 4,014 | < 0,01 % |
| f6/real-last | T1 p | 104,23 | 104,23 | 104,9 | < 0,01 % |
| f6/real-last | P1 i | 0,45753 | 0,45753 | null | < 0,01 % |
| f6/lautsprecher | R1 p | 0,125 | 0,125 | 0,125 | < 0,01 % |
| f7/m1_ohmsch | R1 Um | 5,4019 | 5,4012 | 5,402 | 0,01 % |
| f7/m1_ohmsch | R1 U | 8,4853 | 8,4844 | 8,485 | 0,01 % |
| f7/m2_mittelpunkt | R1 Um | 10,804 | 10,802 | 10,804 | 0,01 % |
| f7/b2_bruecke | R1 Um | 10,804 | 10,801 | 10,804 | 0,02 % |
| f7/b6_drehstrom | R1 Um | 537,99 | 537,88 | 538 | 0,02 % |
| f7/b2_glaettung | R1 Um | 15,217 | 15,257 | 15,22 | 0,27 % |
| f7/zdiode_stabilisierung | R2 i | 0,015479 | 0,015479 | 0,015455 | < 0,01 % |
| f7/zdiode_stabilisierung | D1 i | −0,015849 | −0,015849 | −0,015909 | < 0,01 % |
| f7/transistor_schalter | P1 i | 0,24583 | 0,24578 | 0,24583 | 0,02 % |
| f7/transistor_schalter | T1 iB | 0,0076786 | 0,0076649 | 0,007679 | 0,18 % |
| f7/emitterschaltung | T1 iB | 1,368e−5 | 1,368e−5 | 1,368e−5 | < 0,01 % |
| f7/emitterschaltung | T1 i | 0,0027362 | 0,0027362 | 0,002736 | < 0,01 % |
| f7/emitterschaltung | T1 u | 4,6879 | 4,6879 | 4,688 | < 0,01 % |
| f7/mosfet_pwm | R1 Im | 0,671 | 0,66963 | 0,671 | 0,20 % |
| f7/mosfet_pwm | D1 Im | 0,4697 | 0,46904 | 0,47 | 0,14 % |
| f7/tiefsetzsteller | R1 Um | 11,85 | 11,815 | 11,85 | 0,30 % |
| f7/thyristor_phasenanschnitt | R1 Um | 51,768 | 51,898 | 51,75 | 0,25 % |
| f7/thyristor_phasenanschnitt | R1 U | 115 | 115,06 | 115 | 0,06 % |
| f7/opv_invertierend | N1 U | 3,3234 | 3,3191 | 3,323 | 0,13 % |
| f7/opv_nichtinvertierend | N1 u | 6,4 | 6,3998 | 6,4 | < 0,01 % |
| f7/opv_komparator | N1 Um | −3,9297 | −3,975 | −3,93 | 1,15 % |
| f7/led_vorwiderstand | D3 i | 0,019091 | 0,019091 | 0,019091 | < 0,01 % |
| f8/stern-dreieck-stern | F2 i | 4,5999 | 4,5997 | 4,6 | < 0,01 % |
| f8/stern-dreieck | F2 i | 13,8 | 13,798 | 13,86 | 0,01 % |
| f8/stern-dreieck | M1 i | 7,9672 | 7,9663 | 8 | 0,01 % |
| f8/wendeschuetz | M1 i | 4,5999 | 4,5997 | 4,6 | < 0,01 % |
| f10/sprung-pt1 | G2 y | 1,2642 | 1,2628 | 1,2642 | 0,12 % |
| f10/sprung-d | G2 y | 0,73576 | 0,73723 | 0,7358 | 0,20 % |
| f10/sprung-pt2-aperiodisch | G2 y | 0,77893 | 0,7785 | 0,7789 | 0,06 % |
| f10/sprung-pt2-schwingend | G2 y | 1,5266 | 1,5266 | 1,5266 | < 0,01 % |
| f10/sprung-totzeit | G4 y | 1,5 | 1,499 | 1,5 | 0,07 % |
| f10/sprung-it1 | G2 y | 1,5092 | 1,5082 | 1,5092 | 0,07 % |
| f10/regler-pi | K1 y | 6 | 5,998 | 6 | 0,03 % |
| f10/regler-pi | K2 y | 4 | 3,996 | 4 | 0,10 % |
| f10/regler-pd | K1 y | 1,6767 | 1,6835 | 1,6767 | 0,41 % |
| f10/regler-pd | K2 y | 0,63233 | 0,63281 | 0,6323 | 0,08 % |
| f10/regler-pid | K1 y | 2 | 1,999 | 2 | 0,05 % |
| f10/regler-pid | K2 y | 1,7 | 1,7025 | 1,7 | 0,15 % |
| f10/reihe-pt1 | G3 y | 2,3368 | 2,3349 | 2,3368 | 0,08 % |
| f10/offen-geschlossen | G2 y | 3,8009 | 3,8007 | 3,8009 | < 0,01 % |
| f10/offen-geschlossen | G4 y | 0,8 | 0,8 | 0,8 | < 0,01 % |
| f10/kreis-p-pt1 | G1 y | 0,75 | 0,75 | 0,75 | < 0,01 % |
| f10/kreis-p-pt1 | K1 y | 0,25 | 0,25 | 0,25 | < 0,01 % |
| f10/kreis-pi-pt1 | G1 y | 0,98168 | 0,98185 | 0,9817 | 0,02 % |
| f10/fuellstand | G1 y | 0,95 | 0,95 | 0,95 | < 0,01 % |
| f10/rechteck-pt1 | G2 y | 0,99326 | 0,99323 | 0,9933 | < 0,01 % |
| f10/summierstelle | K1 y | 4 | 4 | 4 | < 0,01 % |

Logik- und Zustandsfälle (von Hand nachvollzogen, alle übereinstimmend):

| Beispiel | Größe | eigene Überlegung | Simulation |
| --- | --- | --- | --- |
| f8/selbsthaltung-aus | Q1 nach S1, S0, beide | aus (S0 hat Vorrang) | 0 |
| f8/selbsthaltung-ein | Q1 bei S0 und S1 gedrückt | ein, P1 = 2 W | 1, 2 W |
| f8/wendeschuetz | Drehrichtung | Q2 tauscht L1/L3 → −1 | −1 |
| f8/stern-dreieck | Leiterstrom Stern / Dreieck | 4,6 A / 13,80 A, Verhältnis 3 | 4,6 / 13,80 |
| f8/motorschutz | P2 | Auslösung → leuchtet | an |
| f9/zaehler-7seg | Stand nach 7 Takten | 7 | 7 |
| f9/zaehler-rueckwaerts | Stand nach 3 Takten | 13 (D) | 13 |
| f9/zaehler-vorrueck | Stand | 4 | 4 |
| f9/dekade-00-99 | Stand | 23 | 23 |
| f9/rs-nor | Q | 1 | 1 |
| f9/ampel | nach 6 Takten | grün | grün |
| f9/zaehler-asynchron | Stand | 11 | 11 |
