# Schauplätze. Erwartet figur.py. Szene -> Gruppen, Farben, Sonne
KU = {}
def in_gruppe(n, f): vor = set(sc.objects); f(); KU[n] = [o for o in sc.objects if o not in vor]
fest = mat('fest', None, .9, bump=.5, bs=3); sand = mat('sand2', None, .9, bump=.35, bs=9); blatt = mat('blatt', None, .5); wolk = mat('wolke', (1, 1, 1), .9, emit=.35); stein = mat('stein', (.42, .26, .17), .9, bump=.8, bs=6); hell = mat('knochen', (.86, .74, .52), .6, bump=.5, bs=10); dunkel = mat('hoehle', (.03, .02, .02), .9)
nz = lambda x, y, z=0: noise.noise(Vector((x, y, z)))
def grund(farbe, dunk, s, hoch=1.5, risse=0):
    def f():
        xs = np.linspace(-34, 34, 300); ys = np.r_[np.linspace(-14, 6, 130), np.linspace(6.4, 40, 50)]; P = np.zeros((300, 180, 3)); C = np.zeros((300, 180, 3))
        for i, x in enumerate(xs):
            for j, y in enumerate(ys):
                k = ez(y, 1.8, 9); z = k * hoch * (.55 + 1.1 * nz(x * .13, y * .13, s)) + .035 * nz(x * .5, y * .5, s) * 2 + .022 * math.sin(2.6 * y + 1.2 * x + 3 * nz(x * .3, y * .3, s + 5)); P[i, j] = x, y, z - .03; q = .5 + .9 * nz(x * .22, y * .3, s + 2) + .35 * nz(x * 1.3, y * 1.6, s); C[i, j] = le(np.array(farbe), np.array(dunk), min(1, max(0, q)))
        mesh('grund', *gitter(P), sand, C.reshape(-1, 3))
    return f
def mesa(x, y, r_, h, s, f1=(.72, .28, .10), f2=(.90, .52, .24)):
    P, C = [], []
    for v in np.linspace(0, 1, 34):
        st = .5 + .5 * math.sin(v * h * 7 + s); w = r_ * (1.25 - .35 * min(1, v * 1.15) + .05 * st) * (1 if v < .97 else .55); z = h * min(1, v * 1.03)
        for a in np.linspace(0, 2 * np.pi, 60, False): q = 1 + .38 * nz(math.cos(a) * 1.3 + s, math.sin(a) * 1.3, v * .4) + .10 * nz(math.cos(a) * 5 + s, math.sin(a) * 5, v * 2); P.append((x + w * q * math.cos(a), y + w * q * math.sin(a), z - .3)); C.append(le(np.array(f1), np.array(f2), st))
    mesh('mesa', *gitter(np.array(P).reshape(34, 60, 3), True), fest, np.array(C))
def brocken(x, y, r_, s, z=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=1, location=(x, y, z + r_ * .3)); o = bpy.context.object
    for v in o.data.vertices: q = v.co.normalized(); v.co = q * (1 + .45 * noise.noise(q * 1.3 + Vector((s, 0, 0))))
    o.scale = (r_ * 1.3, r_, r_ * .8); o.data.materials.append(stein); bpy.ops.object.shade_smooth()
def farn(x, y, h, s, n=13, l=1.3, f=((.05, .30, .06), (.25, .62, .12))):
    r = np.random.default_rng(s)
    if h > .2: rohr([(x + .06 * math.sin(u * 5 + s), y, h * u - .05) for u in np.linspace(0, 1, 7)], [.15 - .04 * u for u in np.linspace(0, 1, 7)], stein, 10)
    for k in range(n):
        a = k * 2.4; st = r.uniform(.35, 1.1); u = np.linspace(0, 1, 14); ll = l * r.uniform(.8, 1.15); S_ = np.stack([x + np.cos(a) * u * ll * math.cos(st * .6), y + np.sin(a) * u * ll * math.cos(st * .6), h + ll * (math.sin(st) * u * 1.1 - .9 * u**2.2)], -1); q = np.array([-math.sin(a), math.cos(a), 0]); w = .17 * np.sin(np.pi * np.clip(u * .96 + .04, 0, 1))**.6 * (1 - .35 * (np.arange(14) % 2)); P = np.stack([S_ - q * w[:, None] - [0, 0, .05], S_, S_ + q * w[:, None] - [0, 0, .05]], 1); mesh('blatt', *gitter(P), blatt, np.repeat(le(np.array(f[0])[None], np.array(f[1])[None], u[:, None]), 3, 0))
WK = []
def wolken():
    r = np.random.default_rng(3)
    for k, (x, y, z, g) in enumerate(((-7, 30, 9.5, 1.6), (4.5, 32, 12.5, 1.9), (-1, 36, 16, 2.2), (11, 30, 8, 1.4))):
        for q in range(7): o = kugel((x + (q - 3) * g * .62, y + r.uniform(-.4, .4), z + r.uniform(-.1, .35) * g * (1 - abs(q - 3) / 4)), g * (1 - abs(q - 3) * .2) * r.uniform(.75, .95), wolk, (1, .6, .72), 20); WK.append((o, o.location.copy()))
def wueste():
    mesa(-7.5, 21, 2.6, 6.2, 1); mesa(-3.0, 27, 2.2, 7.8, 4); mesa(7, 23, 3.0, 5.2, 7)
    for x, y, r_, s in ((-3.3, 4.2, .55, 1), (3.0, 5.0, .7, 2), (-2.6, 3.6, .25, 3), (4.0, 2.9, .3, 4)): brocken(x, y, r_, s)
    for x, y, s in ((-4.4, 5.5, 1), (1.6, 6.5, 2), (5.4, 6.0, 3)): farn(x, y, .05, s, 9, .8, ((.35, .28, .08), (.72, .58, .20)))
def schlucht():
    for x, y, r_, h, s in ((-6.2, 8.5, 2.5, 9.5, 2), (6.0, 9.0, 2.6, 10.5, 5), (-2.2, 15, 2.4, 7.5, 9), (2.6, 17, 2.6, 9.0, 12)): mesa(x, y, r_, h, s, (.52, .10, .045), (.86, .34, .12))
    for x, y, r_, s in ((-2.8, 4.0, .5, 5), (2.7, 4.3, .6, 6), (1.9, 3.5, .22, 7)): brocken(x, y, r_, s)
def steine():
    r = np.random.default_rng(9); [brocken(r.uniform(-9, 9), r.choice([r.uniform(-1.6, -.75), r.uniform(.8, 2.8)]), r.uniform(.05, .17), k) for k in range(60)]
def oase():
    for x, y, h, s in ((-3.6, 5.2, 2.9, 1), (-5.2, 7.5, 4.2, 2), (3.3, 5.8, 3.3, 3), (5.4, 8.0, 4.6, 4), (.3, 10, 3.8, 5), (-1.9, 12, 5.0, 6)): farn(x, y, h, s, 15, 1.9)
    for x, y, s in ((-2.5, 3.2, 7), (-3.5, 3.0, 8), (2.4, 3.3, 9), (3.6, 3.6, 10), (.9, 5.4, 11), (-.8, 5.8, 12)): farn(x, y, .05, s, 12, 1.0, ((.03, .24, .08), (.45, .75, .10)))
    bpy.ops.mesh.primitive_cylinder_add(vertices=80, radius=1, depth=.02, location=(.2, 7.6, .62)); o = bpy.context.object; o.scale = (3.4, 1.5, 1); o.data.materials.append(mat('wasser', (.03, .42, .55), .05, coat=1))
def nacht():
    kugel((-9.5, 32, 13.5), 2.3, mat('mond', (1, .95, .80), .9, emit=1.6, bump=.6, bs=1, fog=False)); r = np.random.default_rng(1); M = mat('stern', (.85, .92, 1), .5, emit=3, fog=False); [kugel((r.uniform(-16, 16), 38, r.uniform(3, 32)), r.uniform(.03, .10), M, seg=6) for _ in range(130)]
    mesa(-7.5, 21, 2.6, 6.2, 1, (.10, .12, .30), (.16, .20, .42)); mesa(6.5, 24, 3.0, 5.4, 7, (.10, .12, .30), (.16, .20, .42))
def abend():
    kugel((-2.2, 38, 6.2), 3.3, mat('sonne', (1, .62, .22), .9, emit=2.2, fog=False)); mesa(7.0, 22, 2.8, 7.0, 3, (.35, .08, .14), (.62, .20, .16)); mesa(-8.0, 24, 2.6, 5.0, 6, (.35, .08, .14), (.62, .20, .16))
    for x, y, r_, s in ((3.2, 4.8, .8, 2), (-3.4, 4.0, .45, 3)): brocken(x, y, r_, s)
def museum():
    bod = mat('parkett', (.16, .075, .04), .22, coat=.5); wand = mat('wand', (.06, .17, .22), .8); weiss = mat('sockel', (.72, .70, .66), .5); gold = mat('rahmen', (.95, .60, .15), .3)
    def q_(p, s, M): bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(M); m = o.modifiers.new('b', 'BEVEL'); m.width = .03; return o
    q_((0, 0, -.06), (40, 30, .1), bod); q_((0, 7, 6), (40, .2, 14), wand); q_((0, 6.85, .25), (40, .1, .5), weiss); q_((.1, 0, .28), (6.4, 3.0, .56), weiss); [q_((x, 6.8, 6), (.35, .25, 14), weiss) for x in (-4.6, 4.6)]
    q_((0, 6.8, 5.6), (4.6, .1, 3.0), gold); P = np.array([[(x, 6.72, z) for x in np.linspace(-2.1, 2.1, 50)] for z in np.linspace(4.3, 6.9, 30)]); C = np.array([[(.95, .55, .20) if z < 5.0 + .35 * math.sin(x * 1.7) + .15 * math.sin(x * 4) else ((1, .85, .4) if (x - 1)**2 + (z - 6.2)**2 < .12 else (.30, .65, .85)) for x in np.linspace(-2.1, 2.1, 50)] for z in np.linspace(4.3, 6.9, 30)]); mesh('bild', *gitter(P), fest, C.reshape(-1, 3))
    xs, ys = np.linspace(-2.95, 3.15, 60), np.linspace(-1.35, 1.35, 30); mesh('platte', *gitter(np.array([[(x, y, .60 + .10 * nz(x * 1.3, y * 1.3, 3) + .05 * nz(x * 4, y * 4)) for y in ys] for x in xs])), sand, np.tile((.80, .46, .22), (1800, 1)))
    for x in (-3.6, 3.7): rohr([(x, -2.2, 0), (x, -2.2, .95)], [.045, .045], gold, 12); kugel((x, -2.2, 1.0), .09, gold, seg=16)
    rohr([(x, -2.2, .88 - .30 * (1 - ((x - .05) / 3.65)**2)) for x in np.linspace(-3.6, 3.7, 20)], [.035] * 20, mat('seil', (.60, .02, .04), .6), 10)
for n, f in (('boden_w', grund((.93, .60, .27), (.80, .42, .16), 1)), ('boden_s', grund((.80, .33, .13), (.58, .17, .07), 6, 1.0)), ('boden_o', grund((.80, .62, .32), (.42, .52, .16), 11, 1.0)), ('boden_n', grund((.34, .38, .62), (.20, .24, .48), 1)), ('boden_a', grund((.86, .40, .22), (.60, .20, .18), 4)), ('wolken', wolken), ('wueste', wueste), ('schlucht', schlucht), ('steine', steine), ('oase', oase), ('nacht', nacht), ('abend', abend), ('museum', museum)): in_gruppe(n, f)
TAG = (1, .92, .76); ORTE = {  # Gruppen, Horizont, Zenit, Sonnenfarbe, Sonne, Richtung, Himmelslicht
    'wueste': ('boden_w wueste wolken', (.62, .80, .95), (.05, .30, .80), TAG, 3.6, (.80, .25, .5), .62), 'schlucht': ('boden_s schlucht wolken steine', (.95, .72, .50), (.10, .42, .80), TAG, 3.8, (.85, -.30, .2), .58), 'oase': ('boden_o oase wolken', (.66, .90, .88), (.04, .42, .72), TAG, 3.4, (.75, .30, .4), .62),
    'nacht': ('boden_n nacht', (.10, .14, .38), (.008, .016, .09), (.62, .76, 1), 3.0, (.95, .35, .5), .75), 'abend': ('boden_a abend', (1, .42, .16), (.24, .06, .30), (1, .60, .32), 3.0, (1.05, -.45, -.3), .62), 'museum': ('museum', (.03, .06, .08), (.03, .06, .08), (1, .9, .75), .9, (.75, .2, .3), 1.3)}
SZ = ['wueste', 'wueste', 'oase', 'oase', 'schlucht', 'schlucht', 'schlucht', 'wueste', 'oase', 'schlucht', 'schlucht', 'nacht', 'nacht', 'abend', 'abend', 'abend', 'wueste', 'museum', 'abend']
