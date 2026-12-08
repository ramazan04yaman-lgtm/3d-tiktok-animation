# Platzhalter-Zeitachse ohne Stimme: Wortdauern aus Silbenlänge geschätzt (Felix-Tempo)
import json, subprocess, re
sents = json.load(open('script.json')); ws = []; t = 0.0
for s in sents:
    words = s.split()
    for k, w in enumerate(words):
        core = re.sub(r'[^A-Za-zÄÖÜäöüß0-9]', '', w); d = 0.09 + 0.043 * len(core)
        ws.append({'w': w, 's': t, 'e': t + d}); t += d + 0.045
        if w[-1] in ',;:': t += 0.2
    t += 0.4
json.dump(ws, open('build/el/words.json', 'w'), ensure_ascii=False)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', str(t + 0.5), '-q:a', '9', 'build/el/el.mp3'], check=True)
print('dauer', round(t, 1), 'woerter', len(ws))
