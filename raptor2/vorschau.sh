#!/bin/bash
# Bewegte Vorschau mit Platzhalterstimme -> build/vorschau.mp4   Nutzung: bash vorschau.sh <python>
cd "$(dirname "$0")"; export SK=42 SP=6 FPS=15 DIR_=build/film; mkdir -p build/film
for k in 0 1; do "$1" film.py f $k 2 > build/f$k.log 2>&1 & done; wait; tail -qn1 build/f0.log build/f1.log; "$1" ton.py | tail -1; PAR=2 bash fertig.sh "$1" && cp build/raptor_fertig.mp4 build/vorschau.mp4
