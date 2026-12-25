# Spinosaurus + Riesenkrokodil in Blender: Haut, Zähne, Krallen, Segel, Paddel, Skelett. Wirbelkette biegt den Körper, Beine per IK oder frei schwimmend
import sys; sys.path[:0] = ['../hai', '../rex']; import bpy, math, numpy as np
from wald import *; from tiere import attr, plain; from sculpt import body; from mathutils import Matrix; import spinoform as SF, krokoform as KF
_s = open('../rex/rexbau.py').read(); _a, _b = _s.index('def haut('), _s.index('def teile('); _t = _s[_a:_b].replace("L(c, p.inputs['Base Color'])", "L(W.caustic(t, c), p.inputs['Base Color'])").replace("(.62, .40, .24), 'OVERLAY'", "TON, 'OVERLAY'").replace('C=REXF', 'C=None'); _c, _d = _s.index('def netz('), _s.index('def augen('); TON = (.52, .50, .40); exec(_t + _s[_c:_d])
A3 = lambda *q: np.array(q[0] if len(q) == 1 else q, float); sin, cos, pi = math.sin, math.cos, math.pi
SPF = [(.34, .24, .125), (.105, .105, .066), (.020, .066, .078), (.009, .030, .042), (.008, .014, .018), (.55, .13, .02)]  # Bauch, Flanke, Rücken, Kamm, Streifen, Augenring
KRF = [(.27, .23, .11), (.095, .088, .036), (.050, .055, .022), (.022, .026, .012), (.014, .016, .009), (.1, .1, .05)]
def ry(a): c, s = cos(a), sin(a); return A3([[c, 0, -s, 0], [0, 1, 0, 0], [s, 0, c, 0], [0, 0, 0, 1.]])
def rz(a): c, s = cos(a), sin(a); return A3([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])
def rx(a): c, s = cos(a), sin(a); return A3([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.]])
def tr(p): m = np.eye(4); m[:3, 3] = p; return m
def sk(*s): return np.diag([*(s if len(s) == 3 else s * 3), 1.])
def um(p, M): return tr(p) @ M @ tr(-A3(p))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def segelhaut(W):
    m = bpy.data.materials.new('segel'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; re = attr(t, 'rest').outputs['Vector']; h = attr(t, 'hoch').outputs['Fac']; n1, n2 = noise(t, re, 1.7, 4, .6), noise(t, re, 9, 4, .65); sp = nd(t, 'ShaderNodeSeparateXYZ'); L(re, sp.inputs[0])
    q = mth(t, 'ADD', h, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), .55)); c = mixc(t, rng_(t, q, .02, .30), (.020, .055, .062), (.40, .085, .018)); c = mixc(t, rng_(t, q, .45, .75), c, (.72, .27, .035)); c = mixc(t, rng_(t, q, .86, 1.0), c, (.05, .018, .012))
    st = mth(t, 'SINE', mth(t, 'ADD', mth(t, 'MULTIPLY', sp.outputs[0], 6.2), mth(t, 'MULTIPLY', n1, 5.))); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, st, .45, .85), .72), c, (.045, .020, .016)); ri = mth(t, 'COSINE', mth(t, 'MULTIPLY', sp.outputs[0], 26.74)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, ri, -.4, -1.), .35), c, (.02, .01, .008))
    p = nd(t, 'ShaderNodeBsdfPrincipled'); L(W.caustic(t, c), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .5; bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .03; L(n2, bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); tl = nd(t, 'ShaderNodeBsdfTranslucent'); L(c, tl.inputs[0]); x = nd(t, 'ShaderNodeMixShader'); x.inputs[0].default_value = .30; L(p.outputs[0], x.inputs[1]); L(tl.outputs[0], x.inputs[2]); W.finish(t, x.outputs[0]); return m
def auge(W, iris=((.55, .30, .02), (.85, .55, .05))):  # Schlitzpupille
    m = bpy.data.materials.new('auge'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = nd(t, 'ShaderNodeTexCoord').outputs['Object']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(o, sp.inputs[0]); X, Y = sp.outputs[0], sp.outputs[1]; r = mth(t, 'SQRT', mth(t, 'ADD', mth(t, 'MULTIPLY', X, X), mth(t, 'MULTIPLY', Y, Y))); sl = mth(t, 'ADD', mth(t, 'MULTIPLY', mth(t, 'ABSOLUTE', X), 4.5), mth(t, 'ABSOLUTE', Y))
    c = mixc(t, rng_(t, r, .75, .95), mixc(t, noise(t, o, 6, 3, .6), *iris), (.03, .02, .008)); c = mixc(t, rng_(t, sl, .66, .58), c, (.002,) * 3); b = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(c, b.inputs['Base Color']); t.links.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .35; b.inputs['Roughness'].default_value = .05; b.inputs['Coat Weight'].default_value = 1; W.finish(t, b.outputs[0]); return m
def rohr(V, F, P, R, n=8):  # Röhre entlang P
    P = A3(P); b0 = len(V); T = np.gradient(P, axis=0)
    for p, d, r in zip(P, T, R): d = d / np.linalg.norm(d); a = np.cross(d, (0, 0, 1) if abs(d[2]) < .9 else (0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); V.extend(p + r * (cos(w) * a + sin(w) * b) for w in np.linspace(0, 2 * pi, n, endpoint=False))
    k = len(P); F.extend((b0 + i * n + j, b0 + i * n + (j + 1) % n, b0 + i * n + n + (j + 1) % n, b0 + i * n + n + j) for i in range(k - 1) for j in range(n)); F.append(tuple(b0 + j for j in range(n))[::-1]); F.append(tuple(b0 + (k - 1) * n + j for j in range(n)))
def zaehne(f, sp):  # f = Formmodul; gleich viele Punkte je Zahn (49)
    r = np.random.default_rng(3); Z = ([], []); co, si = cos(f.OPEN), sin(f.OPEN); no, nu = (19, 18)
    for sd in (-1, 1):
        for i in range(no):
            t = i / (no - 1); x = .035 + (1.18 if sp else 1.30) * t; w = float(np.interp(x, f.HX, f.HW)); y = w * .84; z = f.ZC + float(np.interp(x, f.HX, f.HB)) + (.012 if sp else .035); l = (.115 + .06 * np.exp(-((t - .10) / .07)**2) + .035 * np.exp(-((t - .5) / .2)**2)) * r.uniform(.8, 1.15) * (1 - .35 * t); kegel(*Z, f.kh((x, sd * y, z)), (.06, sd * .16, -1), l * f.HS, (.020 if sp else .026) * f.HS * (.7 + 3 * l), (1, 0, 0), .10, .9)
        for i in range(nu):
            t = i / (nu - 1); u = .975 - .72 * t; xj = -u * f.JL; zj = -.045; p = (f.JH[0] + xj * co - zj * si, sd * max(.03, f.wjaw(u) * .84), f.JH[1] + xj * si + zj * co); l = (.105 + .05 * np.exp(-((t - .1) / .08)**2)) * r.uniform(.8, 1.1) * (1 - .3 * t); kegel(*Z, f.kh(p), (-si * .7, sd * .14, co), l * f.HS, (.019 if sp else .025) * f.HS * (.7 + 3 * l), (1, 0, .1), .10, .9)
    return Z
def krallen(sp):
    K = ([], [])
    for sd in (-1, 1):
        if sp:
            for dy, LL in ((-.24, .42), (-.03, .56), (.18, .52), (.33, .30)): kegel(*K, (6.76 - LL - .02, sd * (.64 + dy), .085), (-1, sd * dy * .4, -.10), .17, .055, (0, 0, -1), .2, .8)
            for dy, dx, ll, L in ((-.13, -.10, .24, .40), (.0, -.16, .30, .30), (.12, -.08, .27, .25)): kegel(*K, (4.0 + dx, sd * (.64 + dy), .84 - ll), (-.35, 0, -1), L, .058, (1, 0, 0), .42, .7)
        else:
            for dy, ll in ((-.20, .30), (-.07, .40), (.07, .40), (.20, .32)): kegel(*K, (5.80 - ll, sd * (1.18 + dy), .055), (-1, 0, -.1), .10, .034, (0, 0, -1), .2); kegel(*K, (2.84 - ll * .62, sd * (1.08 + dy * .9), .055), (-1, 0, -.1), .085, .030, (0, 0, -1), .2)
    return K
def kaemme():  # doppelter, hinten einfacher Schwanzkamm des Krokodils
    K = ([], []); f = KF
    for i, x in enumerate(np.linspace(5.3, 9.9, 26)):
        z = f.ZC + float(np.interp(x, f.BX, f.BT)); w = float(np.interp(x, f.BX, f.BW)); q = max(0, (8.0 - x) / 2.7); h = .13 + .15 * math.sin(pi * i / 25)
        for sd in ((-1, 1) if q > .05 else (0,)): kegel(*K, (x, sd * w * .40 * q, z - .05), (.45, 0, 1), h, .10, (1, 0, 0), .2, .32)
    return K
def knochen():  # Wirbelsäule, Rippen, Beinknochen, Dornfortsätze
    V, F = [], []; f = SF; xs = np.arange(2.0, 13.9, .20)
    for x in xs: a = float(np.interp(x, f.BX, f.BT)); r = .10 * np.interp(x, [2, 5, 7.5, 14], [.8, 1.15, 1.2, .25]); rohr(V, F, [(x - .075, 0, f.ZC + a * .45), (x - .04, 0, f.ZC + a * .45), (x + .04, 0, f.ZC + a * .45), (x + .075, 0, f.ZC + a * .45)], [r, r * .72, r * .72, r], 10); rohr(V, F, [(x, 0, f.ZC + a * .45), (x + .03, 0, f.ZC + a * .92)], [r * .35, r * .22], 6)
    for x in np.arange(4.0, 7.0, .20):
        t, b, w = (float(np.interp(x, f.BX, q)) for q in (f.BT, f.BB, f.BW)); hh = np.interp(x, [4, 5, 6.2, 7], [.80, 1., .95, .55])
        for sd in (-1, 1): rohr(V, F, [(x + .10 * k, sd * w * .84 * sin(pi * k * .56 * hh + .05), f.ZC + t * .45 + (b * .90 - t * .45) * (1 - cos(pi * .56 * hh * k)) / 1.18) for k in np.linspace(0, 1, 9)], np.linspace(.042, .026, 9), 6)
    for sd in (-1, 1):
        for P, R in (((f.HIP, f.KNEE), .085), ((f.KNEE, f.ANK), .065), ((f.ANK, f.TOE), .05), ((f.SHO, f.ELB), .06), ((f.ELB, f.WRI), .045)): a, b = A3(P[0]) * (1, sd, 1), A3(P[1]) * (1, sd, 1); rohr(V, F, [a + (b - a) * k for k in (.02, .1, .5, .9, .98)], [R * 1.5, R * 1.1, R * .8, R * 1.1, R * 1.5], 8)
    H = [(.05, 0, .06), (.4, 0, .07), (.8, 0, .12), (1.2, 0, .18), (1.6, 0, .16)]; rohr(V, F, f.kh([(a, 0, f.ZC + c) for a, _, c in H]), [.07, .09, .10, .17, .18], 12); return V, F
class Wesen:
    def __init__(s, W, art):
        s.W = W; s.art = art; s.sp = art == 'spino'; f = s.f = SF if s.sp else KF; d = np.load(f'build/{art}.npz'); s.sc = 1. if s.sp else 1.15; s.teile = []; s.xs = np.linspace(-.6, f.L + .5, 160); s.x0 = f.X0; s.kx = 1.75
        s.beine = [dict(P=[f.HIP, f.KNEE, f.ANK, f.TOE], r=[(.60, .34), (.31, .17), (.16, .15)] if s.sp else [(.33, .21), (.20, .12), (.11, .10)], knie=-1, x=f.HIP[0], ph=0.)]
        fin = (3.88, .64, .55) if s.sp else f.FIN; s.beine.append(dict(P=[f.SHO, f.ELB, f.WRI, fin], r=[(.28, .18), (.19, .12), (.16, .15)] if s.sp else [(.26, .17), (.165, .11), (.105, .095)], knie=1, x=f.SHO[0], ph=.5 if not s.sp else .5))
        ha = haut(W, SPF if s.sp else KRF, 22 if s.sp else 17, 62 if s.sp else 52); s.hm = ha; zm = plain('zahn', W, (.74, .66, .48), .25); km = plain('kralle', W, (.045, .034, .026), .30)
        L = [('haut', d['v'], d['f'], ha, dict(rest=d['v'], pat=d['pat'], pat2=d['pat2'], mouth=d['mouth'])), ('zahn', *zaehne(f, s.sp), zm, {}), ('kralle', *krallen(s.sp), km, {})]
        if s.sp:
            for n, q in (('segel', SF.segel()), ('paddel', SF.paddel())): L.append((n, q[0], q[1], None, dict(rest=q[0], hoch=q[2]))); setattr(s, n + 'z', q[3])
            sm = segelhaut(W); L = [(a, b, c, m or sm, e) for a, b, c, m, e in L]
        else: L.append(('kamm', *kaemme(), plain('kamm', W, (.045, .050, .022), .6), {}))
        for n, v, fa, m, at in L: v = A3(v); s._teil(n, v, fa, m, at)
        am = auge(W, ((.55, .28, .02), (.90, .52, .05)) if s.sp else ((.34, .36, .03), (.62, .62, .10))); s.auge = []
        for sd in (-1, 1):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24); o = bpy.context.object; bpy.ops.object.shade_smooth(); p, r = ((1.27, sd * .240, f.ZC + .283), .054) if s.sp else ((1.29, sd * .262, f.ZC + .280), .052); p = f.kh(p); q = Vector((-.30, sd, .10)).to_track_quat('Z', 'Y').to_matrix(); m = np.eye(4); m[:3, :3] = A3(q) @ np.diag((r * f.HS,) * 3); m[:3, 3] = p; o.data.materials.append(am); s.auge.append((o, m))
        s.segel = s.paddel = 1. if s.sp else 0.; s.schnauze = 1.; s.zahn = 1.; s.nase = 1.
    def _teil(s, n, v, fa, m, at):
        o = netz(f'{s.art}_{n}', v, [tuple(q) for q in fa] if isinstance(fa, list) else fa, m, at); b = v
        if n in ('zahn', 'kralle', 'kamm'): b = np.repeat(v.reshape(-1, 49, 3)[:, :8].mean(1), 49, 0)
        s.teile.append(dict(n=n, o=o, v=v, w=s._gew(b, n, fa if n == 'haut' else None), b=b)); return o
    def _glatt(s, w, F_, runden=22):  # Gewichte über das Netz verteilen: keine Risse an den Beinansätzen
        F_ = np.asarray(F_); n = len(w['frei']); E = np.concatenate([np.stack([F_[:, i], F_[:, (i + 1) % F_.shape[1]]], 1) for i in range(F_.shape[1])]); a, b = np.concatenate([E, E[:, ::-1]]).T; g = np.bincount(a, minlength=n) + 1.
        def f(q):
            for _ in range(runden): q = (q + np.bincount(a, q[b], n)) / g
            return q
        out = []
        for i, sd, k, ix, q in w['b']: z = np.zeros(n); z[ix] = q; z = f(z); ix = np.nonzero(z > .002)[0]; out.append((i, sd, k, ix, z[ix]))
        return dict(j=w['j'], b=out, frei=f(w['frei']))
    def _gew(s, v, n, F_=None):
        f = s.f; x, y, z = v.T; A = np.abs(y); X, Y, Z = f.hk(x, y, z); a = np.arctan2(-(Z - f.JH[1]), -(X - f.JH[0])); w = {}; frei = np.ones(len(v))
        if n in ('segel', 'paddel', 'kamm'): return dict(j=0 * x, b=[], frei=frei)
        tb = body(x, y, z - f.ZC, f.BX, f.BT, f.BB, f.BW, 2.2); out = []
        for i, L in enumerate(s.beine):
            P, R = [A3(p) for p in L['P']], L['r']; D = [f.cap(x, A, z, P[j], P[j + 1], *R[j]) for j in range(3)]; zf = P[2][2] * .55 + P[3][2] * .45; D.append(np.where((z < zf + .10) & (x < P[3][0] + .35) & (x > P[3][0] - .75) & (A > P[3][1] - .34), np.maximum(z - zf, 0) * 2 - .12, 9)); dl = np.minimum.reduce(D); nah = ss(1.45, .95, np.abs(x - (P[1][0] + P[2][0]) / 2))
            wl = ss(-.16, .16, tb - dl) * nah * ss(P[0][2] + .45, P[0][2] - .35, z); wl = np.maximum(wl, ss(.05, .24, tb) * ss(.30, .12, dl) * (nah > 0)); wl = np.minimum(wl, frei); e = np.stack([np.exp(-np.clip(q, -.5, 9) / .05) for q in D]); e /= e.sum(0) + 1e-30
            for sd in (1, -1):
                for k in range(4): q = wl * e[k] * (y * sd > 0); ix = np.nonzero(q > .002)[0]; out.append((i, sd, k, ix, q[ix]))
            frei = frei - wl
        j = ss(.38 * f.OPEN, .62 * f.OPEN, a) * ss(f.JH[0] + .22, f.JH[0] - .02, X) * frei if n != 'knochen' else 0 * x; w = dict(j=j, b=out, frei=frei); return s._glatt(w, F_) if F_ is not None else w
    def _kette(s, gier, nick, roll):  # Winkel je x -> Rahmen (Drehmatrix + Ort)
        x = s.xs; ay, ap, ar = (np.array([q(a) for a in x]) if callable(q) else np.zeros(len(x)) + q for q in (gier, nick, roll)); d = np.stack([np.cos(ap) * np.cos(ay), np.cos(ap) * np.sin(ay), np.sin(ap)], -1); m = (d[1:] + d[:-1]) / 2 * np.diff(x)[:, None]; p = np.concatenate([[(0, 0, 0)], np.cumsum(m, 0)]); i0 = np.interp(s.x0, x, np.arange(len(x))); k = int(i0); p0 = p[k] + (p[k + 1] - p[k]) * (i0 - k); s.p = p - p0 + (s.x0, 0, s.f.ZC); s.ay, s.ap, s.ar = ay, ap, ar
    def _R(s, x):
        y, p, r = (np.interp(x, s.xs, q) for q in (s.ay, s.ap, s.ar)); cy, sy, cp, sp_, cr, sr = np.cos(y), np.sin(y), np.cos(p), np.sin(p), np.cos(r), np.sin(r); T = np.stack([cp * cy, cp * sy, sp_], -1); Yv = np.stack([-sy, cy, 0 * y], -1); Zv = np.stack([-sp_ * cy, -sp_ * sy, cp], -1); return T, Yv * cr[..., None] + Zv * sr[..., None], Zv * cr[..., None] - Yv * sr[..., None]
    def _biege(s, v):
        x = v[:, 0]; T, Y, Z = s._R(x); p = np.stack([np.interp(x, s.xs, s.p[:, i]) for i in range(3)], -1); return p + Y * v[:, 1:2] + Z * (v[:, 2:3] - s.f.ZC)
    def rahmen(s, x): T, Y, Z = (q[0] for q in s._R(A3([x]))); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2] = T, Y, Z; m[:3, 3] = [np.interp(x, s.xs, s.p[:, i]) for i in range(3)]; return m @ tr((-x, 0, -s.f.ZC))
    def _ruhe(s, v, n, b=None):  # Formänderungen in Ruhelage: Schnauzenlänge, Segel, Paddel, Zahngröße
        if n in ('segel', 'paddel'): g = getattr(s, n); r = getattr(s, n + 'z'); v = v.copy(); v[:, 2] = r + (v[:, 2] - r) * g + (g < .02) * -.2 * (1 if n == 'segel' else 0); v[:, 1] *= min(1, .3 + g); return v
        if n == 'zahn' and s.zahn != 1: v = b + (v - b) * s.zahn
        if s.schnauze != 1 and n in ('haut', 'zahn'): jx = 1.62; q = v[:, 0] < jx; v = v.copy(); k = s.schnauze; u = np.clip((jx - v[q, 0]) / 1.9, 0, 1); v[q, 0] = jx - (jx - v[q, 0]) * (k + (1 - k) * np.exp(-u * 6)); v[q, 1] *= 1 + (1 - k) * .75 * u; v[q, 2] = s.f.ZC + (v[q, 2] - s.f.ZC) * (1 + (1 - k) * .35 * u)
        return v
    def pose(s, loc, yaw=0., pitch=0., roll=0., t=0., hals=(0, 0), kopf=(0, 0, 0), jaw=0., welle=(0, 5., .9), schwanz=(0, 0), biege=0., modus='stand', weg=0., geh=1., tief=0., takt=None, arm=None, bein=None, an=None, an_p=None, nur=False):
        """stand: loc = Boden unter der Hüfte, Beine mit IK; schwimm: loc = Hüftmitte im Raum. hals = (hoch, seitlich), kopf = (runter, seitlich, Rolle) absolut; welle = (Ausschlag, Tempo, Zahl); arm/bein = [(a0,a1,a2) links, rechts]; an = Ort, an dem der Ruhepunkt an_p liegen soll"""
        W, f, sc, x0 = s.W, s.f, s.sc, s.x0; loc = A3(loc); st = modus == 'stand'; st_l = 2.5 if s.sp else 1.5; g = weg / sc / st_l; hub = -.04 * geh + .035 * geh * cos(4 * pi * g)
        if st: loc = loc + (0, 0, W.h(loc[0], loc[1]) + sc * (f.ZC - tief + hub))
        xh, xn = (2.05, 4.7) if s.sp else (1.75, 3.6); xm = (xh + xn) / 2; wa, wt, wk = welle; kr = lambda x, a, b, c: np.interp(x, [xh, xm - .3, xm + .3, xn], [a, b, b, c]) if x < xn else c
        rump = lambda x: biege * np.interp(x, [xn - .8, xn, x0, 10], [-1, -.9, 0, 1]); sz = lambda x: ss(x0 - .3, f.L, x)
        gier = lambda x: rump(x) - kr(x, kopf[1], hals[1], 0) + sz(x) * (schwanz[0] + wa * 1.7 * sin(wk * (x - x0) - wt * t)) + (.12 * wa * sin(-wt * t + .8) * ss(x0, 1., x)); nick = lambda x: kr(x, kopf[0], -hals[0], 0) + sz(x) * (schwanz[1] + .03 * sin(1.7 * t - x * .4)); rl = lambda x: kr(x, kopf[2], kopf[2] * .5, 0); s._kette(gier, nick, rl)
        s.M = B = tr(loc) @ rz(yaw) @ ry(pitch) @ rx(roll) @ sk(sc) @ tr((-x0, 0, -f.ZC))
        if an is not None: d = A3(an) - s.welt(an_p if an_p is not None else s.MUND); B = s.M = tr(d) @ B; loc = loc + d
        s.loc = loc; s.BI = np.linalg.inv(B); s.bk = {}; s.fuesse = []
        for i, L in enumerate(s.beine):
            for sd in (1, -1):
                P = [A3(p) * (1, sd, 1) for p in L['P']]; S = s.rahmen(L['x']); ik = st and (i == 0 or not s.sp); w = (arm if i else bein); w = w[0 if sd > 0 else 1] if w is not None else None
                if ik and w is None:
                    u = (g + L['ph'] + (0 if sd > 0 else .5)) % 1; du = .62; amp = st_l * du * geh
                    if u < du: q = u / du; dx = amp * (q - .5); hz = 0.
                    else: q = (u - du) / (1 - du); dx = amp * (.5 - q * q * (3 - 2 * q)); hz = sin(pi * q) * geh * (.42 if s.sp else .20)
                    BB = tr(loc * (1, 1, 0)) @ rz(yaw) @ sk(sc) @ tr((-x0, 0, 0)); wp = (BB @ A3([*(P[3] + (dx, 0, 0)), 1.]))[:3]; wp[2] = W.h(wp[0], wp[1]) + sc * (P[3][2] + hz); tz = np.linalg.inv(B @ S) @ A3([*wp, 1.]); mu = .16 * dx + hz * 1.1; mv = (ry(-mu) @ A3([*(P[2] - P[3]), 0]))[:3]; z = tz[:3] + mv; h, k, a = P[0], P[1], P[2]; l1, l2 = math.hypot(*(k - h)[[0, 2]]), math.hypot(*(a - k)[[0, 2]]); d = (z - h)[[0, 2]]; r = math.hypot(*d); r2 = min(max(r, abs(l1 - l2) + .05), (l1 + l2) * .998); z = z.copy(); z[[0, 2]] = h[[0, 2]] + d / r * r2; d = (z - h)[[0, 2]]
                    al = math.acos(max(-1, min(1, (l1 * l1 + r2 * r2 - l2 * l2) / (2 * l1 * r2)))); ka = math.atan2(d[1], d[0]) + (-al if L['knie'] < 0 else al); kn = h + A3(l1 * cos(ka), (k - h)[1], l1 * sin(ka)); z[1] = a[1] + (z[1] - a[1]) * .8
                    def bone(p, q, p2, q2): return tr(p2) @ ry(math.atan2(q2[2] - p2[2], q2[0] - p2[0]) - math.atan2(q[2] - p[2], q[0] - p[0])) @ tr(-p)
                    m = [bone(h, k, h, kn), bone(k, a, kn, z), bone(a, P[3], z, z - mv), tr(z - mv) @ ry(-hz * .7) @ tr(-P[3])]; s.fuesse.append((wp, u, i, sd))
                else:
                    ph = t * (takt or 3.) + (0 if sd > 0 else pi) + i * 1.3
                    if w is None: w = ((.95 + .16 * sin(ph), -.55 + .2 * sin(ph - .8), .75) if i == 0 else (.35 + .10 * sin(ph * .5), .25, .2)) if not st else (.10 * sin(t * 1.3 + sd), -.12 + .06 * sin(t * 1.7 + sd), 0.)
                    m = [um(P[0], rx(sd * w[3]) @ ry(w[0]) if len(w) > 3 else ry(w[0]))]; m.append(m[0] @ um(P[1], ry(w[1]))); m.append(m[1] @ um(P[2], ry(w[2]))); m.append(m[2] @ um(P[3], ry(w[2] * .4)))
                for k in range(4): s.bk[i, sd, k] = S @ m[k]
        s.JM = um(f.kh((f.JH[0], 0, f.JH[1])), ry((jaw - 1) * f.OPEN))
        if nur: return s
        for T in s.teile:
            if T.get('aus'): continue
            v = s._ruhe(T['v'], T['n'], T['b']); w = T['w']; j = w['j'][:, None]; vj = v + j * (v @ s.JM[:3, :3].T + s.JM[:3, 3] - v) if w['j'].any() else v; o = s._biege(vj) * w['frei'][:, None]
            for i, sd, k, ix, q in w['b']:
                if len(ix): m = s.bk[i, sd, k]; o[ix] += q[:, None] * (v[ix] @ m[:3, :3].T + m[:3, 3])
            o = o @ B[:3, :3].T + B[:3, 3]; T['o'].data.vertices.foreach_set('co', o.astype('f4').ravel()); T['o'].data.update(); T['o'].hide_render = (T['n'] == 'segel' and s.segel < .02) or (T['n'] == 'paddel' and s.paddel < .02) or (T['n'] == 'zahn' and s.zahn < .02)
        H = B @ s.rahmen(1.2)
        for o, m in s.auge: o.matrix_world = Matrix((H @ m).tolist()); o.hide_render = False
        return s
    MUND = property(lambda s: s.f.kh((.30, 0, s.f.ZC - .16)))
    def welt(s, p, bein=None, kiefer=False):  # Ruhepunkt -> Welt; bein = (i, Seite, Knochen)
        p = A3(p)
        if bein: return (s.M @ s.bk[bein] @ A3([*p, 1.]))[:3]
        if kiefer: p = (s.JM @ A3([*p, 1.]))[:3]
        return (s.M @ A3([*s._biege(p[None])[0], 1.]))[:3]
    def weg(s):
        for T in s.teile: T['o'].hide_render = True
        for o, _ in s.auge: o.hide_render = True
def xhaut(W, col=(.02, .42, .55)):  # Röntgenhaut
    m = bpy.data.materials.new('xhaut'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); lw = nd(t, 'ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = .9; x = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'ADD', mth(t, 'POWER', lw.outputs[1], 1.6), .10), x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); W.finish(t, x.outputs[0]); return m
