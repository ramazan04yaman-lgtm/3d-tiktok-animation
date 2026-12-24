# Sumpf von Lerna: Wald mit Teich, dunklem Wasser (Wellenringe), Schilf, Seerosen und zerbrochenen Säulen
import sys, os; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'rex')); import bpy, math, numpy as np
import wald; from wald import *; from tiere import attr, plain
class Sumpf(Wald):
    def __init__(s, **k):
        super().__init__(sun=(-.60, -.55, .42), vis=70., fern=(.30, .33, .22), hoch=(.10, .19, .20), glut=(1.35, .98, .46), E=6.2, **k)
    def tief(s, x, y): q = math.hypot((x - 6.5) / 10.5, (y - .5) / 10.); q += .10 * N.noise((x * .25, y * .25, 3.)); return max(0., min(1., (1.02 - q) / .30))
    def boden(s):
        N_, alt = N.noise, s.tief; echt = Wald.boden
        class H:  # Teichmulde in die Höhenfunktion einrechnen
            pass
        r = np.random.default_rng(8); wn = wald.N; h0 = lambda x, y: (.08 + .4 * min(1, max(0, (math.hypot(x, y) - 16) / 14))) * wn.noise((x * .06, y * .06, 2.)) + .05 * wn.noise((x * .35, y * .35, 5.)) + .025 * wn.noise((x * 1.5, y * 1.5, 9.)); s.h = lambda x, y: h0(x, y) + .16 - 1.5 * (lambda t: t * t * (3 - 2 * t))(s.tief(x, y))
        src = open(wald.__file__).read(); a = src.index("    def boden("); b = src.index("    def strahlen("); t = src[a:b]; i = t.index("s.h = lambda"); j = t.index("\n", i); t = t[:i].rstrip().rstrip(';') + t[j:]; t = t.replace("range(75)", "range(0)").replace("math.hypot(x, y) < 21", "math.hypot(x - 4, y) < 20").replace("range(2600): d = 27", "range(4200): d = 30")
        t = t.replace("link(me, (x, y, s.h(x, y) - .02), r.uniform(.6, 1.5), (0, 0, r.uniform(0, 6)))", "s.h(x, y) > -.03 and link(me, (x, y, s.h(x, y) - .02), r.uniform(.8, 1.9), (0, 0, r.uniform(0, 6)))"); g = dict(vars(wald)); exec('class Q:\n' + t, g); g['Q'].boden(s, frei=lambda x, y: s.h(x, y) < .06 or (-9 < x < 1 and abs(y) < 3.2) or (y < -2 and x < 4 and math.hypot(x + 1, y + 4) < 7), farne=2300)
        for o in bpy.data.objects:
            if o.name.startswith(('stamm', 'aeste')): o.visible_shadow = not (140 < math.degrees(math.atan2(o.location[1], o.location[0])) % 360 < 300)
        s.gras = [o for o in bpy.data.objects if o.name.startswith(('gras', 'farn'))]; s.gp = np.array([o.location[:2] for o in s.gras]); s.gw = np.zeros(len(s.gras), bool)
        s.wasser(); s.schilf(r); s.saeulen(r); return s
    def wasser(s):
        q = np.linspace(-1, 1, 150); q = np.sign(q) * np.abs(q)**1.5 * 34; X, Y = np.meshgrid(q + 6, q, indexing='ij'); s.wg = np.stack([X, Y, 0 * X], -1).reshape(-1, 3); i = np.arange(150 * 150).reshape(150, 150); me = bpy.data.meshes.new('wasser'); me.from_pydata(s.wg, [], np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4).tolist()); me.shade_smooth(); s.wo = bpy.data.objects.new('wasser', me); bpy.context.collection.objects.link(s.wo)
        m = bpy.data.materials.new('wasser'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']; p = nd(t, 'ShaderNodeBsdfPrincipled'); n = noise(t, g, .55, 4, .6); al = rng_(t, noise(t, g, 1.6, 5, .7), .56, .64); al = mth(t, 'MULTIPLY', al, rng_(t, n, .42, .58)); t.links.new(mixc(t, al, mixc(t, n, (.010, .020, .012), (.028, .040, .020)), (.075, .115, .022)), p.inputs['Base Color']); t.links.new(mth(t, 'ADD', .06, mth(t, 'MULTIPLY', al, .6)), p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .55
        ma = nd(t, 'ShaderNodeMapping'); t.links.new(g, ma.inputs[0]); s.t.append((ma.inputs['Location'].driver_add if False else _Zeit(ma), .22)); w1 = noise(t, ma.outputs[0], 2.6, 3, .55); bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .30; bp.inputs['Distance'].default_value = .05; t.links.new(mth(t, 'ADD', w1, mth(t, 'MULTIPLY', al, .5)), bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); s.finish(t, p.outputs[0]); me.materials.append(m)
    def welle(s, L=()):  # L = [(x, y, alter, stärke)]: ringförmige Wellen
        z = 0 * s.wg[:, 0]
        for x, y, a, k in L:
            if a <= 0 or k <= 0: continue
            d = np.hypot(s.wg[:, 0] - x, s.wg[:, 1] - y); v = 2.4; z += k * np.sin((d - v * a) * 4.2) * np.exp(-((d - v * a) / (.8 + .5 * a))**2) * math.exp(-.8 * a)
        q = s.wg.copy(); q[:, 2] = z; s.wo.data.vertices.foreach_set('co', q.astype('f4').ravel()); s.wo.data.update()
    def schilf(s, r):
        mg = s.mat('schilf', (.055, .080, .018), (.19, .18, .06), 2.5, .6, 0, trans=.35); mk = plain('kolben', s, (.085, .038, .016), .9); V, F, V2, F2 = [], [], [], []
        def blatt(b, h, a, l, w):
            o = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-o[1], o[0], 0)) * w; k = len(V)
            for u in (0, .35, .7, .9): c = b + o * l * u * u + np.array((0, 0, h * (u - .18 * l * u * u))); V.extend([c - sd * (1 - u * .6), c + sd * (1 - u * .6)])
            V.append(b + o * l + np.array((0, 0, h * (1 - .22 * l)))); F.extend([(k, k + 1, k + 3, k + 2), (k + 2, k + 3, k + 5, k + 4), (k + 4, k + 5, k + 7, k + 6), (k + 6, k + 7, k + 8)])
        for i in range(46):
            d = .55 * math.sqrt(r.random()); a = r.uniform(0, 6.28); b = np.array((d * math.cos(a), d * math.sin(a), 0)); h = r.uniform(1.1, 2.3); blatt(b, h, r.uniform(0, 6.28), r.uniform(.15, .75), .014)
            if i % 5 == 0:
                hh = h * 1.02; k = len(V2)
                for z, q in ((0, .007), (hh, .006), (hh + .01, .026), (hh + .2, .026), (hh + .22, .004), (hh + .32, .002)): V2.extend([b + np.array((q * math.cos(c), q * math.sin(c), z)) for c in np.linspace(0, 6.283, 7, endpoint=False)])
                F2.extend([(k + i_ * 7 + j, k + i_ * 7 + (j + 1) % 7, k + i_ * 7 + 7 + (j + 1) % 7, k + i_ * 7 + 7 + j) for i_ in range(5) for j in range(7)])
        me = bpy.data.meshes.new('schilf'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(mg); m2 = bpy.data.meshes.new('kolben'); m2.from_pydata([tuple(v) for v in V2], [], F2); m2.materials.append(mk); s.sch = []; n = 0
        while n < 150:  # am Teichrand, vorne freie Sicht
            a = r.uniform(0, 6.28); q = r.uniform(.70, 1.06); x, y = 6.5 + 10.5 * q * math.cos(a), .5 + 10 * q * math.sin(a); z = s.h(x, y)
            if not -.55 < z < .12 or (y < 3.0 and x < 9): n += .25; continue
            for me_ in (me, m2): o = bpy.data.objects.new(me_.name, me_); bpy.context.collection.objects.link(o); o.location = (x, y, z - .05); o.rotation_euler = (0, 0, a * 7); o.scale = (r.uniform(.8, 1.3),) * 3; s.sch.append(o)
            n += 1
        V, F = [], []; k = 26; A = np.linspace(.18, 6.1, k); V = [(0, 0, 0)] + [(math.cos(a), math.sin(a), .03) for a in A]; F = [(0, i, i + 1) for i in range(1, k)]; ml = bpy.data.meshes.new('rose'); ml.from_pydata(V, [], F); ml.materials.append(s.mat('rose', (.035, .080, .020), (.08, .15, .035), 3., .35, 0)); s.ros = []
        while len(s.ros) < 90:
            x, y = r.uniform(-3, 17), r.uniform(-9, 11)
            if s.h(x, y) > -.25 or (math.hypot(x - 5, y) < 4.8): continue
            o = bpy.data.objects.new('rose', ml); bpy.context.collection.objects.link(o); o.location = (x, y, .012); o.rotation_euler = (0, 0, r.uniform(0, 6)); o.scale = (r.uniform(.14, .34),) * 3; s.ros.append(o)
    def saeulen(s, r):  # Ruine im Hintergrund
        m = s.mat('marmor', (.30, .28, .23), (.52, .49, .42), 1.3, .8, .7, .05, vec='Object')
        def saeule(p, H, rot=(0, 0, 0), R=.48, bruch=True):
            K, B = 60, 14; V = []
            for i in range(B):
                z = H * i / (B - 1); rr = R * (1 - .16 * z / 6.)
                for j in range(K): a = j / K * 6.2832; q = rr * (1 - .055 * (.5 + .5 * math.cos(a * 20))); zz = z - ((.5 * math.sin(a * 2 + H) + .35 * math.sin(a * 5)) * .45 if bruch and i == B - 1 else 0); V.append((q * math.cos(a), q * math.sin(a), zz))
            F = [(i * K + j, i * K + (j + 1) % K, i * K + K + (j + 1) % K, i * K + K + j) for i in range(B - 1) for j in range(K)] + [tuple(range((B - 1) * K, B * K)), tuple(range(K))[::-1]]; b = len(V); [V.extend([(x * w, y * w, z) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]) for z, w in ((-.3, R * 1.45), (.16, R * 1.45))]; F += [(b, b + 1, b + 5, b + 4), (b + 1, b + 2, b + 6, b + 5), (b + 2, b + 3, b + 7, b + 6), (b + 3, b, b + 4, b + 7), (b + 4, b + 5, b + 6, b + 7)]
            me = bpy.data.meshes.new('saeule'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('saeule', me); bpy.context.collection.objects.link(o); o.location = p; o.rotation_euler = rot; return o
        for x, y, H in ((-1.5, 11.5, 4.6), (2.5, 12.8, 6.2), (6.5, 13.2, 3.0), (10.5, 13., 5.4), (-6., 9.5, 2.0)): saeule((x, y, s.h(x, y) - .1), H, (r.uniform(-.05, .05), r.uniform(-.06, .06), r.uniform(0, 1)))
        saeule((-3.8, 7.6, .35), 3.6, (0, 1.52, .35))
class _Zeit:  # damit time() eine Mapping-Verschiebung setzen kann
    def __init__(s, n): s.n = n
    default_value = property(lambda s: 0, lambda s, v: setattr(s.n.inputs['Location'], 'default_value', (v, v * .6, v * .8)))
