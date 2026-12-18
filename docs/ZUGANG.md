# Zugang zur Werkbank

Die Werkbank liegt öffentlich auf GitHub Pages. Wer sie benutzen darf, entscheidet Tom: Gäste kommen nur über eine
Einladung (QR-Code) hinein und werden einzeln zugelassen. Tom selbst meldet sich mit einem Passkey (Face ID) an.
Dazu kommen feste Zugänge mit Anmeldename und Passwort, die Tom über die iPhone-App verwaltet: Vertrag in
[`docs/LIZENZEN.md`](LIZENZEN.md) (seit Dienst-Fassung 1.1.0), dazu „Zugang beantragen“ mit Freigabe durch Tom (seit 1.2.0).
Seit 1.3.0 gilt jeder Zugang je Software (Werkbank Elektrotechnik, Werkstatt Smarthome Smartbuilding, seit 1.4.0
auch Digital-Werkstatt): [`docs/LIZENZEN.md` › „Software je Zugang“](LIZENZEN.md#software-je-zugang-dienst-140).

**Ehrlicher Hinweis:** Das Repository ist öffentlich. Die Anmeldung schützt die gehostete Seite (wer sie im Browser
öffnet, sieht ohne Zulassung nur die Anmeldemaske), nicht den Quelltext. Wer das Repository herunterlädt, kann die
Werkbank lokal ohne Anmeldung starten. Geheim sind nur die Werte, die beim Worker liegen (`SIGNATUR`, `EINRICHTUNG`),
und die Daten im Worker.

## Aus VoltJournal öffnen

Angemeldete Lehrkräfte wählen **Übersicht → Tools** oder **Aperçu → Outils**. Die gewählte
Werkstatt öffnet sich ohne zweite Anmeldung. Wer die Seite direkt öffnet, nutzt weiterhin
den regulären Zugang.

Die Freigabe aus VoltJournal gilt nur für die gewählte Werkstatt. Sie bleibt im aktuellen
Browser-Tab beim Neuladen erhalten, sofern der Browser Sitzungsspeicher erlaubt.
Die Werkstätten teilen sich den Ursprung auf GitHub Pages. Ihre Freigaben werden deshalb
je Werkstatt getrennt und serverseitig geprüft. Weder der persönliche Anmeldelink noch
das Passwort gelangen in die Werkstatt. Die Freigabe gewährt keine Verwaltungsrechte.

Der geöffnete Tab prüft die Freigabe bei der Rückkehr und im Vordergrund alle 45 Sekunden.
Abmelden in VoltJournal oder eine Sperre beendet den Zugriff bei der nächsten Prüfung.
Bei einem Netzausfall lässt sich die Prüfung im selben Tab wiederholen, ohne die
laufende Schaltung neu zu laden. Der Zugang über VoltJournal erfordert eine Verbindung.
Die eigenständige Stick-Fassung bleibt unverändert nutzbar.

## Teile

| Teil | Ort | Aufgabe |
| --- | --- | --- |
| Tor | `js/zugang/tor.js` | `pruefeZugang()` → `{ frei, name }`; zeichnet die Anmeldemaske, bis frei |
| Freigabeseite | `zugang/index.html`, `js/zugang/freigabe.js` | Toms Seite fürs iPhone (Home-Bildschirm): Anfragen, Einladungen, QR-Code |
| Hilfsmodule | `js/zugang/api.js`, `ablage.js`, `passkey.js`, `qr.js`, `texte.js` | Server-Aufrufe, localStorage, Passkeys, eigener QR-Erzeuger, Texte DE/FR |
| Worker | `server/` | Cloudflare Worker mit einem Durable Object (SQLite-Speicher) |
| Einstellung | `shared/zugang.json` | `{ "server": "", "aktiv": false }` |

## Ablauf

1. **Aus oder an:** `tor.js` lädt `shared/zugang.json`. Mit `"aktiv": false` ist der Zugang frei.
   Ist die Datei lokal nicht ladbar, bleibt die Entwicklung ohne Server möglich. Auf GitHub Pages bleibt bei
   fehlender Einstellung der reguläre Zugangsdienst aktiv.
2. **Tom richtet einmal seinen Passkey ein:** Freigabeseite → „Erst-Einrichtung“ → Einrichtungscode (Geheimnis
   `EINRICHTUNG`) → Face ID. Sobald ein Passkey besteht, ist dieser Weg gesperrt; weitere Passkeys (z. B. Mac) nur
   angemeldet über „Weiteren Passkey hinzufügen“.
3. **Tom legt eine Einladung an:** Bezeichnung (z. B. Klasse), Ablaufdatum, wahlweise Höchstzahl. Die Seite zeigt einen
   QR-Code mit `…/index.html?einladung=<Code>` groß für den Beamer (Knopf „Drucken“ druckt nur den Code auf A4).
   Der Code hat 128 Bit Zufall und ist nicht zu erraten.
4. **Der Gast** scannt den Code. Die Maske fragt nur einen Anzeigenamen (Vorname oder Kürzel, 2–24 Zeichen, kein
   Nachname nötig), sendet die Anfrage und zeigt „Wartet auf Freigabe …“; sie fragt alle 4 s nach.
5. **Tom** sieht die Anfrage auf der Freigabeseite (aktualisiert sich alle 4 s, solange sie offen und sichtbar ist;
   neue Anfragen: gelbes Band blinkt, Zahl im Titel, kurzer Ton, Vibration wo vorhanden – der Ton geht erst nach der
   ersten Berührung der Seite, so verlangt es iOS) und tippt **Zulassen** oder **Ablehnen**.
   Daneben: Gäste je Einladung mit **Sperren**/**Entsperren** und **Löschen**, **Anmeldung schließen/öffnen**
   (keine neuen Anfragen, bestehende Zugänge bleiben), **Beenden** (alle Zugänge der Einladung enden sofort),
   **Alle Gäste löschen**, **Einladung löschen**.
6. **Zugangszeichen:** Nach dem Zulassen bekommt das Gerät ein mit HMAC-SHA-256 signiertes Zeichen (Geheimnis
   `SIGNATUR`, Inhalt: Gast-Kennung, Einladung, Ablauf = Ablauf der Einladung, höchstens Schuljahresende 15.07.),
   gespeichert in localStorage. Bei jedem Start prüft `tor.js` das Zeichen beim Server: Sperren, Löschen und Beenden
   wirken sofort, sobald Netz da ist. Ohne Netz gilt ein früher bestätigtes Zeichen bis zu seinem Ablauf weiter.
   Dasselbe Gerät mit derselben Einladung wird wiedererkannt (zufällige Gerätekennung); abgelehnte oder gesperrte
   Geräte bleiben es, bis Tom den Gast löscht.
7. **Tom selbst** ist nach der Passkey-Anmeldung dauerhaft frei (Zeichen „Lehrer“, 365 Tage, bei jedem Start mit Netz
   erneuert) – auf der Freigabeseite automatisch, in der Werkbank über „Lehrkraft? Mit Passkey anmelden“, auch auf
   weiteren Geräten. Die Sitzung der Freigabeseite gilt 12 Stunden, danach wieder Face ID.

Abläufe sind Tagesenden in UTC (23:59 UTC, in Luxemburg also 00:59 bzw. 01:59 Uhr des Folgetags).

## Was gespeichert wird

Im Worker (Durable Object, Datenstandort EU):

- **Gast:** Anzeigename, Einladung, zufällige Gerätekennung, Zeitpunkte (angefragt, geändert), Zustand
  (wartet/zugelassen/abgelehnt/gesperrt) und der Hash eines Abholschlüssels (damit nur das anfragende Gerät sein Zeichen
  abholen kann).
- **Einladung:** Bezeichnung, Code, Ablauf, Höchstzahl, Zustand, Zeitpunkte.
- **Tom:** zufällige Konto-Kennung, öffentlicher Passkey-Schlüssel, Zähler; Sitzungen nur als Hash.
- **Nicht gespeichert:** IP-Adressen (der Begrenzer zählt nur im Arbeitsspeicher und nur eine Minute), E-Mail-Adressen,
  Nachnamen, Protokolle (`observability` aus, kein `console.log`), kein Tracking.
- **Aufräumen:** Einladungen samt Gästen verschwinden 14 Tage nach Ablauf bzw. Beenden; Anfragen, über die 7 Tage nicht
  entschieden wurde, ebenfalls.

Im Browser (localStorage, Vorsatz `werkbank-elektrotechnik.zugang.`): Zugangszeichen, offene Anfrage, Gerätekennung,
Sprache; auf der Freigabeseite zusätzlich die Sitzung.

## Schutz

- Ohne `Origin`-Kopf (iPhone-App) gehen nur `/api/app/koppeln` und `/api/verwaltung/*` (Code bzw. Bearer nötig),
  alles andere bleibt an die Ursprungsliste gebunden.
- CORS nur für die Ursprünge in `server/wrangler.jsonc` (`ORIGINS`: `https://temmchen.github.io`, lokal
  `http://127.0.0.1:*` und `http://localhost:*`); andere Ursprünge bekommen 403.
- Begrenzer je Minute: Anfragen 60 je IP (eine Klasse teilt sich im Schulnetz oft eine IP) und 120 je Einladung,
  Statusabfragen und Zeichenprüfungen je 1200 je IP, Passkey 30 je IP, Verwaltung 300 je IP, Anmeldung mit Zugang 30
  je IP, Koppeln 10 je IP, Anträge 10 je IP; darüber 429. Dazu sperrt der Dienst einen Anmeldenamen nach 8 falschen Passwörtern in
  15 Minuten für 15 Minuten.
- Höchstens 300 Gäste und 80 wartende Anfragen je Einladung, 60 Einladungen.
- Namen: nur Buchstaben, Ziffern, Leerzeichen, Punkt, Bindestrich, Apostroph – alles mit `<`, `>`, `&`, `"` wird
  abgelehnt; angezeigt werden Namen nur über `textContent` (nie als HTML).
- Passkeys werden im Worker von Hand geprüft (WebCrypto, ES256 und RS256, Face ID/Touch ID verlangt), ohne Paket.
- Verwaltungsaufrufe nur mit gültiger Sitzung oder gültigem App-Schlüssel (nur als Hash gespeichert).

## Schnittstelle des Workers (alle `POST` mit JSON, außer Status)

| Pfad | Eingabe | Antwort |
| --- | --- | --- |
| `GET /api/status` | – | `{ ok, version }` |
| `/api/gast/anfrage` | `{ einladung, name, geraet }` | `{ gast, schluessel, zustand, name }` (+ `zeichen, bis`, wenn schon frei) |
| `/api/gast/status` | `{ gast, schluessel }` | `{ gast, zustand, name }` (+ `zeichen, bis`, wenn frei) |
| `/api/zeichen/pruefen` | `{ zeichen }` | `{ gueltig: true, art, name, zeichen, bis }` oder `{ gueltig: false, grund }` |
| `/api/passkey/registrieren/optionen` | `{ einrichtung }` oder `Authorization: Bearer <Sitzung>` | `{ vorgang, optionen }` |
| `/api/passkey/registrieren` | `{ vorgang, antwort }` | `{ sitzung, sitzungBis, zeichen, bis }` |
| `/api/passkey/anmelden/optionen` | – | `{ vorgang, optionen }` |
| `/api/passkey/anmelden` | `{ vorgang, antwort }` | `{ sitzung, sitzungBis, zeichen, bis }` |
| `/api/abmelden` | Bearer | `{ ok }` |
| `/api/verwaltung/<aktion>` | Bearer + Daten | `uebersicht`, `einladung-neu {bezeichnung, bis: "JJJJ-MM-TT", hoechst}`, `einladung-aendern {einladung, aktion: schliessen/oeffnen/beenden}`, `einladung-loeschen {einladung}`, `gaeste-loeschen {einladung}`, `gast-setzen {gast, zustand: frei/abgelehnt/gesperrt}`, `gast-loeschen {gast}` |
| `/api/lizenz/anmelden` | `{ kennung, passwort }` | `{ zeichen, bis, name, art }` – Zugang mit Passwort (LIZENZEN.md) |
| `/api/app/koppeln` | `{ code, geraet }` (auch ohne `Origin`) | `{ schluessel, konto, app }` |
| `/api/lage` | – | `{ antraege }` – ob die Maske „Zugang beantragen“ zeigt |
| `/api/antrag/stellen` | `{ name, passwort, notiz? }` | `{ antrag, schluessel, kennung, name }` |
| `/api/antrag/status` | `{ antrag, schluessel }` | `{ zustand, kennung, name }` (+ `zeichen, bis, art` bei `aktiv`) |
| `/api/verwaltung/…` (neu) | Bearer + Daten | `einstellung`, `app-code`, `app-entkoppeln`, `lizenz-neu`, `lizenz-aendern`, `lizenz-passwort`, `lizenz-loeschen`; `uebersicht` zusätzlich mit `lizenzen`, `apps` und `antraege` – Einzelheiten in LIZENZEN.md |

Fehler: `{ fehler: "<kennung>" }` mit passendem HTTP-Status (400, 401, 403, 404, 409, 410, 413, 429, 503).

## Prüfen (lokal, ohne Konto)

```
node --test tests/zugang*.test.mjs        # Logik, Router, Tor, Passkeys, QR, Zugänge, Koppeln (nachgebildete Ablage)
cd server && npm install && npm run ablauf # ganzer Ablauf gegen den echten Worker in wrangler dev --local
```

Nicht automatisch prüfbar: die Passkey-Anmeldung mit Face ID am echten iPhone (in den Tests spielt ein
Software-Authenticator das Gerät) und der Ton auf dem iPhone.

## Schritte, die Tom selbst macht

Alle Befehle im Terminal am Mac Studio. Nichts davon ist bisher geschehen; ohne diese Schritte bleibt die Werkbank offen.

1. **Cloudflare-Konto** (falls es noch keins gibt): auf <https://dash.cloudflare.com/sign-up> anlegen, den kostenlosen
   Tarif behalten.
2. **Werkzeug holen und anmelden:**
   ```
   cd ~/Documents/GitHub/werkbank-elektrotechnik/server
   npm install
   npx wrangler login
   npx wrangler whoami
   ```
3. **Worker veröffentlichen:**
   ```
   npx wrangler deploy
   ```
   wrangler nennt am Ende die Adresse, z. B. `https://werkbank-zugang.<name>.workers.dev`. Prüfen:
   `curl https://werkbank-zugang.<name>.workers.dev/api/status` → `{"ok":true,"version":"1.2.0"}`.
   (Scheitert es wegen des Datenstandorts, in `wrangler.jsonc` `"JURISDICTION": ""` setzen und erneut veröffentlichen.)
4. **Geheimnis `SIGNATUR` setzen** (langer Zufallswert, muss sich niemand merken):
   ```
   openssl rand -base64 48 | npx wrangler secret put SIGNATUR
   ```
   Ein späterer neuer Wert macht alle Zugangszeichen ungültig (alle Gäste müssen neu anfragen, Tom meldet sich neu an).
5. **Geheimnis `EINRICHTUNG` setzen** (Einrichtungscode für den ersten Passkey; nur kurz auf Papier notieren, nie in
   eine Datei des Projekts):
   ```
   openssl rand -base64 15
   npx wrangler secret put EINRICHTUNG
   ```
   Den ersten Befehl ausführen, den angezeigten Wert beim zweiten Befehl eingeben. Prüfen: `npx wrangler secret list`
   (zeigt nur Namen).
6. **Adresse eintragen, noch nicht einschalten:** in `shared/zugang.json`
   `{ "server": "https://werkbank-zugang.<name>.workers.dev", "aktiv": false }` (ohne Schrägstrich am Ende), dann die
   Seite wie üblich veröffentlichen:
   ```
   cd ~/Documents/GitHub/werkbank-elektrotechnik
   git add shared/zugang.json && git commit -m "Zugang: Server eingetragen" && git push
   ```
7. **Passkey einrichten:** am iPhone in Safari `https://temmchen.github.io/werkbank-elektrotechnik/zugang/` öffnen →
   „Erst-Einrichtung“ → Einrichtungscode → „Passkey einrichten“ → Face ID. Danach über Teilen → „Zum Home-Bildschirm“
   als Symbol „Freigabe“ ablegen. Der Passkey liegt im iCloud-Schlüsselbund und gilt damit auch am Mac. Danach kann
   der Einrichtungscode weg (der Weg ist ohnehin gesperrt): `npx wrangler secret delete EINRICHTUNG` (im Ordner `server/`).
8. **Erste Einladung:** auf der Freigabeseite Bezeichnung und Datum eingeben → „Anlegen“ → QR-Code mit einem zweiten
   Gerät scannen, Namen eingeben, auf dem iPhone „Zulassen“ tippen.
9. **Einschalten:** in `shared/zugang.json` `"aktiv": true` setzen und veröffentlichen:
   ```
   git add shared/zugang.json && git commit -m "Zugang eingeschaltet" && git push
   ```
   Ab jetzt sehen Besucher ohne Zulassung nur die Anmeldemaske.

Wahlweise: Wer keine lokalen Tests mehr braucht, entfernt in `server/wrangler.jsonc` die Einträge `127.0.0.1` und
`localhost` aus `ORIGINS` und veröffentlicht erneut (`npx wrangler deploy`).

## Abschalten, Kosten

- Zugang aus: `"aktiv": false` in `shared/zugang.json` und veröffentlichen (die Werkbank ist dann wieder offen).
- Worker samt allen Daten löschen: im Ordner `server/` `npx wrangler delete`.
- Kosten: Workers und Durable Objects mit SQLite-Speicher sind im kostenlosen Tarif mit Tagesgrenzen enthalten; für eine
  Lehrkraft mit einigen Klassen reicht das voraussichtlich. Die aktuellen Grenzen stehen auf den Seiten des Anbieters
  und können sich ändern; ohne bezahlten Tarif entstehen keine Kosten (über der Grenze werden Anfragen abgelehnt).
