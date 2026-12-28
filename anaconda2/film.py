# Anakonda im Muskel-Stil: 12 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> [szenen] = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path[:0] = ['../hai', '../rex']; from szene import *; from fluss import *; from schlange import *; from capy import Capy; from wald import Wolken, Splitter; import json, re, os
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 5); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
ca = setup(w, h, spp); W = Fluss().boden(); B = Schlange(W); C = Capy(W); C2, C3 = Capy(W, 20000), Capy(W, 20000); bpy.context.scene.cycles.transparent_max_bounces = 16; ca.data.dof.use_dof = mode in 'fe'
LI = [bpy.data.objects.new('innen', bpy.data.lights.new('innen', 'POINT')) for _ in range(3)]
for l_ in LI: bpy.context.collection.objects.link(l_); l_.data.color = (1, .72, .45); l_.data.shadow_soft_size = .12
ST = Wolken(W, 40, (.42, .34, .20)); HA = Wolken(W, 24, (.80, .88, .92)); SPL = Splitter(W, 60, (.78, .68, .50))
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); auf = lambda a, b, t: (lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2)((t - a) / (b - a)); wack = lambda q, k=.05, d=6: k * math.exp(-max(q, 0) * d) * (q > 0)
def kam(p, z, lens=32, w=0., t=0., f=11): p, z = A3(p), A3(z); p[2] = max(p[2], W.h(p[0], p[1]) + .12); look(ca, p + A3(w * sin(t * 57), w * .5 * sin(t * 71), w * sin(t * 66)), z + A3(w * .6 * sin(t * 49), 0, w * .6 * sin(t * 61)), lens, 0, f)
def teil(**k): B.teil.update(dict(haut=0., muskel=1., dehn=0., riss=0., fenster=None, band=1., zaehne=1., luft=0.) | k)
def staub(c, t, n=6, a=.3, g=.6, v=1., d=1.3, seed=0): ST.stoss((c[0], c[1], W.h(c[0], c[1]) + .05), t, ca, n=n, v=v, g=g, a=a, d=d, seed=seed)
RING = [(.9, .12), (1.6, .65), (2.4, .95), (3.1, .45), (3.0, -.35), (2.2, -.70), (1.45, -.55), (1.55, -1.25), (2.5, -1.45), (3.6, -1.1), (4.9, -.3)]
def linie(x, y, z0, t=0., gerade=0., beule=None):  # Nacken bei (x, y) in Höhe z0 über Boden, dahinter S-Bogen auf den Ringen
    P = [(x, y, 0)] + [(x + a + .4 * gerade, y + b + .03 * sin(t * 1.3 + i) * (i > 1), 0) for i, (a, b) in enumerate(RING)]; L = liegen(W, [q[:2] for q in P], beule); zb = [z0, z0 * mix(.72, .98, gerade), z0 * mix(.12, .45, gerade), z0 * .08 * gerade]; h0 = W.h(x, y); return [(a, b, max(c, h0 + zb[i]) if i < 4 else c) for i, (a, b, c) in enumerate(L)]
CX, CY = -3.2, -.6; NX = CX + 1.35
def fressen(t, tief, zK=.92, spreiz=.75, auf_=.92, vor=(0, 0), kopf=(0, 0, 0), cx=CX, geh=0., weg=0., ck=(0, 0), weit=None, dreh=0.):
    k = ez(-.75, -.1, tief); bt = beutel(tief); zK_ = W.h(cx, CY) + zK; P = linie(cx + 1.35 - tief, CY, zK, t, 1., bt); P[0] = (P[0][0], P[0][1], zK_); P[1] = (P[1][0], CY, max(P[1][2], zK_ - .03)); B.pose(P, kopf=kopf, auf=auf_, spreiz=spreiz, vor=vor, beule=bt, t=t, weit=.13 * k if weit is None else weit, boden=.34 * k); C.pose((cx, CY), yaw=pi, weg=weg, geh=geh, kopf=ck, t=t, form=schluck(B.C, cx, CY, W.h(cx, CY), zK_, tief))
# ---------------------------------------------------------------- Szenen
def s0(t, D):  # Muskeln wachsen, Schlange beißt zu, starres Kinn bricht
    W.stimmung('hell'); q = WZ(0, 'dreimal'); b = WZ(0, 'bricht') - .02; teil(zaehne=0., band=0., muskel=mix(.10, 1, ez(0, 1.3, t)))
    if t < q - .15:
        e = ez(0, q, t); B.pose(linie(-1.1, .1, 1.12 + .05 * sin(t * 2), t), kopf=(.22, .12 + .06 * sin(t * 1.4), 0), auf=.28 + .22 * ez(1.2, 2.2, t), bruch=False, t=t); C.pose((-3.75, -.75), yaw=2.75, kopf=(-.05 + .03 * sin(t * 1.7), -.65), t=t); kam((mix(-3.2, -2.9, e), mix(-5.7, -4.9, e), .7), (mix(-1.95, -2.05, e), -.2, mix(.86, .92, e)), 33)
    else:
        a = ez(q, b - .3, t); r = t - b; bk = r > 0; p = ez(b - .7, b, t); B.pose(linie(NX + .42 - .10 * a, CY, 1.0, t, 1.), kopf=(.05 + .05 * p, 0, 0), auf=.5 + .42 * a + .06 * p * sin(t * 40) + (.12 if bk else 0), spreiz=.62 * auf(0, .16, r) if bk else 0., bruch=bk, t=t); C.pose((CX, CY), yaw=pi, kopf=(-.04, .10 * sin(t)), t=t)
        if bk: SPL.knall(tuple(B.kinn), r, 2.4, .022, 1.4)
        e = ez(q, b, t); kam(mix(A3(-3.4, -4.3, .75), A3(-2.9, -3.0, .62), e), mix(A3(-2.0, -.5, .85), A3(-1.85, -.55, .72), e), 36, wack(r, .05, 6), t)
def s1(t, D):  # zwei Hälften, dehnbares Band
    W.stimmung('hell'); q = WZ(1, 'zwei'); n = WZ(1, 'dehnbares') - .1; u = ez(q - .2, q + .4, t); d = ez(n + .15, n + .9, t); sp = .45 * u + d * (.35 + .38 * sin((t - n) * 3.6)); teil(zaehne=0., band=float(t > n)); B.pose(linie(-1.5, -.1, .95, t), kopf=(.12, .04 * sin(t), 0), auf=.62 + .30 * u, spreiz=max(0, sp), bruch=u > .02, t=t); K = B.B['K'][:3, 3]; e = ez(0, D, t); kam((K[0] - mix(2.9, 2.2, e), K[1] - mix(1.2, 1.7, e), K[2] + mix(.05, -.05, e)), (K[0] - .42, K[1], K[2] - .43), 40, 0, 0, 8)
def s2(t, D):  # Maul klappt riesig auf
    W.stimmung('hell'); q = WZ(2, 'riesig') - .45; k = auf(q, q + .45, t); teil(zaehne=0.); B.pose(linie(-1.15, -.1, 1.15 + .15 * k, t), kopf=(.10 - .10 * k, 0, 0), auf=max(.05, .15 + 1.25 * k), spreiz=max(0, .9 * k), t=t); C.pose((-3.55, -.55), yaw=2.95, kopf=(-.12 * ez(q + .2, q + .5, t), -.35), t=t); e = ez(0, D, t); kam((mix(-3.9, -3.5, e), mix(-4.4, -3.9, e), .75), (mix(-1.85, -1.75, e), -.3, 1.02), 34, .012 * k * (1 - ez(q + .5, q + .8, t)), t)
def s3(t, D):  # rutscht wieder heraus
    W.stimmung('hell'); teil(zaehne=0.); a = ez(.1, WZ(3, 'nichts'), t); q = WZ(3, 'rutscht') - .15; r = ez(q, q + .9, t); z = WZ(3, 'hineinschieben'); dr = .10 * sin((t - z) * 11) * ez(z, z + .2, t) * (1 - r); x = CX - .95 * r; f = mix(-.70, -.12, a) + dr - .95 * r; f = f if r < 1 else -1.1
    fressen(t, f, cx=x, geh=min(1, 4 * r * (1 - r)) if 0 < r < 1 else 0, weg=-1.2 * r, auf_=mix(.85, .92, a) - .35 * ez(q + .7, q + 1.3, t), spreiz=.7, ck=(0, .28 * sin((t - q) * 13) * math.exp(-max(0, t - q - .7) * 2.2) * (t > q + .7)))
    if t > q: staub((x + .3, CY), t - q, 6, seed=3)
    e = ez(0, D, t); kam((mix(-3.0, -3.7, e), mix(-4.3, -5.0, e), .85), (mix(-2.0, -2.75, e), -.5, .78), 33)
def s4(t, D):  # Hakenzähne wachsen
    W.stimmung('hell'); q = WZ(4, 'zähne') - .15; h_ = WZ(4, 'widerhaken'); teil(zaehne=max(.001, min(1, ez(q, q + 1.5, t)))); B.pose(linie(-1.5, -.1, .95, t), kopf=(.10, .05 * sin(t * .9), 0), auf=1.10 + .04 * sin(t * 2) - .30 * math.exp(-((t - h_ - .10) / .15)**2), spreiz=.8, t=t); K = B.B['K'][:3, 3]; e = ez(0, D, t); kam((K[0] - mix(2.05, 1.75, e), K[1] - mix(1.45, 1.30, e), K[2] - mix(.02, -.06, e)), (K[0] - .36, K[1], K[2] - .34), 40, 0, 0, 8)
def gang5(t, a, T):  # abwechselnd vor (ohne Beute) und zurück (mit Beute): Vorschub je Seite, Weg
    p = max(0, t - a) / T; n = int(p); u = p - n; hub = .13; v = hub * (ez(0, .42, u) - ez(.5, 1., u)); s = (n + ez(.5, 1., u)); return ((v, 0) if n % 2 else (0, v)), s
def s5(t, D):  # links, rechts, links, rechts über die Beute
    W.stimmung('hell'); teil(); a = WZ(5, 'schiebst'); T = (D - a - .1) / 9; vor, s = gang5(t, a, T); tief = -.18 + .118 * s; fressen(t, tief, vor=vor, kopf=(0, .05 * (vor[0] - vor[1]) / .13, .06 * (vor[1] - vor[0]) / .13)); f = ez(WZ(5, 'hakst') - .3, WZ(5, 'hakst') + .5, t); g = ez(WZ(5, 'ziehst'), WZ(5, 'über'), t); K = B.B['K'][:3, 3]; kam(mix(mix(A3(K[0] - 2.1, -3.1, 1.15), A3(K[0] - 1.45, -2.45, .80), f), A3(-2.7, -5.3, .95), g), mix(mix(A3(K[0] - .40, -.6, .80), A3(K[0] - .38, -.62, .74), f), A3(-2.55, -.45, .62), g), mix(mix(36, 40, f), 33, g))
TV = .90
def s6(t, D):  # stundenlang, keine Luft
    q = WZ(6, 'maul') - .3; W.stimmung('hell' if t < WZ(6, 'stunden') - .05 else 'gold'); teil(); z = ez(q + .2, q + .7, t); vor, s = gang5(t, 0, .9); fressen(t, TV + .012 * s + .02 * z * sin(t * 15), vor=(vor[0] * (1 - z), vor[1] * (1 - z)), kopf=(.03 * z * sin(t * 13), .05 * z * sin(t * 9), 0)); K = B.B['K'][:3, 3]; e = ez(q - .1, q + .8, t); kam(mix(A3(-3.0, -5.6, 1.0), A3(K[0] - 1.3, -2.8, .72), e), mix(A3(-2.75, -.45, .62), A3(K[0] - .32, -.62, .70), e), mix(33, 38, e))
def s7(t, D):  # Luftröhre als Schnorchel
    W.stimmung('gold'); q = WZ(7, 'luftröhre') - .25; n = WZ(7, 'schnorchel') - .3; k = ez(q, q + 1.4, t); teil(luft=max(0, auf(q, q + 1.3, t))); fressen(t, TV + .05); K = B.B['K']; p = B.schnorchel
    for i in range(6):
        a = t - n - i * .62
        if 0 < a < .6: [HA.setze(tuple(p + K[:3, 0] * -(.05 + .5 * a) + A3(0, .04 * sin(j * 2.1), .05 * cos(j * 2.1)) * (1 + 4 * a)), .10 + .35 * a, .30 * (1 - a / .6), ca) for j in range(3)]
    e = ez(0, D * .8, t); kam((K[0, 3] - mix(1.9, 1.75, e), mix(-2.7, -2.35, e), mix(.60, .40, e)), (K[0, 3] - mix(.45, .55, e), -.62, mix(.62, .52, e)), 37, 0, 0, 8)
BM = 2.35
def dick(t, k, tief=2.9): f = beutel(tief, .80 + .32 * k); return lambda q: f(q) * k * (1 + .035 * sin(t * 2.6))
def koerper(t, k):  # Nahaufnahme Körpermitte mit Haut
    f = dick(t, k); B.pose(liegen(W, [(-4.2, -.6), (-3.2, -.72), (-2.2, -.6), (-1.0, -.35), (.2, -.1), (1.3, .5), (2.4, .7), (3.6, .2)], f), beule=f, t=t)
def s8(t, D):  # Haut reißt zwischen den Schuppen
    W.stimmung('gold'); q = WZ(8, 'dick') - .3; r = WZ(8, 'zwischen') - .1; k = mix(.45, 1., ez(q, q + 1.2, t)); d = ez(r, r + 1.3, t); teil(haut=1., dehn=.10 + .95 * d, riss=1.); koerper(t, k); wk = wack(t - r, .02, 3); e = ez(0, D, t); kam((mix(-2.9, -2.35, e), mix(-4.3, -2.35, e), mix(1.05, .85, e)), (mix(-2.0, -1.95, e), -.55, mix(.42, .46, e)), 36, wk, t, 8)
def s9(t, D):  # Haut wird weich, faltig, dehnt sich wie eine Ziehharmonika
    W.stimmung('gold'); q = WZ(9, 'weich') - .3; z = WZ(9, 'dehnt') - .2; w_ = ez(q, q + .8, t); teil(haut=1., riss=1 - w_, dehn=mix(1.05, .45, w_) + .55 * ez(z, z + .3, t) * (.5 - .5 * cos((t - z) * 4.2))); k = 1. - .30 * w_ + .42 * ez(z, z + .3, t) * (.5 - .5 * cos((t - z) * 4.2)); koerper(t, k); e = ez(0, D, t); kam((mix(-2.35, -2.9, e), mix(-2.35, -4.5, e), mix(.85, 1.1, e)), (mix(-1.95, -1.9, e), -.55, mix(.46, .42, e)), 36, 0, 0, 8)
def s10(t, D):  # Röntgenblick: Capybara sitzt satt im Bauch
    W.stimmung('gold'); teil(fenster=(2.25, 1.35, ez(.25, 1.1, t))); bt = beutel(3.3); P = liegen(W, [(-3.3, -1.15), (-2.5, -1.0), (-1.7, -.75), (-.8, -.6), (.2, -.45), (1.2, .1), (1.6, .9), (.9, 1.5), (-.3, 1.6), (-1.5, 1.5), (-2.8, 1.7)], bt); B.pose(P, kopf=(.05 + .02 * sin(t * 2), .22, 0), auf=.04, beule=bt, t=t); K = B.C
    C.pose((0, 0), yaw=pi, kopf=(0, 0), t=t, form=schluck(K, 0, 0, W.h(0, 0), W.h(0, 0) + .9, 3.3)); k_ = ez(.4, 1.3, t)
    for l_, s_ in zip(LI, (1.7, 2.5, 3.25)): l_.hide_render = False; l_.data.energy = 16 * k_; l_.location = tuple(K.biege(np.array([s_]), np.array([-.62]), np.array([.05]))[0])
    [c.pose(p, yaw=y, kopf=(.05 * sin(t + y), .1 * sin(t * .8 + y)), t=t) for c, p, y in ((C2, (-1.9, .55), 2.9),)]; e = ez(0, D, t); kam((mix(-2.6, -.9, e), mix(-5.4, -4.2, e), mix(1.25, .85, e)), (mix(-1.5, -.75, e), -.4, mix(.50, .38, e)), 32)
def s11(t, D):  # Haut wächst, Schlange richtet sich auf
    W.stimmung('gold'); q = WZ(11, 'anakonda'); k = ez(.1, q + .15, t); r = ez(q - .4, q + .35, t); teil(haut=min(1, 1.02 * k)); bt = lambda x: 1.15 * np.exp(-((np.asarray(x) - 5.0) / 1.0)**4) * .55; P = linie(-1.35, -.1, mix(.75, 1.30, r), t, 0., bt); B.pose(P, kopf=(.18 - .10 * r, .18 * r + .05 * sin(t * 1.5), 0), beule=bt, t=t, zunge=ez(q + .1, q + .3, t) * (.75 + .25 * sin(t * 9))); e = ez(0, D, t); kam((mix(-2.7, -2.7, e), mix(-4.3, -4.9, e), mix(.95, .75, e)), (mix(-.85, -.62, e), -.1, mix(.66, .92, e)), 32)
SZ = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11]
def bild(k, t, p, nur=False):
    [x.weg() for x in (C, C2, C3)]; ST.neu(); HA.neu(); SPL.neu(); [setattr(l_, 'hide_render', True) for l_ in LI]; SZ[k](t, DUR[k]); W.time(ST_[k] + t); bpy.context.view_layer.update(); [setattr(o, 'rotation_euler', ca.rotation_euler) for o in ST.o + HA.o]; (None if nur else shot(p))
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
