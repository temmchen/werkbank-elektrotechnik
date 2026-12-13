#!/bin/sh
# Alle Tests; gibt nur Fehlerzeilen und die Summe aus.  Aufruf: werkzeug/pruefen.sh [Muster, z. B. f7]
cd "$(dirname "$0")/.." || exit 1
if [ -n "$1" ]; then M="--test-name-pattern=$1"; fi
node --test $M tests/*.test.mjs 2>&1 | grep -E "^✖|ist .* soll|nicht angeschlossen|Error|unbekannt|fehlt|≠|^ℹ (pass|fail)" | grep -v "^✖ failing" | sort -u | head -60
