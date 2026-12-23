# Oktopus neu: 16 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path.insert(0, '../hai'); from szene import *; from riff import *; from wasser import Blasen, Blut, Schwarm; from tiere import upper_y; import shark as SH, json, re
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 4); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
ca = setup(w, h, spp); W = Wasser(floor=-2.0, top=11., vis=17.); W.boden(rocks=40); W.oberflaeche(); W.strahlen(ca); W.schwebe(); tang(W); garten(W)
LOOK = dict(top=(.075, .072, .066), mid=(.17, .155, .13), belly=(.62, .60, .54)); H = Tier('shark', W, look=LOOK); K_ = Krake(W); MU = Muscheln(W); TI = Tinte(W); RI = Ringe(W); BL = Blasen(W); BB = Blut(W, 16); DF = Blut(W, 22); SA_ = Blut(W, 12); FI = Schwarm(W, 70)
def farbig(b, c): [setattr(q.inputs[0], 'default_value', (*c, 1)) for q in b.o[0].data.materials[0].node_tree.nodes if q.type == 'EMISSION']
farbig(BB, (.02, .10, .55)); farbig(DF, (.10, .55, .30)); farbig(SA_, (.20, .23, .20)); sin, cos, pi, exp = math.sin, math.cos, math.pi, math.exp; ns = np.sin
_d = np.load('build/fels.npz'); _m = W.go[0].data.materials[0]
def felsmat():
    m = bpy.data.materials.new('fels2'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; a, b = noise(t, g, 1.6, 5, .65), noise(t, g, 7, 4, .7); c = mixc(t, rng_(t, a, .35, .65), (.055, .060, .050), (.22, .18, .13)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, b, .52, .68), .7), c, (.34, .16, .20)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, noise(t, g, 3.1, 4), .55, .66), .8), c, (.09, .12, .04)); p = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(W.caustic(t, c), p.inputs['Base Color']); p.inputs['Roughness'].default_value = .85; bp = nd(t, 'ShaderNodeBump'); bp.inputs['Distance'].default_value = .05; t.links.new(mth(t, 'ADD', b, noise(t, g, 26, 3, .7)), bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0]); return m
G0 = W.H(0, 0); FE = netz('fels', _d['v'], _d['f'], felsmat()); LO = np.array((0., 0., G0 + 1.05)); FE.location = LO
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); mix = lambda a, b, t: a + (b - a) * t; wack = lambda q, k=.08, d=4: k * exp(-max(q, 0) * d) * (q > 0); A3 = np.array; grund = lambda x, y: W.H(x, y)
SMALL, GR = .36, .52
# ---- Armhaltungen (i = Arm, s = Länge) ----
def sitz(t=0., reg=1., ro=.8, heb=.55): return lambda i, s: (heb * np.exp(-((s - .3) / .35)**2) - 1.5 * sst(.35, .9, s) + ro * sst(2.0, 3.0, s) * (i % 3 == 0) * (1 + .4 * sin(t * 1.3 + i)), reg * (.45 * ns(s * 2.0 + i * 1.7 + t * .9) + 1.5 * sst(1.6, 3.0, s) * (1 if i % 2 else -1)))
def lauf(t, k=1.): return lambda i, s: (.5 * np.exp(-((s - .3) / .35)**2) - 1.5 * sst(.35, .9, s) + k * .9 * max(0, sin(t * 5 + i * 2.36)) * np.exp(-((s - .8) / .5)**2) + .5 * sst(2.2, 3., s) * (i % 2), .40 * ns(s * 2.2 + i * 1.7 - t * 3) + .5 * sin(t * 5 + i * 2.36 + 1.2) * sst(.2, 1.2, s) + 1.0 * sst(1.8, 3, s) * (1 if i % 2 else -1))
def strahl(t, zu=1., w=.13): return lambda i, s: (-(1.15 + .38 * zu) + w * ns(s * 2.8 - t * 7 + i * .4) + .9 * (1 - zu) * np.exp(-((s - .9) / .6)**2), .14 * ns(s * 2.0 - t * 5 + i * 1.3) * sst(.4, 2, s))
def schweb(t, a=.0, c=1.): return lambda i, s: (a - .9 * sst(.2, 1.1, s) + 1.7 * c * sst(1.3, 3.0, s) + .30 * ns(s * 1.6 - t * 2 + i * 1.1), .5 * ns(s * 1.4 + t * 1.2 + i * 2.1))
def kugel(k, t=0.): return lambda i, s: ((.35 + 1.75 * k) * sst(.15, 1.0, s) + .95 * k * sst(1.0, 2.2, s) + 1.6 * k * sst(2.2, 3.0, s) - 1.4 * (1 - k) * sst(.35, .9, s), .5 * ns(s * 1.8 + i * 1.7 + t) * (1 - .6 * k))
def stein(t): return lambda i, s: (.45 * np.exp(-((s - .3) / .35)**2) - 1.5 * sst(.3, .8, s), (.9 * sst(.35, 1.1, s) + 2.6 * sst(.9, 3.0, s)) * (1 if i % 2 else -1) + .15 * ns(s * 3 + i))
def misch(A, B, k): return lambda i, s: tuple(p * (1 - k) + q * k for p, q in zip(A(i, s), B(i, s)))
jp = lambda t: .5 + .5 * sin(t * 6.0)  # Pumpen beim Schwimmen
# ---- Hai: Punkte auf dem gebogenen Körper ----
_q = netz('mess', np.zeros((400, 3)), [(0, 1, 2)], plain('mess', W, (0, 0, 0), 1)); _q.parent = H.emp; _q.hide_render = True; H.parts.append((_q, np.zeros((400, 3)), np.zeros(400)))
def hai(ps=None, **k):
    if ps is not None: H.parts[-1][1][:len(ps)] = ps
    H.pose(**k); _q.hide_render = True
    if ps is None: return
    c = np.empty(1200, 'f4'); _q.data.vertices.foreach_get('co', c); m = np.array(H.emp.matrix_world); return c.reshape(-1, 3)[:len(ps)] @ m[:3, :3].T + m[:3, 3]
def staub(c, q, z=1.):
    if q <= 0: return
    r = np.random.default_rng(3).random((12, 4)); f = 1 - exp(-2.2 * q); SA_.setze([A3(c) + (A3(r[i, :3]) - .5) * A3((2.4, 2.4, .5)) * f * z + A3((0, 0, .15 + .5 * f * r[i, 3])) for i in range(12)], [z * (.3 + 1.2 * f) for i in range(12)], ca, .55 * exp(-q * .9))
def blau(c, q, d=(1, 0, 0), k=.75):
    if q <= 0: return
    r = np.random.default_rng(5).random((16, 4)); f = 1 - exp(-1.8 * q); BB.setze([A3(c) + (A3(r[i, :3]) - .5) * 1.3 * f + A3(d) * f * r[i, 3] for i in range(16)], [.12 + .75 * f * (.5 + r[i, 3]) for i in range(16)], ca, k * exp(-q * .45))
def stueck(p, d, t, z=GR):  # abgerissener Arm im Maul
    u = np.linspace(0, 1, 30); d = A3(d, float); d /= np.linalg.norm(d); n = A3((-d[1], d[0], 0)); n /= np.linalg.norm(n) + 1e-9; c = A3(p) + d * (u * 2.0 * z)[:, None] + n * (.22 * z * ns(u * 6 + t * 5) * u)[:, None] + A3((0, 0, 1.)) * ((-.5 * u**2 + .12 * ns(u * 5 - t * 4) * u) * z)[:, None]; v, f = rohr(c, z * (.115 * (1 - u)**.7 + .012), 14); ST.data.vertices.foreach_set('co', v.astype('f4').ravel()); ST.data.update(); ST.hide_render = False
_v, _f = rohr(np.stack([np.linspace(0, 1, 30)] + [np.zeros(30)] * 2, 1), np.full(30, .1), 14); ST = netz('stueck', _v, _f, plain('stueck', W, (.45, .11, .045), .35))
def loch(P):  # flüssig durch das Loch: Abstand zur Lochachse begrenzen
    q = P - LO; r = np.hypot(q[:, 1], q[:, 2]) + 1e-6; x = q[:, 0]; R = .125 + 1.6 * np.clip((-x - .02) / 1.0, 0, 9)**1.5 + .55 * np.clip((x - .30) / .5, 0, 1); f = R * np.tanh(r / R) / r; o = P.copy(); o[:, 1] = LO[1] + q[:, 1] * f; o[:, 2] = LO[2] + q[:, 2] * f; return o
_r = np.random.default_rng(21); STN = []; _fm = FE.data.materials[0]
for i in range(11):
    me = W.base[i % 5].copy(); me.materials.clear(); me.materials.append(_fm); o = bpy.data.objects.new('stein', me); bpy.context.collection.objects.link(o); a = (.15 + i / 11 * 2 * pi); d = _r.uniform(.95, 1.9); z = _r.uniform(.12, .36) * (1.0 if sin(a) > -.4 else .55); o['p'] = (d * cos(a), d * sin(a) + .15, z); o.scale = (z * _r.uniform(.9, 1.4), z * _r.uniform(.9, 1.4), z * _r.uniform(.7, 1.0)); o.rotation_euler = (_r.uniform(-.3, .3), _r.uniform(-.3, .3), _r.uniform(0, 6)); STN.append(o)
def steine(c=(0, 0)):
    for o in STN: x, y, z = o['p']; o.location = (c[0] + x, c[1] + y, W.H(c[0] + x, c[1] + y) + z * .25); o.hide_render = False
def fels(an): FE.hide_render = not an
# ---- Szenen ----
def s0(t, D):  # ein Haps
    ti = WZ(0, 'haps') + .05; q = t - ti; K_.sc = SMALL; x = 2.4 + 1.5 * (1 - ez(0, ti - 1.2, t)) + 2.0 * (1 - ez(ti - 1.6, ti + .1, t)) if t < ti else 2.4 - 1.9 * min(q, .8) - .8 * max(0, q - .8); x -= 1.4; auf = ez(ti - 1.9, ti - .35, t) * (1 - ez(-.06, .07, q)); z = G0 + 1.10
    hai(loc=(x, .25 * sin(t * 1.4) * (1 - ez(ti - 1, ti, t)), z), phase=t * 7, amp=.9, jaw=.12 + 1.35 * auf, pitch=.0, bend=.10 * sin(t * 2)); m = A3((x - .95, 0, z - .28)); fl = ez(ti - .8, ti, t); p = A3((-.05 - .30 * t * .4, 0, G0 + .30 + .42 * fl + .05 * sin(t * 4)))
    if q < 0: K_.farbe(0, 0, .75 * ez(ti - 1.4, ti - .6, t)); K_.pose(p * (1 - ez(ti - .16, ti, t)) + m * ez(ti - .16, ti, t), yaw=.25 * sin(t), arme=lauf(t) if fl < .02 else schweb(t * 2, .5 * fl, .8), boden=grund if fl < .02 else None, mantel=(.75, .15 * sin(t * 2)), atem=.5 * sin(t * 5))
    BL.knall(m, q, 4, .03) if q > 0 else None; s = wack(q, .09); b = ez(0, ti, t); look(ca, (mix(-2.0, -2.9, b) + s * sin(t * 70), mix(-1.15, -2.5, b), G0 + mix(.42, .62, b) + s * sin(t * 55)), (mix(.3, .0, b), .1, G0 + mix(.58, .80, b)), 26, .03, 5)
def s1(t, D):  # durch das Loch
    fels(True); a = WZ(1, 'quetschst') - .35; e = D - .25; K_.sc = GR; u = min(1, max(0, (t - a) / (e - a))); x = -1.75 + 3.05 * u**1.1; w_ = .05 * sin(t * 7) * (1 - u); K_.farbe(.0, .1); K_.pose(LO + A3((x, w_, .12 * (1 - u))), pitch=-pi / 2, arme=strahl(t, 1, .10), mantel=(0, .12 * sin(t * 3)), atem=.8 * sin(t * 6), loch=loch); hai(loc=(-9.5 + .8 * t, 4.0, G0 + 2.0), yaw=pi - .3, phase=t * 6, jaw=.4, amp=1.)
    b = ez(0, D, t); look(ca, (mix(-2.6, -1.55, b), mix(-2.3, -1.35, b), LO[2] + mix(.55, .22, b)), (mix(-.55, -.05, b), 0, LO[2] - .02), 29, -.03, 4)
def s2(t, D):  # Schnauze im Loch
    fels(True); a = WZ(2, 'schiebt'); k = ez(a - .3, a + .5, t); st = k * (.10 * sin(t * 6)); x = mix(-4.1, -2.02, ez(.3, a + .4, t)) + st; hai(loc=(x, .0, LO[2] + .02 + .5 * (1 - k)), yaw=pi + .25 * (1 - k) * sin(t * 2), pitch=.10 * (1 - k), phase=t * 6, amp=.7 + .5 * k, jaw=.10 + .35 * k * abs(sin(t * 5)), roll=.12 * k * sin(t * 4)); K_.sc = GR; K_.farbe(0, .2, .3 * k); v = ez(.6, a + .3, t); K_.pose(LO + A3((.62 + .25 * v, 0, .05)), pitch=pi / 2, arme=lambda i, s: ((-1.52 + .1 * ns(s * 5 + t * 3 + i)), .1 * ns(s * 4 - t * 4 + i)), mantel=(0, 0), loch=loch, flach=(1, 1, mix(1, .55, v)))
    r = np.random.default_rng(2).random((22, 3)); DF.setze([LO + A3((-.25 - 3.6 * ((i / 22 + t * .13) % 1), .14 * sin(i * 2 + t), .14 * sin(i * 1.3 + t * 1.4))) for i in range(22)], [.16 + .5 * ((i / 22 + t * .13) % 1) for i in range(22)], ca, .50 * ez(.0, .5, t) * (1 - .7 * k)); staub(LO + A3((-.1, 0, -.9)), t - a, .7)
    s = .015 * k; look(ca, (mix(-2.4, -1.5, ez(0, D, t)) + s * sin(t * 50), -2.6, LO[2] + .45 + s * sin(t * 43)), (mix(-1.3, -.55, ez(0, D, t)), 0, LO[2]), 27, .03, 5)
def s3(t, D):  # Tarnung
    steine(); a = WZ(3, 'farbe') - .35; k = ez(a, a + .85, t); K_.sc = GR; K_.farbe(k); u = ez(a, a + 1.0, t); K_.pose((0, 0, G0 + mix(.24, .15, u)), yaw=.35, arme=misch(sitz(t * .5), stein(0), u), boden=grund, mantel=(mix(.75, 1.35, u), .12 * sin(t) * (1 - u)), warz=u * 1.05, atem=.35 * sin(t * 2.6) * (1 - .6 * u), flach=(1 + .06 * u, 1 + .06 * u, 1 - .14 * u)); x = 9.5 - 2.5 * t; hai(loc=(x, 4.3, G0 + 1.9), phase=t * 4.5, jaw=.15, bend=.1 * sin(t))
    b = ez(0, D, t); look(ca, (mix(-1.55, -1.95, b), mix(-1.75, -2.35, b), G0 + mix(.72, .80, b)), (0, .1, G0 + mix(.40, .50, b)), 30, .02, 4)
def s4(t, D):  # Hai spürt Strom
    steine((-.6, 0)); W.stimmung(12, ((.0004, .003, .010), (.002, .024, .055), (.02, .17, .24)), 3.0, .6); a = WZ(4, 'strom'); K_.sc = GR; K_.farbe(1); K_.pose((-.6, 0, G0 + .15), yaw=.35, arme=stein(0), boden=grund, mantel=(1.35, 0), warz=1.05, atem=.2 * sin(t * 2.6), flach=(1.06, 1.06, .86)); k = ez(0, a, t); y = 1.35 * (1 - k); hai(loc=(mix(4.6, 2.05, k), y, G0 + mix(1.55, 1.05, k)), yaw=.35 * (1 - k), pitch=-.20 * k, phase=t * 4, amp=.6, bend=.22 * (1 - k) + .05 * sin(t * 2), jaw=.10 + .55 * ez(a + .8, D, t))
    n = A3((mix(4.6, 2.05, k) - 1.68, y, G0 + mix(1.55, 1.05, k) - .32 * k)); RI.pose((-.55, 0, G0 + .30), n, t, .20, .42, ez(.4, 1.1, t)); b = ez(0, D, t); look(ca, (-2.55 + .3 * b, -2.35 + .35 * b, G0 + .72), (.12, .1, G0 + .60), 27, -.03, 5)
def s5(t, D):  # Tinte + Rakete
    ti = WZ(5, 'tintenwolke') - .25; q = t - ti; K_.sc = GR; vor = ez(0, ti, t); hx = mix(4.4, 2.35, vor) - .25 * max(0, q); fl = max(0, q - .05); p0 = A3((-.75, 0, G0 + .45)); p = p0 + A3((-1.0, 0, .30)) * (1.9 * (fl - .45 * (1 - exp(-2.2 * fl)))) if q > 0 else p0; hai(loc=(hx, .1 * sin(t * 3), G0 + 1.05), phase=t * (7 - 3 * ez(0, 1, q)), jaw=.25 + .95 * vor * (1 - ez(.2, .9, q)), bend=.30 * sin(q * 7) * ez(.1, .5, q) * (q > 0), roll=.25 * sin(q * 5) * ez(.1, .6, q))
    k = ez(-.15, .25, q); K_.farbe(1 - ez(-.8, -.2, q), .55 * k); K_.pose(p, pitch=mix(0, -pi / 2 + .28, k), arme=(sitz(t) if k < .02 else strahl(t, mix(.2, 1, jp(t)))), boden=grund if k < .02 else None, mantel=(mix(1.0, 0, k), 0), warz=1 - ez(-.8, -.2, q), atem=1.2 * (jp(t) - .5)); TI.wolke(p0 + A3((.25, 0, .15)), q, ca, (1, 0, .30), 2.9, 2.6); BL.strom(lambda T: p + A3((.4 + 2.2 * (t - T), 0, -.3 * (t - T))), t, .9, .3, .02) if q > .1 else None
    c = ez(ti + .25, ti + 1.5, t); s = wack(q, .05); look(ca, A3((mix(-3.0, p[0] - 2.1, c), mix(-2.7, -2.3, c), mix(G0 + .95, p[2] + .35, c))) + A3((s * sin(t * 60), 0, s * sin(t * 47))), (mix(.15, p[0] + .60, c), 0, mix(G0 + .75, p[2] + .05, c)), 26, .06 * sin(t * 2), 6)
def schwimmt(t, x, z, mued=0., **k): K_.sc = GR; K_.pose((x, .10 * sin(t * 1.3), z), pitch=-pi / 2 + .12, arme=strahl(t * (1 - .5 * mued), mix(.25, 1, jp(t * (1 - .5 * mued))), .10 + .08 * mued), mantel=(0, .08 * sin(t * 2)), atem=1.1 * (jp(t * (1 - .5 * mued)) - .5), **k)
def s6(t, D):  # Puste geht aus: Röntgenblick, blaues Blut, schwaches Herz
    a = WZ(6, 'puste') - 1.0; m = ez(a - .8, a + .6, t); x = -(1.1 * min(t, a) + .35 * max(0, t - a)); z = G0 + 2.5 - .30 * m; schwimmt(t, x, z, m, xray=True, puls=t * mix(1.1, .6, m)); [setattr(o, 'hide_render', True) for o, _ in K_.hz[1:]]; hai(loc=(x + 8.5 - 1.0 * t, 1.8, z - .3), phase=t * 6, jaw=.3); b = ez(0, D, t); look(ca, (x - mix(.2, -.1, b), -3.4 + .5 * b, z + .30), (x + mix(.30, .05, b), 0, z), 30, .03, 5)
def s7(t, D):  # drei Herzen
    W.stimmung(13, ((.0004, .003, .010), (.002, .024, .055), (.02, .17, .24)), 2.2, .6); a = WZ(7, 'drei') - .15; schwimmt(t, 0, G0 + 3.4, 0, xray=True, puls=t * 1.7)
    for n, (o, _) in enumerate(K_.hz): u = t - a - .28 * (n - 1) if n else 1; o.hide_render = u <= 0; o.scale = tuple(q * (1 if n == 0 else min(1, u / .25) * (1 + .5 * exp(-max(u, 0) * 6) * sin(max(u, 0) * 18))) for q in o.scale)
    b = ez(0, a + .3, t); c = ez(D - 1.6, D, t); look(ca, (mix(-.3, -.62, b) + .3 * c, mix(-2.2, -.95, b) - .5 * c, G0 + 3.4 + mix(1.2, 1.35, b) + .8 * c), (mix(.3, -.42, b) + .45 * c, 0, G0 + 3.4), 31, -.03, 4)
def s8(t, D):  # Arm ab
    ti = WZ(8, 'reißt') + .25; q = t - ti; x = -1.2 * t; z = G0 + 2.1; zp = A3((x, 0, z)); d = mix(4.9, 2.95, ez(0, ti - .15, t)); hx = x + d + .25 * ez(.15, 1.6, q) ; schuett = ez(-.1, .1, q) * (1 - ez(.5, 1.1, q)); hai(loc=(hx, .1 + .12 * sin(t * 20) * schuett, z - .05), phase=t * 8, amp=1, jaw=.3 + .9 * ez(ti - 1.2, ti - .3, t) * (1 - ez(-.12, .0, q)), bend=.35 * sin(t * 16) * schuett, roll=.4 * sin(t * 14) * schuett)
    K_.sc = GR; K_.farbe(0, 0, .7 * ez(0, .3, q)); K_.fa[:] = 1; K_.fa[3 if False else 0] = 1 - .72 * (q > 0); mund = A3((hx - 1.05, .05, z - .25)); zi = {}
    if ti - .5 < t < ti: k = ez(ti - .5, ti - .1, t); zi = {0: ([zp + A3((.55, .12, .05)), zp + A3((1.05, .10, .0)), zp + A3((1.55, .06, -.05)) * (1 - k) + mund * k, mund + A3((.35, 0, 0))], (0, 0, 1))}
    schwimmt(t, x - .55 * ez(0, 1.0, q), z, 0, ziel=zi); p = K_.punkt(0, .75)
    if q > 0: stueck(mund + A3((.15, 0, .02)), (-1, -.55, -.10), t); blau(p + A3((.2, 0, 0)), q, (.9, 0, .1))
    s = wack(q, .08); b = ez(ti - .5, ti + .8, t); look(ca, (x + mix(-.5, -.1, b) + s * sin(t * 66), mix(-4.3, -4.6, b), z + .55 + s * sin(t * 51)), (x + mix(.60, .52, b), 0, z - .05), 22.5, .04, 6)
def s9(t, D):  # Arm wächst nach
    a = WZ(9, 'wächst') - .1; e = WZ(9, 'saugnäpfen') + .3; g = ez(a, e, t); K_.sc = GR; K_.farbe(0); K_.fa[:] = 1; K_.fa[6] = .28 + .72 * g + .03 * sin(g * 40) * (1 - g); p = A3((0, 0, G0 + .24)); b = ez(0, D, t); r = A3((-.52, -1.25, 0)) * GR  # Arm 5 zeigt nach vorn links
    K_.pose(p, arme=lambda i, s: (lambda A: A if i != 6 else (.45 + .9 * sst(.4, 1.6, s) - .9 * sst(1.4, 2.6, s) + .15 * ns(s * 3 - t * 3) - 1.1 * sst(2.0, 3., s), .30 * ns(s * 1.6 + t * 2) - .15))(sitz(t * .6)(i, s)), boden=grund, mantel=(.85, .1 * sin(t)), atem=.5 * sin(t * 3)); u = A3(K_.punkt(6, 1.4)); look(ca, (mix(-1.5, -1.9, b), mix(-1.9, -2.5, b), G0 + mix(.62, .80, b)), (mix(.10, .12, b), -.25, G0 + mix(.42, .58, b)), 30, -.02, 5)
def s10(t, D):  # Monate, der Hai kommt wieder
    a = WZ(10, 'hai') - .2; tg = ez(0, a, t); n = .5 + .5 * cos(t * 2 * pi * 1.6) if t < a else 1.; n = mix(1, n, ez(0, .3, t)); d = 1 - n; dk = ((.0003, .002, .007), (.0012, .014, .034), (.010, .09, .15)); W.stimmung(None, tuple(tuple(mix(p, q, d) for p, q in zip(x, y)) for x, y in zip(W.cols, dk)), mix(5., .9, d), 1 - .8 * d); K_.sc = GR; K_.fa[:] = 1; K_.fa[6] = .28 + .22 * tg; K_.farbe(0, 0, .5 * ez(a + .6, a + 1.2, t)); K_.pose((0, 0, G0 + .24), yaw=-.15, arme=sitz(t * .8), boden=grund, mantel=(.8, .15 * sin(t)), atem=.5 * sin(t * 3))
    k = ez(a, D, t); hai(loc=(mix(9.5, 3.9, k), mix(3.2, 1.1, k), G0 + mix(2.3, 1.35, k)), yaw=.25 * (1 - k), phase=t * 6, jaw=.1 + .7 * ez(a + .8, D, t)); b = ez(0, D, t); look(ca, (-2.25, -1.95 + .2 * b, G0 + .55), (.05 + .35 * b, .15 * b, G0 + mix(.50, .72, b)), 28, .03, 6)
RK = A3((.95, .95, .80)) * GR
def ruest(c, k, zu, M=None, stoss=0.): MU.pose(c + A3((0, 0, .30 * GR)), RK * 1.12, zu, W, .150, 2.2, M, stoss, A3((-.10, -1., .85)) if M is None else None)
def s11(t, D):  # Muschelrüstung
    a = WZ(11, 'sammelst') - .2; e = WZ(11, 'rüstung') + .2; k = ez(a + .3, e - .5, t); K_.sc = GR; K_.farbe(0, 0, .22 * k); c = A3((0, 0, G0 + mix(.24, .42, k))); K_.pose(c, yaw=.2 * sin(t * .5) * (1 - k), arme=lambda i, s: (lambda A: (A[0], A[1] + {5: -.55, 6: .55}.get(i, 0) * k * sst(.1, .5, s)))(kugel(k, t)(i, s)), boden=grund if k < .3 else None, mantel=(mix(.8, 1.45, k), 0), atem=.3 * sin(t * 3)); f = lambda u: ez(a + (e - a - .7) * u, a + (e - a - .7) * u + .7, t); ruest(c, k, f); b = ez(0, D, t); an = mix(-2.25, -1.70, b); r = mix(3.0, 2.05, b); look(ca, (r * cos(an), r * sin(an), G0 + mix(1.25, .95, b)), (0, 0, G0 + .48), 30, .03, 5)
def s12(t, D):  # Biss in die Rüstung, wegschleudern
    a = WZ(12, 'beißt') + .15; w_ = WZ(12, 'schleudert') + .25; q, r = t - a, t - w_; K_.sc = GR; vor = ez(0, a, t); hx = mix(6.2, 1.55, vor); z = G0 + mix(1.35, .92, vor) + .75 * ez(.1, w_ - a, q); sch = ez(.15, .4, q) * (1 - ez(0, .25, r)); hai(loc=(hx + .3 * ez(0, .6, q), .0, z), phase=t * 7, jaw=.2 + 1.1 * ez(a - 1.0, a - .1, t) - .55 * ez(-.05, .06, q) + .5 * ez(-.02, .12, r), bend=.50 * sin(t * 11) * sch, roll=.35 * sin(t * 9) * sch, yaw=.30 * sin(t * 11 - .5) * sch)
    m = A3((hx + .3 * ez(0, .6, q) - 1.42, -.75 * sin(t * 11 - .5) * sch, z - .32)); c0 = A3((0, 0, G0 + .42)); c = c0 if q < 0 else c0 * (1 - ez(0, .15, q)) + m * ez(0, .15, q); M = None; dr = 0.
    if r > 0: c = m + A3((-3.3, -.7, .75)) * (1 - exp(-1.9 * r)) ; dr = 7 * (1 - exp(-1.2 * r)); M = np.array(Matrix.Rotation(-dr, 3, 'Y'))
    K_.farbe(0, .4); K_.pose(c, pitch=-dr, arme=misch(kugel(1, t), schweb(t * 3, .4, .8), ez(.15, 1.0, r)), mantel=(mix(1.45, .7, ez(.2, 1.0, r)), 0), atem=.2); ruest(c if r <= 0 else m + (c - m) * .30 + A3((0, 0, -.30 * r * r * .5)), 1, lambda u: 1., M, (.12 * sch + 1.7 * (1 - exp(-1.6 * max(r, 0)))) if q > 0 else 0.); BL.knall(c0 + A3((0, 0, .3)), q, 3, .03) if q > 0 and r < 0 else (BL.strom(lambda T: c, t, .8, .4, .025) if r > 0 else None); s = wack(q, .07) + wack(r, .06) + .02 * sch; b = ez(0, 1.2, r); look(ca, (mix(-3.0, -4.3, b) + s * sin(t * 64), mix(-2.7, -3.9, b), G0 + mix(1.0, 1.4, b) + s * sin(t * 49)), (mix(.45, -1.0, b), 0, G0 + mix(.80, 1.50, b)), 24, .04, 6)
def koerper(x, ps):  # Punkt auf der Haihaut, Winkel ps ab der linken Flanke (-y) nach oben
    t_, b_, w_ = (float(SH.P(SH.S_, q)(x)) for q in (SH.TOP, SH.BOT, SH.WID)); return A3((x, -w_ * cos(ps), (t_ + b_) / 2 + (t_ - b_) / 2 * sin(ps))), A3((0, -cos(ps), sin(ps)))
def s13(t, D):  # Arm in die Kiemen
    a = WZ(13, 'steckst') + .1; l = WZ(13, 'loslassen') + .1; q, r = t - a, t - l; K_.sc = GR; ringt = ez(.4, 1.0, q) * (1 - ez(-.6, .1, r)); wz = .8 + ringt; k = ez(a - .3, a + .75, t); los = ez(0, .7, r); pts, obs = [], []; xo, po = .98, .12
    for i in range(8):
        ph = PHI[i]
        for u in (.40, .75, 1.10, 1.45): x = min(1.9, max(.28, xo + cos(ph) * u * .55)); p, n = koerper(x, po + sin(ph) * u * (1.35 if x > .5 else 2.0)); pts.append(p + n * .065); obs.append(n)
    c, nc = koerper(xo, po); ex = [c + nc * .20, c + nc * 1.2, A3((1.18, -.60, .02)), A3((1.38, -.72, .0)), A3((1.50, mix(-.75, -.46, k), -.02)), A3((mix(1.72, 1.47, k), mix(-.85, -.20, k), mix(.20, -.08, k))), A3((mix(1.85, 1.38, k), mix(-.8, -.02, k), mix(.35, -.12, k)))]; z = G0 + 2.0
    kw = dict(loc=(.35 + .5 * los, 0, z), phase=t * (5 + 6 * ringt), amp=.35 + .4 * ringt, bend=.22 * sin(t * 7) * ringt, roll=.30 * sin(t * 5.2) * ringt - .12, yaw=.10 * sin(t * 6.1) * ringt, pitch=.10 * sin(t * 4) * ringt, jaw=.25 + .75 * ez(.5, 1.1, q) * (.75 + .25 * sin(t * 9)) + .2 * los); Pw = hai(ps=A3(pts + ex), **kw); n0 = len(pts); loc, tip = Pw[n0], Pw[n0 + 1]; up = tip - loc; up /= np.linalg.norm(up); M = np.array(H.emp.matrix_world)[:3, :3]
    ro = math.atan2(-up[1], up[2]); zi = {i: (Pw[i * 4:i * 4 + 4], M @ obs[i * 4 + 1], ) for i in range(8)}; zi[7] = (Pw[n0 + 2:n0 + 7], up); K_.farbe(0, .55 * ez(-.3, .5, q)); vb = float(np.arcsin(np.clip(up[0], -1, 1)))
    if r < 0: K_.pose(loc, roll=ro, pitch=0, yaw=-vb * 0, ziel=zi, mantel=(-.75, .05 * sin(t * 6)), atem=.6 * sin(t * 5))
    else: K_.pose(loc + A3((-1.0, -1.2, .25)) * los * 1.0 + A3((-.5, -.3, .1)) * max(0, r - .4), roll=ro * (1 - los), arme=schweb(t * 2, .3, .8), mantel=(.6, 0), atem=.6 * sin(t * 5))
    if q > .6: BL.strom(lambda T: Pw[n0 + 4] + A3((.2, -.1, .1)), t, 1.0, .35, .02)
    b = ez(a - .6, a + 1.0, t); s = .02 * ringt; look(ca, (mix(-1.2, .75, b) - 1.6 * los + s * sin(t * 40), mix(-3.3, -2.45, b) - 1.6 * los, z + mix(.45, .30, b) + s * sin(t * 33)), (mix(-.25, -.10, b) - .2 * los, -.2, z + .02), 28, .04, 5)
def s14(t, D):  # Hai flieht
    v = 2.3; hai(loc=(2.6 + v * t, 1.6 + .5 * t, G0 + 1.7 + .15 * t), yaw=pi + .22, phase=t * 13, amp=1.2, jaw=.35, roll=.15 * sin(t * 5)); BL.strom(lambda T: A3((3.8 + v * T, 1.7 + .5 * T, G0 + 1.7)), t, 1.2, .6, .03); K_.sc = GR; k = ez(.2, 1.1, t); K_.farbe(0, .25)
    K_.pose((-.35, 0, G0 + mix(.28, .42, k)), yaw=pi - .45, arme=lambda i, s: (lambda A, B: (A[0] * (1 - k) + B[0] * k, A[1] * (1 - k) + B[1] * k) if i in (2, 3, 4, 5) else A)(sitz(t)(i, s), (1.0 * sst(.2, .8, s) + .5 * ns(s * 1.5 - t * 7 + i) * sst(.6, 2, s) - 1.2 * sst(2.1, 3., s), .35 * ns(s * 1.3 + t * 5 + i))), boden=grund, mantel=(.85, .1 * sin(t * 3)), atem=.5 * sin(t * 4)); b = ez(0, D, t); look(ca, (-1.9 - .2 * b, -2.7, G0 + .85), (.30, .25, G0 + .85), 26, .02, 7)
def s15(t, D):  # Auftritt
    a = WZ(15, 'oktopus') - .15; k = ez(a - .2, a + .35, t); K_.sc = GR * 1.15; K_.farbe(0, .15 * k); p = A3((0, 0, G0 + mix(1.15, 1.45, k) + .05 * sin(t * 2))); K_.pose(p, yaw=-.80, pitch=-.10, arme=lambda i, s: (mix(-1.1, .15, k) * sst(.15, .8, s) + .35 * ns(s * 1.5 - t * 2.4 + i * .8) + mix(.6, 1.7, k) * sst(1.3, 3., s), .25 * ns(s * 1.6 + t * 1.5 + i * 2)), mantel=(.35, .06 * sin(t * 2)), atem=.6 * sin(t * 4)); FI.pose((1.5, 5.5, G0 + 2.4), t, (4, 1.5, 1.2), yaw=.1, sz=.28); b = ez(0, D, t); an = mix(-2.55, -2.35, b); r = mix(4.0, 3.6, b); look(ca, (r * cos(an), r * sin(an), G0 + mix(.75, .95, b)), (0, 0, G0 + mix(1.25, 1.62, k)), 28, .02, 7)
def tangweg():
    a = A3(ca.location)[:2]; f = A3(ca.matrix_basis.to_quaternion() @ Vector((0, 0, -1)))[:2]; L = ca.data.dof.focus_distance
    for o in W.to: q = A3(o.location)[:2] - a; u = min(L + 1.5, max(0, q @ f)); o.hide_render = bool(np.linalg.norm(q - f * u) < 1.5 + .25 * u or np.linalg.norm(q) < 3.5)
SZ = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15]
def bild(k, t, p, nur=False):
    K_.weg(); H.zeig(False); _q.hide_render = True; K_.sc = GR; K_.fa[:] = 1; K_.farbe(); MU.weg(); TI.weg(); RI.weg(); ST.hide_render = True; [setattr(o, 'hide_render', True) for o in STN]; BL.o.hide_render = True; fels(False); [setattr(o, 'hide_render', True) for b in (BB, DF, SA_) for o in b.o]; [setattr(o, 'hide_render', True) for o in FI.o]; W.stimmung(); T = ST_[k] + t; W.time(T); tang_t(W, T); SZ[k](t, DUR[k]); [setattr(o, 'hide_render', math.dist(o.location[:2], ca.location[:2]) < 1.7 or (not FE.hide_render and math.hypot(o.location[0] - 1.6, o.location[1]) < 2.8)) for o in W.go]; [setattr(o, 'rotation_euler', ca.rotation_euler) for b in (BB, DF, SA_, TI.b) for o in b.o]; tangweg(); W.schweb_t(T, ca.location); bpy.context.view_layer.update(); (None if nur else shot(p))
if mode == 'v':
    os.makedirs('build/v', exist_ok=True)
    for k in map(int, sys.argv[2].split(',')):
        for j, u in enumerate(map(float, sys.argv[3].split(','))): bild(k, u * DUR[k], f'build/v/{k:02d}_{j}.jpg'); print('ok', k, u, flush=True)
elif mode in 'fp':
    DIR = 'build/film' if mode == 'f' else 'build/roh'; ST_E = 1 if mode == 'f' else 4; os.makedirs(DIR, exist_ok=True); r, m = int(sys.argv[2]), int(sys.argv[3]); only = [int(q) for q in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(NZ)
    for k in only:
        for i in range(0, round(DUR[k] * FPS), ST_E):
            p = f'{DIR}/{k:02d}_{i:04d}.jpg'
            if (i // ST_E) % m != r or os.path.exists(p): continue
            bild(k, i / FPS, f'{DIR}/tmp{r}.jpg'); os.replace(f'{DIR}/tmp{r}.jpg', p); print('bild', k, i, flush=True)
    print('fertig', flush=True)
