# Hydra in Blender: Schuppenhaut, biegsame Hälse (wachsen / abschlagen), Körper mit Beinen (IK)
import sys, os; H_ = os.path.dirname(os.path.abspath(__file__)); [sys.path.insert(0, os.path.join(H_, '..', q)) for q in ('krake', 'rex')]; sys.path.insert(0, H_)
import bpy, math, numpy as np; from mathutils import Vector, Matrix; from tiere import nd, mth, mixc, attr, noise, rng_, plain; import rexform; from rexbau import haut, kegel, netz; import hydraform as F
A3 = lambda *p: np.array(p[0] if len(p) == 1 else p, float); sst = F.ss; norm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
HYF = [(.34, .30, .13), (.075, .125, .060), (.020, .062, .050), (.008, .026, .028), (.006, .012, .012), (.36, .22, .02)]
def augmat(W, col=((.95, .55, .02), (.75, .85, .05)), glow=.5):
    m = bpy.data.materials.new('hauge'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = attr(t, 'rest').outputs['Vector']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(o, sp.inputs[0]); x, y = sp.outputs[0], sp.outputs[1]; r = mth(t, 'SQRT', mth(t, 'ADD', mth(t, 'MULTIPLY', x, x), mth(t, 'MULTIPLY', y, y)))
    e = mth(t, 'ADD', mth(t, 'POWER', mth(t, 'DIVIDE', mth(t, 'ABSOLUTE', x), .13), 2.), mth(t, 'POWER', mth(t, 'DIVIDE', mth(t, 'ABSOLUTE', y), .62), 2.)); c = mixc(t, noise(t, o, 6, 3, .6), *col); c = mixc(t, rng_(t, r, .70, .92), c, (.05, .02, .005)); c = mixc(t, rng_(t, e, 1.3, .8), c, (.002, .002, .002)); b = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(c, b.inputs['Base Color']); t.links.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow; b.inputs['Roughness'].default_value = .05; b.inputs['Coat Weight'].default_value = 1; W.finish(t, b.outputs[0]); return m
def kugel(n=24, k=14): U = np.linspace(0, np.pi, k); A = np.linspace(0, 2 * np.pi, n, endpoint=False); v = np.array([(math.sin(u) * math.cos(a), math.sin(u) * math.sin(a), math.cos(u)) for u in U for a in A]); return v, [(i * n + j, i * n + n + j, i * n + n + (j + 1) % n, i * n + (j + 1) % n) for i in range(k - 1) for j in range(n)]
def netz2(name, teile, mats):  # Teile (v, f, attrs) mit je einem Material zu einem Netz
    V = np.concatenate([np.asarray(t[0], float) for t in teile]); FF, MI, b = [], [], 0
    for i, t in enumerate(teile): f = t[1].tolist() if isinstance(t[1], np.ndarray) else t[1]; FF += [tuple(q + b for q in g) for g in f]; MI += [i] * len(f); b += len(t[0])
    me = bpy.data.meshes.new(name); me.from_pydata(V.tolist(), [], FF); me.shade_smooth(); [me.materials.append(m) for m in mats]; me.polygons.foreach_set('material_index', MI)
    for k, d in (('rest', 3), ('pat', 1), ('pat2', 1), ('mouth', 1)): q = np.concatenate([np.asarray(t[2].get(k, np.zeros((len(t[0]), 3)) if d == 3 else np.zeros(len(t[0]))), 'f4') for t in teile]); me.attributes.new(k, 'FLOAT_VECTOR' if d == 3 else 'FLOAT', 'POINT').data.foreach_set('vector' if d == 3 else 'value', q.ravel())
    return me, V
def zubehoer():
    r = np.random.default_rng(6); Z, D = ([], []), ([], []); co, si = math.cos(F.OPEN), math.sin(F.OPEN)
    for sd in (-1, 1):
        for i in range(11):  # oben, zweiter Zahn = Fangzahn
            t = i / 10; x = .045 + .72 * t; w = float(np.interp(x, F.HX, F.HW)); y = w * (.72 if x > .1 else .5); l = (.05 + .02 * r.random()) * (1 - .35 * t); k = 1.; fang = i in (1, 2); l = (.17 if i == 1 else .11) if fang else l; kegel(*Z, (x, sd * y, float(np.interp(x, F.HX, F.HB)) + .012), (.18, sd * .06, -1), l, .021 if fang else .013, (1, 0, 0), .32 if fang else .2)
        for i in range(10):
            t = i / 9; u = .95 - .68 * t; xj = -u * F.JL; wj = (.225 - .10 * u) * math.sqrt(max(0, 1 - max(0, (u - .78) / .22)**2.2)) * .80; zj = .0; p = (F.JH[0] + xj * co - zj * si, sd * max(.02, wj), F.JH[1] + xj * si + zj * co); l = .12 if i == 1 else (.045 + .02 * r.random()) * (1 - .3 * t); kegel(*Z, p, (-si * .5, 0, co), l, .018 if i == 1 else .012, (1, 0, .1))
        for x, y, z, d, l, w in ((.86, .20, .215, (1, .42, .50), .50, .052), (.98, .235, .10, (1, .75, .10), .30, .040), (.98, .225, -.02, (1, .8, -.35), .20, .032), (.72, .215, .205, (.7, .35, .8), .12, .026)): kegel(*D, (x, sd * y, z), (d[0], sd * d[1], d[2]), l, w, (0, 0, 1), .22, 1., 10, 9)
    for x in np.arange(1.02, 6.3, .135): rr = float(F.rad(x)) if x > 1.4 else .19; kegel(*D, (x, 0, rr - .015), (.75, 0, 1), .13 + .05 * math.sin(x * 9)**2, .032, (1, 0, 0), .3, .55)
    v, f = [], []; n = 12; X = np.linspace(-.72, .06, n)  # Zunge (Kieferkoordinaten), vorne gespalten
    for sd in (-1, 1):
        b = len(v)
        for i, xj in enumerate(X): u = (xj - X[0]) / (X[-1] - X[0]); y = sd * (.035 * max(0, 1 - u / .28) + .012); w = .010 + .020 * min(1, u * 2.5); zj = .035 + .02 * math.sin(u * 5); [v.append((F.JH[0] + xj * co - (zj + a) * si, y + c, F.JH[1] + xj * si + (zj + a) * co)) for a, c in ((.008, 0), (0, w), (-.008, 0), (0, -w))]
        f += [(b + i * 4 + j, b + i * 4 + (j + 1) % 4, b + i * 4 + 4 + (j + 1) % 4, b + i * 4 + 4 + j) for i in range(n - 1) for j in range(4)]
    return Z, D, (v, f)
class Hals:
    vorl = None
    def __init__(s, W, i=0):
        if Hals.vorl is None:
            d = np.load(os.path.join(H_, 'build/hals.npz')); Z, D, T = zubehoer(); kv, kf = kugel(); ev, ef, er = [], [], []
            for sd in (-1, 1): R = np.array(Vector((-.42, sd, .18)).to_track_quat('Z', 'Y').to_matrix()); ef += [tuple(q + len(ev) * len(kv) for q in g) for g in kf]; ev.append(kv @ R.T * .056 + (.60, sd * .196, .126)); er.append(kv)
            mats = [haut(W, HYF, 30, 80), plain('hzahn', W, (.74, .66, .46), .25), plain('hhorn', W, (.060, .050, .034), .45), plain('zunge', W, (.42, .03, .05), .3), augmat(W)]
            me, V = netz2('hals', [(d['v'], d['f'], dict(rest=d['v'], pat=d['pat'], pat2=d['pat2'], mouth=d['mouth'])), (*Z, {}), (*D, {}), (*T, {}), (np.concatenate(ev), ef, dict(rest=np.concatenate(er)))], mats)
            w = np.zeros(len(V)); nh = len(d['v']); a, b = V[:, 0] - F.JH[0], V[:, 2] - F.JH[1]; ph = np.arctan2(-b, -a); w = sst(.36 * F.OPEN, .64 * F.OPEN, ph) * sst(.16, -.04, a) * (b < .03); n1, n2, n3 = nh + len(Z[0]), nh + len(Z[0]) + len(D[0]), nh + len(Z[0]) + len(D[0]) + len(T[0]); w[n1:n2] = 0; w[n2:n3] = 1; w[n3:] = 0; Hals.vorl = (me, V, w, d['mouth'].astype('f4'), nh, mats, (n2, n3))
        me, s.V, s.w, s.mo, s.nh, s.mats, s.zu = Hals.vorl; s.me = me.copy(); s.o = bpy.data.objects.new(f'hals{i}', s.me); bpy.context.collection.objects.link(s.o); s.cut = None; s.i = i; s.weg()
    def weg(s): s.o.hide_render = True
    def pose(s, pts, up=(0, 0, 1), jaw=.25, dick=1., kopf=1., cut=None, roll=0., zunge=0., fein=240):
        """pts = Bahn von der Wurzel bis zur Schnauze (Weltpunkte); up = oben am Kopf; cut = (von, bis) behaltener Bereich entlang x; dick/kopf = Dicke Hals/Kopf"""
        p = A3(pts); G = np.linspace(0, len(p) - 1, fein); j = np.minimum(G.astype(int), len(p) - 2); r = (G - j)[:, None]; pp = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); a, b, c, d = pp[j], pp[j + 1], pp[j + 2], pp[j + 3]; cu = .5 * (2 * b + (c - a) * r + (2 * a - 5 * b + 4 * c - d) * r * r + (3 * b - a - 3 * c + d) * r**3)
        D = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(cu, axis=0), axis=1))]); L = D[-1]; X = np.linspace(0, L, fein); C = np.stack([np.interp(L - X, D, cu[:, q]) for q in range(3)], 1); T = norm(np.gradient(C, axis=0)); N_ = np.zeros_like(C); q = A3(up)  # X = Abstand von der Schnauze, T zeigt nach hinten
        for i in range(fein): q = q - T[i] * (q @ T[i]); q = q / (np.linalg.norm(q) + 1e-9); N_[i] = q
        s.X, s.C, s.T, s.N, s.L = X, C, T, N_, L; s.st = max(1., L / F.LN * 1.02); s.k, s.dk = kopf, dick; s.ro = roll; V = s.V.copy(); th = (1 - jaw) * F.OPEN * .97 * s.w; a, b = V[:, 0] - F.JH[0], V[:, 2] - F.JH[1]; ct, st = np.cos(th), np.sin(th); V[:, 0] = F.JH[0] + a * ct + b * st; V[:, 2] = F.JH[1] - a * st + b * ct
        if zunge: V[s.zu[0]:s.zu[1], 0] -= zunge
        if cut is not None: x = s.V[:, 0]; lo, hi = cut; t = (x < lo) | (x > hi); V[:, 0] = np.clip(V[:, 0], lo, hi); V[t, 1:] *= np.where(np.abs(np.where(x < lo, lo - x, x - hi))[t] < .03, .93, .0)[:, None]; mo = s.mo.copy(); mo[(t[:s.nh])] = 1; V[s.nh:][t[s.nh:]] = (lo + .04 if hi > 20 else hi - .04, 0, 0)
        else: mo = s.mo
        if cut is not None or s.cut is not None: me = np.zeros(len(V), 'f4'); me[:s.nh] = mo; s.me.attributes['mouth'].data.foreach_set('value', me)
        s.cut = cut; s.o.data.vertices.foreach_set('co', s.karte(V).astype('f4').ravel()); s.me.update(); s.o.hide_render = False; return s
    def karte(s, V):  # Ruhelage -> Welt
        x = V[:, 0]; k = s.k; xk = 1.3 * k; d = np.where(x < 1.3, x * k, xk + (x - 1.3) * s.st); g = np.where(d > s.L + .5, 0., 1.); d2 = np.minimum(d, s.L + .5); f = np.where(x < 1.3, k, k + (s.dk - k) * sst(1.3, 2.4, x)) * g; ho = np.maximum(d2 - s.L, 0) + np.minimum(d2, 0); q = np.clip(d2, 0, s.L)
        P, T, N_ = (np.stack([np.interp(q, s.X, M[:, i]) for i in range(3)], 1) for M in (s.C, s.T, s.N)); N_ = norm(N_ - T * (N_ * T).sum(1, keepdims=True)); B = np.cross(N_, T)
        if s.ro: a = s.ro * sst(3.5, 1.2, x)[:, None]; N_, B = N_ * np.cos(a) + B * np.sin(a), B * np.cos(a) - N_ * np.sin(a)
        return P + T * ho[:, None] + B * (V[:, 1] * f)[:, None] + N_ * (V[:, 2] * f)[:, None]
    def punkt(s, x, y=0., z=0.): return s.karte(np.array([[x, y, z]], float))[0]
class Koerper:
    def __init__(s, W):
        s.W = W; d = np.load(os.path.join(H_, 'build/koerper.npz')); K, D = ([], []), ([], []); r = np.random.default_rng(2)
        for k in 'HV':
            f = F.FL[k][3]
            for sd in (-1, 1):
                for w in (-.62, 0, .62): kegel(*K, (f[0] - .55 * math.cos(w), sd * (f[1] + .46 * math.sin(w)), .10), (-math.cos(w), sd * math.sin(w), -.10), .27, .070, (0, 0, -1), .22, .8)
        top = lambda x: float(np.interp(x, F.BX, F.BT))
        for x in np.arange(1.0, 10.6, .22): kegel(*D, (x, 0, top(x) - .04), (.6, 0, 1), (.40 if x < 6 else .40 * (11 - x) / 5) * (.75 + .5 * (int(x / .22) % 2)), .085 * min(1, (11 - x) / 4), (1, 0, 0), .3, .5)
        for _ in range(170):
            x = r.uniform(.7, 7.5); a = r.uniform(.25, 1.0) * (1 if r.random() < .5 else -1); h, w = (top(x) - float(np.interp(x, F.BX, F.BB))) / 2, float(np.interp(x, F.BX, F.BW)); y, z = w * math.sin(a) * .97, top(x) - h + h * math.cos(a) * .97; kegel(*D, (x, y, z - .02), (.6, math.sin(a), math.cos(a)), r.uniform(.08, .17), .05, (1, 0, 0), .3, .8)
        me, s.V = netz2('koerper', [(d['v'], d['f'], dict(rest=d['v'], pat=d['pat'], pat2=d['pat2'], mouth=d['mouth'])), (*K, {}), (*D, {})], [haut(W, HYF, 15, 40), plain('hkralle', W, (.030, .026, .020), .35), plain('hstachel', W, (.045, .050, .034), .5)]); s.me = me; s.o = bpy.data.objects.new('koerper', me); bpy.context.collection.objects.link(s.o)
        v = s.V; A = np.abs(v[:, 1]); s.g = {}; frei = np.ones(len(v)); tb = F.body(v[:, 0], v[:, 1], v[:, 2], F.BX, F.BT, F.BB, F.BW, 2.2)
        for k in 'HV':
            P, R = F.FL[k], F.FR[k]; D_ = [F.cap(v[:, 0], A, v[:, 2], P[j], P[j + 1], *R[j]) for j in range(3)] + [np.where(v[:, 2] < .30, F.ell(v[:, 0], A, v[:, 2], (P[3][0] - .15, P[3][1], .1), (.65, .55, .22)) - .05, 9)]; dl = np.minimum.reduce(D_); w = sst(-.25, .22, tb - dl) * sst(2.1, 1.35, v[:, 2]) * (np.abs(v[:, 0] - P[1][0]) < 1.5) * (A > .3); w = np.where((v[:, 2] < .75) & (np.abs(v[:, 0] - P[2][0]) < 1.4) & (A > .5) & (v[:, 0] < 4.6), 1, w); e = np.stack([np.exp(-np.clip(q, -.5, 9) / .08) for q in D_]); e /= e.sum(0) + 1e-30
            for j in range(4): s.g[k + 'L%d' % j] = w * e[j] * (v[:, 1] > 0); s.g[k + 'R%d' % j] = w * e[j] * (v[:, 1] < 0)
            frei = frei - w
        s.sx = [4.9, 6.4, 7.9, 9.4]; ts = [sst(q - .8, q + .8, v[:, 0]) for q in s.sx]; r_ = frei
        s.g['rumpf'] = frei * (1 - ts[0])
        for i in range(4): s.g[f's{i}'] = frei * np.prod(ts[:i + 1], 0) * (1 - (ts[i + 1] if i < 3 else 0))
        s.g = [(k, np.nonzero(w > .002)[0], w[w > .002]) for k, w in s.g.items()]; s.weg()
    def weg(s): s.o.hide_render = True
    def pose(s, loc=(0, 0, 0), yaw=0., pitch=0., roll=0., hoch=0., schwanz=0., heb=0., t=0., weg=0., geh=0., stand=True, bein=1.):
        """loc = Boden unter Brustmitte (x=1); hoch = Körper anheben/absenken; stand = Füße am Boden; bein<1 = Beine eingezogen"""
        import rig as R; loc = A3(loc); s.M = B = R.tr(loc) @ R.rz(yaw) @ R.tr((0, 0, hoch)) @ R.tr((1.6, 0, 1.4)) @ R.rx(roll) @ R.ry(pitch) @ R.tr((-1.6, 0, -1.4)); lage = R.tr(loc) @ R.rz(yaw); BI = np.linalg.inv(B); bk = dict(rumpf=np.eye(4)); m = np.eye(4)
        for i, x in enumerate(s.sx): z = float(np.interp(x, F.BX, (A3(F.BT) + A3(F.BB)) / 2)); m = m @ R.um((x, 0, z), R.rz(schwanz * (.6 + .3 * i) + .07 * math.sin(1.2 * t - i * .8)) @ R.ry(heb + .02 * math.sin(1.1 * t - i))); bk[f's{i}'] = m
        for k, off in (('H', 0.), ('V', .28)):
            for sd, nm, ph in ((1, 'L', 0.), (-1, 'R', .5)):
                P = [A3(p) * (1, sd, 1) for p in F.FL[k]]; st = 1.5; u = (weg / st + ph + off) % 1; du = .65; dx = st * du * ((u / du) - .5) if u < du else st * du * (.5 - (lambda q: q * q * (3 - 2 * q))((u - du) / (1 - du))); hz = 0 if u < du else .35 * math.sin(math.pi * (u - du) / (1 - du)); dx, hz = dx * geh, hz * geh; q3 = P[3] + (dx, 0, 0); wp = (lage @ np.array([*q3, 1.]))[:3]
                if stand: wp[2] = s.W.h(wp[0], wp[1]) + P[3][2] + hz
                else: wp = (B @ np.array([*(P[3] + (.35, 0, .55 + .15 * math.sin(3 * t + ph * 6 + off * 9)) * A3(1, 1, 1)), 1.]))[:3]
                tz = (BI @ np.array([*wp, 1.]))[:3]; an = tz + (P[2] - P[3]); h, kn0, a0 = P[0], P[1], P[2]; l1, l2 = np.linalg.norm(kn0 - h), np.linalg.norm(a0 - kn0); d = an - h; r = np.linalg.norm(d); r2 = min(max(r, abs(l1 - l2) + .05), (l1 + l2) * .998); an = h + d / r * r2; tz = an - (P[2] - P[3]); e = d / r; ca = (l1 * l1 + r2 * r2 - l2 * l2) / (2 * l1 * r2); po = (kn0 - h) - e * ((kn0 - h) @ e); po /= np.linalg.norm(po); kn = h + e * l1 * ca + po * l1 * math.sqrt(max(0, 1 - ca * ca))
                def bone(a, b, a2, b2):
                    q = Vector(b - a).rotation_difference(Vector(b2 - a2)).to_matrix(); M_ = np.eye(4); M_[:3, :3] = np.array(q); return R.tr(a2) @ M_ @ R.tr(-a)
                bk[k + nm + '0'] = bone(h, kn0, h, kn); bk[k + nm + '1'] = bone(kn0, a0, kn, an); bk[k + nm + '2'] = R.tr(tz - P[3]); bk[k + nm + '3'] = R.tr(tz) @ R.ry(-pitch) @ R.tr(-P[3])
        out = np.zeros_like(s.V)
        for k, ix, w in s.g: m = B @ bk[k]; out[ix] += w[:, None] * (s.V[ix] @ m[:3, :3].T + m[:3, 3])
        s.o.data.vertices.foreach_set('co', out.astype('f4').ravel()); s.me.update(); s.o.hide_render = False; return s
    def ansatz(s, i): p, d = F.ansatz(i); return (s.M @ np.array([*p, 1.]))[:3], s.M[:3, :3] @ d
