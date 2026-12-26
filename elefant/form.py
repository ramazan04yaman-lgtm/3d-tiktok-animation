# Elefant als Distanzfelder: starre Knochen (Schädel, Unterkiefer, Becken, Schulterblatt) und die Haut. x = Kopf (-) -> Schwanz (+), z hoch, Meter
import sys; sys.path.insert(0, '../hai'); from sculpt import *; import sculpt
_q = open(sculpt.__file__).read(); exec(_q[_q.index('def mesh('):].replace('* 1.8', '* 4')); _blk = sculpt._blk
A3 = lambda *q: np.array(q if len(q) > 1 else q[0], float)
def cap(X, Y, Z, a, b, ra, rb):
    a, b = A3(a), A3(b); d = b - a; t = np.clip(((X - a[0]) * d[0] + (Y - a[1]) * d[1] + (Z - a[2]) * d[2]) / (d @ d), 0, 1); return np.sqrt((X - a[0] - t * d[0])**2 + (Y - a[1] - t * d[1])**2 + (Z - a[2] - t * d[2])**2) - (ra + (rb - ra) * t)
# Gelenke (rechte Seite y > 0)
V = A3([(-1.12, .50, 1.92), (-.86, .54, 1.30), (-1.00, .54, .52), (-1.02, .54, .0)])   # Schulter, Ellbogen, Handgelenk, Boden
H = A3([(1.12, .36, 2.02), (.92, .50, 1.18), (1.16, .50, .44), (1.10, .50, .0)])      # Hüfte, Knie, Ferse, Boden
NACKEN = A3(-1.42, 0, 2.62); RUESSEL = A3(-2.62, 0, 2.30); KIEFER = A3(-1.98, 0, 2.20); OHR = A3(-1.88, .40, 2.74); AUGE = A3(-2.36, .335, 2.52); ZAHN = A3(-2.56, .21, 2.16)
def schaedel(X, Y, Z):
    A = np.abs(Y); h = ell(X, A, Z, (-1.96, .13, 2.84), (.42, .33, .42)); h = smin(h, ell(X, A, Z, (-2.22, .10, 2.58), (.36, .26, .42)), .16)           # Doppelkuppel, Gesicht
    h = smin(h, cap(X, A, Z, (-2.38, .17, 2.46), (-2.60, .20, 2.08), .155, .115), .10); h = smin(h, ell(X, A, Z, (-1.86, .16, 2.42), (.30, .20, .26)), .12)  # Stoßzahnfächer, Basis
    h = smin(h, cap(X, A, Z, (-2.34, .29, 2.38), (-1.86, .36, 2.40), .045, .055), .05)                                                                   # Jochbogen
    h = smin(h, ell(X, A, Z, (-2.38, .27, 2.64), (.13, .07, .05)), .06); h = smax(h, -ell(X, A, Z, (-2.38, .36, 2.52), (.115, .10, .10)), .04)            # Braue, Augenhöhle
    h = smax(h, -ell(X, A, Z, (-2.10, .42, 2.62), (.17, .12, .17)), .08)                                                                               # Schläfengrube
    h = smax(h, -ell(X, Y, Z, (-2.62, 0, 2.62), (.13, .15, .085)), .05); h = smax(h, -(np.sqrt((X + 2.70)**2 + (A - .0)**2) - .09), .06)                    # Nasenöffnung
    return smax(h, -ell(X, Y, Z, (-1.95, 0, 3.32), (.40, .045, .20)), .07)
def kiefer(X, Y, Z):
    A = np.abs(Y); j = smin(cap(X, A, Z, (-1.90, .27, 2.34), (-1.96, .25, 2.02), .075, .115), cap(X, A, Z, (-1.96, .25, 2.02), (-2.44, .05, 1.92), .125, .065), .08); return smin(j, ell(X, Y, Z, (-2.50, 0, 1.92), (.11, .07, .06)), .06)
def becken(X, Y, Z):
    A = np.abs(Y); b = smax(ell(X, A, Z, (.96, .36, 2.40), (.36, .30, .34)), -ell(X, A, Z, (.82, .30, 2.34), (.33, .33, .34)), .05); b = smin(b, cap(X, A, Z, (1.02, .34, 2.30), (1.12, .33, 2.04), .11, .15), .08)
    b = smin(b, cap(X, A, Z, (1.12, .30, 2.04), (1.36, .12, 1.92), .10, .07), .07); return smin(b, cap(X, A, Z, (1.05, .12, 2.60), (1.10, .0, 2.55), .10, .10), .08)
def blatt(X, Y, Z):  # Schulterblatt: Dreieck mit Grat
    P_ = curve([(-.42, 2.78), (-.86, 2.90), (-1.18, 2.02), (-1.06, 1.94), (-.62, 2.28)], 6); d = poly(X, Z, P_); yy = Y - (.50 + .10 * (2.6 - Z) * .4 - .10 * np.clip(Z - 2.3, 0, 1)); s = smax(np.abs(yy) - .035, d, .03)
    s = smin(s, cap(X, yy, Z, (-.68, .05, 2.80), (-1.08, .09, 2.08), .030, .045), .035); return smin(s, ell(X, yy, Z, (-1.12, .0, 1.99), (.10, .09, .10)), .06)
def haut(X, Y, Z):
    A = np.abs(Y); b = body(X, Y, Z, [-1.72, -1.5, -1.2, -.8, -.3, .2, .7, 1.1, 1.4, 1.58, 1.66], [2.90, 2.93, 2.98, 3.06, 3.16, 3.18, 3.08, 2.90, 2.66, 2.45, 2.34], [2.10, 1.86, 1.62, 1.42, 1.28, 1.24, 1.36, 1.60, 1.84, 2.02, 2.16], [.36, .44, .56, .70, .80, .82, .77, .64, .45, .24, .08], 2.15)
    h = schaedelhaut(X, Y, Z); b = smin(b, h, .16)
    b = smin(b, ell(X, A, Z, (-.98, .48, 2.18), (.36, .26, .62)), .16); b = smin(b, ell(X, A, Z, (.98, .40, 1.98), (.46, .30, .60)), .16)
    for P_, R in ((V, (.31, .235, .19, .215)), (H, (.36, .235, .175, .205))):
        l = 9
        for i in range(3): l = smin(l, cap(X, A, Z, P_[i], P_[i + 1] + ((0, 0, .06) if i == 2 else 0), R[i], R[i + 1]), .10 if i else 9)
        l = smin(l, ell(X, A, Z, P_[3] + (-.03, 0, .10), (.245, .225, .14)), .06)
        for a in (-.85, -.3, .3, .85): l = smin(l, ell(X, A, Z, P_[3] + (-.03 - .225 * np.cos(a), .205 * np.sin(a), .065), (.05, .062, .06)), .012)
        b = smin(b, smax(l, -Z + .0, .02), .10)
    return b
def schaedelhaut(X, Y, Z):
    A = np.abs(Y); h = ell(X, A, Z, (-1.96, .12, 2.84), (.47, .37, .45)); h = smin(h, ell(X, A, Z, (-2.24, .08, 2.56), (.42, .30, .46)), .16); h = smin(h, cap(X, A, Z, (-2.38, .13, 2.42), (-2.58, .17, 2.14), .20, .135), .10)
    h = smin(h, cap(X, A, Z, (-1.92, .22, 2.16), (-2.46, .02, 1.95), .17, .085), .10); h = smin(h, ell(X, A, Z, (-2.38, .30, 2.61), (.14, .08, .05)), .06); h = smax(h, -ell(X, A, Z, (-2.38, .395, 2.52), (.07, .05, .045)), .035)
    return h
if __name__ == '__main__':
    B_ = dict(schaedel=((-2.95, -.6, 1.9), (-1.4, .6, 3.4), .014), kiefer=((-2.8, -.5, 1.7), (-1.7, .5, 2.6), .014), becken=((.5, -.8, 1.7), (1.6, .8, 2.9), .016), blatt=((-1.4, .2, 1.8), (-.3, .8, 3.05), .014), haut=((-3.0, -1.1, -.05), (1.8, 1.1, 3.5), .021))
    for n in sys.argv[1:] or B_:
        t = time.time(); lo, hi, h = B_[n]; v, f = mesh(globals()[n], lo, hi, h); np.savez(f'build/{n}.npz', v=v.astype(np.float32), f=f.astype(np.int32)); print(n, len(v), round(time.time() - t, 1), flush=True)
