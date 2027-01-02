#!/bin/bash
# Endgültiges Video rechnen (oder nach Unterbrechung fortsetzen) und zusammensetzen. Nutzung: bash start.sh <python>
cd "$(dirname "$0")"; export SK=67 SP=5 FPS=24 DIR_=build/film; bash weiter.sh "$1"; pgrep -f "bash ende.sh" >/dev/null || (setsid nohup bash ende.sh "$1" > build/ende.log 2>&1 &)
