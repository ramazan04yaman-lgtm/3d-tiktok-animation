# Oktopus als Distanzfeld: Kopf + Mantel oben (z), acht Arme liegen strahlenförmig in der xy-Ebene; vorne = -x  ->  build/krake.npz
import sys; sys.path.insert(0, '../hai'); from sculpt import *
L = 3.0; PHI = (np.arange(8) + .5) * np.pi / 4; RB = .150
def rad(s): return RB * (1 - np.clip(s / L, 0, 1))**.80 * (1 - .12 * np.exp(-((s - .25) / .2)**2)) + .017
MZ = .60  # ab hier beginnt der Mantel (biegsam)
def f(X, Y, Z):
    R = np.hypot(X, Y); th = np.arctan2(Y, X); d = np.full(X.shape, 9.)
    for p in PHI:  # Arme
        c, s = np.cos(p), np.sin(p); a = X * c + Y * s; b = -X * s + Y * c; u = np.clip(a, 0, L); r = rad(u); q = np.sqrt((a - u)**2 + (b / 1.08)**2 + Z**2) - r; d = smin(d, q, .035)
    k = np.abs(((th - PHI[0]) / (np.pi / 4) + .5) % 1 - .5) * 2  # 0 = auf dem Arm, 1 = Mitte dazwischen
    web = np.maximum(np.abs(Z - .02) - .020, R - (.98 - .36 * k**.8)); d = smin(d, web, .07)
    d = smin(d, ell(X, Y, Z, (0, 0, .06), (.40, .40, .17)), .10); d = smin(d, ell(X, Y, Z, (.0, 0, .30), (.25, .27, .27)), .12)
    for sd in (-1, 1): d = smin(d, ell(X, Y, Z, (-.05, sd * .215, .47), (.150, .125, .145)), .06)
    m = ell(X, Y, Z, (.03, 0, 1.00), (.38, .43, .47)); m = smin(m, ell(X, Y, Z, (.05, 0, 1.24), (.31, .35, .30)), .15); d = smin(d, m, .13)
    si = np.clip((Z - .42) / .3, 0, 1); d = smin(d, np.sqrt((X + .25 + .10 * (1 - si))**2 + (Y - .16)**2 + (Z - (.42 + .3 * si))**2) - .060, .05)  # Atemrohr
    for sd in (-1, 1): d = smax(d, -(np.sqrt((X + .075)**2 + (Y - sd * .355)**2 / .9 + (Z - .485)**2 * 1.9) - .066), .022)  # Augenhöhle
    d = smax(d, -(np.sqrt((X + .37)**2 + (Y - .16)**2 + (Z - .40)**2) - .040), .03); return d
if __name__ == '__main__':
    v, fa = mesh(f, (-3.15, -3.15, -.32), (3.15, 3.15, 1.85), .0155); print(len(v), len(fa)); np.savez('build/krake.npz', v=v.astype('f4'), f=fa.astype('i4'))
