# Vierbeiner als Distanzfelder: Bärenhund (daraus per Formänderung der Wolf), Bär, Hirsch. x = Schnauze -> Schwanz, z hoch, Boden 0, Meter
import sys; sys.path.insert(0, '../hai'); from sculpt import *; import sculpt; from types import SimpleNamespace as NSp
def cap(X, Y, Z, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1); return np.sqrt((X - a[0] - t * d[0])**2 + (Y - a[1] - t * d[1])**2 + (Z - a[2] - t * d[2])**2) - (ra + (rb - ra) * t)
_q = open(sculpt.__file__).read(); exec(_q[_q.index('def mesh('):].replace('* 1.8', '* 5')); _blk = sculpt._blk  # größerer Suchabstand: dünne Beine nicht verlieren
OPEN = np.radians(24)
class F_(NSp):
    def hk(f, X, Y, Z): return 1 + (X - f.NX) / f.HS, Y / f.HS, (Z - f.ZC - f.HZ) / f.HS
    def kh(f, p): p = np.asarray(p, float); return np.stack([f.NX + (p[..., 0] - 1) * f.HS, p[..., 1] * f.HS, f.ZC + f.HZ + p[..., 2] * f.HS], -1)
    def jl(f, X, Z): c, s = np.cos(OPEN), np.sin(OPEN); a, b = X - f.JH[0], Z - f.JH[1]; return a * c + b * s, b * c - a * s
    def wjaw(f, u): return np.interp(u, [0, .3, .6, .85, .96, 1.], f.JW)
    def maul(f, X, Y, Z):
        a = X - f.JH[0]; g = np.clip(-a, 0, 1.); zz = Z - f.JH[1]; t = np.tan(OPEN); return smax(smax(np.abs(zz + g * t * .5) - g * t * .5, np.abs(Y) - np.interp(X, f.HX, f.HW) * .80, .02), a + .02, .02)
    def kopf(f, X, Y, Z):
        A = np.abs(Y); h = body(X, Y, Z, f.HX, f.HT, f.HB, f.HW, 2.2); ex, ey, ez_ = f.AUGE
        h = smin(h, ell(X, A, Z, (ex + .04, ey * .86, ez_ + .040), (.09, .05, .032)), .04); h = smin(h, ell(X, A, Z, (.80, f.BACKE, -.02), (.17, .07, .14)), .08)   # Braue, Kaumuskel
        h = smax(h, -ell(X, A, Z, (ex - .015, ey + .035, ez_), (.050, .035, .034)), .025)                                                                                   # Augenhöhle
        h = smin(h, ell(X, Y, Z, (.030, 0, f.HT[1] - .012), (.045, f.HW[1] * .82, .038)), .015); h = smax(h, -ell(X, A, Z, (.0, .030, f.HT[1] - .018), (.022, .013, .015)), .008)   # Nase
        h = smax(h, -(np.abs(Y) + np.maximum(X - .02, 0) * 2 + np.maximum(Z - .04, 0) - .004), .008)
        ox, oy, oz, oh, ow, ot = f.OHR; d = np.array(f.OHRD, float); d /= np.linalg.norm(d); q = (X - ox) * d[0] + (A - oy) * d[1] + (Z - oz) * d[2]; u = np.clip(q / oh, 0, 1); px, py, pz = X - ox - q * d[0], A - oy - q * d[1], Z - oz - q * d[2]
        s = np.array((.45, 1, -.25)); s -= d * (s @ d); s /= np.linalg.norm(s); n = np.cross(d, s); a = px * s[0] + py * s[1] + pz * s[2]; b = px * n[0] + py * n[1] + pz * n[2]; w = ow * np.sqrt(np.clip(1 - u**ot, 0, 1)) * (1 - .10 * u) + .002; b2 = b + f.OHRN * .35 * ow * (1 - (a / w)**2).clip(-1, 1)
        oq = smax(np.abs(b2) - .014, np.maximum(np.abs(a) - w, np.maximum(-q - .05, q - oh)), .008); h = smin(h, oq, .022)
        xj, zj = f.jl(X, Z); u = np.clip(-xj / f.JL, 0, 1.); j = smax(smax(A - f.wjaw(u), np.maximum(-f.JL - xj, xj - .10), .03), zj + .008, .02); j = smax(j, -(np.interp(u, [0, .4, .8, 1], f.JT)) - zj, .05); zu = smax(ell(xj, Y, zj, (-.34, 0, .000), (.29, .070, .034)), -(np.abs(Y) + np.abs(zj - .032) * .6 - .003), .012)
        j = smax(j, -ell(xj, Y, zj, (-.36, 0, .02), (.30, .068, .045)), .02); j = smin(j, zu, .006); j = np.where(X < 1.0, j, 9); return h, j, f.maul(X, Y, Z)
    def tief(f, X, Y, Z):
        A = np.abs(Y); z = Z - f.ZC; h, j, cav = (q * f.HS for q in f.kopf(*f.hk(X, Y, Z))); b = body(X, Y, z, f.BX, f.BT, f.BB, f.BW, 2.1); b = smin(b, h, .07); b = smax(smin(b, j, .035), -cav, .012)
        for c, r, k in f.MUSK: b = smin(b, ell(X, A, Z, c, r), k)
        for L, zeh in ((f.H, f.ZEH), (f.V, f.ZEV)):
            P, R = L; l = 9
            for i in range(3): l = smin(l, cap(X, A, Z, P[i], P[i + 1], *R[i]), .035 if i else .3)
            for c, r in L_muskel(P, f, L is f.V): l = smin(l, ell(X, A, Z, c, r), .05)
            x, y, zf = P[3]; pw, pl = zeh
            if f.HUF: l = smin(l, smax(cap(X, A, Z, (x + .01, y, .10), (x - .03, y, .02), .026, .042), -(np.abs(A - y) + np.maximum(X - x + .02, 0) * 1.5 - .004), .008), .02)
            else:
                l = smin(l, ell(X, A, Z, (x + .02, y, .045), (pl * .62, pw * .86, .050)), .035)
                if f.SOHLE: l = smin(l, ell(X, A, Z, (x + .13, y, .045), (.13, pw * .72, .05)), .04)
                for k, dx in ((-1.5, .16), (-.5, .0), (.5, .0), (1.5, .16)): l = smin(l, ell(X, A, Z, (x - pl * (.62 - dx), y + k * pw * .47, .038), (pl * .40, pw * .255, .036)), .012)
            b = smin(b, l, .085)
        return smax(b, -Z, .006)
    def __call__(f, X, Y, Z): return f.tief(X, Y, Z)
def L_muskel(P, f, v):
    a, b, c, d = (np.array(p, float) for p in P); s = f.MS
    if v: return [((a + b) / 2 + (0.02, .02, .02), (.10 * s, .075 * s, .15 * s)), (b + (c - b) * .28, (.065 * s, .055 * s, .12 * s))]
    return [((a + b) / 2 + (.05, .03, -.02), (.15 * s, .085 * s, .19 * s)), (b + (c - b) * .30 + (.02, 0, 0), (.065 * s, .055 * s, .11 * s))]
HUND = F_(name='hund', ZC=.95, HZ=.03, NX=.60, HS=.56, L=3.72, X0=2.26, XH=.66, XN=1.10, XT=2.56, HUF=0, SOHLE=0, MS=1.,
    HX=[.0, .03, .10, .25, .40, .48, .56, .68, .82, .95, 1.06], HT=[.035, .098, .122, .122, .130, .150, .185, .228, .240, .225, .20], HB=[-.03, -.085, -.112, -.118, -.118, -.115, -.110, -.105, -.115, -.14, -.16], HW=[.040, .078, .096, .106, .126, .152, .185, .218, .222, .205, .19],
    AUGE=(.500, .122, .128), AR=.0225, BACKE=.17, OHR=(.83, .125, .185, .20, .078, 2.6), OHRD=(.10, .42, 1.), OHRN=1, JH=(.72, -.075), JL=.665, JW=[.17, .125, .085, .068, .045, .012], JT=[.15, .10, .062, .03],
    BX=[.45, .60, .80, 1.0, 1.2, 1.45, 1.75, 2.05, 2.3, 2.5, 2.62, 2.8, 3.1, 3.45, 3.72], BT=[.12, .155, .18, .215, .25, .245, .225, .235, .215, .15, .115, .09, .072, .055, .03], BB=[-.09, -.14, -.21, -.29, -.345, -.35, -.31, -.24, -.17, -.06, .0, .0, .0, .0, .0], BW=[.10, .13, .16, .19, .225, .245, .235, .21, .18, .11, .062, .050, .042, .032, .012],
    MUSK=[((1.12, .13, .98), (.17, .10, .20), .08), ((2.24, .10, .98), (.20, .11, .17), .08)],
    V=(((1.14, .165, .84), (1.32, .200, .59), (1.235, .205, .225), (1.13, .205, .055)), ((.125, .095), (.085, .064), (.064, .058))), H=(((2.27, .13, .93), (2.09, .185, .60), (2.44, .180, .275), (2.29, .185, .055)), ((.155, .105), (.090, .052), (.050, .050))), ZEV=(.088, .115), ZEH=(.078, .105))
BAER = F_(name='baer', ZC=.98, HZ=-.02, NX=.58, HS=.54, L=2.62, X0=2.10, XH=.62, XN=1.02, XT=2.45, HUF=0, SOHLE=1, MS=1.25,
    HX=[.0, .03, .10, .22, .34, .42, .50, .66, .82, .95, 1.06], HT=[.045, .115, .140, .140, .145, .175, .225, .275, .285, .27, .25], HB=[-.03, -.095, -.128, -.135, -.135, -.130, -.125, -.125, -.14, -.17, -.19], HW=[.050, .092, .115, .128, .145, .185, .235, .285, .300, .28, .25],
    AUGE=(.445, .135, .145), AR=.021, BACKE=.22, OHR=(.82, .190, .200, .165, .098, 2.2), OHRD=(.10, .55, 1.), OHRN=1, JH=(.74, -.09), JL=.675, JW=[.21, .155, .105, .085, .055, .015], JT=[.17, .115, .075, .035],
    BX=[.42, .58, .78, .98, 1.18, 1.45, 1.75, 2.02, 2.25, 2.42, 2.52, 2.62], BT=[.13, .17, .235, .335, .345, .275, .27, .285, .24, .15, .08, .03], BB=[-.12, -.18, -.27, -.34, -.40, -.44, -.43, -.36, -.27, -.14, -.04, .0], BW=[.13, .175, .225, .27, .305, .335, .335, .315, .27, .18, .08, .02],
    MUSK=[((1.08, .18, 1.02), (.20, .13, .25), .10), ((2.08, .15, .98), (.24, .15, .22), .10)],
    V=(((1.10, .215, .84), (1.27, .245, .56), (1.17, .245, .19), (1.06, .245, .055)), ((.165, .13), (.118, .092), (.092, .08))), H=(((2.11, .18, .88), (1.93, .235, .50), (2.20, .225, .16), (2.03, .230, .055)), ((.21, .15), (.13, .090), (.085, .07))), ZEV=(.105, .115), ZEH=(.095, .11))
HIRSCH = F_(name='hirsch', ZC=1.02, HZ=.0, NX=.50, HS=.43, L=2.34, X0=1.98, XH=.53, XN=.94, XT=2.2, HUF=1, SOHLE=0, MS=.62,
    HX=[.0, .03, .10, .25, .40, .52, .62, .72, .84, .95, 1.06], HT=[.035, .085, .100, .112, .132, .160, .185, .205, .20, .17, .14], HB=[-.03, -.070, -.095, -.100, -.100, -.098, -.095, -.085, -.11, -.13, -.13], HW=[.045, .075, .085, .092, .105, .125, .145, .150, .14, .12, .11],
    AUGE=(.60, .128, .105), AR=.032, BACKE=.10, OHR=(.86, .10, .12, .30, .070, 3.), OHRD=(.35, 1., .55), OHRN=1, JH=(.78, -.075), JL=.725, JW=[.12, .085, .055, .050, .035, .01], JT=[.13, .09, .045, .025],
    BX=[.38, .50, .70, .90, 1.06, 1.3, 1.6, 1.85, 2.05, 2.18, 2.26, 2.34], BT=[.07, .085, .10, .145, .19, .185, .18, .205, .185, .12, .07, .03], BB=[-.055, -.08, -.115, -.20, -.265, -.275, -.24, -.18, -.11, -.02, .0, .0], BW=[.055, .07, .085, .115, .145, .175, .175, .16, .13, .075, .04, .012],
    MUSK=[((1.04, .09, 1.02), (.13, .07, .17), .07), ((1.96, .08, 1.02), (.18, .085, .16), .08)],
    V=(((1.04, .10, .88), (1.17, .125, .68), (1.12, .125, .385), (1.085, .125, .05)), ((.085, .055), (.045, .030), (.024, .025))), H=(((1.98, .09, .98), (1.83, .130, .72), (2.09, .115, .47), (2.03, .12, .05)), ((.12, .07), (.055, .034), (.027, .026))), ZEV=(.04, .05), ZEH=(.04, .05))
ALLE = dict(hund=HUND, baer=BAER, hirsch=HIRSCH)
def attribute(f, v):  # mouth = nacktes Maul, nase = Nasenspiegel/Lidrand
    x, y, z = v.T; X, Y, Z = f.hk(x, y, z); k = X < .80; xj, zj = f.jl(X, Z)
    m = np.clip(1 - (np.minimum(f.maul(X, Y, Z), ell(xj, Y, zj, (-.36, 0, .02), (.31, .074, .05))) - .004) / .012, 0, 1) * k; ex, ey, ez_ = f.AUGE
    n = np.clip(1.6 - ell(X, Y, Z, (.012, 0, f.HT[1] - .02), (.050, f.HW[1] * .86, .044)) / .008, 0, 1) if not f.HUF else np.clip(1.6 - ell(X, Y, Z, (.0, 0, .03), (.045, .06, .05)) / .008, 0, 1); n = np.maximum(n, np.clip(1.5 - (np.sqrt((X - ex)**2 + (np.abs(Y) - ey)**2 + (Z - ez_)**2) - f.AR * 1.05) / .009, 0, 1)); return m, n
if __name__ == '__main__':
    for n in sys.argv[2:]:
        t = time.time(); f = ALLE[n]; v, fa = mesh(f, (-.12, -.52, -.012), (f.L + .08, .52, 1.62), float(sys.argv[1])); m, a = attribute(f, v); np.savez(f'build/{n}.npz', v=v.astype('f4'), f=fa, mouth=m.astype('f4'), nase=a.astype('f4')); print(n, len(v), round(time.time() - t, 1), flush=True)
