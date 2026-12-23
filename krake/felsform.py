# Felsblock mit kleinem Loch und Höhle dahinter -> build/fels.npz   (Loch bei (0,0,0), Höhle nach +x)
import sys; sys.path.insert(0, '../hai'); from sculpt import *; from scipy.ndimage import map_coordinates
g = np.random.default_rng(12).random((24, 24, 24))
def ns(X, Y, Z, s): return map_coordinates(g, [np.asarray(q) * s + 11.3 for q in (X, Y, Z)], order=3, mode='grid-wrap') - .5
def f(X, Y, Z):
    d = ell(X, Y, Z, (1.75, 0, -.1), (1.85, 2.3, 1.75)); d = smin(d, ell(X, Y, Z, (2.2, 1.5, .5), (1.5, 1.3, 1.6)), .3); d = smin(d, ell(X, Y, Z, (1.3, -1.6, -.8), (1.2, 1.2, .9)), .25)
    n = ns(X, Y, Z, 1.1) * .75 + ns(X, Y, Z, 2.7) * .34 + ns(X, Y, Z, 6.3) * .13 + ns(X, Y, Z, 14) * .05; d = d + n * (.35 + .65 * np.clip(np.sqrt(Y**2 + Z**2 + X**2) / .8, 0, 1))
    q = np.hypot(Y, Z) + ns(X, Y, Z, 5) * .05; u = X; r = .17 + .09 * np.exp(-((u + .02) / .16)**2) + .55 * np.clip((u - .35) / .5, 0, 1); h = np.maximum(q - r, np.maximum(u - 1.5, -u - .9)); return smax(d, -h, .06)
if __name__ == '__main__': v, fa = mesh(f, (-.8, -3.1, -2.1), (4.1, 3.1, 2.4), .035); print(len(v)); np.savez('build/fels.npz', v=v.astype('f4'), f=fa.astype('i4'))
