# Sechs Hintergründe, je Szene ein anderer. Erwartet figur.py (mat, mesh, rohr, kugel, fels, koralle ...) und rng
KU = {}
def in_gruppe(n, f):
    vor = set(sc.objects); f(); KU[n] = [o for o in sc.objects if o not in vor]
KM = {k: mat('ku_' + k, c, .45, emit=e) for k, c, e in (('blau', (.06, .50, 1), .8), ('pink', (1, .10, .48), .55), ('orange', (1, .36, .03), .45), ('gelb', (1, .75, .08), .4), ('lila', (.48, .10, 1), .75), ('tuerkis', (.04, .95, .75), .7), ('gruen', (.10, .62, .12), .15), ('rot', (.95, .04, .04), .5), ('creme', (.90, .82, .66), .08), ('glut', (1, .28, .02), 4.))}
holz = mat('holz', (.30, .15, .065), .8, bump=.7, bs=9); holz2 = mat('holz2', (.17, .085, .045), .85, bump=.7, bs=9); stein = mat('stein', (.10, .11, .17), .85, bump=.7, bs=5); schlot_ = mat('schlot', (.13, .085, .085), .9, bump=.9, bs=7)
def tang(x, y, h, M, s):
    r = np.random.default_rng(s); u = np.linspace(0, 1, 26); a = r.uniform(0, 3); b = .13 * (1 - .75 * u) * (1 + .35 * np.sin(u * 30)); cx = x + .30 * np.sin(u * 5 + a) * u; cy = y + .12 * np.cos(u * 4 + a) * u; P = np.stack([np.stack([cx - b, cy, -2 + h * u], -1), np.stack([cx, cy - .04, -2 + h * u], -1), np.stack([cx + b, cy, -2 + h * u], -1)], 1); mesh('tang', *gitter(P), M)
def schwamm(x, y, h, w, M):  # Röhrenschwamm
    pr = [(w * .55, 0), (w * .7, .4), (w * .85, .85), (w, 1), (w * .88, 1.03), (w * .72, .97), (w * .5, .55)]; f = np.linspace(0, 2 * np.pi, 24, False); mesh('schwamm', *gitter(np.array([[(x + a * math.cos(q), y + a * math.sin(q), -2.05 + h * z) for q in f] for a, z in pr]), True), M, sub=1)
def faecher(x, y, h, M, s):  # Fächerkoralle
    r = np.random.default_rng(s)
    def ast(p, a, l, d):
        q = p + Vector((math.sin(a) * l, .02, math.cos(a) * l)); rohr([p, p.lerp(q, .5), q], [.045 * h * .72**d, .04 * h * .72**d, .034 * h * .72**d], M, 6)
        if d < 4: [ast(q, a + v + r.uniform(-.1, .1), l * .80, d + 1) for v in (-.42, .38)]
    ast(Vector((x, y, -2.05)), 0, h * .32, 0)
def riff():
    for k, (x, y, h, m) in enumerate(((-4.6, 3.6, 3.6, 'gruen'), (-4.1, 4.0, 4.6, 'gruen'), (-3.7, 3.4, 2.9, 'gruen'), (2.3, 4.2, 4.2, 'gruen'), (2.8, 3.8, 3.2, 'gruen'), (.4, 5.2, 3.6, 'gruen'), (-6.0, 4.5, 4.4, 'gruen'))): tang(x, y, h, KM[m], k)
    faecher(-2.6, 2.6, 2.1, KM['pink'], 1); faecher(1.9, 2.8, 1.7, KM['orange'], 2); koralle((-1.3, 3.0, -2), 1.2, KM['blau'], 1); koralle((3.3, 2.2, -2), 1.0, KM['gelb'], 4)
    for x, y, h, w_, m in ((-3.4, 1.9, .9, .24, 'gelb'), (-3.0, 2.1, 1.3, .27, 'gelb'), (.7, 3.4, 1.2, .30, 'lila'), (1.15, 3.2, .8, .24, 'lila'), (-4.9, 2.2, 1.1, .3, 'lila'), (4.2, 2.8, 1.3, .32, 'pink')): schwamm(x, y, h, w_, KM[m])
def wrack():
    X = np.linspace(-6.4, 4.2, 12); f = lambda x: math.sqrt(max(.02, 1 - ((x + 1.1) / 6.3)**2)); prof = lambda x, a: Vector((x + .12 * (a - 1), 5.4 + 1.9 * f(x) * math.cos(a) * .9, -1.9 + 3.3 * (.35 + .65 * f(x)) * (1 - math.sin(a)) - .15))
    for x in X: rohr([prof(x, a) for a in np.linspace(2.95, 1.45, 9)], [.11] * 9, holz2, 8)
    r = np.random.default_rng(8)
    for j, a in enumerate(np.linspace(2.9, 1.6, 9)):
        x0 = -6.4
        while x0 < 4.0:
            x1 = min(4.2, x0 + r.uniform(1.4, 3.2))
            if r.random() > .20: q = np.linspace(x0 + .03, x1 - .03, 8); o = mesh('planke', *gitter(np.array([[prof(x, a - .068), prof(x, a + .068)] for x in q])), holz); m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = .09
            x0 = x1
    rohr([(-1.6, 5.8, -1), (-1.3, 5.6, 2.2), (-.85, 5.4, 4.9)], [.16, .13, .09], holz2, 10); rohr([(-2.9, 5.3, 3.0), (.7, 5.2, 3.75)], [.08, .08], holz2, 8); rohr([(1.8, 5.8, -1), (2.3, 5.6, 2.6)], [.14, .10], holz2, 10)
    S_ = np.array([[(-2.7 + 3.1 * u + .1 * math.sin(v * 5), 5.15 - .35 * math.sin(v * 3.1), 3.0 + .65 * u - (1.6 + .35 * math.sin(u * 11) + .2 * math.sin(u * 23)) * v) for u in np.linspace(0, 1, 30)] for v in np.linspace(0, 1, 12)]); mesh('segel', *gitter(S_), KM['creme'])
    for x in (-3.4, -1.2, 1.0): kugel(prof(x, 2.55) + Vector((0, -.08, 0)), .19, KM['gelb'], (1, .4, 1), 20)
    koralle((-3.2, 2.7, -2), .8, KM['tuerkis'], 3); schwamm(2.6, 2.6, .9, .25, KM['orange']); schwamm(2.95, 2.7, .6, .2, KM['orange']); bpy.ops.mesh.primitive_cube_add(size=1, location=(-.2, 3.2, -1.75)); o = bpy.context.object; o.scale = (.85, .55, .5); o.rotation_euler = (.1, .08, .4); o.data.materials.append(holz)
def hoehle():
    F_ = np.linspace(-.35, math.pi + .35, 60); P = []
    for a in F_:
        c = np.array([-.9 + 4.6 * math.cos(a), 4.2, -1.6 + 5.2 * math.sin(a)]); n = np.array([math.cos(a), 0, math.sin(a)]); P.append([c + (n * math.cos(b) * 1.25 + np.array([0, 1, 0]) * math.sin(b) * 1.5) * (1 + .55 * noise.noise(Vector((c * .55 + n * math.cos(b) * .9 + np.array([0, math.sin(b), 0]))))) for b in np.linspace(0, 2 * np.pi, 40, False)])
    mesh('bogen', *gitter(np.array(P), True), stein, sub=1); r = np.random.default_rng(6)
    for k in range(20):  # Kristalle an Wand und Boden
        a = r.uniform(.05, math.pi - .05) if k < 11 else 0; b = Vector((-.9 + 3.5 * math.cos(a), 3.2, -1.6 + 4.1 * math.sin(a))) if k < 11 else Vector((r.choice([r.uniform(-4.6, -2.2), r.uniform(1.0, 3.4)]), r.uniform(2.0, 3.4), -2.05)); d = Vector((-math.cos(a), -.5, -math.sin(a))) if k < 11 else Vector((0, 0, 1)); M = KM[('lila', 'tuerkis', 'pink')[k % 3]]
        for q in range(4): e = (d + Vector(r.uniform(-.45, .45, 3))).normalized(); l = r.uniform(.35, .95); o = rohr([b, b + e * l * .75, b + e * l], [.09, .085, .004], M, 6); o.modifiers.clear(); o.data.polygons.foreach_set('use_smooth', [False] * len(o.data.polygons))
def schlote():
    for x, y, h, w_ in ((-3.6, 3.8, 3.6, .75), (-2.2, 5.2, 4.6, .85), (2.2, 4.4, 3.1, .7), (.6, 6.4, 3.8, .8)):
        u = np.linspace(0, 1, 26); P = np.array([[(x + .25 * math.sin(v * 4 + x) + w_ * (1.25 - .85 * v) * (1 + .55 * noise.noise(Vector((x + math.cos(a), y + math.sin(a), v * h * 1.4)))) * math.cos(a), y + w_ * (1.25 - .85 * v) * (1 + .55 * noise.noise(Vector((x + math.cos(a), y + math.sin(a), v * h * 1.4)))) * math.sin(a), -2.1 + h * v) for a in np.linspace(0, 2 * np.pi, 30, False)] for v in u]); mesh('schlot', *gitter(P, True), schlot_); kugel((x + .25 * math.sin(4 + x), y, -2.1 + h), w_ * .36, KM['glut'], (1, 1, .45), 20)
        l = bpy.data.lights.new('gl', 'POINT'); l.energy = 130; l.color = (1, .40, .10); l.shadow_soft_size = .3; o = bpy.data.objects.new('gl', l); sc.collection.objects.link(o); o.location = (x, y - .7, -1.5 + h)
    r = np.random.default_rng(2)
    for k in range(26): x = r.choice([r.normal(-3.0, .5), r.normal(1.9, .5)]); y = r.uniform(2.1, 3.0); h = r.uniform(.6, 1.7); w_ = r.uniform(-.2, .2); rohr([(x, y, -2.05), (x + w_ * .4, y, -2 + h * .5), (x + w_, y, -2 + h)], [.055] * 3, KM['creme'], 8); kugel((x + w_, y, -2 + h + .06), .095, KM['rot'], (1.7, 1.2, 3.0), 14)
def garten():
    for k, (x, y, h, m) in enumerate(((-3.0, 2.6, 2.3, 'pink'), (-4.6, 3.6, 2.9, 'lila'), (2.1, 3.0, 2.0, 'pink'), (.2, 4.6, 2.6, 'lila'))): faecher(x, y, h, KM[m], k + 5)
    for x, y, h, w_, m in ((-1.7, 3.2, 1.0, .28, 'tuerkis'), (-1.3, 3.0, .7, .22, 'tuerkis'), (1.2, 3.0, .9, .26, 'gelb'), (3.0, 2.2, 1.0, .28, 'blau')): schwamm(x, y, h, w_, KM[m])
QU = []
def quallen():
    for k, (x, y, z, r_, c) in enumerate(((-3.0, 3.2, 3.0, .62, (1, .22, .62)), (-.9, 5.2, 4.0, .75, (.30, .55, 1)), (1.5, 4.0, 2.7, .5, (.65, .25, 1)), (-4.8, 5.0, 1.6, .7, (.15, .90, .85)), (2.9, 5.6, 3.9, .6, (1, .55, .20)), (-2.0, 6.8, 2.0, .6, (.85, .30, 1)))):
        M = mat('qu', c, .25, emit=.75, alpha=.72, coat=.5); e = bpy.data.objects.new('qu', None); sc.collection.objects.link(e); T_ = []
        t = np.linspace(.02, 1.75, 18); f = np.linspace(0, 2 * np.pi, 40, False); P = np.array([[(r_ * math.sin(a) * (1 + (.05 * math.cos(b * 8) if a > 1.4 else 0)) * math.cos(b), r_ * math.sin(a) * (1 + (.05 * math.cos(b * 8) if a > 1.4 else 0)) * math.sin(b), r_ * .85 * math.cos(a)) for b in f] for a in t]); T_.append(mesh('glocke', *gitter(P, True), M))
        for q in range(9): a = q * .7; l = r_ * (2.2 + .8 * math.sin(q * 2)); T_.append(rohr([(r_ * .75 * math.cos(a) * (1 - .35 * u) + .12 * r_ * math.sin(u * 8 + q), r_ * .75 * math.sin(a) * (1 - .35 * u), -.1 * r_ - l * u) for u in np.linspace(0, 1, 9)], [.035 * r_ / .6 * (1 - .8 * u) + .004 for u in np.linspace(0, 1, 9)], M, 6))
        for o in T_: o.parent = e
        QU.append((e, Vector((x, y, z)), k * 1.3))
for n, f in (('riff', riff), ('wrack', wrack), ('hoehle', hoehle), ('schlote', schlote), ('garten', garten), ('quallen', quallen)): in_gruppe(n, f)
# Szene -> (Gruppen, Nebelfarbe, Farbe oben)
SZ = {0: ('riff', (.010, .11, .20), (.03, .34, .56)), 1: ('riff', (.006, .050, .105), (.012, .10, .22)), 2: ('riff', (.006, .050, .105), (.012, .10, .22)), 3: ('wrack', (.004, .055, .070), (.008, .115, .135)), 4: ('wrack', (.004, .055, .070), (.008, .115, .135)),
      5: ('hoehle', (.026, .018, .090), (.055, .035, .18)), 6: ('hoehle', (.026, .018, .090), (.055, .035, .18)), 7: ('hoehle', (.026, .018, .090), (.055, .035, .18)), 8: ('quallen garten', (.008, .030, .110), (.015, .060, .22)), 9: ('quallen garten', (.008, .030, .110), (.015, .060, .22)),
      10: ('wrack', (.004, .055, .070), (.008, .115, .135)), 11: ('schlote', (.050, .018, .045), (.080, .028, .085)), 12: ('schlote', (.050, .018, .045), (.080, .028, .085)), 13: ('garten', (.045, .012, .085), (.10, .025, .17)), 14: ('garten quallen', (.045, .012, .085), (.10, .025, .17)),
      15: ('riff', (.006, .050, .105), (.012, .10, .22)), 16: ('wrack', (.004, .055, .070), (.008, .115, .135)), 17: ('garten quallen', (.012, .030, .120), (.03, .070, .26))}
def kulisse(i, t):
    an = SZ[i][0].split()
    for n, L_ in KU.items():
        for o in L_: o.hide_render = n not in an
    for e, p, a in QU: s = 1 + .10 * math.sin(t * 3 + a); e.location = p + Vector((.15 * math.sin(t * .5 + a), 0, .12 * math.sin(t * 3 + a - .9) + .06 * t)); e.scale = (s, s, 2 - s)
