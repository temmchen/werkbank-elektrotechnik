# Zugänge mit Passwort („Lizenzen“) und Verwaltung über die iPhone-App

Ergänzt `docs/ZUGANG.md`. Neben Einladung (QR-Code, einzeln zulassen) gibt es feste Zugänge mit Anmeldename und
Passwort, die Tom am iPhone anlegt, sperrt, verlängert und löscht. Dieses Blatt ist der Vertrag zwischen Dienst
(`server/`), Webseite (`js/zugang/`) und der iPhone-Kachel.

## Begriffe

- **Lizenz:** ein Zugang für eine Person (Kollege, Schüler) oder eine Gruppe. Felder:
  `id`, `name` (Anzeigename, 2–40 Zeichen, Regeln wie Gastname), `art` (`lehrer` | `schueler`),
  `kennung` (Anmeldename, 3–24 Zeichen aus `a–z 0–9 . -`, eindeutig, Vergleich ohne Groß/Klein),
  `bis` (Ablauf, Tagesende UTC), `zustand` (`aktiv` | `gesperrt`), `erstellt`, `geaendert`,
  `zuletzt` (letzte erfolgreiche Anmeldung oder null), `anmeldungen` (Zahl).
  Abgeleiteter Zustand in Antworten: `aktiv` | `gesperrt` | `abgelaufen`.
- **App-Schlüssel:** dauerhafter Verwaltungsschlüssel der iPhone-App (43 Zeichen base64url wie eine Sitzung), entsteht
  durch Koppeln; beim Dienst liegt nur sein Hash.

## Speicher (Durable Object)

- `lizenz:<id>` → Lizenz samt `salz`, `hash` (PBKDF2-HMAC-SHA-256, 100 000 Runden, 32 Byte), `pv` (Passwort-Fassung,
  zählt bei jedem neuen Passwort hoch). `lizenzname:<kennung>` → `id` (Eindeutigkeit).
- `app:<hash des Schlüssels>` → `{ id, konto, geraet, erstellt, zuletzt }`.
- `koppeln:<hash des Codes>` → `{ konto, bis }` (10 Minuten, einmalig).
- Fehlversuche je Kennung nur im Arbeitsspeicher: nach 8 falschen Passwörtern in 15 Minuten ist die Kennung für
  15 Minuten gesperrt (`zu_viele`, 429) – auch für unbekannte Kennungen gezählt, damit nichts verraten wird.
- Höchstens 500 Lizenzen, 5 App-Schlüssel.
- Koppel-Code: nach 20 falschen Codes verfällt der gerade gültige Code; die Lehrkraft holt dann einen neuen.

## Passwörter

- Der Dienst erzeugt sie (Standard): drei Gruppen zu vier Zeichen aus dem Alphabet `abcdefghjkmnpqrstuvwxyz23456789`,
  mit Bindestrich, z. B. `kfm3-t7xw-9hpa` (rund 59 Bit). Ein eigenes Passwort ist möglich (8–64 Zeichen).
- Bei der Anmeldung zählen Groß/Klein und Leerzeichen am Rand nicht.
- Der Klartext verlässt den Dienst genau einmal: in der Antwort auf `lizenz-neu` bzw. `lizenz-passwort`.
- Falsche Kennung und falsches Passwort liefern dieselbe Antwort `anmeldung` (401); die Hash-Rechnung läuft in beiden
  Fällen.

## Zugangszeichen

Neue Art `a: "z"` (Zugang): `{ a: "z", k: <Lizenz-id>, pv, bis, ab }`, `bis` = Ablauf der Lizenz, höchstens 400 Tage.
`/api/zeichen/pruefen` liefert dafür `art: "lehrer"` bzw. `"schueler"` und den Namen; ungültig (`widerrufen`), wenn die
Lizenz fehlt, gesperrt ist oder `pv` nicht mehr stimmt; `abgelaufen` nach Ablauf. Sperren, Löschen und ein neues
Passwort wirken damit beim nächsten Start mit Netz.

## Pfade (alle `POST` mit JSON)

| Pfad | Eingabe | Antwort |
| --- | --- | --- |
| `/api/lizenz/anmelden` | `{ kennung, passwort }` | `{ zeichen, bis, name, art }` oder `anmeldung` 401 / `gesperrt` 403 / `abgelaufen` 410 / `zu_viele` 429 |
| `/api/app/koppeln` | `{ code, geraet }` (`geraet`: Anzeigename des iPhones, 1–40 Zeichen) | `{ schluessel, konto }` oder `code` 403 |
| `/api/verwaltung/app-code` | Bearer (nur Web-Sitzung, nicht App-Schlüssel) | `{ code, bis }` – 8 Ziffern, 10 Minuten, einmalig |
| `/api/verwaltung/app-entkoppeln` | Bearer + `{ app }` | `{ ok }` |
| `/api/verwaltung/lizenz-neu` | Bearer + `{ name, art, kennung?, passwort?, bis: "JJJJ-MM-TT" }` | `{ lizenz, passwort }`; ohne `kennung` bildet der Dienst eine aus dem Namen (`marc.weber`, bei Gleichheit mit Zahl) |
| `/api/verwaltung/lizenz-aendern` | Bearer + `{ lizenz, name?, art?, bis?, zustand? }` | `{ lizenz }` |
| `/api/verwaltung/lizenz-passwort` | Bearer + `{ lizenz, passwort? }` | `{ lizenz, passwort }` (alte Zeichen werden ungültig) |
| `/api/verwaltung/lizenz-loeschen` | Bearer + `{ lizenz }` | `{ ok }` |
| `/api/verwaltung/uebersicht` | Bearer | wie bisher, dazu `lizenzen: [...]` (ohne `salz`, `hash`), `apps: [{ id, geraet, erstellt, zuletzt }]` |

`Bearer` ist bei allen Verwaltungspfaden entweder eine Web-Sitzung (Passkey) oder ein App-Schlüssel; alle bisherigen
Verwaltungsaktionen (Einladungen, Gäste zulassen/ablehnen) gehen damit auch aus der App.

Fehlerkennungen neu: `anmeldung`, `gesperrt`, `abgelaufen`, `code`, `kennung_vergeben` (409), `voll` (409).
Begrenzer je Minute und IP: `lizenz` 30, `koppeln` 10.

## Aufrufe ohne Browser

Die iPhone-App sendet keinen `Origin`-Kopf. Der Router lässt Anfragen ohne `Origin` nur für `/api/app/koppeln` und
`/api/verwaltung/*` zu (diese sind durch Code bzw. Bearer geschützt); alles andere bleibt an die erlaubten Ursprünge
gebunden. Kommt ein `Origin` mit, gilt die Ursprungsliste wie bisher.

## Festlegungen der Umsetzung (Dienst 1.1.0)

Was oben offen blieb, ist so umgesetzt (die App richtet sich danach):

- Fehler bei falschen Eingaben (400): `name`, `art`, `bis`, `kennung`, `passwort`, `zustand`, `eingabe`; unbekannte
  `lizenz` bzw. `app` → `unbekannt` (404).
- `bis` (anlegen und ändern): gültiges Datum, Tagesende UTC in der Zukunft, höchstens 3660 Tage voraus; sonst `bis`.
  Zum sofortigen Beenden `zustand: "gesperrt"`.
- Anmeldename ohne Angabe: aus dem Namen (Akzente weg, ß → ss, Leerzeichen und Apostroph → Punkt), höchstens
  20 Zeichen, bei Gleichheit `marc.weber2`, `marc.weber3` …; zu kurz → `zugang`. Ein gegebener Anmeldename wird klein
  gespeichert und nicht geändert (`lizenz-aendern` kennt kein `kennung`).
- Eigenes Passwort: 8–64 Zeichen nach Abschneiden der Ränder, keine Steuerzeichen; gespeichert wird der Hash der
  klein geschriebenen Form.
- `lizenzen` in `uebersicht` (sortiert nach Name): `{ id, name, art, kennung, bis, zustand, erstellt, geaendert,
  zuletzt, anmeldungen }` – ohne `salz`, `hash` und `pv`. `apps` sortiert nach `erstellt`.
- `/api/lizenz/anmelden`: `kennung` oder `passwort` kein Text oder zu lang (über 100 bzw. 200 Zeichen) → `eingabe`
  (400); ohne Geheimnis `SIGNATUR` → `nicht_eingerichtet` (503). `gesperrt`/`abgelaufen` erst nach richtigem Passwort.
  Eine erfolgreiche Anmeldung und ein neues Passwort setzen die Fehlversuche zurück.
- `/api/verwaltung/app-code` mit App-Schlüssel → `nur_sitzung` (403). Ein neuer Code macht den vorigen ungültig.
- `/api/app/koppeln`: `geraet` nach den Regeln des Gastnamens, 1–40 Zeichen, sonst `eingabe` (400, der Code bleibt
  gültig); im Code sind Leerzeichen und Bindestriche erlaubt (`1234 5678`); 5 Apps gekoppelt → `voll` (409, der Code
  bleibt gültig).
- Antwort von `/api/app/koppeln` zusätzlich mit `app` (die eigene Kennung, gleich der `id` in `apps`):
  `{ schluessel, konto, app }`.
- Ein App-Schlüssel ist keine Sitzung: `/api/abmelden` (401) und „Weiteren Passkey hinzufügen“ (403) gehen nur mit der
  Web-Sitzung. Die App „meldet sich ab“, indem sie `app-entkoppeln` mit ihrem eigenen `app` aufruft.
- `zuletzt` eines App-Schlüssels wird höchstens einmal je Minute geschrieben.
- Zugang beantragen (Dienst 1.2.0):
  - Schalter in der Ablage unter `einstellung` (`{ antraege }`); fehlt er, ist er aus. `verwaltung/einstellung` ohne
    `antraege` liest nur; ein Wert, der kein `true`/`false` ist → `eingabe` (400).
  - `/api/lage` hat den Begrenzer der Zeichenprüfung (1200), `/api/antrag/status` den der Statusabfragen (1200).
  - Antrag: `passwort` fehlt, leer oder kein Text → `passwort`; `notiz` leer → keine Notiz. Höchstens 500 Lizenzen
    insgesamt gilt auch hier (`voll`). Gespeichert: `bis: null` bis zur Freigabe, dazu der Hash des Abholschlüssels.
  - `lizenzen` haben für alle Lizenzen das Feld `notiz` (ohne Notiz `null`), beantragte `bis: null`.
  - Freigeben: Jeder Wechsel von `beantragt` nach `aktiv` oder `gesperrt` braucht `bis`, sonst `bis` (400). Ohne
    `zustand` lassen sich Name, Art und `bis` ändern, der Antrag bleibt `beantragt`.
  - `/api/antrag/status`: unbekannte Lizenz (gelöscht oder verfallen) → `{ zustand: "abgelehnt" }` ohne `kennung` und
    `name`; Lizenz da, aber Abholschlüssel falsch oder Lizenz ohne Antrag → `unbekannt` (404); falsche Typen →
    `eingabe` (400). Bei `aktiv` zählt die Abholung als Anmeldung (`zuletzt`, `anmeldungen`).
  - `/api/lage`, `/api/antrag/*` nur mit erlaubtem Ursprung (ohne `Origin` 403).

## Webseite

- Anmeldemaske (`js/zugang/tor.js`): neben „Einladung“ und „Lehrkraft? Mit Passkey“ der Weg „Mit Zugang anmelden“
  (Anmeldename, Passwort). Erfolg: Zeichen speichern wie bei Gästen, Werkbank öffnet sich. `?zugang=<kennung>` in der
  Adresse füllt den Anmeldenamen vor (nie das Passwort).
- Freigabeseite (`zugang/`): Abschnitt „iPhone-App koppeln“ – Knopf erzeugt den 8-stelligen Code, zeigt ihn groß, mit
  „Kopieren“ und Restzeit; darunter die gekoppelten Geräte mit „Entkoppeln“.

## iPhone-Kachel (nicht in diesem Repository)

Kachel „Werkbank-Zugänge“ im Hub Schule, nur iPhone. Erster Start: 8-stelligen Code von der Freigabeseite eingeben
(auch aus der Zwischenablage) → App-Schlüssel im Schlüsselbund (nur dieses Gerät, mit Face ID geschützt).
Danach: Zugänge anlegen (Name, Kollege/Schüler, Ablauf), Passwort zeigen und teilen (Text mit Adresse, Anmeldename,
Passwort; QR-Code der Adresse mit `?zugang=`), sperren/entsperren, verlängern, neues Passwort, löschen; dazu die
Anfragen aus Einladungen zulassen oder ablehnen. Die Passwörter merkt sich die App im Schlüsselbund des iPhones, damit
Tom sie später noch einmal zeigen kann.

## Zugang beantragen (erst Freigabe, dann Anmeldung)

Wer noch keinen Zugang hat, kann auf der Anmeldemaske selbst einen beantragen. Anmelden kann er sich erst, wenn die
Lehrkraft den Antrag am iPhone freigegeben hat.

- Schalter `antraege` (an/aus, Vorgabe **aus**): nur wenn er an ist, zeigt die Maske „Zugang beantragen“ und der Dienst
  nimmt Anträge an. Die Lehrkraft schaltet ihn in der App.
- Ein Antrag ist eine Lizenz im Zustand `beantragt`: Name (wie Lizenzname), selbst gewähltes Passwort (8–64 Zeichen,
  nur als Hash gespeichert), wahlweise `notiz` (z. B. Klasse, höchstens 40 Zeichen, Regeln wie Bezeichnung), `art`
  immer `schueler` (die Lehrkraft kann beim Freigeben `lehrer` setzen). Der Anmeldename entsteht aus dem Namen.
- Freigeben: `lizenz-aendern { lizenz, zustand: "aktiv", bis, art? }` – `bis` ist beim Freigeben Pflicht. Ablehnen:
  `lizenz-loeschen`. Anmeldung mit beantragter Lizenz: 403 `wartet` (nur mit richtigem Passwort).
- Höchstens 50 offene Anträge (`voll` 409); offene Anträge verfallen nach 14 Tagen (Wartung löscht sie samt Namen).
  Begrenzer `antrag`: 10 je Minute und IP.

| Pfad | Eingabe | Antwort |
| --- | --- | --- |
| `/api/lage` | – (POST, mit erlaubtem Ursprung) | `{ antraege: true|false }` |
| `/api/antrag/stellen` | `{ name, passwort, notiz? }` | `{ antrag, schluessel, kennung, name }` oder `aus` 403 / `voll` 409 / `name` / `passwort` / `notiz` 400 |
| `/api/antrag/status` | `{ antrag, schluessel }` | `{ zustand: "beantragt" | "aktiv" | "gesperrt" | "abgelaufen" | "abgelehnt", kennung, name }`, bei `aktiv` dazu `zeichen, bis, art` |
| `/api/verwaltung/einstellung` | Bearer + `{ antraege: true|false }` | `{ antraege }` |

`antrag` ist die Lizenz-id, `schluessel` ein Abholschlüssel (nur als Hash gespeichert; er gilt genau einmal: nach dem Abholen des Zeichens ist er verbraucht, danach antwortet der Status mit `unbekannt`); `abgelehnt`
heißt: Lizenz gibt es nicht mehr. `uebersicht` liefert zusätzlich `antraege` (Schalter); beantragte Lizenzen stehen in
`lizenzen` mit `zustand: "beantragt"` und `notiz`, und zählen in `offen` mit.

Webseite: Die Maske zeigt nach dem Absenden „Wartet auf Freigabe …“ samt Anmeldename („bitte merken“), fragt alle 4 s
nach und öffnet die Werkbank nach der Freigabe von selbst; später geht die Anmeldung mit Anmeldename und Passwort.

## Software je Zugang (Dienst 1.4.0)

Derselbe Dienst bedient drei Web-Apps auf demselben Ursprung `https://temmchen.github.io`: die **Werkbank
Elektrotechnik** (`elektrotechnik`), die **Werkstatt Smarthome Smartbuilding** (`smarthome`, seit Dienst 1.3.0) und
die **Digital-Werkstatt** (`digital`, seit Dienst 1.4.0). Jeder Zugang gilt nur für die Software, die er nennt.

- **Feld `software`** an Einladungen, Gästen, Lizenzen und Anträgen: Liste aus `"elektrotechnik"`, `"smarthome"`
  und/oder `"digital"` (eine, zwei oder alle drei), im Dienst immer in dieser Reihenfolge und ohne Doppelte
  gespeichert. Fehlt das Feld (Altbestand vor
  1.3.0), gilt `["elektrotechnik"]` – Altdaten müssen nicht angepasst werden.
- **Lehrkraft** (Passkey-Zeichen `a: "l"`, Verwaltung mit Sitzung oder App-Schlüssel) hat immer alles; die
  Verwaltung sieht und ändert alle Einträge aller Softwaren.
- **Gäste erben** die Software ihrer Einladung bei der Anfrage. Ändert die Lehrkraft die Software einer Einladung,
  bekommen alle ihre Gäste die neue Software. Gäste ohne eigenes Feld folgen der Einladung.
- **Anträge** gelten für die Software des Tors, an dem sie gestellt wurden (`[software]`); beim Freigeben kann die
  Lehrkraft `software` mitschicken.

### Parameter der Web-Tore

Die Tore senden bei `/api/zeichen/pruefen`, `/api/gast/anfrage`, `/api/gast/status`, `/api/lizenz/anmelden`,
`/api/antrag/stellen` und `/api/antrag/status` zusätzlich `software` (ein Text). **Ohne `software` gilt
`elektrotechnik`** – die veröffentlichte Werkbank läuft ohne Änderung weiter. Ein unbekannter Wert → `software` (400).

| Pfad | Zugang enthält die Software nicht |
| --- | --- |
| `/api/zeichen/pruefen` | `{ gueltig: false, grund: "software" }` (Lizenz- und Gastzeichen; Lehrerzeichen immer gültig) |
| `/api/lizenz/anmelden` | `software` 403 – erst nach richtigem Passwort (vorher wie bisher `anmeldung` 401); vor `wartet`/`gesperrt`/`abgelaufen` |
| `/api/gast/anfrage` | `software` 403 (nach den Prüfungen der Einladung, bevor ein Gast entsteht) |
| `/api/gast/status` | `software` 403 |
| `/api/antrag/status` | freigegeben, aber nicht für diese Software: `{ zustand: "software", kennung, name }` ohne Zeichen; der Abholschlüssel bleibt gültig |

### Verwaltung

| Pfad | neu |
| --- | --- |
| `/api/verwaltung/einladung-neu` | `software?` (Text oder Liste; ohne Angabe `["elektrotechnik"]`); Antwort `einladung.software` |
| `/api/verwaltung/einladung-aendern` | `{ einladung, aktion?, software? }` – mindestens eins von beiden; Antwort `{ ok, zustand, software }` |
| `/api/verwaltung/lizenz-neu` | `software?` (ohne Angabe `["elektrotechnik"]`) |
| `/api/verwaltung/lizenz-aendern` | `software?` |
| `/api/verwaltung/uebersicht` | `software` an jeder Einladung, jedem Gast und jeder Lizenz |

Ungültige `software` (leere Liste, unbekannter Wert, kein Text/keine Liste) → `software` (400). `offen` zählt wie
bisher über alle Softwaren; die App zählt je Software selbst. Höchstens 6 Einträge je Liste (doppelte werden
entfernt).

### Webseiten

- Werkbank (`js/zugang/tor.js`): sendet `software: "elektrotechnik"`; Meldung „Dieser Zugang gilt nicht für die
  Werkbank Elektrotechnik“ (Textschlüssel `software`, DE/FR).
- Freigabeseite (`zugang/`): beim Anlegen „Gilt für“ (Elektrotechnik, Smarthome, beide); je Einladung eine Marke mit
  der Software; der QR-Code einer reinen Smarthome-Einladung führt zur Werkstatt
  (`https://temmchen.github.io/smarthome-werkstatt/?einladung=<code>`). Die Freigabeseite kennt `digital` noch nicht:
  Einladungen und Zugänge für die Digital-Werkstatt legt die App an (Stand Dienst 1.4.0).
- Werkstatt (`smarthome-werkstatt/js/zugang/`): sendet `software: "smarthome"`, eigener Vorsatz in localStorage
  (`smarthome-werkstatt.zugang.`), siehe dort `docs/ZUGANG.md`.
- Digital-Werkstatt (Repo `digital-werkstatt`, volle Fassung `https://temmchen.github.io/digital-werkstatt/web/`,
  Schülerfassung `https://temmchen.github.io/digital-werkstatt-schueler/`): sendet `software: "digital"`; Einzelheiten
  zum Tor dort.

### App „Werkbank-Zugänge“

Beim Öffnen die Auswahl „Werkbank Elektrotechnik“ / „Smarthome Smartbuilding“ / „Digital-Werkstatt“ (je aktive
Zugänge und offene Anfragen). In einer Software zeigen Zugänge, Anfragen und Einladungen nur Einträge, die diese
Software enthalten; Neues bekommt diese Software (im Blatt zusätzlich die übrigen zuschaltbar). Links und QR-Codes
führen zur Seite der Software: `https://temmchen.github.io/werkbank-elektrotechnik/`,
`https://temmchen.github.io/smarthome-werkstatt/` bzw. `https://temmchen.github.io/digital-werkstatt-schueler/`
(`?zugang=<kennung>`, `?einladung=<code>`).

### Inbetriebnahme

Reihenfolge: Dienst 1.3.0 → Seiten (Werkbank, Werkstatt) → App. Für die Digital-Werkstatt ebenso: Dienst 1.4.0 →
Digital-Werkstatt-Seiten → App; ein Dienst vor 1.4.0 lehnt `software: "digital"` mit `software` (400) ab. Der neue Dienst nimmt die alten Seiten und die alte
App unverändert an (fehlendes `software` = Elektrotechnik). Die neue Werkstatt-Seite braucht den neuen Dienst; mit
dem alten Dienst würde sie Elektrotechnik-Zugänge weiter einlassen (der alte Dienst kennt `software` nicht).
