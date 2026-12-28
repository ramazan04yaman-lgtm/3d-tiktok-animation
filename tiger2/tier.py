# Vierbeiner in Blender: Haut + echtes Fell (Haarkurven, folgen dem Skelett), Zähne, Krallen, Augen; Formwandel Wolf -> Bärenhund
import sys; sys.path[:0] = ['../rex', '../hai']; import bpy, math, numpy as np
from wald import *; from tiere import attr, plain; from sculpt import body; from mathutils import Matrix; from scipy.spatial import cKDTree; import form
from form import cap, OPEN
_s = open('../rex/rexbau.py').read(); _c, _d = _s.index('def kegel('), _s.index('def teile('); exec(_s[_c:_d]); _c, _d = _s.index('def netz('), _s.index('def augen('); exec(_s[_c:_d])
A3 = lambda *q: np.array(q[0] if len(q) == 1 else q, float); sin, cos, pi = math.sin, math.cos, math.pi; mix = lambda a, b, t: a + (b - a) * t
def ry(a): c, s = cos(a), sin(a); return A3([[c, 0, -s, 0], [0, 1, 0, 0], [s, 0, c, 0], [0, 0, 0, 1.]])
def rz(a): c, s = cos(a), sin(a); return A3([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])
def rx(a): c, s = cos(a), sin(a); return A3([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.]])
def tr(p): m = np.eye(4); m[:3, 3] = p; return m
def sk(*s): return np.diag([*(s if len(s) == 3 else s * 3), 1.])
def um(p, M): return tr(p) @ M @ tr(-A3(p))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def lerp(a, b, k): return a + (b - a) * k[:, None]
_n3 = lambda p, s, o=0.: np.array([N.noise((q[0] * s + o, q[1] * s, q[2] * s)) for q in p])
def rausch(P, s, o=0.):  # weiches Rauschen für viele Punkte (Stützpunkte + nächster Nachbar gemittelt)
    r = np.random.default_rng(1); ix = r.choice(len(P), min(len(P), 9000), False); w = _n3(P[ix], s, o); d, i = cKDTree(P[ix]).query(P, 4); g = 1 / (d + 1e-4); return (w[i] * g).sum(1) / g.sum(1)
# ---------------- Fellfarben ----------------
def farbe(art, f, v, n):
    x, y, z = v.T; X, Y, Z = f.hk(x, y, z); A = np.abs(y); t, b = np.interp(x, f.BX, f.BT), np.interp(x, f.BX, f.BB); rel = np.clip((z - f.ZC - (t + b) / 2) / ((t - b) / 2), -1.3, 1.3); kopf = ss(f.NX + .10, f.NX - .10, x); bein = ss(.62, .40, z); sch = ss(f.XT, f.XT + .15, x); n1, n2 = rausch(v, 3.), rausch(v, 9., 5.); C = lambda *c: np.tile(A3(c), (len(v), 1)); r = rel + .5 * n1
    r = np.maximum(r, -.42 * ss(.10, .16, A) * ss(.80, .66, z) + -9 * (1 - ss(.10, .16, A) * ss(.80, .66, z))) if art in ('hund', 'wolf') else r  # Beinansatz: Flankenfarbe statt Bauchfarbe
    def grund(rk, fl, ba): return lerp(lerp(C(*ba), C(*fl), ss(-.85, -.25, r)), C(*rk), ss(.15, .85, r))
    if art == 'wolf':
        c = grund((.085, .080, .074), (.22, .190, .150), (.52, .47, .385)); c = lerp(c, C(.42, .33, .22), bein * .8); g = lerp(C(.60, .55, .46), C(.20, .17, .135), ss(-.02, .12, Z + .05 * n1)); g = lerp(g, C(.10, .09, .08), ss(.10, .055, np.abs(Y)) * ss(.05, .12, Z) * .6); g = lerp(g, C(.66, .61, .52), np.exp(-((X - .50) / .05)**2 - ((np.abs(Y) - .10) / .05)**2 - ((Z - .19) / .03)**2) * .3); c = lerp(c, g, kopf); c = lerp(c, C(.17, .15, .125), sch * .7); c = lerp(c, C(.03, .028, .026), ss(3.35, 3.6, x))
    elif art == 'hund':
        c = grund((.075, .040, .018), (.30, .165, .070), (.50, .355, .205)); st = ss(.35, .8, np.sin(x * 21 + 3.5 * n1 + 1.5 * rel)) * ss(-.7, .0, rel) * ss(1.25, 1.6, x) * ss(.45, .7, z); c = lerp(c, C(.060, .032, .016), st * .75); c = lerp(c, C(.085, .046, .022), bein * .85); g = lerp(C(.52, .36, .20), C(.27, .148, .064), ss(-.05, .06, Z + .05 * n1)); g = lerp(g, C(.050, .028, .016), ss(.42, .22, X) * .85); g = lerp(g, C(.045, .026, .015), np.exp(-((X - .50) / .085)**2 - ((np.abs(Y) - .13) / .06)**2 - ((Z - .11) / .06)**2)); c = lerp(c, g, kopf); c = lerp(c, C(.13, .070, .030), sch * .8); c = lerp(c, C(.030, .018, .012), ss(3.3, 3.5, x))
    elif art == 'baer':
        c = grund((.060, .034, .020), (.085, .046, .025), (.050, .029, .018)); c = lerp(c, C(.19, .115, .060), np.exp(-((x - 1.08) / .28)**2) * ss(-.1, .8, rel) * .7); c = lerp(c, C(.026, .016, .011), bein * .9); g = lerp(C(.115, .064, .034), C(.21, .130, .070), ss(.45, .15, X)); c = lerp(c, g, kopf)
    elif art in ('tiger', 'streif', 'fleck'):
        c = grund((.42, .125, .018), (.56, .200, .032), (.78, .68, .52)); aus = ss(.10, .17, A) * ss(.86, .70, z); c = lerp(c, C(.56, .215, .040), np.maximum(aus, ss(.50, .36, z) * ss(.155, .20, A))); c = lerp(c, C(.66, .40, .17), ss(.17, .07, z) * .6); aY = np.abs(Y)
        g = lerp(C(.80, .72, .58), C(.56, .195, .032), ss(-.050, .045, Z + .03 * n1 + .10 * ss(.13, .05, aY) * ss(.05, .16, X) - .10 * ss(.16, .08, X))); g = lerp(g, C(.80, .72, .58), np.exp(-((X - .34) / .09)**2 - ((aY - .155) / .070)**2 - ((Z - .262) / .050)**2)); g = lerp(g, C(.78, .68, .53), ss(.55, .80, X) * ss(.22, .30, aY) * ss(.20, .04, Z)); o = f.OHR; ohr = ss(.025, .05, Z - o[2] - .02) * (np.abs(X - o[0]) < .22); hinten = ss(-.02, .02, X - o[0] - .02 * (Z - o[2])); g = lerp(g, C(.50, .36, .22), ohr * (1 - hinten)); c = lerp(c, g, kopf)
        c = lerp(c, C(.60, .30, .10), sch * ss(-.2, -.9, rel) * .6)
        if art != 'tiger':
            w = 1.1 * n1 + .35 * n2; ph = x * 33 + 2.6 * w + 1.6 * np.sin(rel * 2.2 + 2 * n1); s1 = np.sin(ph) * .5 + .5; br = mix(.55, .78, ss(.9, -.7, rel)) + .10 * ss(1.75, 1.35, x) + .22 * n2 + .16 * np.sin(x * 9 + 7 * rel * (y > 0) + 5 * n1); ru = ss(f.NX + .16, f.NX + .32, x) * ss(f.XT + .1, f.XT - .05, x) * ss(.40, .56, z); st = ss(br - .05, br + .06, s1) * ru * (1 - .55 * ss(-.55, -1., rel))
            hb = ss(1.9, 2.05, x) * ss(.74, .60, z) * ss(.12, .20, z); vb = ss(1.5, 1.35, x) * ss(.52, .44, z) * ss(.16, .24, z); s2 = np.sin(z * 58 + 3 * w + 5 * (x - 2.3)) * .5 + .5; st = np.maximum(st * (1 - hb), ss(.64, .74, s2 + .15 * n2) * hb * ss(.06, .13, A)); st = np.maximum(st, ss(.80, .88, s2 + .1 * n2) * vb * ss(.17, .10, A))
            s3 = np.sin(x * 30 + n1) * .5 + .5; st = np.maximum(st * (1 - sch), ss(.52, .62, s3) * sch); st = np.maximum(st, ss(3.70, 3.76, x)); st = st * (1 - kopf)
            q = np.sqrt((X - .30)**2 * .8 + (Z - .02)**2 * .3 + Y**2 * .15); sb = ss(.46, .58, np.sin(X * 42 - aY * 30 * (1 - 1.2 * aY) + .8 * n2) * .5 + .5) * ss(.27, .33, X) * ss(.23, .18, aY) * ss(.19, .23, Z) * (1 - .9 * np.exp(-((aY - .155) / .05)**2 - ((X - .34) / .07)**2)); sb = np.maximum(sb, ss(.52, .62, np.sin((X * .9 + Z * .55) * 34 + 1.2 * n2) * .5 + .5) * ss(.42, .54, X) * ss(.20, .26, aY) * ss(.27, .20, Z) * ss(-.24, -.15, Z)); lid = np.exp(-((X - .285) / .085)**2 - ((aY - .175) / .055)**2 - ((Z - .160 + .25 * (.17 - aY)) / .050)**2); sb = np.maximum(sb, np.clip(2.2 * lid - .35, 0, 1)); sb = np.maximum(sb, ss(.55, .75, np.exp(-((X - .22) / .09)**2 - ((aY - .130) / .017)**2 - ((Z - .13) / .07)**2)) * .8); sb = np.maximum(sb * (1 - ohr), ohr * hinten); st = np.maximum(st, sb * kopf); c = lerp(c, C(.012, .009, .008), st)
            if art == 'fleck': c = lerp(c, C(.86, .82, .74), np.clip(1.8 * np.exp(-((Z - o[2] - .120) / .048)**2 - ((aY - o[1] - .060) / .075)**2), 0, 1) * hinten * ohr)
        return np.clip(c * (1 + .28 * n2 * (c.mean(1) > .05) + .10 * n1)[:, None], .004, .92)
    else:
        c = grund((.20, .085, .030), (.33, .150, .055), (.58, .44, .28)); c = lerp(c, C(.22, .105, .045), bein * .7); g = lerp(C(.42, .27, .14), C(.24, .115, .045), ss(-.04, .08, Z)); c = lerp(c, g, kopf); c = lerp(c, C(.78, .70, .56), ss(f.L - .36, f.L - .16, x) * ss(.55, .75, z))
    return np.clip(c * (1 + .45 * n2 + .25 * n1)[:, None], .004, .9)
def felllaenge(art, f, v, m, na):
    x, y, z = v.T; X, Y, Z = f.hk(x, y, z); rel = (z - f.ZC); kopf = ss(f.NX + .06, f.NX - .12, x); L0, Lh, Lk, Lb, Ls, Lba = dict(hund=(.066, .112, .052, .032, .095, .088), baer=(.088, .105, .048, .066, .05, .115), hirsch=(.022, .032, .013, .012, .05, .026), tiger=(.030, .046, .026, .017, .034, .056))[art]
    l = L0 + (Lh - L0) * np.exp(-((x - f.NX - .22) / .26)**2) + (Lba - L0) * ss(-.12, -.28, rel) * (z > .5); l = l + (Lb - l) * ss(.60, .36, z); l = l + (Ls - l) * ss(f.XT - .05, f.XT + .15, x); g = mix(.010, Lk, ss(.38, .72, X + .5 * np.maximum(np.abs(Y) - .12, 0) - .3 * np.maximum(Z - .1, 0))); l = l + (g - l) * kopf; o = f.OHR; ohr = ss(.02, .06, (Z - o[2]) - .03) * (X > o[0] - .15) * kopf if art != 'hirsch' else ss(.13, .17, np.abs(Y)) * kopf; l = l + (.016 - l) * ohr; l = l + (.010 - l) * ss(.10, .03, z) * (.8 if art != 'baer' else .5)
    l = l + (art == 'tiger') * kopf * (1 - ohr) * ss(.05, .16, X) * ss(.60, .40, X) * .009 + .046 * np.exp(-((X - .82) / .17)**2 - ((np.abs(Y) - .32) / .11)**2 - ((Z + .08) / .16)**2) * (art == 'tiger'); return l * np.clip(1 - 1.8 * m, 0, 1) * np.clip(1 - 2.2 * na, 0, 1) * ((z > .065) if f.HUF else 1)
def zaehne(f):
    r = np.random.default_rng(3); Z = ([], []); co, si = cos(OPEN), sin(OPEN); zo = f.JH[1] + .018
    P = [(.030, .012, .030, .012), (.034, .034, .034, .013), (.050, .055, .042, .014), (.092, None, .125, .026), (.19, None, .040, .022), (.25, None, .050, .028), (.31, None, .056, .032), (.38, None, .078, .042), (.46, None, .050, .042), (.52, None, .038, .036)]
    for sd in (-1, 1):
        for x, y, l, w in P: y = y or float(np.interp(x, f.HX, f.HW)) * (.74 if l > .1 else .64); kegel(*Z, f.kh((x, sd * y, zo)), (.05 if l < .1 else .12, sd * .08, -1), l * f.HS, w * f.HS, (1, 0, 0), .10 if l < .1 else .28, .6)
        for x, y, l, w in P: x += .028 if l > .1 else .034; u = min(.985, (f.JH[0] - x) / f.JL / 1.0 + .06); y = min((y or 9) * .9, f.wjaw(u) * (.80 if l > .1 else .70)); l = l * (.92 if l > .1 else .8); xj, zj = -u * f.JL, -.022; kegel(*Z, f.kh((f.JH[0] + xj * co - zj * si, sd * y, f.JH[1] + xj * si + zj * co)), (-si, sd * .10, co), l * f.HS, w * f.HS, (1, 0, .1), .10 if l < .1 else .25, .6)
    return Z
def krallen(f, art):
    K = ([], []); l = .085 if art == 'baer' else .042
    for sd in (-1, 1):
        for L, (pw, pl) in ((f.V, f.ZEV), (f.H, f.ZEH)):
            x, y, _ = L[0][3]
            for k, dx in ((-1.5, .16), (-.5, 0), (.5, 0), (1.5, .16)): kegel(*K, (x - pl * (.92 - dx), sd * (y + k * pw * .47), .042), (-1, 0, -.18), l * (1 if L is f.V else .7), .013 if art == 'baer' else .011, (0, 0, -1), .35, .7)
    return K
def schnurr(f):  # Schnurrhaare: feine gebogene Fäden
    V, F = [], []; r = np.random.default_rng(4)
    for sd in (-1, 1):
        for k in range(11):
            p = f.kh((.075 + .035 * (k % 4), sd * (.165 + .012 * (k % 4)), -.045 - .030 * (k // 4))); d = A3(.35 + .25 * r.random(), sd * 1., .20 - .22 * (k // 4) + .1 * r.random()); L = r.uniform(.13, .21); o = len(V); U = np.linspace(0, 1, 7)
            for u in U: c = p + d * L * u - A3(0, 0, .30 * L * u * u); q = .0011 * (1 - .8 * u); V.extend([c + (0, 0, q), c + (q, 0, -q * .6), c + (-q, 0, -q * .6)])
            F.extend((o + 3 * i + j, o + 3 * i + (j + 1) % 3, o + 3 * i + 3 + (j + 1) % 3, o + 3 * i + 3 + j) for i in range(6) for j in range(3))
    return V, F
def ballen(f):  # weiche Polster unter den Pfoten
    V, F = [], []
    def poly(c, r):
        o = len(V); V.extend((c[0] + r[0] * sin(pi * j / 6) * cos(2 * pi * i / 7), c[1] + r[1] * sin(pi * j / 6) * sin(2 * pi * i / 7), c[2] - r[2] * cos(pi * j / 6)) for j in range(7) for i in range(7)); F.extend((o + j * 7 + i, o + j * 7 + (i + 1) % 7, o + j * 7 + 7 + (i + 1) % 7, o + j * 7 + 7 + i) for j in range(6) for i in range(7))
    for sd in (-1, 1):
        for L, (pw, pl) in ((f.V, f.ZEV), (f.H, f.ZEH)):
            x, y, _ = L[0][3]; poly((x + .015, sd * y, .012), (pl * .44, pw * .62, .020)); [poly((x - pl * (.72 - dx), sd * (y + k * pw * .47), .013), (pl * .20, pw * .17, .016)) for k, dx in ((-1.5, .16), (-.5, 0), (.5, 0), (1.5, .16))]
    return V, F
def geweih(f):
    V, F = [], []
    def ast(P, R, n=7):
        P = A3(P); b0 = len(V); T = np.gradient(P, axis=0)
        for p, d, r in zip(P, T, R): d = d / np.linalg.norm(d); a = np.cross(d, (0, 1, 0)); a /= np.linalg.norm(a); b = np.cross(d, a); V.extend(p + r * (cos(w) * a + sin(w) * b) for w in np.linspace(0, 2 * pi, n, endpoint=False))
        k = len(P); F.extend((b0 + i * n + j, b0 + i * n + (j + 1) % n, b0 + i * n + n + (j + 1) % n, b0 + i * n + n + j) for i in range(k - 1) for j in range(n)); F.append(tuple(b0 + (k - 1) * n + j for j in range(n)))
    for sd in (-1, 1):
        o = f.kh((.80, sd * .075, .17)); S = [o + A3(.02 + .22 * u + .10 * u * u, sd * (.02 + .34 * u - .06 * u * u), .52 * u + .10 * u * u) for u in np.linspace(0, 1, 12)]; ast(S, np.linspace(.019, .006, 12))
        for u, l, d in ((.06, .20, (-1, .25, .55)), (.38, .20, (-.9, .25, .8)), (.66, .17, (-.6, .1, 1)), (.85, .12, (-.5, .5, 1))): p = S[int(u * 11)]; d = A3(d) * (1, sd, 1); d /= np.linalg.norm(d); ast([p + d * l * q + A3(0, 0, .25 * l * q * q) for q in np.linspace(0, 1, 6)], np.linspace(.013, .003, 6))
    return V, F
def kugel(n=32, m=20):
    V = [(sin(pi * j / m) * cos(2 * pi * i / n), sin(pi * j / m) * sin(2 * pi * i / n), cos(pi * j / m)) for j in range(m + 1) for i in range(n)]; F = [(j * n + i, j * n + n + i, j * n + n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)]; me = bpy.data.meshes.new('kugel'); me.from_pydata(V, [], F); me.shade_smooth(); o = bpy.data.objects.new('kugel', me); bpy.context.collection.objects.link(o); return o
def auge(W, iris):
    m = bpy.data.materials.new('auge'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = nd(t, 'ShaderNodeTexCoord').outputs['Object']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(o, sp.inputs[0]); r = mth(t, 'SQRT', mth(t, 'ADD', mth(t, 'MULTIPLY', sp.outputs[0], sp.outputs[0]), mth(t, 'MULTIPLY', sp.outputs[1], sp.outputs[1])))
    c = mixc(t, rng_(t, r, .66, .84), mixc(t, noise(t, o, 6, 3, .6), *iris), (.012, .008, .006)); c = mixc(t, rng_(t, r, .50, .44), c, (.001,) * 3); b = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(c, b.inputs['Base Color']); t.links.new(c, b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .18; b.inputs['Roughness'].default_value = .04; b.inputs['Coat Weight'].default_value = 1; W.finish(t, b.outputs[0]); return m
def hautmat(W, mw, katze=False):  # unter dem Fell: dunkle Fellfarbe; Maul rosa, Nase schwarz-feucht
    m = bpy.data.materials.new('haut'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; c = mixc(t, mw, attr(t, 'fa').outputs['Color'], attr(t, 'fb').outputs['Color']); c = mixc(t, .45, c, (.01, .007, .005)); re = attr(t, 'rest').outputs['Vector']; mo, na = attr(t, 'mouth').outputs['Fac'], attr(t, 'nase').outputs['Fac']; n = noise(t, re, 40, 3, .6)
    c = mixc(t, mo, c, mixc(t, n, (.30, .060, .055), (.52, .17, .15))); sx = nd(t, 'ShaderNodeSeparateXYZ'); L(re, sx.inputs[0]); c = mixc(t, na, c, mixc(t, rng_(t, sx.outputs[0], .22, .24) if False else rng_(t, sx.outputs[0], .20, .24), (.34, .115, .095), (.010, .008, .008)) if katze else (.010, .008, .008)); p = nd(t, 'ShaderNodeBsdfPrincipled'); L(c, p.inputs['Base Color']); q = mth(t, 'MAXIMUM', mo, na); L(rng_(t, q, 0, 1, .8, .27), p.inputs['Roughness']); bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .004; L(noise(t, re, 170, 2, .5), bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0]); return m
def fellmat(W, mw):
    m = bpy.data.materials.new('fell'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; hi = nd(t, 'ShaderNodeHairInfo'); c = mixc(t, mw, attr(t, 'fa').outputs['Color'], attr(t, 'fb').outputs['Color']); u, r = hi.outputs['Intercept'], hi.outputs['Random']; h = mth(t, 'ADD', rng_(t, u, .0, .75, .30, 1.12), mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', r, .5), .5)); s = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); L(c, s.inputs[0]); L(h, s.inputs['Scale'])
    d = nd(t, 'ShaderNodeBsdfDiffuse'); L(s.outputs[0], d.inputs[0]); g = nd(t, 'ShaderNodeBsdfHair'); g.component = 'Reflection'; L(mixc(t, .35, s.outputs[0], (.55, .50, .42)), g.inputs['Color']); g.inputs['RoughnessU'].default_value = .30; g.inputs['RoughnessV'].default_value = .6; x = nd(t, 'ShaderNodeMixShader'); x.inputs[0].default_value = .12; L(d.outputs[0], x.inputs[1]); L(g.outputs[0], x.inputs[2]); W.finish(t, x.outputs[0]); return m
FELLN = dict(tiger=270000, hirsch=110000)
class Tier:
    K = 5
    def __init__(s, W, art, dichte=1., gross=1.):
        s.W = W; s.art = art; f = s.f = form.ALLE[art]; s.gross = s.sc = gross; d = np.load(f'build/{art}.npz'); v = A3(d['v']); s.xs = np.linspace(-.3, f.L + .3, 130); s.x0 = f.X0; s.teile = []; s.hund = False; s.jung = 0.; s.krall = 1.; s.ballen = 1.
        s.beine = [dict(P=f.H[0], R=f.H[1], knie=-1, x=f.H[0][0][0]), dict(P=f.V[0], R=f.V[1], knie=1, x=f.V[0][0][0])]; s.fm = dict(masse=1., arme=1., schwanz=1., hals=1., kiefer=1.); s.lod = None; s.wind = 1.; s.gross_fell = 1.
        mw = None; g = nd; s.mw = []
        fa = farbe('wolf' if s.hund else art, f, v, 0); fb = farbe('streif', f, v, 0) if art == 'tiger' else fa; s.frv = (v, None); le = felllaenge(art, f, v, d['mouth'], d['nase'])
        def mat(fn):  # Mischwert Wolf/Bärenhund als gemeinsamer Regler
            m = fn(W, .5); [s.mw.append(n.inputs[0]) for n in m.node_tree.nodes if n.type == 'MIX' and not n.inputs[0].is_linked and abs(n.inputs[0].default_value - .5) < 1e-6]; return m
        s.hm, s.fmat = mat(lambda W, m: hautmat(W, m, art == 'tiger')), mat(fellmat); w = s._merk(v, d['f'], art); s._teil('haut', v, d['f'], s.hm, dict(rest=v, mouth=d['mouth'], nase=d['nase'], fa=fa, fb=fb), w)
        zm = plain('zahn', W, (.76, .68, .50), .22); km = plain('kralle', W, (.035, .026, .020) if art != 'baer' else (.16, .12, .08), .35)
        if not f.HUF: s._teil('zahn', *map(list, zaehne(f)), zm, {}); s._teil('kralle', *map(list, krallen(f, art)), km, {}); s._teil('schnurr', *map(list, schnurr(f)), plain('schnurr', W, (.85, .82, .76), .4), {}); s._teil('ballen', *map(list, ballen(f)), plain('ballen', W, (.20, .085, .070), .55), {})
        else: s._teil('geweih', *map(list, geweih(f)), plain('geweih', W, (.17, .115, .065), .7), {})
        s._fell(v, d['f'], w, le, fa, fb, int(FELLN[art] * dichte)); am = auge(W, dict(hund=((.30, .13, .015), (.62, .32, .04)), baer=((.05, .022, .008), (.11, .05, .018)), hirsch=((.022, .012, .007), (.05, .028, .015)), tiger=((.50, .26, .02), (.80, .55, .08)))[art]); s.auge = []
        for sd in (-1, 1):
            o = kugel(); ex, ey, ez_ = f.AUGE; p = f.kh((ex, sd * ey, ez_)); q = Vector((-.95 if not f.HUF else -.25, sd * (.52 if not f.HUF else 1.), .14)).to_track_quat('Z', 'Y').to_matrix(); m = np.eye(4); m[:3, :3] = A3(q) @ np.diag((f.AR * f.HS,) * 3); m[:3, 3] = p; o.data.materials.append(am); s.auge.append((o, m))
        s.farbe(1.)
    def _merk(s, v, F_, art):  # Gewichte zwischenspeichern
        import os, pickle, hashlib; k = hashlib.md5(v.tobytes() + open('tier.py').read().split('def _gew')[1].split('def _radial')[0].encode()).hexdigest(); p = f'build/gew_{art}.pkl'
        if os.path.exists(p):
            q = pickle.load(open(p, 'rb'))
            if q[0] == k: return q[1]
        w = s._gew(v, F_); pickle.dump((k, w), open(f'{p}{os.getpid()}', 'wb')); os.replace(f'{p}{os.getpid()}', p); return w
    def farbe(s, k): [setattr(q, 'default_value', float(k)) for q in s.mw]
    def _teil(s, n, v, fa, m, at, w=None):
        v = A3(v); at = {k: q for k, q in at.items()}; fc = {k: at.pop(k) for k in ('fa', 'fb') if k in at}; o = netz(f'{s.art}_{n}', v, [tuple(q) for q in fa] if isinstance(fa, list) else fa, m, at)
        for k, q in fc.items(): o.data.attributes.new(k, 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[q, np.ones(len(q))].astype('f4').ravel())
        b = np.repeat(v.reshape(-1, 49, 3)[:, :8].mean(1), 49, 0) if n in ('zahn', 'kralle') else np.repeat(v.reshape(-1, 49, 3).mean(1), 49, 0) if n == 'ballen' else v; w = w or s._starr(v, b, n); s.teile.append(dict(n=n, o=o, v=v, w=w, b=b, r=s._radial(b, w))); return o
    def _starr(s, v, b, n):
        f = s.f; w = dict(j=0 * v[:, 0], b=[], frei=np.ones(len(v)))
        if n == 'zahn': X, Y, Z = f.hk(*b.T); w['j'] = (Z < f.JH[1] - .012 - np.tan(OPEN * .5) * np.maximum(f.JH[0] - X, 0)) * 1.
        if n in ('kralle', 'ballen'):
            w['frei'] *= 0
            for i in (0, 1):
                for sd in (1, -1): ix = np.nonzero((np.abs(b[:, 0] - s.beine[i]['P'][3][0]) < .3) & (b[:, 1] * sd > 0))[0]; w['b'].append((i, sd, 3, ix, np.ones(len(ix))))
        return w
    def _gew(s, v, F_):
        f = s.f; x, y, z = v.T; A = np.abs(y); X, Y, Z = f.hk(x, y, z); a = np.arctan2(-(Z - f.JH[1]), -(X - f.JH[0])); tb = body(x, y, z - f.ZC, f.BX, f.BT, f.BB, f.BW, 2.1); frei = np.ones(len(v)); out = []
        for i, L in enumerate(s.beine):
            P, R = [A3(p) for p in L['P']], L['R']; D = [cap(x, A, z, P[j], P[j + 1], *R[j]) for j in range(3)]; zf = P[3][2] + .045; D.append(np.where((z < zf + .03) & (np.abs(x - P[3][0]) < .26) & (np.abs(A - P[3][1]) < .16), np.maximum(z - zf, 0) * 2 - .05, 9)); dl = np.minimum.reduce(D); nah = ss(.44, .30, np.abs(x - (P[1][0] + P[2][0]) / 2))
            wl = ss(-.045, .045, tb - dl) * nah * ss(P[0][2] + .10, P[0][2] - .12, z); wl = np.maximum(wl, ss(.02, .07, tb) * ss(.09, .04, dl) * (nah > 0) * (z < P[0][2])); wl = np.minimum(wl, frei); e = np.stack([np.exp(-np.clip(q, -.2, 2) / .014) for q in D]); e /= e.sum(0) + 1e-30
            for sd in (1, -1):
                for k in range(4): q = wl * e[k] * (y * sd > 0); ix = np.nonzero(q > .002)[0]; out.append((i, sd, k, ix, q[ix]))
            frei = frei - wl
        j = ss(.36 * OPEN, .60 * OPEN, a) * ss(f.JH[0] + .10, f.JH[0] - .04, X) * frei; w = dict(j=j, b=out, frei=frei); F_ = np.asarray(F_); n = len(v); E = np.concatenate([np.stack([F_[:, i], F_[:, (i + 1) % 3]], 1) for i in range(3)]); a, b = np.concatenate([E, E[:, ::-1]]).T; g = np.bincount(a, minlength=n) + 1.
        def gl(q):
            for _ in range(26): q = (q + np.bincount(a, q[b], n)) / g
            return q
        out = []
        for i, sd, k, ix, q in w['b']: z_ = np.zeros(n); z_[ix] = q; z_ = gl(z_); ix = np.nonzero(z_ > .002)[0]; out.append((i, sd, k, ix, z_[ix]))
        return dict(j=w['j'], b=out, frei=gl(w['frei']))
    def _radial(s, v, w):  # Abstand zur Knochenachse (zum Dicker-/Dünnermachen der Beine)
        r = np.zeros((2,) + v.shape); dy = np.zeros((2, len(v)))
        for i, sd, k, ix, q in w['b']:
            P = [A3(p) * (1, sd, 1) for p in s.beine[i]['P']]; p = v[ix]
            if k < 3: a, b = P[k], P[k + 1]; d = b - a; t = np.clip((p - a) @ d / (d @ d), 0, 1); r[i][ix] += (p - a - t[:, None] * d) * q[:, None] * (.6 if k == 0 else 1.)
            else: r[i][ix] += (p - P[3]) * (1, 1, 0) * q[:, None]
            dy[i][ix] += q * P[0][1]
        return r, dy
    def _fell(s, v, F_, w, le, fa, fb, n):
        r = np.random.default_rng(7); F_ = np.asarray(F_); a, b, c = (v[F_[:, i]] for i in range(3)); N_ = np.cross(b - a, c - a); N_ *= np.sign((a * N_).sum()); fl = np.linalg.norm(N_, axis=1); vn = np.zeros_like(v); [np.add.at(vn, F_[:, i], N_) for i in range(3)]; vn /= np.linalg.norm(vn, axis=1)[:, None] + 1e-12; lf = le[F_].mean(1); X = s.f.hk(*v.T)[0][F_].mean(1); p = fl * (lf > .004) * (1 + 2.6 * ss(1.0, .55, X)) * (1 + .6 * ss(.045, .015, lf)); t = r.choice(len(F_), n, p=p / p.sum()); q = r.random((n, 2)); q = np.where(q.sum(1, keepdims=True) > 1, 1 - q, q); u = np.c_[1 - q.sum(1), q]; W3 = lambda a: (a[F_[t]] * (u[..., None] if a.ndim == 2 else u)).sum(1); p0, nn, l = W3(v), W3(vn), W3(le); iv = F_[t][np.arange(n), u.argmax(1)]
        nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-9; x, y, z = p0.T; f = s.f; bein = ss(.66, .42, z); d = np.stack([1 - .75 * bein, 0 * x, -.30 - 1.0 * bein], 1); br = np.exp(-((x - f.NX - .35) / .22)**2) * ss(f.ZC - .05, f.ZC - .25, z); d[:, 2] -= 1.2 * br; Xh, Yh, Zh = f.hk(x, y, z); ko = ss(.95, .75, Xh); d[:, 1] += np.sign(y) * .55 * ko * ss(.35, .7, Xh); ohr = ko * (Zh > f.OHR[2] + .05); d = d * (1 - ohr)[:, None] + np.outer(ohr, (.3, 0, 1.)); d += r.normal(size=(n, 3)) * .16
        d -= nn * (d * nn).sum(1)[:, None]; d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9; l = l * r.uniform(.62, 1.15, n) * (1 + .25 * rausch(p0, 7., 3.)); lang = r.random(n) < .06; l = np.where(lang & (l > .02), l * 1.3, l); he = r.uniform(.30, .62, n) * np.where(l < .02, .55, 1.); U = np.linspace(0, 1, s.K); P = np.stack([p0 + d * (l * k * (.80 + .15 * k))[:, None] + nn * (l * he * (k - .42 * k * k) - .002)[:, None] for k in U], 1)
        g = r.choice(n, n // 14, False); T_ = cKDTree(p0[g]); dd, gi = T_.query(p0); gi = g[gi]; kl = np.clip(1.1 - dd / (l * .55 + .004), 0, .62)[:, None]  # Strähnen
        for k in range(1, s.K): P[:, k] += ((P[gi, k] - P[gi, 0]) * .85 + p0[gi] - P[:, k] + (P[:, k] - p0) * .15) * kl * U[k]**1.2
        o_ = r.permutation(n); P, iv, l, p0 = P[o_], iv[o_], l[o_], p0[o_]; s.fn = n; s.fiv = iv; s.fr = P.reshape(-1, 3); K = s.K; ivk = np.repeat(iv, K); wk = dict(j=w['j'][ivk], frei=w['frei'][ivk], b=[]); m = np.zeros(len(v)); 
        for i, sd, k, ix, q in w['b']: m[:] = 0; m[ix] = q; z_ = m[ivk]; jx = np.nonzero(z_ > .002)[0]; wk['b'].append((i, sd, k, jx, z_[jx]))
        hc = bpy.data.hair_curves.new(s.art + '_fell'); hc.add_curves([K] * n); ra = np.outer(np.clip(l * .018, .00042, .0013), (1, .95, .8, .55, .12)); hc.points.foreach_set('radius', ra.astype('f4').ravel()); s.ra = ra
        for k, q in (('fa', fa), ('fb', fb)): hc.attributes.new(k, 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', np.c_[q[iv], np.ones(n)].astype('f4').ravel())
        o = bpy.data.objects.new(s.art + '_fell', hc); bpy.context.collection.objects.link(o); hc.materials.append(s.fmat); s.ph = np.repeat(r.uniform(0, 6.28, n), K); s.uk = np.tile(U, n); s.ll = np.repeat(l, K); s.wz = np.repeat(P[:, 0], K, 0); T = dict(n='fell', o=o, v=s.fr, w=wk, b=s.fr); T['r'] = s._radial(s.fr, wk); s.teile.append(T)
    # ---------------- Pose ----------------
    def _kette(s, gier, nick, roll):
        x = s.xs; ay, ap, ar = (np.array([q(a) for a in x]) for q in (gier, nick, roll)); d = np.stack([np.cos(ap) * np.cos(ay), np.cos(ap) * np.sin(ay), np.sin(ap)], -1); m = (d[1:] + d[:-1]) / 2 * np.diff(x)[:, None]; p = np.concatenate([[(0, 0, 0)], np.cumsum(m, 0)]); i0 = np.interp(s.x0, x, np.arange(len(x))); k = int(i0); p0 = p[k] + (p[k + 1] - p[k]) * (i0 - k); s.p = p - p0 + (s.x0, 0, s.f.ZC); s.ay, s.ap, s.ar = ay, ap, ar
        cy, sy, cp, sp_, cr, sr = np.cos(ay), np.sin(ay), np.cos(ap), np.sin(ap), np.cos(ar), np.sin(ar); T = np.stack([cp * cy, cp * sy, sp_], -1); Yv = np.stack([-sy, cy, 0 * cy], -1); Zv = np.stack([-sp_ * cy, -sp_ * sy, cp], -1); Y_ = Yv * cr[:, None] + Zv * sr[:, None]; Z_ = Zv * cr[:, None] - Yv * sr[:, None]; s.Mx = np.concatenate([Y_, Z_, s.p], 1); s.Tx = T
    def _biege(s, v):
        q = (np.clip(v[:, 0], s.xs[0], s.xs[-1] - 1e-6) - s.xs[0]) / (s.xs[1] - s.xs[0]); i = q.astype(int); k = (q - i)[:, None]; M = s.Mx[i] * (1 - k) + s.Mx[i + 1] * k; return M[:, 6:] + M[:, :3] * v[:, 1:2] + M[:, 3:6] * (v[:, 2:3] - s.f.ZC)
    def rahmen(s, x): I = lambda a: np.array([np.interp(x, s.xs, a[:, i]) for i in range(3)]); Y, Z = I(s.Mx[:, :3]), I(s.Mx[:, 3:6]); Y /= np.linalg.norm(Y); Z /= np.linalg.norm(Z); m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2] = np.cross(Y, Z), Y, Z; m[:3, 3] = I(s.Mx[:, 6:]); return m @ tr((-x, 0, -s.f.ZC))
    def _form(s, T, v):  # Wolf (0) -> Bärenhund (1)
        q = s.fm; f = s.f; m, a, sw, h, kf = (q[k] for k in ('masse', 'arme', 'schwanz', 'hals', 'kiefer'))
        if getattr(s, 'bauch', 0): x = v[:, 0]; g = np.exp(-((x - 1.85) / .42)**2) * T['w']['frei'] * s.bauch; z = v[:, 2] - f.ZC; v = v.copy(); v[:, 1] *= 1 + .42 * g; v[:, 2] = f.ZC + z * (1 + .38 * g * (z < 0))
        if s.jung: K = ss(f.XH + .12, f.XH - .10, T['b'][:, 0]) * T['w']['frei']; H = s.HM; v = v.copy(); v += (T['r'][0][0] + T['r'][0][1]) * .45 * s.jung; return v + K[:, None] * (v @ H[:3, :3].T + H[:3, 3] - v)
        if not s.hund: return v
        fr = T['w']['frei']; x = T['b'][:, 0]; K = ss(f.XH + .10, f.XH - .10, x) * fr; ru = fr * (1 - K) * ss(f.XT + .12, f.XT - .10, x); hb = np.exp(-((x - (f.XH + f.XN) / 2) / .20)**2) * fr * (1 - K); v = v.copy(); y, z = v[:, 1].copy(), v[:, 2] - f.ZC; ky = 1 - ru * (.26 * (1 - m)) + hb * (-.16 * (1 - h) + .13 * h); kz = 1 - ru * (.24 * (1 - m)) * (z < 0) - ru * .10 * (1 - m) * (z >= 0) + hb * (-.14 * (1 - h) + .13 * h); v[:, 1] = y * ky; v[:, 2] = f.ZC + z * kz
        (r0, r1), (d0, d1) = T['r']; v += r0 * (-.34 * (1 - m)) + r1 * (-.40 * (1 - a) + .20 * a); v[:, 1] -= (d0 + d1) * .26 * (1 - m)
        t = ss(f.XT - .02, f.XT + .16, x); tl = mix(.50, 1.0, sw); v[:, 0] = np.where(v[:, 0] > f.XT, f.XT + (v[:, 0] - f.XT) * tl, v[:, 0]); kt = 1 + t * mix(-.15, .55, sw); v[:, 1] *= kt; zt = np.interp(x, f.BX, (np.array(f.BT) + f.BB) / 2); v[:, 2] = f.ZC + zt + (v[:, 2] - f.ZC - zt) * kt; H = s.HM; return v + K[:, None] * (v @ H[:3, :3].T + H[:3, 3] - v)
    def pose(s, loc, yaw=0., pitch=0., roll=0., t=0., hals=(.45, 0), kopf=(0, 0, 0), jaw=0., schwanz=(-.5, 0), wedel=.10, biege=0., krumm=0., modus='stand', weg=0., geh=0., gang='schritt', tief=0., arm=None, bein=None, an=None, an_p=None, nur=False, atem=1.):
        """loc = Boden unter der Hüfte. hals = (hoch, seitlich), kopf = (runter, seitlich, Rolle) absolut zum Rumpf; schwanz = (hoch, seitlich); arm/bein = [(a0,a1,a2[,spreiz]) links, rechts] statt Fuß am Boden"""
        W, f, x0 = s.W, s.f, s.x0; m = s.fm['masse'] if s.hund else 1.; sc = s.sc = s.gross * (mix(.64, 1., m) if s.hund else 1.); loc = A3(loc); st = modus == 'stand'; ga = gang == 'galopp'; st_l = (1.9 if ga else .95) * (1. if not f.HUF else 1.15); g = weg / sc / st_l; ws = 2 * pi * g
        hub = (.05 * sin(ws + 2.4) if ga else -.012 + .012 * cos(2 * ws)) * geh; pg = (.085 * sin(ws + .9) if ga else .012 * sin(2 * ws)) * geh; krumm = krumm + (.20 * sin(ws - .2) * geh if ga else 0)
        if st: loc = loc + (0, 0, W.h(loc[0], loc[1]) + sc * (f.ZC - tief + hub)); pitch = pitch + pg
        xh, xn = f.XH, f.XN; xm = (xh + xn) / 2; kr = lambda x, a, b: np.interp(x, [xh - .08, xh + .10, xn - .16, xn + .02], [a, b, b, 0.]); rump = lambda x: biege * np.interp(x, [xn - .3, xn, x0, f.XT], [-1, -.9, 0, .5]); kru = lambda x: krumm * np.interp(x, [xn, (xn + x0) / 2, x0], [-1, 0, 1]); sz = lambda x: ss(f.XT - .10, f.XT + .20, x) if f.XT < x else ss(f.XT - .10, f.XT + .20, f.XT) * ss(f.XT - .10, f.XT, x)
        tw = lambda x: max(0, x - f.XT); gier = lambda x: rump(x) - kr(x, kopf[1], hals[1]) + sz(x) * (schwanz[1] + wedel * sin(2.1 * t - 2.2 * tw(x)) * (.4 + tw(x))); nick = lambda x: kr(x, kopf[0], -hals[0]) + kru(x) + sz(x) * (schwanz[0] + (.55 * tw(x)**1.2 if schwanz[0] < 0 else 0)); rl = lambda x: kr(x, kopf[2], kopf[2] * .4); s._kette(gier, nick, rl)
        kf = s.fm['kiefer']; hk_ = mix(.90, 1.13, kf) * mix(1.10, 1., m) if s.hund else 1.; s.HM = um((f.NX + .02, 0, f.ZC + f.HZ), sk(hk_, hk_ * (mix(.86, 1.08, kf) if s.hund else 1.), hk_)) if s.hund else um((f.NX + .02, 0, f.ZC + f.HZ), sk(1 + .50 * s.jung)) if s.jung else np.eye(4)
        s.M = B = tr(loc) @ rz(yaw) @ ry(pitch) @ rx(roll) @ sk(sc) @ tr((-x0, 0, -f.ZC)); s.JM = um(f.kh((f.JH[0], 0, f.JH[1])), ry((jaw - 1) * OPEN)); s.fuesse = []
        if an is not None: d = A3(an) - s.welt(an_p if an_p is not None else s.MUND); B = s.M = tr(d) @ B; loc = loc + d
        s.loc = loc; s.bk = {}; BI = np.linalg.inv(B); ein = 1 - .26 * (1 - m)
        ph = {(0, 1): 0., (0, -1): .5, (1, 1): .25, (1, -1): .75} if not ga else {(0, 1): .0, (0, -1): .10, (1, 1): .50, (1, -1): .62}; du = .62 if not ga else .34; hu = (.13 if not ga else .26) * (1.4 if f.HUF else 1)
        for i, L in enumerate(s.beine):
            for sd in (1, -1):
                P = [A3(p) * (1, sd, 1) for p in L['P']]; S = s.rahmen(L['x']); w = (arm if i else bein); w = w[0 if sd > 0 else 1] if w is not None else None; Q = [p * (1, 1, 1) for p in P]
                if st and w is None:
                    u = (g + ph[i, sd]) % 1; amp = st_l * du * geh
                    if u < du: q = u / du; dx = amp * (q - .5); hz = 0.
                    else: q = (u - du) / (1 - du); dx = amp * (.5 - q * q * (3 - 2 * q)); hz = sin(pi * q) * geh * hu
                    BB = tr(loc * (1, 1, 0)) @ rz(yaw) @ sk(sc) @ tr((-x0, 0, 0)); dy_ = -sd * abs(P[3][1]) * (1 - ein); wp = (BB @ A3([*(P[3] + (dx, dy_, 0)), 1.]))[:3]; wp[2] = W.h(wp[0], wp[1]) + sc * (P[3][2] + hz); tz = np.linalg.inv(B @ S) @ A3([*wp, 1.]); tz[1] -= dy_; mu = .55 * dx + hz * (2.2 if i else 1.4); mv = (ry(-mu) @ A3([*(P[2] - P[3]), 0]))[:3]
                    z = tz[:3] + mv; h, k, a = P[0], P[1], P[2]; l1, l2 = math.hypot(*(k - h)[[0, 2]]), math.hypot(*(a - k)[[0, 2]]); d = (z - h)[[0, 2]]; r = math.hypot(*d); r2 = min(max(r, abs(l1 - l2) + .04), (l1 + l2) * .997); z = z.copy(); z[[0, 2]] = h[[0, 2]] + d / r * r2; d = (z - h)[[0, 2]]
                    al = math.acos(max(-1, min(1, (l1 * l1 + r2 * r2 - l2 * l2) / (2 * l1 * r2)))); ka = math.atan2(d[1], d[0]) + (-al if L['knie'] < 0 else al); kn = h + A3(l1 * cos(ka), (k - h)[1], l1 * sin(ka)); z[1] = a[1] + (z[1] - a[1]) * .8
                    def bone(p, q, p2, q2): return tr(p2) @ ry(math.atan2(q2[2] - p2[2], q2[0] - p2[0]) - math.atan2(q[2] - p[2], q[0] - p[0])) @ tr(-p)
                    M = [bone(h, k, h, kn), bone(k, a, kn, z), bone(a, P[3], z, z - mv), tr(z - mv) @ ry(-hz * (2.4 if i else 1.6)) @ tr(-P[3])]; s.fuesse.append((wp, u, i, sd))
                else:
                    if w is None: w = (.12 * sin(t * 1.3 + sd), -.1, 0.)
                    M = [um(P[0], rx(sd * w[3]) @ ry(w[0]) if len(w) > 3 else ry(w[0]))]; M.append(M[0] @ um(P[1], ry(w[1]))); M.append(M[1] @ um(P[2], ry(w[2]))); M.append(M[2] @ um(P[3], ry(w[4] if len(w) > 4 else w[2] * .5)))
                for k in range(4): s.bk[i, sd, k] = S @ M[k]
        if nur: return s
        at = 1 + .012 * atem * sin(t * 2.4)
        for T in s.teile:
            v, w = T['v'], T['w']; n = T['n']; vj = v
            if n == 'fell':
                k = s.lod or 1.; N_ = int(s.fn * k) * s.K; v = vj = v[:N_]; fz = s.gross_fell * (mix(1.55, 1., m) if s.hund else 1.); v = vj = v if abs(fz - 1) < .01 else s.wz[:N_] + (v - s.wz[:N_]) * fz; w = T.setdefault(('w', N_), dict(j=w['j'][:N_], frei=w['frei'][:N_], b=[(i, sd, q, ix[:np.searchsorted(ix, N_)], g_[:np.searchsorted(ix, N_)]) for i, sd, q, ix, g_ in w['b']])); T2 = T.setdefault(('T', N_), dict(w=w, b=v, r=(T['r'][0][:, :N_], T['r'][1][:, :N_]))); wi = s.ll[:N_] * s.uk[:N_]**2 * .16 * s.wind; vj = v + np.stack([wi * np.sin(t * 5 + v[:, 0] * 7 + s.ph[:N_] * .35), wi * np.sin(t * 4.1 + v[:, 0] * 5 + s.ph[:N_] * .3), 0 * wi], 1)
            else: T2 = T
            if n in ('kralle', 'ballen'): vj = T['b'] + (v - T['b']) * max(.02, s.krall if n == 'kralle' else s.ballen) - (0, 0, .012 * (1 - s.krall) * (n == 'kralle') * 0)
            if n == 'zahn': vj = T['b'] + (v - T['b']) * (mix(.95, 1.30, kf) if s.hund else 1.) * mix(.42, 1., float(ss(.05, .45, jaw)))  # Lippen verdecken die Zähne bei geschlossenem Maul
            j = w['j'][:, None]; vj = vj + j * (vj @ s.JM[:3, :3].T + s.JM[:3, 3] - vj) if w['j'].any() else vj; vj = s._form(T2, vj); br = ss(f.XN - .05, f.XN + .25, v[:, 0]) * ss(f.X0 + .1, f.X0 - .3, v[:, 0]) * w['frei']; vj = vj.copy(); vj[:, 1] *= 1 + br * (at - 1); o = s._biege(vj) * w['frei'][:, None]
            for i, sd, k, ix, q in w['b']:
                if len(ix): m_ = s.bk[i, sd, k]; o[ix] += q[:, None] * (vj[ix] @ m_[:3, :3].T + m_[:3, 3])
            o = o @ B[:3, :3].T + B[:3, 3]; ob = T['o']; ob.hide_render = False
            if n == 'fell': s._setze(T, o, sc)
            else: ob.data.vertices.foreach_set('co', o.astype('f4').ravel()); ob.data.update()
        H = B @ s.rahmen(f.kh((.6, 0, 0))[0]) @ s.HM
        for o, m_ in s.auge: o.matrix_world = Matrix((H @ m_).tolist()); o.hide_render = False
        return s
    def _setze(s, T, o, sc):
        hc = T['o'].data; k = len(o) // s.K; n = len(hc.curves)
        if n != k:
            A_ = {q: s.__dict__.setdefault('_alle', {}).get(q) for q in ('fa', 'fb')}
            if A_['fa'] is None:
                for q in A_: a = np.empty(n * 4, 'f4'); hc.attributes[q].data.foreach_get('color', a); s._alle[q] = a
            hc.remove_curves() if n else None; hc.add_curves([s.K] * k)
            for q in ('fa', 'fb'): hc.attributes[q].data.foreach_set('color', s._alle[q][:k * 4])
            if not len(hc.materials): hc.materials.append(s.fmat)
        hc.points.foreach_set('position', o.astype('f4').ravel()); hc.points.foreach_set('radius', (s.ra[:k] * sc * (s.fn / k)**.62).astype('f4').ravel()); hc.update_tag()
    MUND = property(lambda s: s.f.kh((.14, 0, -.10)))
    def welt(s, p, bein=None, kiefer=False):
        p = A3(p)
        if bein: return (s.M @ s.bk[bein] @ A3([*p, 1.]))[:3]
        if kiefer: p = (s.JM @ A3([*p, 1.]))[:3]
        if (s.hund or s.jung) and p[0] < s.f.XH + .05: p = (s.HM @ A3([*p, 1.]))[:3]
        return (s.M @ A3([*s._biege(p[None])[0], 1.]))[:3]
    def kopfp(s, x, y=0., z=0., **k): return s.welt(s.f.kh((x, y, z)), **k)
    def flecken(s, an):  # 2. Farbpaar: gestreift -> gestreift mit weißen Ohrflecken
        if an == getattr(s, 'fl', False): return
        s.fl = an; f, v = s.f, s.frv[0]
        if s.frv[1] is None: s.frv = (v, [farbe(a, f, v, 0) for a in ('tiger', 'streif', 'fleck')])
        for T in s.teile:
            if T['n'] not in ('haut', 'fell'): continue
            for k, q in zip(('fa', 'fb'), s.frv[1][an:an + 2]):
                d = T['o'].data.attributes[k].data; q = q if T['n'] == 'haut' else q[s.fiv[:len(d)]]; d.foreach_set('color', np.c_[q, np.ones(len(q))].astype('f4').ravel()); (s.__dict__.setdefault('_alle', {}).pop(k, None) if T['n'] == 'fell' else None)
            T['o'].data.update_tag()
    def weg(s):
        for T in s.teile: T['o'].hide_render = True
        for o, _ in s.auge: o.hide_render = True
