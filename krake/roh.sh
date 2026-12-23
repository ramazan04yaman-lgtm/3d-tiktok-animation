#!/bin/bash
# Rohfassung (6 Bilder/s, klein) + Ton + Schilder -> build/roh.mp4   Nutzung: bash roh.sh <python>
cd "$(dirname "$0")"; for k in 0 1; do "$1" film.py p $k 2 > build/p$k.log 2>&1 & done; wait; tail -qn 1 build/p0.log build/p1.log; "$1" spur.py > build/spur.log 2>&1; [ -f build/voice.wav ] || export OHNE=1; "$1" ton.py | tail -1; ROH=1 PAR=4 "$1" post.py; ls build/roh | grep -c _
