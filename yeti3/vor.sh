#!/bin/bash
# Vorschau aller Szenen, zwei Prozesse. bash vor.sh <python> "0,2,4" "1,3,5" [Stellen]
cd "$(dirname "$0")"; export SK=${SK:-30} SP=${SP:-4} HALB=1; rm -f build/v_/*.png
for l in "$2" "$3"; do [ -n "$l" ] && { timeout 560 "$1" film.py v $l ${4:-.12,.5,.88} 2>&1 | grep -E "Error|line |^v " | grep -v CUEW; } & done; wait; "$1" blatt.py $5
