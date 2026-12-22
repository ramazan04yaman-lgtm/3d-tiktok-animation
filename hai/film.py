# Teil 35: alle 14 Szenen. Jede Szene = f(t, D): t Sekunden, D Satzdauer (dauer.json, später aus der Stimme)
# python film.py v 0,1,2 .5       -> Vorschau (klein) der Szenen bei Anteil .5
# python film.py f <rest> <mod>   -> alle Bilder (wiederaufnehmbar)
from szene import *; import json
from wasser import Blasen, Blut, Schwarm
FPS = 24; DUR = json.load(open('dauer.json')); mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 4)
ca = setup(w, h, spp); W = Wasser(); W.boden(); W.oberflaeche(); W.strahlen(ca); W.schwebe(); W.eis()
H = Tier('shark', W); O = [Tier('orca', W, f'orca{i}') for i in range(3)]; WH = Tier('whale', W); BL = Blasen(W); RO = Blut(W); FI = Schwarm(W)
sin, cos, pi = math.sin, math.cos, math.pi; ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); mix = lambda a, b, t: a + (b - a) * t
EIS = ((.004, .014, .026), (.03, .10, .15), (.20, .44, .52)); TIEF = ((.0003, .002, .007), (.0012, .016, .036), (.012, .11, .16)); DRAMA = ((.0005, .004, .012), (.0025, .033, .07), (.03, .23, .32)); MEG = 4.6
def s0(t, D):  # Jagd
    if t < D * .55:
        x = 1.5 - 1.7 * t; H.pose((x, 0, 0), phase=t * 5.5, jaw=.12, bend=.12 * sin(t), roll=.05 * sin(t * 1.5)); O[0].pose((x + 11.5 - 2.3 * t, 2.8 - .3 * t, -1.6 + .3 * t), phase=t * 6, amp=1.1, jaw=.1 + .8 * ez(1.4, 2.4, t), yaw=-.10, pitch=.06); look(ca, (x - 4.6 + .25 * t, -3.5 + .15 * t, -.75), (x + .55 - .12 * t, .2, -.05), 25, .03, 5)
    else:  # über die Schulter des Orcas
        q = t - D * .55; x = -2.4 * q; H.pose((x - 1.2 - .5 * q, .5 * sin(q * 2.2), -.5 + .1 * q), phase=q * 9, amp=1.3, bend=.35 * sin(q * 2.2), jaw=.2); O[0].pose((x + 7.6 - .9 * q, .4 * sin(q * 2.2 - .6), .2), phase=q * 8, amp=1.1, jaw=.3 + .8 * ez(.4, 1.8, q), pitch=-.05, bend=.15 * sin(q * 2.2 - .6)); look(ca, (x + 12.2 - 1.2 * q, 2.6, 2.7), (x + 1.5, .1, -.3), 24, -.05, 6)
def s1(t, D):  # Torpedo
    x = 12 - 9.5 * t; k = lambda q: np.array([12 - 9.5 * q + 2.6, .1 * sin(q * 9), .0]); H.pose((x, .12 * sin(t * 4), -.1), phase=t * 19, amp=.9, jaw=.05, roll=.22 * sin(t * 2.1)); BL.strom(k, t, 1.1, .55, .035); a = ez(0, D, t); look(ca, (x - mix(3.4, 5.6, a), mix(-3.6, -1.5, a), mix(-1.0, .5, a)), (x + mix(1.2, .2, a), 0, 0), 22, .12 * sin(t * 1.6), 5); O[0].pose((x + 13 + 2.2 * t, 1.5, .4), phase=t * 9, jaw=.5)
def s2(t, D):  # Rudel schneidet den Weg ab
    a = ez(0, D * .75, t); H.pose((4.5 - 2.0 * t + 1.0 * ez(1.6, D, t), 0, -.3), phase=t * 7, bend=.5 * ez(1.4, 2.6, t), jaw=.15 + .6 * ez(1.6, 2.4, t), yaw=.5 * ez(1.5, 3, t))
    O[0].pose((mix(-14, -7.2, a), mix(3.5, .2, a), .2), yaw=pi + .45 * (1 - a) - .1, phase=t * 6, jaw=.2 + .8 * ez(1.5, 2.4, t)); O[1].pose((mix(-1, -1.2, a), mix(-12, -3.9, a), .2), yaw=-pi / 2 - .15, phase=t * 6 + 1, jaw=.15 + .5 * a); O[2].pose((mix(3, 1.4, a), mix(12, 4.6, a), -.4), yaw=pi / 2 + .1, phase=t * 6 + 2, jaw=.15 + .5 * a)
    look(ca, (6.8 - .7 * t, -4.4 + .3 * t, 4.4 - .2 * t), (1.7 - .75 * t, 0, -.5), 20, .05, 9)
def s3(t, D):  # Nase + Blutspur im Dunkeln
    W.stimmung(9, TIEF, 2.6, .5); x = -.45 * t; H.pose((x, .05 * sin(t * 2), 0), phase=t * 3, amp=.7, jaw=.12 + .1 * sin(t * 2.2), bend=.18 * sin(t * 1.1 + 1), yaw=.08 * sin(t * 1.3)); O[0].pose((-9.5 - 2.2 * t, 1.6, .3), phase=t * 5, amp=1)
    look(ca, (x - .1, -3.0 + .12 * t, .22), (x - 1.35, .1, -.02), 21, -.03, 3.5); r = np.random.default_rng(3); ps = [np.array((x - 2.4 - i * .85 + .3 * ((t * .8) % 1), .35 + .25 * sin(i * 1.7 + t * .5), .02 + .16 * sin(i * 1.1 + t * .4))) for i in range(13)]; RO.setze(ps, [.75 + .13 * i for i in range(13)], ca, .75)
def s4(t, D):  # Rammen -> Rücken -> gelähmt
    ti = 1.05; q = t - ti; ro = pi * ez(0, 1.5, q); H.pose((-.5 * min(t, ti) - .1 * max(q, 0), .3 * ez(0, 2, q), .25 + 1.3 * ez(0, .8, q) - .6 * ez(1, 4, q)), phase=min(t, ti) * 6 + .8 * max(q, 0), amp=1 - .85 * ez(0, 1, q), roll=ro + .06 * sin(t * 1.2), jaw=.15 + .75 * ez(-.1, .3, q), pitch=.22 * ez(0, .5, q) * (1 - ez(1, 2.5, q)), arch=-.35 * ez(0, .3, q) * (1 - ez(.3, 1.6, q)))
    O[0].pose((3.1 - .9 * ez(0, ti, t) + .5 * ez(.2, 2, q) + .9 * max(q - 1, 0), .2 + 2.6 * ez(.6, 3, q), mix(-6.4, -2.55, ez(0, ti, t)) - .7 * ez(.3, 2.2, q)), pitch=mix(1.05, .1, ez(.5, 2.4, q)), phase=t * 7, amp=1.1, jaw=.1); BL.knall((-.2, 0, -.5), q, 4.5, .05); sh = .10 * math.exp(-max(q, 0) * 5) * (q > 0)
    a = ez(1.6, D, t); look(ca, (mix(-4.6, -3.0, a) + sh * sin(t * 71), mix(-4.8, -4.7, a), mix(-1.5, .9, a) + sh * sin(t * 57)), (mix(.4, -.75, a), 0, mix(-.4, .55, a)), 25, .05, 5)
def s5(t, D):  # wächst auf 24 m
    g = ez(.9, 3.4, t); sc = mix(1, MEG, g); H.sc = sc; z = 1.0 * g; H.pose((1.0 * g, 0, z), roll=pi * (1 - ez(0, 1.1, t)), phase=t * 4.2, amp=.35 + .5 * g, jaw=.1 + .5 * ez(1, 2, t) * (1 - ez(3, 4.2, t)), bend=.1 * sin(t))
    O[0].pose((-1.5 - .4 * t, mix(2.5, -4.4, g), -1.2 - 1.6 * g), phase=t * 5, yaw=.1); O[1].pose((9.5 - .5 * t, -2.5, 1.8 - 5.2 * g), phase=t * 5 + 1.5); W.stimmung(mix(15, 30, g)); BL.knall((0, 0, 0), t - .8, 9, .08); a = ez(.7, 3.8, t); b = ez(3.6, D, t); look(ca, (mix(-4, -11.5, a) - 1.5 * b, mix(-4.2, -16.5, a) + 3.4 * b, mix(-.8, -2.4, a)), (mix(.3, 2.2, a), 0, mix(.1, .9, a)), 19, .04, 11)
def s6(t, D):  # Röntgenblick: Leber
    H.sc = MEG; x = 1.6; q = t - 2.4; H.pose((x, 0, .8), phase=t * 2.6, amp=.5, jaw=.2 + .5 * ez(0, .4, q), bend=.12 * ez(0, .5, q)); H.zeig(True, 'xray'); H.glow.default_value = 1.1 + .5 * sin(t * 5); W.stimmung(26, TIEF, 3.2, .6)
    a = ez(.8, 2.5, t); O[0].pose((mix(11, 4.9, a) + 1.0 * ez(.7, 2.2, q), mix(-3.5, -1.0, a), mix(-5.4, -3.25, a) - .9 * ez(.7, 2, q)), yaw=.15, pitch=mix(.15, .78, a), phase=t * 7, amp=.9, jaw=.2 + .95 * ez(1.6, 2.2, t) - .6 * ez(0, .2, q)); O[1].pose((9 - 1.5 * t, 6, 4.6), phase=t * 5, yaw=-.1); BL.knall((3.1, -1.2, -1.5), q, 3.5, .05)
    if q > .1: RO.setze([np.array((3.0 + .4 * i * q * .4, -1.8 - .25 * i, -1.6 + .2 * i * sin(i))) for i in range(4)], [min(2.4, .8 + q * .7)] * 4, ca, .55)
    look(ca, (-6.6 + .8 * t, -14.0 + .4 * t, -1.6), (.5 + .1 * t, 0, .1), 21, -.03, 11)
def s7(t, D):  # Zähne
    H.sc = MEG; a = ez(0, D * .9, t); H.pose((7.8, 0, 0), phase=t * 2, amp=.25, jaw=.45 + .85 * ez(.2, 2.0, t)); W.stimmung(26); look(ca, (mix(-3.9, .10, a), mix(-2.7, -2.6, a), mix(-1.3, -1.15, a)), (mix(2.8, 2.5, a), mix(-.2, -.30, a), mix(-.9, -1.15, a)), 24, .04, 8); O[0].pose((22, 9, 2), phase=t * 5, yaw=.2)
def s8(t, D):  # Eiswasser
    W.stimmung(32, EIS, 4.2, .6); [setattr(o, 'hide_render', False) for o in W.eo]; H.sc = MEG; H.pose((12.2 - .55 * t, 2.2, -.6), phase=t * 1.3, amp=.5, jaw=.15, bend=.08)
    for i, o in enumerate(O): o.pose((3.2 + i * 2.6 - 2.3 * t, [-1.6, 1.8, -.3][i], [1.2, 2.0, -1.5][i] + .2 * sin(t + i)), phase=t * 7.5 + i, amp=1, yaw=.06 * i, jaw=.1)
    look(ca, (-8.6 - .8 * t, -4.6, -1.1), (3 - .5 * t, .6, 1.0), 21, .03, 9)
def s9(t, D):  # Wärmebild -> Jagd durch die Kälte
    H.sc = MEG; [setattr(o, 'hide_render', False) for o in W.eo]
    if t < D * .5: W.stimmung(26, ((.001, .002, .012), (.004, .012, .06), (.02, .07, .22)), 2, .3); H.pose((3 - .5 * t, 0, .3), phase=t * 3, amp=.7, jaw=.2, bend=.1 * sin(t)); H.zeig(True, 'heat'); look(ca, (-8.5 + .5 * t, -12 + .8 * t, -1.6), (2.4, 0, .3), 21, .03, 11)
    else:
        W.stimmung(34, EIS, 4.4, .6); q = t - D * .5; H.pose((14.5 - 5.0 * q, 0, .6), phase=q * 6, amp=.9, jaw=.3 + .9 * ez(.5, 2, q), roll=.08 * sin(q * 2))
        for i, o in enumerate(O): o.pose((1.5 + i * 1.4 - 3.4 * q, [-2.4, 2.6, .2][i], [.2, 1.0, 2.8][i]), phase=q * 11 + i, amp=1.2, jaw=.3, roll=.2 * sin(q * 3 + i))
        look(ca, (-7.6 - 3.0 * q, -3.6, -1.6), (4 - 3.4 * q, 0, .5), 20, -.05, 9)
def s10(t, D):  # Fischschwarm macht nicht satt
    H.sc = MEG; W.stimmung(24); q = t - 1.7; H.pose((13.2 - 2.1 * t, 0, .4), phase=t * 3, amp=.6, jaw=.15 + 1.0 * ez(.7, 1.6, t) - 1.0 * ez(2.0, 2.4, t)); FI.pose((-1.2, 1.2, .1), t, (3.2, 1.8, 2.4), .3, ((3.6 - 2.1 * (t - 1.7) * .5, 0, 0), 1.25 * ez(1.2, 2.6, t)), .55); look(ca, (-7.4, -5.6 + .3 * t, -1.0), (1.2, 0, .1), 21, .03, 8)
def s11(t, D):  # Biss in den Wal
    H.sc = MEG; W.tiefer(-9); W.stimmung(30, DRAMA, 5, .9); ti = 2.75; q = t - ti; a = ez(.2, ti, t); WH.pose((1.5 - .7 * t - .4 * ez(0, .6, q), 1.0, 3.4 + .9 * ez(0, .7, q)), phase=t * 2.4, amp=.6, roll=.35 * ez(0, .8, q), pitch=-.10 * ez(0, 1, q), arch=.25 * ez(0, .7, q)); H.pose((mix(11.5, 7.6, a) - .6 * max(q, 0), mix(-3.2, .2, a), mix(-8.2, -3.5, a) + .7 * ez(0, .7, q)), pitch=mix(.45, .72, a), phase=t * 6, amp=.8, jaw=.2 + 1.2 * ez(1.2, 2.4, t) - .75 * ez(-.05, .18, q), yaw=-.18 * (1 - a), roll=.2 * sin(max(q, 0) * 5) * (q > 0)); BL.knall((1.6, 0, 1.6), q, 9, .09)
    if q > .05: RO.setze([np.array((1.8 + 1.0 * sin(i * 2.1), -2.2 - .2 * i, 1.4 + .8 * cos(i * 1.7))) for i in range(6)], [min(5, 1.5 + q * 1.8)] * 6, ca, .5)
    sh = .22 * math.exp(-max(q, 0) * 4) * (q > 0); look(ca, (-10.0 + .5 * t + sh * sin(t * 70), -13.5 + .4 * t, -3.6 + sh * sin(t * 53)), (2.2, 0, .6), 20, .04, 11)
def s12(t, D):  # Orca flieht vor dem Riesen
    H.sc = MEG; W.stimmung(21, DRAMA); O[0].pose((1.6 - 1.3 * t, -1.0 + .3 * sin(t * 2), -2.7), phase=t * 10, amp=1.2, jaw=.35, bend=.2 * sin(t * 2), roll=.15 * sin(t * 2)); H.pose((24 - 3.3 * t, .9, 1.4), phase=t * 4, amp=.7, jaw=.1 + 1.1 * ez(2.4, D - .6, t), roll=.06 * sin(t)); look(ca, (-6.3 - 1.0 * t, -2.0, -1.9), (3.2 - .85 * t, .3, .3), 20, .05, 8)
def s13(t, D):  # Auftritt Megalodon
    H.sc = MEG; W.stimmung(28, DRAMA); a = ez(0, D, t); H.pose((6.5 - 1.1 * t, .3 * sin(t), 1.2), phase=t * 3, amp=.6, jaw=.2 + .95 * ez(1.6, 2.7, t), bend=.12 * sin(t * .9), yaw=mix(.55, .22, a)); O[0].pose((8 - 1.5 * t, 8.5, -3.6), phase=t * 5); look(ca, (mix(-11.0, -9.4, a), mix(-6.8, -5.4, a), mix(-3.4, -2.6, a)), (2.4 - .8 * t, -.4, 1.0), 20, .03, 11)
SZ = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13]; T0 = np.cumsum([0] + DUR)
def bild(k, t, p):
    H.sc = 1; H.zeig(False); WH.zeig(False); [o.zeig(False) for o in O]; [setattr(o, 'hide_render', True) for o in [BL.o] + RO.o + FI.o + W.eo]; W.tiefer(0); W.stimmung(); W.time(T0[k] + t + 2); SZ[k](t, DUR[k]); bpy.context.view_layer.update(); W.schweb_t(T0[k] + t, ca.location); shot(p)
if mode == 'v':
    os.makedirs('build/v', exist_ok=True)
    for k in map(int, sys.argv[2].split(',')):
        for j, u in enumerate(map(float, sys.argv[3].split(','))): bild(k, u * DUR[k], f'build/v/{k:02d}_{j}.jpg'); print('ok', k, u, flush=True)
else:  # f = Endfassung, p = kleine Rohfassung mit 6 Bildern/s
    DIR = 'build/film' if mode == 'f' else 'build/roh'; ST = 1 if mode == 'f' else 4; os.makedirs(DIR, exist_ok=True); r, m = int(sys.argv[2]), int(sys.argv[3]); only = [int(q) for q in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(14)
    for k in only:
        for i in range(0, round(DUR[k] * FPS), ST):
            p = f'{DIR}/{k:02d}_{i:04d}.jpg'
            if (i // ST) % m != r or os.path.exists(p): continue
            bild(k, i / FPS, f'{DIR}/tmp{r}.jpg'); os.replace(f'{DIR}/tmp{r}.jpg', p); print('bild', k, i, flush=True)
    print('fertig', flush=True)
