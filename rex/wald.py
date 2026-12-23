# Urwelt: Himmel/Dunst, Waldboden, Farne, Baumstämme, Lichtstrahlen. Gleiche Schnittstelle wie Wasser (caustic/finish)
import bpy, math, numpy as np, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hai'))
from tiere import nd, mth, mixc, noise, rng_
from mathutils import Vector, noise as N
class Wald:
    def __init__(s, sun=(-.62, -.42, .36), vis=85., fern=(.40, .27, .15), hoch=(.10, .17, .27), glut=(1.7, .85, .32), E=6.5):
        s.sun = np.array(sun) / np.linalg.norm(sun); s.vis = vis; s.c = (fern, hoch, glut); s.t = []; sc = bpy.context.scene; w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear()
        g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs['Scale'].default_value = -1; b = nd(t, 'ShaderNodeBackground'); t.links.new(s.himmel(t, d.outputs[0]), b.inputs[0]); lp = nd(t, 'ShaderNodeLightPath'); t.links.new(mth(t, 'ADD', .75, mth(t, 'MULTIPLY', lp.outputs['Is Camera Ray'], .25)), b.inputs[1]); t.links.new(b.outputs[0], nd(t, 'ShaderNodeOutputWorld').inputs[0])
        l = bpy.data.lights.new('sonne', 'SUN'); l.energy = E; l.color = (1, .78, .52); l.angle = .02; o = bpy.data.objects.new('sonne', l); o.rotation_euler = Vector(-s.sun).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); s.light = l
    def himmel(s, t, d):
        sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(d, sp.inputs[0]); dt = nd(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); t.links.new(d, dt.inputs[0]); dt.inputs[1].default_value = tuple(s.sun); c = mixc(t, rng_(t, sp.outputs[2], .0, .55), s.c[0], s.c[1]); m = mth(t, 'MAXIMUM', dt.outputs['Value'], 0.)
        return mixc(t, mth(t, 'MULTIPLY', mth(t, 'POWER', m, 9.), .75), c, s.c[2])
    def caustic(s, t, col): return col
    def finish(s, t, sh):
        cd = nd(t, 'ShaderNodeCameraData'); g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs['Scale'].default_value = -1; e = nd(t, 'ShaderNodeEmission'); t.links.new(s.himmel(t, d.outputs[0]), e.inputs[0]); sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], sp.inputs[0])
        dn = mth(t, 'ADD', .7, mth(t, 'MULTIPLY', rng_(t, sp.outputs[2], 4., .0), .5)); f = mth(t, 'SUBTRACT', 1., mth(t, 'EXPONENT', mth(t, 'MULTIPLY', dn, mth(t, 'DIVIDE', cd.outputs['View Distance'], -s.vis)))); lp = nd(t, 'ShaderNodeLightPath'); m = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'MULTIPLY', f, lp.outputs['Is Camera Ray']), m.inputs[0]); t.links.new(sh, m.inputs[1]); t.links.new(e.outputs[0], m.inputs[2]); t.links.new(m.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0])
    def mat(s, name, a, b, sc, rough=.85, bump=.6, dist=.05, trans=0, vec='Position', stretch=None):
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position'] if vec == 'Position' else nd(t, 'ShaderNodeTexCoord').outputs['Object']; p = nd(t, 'ShaderNodeBsdfPrincipled'); n = noise(t, g, sc, 4, .62, stretch); oi = nd(t, 'ShaderNodeObjectInfo').outputs['Random']
        c = mixc(t, rng_(t, n, .34, .66), a, b); c = mixc(t, mth(t, 'MULTIPLY', oi, .35), c, tuple(q * .45 for q in a)); t.links.new(c, p.inputs['Base Color']); p.inputs['Roughness'].default_value = rough; p.inputs['Specular IOR Level'].default_value = .3
        if bump: bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = dist; t.links.new(noise(t, g, sc * 5, 4, .7, stretch), bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal'])
        o = p.outputs[0]
        if trans: tr = nd(t, 'ShaderNodeBsdfTranslucent'); t.links.new(c, tr.inputs[0]); x = nd(t, 'ShaderNodeMixShader'); x.inputs[0].default_value = trans; t.links.new(o, x.inputs[1]); t.links.new(tr.outputs[0], x.inputs[2]); o = x.outputs[0]
        s.finish(t, o); return m
    def boden(s, frei=lambda x, y: False, farne=2600, seed=4, R=70):
        r = np.random.default_rng(seed); n = 380; q = np.linspace(-1, 1, n); q = np.sign(q) * np.abs(q)**1.9 * R * 1.6; X, Y = np.meshgrid(q, q, indexing='ij'); s.h = lambda x, y: .35 * N.noise((x * .06, y * .06, 2.)) + .10 * N.noise((x * .35, y * .35, 5.)) + .035 * N.noise((x * 1.5, y * 1.5, 9.)) + .02 * max(0, abs(y) - 9)
        Z = np.array([[s.h(a, b) for b in q] for a in q]); i = np.arange(n * n).reshape(n, n); me = bpy.data.meshes.new('boden'); me.from_pydata(np.stack([X, Y, Z], -1).reshape(-1, 3), [], np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4).tolist()); me.shade_smooth(); o = bpy.data.objects.new('boden', me); bpy.context.collection.objects.link(o); me.materials.append(s.mat('erde', (.045, .032, .018), (.10, .095, .035), 1.1, .95, 1., .08))
        def link(me, p, sc, rot): o = bpy.data.objects.new(me.name, me); bpy.context.collection.objects.link(o); o.location = p; o.scale = (sc,) * 3 if np.isscalar(sc) else sc; o.rotation_euler = rot; return o
        fm = s.mat('farn', (.035, .085, .018), (.10, .19, .035), 1.5, .5, 0, trans=.4); arten = []
        for k in range(4):  # Farn: Wedel mit Fiederblättchen
            V, F = [], []
            for w in range(9 + k):
                a = w / (9 + k) * 6.28 + r.uniform(-.2, .2); L = r.uniform(.75, 1.15); up = r.uniform(.7, 1.15); M = 17
                P = [np.array([math.cos(a) * L * u, math.sin(a) * L * u, up * (u * 1.25 - 1.15 * u * u) * L]) for u in np.linspace(0.02, 1, M)]
                for j in range(1, M - 1):
                    d = P[j + 1] - P[j - 1]; d /= np.linalg.norm(d); sd = np.cross(d, (0, 0, 1)); sd /= np.linalg.norm(sd); l = .30 * L * math.sin(math.pi * (.10 + .88 * j / M))**.8; wd = .026 * L
                    for sg in (-1, 1): b = len(V); tip = P[j] + sg * sd * l + d * l * .35 - np.array([0, 0, .22 * l]); V += [P[j] - d * wd, P[j] + d * wd, P[j] + sg * sd * l * .55 + d * (l * .2 + wd), tip, P[j] + sg * sd * l * .5 + d * (l * .15 - wd)]; F.append((b, b + 1, b + 2, b + 3, b + 4))
            me = bpy.data.meshes.new('farn'); me.from_pydata(V, [], F); me.materials.append(fm); arten.append(me)
        for _ in range(farne):
            d = 2 + R * .55 * r.random()**.85; a = r.uniform(0, 6.283); x, y = d * math.cos(a) + 3, d * math.sin(a)
            if frei(x, y): continue
            link(arten[r.integers(4)], (x, y, s.h(x, y) - .03), r.uniform(.45, 1.15), (0, 0, r.uniform(0, 6.28)))
        gm = s.mat('gras', (.05, .085, .02), (.16, .17, .05), 2., .6, 0, trans=.35); V, F = [], []
        for _ in range(110): a = r.uniform(0, 6.28); d = .5 * math.sqrt(r.random()); b = np.array([d * math.cos(a), d * math.sin(a), 0]); h = r.uniform(.08, .26); l = r.uniform(0, 6.28); le = np.array([math.cos(l), math.sin(l), 0]); sd = np.array([-le[1], le[0], 0]) * .008; k = len(V); V += [b - sd, b + sd, b + sd * .7 + le * h * .3 + (0, 0, h * .6), b + le * h * .8 + (0, 0, h), b - sd * .7 + le * h * .3 + (0, 0, h * .6)]; F.append((k, k + 1, k + 2, k + 3, k + 4))
        me = bpy.data.meshes.new('gras'); me.from_pydata(V, [], F); me.materials.append(gm)
        for _ in range(2600): d = 26 * math.sqrt(r.random()); a = r.uniform(0, 6.283); x, y = d * math.cos(a) + 3, d * math.sin(a); link(me, (x, y, s.h(x, y) - .02), r.uniform(.6, 1.5), (0, 0, r.uniform(0, 6)))
        bm = s.mat('rinde', (.055, .035, .022), (.17, .12, .08), 1.6, .9, 1., .12, vec='Object', stretch=(3, 3, .5)); nm = s.mat('nadeln', (.018, .045, .014), (.05, .10, .03), .8, .6, 0, trans=.3); st = []
        for k in range(3):  # Mammutbaum-Stamm mit Wurzelanlauf + Äste
            H, A, B = 26, 40, 40; V = []; 
            for i in range(B): z = H * (i / (B - 1))**1.4; rr = (.62 * (1 - z / H * .72) + .75 * math.exp(-z * 1.1)); V += [((rr * (1 + .16 * math.exp(-z * .5) * math.sin(5 * a + k) + .10 * N.noise((math.cos(a) * 3, math.sin(a) * 3, z * .35 + k * 7)))) * math.cos(a), (rr * (1 + .16 * math.exp(-z * .5) * math.sin(5 * a + k) + .10 * N.noise((math.cos(a) * 3, math.sin(a) * 3, z * .35 + k * 7)))) * math.sin(a), z - .3) for a in np.linspace(0, 6.2832, A, endpoint=False)]
            F = [(i * A + j, i * A + (j + 1) % A, i * A + A + (j + 1) % A, i * A + A + j) for i in range(B - 1) for j in range(A)]; me = bpy.data.meshes.new('stamm'); me.from_pydata(V, [], F); me.shade_smooth(); me.materials.append(bm); V, F = [], []
            for _ in range(130):
                z = r.uniform(6, 26); a = r.uniform(0, 6.28); L = r.uniform(2.2, 4.8) * (1.2 - z / 40); o_ = np.array([math.cos(a), math.sin(a), 0]); sd = np.array([-o_[1], o_[0], 0])
                for j in range(26): u = (j + 1) / 26; p = o_ * L * u + (0, 0, z - .25 * L * u * u); l = .75 * (1 - .6 * u); [(V.extend([p, p + sg * sd * l * .6 + o_ * .25 + (0, 0, -.1), p + sg * sd * l + o_ * .35 + (0, 0, -.35 * l), p + sg * sd * l * .55 + o_ * .05 + (0, 0, -.12)]), F.append(tuple(range(len(V) - 4, len(V))))) for sg in (-1, 1)]
            m2 = bpy.data.meshes.new('aeste'); m2.from_pydata([tuple(v) for v in V], [], F); m2.materials.append(nm); st.append((me, m2))
        n = 0
        while n < 170:
            x, y = r.uniform(-65, 75), r.uniform(-60, 80); 
            if frei(x, y) or math.hypot(x - 3, y) < 13 or (y < -2 and abs(x) < 26 and y > -40): n += .2; continue
            sc = r.uniform(.8, 1.5); rot = (r.uniform(-.03, .03), r.uniform(-.03, .03), r.uniform(0, 6)); k = r.integers(3); [link(m, (x, y, s.h(x, y) - .1), sc, rot) for m in st[k]]; n += 1
    def strahlen(s, cam, k=.16, dist=(14, 24, 38)):
        s.pl = []
        for i, d in enumerate(dist):
            bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.parent = cam; o.location = (0, 0, -d); o.scale = (d * 1.7, d * 2.6, 1); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; m = bpy.data.materials.new('strahl'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); uv = nd(t, 'ShaderNodeTexCoord').outputs['UV']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(uv, sp.inputs[0]); u, v = sp.outputs[0], sp.outputs[1]
            an = mth(t, 'ARCTAN2', mth(t, 'SUBTRACT', u, -.15), mth(t, 'SUBTRACT', 1.25, v)); cb = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(an, cb.inputs[0]); cb.inputs[1].default_value = i * 3.3; s.t.append((cb.inputs[2], .01)); n = nd(t, 'ShaderNodeTexNoise'); t.links.new(cb.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = 9 + 2 * i; n.inputs['Detail'].default_value = 2
            f = mth(t, 'MULTIPLY', rng_(t, n.outputs[0], .45, .8), mth(t, 'MULTIPLY', rng_(t, v, .1, .9), rng_(t, u, 1.1, .1))); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (1, .72, .40, 1); t.links.new(mth(t, 'MULTIPLY', f, k), e.inputs[1]); a = nd(t, 'ShaderNodeAddShader'); t.links.new(e.outputs[0], a.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], a.inputs[1]); t.links.new(a.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); o.data.materials.append(m); s.pl.append(o)
    def time(s, T):
        for k, v in s.t: k.default_value = T * v
