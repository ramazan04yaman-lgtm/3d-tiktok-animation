#!/bin/bash
PY=/tmp/claude-0/s/671981304068/scratchpad/bv/bin/python; rm -f build/t_?.jpg; $PY test1.py $1 $3 2>&1 | grep -E "Welt|Tiere|^[A-Z] |Error|line " & $PY test1.py $2 $3 2>&1 | grep -E "^[A-Z] |Error" & wait; montage build/t_?.jpg -tile 4x -geometry 460x+3+3 build/blatt.jpg
