#!/bin/bash
# Figurenproben. bash stil.sh <python> "0 1" "2 3"
cd "$(dirname "$0")"; for l in "$2" "$3"; do (for n in $l; do timeout 120 "$1" stil.py $n 2>&1 | grep -E "Error|line " | grep -v CUEW; done) & done; wait; montage build/stil_?.png -tile 4x -geometry 600x+2+2 build/stil.jpg
