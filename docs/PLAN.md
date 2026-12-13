# Werkbank Elektrotechnik – Plan und Schnittstellen

Web-App ohne Build-Schritt (ES-Module), ohne fremde Pakete und CDNs. Sprachen DE und FR. Niveau DP1 bis 1GIGF.
Bezeichner und Kommentare deutsch. Im ganzen Repo steht nie der Name eines Hilfswerkzeugs oder Assistenten.

## 1 Aufbau

```
index.html · css/ · sw.js · manifest.webmanifest
js/core/        Rechenlogik ohne DOM (fertig, nur vom Kern-Verantwortlichen zu ändern)
js/ui/          Oberfläche
js/bereiche/    basis/ (Grundbauteile) · f2 … f10 (je Bereich ein Ordner, index.js exportiert das Bereichsobjekt)
js/zugang/      Anmeldung im Browser         server/   Worker für den Zugang
tests/          node --test                   werkzeug/ pruefen.sh, lauf.mjs
```

Prüfen: `werkzeug/pruefen.sh [Muster]` (nur Fehlerzeilen + Summe). Beispiel ohne Oberfläche rechnen:
`node werkzeug/lauf.mjs f4 [beispiel-id] [--t 0.04]`.

## 2 Grundelemente des Rechenkerns (`js/core/netz.js`)

Netzliste `{ n, el:[…] }`, Knoten 0 = Bezug. Strom `i` zählt von `a` nach `b` durch das Element (Verbraucherpfeil);
bei Quellen ist `a` der Pluspol, eine abgebende Quelle hat also negatives `i` und `p`.

| art | Felder | Bemerkung |
| --- | --- | --- |
| `R` | a, b, R | |
| `C` | a, b, C, u0 | Gleichstrom: offen |
| `L` | a, b, L, i0 | Gleichstrom: Kurzschluss |
| `LK` | w:[{a,b},…], L:[[…]] | gekoppelte Spulen, Induktivitätsmatrix (H); Ergebnis `.w[k] = {u,i}` |
| `TR` | p1, p2, s1, s2, ue | idealer Übertrager, ü = N1/N2 (überträgt rechnerisch auch Gleichgrößen); Ergebnis `.w[0]`, `.w[1]` |
| `U` | a, b, U, form, f, phi, offset, tast, t0, t1 | form `dc` · `sin` (U = Effektivwert, phi in Grad) · `rechteck` (±U) · `dreieck` · `pwm` (0…U) · `puls` (U ab t0 bis t1) |
| `I` | a, b, I, form, … | Strom fließt in der Quelle von a nach b |
| `S` | a, b, zu | Schalter (1 mΩ / offen) |
| `AM` | a, b | Strommesser (0 V) |
| `E` | a, b, cp, cn, v | spannungsgesteuerte Spannungsquelle |
| `G` | a, b, cp, cn, g | spannungsgesteuerte Stromquelle |
| `D` | a, k, UF, rF, UZ, rZ | Diode (Knickkennlinie); mit UZ Z-Diode. Zustand `aus`/`durch`/`z` |
| `T` | b, c, e, B, UBE, rB, UCEsat, rS, pnp | Transistor. Zustand `aus`/`aktiv`/`satt`; Ergebnis `iB`, `iC`, `uBE`, u = U_CE |
| `M` | g, d, s, Uth, Ron, p | MOSFET als Schalter (p: P-Kanal). Zustand `aus`/`ein` |
| `IG` | g, c, e, Uth, UCEsat, r | IGBT. Zustand `aus`/`ein` |
| `TH` | a, k, g, UF, rF, IGT, IH, RG | Thyristor (zündet über Gatestrom, löscht unter Haltestrom); nur im Zeitverlauf sinnvoll |
| `OP` | p, n, o, Umax, Umin, V0 | Operationsverstärker mit Begrenzung. Zustand `lin`/`hoch`/`tief` |

Betriebsarten: `dc(netz)` · `ac(netz, f)` (nur lineare Netze, Effektivwert-Zeiger) · `new Zeitlauf(netz, {dt})`.
Ergebnis `erg.v[knoten]`, `erg.el[id] = {u, i, p, zust?}`; komplex: `{u:{re,im}, i:{re,im}, s:{re,im}}` (S = U·I*).

## 3 Bauteil-Definition (Eintrag in `bauteile` eines Bereichs)

```js
{ typ: 'f5.Motor',                 // eindeutig; außer in basis/ immer mit Bereichs-Präfix 'fN.'
  kb: 'M',                         // Kennbuchstabe für den Namen (EN 81346): R1, Q1, S1, K1, F1, P1, M1, G1, T1, V1 …
  name: { de, fr }, gruppe: '<gruppen-id>', steckbrief: '<schlüssel>',
  pins: [{ id:'a', x:-40, y:0 }, …],   // Bauteilkoordinaten, Vielfache von 20; y nach unten
  box: [x1, y1, x2, y2],               // Umriss für Auswahl und Treffer
  param: [{ id, name:{de,fr}, einheit, std, min?, max?, art?: 'zahl'|'wahl'|'bool'|'text', wahl?: [{w, name}], lauf?: true, regler?: true }],
  zeichne(b, lauf) → 'SVG-Text',       // lauf = null (Entwurf) oder { w: sim.wert(b.id), sim }; Zustand in b.z
  // genau eine Domäne:
  netz(b, k) → [Grundelemente],        // analog; k('pin') → Knoten, k.intern() → innerer Knoten
  digital: { ein:[pins], aus:[pins], init?(b) → z, schritt(e, z, b, t) → { pin: 0|1 } },
  signal:  { ein:[pins], aus:[pins], direkt: true|false, init?(p) → z, y(e, z, p, t, dt) → [Werte], nach?(e, z, p, dt, t) },
  // wahlweise:
  bedien: 'taster' | 'schalter' | 'reset',   // Klick im Lauf; setzt b.z.betaetigt (gleichnamige Bauteile schalten gemeinsam)
  schalt: { art: 'spule' | 'zeit' | 'stromstoss' | 'schutz' | 'kontakt', … },   // siehe 4
  takt(b, w, sim) → Zahl,              // Spur im Taktplan / Zeitablaufdiagramm (0/1 oder Stufe)
  anzeige(b, sim, sprache) → 'Text',   // Messgerät: Anzeige neben dem Zeichen
  klemmen: { a, b, i },                // u zwischen zwei Anschlüssen, i aus Grundelement 'bid.<i>' (zusammengesetzte Bauteile)
  quelle: true, masse: true, ohneName: true, deko: true, messgeraet: true, offenErlaubt: ['pin', …] }
```

- Laufzeit-Bauteil: `{ id, typ, x, y, dreh: 0|90|180|270, spiegel, name, p: {param}, z: {zustand} }`.
- `netz`: Das erste Grundelement ohne `id` ist das Hauptelement (Werte unter der Bauteil-id), weitere mit `id:'x'`
  heißen `bid.x`. **Innere Knoten immer in gleicher Zahl anfordern**, unabhängig vom Zustand.
- `zeichne`: nur Bausteine aus `js/core/symbol.js` oder eigener SVG-Text mit `currentColor`; keine festen Farben.
  Klassen: `fl` gefüllt, `tx` Text, `aktiv` (stromführend/angezogen), `leucht` mit `style="--hell:0…1"`.
  Schaltzeichen nach EN 60617. Namen und Werte schreibt die Oberfläche selbst neben das Zeichen.
- Zweipole waagrecht: Anschlüsse (−40,0) und (40,0). Quellen und Schützteile senkrecht (oben = Plus / Zulauf).
- `signal.direkt:false` heißt: Ausgang hängt nur vom Zustand ab (I, PT1, PT2, Totzeit) – `y` bekommt dann `e = null`.

### Grundbauteile (`js/bereiche/basis`, fertig, von allen Bereichen zu benutzen)

`Masse` · `UQ` (U, Ri) · `UW` (U eff, f, phi, Ri) · `FG` (form, Us, f, offset, tast) · `IQ` (I) · `R` (R) · `C` (C, u0) ·
`L` (L) · `Poti` (R, x; Anschlüsse a, b, s) · `Lampe` (Un, Pn) · `Schalter` · `TasterS` · `TasterO` ·
`Wechsler` (a, b, c) · `VM` · `AM` · `WM` (a, b, u1, u2) · `Tastkopf` · `Text`.
Anschlusslage: waagrechte Zweipole a(−40,0) b(40,0); Quellen a(0,−40) oben/Plus, b(0,40); `Masse` a(0,−20).

## 4 Schaltwerk (`js/core/schalt.js`)

Geber und Kontakte gehören über den **gleichen Namen** zusammen (Spule `K1` ↔ Kontakte `K1`).
- `schalt:{art:'spule', uAn:0.75, uAb:0.4, tAn:0.01, tAb:0.01}` – zieht an, wenn die Spannung am Hauptelement über
  `uAn · p.Un` liegt; `b.z.an`, `b.z.erregt`. Parameter `Un`, bei Wechselspannungsspulen `ac: true`.
- `schalt:{art:'zeit', typ:'an'|'ab'}` – Zeitrelais, Zeit `p.T` · `schalt:{art:'stromstoss'}` – wechselt bei jedem Impuls.
- `schalt:{art:'schutz', faktor:1.2}` – löst aus, wenn |i| des Hauptelements länger als `p.T` über `faktor · p.In`
  liegt; `b.z.an = true` heißt ausgelöst; Rückstellen über ein Bauteil mit `bedien:'reset'` gleichen Namens.
- `schalt:{art:'kontakt'}` – das Schaltwerk setzt `b.z.betaetigt`; `netz` liest es (Schließer: `zu: !!b.z.betaetigt`).

## 5 Bereichsobjekt und Beispiele

```js
export default { id:'f5', name:{de,fr}, gruppen:[{id, name:{de,fr}}], bauteile:[…], beispiele:[…], steckbriefe:{…} };
```

Beispiel: `{ id, titel:{de,fr}, text:{de,fr} (2–4 Sätze: was man sieht, was man ausprobieren soll), frage?:{de,fr}
(„Was passiert, wenn …?“), schaltung:{format:'wbe',version:1,titel,bauteile:[…],draehte:[{id,punkte:[[x,y],…]}]},
sim?:{modus,dt,fenster,start}, oszi?:[{name, groesse:'u'|'i'|'p'}], zeiger?:[{name, groesse:'u'|'i'}],
ablauf?:[{t, name, aktion:'druck'|'los'|'klick'}], dauer?, soll:[{name, groesse, wert, tol?, abs?, el?}] }`.

- Koordinaten im Raster 20. Drähte rechtwinklig. Verbunden ist, was an einem Drahtpunkt oder Anschluss liegt
  (Drahtpunkte verbinden auch mitten auf einem anderen Draht; reine Kreuzungen ohne Punkt verbinden nicht).
- Bauteile übersichtlich legen wie im Schulbuch: Quelle links, Stromfluss von oben nach unten bzw. links nach rechts,
  mindestens 40 Abstand zwischen Zeichen, Steuerstromkreis als Strompfade nebeneinander.
- **`soll` ist Pflicht** (mindestens zwei Werte je Beispiel) und wird **von Hand mit der Formel** berechnet, nicht aus
  der Simulation abgeschrieben; die Rechnung steht als Kommentar über dem Beispiel. Größen siehe `tests/beispiele.test.mjs`.
- Steckbrief: `schlüssel: { de: { titel, was, formel, verhalten, einsatz, fehler } }` – jedes Feld höchstens zwei Sätze,
  Formeln als Text (`X_L = 2·π·f·L`, Index mit `_`, Gruppe `_{…}`). Französisch wird später gemeinsam ergänzt.

## 6 Ablaufsteuerung (`js/core/simulation.js`) – Schnittstelle für die Oberfläche

```js
const sim = new Simulation(schaltung, katalog, { modus:'auto' });   // 'gleich' | 'wechsel' | 'zeit'
sim.modus, sim.f, sim.t, sim.dt, sim.fenster, sim.meldungen          // Meldungen: [{art:'singulaer'|'kurzschluss'|'offen'|…}]
sim.weiter(dT)                      // simulierte Zeit vorrücken
sim.wert(id)                        // gleich/zeit: {u,i,p,…}; wechsel: {u,i,p,q,s,phi,zeiger:{u,i}}; digital: {pegel,ein,z}; signal: {y,e}
sim.zeiger(id)                      // {u:{re,im}, i:{re,im}, s} oder null
sim.kennwerte(id)                   // {U, I, P, Um, Im}: Effektiv- und Mittelwerte über eine Periode
sim.verlauf(id, 'u'|'i'|'p', n)     // {t:[], y:[]} über das Fenster; sim.regel.verlauf(id, k, t0) für Signalblöcke
sim.potential('bid.pin')            // Potential φ eines Anschlusses
sim.bedienen(id, 'druck'|'los'|'klick') · sim.setzeParameter(id, pid, wert)
sim.schreiber.spuren()              // [{id, name, punkte:[[t, wert], …]}] für Taktplan und Zeitablaufdiagramm
```

Änderungen am Aufbau (Bauteil, Draht) → neue `Simulation`. `b.z` gehört zur Laufzeit und wird nicht gespeichert.

## 7 Fachliche Hausregeln

Spannungspfeil von + nach − am Verbraucher · Potentiale φ, Spannungen U (nie V_A) · in Zeiger- und
Widerstandsdiagrammen nur R, X_L, X_C · Schaltzeichen EN 60617, Kennzeichen EN 81346 · NICHT in der Digitaltechnik als
Querstrich, nie „¬“ · Dezimalkomma in DE/FR · Formelzeichen: U, I, R, P, Q, S, Z, X_L, X_C, φ, f, ω, τ, ü.

## 8 Zugang

`shared/zugang.json` `{ "server": "", "aktiv": false }` – ohne Server-Adresse ist die Anmeldung aus (Entwicklung).
`js/zugang/tor.js` exportiert `async pruefeZugang()`; `js/ui/app.js` wartet darauf, bevor die Werkbank startet.
Ablauf und Datenhaltung: `docs/ZUGANG.md`.

## 9 Entscheidungen

- 13.12.2026: Vorgaben des Auftrags gelten ohne weitere Rückfrage (öffentlich mit Anmeldung, Worker für den Zugang,
  Freigabe über eine Passkey-Seite am iPhone, DE + FR). Veröffentlichen und Geheimnisse bleiben Toms Schritt.
- Schütz- und Gleichstromschaltungen ohne Speicher rechnen stationär mit Ereignissen (schnell, stabiler Taktplan);
  sobald Speicher mit Gleichquellen, Halbleiter oder nichtsinusförmige Quellen vorkommen, läuft der Zeitverlauf.

## 10 Bibliothek (ab 0.10)

Die Beispiele aller Bereiche bilden die **Bibliothek**. Jedes Beispiel trägt zusätzlich:
`thema: {de, fr}` (Untergruppe im Bereich, z. B. „Motorsteuerungen“, „RC-Glieder“; je Bereich 4–8 Themen),
`stufe: 1|2|3` (1 Grundlagen, 2 Aufbau, 3 Vertiefung) und `stichworte: ['…']` (deutsche Suchwörter, auch
umgangssprachliche: „Rechts-Links-Lauf“, „Wendeschütz“, „Drehrichtungsumkehr“). Reihenfolge in `beispiele` =
Reihenfolge in der Bibliothek (vom Einfachen zum Schweren, nach Thema gruppiert).
Export: PNG, SVG und PDF in A4 und A3, hoch und quer (siehe `js/ui/export.js`).
