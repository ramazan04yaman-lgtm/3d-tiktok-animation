# Platzhalterstimme (Piper, frei) -> build/v/NN.wav + build/zeit.json     python sprich.py <piper-python> <modell>
import sys, subprocess, json, os, wave; from text import K, VK
os.makedirs('build/v', exist_ok=True); Z = []; t = .3
open('build/alle.txt', 'w').write('\n'.join(k[1] for k in K))
for i, k in enumerate(K):
    p = f'build/v/{VK[i]}.wav'; subprocess.run([sys.argv[1], '-m', 'piper', '-m', sys.argv[2], '--length-scale', '1.08', '--sentence-silence', '0.22', '-f', p], input=k[1].encode(), check=True, capture_output=True) if not os.path.exists(p) else None
    w = wave.open(p); d = w.getnframes() / w.getframerate(); neu = i + 1 < len(K) and K[i + 1][0] != k[0]; L = d + (1.0 if neu else .28); L = max(L, 1.5); Z.append([round(t, 3), round(L, 3)]); t += L
json.dump(Z, open('build/zeit.json', 'w')); print('Dauer', round(t, 1), 'Wörter', sum(len(k[1].split()) for k in K), 'längste', max(z[1] for z in Z), 'Bilder', sum(k[2][5] for k in K if k[2][0] == '3d'))
