# Riesenkrokodil, 10,5 m (Maßstab im Film 1,15), waagerecht; gleiche Achsen wie der Spinosaurus
from spinoform import *; HS = 1.
def hk(X, Y, Z): return X, Y, Z
def kh(p): return np.asarray(p, float)
ZC = .82; L = 10.5; X0 = 5.6
HX = [.0, .06, .16, .30, .48, .75, 1.05, 1.30, 1.52, 1.78]; HT = [.03, .125, .155, .125, .115, .14, .18, .285, .30, .30]; HB = [-.04, -.06, -.07, -.045, -.02, -.05, -.03, -.05, -.08, -.14]; HW = [.09, .175, .215, .195, .185, .235, .305, .355, .41, .42]
JH = (1.56, ZC - .06); OPEN = np.radians(24); JL = 1.49
BX = [1.35, 1.75, 2.2, 2.8, 3.5, 4.4, 5.2, 6.0, 6.8, 7.8, 9.0, 10.5]
BT = [.27, .30, .33, .39, .46, .50, .50, .45, .36, .27, .17, .05]; BB = [-.22, -.28, -.32, -.40, -.50, -.56, -.55, -.46, -.33, -.22, -.13, -.03]; BW = [.36, .42, .46, .58, .74, .88, .88, .70, .47, .29, .15, .03]
HIP, KNEE, ANK, TOE = (6.10, .48, .72), (5.62, 1.02, .66), (6.12, 1.12, .24), (5.80, 1.18, .09); SHO, ELB, WRI, FIN = (3.05, .48, .66), (3.42, .92, .56), (3.12, 1.04, .22), (2.86, 1.08, .09)
def jl(X, Z): c, s = np.cos(OPEN), np.sin(OPEN); a, b = X - JH[0], Z - JH[1]; return a * c + b * s, b * c - a * s
def wjaw(u): return np.interp(u, [0, .2, .45, .70, .85, .95, 1.0], [.39, .33, .235, .165, .165, .13, .04])
def maul(X, Y, Z):
    a = X - JH[0]; g = np.clip(-a, 0, 1.7); zz = Z - JH[1]; t = np.tan(OPEN); return smax(smax(np.abs(zz + g * t * .5) - g * t * .5, np.abs(Y) - np.interp(X, HX, HW) * .76, .05), a + .02, .04)
def kroko(X, Y, Z):
    A = np.abs(Y); z = Z - ZC; h = body(X, Y, z, HX, HT, HB, HW, 2.7); h = smin(h, ell(X, A, z, (1.33, .19, .275), (.17, .085, .09)), .05); h = smin(h, ell(X, A, z, (.13, .07, .15), (.09, .065, .045)), .04)     # Augen- und Nasenhöcker
    h = smax(h, -ell(X, A, z, (1.29, .285, .275), (.05, .05, .042)), .02); h = smax(h, -ell(X, A, z, (.12, .075, .20), (.028, .022, .02)), .015); h = smin(h, ell(X, A, z, (1.56, .34, .02), (.24, .12, .20)), .10)
    for i, x in enumerate((.24, .44, .66, .90)): h = smin(h, ell(X, A, z, (x, float(np.interp(x, HX, HW)) * .86, -.02), (.09, .05, .05)), .04)
    xj, zj = jl(X, Z); u = np.clip(-xj / JL, 0, 1.); j = smax(smax(A - wjaw(u), np.maximum(-JL - xj, xj - .20), .03), zj + .02 - .03 * np.sin(u * 7), .04); j = smax(j, -np.interp(u, [0, .5, .9, 1], [.26, .15, .11, .06]) - zj, .07); j = smax(j, -ell(xj, Y, zj, (-.76, 0, .02), (.66, .16, .06)), .04); j = np.where(X < 1.85, j, 9)
    b = body(X, Y, z, BX, BT, BB, BW, 2.3); b = smax(smin(smin(b, h, .12), j, .06), -maul(X, Y, Z), .03)
    top = np.clip((z - .10) / .2, 0, 1) * np.clip((X - 1.95) / .25, 0, 1) * np.clip((9.6 - X) / 1.5, 0, 1); px, py = X / .235, A / np.maximum(np.interp(X, BX, BW), .1) * 3.6; b = b - .050 * top * (np.abs(np.sin(np.pi * px)) ** .7) * np.exp(-((py - np.round(py)) / .20)**2) * (py < 3.4)   # Panzerplatten mit Kiel
    b = b + .010 * np.cos(X * 2 * np.pi / .15) * np.clip((-z - .02) / .15, 0, 1) * np.clip((X - 1.9) / .3, 0, 1)
    l = cap(X, A, Z, HIP, KNEE, .30, .19); l = smin(l, cap(X, A, Z, KNEE, ANK, .18, .105), .08); l = smin(l, cap(X, A, Z, ANK, TOE, .10, .085), .06); a = cap(X, A, Z, SHO, ELB, .235, .15); a = smin(a, cap(X, A, Z, ELB, WRI, .145, .09), .07); a = smin(a, cap(X, A, Z, WRI, FIN, .09, .08), .05)
    for dy, ll in ((-.20, .30), (-.07, .40), (.07, .40), (.20, .32)): l = smin(l, cap(X, A, Z, (5.84, 1.18 + dy * .3, .10), (5.80 - ll, 1.18 + dy, .05), .075, .038), .035); a = smin(a, cap(X, A, Z, (2.90, 1.08 + dy * .3, .10), (2.84 - ll * .62, 1.08 + dy * .9, .05), .065, .034), .03)
    return smax(smin(smin(b, l, .12), a, .10), -Z, .012)
def attribute(v):
    x, y, z = v.T; A = np.abs(y); q = z - ZC; t, b = np.interp(x, BX, BT), np.interp(x, BX, BB); rel = (q - (t + b) / 2) / ((t - b) / 2) + .15; k = x < 1.7; rel = np.where(k, (q - .03) / .16, rel); rel = np.where((A > .95) & (z < .8), np.maximum(rel, .25), rel); xj, zj = jl(x, z)
    m = np.clip(1 - (np.minimum(maul(x, y, z), ell(xj, y, zj, (-.76, 0, .02), (.68, .18, .07))) - .010) / .018, 0, 1) * k; return rel, 0 * x, m
if __name__ == '__main__':
    t = time.time(); v, f = mesh(kroko, (-.1, -1.55, -.03), (10.6, 1.55, 1.5), float(sys.argv[1])); p, a, m = attribute(v); np.savez('build/kroko.npz', v=v.astype('f4'), f=f, pat=p.astype('f4'), pat2=a.astype('f4'), mouth=m.astype('f4')); print('kroko', len(v), round(time.time() - t, 1))
