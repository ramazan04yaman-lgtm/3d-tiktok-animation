#!/bin/bash
# Startet den Render (falls er nicht läuft) und macht beim nächsten fehlenden Bild weiter. Nutzung: bash weiter.sh <python mit bpy>
cd "$(dirname "$0")"; pgrep -f "film.py f" >/dev/null && { echo läuft schon; exit; }
"$1" - <<'P'
import glob, os; from PIL import Image
for f in sorted(glob.glob('build/film/??_*.jpg'), key=os.path.getmtime)[-20:]:
    try: Image.open(f).load()
    except Exception: os.remove(f); print('kaputt, neu:', f)
P
for k in 0 1; do setsid nohup "$1" film.py f $k 2 > build/f$k.log 2>&1 & done; echo gestartet
