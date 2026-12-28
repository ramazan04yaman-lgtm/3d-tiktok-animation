# Dschungel: Lichtung bei y = J vor einer dichten Pflanzenwand, dahinter der Fluss (Flussszene bei y = 4 ohne Wand)
import sys, os; sys.path[:0] = ['../anaconda2', '../hydra2', '../rex', '../hai']; import fluss; from fluss import *
J = -11.
class Dschungel(Fluss):
    def boden(s):
        super().boden(); r = np.random.default_rng(21); s.wand, s.vor, s.hoch, s.laub = [], [], [], []; ME = lambda n: [m for m in bpy.data.meshes if m.name.split('.')[0] == n]; ST_, PS, PB, FA = ME('staude'), ME('ps'), ME('pb'), ME('farn'); z_ = [0]
        def obj(me, p, sc, rot, L=None): z_[0] += 1; o = bpy.data.objects.new('dj_%d' % z_[0], me); bpy.context.collection.objects.link(o); o.location = p; o.scale = (sc,) * 3 if np.isscalar(sc) else sc; o.rotation_euler = rot; (L.append(o) if L is not None else None); return o
        def netz_(n, V, F, m, glatt=True): me = bpy.data.meshes.new(n); me.from_pydata([tuple(map(float, v)) for v in V], [], F); me.materials.append(m); me.shade_smooth() if glatt else None; return me
        for o in s.gras:  # freie Bühne und freie Sicht (fest, nicht je Bild)
            x, y = o.location[:2]
            if o.name.startswith('farn') and abs(x) < 9 and -22 < y < J + 2.3: o.hide_render = True
            if o.name.startswith('gras') and abs(x) < 3.4 and J - 2.9 < y < J + .9: o.hide_render = True; continue
            if o.name.startswith('gras') and -20 < y < J + 3: o.scale = tuple(q * .8 for q in o.scale); o.hide_render = r.random() < .45
        for o in s.palm:
            if abs(o.location[0]) < 9.5 and o.location[1] < J + 2: o.hide_render = True
        ri = s.mat('djrinde', (.050, .034, .022), (.15, .105, .065), 1.8, .9, 1., .10, vec='Object', stretch=(3, 3, .6)); s.baum = []
        for k in range(3):
            A, B, H = 44, 34, 13.; V = []
            for i in range(B): z = H * (i / (B - 1))**1.5; V += [((.30 * (1 - .3 * z / H) + .55 * math.exp(-z * 1.5) * max(0, math.cos(2.5 * a + k))**2 + .03 * N.noise((math.cos(a) * 2, math.sin(a) * 2, z * .7 + k * 5)) * 2) * math.cos(a) + .25 * math.sin(z * .4 + k) * z / H, (.30 * (1 - .3 * z / H) + .55 * math.exp(-z * 1.5) * max(0, math.cos(2.5 * a + k))**2 + .03 * N.noise((math.cos(a) * 2, math.sin(a) * 2, z * .7 + k * 5)) * 2) * math.sin(a), z - .2) for a in np.linspace(0, 6.2832, A, endpoint=False)]
            s.baum.append(netz_('djstamm', V, [(i * A + j, i * A + (j + 1) % A, i * A + A + (j + 1) % A, i * A + A + j) for i in range(B - 1) for j in range(A)], ri))
        li = s.mat('liane', (.05, .055, .02), (.12, .12, .045), 3., .8, .5, .03); V, F = [], []
        for u in np.linspace(0, 1, 30): c = (1.6 * u, .15 * math.sin(u * 9), -3.4 * 4 * u * (1 - u) * .55); V += [(c[0], c[1] + .022 * math.cos(a), c[2] + .022 * math.sin(a)) for a in np.linspace(0, 6.283, 6, endpoint=False)]
        lm = netz_('liane', V, [(i * 6 + j, i * 6 + (j + 1) % 6, i * 6 + 6 + (j + 1) % 6, i * 6 + 6 + j) for i in range(29) for j in range(6)], li); w3 = lambda: (0, 0, r.uniform(0, 6.28))
        for i in range(26): x, y = r.uniform(-19, 19), J + r.uniform(3.6, 10); obj(s.baum[i % 3], (x, y, s.h(x, y)), r.uniform(.7, 1.35), w3(), s.wand)
        for i in range(150): x, y = r.uniform(-19, 19), J + 2.7 + 7.5 * r.random()**1.3; obj(ST_[i % 3], (x, y, s.h(x, y) - .05), r.uniform(.55, 1.25), w3(), s.wand)
        for i in range(120): x, y = r.uniform(-17, 17), J + 2.1 + 3.2 * r.random()**1.5; obj(FA[i % len(FA)], (x, y, s.h(x, y) - .03), r.uniform(.5, 1.15), w3(), s.wand)
        for i in range(26): x, y = r.uniform(-19, 19), J + r.uniform(4.5, 11); w = w3(); q = r.uniform(.7, 1.1); [obj(m[i % 3], (x, y, s.h(x, y) - .1), q, w, s.wand) for m in (PS, PB)]
        for i in range(120): obj(ST_[i % 3], (r.uniform(-19, 19), J + r.uniform(4., 10.5), r.uniform(3.6, 9.5)), r.uniform(1.1, 2.3), (r.uniform(-.9, .9), r.uniform(-.9, .9), r.uniform(0, 6.28)), s.wand)
        for i in range(30): obj(lm, (r.uniform(-15, 15), J + r.uniform(3.2, 6), r.uniform(3.2, 6.5)), r.uniform(.7, 1.5), w3(), s.wand)
        for i in range(34): x = r.choice((-1, 1)) * r.uniform(13.5, 18); y = J + r.uniform(-7, 3); obj(ST_[i % 3], (x, y, s.h(x, y)), r.uniform(.6, 1.3), w3(), s.wand)
        for o in s.wand: o.visible_shadow = o.location[1] > J + 2 and abs(o.location[0]) < 16
        for i in range(7): o = obj(ST_[i % 3], (r.uniform(-11, 5), J - r.uniform(5, 13), r.uniform(6.5, 10)), r.uniform(1.2, 2.2), (r.uniform(-1, 1), r.uniform(-1, 1), 0), s.wand); o.visible_camera = o.visible_glossy = o.visible_diffuse = False   # Blätterdach: nur Schattenflecken
        for x, y, k in ((-5.0, -2.1, 0), (-1.2, -2.6, 1), (3.4, -2.2, 2)): obj(s.baum[k], (x, J + y, s.h(x, J + y)), .52, (0, 0, k * 2.), s.vor)
        s.kb = obj(s.baum[1], (1.55, J + .1, s.h(1.55, J)), 1.05, (0, 0, .4)); s.kb.hide_render = True; KM = s.mat('kratz', (.36, .22, .11), (.58, .40, .22), 14., .8, .5, .01); s.kr = []
        for sd in (-1, 1):
            for j in range(4):  # Kratzspuren: schmale Keile vor der Rinde, wachsen von oben nach unten
                V, F = [], []; U = np.linspace(0, 1, 14)
                for i, u in enumerate(U): w = .013 * math.sin(math.pi * min(1, .08 + .95 * u))**.5; c = .02 * math.sin(u * 5 + j + sd); V += [(0, c - w, -.62 * u), (-.014, c, -.62 * u), (0, c + w, -.62 * u)]
                F = [(3 * i + q, 3 * i + q + 1, 3 * i + q + 4, 3 * i + q + 3) for i in range(13) for q in (0, 1)]; o = obj(netz_('kratz', V, F, KM), (0, 0, 0), 1., (0, 0, 0)); o.hide_render = True; s.kr.append((o, sd, j))
        gm = s.mat('djhalm', (.045, .080, .014), (.17, .20, .040), 1.2, .55, 0, trans=.45); arten = []
        for k in range(4):  # hohes grünes Gras
            V, F = [], []
            for i in range(64):
                d = .40 * math.sqrt(r.random()); a = r.uniform(0, 6.28); b = np.array([d * math.cos(a), d * math.sin(a), 0]); h = r.uniform(.55, 1.2); l = r.uniform(0, 6.28); le = np.array([math.cos(l), math.sin(l), 0]); sd = np.array([-le[1], le[0], 0]) * r.uniform(.006, .011); n = len(V); bg = r.uniform(.15, .6)
                for u in (0, .3, .6, .85): c = b + le * h * bg * u * u + (0, 0, h * (u - .25 * bg * u * u)); V += [c - sd * (1 - u * .5), c + sd * (1 - u * .5)]
                V.append(b + le * h * bg + (0, 0, h * (1 - .28 * bg))); F += [(n + 2 * j, n + 2 * j + 1, n + 2 * j + 3, n + 2 * j + 2) for j in range(3)] + [(n + 6, n + 7, n + 8)]
            arten.append(netz_('djhalm', V, F, gm, False))
        for i in range(2500): x, y = r.uniform(-11, 11), J + r.uniform(-6.5, 3.4); o = obj(arten[i % 4], (x, y, s.h(x, y) - .03), r.uniform(.8, 1.2), w3(), s.hoch); o.hide_render = True
        s.hp = np.array([o.location[:2] for o in s.hoch]); s.hz = np.array([o.scale[2] for o in s.hoch]); s.an = False; bm = s.mat('trocken', (.17, .075, .022), (.40, .22, .075), 8., .75, .5, .01, trans=.2, vec='Object')
        for k in range(5):  # großes trockenes Laub
            V, F = [], []; U = np.linspace(0, 1, 9); q = r.uniform(.2, .6)
            for u in U: w = .30 * math.sin(math.pi * u)**.75 + .004; z = q * (2 * u - 1)**2 * .35; V += [(u - .5, -w, z + .5 * w * r.uniform(.4, 1.2)), (u - .5, 0, z), (u - .5, w, z + .5 * w * r.uniform(.4, 1.2))]
            F = [(3 * i + j, 3 * i + j + 1, 3 * i + j + 4, 3 * i + j + 3) for i in range(8) for j in range(2)]; s.__dict__.setdefault('bl', []).append(netz_('trocken', V, F, bm))
        for i in range(620): x, y = r.normal(-1.3, 1.5), J + r.normal(-.2, .9); o = obj(s.bl[i % 5], (x, y, s.h(x, y) + .008 + .035 * r.random()), r.uniform(.07, .19), (r.normal(0, .3), r.normal(0, .3), r.uniform(0, 6.28)), s.laub); o.hide_render = True
        s.lz = [o.location[2] for o in s.laub]; s.an_ = dict(wand=True, vor=True, laub=False); s.zeig(vor=False); return s
    def stimmung(s, name='tag'):
        neu = getattr(s, 'jetzt', '') != name + '_'; super().stimmung(name)
        if neu and name in ('hell', 'gold'): s.light.energy = dict(hell=11., gold=10.)[name]
    def zeig(s, **k):
        for n, v in k.items():
            if s.an_[n] != v: [setattr(o, 'hide_render', not v) for o in getattr(s, n)]; s.an_[n] = v
    def hochgras(s, an, frei=(), h=1., cam=None):  # frei = [(x, y, r, höhe)]; cam = feste Kameraecke der Einstellung
        if not an:
            if s.an: [setattr(o, 'hide_render', True) for o in s.hoch]
            s.an = False; return
        s.an = True; z = s.hz * h
        for x, y, r, q in frei: d = np.hypot(s.hp[:, 0] - x, s.hp[:, 1] - y); z = z * (q + (1 - q) * np.clip((d - r * .6) / (r * .5), 0, 1))
        weg = np.zeros(len(z), bool) if cam is None else np.hypot(s.hp[:, 0] - cam[0], s.hp[:, 1] - cam[1]) < (cam[2] if len(cam) > 2 else 1.6)
        for o, q, a, w in zip(s.hoch, z, s.hz, weg): o.hide_render = bool(w or q < .06); o.scale = (a, a, max(q, .05))
    def kratz(s, an, k=(0., 0.), z=1.95):  # Kratzbaum mit Spuren (Fortschritt links/rechts)
        s.kb.hide_render = not an
        for o, sd, j in s.kr: q = k[0 if sd > 0 else 1]; o.hide_render = not an or q <= .02; a = math.pi + .62 + .36 * sd + (j - 1.5) * .15; o.location = (s.kb.location[0] + .345 * math.cos(a), s.kb.location[1] + .345 * math.sin(a), s.kb.location[2] + z); o.rotation_euler = (0, 0, a - math.pi); o.scale = (1.3, 1.3, max(.03, q))
