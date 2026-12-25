# Spinosaurus, 14,4 m, waagerecht modelliert (Hals/Schwanz biegt das Skelett). x = Schnauze -> Schwanz, y seitlich, z hoch, Boden 0
import sys; sys.path.insert(0, '../hai'); from sculpt import *
def cap(X, Y, Z, a, b, ra, rb):
    a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1); return np.sqrt((X - a[0] - t * d[0])**2 + (Y - a[1] - t * d[1])**2 + (Z - a[2] - t * d[2])**2) - (ra + (rb - ra) * t)
ZC = 2.5; L = 14.4; X0 = 7.2
HX = [.0, .07, .18, .32, .46, .70, 1.0, 1.22, 1.42, 1.65, 1.95]
HT = [.04, .155, .195, .190, .185, .235, .305, .375, .405, .37, .33]; HB = [-.06, -.10, -.115, -.065, -.025, -.060, -.055, -.06, -.08, -.12, -.18]; HW = [.06, .135, .165, .150, .130, .150, .190, .225, .270, .295, .28]
HS = 1.22  # Kopfmaßstab um (1.95, ZC)
def hk(X, Y, Z): return 1.95 + (X - 1.95) / HS, Y / HS, ZC + (Z - ZC) / HS
def kh(p): p = np.asarray(p, float); return np.stack([1.95 + (p[..., 0] - 1.95) * HS, p[..., 1] * HS, ZC + (p[..., 2] - ZC) * HS], -1)
JH = (1.60, ZC - .05); OPEN = np.radians(22); JL = 1.54
BX = [1.5, 1.9, 2.4, 3.0, 3.6, 4.2, 5.0, 5.9, 6.8, 7.6, 8.4, 9.4, 10.6, 12.0, 13.3, 14.4]
BT = [.30, .33, .34, .38, .46, .55, .62, .64, .60, .52, .42, .34, .27, .20, .12, .05]; BB = [-.20, -.27, -.34, -.43, -.58, -.80, -1.00, -1.06, -.98, -.76, -.50, -.36, -.25, -.16, -.09, -.03]; BW = [.24, .285, .30, .36, .46, .60, .74, .80, .74, .60, .42, .28, .19, .11, .06, .025]
HIP, KNEE, ANK, TOE = (7.20, .46, 2.30), (6.55, .66, 1.38), (7.22, .64, .66), (6.80, .64, .15)
SHO, ELB, WRI = (4.20, .50, 1.98), (4.52, .66, 1.36), (4.05, .64, .92)
def jl(X, Z): c, s = np.cos(OPEN), np.sin(OPEN); a, b = X - JH[0], Z - JH[1]; return a * c + b * s, b * c - a * s
def wjaw(u): return np.interp(u, [0, .2, .45, .70, .80, .90, .97, 1.0], [.27, .225, .15, .100, .105, .125, .09, .02])
def maul(X, Y, Z):
    a = X - JH[0]; g = np.clip(-a, 0, 1.7); zz = Z - JH[1]; t = np.tan(OPEN); return smax(smax(np.abs(zz + g * t * .5) - g * t * .5, np.abs(Y) - np.interp(X, HX, HW) * .74, .04), a + .02, .04)
def kopf(X, Y, Z):
    A = np.abs(Y); z = Z - ZC; h = body(X, Y, z, HX, HT, HB, HW, 2.5)
    h = smin(h, cap(X, A, z, (.20, .08, .175), (1.15, .15, .32), .03, .045), .05); h = smin(h, ell(X, A, z, (1.24, .200, .375), (.17, .065, .055)), .05)      # Nasen- und Brauenleiste
    h = smin(h, ell(X, Y, z, (1.18, 0, .335), (.30, .034, .115)), .02)                                                                                          # Kamm vor den Augen
    h = smax(h, -ell(X, A, z, (.95, .215, .150), (.17, .05, .065)), .04); h = smax(h, -ell(X, A, z, (1.27, .262, .285), (.055, .05, .045)), .025); h = smax(h, -ell(X, A, z, (.64, .142, .155), (.055, .025, .024)), .015)   # Schläfe, Auge, Nasenloch
    h = smin(h, cap(X, A, z, (.10, .095, -.055), (1.4, .235, -.03), .032, .045), .04); h = smin(h, ell(X, A, z, (1.60, .235, .08), (.22, .11, .20)), .10)
    xj, zj = jl(X, Z); u = np.clip(-xj / JL, 0, 1.); wj = wjaw(u); j = smax(smax(A - wj, np.maximum(-JL - xj, xj - .22), .03), zj + .02 - .025 * np.sin(u * 5), .04); j = smax(j, -(np.interp(u, [0, .5, .75, .9, 1], [.25, .16, .115, .14, .07])) - zj, .07); j = smax(j, -ell(xj, Y, zj, (-.80, 0, .02), (.66, .095, .06)), .04); j = np.where(X < 1.95, j, 9); return h, j, maul(X, Y, Z)
def spino(X, Y, Z):
    A = np.abs(Y); z = Z - ZC; h, j, cav = (q * HS for q in kopf(*hk(X, Y, Z))); b = body(X, Y, z, BX, BT, BB, BW, 2.15); b = smax(smin(smin(b, h, .12), j, .06), -cav, .03)
    b = smin(b, ell(X, A, Z, (4.25, .46, 2.05), (.55, .24, .50)), .2); b = smin(b, cap(X, A, Z, (1.95, .20, 2.72), (4.0, .34, 2.80), .12, .20), .14); b = smin(b, cap(X, A, Z, (7.7, .30, 2.42), (10.6, .12, 2.5), .28, .10), .18); b = smin(b, ell(X, A, Z, (7.05, .42, 2.45), (.8, .30, .42)), .2)
    b = b + .010 * np.sin((X + .3 * Z) * 19) * np.clip((X - 2.0) / .3, 0, 1) * np.clip((3.9 - X) / .5, 0, 1) * np.clip((2.45 - Z) / .3, 0, 1) + .016 * np.sin((X - .2 * Z) * 13) * np.exp(-((X - 5.5) / .85)**2) * np.exp(-((Z - 2.15) / .40)**2)
    l = cap(X, A, Z, HIP, KNEE, .54, .31); l = smin(l, ell(X, A, Z, (6.88, .60, 1.95), (.52, .33, .58)), .18); l = smin(l, cap(X, A, Z, KNEE, ANK, .28, .145), .1); l = smin(l, ell(X, A, Z, (6.78, .67, 1.20), (.29, .21, .36)), .1); l = smin(l, cap(X, A, Z, ANK, TOE, .13, .125), .07); l = smin(l, ell(X, A, Z, (7.26, .64, .65), (.12, .10, .13)), .06); l = smin(l, ell(X, A, Z, (6.78, .64, .09), (.20, .19, .10)), .07)
    for dy, LL in ((-.24, .42), (-.03, .56), (.18, .52), (.33, .30)):
        e = (6.76 - LL, .64 + dy, .07); l = smin(l, cap(X, A, Z, (6.78, .64 + dy * .3, .12), e, .10, .06), .05)
        for q in (.45, .9): l = smin(l, ell(X, A, Z, (6.76 - LL * q, .64 + dy * (.3 + .7 * q), .08), (.07, .07, .075)), .025)
    b = smin(b, l, .16); r = cap(X, A, Z, SHO, ELB, .245, .155); r = smin(r, ell(X, A, Z, (4.32, .62, 1.72), (.24, .18, .32)), .08); r = smin(r, cap(X, A, Z, ELB, WRI, .165, .10), .06); r = smin(r, ell(X, A, Z, (4.0, .64, .84), (.12, .10, .12)), .05)
    for dy, dx, ll in ((-.13, -.10, .24), (.0, -.16, .30), (.12, -.08, .27)): r = smin(r, cap(X, A, Z, (4.0, .64 + dy * .5, .82), (4.0 + dx, .64 + dy, .82 - ll), .06, .042), .03)
    return smax(smin(b, r, .08), -Z, .015)
def attribute(v):
    x, y, z = v.T; A = np.abs(y); q = z - ZC; t, b = np.interp(x, BX, BT), np.interp(x, BX, BB); rel = (q - (t + b) / 2) / ((t - b) / 2) + .28; X, Y, Z = hk(x, y, z); k = X < 1.7; rel = np.where(k, (Z - ZC - .07) / .20, rel); leg = (A > .42) & (z < 1.75); rel = np.where(leg, np.minimum(rel, -.15 + .45 * (z - .6)), rel); xj, zj = jl(X, Z)
    m = np.clip(1 - (np.minimum(maul(X, Y, Z), ell(xj, Y, zj, (-.80, 0, .02), (.68, .11, .07))) - .010) / .018, 0, 1) * k; au = np.exp(-(((X - 1.27) / .15)**2 + ((np.abs(Y) - .24) / .10)**2 + ((Z - ZC - .30) / .09)**2)) * k; return rel, au, m
def segel(n=300, m=44):  # Rückensegel: x, Höhe über dem Rücken; Rippen = Dornfortsätze
    X = np.linspace(3.55, 8.75, n); u = (X - 3.55) / 5.2; H = 1.72 * np.sin(np.pi * np.clip(u, 0, 1)**.92)**.62 * (1 - .10 * np.exp(-((u - .60) / .10)**2)); ri = .5 + .5 * np.cos(X * 2 * np.pi / .235); H = H * (.965 + .035 * ri); return _blatt(X, H, np.zeros(n), ri, m, .085, .022, +1)
def paddel(n=360, m=30):
    X = np.linspace(8.5, 14.75, n); u = (X - 8.5) / 6.25; ri = .5 + .5 * np.cos(X * 2 * np.pi / .17); a = np.clip(np.sin(np.pi * np.clip(u, 0, 1)**1.25), 0, 1)**.65; o = _blatt(X, .66 * a * (.95 + .05 * ri), 0 * X, ri, m, .05, .012, +1); d = _blatt(X, .40 * np.clip(np.sin(np.pi * np.clip(u, 0, 1)**1.6), 0, 1)**.7 * (.95 + .05 * ri), 0 * X, ri, m, .045, .010, -1); return [np.concatenate([p, q]) if i != 1 else np.concatenate([p, q + len(o[0])]) for i, (p, q) in enumerate(zip(o, d))]
def _blatt(X, H, _, ri, m, t0, t1, sg):  # beidseitiges Blatt; liefert Punkte, Flächen, Höhe (0..1), Fußpunkt z
    rand = ZC + np.interp(X, BX, BT if sg > 0 else BB); fuss = rand - sg * .10; U = np.linspace(0, 1, m); n = len(X); V, B, Q = [], [], []
    for s in (1, -1):
        for i in range(n): z = fuss[i] + sg * U * (H[i] + .10); th = (t0 + (t1 - t0) * U**.7) * (.55 + .75 * ri[i] * (1 - .5 * U)) * np.sqrt(np.clip(1 - U**8, 0, 1)); V.append(np.c_[np.full(m, X[i]), s * th, z]); B.append(np.full(m, rand[i])); Q.append(U)
    f = []
    for s in (0, 1):
        i = np.arange(n - 1)[:, None] * m + np.arange(m - 1)[None] + s * n * m; q = np.stack([i, i + m, i + m + 1, i + 1], -1).reshape(-1, 4); f.append(q if s == (0 if sg > 0 else 1) else q[:, ::-1])
    return np.concatenate(V), np.concatenate(f), np.concatenate(Q), np.concatenate(B)
if __name__ == '__main__':
    t = time.time(); v, f = mesh(spino, (-.55, -1.3, -.03), (14.5, 1.3, 3.4), float(sys.argv[1])); p, a, m = attribute(v); np.savez('build/spino.npz', v=v.astype('f4'), f=f, pat=p.astype('f4'), pat2=a.astype('f4'), mouth=m.astype('f4')); print('spino', len(v), round(time.time() - t, 1))
