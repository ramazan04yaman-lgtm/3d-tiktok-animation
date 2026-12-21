from sculpt import *
# ---------- Weißer Hai, 5 m ----------
S_ = [0, .06, .2, .45, .8, 1.25, 1.75, 2.25, 2.85, 3.4, 3.9, 4.25, 4.5, 4.75]
TOP = [.0, .055, .13, .235, .36, .475, .545, .54, .44, .31, .19, .115, .085, .06]
BOT = [-.03, -.075, -.12, -.165, -.27, -.44, -.52, -.505, -.39, -.255, -.15, -.1, -.08, -.06]
WID = [.02, .075, .15, .255, .37, .465, .505, .475, .365, .24, .145, .115, .1, .05]
HINGE = (1.02, -.2); OPEN = np.radians(22)
def cavity(X, Y, Z):
    # Mundhöhle: Keil zwischen Ober- und Unterkiefer, vorne offen
    a = X - HINGE[0]; zz = Z - HINGE[1] - a * -.10
    g = np.clip(-a, 0, 1)
    mid = -g * np.tan(OPEN) * .5; hh = .012 + g * np.tan(OPEN) * .5
    d = np.abs(zz - mid) - hh; w = .30 - .55 * np.clip(.62 - X, 0, 1)
    return smax(smax(d, np.abs(Y) - w, .04), smax(X - HINGE[0] - .0, .38 - X, .02), .03)
def jaw(X, Y, Z):
    a, b = X - HINGE[0], Z - HINGE[1]; c, s = np.cos(OPEN), np.sin(OPEN)
    x, z = a * c + b * s, b * c - a * s
    u = np.clip(-x / .52, 0, 1.2)
    w = .285 * np.sqrt(np.clip(1 - u**2.6, 0.0, 1)) + .004
    d = np.maximum(np.abs(Y) - w, -.52 - x); top = -.02; bot = -.15 + .07 * u
    return smax(smax(d, z - top, .05), bot - z, .09)
def shark(X, Y, Z):
    A = np.abs(Y); d = body(X, Y, Z, S_, TOP, BOT, WID, 2.12)
    # Kiemenspalten
    d = smin(d, fin(X, Z - .42, Y, [(1.92, -.1), (2.12, .16), (2.44, .5), (2.62, .62), (2.66, .55), (2.62, .3), (2.72, .06), (2.7, -.1)], .055, .6), .07)
    d = smin(d, fin(X, Z - .2, Y, [(3.62, -.05), (3.76, .1), (3.86, .13), (3.84, .05), (3.86, -.05)], .022, .12), .03)
    d = smin(d, fin(X, -Z - .17, Y, [(3.7, -.06), (3.84, .09), (3.95, .12), (3.92, .04), (3.93, -.06)], .022, .12), .03)
    # Schwanzflosse (fast symmetrische Sichel)
    d = smin(d, fin(X, np.abs(Z), Y, [(4.42, -.1), (4.62, .12), (4.86, .45), (5.12, .76), (5.24, .86), (5.24, .78), (5.08, .5), (4.96, .2), (4.92, 0), (4.96, -.2)], .05, .85, .3), .05)
    d = smin(d, ell(X, Y, Z, (4.45, 0, 0), (.34, .15, .03)), .05)  # Kiel am Schwanzstiel
    # Brustflossen: seitlich, leicht nach unten
    c, s = np.cos(.42), np.sin(.42); a, b = A - .36, Z + .27; sp, no = a * c - b * s, a * s + b * c
    d = smin(d, fin(X + .0, sp, no, [(1.62, -.08), (1.78, .22), (2.06, .62), (2.4, .98), (2.52, 1.04), (2.52, .94), (2.32, .5), (2.24, .2), (2.26, -.08)], .06, 1.05), .08)
    c, s = np.cos(.75), np.sin(.75); a, b = A - .13, Z + .3; sp, no = a * c - b * s, a * s + b * c
    d = smin(d, fin(X, sp, no, [(3.05, -.06), (3.2, .12), (3.36, .22), (3.36, .12), (3.38, -.06)], .025, .22), .04)
    # Maul
    d = smax(d, -cavity(X, Y, Z), .02); d = smin(d, np.where(X < 1.2, jaw(X, Y, Z), 9), .035)
    for i in range(5):
        x0 = 1.3 + i * .078; w = np.abs(X - x0 - .10 * (Z + .05)**1 + .02 * np.cos(Z * 6)) - .005
        g = np.maximum(np.maximum(w, np.abs(Z + .08) - (.25 - .014 * i)), -(d + .035)); d = smax(d, -g, .016)
    # Auge + Nasenloch
    d = smax(d, -ell(X, A, Z, (.50, .262, .085), (.036, .03, .036)), .012)
    d = smax(d, -ell(X, A, Z, (.17, .125, -.055), (.035, .012, .011)), .008)
    return d
def shark_attr(v):  # Muster als Abstand: >0 = Rücken (dunkel), Maul-Innenseite
    x, y, z = v.T; line = np.interp(x, [0, .4, .9, 1.4, 2.2, 3.2, 4.2, 4.6, 5.3], [-.03, -.05, -.07, -.09, -.13, -.09, -.02, -.4, -.6])
    m = cavity(x, y, z); a, b = x - HINGE[0], z - HINGE[1]; c, s = np.cos(OPEN), np.sin(OPEN); xj, zj = a * c + b * s, b * c - a * s
    u = np.clip(-xj / .52, 0, 1); inn = .285 * np.sqrt(1 - u**2.6) - .02 - np.abs(y); jw = np.clip((zj + .062) / .02, 0, 1) * np.clip(inn / .02, 0, 1) * (zj < .05)
    return z - line, np.maximum(np.clip(1 - (m - .012) / .02, 0, 1), jw) * (x > .3) * (x < 1.1)
