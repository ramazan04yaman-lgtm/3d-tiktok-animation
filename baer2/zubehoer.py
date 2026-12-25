# Knochen, Brustkorb, zerbrechender Oberschenkelknochen, Speichelfäden
from tier import *
def rohr(V, F, P, R, n=10):
    P = A3(P); b0 = len(V); T = np.gradient(P, axis=0)
    for p, d, r in zip(P, T, R): d = d / np.linalg.norm(d); a = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); V.extend(tuple(p + r * (cos(w) * a + sin(w) * b)) for w in np.linspace(0, 2 * pi, n, endpoint=False))
    k = len(P); F.extend((b0 + i * n + j, b0 + i * n + (j + 1) % n, b0 + i * n + n + (j + 1) % n, b0 + i * n + n + j) for i in range(k - 1) for j in range(n)); F.append(tuple(b0 + j for j in range(n))[::-1]); F.append(tuple(b0 + (k - 1) * n + j for j in range(n)))
class Knochen:
    def __init__(s, W):
        m = W.mat('knochen', (.40, .30, .19), (.70, .60, .44), 9., .55, .5, .01, vec='Object'); rot = plain('mark', W, (.22, .025, .018), .4); s.o = {}; s.teile = []
        def neu(n, V, F, mm=m): o = netz('kn_' + n, V, F, mm); o.hide_render = True; s.o[n] = o; return o
        def halb(sg):  # Knochenhälfte entlang x, Bruch bei 0
            V, F = [], []; X = np.linspace(0, .30, 12); rohr(V, F, [(sg * x, 0, 0) for x in X], .030 + .012 * (X / .30)**4 + .0, 14); a = np.arange(14); 
            for j in a: p = V[j]; V[j] = (sg * (.02 * sin(j * 2.1) + .022 * sin(j * 5.3)), p[1], p[2])
            for y in (-.030, .030): U = np.linspace(-1, 1, 9); rohr(V, F, [(sg * (.325 + .045 * u), y, .006) for u in U], .046 * np.sqrt(np.clip(1 - U**2 * .96, 0, 1)), 12)
            return V, F
        neu('l', *halb(-1)); neu('r', *halb(1))
        V, F = [], []
        for i in range(12):
            x = i * .085; h = .27 * (1 - ((i - 5) / 11)**2)
            for sd in (-1, 1): rohr(V, F, [(x + .10 * k, sd * h * .78 * sin(pi * k * .92 + .06), h * 1.9 - h * 1.85 * (1 - cos(pi * k * .92)) / 2) for k in np.linspace(0, 1, 12)], np.linspace(.013, .008, 12), 7)
        for i in range(22): x = -.15 + i * .062; rohr(V, F, [(x + q, 0, .50 - .0012 * (i - 9)**2) for q in (-.026, -.012, .012, .026)], [.026, .018, .018, .026], 9); rohr(V, F, [(x, 0, .51 - .0012 * (i - 9)**2), (x + .02, 0, .585 - .0012 * (i - 9)**2)], [.010, .006], 6)
        neu('korb', V, F); V, F = [], []
        for x, y, w, l in ((-.7, -.5, .4, .34), (-.4, .55, 2.2, .30), (1.35, -.45, 1.0, .36), (.5, -.7, 2.9, .22)): c, s_ = cos(w), sin(w); rohr(V, F, [(x + l * c * k, y + l * s_ * k, .035) for k in (-.5, -.44, -.36, .36, .44, .5)], [.022, .038, .020, .020, .036, .020], 10)
        neu('lose', V, F)
    def weg(s): [setattr(o, 'hide_render', True) for o in s.o.values()]
    def setze(s, n, p, rot=(0, 0, 0), sc=1.):
        o = s.o[n]; o.hide_render = False; M = (tr(p) @ rz(rot[2]) @ ry(rot[1]) @ rx(rot[0]) @ sk(sc)); o.matrix_world = Matrix(M.tolist()); return o
