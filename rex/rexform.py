# T-Rex, 12,5 m: Form als Distanzfeld. x = von der Schnauze nach hinten, y seitlich, z hoch (Boden = 0)
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hai')); from sculpt import *
def cap(X, Y, Z, a, b, ra, rb, k=1.0):  # Kegel-Kapsel
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1); return np.sqrt((X - a[0] - t * d[0])**2 + (Y - a[1] - t * d[1])**2 + (Z - a[2] - t * d[2])**2) - (ra + (rb - ra) * t)
HX = [.0, .06, .18, .40, .68, .92, 1.15, 1.38, 1.6]; H0 = 4.62
HT = [.27, .39, .46, .50, .55, .61, .62, .55, .38]; HB = [-.10, -.13, -.13, -.08, -.15, -.13, -.18, -.26, -.24]; HW = [.155, .205, .235, .245, .28, .37, .47, .47, .35]
HS = 1.22  # Kopf-Maßstab
def hk(X, Y, Z): return 1.6 + (X - 1.6) / HS, Y / HS, H0 + (Z - H0) / HS  # Welt -> Kopfkoordinaten
def kh(p): p = np.asarray(p, float); return np.stack([1.6 + (p[..., 0] - 1.6) * HS, p[..., 1] * HS, H0 + (p[..., 2] - H0) * HS], -1)
JH = (1.30, H0 - .16); OPEN = np.radians(26); JL = 1.17
BX = [1.3, 1.65, 2.1, 2.7, 3.4, 4.2, 5.0, 5.7, 6.4, 7.2, 8.2, 9.4, 10.8, 12.5]
BT = [5.20, 5.32, 5.22, 4.85, 4.72, 4.76, 4.82, 4.78, 4.62, 4.40, 4.17, 3.98, 3.86, 3.78]; BB = [4.40, 4.08, 3.68, 3.05, 2.52, 2.36, 2.42, 2.66, 2.95, 3.16, 3.30, 3.44, 3.58, 3.70]; BW = [.40, .50, .58, .72, .86, .95, .88, .76, .64, .53, .39, .25, .14, .04]
HIP, KNEE, ANK, TOE = (5.55, .55, 3.72), (4.78, .78, 2.15), (5.72, .74, 1.12), (5.20, .74, .24)
SHO, ELB, WRI = (3.05, .70, 3.02), (3.42, .86, 2.58), (3.0, .80, 2.34)
def jl(X, Z): c, s = np.cos(OPEN), np.sin(OPEN); a, b = X - JH[0], Z - JH[1]; return a * c + b * s, b * c - a * s  # Kieferkoordinaten
def kopf(X, Y, Z):
    A = np.abs(Y); z = Z - H0
    h = body(X, Y, z, HX, HT, HB, HW, 2.7)
    h = smax(h, -ell(X, A, z, (.60, .34, .24), (.21, .115, .12)), .05)                      # Vertiefung vor dem Auge
    h = smax(h, -ell(X, A, z, (1.16, .52, .16), (.10, .10, .13)), .06)
    h = smin(h, ell(X, A, z, (.87, .315, .485), (.19, .085, .06)), .05); h = smin(h, ell(X, A, z, (1.10, .37, .43), (.14, .07, .055)), .05)  # Brauenwulst
    h = smin(h, cap(X, A, z, (.16, .13, .42), (.78, .19, .515), .05, .06), .05)            # Nasenkante
    for x0 in (.26, .40, .54, .68): h = smin(h, ell(X, Y, z, (x0, 0, .485 + .07 * x0), (.06, .055, .04)), .05)
    h = smin(h, cap(X, A, z, (.10, .17, -.03), (1.0, .35, -.05), .05, .055), .06)               # Lippenwulst
    h = smin(h, ell(X, A, z, (1.30, .33, .10), (.24, .17, .26)), .12)                        # Kaumuskel
    h = smax(h, -ell(X, A, z, (.90, .385, .375), (.06, .055, .048)), .03); h = smax(h, -ell(X, A, z, (.11, .195, .28), (.05, .035, .03)), .025)
    xj, zj = jl(X, Z); u = np.clip(-xj / JL, 0, 1.1); wj = (.37 - .19 * u) * np.sqrt(np.clip(1 - np.clip((u - .8) / .2, 0, 1)**2.2, 0, 1)) + .01
    j = smax(smax(np.maximum(A - wj, -JL - xj), zj + .015 - .03 * np.sin(u * 3), .05), -(.33 - .13 * u) - zj, .10); j = np.maximum(j, xj - .28)
    j = smax(j, -ell(xj, Y, zj, (-.62, 0, .02), (.52, .17, .10)), .05); j = np.where(X < 1.75, j, 9)
    return h, j, maul(X, Y, Z)
def maul(X, Y, Z):
    A = np.abs(Y)
    a = X - JH[0]; g = np.clip(-a, 0, 1.3); zz = Z - JH[1]; t = np.tan(OPEN); cav = smax(smax(np.abs(zz + .02 - .02 * g + g * t * .47) - g * t * .53, A - .30 + .05 * g, .05), a + .03, .04); return cav
def rex(X, Y, Z):
    A = np.abs(Y); h, j, cav = (q * HS for q in kopf(*hk(X, Y, Z)))
    b = body(X, Y, Z, BX, BT, BB, BW, 2.15); b = smin(b, h, .16); b = smin(b, j, .07); b = smax(b, -cav, .03)
    # Muskeln am Rumpf
    b = smin(b, ell(X, A, Z, (3.05, .56, 3.25), (.48, .30, .55)), .22); b = smin(b, cap(X, A, Z, (3.25, .62, 3.35), (3.75, .55, 4.35), .20, .13), .18)
    b = smin(b, cap(X, A, Z, (1.75, .30, 4.72), (2.9, .50, 3.9), .17, .22), .16); b = smin(b, cap(X, A, Z, (6.0, .36, 3.75), (8.3, .24, 3.78), .34, .12), .2)
    b = b + .012 * np.sin((X + .35 * Z) * 17) * np.clip((X - 1.7) / .3, 0, 1) * np.clip((2.9 - X) / .5, 0, 1) * np.clip((4.6 - Z) / .5, 0, 1)   # Halsfalten
    b = b + .018 * np.sin((X - .25 * Z) * 14) * np.exp(-((X - 4.3) / .7)**2) * np.exp(-((Z - 3.35) / .5)**2)                                       # Rippen
    # Beine
    l = cap(X, A, Z, HIP, KNEE, .66, .39); l = smin(l, ell(X, A, Z, (5.15, .72, 3.15), (.62, .40, .85)), .22); l = smin(l, ell(X, A, Z, (5.75, .62, 3.2), (.42, .32, .75)), .2)
    l = smin(l, cap(X, A, Z, KNEE, ANK, .36, .19), .14); l = smin(l, ell(X, A, Z, (5.12, .80, 1.90), (.36, .27, .48)), .14); l = smin(l, ell(X, A, Z, (4.70, .80, 2.15), (.20, .20, .24)), .1)
    l = smin(l, cap(X, A, Z, ANK, TOE, .195, .19), .1); l = smin(l, ell(X, A, Z, (5.78, .74, 1.10), (.17, .15, .19)), .08)
    l = smin(l, ell(X, A, Z, (5.14, .74, .13), (.30, .27, .15)), .1)
    for dy, L in ((-.30, .60), (0, .78), (.30, .62)):
        e = (5.10 - L, .74 + dy, .10); m = (5.10 - L * .5, .74 + dy * .62, .20); l = smin(l, cap(X, A, Z, (5.12, .74 + dy * .2, .17), m, .15, .115), .06); l = smin(l, cap(X, A, Z, m, e, .115, .085), .05)
        for q in (.35, .68, .95): l = smin(l, ell(X, A, Z, (5.10 - L * q, .74 + dy * q, .115), (.10, .10, .11)), .03)
    l = smin(l, cap(X, A, Z, (5.42, .66, .34), (5.55, .56, .16), .08, .05), .05); b = smin(b, l, .2)
    # Arme
    r = cap(X, A, Z, SHO, ELB, .17, .105); r = smin(r, ell(X, A, Z, (3.18, .80, 2.84), (.14, .11, .19)), .06); r = smin(r, cap(X, A, Z, ELB, WRI, .10, .065), .05)
    for dy in (-.045, .05): r = smin(r, cap(X, A, Z, WRI, (2.78, .79 + dy * 1.4, 2.20), .05, .033), .03)
    b = smin(b, cap(X, A, Z, (4.9, .80, 3.75), (4.62, .86, 2.45), .17, .11), .10); b = smin(b, cap(X, A, Z, (5.55, .84, 3.7), (5.2, .90, 2.45), .17, .09), .10)  # Schenkelstränge
    b = smin(b, cap(X, A, Z, (1.55, .36, 4.95), (3.1, .52, 4.45), .13, .15), .10); b = smin(b, r, .09); return smax(b, -Z, .02)
def rex_attr(v):
    x, y, z = v.T; A = np.abs(y); c = np.interp(x, BX, (np.array(BT) + np.array(BB)) / 2); hh = np.interp(x, BX, (np.array(BT) - np.array(BB)) / 2)
    X, Y, Z = hk(x, y, z); a = np.abs(Y); k = x < 1.5; rel = np.where(k, (Z - H0 - .16) / .30, (z - c) / hh); leg = (A > .45) & (z < 3.1) & (x > 4.2) & (x < 6.6); rel = np.where(leg, np.minimum(rel, -.1 + .25 * (z - 2)), rel)
    xj, zj = jl(X, Z); m = np.clip(1 - (np.minimum(maul(X, Y, Z), ell(xj, Y, zj, (-.62, 0, .02), (.54, .20, .12))) - .012) / .02, 0, 1) * k
    return rel, np.exp(-(((X - .9) / .22)**2 + ((a - .36) / .12)**2 + ((Z - H0 - .38) / .13)**2)) * k, m
if __name__ == '__main__':
    import time; t = time.time(); h = float(sys.argv[1]); v, f = mesh(rex, (-.5, -1.45, -.04), (12.7, 1.45, 5.7), h); p, e, m = rex_attr(v)
    keep = v; np.savez('build/rex.npz', v=v.astype('f4'), f=f, pat=p.astype('f4'), pat2=e.astype('f4'), mouth=m.astype('f4')); print(len(v), round(time.time() - t, 1), 's')
