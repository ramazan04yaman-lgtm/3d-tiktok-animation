# Schauplätze im Himalaya. Erwartet figur.py. Hilfen (in_gruppe, grund, brocken, wolken ...) kommen aus ../raptor2/kulisse.py
_q = open('../raptor2/kulisse.py').read(); exec(_q[:_q.index('def wueste()')])
schn = mat('schnee', None, .7, bump=.25, bs=14); schnw = mat('schneew', (.90, .94, 1.0), .7, bump=.3, bs=5); holz = mat('holz', (.42, .22, .09), .6, bump=.5, bs=6)
def grund_(f, d, s, h): return lambda: (globals().__setitem__('sand', schn), grund(f, d, s, h)())
def berg(x, y, r_, h, s, f=((.24, .30, .42), (.13, .17, .27))):
    v = np.linspace(0, 1, 56); a = np.linspace(0, 2 * np.pi, 110, False); P = np.zeros((56, 110, 3)); C = np.zeros((56, 110, 3))
    for i, q in enumerate(v):
        for j, b in enumerate(a):
            cx, cy = math.cos(b), math.sin(b); gr = 1 - abs(nz(cx * 1.7 + s, cy * 1.7, q * .5)) * 1.9; n2 = nz(cx * 5 + s, cy * 5, q * 4); w = r_ * q * (1 + .34 * gr * q + .12 * n2 * q); z = h * (1 - q)**1.18 * (1 + .10 * gr * (q > 0)) + .22 * h * .25 * n2 * q * (1 - q) * 4; P[i, j] = x + w * cx, y + w * cy, z - .4
            k = nz(cx * 6 + s, cy * 6, q * 7) * .9 + .55 * nz(cx * 13, cy * 13, q * 15 + s) + .50 - q * .75 + .25 * gr; fels = A_(f[0]) * (1 - .5 * (math.sin(z * 9 + 3 * n2) > .3)) ; C[i, j] = A_((.90, .94, 1.)) * (1 - .10 * (cx < 0)) if k > .10 else le(fels, A_(f[1]), .5 + n2)
    mesh('berg', *gitter(P, True), fest, C.reshape(-1, 3))
def berge():
    for p in ((-8.5, 27, 8.5, 12.5, 1), (1.5, 33, 11, 18.5, 5), (11, 27, 8, 11, 9), (-17, 32, 9, 13, 3), (19, 33, 9, 14, 7)): berg(*p)
def fels_(x, y, r_, s, z=0): brocken(x, y, r_, s, z); kugel((x, y + .02, z + r_ * .74), r_, schnw, (1.06, .86, .36), 24)
def felsen():
    for p in ((-3.1, 3.9, .75, 1), (2.9, 4.6, .9, 2), (-2.1, 3.0, .28, 3), (3.9, 3.0, .35, 4)): fels_(*p)
FAH = []
def fahnen():
    a, b = A_((-4.6, 5.5, 3.2)), A_((4.9, 6.8, 4.3)); rohr([(a[0], a[1], -.2), tuple(a)], [.05, .04], holz, 8); rohr([(b[0], b[1], -.2), tuple(b)], [.05, .04], holz, 8); pk = lambda u: a + (b - a) * u - A_((0, 0, 1.3)) * 4 * u * (1 - u) * .8; rohr([tuple(pk(u)) for u in np.linspace(0, 1, 30)], [.014] * 30, holz, 6)
    for k in range(17):
        u0 = .04 + k * .0545; p, q = pk(u0), pk(u0 + .038); c = [(.03, .16, .75), (.92, .92, .92), (.82, .04, .04), (.04, .48, .12), (.98, .72, .04)][k % 5]; P = A_([[p + (q - p) * v - A_((0, 0, .50)) * w + A_((0, .07, 0)) * math.sin(v * 5 + k + w * 2) * w for v in np.linspace(0, 1, 8)] for w in np.linspace(0, 1, 8)]); mesh('fahne', *gitter(P), blatt, np.tile(c, (64, 1)))
def sterne():
    kugel((-7.5, 36, 17.5), 1.9, mat('mond', (1, .95, .80), .9, emit=1.6, bump=.6, bs=1, fog=False)); r = np.random.default_rng(1); M = mat('stern', (.85, .92, 1), .5, emit=3, fog=False); [kugel((r.uniform(-18, 18), 42, r.uniform(9, 36)), r.uniform(.03, .10), M, seg=6) for _ in range(140)]
def sonne_(): kugel((-4.2, 42, 8.5), 3.2, mat('sonne', (1, .62, .22), .9, emit=2.2, fog=False))
def gipfel():
    n, m = 60, 90; v = np.linspace(0, 1, n)**1.6; a = np.linspace(0, 2 * np.pi, m, False); P = np.zeros((n, m, 3)); C = np.zeros((n, m, 3))
    for i, q in enumerate(v):
        for j, b in enumerate(a): R_ = 9 * q; cx, cy = math.cos(b), math.sin(b); g = abs(nz(cx * 1.6, cy * 1.6, 4)); z = -1.05 * max(0, R_ - .9)**1.15 * (1 + 1.0 * g) + .5 * nz(cx * R_ * .5, cy * R_ * .5, 2) * min(1, R_ / 2); P[i, j] = R_ * cx, R_ * cy, z - .02; k = nz(cx * R_ * .8, cy * R_ * .8, z * .5) + .5 * nz(cx * R_ * 2, cy * R_ * 2, z); C[i, j] = (.90, .94, 1.) if k > -.16 or R_ < 1.5 else (.20, .25, .36)
    mesh('gipfel', *gitter(P, True), schn, C.reshape(-1, 3)); r = np.random.default_rng(8)
    for k in range(70): x, y = r.uniform(-24, 24), r.uniform(5, 32); kugel((x, y, -7.5 + r.uniform(-.6, .6)), r.uniform(1.8, 3.4), wolk, (1.2, 1, .5), 16)
    for p in ((-10, 30, 8, 8, 1), (9, 33, 9, 10, 5), (0, 40, 9, 9, 8), (18, 30, 7, 7, 6)): berg(*p)
def quelle():
    M = mat('wasser', (.05, .45, .55), .06, coat=1, bump=.35, bs=3); bpy.ops.mesh.primitive_cylinder_add(vertices=90, radius=1, depth=.02, location=(0, .2, .62)); o = bpy.context.object; o.scale = (2.45, 1.85, 1); o.data.materials.append(M); bpy.ops.object.shade_smooth()
    for k in range(17): a = k / 17 * 2 * np.pi + .1; v = math.sin(a) < -.35; fels_(2.75 * math.cos(a), .2 + 2.25 * math.sin(a), (.56 if v else .62) + .10 * math.sin(k * 2.7), k, .22 if v else .2)
def latte():
    for k in range(3): bpy.ops.mesh.primitive_cube_add(size=1, location=(-1.75, .9, k + .5)); o = bpy.context.object; o.scale = (.34, .08, .995); o.data.materials.append(mat('l', ((.92, .10, .06), (.95, .93, .88), (.92, .10, .06))[k], .5)); [rohr([(-1.60, .84, k + q / 5), (-1.60 - (.22 if q == 0 else .12), .84, k + q / 5)], [.016, .016], dunkel, 6) for q in range(5)]
def mann(x, y, g):  # Schneemann
    for z, r_ in ((.55, .78), (1.50, .56), (2.25, .40)): kugel((x, y, z * g), r_ * g, schnw, seg=32)
    o = rohr([(x, y - .36 * g, 2.24 * g), (x + .05, y - .85 * g, 2.18 * g)], [.085 * g, .004], KAR, 12)
    for sx in (-1, 1): kugel((x + sx * .14 * g, y - .35 * g, 2.38 * g), .045 * g, dunkel, seg=10); rohr([(x + sx * .48 * g, y, 1.6 * g), (x + sx * 1.0 * g, y - .1, 1.95 * g), (x + sx * 1.15 * g, y - .1, 2.25 * g)], [.035, .028, .015], holz, 7)
    for k in range(3): kugel((x, y - (.54 - .04 * k) * g, (1.35 + .22 * k) * g), .05 * g, dunkel, seg=10)
    bpy.ops.mesh.primitive_cone_add(vertices=30, radius1=.34 * g, radius2=.26 * g, depth=.42 * g, location=(x, y, 2.76 * g)); bpy.context.object.data.materials.append(TOPF)
KAR = mat('karotte', (.95, .30, .02), .5); TOPF = mat('topf', (.10, .25, .62), .3, coat=.5)
def maenner(): mann(-1.95, 1.0, .98); mann(1.95, 1.2, .90)
def labor():
    def q_(p, s, M): bpy.ops.mesh.primitive_cube_add(size=1, location=p); o = bpy.context.object; o.scale = s; o.data.materials.append(M); m = o.modifiers.new('b', 'BEVEL'); m.width = .03; return o
    q_((0, 1, -.05), (14, 7, .1), mat('tisch', (.55, .62, .66), .25, coat=.4)); q_((0, 5, 3), (20, .2, 8), mat('wand2', (.05, .24, .30), .8)); q_((0, .1, .04), (1.9, 1.25, .08), mat('schale', (.90, .93, .95), .2, coat=.8))
    for k, c in enumerate(((.10, .75, .35), (.90, .15, .45), (.95, .70, .05), (.15, .45, .95))): x = -1.5 + k * 1.0; kugel((x, 2.5, .34), .34, mat('fl', c, .15, coat=1, emit=.25), (1, 1, 1), 28); rohr([(x, 2.5, .5), (x, 2.5, 1.25)], [.11, .11], mat('glas', (.75, .90, .95), .1, coat=1, alpha=.45), 16)
SNOW, SNOD = (.88, .93, 1.0), (.60, .74, .94)
for n, f in (('boden', grund_(SNOW, SNOD, 1, 1.5)), ('wolken', wolken), ('berge', berge), ('felsen', felsen), ('fahnen', fahnen), ('sterne', sterne), ('sonne', sonne_), ('gipfel', gipfel), ('quelle', quelle), ('latte', latte), ('maenner', maenner), ('labor', labor)): in_gruppe(n, f)
TAG = (1, .93, .80); ORTE = {  # Gruppen, Horizont, Zenit, Sonnenfarbe, Sonne, Richtung, Himmelslicht
    'berg': ('boden berge wolken felsen fahnen', (.58, .78, .97), (.03, .22, .72), TAG, 3.0, (.85, .25, .5), .50), 'tief': ('berge wolken', (.62, .80, .96), (.04, .26, .74), TAG, 3.0, (.90, -.35, .3), .48), 'sturm': ('boden berge felsen', (.50, .62, .78), (.22, .34, .56), (.80, .90, 1), 2.0, (.9, .3, .4), .62),
    'nacht': ('boden berge felsen sterne', (.10, .15, .40), (.008, .016, .10), (.60, .76, 1), 2.6, (.95, .35, .5), .62), 'abend': ('boden berge felsen sonne', (1, .50, .28), (.20, .08, .38), (1, .64, .42), 2.8, (1.05, -.45, -.3), .55), 'morgen': ('berge wolken', (1, .74, .55), (.16, .30, .72), (1, .82, .62), 2.0, (.75, -.55, .4), .40),
    'gipfel': ('gipfel wolken', (.66, .84, 1.), (.02, .17, .66), TAG, 3.1, (.85, .35, .4), .52), 'quelle': ('boden berge sterne quelle', (.13, .15, .42), (.008, .016, .10), (.72, .80, 1), 2.4, (.95, .35, .5), .70), 'latte': ('boden berge wolken latte', (.58, .78, .97), (.03, .22, .72), TAG, 3.0, (.85, .25, .5), .50), 'maenner': ('boden berge sterne maenner', (.10, .15, .40), (.008, .016, .10), (.60, .76, 1), 1.5, (.95, .35, .5), .55), 'labor': ('labor', (.05, .10, .14), (.05, .10, .14), (1, .96, .9), 2.0, (.6, .3, .3), 1.)}
SZ = ['berg', 'sturm', 'berg', 'berg', 'tief', 'tief', 'berg', 'nacht', 'latte', 'berg', 'berg', 'gipfel', 'gipfel', 'gipfel', 'morgen', 'maenner', 'labor', 'quelle', 'abend']
