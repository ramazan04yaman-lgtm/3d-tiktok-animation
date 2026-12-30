# Platzhalterstimme (Piper) -> build/voice.wav + build/timeline.json (Wortzeiten nach Silben verteilt). python sprich.py <piper-python> <modell>
import sys, json, subprocess, wave, re, numpy as np
S = json.load(open('script.json')); SR = 44100; teile = []; t = .25; out = []; sil = lambda w: max(1, len(re.findall(r'[aeiouyäöü]+', w.lower()))) + .25 * len(w) * .3 + (1.1 if w[-1] in ',' else 0)
for i, s in enumerate(S):
    subprocess.run([sys.argv[1], '-m', 'piper', '-m', sys.argv[2], '--length-scale', '1.13', '-f', f'build/v/{i:02d}.wav'], input=s.encode(), check=True, capture_output=True)
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'build/v/{i:02d}.wav', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32); k = np.flatnonzero(np.abs(a) > .012); a = a[k[0]:k[-1]]; d = len(a) / SR
    w = s.split(); g = np.r_[0, np.cumsum([sil(x) for x in w])]; g = t + g / g[-1] * d; out.append(dict(i=i, text=s, start=t, end=t + d, words=[dict(w=x, s=round(float(g[j]), 3), e=round(float(g[j + 1]), 3)) for j, x in enumerate(w)])); teile.append((t, a)); t += d + .24
D = t + .9; v = np.zeros(int(D * SR), np.float32)
for q, a in teile: v[int(q * SR):int(q * SR) + len(a)] += a
w = wave.open('build/voice.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((v / np.abs(v).max() * .9 * 32767).astype(np.int16).tobytes()); w.close()
T = dict(duration=round(D, 3), sentences=out); json.dump(T, open('build/timeline.json', 'w'), ensure_ascii=False); json.dump(T, open('zeiten.json', 'w'), ensure_ascii=False, indent=0); print('Dauer', D, [round(x['end'] - x['start'], 1) for x in out])
