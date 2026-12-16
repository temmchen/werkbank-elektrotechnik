# Werkbank Elektrotechnik

**Schaltungen aufbauen, simulieren, messen und erklären** – im Browser, für Beamer, interaktives Display, Mac, iPad
und iPhone. Von Gleichstrom bis Regelungstechnik, auf dem Niveau des Unterrichts (DP1 bis Première). Deutsch und Français.

Bauteile aus der Leiste ziehen, verdrahten, Start drücken. Oszilloskop und Zeigerdiagramm stehen nebeneinander,
Taster und Schalter bedient man mit Maus oder Finger, und zu jedem Bauteil gibt es einen kurzen Steckbrief.

## Inhalt

| Bereich | Inhalt |
| --- | --- |
| Gleichstrom | Reihen-, Parallel- und gemischte Schaltungen, Spannungsteiler, Brücke, Quelle mit Innenwiderstand, Stern-Dreieck-Umwandlung |
| Schaltvorgänge | Kondensator und Spule ein- und ausschalten, Zeitkonstante τ, Schwingkreis |
| Wechselstrom | R, L, C, RL, RC, RLC in Reihe und parallel, gemischte Schaltungen, reale Spule, Resonanz, Kompensation; P, Q, S, φ |
| Drehstrom | Stern und Dreieck, symmetrisch und unsymmetrisch, mit und ohne Neutralleiter, Leiterbruch, Motor |
| Transformator | ideal und real, Leerlauf- und Kurzschlussversuch, Widerstandstransformation |
| Elektronik | Diode, Z-Diode, LED, Gleichrichter M1, M2, B2, B6 als Block, Glättung, Transistor, MOSFET, IGBT, Thyristor, Operationsverstärker |
| Schütztechnik | Haupt- und Steuerstromkreis, Selbsthaltung, Verriegelung, Wendeschütz, Stern-Dreieck-Anlauf, Zeitrelais, Stromstoßschalter, Motorschutz; Taktplan |
| Digitaltechnik | UND, ODER, NICHT, NAND, NOR, XOR, Flipflops, Vor- und Rückwärtszähler, Schieberegister, 7-Segment-Anzeige; Zeitablaufdiagramm |
| Regelungstechnik | P, I, D, PT1, PT2, Totzeit, Regler P, PI, PD, PID, Zweipunktregler; Sprungantwort und Regelkreis |

Die Bibliothek enthält über 570 fertige Schaltungen mit von Hand nachgerechneten Werten, nach Thema und Stufe geordnet und durchsuchbar. Bode-Diagramm und Ortskurve für Schaltungen und Regelkreise. Export als PNG, SVG oder PDF in A4 und A3, hoch und quer.

## Bedienung in Kürze

- Bauteil aus der Leiste auf die Fläche ziehen oder antippen und platzieren; `R` dreht, `M` spiegelt.
- Draht: von einem Anschluss zum nächsten ziehen (`W`).
- `Enter` startet und hält an. Im Lauf Taster und Schalter anklicken, Schieber verstellen.
- Rechts: Eigenschaften, Messwerte, Steckbrief, Beispiele. Unten: Oszilloskop, Zeigerdiagramm, Taktplan, Sprungantwort.
- Datei speichern und öffnen (`.wbe`), Export als PNG, SVG oder Druckblatt A4. Hilfe: `?`.

## Technik

Reine Web-App ohne Build-Schritt, ohne fremde Pakete und ohne Verbindungen zu fremden Diensten; läuft nach dem
ersten Laden auch offline. Lokal starten: `python3 werkzeug/serve.py 8765`, dann `http://127.0.0.1:8765/`.
Tests: `werkzeug/pruefen.sh`. Aufbau und Schnittstellen: `docs/PLAN.md`.

Die gehostete Seite ist nur mit einem Zugang nutzbar: Einladung per QR-Code, Anmeldename und Passwort oder
freigegebener Antrag (`docs/ZUGANG.md`, `docs/LIZENZEN.md`). Der Quelltext ist einsehbar, aber nicht frei
(siehe Lizenz).

## Grenzen

Lehrmodelle, keine Bauteil-Datenblätter: Dioden und Transistoren mit Knickkennlinie, MOSFET und IGBT als Schalter.
Für die Auslegung echter Anlagen ist das Werkzeug nicht gedacht.

## Lizenz

© 2026 Tom Bleyer – alle Rechte vorbehalten. Nutzung nur mit einem von Tom Bleyer erteilten Zugang; keine
Vervielfältigung, Veränderung, Weitergabe oder eigenes Hosting ohne schriftliche Erlaubnis. Wortlaut (DE/FR):
[LICENSE](LICENSE). Früher unter MIT veröffentlichte Stände bleiben unter MIT.
