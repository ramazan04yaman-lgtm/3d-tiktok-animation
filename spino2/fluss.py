# Kreidezeit-Fluss: Ufer + Wasseroberfläche (aus dem Sumpf) und Unterwasserwelt bei x = UX (weit weg, gleiche Datei)
import sys, os; sys.path[:0] = ['../hydra2', '../rex', '../hai']; import bpy, math, numpy as np
import wald, sumpf; from wald import *; from sumpf import Sumpf; from wasser import Wasser, Blasen; from tiere import plain
UX = 400.; OBEN = 6.5; UNTEN = -5.0  # Unterwasser: Höhe der Oberfläche / des Bodens
STIM = dict(ufer=(((.30, .30, .23), (.085, .19, .27), (1.35, .86, .38)), (-.60, -.55, .42), (1, .80, .55), 6.6, 125.),
            abend=(((.40, .22, .10), (.10, .13, .23), (2.0, .75, .22)), (-.66, -.50, .34), (1, .66, .38), 7.0, 120.),
            unten=(((.004, .030, .034), (.050, .27, .27), (.20, .60, .50)), (-.42, -.50, .76), (.82, 1., .84), 7.6, 24.),
            truebe=(((.022, .040, .024), (.075, .165, .105), (.14, .26, .15)), (-.42, -.50, .76), (.80, 1., .72), 6.4, 9.5))
class Fluss(Sumpf):
    def __init__(s):
        s.vn = []; super().__init__(); s.usun = np.array((-.42, -.50, .76)) / np.linalg.norm((-.42, -.50, .76)); s.floor, s.top = UNTEN, OBEN; s.cols = ((.004, .030, .034), (.02, .13, .14), (.10, .42, .38)); s.gs = []; s.vs = []
    def tief(s, x, y): return max(0., min(1., (x - (1.2 + .9 * math.sin(y * .22) + .5 * N.noise((x * .25, y * .25, 3.)))) / 3.4)) if x < 46 else max(0., 1 - (x - 46) / 4)
    def finish(s, t, sh, extra=None):
        n0 = {n.name for n in t.nodes}; Wald.finish(s, t, sh)
        for n in t.nodes:
            if n.name not in n0 and n.type == 'MATH' and n.operation == 'DIVIDE': s.vn.append(n.inputs[1])
    def caustic(s, t, col):  # Lichtnetze nur unter Wasser (x > 200)
        sun, s.sun = s.sun, s.usun; c = Wasser.caustic(s, t, col); s.sun = sun; g = nd(t, 'ShaderNodeNewGeometry'); sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], sp.inputs[0]); return mixc(t, mth(t, 'GREATER_THAN', sp.outputs[0], 200.), col, c)
    def saeulen(s, r): pass
    def wasser(s):
        src = open(sumpf.__file__).read(); a = src.index('    def wasser(s)'); b = src.index('    def welle(s'); t = src[a:b].replace('150', '230').replace('* 34', '* 75').replace('q + 6', 'q + 8').replace('(.010, .020, .012), (.028, .040, .020)', '(.010, .026, .022), (.024, .050, .038)').replace('(.075, .115, .022)', '(.045, .085, .030)').replace('.56, .64)', '.62, .70)'); g = dict(vars(sumpf)); exec('class Q:\n' + t, g); g['Q'].wasser(s)
    def schilf(s, r):
        Sumpf.schilf(s, r); n = 0; q = [o for o in s.sch if o.data.name.startswith('schilf')]; k = [o for o in s.sch if o.data.name.startswith('kolben')]; [bpy.data.objects.remove(o) for o in k]; s.sch = q
        for o in q:
            while True:
                y = r.uniform(-26, 34); x = r.uniform(-1, 5.5)
                if -.45 < s.h(x, y) < .10 and not -7 < y < 5.0: break
            o.location = (x, y, s.h(x, y) - .05)
        for o in s.ros:
            x, y = r.uniform(3, 22), r.uniform(-16, 24); o.location = (x, y, .012); o.hide_render = -6 < y < 5 and x < 14
    def bauen(s, ca):
        s0 = Wald.boden; src = open(wald.__file__).read()
        patch = open(sumpf.__file__).read(); a = patch.index('    def boden(s)'); b = patch.index('    def wasser(s)'); t = patch[a:b].replace('.replace("range(75)"', '.replace("if math.hypot(x, y) < 21", "if s.h(x, y) < .08 or math.hypot(x, y) < 21").replace("range(75)"').replace('s.h(x, y) < .06 or (-9 < x < 1 and abs(y) < 3.2) or (y < -2 and x < 4 and math.hypot(x + 1, y + 4) < 7)', 's.h(x, y) < .06 or (-16 < x < 3 and -9 < y < 4.5)').replace('math.hypot(x - 4, y) < 20', 'math.hypot(x - 2, y) < 19'); g = dict(vars(sumpf)); exec('class Q:\n' + t, g); g['Q'].boden(s)
        # Unterwasser: Boden, Felsen, versunkene Stämme, Pflanzen, Oberfläche, Schwebeteilchen
        vor = set(bpy.data.objects); Wasser.boden(s, rocks=46, R=48); Wasser.oberflaeche(s); neu = [o for o in bpy.data.objects if o not in vor]
        r = np.random.default_rng(12); st = [m for m in bpy.data.meshes if m.name.startswith('stamm')]
        for i in range(9): a, d = r.uniform(0, 6.28), r.uniform(15, 30); o = bpy.data.objects.new('holz', st[i % len(st)]); bpy.context.collection.objects.link(o); x, y = d * math.cos(a), d * math.sin(a); o.location = (x, y, s.H(x, y) + .3); o.rotation_euler = (1.57 + r.uniform(-.12, .12), 0, r.uniform(0, 6)); o.scale = (.8, .8, .45); neu.append(o)
        V, F = [], []
        for i in range(34):  # Wasserpflanze: lange Bänder
            a, d = r.uniform(0, 6.28), .5 * math.sqrt(r.random()); b = np.array((d * math.cos(a), d * math.sin(a), 0)); H = r.uniform(.8, 2.4); w = r.uniform(.03, .06); l = r.uniform(0, 6.28); k = len(V)
            for j in range(9): u = j / 8; c = b + np.array((.35 * u * math.sin(u * 4 + l), .35 * u * math.cos(u * 3 + l), H * u)); sd = np.array((math.cos(l + u), math.sin(l + u), 0)) * w * (1 - u**3); V += [tuple(c - sd), tuple(c + sd)]
            F += [(k + 2 * j, k + 2 * j + 1, k + 2 * j + 3, k + 2 * j + 2) for j in range(8)]
        me = bpy.data.meshes.new('kraut'); me.from_pydata(V, [], F); me.materials.append(s.mat('kraut', (.020, .060, .018), (.07, .15, .03), 1.5, .6, 0, trans=.4)); s.kraut = []
        for i in range(170): a, d = r.uniform(0, 6.28), 3 + 27 * r.random()**.8; x, y = d * math.cos(a), d * math.sin(a); o = bpy.data.objects.new('kraut', me); bpy.context.collection.objects.link(o); o.location = (x, y, s.H(x, y) - .1); o.rotation_euler = (0, 0, r.uniform(0, 6)); o.scale = (r.uniform(.7, 1.5),) * 3; neu.append(o); s.kraut.append(o)
        for n in bpy.data.materials['sand'].node_tree.nodes:
            if n.type == 'MIX':
                for q in n.inputs:
                    if q.type == 'RGBA' and not q.is_linked: q.default_value = (*[c * .42 for c in q.default_value[:3]], 1)
        for o in neu: o.location.x += UX
        s.kp = np.array([o.location[:2] for o in s.kraut]); H0 = s.H; s.hu = lambda x, y: H0(x - UX, y); h0 = s.h; s.h = lambda x, y: s.hu(x, y) if x > 200 else h0(x, y)
        Wasser.schwebe(s, n=800, R=8); s.sob = s.so; s.strahlen(ca); s.jetzt = None; s.sonne = next(o for o in bpy.data.objects if o.type == 'LIGHT' and o.data.type == 'SUN'); return s
    def stimmung(s, name):
        if s.jetzt == name: return
        s.jetzt = name; c, sun, col, E, vis = STIM[name]
        for q, v in zip(s.hc, c): q.default_value = (*v, 1)
        sun = np.array(sun) / np.linalg.norm(sun); s.hs.default_value = tuple(sun); s.light.energy = E; s.light.color = col; s.sonne.rotation_euler = Vector(-sun).to_track_quat('-Z', 'Y').to_euler(); u = name in ('unten', 'truebe')
        for q in s.vn: q.default_value = -vis
        for q in s.sk: q.default_value = (.13 if name == 'unten' else .05) if u else .15
        for o in s.pl:
            for n in o.data.materials[0].node_tree.nodes:
                if n.type == 'EMISSION': n.inputs[0].default_value = (.35, .95, .85, 1) if u else (1, .74, .44, 1)
        s.sob.hide_render = not u
