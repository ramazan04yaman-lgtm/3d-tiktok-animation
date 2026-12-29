#!/bin/bash
# Wartet auf den Render, setzt fehlende Bilder fort, danach Spurpunkte, Ton, Zusammensetzen. Nutzung: bash ende.sh <python>
cd "$(dirname "$0")"
for n in 1 2 3; do while pgrep -f "film.py f" >/dev/null; do sleep 20; done; [ "$(tail -qn1 build/f0.log build/f1.log | grep -c fertig)" = 2 ] && break; bash weiter.sh "$1"; sleep 5; done
"$1" spur.py > build/spur.log 2>&1; "$1" ton.py | tail -1; bash fertig.sh "$1"
