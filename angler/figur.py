# Comic-Fische: eine Figur, alle Maße stufenlos (Goldfisch <-> Anglerfisch), dazu Räuber, Beute und Männchen
import bpy, sys, math, os, json, numpy as np
from mathutils import Vector, Euler, noise
_a = sys.argv; sys.argv = ['x', 'angler']; _s = open('probe.py').read(); _i = _s.index('def koerper('); _j = _s.index('def boden('); _k = _s.index('CAM = Vector'); exec(_s[:_i]); exec(_s[_j:_k]); sys.argv = _a
le = lambda a, b, k: a + (b - a) * k
def ez(u, a=0., b=1.): k = min(1, max(0, (u - a) / (b - a + 1e-9))); return k * k * (3 - 2 * k)
def rauschen(P): return np.array([noise.noise(Vector(p)) for p in P])
GOLD = dict(L=1.05, H=.92, W=.72, mb=.24, mh=.20, tief=.35, sch=1.45, neig=0., buckel=0., ax=.62, ay=.50, az=.36, ar=.33, tr=[(-1.35, 0, .14), (-1.42, 0, .09), (-1.35, 0, .02)], ts=[(-2.35, .1, 1.15), (-2.75, 0, .55), (-2.05, 0, .1), (-2.75, 0, -.45), (-2.3, .1, -1.0)],
    dr=[(.25, 0, .85), (-.25, 0, .84), (-.95, 0, .44)], ds=[(-.05, 0, 1.55), (-.7, 0, 1.45), (-1.25, 0, .8)], pr=[(.35, .62, -.25), (.2, .62, -.4)], ps=[(-.25, 1.25, -.35), (-.15, 1.05, -.85)], br=[(.1, .2, -.83), (-.25, .15, -.78)], bs=[(-.25, .3, -1.35), (-.6, .2, -1.15)], ri=.035)
ANG = dict(L=1.0, H=1.12, W=.95, mb=.86, mh=.60, tief=.75, sch=1.35, neig=-.18, buckel=.075, ax=.42, ay=.56, az=.80, ar=.27, tr=[(-1.2, 0, .30), (-1.32, 0, .12), (-1.2, 0, -.05)], ts=[(-1.95, .1, .95), (-2.15, 0, .55), (-2.25, 0, .15), (-2.15, 0, -.3), (-1.95, .1, -.65)],
    dr=[(-.35, 0, 1.0), (-.65, 0, .85), (-1.0, 0, .62)], ds=[(-.85, 0, 1.50), (-1.2, 0, 1.3), (-1.45, 0, 1.0)], pr=[(-.15, .88, -.05), (-.25, .86, -.35)], ps=[(-.65, 1.35, .15), (-.60, 1.30, -.55)], br=[(-.45, .1, -.85), (-.9, .08, -.45)], bs=[(-.85, .15, -1.3), (-1.4, .1, -.75)], ri=.05)
JAGD = dict(GOLD, L=1.15, H=.52, W=.42, mb=.62, mh=.40, tief=.8, sch=2.3, neig=-.05, buckel=.03, ax=.55, ay=.36, az=.33, ar=.17, tr=[(-2.4, 0, .14), (-2.5, 0, .08), (-2.4, 0, .0)], ts=[(-3.0, .05, .7), (-3.1, 0, .35), (-2.8, 0, .06), (-3.1, 0, -.25), (-3.0, .05, -.55)], dr=[(-1.2, 0, .38), (-1.5, 0, .33), (-1.9, 0, .22)], ds=[(-1.6, 0, .85), (-1.9, 0, .7), (-2.2, 0, .45)], pr=[(.1, .38, -.15), (0, .38, -.25)], ps=[(-.45, .75, -.35), (-.4, .65, -.6)], br=[(-.9, .1, -.4), (-1.2, .08, -.33)], bs=[(-1.3, .15, -.75), (-1.6, .1, -.6)])
SILB = dict(GOLD, H=.62, W=.46, ar=.27, ay=.36, az=.20, sch=1.6, tr=[(-1.5, 0, .12), (-1.56, 0, .07), (-1.5, 0, .0)], ts=[(-2.15, .05, .7), (-2.3, 0, .4), (-1.95, 0, .06), (-2.3, 0, -.3), (-2.15, .05, -.6)], dr=[(.1, 0, .58), (-.2, 0, .55), (-.6, 0, .4)], ds=[(-.15, 0, .95), (-.45, 0, .85), (-.8, 0, .55)], pr=[(.35, .42, -.15), (.2, .42, -.25)], ps=[(-.15, .8, -.3), (-.1, .7, -.55)], br=[(.0, .15, -.56), (-.3, .1, -.5)], bs=[(-.3, .2, -.9), (-.6, .15, -.75)])
MANN = dict(ANG, H=.8, W=.7, mb=.45, mh=.34, ax=.5, ay=.42, az=.42, ar=.36, dr=[(-.35, 0, .72), (-.65, 0, .62), (-1.0, 0, .4)], ds=[(-.75, 0, 1.15), (-1.05, 0, 1.0), (-1.35, 0, .7)], br=[(-.3, .1, -.68), (-.8, .08, -.4)], bs=[(-.6, .15, -1.05), (-1.2, .1, -.7)], pr=[(-.1, .62, -.05), (-.2, .6, -.3)], ps=[(-.6, 1.1, .1), (-.55, 1.05, -.5)])
def misch(a, b, k, aus=()): return {n: (np.array(a[n]) * (1 - (aus[n] if n in aus else k)) + np.array(b[n]) * (aus[n] if n in aus else k)) if isinstance(a[n], list) else le(a[n], b[n], aus[n] if n in aus else k) for n in a}

class Netz:  # Gitter mit fester Form, das jedes Bild neue Punkte und Farben bekommt
    def __init__(s, n, m, zu, M, eltern, anz=1):
        F = []; [F.extend([(q * n * m + i * m + j, q * n * m + i * m + (j + 1) % m, q * n * m + (i + 1) * m + (j + 1) % m, q * n * m + (i + 1) * m + j) for i in range(n - 1) for j in range(m if zu else m - 1)]) for q in range(anz)]
        s.o = mesh('n', np.zeros((n * m * anz, 3)), F, M, np.zeros((n * m * anz, 3))); s.o.parent = eltern; s.me = s.o.data
    def setz(s, P, C=None):
        s.me.vertices.foreach_set('co', np.asarray(P, 'f').ravel())
        if C is not None: s.me.color_attributes['Col'].data.foreach_set('color', np.c_[np.clip(C, 0, 1), np.ones(len(C))].astype('f').ravel())
        s.me.update()
def zeig(o, an): o.hide_render = not an
def linie(w, u): w = np.asarray(w, float); x = np.linspace(0, 1, len(w)); return np.stack([np.interp(u, x, w[:, k]) for k in range(3)], -1)

class Fisch:
    N, M, NI = 110, 96, 16
    def __init__(s, farbe, flf, iris, zahn=False, angel=False, haut_r=.42, bump=.5, coat=.25, s_=1.):
        s.e = bpy.data.objects.new('fisch', None); sc.collection.objects.link(s.e); s.e.rotation_mode = 'XYZ'; s.farbe, s.flf, s.s_ = farbe, flf, s_; s.alle = []
        s.hm = mat('haut', None, haut_r, bump=bump, bs=11, sss=.05, coat=coat); s.fm = mat('fl', None, .4, sss=.1); s.lm = mat('lid', None, .4, bump=.2, bs=14)
        s.k = s.netz(s.N + s.NI, s.M, True, s.hm); s.fl = {n: s.netz(q * 8, 9, False, s.fm) for n, q in (('t', 11), ('d', 8), ('pl', 6), ('pr', 6), ('b', 5))}; s.ph = np.linspace(0, 2 * np.pi, s.M, False)
        t = np.linspace(0, np.pi, s.N)[:, None]; f = s.ph[None]; Q = np.stack([np.cos(t) * np.ones_like(f), np.sin(t) * np.cos(f), np.sin(t) * np.sin(f)], -1).reshape(-1, 3); s.r1 = rauschen(Q * 2.3).reshape(s.N, s.M); s.r2 = np.maximum(0, rauschen(Q * 6.5 + 9) - .18).reshape(s.N, s.M); s.r3 = rauschen(Q * 1.9 + 3).reshape(s.N, s.M)
        s.z = s.netz(6, 8, True, mat('zahn', (.86, .90, .78), .18, sss=.3, coat=.6), 32) if zahn else None; r = np.random.default_rng(3); s.zl = r.uniform(.65, 1.15, 32)
        s.a = s.netz(28, 12, True, s.lm) if angel else None; s.glow = 0
        if angel:
            s.km = mat('koeder', (.18, 1, .72), .2, emit=3.2, fog=False); s.kn = s.km.node_tree.nodes['Principled BSDF']; s.kk = s.kugel(s.km); s.kf = s.netz(5, 8, True, s.km, 7); l = bpy.data.lights.new('kl', 'POINT'); l.color = (.40, 1, .88); l.shadow_soft_size = .18; s.kl = bpy.data.objects.new('kl', l); sc.collection.objects.link(s.kl); s.kl.parent = s.e
        s.im = mat('iris', iris, .15, coat=1, fog=False); s.ib = s.im.node_tree.nodes['Principled BSDF'].inputs['Base Color']; W_, D_, G_ = mat('weiss', (.95, .95, .92), .12, coat=1, emit=.05, fog=False), mat('d', (.006, .006, .008), .15, coat=1, fog=False), mat('gl', (1, 1, 1), .1, emit=2.5, fog=False)
        s.au = [dict(w=s.kugel(W_), r=s.kugel(D_), i=s.kugel(s.im), p=s.kugel(D_), g=s.kugel(G_), l=s.netz(12, 36, True, s.lm)) for _ in (0, 1)]
    def netz(s, *a): n = Netz(*a[:4], s.e, *a[4:]); s.alle.append(n.o); return n
    def kugel(s, M): o = kugel((0, 0, 0), 1, M, seg=32); o.parent = s.e; o.rotation_mode = 'QUATERNION'; s.alle.append(o); return o
    def aus(s): [zeig(o, False) for o in s.alle]; hasattr(s, 'kl') and setattr(s.kl.data, 'energy', 0)
    def setz(s, D, pos=(0, 0, 0), yaw=0, pitch=0, roll=0, gr=1., offen=1., zahn=0., haut=0., angel=0., glow=0., bauch=0., beule=0., lid=.42, mood=0., blick=None, pup=.55, wed=.16, ph=0., iris=None, stauch=1.):
        [zeig(o, True) for o in s.alle]; e = s.e; e.location = pos; e.rotation_euler = (roll, pitch, yaw); e.scale = (gr * s.s_ * stauch, gr * s.s_, gr * s.s_)
        def biege(P):
            P = np.array(P, float); w = np.exp(-((P[..., 0] + .12) / .85)**2); f = 1 + bauch * w * .55; P[..., 1] *= f; P[..., 2] = np.where(P[..., 2] < 0, P[..., 2] * (1 + bauch * w * .50), P[..., 2] * (1 + bauch * w * .12))
            if beule: q = np.array([-.3 + .25 * math.sin(ph * 1.7), -1.0, -.5 + .3 * math.cos(ph * 2.3)]); r = P - q; P = P + np.array([0, -1, -.3]) * (beule * .28 * np.exp(-(r**2).sum(-1) / .10))[..., None]
            h = np.clip(-P[..., 0] - .1, 0, None); P[..., 1] += wed * np.sin(ph + 1.3 * P[..., 0]) * h**1.3; return P
        mb, mh = D['mb'], max(.03, D['mh'] * offen); ph_ = s.ph; r = np.hypot(mb * np.cos(ph_), mh * np.sin(ph_)); fr_ = np.arctan2(mh * np.sin(ph_), mb * np.cos(ph_)); df = (fr_ - ph_ + np.pi) % (2 * np.pi) - np.pi
        def ort(t, f): c, q = np.cos(t), np.sin(t); k = np.maximum(0, -c); f_ = 1 - .80 * k**1.15; return np.stack([D['L'] * np.where(c > 0, c, D['sch'] * c), D['W'] * q * np.cos(f) * f_, D['H'] * q * np.sin(f) * f_ + D['neig'] * np.maximum(0, c) + .10 * D['H'] * k], -1)
        rim = ort(r, fr_); mi = ort(np.array(0.), np.array(0.)) - np.array([D['L'] * D['tief'], 0, 0]); v = np.linspace(0, 1, s.NI, False)[:, None]; g = np.sin(v * np.pi / 2); x = 1 - np.cos(v * np.pi / 2); d = (rim - mi)[None]; Hh = mi + np.stack([d[..., 0] * x, d[..., 1] * g, d[..., 2] * g], -1)
        v2 = np.linspace(0, 1, s.N)[:, None]; wv = np.clip(1 - v2 / .30, 0, 1); K = ort(r[None] + (np.pi - r[None]) * v2, ph_[None] + df[None] * wv * wv * (3 - 2 * wv)); lip = np.exp(-((v2 - .018) / .022)**2) * .075 * D['H']; no = np.stack([np.zeros(s.M), np.cos(ph_), np.sin(ph_)], -1)[None]; K = K + no * lip[..., None]; K[..., 0] += lip * .7
        K = K + no * (D['buckel'] * (s.r1 * .9 + s.r2 * 2.2) * np.minimum(1, (1 - v2) * 4) * np.minimum(1, v2 * 14))[..., None]; Ch = np.array((.10, .008, .015)) * (1 - v[..., None]) + np.array((.42, .06, .08)) * v[..., None]
        C = s.farbe(K, v2, haut, s.r1, s.r2, s.r3); li = (lip > .02)[..., None]; C = np.where(li, C * .8 + np.array((.05, .01, .012)), C); s.P = biege(np.concatenate([Hh, K])); s.k.setz(s.P.reshape(-1, 3), np.concatenate([np.broadcast_to(Ch, Hh.shape), C]).reshape(-1, 3))
        for n, ne in s.fl.items():
            q = n[0]; w, z = np.array(D[q + 'r']), np.array(D[q + 's']); nr, m = ne.me.vertices.__len__() // 9, 9; rip = nr / 8
            if q == 'p': sg = np.array([1, -1 if n == 'pl' else 1, 1]); w, z = w * sg, z * sg; fl_ = .22 * math.sin(ph * .8); z = z + np.array([0, 0, fl_])
            u = np.linspace(0, 1, nr); a, b = linie(w, u), linie(z, u); st = .5 + .5 * np.cos(u * rip * 2 * np.pi); vv = np.linspace(0, 1, m); e_ = 1 - .2 * (1 - st)[:, None] * vv[None]**2; P = a[:, None] + (b - a)[:, None] * (vv[None] * e_)[..., None]; P[..., 1] += .06 * np.sin(u[:, None] * 9 + vv[None] * 4 + ph * .5) * vv[None] + D['ri'] * st[:, None] * (1 - .6 * vv[None])
            c0, c1 = s.flf(haut); C = np.array(c0) * (1 - vv[None, :, None]) + np.array(c1) * vv[None, :, None]; ne.setz(biege(P).reshape(-1, 3), (C * (.72 + .28 * st[:, None, None])).reshape(-1, 3))
        if s.z:
            zeig(s.z.o, zahn > .02); q = s.P[s.NI + 1][::s.M // 32]; f = ph_[::s.M // 32]; o = np.sin(f); l = zahn * (.20 + .30 * np.abs(o)) * s.zl * np.where(np.abs(o) < .25, .55, 1) * D['H'] / 1.12; ri = np.stack([np.full(32, .22), -.30 * np.cos(f), -o - .001], -1); ri /= np.linalg.norm(ri, axis=1)[:, None]; u = np.linspace(0, 1, 6); w = np.linspace(0, 2 * np.pi, 8, False)
            a = np.cross(ri, [.1, 1, .2]); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(ri, a); p0 = q - ri * .05 - np.array([.05, 0, 0]); ra = (.052 * (1 - u)**.8 + .003) * min(1, zahn * 1.5) * D['H'] / 1.12
            P = p0[:, None, None] + ri[:, None, None] * (l[:, None] * u[None])[:, :, None, None] + ra[None, :, None, None] * (np.cos(w)[None, None, :, None] * a[:, None, None] + np.sin(w)[None, None, :, None] * b[:, None, None]); P[..., 0] -= (.20 * l[:, None] * u[None]**2)[:, :, None]; s.z.setz(P.reshape(-1, 3))
        lc = s.lidf(haut) if hasattr(s, 'lidf') else np.array(s.flf(haut)[0])
        if s.a:
            an = angel > .01; [zeig(o, an) for o in (s.a.o, s.kk, s.kf.o)]; A = np.array([(.30, 0, 1.08), (.32, 0, 1.45), (.50, -.02, 1.80), (.82, -.05, 1.98), (1.20, -.10, 1.92), (1.46, -.14, 1.66), (1.55, -.15, 1.42)]); A[:, 2] += D['az'] * 1.0 - .80 - .02; sw = .10 * math.sin(ph * .45); A[:, 1] += sw * np.linspace(0, 1, 7)**2; A[:, 0] += .06 * math.sin(ph * .33 + 1) * np.linspace(0, 1, 7)**2
            t = np.linspace(0, 6, 200); from_ = np.stack([np.interp(t, range(7), A[:, k]) for k in range(3)], -1); kk = np.ones(41) / 41; G = np.stack([np.convolve(np.r_[np.full(20, from_[0, k]), from_[:, k], np.full(20, from_[-1, k])], kk, 'valid') for k in range(3)], -1); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(G, axis=0), axis=1))]; z = np.linspace(0, L[-1] * max(.02, angel), 28); R = np.stack([np.interp(z, L, G[:, k]) for k in range(3)], -1)
            T = np.gradient(R, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; a = np.cross(T, [.1, 1, .2]); a /= np.linalg.norm(a, axis=1)[:, None]; b = np.cross(T, a); ra = (.075 - .045 * np.linspace(0, 1, 28)) * min(1, .35 + angel); w = np.linspace(0, 2 * np.pi, 12, False); P = R[:, None] + ra[:, None, None] * (np.cos(w)[None, :, None] * a[:, None] + np.sin(w)[None, :, None] * b[:, None]); s.a.setz(P.reshape(-1, 3), np.tile(lc, (336, 1)))
            kr = .16 * min(1, .25 + angel) * (1 + .05 * math.sin(ph * 1.1)); lp = R[-1] + T[-1] * kr * .85; s.kk.location = lp; s.kk.scale = (kr,) * 3; Fd = []
            for a_ in np.linspace(0, 6.28, 7, False):
                d_ = np.array([.12 * math.cos(a_), .12 * math.sin(a_), -.08]) * kr / .16; [Fd.append(lp + d_ * (1 + 1.1 * v) + np.array([.04 * math.sin(ph * .7 + a_) * v, 0, -.12 * v * kr / .16]) + (.018 * (1 - v) + .006) * np.array([math.cos(q), math.sin(q), 0])) for v in np.linspace(0, 1, 5) for q in np.linspace(0, 2 * np.pi, 8, False)]
            s.kf.setz(np.array(Fd)); s.kl.location = Vector(lp) + Vector((.22, -.22, .02)); s.kl.data.energy = 95 * glow * gr**2; s.kn.inputs['Emission Strength'].default_value = .03 + 3.2 * glow; s.kn.inputs['Base Color'].default_value = (*(np.array((.18, 1, .72)) * glow + np.array((.10, .09, .12)) * (1 - glow)), 1); s.lp = Vector(lp)
        bpy.context.view_layer.update(); inv = e.matrix_world.inverted()
        if iris is not None: s.ib.default_value = (*iris, 1)
        for sg, A_ in zip((-1, 1), s.au):
            c = Vector((D['ax'], D['ay'] * sg, D['az'] * (1 + .0))); r_ = D['ar']; b = Vector((.75, .35 * sg - .55, .08)) if blick is None else (inv @ Vector(blick) - c); b = b.normalized(); aus_ = Vector((.55, sg, .15)).normalized()
            w = b.angle(aus_); b = b if w < .95 else aus_.slerp(b, .95 / w); q = b.to_track_quat('Z', 'Y')
            A_['w'].location = c; A_['w'].scale = (r_,) * 3
            for k, f_, h in (('r', .62, .80), ('i', .56, .84), ('p', .56 * pup, .955)): o = A_[k]; o.location = c + b * r_ * h; o.scale = (r_ * f_, r_ * f_, r_ * f_ * .3); o.rotation_quaternion = q
            up = Vector((0, 0, 1)); se = b.cross(up).normalized(); A_['g'].location = c + (b + .30 * up - .28 * se).normalized() * r_ * 1.05; A_['g'].scale = (r_ * .13,) * 3
            n = (up + mood * Vector((0, -sg, 0)) + .12 * b).normalized(); x = b.cross(n).normalized(); y = n.cross(x); th, f_ = np.meshgrid(np.linspace(.01, max(.05, lid), 12), np.linspace(0, 2 * np.pi, 36, False), indexing='ij'); P = np.array(c) + r_ * 1.10 * (np.array(n) * np.cos(th)[..., None] + (np.array(x) * np.cos(f_)[..., None] + np.array(y) * np.sin(f_)[..., None]) * np.sin(th)[..., None]); A_['l'].setz(P.reshape(-1, 3), np.tile(lc, (432, 1)))
    def welt(s, p): return s.e.matrix_world @ Vector(p)
    def flanke(s, ring=38, grad=212): return s.e.matrix_world @ Vector(s.P[s.NI + ring, int(grad / 360 * s.M)])
    def koeder(s): return s.welt(s.lp)

G1 = np.array((.95, .13, .006)); G2 = np.array((1.0, .50, .12)); D1 = np.array((.050, .030, .055)); D2 = np.array((.16, .085, .10))
def f_held(K, v, h, r1, r2, r3):  # Schwarz wandert vom Schwanz zum Kopf
    u = np.clip(.42 - K[..., 2] * .75, 0, 1)**1.6; g = G1 * (1 - u[..., None]) + G2 * u[..., None]; g = g * (.90 + .10 * np.sin(K[..., 0] * 15 + np.round(K[..., 2] * 7) * np.pi))[..., None]; a = (.5 + .5 * r3)[..., None]; d = (D1 * a + D2 * (1 - a)) * (1 + 2.2 * r2[..., None]); k = np.clip((h * 1.35 - (1 - v) + .12 * r1) / .22, 0, 1)[..., None] if h > 0 else 0; return g * (1 - k) + d * k
def f_glatt(o, u_, fl=.15): o, u_ = np.array(o), np.array(u_); return lambda K, v, h, r1, r2, r3: (lambda z: (o * (1 - z) + u_ * z) * (1 + fl * (r3[..., None] * 2)))(np.clip(.5 - K[..., 2] * 1.4, 0, 1)[..., None])
mi_ = lambda a, b: lambda h: tuple(np.array(x) * (1 - h) + np.array(y) * h for x, y in zip(a, b))
def held(): f = Fisch(f_held, mi_(((1, .16, .01), (1, .55, .16)), ((.10, .05, .07), (.34, .13, .16))), (.10, .28, .55), zahn=True, angel=True); f.lidf = lambda h: np.array((.85, .12, .008)) * (1 - h) + np.array((.10, .055, .075)) * h; return f
def raeuber(): return Fisch(f_glatt((.03, .10, .16), (.10, .28, .30), .3), lambda h: ((.05, .16, .22), (.15, .50, .52)), (.95, .60, .04), zahn=True, s_=1.5)
def silber(o=(.10, .30, .55), u=(.75, .85, .88), fl=((.15, .40, .65), (.55, .80, .9)), g=.34): return Fisch(f_glatt(o, u, .08), lambda h: fl, (.55, .35, .06), haut_r=.25, bump=.1, coat=.6, s_=g)
def mann(): return Fisch(f_glatt((.62, .20, .08), (.90, .52, .28), .25), lambda h: ((.60, .16, .08), (.95, .45, .20)), (.25, .55, .15), zahn=True, s_=.38)
