# Fisch (biegsam), Tropfen/Spritzer, Leuchtpunkte, Druckwellen
import sys; sys.path.insert(0, '../hydra2'); from tier import *; from extra import Tropfen; from krake import glut; from wald import Wolken, Splitter
norm = lambda v: v / (np.linalg.norm(v) + 1e-9)
class Fisch:  # Quastenflosser, 1,5 m
    def __init__(s, W):
        V, F = [], []; X = np.linspace(0, 1.32, 34); H = np.interp(X, [0, .06, .2, .45, .75, 1.05, 1.32], [.01, .09, .17, .215, .17, .10, .05]); B = np.interp(X, [0, .06, .2, .45, .75, 1.05, 1.32], [.01, .06, .10, .115, .085, .045, .015]); n = 18
        for x, h, b in zip(X, H, B): V += [(x - .6, b * cos(a), h * sin(a)) for a in np.linspace(0, 2 * pi, n, endpoint=False)]
        F += [(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(33) for j in range(n)]; nk = len(V)
        def flosse(P, th=.008):
            b = len(V); k = len(P); V.extend([(x, y + th, z) for x, y, z in P]); V.extend([(x, y - th, z) for x, y, z in P]); F.append(tuple(range(b, b + k))); F.append(tuple(range(b + k, b + 2 * k))[::-1]); F.extend((b + i, b + k + i, b + k + (i + 1) % k, b + (i + 1) % k) for i in range(k))
        flosse([(.66, 0, 0)] + [(.70 + .30 * cos(a), 0, .30 * sin(a)) for a in np.linspace(-1.35, 1.35, 13)]); flosse([(-.18, 0, .19), (-.10, 0, .38), (.10, 0, .36), (.12, 0, .18)]); flosse([(.30, 0, .13), (.38, 0, .30), (.52, 0, .28), (.54, 0, .09)]); flosse([(.24, 0, -.14), (.32, 0, -.30), (.46, 0, -.28), (.48, 0, -.10)])
        for sd in (-1, 1): flosse([(-.22, sd * .09, -.06), (-.10, sd * .22, -.20), (.06, sd * .26, -.24), (.10, sd * .20, -.16), (-.10, sd * .09, -.08)])
        s.v = A3(V); z = s.v[:, 2]; x = s.v[:, 0]; m = bpy.data.materials.new('fisch'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); re = attr(t, 'rest').outputs['Vector']; pa = attr(t, 'pat').outputs['Fac']; vo = nd(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); mp = nd(t, 'ShaderNodeVectorMath', operation='MULTIPLY'); t.links.new(re, mp.inputs[0]); mp.inputs[1].default_value = (1, .3, 1.3); t.links.new(mp.outputs[0], vo.inputs['Vector']); vo.inputs['Scale'].default_value = 17; n1 = noise(t, re, 5, 3, .6)
        c = mixc(t, rng_(t, pa, -.6, .1), (.80, .72, .52), (.46, .48, .38)); c = mixc(t, rng_(t, pa, .1, .7), c, (.10, .17, .19)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, n1, .55, .65), .6), c, (.55, .40, .14)); c = mixc(t, rng_(t, vo.outputs[0], .10, .0), c, (.03, .03, .025)); p = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(W.caustic(t, c), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .22; p.inputs['Metallic'].default_value = .25; bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .01; t.links.new(vo.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0])
        s.o = netz('fischo', V, F, m, dict(rest=s.v, pat=z / .2)); s.au = []; am = plain('fischauge', W, (.01, .01, .01), .08)
        for sd in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=.026); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(am); s.au.append((o, A3(-.47, sd * .072, .045)))
        s.weg()
    def weg(s): s.o.hide_render = True; [setattr(o, 'hide_render', True) for o, _ in s.au]
    def pose(s, p, kopf, up=(0, 0, 1), t=0., zapp=.25, tempo=9., sc=1.):  # kopf = Blickrichtung
        d = -norm(A3(kopf)); u = A3(up); u = norm(u - d * (u @ d)); y = np.cross(u, d); R = np.stack([d, y, u], 1); s.R, s.p = R, A3(p); f = lambda v: np.stack([v[:, 0], v[:, 1] + zapp * (.25 + np.clip(v[:, 0] + .6, 0, 2))**1.5 * np.sin(v[:, 0] * 3.2 - t * tempo) * .8, v[:, 2]], 1) * sc
        s.o.data.vertices.foreach_set('co', (f(s.v) @ R.T + p).astype('f4').ravel()); s.o.data.update(); s.o.hide_render = False
        for o, q in s.au: o.location = f(q[None])[0] @ R.T + p; o.scale = (sc,) * 3; o.hide_render = False
class Ringe:  # Druckwellen im Wasser
    def __init__(s, W, n=6, col=(.25, 1., .75)):
        m = bpy.data.materials.new('ring'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); k = nd(t, 'ShaderNodeObjectInfo'); e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = 1.6; x = nd(t, 'ShaderNodeMixShader'); t.links.new(k.outputs['Alpha'], x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); V, F = [], []; rohr(V, F, [(0, cos(a), sin(a)) for a in np.linspace(-.95, .95, 40)], np.full(40, .012), 6); s.o = []
        me = bpy.data.meshes.new('ring'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(m)
        for i in range(n): o = bpy.data.objects.new('ring', me); bpy.context.collection.objects.link(o); o.visible_shadow = False; s.o.append(o)
        s.weg()
    def weg(s): [setattr(o, 'hide_render', True) for o in s.o]
    def setze(s, i, c, d, r, a): o = s.o[i]; o.location = c; o.rotation_euler = Vector(d).to_track_quat('X', 'Z').to_euler(); o.scale = (r,) * 3; o.color = (1, 1, 1, a); o.hide_render = a < .02
