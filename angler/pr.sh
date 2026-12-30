#!/bin/bash
# Beide Stilproben gleichzeitig rechnen. Nutzung: bash pr.sh <python> [Skalierung] [Samples]
cd "$(dirname "$0")"; for a in gold angler; do (timeout 280 "$1" probe.py $a ${2:-35} ${3:-10} 2>&1 | grep -E "Error|line" | tail -5) & done; wait
ffmpeg -y -v error -i build/gold.png -i build/angler.png -filter_complex hstack build/b.png
