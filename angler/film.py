# Goldfisch -> Anglerfisch, 18 Szenen.  python film.py v 0,3 [Stellen]  |  python film.py f <rest> <mod>   Umgebung: SK (%), SP (Samples), FPS, DIR
import sys, time; exec(open('figur.py').read()); from PIL import Image, ImageDraw, ImageFilter, ImageChops; from bpy_extras.object_utils import world_to_camera_view as wc
mode = sys.argv[1]; SK, SP, FPS, DIR = int(os.environ.get('SK', 50)), int(os.environ.get('SP', 10)), int(os.environ.get('FPS', 15)), os.environ.get('DIR_', 'build/roh')
T = json.load(open('zeiten.json')); S = T['sentences']; NS = len(S); st = [0.] + [S[i]['start'] - .08 for i in range(1, NS)] + [T['duration']]; DUR = [st[i + 1] - st[i] for i in range(NS)]
def wu(i, p): return next((w['s'] - st[i]) / DUR[i] for w in S[i]['words'] if w['w'].lower().startswith(p))
# ---- Welt
boden(-2.0, (.34, .34, .30)); [fels(*a) for a in (((-3.2, 4.5, -1.8), (2.2, 1.8, 2.3), (.08, .12, .18), 1), ((3.8, 4.6, -1.9), (1.7, 1.3, 1.4), (.09, .13, .19), 5), ((-6.8, 2.5, -1.9), (1.9, 1.6, 2.8), (.08, .11, .17), 8), ((7.0, 3.0, -1.9), (1.8, 1.5, 2.4), (.08, .12, .18), 11))]
kr = mat('glut', (.10, .55, .95), .4, emit=.55); k2 = mat('glu2', (.75, .16, .55), .4, emit=.35); k3 = mat('glu3', (.98, .42, .06), .4, emit=.25)
[koralle(*a) for a in (((-1.6, 3.4, -2), 1.4, kr, 1), ((2.0, 3.0, -2), 1.1, k2, 2), ((-3.7, 1.3, -2), 1.0, k3, 5), ((5.0, 2.0, -2), 1.2, kr, 7), ((-5.6, .4, -2), .8, k2, 9))]
bl = mat('b', (.7, .95, 1), .1, emit=.7, alpha=.75); staub = []
for k in range(70):
    p = Vector((rng.uniform(-6, 5), rng.uniform(-3, 6), rng.uniform(-1.8, 4.8))); staub.append((kugel(p, rng.uniform(.012, .032), bl, seg=8), p, rng.uniform(0, 6)))
blm = mat('blase', (.75, .95, 1), .03, alpha=.42, coat=1, emit=.15); BL = [kugel((0, 0, -9), 1, blm, seg=20) for _ in range(16)]
bakm = mat('bak', (.30, 1, .75), .2, emit=2.4, fog=False); BAK = [kugel((0, 0, -9), .035, bakm, (1.6, 1, 1), 10) for _ in range(46)]
bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=1.15, radius2=.06, depth=5.2); KEG = bpy.context.object; bpy.ops.object.shade_smooth(); km = bpy.data.materials.new('keg'); km.use_nodes = True; nt = km.node_tree; nt.nodes.clear(); o_, tr, em, mx = (nt.nodes.new('ShaderNode' + q) for q in ('OutputMaterial', 'BsdfTransparent', 'Emission', 'AddShader')); em.inputs[0].default_value = (1, .55, .25, 1); tk = nt.nodes.new('ShaderNodeTexCoord'); sk = nt.nodes.new('ShaderNodeSeparateXYZ'); mk = nt.nodes.new('ShaderNodeMath'); mk.operation = 'MULTIPLY'; mk.inputs[1].default_value = .09; nt.links.new(tk.outputs['Generated'], sk.inputs[0]); nt.links.new(sk.outputs['Z'], mk.inputs[0]); nt.links.new(mk.outputs[0], em.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[0]); nt.links.new(em.outputs[0], mx.inputs[1]); nt.links.new(mx.outputs[0], o_.inputs[0]); KEG.data.materials.append(km); KEG.rotation_mode = 'QUATERNION'
def area(p, g, col): l = bpy.data.lights.new('l', 'AREA'); l.size = g; l.color = col; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return l
LI = [(area((-3.5, 3.5, 4), 2, (.22, .50, 1)), 560, 300), (area((4, -7, 3), 5, (.55, .75, 1)), 190, 420), (area((2, 3, 5), 2, (.65, .35, 1)), 180, 60), (area((1.5, -2, 7), 3, (.85, .97, 1)), 60, 900)]
sp = bpy.data.lights.new('sp', 'SPOT'); sp.color = (1, .62, .30); sp.spot_size = .75; sp.spot_blend = .5; SPO = bpy.data.objects.new('sp', sp); sc.collection.objects.link(SPO)
H, R, B, B2, MN = held(), raeuber(), silber(), silber((.10, .35, .16), (.70, .80, .45), ((.12, .40, .18), (.55, .80, .35)), 1.25), mann()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs['Z'], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0])
NEB = [(n, next(q for q in m.node_tree.nodes if q.type == 'MAP_RANGE')) for m in bpy.data.materials if m.node_tree and any(q.type == 'MAP_RANGE' for q in m.node_tree.nodes) for n in m.node_tree.nodes if n.type == 'EMISSION']
def licht_(tag, nah):  # tag 0 = Tiefsee, 1 = hell; nah = Abstand, ab dem der Nebel beginnt
    f = np.array((.005, .028, .070)) * (1 - tag) + np.array((.012, .12, .23)) * tag; h = np.array((.009, .055, .135)) * (1 - tag) + np.array((.03, .32, .54)) * tag
    for n, m in NEB: n.inputs[0].default_value = (*f, 1); m.inputs['From Min'].default_value = nah; m.inputs['From Max'].default_value = nah + 9 + 4 * tag
    rp.color_ramp.elements[0].color = (*f, 1); rp.color_ramp.elements[1].position = .55; rp.color_ramp.elements[1].color = (*h, 1)
    for l, a, b in LI: l.energy = le(a, b, tag)
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(ca); sc.camera = ca; ca.data.sensor_fit = 'VERTICAL'; ca.data.sensor_height = 36; ca.data.dof.use_dof = True
def cam(p, z, lens=39, fokus=None, blende=1.1): p, z = Vector(p), Vector(z); ca.location = p; ca.rotation_euler = (z - p).to_track_quat('-Z', 'Y').to_euler(); ca.data.lens = lens; ca.data.dof.focus_distance = (p - Vector(fokus or z)).length; ca.data.dof.aperture_fstop = blende
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = SP; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 2 if os.environ.get('SCHNELL', '1') == '1' else 4; sc.cycles.use_light_tree = False; sc.cycles.denoising_prefilter = 'FAST'; sc.cycles.transparent_max_bounces = 8; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = SK; r.use_persistent_data = False; r.threads_mode = 'FIXED'; r.threads = 2 if mode == 'f' or os.environ.get('HALB') else 4
sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.exposure = .35; r.image_settings.file_format = 'PNG'
if os.environ.get('SCHNELL', '1') == '1': [setattr(n.inputs['Subsurface Weight'], 'default_value', 0) for M in bpy.data.materials if M.node_tree for n in M.node_tree.nodes if n.type == 'BSDF_PRINCIPLED']
def blinz(t, mal, lid): return max([lid] + [lid + (2.3 - lid) * max(0, 1 - abs(t - m) / .10) for m in mal])
def schweb(t, a=.06): return a * math.sin(t * 2.1)
def form(m, f): return misch(GOLD, ANG, f, dict(mb=m, mh=m, tief=m, neig=m))  # m = Maul, f = Körper
def blasen(q, t, n=8, v=.9, r=.05): [(setattr(BL[k], 'location', Vector(q) + Vector((.10 * math.sin(k * 2.3 + t * 2), .08 * math.cos(k * 3 + t), ((t * v + k * .41) % 3.2)))), setattr(BL[k], 'scale', (r * (.6 + .3 * (k % 3)),) * 3)) for k in range(n)]
def lampe(von, auf, e): a, b = Vector(von), Vector(auf); d = (b - a).normalized(); SPO.location = a; SPO.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler(); sp.energy = e; KEG.location = a + d * 2.6; KEG.rotation_quaternion = (-d).to_track_quat('Z', 'Y'); zeig(KEG, e > 0)
def bild(i, u):  # stellt Szene i an Stelle u ein; gibt 2D-Effekte zurück
    t = u * DUR[i]; W = t * 9; [f.aus() for f in (H, R, B, B2, MN)]; sp.energy = 0; zeig(KEG, False); fx = []
    for q in BL + BAK: q.location = (0, 0, -9)
    for o, p, a in staub: o.location = p + Vector((.12 * math.sin(t * .5 + a), .1 * math.cos(t * .4 + a), -.06 * t))
    tag, nah = 0., 7.4
    if i == 0:
        a = ez(t, 0, 1.5); z = 3.6 * (1 - a) + schweb(t); k = wu(0, 'mitter'); g = ez(u, k - .22, k + .12); tag = .8 - .55 * ez(u, .25, .8)
        H.setz(GOLD, (0, 0, z), yaw=-.15 + .25 * math.sin(t * 1.2) * a, pitch=.75 * (1 - a), offen=.75 + .35 * math.sin(t * 5) + .3 * g, wed=.2, ph=t * 12, lid=blinz(t, (1.8, 2.5), .30), mood=-.35 * a, blick=(5, -5, .4 + z) if g < .1 else (-3, 2.0, 1.2), pup=.62 - .25 * g)
        R.setz(JAGD, le(Vector((-7.5, 3.4, 1.5)), Vector((-1.7, 1.2, 1.75)), g), yaw=-.42, pitch=.30, gr=1.15, offen=.25 + .95 * g, zahn=1, wed=.12, ph=t * 8, lid=.8, mood=.6, blick=(0, 0, 0)); blasen((1.35, -.25, z + .15), t); cam((4.6, -6.4, .55 + .35 * (1 - a)), (-.1 - .25 * g, 0, .02 + .9 * (1 - a)), 36, (0, 0, z))
    elif i == 1:
        k = wu(1, 'anleuchtet'); g = ez(u, k - .02, k + .05); q = wu(1, 'glitzern'); d = ez(u, q - .05, q + .1); tag = .12; rz = Vector((3.1, .9, .95 + schweb(t + 1)))
        H.setz(GOLD, (-.35, 0, -.1 + schweb(t)), yaw=-.12 + .15 * d * math.sin(t * 6), offen=.8 + .3 * g, wed=.10 + .06 * g, ph=W, lid=.25, mood=-.4, blick=rz, pup=.62 - .32 * g)
        R.setz(JAGD, rz, yaw=math.pi + .32, offen=.3, zahn=1, wed=.08, ph=t * 7, lid=.95, mood=.5, blick=(-.5, 0, 0)); lampe(R.welt((.95, -.05, -.10)), (-.55, 0, -.1), 1400 * g); cam((1.1 - .3 * u, -9.2 + .5 * u, .7), (.55, 0, .16), 36, (-.4, -.5, .1))
        if d > 0: fx.append(('glitzer', H, d, t))
    elif i == 2:
        k = wu(2, 'schwarz'); h = ez(u, .12, k + .16); tag = .12 * (1 - h); H.setz(form(0, .25 * h), (0, 0, schweb(t)), yaw=-.10 + .15 * math.sin(t), offen=.7 + .2 * math.sin(t * 4), haut=h, ph=W, lid=blinz(t, (2.4,), .42), blick=(-2, -2.5, -.2) if u < .55 else (4.5, -6, .4), iris=le(np.array((.10, .28, .55)), np.array((.20, .85, .80)), h)); cam((3.6 - .6 * u, -5.2, .5), (-.2, 0, .0), 39, (.4, -.6, .1))
    elif i == 3:
        x = le(-6.5, 6.5, u); H.setz(form(0, .25), (.3, 0, -.25 + schweb(t)), yaw=-.25, offen=.25, haut=1, ph=t * 4, wed=.06, lid=.55, mood=-.1, blick=(x, -2.0, .5), iris=(.2, .85, .8)); R.setz(JAGD, (x, 2.2 - .6 * u, 1.25), yaw=-.06, pitch=.05 * math.sin(t * 2), offen=.45, zahn=1, ph=t * 9, wed=.14, lid=.7, mood=.4, blick=(x + 5, -3, .6)); cam((1.6, -8.0, .5), (.1, 0, .25), 36, (.3, -.5, 0))
    elif i == 4:
        a = math.sin(t * 2.6); H.setz(form(0, .25), (0, 0, -.35 + schweb(t)), yaw=-.35 + .45 * a, offen=.5, haut=1, ph=t * 5, wed=.08, lid=.75, mood=-.55, blick=(5 * math.cos(a), -6 + 5 * a, -.8), iris=(.2, .85, .8)); cam((3.2, -7.2 - .8 * u, 1.1), (0, 0, .05), 36, (.4, -.4, 0))
    elif i == 5:
        a = ez(u, .06, wu(5, 'stirn') + .06); k = wu(5, 'leuchtende'); g = ez(u, k, wu(5, 'laterne') + .02); c = ez(u, k - .16, k + .02); H.setz(form(0, .30), (0, 0, -.35 + schweb(t, .04)), yaw=-.05, offen=.6 + .4 * g, haut=1, angel=a, glow=g, ph=t * 5, wed=.07, lid=blinz(t, (1.0,), .30), mood=-.1, blick=(1.6, -.6, 1.1) if a > .3 else (1, -.6, 2.5), pup=.6, iris=(.2, .85, .8))
        K = H.koeder()
        for n, o in enumerate(BAK): q = ez(u, k - .10 + .004 * n, k + .16 + .005 * n); w_ = n * 2.4 + t * 2.5; r0 = 1.9 * (1 - q) + .02; q > 0 and setattr(o, 'location', K + Vector((r0 * math.cos(w_), r0 * math.sin(w_) * .7 - .1, r0 * math.sin(w_ * .7 + n)))); 
        cam(le(Vector((3.6, -6.0, .9)), Vector((3.2, -4.0, 1.0)), c), le(Vector((.25, 0, .35)), Vector((.95, 0, .72)), c), 38, tuple(le(Vector((.5, -.5, .3)), K, c)))
    elif i == 6:
        a = ez(u, 0, .75); H.setz(form(0, .30), (-.55, 0, -.35 + schweb(t)), yaw=-.05, offen=.5, haut=1, angel=1, glow=1, ph=t * 4, wed=.06, lid=.55, mood=.1, blick=(1.6, -.4, .6), iris=(.2, .85, .8)); K = H.koeder()
        for f, v, o in ((B, Vector((3.0, .4, 1.2)), Vector((.62, -.1, .0))),): p = le(v, K + o, a); f.setz(SILB, p + Vector((0, 0, .08 * math.sin(t * 5))), yaw=math.pi + .15, offen=.9, ph=t * 16, wed=.2, lid=.2, blick=K, pup=.75)
        cam((1.6, -7.2 + .5 * u, .6), (.5, 0, .22), 37, (.2, -.4, .2))
    elif i == 7:
        k = [wu(7, 'goldfisch'), wu(7, 'rutscht') - .02]; s_ = sum(max(0, 1 - abs(u - q) / .07) for q in k); w_ = ez(u, wu(7, 'wieder') - .06, 1); H.setz(form(0, .30), (-.6 + .16 * s_, 0, -.35 + schweb(t)), yaw=.0, offen=.35 + .9 * abs(math.sin(t * 7)) * (1 - w_), haut=1, angel=1, glow=1, ph=t * 6, wed=.09, lid=.55, mood=.1 - .75 * w_, blick=(1.2 + 5 * w_, -.5, -.2 + 1.2 * w_), iris=(.2, .85, .8))
        B.setz(SILB, (.98 + .32 * s_ + 5 * w_, -.05, -.32 + .10 * math.sin(t * 9) + .9 * w_), yaw=.25 if w_ > 0 else .1 * math.sin(t * 9), roll=.3 * s_, ph=t * 18, wed=.2, lid=.35, mood=-.2, offen=.9, blick=(0, -6, .5), pup=.6); blasen((1.0, -.2, 0), t, 6, 1.4); cam((2.1, -5.4, .35), (.25, 0, .02), 38, (.5, -.4, -.1))
    elif i == 8:
        m = ez(u, .05, wu(8, 'riesig') + .10); z = ez(u, wu(8, 'zähne') - .02, wu(8, 'nadeln') + .06); n = ez(u, wu(8, 'zeigen') - .05, wu(8, 'zeigen') + .12); H.setz(form(m, le(.30, .85, m)), (0, 0, -.25 + .05 * math.sin(t * 25) * (0 < m < 1)), yaw=-.10 - .15 * n, offen=1.0 + .12 * math.sin(t * 3), haut=1, zahn=z, angel=1, glow=1, ph=t * 5, wed=.06, lid=le(.45, .85, z), mood=.55 * z, blick=(4, -5, .4), iris=(.2, .85, .8)); cam(le(Vector((3.8, -4.6, .3)), Vector((4.0, -2.6, .15)), n), le(Vector((.1, 0, .05)), Vector((.45, 0, -.15)), max(n, .4 * z)), 38, (.7, -.4, -.1))
    elif i == 9:
        k = wu(9, 'rein,'); a = ez(u, 0, k + .05); zu = ez(u, k + .04, k + .12); kau_ = zu * .10 * abs(math.sin(t * 9)); H.setz(form(1, .85), (-.5, 0, -.25 + schweb(t)), yaw=-.18, offen=1.15 * (1 - zu) + .10 + kau_, haut=1, zahn=1, angel=1, glow=1, ph=t * 5, wed=.07, beule=0, lid=le(.7, 1.05, zu), mood=.5, blick=(1.5, -2, .1) if zu < .5 else (4, -7, .4), iris=(.2, .85, .8))
        if zu < .5: B.setz(SILB, le(Vector((4.0, -.5, .9)), Vector((-.25, .02, -.50)), a), yaw=math.pi + .1, pitch=.12, gr=1 - .25 * a, offen=.9, ph=t * 18, wed=.2, lid=.2, blick=(-.5, 0, 0), pup=.7)
        cam((3.2, -6.2, .4), (.35, 0, .12), 38, (.3, -.6, 0))
    elif i == 10:
        H.setz(form(1, .85), (0, 0, -1.0 + schweb(t)), yaw=-.5 + .5 * math.sin(t * 1.3), offen=.15, haut=1, zahn=1, angel=1, glow=.9, ph=t * 3, wed=.05, lid=1.05, mood=-.6, blick=(3 * math.sin(t * 1.3), -7, -.5), iris=(.2, .85, .8)); cam((1.5, -9.5 - 3.2 * u, 1.9 + .6 * u), (0, 0, .25), 36, (0, 0, -.8)); nah = 11 + 3 * u
    elif i == 11:
        k = wu(11, 'schluckst'); g = wu(11, 'größer'); a = ez(u, k - .14, g + .04); b = ez(u, .06, .26) * .35 * (1 - ez(u, .28, k - .08)) + ez(u, k + .06, g + .10) * 1.15; zu = ez(u, g, g + .08); H.setz(form(1, 1), (-.9, 0, .15 + schweb(t)), yaw=-.10, offen=.35 + 1.0 * ez(u, k - .16, k - .04) - 1.15 * zu, haut=1, zahn=1, angel=1, glow=1, bauch=b, beule=zu * (.6 + .4 * math.sin(t * 6)), ph=t * 5, wed=.05, lid=le(.6, .25, a) + .5 * zu, mood=.4 - .7 * zu, blick=(3, -3, 0) if zu < .5 else (-1, -4, -1.2), iris=(.2, .85, .8))
        if u > k - .24 and a < .97: B2.setz(SILB, le(Vector((5.2, -.1, .35)), Vector((-.85, .03, -.15)), a), yaw=math.pi, gr=le(1.0, .42, ez(a, .45, .95)), offen=1.2, ph=t * 22, wed=.18, lid=.15, mood=-.6, blick=(-1, -1, 0), pup=.4)
        cam((2.4, -8.6, .5), (.25, 0, .10), 37, (0, -.7, .1))
    elif i == 12:
        a = ez(u, 0, .45); H.setz(form(1, 1), (0, 0, le(.5, -.12, a)), yaw=-.35, pitch=-.06, roll=.05 * math.sin(t * 1.5), offen=.12 + .25 * max(0, 1 - abs(u - .62) / .07), haut=1, zahn=.9, angel=1, glow=.85, bauch=1.05 + .06 * math.sin(t * 2.2), ph=t * 2, wed=.04, lid=blinz(t, (), le(.8, 1.45, a)), mood=-.25, blick=(3, -8, -.6), iris=(.2, .85, .8)); u > .6 and blasen((.9, -.6, -.1), t, 5, .9, .06); cam((2.6, -7.0 + .4 * u, .5), (.0, 0, -.05), 38, (.3, -.7, 0))
    elif i == 13:
        H.setz(form(1, 1), (-.2, 0, -.7 + schweb(t)), yaw=-.65 + .25 * math.sin(t * 1.6), offen=.14, haut=1, zahn=.9, angel=1, glow=.55 + .15 * math.sin(t * 3), bauch=.25, ph=t * 3, wed=.05, lid=1.0, mood=-.85, blick=(2 + 3 * math.sin(t * 1.6), -7, .8), iris=(.2, .85, .8)); cam((1.6, -8.2 - .8 * u, .9), (-.05, 0, .1), 37, (.1, -.6, -.5)); fx.append(('herz?', H, ez(u, wu(13, 'partner') - .05, wu(13, 'partner') + .08), u))
    elif i == 14:
        k = wu(14, 'fest'); v = wu(14, 'wächst'); a = ez(u, 0, k); s_ = ez(u, v - .03, wu(14, 'zusammen') + .1); H.setz(form(1, 1), (0, 0, -.1 + schweb(t)), yaw=-.12, offen=.15 + .3 * max(0, 1 - abs(u - k) / .06), haut=1, zahn=.95, angel=1, glow=1, bauch=.25, ph=t * 4, wed=.03, lid=blinz(t, (k * DUR[14] + .3,), .6), mood=-.3 + .3 * s_, blick=(-.3, -3, -.6) if u < .75 else (4, -6, .4), iris=(.2, .85, .8)); st_ = H.flanke() - Vector((.62, .72, .06)) * .36; an = le(Vector((-3.0, -2.6, .7)), st_, a)
        MN.setz(MANN, an + Vector((0, .10 * s_, .05 * math.sin(t * 11) * (1 - s_))), yaw=le(.45, .86, ez(a, .5, 1)), offen=1.3 if a < .97 else .5, zahn=.6, ph=t * (20 - 14 * s_), wed=.22 - .14 * s_, lid=le(.2, 1.25, s_), mood=-.2, blick=(1, 0, .3) if a < .9 else None, pup=.72); cam(le(Vector((1.3, -7.4, .5)), Vector((.1, -6.7, .1)), ez(u, .1, k)), le(Vector((-.2, 0, .0)), Vector((.18, 0, -.02)), a), 37, (-.2, -1.1, -.2)); a > .97 and fx.append(('herzen', st_, u - k, t))
    elif i == 15:
        H.setz(form(1, 1), (0, 0, -.75 + schweb(t)), yaw=-.30, offen=.12, haut=1, zahn=1, angel=1, glow=.7, ph=t * 3, wed=.05, lid=.75, mood=.1, blick=(1.6, -3.5, 2.6), iris=(.2, .85, .8)); cam((2.8, -7.6, .6), (.1, 0, .38), 37, (.3, -.6, -.5)); fx.append(('denk', None, ez(u, .04, .3), t))
    elif i == 16:
        k = wu(16, 'alb'); g = ez(u, k - .16, k + .02); w_ = ez(u, k + .04, 1); H.setz(form(1, 1), le(Vector((-1.7, 1.6, -.5)), Vector((-.45, .1, -.05)), g), yaw=-.12, gr=1.12, offen=.12 + 1.1 * g, haut=1, zahn=1, angel=1, glow=.15 + .85 * g, ph=t * 5, wed=.07, lid=.95, mood=.75, blick=(2.5, -1.5, .3), iris=(.2, .85, .8))
        R.setz(JAGD, le(Vector((2.05, -.6, .75)), Vector((8.0, -1.2, 1.6)), w_), yaw=le(math.pi + .25, 2 * math.pi - .2, ez(u, k - .02, k + .12)), gr=.62, offen=.3 + .8 * g, zahn=1, ph=t * (8 + 14 * g), wed=.12, lid=le(.8, .1, g), mood=.4 - 1.0 * g, blick=(-1, -.5, 0), pup=.55 - .25 * g); cam((2.2 + .06 * math.sin(t * 40) * g * (1 - w_), -8.8, .4), (.45, 0, .15), 37, (0, -.5, .1))
    else:
        d = ez(u, 0, .8); H.setz(form(1, 1), (-.05, 0, -.45 + schweb(t)), yaw=-.35, offen=.45 + .35 * ez(u, .3, .5), haut=1, zahn=1, angel=1, glow=1, ph=t * 5, wed=.07, lid=blinz(t, (.7,), .75), mood=.35, blick=(3.6, -7, .5), iris=(.2, .85, .8)); st_ = H.flanke() - Vector((.62, .72, .06)) * .36; MN.setz(MANN, st_, yaw=.86, offen=.5, zahn=.6, ph=t * 7, wed=.1, lid=.6, pup=.7); cam((3.9 - .8 * d, -7.2 + .5 * d, .45), (.05, 0, .10), 37, (.4, -.6, -.2))
    licht_(tag, nah); return fx
def stern(d, x, y, r, a, c=(255, 246, 205)): d.polygon([(x + (r if k % 2 == 0 else r * .16) * math.cos(a + k * math.pi / 4), y + (r if k % 2 == 0 else r * .16) * math.sin(a + k * math.pi / 4)) for k in range(8)], fill=c)
def herz_(d, x, y, r, c, kr_=0): P = [(x + r * .0625 * 16 * math.sin(a)**3, y - r * .0625 * (13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a))) for a in np.linspace(0, 6.283, 40)]; d.polygon(P, fill=c); kr_ and d.line([(x + .1 * r, y - .55 * r), (x - .15 * r, y - .15 * r), (x + .18 * r, y + .15 * r), (x - .05 * r, y + .95 * r)], fill=(10, 30, 60), width=max(2, int(r * .12)))
def nach(p, fx):
    im = Image.open(p).convert('RGB'); W_, H_ = im.size; q = W_ / 540; hell = im.point(lambda v: max(0, v - 165) * 2); im = ImageChops.screen(im, hell.filter(ImageFilter.GaussianBlur(28 * q)).point(lambda v: min(255, int(v * 1.2)))); xy = lambda v: (lambda c: (c.x * W_, (1 - c.y) * H_))(wc(sc, ca, Vector(v)))
    for f in fx:
        o = Image.new('RGBA', im.size, 0); d = ImageDraw.Draw(o)
        if f[0] == 'glitzer':
            _, h, k, t = f; M = h.e.matrix_world; rr = np.random.default_rng(5)
            for n in range(34):
                a, b = rr.integers(h.NI + 25, h.NI + 85), rr.integers(int(h.M * .30), int(h.M * .72)); s_ = max(0, math.sin(t * rr.uniform(5, 10) + rr.uniform(0, 6)))**3 * k
                if s_ > .1: x, y = xy(M @ Vector(h.P[a, b])); stern(d, x, y, rr.uniform(9, 26) * q * s_, .2)
            for n in range(26): w_ = n * 2.4 + t * .9; x, y = W_ * (.5 + .62 * math.cos(w_) * (.4 + .6 * ((n * .37) % 1))), H_ * (.42 + .42 * math.sin(w_ * 1.1 + n)); d.ellipse((x - 9 * q, y - 7 * q, x + 9 * q, y + 7 * q), fill=(*[(255, 190, 90), (255, 120, 170), (120, 220, 255)][n % 3], int(110 * k)))
        elif f[0] == 'herz?':
            if f[2] > 0: x, y = xy(f[1].welt((-.2, 0, 2.05))); br = f[3] > .62; herz_(d, x, y + 4 * q * math.sin(f[3] * 20), 34 * q * f[2], (150, 60, 80, 255) if br else (235, 60, 90, 255), br)
        elif f[0] == 'herzen':
            x0, y0 = xy(f[1])
            for n in range(5): a = (f[2] * 1.6 - n * .16); 0 < a < 1 and herz_(d, x0 + (24 * math.sin(n * 2 + a * 5) - 10) * q, y0 - (30 + 230 * a) * q, (11 + 5 * (n % 3)) * q * min(1, a * 6), (240, 70, 100, int(255 * min(1, (1 - a) * 3))))
        elif f[0] == 'denk':
            k = f[2]; g = Image.open('build/stil_wolke.png').convert('RGB'); R_ = int(118 * q * (k + .12 * math.sin(math.pi * k))); cx, cy = 345 * q, 250 * q + 4 * q * math.sin(f[3] * 2)
            if R_ > 6:
                for bx, by, br in ((255, 425, 9), (272, 393, 15)): d.ellipse(((bx - br) * q, (by - br) * q, (bx + br) * q, (by + br) * q), fill='white')
                for a in np.linspace(0, 6.283, 11, False): x, y = cx + R_ * .92 * math.cos(a), cy + R_ * .92 * math.sin(a); z = R_ * .36; d.ellipse((x - z, y - z, x + z, y + z), fill='white')
                m = Image.new('L', (R_ * 2, R_ * 2), 0); ImageDraw.Draw(m).ellipse((0, 0, R_ * 2, R_ * 2), fill=255); o.paste(g.resize((R_ * 2, R_ * 2)), (int(cx - R_), int(cy - R_)), m)
        im.paste(o, (0, 0), o)
    return im
def rechne(i, u, ziel): fx = bild(i, u); r.filepath = os.path.abspath(ziel) + '.png'; bpy.ops.render.render(write_still=True); nach(ziel + '.png', fx).save(ziel + '.tmp.jpg', quality=95); os.replace(ziel + '.tmp.jpg', ziel); os.remove(ziel + '.png')
os.makedirs(DIR, exist_ok=True); os.makedirs('build/v_', exist_ok=True)
if not os.path.exists('build/stil_wolke.png'): Image.open('build/gold.png').convert('RGB').crop((40, 380, 940, 1280)).resize((500, 500)).save('build/stil_wolke.png')
if mode == 'v':
    for i in map(int, sys.argv[2].split(',')):
        for u in map(float, (sys.argv[3] if len(sys.argv) > 3 else '.12,.5,.88').split(',')): a = time.time(); rechne(i, u, f'build/v_/{i:02d}_{int(u * 100):02d}.jpg'); print('v', i, u, round(time.time() - a, 1), flush=True)
else:
    a, b = int(sys.argv[2]), int(sys.argv[3]); n = 0
    for i in range(NS):
        K = max(2, round(DUR[i] * (30 if FPS < 24 and i in (3, 9, 11, 16) else FPS)))  # schnelle Szenen flüssiger
        for k in range(K):
            n += 1; z = f'{DIR}/{i:02d}_{k:04d}.jpg'
            if n % b == a and not os.path.exists(z): rechne(i, k / (K - 1), z); print('bild', i, k, flush=True)
    print('fertig', flush=True)
