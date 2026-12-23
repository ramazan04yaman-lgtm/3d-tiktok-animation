#!/bin/bash
# Rohfassung (geänderte Szenen) -> Beschriftungspunkte -> Schnitt -> Endrender starten.  bash ablauf.sh <python>
cd "$(dirname "$0")"; for k in 0 1; do "$1" film.py p $k 2 > build/p$k.log 2>&1 & done; wait
"$1" spur.py > build/spur.log 2>&1; ROH=1 PAR=3 "$1" post.py; bash weiter.sh "$1"
