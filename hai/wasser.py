# Unterwasserwelt: Dunst + Farbabsorption direkt im Material, Lichtnetze (Kaustik), Sonnenstrahlen, Oberfläche, Meeresboden
import bpy, numpy as np, math
from tiere import nd, mth, mixc, noise, rng_, plain
class Wasser:
    def __init__(s, sun=(.35, .25, .9), vis=15., deep=(.0008, .006, .018), mid=(.0035, .048, .095), hi=(.045, .33, .44), E=5.0, floor=-7.5, top=10.):
        s.sun = np.array(sun) / np.linalg.norm(sun); s.vis, s.floor, s.top = vis, floor, top; s.t = []; s.cols = (deep, mid, hi)
        sc = bpy.context.scene; w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs['Scale'].default_value = -1
        c = s.grad(t, d.outputs[0]); b = nd(t, 'ShaderNodeBackground'); lp = nd(t, 'ShaderNodeLightPath'); t.links.new(c, b.inputs[0]); t.links.new(mth(t, 'ADD', mth(t, 'MULTIPLY', lp.outputs['Is Camera Ray'], -2.2), 3.2), b.inputs[1]); o = nd(t, 'ShaderNodeOutputWorld'); t.links.new(b.outputs[0], o.inputs[0])
        l = bpy.data.lights.new('sonne', 'SUN'); l.energy = E; l.color = (.80, 1, .95); l.angle = .10; lo = bpy.data.objects.new('sonne', l); from mathutils import Vector; lo.rotation_euler = Vector(-s.sun).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(lo); s.light = l
    def grad(s, t, d):  # Wasserfarbe in Blickrichtung d
        sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(d, sp.inputs[0]); z = sp.outputs[2]; dt = nd(t, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); t.links.new(d, dt.inputs[0]); dt.inputs[1].default_value = tuple(s.sun)
        c = mixc(t, rng_(t, z, -.55, .22), s.cols[0], s.cols[1]); c = mixc(t, rng_(t, z, .05, .95, 0, .85), c, s.cols[2]); sun = mth(t, 'POWER', mth(t, 'MAXIMUM', dt.outputs['Value'], 0.), 7.); return mixc(t, mth(t, 'MULTIPLY', sun, .8), c, tuple(q * 1.7 for q in s.cols[2]))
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
        f = mth(t, 'SUBTRACT', 1., mth(t, 'EXPONENT', mth(t, 'DIVIDE', cd.outputs['View Distance'], -s.vis))); lp = nd(t, 'ShaderNodeLightPath'); f = mth(t, 'MULTIPLY', f, lp.outputs['Is Camera Ray']); m = nd(t, 'ShaderNodeMixShader'); t.links.new(f, m.inputs[0]); t.links.new(sh, m.inputs[1]); t.links.new(e.outputs[0], m.inputs[2]); o = nd(t, 'ShaderNodeOutputMaterial'); t.links.new(m.outputs[0], o.inputs[0])
    def time(s, T):
        for k, v in s.t: k.default_value = T * v
    def boden(s, seed=3, rocks=60, R=45):
        n = 420; q = np.linspace(-1, 1, n); q = np.sign(q) * np.abs(q)**1.7 * R; X, Y = np.meshgrid(q, q, indexing='ij'); from mathutils import noise as N
        H = np.array([[N.fractal(((x * .07, y * .07, seed)), 1, 2, 4) * 1.5 for y in q[::4]] for x in q[::4]]); from scipy.ndimage import zoom; H = zoom(H, n / H.shape[0], order=3)[:n, :n]; rip = .035 * np.sin((X * .8 + Y * .45 + H * 1.3) * 6.5 + .8 * np.sin(Y * 1.7))
        s.H = lambda x, y: float(H[np.argmin(abs(q - x)), np.argmin(abs(q - y))]) + s.floor; v = np.stack([X, Y, H + rip + s.floor], -1).reshape(-1, 3); i = np.arange(n * n).reshape(n, n); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
        me = bpy.data.meshes.new('boden'); me.from_pydata(v, [], f.tolist()); me.shade_smooth(); o = bpy.data.objects.new('boden', me); bpy.context.collection.objects.link(o)
        def mat(nm, a, b, sc, bump):
            m = bpy.data.materials.new(nm); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']; c = mixc(t, rng_(t, noise(t, g, sc, 3, .65), .35, .65), a, b); p = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(s.caustic(t, c), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .85
            bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .06; t.links.new(noise(t, g, sc * 9, 3, .7), bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); s.finish(t, p.outputs[0]); return m
        me.materials.append(mat('sand', (.20, .17, .12), (.36, .32, .24), .8, .5)); rm = mat('fels', (.05, .06, .05), (.24, .20, .16), 1.6, 1.); r = np.random.default_rng(seed); base = []
        for k in range(5):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6); o = bpy.context.object; me = o.data; vs = np.array([p.co for p in me.vertices])
            from mathutils import Vector
            d = np.array([.72 + .5 * abs(N.fractal(Vector(p) * .9 + Vector((k * 9, 0, 0)), 1.15, 2.1, 5)) + .3 * N.noise(Vector(p) * 1.7 + Vector((0, k * 5, 0))) for p in vs]); me.vertices.foreach_set('co', (vs * d[:, None]).astype('f4').ravel()); me.shade_smooth(); me.materials.append(rm); base.append(me); bpy.data.objects.remove(o)
        for k in range(rocks):
            a, d = r.uniform(0, 6.28), 3 + 34 * r.random()**.7; x, y = d * math.cos(a), d * math.sin(a); z = r.uniform(.25, 1) * (1 + 2.2 * (r.random() < .2)); o = bpy.data.objects.new('fels', base[k % 5]); bpy.context.collection.objects.link(o); o.location = (x, y, s.H(x, y) + z * .1); o.scale = (z * r.uniform(.8, 1.5), z * r.uniform(.8, 1.5), z * r.uniform(.6, 1.1)); o.rotation_euler = (r.uniform(-.3, .3), r.uniform(-.3, .3), r.uniform(0, 6))
    def oberflaeche(s):
        bpy.ops.mesh.primitive_plane_add(size=240, location=(0, 0, s.top)); o = bpy.context.object; m = bpy.data.materials.new('oberfl'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']
        zz = nd(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(g, zz.inputs[0]); cz = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(cz.outputs[0], zz.inputs[1]); s.t.append((cz.inputs[2], 1.0)); n = nd(t, 'ShaderNodeTexNoise'); t.links.new(zz.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = .75; n.inputs['Detail'].default_value = 3; n.inputs['Roughness'].default_value = .5; n.inputs['Distortion'].default_value = .5
        r = rng_(t, mth(t, 'ABSOLUTE', mth(t, 'SUBTRACT', n.outputs[0], .5)),   .13, .0); e = nd(t, 'ShaderNodeEmission'); t.links.new(mixc(t, mth(t, 'POWER', r, 3.2), tuple(q * .42 for q in s.cols[2]), (.30, 1.05, 1.2)), e.inputs[0]); s.finish(t, e.outputs[0]); o.data.materials.append(m); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    def strahlen(s, cam, dist=(9, 16, 26), k=.20):  # Lichtstrahlen: additive Ebenen, folgen der Kamera
        s.pl = []
        for i, d in enumerate(dist):
            bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.parent = cam; o.location = (0, 0, -d); o.scale = (d * 1.6, d * 2.4, 1); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; m = bpy.data.materials.new('strahl'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
            uv = nd(t, 'ShaderNodeTexCoord').outputs['UV']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(uv, sp.inputs[0]); u, v = sp.outputs[0], sp.outputs[1]; an = mth(t, 'ARCTAN2', mth(t, 'SUBTRACT', u, .62), mth(t, 'SUBTRACT', 1.35, v)); cb = nd(t, 'ShaderNodeCombineXYZ'); t.links.new(an, cb.inputs[0]); cb.inputs[1].default_value = i * 3.3; s.t.append((cb.inputs[2], .015))
            n = nd(t, 'ShaderNodeTexNoise'); t.links.new(cb.outputs[0], n.inputs['Vector']); n.inputs['Scale'].default_value = 15 + 3 * i; n.inputs['Detail'].default_value = 2; f = mth(t, 'MULTIPLY', rng_(t, n.outputs[0], .48, .80), rng_(t, v, .12, .95)); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.35, .95, 1, 1); t.links.new(mth(t, 'MULTIPLY', f, k), e.inputs[1])
            a = nd(t, 'ShaderNodeAddShader'); t.links.new(e.outputs[0], a.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], a.inputs[1]); t.links.new(a.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); o.data.materials.append(m)
    def schwebe(s, n=900, R=9, seed=8):  # Schwebeteilchen
        r = np.random.default_rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1); b = bpy.context.object; v0 = np.array([p.co for p in b.data.vertices]); f0 = np.array([tuple(p.vertices) for p in b.data.polygons]); bpy.data.objects.remove(b)
        s.P0 = r.uniform(-1, 1, (n, 3)) * R; sz = .004 + .012 * r.random(n)**3; s.R = R; s.off = (v0[None] * sz[:, None, None]); f = (f0[None] + (np.arange(n) * len(v0))[:, None, None]).reshape(-1, 3); me = bpy.data.meshes.new('schwebe'); me.from_pydata((s.P0[:, None] + s.off).reshape(-1, 3), [], f.tolist()); o = bpy.data.objects.new('schwebe', me); bpy.context.collection.objects.link(o); s.so = o; o.visible_shadow = False
        m = bpy.data.materials.new('sch'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.25, .62, .66, 1); e.inputs[1].default_value = .8; s.finish(t, e.outputs[0]); me.materials.append(m)
    def schweb_t(s, T, c):  # um die Kamera herum wiederholen
        p = s.P0 + np.array([.12 * T, .05 * T, -.06 * T]) + .06 * np.sin(T * .7 + s.P0[:, ::-1] * 3); p = (p - np.array(c) + s.R) % (2 * s.R) - s.R + np.array(c); s.so.data.vertices.foreach_set('co', (p[:, None] + s.off).astype('f4').ravel()); s.so.data.update()
