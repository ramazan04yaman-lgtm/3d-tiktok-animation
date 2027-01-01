# mp3 (Felix) -> build/voice.wav + build/timeline.json     Nutzung: python stimme.py datei.mp3
import sys, os, json, re, subprocess, difflib, numpy as np; from faster_whisper import WhisperModel
src = sys.argv[1]; sents = json.load(open('script.json')); mine = [w for s in sents for w in s.split()]; nm = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-f', 'f32le', '-ar', '16000', '-ac', '1', '-'], capture_output=True, check=True).stdout; ton = np.frombuffer(roh, np.float32)
segs, _ = WhisperModel('small', compute_type='int8', cpu_threads=4).transcribe(ton, language='de', word_timestamps=True, condition_on_previous_text=False); hw = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
out = [None] * len(mine)
for a, b, n in difflib.SequenceMatcher(None, [nm(w) for w in mine], [nm(w[0]) for w in hw], autojunk=False).get_matching_blocks():
    for k in range(n): out[a + k] = hw[b + k][1:]
miss = [mine[i] for i, o in enumerate(out) if o is None]; print('nicht direkt erkannt:', miss)
i = 0
while i < len(out):  # Lücken anteilig nach Wortlänge füllen
    if out[i] is None:
        j = i
        while j < len(out) and out[j] is None: j += 1
        a = out[i - 1][1] if i else 0.; b = out[j][0] if j < len(out) else hw[-1][2]; L = [len(w) + 1 for w in mine[i:j]]; p = a
        for k, l in zip(range(i, j), L): q = p + max(b - a, .1 * len(L)) * l / sum(L); out[k] = (p, q); p = q
        i = j
    else: i += 1
json.dump([dict(w=w, s=float(o[0]), e=float(o[1])) for w, o in zip(mine, out)], open('build/words.json', 'w'), ensure_ascii=False)
subprocess.run([sys.executable, '../dachs/voice_import.py', src, 'build/words.json', 'build'], check=True, env=dict(os.environ, SPEED='1.0', MAXGAP_S='0.45', MAXGAP_W='0.3'))
# Wörter ohne messbare Länge bekommen Platz vor sich (sonst fehlt ihr Untertitel)
T = json.load(open('build/timeline.json')); pe = 0.
for s in T['sentences']:
    for w in s['words']:
        if w['e'] - w['s'] < .08: w['s'] = max(pe, w['e'] - .2)
        pe = w['e']
    s['start'] = s['words'][0]['s']
json.dump(T, open('build/timeline.json', 'w'), ensure_ascii=False, indent=1)
# Satzanfänge: liegt am erkannten Anfang noch Stille, erst beim hörbaren Einsatz beginnen
import wave
f = wave.open('build/voice.wav'); sr, ch = f.getframerate(), f.getnchannels(); x = np.frombuffer(f.readframes(f.getnframes()), np.int16).reshape(-1, ch)[:, 0] / 32768
laut = lambda t: 20 * np.log10(np.sqrt(np.mean(x[int(t * sr):int((t + .02) * sr)]**2)) + 1e-6) > -42
for s in T['sentences']:
    w = s['words'][0]; q = np.arange(w['s'], w['e'] - .1, .02); L = [laut(t) for t in q]; still = [k for k in range(len(q) - 4) if not any(L[k:k + 5])]
    if still:
        k = still[-1] + 5; n = float(q[min(k, len(q) - 1)]) - .03
        if n - w['s'] > .12: print('Satz', s['i'], w['w'], round(w['s'], 2), '->', round(n, 2)); w['s'] = s['start'] = n
json.dump(T, open('build/timeline.json', 'w'), ensure_ascii=False, indent=1)
