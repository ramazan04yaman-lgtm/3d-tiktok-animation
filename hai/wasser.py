# Unterwasserwelt: Dunst + Farbabsorption direkt im Material, Lichtnetze (Kaustik), Sonnenstrahlen, Oberfläche, Meeresboden
import bpy, numpy as np, math
from tiere import nd, mth, mixc, noise, rng_, plain
class Wasser:
    def __init__(s, sun=(.35, .25, .9), vis=15., deep=(.0008, .006, .018), mid=(.0035, .048, .095), hi=(.045, .33, .44), E=5.0, floor=-7.5, top=10.):
        s.sun = np.array(sun) / np.linalg.norm(sun); s.vis, s.floor, s.top = vis, floor, top; s.t = []; s.vs = []; s.gs = []; s.cols = (deep, mid, hi)
        sc = bpy.context.scene; w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs['Scale'].default_value = -1
        c = s.grad(t, d.outputs[0]); b = nd(t, 'ShaderNodeBackground'); lp = nd(t, 'ShaderNodeLightPath'); t.links.new(mixc(t, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', 1., lp.outputs['Is Camera Ray']), .62), c, (.055, .085, .10)), b.inputs[0]); t.links.new(mth(t, 'ADD', mth(t, 'MULTIPLY', lp.outputs['Is Camera Ray'], -2.2), 3.2), b.inputs[1]); o = nd(t, 'ShaderNodeOutputWorld'); t.links.new(b.outputs[0], o.inputs[0])
        l = bpy.data.lights.new('sonne', 'SUN'); l.energy = E; l.color = (.80, 1, .95); l.angle = .10; lo = bpy.data.objects.new('sonne', l); from mathutils import Vector; lo.rotation_euler = Vector(-s.sun).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(lo); s.light = l
    def grad(s, t, d):  # Wasserfarbe in Blickrichtung d
        sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(d, sp.inputs[0]); z = sp.outputs[2]; dt = nd(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); t.links.new(d, dt.inputs[0]); dt.inputs[1].default_value = tuple(s.sun)
        c1 = mixc(t, rng_(t, z, -.55, .22), s.cols[0], s.cols[1]); c2 = mixc(t, rng_(t, z, .05, .95, 0, .85), c1, s.cols[2]); sun = mth(t, 'POWER', mth(t, 'MAXIMUM', dt.outputs['Value'], 0.), 7.); c3 = mixc(t, mth(t, 'MULTIPLY', sun, .8), c2, tuple(q * 1.7 for q in s.cols[2]))
        s.gs += [(c1.node.inputs[6], 0, 1), (c1.node.inputs[7], 1, 1), (c2.node.inputs[7], 2, 1), (c3.node.inputs[7], 2, 1.7)]; return c3
    def stimmung(s, vis=None, cols=None, sun=None, strahl=1):  # Sichtweite + Farben je Szene
        for k in s.vs: k.default_value = -(vis or s.vis)
        for k, i, f in s.gs: k.default_value = (*[q * f for q in (cols or s.cols)[i]], 1)
        s.light.energy = sun or 5.
        for k in s.sk: k.default_value = .20 * strahl
    def caustic(s, t, col):
        g = nd(t, 'ShaderNodeNewGeometry'); sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], sp.inputs[0]); x = mth(t, 'SUBTRACT', sp.outputs[0], mth(t, 'MULTIPLY', sp.outputs[2], s.sun[0] / s.sun[2])); y = mth(t, 'SUBTRACT', sp.outputs[1], mth(t, 'MULTIPLY', sp.outputs[2], s.sun[1] / s.sun[2]))
        cb = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(x, cb.inputs[0]); t.links.new(y, cb.inputs[1]); nz = nd(t, 'ShaderNodeTexNoise'); t.links.new(cb.outputs[0], nz.inputs['Vector']); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 0
        ad = nd(t, 'ShaderNodeVectorMath', operation='MULTIPLY_ADD'); t.links.new(nz.outputs[1], ad.inputs[0]); ad.inputs[1].default_value = (.75,) * 3; t.links.new(cb.outputs[0], ad.inputs[2]); vals = []
        for sc, sp_ in ((1.0, .8), (1.35, 1.0)):
            v = nd(t, 'ShaderNodeTexVoronoi', voronoi_dimensions='3D', feature='F1'); zz = nd(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(ad.outputs[0], zz.inputs[0]); cz = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(cz.outputs[0], zz.inputs[1]); t.links.new(zz.outputs[0], v.inputs['Vector']); v.inputs['Scale'].default_value = sc; s.t.append((cz.inputs[2], sp_ / sc)); vals.append(v.outputs['Distance'])
        k = mth(t, 'POWER', mth(t, 'MULTIPLY', mth(t, 'MULTIPLY', *vals), 1.75), 2.6); nn = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Normal'], nn.inputs[0]); up = rng_(t, nn.outputs[2], -.05, .6); f = mth(t, 'ADD', .58, mth(t, 'MULTIPLY', mth(t, 'MULTIPLY', k, up), 2.4)); f = mth(t, 'MINIMUM', f, 3.4)
        m = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(col, m.inputs[0]); t.links.new(f, m.inputs['Scale']); return m.outputs[0]
    def finish(s, t, sh, extra=None):  # Sicht: exp-Dunst zur Wasserfarbe
        cd = nd(t, 'ShaderNodeCameraData'); g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs['Scale'].default_value = -1; e = nd(t, 'ShaderNodeEmission'); t.links.new(s.grad(t, d.outputs[0]), e.inputs[0])
        f = mth(t, 'SUBTRACT', 1., mth(t, 'EXPONENT', s._v(mth(t, 'DIVIDE', cd.outputs['View Distance'], -s.vis)))); lp = nd(t, 'ShaderNodeLightPath'); f = mth(t, 'MULTIPLY', f, lp.outputs['Is Camera Ray']); m = nd(t, 'ShaderNodeMixShader'); t.links.new(f, m.inputs[0]); t.links.new(sh, m.inputs[1]); t.links.new(e.outputs[0], m.inputs[2]); o = nd(t, 'ShaderNodeOutputMaterial'); t.links.new(m.outputs[0], o.inputs[0])
    def _v(s, o): s.vs.append(o.node.inputs[1]); return o
    def time(s, T):
        for k, v in s.t: k.default_value = T * v
    def tiefer(s, dz):  # Boden absenken
        for o, z in s.bo: o.location.z = z + dz
    def boden(s, seed=3, rocks=60, R=45):
        n = 420; q = np.linspace(-1, 1, n); q = np.sign(q) * np.abs(q)**1.7 * R; X, Y = np.meshgrid(q, q, indexing='ij'); from mathutils import noise as N
        H = np.array([[N.fractal(((x * .07, y * .07, seed)), 1, 2, 4) * 1.5 for y in q[::4]] for x in q[::4]]); from scipy.ndimage import zoom; H = zoom(H, n / H.shape[0], order=3)[:n, :n]; rip = .035 * np.sin((X * .8 + Y * .45 + H * 1.3) * 6.5 + .8 * np.sin(Y * 1.7))
        s.bo = []
        s.H = lambda x, y: float(H[np.argmin(abs(q - x)), np.argmin(abs(q - y))]) + s.floor; v = np.stack([X, Y, H + rip + s.floor], -1).reshape(-1, 3); i = np.arange(n * n).reshape(n, n); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        me = bpy.data.meshes.new('boden'); me.from_pydata(v, [], f.tolist()); me.shade_smooth(); o = bpy.data.objects.new('boden', me); bpy.context.collection.objects.link(o); s.bo.append((o, 0))
        def mat(nm, a, b, sc, bump):
            m = bpy.data.materials.new(nm); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']; c = mixc(t, rng_(t, noise(t, g, sc, 3, .65), .35, .65), a, b); p = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(s.caustic(t, c), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .85
            bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .06; t.links.new(noise(t, g, sc * 9, 3, .7), bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); s.finish(t, p.outputs[0]); return m
        me.materials.append(mat('sand', (.20, .17, .12), (.36, .32, .24), .8, .5)); rm = mat('fels', (.05, .06, .05), (.24, .20, .16), 1.6, 1.); r = np.random.default_rng(seed); base = []
        for k in range(5):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6); o = bpy.context.object; me = o.data; vs = np.array([p.co for p in me.vertices])
            from mathutils import Vector
            d = np.array([.72 + .5 * abs(N.fractal(Vector(p) * .9 + Vector((k * 9, 0, 0)), 1.15, 2.1, 5)) + .3 * N.noise(Vector(p) * 1.7 + Vector((0, k * 5, 0))) for p in vs]); me.vertices.foreach_set('co', (vs * d[:, None]).astype('f4').ravel()); me.shade_smooth(); me.materials.append(rm); base.append(me); s.base = base; bpy.data.objects.remove(o)
        for k in range(rocks):
            a, d = r.uniform(0, 6.28), 3 + 34 * r.random()**.7; x, y = d * math.cos(a), d * math.sin(a); z = r.uniform(.25, 1) * (1 + 2.2 * (r.random() < .2)); o = bpy.data.objects.new('fels', base[k % 5]); bpy.context.collection.objects.link(o); o.location = (x, y, s.H(x, y) + z * .1); o.scale = (z * r.uniform(.8, 1.5), z * r.uniform(.8, 1.5), z * r.uniform(.6, 1.1)); o.rotation_euler = (r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(0, 6)); s.bo.append((o, o.location.z))
    def oberflaeche(s):
        bpy.ops.mesh.primitive_plane_add(size=240, location=(0, 0, s.top)); o = bpy.context.object; m = bpy.data.materials.new('oberfl'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']
        zz = nd(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(g, zz.inputs[0]); cz = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(cz.outputs[0], zz.inputs[1]); s.t.append((cz.inputs[2], 1.0)); n = nd(t, 'ShaderNodeTexNoise'); t.links.new(zz.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = .75; n.inputs['Detail'].default_value = 3; n.inputs['Roughness'].default_value = .5; n.inputs['Distortion'].default_value = .5
        r = rng_(t, mth(t, 'ABSOLUTE', mth(t, 'SUBTRACT', n.outputs[0], .5)),   .13, .0); e = nd(t, 'ShaderNodeEmission'); t.links.new(mixc(t, mth(t, 'POWER', r, 3.2), tuple(q * .34 for q in s.cols[2]), (.30, 1.05, 1.2)), e.inputs[0]); s.finish(t, e.outputs[0]); o.data.materials.append(m); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    def strahlen(s, cam, dist=(9, 16, 26), k=.20):  # Lichtstrahlen: additive Ebenen, folgen der Kamera
        s.pl = []; s.sk = []
        for i, d in enumerate(dist):
            bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.parent = cam; o.location = (0, 0, -d); o.scale = (d * 1.6, d * 2.4, 1); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; m = bpy.data.materials.new('strahl'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
            uv = nd(t, 'ShaderNodeTexCoord').outputs['UV']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(uv, sp.inputs[0]); u, v = sp.outputs[0], sp.outputs[1]; an = mth(t, 'ARCTAN2', mth(t, 'SUBTRACT', u, .62), mth(t, 'SUBTRACT', 1.35, v)); cb = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(an, cb.inputs[0]); cb.inputs[1].default_value = i * 3.3; s.t.append((cb.inputs[2], .015))
            n = nd(t, 'ShaderNodeTexNoise'); t.links.new(cb.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = 15 + 3 * i; n.inputs['Detail'].default_value = 2; f = mth(t, 'MULTIPLY', rng_(t, n.outputs[0], .48, .80), rng_(t, v, .12, .95)); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.35, .95, 1, 1); q = mth(t, 'MULTIPLY', f, k); s.sk.append(q.node.inputs[1]); t.links.new(q, e.inputs[1]); s.pl.append(o)
            a = nd(t, 'ShaderNodeAddShader'); t.links.new(e.outputs[0], a.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], a.inputs[1]); t.links.new(a.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); o.data.materials.append(m)
    def schwebe(s, n=900, R=9, seed=8):  # Schwebeteilchen
        r = np.random.default_rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1); b = bpy.context.object; v0 = np.array([p.co for p in b.data.vertices]); f0 = np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b)
        s.P0 = r.uniform(-1, 1, (n, 3)) * R; sz = .004 + .012 * r.random(n)**3; s.R = R; s.off = (v0[None] * sz[:, None, None]); f = (f0[None] + (np.arange(n) * len(v0))[:, None, None]).reshape(-1, 3); me = bpy.data.meshes.new('schwebe'); me.from_pydata((s.P0[:, None] + s.off).reshape(-1, 3), [], f.tolist()); o = bpy.data.objects.new('schwebe', me); bpy.context.collection.objects.link(o); s.so = o; o.visible_shadow = False
        m = bpy.data.materials.new('sch'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.25, .62, .66, 1); e.inputs[1].default_value = .8; s.finish(t, e.outputs[0]); me.materials.append(m)
    def schweb_t(s, T, c):  # um die Kamera herum wiederholen
        p = s.P0 + np.array([.12 * T, .05 * T, -.06 * T]) + .06 * np.sin(T * .7 + s.P0[:, ::-1] * 3); p = (p - np.array(c) + s.R) % (2 * s.R) - s.R + np.array(c); s.so.data.vertices.foreach_set('co', (p[:, None] + s.off).astype('f4').ravel()); s.so.data.update()
    def eis(s, n=26, seed=4):  # Eisschollen an der Oberfläche
        m = plain('eis', s, (.55, .78, .86), .25, caust=False); r = np.random.default_rng(seed); s.eo = []
        for k in range(n):
            me = s.base[k % 5].copy(); me.materials.clear(); me.materials.append(m); o = bpy.data.objects.new('eis', me); bpy.context.collection.objects.link(o); z = r.uniform(1.5, 5); o.location = (r.uniform(-32, 32), r.uniform(-4, 30), s.top - .1); o.scale = (z, z * r.uniform(.7, 1.2), z * r.uniform(.3, .8)); o.rotation_euler = (0, 0, r.uniform(0, 6)); s.eo.append(o)
class Blasen:  # Luftblasen: Strom hinter einem Punkt / Explosion
    def __init__(s, W, n=260, seed=2):
        r = np.random.default_rng(seed); s.n = n; s.r = r.random((n, 5)); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2); b = bpy.context.object; s.v = np.array([p.co for p in b.data.vertices]); f = np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b)
        me = bpy.data.meshes.new('blasen'); me.from_pydata(np.zeros((n * len(s.v), 3)), [], (f[None] + (np.arange(n) * len(s.v))[:, None, None]).reshape(-1, 3).tolist()); me.shade_smooth(); s.o = bpy.data.objects.new('blasen', me); bpy.context.collection.objects.link(s.o); s.o.visible_shadow = False
        m = bpy.data.materials.new('bl'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); lw = nd(t, 'ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.35, .85, .95, 1); e.inputs[1].default_value = 1.1; x = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'ADD', mth(t, 'POWER', lw.outputs[1], 2.5), .10), x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); W.finish(t, x.outputs[0]); me.materials.append(m)
    def _put(s, p, z): s.o.data.vertices.foreach_set('co', (p[:, None] + s.v[None] * z[:, None, None]).astype('f4').ravel()); s.o.data.update(); s.o.hide_render = False
    def strom(s, src, t, life=1.6, spread=.35, size=.03):  # src(t) -> Ort zur Zeit t
        r = s.r; ag = ((t / life + r[:, 0]) % 1) * life; p = np.array([src(t - a) for a in ag]) + (r[:, 1:4] - .5) * spread * (1 + ag[:, None] * 1.5); p[:, 2] += ag**1.3 * .9; s._put(p, size * (.3 + r[:, 4]**3 * 1.6) * np.clip(ag * 8, 0, 1) * np.clip((life - ag) * 4, 0, 1))
    def knall(s, c, t, v=5., size=.05):
        r = s.r; d = r[:, 1:4] - .5; d /= np.linalg.norm(d, axis=1)[:, None]; p = np.array(c) + d * (v * r[:, 0:1]**.6 * (1 - np.exp(-2.2 * max(t, 0))) / 2.2); p[:, 2] += max(t, 0)**1.2 * (.5 + r[:, 4]); s._put(p, size * (.25 + r[:, 4]**3 * 2) * (1. if t > 0 else 0.))
class Blut:  # weiche Wolken, immer zur Kamera gedreht
    def __init__(s, W, n=14):
        s.o = []; m = bpy.data.materials.new('wolke'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); tc = nd(t, 'ShaderNodeTexCoord'); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']; sp = nd(t, 'ShaderNodeVectorMath', operation='LENGTH'); t.links.new(tc.outputs['Object'], sp.inputs[0]); f = mth(t, 'MULTIPLY', rng_(t, sp.outputs['Value'], .5, .05), rng_(t, noise(t, g, 2.6, 5, .6), .38, .72)); s.k = nd(t, 'ShaderNodeValue'); s.k.outputs[0].default_value = .7
        e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.085, .004, .006, 1); x = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'MULTIPLY', f, s.k.outputs[0]), x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0])
        for i in range(n): bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; o.data.materials.append(m); s.o.append(o)
    def setze(s, ps, sz, cam, k=.7):
        s.k.outputs[0].default_value = k
        for i, o in enumerate(s.o): o.hide_render = i >= len(ps); o.rotation_euler = cam.rotation_euler; (setattr(o, 'location', ps[i]), setattr(o, 'scale', (sz[i],) * 3)) if i < len(ps) else None
class Schwarm:  # kleine Fische als Instanzen
    def __init__(s, W, n=130, seed=6):
        r = np.random.default_rng(seed); s.r = r.normal(size=(n, 3)); s.q = r.random((n, 3)); X = np.linspace(0, 1, 9); prof = [.01, .10, .15, .16, .14, .10, .06, .03, .03]; v, f = [], []
        for x, p in zip(X, prof): v += [(x - .4, .42 * p * math.cos(a), p * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 10, endpoint=False)]
        for i in range(8): f += [(i * 10 + j, i * 10 + (j + 1) % 10, i * 10 + 10 + (j + 1) % 10, i * 10 + 10 + j) for j in range(10)]
        b = len(v); v += [(.56, 0, 0), (.82, 0, .19), (.74, 0, 0), (.82, 0, -.19), (.0, 0, .13), (.2, 0, .26), (.3, 0, .11)]; f += [(b, b + 1, b + 2), (b, b + 2, b + 3), (b + 4, b + 5, b + 6)]; me = bpy.data.meshes.new('fisch'); me.from_pydata(v, [], f); me.shade_smooth(); me.materials.append(plain('fisch', W, (.42, .50, .54), .22)); s.o = []
        for i in range(n): o = bpy.data.objects.new('fisch', me); bpy.context.collection.objects.link(o); s.o.append(o)
    def pose(s, c, t, R=(3, 2, 1.6), yaw=0., flucht=None, sz=.5):
        for i, o in enumerate(s.o):
            r, q = s.r[i], s.q[i]; p = np.array(c) + r * R * .6 + .25 * np.sin(t * (1 + q) * 1.6 + q * 6.3); y = yaw + .25 * math.sin(t * 2 + q[0] * 6)
            if flucht is not None:
                fp, k = flucht; d = p - np.array(fp); L = np.linalg.norm(d) + .1; p = p + d / L * k * (2.2 + 2 * q[1]); y = y + (math.atan2(-d[1], -d[0]) - y) * min(1, k * 1.5)
            o.location = p; o.scale = (sz * (.7 + .6 * q[2]),) * 3; o.rotation_euler = (0, .15 * math.sin(q[1] * 6), y + .22 * math.sin(t * 22 + q[2] * 6)); o.hide_render = False
