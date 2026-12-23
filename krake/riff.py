# Riff: Seetang, Schwämme, Muscheln, Tinte, Spannungsringe
from krake import *
from wasser import Blut
def tang(W, n=46, seed=4, frei=lambda x, y: math.hypot(x, y - 1) < 7.5):  # Seetang-Wald: Stiel + Blätter, 5 Grundformen, schwankt
    r = np.random.default_rng(seed); ms = [plain('tang%d' % k, W, c, .45) for k, c in enumerate(((.13, .115, .018), (.20, .15, .025), (.085, .10, .022)))]; W.tg = []
    for k in range(5):
        H = 9 + 1.6 * k; q = r.uniform(0, 6, 3); z = np.linspace(0, H, 44); C = lambda z: np.stack([.45 * np.sin(z * .5 + q[0]) * z / H, .45 * np.sin(z * .42 + q[1]) * z / H, z], -1); V, F = rohr(C(z), .045 - .025 * z / H, 7); V = [V]; F = list(F); b = len(V[0])
        for zz in np.arange(.5, H, .21):
            p = C(np.array([zz]))[0]; a = r.uniform(0, 6.28); l = r.uniform(.7, 1.25) * (1 - .3 * zz / H); w = .14 * l; d = np.array((math.cos(a), math.sin(a), 0)); s_ = np.array((-math.sin(a), math.cos(a), 0)); u = np.linspace(0, 1, 10); g = r.uniform(.1, .6); c = p + u[:, None] * d * l * .85 + np.stack([0 * u, 0 * u, l * (g * u - .75 * u**2)], 1); br = w * np.sin(np.pi * np.clip(u * .93 + .05, 0, 1))**.7; wl = .035 * np.sin(u * 16 + a)
            V.append(np.stack([c - s_ * br[:, None] + (0, 0, 1) * wl[:, None], c + (0, 0, .02), c + s_ * br[:, None] - (0, 0, 1) * wl[:, None]], 1).reshape(-1, 3)); F += [(b + i * 3 + j, b + i * 3 + j + 1, b + i * 3 + 4 + j, b + i * 3 + 3 + j) for i in range(9) for j in range(2)]; b += 30
        v = np.concatenate(V); o = netz('tang', v, F, ms[k % 3]); W.tg.append((o.data, v)); bpy.data.objects.remove(o)
    i = 0; W.to = []
    while i < n:
        a, d = r.uniform(0, 6.28), r.uniform(6, 26); x, y = d * math.cos(a), d * math.sin(a)
        if frei(x, y): continue
        for j in range(r.integers(1, 4)): xx, yy = x + r.normal() * .5, y + r.normal() * .5; o = bpy.data.objects.new('tang', W.tg[r.integers(5)][0]); bpy.context.collection.objects.link(o); o.location = (xx, yy, W.H(xx, yy) - .1); o.rotation_euler = (0, 0, r.uniform(0, 6)); o.scale = (1, 1, r.uniform(.8, 1.2)); W.to.append(o)
        i += 1
def tang_t(W, t):
    for k, (me, v) in enumerate(W.tg): q = v.copy(); u = np.maximum(v[:, 2] / 14, 0)**1.4; q[:, 0] += 1.1 * u * np.sin(t * .8 + k + v[:, 2] * .22); q[:, 1] += .5 * u * np.sin(t * .63 + k * 2 + v[:, 2] * .3); me.vertices.foreach_set('co', q.astype('f4').ravel()); me.update()
def garten(W, n=150, seed=9, frei=lambda x, y: math.hypot(x, y) < 2.2, R=15):  # Schwämme, Fächerkorallen, Seeigel am Boden
    r = np.random.default_rng(seed); G = []; from mathutils import noise as N
    def mat(nm, a, b, sc=6):
        m = bpy.data.materials.new(nm); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; p = nd(t, 'ShaderNodeBsdfPrincipled'); n_ = noise(t, g, sc, 4, .65); t.links.new(W.caustic(t, mixc(t, rng_(t, n_, .35, .65), a, b)), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .7; bp = nd(t, 'ShaderNodeBump'); bp.inputs['Distance'].default_value = .03; t.links.new(noise(t, g, sc * 6, 3, .7), bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0]); return m
    for k, (a, b) in enumerate((((.50, .13, .03), (.75, .30, .06)), ((.40, .05, .14), (.62, .16, .26)), ((.50, .36, .06), (.72, .56, .16)))):  # Röhrenschwämme
        V, F, b0 = [], [], 0
        for j in range(5):
            h = r.uniform(.35, .95); x, y = r.normal(size=2) * .17; z = np.linspace(0, h, 9); pr = np.concatenate([.075 + .05 * (z / h) + .012 * np.sin(z * 22 + j), [.095, .06, .05]]); zz = np.concatenate([z, [h + .015, h - .02, h * .35]]); lx, ly = r.normal(size=2) * .25; c = np.stack([x + lx * zz, y + ly * zz, zz], 1); A = np.linspace(0, 2 * np.pi, 14, endpoint=False); v = np.array([(c[i, 0] + pr[i] * math.cos(q), c[i, 1] + pr[i] * math.sin(q), c[i, 2]) for i in range(12) for q in A]); V.append(v); F += [(b0 + i * 14 + q, b0 + i * 14 + (q + 1) % 14, b0 + i * 14 + 14 + (q + 1) % 14, b0 + i * 14 + 14 + q) for i in range(11) for q in range(14)]; b0 += len(v)
        o = netz('schwamm', np.concatenate(V), F, mat('sw%d' % k, a, b)); G.append((o.data, .8)); bpy.data.objects.remove(o)
    for k, c in enumerate((((.42, .03, .10), (.60, .10, .18)), ((.55, .24, .04), (.78, .42, .10)))):  # Fächerkoralle
        V, F = [], []
        def ast(p, a, l, w, d):
            e = p + np.array((l * math.sin(a), .10 * r.normal() * l, l * math.cos(a))); v, f = rohr([p, (p + e) / 2 + r.normal(size=3) * .02 * l, e], [w, w * .85, w * .7], 5); b = sum(map(len, V)); V.append(v); F.extend(tuple(i + b for i in q) for q in f)
            if d: [ast(e, a + s_ * r.uniform(.22, .55), l * r.uniform(.70, .88), w * .72, d - 1) for s_ in (-1, 1)]
        ast(np.zeros(3), 0, .22, .034, 6); o = netz('faecher', np.concatenate(V), F, mat('fk%d' % k, *c, 12)); G.append((o.data, 1.)); bpy.data.objects.remove(o)
    V, F = [], []; b = 0  # Seeigel
    for q in range(170): d = r.normal(size=3); d[2] = abs(d[2]) - .1; d /= np.linalg.norm(d); v, f = rohr([d * .10, d * .22, d * r.uniform(.3, .4)], [.011, .008, .002], 4); V.append(v); F += [tuple(i + b for i in g) for g in f]; b += len(v)
    o = netz('igel', np.concatenate(V), F, plain('igel', W, (.030, .012, .045), .35)); G.append((o.data, .7)); bpy.data.objects.remove(o); W.go = []; i = 0
    while i < n:
        a, d = r.uniform(0, 6.28), 1.2 + R * r.random()**.8; x, y = d * math.cos(a), d * math.sin(a)
        if frei(x, y): continue
        k = r.choice(len(G), p=[.13, .13, .13, .19, .19, .23]); o = bpy.data.objects.new('riff', G[k][0]); bpy.context.collection.objects.link(o); z = G[k][1] * r.uniform(.6, 1.35); o.location = (x, y, W.H(x, y) - .03); o.scale = (z,) * 3; o.rotation_euler = (r.normal() * .1, r.normal() * .1, r.uniform(0, 6)); W.go.append(o); i += 1
def muschel(n=30, k=9):  # gerippte Schale, Wölbung nach +z, Schloss bei y=-1
    v = [(0, -1., .02)]; A = np.linspace(-1.25, 1.25, n)
    for i in range(1, k + 1):
        u = i / k
        for a in A: rp = 1 + .035 * math.cos(a * 26) * u; R = 1.95 * u * (1 - .10 * (a / 1.25)**2) * rp; v.append((R * math.sin(a) * .92, -1 + R * math.cos(a), .62 * math.sin(math.pi * min(1, .12 + .88 * u))**.8 * (1 - .55 * (a / 1.25)**2) + .045 * math.cos(a * 26) * u))
    f = [(0, 1 + j + 1, 1 + j) for j in range(n - 1)] + [(1 + (i - 1) * n + j, 1 + (i - 1) * n + j + 1, 1 + i * n + j + 1, 1 + i * n + j) for i in range(1, k) for j in range(n - 1)]; return np.array(v), f
class Muscheln:
    def __init__(s, W, n=104, seed=5):
        r = np.random.default_rng(seed); s.n = n; s.r = r.random((n, 5)); v, f = muschel(); v2 = np.concatenate([v, v * (.97, .97, 1) - (0, 0, .05)]); f2 = f + [tuple(i + len(v) for i in q)[::-1] for q in f]; s.o = []; ms = []
        for k, c in enumerate(((.74, .66, .55), (.62, .36, .24), (.42, .30, .27), (.80, .74, .68), (.66, .48, .44))):
            m = bpy.data.materials.new('muschel'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; w = nd(t, 'ShaderNodeVectorMath', operation='DISTANCE'); t.links.new(g, w.inputs[0]); w.inputs[1].default_value = (0, -1, 0); rg = mth(t, 'SINE', mth(t, 'ADD', mth(t, 'MULTIPLY', w.outputs['Value'], 15.), mth(t, 'MULTIPLY', noise(t, g, 2, 2), 5.))); p = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(W.caustic(t, mixc(t, rng_(t, rg, -.4, .8), c, tuple(q * .52 for q in c))), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .32; W.finish(t, p.outputs[0]); ms.append(m)
        me = []
        for m in ms: o = netz('muschel', v2, f2, m); me.append(o.data); bpy.data.objects.remove(o)
        for i in range(n): o = bpy.data.objects.new('muschel', me[i % 5]); bpy.context.collection.objects.link(o); s.o.append(o)
        k = np.arange(n) + .5; ph = np.arccos(1 - 1.72 * k / n); th = np.pi * (1 + 5**.5) * k; s.d = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1); s.weg()
    def weg(s): [setattr(o, 'hide_render', True) for o in s.o]
    def pose(s, c, R, zu, W, sz=.17, streu=2.6, M=None, stoss=0., guck=None):
        """guck: Richtung, in der eine Lücke bleibt; c Mitte, R Halbachsen der Kugel, zu(i) 0..1: vom Boden an den Körper; M optionale Drehung; stoss: Rütteln"""
        for i, o in enumerate(s.o):
            u = zu(i / s.n); r = s.r[i]; d = s.d[i]; a = r[0] * 6.28; q = 1.1 + streu * r[1]; g = np.array((c[0] + q * math.cos(a), c[1] + q * math.sin(a), 0)); g[2] = W.H(g[0], g[1]) + .03; g0 = guck / np.linalg.norm(guck) if guck is not None else None; d = d if g0 is None or d @ g0 < .72 else norm(norm(np.cross(np.cross(g0, d), g0)) + .98 * g0); D = d if M is None else M @ d; p = np.array(c) + (d * R if M is None else M @ (d * R)) * (1 + stoss * (.40 + .6 * r[4])); e = u * u * (3 - 2 * u); P = g * (1 - e) + p * e + np.array((0, 0, .9 * math.sin(math.pi * e) * (.4 + r[2]))); z = sz * (.72 + .55 * r[3])
            q0 = Matrix.Rotation(r[2] * 6, 3, 'Z').to_quaternion() if r[4] > .4 else (Matrix.Rotation(r[2] * 6, 3, 'Z') @ Matrix.Rotation(2.9, 3, 'X')).to_quaternion(); q1 = Vector(D).to_track_quat('Z', 'Y') @ Matrix.Rotation(r[1] * 6, 3, 'Z').to_quaternion(); o.location = P; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q0.slerp(q1, e); o.scale = (z,) * 3; o.hide_render = False
class Tinte:
    def __init__(s, W, n=46):
        s.b = Blut(W, n); s.n = n; s.r = np.random.default_rng(7).random((n, 5)); m = s.b.o[0].data.materials[0]; m.name = 'tinte'
        for q in m.node_tree.nodes:
            if q.type == 'EMISSION': q.inputs[0].default_value = (.0030, .0022, .0045, 1)
    def weg(s): [setattr(o, 'hide_render', True) for o in s.b.o]
    def wolke(s, c, t, cam, d=(-1, 0, 0), gr=2.6, v=3.2, k=.97, T=.55):
        """Wolke ab Zeit 0 am Ort c, stößt in Richtung d"""
        if t <= 0: return s.weg()
        P, Z = [], []
        for i in range(s.n):
            r = s.r[i]; a = t - T * i / s.n
            if a <= 0: P.append(np.array(c)); Z.append(.001); continue
            f = 1 - math.exp(-1.9 * a); P.append(np.array(c) + np.array(d) * v * f * (.12 + .95 * r[0]) + (r[1:4] - .5) * gr * 1.15 * f + np.array((0, 0, .12 * a))); Z.append(gr * (.12 + f * (.42 + .55 * r[4])))
        s.b.setze(P, Z, cam, k * min(1, max(.0, 1 - (t - 5) / 3)))
class Ringe:  # sich ausbreitende Leuchtringe (Strom des Körpers)
    def __init__(s, W, n=7):
        m = bpy.data.materials.new('ring'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.25, .85, 1, 1); e.inputs[1].default_value = 2.; at = nd(t, 'ShaderNodeObjectInfo'); x = nd(t, 'ShaderNodeMixShader'); t.links.new(at.outputs['Alpha'], x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); W.finish(t, x.outputs[0]); s.o = []
        A = np.linspace(0, 2 * np.pi, 97); z = 1 + .012 * np.sin(A * 13); v, f = rohr(np.stack([z * np.cos(A), z * np.sin(A), .01 * np.sin(A * 7)], 1), np.full(97, .0065), 6, False)
        for i in range(n): o = netz('ring', v, f, m); o.visible_shadow = False; s.o.append(o)
        s.weg()
    def weg(s): [setattr(o, 'hide_render', True) for o in s.o]
    def pose(s, a, b, t, r0=.25, r1=1.1, k=1., tempo=.55):
        a, b = np.array(a, float), np.array(b, float); q = Vector(b - a).to_track_quat('Z', 'Y'); n = len(s.o)
        for i, o in enumerate(s.o): u = (i / n + t * tempo) % 1; o.location = a + (b - a) * u; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = q; o.scale = (r0 + (r1 - r0) * u,) * 3; o.color = (1, 1, 1, k * math.sin(math.pi * u)**.7 * .8); o.hide_render = bool(k <= .01)
