#!/bin/bash
# Stilproben: bash stil.sh <python> "0 2" "1 3"
cd "$(dirname "$0")"; for l in "$2" "$3"; do (for n in $l; do timeout 140 "$1" stil.py $n 2>&1 | grep -E "Error|line |RENDER" ; done) & done; wait; montage build/stil_?.jpg -tile 4x -geometry 540x+2+2 build/stil.jpg
