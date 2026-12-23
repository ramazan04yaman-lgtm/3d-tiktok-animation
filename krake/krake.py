# Oktopus in Blender: Haut mit Farbwechsel (Tarnung), Saugnäpfe, Augen, Arme als biegsame Kurven
import sys; sys.path.insert(0, '../hai'); import bpy, math, numpy as np; from mathutils import Vector, Matrix
from tiere import nd, mth, mixc, attr, noise, rng_, plain; import krakenform as K
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); L, PHI = K.L, K.PHI; NS = 53; SG = np.linspace(0, L * 1.03, NS); norm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def haut(W, xray=False):
    m = bpy.data.materials.new('krake'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); lk = t.links.new; re = attr(t, 'rest').outputs['Vector']; un = attr(t, 'unten').outputs['Fac']; sg = attr(t, 'saug').outputs['Fac']; val = {}
    def V(n, d): q = nd(t, 'ShaderNodeValue'); q.outputs[0].default_value = d; val[n] = q.outputs[0]; return q.outputs[0]
    cam, dunk, blass = V('tarn', 0.), V('dunkel', 0.), V('blass', 0.); n1, n2, n3 = noise(t, re, 2.3, 4, .6), noise(t, re, 9, 4, .65), noise(t, re, 34, 2, .6); vo = nd(t, 'ShaderNodeTexVoronoi'); lk(re, vo.inputs['Vector']); vo.inputs['Scale'].default_value = 46; pt = rng_(t, vo.outputs['Distance'], .55, .18)
    vb = nd(t, 'ShaderNodeTexVoronoi'); lk(re, vb.inputs['Vector']); vb.inputs['Scale'].default_value = 9; fl = rng_(t, vb.outputs['Distance'], .42, .20)
    c = mixc(t, rng_(t, n1, .32, .68), (.40, .085, .030), (.62, .20, .07)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, n2, .50, .70), .75), c, (.20, .028, .016)); c = mixc(t, mth(t, 'MULTIPLY', fl, .38), c, (.80, .42, .22)); c = mixc(t, mth(t, 'MULTIPLY', pt, .40), c, (.13, .016, .012))
    c = mixc(t, mth(t, 'MULTIPLY', dunk, .75), c, (.10, .010, .010)); c = mixc(t, mth(t, 'MULTIPLY', blass, .8), c, (.62, .52, .46))
    st = mixc(t, rng_(t, n1, .35, .62), (.045, .052, .042), (.20, .165, .115)); st = mixc(t, rng_(t, n2, .54, .66), st, (.28, .25, .19)); st = mixc(t, mth(t, 'MULTIPLY', rng_(t, noise(t, re, 4.2, 3), .56, .66), .8), st, (.07, .10, .035)); st = mixc(t, mth(t, 'MULTIPLY', pt, .5), st, (.03, .03, .025))
    kf = rng_(t, mth(t, 'ADD', mth(t, 'SUBTRACT', mth(t, 'MULTIPLY', cam, 1.7), .85), n2), .42, .58); c = mixc(t, kf, c, st)  # Welle aus Farbzellen
    hell = mixc(t, n2, (.62, .36, .27), (.80, .58, .46)); c = mixc(t, mth(t, 'MULTIPLY', un, mth(t, 'SUBTRACT', 1., mth(t, 'MULTIPLY', cam, .7))), c, hell); c = mixc(t, sg, c, mixc(t, mth(t, 'MULTIPLY', cam, .6), (.86, .66, .54), (.20, .17, .13)))
    p = nd(t, 'ShaderNodeBsdfPrincipled'); lk(W.caustic(t, c), p.inputs['Base Color']); lk(mth(t, 'ADD', .30, mth(t, 'MULTIPLY', cam, .45)), p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .5; bp = nd(t, 'ShaderNodeBump'); lk(mth(t, 'ADD', .45, mth(t, 'MULTIPLY', cam, .5)), bp.inputs['Strength']); bp.inputs['Distance'].default_value = .02
    lk(mth(t, 'ADD', mth(t, 'MULTIPLY', n3, .8), mth(t, 'ADD', mth(t, 'MULTIPLY', n2, 1.2), mth(t, 'MULTIPLY', pt, .35))), bp.inputs['Height']); lk(bp.outputs[0], p.inputs['Normal']); o = p.outputs[0]
    if xray: lw = nd(t, 'ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.10, .60, .85, 1); e.inputs[1].default_value = 1.1; x = nd(t, 'ShaderNodeMixShader'); lk(mth(t, 'ADD', mth(t, 'POWER', lw.outputs[1], 2.0), .045), x.inputs[0]); lk(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); lk(e.outputs[0], x.inputs[2]); o = x.outputs[0]
    W.finish(t, o); return m, val
def glut(W, name, col, st=1.5):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); lw = nd(t, 'ShaderNodeLayerWeight'); e = nd(t, 'ShaderNodeEmission'); t.links.new(mixc(t, lw.outputs[1], tuple(q * st for q in col), tuple(q * .35 for q in col)), e.inputs[0]); W.finish(t, e.outputs[0]); return m, e.inputs[1]
def netz(name, V, F, mats, attrs={}):
    me = bpy.data.meshes.new(name); me.from_pydata(np.asarray(V, float).tolist(), [], F if isinstance(F, list) else F.tolist()); me.shade_smooth()
    for k, v in attrs.items(): me.attributes.new(k, 'FLOAT_VECTOR' if v.ndim == 2 else 'FLOAT', 'POINT').data.foreach_set('vector' if v.ndim == 2 else 'value', v.astype('f4').ravel())
    me.materials.append(mats); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def rohr(C, R, n=10, cap=True):  # Schlauch entlang Punkten
    C = np.asarray(C, float); T = norm(np.gradient(C, axis=0)); N = np.zeros_like(C); a = np.array((0, 0, 1.)) if abs(T[0, 2]) < .9 else np.array((1., 0, 0)); 
    for i in range(len(C)): a = norm(a - T[i] * (a @ T[i])); N[i] = a
    B = np.cross(T, N); A = np.linspace(0, 2 * np.pi, n, endpoint=False); v = (C[:, None] + (N[:, None] * np.cos(A)[None, :, None] + B[:, None] * np.sin(A)[None, :, None]) * np.asarray(R)[:, None, None]).reshape(-1, 3); k = len(C); f = [(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(k - 1) for j in range(n)] + ([tuple(range(n))[::-1], tuple(range((k - 1) * n, k * n))] if cap else []); return v, f
def napf(n=14):  # ein Saugnapf (Rand mit Mulde), Einheit r=1, zeigt nach -h
    pr = [(.55, .35), (.85, -.05), (1.0, -.42), (.90, -.62), (.66, -.60), (.46, -.28), (.0, -.12)]; A = np.linspace(0, 2 * np.pi, n, endpoint=False); v = [(r * math.cos(a), r * math.sin(a), h) for r, h in pr[:-1] for a in A] + [(0, 0, pr[-1][1])]; f = [(i * n + j, i * n + n + j, i * n + n + (j + 1) % n, i * n + (j + 1) % n) for i in range(5) for j in range(n)] + [(5 * n + j, 6 * n, 5 * n + (j + 1) % n) for j in range(n)]; return np.array(v), f
class Krake:
    def __init__(s, W):
        d = np.load('build/krake.npz'); v, f = d['v'].astype(float), d['f']; s.sc = 1.; s.emp = bpy.data.objects.new('krake', None); bpy.context.collection.objects.link(s.emp); s.mat, s.val = haut(W); s.xm, _ = haut(W, True); s.arm = [None] * 8; s.fa = np.ones(8)
        # Koordinaten je Punkt in den zwei nächsten Armen
        th = np.arctan2(v[:, 1], v[:, 0]); q = (th - PHI[0]) / (np.pi / 4); i0 = np.floor(q).astype(int); fr = q - i0; s.i0, s.i1 = i0 % 8, (i0 + 1) % 8; s.w1 = sst(.12, .88, fr); rr = np.hypot(v[:, 0], v[:, 1])
        far = rr > 1.15; s.w1 = np.where(far, (fr > .5) * 1., s.w1); s.loc = lambda ii: np.stack([v[:, 0] * np.cos(PHI[ii]) + v[:, 1] * np.sin(PHI[ii]), -v[:, 0] * np.sin(PHI[ii]) + v[:, 1] * np.cos(PHI[ii]), v[:, 2]], 1); s.l0, s.l1 = s.loc(s.i0), s.loc(s.i1)
        s.v = v; s.starr = sst(.13, .30, v[:, 2]) * sst(.62, .30, rr); s.starr = np.maximum(s.starr, sst(.22, .12, rr)); s.mant = sst(K.MZ - .10, K.MZ + .42, v[:, 2]); from mathutils import noise as N; import os
        if os.path.exists('build/warz.npy') and len(np.load('build/warz.npy')) == len(v): s.warz = np.load('build/warz.npy')
        else: s.warz = np.array([max(0, N.fractal(Vector(p) * 5.5, 1, 2, 3)) ** 1.2 + .30 * max(0, N.noise(Vector(p) * 17)) for p in v]); np.save('build/warz.npy', s.warz)
        n_ = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); [np.add.at(n_, f[:, k], fn) for k in range(3)]; s.nr = norm(n_); s.nr *= np.sign((s.nr[:, 2] * (v[:, 2] - .5)).sum()); unt = sst(-.015, -.07, v[:, 2]) * sst(.0, .05, rr)
        s.o = netz('krake', v, f, s.mat, dict(rest=v, unten=unt, saug=np.zeros(len(v))))
        sv, sf = napf(); SV, SF, SA = [], [], []
        for a in range(8):
            u = .30; k = 0
            while u < L * .97:
                r = float(K.rad(u)); q = r * .47; m = sv * q; c = (u, (1 if k % 2 else -1) * r * .44, -math.sqrt(max(0, 1 - .44**2)) * r * .97); b = len(SV) * len(sv); SV.append(m + c); SF += [tuple(i + b for i in g) for g in sf]; SA += [a] * len(sv); u += q * 1.12; k += 1
        s.sl = np.concatenate(SV); s.sa = np.array(SA); s.so = netz('saugnaepfe', s.sl, SF, s.mat, dict(rest=s.sl + np.stack([s.sa * 3., s.sa * 0, s.sa * 0], 1), unten=np.ones(len(s.sl)), saug=np.ones(len(s.sl)))); s.eye(W); s.innen(W); s.teile = [s.o, s.so, *s.au]
        for o in s.teile + s.xr: o.parent = s.emp
        s.weg()
    def eye(s, W):
        m = bpy.data.materials.new('kauge'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = nd(t, 'ShaderNodeTexCoord').outputs['Object']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(o, sp.inputs[0]); x, y = sp.outputs[0], sp.outputs[1]; r = mth(t, 'SQRT', mth(t, 'ADD', mth(t, 'MULTIPLY', x, x), mth(t, 'MULTIPLY', y, y)))
        e = mth(t, 'ADD', mth(t, 'POWER', mth(t, 'DIVIDE', mth(t, 'ABSOLUTE', x), .60), 4.), mth(t, 'POWER', mth(t, 'DIVIDE', mth(t, 'ABSOLUTE', y), .20), 2.)); c = mixc(t, noise(t, o, 7, 3, .6), (.42, .20, .03), (.78, .50, .14)); c = mixc(t, rng_(t, r, .74, .92), c, (.05, .012, .008)); c = mixc(t, rng_(t, e, 1.25, .85), c, (.002, .002, .003))
        b = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .05; b.inputs['Coat Weight'].default_value = 1; W.finish(t, b.outputs[0]); s.au = []
        for sd in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24); q = bpy.context.object; bpy.ops.object.shade_smooth(); q.scale = (.092,) * 3; q.location = (-.068, sd * .250, .485); q.rotation_euler = Vector((-.38, sd, .10)).to_track_quat('Z', 'Y').to_euler(); q.data.materials.append(m); s.au.append(q)
    def innen(s, W):  # drei Herzen + blaue Adern (Röntgenblick)
        hm, _ = glut(W, 'herz', (1.0, .05, .07), 1.8); hb, _ = glut(W, 'herz2', (.95, .16, .28), 1.6); am, _ = glut(W, 'ader', (.03, .28, 1.0), 1.9); s.hz = []
        def herz(c, r, m):
            n, k = 28, 18; v = []; U = np.linspace(.02, np.pi - .02, k); A = np.linspace(0, 2 * np.pi, n, endpoint=False)
            for u in U:
                for a in A: q = 1 - .32 * (1 - math.cos(u)) / 2 + .30 * math.exp(-((u - .55) / .5)**2) * abs(math.cos(a)); v.append((.72 * r * q * math.sin(u) * math.cos(a) * .9, r * q * math.sin(u) * math.sin(a) * .62 + r * .95 * q * math.sin(u) * math.cos(a) * .55, r * 1.25 * math.cos(u)))
            f = [(i * n + j, i * n + n + j, i * n + n + (j + 1) % n, i * n + (j + 1) % n) for i in range(k - 1) for j in range(n)] + [tuple(range(n)), tuple(range((k - 1) * n, k * n))[::-1]]; o = netz('herz', v, f, m); s.hz.append((o, np.array(c)))
        herz((.02, 0, .98), .145, hm); herz((.02, .25, 1.16), .098, hb); herz((.02, -.25, 1.16), .098, hb); AV, AF = [], []; s.ai = []
        def ad(C, r):
            v, f = rohr(C, np.full(len(C), r)); b = sum(map(len, AV)); AV.append(v); AF.extend(tuple(i + b for i in q) for q in f); s.ai += [-1] * len(v)
        for sd in (-1, 1): ad([(0, 0, .98), (.0, sd * .12, 1.01), (.02, sd * .25, 1.16), (.05, sd * .25, 1.26), (.06, sd * .16, 1.38)], .020)
        ad([(.02, 0, 1.0), (.04, 0, .80), (.02, 0, .55), (0, 0, .30), (0, 0, .08)], .034); ad([(.02, 0, 1.0), (.10, 0, 1.2), (.12, 0, 1.40)], .024)
        for a in range(8):
            u = np.linspace(.0, L * .9, 40); v, f = rohr(np.stack([u, 0 * u, .012 * np.sin(u * 9)], 1), .022 * (1 - u / L)**.6 + .003, 6); b = sum(map(len, AV)); AV.append(v); AF.extend(tuple(i + b for i in q) for q in f); s.ai += [a] * len(v)
        s.av = np.concatenate(AV); s.ai = np.array(s.ai); s.ao = netz('adern', s.av, AF, am); s.xr = [o for o, _ in s.hz] + [s.ao]
    def weg(s):
        for o in s.teile + s.xr: o.hide_render = True
    def farbe(s, tarn=0., dunkel=0., blass=0.):
        for k, v in dict(tarn=tarn, dunkel=dunkel, blass=blass).items(): s.val[k].default_value = v
    def _map(s, i, l):  # Punkt (längs, quer, hoch) im Arm i -> gebogene Lage
        f = s.fa[i]; u = l[:, 0]; k = sst(.25, .55, u); g = np.where(u > .25, .25 + (u - .25) * (1 - k + k * f), u) if np.ndim(f) else u; u2 = np.clip(g, 0, SG[-1]); q = u2 / SG[1]; j = np.minimum(q.astype(int), NS - 2); r = (q - j)[:, None]; P = s.C[i, j] * (1 - r) + s.C[i, j + 1] * r; N = norm(s.N[i, j] * (1 - r) + s.N[i, j + 1] * r); T = norm(s.T[i, j] * (1 - r) + s.T[i, j + 1] * r); B = np.cross(N, T); d = np.where(l[:, 0] < 0, l[:, 0], 0) + np.where(g > SG[-1], g - SG[-1], 0); w = 1 - .45 * sst(.25, 1.0, l[:, 0]) * (1 - f); return P + T * d[:, None] + B * (l[:, 1] * w)[:, None] + N * (l[:, 2] * w)[:, None]
    def pose(s, loc=(0, 0, 0), yaw=0., pitch=0., roll=0., arme=None, ziel={}, mantel=(.55, 0.), atem=0., flach=(1, 1, 1), tarn=None, warz=0., boden=None, xray=False, puls=0., loch=None):
        """arme(i, s) -> (Hebung, Seitwinkel) entlang des Arms; ziel = {Arm: (Weltpunkte, Oben-Vektor)}; mantel = Kippwinkel nach hinten/Seite; boden = Höhe des Untergrunds in lokalen Koordinaten"""
        for o in s.teile: o.hide_render = False
        for o in s.xr: o.hide_render = not xray
        m_ = s.xm if xray else s.mat
        for o in (s.o, s.so):
            if o.data.materials[0] != m_: o.data.materials[0] = m_
        s.M = np.array(Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(pitch, 4, 'Y') @ Matrix.Rotation(roll, 4, 'X') @ Matrix.Diagonal((*(s.sc * q for q in flach), 1))); h = SG[1]; s.C = np.zeros((8, NS, 3)); s.T, s.N = s.C.copy(), s.C.copy(); Mi = np.linalg.inv(s.M)
        for i in range(8):
            if i in ziel:  # Kurve durch Weltpunkte
                pts, ob = ziel[i][:2]; p = np.array([(Mi @ np.array([*q, 1.]))[:3] for q in pts]); ph = PHI[i]; e = np.array((math.cos(ph), math.sin(ph), 0)); p = np.concatenate([[0 * e, e * .30], p]); G = np.linspace(0, len(p) - 1, 260); j = np.minimum(G.astype(int), len(p) - 2); r = (G - j)[:, None]; pp = np.concatenate([[2 * p[0] - p[1]], p, [2 * p[-1] - p[-2]]]); a, b, c, d = pp[j], pp[j + 1], pp[j + 2], pp[j + 3]
                cu = .5 * (2 * b + (c - a) * r + (2 * a - 5 * b + 4 * c - d) * r * r + (3 * b - a - 3 * c + d) * r**3); D = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(cu, axis=0), axis=1))]); LL = D[-1]; tt = SG / SG[-1]; k = min(1., .30 / LL * L / .30 * 1.0); dd = LL * tt; dd = np.where(SG < .3, SG, .3 + (LL - .3) * (SG - .3) / (SG[-1] - .3)); s.C[i] = np.stack([np.interp(dd, D, cu[:, q]) for q in range(3)], 1); s.T[i] = norm(np.gradient(s.C[i], axis=0)); o_ = (Mi[:3, :3] @ np.array(ob, float)); o_ = o_ / np.linalg.norm(o_); w = sst(.2, 1.0, SG)[:, None]; up = np.array((0, 0, 1.)) * (1 - w) + o_ * w; s.N[i] = norm(up - s.T[i] * (up * s.T[i]).sum(1, keepdims=True)); continue
            el, az = arme(i, SG) if arme else (0 * SG, 0 * SG); el, az = np.broadcast_to(el, SG.shape).copy(), np.broadcast_to(az, SG.shape); w = sst(.12, .5, SG); el = el * w; az = PHI[i] + az * w; p = np.zeros(3)
            for j in range(NS):
                s.C[i, j] = p; e = el[j]
                if boden is not None and SG[j] > .1:
                    zz = boden(*(s.M @ np.array([*p, 1.]))[:2]) if callable(boden) else boden; zl = (zz - s.M[2, 3]) / (s.sc * flach[2]) + float(K.rad(SG[j])) * .95; e = max(e, math.atan2(zl - p[2], .16)) if e < .9 else e; el[j] = e
                p = p + h * np.array((math.cos(e) * math.cos(az[j]), math.cos(e) * math.sin(az[j]), math.sin(e)))
            if boden is not None: el = np.convolve(np.pad(el, 2, 'edge'), np.ones(5) / 5, 'valid')
            s.T[i] = np.stack([np.cos(el) * np.cos(az), np.cos(el) * np.sin(az), np.sin(el)], 1); s.N[i] = np.stack([-np.sin(el) * np.cos(az), -np.sin(el) * np.sin(az), np.cos(el)], 1)
        def biege(v):  # Mantel kippen + atmen
            w = sst(K.MZ - .10, K.MZ + .42, v[:, 2])[:, None]; q = v.copy(); at = 1 + atem * w[:, 0] * .10; q[:, 0] = v[:, 0] * at; q[:, 1] = v[:, 1] * at; z0 = K.MZ; a = mantel[0] * w[:, 0]; b = mantel[1] * w[:, 0]; x, y, z = q[:, 0], q[:, 1], q[:, 2] - z0; x2 = x * np.cos(a) + z * np.sin(a); z2 = -x * np.sin(a) + z * np.cos(a); y2 = y * np.cos(b) + z2 * np.sin(b); z3 = -y * np.sin(b) + z2 * np.cos(b); return np.stack([x2, y2, z3 + z0], 1)
        v = s.v + s.nr * (s.warz * warz * .13)[:, None]; dl = (s.nr * (s.warz * warz * .13)[:, None]); A = s._map(s.i0, s.l0); B = s._map(s.i1, s.l1); w = s.w1[:, None]; Q = A * (1 - w) + B * w; Q = Q + dl * (warz > 0); st = s.starr[:, None]; Q = Q * (1 - st) + biege(v) * st; Lo = (lambda q: q) if loch is None else (lambda q: (loch(q @ s.M[:3, :3].T + s.M[:3, 3]) - s.M[:3, 3]) @ Mi[:3, :3].T); s.o.data.vertices.foreach_set('co', Lo(Q).astype('f4').ravel()); s.o.data.update()
        s.so.data.vertices.foreach_set('co', Lo(s._map(s.sa, s.sl)).astype('f4').ravel()); s.so.data.update()
        for sd, o in zip((-1, 1), s.au): e = np.array([(-.068, sd * .250, .485), (-.068, sd * .250, .485 + .092), (-.068 + .092, sd * .25, .485)]); q = Lo(e); o.location = q[0]; o.scale = (min(.092, np.linalg.norm(q[1] - q[0]) * 1.1, np.linalg.norm(q[2] - q[0]) * 1.1),) * 3
        if xray:
            k = s.ai >= 0; Q = biege(s.av); Q[k] = s._map(s.ai[k], s.av[k]); s.ao.data.vertices.foreach_set('co', Q.astype('f4').ravel()); s.ao.data.update()
            for n, (o, c) in enumerate(s.hz): o.location = biege(c[None])[0]; o.rotation_euler = (0, mantel[0], 0); ph = puls - (.18 if n else 0); z = 1 + .20 * math.exp(-((ph % 1) - .15)**2 / .006); o.scale = (z,) * 3
        s.emp.matrix_world = Matrix(s.M.tolist()); return s
    def punkt(s, i, u): q = u / SG[1]; j = min(int(q), NS - 2); return (s.M @ np.array([*(s.C[i, j] * (1 - q + j) + s.C[i, j + 1] * (q - j)), 1.]))[:3]
    def welt(s, p): return (s.M @ np.array([*p, 1.]))[:3]
