# Prüft Schilder ohne Rohfassung: rendert je Schild ein Standbild und legt die Beschriftung darüber -> build/schilder.jpg   (python schilder.py <rest> <mod>)
import sys, subprocess; r, m = int(sys.argv[1]), int(sys.argv[2]); sys.argv = ['post.py']; exec(open('post.py').read().split('def main()')[0]); T_ = [(s, WT(s, w) + .7) for s, w, *_ in TAGS + CHIPS] + [(NS - 1, WT(NS - 1, 'spinosaurus') + .5)]; T_.sort()
for n, (s, t) in enumerate(T_):
    if n % m != r: continue
    subprocess.run([sys.executable, 'film.py', 'v', str(s), f'{(t - st[s]) / (st[s + 1] - st[s]):.4f}'], check=True, capture_output=True); im = Image.open(f'build/v/{s:02d}_0.jpg').convert('RGBA').resize((W, HH)); im.alpha_composite(overlay(t)); im.convert('RGB').resize((540, 960)).save(f'build/v/z{n:02d}.png')
