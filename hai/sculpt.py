# Organische Tiermodelle: Distanzfelder (SDF) weich verschmelzen -> Marching Cubes -> ein nahtloses Netz
# Achsen: x = Abstand von der Schnauze nach hinten, y = seitlich, z = oben (Meter)
import numpy as np, sys, os, time
from scipy.interpolate import PchipInterpolator as P
from skimage.measure import marching_cubes
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(X, Y, Z, c, r):
    k0 = np.sqrt(((X - c[0]) / r[0])**2 + ((Y - c[1]) / r[1])**2 + ((Z - c[2]) / r[2])**2)
    return (k0 - 1) * min(r)
def body(X, Y, Z, s, top, bot, wid, pw=2.0):
    x = np.clip(X, s[0], s[-1]); t, b, w = P(s, top)(x), P(s, bot)(x), P(s, wid)(x)
    c, h = (t + b) / 2, (t - b) / 2
    d = ((np.abs(Y / w)**pw + np.abs((Z - c) / h)**pw)**(1 / pw) - 1) * np.minimum(w, h)
    return np.maximum(d, np.abs(X - x) + np.where(X != x, np.minimum(d, 0), -9))
def poly(U, V, pts):  # 2D-Abstand zu Polygon, innen negativ
    pts = np.asarray(pts, float); d = np.full(U.shape, 1e9); s = np.ones(U.shape)
    for i in range(len(pts)):
        a, b = pts[i], pts[i - 1]; e = b - a; wu, wv = U - a[0], V - a[1]
        t = np.clip((wu * e[0] + wv * e[1]) / (e @ e), 0, 1); d = np.minimum(d, (wu - e[0] * t)**2 + (wv - e[1] * t)**2)
        c1, c2, c3 = V >= a[1], V < b[1], e[0] * wv > e[1] * wu
        s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
    return s * np.sqrt(d)
def curve(pts, n=9):  # geschlossene, weich gerundete Kontur (Catmull-Rom)
    p = np.asarray(pts, float); o = []
    for i in range(len(p)):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % len(p)], p[(i + 2) % len(p)]
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return np.array(o)
def fin(U, V, N, pts, th, span, tip=.35, edge=.16):  # Flosse: Kontur in (U,V), Dicke in N, Tropfenprofil
    d2 = poly(U, V, curve(pts)); t = np.clip(V / span, 0, 1)
    h = th * (1 - (1 - tip) * t) * np.sqrt(np.clip(-d2 / edge, 0, 1))
    return np.where(d2 < 0, np.abs(N) - h, np.sqrt(d2**2 + N**2)) - .009
def _blk(a):
    f, ax = a; return f(*np.meshgrid(*ax, indexing='ij')).astype(np.float32)
def mesh(f, lo, hi, h, B=32):  # grob vorprüfen, nur Blöcke nahe der Oberfläche fein rechnen, 4 Prozesse
    from multiprocessing import Pool
    n = [int(np.ceil((b - a) / h / B)) for a, b in zip(lo, hi)]; ax = [lo[i] + h * np.arange(n[i] * B + 1) for i in range(3)]
    c = 4; cx = [lo[i] + h * B / c * np.arange(n[i] * c + 1) for i in range(3)]; G = np.abs(f(*np.meshgrid(*cx, indexing='ij'))); sg = f(*np.meshgrid(*[lo[i] + h * B * (np.arange(n[i]) + .5) for i in range(3)], indexing='ij'))
    D = np.empty([k * B + 1 for k in n], np.float32); D[:] = np.inf; job, idx = [], []
    for i in range(n[0]):
        for j in range(n[1]):
            for k in range(n[2]):
                sl = (slice(i * B, i * B + B + 1), slice(j * B, j * B + B + 1), slice(k * B, k * B + B + 1))
                if G[i * c:i * c + c + 1, j * c:j * c + c + 1, k * c:k * c + c + 1].min() < h * B / c * 1.8: job.append((f, [ax[q][sl[q]] for q in range(3)])); idx.append(sl)
                else: D[sl] = np.where(np.isinf(D[sl]), np.sign(sg[i, j, k]), D[sl])
    with Pool(4) as p:
        for sl, d in zip(idx, p.imap(_blk, job, 4)): D[sl] = d
    v, fa, _, _ = marching_cubes(D, 0, spacing=(h,) * 3); return v + np.array(lo), fa[:, ::-1]
