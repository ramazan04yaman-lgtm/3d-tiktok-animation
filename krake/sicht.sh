#!/bin/bash
# Vorschau mehrerer Szenen gleichzeitig: bash sicht.sh "0,1,2,3" ".2,.6,.95" -> build/blatt.jpg
PY=/tmp/claude-0/s/671981304068/scratchpad/bv/bin/python; rm -f build/v/*; IFS=, read -ra A <<< "$1"; n=${#A[@]}
for r in 0 1; do L=""; for ((i=r;i<n;i+=2)); do L="$L,${A[i]}"; done; [ -n "$L" ] && $PY film.py v "${L:1}" "$2" > build/v$r.log 2>&1 & done; wait
grep -h -A8 "Traceback" build/v0.log build/v1.log | cut -c1-400; montage build/v/*.jpg -tile "${3:-8}x" -geometry 270x+2+2 build/blatt.jpg
