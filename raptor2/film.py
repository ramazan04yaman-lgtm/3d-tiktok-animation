# Huhn -> Velociraptor, 19 Szenen.  python film.py v 0,3 [Stellen]  |  python film.py f <rest> <mod>   Umgebung: SK (%), SP (Samples), FPS, DIR_
import sys, time; exec(open('figur.py').read()); from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps; from bpy_extras.object_utils import world_to_camera_view as wc
mode = sys.argv[1]; SK, SP, FPS, DIR = int(os.environ.get('SK', 50)), int(os.environ.get('SP', 10)), int(os.environ.get('FPS', 15)), os.environ.get('DIR_', 'build/roh')
T = json.load(open('zeiten.json')); S = T['sentences']; NS = len(S); st = [0.] + [S[i]['start'] - .08 for i in range(1, NS)] + [T['duration']]; DUR = [st[i + 1] - st[i] for i in range(NS)]
def wu(i, p): return next((w['s'] - st[i]) / DUR[i] for w in S[i]['words'] if w['w'].lower().startswith(p))
exec(open('kulisse.py').read())
H, H2, J, P, E = held(), held(), jaeger(), proto(), echse()
# ---- Requisiten
fleisch = mat('fleisch', (.34, .035, .025), .55, bump=1, bs=7, coat=.1); KEU = bpy.data.objects.new('keule', None); sc.collection.objects.link(KEU)
for o in (kugel((0, 0, 0), .42, fleisch, (1.25, .85, .85)), kugel((.46, 0, 0), .24, fleisch, (1.3, .9, .9)), rohr([(.5, 0, 0), (1.15, 0, 0)], [.075, .07], hell, 12), kugel((1.18, .07, .03), .11, hell, seg=16), kugel((1.18, -.07, -.03), .11, hell, seg=16)): o.parent = KEU
KEUO = [o for o in sc.objects if o.parent == KEU]
stm = mat('staub', (.95, .70, .42), .95, alpha=.34); _n = stm.node_tree; _b = _n.nodes['Principled BSDF']; _w = _n.nodes.new('ShaderNodeLayerWeight'); _w.inputs[0].default_value = .5; _m = _n.nodes.new('ShaderNodeMapRange'); _m.inputs[1].default_value, _m.inputs[2].default_value, _m.inputs[3].default_value, _m.inputs[4].default_value = .05, .85, .42, 0; _m.interpolation_type = 'SMOOTHSTEP'; _n.links.new(_w.outputs['Facing'], _m.inputs[0]); _n.links.new(_m.outputs[0], _b.inputs['Alpha']); _m.name = 'weich'; ST = [kugel((0, 0, -9), 1, stm, seg=14) for _ in range(46)]; kor = mat('korn', (.90, .62, .12), .5)
busch = bpy.data.objects.new('busch', None); sc.collection.objects.link(busch); r_ = np.random.default_rng(4)
for k in range(16): a = r_.normal(size=3); a /= np.linalg.norm(a); b = np.cross(a, r_.normal(size=3)); b /= np.linalg.norm(b); o = rohr([.34 * r_.uniform(.8, 1.05) * (a * math.cos(q) + b * math.sin(q)) for q in np.linspace(0, 5, 14)], [.016] * 14, stein, 6); o.parent = busch
BUO = [o for o in sc.objects if o.parent == busch]
e_ = bpy.data.objects.new('welle', None); sc.collection.objects.link(e_); WEL = Netz(90, 60, False, sand, e_)
def welle(f, hoch=2.55):  # Düne kippt von links über alles; f = Lage der Front
    x, y = np.meshgrid(np.linspace(-13, 7, 90), np.linspace(-4.6, 5.5, 60), indexing='ij'); yk = np.clip((y + 4.3) / 3.0, 0, 1); yk = yk * yk * (3 - 2 * yk); d = np.clip((f + .5 * np.sin(y * 1.3) - x) / 3.0, 0, 1); d = d * d * (3 - 2 * d); ru = .10 * np.sin(x * 2.1 + 1.7 * np.sin(y)) + .05 * np.sin(3.3 * y + x); z = (hoch + ru + .9 * np.exp(-((f - 2.4 - x) / 1.6)**2)) * d * yk - .10; xx = x + .55 * d * (1 - d) * 4 * yk; WEL.setz(np.stack([xx, y, z], -1).reshape(-1, 3), le(A_((.88, .43, .22)), A_((.66, .25, .17)), (.5 + 4 * ru)[..., None].clip(0, 1)).reshape(-1, 3))
# ---- Skelette fürs Museum
def gerippe(v, vier):
    e = bpy.data.objects.new('ger', None); sc.collection.objects.link(e); e.matrix_world = v.e.matrix_world.copy(); O = []; C = v.C
    for k in range(6 if vier else 2, 88, 3): O.append(kugel(C[k], .085 if 25 < k < 70 else .05, hell, (1, .8, 1.2), 12))
    O.append(rohr(C[::4], [.03] * len(C[::4]), hell, 8)); T_, N_, S_ = rahmen(C); sp = v.D['sp'] if vier else RAPT['sp']; X = kurve(sp, 90)
    for k in range(40, 60, 3) if vier else range(40, 60, 3): w, h = X[k, 2] * .92, X[k, 3] * .95; [O.append(rohr([C[k] + S_[k] * sg * w * math.sin(a) + N_[k] * h * math.cos(a) for a in np.linspace(.1, 2.6, 10)], [.032 - .018 * q for q in np.linspace(0, 1, 10)], hell, 8)) for sg in (-1, 1)]
    for L in v.KNO: O.append(rohr(L, [.07, .055, .05, .05][:len(L)], hell, 8)); [O.append(kugel(p, .085, hell, seg=12)) for p in L]
    for n in [v.ok, v.uk, v.zu_] + ([v.kr] if vier else [v.zt, v.kl, v.si, v.fi]):
        if n is None or (vier and n is v.zu_): continue
        o = n.o.copy(); o.data = n.o.data.copy(); o.data.materials.clear(); o.data.materials.append(hell); sc.collection.objects.link(o); O.append(o)
    for A in v.au: o = A['w']; O.append(kugel(o.location, o.scale[0] * .93, dunkel, seg=20))
    for o in O: o.parent = e
    return [o for o in sc.objects if o.parent == e]
def kampf(z, t=0., zu=1., beben=0., ger=False):  # Raptor und Protoceratops ineinander verkeilt
    b = beben * math.sin(t * 31) * .03; H.setz(form(1, 1, 1), (-1.15, .05, z), yaw=.06 + b, neig=.16 + b, h=1, sichel=1, klapp=.1, offen=.25 + .25 * (1 + math.sin(t * 9)) * beben, zahn=1, kopf=(.10, 0, .20), hp=-.30, arm=(.45, -.28, .18), fuss=(None, A_([1.10, .22, .62, .5])), lid=.25, mood=-.5, pup=.38, blick=(1, -1, 1.2 + z), ph=t * 3, wed=.15)
    hd = H.welt(H.HA[0]); P.setz((0, 0, z), yaw=math.pi - .12 + b, duck=.18, offen=.55 * (1 - zu) + .16, hp=-.02, lid=.8, mood=.75, blick=(-3, -3, 1), ph=t * 3); m = P.maul(.72); P.setz((hd.x - m.x, hd.y - m.y + .02, z), yaw=math.pi - .12 + b, duck=.18, kopf=(0, 0, (hd.z - m.z) / 1.), offen=.55 * (1 - zu) + .16, hp=-.02 + b, lid=.8, mood=.75, blick=(-2.4, -3.5, 1.2), ph=t * 3)
if 17 in (list(range(NS)) if mode == 'f' else list(map(int, sys.argv[2].split(',')))): kampf(.60); GER = gerippe(H, False) + gerippe(P, True)
else: GER = []
# ---- Licht, Himmel, Kamera
def sonne(e): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.angle = .06; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); return l, o
SL, SO = sonne(3); FL, FO = sonne(1); FO.rotation_euler = (1.15, .1, -.55); RL, RO = sonne(1); RO.rotation_euler = (-1.0, .25, .3)
SPT = []
for p, z, g in (((-2.5, -4, 7), (-.9, 0, 1.6), 1300), ((3, -4.5, 7), (1, 0, 1.2), 1150), ((0, 3, 7.5), (0, 0, 1.2), 500), ((3.4, -8, 5.5), (1.75, -1, 1.1), 700)): l = bpy.data.lights.new('sp', 'SPOT'); l.energy = g; l.color = (1, .86, .66); l.spot_size = .75; l.spot_blend = .6; l.shadow_soft_size = .25; o = bpy.data.objects.new('sp', l); sc.collection.objects.link(o); o.location = p; o.rotation_euler = (Vector(z) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); SPT.append((o, l, g))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; tc = N.new('ShaderNodeTexCoord'); sx = N.new('ShaderNodeSeparateXYZ'); rp = N.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs['Z'], rp.inputs[0]); L.new(rp.outputs[0], N['Background'].inputs[0]); lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMix'); L.new(lp.outputs['Is Camera Ray'], mx.inputs['Factor']); mx.inputs['B'].default_value = 1.; L.new(mx.outputs[0], N['Background'].inputs[1])
NEB = [(n, next(q for q in m.node_tree.nodes if q.type == 'MAP_RANGE' and q.name != 'weich')) for m in bpy.data.materials if m.node_tree and any(q.type == 'MAP_RANGE' for q in m.node_tree.nodes) for n in m.node_tree.nodes if n.type == 'EMISSION']
def ort(i, t):
    an, ho, ze, sf, se, sr, wl = ORTE[SZ[i]]; an = an.split()
    for n, L_ in KU.items():
        for o in L_: zeig(o, n in an)
    for o, p in WK: o.location = p + Vector((.12 * t, 0, 0))
    for o in GER: zeig(o, i == 17)
    for n, m in NEB: n.inputs[0].default_value = (*ho, 1); m.inputs['From Min'].default_value = 13; m.inputs['From Max'].default_value = 62 if SZ[i] != 'museum' else 300
    e = rp.color_ramp.elements; e[0].position = .0; e[0].color = (*ho, 1); e[1].position = .48; e[1].color = (*ze, 1); mx.inputs['A'].default_value = wl; SL.energy, SL.color = se, sf; SO.rotation_euler = sr; FL.energy = se * (.24 if SZ[i] != 'nacht' else .55); FL.color = tuple(.5 * a + .5 for a in ho); RL.energy = se * .30; RL.color = ho
    for o, l, g in SPT: l.energy = g if i == 17 else 0
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(ca); sc.camera = ca; ca.data.sensor_fit = 'VERTICAL'; ca.data.sensor_height = 36; ca.data.dof.use_dof = True; ca.data.clip_end = 300
def cam(p, z, lens=38, fokus=None, blende=1.8, roll=0): p, z = Vector(p), Vector(z); ca.location = p; q = (z - p).to_track_quat('-Z', 'Y'); ca.rotation_euler = (q.to_matrix() @ Matrix.Rotation(roll, 3, 'Z')).to_euler(); ca.data.lens = lens; ca.data.dof.focus_distance = (p - Vector(fokus or z)).length; ca.data.dof.aperture_fstop = blende
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = SP; sc.cycles.use_denoising = True; sc.cycles.denoiser = 'OPENIMAGEDENOISE'; sc.cycles.max_bounces = 2; sc.cycles.use_light_tree = False; sc.cycles.denoising_prefilter = 'FAST'; sc.cycles.transparent_max_bounces = 8; r.resolution_x, r.resolution_y = 1080, 1920; r.resolution_percentage = SK; r.use_persistent_data = False; r.threads_mode = 'FIXED'; r.threads = 2 if mode == 'f' or os.environ.get('HALB') else 4
sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.exposure = -.08; r.image_settings.file_format = 'PNG'
def blinz(t, mal, lid): return max([lid] + [lid + (2.3 - lid) * max(0, 1 - abs(t - m) / .10) for m in mal])
def puff(q, t, n0=0, n=10, g=.30, d=.7, hoch=.5, breit=.7):  # Staubwolke am Ort q, t Sekunden nach dem Aufprall
    for k in range(n):
        o = ST[n0 + k]; a = k * 2.4; u = t / d
        if 0 < u < 1: o.location = Vector(q) + Vector((math.cos(a) * breit * (.3 + .7 * u**.6), math.sin(a) * breit * .5 * (.3 + .7 * u**.6), .08 + hoch * (.3 + .7 * ((k * .37) % 1)) * u**.7)); o.scale = (g * (.5 + .8 * ((k * .61) % 1)) * min(1, u * 6) * (1 - u)**.6,) * 3
def spur_(x, y, v, t, n0=0, n=14, g=.17):  # Staubfahne hinter einem Läufer (Lage x zur Zeit t, Tempo v)
    for k in range(n):
        a = (t * 9 + k) % n / 9; o = ST[n0 + k]; tt = t - a
        if tt > 0: o.location = (x - v * a + .1 * math.sin(k * 5), y + .18 * math.sin(k * 3.1), .05 + .45 * a**.7); o.scale = (g * (.5 + a) * max(0, 1 - a / (n / 9)) * (1 + .4 * math.sin(k * 2)),) * 3
def keule(p=None, rot=0., gr=1.): [zeig(o, p is not None) for o in KEUO]; p is not None and (setattr(KEU, 'location', p), setattr(KEU, 'rotation_euler', (0, rot, .3)), setattr(KEU, 'scale', (gr,) * 3))
G3 = 9.81
def bild(i, u):
    t = u * DUR[i]; [f.aus() for f in (H, H2, J, P, E)]; fx = []; keule(); [zeig(o, False) for o in BUO]; zeig(WEL.o, False)
    for o in ST: o.location = (0, 0, -9)
    if i == 0:
        q = min(1, t / .55); z = 4.2 * (1 - q * q); la = t - .55; sq = .22 * math.exp(-max(0, la) * 7) * math.cos(max(0, la) * 20) if la > 0 else 0; k = wu(0, 'wenigen'); g = ez(u, k - .10, k + .10); n = wu(0, 'chicken'); hy = .9 * math.sin(t * 2.2) * ez(t, .9, 1.3) * (1 - g) + 2.0 * ez(u, k + .06, k + .14) * (1 - ez(u, n - .05, n + .02))
        H.setz(form(), (.15, 0, z), yaw=-.55, duck=.9 * sq, flatter=1.3 * (1 - q) + (.5 + .5 * math.sin(t * 40)) * .7 * (q < 1) + .5 * g * abs(math.sin(t * 18)), offen=.5 * (q < 1) + .18 + .25 * g, hy=hy, lid=blinz(t, (1.3, 2.4), .25), mood=-.35, pup=.6 - .28 * g, blick=(4, -7, 1.6) if g < .1 or u > n else (-3, 5, 3.5)); puff((.1, 0, 0), la, 0, 30, .30, 1.0, .35, 1.5)
        J.setz(form(1, 1, 1), (le(-15, -4.9, g), 4.6, -.5), yaw=-.28, neig=-.05, kopf=(.25, 0, -.35), h=1, offen=.15 + .55 * ez(u, n - .1, n), zahn=1, hp=-.25, ph=t * 5, schritt=.5 * (1 - g), lid=.95, mood=.7, blick=(.1, 0, 1.2), sichel=1, klapp=1); cam((2.5, -7.8, 1.5 + .25 * (1 - q)), (-.25, 0, 1.40 + .9 * (1 - q) * .6), 41, (.1, -.3, 1.2)); fx.append(('nugget', ez(u, n - .02, n + .08)))
    elif i == 1:
        k = wu(1, 'picken'); pk = max(0, math.sin((t - .2) * 6.5))**2 * ez(u, .08, .16) * (1 - ez(u, k + .10, k + .16)); tr = ez(u, k + .12, k + .22); H.setz(form(), (-.25, 0, 0), yaw=-.35, neig=-.45 * pk, kopf=(.55 * pk, 0, -1.02 * pk), hp=-.75 * pk - .25 * tr, hy=.8 * math.sin(t * 2.6) * tr, offen=.12 + .25 * pk, lid=blinz(t, (k * DUR[1] + .9,), .32 + .25 * tr), mood=-.7 * tr, blick=(1.5, -1, 0) if tr < .2 else (3, -6, 1.3), pup=.6); puff((.75, -.2, 0), ((t - .2) % .966) - .24, 0, 6, .10, .5, .2, .3); cam((3.1, -6.3 - .9 * u, 1.7), (.05, 0, .95), 43, (.1, -.3, 1.0))
        [zeig(o, True) for o in BUO]; busch.location = (le(5.5, -5.5, ez(u, .35, 1.05)), 1.9, .36 + .18 * abs(math.sin(t * 5))); busch.rotation_euler = (0, -t * 5, .3)
    elif i == 2:
        k = ez(u, .08, wu(2, 'schnauze') + .05); z = ez(u, wu(2, 'zähnen') - .05, wu(2, 'zähnen') + .10); n = ez(u, wu(2, 'gezackt') - .08, wu(2, 'gezackt') + .05); m = ez(u, wu(2, 'steak') + .02, 1); H.setz(form(k, 0, 0), (-.15, 0, .02 * math.sin(t * 40) * (0 < k < 1)), yaw=-.45 - .25 * n, hk=k, h=.0, offen=.10 + .15 * abs(math.sin(t * 8)) * (0 < k < 1) + .50 * z - .22 * m, zahn=z, lid=le(.32, .60, z), mood=.4 * z, blick=(1.6, -1.6, 1.7) if u < .55 else (4, -6, 1.8), pup=.58, hr=.08 * math.sin(t * 2)); cam(le(Vector((3.3, -5.4, 1.9)), Vector((2.9, -2.9, 1.9)), n), le(Vector((.25, 0, 1.25)), Vector((.95, -.25, 1.78)), n), 38, tuple(le(Vector((.6, -.2, 1.7)), Vector((1.0, -.5, 1.8)), n))); m > 0 and fx.append(('blitz', H.maul(.55), m))
    elif i == 3:
        b = wu(3, 'fleisch'); zu = ez(u, b - .06, b + .03); rei = math.sin(t * 15) * zu * (1 - ez(u, .9, 1)); H.setz(form(1, 0, 0), (-.5, 0, 0), yaw=-.30 + .05 * rei, hk=1, zahn=1, neig=-.25, kopf=(.40, 0, -.62 + .08 * rei), hp=-.35 + .15 * rei, hy=.12 * rei, offen=.75 * (1 - zu) + .20, lid=.55, mood=.35, blick=(1.6, -1.0, .6), pup=.7); m = H.maul(.72); keule(le(Vector((1.35, -.35, .42)), m + Vector((.18, -.02, -.10)), zu), -.45 + .3 * rei, .8); puff((1.3, -.3, 0), (u - b) * DUR[3], 0, 8, .16, .6, .3, .5); cam((3.0, -5.9, 1.5), (.62, 0, 1.05), 37, (.6, -.3, 1.0))
    elif i == 4:
        v = 1.25; x = -1.0 + v * t; w_ = wu(4, 'rennt'); ex = le(.9, 1.5, u) + x * .25 + 9 * max(0, u - w_)**1.15; H.setz(form(1, 0, 0), (x, 0, 0), yaw=.0 - .15, hk=1, zahn=1, offen=.45 + .12 * math.sin(t * 9), ph=t * 17, schritt=.17, hub=.14, neig=-.22 + .05 * math.sin(t * 17), kopf=(.25, 0, -.2), flatter=.45 + .35 * math.sin(t * 22), lid=.3, mood=-.45, blick=(ex + 1, -.6, .4), pup=.55); E.setz((ex + .8, -.55, .0), yaw=-.10 + .12 * math.sin(t * 9), ph=t * 26, schritt=.15, hub=.12, wed=.35, offen=.25, hy=.3, lid=.5, mood=.3, blick=(x + 2, -7, 1.4)); spur_(ex - .6, -.5, 4, t, 0, 14, .13); c = x * .9 + .75 + .9 * ez(u, w_, 1); cam((c + 1.2, -7.6, 1.35), (c, 0, .95), 38, (c, -.3, .8))
    elif i == 5:
        b = ez(u, .05, wu(5, 'kräftig') + .03); s_ = wu(5, 'schwanz'); k = ez(u, wu(5, 'hinten') - .02, s_ + .06); kv = wu(5, 'kurve'); q = ez(u, kv - .10, kv + .02) * (1 - ez(u, .92, 1.0)); a = math.sin((u - kv) * DUR[5] * 4.2) * q; zi = 1 if 0 < b < 1 or 0 < k < 1 else 0; H.setz(form(1, b, k), (-.1 + .35 * k, 0, .015 * math.sin(t * 45) * zi), yaw=le(-.55, -1.05, k * (1 - q)) + .25 * q + .55 * a, hk=1, h=max(.001, min(.999, .15 * b + .85 * ez(u, .25, s_ + .05))) if u < s_ + .05 else 1, roll=-.18 * a, zahn=1, offen=.15 + .2 * zi, wed=.5 * abs(a) + .15, ph=t * 3, hy=-.45 * a, lid=blinz(t, (1.6, 3.3), .42), mood=.1, blick=(3.2, -7, 2.0) if u < .25 or u > .8 else (-1.5, -4, .6), schritt=.35 * q, sichel=0); cam(le(Vector((3.2, -6.4, 1.3)), Vector((2.6, -9.0, 2.0)), max(b * .5, k)), le(Vector((0, 0, 1.15)), Vector((.25, 0, 1.50)), max(b * .6, k)), le(40, 34, max(b * .6, k)), (.2, -.3, 1.4))
    elif i == 6:
        v = 7.5; x = -8 + v * t; H.setz(form(1, 1, 1), (x, 0, .05 * abs(math.sin(t * 14))), yaw=.0, h=1, zahn=1, offen=.30, ph=-t * 14.5 + math.pi, schritt=.85, hub=.55, duck=.10, kopf=(.30, 0, -.45), hp=.05, wed=.12, lid=.85, mood=.6, blick=(x + 9, -3.5, 1.2), sichel=0, arm=(-.05, 0, .12)); spur_(x - .5, 0, v, t, 0, 20, .26); cam((x + 2.9 - .5 * u, -7.4, 1.0), (x + .62, 0, 1.55), 30.5, (x + .5, -.3, 1.6), roll=.02 * math.sin(t * 28))
    elif i == 7:
        k = wu(7, 'schüttelt'); ab = wu(7, 'einfach'); w_ = ez(u, k - .06, k) * (1 - ez(u, ab + .05, ab + .12)); s_ = math.sin(t * 22) * w_; fl = max(0, (u - ab) * DUR[7]); P.setz((.25, .5, 0), yaw=-.42 + .12 * s_, roll=.12 * s_, duck=.05 * abs(s_), ph=t * 5, schritt=.05 * w_, offen=.12 + .25 * w_, lid=blinz(t, (1.0,), .75), mood=.35, blick=(3, -7, 1.0) if u < k else (-2, -4, 2.5), hp=.1 * s_, hy=.15 * s_)
        p0 = P.welt((-.15, 0, 1.58)); vx, vz = -2.3, 5.2; lx = p0 + Vector((vx * fl, -1.9 * fl, max(-9, vz * fl - .5 * G3 * fl * fl))); tl = (vz + math.sqrt(vz * vz + 2 * G3 * 1.6)) / G3; am = fl > tl; lx.z = .45 if am else lx.z; lx.x = lx.x if not am else p0.x + vx * tl; lx.y = lx.y if not am else p0.y - 1.9 * tl
        H.setz(form(1, 1, 1), lx, yaw=-.42 + .15 * s_, pitch=-.55 * w_ * 0 + (-1.9 * min(1, fl / tl) if fl > 0 else .10 * s_), roll=.15 * s_ + (.5 * min(1, fl / tl)), h=1, zahn=1, offen=.2 + .4 * w_ + .3 * (0 < fl < tl), duck=.35, kopf=(0, 0, .05 * s_), hy=.3 * s_, flatter=.9 * abs(s_) + 1.1 * (0 < fl < tl) * abs(math.sin(t * 20)), gr=.80, lid=.35 if w_ < .3 else .1, mood=.3 - 1.0 * (w_ > .2), pup=.5 - .2 * w_, blick=(3, -7, 1.5) if u < k else None, schritt=.3 * (0 < fl < tl), ph=t * 16, wed=.3 * w_); puff((lx.x, lx.y, 0), fl - tl, 0, 16, .40, .9); cam((2.2, -9.6, 1.8), (.15, 0, 1.75), 34, (.1, -.3, 1.7), roll=.012 * s_)
    elif i == 8:
        k = wu(8, 'riesige'); a = ez(u, .18, k + .16); n = ez(u, k + .02, wu(8, 'gebogen') + .05); auf = ez(u, .85, 1.); H.setz(form(1, 1, 1), (0, 0, 0), yaw=-.75, h=1, zahn=1, sichel=a * (1 + .10 * math.sin(t * 24) * (a < 1)), klapp=.55 + .45 * math.sin(t * 2.2) * (a > .9) * .5, fuss=(A_([.62, -.34, .42 + .03 * math.sin(t * 2), .5]), None), offen=.15, lid=.45, mood=.3, blick=(.7, -1.8, .3), kopf=(0, 0, -.1), hp=-.45, hy=-.2); f = H.welt(H.fussort[0]); cam(le(Vector((3.4, -7.6, 1.6)), f + Vector((1.1, -2.3, .55)), ez(u, 0, .32)), le(Vector((.1, 0, 1.5)), f + Vector((.06, 0, .28)), ez(u, 0, .32)), 38, tuple(f + Vector((0, -.15, .2))), 2.2); u > wu(8, 'sichel') and fx.append(('blitz', H.welt(H.SI[0, 11, 3]), ez(u, wu(8, 'sichel'), 1)))
    elif i == 9:
        v = 1.5; x = -2.2 + v * t; H.setz(form(1, 1, 1), (x, 0, 0), yaw=0, h=1, zahn=1, sichel=1, klapp=0, ph=-t * 4.6, schritt=.52, hub=.35, offen=.1, lid=.4); cam((x + 1.35, -2.9, .55), (x + .18, 0, .42), 36, (x + .2, -.35, .25), 2.2); ff = min(range(2), key=lambda j: H.fussort[j][2]); q = H.welt(H.SI[ff][:, :].reshape(-1, 3)[H.SI[ff][:, :, 2].argmin()]); H.fussort[ff][2] < .10 and fx.append(('funken', q, t, 1)); puff((x + .1, 0, 0), t % .68, 0, 8, .10, .6, .2, .4)
    elif i == 10:
        k = wu(10, 'hoch'); a = ez(u, k - .22, k - .02); n = ez(u, k - .02, k + .14); v = le(1.5, 7.0, n); x = 1.5 * t - 2 + 5.5 * max(0, t - (k - .02) * DUR[10]) * (1 if n > 0 else 0) * min(1, n + .3); H.setz(form(1, 1, 1), (x, 0, .04 * abs(math.sin(t * 13)) * n), yaw=0, h=1, zahn=1, sichel=1, klapp=min(1, a * 1.0) + .12 * math.sin(a * math.pi), ph=-(t * 4.6 + 9 * max(0, t - k * DUR[10])), schritt=le(.45, .82, n), hub=le(.3, .52, n), offen=.10 + .25 * n, kopf=(.28 * n, 0, -.42 * n), lid=.75, mood=.5, blick=(x + 8, -3, 1.3), duck=.1 * n); n > .2 and spur_(x - .4, 0, v, t, 0, 20, .24)
        cam(le(Vector((x + 1.3, -2.9, .6)), Vector((x + 2.9, -7.6, 1.05)), n), le(Vector((x + .18, 0, .48)), Vector((x + .62, 0, 1.52)), n), le(36, 30.5, n), (x + .3, -.3, .6 + .8 * n), 2.2); 0 < a < 1 and fx.append(('blitz', H.welt(H.SI[0, 11, 3]), a))
    elif i == 11:
        z = math.sin(t * 52); H.setz(form(1, 1, 1), (.10 + .012 * z, 0, 0), yaw=-.75 + .012 * z, h=1, zahn=.9, offen=.10 + .05 * abs(math.sin(t * 40)), duck=.28 + .01 * z, kopf=(-.25, 0, -.25 + .01 * z), hp=-.1, hy=-.1 + .02 * z, arm=(-.15, -.20, .18), lid=blinz(t, (1.2,), .5), mood=-.75, pup=.45, blick=(3, -7, 1.9), sichel=1, klapp=1, wed=.25, ph=t); cam((2.7, -7.9 + .4 * u, 1.6), (.05, 0, 1.62), 40, (.2, -.3, 1.6)); fx.append(('kalt', H.maul(.9), t, u))
    elif i == 12:
        a = ez(u, .10, wu(12, 'federn') + .08); f = wu(12, 'obwohl'); g = ez(u, f - .03, f + .05); fk = wu(12, 'fliegen'); w_ = g * (1 - ez(u, fk + .04, fk + .10)); ho = .62 * max(0, math.sin(np.pi * np.clip((u - f - .05) / max(.05, fk - f), 0, 1))); la = (u - f - .05 - (fk - f)) * DUR[12]; sq = .30 * math.exp(-max(0, la) * 6) if la > 0 else 0; H.setz(form(1, 1, 1), (0, 0, ho), yaw=-.75, h=1, zahn=1, plust=a * (1 - .55 * g) + .06 * math.sin(t * 3) * a, duck=.15 * (1 - a) + sq, flatter=1.25 * w_ * (.55 + .45 * math.sin(t * 24)) + .05, offen=.10 + .4 * w_, lid=le(.95, .35, max(g, 1 - a)) if u < f else (.3 if la < 0 else blinz(la, (.5,), .8)), mood=-.1 if la < 0 else -.5, blick=(3, -7, 1.8) if u < f else ((2, -4, 6) if la < 0 else (4, -7, 1.7)), sichel=1, klapp=1, wed=.2, ph=t * 2, schritt=.25 * (ho > .05), pup=.6); puff((0, 0, 0), la, 0, 18, .17, .8, .25, 1.5); cam((2.6, -8.3, 1.7), (.0, 0, 1.75), 37, (.2, -.3, 1.6))
    elif i == 13:
        a = wu(13, 'auf'); d = wu(13, 'drückst'); bo = wu(13, 'boden'); q = ez(u, d, bo); sp_ = np.clip((u - .02) / (a - .02), 0, 1); P.setz((.55, .35, -.42 * q), yaw=-.38, roll=.05 * math.sin(t * 17) * (sp_ >= 1) * (1 - q), ph=t * 4, duck=.30 * q, schlaff=.4 * q, offen=.12 + .3 * (sp_ >= 1) * abs(math.sin(t * 9)) * (1 - q), lid=.3 if sp_ < 1 else blinz(t, (), le(.2, 1.3, q)), mood=-.5, blick=(3, -6, .8) if sp_ < .5 else (1, -5, 2.5), pup=.55 - .2 * (sp_ > .8), hp=-.15 * q); ob = P.welt((-.10, 0, 1.56 - .28 * q)); v0 = Vector((-4.6, -1.5, 0)); p = v0.lerp(ob, float(sp_)); p.z += 2.4 * 4 * sp_ * (1 - sp_) * .55
        H.setz(form(1, 1, 1), p, yaw=-.22 - .16 * sp_, h=1, zahn=1, sichel=1, klapp=1 - ez(sp_, .7, 1), gr=.86, pitch=.25 * (1 - sp_) * (sp_ > .05) - .05, schritt=.35 * (sp_ < 1), ph=2.2 + t * 2, duck=.10 + .22 * ez(sp_, .85, 1) + .12 * q, flatter=(1.0 + .25 * math.sin(t * 20)) * (1 - .55 * q) * ez(sp_, .1, .5), offen=.55 - .2 * q, kopf=(.1, 0, -.15 * q), hp=-.1, lid=.7, mood=.6, blick=(3, -6, .9) if q < .6 else (4, -8, 2.2), wed=.25); puff((.5, .2, 0), (u - bo) * DUR[13], 0, 20, .45, 1.1, .6, 1.5); puff(v0, t - .05, 22, 10, .25, .7); cam((2.3, -9.8 + .5 * q, 1.7), (.30, 0, 1.75 - .25 * q), 33.5, (.2, -.2, 1.5))
    elif i == 14:
        b = wu(14, 'beißt'); zu = ez(u, b - .03, b + .05); z = zu * (1 - .3 * u); kampf(0, t, zu, z); cam(le(Vector((1.5, -9.4, 1.6)), Vector((1.0, -7.2, 1.45)), ez(u, wu(14, 'arm') - .15, 1)), (.10, 0, 1.40), 33, (-.1, -.3, 1.2), roll=.010 * math.sin(t * 30) * zu); zu > .5 and fx.append(('autsch', H.welt(H.HA[0]), (u - b) * DUR[14]))
    elif i == 15:
        k = wu(15, 'begräbt'); g = ez(u, k - .12, wu(15, 'riesige') + .12); kampf(0, t, 1, .8 * (1 - g)); zeig(WEL.o, True); f = le(-9.5, 9.5, g); welle(f, le(3.4, 2.72, ez(g, .55, 1)))
        if .03 < g < .97:
            for k_ in range(40): o = ST[k_]; a = k_ * 2.4; o.location = (f - 1.2 + 1.1 * math.sin(a), -2.6 + 4.5 * ((k_ * .37) % 1), .5 + 2.8 * ((k_ * .61 + t * .7) % 1)); o.scale = (.28 + .30 * ((k_ * .23) % 1),) * 3
        cam((1.2 + .04 * math.sin(t * 37) * (.05 < g < 1), -10.4, 2.3), (.05, 0, 1.75), 35, (0, -.3, 1.4))
    elif i == 16:
        H.setz(form(), (0, 0, 0), yaw=-.5, offen=.12 + .1 * max(0, math.sin(t * 6)), hr=.22 * ez(u, .3, .5), lid=blinz(t, (.5, 1.4), .32), mood=-.2, blick=(3.5, -6, 1.5), pup=.7, flatter=.2 * max(0, math.sin(t * 9))); cam((2.6 - .3 * u, -5.9 + .5 * u, 1.45), (.1, 0, 1.15), 38, (.1, -.3, 1.2)); fx.append(('foto', u))
    elif i == 17:
        bl = wu(17, 'immer'); H2.setz(form(), (1.75, -1.05, .66), yaw=2.3, gr=.52, offen=.10 + .25 * ez(u, bl, bl + .1), hp=.30, kopf=(0, 0, .05), hy=.25 * math.sin(t * 1.5), lid=.2, mood=-.2, pup=.6, blick=(-.6, 0, 2.6) if u < .82 else (2.6, -12, 1.8)); cam(le(Vector((2.9, -10.8, 2.5)), Vector((1.3, -9.0, 2.0)), ez(u, 0, 1)), (.10, 0, 1.72), 34, (0, -.3, 1.5))
    else:
        d = ez(u, 0, .7); k = wu(18, 'velociraptor'); g = ez(u, k - .10, k) * (1 - ez(u, .93, 1)); H.setz(form(1, 1, 1), (.25, 0, 0), yaw=-.85, h=1, zahn=1, sichel=1, klapp=1, offen=.15 + .60 * g, hp=.25 * g, kopf=(.05, 0, .12 * g), hr=.05 * math.sin(t * 2), lid=blinz(t, (.6,), .65), mood=.3, blick=(3.0, -8, 2.0), wed=.35, ph=t * 2.4, flatter=.55 * g, plust=.15); cam((3.3 - .8 * d, -8.7 + .6 * d, 1.25), (.0, 0, 1.72), 37, (.3, -.4, 1.8))
    ort(i, t); return fx
# ---- 2D-Effekte
def stern(d, x, y, r, a, c=(255, 250, 225)): d.polygon([(x + (r if k % 2 == 0 else r * .14) * math.cos(a + k * math.pi / 4), y + (r if k % 2 == 0 else r * .14) * math.sin(a + k * math.pi / 4)) for k in range(8)], fill=c)
back = lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2
def nach(p, fx):
    im = Image.open(p).convert('RGB'); W_, H_ = im.size; q = W_ / 540; he = im.point(lambda v: max(0, v - 205) * 2); im = ImageChops.screen(im, he.filter(ImageFilter.GaussianBlur(22 * q)).point(lambda v: min(255, int(v * .55)))); xy = lambda v: (lambda c: (c.x * W_, (1 - c.y) * H_))(wc(sc, ca, Vector(v)))
    for f in fx:
        o = Image.new('RGBA', im.size, 0); d = ImageDraw.Draw(o)
        if f[0] == 'blitz' and 0 < f[2] < 1: x, y = xy(f[1]); a = math.sin(f[2] * math.pi); stern(d, x, y, 62 * q * a, f[2] * 1.5); stern(d, x + 30 * q, y - 24 * q, 24 * q * a, -f[2])
        elif f[0] == 'nugget' and f[1] > 0:
            k = back(f[1]); cx, cy = 392 * q, 205 * q; w = 92 * q * k
            for bx, by, br in ((345, 352, 8), (362, 322, 13)): d.ellipse(((bx - br) * q, (by - br) * q, (bx + br) * q, (by + br) * q), fill='white')
            for a in np.linspace(0, 6.283, 10, False): x, y = cx + w * .78 * math.cos(a), cy + w * .55 * math.sin(a); z = w * .42; d.ellipse((x - z, y - z, x + z, y + z), fill='white')
            d.ellipse((cx - w * .8, cy - w * .6, cx + w * .8, cy + w * .6), fill='white'); r0 = np.random.default_rng(2)
            for s_, c in ((1.08, (150, 78, 18)), (1., (226, 146, 48))): d.polygon([(cx + w * .58 * s_ * (1 + .09 * math.sin(3 * a + 1) + .05 * math.sin(7 * a)) * math.cos(a), cy + w * .40 * s_ * (1 + .10 * math.sin(2 * a) + .05 * math.sin(6 * a)) * math.sin(a)) for a in np.linspace(0, 6.283, 50)], fill=c)
            for _ in range(46): a, b = r0.uniform(0, 6.28), r0.random()**.5 * .9; x, y = cx + w * .52 * b * math.cos(a), cy + w * .34 * b * math.sin(a); z = w * r0.uniform(.015, .04); d.ellipse((x - z, y - z, x + z, y + z), fill=[(250, 186, 88), (190, 108, 28)][_ % 2])
        elif f[0] == 'funken':
            x, y = xy(f[1]); r0 = np.random.default_rng(int(f[2] * 30))
            for _ in range(16): a = r0.uniform(2.3, 4.6); l0, l1 = r0.uniform(4, 30) * q, r0.uniform(34, 78) * q; d.line([(x + l0 * math.cos(a), y + l0 * math.sin(a)), (x + l1 * math.cos(a), y + l1 * math.sin(a) + 6 * q)], fill=[(255, 214, 90, 255), (255, 150, 40, 255), (255, 250, 210, 255)][_ % 3], width=max(1, int(2.6 * q)))
            stern(d, x, y, 24 * q, f[2] * 9)
        elif f[0] == 'kalt':
            x0, y0 = xy(f[1]); g = Image.new('RGBA', im.size, 0); e = ImageDraw.Draw(g)
            for n in range(9): a = (f[2] * .9 + n / 9) % 1; z = (8 + 34 * a) * q; x, y = x0 + (70 * a + 8 * math.sin(n * 3)) * q, y0 - (26 * a + 6 * math.cos(n * 2)) * q; e.ellipse((x - z, y - z, x + z, y + z), fill=(225, 238, 255, int(70 * (1 - a))))
            o.alpha_composite(g.filter(ImageFilter.GaussianBlur(7 * q)))
            for n in range(46): x = (n * 97.3 + 26 * math.sin(f[2] * 1.3 + n)) % 540; y = (n * 171.7 + f[2] * (60 + 9 * (n % 7))) % 960; z = (1.3 + 1.9 * ((n * .37) % 1)); d.ellipse(((x - z) * q, (y - z) * q, (x + z) * q, (y + z) * q), fill=(235, 244, 255, 200))
        elif f[0] == 'autsch':
            x, y = xy(f[1]); a = f[2]
            if a < .5: k = back(min(1, a / .15)) * (1 - max(0, a - .35) / .15); [d.line([(x + 34 * q * k * math.cos(b), y + 34 * q * k * math.sin(b)), (x + 74 * q * k * math.cos(b), y + 74 * q * k * math.sin(b))], fill=(255, 240, 200, 255), width=int(5 * q)) for b in np.linspace(0, 6.283, 11, False)]
        elif f[0] == 'foto':
            g = ImageOps.colorize(ImageOps.grayscale(im), (52, 28, 14), (255, 240, 208), (176, 124, 78)); k = .78; w2, h2 = int(W_ * k), int(H_ * .56); g = g.crop((0, int(H_ * .16), W_, int(H_ * .16) + int(W_ * h2 / w2))).resize((w2, h2)); ra = Image.new('RGBA', (w2 + int(44 * q), h2 + int(44 * q)), (250, 244, 228, 255)); ra.paste(g, (int(22 * q), int(22 * q))); ra = ra.rotate(-3.5 + 2 * f[1], expand=True, resample=Image.BICUBIC); im = ImageOps.colorize(ImageOps.grayscale(im).filter(ImageFilter.GaussianBlur(16 * q)), (18, 9, 5), (120, 74, 44)); im.paste(ra, (int((W_ - ra.width) / 2), int(H_ * .40 - ra.height / 2)), ra); continue
        im.paste(o, (0, 0), o)
    return im
def rechne(i, u, ziel): fx = bild(i, u); r.filepath = os.path.abspath(ziel) + '.png'; bpy.ops.render.render(write_still=True); nach(ziel + '.png', fx).save(ziel + '.tmp.jpg', quality=95); os.replace(ziel + '.tmp.jpg', ziel); os.remove(ziel + '.png')
os.makedirs(DIR, exist_ok=True); os.makedirs('build/v_', exist_ok=True)
if mode == 'v':
    for i in map(int, sys.argv[2].split(',')):
        for u in map(float, (sys.argv[3] if len(sys.argv) > 3 else '.12,.5,.88').split(',')): a = time.time(); rechne(i, u, f'build/v_/{i:02d}_{int(u * 100):02d}.jpg'); print('v', i, u, round(time.time() - a, 1), flush=True)
else:
    a, b = int(sys.argv[2]), int(sys.argv[3]); n = 0
    for i in (map(int, os.environ['NUR'].split(',')) if 'NUR' in os.environ else range(NS)):
        K = max(2, round(DUR[i] * (30 if FPS > 20 and i in (0, 4, 6, 7, 9, 10, 12, 13, 15) else FPS)))
        for k in range(K):
            n += 1; z = f'{DIR}/{i:02d}_{k:04d}.jpg'
            if n % b == a and not os.path.exists(z): rechne(i, k / (K - 1), z); print('bild', i, k, flush=True)
    print('fertig', flush=True)
