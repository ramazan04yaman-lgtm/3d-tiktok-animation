# Köpfe von Schneeaffe und Yeti als Distanzfelder, sternförmig auf dieselbe Punktwolke abgetastet (dadurch stufenlos verwandelbar). python kopf.py -> build/kopf.npz
import numpy as np, sys
V = lambda *a: np.array(a, float); smin = lambda a, b, k: (lambda h: np.minimum(a, b) - h * h * k * .25)(np.maximum(k - np.abs(a - b), 0) / k); smax = lambda a, b, k: -smin(-a, -b, k)
def ell(P, c, r): q = (P - V(*c)) / V(*r); l = np.sqrt((q**2).sum(-1)) + 1e-9; return l * (l - 1) / (np.sqrt(((q / V(*r))**2).sum(-1)) + 1e-9)
def cap(P, a, b, ra, rb): a, b = V(*a), V(*b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def kopf(P, y_):  # y_ = 0 Affe, 1 Yeti. Einheit: Schädelradius, x vorn, z oben. -> Oberkopf, Unterkiefer
    Q = P.copy(); Q[..., 1] = np.abs(P[..., 1]); x, y, z = Q.T if Q.ndim == 2 else (Q[..., 0], Q[..., 1], Q[..., 2])
    if not y_:
        h = ell(Q, (-.15, 0, .28), (1.02, .84, .84)); h = smin(h, ell(Q, (.50, 0, -.05), (.52, .66, .62)), .25); h = smin(h, ell(Q, (.52, .40, -.28), (.36, .26, .34)), .18); mu = ell(Q, (.96, 0, -.36), (.60, .44, .34)); h = smin(h, mu, .22)
        h = smin(h, cap(Q, (.80, .10, .36), (.66, .50, .30), .12, .10), .10); h = smax(h, -ell(Q, (1.00, .30, .10), (.20, .19, .15)), .10); h = smin(h, cap(Q, (.86, 0, .24), (1.44, 0, -.18), .10, .105), .10); h = smin(h, ell(Q, (1.47, .07, -.21), (.10, .08, .07)), .05); h = smax(h, -ell(Q, (1.575, .062, -.245), (.07, .030, .026)), .02)
        h = smax(h, -(y + np.abs(z + .42) * .15 + (x < 1.3) * 9 + np.maximum(z + .30, 0) * 2 - .006), .03); mz = -.56; kx = .30
        j = ell(Q, (.80, 0, -.66), (.66, .40, .24)); j = smin(j, cap(Q, (.15, .44, -.55), (.9, .25, -.72), .17, .14), .15)
    else:
        h = ell(Q, (-.15, 0, .30), (1.05, .86, .90)); h = smin(h, ell(Q, (-.35, 0, .95), (.60, .22, .35)), .35); h = smin(h, ell(Q, (.50, 0, -.10), (.56, .78, .70)), .25); h = smin(h, ell(Q, (.50, .50, -.30), (.40, .30, .42)), .2); mu = ell(Q, (.88, 0, -.46), (.60, .60, .42)); h = smin(h, mu, .22)
        h = smin(h, cap(Q, (.92, .0, .36), (.72, .56, .32), .175, .14), .12); h = smax(h, -ell(Q, (1.04, .33, .08), (.22, .20, .15)), .09); h = smin(h, cap(Q, (.92, 0, .18), (1.34, 0, -.14), .13, .15), .12); h = smin(h, ell(Q, (1.34, .15, -.17), (.15, .15, .115)), .07); h = smax(h, -ell(Q, (1.50, .125, -.215), (.09, .060, .045)), .03)
        h = smin(h, cap(Q, (1.06, .14, .02), (.84, .52, -.28), .05, .04), .08); h = smax(h, -(y + (x < 1.2) * 9 + np.maximum(z + .30, 0) * 2 - .004), .04); mz = -.66; kx = .22
        j = ell(Q, (.74, 0, -.82), (.72, .56, .32)); j = smin(j, cap(Q, (.10, .56, -.60), (.85, .36, -.88), .22, .18), .18)
    fa = .010 * np.sin(38 * z + 9 * np.sin(5 * y)) * np.exp(-((x - .98) / .22)**2 - ((z + .02) / .22)**2) + .008 * np.sin(46 * y + 6 * z) * np.exp(-((z - mz) / .10)**2) * (x > .7); h = h + fa; j = j + fa   # Falten um Augen und Lippen
    plan = z - mz - .05 * np.clip(x - .6, 0, 1)**2; m = smax(-plan - 0., -(x - kx), .05); oh = smax(h, smax(-plan, kx - x, .04) * 1 if False else np.minimum(-plan, x - kx), .035); un = smax(j, plan + .012, .035); return oh, un
def ico(n=6):
    import bpy; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n); o = bpy.context.object; me = o.data; v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', v); f = np.zeros(len(me.polygons) * 3, int); me.polygons.foreach_get('vertices', f); bpy.data.objects.remove(o); return v.reshape(-1, 3), f.reshape(-1, 3)
def strahl(fn, c, D, R=2.6, n=90):
    r = np.linspace(R, .0, n); out = np.zeros(len(D)); S = np.stack([fn(c + D * q) for q in r], 1); k = np.argmax(S < 0, 1); k = np.maximum(k, 1); i = np.arange(len(D)); a, b = S[i, k - 1], S[i, k]; lo, hi = r[k], r[k - 1]
    for _ in range(12): m = (lo + hi) / 2; s = fn(c + D * m[:, None]) < 0; lo, hi = np.where(s, m, lo), np.where(s, hi, m)
    return c + D * lo[:, None]
if __name__ == '__main__':
    D, F = ico(7); D5, F5 = ico(6); W = lambda d, k: (lambda q: q / np.linalg.norm(q, axis=1)[:, None])(d + V(k, 0, 0)); D = W(D, .45); D5 = W(D5, .3); o = dict(F=F, FU=F5)
    for y_ in (0, 1): o[f'O{y_}'] = strahl(lambda P: kopf(P, y_)[0], V(.42, 0, -.10), D); o[f'U{y_}'] = strahl(lambda P: kopf(P, y_)[1], V(.72, 0, -.74 if not y_ else -.88), D5); print(y_, o[f'O{y_}'].min(0), o[f'O{y_}'].max(0), o[f'U{y_}'].min(0), o[f'U{y_}'].max(0))
    np.savez('build/kopf.npz', **{k: v.astype('f4') if v.dtype.kind == 'f' else v for k, v in o.items()})
