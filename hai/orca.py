from sculpt import *
# ---------- Orca, 7 m ----------
S_ = [0, .05, .18, .45, .85, 1.4, 2.0, 2.7, 3.4, 4.1, 4.8, 5.4, 5.9, 6.25, 6.6]
TOP = [.0, .10, .21, .33, .50, .68, .79, .81, .74, .60, .42, .28, .19, .13, .05]
BOT = [-.06, -.15, -.24, -.34, -.47, -.62, -.72, -.74, -.66, -.52, -.36, -.24, -.17, -.12, -.05]
WID = [.03, .13, .24, .36, .50, .65, .73, .72, .60, .45, .29, .17, .10, .075, .05]
HINGE = (1.12, -.13); OPEN = np.radians(14)
def cavity(X, Y, Z):
    a = X - HINGE[0]; g = np.clip(-a, 0, 1.4); zz = Z - HINGE[1]; t = np.tan(OPEN)
    d = np.abs(zz + g * t * .5) - (.008 + g * t * .5); return smax(smax(d, np.abs(Y) - .34, .04), smax(a, -.2 - X, .02), .03)
def jaw(X, Y, Z):
    a, b = X - HINGE[0], Z - HINGE[1]; c, s = np.cos(OPEN), np.sin(OPEN); x, z = a * c + b * s, b * c - a * s
    u = np.clip(-x / .98, 0, 1.2); w = .37 * np.sqrt(np.clip(1 - u**2.8, 0, 1)) + .004
    return smax(smax(np.maximum(np.abs(Y) - w, -.98 - x), z + .02, .05), -.24 + .13 * u - z, .12)
def orca(X, Y, Z):
    A = np.abs(Y); d = body(X, Y, Z, S_, TOP, BOT, WID, 2.1)
    d = smin(d, ell(X, A, Z, (.72, .33, .10), (.2, .1, .07)), .12)
    d = smin(d, fin(X, Z - .70, Y, [(2.45, -.12), (2.62, .3), (2.86, .85), (3.06, 1.3), (3.16, 1.42), (3.2, 1.3), (3.16, .8), (3.2, .3), (3.3, -.12)], .085, 1.45, .3, .25), .12)
    c, s = np.cos(.55), np.sin(.55); a, b = A - .5, Z + .38; sp, no = a * c - b * s, a * s + b * c
    d = smin(d, fin(X, sp, no, [(1.42, -.1), (1.45, .3), (1.62, .72), (1.92, 1.02), (2.2, 1.02), (2.28, .7), (2.14, .3), (1.98, -.1)], .085, 1.05, .5, .25), .12)
    d = smin(d, fin(X, A, Z, [(6.05, -.12), (6.22, .2), (6.55, .62), (6.86, .98), (7.02, 1.12), (7.02, .95), (6.9, .5), (6.84, .16), (6.74, 0), (6.8, -.12)], .065, 1.1, .35, .2), .08)
    d = smax(d, -cavity(X, Y, Z), .025); d = smin(d, np.where(X < 1.4, jaw(X, Y, Z), 9), .05)
    d = smax(d, -ell(X, A, Z, (.80, .455, .02), (.035, .035, .03)), .015); d = smax(d, -ell(X, Y, Z, (1.02, 0, .575), (.05, .04, .04)), .02)
    return d
def orca_attr(v):  # >0 = weiß; Sattelfleck; Maul
    x, y, z = v.T; A = np.abs(y); q = lambda cx, cz, rx, rz, r: (1 - np.hypot(((x - cx) * np.cos(r) + (z - cz) * np.sin(r)) / rx, (-(x - cx) * np.sin(r) + (z - cz) * np.cos(r)) / rz)) * min(rx, rz)
    eye = np.where(A > .2, q(1.12, .24, .30, .115, .16), -1)
    belly = np.interp(x, [0, .3, .8, 1.3, 1.9, 2.6, 3.4, 4.0, 4.6, 5.2, 7], [-.13, -.2, -.25, -.36, -.58, -.6, -.5, -.4, -.36, -.3, -.5]) - z
    flank = q(4.35, -.12, .85, .17, .33); w = np.maximum.reduce([eye, belly, flank]); w = np.where((x < 2.4) & (x > 1.3) & (A > .56 + .0 * x), -.1, w); w = np.where(x > 5.9, np.where((z < 0) & (A < .95) & (x < 6.85), .05, -.05), w)
    m = cavity(x, y, z); return w, q(3.75, .55, .55, .16, -.28) * 1.0, np.clip(1 - (m - .015) / .02, 0, 1) * (x > .02) * (x < 1.2)
