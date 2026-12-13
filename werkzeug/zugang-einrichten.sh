#!/bin/bash
# Zugang in einem Durchlauf: Pages, Dienst, Einrichtungscode, Passkey, Einschalten, Schlussprüfung.
# Aufruf: bash werkzeug/zugang-einrichten.sh
# Der Einrichtungscode erscheint nur in einem Fenster und in der Zwischenablage, nie im Terminal.

set -u
REPO="temmchen/werkbank-elektrotechnik"
SEITE="https://temmchen.github.io/werkbank-elektrotechnik"
DIENST="https://werkbank-zugang.temmchen.workers.dev"
ORDNER="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ORDNER" || exit 1

gut()    { printf '  \033[32m✓\033[0m %s\n' "$1"; }
fehler() { printf '  \033[31m✗\033[0m %s\n' "$1"; }
titel()  { printf '\n\033[1m%s\033[0m\n' "$1"; }
halt()   { fehler "$1"; printf '\nAbgebrochen. Nichts weiter geändert.\n'; exit 1; }
code()   { curl -sS -m 20 -o /dev/null -w '%{http_code}' "$1" 2>/dev/null; }
geheimnisse() { (cd "$ORDNER/server" && npx wrangler secret list 2>/dev/null | grep '"name"'); }

titel "1  Repo und Seite"
SICHT="$(gh api "repos/$REPO" --jq .visibility 2>/dev/null)"
[ "$SICHT" = "public" ] && gut "Repo ist öffentlich" || halt "Repo ist nicht öffentlich ($SICHT)"

if gh api "repos/$REPO/pages" >/dev/null 2>&1; then
  gut "Pages ist eingeschaltet"
else
  printf '  Pages ist aus – wird eingeschaltet …\n'
  gh api -X POST "repos/$REPO/pages" -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 \
    && gut "Pages eingeschaltet (main, Wurzel)" || halt "Pages ließ sich nicht einschalten"
fi

printf '  Warte, bis die Seite antwortet (bis 4 Minuten) '
for i in $(seq 1 48); do
  [ "$(code "$SEITE/shared/zugang.json")" = "200" ] && break
  printf '.'; sleep 5
done
printf '\n'
for p in / /zugang/ /shared/zugang.json /shared/version.json /js/zugang/tor.js; do
  c="$(code "$SEITE$p")"
  [ "$c" = "200" ] && gut "$p  → 200" || halt "$p  → $c (Seite noch nicht da; in zwei Minuten neu starten)"
done
EINST="$(curl -sS -m 20 "$SEITE/shared/zugang.json")"
echo "$EINST" | grep -q "$DIENST" && gut "Adresse des Dienstes ist veröffentlicht" || halt "Adresse fehlt in der veröffentlichten zugang.json"

titel "2  Dienst"
ST="$(curl -sS -m 20 "$DIENST/api/status")"
echo "$ST" | grep -q '"ok":true' && gut "Dienst antwortet: $ST" || halt "Dienst antwortet nicht: $ST"
G="$(geheimnisse)"
echo "$G" | grep -q SIGNATUR && gut "Geheimnis SIGNATUR gesetzt" || halt "SIGNATUR fehlt"

# Fragt den Dienst selbst: Ohne Passkey lautet die Absage „einrichtung“, mit Passkey „einrichtung_gesperrt“.
passkey_da() {
  curl -sS -m 20 -X POST -H 'Origin: https://temmchen.github.io' -H 'Content-Type: application/json' \
    -d '{"einrichtung":"nur-eine-probe-0000"}' "$DIENST/api/passkey/registrieren/optionen" | grep -q einrichtung_gesperrt
}

titel "3  Passkey"
if passkey_da; then
  gut "Beim Dienst ist ein Passkey hinterlegt"
else
  printf '  Beim Dienst ist noch KEIN Passkey hinterlegt – neuer Einrichtungscode wird gesetzt …\n'
  WERT="$(openssl rand -base64 15)"
  printf '%s' "$WERT" | (cd "$ORDNER/server" && npx wrangler secret put EINRICHTUNG >/dev/null 2>&1) \
    && gut "Neuer Einrichtungscode gesetzt" || halt "Einrichtungscode ließ sich nicht setzen"
  printf '%s' "$WERT" | pbcopy
  osascript -e "display dialog \"Einrichtungscode (liegt auch in der Zwischenablage):\" default answer \"$WERT\" buttons {\"Notiert\"} default button 1 with title \"Werkbank – Erst-Einrichtung\"" >/dev/null 2>&1
  WERT=""
  gut "Code im Fenster gezeigt und in der Zwischenablage (am iPhone einfügbar)"
  titel "4  Jetzt am iPhone"
  cat <<TEXT
  a) Safari:  $SEITE/zugang/
  b) „Erst-Einrichtung“ → Code einfügen → „Passkey einrichten“ → Face ID
  c) Teilen → „Zum Home-Bildschirm“
  Das Skript wartet und merkt selbst, wenn der Passkey angekommen ist (bis 15 Minuten).
TEXT
  printf '  Warte auf den Passkey '
  for i in $(seq 1 180); do passkey_da && break; printf '.'; sleep 5; done
  printf '\n'
  passkey_da && gut "Passkey ist beim Dienst angekommen" || halt "Kein Passkey angekommen. Code bleibt gültig; Skript später neu starten."
fi
if geheimnisse | grep -q EINRICHTUNG; then
  (cd "$ORDNER/server" && yes | npx wrangler secret delete EINRICHTUNG >/dev/null 2>&1)
fi

if echo "$EINST" | grep -q '"aktiv": *true'; then
  gut "Anmeldung ist bereits eingeschaltet"
else
  titel "5  Einschalten"
  printf '  Jetzt einschalten? (ja/nein) '
  read -r EIN
  if [ "$EIN" != "ja" ]; then
    printf '\nNicht eingeschaltet. Die Werkbank bleibt offen; das Skript kann jederzeit neu gestartet werden.\n'
    exit 0
  fi
  printf '{ "server": "%s", "aktiv": true }\n' "$DIENST" > shared/zugang.json
  git add shared/zugang.json && git commit -q -m "Zugang: Anmeldung aktiv" && git push -q \
    && gut "Einstellung übertragen" || halt "Übertragen gescheitert"
  printf '  Warte, bis die Seite die neue Einstellung zeigt (bis 4 Minuten) '
  for i in $(seq 1 48); do
    curl -sS -m 20 "$SEITE/shared/zugang.json?t=$i" | grep -q '"aktiv": *true' && break
    printf '.'; sleep 5
  done
  printf '\n'
fi

titel "6  Schlussprüfung"
curl -sS -m 20 "$SEITE/shared/zugang.json?t=ende" | grep -q '"aktiv": *true' \
  && gut "Anmeldung ist eingeschaltet (veröffentlicht)" || fehler "Veröffentlichte Einstellung zeigt noch nicht „aktiv“ – in zwei Minuten erneut prüfen"
G="$(geheimnisse)"
echo "$G" | grep -q SIGNATUR    && gut "SIGNATUR vorhanden" || fehler "SIGNATUR fehlt"
passkey_da && gut "Passkey hinterlegt" || fehler "Kein Passkey hinterlegt"
echo "$G" | grep -q EINRICHTUNG && fehler "EINRICHTUNG liegt noch beim Dienst" || gut "Einrichtungscode gelöscht"
[ -z "$(git status --porcelain shared/zugang.json)" ] && gut "Lokal und GitHub gleich" || fehler "shared/zugang.json ist lokal anders als übertragen"
printf '\nFertig. Probe: Seite in einem privaten Fenster öffnen – es darf nur die Anmeldemaske erscheinen.\n  %s/\n' "$SEITE"
