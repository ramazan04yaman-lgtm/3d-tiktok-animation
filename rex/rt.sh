#!/bin/bash
# Haltungs-Test: bash rt.sh <python>
for k in 012 345; do timeout 110 $1 test2.py $k > build/r$k.log 2>&1 & done; wait; grep -hE "^(auf|[0-5] )|Error|line " build/r???.log | grep -v CUEW; ffmpeg -v error -y -i build/r_%d.jpg -vf tile=3x2 -frames:v 1 build/r.png
