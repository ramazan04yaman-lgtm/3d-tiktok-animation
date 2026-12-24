# Hydra als Distanzfeld: 1) Hals mit Kopf (x = von der Schnauze nach hinten, gerade)  2) Körper mit vier Beinen, Schwanz und Halsstümpfen (vorne = -x, Boden = 0)
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hai')); from sculpt import *
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def cap(X, Y, Z, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1); return np.sqrt((X - a[0] - t * d[0])**2 + (Y - a[1] - t * d[1])**2 + (Z - a[2] - t * d[2])**2) - (ra + (rb - ra) * t)
LN = 6.4; LS = 12.5  # Länge Hals mit Kopf / ganze Schlange
HX = [.0, .05, .16, .34, .55, .75, .95, 1.2, 1.6, 2.0]; HT = [.05, .115, .150, .155, .205, .245, .235, .195, .165, .13]; HB = [-.02, -.035, -.04, -.035, -.045, -.06, -.13, -.175, -.165, -.13]; HW = [.065, .110, .135, .145, .200, .270, .285, .215, .160, .12]
JH = (.90, -.055); OPEN = np.radians(34); JL = .85
def rad(x, schlange=False):
    r = .160 + .165 * ss(1.4, 5.6, x)
    return r if not schlange else np.where(x > 6.2, .325 * np.clip(1 - (x - 6.2) / (LS - 6.2), 0, 1)**.75 + .006, r)
def jl(X, Z): c, s = np.cos(OPEN), np.sin(OPEN); a, b = X - JH[0], Z - JH[1]; return a * c + b * s, b * c - a * s
def maul(X, Y, Z):
    a = X - JH[0]; g = np.clip(-a, 0, .95); zz = Z - JH[1]; t = np.tan(OPEN); return smax(smax(np.abs(zz + g * t * .47) - g * t * .53, np.abs(Y) - .215 + .06 * g, .035), a + .02, .03)
def hals(X, Y, Z, schlange=False):
    A = np.abs(Y); h = body(X, Y, Z, HX, HT, HB, HW, 2.5)
    h = smin(h, cap(X, A, Z, (.42, .125, .165), (.80, .225, .205), .032, .052), .05)            # Brauenwulst
    h = smin(h, cap(X, A, Z, (.07, .055, .115), (.46, .10, .185), .024, .030), .03)              # Nasenleisten
    h = smin(h, cap(X, A, Z, (.06, .085, -.02), (.80, .215, -.03), .026, .040), .03)             # Lippe
    h = smin(h, ell(X, A, Z, (.92, .205, .03), (.17, .10, .15)), .07)                          # Kaumuskel
    h = smax(h, -ell(X, A, Z, (.60, .215, .128), (.062, .050, .046)), .02); h = smax(h, -ell(X, A, Z, (.055, .075, .085), (.028, .022, .018)), .014)
    for k in range(3): h = smin(h, ell(X, Y, Z, (.20 + .13 * k, 0, .165 + .012 * k), (.035, .03, .025)), .03)
    n = np.sqrt((Y / .96)**2 + (Z - .0)**2) - rad(X, schlange); n = np.maximum(n, 1.25 - X); n = np.maximum(n, X - (LS if schlange else LN)); n = n + .010 * np.sin(X * 26) * ss(.0, -.6, Z / .2) * ss(1.2, 1.6, X)  # Bauchringe
    for i in range(2): n = smin(n, cap(X, A, Z, (1.05, .12, -.05 + .12 * i), (2.9, .12, -.05 + .10 * i), .075, .03), .07)  # Halsmuskeln
    h = smin(h, n, .09); xj, zj = jl(X, Z); u = np.clip(-xj / JL, 0, 1.1); wj = (.225 - .10 * u) * np.sqrt(np.clip(1 - np.clip((u - .78) / .22, 0, 1)**2.2, 0, 1)) + .006
    j = smax(smax(np.maximum(A - wj, -JL - xj), zj + .006 - .018 * np.sin(u * 3), .03), -(.135 - .055 * u) - zj, .05); j = np.maximum(j, xj - .16); j = smax(j, -ell(xj, Y, zj, (-.45, 0, .012), (.37, .10, .055)), .03)
    for q in (.62, .74): j = smin(j, ell(xj, A, zj, (-q * JL * 1.05, .05, -.105), (.05, .03, .045)), .03)   # Kinnhöcker
    j = np.where(X < 1.25, j, 9); d = smin(h, j, .045); return smax(d, -maul(X, Y, Z), .018)
def schlange(X, Y, Z): return hals(X, Y, Z, True)
def hals_attr(v):
    x, y, z = v.T; a = np.abs(y); r = np.where(x < 1.2, np.interp(x, HX, HT), rad(x)); rel = z / r; xj, zj = jl(x, z)
    m = np.clip(1 - (np.minimum(maul(x, y, z), ell(xj, y, zj, (-.45, 0, .012), (.39, .125, .068))) - .008) / .014, 0, 1) * (x < 1.1)
    unter = (jl(x, z)[1] < .0) & (x < .95) & (z < -.06); rel = np.where(unter, -.6, rel); return rel, np.exp(-(((x - .60) / .13)**2 + ((a - .215) / .08)**2 + ((z - .15) / .08)**2)) * (x < 1.1), m
# --- Körper ---
BX = [-.25, .2, .8, 1.6, 2.5, 3.4, 4.2, 5.0, 6.2, 7.6, 9.2, 11.0]; BT = [2.35, 2.72, 2.92, 2.88, 2.70, 2.62, 2.42, 2.00, 1.46, 1.05, .74, .56]; BB = [1.45, 1.12, .92, .84, .82, .92, 1.08, 1.06, .84, .66, .54, .50]; BW = [.62, 1.00, 1.16, 1.10, 1.02, .98, .80, .60, .42, .28, .16, .03]
FL = dict(H=[(3.55, .72, 1.95), (3.05, 1.12, 1.10), (3.72, 1.14, .52), (3.42, 1.16, .16)], V=[(.85, .82, 1.95), (1.20, 1.28, 1.15), (.72, 1.30, .52), (.50, 1.32, .16)])
FR = dict(H=[(.62, .42), (.40, .29), (.28, .27)], V=[(.55, .38), (.37, .28), (.27, .27)])
# neun Halsansätze: (y, z, Seitwinkel, Hebung) – vordere und hintere Reihe
ANS = [(0., 2.30, 0., .55), (.50, 2.16, .38, .45), (-.50, 2.16, -.38, .45), (.80, 1.86, .75, .25), (-.80, 1.86, -.75, .25), (.27, 2.62, .20, 1.0), (-.27, 2.62, -.20, 1.0), (.66, 2.52, .62, .85), (-.66, 2.52, -.62, .85)]
def ansatz(i): y, z, a, e = ANS[i]; x = -.02 + .42 * abs(y) + (.42 if i > 4 else 0); d = np.array([-np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e)]); return np.array((x, y, z)), d
def koerper(X, Y, Z):
    A = np.abs(Y); b = body(X, Y, Z, BX, BT, BB, BW, 2.2); b = smin(b, ell(X, A, Z, (.75, .62, 2.2), (.75, .52, .62)), .25)
    b = b + .016 * np.sin((X - .3 * Z) * 11) * np.exp(-((X - 2.3) / .8)**2) * np.exp(-((Z - 1.7) / .5)**2) + .010 * np.sin(X * 15) * ss(1.3, .9, Z) * (X > .2)
    for i in range(9): p, d = ansatz(i); b = smin(b, cap(X, Y, Z, p - d * .15, p + d * .62, .37, .325), .16)
    for k in 'HV':
        P, R = FL[k], FR[k]; l = cap(X, A, Z, P[0], P[1], *R[0]); l = smin(l, cap(X, A, Z, P[1], P[2], *R[1]), .13); l = smin(l, cap(X, A, Z, P[2], P[3], *R[2]), .10); f = P[3]; l = smin(l, ell(X, A, Z, (f[0], f[1], .13), (.36, .34, .17)), .10)
        for w in (-.62, 0, .62): e = (f[0] - .52 * np.cos(w), f[1] + .46 * np.sin(w), .09); l = smin(l, cap(X, A, Z, (f[0] - .1, f[1], .17), e, .13, .085), .05)
        l = smin(l, ell(X, A, Z, tuple(np.array(P[1]) * (1, 1.03, 1)), (.33, .28, .33)), .10); b = smin(b, l, .20)
    return smax(b, -Z, .02)
def koerper_attr(v): x, y, z = v.T; c = np.interp(x, BX, (np.array(BT) + np.array(BB)) / 2); h = np.interp(x, BX, (np.array(BT) - np.array(BB)) / 2); return np.clip((z - c) / h, -1.2, 1.2) + np.where((np.abs(y) > .75) & (z < 1.6), .55, 0), 0 * x, 0 * x
if __name__ == '__main__':
    for n, f, lo, hi, h, at in (('hals', hals, (-.1, -.42, -.75), (LN + .05, .42, .42), .0155, hals_attr), ('schlange', schlange, (-.1, -.42, -.75), (LS + .05, .42, .42), .0155, hals_attr), ('koerper', koerper, (-1.2, -1.95, -.04), (11.1, 1.95, 3.4), .030, koerper_attr)):
        if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
        t = time.time(); v, fa = mesh(f, lo, hi, h); p, e, m = at(v); np.savez(f'build/{n}.npz', v=v.astype('f4'), f=fa.astype('i4'), pat=p.astype('f4'), pat2=e.astype('f4'), mouth=m.astype('f4')); print(n, len(v), round(time.time() - t, 1), 's', flush=True)
