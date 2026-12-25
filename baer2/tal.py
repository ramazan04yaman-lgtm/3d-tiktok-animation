# Waldtal im Miozän: Lichtung, hohes Gras (zuschaltbar), Felsen, ferne Hügel
import sys, os; sys.path[:0] = ['../rex', '../hai']; import bpy, math, numpy as np
from wald import *; from tiere import plain
class Tal(Wald):
    def stimmung(s, name='tag'):
        if name not in ('abend', 'morgen'): return Wald.stimmung(s, name)
        if getattr(s, 'jetzt', None) == name: return
        Wald.stimmung(s, 'drama' if name == 'abend' else 'tag'); s.jetzt = name; sun = np.array((.24, -.74, .46) if name == 'abend' else (.52, -.62, .36)); sun /= np.linalg.norm(sun); s.hs.default_value = tuple(sun); s.so.rotation_euler = Vector(-sun).to_track_quat('-Z', 'Y').to_euler()
    def bauen(s, ca):
        s.strahlen(ca); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4); o = bpy.context.object; ico = o.data.copy(); bpy.data.objects.remove(o)  # Bediener-Aufrufe zuerst: später kosten sie Sekunden
        q = open(sys.modules['wald'].__file__).read(); a = q.index('    def boden('); b = q.index('    def strahlen('); t = q[a:b]
        for x, y in (('range(75)', 'range(0)'), ('bpy.data.objects.new(me.name, me)', 'bpy.data.objects.new(me.name + "_%d" % nr(), me)'), ('range(2600): d = 27', 'range(9000): d = 25'), ('* .008; k = len(V)', '* .0027; k = len(V)'), ('range(110)', 'range(210)'), ('r.uniform(.6, 1.5), (0, 0, r.uniform(0, 6)))', 'r.uniform(.45, 1.0), (0, 0, r.uniform(0, 6)))')): assert x in t, x; t = t.replace(x, y)
        g = dict(vars(sys.modules['wald'])); g['nr'] = nr; exec('class Q:\n' + t, g); g['Q'].boden(s, frei=lambda x, y: math.hypot(x, y) < 11 or r0.random() < .45, farne=2200, seed=9); r = np.random.default_rng(5)
        for o in list(s.busch): bpy.data.objects.remove(o)
        gm = s.mat('halm', (.10, .090, .028), (.33, .25, .095), 1.3, .6, 0, trans=.4); arten = []
        for k in range(4):  # hohes, trockenes Gras mit Rispen
            V, F = [], []
            for i in range(70):
                d = .42 * math.sqrt(r.random()); a = r.uniform(0, 6.28); b = np.array([d * math.cos(a), d * math.sin(a), 0]); h = r.uniform(.55, 1.15); l = r.uniform(0, 6.28); le = np.array([math.cos(l), math.sin(l), 0]); sd = np.array([-le[1], le[0], 0]) * .0055; n = len(V); bg = r.uniform(.12, .5)
                for u in (0, .35, .7, .92): c = b + le * h * bg * u * u + (0, 0, h * (u - .2 * bg * u * u)); V += [c - sd * (1 - u * .5), c + sd * (1 - u * .5)]
                F += [(n + 2 * j, n + 2 * j + 1, n + 2 * j + 3, n + 2 * j + 2) for j in range(3)]
                if i % 3 == 0:
                    for q in range(7): u = .80 + .035 * q; c = b + le * h * bg * u * u + (0, 0, h * (u - .2 * bg * u * u)); w = r.uniform(0, 6.28); e = np.array([math.cos(w), math.sin(w), 1.2]) * .035; g = np.cross(e, (0, 0, 1)); g = g / np.linalg.norm(g) * .007; m = len(V); V += [c, c + e * .5 + g, c + e, c + e * .5 - g]; F.append((m, m + 1, m + 2, m + 3))
            me = bpy.data.meshes.new('halm'); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(gm); arten.append(me)
        s.hoch = []
        for i in range(3300):
            d = 20 * math.sqrt(r.random()); a = r.uniform(0, 6.283); x, y = d * math.cos(a), d * math.sin(a); o = bpy.data.objects.new('halm_%d' % nr(), arten[i % 4]); bpy.context.collection.objects.link(o); o.location = (x, y, s.h(x, y) - .03); o.rotation_euler = (0, 0, r.uniform(0, 6)); o.scale = (r.uniform(.8, 1.2),) * 3; o.hide_render = True; s.hoch.append(o)
        s.hp = np.array([o.location[:2] for o in s.hoch]); s.hz = np.array([o.scale[2] for o in s.hoch])
        for i in range(260):  # einzelne Büschel auf der Lichtung
            d = 6 + 24 * r.random(); a = r.uniform(0, 6.283); x, y = d * math.cos(a), d * math.sin(a); o = bpy.data.objects.new('halmr_%d' % nr(), arten[i % 4]); bpy.context.collection.objects.link(o); o.location = (x, y, s.h(x, y) - .03); o.rotation_euler = (0, 0, r.uniform(0, 6)); o.scale = (r.uniform(.4, .8),) * 3
        s.gras = [o for o in bpy.data.objects if o.name.startswith(('gras', 'farn', 'halmr'))]; s.gp = np.array([o.location[:2] for o in s.gras]); s.gw = np.zeros(len(s.gras), bool); s.nr = np.array([3.4 if o.name.startswith('farn') else 1.7 for o in s.gras])
        fm = s.mat('fels', (.10, .095, .085), (.27, .255, .22), 1.8, .9, 1., .08, vec='Object'); s.fels = []
        for i in range(34):
            o = bpy.data.objects.new('fels_%d' % i, ico.copy()); bpy.context.collection.objects.link(o); q = r.uniform(0, 50)
            for v in o.data.vertices: p = Vector(v.co); v.co = p * (1 + .32 * N.noise(p * 1.1 + Vector((q, 0, 0))) + .12 * N.noise(p * 3 + Vector((q, 5, 0))))
            o.data.shade_smooth(); o.data.materials.append(fm); d = r.uniform(8, 26); a = r.uniform(0, 6.283); x, y = d * math.cos(a), d * math.sin(a); k = r.uniform(.25, .9) * (1 + d / 26); o.scale = (k, k * r.uniform(.7, 1.2), k * .7); o.rotation_euler = (0, 0, q); o.location = (x, y, s.h(x, y) + .05 * k); s.fels.append(o)
        n, m = 180, 12; V = []
        for j in range(m):
            for i in range(n): a = i / n * 6.2832; d = 105 + j * 14; V.append((d * math.cos(a), d * math.sin(a), -6 + (j / (m - 1))**1.1 * (30 + 26 * N.noise((math.cos(a) * 2.1, math.sin(a) * 2.1, 1.)) + 9 * N.noise((math.cos(a) * 7, math.sin(a) * 7, j * .3)))))
        F = [(j * n + i, j * n + (i + 1) % n, j * n + n + (i + 1) % n, j * n + n + i) for j in range(m - 1) for i in range(n)]; me = bpy.data.meshes.new('huegel'); me.from_pydata(V, [], F); me.shade_smooth(); o = bpy.data.objects.new('huegel', me); bpy.context.collection.objects.link(o); me.materials.append(s.mat('huegel', (.030, .050, .020), (.075, .085, .035), .12, .95, 0)); o.visible_shadow = False
        for o in bpy.data.objects:
            if o.name.startswith(('stamm', 'aeste')): o.visible_shadow = 25 < math.degrees(math.atan2(o.location[1], o.location[0])) % 360 < 135
        s.an = False; return s
    def hochgras(s, an, cl=None, frei=()):  # frei = [(x, y, r, höhe)]: niedergedrückt; nahe der Kamera weg
        if not an:
            if s.an: [setattr(o, 'hide_render', True) for o in s.hoch]
            s.an = False; return
        s.an = True; weg = np.hypot(*(s.hp - np.array(cl[:2])).T) < 1.5; z = s.hz.copy()
        for x, y, r, h in frei: d = np.hypot(s.hp[:, 0] - x, s.hp[:, 1] - y); z *= h + (1 - h) * np.clip((d - r * .6) / (r * .5), 0, 1)
        for o, w, q, a in zip(s.hoch, weg, z, s.hz): o.hide_render = bool(w); o.scale = (a, a, max(q, .05))
r0 = np.random.default_rng(3)
_z = [0]
def nr(): _z[0] += 1; return _z[0]  # eindeutige Namen: Anlegen bleibt schnell
