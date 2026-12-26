# Der Elefant zum Zusammenbauen: Knochen, einzelne Muskelstränge (folgen jeder Bewegung), Rüssel, Ohren mit Adern, Fußpolster, Haut
import sys; sys.path[:0] = ['../rex', '../hai']; import bpy, math, numpy as np
from math import sin, cos, pi; from mathutils import Matrix, Vector
from tiere import nd, mth, mixc, noise, rng_, attr; import form; from form import V, H, NACKEN, RUESSEL, KIEFER, OHR, AUGE, ZAHN, A3
def ry(a): c, s = cos(a), sin(a); return A3([[c, 0, -s, 0], [0, 1, 0, 0], [s, 0, c, 0], [0, 0, 0, 1.]])   # + = Kopf runter
def rz(a): c, s = cos(a), sin(a); return A3([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])
def rx(a): c, s = cos(a), sin(a); return A3([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.]])
def tr(p): m = np.eye(4); m[:3, 3] = p; return m
def um(p, M): return tr(p) @ M @ tr(-A3(p))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
mix = lambda a, b, k: a + (b - a) * k
def anw(M, p): return p @ M[:3, :3].T + M[:3, 3]
def crw(n, m):  # Catmull-Rom als Gewichte: m Punkte auf Kurve durch n Stützpunkte
    W = np.zeros((m, n))
    for i, u in enumerate(np.linspace(0, n - 1, m)):
        k = min(int(u), n - 2); t = u - k
        for j, w in ((-1, -.5 * t + t * t - .5 * t**3), (0, 1 - 2.5 * t * t + 1.5 * t**3), (1, .5 * t + 2 * t * t - 1.5 * t**3), (2, -.5 * t * t + .5 * t**3)):
            q = k + j
            if q < 0: W[i, 0] += 2 * w; W[i, 1] -= w
            elif q >= n: W[i, n - 1] += 2 * w; W[i, n - 2] -= w
            else: W[i, q] += w
    return W
def rohr(P, r, aus, K=10, flach=1.):  # Schlauch: r = Dicke nach außen, r * flach = Breite; aus = Richtung nach außen
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9; o = np.broadcast_to(A3(aus), P.shape); B = np.cross(T, o); B /= np.linalg.norm(B, axis=1)[:, None] + 1e-9; N = np.cross(B, T); a = np.linspace(0, 2 * pi, K, endpoint=False); r = np.broadcast_to(r, len(P))
    return (P[:, None] + (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None] * flach) * r[:, None, None]).reshape(-1, 3)
def flaechen(n, K, o=0): i = np.arange(n - 1)[:, None] * K + np.arange(K); j = np.arange(n - 1)[:, None] * K + (np.arange(K) + 1) % K; return (np.stack([i, j, j + K, i + K], -1) + o).reshape(-1, 4)
_n = [0]
def netz(name, v, f, m, att=None, glatt=True):
    _n[0] += 1; name = f'{name}{_n[0]}'; me = bpy.data.meshes.new(name); f = np.asarray(f); k = f.shape[1]; me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, np.float32).ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel().astype(np.int32)); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, k, dtype=np.int32)); me.polygons.foreach_set('loop_total', np.full(len(f), k, np.int32)); me.update(calc_edges=True)
    if glatt: me.shade_smooth()
    for a, w in (att or {}).items(): w = np.asarray(w, np.float32); q = me.attributes.new(a, 'FLOAT_VECTOR' if w.ndim == 2 else 'FLOAT', 'POINT'); q.data.foreach_set('vector' if w.ndim == 2 else 'value', w.ravel())
    o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); (me.materials.append(m) if m else None); return o
def setz(o, v): o.data.vertices.foreach_set('co', np.asarray(v, np.float32).ravel()); o.data.update()
def viele(L, K=10):  # mehrere Schläuche -> ein Netz; L = [(P, r, aus, flach)]
    v, f, u, o = [], [], [], 0
    for k, (P, r, aus, fl) in enumerate(L): n = len(P); v.append(rohr(A3(P), r, aus, K, fl)); f.append(flaechen(n, K, o)); a = np.repeat(np.linspace(0, 1, n), K); b = np.tile(np.arange(K) / K, n); u.append(np.stack([a, b, np.full(n * K, k * 1.37)], -1)); o += n * K
    return np.concatenate(v), np.concatenate(f), np.concatenate(u)
# ---------------------------------------------------------------- Materialien
def neu(name): m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); return m, t
def bump(t, h, st, d, normal=None): b = nd(t, 'ShaderNodeBump'); b.inputs['Strength'].default_value = st; b.inputs['Distance'].default_value = d; t.links.new(h, b.inputs['Height']); (t.links.new(normal, b.inputs['Normal']) if normal else None); return b.outputs[0]
def pbr(t, c, rough, n=None, coat=0., spec=.4):
    p = nd(t, 'ShaderNodeBsdfPrincipled'); (t.links.new(c, p.inputs['Base Color']) if not isinstance(c, tuple) else setattr(p.inputs['Base Color'], 'default_value', (*c, 1))); (t.links.new(rough, p.inputs['Roughness']) if not isinstance(rough, (int, float)) else setattr(p.inputs['Roughness'], 'default_value', rough)); p.inputs['Specular IOR Level'].default_value = spec; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .22
    if n: t.links.new(n, p.inputs['Normal'])
    return p
def vek(t, x, y, z=0.): c = nd(t, 'ShaderNodeCombineXYZ'); [(t.links.new(q, c.inputs[i]) if not isinstance(q, (int, float)) else setattr(c.inputs[i], 'default_value', q)) for i, q in enumerate((x, y, z))]; return c.outputs[0]
def m_muskel(W, name='muskel', enden=1.):  # Fasern längs, Sehnen hell an den Enden
    m, t = neu(name); s = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(attr(t, 'uvw').outputs['Vector'], s.inputs[0]); u, v, k = s.outputs; w = mth(t, 'MULTIPLY', v, 2 * pi)
    q = vek(t, mth(t, 'ADD', mth(t, 'MULTIPLY', u, 1.6), k), mth(t, 'MULTIPLY', mth(t, 'COSINE', w), 9.), mth(t, 'MULTIPLY', mth(t, 'SINE', w), 9.)); f1 = noise(t, q, 2.2, 3, .6); f2 = noise(t, q, 7.5, 2, .6); g = noise(t, q, .5, 2)
    c = mixc(t, rng_(t, f1, .34, .66), (.060, .0015, .002), (.33, .010, .008)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, f2, .56, .72), .50), c, (.62, .17, .11)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, g, .45, .7), .35), c, (.085, .002, .005))
    e = mth(t, 'MINIMUM', u, mth(t, 'SUBTRACT', 1., u)); e = mth(t, 'ADD', e, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', f1, .5), .30)); sn = mth(t, 'MULTIPLY', rng_(t, e, .15, .04), enden); c = mixc(t, sn, c, (.80, .66, .50))
    h = mth(t, 'ADD', f1, mth(t, 'MULTIPLY', f2, .5)); gl = nd(t, 'ShaderNodeValue'); gl.name = 'glut'; gl.outputs[0].default_value = 0; p = pbr(t, c, .40, bump(t, h, .9, .03), .18, .45); p.inputs['Emission Color'].default_value = (1, .16, .02, 1); t.links.new(mth(t, 'MULTIPLY', mth(t, 'ADD', .25, f1), gl.outputs[0]), p.inputs['Emission Strength']); W.finish(t, p.outputs[0]); return m
def m_knochen(W):
    m, t = neu('knochen'); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; a = noise(t, g, 3.5, 5, .65); b = noise(t, g, 28, 3, .6); c = mixc(t, rng_(t, a, .35, .68), (.80, .69, .51), (.56, .41, .25)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, b, .55, .75), .3), c, (.36, .24, .14))
    W.finish(t, pbr(t, c, .52, bump(t, mth(t, 'ADD', a, mth(t, 'MULTIPLY', b, .4)), .35, .02)).outputs[0]); return m
def m_glatt(W, name, col, rough, coat=0., em=0., b=0., sc=14.):
    m, t = neu(name); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; n = noise(t, g, sc, 3); c = mixc(t, rng_(t, n, .3, .7), col, tuple(q * .72 for q in col)); p = pbr(t, c, rough, bump(t, n, b, .02) if b else None, coat)
    if em: p.inputs['Emission Color'].default_value = (*col, 1); p.inputs['Emission Strength'].default_value = em
    W.finish(t, p.outputs[0]); m['p'] = p.name; return m
def m_zahn(W): m, t = neu('zahn'); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; n = noise(t, g, 5, 4, .6, (1, 6, 6)); W.finish(t, pbr(t, mixc(t, rng_(t, n, .35, .7), (.86, .78, .62), (.62, .48, .30)), .28, bump(t, n, .12, .01), .3).outputs[0]); return m
def m_haut(W, art='koerper'):  # faltige graubraune Haut; Regler 'auf' = wie weit sie gewachsen ist
    m, t = neu('haut_' + art); r = attr(t, 'ruhe').outputs['Vector']; s = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(r, s.inputs[0]); wa = noise(t, r, 2.2, 3, .6); vm = nd(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(r, vm.inputs[0]); sc = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); nt = nd(t, 'ShaderNodeTexNoise'); t.links.new(r, nt.inputs['Vector']); nt.inputs['Scale'].default_value = 5.; t.links.new(nt.outputs['Color'], sc.inputs[0]); sc.inputs['Scale'].default_value = .16; t.links.new(sc.outputs[0], vm.inputs[1])
    def riss(q, d): x = nd(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); mp = nd(t, 'ShaderNodeMapping'); t.links.new(vm.outputs[0], mp.inputs[0]); mp.inputs['Scale'].default_value = d; t.links.new(mp.outputs[0], x.inputs['Vector']); x.inputs['Scale'].default_value = q; return x.outputs['Distance']
    k_ = art == 'koerper'; a = rng_(t, riss(15., (.75, 1., 1.7) if k_ else (1, 1, 1)), .0, .16); b = rng_(t, riss(48., (1, 1, 1)), .0, .22); f = noise(t, vm.outputs[0], 6., 5, .66, (.5, 1., 2.8) if k_ else None); fg = noise(t, vm.outputs[0], 20., 3, .6, (.6, 1., 2.4) if k_ else None)
    h = mth(t, 'ADD', mth(t, 'ADD', mth(t, 'MULTIPLY', a, .30), mth(t, 'MULTIPLY', fg, .5)), mth(t, 'ADD', mth(t, 'MULTIPLY', b, .16), mth(t, 'MULTIPLY', f, 1.1))); c = mixc(t, rng_(t, wa, .3, .7), (.120, .110, .104), (.185, .165, .148)); c = mixc(t, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', 1., a), .42), c, (.070, .056, .048)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, f, .52, .34), .45), c, (.085, .068, .058)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, s.outputs[2], .9, .0), .5), c, (.36, .22, .12))
    p = pbr(t, c, .82, bump(t, h, .75, .035), 0, .25); val = nd(t, 'ShaderNodeValue'); val.name = 'auf'; val.outputs[0].default_value = 1.   # Wachsen: Kante läuft vom Kopf zum Schwanz
    x = mth(t, 'ADD', mth(t, 'DIVIDE', mth(t, 'ADD', s.outputs[0], 3.0), 4.9), mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', noise(t, r, 5., 3), .5), .28)); k = mth(t, 'SUBTRACT', mth(t, 'MULTIPLY', val.outputs[0], 1.3), x); al = mth(t, 'GREATER_THAN', k, 0.); t.links.new(mth(t, 'MULTIPLY', rng_(t, k, .05, .0), 5.), p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value = (1, .62, .22, 1)
    ts = nd(t, 'ShaderNodeBsdfTransparent'); mx = nd(t, 'ShaderNodeMixShader'); t.links.new(al, mx.inputs[0]); t.links.new(ts.outputs[0], mx.inputs[1]); t.links.new(W.dunst(t, p.outputs[0]), mx.inputs[2]); t.links.new(mx.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); return m
def m_ohr(W):  # rohe Ohrmembran, etwas durchscheinend
    m, t = neu('ohr'); r = attr(t, 'ruhe').outputs['Vector']; n = noise(t, r, 5, 4, .6); c = mixc(t, rng_(t, n, .3, .7), (.62, .30, .24), (.46, .17, .14)); p = pbr(t, c, .55, bump(t, noise(t, r, 16, 3), .3, .02)); q = nd(t, 'ShaderNodeBsdfTranslucent'); q.inputs[0].default_value = (.85, .30, .18, 1); mx = nd(t, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .35; t.links.new(p.outputs[0], mx.inputs[1]); t.links.new(q.outputs[0], mx.inputs[2]); W.finish(t, mx.outputs[0]); return m
def m_ader(W):  # Adern: Blut fließt; Regler 'kuehl' 0 = heiß, 1 = kühl, 'zeit'
    m, t = neu('ader'); s = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(attr(t, 'uvw').outputs['Vector'], s.inputs[0]); z = nd(t, 'ShaderNodeValue'); z.name = 'zeit'; k = nd(t, 'ShaderNodeValue'); k.name = 'kuehl'; k.outputs[0].default_value = 0
    w = mth(t, 'POWER', mth(t, 'ADD', .5, mth(t, 'MULTIPLY', mth(t, 'SINE', mth(t, 'SUBTRACT', mth(t, 'MULTIPLY', s.outputs[0], 14.), mth(t, 'MULTIPLY', z.outputs[0], 9.))), .5)), 3.); kk = rng_(t, mth(t, 'SUBTRACT', mth(t, 'MULTIPLY', k.outputs[0], 1.6), mth(t, 'MULTIPLY', s.outputs[0], .6)), .3, .8); c = mixc(t, kk, (.62, .03, .02), (.04, .28, .75)); p = pbr(t, c, .35, None, .3); t.links.new(c, p.inputs['Emission Color']); t.links.new(mth(t, 'ADD', .15, mth(t, 'MULTIPLY', w, 1.6)), p.inputs['Emission Strength']); W.finish(t, p.outputs[0]); return m
def m_auge(W):
    m, t = neu('auge'); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; s = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g, s.inputs[0]); d = s.outputs[1]; c = mixc(t, rng_(t, d, .62, .66), (.030, .016, .010), (.20, .070, .012)); c = mixc(t, rng_(t, d, .83, .86), c, (.004, .003, .003)); W.finish(t, pbr(t, c, .08, None, 1., .6).outputs[0]); return m
# ---------------------------------------------------------------- Bauplan
def sp(a, b): return [a, b]
RIP = np.linspace(-.92, .86, 17); RX = [-1.72, -1.2, -.8, -.3, .2, .7, 1.1, 1.4]; RO = [2.70, 2.78, 2.86, 2.97, 3.00, 2.90, 2.72, 2.48]
def rueck(x): return float(np.interp(x, RX, RO))
def knochenrohr(a, b, r, kn=1.55, n=18, s=.0):  # Röhrenknochen mit dicken Enden
    u = np.linspace(0, 1, n); P = A3(a) + (A3(b) - A3(a)) * u[:, None]; P[:, 0] += s * np.sin(u * pi); q = r * (1 + (kn - 1) * (np.exp(-((u - .06) / .10)**2) + np.exp(-((u - .94) / .10)**2))); q *= np.sqrt(np.clip(np.minimum(u, 1 - u) * 14 + .02, 0, 1)); return P, q, (0, 1, 0), 1.
def starr():  # starre Knochen je Gelenk (rechte Seite, wird gespiegelt)
    R, D = [], {}
    for i, x in enumerate(np.linspace(-1.60, 1.42, 27)):  # Wirbel: Körper + Dornfortsatz
        z = rueck(x) - .22; h = .15 + .10 * math.exp(-((x + .75) / .45)**2); R += [([(x - .050, 0, z), (x - .035, 0, z), (x + .035, 0, z), (x + .050, 0, z)], [.02, .075, .075, .02], (0, 0, 1), 1.2), ([(x, 0, z), (x + .03, 0, z + h * .5), (x + .06, 0, z + h)], [.045, .032, .026], (1, 0, 0), .55)]
        R += [([(x, 0, z), (x + .01, sd * .10, z + .03), (x + .02, sd * .17, z + .03)], [.035, .026, .015], (0, 0, 1), 1.3) for sd in (-1, 1)]
    for i, x in enumerate(RIP):
        z = rueck(x) - .22; w = .60 * math.sin(pi * (.30 + .52 * (i / 16))) + .02; zb = mix(1.62, 1.95, max(0, i / 16 - .45) / .55); b = .20 + .16 * i / 16; W_ = crw(6, 20); q = A3([(x, .06, z + .02), (x + .02, .30, z - .02), (x + .05, w * .90, z - .30), (x + .5 * b, w, mix(z, zb, .55)), (x + .8 * b, w * .86, mix(z, zb, .85)), (x + b, w * .55, zb)])
        for sd in (-1, 1): R.append((W_ @ (q * (1, sd, 1)), .030 * np.sqrt(np.clip(np.minimum(np.linspace(0, 1, 20), np.linspace(1, 0, 20)) * 12 + .1, 0, 1)), (0, sd, .2), 1.55))
    R.append(([(-1.05, 0, 1.66), (-.7, 0, 1.54), (-.2, 0, 1.52), (.05, 0, 1.58)], [.05, .07, .06, .02], (0, 0, 1), 1.8)); D['R'] = R
    Z = lambda P_, i: P_[i]
    D['Vo'] = [knochenrohr(V[0], V[1], .085, 1.6, s=-.03)]; D['Vu'] = [knochenrohr(V[1] + (.02, .0, .06), V[2], .062, 1.5), knochenrohr(V[1] + (.09, -.03, .12), V[2] + (.07, -.04, 0), .040, 1.4)]; D['Ho'] = [knochenrohr(H[0], H[1], .088, 1.55, s=-.03), ([H[1] + (-.12, 0, .09), H[1] + (-.135, 0, 0), H[1] + (-.12, 0, -.08)], [.02, .055, .02], (1, 0, 0), 1.3)]; D['Hu'] = [knochenrohr(H[1], H[2], .066, 1.6), knochenrohr(H[1] + (.07, .05, -.05), H[2] + (.05, .05, .04), .028, 1.4)]
    for n, P_ in (('Vf', V), ('Hf', H)):  # Fuß: Wurzel + fünf Zehen, steht auf den Spitzen
        a, b = P_[2], P_[3]; L = [([a + (0, 0, .06), a, a + (-.01, 0, -.10), a + (-.01, 0, -.13)], [.03, .105, .100, .03], (1, 0, 0), 1.1)]
        for w in np.linspace(-1.15, 1.15, 5): d = A3(-cos(w), sin(w), 0); L += [knochenrohr(a + d * .06 + (0, 0, -.10), a * (1, 1, 0) + d * .125 + (0, 0, .21), .030, 1.35, 10), knochenrohr(a * (1, 1, 0) + d * .125 + (0, 0, .21), a * (1, 1, 0) + d * .175 + (0, 0, .075), .029, 1.3, 8), ([a * (1, 1, 0) + d * .175 + (0, 0, .085), a * (1, 1, 0) + d * .205 + (0, 0, .045), a * (1, 1, 0) + d * .215 + (0, 0, .018)], [.026, .034, .015], (0, 0, 1), 1.4)]
        if n == 'Hf': L.append(knochenrohr(a + (0, 0, -.02), a + (.14, 0, -.12), .045, 1.3, 8))
        D[n] = L
    return D
def muskeln():  # [(Stützpunkte [(Gelenk, Punkt)], Dicke, Breite/Dicke, außen)], rechte Seite
    M = []; m = lambda r, fl, aus, *p: M.append((p, r, fl, aus)); O = (0, 1, .15); z = rueck
    for k in range(6): h = k / 5; m(.085 - .02 * h, 1.35, (0, 1, .8 - h), ('K', (-1.72, .16 + .20 * math.sin(h * 2.4), 3.10 - .78 * h)), ('R', (-1.38, .26 + .20 * math.sin(h * 2.6), 2.96 - .72 * h)), ('R', (-.98 + .05 * h, .22 + .30 * math.sin(h * 2.2 + .3), 2.93 - .72 * h)))   # Nacken und Hals
    m(.10, 1.1, (0, .5, -1), ('K', (-1.80, .14, 2.26)), ('R', (-1.40, .20, 2.02)), ('R', (-1.02, .13, 1.72)))
    m(.075, 1.6, (0, .4, 1), ('R', (-1.05, .11, z(-1.05) - .01)), ('R', (-.3, .13, z(-.3) - .02)), ('R', (.4, .13, z(.4) - .03)), ('R', (1.0, .12, z(1.0) - .06))); m(.065, 1.5, (0, .8, 1), ('R', (-.80, .24, 2.78)), ('R', (-.1, .28, 2.86)), ('R', (.5, .27, 2.78)), ('R', (.98, .24, 2.58)))   # Rückenstrecker
    for k, (x, zz) in enumerate(((-.98, 2.90), (-.72, 2.95), (-.40, 2.92))): m(.062, 1.9, (0, .8, .7), ('R', (x + .14, .10, zz)), ('R', (x + .02, .34, zz - .14)), ('B', (-.86 + .12 * k, .515, 2.60 - .03 * k)))   # Trapez
    m(.075, 1.35, O, ('B', (-.86, .50, 2.86)), ('B', (-1.00, .575, 2.42)), ('Vo', (-1.17, .60, 1.96))); m(.085, 1.35, O, ('B', (-.60, .50, 2.76)), ('B', (-.78, .60, 2.36)), ('Vo', (-1.05, .64, 1.86))); m(.10, 1.3, O, ('B', (-.52, .52, 2.56)), ('Vo', (-.80, .66, 2.08)), ('Vo', (-1.03, .64, 1.68)))   # Schulter
    m(.115, 1.25, O, ('B', (-.62, .53, 2.36)), ('Vo', (-.68, .62, 1.80)), ('Vu', (-.79, .57, 1.34))); m(.11, 1.2, (.6, .8, 0), ('B', (-.50, .47, 2.62)), ('R', (-.50, .52, 2.00)), ('Vu', (-.76, .53, 1.36))); m(.095, 1.2, O, ('Vo', (-1.02, .66, 1.86)), ('Vo', (-.88, .67, 1.62)), ('Vu', (-.82, .60, 1.32)))   # Trizeps
    m(.095, 1.2, (-1, .5, 0), ('B', (-1.16, .52, 2.06)), ('Vo', (-1.20, .58, 1.70)), ('Vu', (-.99, .56, 1.24))); m(.12, 1.5, (-1, .4, -.2), ('R', (-1.26, .06, 1.86)), ('R', (-1.26, .28, 1.78)), ('Vo', (-1.12, .55, 1.62))); m(.10, 1.5, (-.5, .3, -1), ('R', (-.95, .06, 1.58)), ('R', (-1.02, .28, 1.58)), ('Vo', (-1.00, .52, 1.48)))   # Bizeps, Brust
    for k in range(5): h = k / 4; m(.052, 2.1, (0, 1, .5 - h), ('R', (.10 + .20 * h, .44 + .17 * math.sin(2 * h + .3), 2.80 - .62 * h)), ('R', (-.28, .62, 2.50 - .42 * h)), ('Vo', (-.86, .60, 1.92 - .10 * h)))   # breiter Rückenmuskel
    for k in range(6): x = -.62 + .19 * k; m(.040, 1.7, (0, 1, -.2), ('R', (x + .16, .60, 2.06 - .03 * k)), ('R', (x + .02, .61, 1.88)), ('R', (x - .12, .50, 1.68 + .012 * k)))   # Sägemuskel
    for k in range(5): h = k / 4; m(.056, 1.9, (0, .7 - .5 * h, -.6), ('R', (-.36 + .10 * k, .50 - .10 * k, 1.66 - .025 * k)), ('R', (.32, .60 - .12 * k, 1.56 - .03 * k)), ('R', (.86, .46 - .09 * k, 1.78 + .02 * k)), ('R', (1.02, .34 - .06 * k, 1.98)))   # Bauch
    for k, (x, zz, y) in enumerate(((.74, 2.66, .34), (.92, 2.70, .30), (1.10, 2.62, .28), (1.26, 2.44, .24))): m(.098, 1.35, (0, 1, .5), ('R', (x, y, zz)), ('R', (mix(x, 1.02, .5), .56, 2.32 - .02 * k)), ('Ho', (.98 + .07 * k, .50, 1.84 - .07 * k)))   # Gesäß
    for y, r in ((.58, .125), (.40, .11)): m(r, 1.15, (-1, .6, 0), ('R', (.78, y - .10, 2.34)), ('Ho', (.78, y + .03, 1.74)), ('Hu', (.82, y - .04, 1.12)))
    m(.125, 1.25, O, ('Ho', (1.04, .50, 1.98)), ('Ho', (.94, .635, 1.62)), ('Hu', (.88, .58, 1.12)))   # Oberschenkel vorn, außen
    for k, y in enumerate((.60, .48, .36)): m(.115 - .01 * k, 1.2, (1, .5 - .3 * k, 0), ('R', (1.36, .24 - .05 * k, 2.12)), ('Ho', (1.24, y, 1.66)), ('Hu', (1.05, .50 + (y - .48) * .7, 1.00)))   # hinten
    for y, d in ((.565, 0), (.44, .01)): m(.072, 1.2, (1, (y - .5) * 6, 0), ('Ho', (1.02, y, 1.26)), ('Hu', (1.165, y, .86)), ('Hf', (1.27, .50, .37)))   # Wade
    m(.055, 1.3, (-1, .4, 0), ('Hu', (.86, .53, 1.06)), ('Hu', (.94, .55, .80)), ('Hf', (1.06, .51, .40)))
    for y, x, a in ((.62, -1.02, -1), (.50, -1.03, -1), (.58, -.80, 1), (.48, -.80, 1)): m(.066, 1.2, (a, (y - .54) * 7, 0), ('Vo', (x + (.12 if a < 0 else -.02), y, 1.44)), ('Vu', (x + (-.02 if a < 0 else .01), y, 1.02)), ('Vf', (-1.0 + .085 * a, .54 + (y - .54) * .7, .47)))   # Unterarm
    m(.095, 1.4, (0, 1, 0), ('K', (-1.98, .34, 2.86)), ('K', (-2.06, .40, 2.62)), ('J', (-2.00, .33, 2.30))); m(.085, 1.4, (0, 1, 0), ('K', (-2.22, .36, 2.40)), ('J', (-2.10, .37, 2.22)), ('J', (-1.98, .32, 2.02)))   # Kaumuskeln
    m(.05, 1.8, (-.4, 1, .3), ('K', (-2.30, .20, 2.92)), ('K', (-2.44, .20, 2.72)), ('K', (-2.60, .15, 2.42)))
    m(.050, 1.6, (-.5, 1, 0), ('K', (-2.44, .285, 2.34)), ('K', (-2.52, .30, 2.18)), ('K', (-2.60, .27, 2.02))); m(.045, 1.7, (-.7, .6, .3), ('K', (-2.52, .09, 2.80)), ('K', (-2.62, .11, 2.60)), ('K', (-2.68, .10, 2.36))); m(.055, 1.6, (0, 1, .3), ('K', (-1.72, .36, 2.98)), ('K', (-1.90, .39, 2.96)), ('K', (-2.10, .30, 2.98)))
    return M
OHRUM = form.curve([(-.10, .34), (.26, .50), (.72, .44), (1.10, .10), (1.18, -.38), (1.00, -.80), (.66, -1.16), (.38, -1.24), (.14, -.86), (-.06, -.40), (-.12, .0)], 10)
def ohrgitter(ns=16, nt=48):  # Ohr als Fächer: s = vom Ansatz nach außen, t = Rand entlang
    a = np.arctan2(OHRUM[:, 1] + .02, OHRUM[:, 0] - .02); o = np.argsort(a); T = np.linspace(-2.2, 2.2, nt); r = np.interp(T, a[o], np.hypot(OHRUM[:, 0] - .02, OHRUM[:, 1] + .02)[o]); s = np.linspace(0, 1, ns); base = np.stack([np.zeros(nt), np.interp(T, [-2.2, 2.2], [-.30, .28])], -1); rand = np.stack([.02 + r * np.cos(T), -.02 + r * np.sin(T)], -1); return base[None] + (rand - base)[None] * s[:, None, None], s, T
class Elefant:
    def __init__(s, W, haut=True, gross=1.):
        s.sc = gross; s.W = W; s.vor = set(bpy.data.objects); s.mk, s.mm = m_knochen(W), m_muskel(W); D = starr(); s.fest = []; ld = lambda n: (lambda q: (q['v'], q['f']))(np.load(f'build/{n}.npz'))
        for n, b in (('schaedel', 'K'), ('kiefer', 'J'), ('becken', 'R')): s.fest.append((netz(n, *ld(n), s.mk), b, 'knochen'))
        v, f = ld('blatt')
        for sd, q in ((1, 'r'), (-1, 'l')): s.fest.append((netz('blatt', v * (1, sd, 1), f if sd > 0 else f[:, ::-1], s.mk), 'B' + q, 'knochen'))
        for n, L in D.items():
            for sd, q in ((1, 'r'), (-1, 'l')) if n != 'R' else ((1, ''),): v, f, u = viele([(A3(P) * (1, sd, 1), A3(r), A3(a) * (1, sd, 1), fl) for P, r, a, fl in L]); s.fest.append((netz('kn' + n, v, f, s.mk), n + q, 'knochen'))
        z = m_zahn(W)
        for sd in (1, -1): u = np.linspace(0, 1, 26); P = crw(5, 26) @ (A3([(-2.40, .185, 2.40), (-2.60, .235, 2.02), (-2.86, .315, 1.76), (-3.18, .36, 1.70), (-3.46, .33, 1.84)]) * (1, sd, 1)); v, f, uu = viele([(P, np.interp(u, [0, .3, .8, .97, 1], [.082, .080, .052, .020, .002]), (0, sd, 0), 1.)], 16); s.fest.append((netz('zahn', v, f, z), 'K', 'zahn'))
        n, m_ = 24, 16; th, ph = np.meshgrid(np.linspace(0, pi, m_), np.linspace(0, 2 * pi, n, endpoint=False), indexing='ij'); kv = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3); ma = m_auge(W); s.auge = [(netz('auge', kv, flaechen(m_, n), ma), sd) for sd in (1, -1)]; s.lid = [(netz('lid', kv, flaechen(m_, n), None), sd) for sd in (1, -1)]
        nm = m_glatt(W, 'nagel', (.55, .40, .26), .5, .1); fm = s.mpol = m_glatt(W, 'polster', (.86, .56, .30), .38, .5, 0, .3, 9.); s.pol = []
        for n, P_ in (('Vf', V), ('Hf', H)):
            for sd, q in ((1, 'r'), (-1, 'l')):
                c = P_[2] * (1, sd, 0); v = kv[:, [0, 2, 1]] * (.225, .205, .105) + (0, 0, .10); v[:, 2] = np.maximum(v[:, 2], .0); s.pol.append((netz('polster', v, flaechen(m_, n_ := n and 24), fm), n + q, c + (-.02, 0, 0)))
                L = [(A3([(-cos(a) * r_, sin(a) * r_ * .92, zz) for r_, zz in ((.222, .115), (.240, .070), (.236, .020))]) + c + (-.03, 0, 0), [.012, .026, .020], (-cos(a), sin(a), 0), 1.9) for a in (-.85, -.3, .3, .85)]; v, f, u = viele(L, 10); s.fest.append((netz('nagel', v, f, nm), n + q, 'haut'))
        # Muskeln: ein Netz, jede Bewegung neu berechnet
        s.M = []; B_ = lambda b, q: b if b in 'RKJ' else b + q
        for p, r, fl, aus in muskeln():
            for sd, q in ((1, 'r'), (-1, 'l')): s.M.append(([B_(b, q) for b, _ in p], A3([x for _, x in p]) * (1, sd, 1), r, fl, A3(aus) * (1, sd, 1), crw(len(p), 16)))
        u = np.linspace(0, 1, 16); s.prof = .16 + .84 * np.sin(pi * u)**.75; s.prof[[0, -1]] = .03; s.L0 = [np.linalg.norm(np.diff(w @ p, axis=0), axis=1).sum() for _, p, _, _, _, w in s.M]; v, f, uu = viele([(w @ p, r * s.prof, a, fl) for _, p, r, fl, a, w in s.M], 12); s.mus = netz('muskeln', v, f, s.mm, dict(uvw=uu))
        # Rüssel: Kern + Längsstränge + Haut
        s.mr = m_muskel(W, 'ruesselmuskel', .8); s.NR = 44; s.RU = np.linspace(0, 1, s.NR); s.rr = np.interp(s.RU, [0, .12, .35, .7, .95, 1], [.175, .165, .130, .092, .072, .055]); s.ST = 14; P = np.stack([np.zeros(s.NR), np.zeros(s.NR), -s.RU * 2.1], -1); L = [(P + .1 * k, s.rr * .3, (1, 0, 0), 1.) for k in range(s.ST)] + [(P, s.rr, (1, 0, 0), 1.)]; v, f, uu = viele(L, 12); s.rus = netz('ruessel', v, f, s.mr, dict(uvw=uu)); s.mnase = m_glatt(W, 'nase', (.72, .30, .26), .4, .3, 0, .2, 20.); v, f, uu = viele([(P[:4], .05, (1, 0, 0), 1.)], 16); s.spitze = netz('spitze', v, f, s.mnase)
        # Ohren
        G, S_, T_ = ohrgitter(); s.G, s.S, s.T = G, S_, T_; ns, nt = len(S_), len(T_); i = np.arange(ns - 1)[:, None] * nt + np.arange(nt - 1); f1 = np.stack([i, i + 1, i + nt + 1, i + nt], -1).reshape(-1, 4); n0 = ns * nt; rand = np.concatenate([np.arange(nt - 1) + (ns - 1) * nt]); fr = np.stack([rand, rand + 1, rand + 1 + n0, rand + n0], -1); s.of = np.concatenate([f1, f1[:, ::-1] + n0, fr]); ru = np.concatenate([np.c_[G.reshape(-1, 2), np.zeros(n0)]] * 2); mo = m_ohr(W); s.ohr = [netz('ohr', ru, s.of, mo, dict(ruhe=ru)) for _ in 'rl']; s.mad = m_ader(W); s.AD = s._adern(); v, f, uu = viele([(np.c_[P, P[:, :1] * 0], .01, (0, 0, 1), 1.) for P, _ in s.AD], 6); s.ader = [netz('ader', v, f, s.mad, dict(uvw=uu)) for _ in 'rl']
        # Schwanz
        v, f, uu = viele([(np.stack([np.zeros(16), np.zeros(16), -np.linspace(0, 1.3, 16)], -1), .03, (1, 0, 0), 1.)] * 2, 10); s.sch = netz('schwanz', v, f, s.mm, dict(uvw=uu)); r0 = np.random.default_rng(2); s.qr = r0.normal(size=(70, 3)); v, f, uu = viele([(np.stack([np.zeros(5), np.zeros(5), -np.linspace(0, .35, 5)], -1), .004, (1, 0, 0), 1.)] * 70, 4); s.quaste = netz('quaste', v, f, m_glatt(W, 'haar', (.03, .02, .015), .5))
        s.hat = haut; s.teil = dict(ruessel=1., ohr=1., polster=1., haut=0., muskel=1., glut=0., kuehl=0.)
        if haut: s._haut()
        s.wz = bpy.data.objects.new('wurzel', None); bpy.context.collection.objects.link(s.wz); s.wz.scale = (gross,) * 3; s.alle = [o for o in bpy.data.objects if o not in s.vor and o is not s.wz]; [setattr(o, 'parent', s.wz) for o in s.alle]; del s.vor; s.pose((0, 0))
    def weg(s): [setattr(o, 'hide_render', True) for o in s.alle]
    def welt(s, p, b='R'): return anw(s.B[b], A3(p)) * s.sc
    def _adern(s):  # verzweigtes Netz vom Ansatz zum Rand, als (s, t)-Wege auf dem Ohr
        r = np.random.default_rng(5); out = []
        def ast(p, w, L, d, r0):
            n = 14; P = [A3(p)]
            for _ in range(n): w += r.normal(0, .045); P.append(P[-1] + (L / n * cos(w), L / n * sin(w)))
            P = A3(P); out.append((P, r0 * np.linspace(1, .45, len(P))))
            if d:
                for k in (4, 7, 10, 13): ast(P[k], w + (.55 + .3 * r.random()) * (1 if k % 2 else -1), L * (.46 - .012 * k), d - 1, r0 * .55)
        for w, L in ((.65, .62), (.12, .92), (-.38, 1.02), (-.85, 1.05), (-1.32, .82)): ast((.03, .10 * w), w, L, 2, .017)
        a = np.arctan2(OHRUM[:, 1] + .02, OHRUM[:, 0] - .02); o = np.argsort(a); R_ = np.hypot(OHRUM[:, 0] - .02, OHRUM[:, 1] + .02)[o]; res = []
        for P, q in out: rad = np.hypot(P[:, 0] - .02, P[:, 1] + .02); mx = np.interp(np.arctan2(P[:, 1] + .02, P[:, 0] - .02), a[o], R_) * .95; k = np.minimum(1, mx / np.maximum(rad, 1e-6)); res.append(((P - (.02, -.02)) * k[:, None] + (.02, -.02), q))
        return res
    def _haut(s):
        q = np.load('build/haut.npz'); v, f = q['v'].astype(float), q['f']; s.hv = np.c_[v, np.ones(len(v))]; n = len(v); s.bn = ['R', 'K'] + [a + b + c for a in 'VH' for b in 'ouf' for c in 'rl']; w = np.zeros((n, len(s.bn))); k = ss(-1.30, -1.72, v[:, 0] + .25 * (v[:, 2] - 2.6)); w[:, 1] = k; w[:, 0] = 1 - k
        for a, P_ in (('V', V), ('H', H)):
            for c, sd in (('r', 1), ('l', -1)):
                y = v[:, 1] * sd; z = v[:, 2]; mx = ss(.0, .22, y) * (ss(.55, .30, np.abs(v[:, 0] - np.interp(z, P_[::-1, 2], P_[::-1, 0]))) if True else 1); g = mx * ss(P_[0, 2] + .25, P_[0, 2] - .50, z); g = np.where(z < 1.15, (y > 0) * (np.abs(v[:, 0] - P_[2, 0]) < .8), g); u1 = ss(P_[1, 2] + .20, P_[1, 2] - .20, z); u2 = ss(P_[2, 2] + .10, P_[2, 2] - .10, z)
                for b, kk in (('o', 1 - u1), ('u', u1 * (1 - u2)), ('f', u1 * u2)): w[:, s.bn.index(a + b + c)] += g * kk
                w[:, 0] *= 1 - g; w[:, 1] *= 1 - g
        s.hw = w / w.sum(1)[:, None]; s.mh = m_haut(s.W); s.haut = netz('haut', v, f, s.mh, dict(ruhe=v)); s.mh2 = m_haut(s.W, 'glied'); P = np.stack([np.zeros(90), np.zeros(90), -np.linspace(0, 2.1, 90)], -1); v, f, uu = viele([(P, .15, (1, 0, 0), 1.)], 28); s.nh = 90; ru = np.stack([-2.6 + 0 * uu[:, 0], .8 * np.sin(uu[:, 1] * 2 * pi) * .2, 2.3 - 2.1 * uu[:, 0]], -1); s.rhaut = netz('rhaut', v, f, s.mh2, dict(ruhe=ru)); s.ohaut = []
        for o in s.ohr: c = bpy.data.objects.new('ohrhaut', o.data.copy()); bpy.context.collection.objects.link(c); c.data.materials.clear(); c.data.materials.append(s.mh2); q = c.data.attributes['ruhe']; r = np.concatenate([np.c_[-1.9 + s.G[..., 0].ravel() * .6, .3 + 0 * s.G[..., 0].ravel(), 2.7 + s.G[..., 1].ravel()]] * 2).astype(np.float32); q.data.foreach_set('vector', r.ravel()); s.ohaut.append(c)
        for o, _ in s.lid: o.data.materials.append(s.mh)
    # ------------------------------------------------------------ Haltung
    def pose(s, loc, yaw=0., weg=0., geh=0., t=0., hals=(0, 0), pitch=0., tief=0., jaw=0., rus=None, rend=None, wind=0., ohr=(.35, .35), schwanz=0., fuss=None, atem=1., zug=0.):
        k_ = s.sc; h = lambda a, b: s.W.h(a * k_, b * k_) / k_; loc = A3(loc) / k_; weg = weg / k_; x, y = loc[:2]; z = loc[2] if len(loc) > 2 else h(x, y); w = weg / 2.1 * 2 * pi; wipp = .035 * geh * sin(2 * w); R = tr((x, y, z - tief + wipp + .008 * atem * sin(t * 1.9))) @ rz(yaw) @ um((0, 0, 2.2), ry(pitch) @ rx(.022 * geh * sin(w))); s.R = R; B = dict(R=R); s.B = B
        B['K'] = R @ um(NACKEN, rz(hals[1]) @ ry(hals[0] + .035 * geh * sin(2 * w + .8) + .012 * atem * sin(t * 1.3))); B['J'] = B['K'] @ um(KIEFER, ry(jaw)); G = s.Gb = tr((x, y, h(x, y))) @ rz(yaw); Ri = np.linalg.inv(R); s.fp = {}
        for a, P0, ph in (('V', V, .25), ('H', H, .0)):
            for c, sd in (('r', 1), ('l', -1)):
                Pr = P0 * (1, sd, 1); q = (w / (2 * pi) + ph + (.5 if sd < 0 else 0)) % 1; d = .68; hub = 1.05 * d
                if q < d: fx, fz, nk = mix(-.5, .5, q / d) * hub, 0., .22 * ss(.80, 1, q / d)
                else: u = (q - d) / (1 - d); fx, fz, nk = mix(.5, -.5, u * u * (3 - 2 * u)) * hub, .16 * sin(pi * u), .22 + .35 * sin(pi * min(1, u * 1.3)) - .22 * u
                fx, fz, nk = fx * geh, fz * geh, nk * geh; k = (fuss or {}).get(a + c, (0, 0, 0)); fx += k[0]; fz += k[1]; nk += k[2]; F = anw(G, Pr[3] + (fx, 0, 0)); F[2] = h(F[0], F[1]) + fz; F = anw(Ri, F); s.fp[a + c] = F
                f = Pr[2] - Pr[3]; ca, sa = cos(-nk), sin(-nk); K_ = F + (f[0] * ca - f[2] * sa, 0, f[0] * sa + f[2] * ca); l1, l2 = np.hypot(*(Pr[1] - Pr[0])[[0, 2]]), np.hypot(*(Pr[2] - Pr[1])[[0, 2]]); S0 = Pr[0].copy(); dv = (K_ - S0)[[0, 2]]; D = np.hypot(*dv); D2 = min(D, .9995 * (l1 + l2))
                if D > D2: K_[[0, 2]] = S0[[0, 2]] + dv / D * D2; dv = (K_ - S0)[[0, 2]]
                al = math.acos(np.clip((l1 * l1 + D2 * D2 - l2 * l2) / (2 * l1 * D2), -1, 1)) * (1 if a == 'V' else -1); g = math.atan2(dv[1], dv[0]) + al; E = S0 + (l1 * cos(g), Pr[1, 1] - Pr[0, 1], l1 * sin(g))
                def seg(p, q_, P, Q): v0, v1 = q_ - p, Q - P; return tr(P) @ ry(math.atan2(v1[2], v1[0]) - math.atan2(v0[2], v0[0])) @ tr(-p)
                B[a + 'o' + c] = R @ seg(Pr[0], Pr[1], S0, E); B[a + 'u' + c] = R @ seg(Pr[1], Pr[2], E, K_); B[a + 'f' + c] = R @ tr(K_) @ ry(-nk) @ tr(-Pr[2])
                if a == 'V': dg = math.atan2(-(E - S0)[0], -(E - S0)[2]) - math.atan2(-(Pr[1] - Pr[0])[0], -(Pr[1] - Pr[0])[2]); B['B' + c] = R @ um((-.70, 0, 2.65), ry(dg * .22))
        tl = s.teil; I = lambda M: Matrix(M.tolist())
        for o, b, art in s.fest: o.matrix_local = I(B[b]); o.hide_render = (art == 'haut' and tl['haut'] <= .5) or (art == 'knochen' and tl['haut'] >= .999)
        rs = .082 if s.teil['haut'] < .5 else .062
        for (o, sd), (l, _) in zip(s.auge, s.lid): M = B['K'] @ tr(AUGE * (1, sd, 1) + (-.012, .0, 0)) @ rz(-.38 * sd) @ (np.diag([1, sd, 1, 1.])) @ np.diag([rs * 1.15, rs, rs, 1]); o.matrix_local = I(M); l.matrix_local = I(B['K'] @ tr(AUGE * (1, sd, 1) + (0, -.012 * sd, .012)) @ np.diag([.078, .058, .070, 1])); l.hide_render = tl['haut'] < .5
        for o, b, c in s.pol: k = tl['polster']; o.hide_render = k < .02 or tl['haut'] > .97; o.matrix_local = I(B[b] @ tr(c) @ np.diag([max(k, .02)] * 2 + [max(k, .02), 1]))
        v = []; Rr = R[:3, :3]
        for (bs, p, r, fl, aus, w_), l0 in zip(s.M, s.L0): q = np.stack([B[b][:3, :3] @ p[i] + B[b][:3, 3] for i, b in enumerate(bs)]); P = w_ @ q; mu = ss(.0, .45, tl['muskel'] * 1.45 - (P[7, 0] - x + 3) * .02 - (hash((r, fl)) % 97) / 97.); l = np.linalg.norm(np.diff(P, axis=0), axis=1).sum(); v.append(rohr(P, mu * r * s.prof * min(1.35, math.sqrt(l0 / l)), Rr @ aus, 12, fl))
        setz(s.mus, np.concatenate(v)); s.mus.hide_render = tl['haut'] >= .999 or tl['muskel'] <= .01; [setattr(m.node_tree.nodes['glut'].outputs[0], 'default_value', tl['glut']) for m in (s.mm, s.mr)]; s.mad.node_tree.nodes['kuehl'].outputs[0].default_value = tl['kuehl']; s._ruessel(rus, rend, wind, t); s._ohren(ohr, t); s._schwanz(schwanz, t, geh, w)
        if s.hat:
            k = tl['haut']; aus = k < .005; s.haut.hide_render = s.rhaut.hide_render = aus; [setattr(o, 'hide_render', aus or tl['ohr'] < .02) for o in s.ohaut]; s.mh.node_tree.nodes['auf'].outputs[0].default_value = s.mh2.node_tree.nodes['auf'].outputs[0].default_value = k
            if not aus: Q = np.stack([B[b][:3] for b in s.bn]); E = np.einsum('nb,bij->nij', s.hw, Q); setz(s.haut, np.einsum('nij,nj->ni', E, s.hv))
    def _ruessel(s, ziel, ende, wind, t):  # Bezier von der Nasenwurzel zum Ziel; ziel in Weltkoordinaten
        K = s.B['K']; k = s.teil['ruessel']; P0 = anw(K, RUESSEL + (.10, 0, .10)); d0 = K[:3, :3] @ A3(-.62, 0, -.78)
        if ziel is None: ziel = anw(s.R, A3(-2.86 + .05 * sin(t * 1.1), .10 * sin(t * .8), .34 + .03 * sin(t * 1.4))); ende = s.R[:3, :3] @ A3(.75, 0, -.5)
        else: ziel = anw(s.Gb, A3(ziel)); ende = None if ende is None else s.Gb[:3, :3] @ A3(ende)
        Z = A3(ziel); de = A3(ende) if ende is not None else A3(0, 0, -1.); de = de / np.linalg.norm(de); L = 2.22; lo, hi = .02, 4.; u = s.RU[:, None]
        def bz(q, u): a, b = P0 + d0 * q, Z - de * q; return (1 - u)**3 * P0 + 3 * u * (1 - u)**2 * a + 3 * u * u * (1 - u) * b + u**3 * Z
        for _ in range(18):
            q = (lo + hi) / 2; l = np.linalg.norm(np.diff(bz(q, u), axis=0), axis=1).sum()
            if l < L: lo = q
            else: hi = q
        U = np.linspace(0, 1, 160); C = bz(min(q, 2.2), U[:, None]); a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; a /= a[-1]; C = np.stack([np.interp(U, a, C[:, i]) for i in range(3)], -1); kk = np.exp(-.5 * (np.arange(-30, 31) / 11.)**2); kk /= kk.sum(); Cg = np.pad(C, ((30, 30), (0, 0)), 'reflect', reflect_type='odd'); C = np.stack([np.convolve(Cg[:, i], kk, 'valid') for i in range(3)], -1); a = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]; a /= a[-1]; f = lambda n: np.stack([np.interp(np.linspace(0, 1, n) * max(k, .03), a, C[:, i]) for i in range(3)], -1); s.rp = C; o = s.R[:3, :3] @ A3(0, 1, 0); P = f(s.NR); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; N = np.cross(np.broadcast_to(o, T.shape), T); N /= np.linalg.norm(N, axis=1)[:, None]; B = np.cross(T, N); r = s.rr * mix(.55, 1, k); v = []; ring = 1 + .05 * np.sin(s.RU * 2 * pi * 26 * max(k, .1))
        for j in range(s.ST): w = 2 * pi * j / s.ST + s.RU * .5 * (1 if j % 2 else -1); O = N * np.cos(w)[:, None] + B * np.sin(w)[:, None]; e = np.sqrt(np.clip(np.minimum(s.RU, 1 - s.RU) * 20 + .05, 0, 1)); v.append(rohr(P + O * (r * .80)[:, None], r * .24 * ring * e, O[0], 12, 1.0) if False else (lambda Bq: (P[:, None] + O[:, None] * (r * .80)[:, None, None] + (np.cos(AW)[None, :, None] * O[:, None] + np.sin(AW)[None, :, None] * Bq[:, None] * 1.05) * (r * .25 * ring * e)[:, None, None]).reshape(-1, 3))(np.cross(T, O)))
        v.append(rohr(P, r * .82, o, 12, 1.)); setz(s.rus, np.concatenate(v)); e = P[-1]; te = T[-1]; q = np.stack([e - te * .03, e + te * .012, e + te * .035, e + te * .018]); setz(s.spitze, (q[:, None] + (np.cos(AS)[None, :, None] * N[-1] + np.sin(AS)[None, :, None] * B[-1]) * (A3(1.04, 1.02, .82, .40) * r[-1])[:, None, None]).reshape(-1, 3))
        s.rspitze = e; s.rus.hide_render = k < .02 or s.teil['haut'] > .97; s.spitze.hide_render = k < .02
        if s.hat and s.teil['haut'] > .005: P = f(s.nh); u = np.linspace(0, 1, s.nh); g = 1 + .035 * np.sign(np.sin(u * 2 * pi * 34)) * np.abs(np.sin(u * 2 * pi * 34))**.6 * ss(.06, .16, u); setz(s.rhaut, rohr(P, np.interp(u, [0, .12, .35, .7, .95, 1], [.215, .190, .145, .102, .080, .066]) * g, o, 28, 1.06))
    def _ohren(s, ohr, t):
        k = s.teil['ohr']; n0 = s.G.shape[0] * s.G.shape[1]; g = s.G.reshape(-1, 2) * k; K = s.B['K']; s.mad.node_tree.nodes['zeit'].outputs[0].default_value = t
        def leg(p, th, sd):  # Ohrebene -> Welt; th = Abspreizwinkel, Rand hängt nach
            a, b = p[:, 0], p[:, 1]; fl = .16 * sin(t * 2.1 + sd) ; w = th + (.35 * th + .10) * np.clip(a, 0, 1.2) * (.6 + fl) - .10; w = th - .22 * a * (1 + fl) ; X = a * np.cos(w); Y = a * np.sin(w) + .10 * a * a + .030 * np.sin(b * 6 + t * 1.7) * a + .02 * np.sin(a * 8); return anw(K, np.stack([OHR[0] + X, (OHR[1] + Y) * sd, OHR[2] + b - .05 * a], -1)), np.stack([np.sin(w), -np.cos(w), 0 * w], -1)
        for i, sd in enumerate((1, -1)):
            th = ohr[i]; P, N = leg(g, th, sd); N = N * (1, sd, 1) @ K[:3, :3].T; d = .016 * (1 - .6 * np.repeat(s.S, len(s.T)))[:, None]; v = np.concatenate([P + N * d, P - N * d]); setz(s.ohr[i], v if sd > 0 else v); s.ohr[i].hide_render = k < .02 or s.teil['haut'] > .97; s.ader[i].hide_render = k < .3 or s.teil['haut'] > .9
            if s.hat and s.teil['haut'] > .005: setz(s.ohaut[i], np.concatenate([P + N * (d + .012), P - N * (d + .012)]))
            if k >= .3:
                L = []
                for p, r in s.AD: q, n = leg(p * k, th, sd); n = n * (1, sd, 1) @ K[:3, :3].T; L.append((lambda T: (q[:, None] - n[:, None] * .016 + (np.cos(A6)[None, :, None] * n[:, None] * 2.3 + np.sin(A6)[None, :, None] * np.cross(T, n)[:, None]) * r[:, None, None]).reshape(-1, 3))((lambda T: T / (np.linalg.norm(T, axis=1)[:, None] + 1e-9))(np.gradient(q, axis=0))))
                setz(s.ader[i], np.concatenate(L))
    def _schwanz(s, a, t, geh, w):
        u = np.linspace(0, 1, 16); sw = a + .12 * sin(t * 1.6) + .10 * geh * sin(w); P = np.stack([1.50 + .16 * np.sqrt(u) + .05 * np.sin(u * 3), np.sin(sw) * u**1.5 * .9, 2.40 - 1.25 * u], -1); P = anw(s.R, P); o = s.R[:3, :3] @ A3(0, 1, 0); setz(s.sch, np.concatenate([rohr(P, np.interp(u, [0, 1], [.062, .024]), o, 10), rohr(P + .001, np.interp(u, [0, 1], [.05, .02]), o, 10)])); e, d = P[-1], P[-1] - P[-3]; d /= np.linalg.norm(d); v = np.linspace(0, 1, 5)[:, None]
        setz(s.quaste, np.concatenate([rohr(e - d * .10 + (d * .42 + q * .035) * v * (1 + .1 * q[0]) + q * .010, A3(.005, .005, .004, .003, .001), o, 4) for q in s.qr]))
AW = np.linspace(0, 2 * pi, 12, endpoint=False); AS = np.linspace(0, 2 * pi, 16, endpoint=False); A6 = np.linspace(0, 2 * pi, 6, endpoint=False)
