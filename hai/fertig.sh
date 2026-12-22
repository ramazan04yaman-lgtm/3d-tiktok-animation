#!/bin/bash
# Zusammensetzen + Folgen-Hinweis + Prüfung (nur ein Lauf gleichzeitig). Nutzung: bash fertig.sh <python>
cd "$(dirname "$0")"; exec 9>build/fertig.lock; flock -n 9 || { echo "läuft schon"; exit 1; }
set -e; PAR=4 "$1" post.py; cd build; rm -f neu.mp4; Y_END=1370 bash ../../abo/abo.sh teil35.mp4 neu.mp4
F=$(ffmpeg -v error -i neu.mp4 -f null - 2>&1 | wc -l); [ "$F" = 0 ] || { echo "Datei fehlerhaft: $F"; exit 1; }
mv neu.mp4 teil35_megalodon_fertig.mp4; echo "sauber: teil35_megalodon_fertig.mp4"
