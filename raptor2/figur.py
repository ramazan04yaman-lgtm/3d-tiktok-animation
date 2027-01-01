# Comic-Huhn <-> Velociraptor (alle Maße stufenlos, echte Federn), dazu Protoceratops und Echse. Jedes Bild neu aus numpy-Punkten
import bpy, sys, math, os, json, numpy as np
from mathutils import Vector, Matrix, noise
_a = sys.argv; sys.argv = ['x', 'angler']; _s = open('../angler/probe.py').read(); exec(_s[:_s.index('def koerper(')]); exec(_s[_s.index('def boden('):_s.index('CAM = Vector')]); sys.argv = _a
A_ = np.array; le = lambda a, b, k: a + (b - a) * k
def ez(u, a=0., b=1.): k = min(1, max(0, (u - a) / (b - a + 1e-9))); return k * k * (3 - 2 * k)
norm = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def kurve(P, n):
    P = np.asarray(P, float); k = len(P); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); u = np.linspace(0, k - 1, n) if np.isscalar(n) else np.asarray(n) * (k - 1); i = np.minimum(u.astype(int), k - 2); t = (u - i)[:, None]; a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (-a + 3 * b - 3 * c + d) * t**3)
def rahmen(C, y=(0, 1, 0)): T = norm(np.gradient(C, axis=0)); N = norm(np.cross(T, y)); return T, N, np.cross(N, T)
def schlauch(C, w, h, m, y=(0, 1, 0)):
    T, N, S = rahmen(C, y); f = np.linspace(0, 2 * np.pi, m, False); return C[:, None] + S[:, None] * (np.cos(f)[None] * np.asarray(w)[:, None])[..., None] + N[:, None] * (np.sin(f)[None] * np.asarray(h)[:, None])[..., None]
def dreh(yaw=0, pitch=0, roll=0): return np.array(Matrix.Rotation(yaw, 3, 'Z') @ Matrix.Rotation(-pitch, 3, 'Y') @ Matrix.Rotation(roll, 3, 'X'))  # pitch + = nach oben
class Netz:
    def __init__(s, n, m, zu, M, eltern, anz=1):
        F = [(q * n * m + i * m + j, q * n * m + i * m + (j + 1) % m, q * n * m + (i + 1) * m + (j + 1) % m, q * n * m + (i + 1) * m + j) for q in range(anz) for i in range(n - 1) for j in range(m if zu else m - 1)]
        s.o = mesh('n', np.zeros((n * m * anz, 3)), F, M, np.zeros((n * m * anz, 3))); s.o.parent = eltern; s.me = s.o.data; s.nv = n * m * anz
    def setz(s, P, C=None):
        s.me.vertices.foreach_set('co', np.asarray(P, 'f').ravel())
        if C is not None: s.me.color_attributes['Col'].data.foreach_set('color', np.c_[np.clip(np.broadcast_to(C, (*np.shape(P)[:-1], 3)).reshape(-1, 3), 0, 1), np.ones(s.nv)].astype('f').ravel())
        s.me.update()
def zeig(o, an): o.hide_render = not an
FT = np.linspace(0, 1, 6); FB = A_([.30, .80, 1, .97, .70, .06]); FQ = A_([-1, 0, 1])
def feder(B, D, N, L, W, rund=-.18):  # B, D, N: (k,3), L, W: (k,) -> (k, 6, 3, 3)
    S = norm(np.cross(D, N)); L, W = np.broadcast_to(L, len(B)), np.broadcast_to(W, len(B))
    return B[:, None, None] + (D[:, None] * (L[:, None] * FT[None])[..., None] + N[:, None] * (L[:, None] * rund * FT[None]**2)[..., None])[:, :, None] + S[:, None, None] * (W[:, None, None] * FB[None, :, None] * FQ[None, None])[..., None] - N[:, None, None] * (W[:, None, None] * .30 * np.abs(FQ)[None, None] * FB[None, :, None])[..., None]

class Tier:  # Gemeinsames: Kopf mit Kiefer, Zähne, Kulleraugen
    def __init__(s, iris, s_=1.):
        s.e = bpy.data.objects.new('tier', None); sc.collection.objects.link(s.e); s.e.rotation_mode = 'XYZ'; s.s_ = s_; s.alle = []
        s.hm = mat('haut', None, .5, bump=.45, bs=16, coat=.15); s.fm = mat('feder', None, .62); s.hornm = mat('horn', None, .25, coat=.6); s.zm = mat('zahn', (.93, .90, .80), .2, coat=.6)
        s.ok = s.netz(40, 40, True, s.hm); s.uk = s.netz(24, 28, True, s.hm); s.zu_ = s.netz(5, 8, True, s.zm, 36); s.zg = s.netz(12, 14, True, mat('zunge', (.85, .16, .20), .3, coat=.6))
        s.im = mat('iris', iris, .15, coat=1, fog=False); W_, D_, G_ = mat('weiss', (.95, .95, .92), .12, coat=1, emit=.05, fog=False), mat('d', (.006, .006, .008), .15, coat=1, fog=False), mat('gl', (1, 1, 1), .1, emit=2.5, fog=False)
        s.au = [dict(w=s.kugel(W_), r=s.kugel(D_), i=s.kugel(s.im), p=s.kugel(D_), g=s.kugel(G_), l=s.netz(12, 36, True, s.hm)) for _ in (0, 1)]
    def netz(s, *a): n = Netz(*a[:4], s.e, *a[4:]); s.alle.append(n.o); return n
    def kugel(s, M): o = kugel((0, 0, 0), 1, M, seg=28); o.parent = s.e; o.rotation_mode = 'QUATERNION'; s.alle.append(o); return o
    def aus(s): [zeig(o, False) for o in s.alle]
    def lage(s, pos, yaw, gr, roll=0, pitch=0): [zeig(o, True) for o in s.alle]; s.e.location = pos; s.e.rotation_euler = (roll, -pitch, yaw); s.e.scale = (gr * s.s_,) * 3; bpy.context.view_layer.update()
    def welt(s, p): return s.e.matrix_world @ Vector(p)
    def kopf(s, D, o, R, offen, zahn, fo, fu, lidc, lid=.42, mood=0., blick=None, pup=.55):
        X = kurve(np.c_[D['hx'], D['ho'], D['hu'], D['hw']], 40); x, ob, un, w = X.T; w = np.maximum(w, .012); f = np.linspace(0, 2 * np.pi, 40, False); sf, cf = np.sin(f), np.cos(f); e = .72
        P = np.stack([np.broadcast_to(x[:, None], (40, 40)), w[:, None] * (np.sign(cf) * np.abs(cf)**e)[None], np.where(sf[None] > 0, ob[:, None] * np.abs(sf[None])**.9, un[:, None] * np.abs(sf[None])**.55)], -1); P[0, :, 1:] = P[0, :, 1:] * .3; s.KL = P; s.KR, s.KO = R, o
        t = np.linspace(0, 1, 40)[:, None]; C = fo(P, t); rot = ((sf[None] < -.35) & (x[:, None] > D['jx'] + .12))[..., None]; C = np.where(rot, A_((.55, .07, .09)), C); W = o + P @ R.T; s.ok.setz(W, C); s.OK = W
        jx, jz, jl, jd = D['jx'], D['jz'], D['jl'], D['jd']; u = np.linspace(0, 1, 24); cx = jx + jl * u; br = np.interp(cx, x, w) * .93 * np.where(u > .9, np.sqrt(np.maximum(.02, 1 - ((u - .9) / .1)**2)), 1); un_ = -jd * (1 - .55 * u**1.5) * np.sqrt(np.maximum(.03, 1 - u**9)); g = np.linspace(0, 2 * np.pi, 28, False); sg, cg = np.sin(g), np.cos(g); zo = np.interp(cx, x, un) - jz
        Q = np.stack([np.broadcast_to((jl * u)[:, None], (24, 28)), br[:, None] * np.sign(cg) * np.abs(cg)**.7, np.where(sg[None] > 0, zo[:, None] + .01 * sg[None], zo[:, None] + un_[:, None] * np.abs(sg[None])**.7)], -1); CJ = np.where((sg[None] > .15)[..., None], A_((.50, .06, .08)), fu(Q, u[:, None])); RJ = dreh(0, -offen); jj = lambda q: o + (A_([jx, 0, jz]) + q @ RJ.T) @ R.T; s.uk.setz(jj(Q), CJ); s.JJ = jj
        uz = np.linspace(0, 1, 12); zc = np.stack([jl * (.12 + .68 * uz), 0 * uz, np.interp(.12 + .68 * uz, u, zo) + .03 + .10 * uz**2 * offen], -1); zw = np.interp(jx + zc[:, 0], x, w) * .55 * np.sqrt(np.maximum(.02, 1 - uz**6)); s.zg.setz(jj(schlauch(zc, zw, zw * .25 + .004, 14)))
        zeig(s.zu_.o, zahn > .02); uz = np.linspace(.20, .95, 9); tt = np.linspace(0, 1, 5); c_ = np.linspace(0, 2 * np.pi, 8, False); ZZ = []
        for oben in (1, 0):
            for sgn in (-1, 1):
                v = uz - (0 if oben else .04); bx = jx + jl * v; by = sgn * np.interp(bx, x, w) * (.86 if oben else .78); bz = np.interp(bx, x, un) + (.03 if oben else -.02); l = zahn * D['zl'] * (1 + .25 * np.sin(np.arange(9) * 2.3)) * (1 if oben else .75); r_ = l * .30 * (1 - tt[:, None])**.8 + .001
                q = np.stack([(bx - (0 if oben else jx))[:, None, None] - (l[:, None] * tt**2 * .35)[..., None] + r_.T[..., None] * np.cos(c_), by[:, None, None] + r_.T[..., None] * .6 * np.sin(c_), (bz - (0 if oben else jz))[:, None, None] + (-1 if oben else 1) * (l[:, None] * tt)[..., None] + 0 * c_], -1); ZZ.append(o + q @ R.T if oben else jj(q))
        s.zu_.setz(np.concatenate(ZZ)); inv = s.e.matrix_world.inverted(); RM = Matrix(R.tolist())
        for sg_, E_ in zip((-1, 1), s.au):
            c = Vector(o) + RM @ Vector((D['ax'], D['ay'] * sg_, D['az'])); r_ = D['ar']; b = RM @ Vector((.75, .5 * sg_, .05)) if blick is None else inv @ Vector(blick) - c; b = b.normalized(); au = (RM @ Vector((.42, sg_, .12))).normalized(); w_ = b.angle(au); b = b if w_ < 1.0 else au.slerp(b, 1.0 / w_); q = b.to_track_quat('Z', 'Y'); E_['w'].location = c; E_['w'].scale = (r_,) * 3
            for k, f_, h in (('r', .66, .78), ('i', .60, .82), ('p', .60 * pup, .945)): oo = E_[k]; oo.location = c + b * r_ * h; oo.scale = (r_ * f_, r_ * f_, r_ * f_ * .3); oo.rotation_quaternion = q
            up = RM @ Vector((0, 0, 1)); se = b.cross(up).normalized(); E_['g'].location = c + (b + .30 * up - .28 * se).normalized() * r_ * 1.05; E_['g'].scale = (r_ * .13,) * 3
            n = (up + mood * (RM @ Vector((0, -sg_, 0))) + .12 * b).normalized(); xx = b.cross(n).normalized(); yy = n.cross(xx); th, f_ = np.meshgrid(np.linspace(.01, max(.05, lid), 12), np.linspace(0, 2 * np.pi, 36, False), indexing='ij'); E_['l'].setz(A_(c) + r_ * 1.10 * (A_(n) * np.cos(th)[..., None] + (A_(xx) * np.cos(f_)[..., None] + A_(yy) * np.sin(f_)[..., None]) * np.sin(th)[..., None]), lidc)
def bein(h, f, L1, L2, L3, kn, heb=0.):  # Hüfte, Fuß -> Knie, Knöchel (Knie vorn, kn = Neigung des Mittelfußes)
    a = f + L3 * norm(A_([-kn - heb, 0, 1.])); d = a - h; l = min(np.linalg.norm(d), (L1 + L2) * .995); d = norm(d); a = h + d * l; c = (L1**2 - L2**2 + l * l) / (2 * l); q = math.sqrt(max(1e-4, L1**2 - c * c)); v = norm(np.cross([0, 1, 0], -d)); v = v if v[0] > 0 else -v; return h + d * c + v * q, a
def klaue(b, d, l, r, kr, n=8, m=8):  # gebogene Kralle: Ansatz, Richtung, Länge, Dicke, Krümmung nach unten (Bogen in rad)
    d = norm(A_(d, )); y = norm(np.cross([0, 0, 1], d)); up = np.cross(d, y); u = np.linspace(0, 1, n); a = kr * u; st = l / n; T = d[None] * np.cos(a)[:, None] - up[None] * np.sin(a)[:, None]; C = b + np.cumsum(T * st, 0) - T[0] * st; return schlauch(C, r * .6 * (1 - u)**.7 + .002, r * (1 - u)**.7 + .002, m, tuple(y))

# Wirbelsäule: Schwanzspitze -> Kopf; (x, z über der Hüfte, halbe Breite, halbe Höhe)
HUHN = dict(hz=.88, sp=A_([(-.92, .42, .06, .06), (-.72, .28, .24, .26), (-.36, .08, .44, .46), (.02, -.02, .52, .54), (.36, .08, .44, .48), (.56, .38, .29, .30), (.66, .72, .21, .22), (.70, 1.00, .19, .20)]),
    hx=A_([-.24, -.14, 0, .12, .22, .31, .43, .54]), ho=A_([.05, .22, .29, .26, .17, .13, .08, -.02]), hu=A_([-.05, -.20, -.24, -.18, -.07, -.05, -.05, -.06]), hw=A_([.03, .20, .25, .22, .14, .11, .075, .012]), jx=.12, jz=-.07, jl=.34, jd=.10, zl=.07, ax=.09, ay=.175, az=.13, ar=.155,
    L=A_([.40, .44, .30]), kn=.30, hb=.24, rb=A_([.25, .15, .055, .045]), ze=.24, aw=A_([(.34, .40, .12), (.02, .50, -.02), (-.22, .47, .05)]), fl=.62, fk=0., ka=1., tail=0.)
RAPT = dict(hz=1.70, sp=A_([(-3.35, .42, .045, .05), (-2.25, .20, .12, .13), (-1.15, .05, .25, .29), (-.25, -.02, .39, .50), (.45, .04, .38, .48), (.92, .34, .25, .30), (1.16, .74, .18, .21), (1.34, 1.10, .17, .19)]),
    hx=A_([-.30, -.17, .02, .22, .50, .80, 1.06, 1.20]), ho=A_([.05, .22, .28, .24, .155, .125, .125, .03]), hu=A_([-.05, -.20, -.24, -.14, -.05, -.05, -.04, -.03]), hw=A_([.03, .19, .235, .20, .145, .115, .095, .03]), jx=.10, jz=-.09, jl=1.00, jd=.12, zl=.105, ax=.14, ay=.165, az=.15, ar=.155,
    L=A_([.66, .78, .58]), kn=.42, hb=.25, rb=A_([.34, .19, .08, .068]), ze=.34, aw=A_([(.62, .30, -.14), (.42, .46, -.48), (.92, .42, -.52)]), fl=.46, fk=1., ka=.0, tail=1.)
def form(k=0., b=0., t=0., a=None):  # k Kopf, b Beine/Körper, t Schwanz, a Arme
    a = b if a is None else a; D = {}; 
    for n in HUHN:
        q = k if n[0] == 'h' and n not in ('hz', 'hb') or n in ('jx', 'jz', 'jl', 'jd', 'zl', 'ax', 'ay', 'az', 'ar', 'ka') else a if n in ('aw', 'fl', 'fk') else t if n == 'tail' else b
        if n == 'sp': q = A_([t, t, t * .7 + b * .3, b, b, b, b, b])[:, None]
        D[n] = HUHN[n] * (1 - q) + RAPT[n] * q
    return D
WEI, WE2 = A_((.92, .88, .80)), A_((.72, .62, .50)); TEAL, NAVY, CREM, ROST = A_((.020, .30, .34)), A_((.012, .055, .13)), A_((.90, .74, .48)), A_((.80, .13, .025))
def gefieder(u, sf, r, h):  # u Länge (0 Schwanz .. 1 Kopf), sf oben(+1)/unten(-1), r Zufall -> Farbe
    w = WEI * (1 - .25 * r[..., None]) * (.80 + .20 * np.clip(sf * .6 + .6, 0, 1))[..., None]; w = np.where((r > .86)[..., None], WE2, w)
    st = (np.sin(u * 62) > .25)[..., None]; rue = np.where(st, NAVY, TEAL) * (1.15 - .4 * r[..., None]); k = np.clip((sf + .30 + .25 * (r - .5)) / .35, 0, 1)[..., None]; d = CREM * (1 - .25 * r[..., None]) * (1 - k) + rue * k; d = np.where((np.abs(sf + .12 + .2 * (r - .5)) < .16)[..., None], ROST, d); h = np.clip(h * 1.5 - np.abs(u - .5)[..., None] * 1., 0, 1) if 0 < h < 1 else h; return w * (1 - h) + d * h
class Vogel(Tier):
    NF, NK, NB = 1500, 170, 300
    def __init__(s, iris=(.95, .42, .03), s_=1., ton=None):
        super().__init__(iris, s_); s.ton = ton or (lambda C: C); r = np.random.default_rng(2); s.k = s.netz(90, 40, True, s.fm); s.f = s.netz(6, 3, False, s.fm, s.NF); s.kf = s.netz(6, 3, False, s.fm, s.NK); s.bn = [s.netz(34, 18, True, s.fm) for _ in (0, 1)]; s.bf = s.netz(6, 3, False, s.fm, 2 * s.NB); s.mf = s.netz(14, 10, True, s.hm, 2); s.zt = s.netz(8, 8, True, s.hm, 8); s.kl = s.netz(8, 8, True, s.hornm, 8 + 6); s.si = s.netz(16, 12, True, s.hornm, 2)
        s.sf = s.netz(6, 3, False, s.fm, 22); s.fg = s.netz(6, 3, False, s.fm, 2 * 26); s.ar = s.netz(20, 10, True, s.fm, 2); s.af = s.netz(6, 3, False, s.fm, 2 * 70); s.fi = s.netz(8, 8, True, s.hm, 6); s.kmm = mat('kamm', (.88, .03, .03), .35, coat=.4); s.ka = [s.kugel(s.kmm) for _ in range(7)]
        # Federplätze: dichter, wo der Körper dick ist
        s.fu = np.sort(r.beta(1.25, 1.1, s.NF) * .97 + .015); g = np.arange(s.NF) * 2.39996; s.fp = (g + r.normal(0, .12, s.NF)) % (2 * np.pi); s.fr = r.random(s.NF); s.r = r.random((400, 3))
    def setz(s, D, pos=(0, 0, 0), yaw=0, pitch=0, roll=0, gr=1., offen=0., zahn=0., h=0., hk=None, kopf=(0, 0, 0), hy=0., hp=0., hr=0., ph=0., schritt=0., hub=.25, duck=0., neig=0., flatter=(0., 0.), arm=(0, 0, 0), fuss=None, wed=.0, sichel=0., klapp=0., plust=0., lid=.40, mood=0., blick=None, pup=.55, bauch=0., auf=0.):
        s.lage(pos, yaw, gr, roll, pitch); hk = h if hk is None else hk; sp = D['sp'].copy(); hz = D['hz'] - duck; kw = A_([0, 0, 0, 0, .05, .38, .74, 1.]); C0 = np.c_[sp[:, 0], 0 * sp[:, 0], sp[:, 1]]; q = A_([math.cos(neig), math.sin(neig)]); C0 = np.stack([C0[:, 0] * q[0] - C0[:, 2] * q[1], C0[:, 1], C0[:, 0] * q[1] + C0[:, 2] * q[0]], -1); C0 += A_(kopf)[None] * kw[:, None]
        sw = np.clip(-C0[:, 0] - .3, 0, None); C0[:, 1] += wed * np.sin(ph * 1. - sw * .9) * sw**1.1 * .30; C0[:, 2] += hz + .03 * math.sin(ph * 2) * min(1, schritt * 2); X = kurve(np.c_[C0, sp[:, 2:] * (1 + bauch * A_([0, 0, .5, 1, .6, 0, 0, 0]))[:, None]], 90); C, w, hh = X[:, :3], X[:, 3], X[:, 4]; w[-3:] *= .9; u = np.linspace(0, 1, 90); f = np.linspace(0, 2 * np.pi, 40, False); R_ = np.zeros((90, 40)) + .5
        F = lambda u, sf, r: s.ton(gefieder(u, sf, r, h)); s.C = C; s.k.setz(schlauch(C, w, hh, 40), F(np.broadcast_to(u[:, None], (90, 40)), np.broadcast_to(np.sin(f), (90, 40)), R_) * .75); T, N, S = rahmen(C)
        i = s.fu * 89; i0 = np.minimum(i.astype(int), 88); t = (i - i0)[:, None]; g = lambda Q: Q[i0] * (1 - t) + Q[i0 + 1] * t; c, T_, N_, S_ = g(C), norm(g(T)), norm(g(N)), norm(g(S)); w_, h_ = g(w[:, None])[:, 0], g(hh[:, None])[:, 0]; cp, sp_ = np.cos(s.fp), np.sin(s.fp); B = c + S_ * (cp * w_)[:, None] + N_ * (sp_ * h_)[:, None]; No = norm(S_ * (cp * h_)[:, None] + N_ * (sp_ * w_)[:, None]); ra = .5 * (w_ + h_); L = (.13 + .40 * ra) * (.85 + .3 * s.fr) * (1 + .25 * plust); OF = lambda K: C[K] + S[K] * (cp * w[K])[:, None] + N[K] * (sp_ * hh[K])[:, None]; zur = norm(OF(np.maximum(i0 - 3, 0)) - OF(np.minimum(i0 + 2, 89))); No = norm(No - zur * (No * zur).sum(-1)[:, None]); Di = norm(zur + No * (.24 + .15 * s.fr + .75 * plust)[:, None] + S_ * ((s.r[s.fr.argsort() % 400, 0] - .5) * .3)[:, None]); Q = feder(B - No * .02, Di, No, L, L * .36)
        CF = F(s.fu, sp_, s.fr); hell = A_([.72, .85, .95, 1, 1.06, 1.15])[None, :, None, None]; s.f.setz(Q, CF[:, None, None] * hell * A_([1, .88, 1])[None, None, :, None])
        # ---- Kopf
        o = C[-1] + A_([.02, 0, .06]); R = dreh(hy, hp, hr); M_ = lambda a, b, k: a * (1 - k) + b * k; GELB, GRAU = A_((1, .46, .02)), A_((.05, .13, .18))
        fo = lambda P, t: s.ton(M_(np.where((P[..., 0:1] > D['hx'][4] - .05), GELB, WEI * .95), np.where((P[..., 2:3] > .02), np.where(P[..., 0:1] > .30, NAVY * 1.3 + .02, TEAL * .9), np.where((P[..., 2:3] > -.06) & (P[..., 0:1] > .15), ROST, CREM)), hk)); fu = lambda Q, t: s.ton(M_(GELB * .9, CREM * .95, hk)); lc = s.ton(M_(WEI * .85, TEAL * .75, hk))
        s.kopf(D, o, R, offen, zahn, fo, fu, lc, lid, mood, blick, pup); K = s.KL; n = s.NK; a_ = 1 + (s.r[:n, 0] * 15).astype(int); b_ = (1 + s.r[:n, 1] * 18).astype(int); Bk = K[a_, b_]; No = norm(Bk * A_([.4, 1, 1])); lk = .11 + .05 * s.r[:n, 2] + .16 * hk * (np.abs(Bk[:, 1]) < .09) * (a_ < 12); Dk = norm(A_([-1, 0, .1]) + No * (.25 + .6 * hk * (np.abs(Bk[:, 1]) < .09))[:, None] + .2 * plust * No); rr = s.r[:n, 1]; kc = np.where((np.abs(Bk[:, 1]) < .09)[:, None], ROST, M_(TEAL, NAVY, rr[:, None])); s.kf.setz(o + feder(Bk - No * .01, Dk, No, lk, lk * .34) @ R.T, s.ton(M_(WEI * (1 - .15 * rr[:, None]), kc, hk))[:, None, None] * hell)
        for j, oo in enumerate(s.ka):  # Kamm und Kehllappen
            ks = D['ka']; zeig(oo, ks > .04); x, z, rx, rz = [(-.14, .30, .075, .11), (-.04, .36, .085, .15), (.07, .37, .085, .16), (.17, .31, .07, .12), (.02, .25, .20, .09), (.24, -.20, .055, .12), (.24, -.20, .055, .12)][j]; oo.location = o + R @ A_([x, (0 if j < 5 else .055 * (1 if j == 5 else -1)), z * (1 if j > 4 else .55 + .45 * ks)]); oo.scale = (rx * ks, (.045 if j < 5 else .035) * ks, rz * ks); oo.rotation_quaternion = Matrix(R.tolist()).to_quaternion()
        # ---- Beine
        L1, L2, L3 = D['L']; hu = C[34]; BF, MF, ZT, KL, SI = [], [], [], [], []; s.fussort = []; s.KNO = []; s.HA = []; fc = s.ton(M_(A_((1, .42, .03)), A_((.34, .25, .17)), h)); inv = s.e.matrix_world.inverted()
        for j, sg in enumerate((-1, 1)):
            hf = A_([float(np.interp(.0, [0, 1], [-.02, 0])), D['hb'] * sg, hz - .08]); p = ph + (0 if sg < 0 else math.pi); heb = 0.
            if fuss is not None and fuss[j] is not None: ff = A_(inv @ Vector(fuss[j])) if len(fuss[j]) == 3 else A_(fuss[j][:3]); heb = 0 if len(fuss[j]) == 3 else fuss[j][3]
            else: ff = A_([.10 + schritt * math.cos(p), D['hb'] * sg * .9, .05 + hub * max(0, math.sin(p)) * min(1, schritt * 3)]); heb = .9 * max(0, math.sin(p)) * min(1, schritt * 2)
            kn, an = bein(hf, ff, L1, L2, L3, D['kn'], heb); s.KNO.append([hf, kn, an, ff]); rb = D['rb']; Y = kurve(np.c_[A_([hf + [0, 0, .12], hf * .55 + kn * .45, kn, kn * .5 + an * .5, an]), [rb[0] * 1.0, rb[0], rb[1] * 1.15, rb[1] * .75, rb[2] * 1.15]], 34); BC = s.ton(gefieder(np.full((34, 18), .5), np.broadcast_to(np.linspace(.9, -.6, 34)[:, None], (34, 18)), np.full((34, 18), .5), h)); SB = schlauch(Y[:, :3], Y[:, 3] * .8, Y[:, 3], 18); s.bn[j].setz(SB, BC * .8)
            n = s.NB; ii = (s.r[:n, 0] * 27 + 1).astype(int); jj_ = (s.r[:n, 1] * 18).astype(int); Bb = SB[ii, jj_]; Nb = norm(Bb - Y[ii, :3]); Tb = norm(np.gradient(Y[:, :3], axis=0))[ii]; lb = .10 + Y[ii, 3] * .7; BF.append((feder(Bb - Nb * .015, norm(Tb + Nb * (.2 + .5 * plust)), Nb, lb, lb * .36), s.ton(gefieder(np.full(n, .5), .9 - 1.5 * ii / 34, s.r[:n, 2], h))[:, None, None] * hell))
            MF.append(schlauch(le(an, ff, np.linspace(0, 1, 14)[:, None]), rb[2] * (1 - .15 * np.sin(np.linspace(0, 3.14, 14))), rb[2] * np.ones(14), 10)); s.fussort.append(ff); zl = D['ze']; sen = -heb * .9
            for z_, a in enumerate((-.42 * sg, 0., .42 * sg, math.pi)):  # innen, Mitte, außen, hinten
                inn = z_ == 0; l = zl * (1. if z_ < 3 else .55) * (1.12 if z_ == 1 else 1); d = A_([math.cos(a), math.sin(a), 0.]); up = (sichel * klapp if inn else 0); rz = D['rb'][3]; e = .25 * (1 - heb); tt = np.linspace(0, 1, 8)[:, None]; zz = (.0 + rz * 1.2 * np.sin(np.pi * tt**.7)) + tt * l * (1.05 * (sichel * (.18 + .62 * klapp) if inn else 0) + sen * .8 * (1 if z_ < 3 else -.5)); sh = 1 - .45 * up if inn else 1; cc = ff + d * l * tt * sh + A_([0, 0, 1.]) * zz - A_([0, 0, .012]); ZT.append(schlauch(cc, rz * (1 - .30 * tt[:, 0]), rz * (1 - .30 * tt[:, 0]), 8, tuple(np.cross([0, 0, 1], d)))); dk = norm(d + A_([0, 0, .15 + sen * .5])); KL.append(klaue(cc[-1], dk, (.11 + .05 * h) * (1 - sichel if inn else 1) + .001, rz * .85 * (1 - sichel if inn else 1) + .001, .9))
                if inn: SI.append(klaue(cc[-1] - dk * .03, norm(d * (1 - .75 * klapp) + A_([0, 0, .55 + 1.3 * klapp])), .50 * sichel + .001, .085 * sichel + .001, 1.9, 16, 12))
        s.bf.setz(np.concatenate([b[0] for b in BF]), np.concatenate([b[1] * np.ones((1, 1, 3, 1)) for b in BF])); s.mf.setz(A_(MF), fc); s.zt.setz(A_(ZT), fc); zeig(s.si.o, sichel > .02); s.si.setz(A_(SI), A_((.035, .028, .03))); s.SI = A_(SI)
        # ---- Arme / Flügel
        FGs, AR, FI, KA, AF = [], [], [], [], []
        for j, sg in enumerate((-1, 1)):
            aw = D['aw'].copy(); aw[:, 2] += hz; aw[1:] += A_(arm)[None] * A_([.45, 1.])[:, None] * D['fk']; c0 = aw[0].copy(); Y = kurve(np.c_[aw, [.13, .085, .05]], 20); ang = flatter[j] if not np.isscalar(flatter) else flatter; fk = D['fk']; n = 26; v = s.r[:13, 0]; q = np.linspace(0, 1, 13); ba = (c0 + np.outer(q, [-.16, .03, -.40]) + [-.02, .09, .08] + np.outer(np.sin(np.pi * q), [.06, .05, 0])) * (1 - fk) + kurve(aw, .5 + .5 * q) * fk; dh = norm(A_([-1, .0, -.22]) + np.outer(q, [-.0, .0, .42])); dr = norm(A_([-.75, .25, -.60]) + np.outer(q, [-.2, .1, .25])); Dh = norm(dh * (1 - fk) + dr * fk); Nh = norm(A_([.05, 1, .25]) * np.ones((13, 1))); Lh = D['fl'] * (.75 + .45 * np.sin(np.pi * q)); P1 = feder(ba, Dh, Nh, Lh, Lh * (.17 - .04 * (1 - fk)), -.10); P2 = feder(ba + Nh * .05 + A_([.10, 0, 0]) * (1 - fk), norm(Dh + [0, 0, -.12]), Nh, Lh * .55, Lh * .13, -.10); P = np.concatenate([P1, P2]); arr = schlauch(Y[:, :3], Y[:, 3], Y[:, 3] * 1.1, 10)
            H_ = aw[2]; vor = norm(aw[2] - aw[1]); fs = [];
            for z_ in range(3): dz = norm(vor + A_([0, (z_ - 1) * .35, -.25 - .1 * z_])); l = (.20 + .06 * (z_ == 1)) * fk + .001; cc = H_ + dz * l * np.linspace(0, 1, 8)[:, None]; fs.append(cc); FI.append(schlauch(cc, .032 * fk * np.ones(8) + .001, .032 * fk * np.ones(8) + .001, 8)); KA.append(klaue(cc[-1], dz, .17 * fk + .001, .034 * fk + .001, 1.5))
            def kl(Q, c0=c0, a=ang): W = Q - c0; cs, sn = math.cos(a), math.sin(a); return c0 + np.stack([W[..., 0], W[..., 1] * cs - W[..., 2] * sn, W[..., 1] * sn + W[..., 2] * cs], -1)
            spr = ang / 1.5; P = kl(P) if ang == 0 else kl(np.concatenate([feder(ba, norm(Dh * (1 - spr) + A_([-.75, .2, -1.1]) * spr), Nh, Lh * (1 + .35 * spr), Lh * .20, -.1), feder(ba + Nh * .045, norm(Dh * (1 - spr) + A_([-.6, .2, -1.1]) * spr), Nh, Lh * .6, Lh * .18, -.1)])); sp3 = A_([1, sg, 1]); FGs.append(P * sp3); AR.append(kl(arr) * sp3); ia, ja = (s.r[:70, 0] * 17).astype(int), (s.r[:70, 1] * 10).astype(int); Ba = arr[ia, ja]; Na = norm(Ba - Y[ia, :3]); Ta = norm(np.gradient(Y[:, :3], axis=0))[ia]; La = .07 + 1.3 * Y[ia, 3]; AF.append(kl(feder(Ba - Na * .01, norm(Ta + .22 * Na), Na, La, La * .36)) * sp3); FI[-3:] = [kl(x) * sp3 for x in FI[-3:]]; KA[-3:] = [kl(x) * sp3 for x in KA[-3:]]; s.hand = H_; s.HA.append(H_ * sp3); s.KNO.append([x * sp3 for x in aw])
        q = np.linspace(0, 1, 13); st = (np.arange(13) % 2)[:, None]; cw = np.concatenate([M_(WEI * .93 * np.ones((13, 1)), np.where(st, NAVY, TEAL), h), M_(WEI * np.ones((13, 1)), ROST * np.ones((13, 1)), h)]); s.fg.setz(np.concatenate(FGs), np.tile(s.ton(cw), (2, 1))[:, None, None] * hell); s.ar.setz(A_(AR), s.ton(M_(WEI, TEAL, h)) * .8); s.af.setz(np.concatenate(AF), np.tile(s.ton(gefieder(np.full(70, .5), np.full(70, .8), s.r[:70, 2], h)), (2, 1))[:, None, None] * hell); zeig(s.fi.o, D['fk'] > .05); s.fi.setz(A_(FI), fc); s.kl.setz(A_(KL + KA), A_((.05, .04, .04)))
        # ---- Schwanzfedern: Huhn = Fächer nach oben, Raptor = flacher Fächer am Ende
        k = D['tail']; n = 22; q = np.linspace(0, 1, 11); sg = A_([-1, 1]); al = le(1.15, 2.65, q); hb = np.stack([-.70 + .0 * q, 0 * q, .30 - .10 * q], -1); hd = np.stack([np.cos(al), 0 * q, np.sin(al)], -1); iz = (q * 34).astype(int); rbz = C[iz]; B, Dd, Nn, Ll, Ww = [], [], [], [], []
        for sg_ in (-1, 1):
            hb_ = hb + [0, .06 * sg_, hz]; hd_ = norm(hd + [0, .22 * sg_, 0]); B.append(hb_ * (1 - k) + (rbz + N[iz] * 0 + S[iz] * (w[iz] * .7 * sg_)[:, None]) * k); Dd.append(norm(hd_ * (1 - k) + norm(-T[iz] + S[iz] * sg_ * (.25 + .55 * q)[:, None]) * k)); Nn.append(np.tile(norm(A_([0, sg_ * (1 - k), k + .01])), (11, 1))); Ll.append(le(.80 * (.75 + .35 * np.sin(np.pi * q)), .55 * (1 - .35 * q), k)); Ww.append(le(.115, .10, k) * np.ones(11))
        cs_ = M_(WEI * .9 * np.ones((22, 1)), np.where((np.arange(22) % 2)[:, None], NAVY, ROST), h); s.sf.setz(feder(np.concatenate(B), np.concatenate(Dd), np.concatenate(Nn), np.concatenate(Ll), np.concatenate(Ww), -.25 * (1 - k)), s.ton(cs_)[:, None, None] * hell); s.o, s.R = o, R
    def maul(s, v=.9): return s.welt(s.o + s.R @ A_([s.KL[int(39 * v), 0, 0], 0, -.06]))

# ---- Vierbeiner: Protoceratops und Echse
PROT = dict(hz=1.05, sp=A_([(-2.35, -.55, .05, .05), (-1.65, -.25, .16, .17), (-1.05, .02, .36, .40), (-.40, .10, .60, .62), (.35, .02, .60, .62), (.95, -.02, .42, .46), (1.25, .02, .33, .36), (1.42, .05, .30, .32)]), hx=A_([-.30, -.15, .10, .40, .70, .95, 1.12, 1.22]), ho=A_([.10, .34, .42, .36, .26, .20, .06, -.14]), hu=A_([-.10, -.28, -.32, -.26, -.18, -.16, -.17, -.26]), hw=A_([.05, .34, .40, .34, .22, .14, .09, .015]), jx=.25, jz=-.20, jl=.78, jd=.20, zl=.0001, ax=.30, ay=.30, az=.20, ar=.19, vx=.62, bx=-.55, by=.42, rb=A_([.25, .17, .13]), L=A_([.55, .52]), kr=1., spr=0.)
ECHS = dict(hz=.30, sp=A_([(-2.1, -.22, .02, .02), (-1.4, -.18, .06, .06), (-.8, -.05, .12, .11), (-.3, .0, .20, .16), (.15, .02, .22, .17), (.50, .06, .15, .13), (.65, .10, .14, .12), (.74, .12, .13, .11)]), hx=A_([-.14, -.06, .04, .14, .26, .36, .43, .47]), ho=A_([.04, .13, .15, .13, .09, .07, .05, .0]), hu=A_([-.03, -.08, -.09, -.07, -.04, -.04, -.03, -.03]), hw=A_([.03, .13, .16, .15, .12, .09, .06, .02]), jx=.06, jz=-.04, jl=.37, jd=.07, zl=.0001, ax=.08, ay=.12, az=.12, ar=.095, vx=.32, bx=-.35, by=.15, rb=A_([.07, .05, .035]), L=A_([.24, .24]), kr=0., spr=.24)
class Vier(Tier):
    def __init__(s, D, o, u, fl, iris, s_=1.):
        super().__init__(iris, s_); s.D, s.f1, s.f2, s.f3 = D, A_(o), A_(u), A_(fl); s.k = s.netz(90, 48, True, s.hm); s.b = s.netz(22, 16, True, s.hm, 4); s.zt = s.netz(7, 8, True, s.hornm, 16); s.kr = s.netz(14, 56, False, s.hm) if D['kr'] else None
        t = np.linspace(0, 1, 90)[:, None]; f = np.linspace(0, 2 * np.pi, 48, False)[None]; s.n1 = A_([[noise.noise(Vector((a * 9, math.cos(b) * 1.5, math.sin(b) * 1.5))) for b in f[0]] for a in t[:, 0]])
    def setz(s, pos=(0, 0, 0), yaw=0, pitch=0, roll=0, gr=1., offen=0., kopf=(0, 0, 0), hy=0., hp=0., hr=0., ph=0., schritt=0., hub=.2, duck=0., wed=.1, lid=.4, mood=0., blick=None, pup=.55, ein=0., schlaff=0.):
        D = s.D; s.lage(pos, yaw, gr, roll, pitch); sp = D['sp']; hz = D['hz'] - duck; kw = A_([0, 0, 0, 0, .05, .45, .8, 1.]); C0 = np.c_[sp[:, 0], 0 * sp[:, 0], sp[:, 1] + hz] + A_(kopf) * kw[:, None]; sw = np.clip(np.abs(C0[:, 0]) - .2, 0, None) * (C0[:, 0] < 0); C0[:, 1] += wed * np.sin(ph - sw * 1.6) * sw; X = kurve(np.c_[C0, sp[:, 2:]], 90); C = X[:, :3]; f = np.linspace(0, 2 * np.pi, 48, False); P = schlauch(C, X[:, 3], X[:, 4], 48); u = np.linspace(0, 1, 90)[:, None]; k = np.clip((np.sin(f)[None] + .35 + .5 * s.n1) / .5, 0, 1)[..., None]; st = (np.sin(u * 55 + 2 * s.n1) > .45)[..., None]; ob = np.where(st, s.f3, s.f1) * (1 + .5 * s.n1[..., None]); s.k.setz(P, s.f2 * (1 - k) + ob * k); s.C = C
        B, Z = [], []; s.KNO = []
        for j, (x, sg, p) in enumerate(((D['vx'], -1, 0), (D['vx'], 1, math.pi), (D['bx'], -1, math.pi), (D['bx'], 1, 0))):
            p = p + ph; h_ = A_([x, D['by'] * sg, hz - .05]); ff = A_([x + .05 + schritt * math.cos(p), (D['by'] + D['spr']) * sg, .05 + hub * max(0, math.sin(p)) * min(1, schritt * 4)]); ff[2] += schlaff * .5; d = ff - h_; l = np.linalg.norm(d); kn = (h_ + ff) / 2 + A_([(.16 if j > 1 else -.16) * (1 if D['kr'] else .5), .10 * sg + D['spr'] * .4 * sg, D['spr'] * .35]); rb = D['rb']; s.KNO.append([h_, kn, ff]); Y = kurve(np.c_[A_([h_ + [0, -.08 * sg, .1], kn, ff + [0, 0, .06], ff]), [rb[0], rb[1], rb[2], rb[2] * 1.25]], 22); B.append(schlauch(Y[:, :3], Y[:, 3] * .9, Y[:, 3], 16))
            for z_ in (-.7, -.2, .3, .75): d = A_([math.cos(z_), math.sin(z_), -.15]); Z.append(klaue(ff + d * rb[2] * .9 - [0, 0, .02], d, rb[2] * 1.25, rb[2] * .38, .5, 7, 8))
        s.b.setz(A_(B), (s.f1 * np.linspace(1, .7, 22)[None, :, None, None]) * np.ones((4, 1, 1, 1))); s.zt.setz(A_(Z), A_((.10, .07, .05))); o = C[-1]; R = dreh(hy, hp, hr); SN = A_((.42, .30, .16))
        fo = lambda P, t: np.where((P[..., 0:1] > D['hx'][4] + .12) & (D['kr'] > 0), SN, np.where(P[..., 2:3] < -.05, s.f2, s.f1 * 1.05)); fu = lambda Q, t: np.where((t[..., None] > .62) & (D['kr'] > 0), SN, s.f2); s.kopf(D, o, R, offen, 0, fo, fu, s.f1 * .8, lid, mood, blick, pup); s.o, s.R = o, R
        if s.kr:  # Nackenschild
            a = np.linspace(-.35, math.pi + .35, 56); v = np.linspace(0, 1, 14)[:, None]; zack = 1 + .05 * np.cos(a * 11); rad = (.30 + .62 * v) * zack[None]; Q = np.stack([-.02 - .62 * v * np.ones(56) - .12 * np.sin(v * 3) * np.abs(np.cos(a)), rad * np.cos(a) * 1.02, .08 + rad * np.sin(a) * .95], -1); c = np.where(((v > .30) & (v < .78) & (np.abs(np.abs(np.cos(a)) - .55) < .28))[..., None], s.f3, s.f1); c = np.where((v > .88)[..., None] * np.ones((1, 56, 1), bool), s.f2, c); s.kr.setz(o + Q @ R.T, c)
    def maul(s, v=.95): return s.welt(s.o + s.R @ A_([s.KL[int(39 * v), 0, 0], 0, -.15]))
def held(): return Vogel()
def jaeger(): return Vogel((.95, .70, .03), 1.75, lambda C: (np.asarray(C) * .22 + (np.asarray(C) @ A_((.5, .4, .1)))[..., None] * A_((.62, .40, .22))))  # großer Räuber, dunkelbraun
def proto(): p = Vier(PROT, (.62, .30, .10), (.88, .70, .42), (.30, .09, .05), (.15, .45, .70)); m = p.kr.o.modifiers.new('d', 'SOLIDIFY'); m.thickness = .07; return p
def echse(): return Vier(ECHS, (.20, .55, .08), (.90, .85, .35), (.04, .25, .10), (.90, .30, .05))
