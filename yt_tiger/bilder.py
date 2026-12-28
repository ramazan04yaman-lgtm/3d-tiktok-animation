# 3D-Bilder des Entwurfs: python bilder.py <rest> <mod> (läuft im Ordner tiger2)
import sys, os; HIER = os.path.abspath(os.path.dirname(__file__)); r_, m_ = int(sys.argv[1]), int(sys.argv[2]); os.chdir(HIER + '/../tiger2'); sys.path[:0] = ['.', HIER]
from text import K as TX, BK; sys.argv = ['film.py', 'n']; exec(open('film.py').read()); R = bpy.context.scene.render; R.resolution_x, R.resolution_y = 640, 360; OUT = HIER + '/build/b'; os.makedirs(OUT, exist_ok=True)
def richtung(X): v = X.kopfp(0.) - X.kopfp(1.); v[2] = 0; v /= np.linalg.norm(v) + 1e-9; s = A3(-v[1], v[0], 0); return v, (s if s[1] < 0 else -s)
def kam(n, e):
    X = K if n == 'kind' else T; v, s = richtung(X); c = X.welt((1.9, 0, .60)); h = X.kopfp(.45); g = lambda p: (p.__setitem__(2, max(p[2], W.h(p[0], p[1]) + .22)), p)[1]
    if n in ('kopf', 'kind'): q = X.sc if n == 'kind' else 1.; look(ca, g(h + v * 1.2 * q + s * (2.2 - .4 * e) * q + A3(0, 0, .18)), h - v * .15 * q, 42, 0, 6)
    elif n == 'front': look(ca, g(h + v * (3.0 - .5 * e) + s * .7 + A3(0, 0, .10)), h + A3(0, 0, -.12), 45, 0, 6)
    elif n == 'profil': look(ca, g(c + s * (5.0 - .5 * e) + A3(0, 0, .25)), c, 34, 0, 8)
    elif n == 'seite': look(ca, g(c + s * 4.6 + v * (1.6 - e) + A3(0, 0, -.1)), c + v * .4, 32, 0, 8)
    elif n == 'weit': look(ca, g(c + s * (9. - e) + v * 2 + A3(0, 0, 1.6)), c + A3(0, 0, .5), 30, 0, 9)
    elif n == 'pfote': p = pfote(-1 if s @ (pfote(-1) - pfote(1)) > 0 else 1); look(ca, g(p + v * (1.5 - .2 * e) + s * 1.5 + A3(0, 0, .12)), p + A3(0, 0, .05), 42, 0, 6)
    a, b = np.array(ca.location)[:2], (h if n != 'pfote' else p)[:2]; d = b - a  # Gras vor der Kamera weg
    if W.an:
        q = W.hp - a; u = np.clip(q @ d / (d @ d), 0, .9); weg = np.hypot(*(q - u[:, None] * d).T) < .35 + .5 * (1 - u)
        for o, w_ in zip(W.hoch, weg): o.hide_render = True if w_ else o.hide_render
JOBS = [(i, k[2], j) for i, k in enumerate(TX) if k[2][0] == '3d' for j in range(k[2][5])]; JOBS = [J_ for J_ in JOBS if J_[0] % m_ == r_]; JOBS.sort(key=lambda x: (x[2] > 0, x[0], x[2]))
STR = next(i for i, k in enumerate(TX) if 'Fehlen noch' in k[1])
for i, b, j in JOBS:
    p = f'{OUT}/{BK[i]}_{j:03d}.jpg'
    if os.path.exists(p): continue
    k, n = b[1], b[5]; e = j / max(1, n - 1); t = (b[2] + (b[3] - b[2]) * e) * DUR[k]; tmp = f'{OUT}/tmp{r_}.jpg'; T.farbe = (lambda q: Tier.farbe(T, 1)) if i > STR and k not in (3, 13) else (lambda q: Tier.farbe(T, q)); bild(k, t, None, True); (AT.neu(), kam(b[4], e)) if b[4] else None; bpy.context.view_layer.update(); shot(tmp); nach(k, t, tmp) if k != 8 else None
    if len(b) > 6: A = np.asarray(Image.open(tmp).convert('RGB'), float) / 255; A = A**1.25 * np.array((.42, .60, .92)); Image.fromarray((np.clip(A, 0, 1) * 255).astype('u1')).save(tmp, quality=92)
    os.replace(tmp, p); print('bild', i, j, flush=True)
print('fertig', flush=True)
