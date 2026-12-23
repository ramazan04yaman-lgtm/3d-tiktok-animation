# Triceratops, 8,2 m: x = vom Schnabel nach hinten, y seitlich, z hoch
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hai')); from sculpt import *
from rexform import cap
HX = [.0, .10, .28, .55, .85, 1.15, 1.45, 1.75]; HT = [1.42, 1.62, 1.76, 1.86, 2.02, 2.16, 2.18, 2.05]; HB = [1.22, 1.12, 1.10, 1.12, 1.10, 1.08, 1.12, 1.25]; HW = [.03, .10, .17, .25, .36, .47, .50, .42]
BX = [1.5, 1.9, 2.4, 3.0, 3.8, 4.6, 5.3, 5.9, 6.4, 7.0, 7.6, 8.2]; BT = [2.10, 2.20, 2.42, 2.66, 2.88, 2.98, 2.92, 2.62, 2.22, 1.80, 1.50, 1.30]; BB = [1.30, 1.20, 1.08, .98, .90, .92, 1.08, 1.32, 1.36, 1.28, 1.20, 1.18]; BW = [.42, .50, .66, .86, 1.04, 1.08, .94, .66, .42, .25, .13, .03]
HIP, KNEE, ANK, TOE = (5.35, .58, 2.10), (4.98, .74, 1.22), (5.38, .72, .52), (5.20, .72, .14)
SHO, ELB, WRI, FIN = (2.85, .62, 1.75), (3.22, .84, 1.15), (3.02, .80, .48), (2.88, .80, .13)
FC, FA = np.array((1.98, 0, 2.42)), np.radians(52)   # Nackenschild: Mitte, Neigung
def schild(X, A, Z):
    a, b = X - FC[0], Z - FC[2]; u = a * np.cos(FA) + b * np.sin(FA); n = -a * np.sin(FA) + b * np.cos(FA) + .20 * A**2 - .10 * u**2
    ang = np.arctan2(u, A); r = np.sqrt((u / .98)**2 + (A / 1.12)**2) - .025 * np.cos(ang * 13); return smax(np.abs(n) - (.055 + .05 * np.clip(1 - r, 0, 1)), (r - 1) * .95, .06), u, r
def kopf(X, Y, Z):
    A = np.abs(Y); h = body(X, Y, Z, HX, HT, HB, HW, 2.3)
    h = smin(h, cap(X, A, Z, (.02, 0, 1.45), (.10, 0, 1.18), .06, .05), .08)                                  # Hakenschnabel
    h = smax(h, -ell(X, A, Z, (.34, .24, 1.55), (.17, .07, .13)), .06)                                       # Nasenöffnung
    h = smin(h, ell(X, A, Z, (1.02, .36, 2.02), (.24, .15, .17)), .10)                                        # Hornsockel
    h = smin(h, ell(X, A, Z, (1.42, .54, 1.28), (.17, .12, .12)), .10); h = smin(h, cap(X, A, Z, (.65, .24, 1.30), (1.5, .50, 1.38), .07, .10), .08)   # Wangenhorn, Wange
    h = smax(h, -(np.abs(Z - 1.27 - .10 * np.sin(X * 2.2)) - .012 + 9 * np.maximum(X - .98, 0) + 9 * np.maximum(.30 - A - 9 * (X < 9), 0) * 0), .03) if False else h + .020 * np.exp(-((Z - 1.27 - .09 * np.sin(X * 2.2)) / .022)**2) * (X < 1.0)       # Maulspalte
    h = smax(h, -ell(X, A, Z, (1.03, .475, 1.78), (.07, .06, .055)), .03)
    s, u, r = schild(X, A, Z); return smin(h, s, .14)
def rumpf(X, Y, Z):
    A = np.abs(Y); b = body(X, Y, Z, BX, BT, BB, BW, 2.2); b = smin(b, ell(X, A, Z, (3.0, .60, 1.95), (.55, .38, .65)), .22); b = b + .014 * np.sin((X - .2 * Z) * 11) * np.exp(-((X - 4.1) / .7)**2) * np.exp(-((Z - 1.9) / .5)**2)
    return b + .012 * np.sin((X + .3 * Z) * 20) * np.clip((X - 2.0) / .2, 0, 1) * np.clip((2.7 - X) / .2, 0, 1)
def hinter(X, Y, Z):
    A = np.abs(Y); l = cap(X, A, Z, HIP, KNEE, .60, .37); l = smin(l, ell(X, A, Z, (5.15, .72, 1.75), (.50, .34, .62)), .16); l = smin(l, cap(X, A, Z, KNEE, ANK, .33, .21), .12); l = smin(l, cap(X, A, Z, ANK, TOE, .21, .24), .10)
    for dy, dx in ((-.17, .16), (-.06, .24), (.07, .24), (.18, .15)): l = smin(l, ell(X, A, Z, (5.12 - dx, .72 + dy, .10), (.13, .085, .11)), .04)
    return l
def vorder(X, Y, Z):
    A = np.abs(Y); l = cap(X, A, Z, SHO, ELB, .44, .29); l = smin(l, cap(X, A, Z, ELB, WRI, .27, .19), .10); l = smin(l, cap(X, A, Z, WRI, FIN, .19, .21), .08)
    for dy, dx in ((-.14, .12), (0, .19), (.14, .12)): l = smin(l, ell(X, A, Z, (2.82 - dx, .80 + dy, .09), (.11, .08, .10)), .04)
    return l
def tri(X, Y, Z): b = smin(rumpf(X, Y, Z), kopf(X, Y, Z), .16); b = smin(b, hinter(X, Y, Z), .16); return smax(smin(b, vorder(X, Y, Z), .16), -Z, .02)
def tri_attr(v):
    x, y, z = v.T; A = np.abs(y); c = np.interp(x, BX, (np.array(BT) + np.array(BB)) / 2); hh = np.interp(x, BX, (np.array(BT) - np.array(BB)) / 2); s, u, r = schild(x, A, z); f = np.clip(1 - s / .06, 0, 1)
    rel = np.where(x < 1.5, (z - 1.62) / .42, (z - c) / hh); rel = np.where((z < 1.5) & (A > .45) & (x > 2.2), np.minimum(rel, -.2), rel); rel = rel * (1 - f) + f * .5
    fl = np.exp(-(((A - .56) / .26)**2 + ((u - .22) / .30)**2)) + .8 * np.exp(-((r - .97) / .07)**2); return rel, fl * f, np.zeros(len(v))
if __name__ == '__main__':
    import time; t = time.time(); v, f = mesh(tri, (-.12, -1.4, -.04), (8.4, 1.4, 3.6), float(sys.argv[1])); p, e, m = tri_attr(v); np.savez('build/tri.npz', v=v.astype('f4'), f=f, pat=p.astype('f4'), pat2=e.astype('f4'), mouth=m.astype('f4')); print(len(v), round(time.time() - t, 1), 's')
