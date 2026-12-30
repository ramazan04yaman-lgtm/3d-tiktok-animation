# Stilprobe: Comic-3D mit Kulleraugen. Goldfisch -> Tiefsee-Anglerfisch. Nutzung: python probe.py gold|angler [Skalierung %] [Samples]
import bpy, sys, math, numpy as np
from mathutils import Vector, noise
art = sys.argv[1]; SK = int(sys.argv[2]) if len(sys.argv) > 2 else 50; SP = int(sys.argv[3]) if len(sys.argv) > 3 else 24
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; rng = np.random.default_rng(4)
FOG = (.012, .10, .19) if art == 'gold' else (.004, .022, .055); FD = 13 if art == 'gold' else 9

def mat(name, col=None, r=.4, emit=0, bump=0, bs=30, sss=0, alpha=1, coat=0, fog=True):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']; o = N['Material Output']
    if col is None: a = N.new('ShaderNodeAttribute'); a.attribute_name = 'Col'; L.new(a.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = r; b.inputs['Alpha'].default_value = alpha; b.inputs['Coat Weight'].default_value = coat
    b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .05, .03)
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    if bump:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bs; t.inputs['Detail'].default_value = 5; c = N.new('ShaderNodeTexCoord'); L.new(c.outputs['Object'], t.inputs['Vector'])
        q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = bump; q.inputs['Distance'].default_value = .05; L.new(t.outputs['Fac'], q.inputs['Height']); L.new(q.outputs['Normal'], b.inputs['Normal'])
    if fog:
        cd = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 7.4; mr.inputs['From Max'].default_value = 7.4 + FD; L.new(cd.outputs['View Distance'], mr.inputs['Value'])
        e = N.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*FOG, 1); x = N.new('ShaderNodeMixShader'); L.new(mr.outputs['Result'], x.inputs[0]); L.new(b.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs['Surface'])
    return m

def mesh(name, V, F, M, col=None, sub=0):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], F); me.update(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob)
    if col is not None: a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.clip(col, 0, 1), np.ones(len(V))].astype('f').ravel())
    me.materials.append(M); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if sub: s = ob.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    return ob
def gitter(P, zu=False):  # P: (n, m, 3) -> Punkte und Flächen
    n, m = P.shape[:2]; F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m if zu else m - 1)]
    return P.reshape(-1, 3), F
def kugel(p, r, M, sc_=(1, 1, 1), seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=p); o = bpy.context.object; o.scale = sc_; o.data.materials.append(M); bpy.ops.object.shade_smooth(); return o
def rohr(pts, rad, M, n=14):
    pts = [Vector(p) for p in pts]; R = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); a = t.cross(Vector((.1, 1, .2))).normalized(); b = t.cross(a); R.append([p + float(rad[i]) * (math.cos(q) * a + math.sin(q) * b) for q in np.linspace(0, 2 * math.pi, n, False)])
    return mesh('rohr', *gitter(np.array(R), True), M, sub=1)
def auge(p, r, blick, lid=0, lidM=None, iris=(.85, .45, .05), pup=.55):
    b = Vector(blick).normalized(); kugel(p, r, mat('weiss', (.95, .95, .92), .12, coat=1, emit=.05, fog=False))
    for f, c, h in ((.62, (.01, .01, .01), .80), (.56, iris, .84), (.56 * pup, (.004, .004, .006), .955)):  # Ring, Iris, Pupille als flache Kappen
        o = kugel(Vector(p) + b * r * h, r * f, mat('a', c, .15, coat=1, fog=False), (1, 1, .30)); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = b.to_track_quat('Z', 'Y')
    s = Vector((0, 0, 1)); q = b.cross(s).normalized(); kugel(Vector(p) + (b + .30 * s - .28 * q).normalized() * r * 1.05, r * .13, mat('glanz', (1, 1, 1), .1, emit=2.5, fog=False))
    if lid:
        P = [[Vector(p) + r * 1.09 * (Vector((0, 0, 1)) * math.cos(t) + (b * math.cos(f) + q * math.sin(f)) * math.sin(t)) for f in np.linspace(0, 2 * math.pi, 40, False)] for t in np.linspace(.01, lid, 14)]
        o = mesh('lid', *gitter(np.array(P), True), lidM); s_ = o.modifiers.new('d', 'SOLIDIFY'); s_.thickness = r * .10; o.rotation_mode = 'XYZ'
def flosse(wurzel, spitze, M, col, n=11, m=9, welle=.05, seite=(0, 1, 0), rippe=.035, spalt=0):
    w = [Vector(a) for a in wurzel]; s = [Vector(a) for a in spitze]; q = Vector(seite); P = np.zeros((n * 4, m, 3)); C = np.zeros((n * 4, m, 3))
    def lin(l, u): k = u * (len(l) - 1); i = min(int(k), len(l) - 2); return l[i].lerp(l[i + 1], k - i)
    for i in range(n * 4):
        u = i / (n * 4 - 1); st = .5 + .5 * math.cos(u * n * 2 * math.pi)
        for j in range(m):
            v = j / (m - 1); e = 1 - spalt * (1 - st) * v ** 2; p = lin(w, u).lerp(lin(s, u), v * e) + q * (welle * math.sin(u * 9 + v * 4) * v + rippe * st * (1 - .6 * v)); P[i, j] = p; C[i, j] = np.array(col[0]) * (1 - v) + np.array(col[1]) * v; C[i, j] *= .72 + .28 * st
    o = mesh('flosse', *gitter(P), M, C.reshape(-1, 3), 1); d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = .025; return o

def koerper(L, H, W, maul, tief, farbe, buckel=0, n=150, m=128, schwanz=2.2, neig=0):
    # Ringe um das Maul: innen Höhle, außen Körper. maul = (halbe Breite, halbe Höhe) als Winkel
    ph = np.linspace(0, 2 * np.pi, m, False); P, C, rand = [], [], []
    def ort(t, f):
        th = np.array(t); s = np.sin(th); c = np.cos(th); k = max(0, -c); x = L * (c if c > 0 else schwanz * c); f_ = (1 - .80 * k ** 1.15); lip = 0
        return np.array([x, W * s * math.cos(f) * f_, H * s * math.sin(f) * f_ + neig * max(0, c) + .10 * H * k])
    for i in range(24):  # Höhle von hinten nach vorn
        v = i / 24
        for f in ph:
            r = 1 / math.hypot(math.cos(f) / maul[0], math.sin(f) / maul[1]); q = ort(r, f); mi = ort(0.0, 0) - np.array([L * tief, 0, 0]); g = math.sin(v * math.pi / 2); d = q - mi
            P.append(mi + np.array([d[0] * (1 - math.cos(v * math.pi / 2)), d[1] * g, d[2] * g])); C.append(np.array((.10, .008, .015)) * (1 - v) + np.array((.42, .06, .08)) * v)
    for i in range(n):
        v = i / (n - 1)
        for f in ph:
            r = 1 / math.hypot(math.cos(f) / maul[0], math.sin(f) / maul[1]); t = r + (np.pi - r) * v; q = ort(t, f); lip = math.exp(-((v - .018) / .022) ** 2) * .075 * H; no = np.array([0, math.cos(f), math.sin(f)]); q = q + no * lip + np.array([lip * .7, 0, 0])
            if i == 1: rand.append((q.copy(), f))
            if buckel and v > .05: a = noise.noise(Vector(q * 2.3)); b = max(0, noise.noise(Vector(q * 6.5 + 9)) - .18); q = q + no * buckel * (a * .9 + b * 2.2) * min(1, (1 - v) * 4)
            P.append(q); C.append(farbe(q, v, f, lip))
    k = 24 + n; F = gitter(np.array(P).reshape(k, m, 3), True); return F[0], F[1], np.array(C), rand, ort

def boden(z, farbe):
    n = 150; X, Y = np.meshgrid(np.linspace(-14, 8, n), np.linspace(-12, 9, n), indexing='ij'); Z = np.array([[z + .35 * noise.noise(Vector((x * .35, y * .35, 1))) + .05 * noise.noise(Vector((x * 1.8, y * 1.8, 4))) + .035 * math.sin(2.2 * x + 1.5 * y + 2 * noise.noise(Vector((x * .5, y * .5, 7)))) for x, y in zip(a, b)] for a, b in zip(X, Y)])
    mesh('boden', *gitter(np.stack([X, Y, Z], -1)), mat('sand', (.44, .35, .19) if art == 'gold' else farbe, .85, bump=.5, bs=14))
def fels(p, r, col, s):
    o = bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=1, location=p); o = bpy.context.object
    for v in o.data.vertices: q = v.co.normalized(); v.co = q * (1 + .38 * noise.noise(q * 1.5 + Vector((s, 0, 0))) + .10 * noise.noise(q * 4 + Vector((s, 3, 0))))
    o.scale = r; o.data.materials.append(mat('fels', col, .8, bump=.6, bs=5)); bpy.ops.object.shade_smooth()
def koralle(p, h, M, s):
    r = np.random.default_rng(s)
    for k in range(6):
        a = r.uniform(0, 6.3); q = r.uniform(.15, .55); pts = [Vector(p) + Vector((q * math.cos(a) * u * h, q * math.sin(a) * u * h, h * u * r.uniform(.95, 1.05))) for u in np.linspace(0, 1, 6)]; rohr(pts, [.11 * h * (1 - .35 * u) for u in np.linspace(0, 1, 6)], M); kugel(pts[-1], .10 * h, M, seg=16)
def licht(p, ziel, e, g, col):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = g; l.color = col; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(ziel) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()

CAM = Vector((4.6, -6.2, .55)); ZI = Vector((-.15, 0, -.30)) if art == 'gold' else Vector((.05, 0, -.05)); vor = (CAM - ZI).normalized()
if art == 'gold':
    def fa(q, v, f, lip):
        o = np.array((.95, .13, .006)); h = np.array((1.0, .50, .12)); u = np.clip(.42 - q[2] * .75, 0, 1) ** 1.6; c = o * (1 - u) + h * u
        if v > .32: z = math.sin(q[0] * 15 + 1.57 * 2 * round(q[2] * 7)); c = c * (.90 + .10 * z)   # Schuppen angedeutet
        return c * (1 if lip < .01 else .92)
    V, F, C, rand, ort = koerper(1.05, .92, .72, (.24, .20), .35, fa, schwanz=1.45); haut = mat('gold', None, .28, bump=.12, bs=22, sss=.15, coat=.5); mesh('k', V, F, haut, C)
    fl = mat('fl', None, .35, sss=.1, alpha=.93); co = ((1, .16, .01), (1, .55, .16))
    flosse([(-1.35, 0, .14), (-1.42, 0, .09), (-1.35, 0, .02)], [(-2.35, .1, 1.15), (-2.75, .0, .55), (-2.05, 0, .1), (-2.75, .0, -.45), (-2.3, .1, -1.0)], fl, co, 13, welle=.12, spalt=.12)
    flosse([(.25, 0, .85), (-.25, 0, .84), (-.95, 0, .44)], [(-.05, 0, 1.55), (-.7, 0, 1.45), (-1.25, 0, .8)], fl, co, 9, spalt=.15)
    flosse([(.35, -.62, -.25), (.2, -.62, -.4)], [(-.25, -1.25, -.35), (-.15, -1.05, -.85)], fl, co, 6, spalt=.15); flosse([(.1, -.2, -.83), (-.25, -.15, -.78)], [(-.25, -.3, -1.35), (-.6, -.2, -1.15)], fl, co, 5, spalt=.15)
    for s in (-1, 1): auge((.62, .50 * s, .36), .33, Vector((.75, .40 * s - .55, .10 if s < 0 else .05)), .42, haut_ := mat('lid', (.85, .17, .012), .35, sss=.1), (.10, .28, .55), .62)
    boden(-2.0, (.50, .50, .36)); fels((-3.5, 5, -1.8), (2.4, 2, 1.7), (.10, .16, .22), 1); fels((3.6, 4.2, -1.9), (1.4, 1.2, 1.0), (.13, .19, .24), 5); fels((-6.2, 2, -1.9), (1.8, 1.6, 2.6), (.10, .15, .22), 8)
    koralle((-2.5, 1.7, -2), 1.7, mat('k1', (.75, .10, .30), .5, sss=.1), 1); koralle((1.2, 2.6, -2), 1.3, mat('k2', (.95, .42, .06), .5, sss=.1), 2); koralle((-3.9, .6, -2), 1.0, mat('k3', (.30, .12, .60), .5, sss=.1), 3)
    licht((1.5, -2, 7), (0, 0, 0), 900, 3, (.85, .97, 1)); licht((5, -6, 2), (0, 0, 0), 260, 4, (.8, .95, 1)); licht((-4, 3, 3), (0, 0, 0), 350, 2, (.35, .8, 1)); welt = ((.02, .20, .34), .9)
else:
    def fa(q, v, f, lip):
        d = np.array((.050, .030, .055)); b = np.array((.16, .085, .10)); a = .5 + .5 * noise.noise(Vector(q * 1.9)); c = d * a + b * (1 - a)
        c = c * (1 + .8 * max(0, noise.noise(Vector(q * 6.5 + 9)) - .1)); return np.array((.22, .06, .075)) if lip > .02 else c
    V, F, C, rand, ort = koerper(1.0, 1.12, .95, (.86, .60), .75, fa, buckel=.075, schwanz=1.35, neig=-.18); haut = mat('haut', None, .42, bump=.55, bs=11, sss=.05, coat=.25); mesh('k', V, F, haut, C)
    zahn = mat('zahn', (.86, .90, .78), .18, sss=.3, coat=.6); r2 = np.random.default_rng(3)
    for k in range(0, 128, 4):  # lange, leicht schiefe Zähne am Rand
        q, f = rand[k]; o = math.sin(f); l = (.20 + .30 * abs(o)) * r2.uniform(.65, 1.15); ri = Vector((.22, -.30 * math.cos(f), -o - .001)).normalized()
        if abs(o) < .25: l *= .55
        p0 = Vector(q) - ri * .05 - Vector((.05, 0, 0)); rohr([p0 + ri * l * u + Vector((-.10 * l * u * u * 2, 0, 0)) for u in np.linspace(0, 1, 6)], [.052 * (1 - u) ** .8 + .003 for u in np.linspace(0, 1, 6)], zahn, 10)
    kugel((.30, 0, -.45), .42, mat('zunge', (.55, .10, .14), .3, sss=.2, coat=.6), (1.2, 1, .35))
    lidM = mat('lid', (.10, .055, .075), .4, bump=.4, bs=14)
    for s in (-1, 1): auge((.42, .56 * s, .80), .27, Vector((.80, .35 * s - .45, .12)), 1.12, lidM, (.20, .85, .80), .5)
    fl = mat('fl', None, .4, sss=.1); co = ((.10, .05, .07), (.34, .13, .16))
    flosse([(-1.2, 0, .30), (-1.32, 0, .12), (-1.2, 0, -.05)], [(-1.95, .1, .95), (-2.25, 0, .15), (-1.95, .1, -.65)], fl, co, 8, spalt=.35, rippe=.05); flosse([(-.45, 0, 1.0), (-1.0, 0, .62)], [(-.85, 0, 1.50), (-1.45, 0, 1.0)], fl, co, 6, spalt=.35, rippe=.05); flosse([(-.45, 0, -.80), (-1.0, 0, -.30)], [(-.85, 0, -1.25), (-1.45, 0, -.70)], fl, co, 6, spalt=.35, rippe=.05)
    flosse([(-.15, -.88, -.05), (-.25, -.86, -.35)], [(-.65, -1.35, .15), (-.60, -1.30, -.55)], fl, co, 6, spalt=.3, rippe=.05)
    an = [(.30, 0, 1.08), (.32, 0, 1.45), (.50, -.02, 1.80), (.82, -.05, 1.98), (1.20, -.10, 1.92), (1.46, -.14, 1.66), (1.55, -.15, 1.42)]
    A = [Vector(a) for a in an]; pts = [A[i].lerp(A[i + 1], u) for i in range(6) for u in (0, .33, .66)] + [A[-1]]; pts = [pts[0]] + [(pts[i - 1] + pts[i] * 2 + pts[i + 1]) / 4 for i in range(1, len(pts) - 1)] + [pts[-1]]
    rohr(pts, [.075 - .045 * i / (len(pts) - 1) for i in range(len(pts))], lidM); lp = Vector((1.56, -.15, 1.27)); kugel(lp, .16, mat('koeder', (.18, 1, .72), .2, emit=3.2, fog=False))
    for a in np.linspace(0, 6.28, 7, False): rohr([lp + Vector((.12 * math.cos(a), .12 * math.sin(a), -.08)) * (1 + 1.1 * u) + Vector((0, 0, -.12 * u)) for u in np.linspace(0, 1, 5)], [.018 * (1 - u) + .006 for u in np.linspace(0, 1, 5)], mat('f', (.15, .95, .70), .3, emit=1.4, fog=False), 8)
    l = bpy.data.lights.new('kl', 'POINT'); l.energy = 95; l.color = (.40, 1, .88); l.shadow_soft_size = .18; o = bpy.data.objects.new('kl', l); sc.collection.objects.link(o); o.location = lp + Vector((.22, -.22, .02))
    boden(-2.0, (.16, .20, .24)); fels((-3.2, 4.5, -1.8), (2.2, 1.8, 2.3), (.05, .08, .13), 1); fels((3.4, 4, -1.9), (1.3, 1.1, 1.1), (.06, .09, .14), 5); fels((-5.6, 1.5, -1.9), (1.5, 1.4, 2.0), (.05, .08, .12), 8)
    glut = mat('glut', (.10, .55, .95), .4, emit=.7); glu2 = mat('glu2', (.65, .20, .90), .4, emit=.6); koralle((-1.5, 3.6, -2), 1.3, glut, 1); koralle((1.8, 3.0, -2), .8, glu2, 2); koralle((-3.6, .4, -2), .7, glut, 5)
    licht((-3.5, 3.5, 4), (0, 0, .2), 520, 2, (.22, .50, 1)); licht((4, -7, 3), (0, 0, 0), 150, 5, (.45, .68, 1)); licht((2, 3, 5), (0, 0, 0), 180, 2, (.65, .35, 1)); welt = ((.006, .035, .085), .8)
bl = mat('b', (.7, .95, 1), .1, emit=.35 if art == 'gold' else .8, alpha=.75)
for k in range(70): p = Vector((rng.uniform(-6, 3.4), rng.uniform(-3.0, 6), rng.uniform(-1.8, 4.5))); (p - Vector((0, 0, 0))).length > 2 and kugel(p, rng.uniform(.012, .035), bl, seg=12)
if art == 'gold':
    for k in range(9): kugel((1.35 + .10 * math.sin(k * 2.3), -.25 + .08 * math.cos(k * 3), .15 + k * .24), .045 + .025 * (k % 3), mat('blase', (.75, .95, 1), .03, alpha=.42, coat=1, emit=.15), seg=24)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs['Z'], rp.inputs[0]); L.new(rp.outputs[0], bg.inputs[0])
rp.color_ramp.elements[0].color = (*FOG, 1); rp.color_ramp.elements[1].position = .55; rp.color_ramp.elements[1].color = (*(np.array(welt[0]) * 1.6), 1); bg.inputs[1].default_value = 1
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(ca); sc.camera = ca; ca.location = CAM; ca.rotation_euler = (ZI - CAM).to_track_quat('-Z', 'Y').to_euler(); ca.data.sensor_fit = 'VERTICAL'; ca.data.lens = 39; ca.data.sensor_height = 36; ca.data.dof.use_dof = True; ca.data.dof.focus_distance = (CAM - Vector((.6, -.5, .2))).length; ca.data.dof.aperture_fstop = .45 * 2
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = SP; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 5; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = SK
sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.look = 'None'; sc.view_settings.exposure = .15; r.image_settings.file_format = 'PNG'; r.filepath = bpy.path.abspath(f'{__file__.rsplit("/", 1)[0] if "/" in __file__ else "."}/build/{art}.png'); bpy.ops.render.render(write_still=True)
