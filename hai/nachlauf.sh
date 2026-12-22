#!/bin/bash
# wartet auf den laufenden Render und rendert danach alle noch fehlenden Bilder
while pgrep -f "film.py f" >/dev/null; do sleep 15; done
for k in 0 1; do $1/bv/bin/python film.py f $k 2 > build/n$k.log 2>&1 & done; wait
