#!/bin/bash
# Vorschau: bash vor.sh <python> "<szenen A>" "<szenen B>" <anteile>   -> build/v.png (Zeile = Szene)
rm -f build/v/*.jpg; n=0; for k in "$2" "$3"; do n=$((n+1)); timeout 115 "$1" film.py v $k $4 > build/v$n.log 2>&1 & done; wait
grep -hE "Error|line " build/v[12].log | grep -v CUEW; "$1" - <<'P'
import glob; from PIL import Image
f = sorted(glob.glob('build/v/*.jpg')); s = sorted({x[-8:-6] for x in f}); n = max(int(x[-5]) for x in f) + 1; B = Image.new('RGB', (n * 270 * 2, (len(s) + 1) // 2 * 480))
for x in f: i = s.index(x[-8:-6]); B.paste(Image.open(x).resize((270, 480)), ((i % 2) * n * 270 + int(x[-5]) * 270, i // 2 * 480))
B.save('build/v.png'); print(s, len(f))
P
