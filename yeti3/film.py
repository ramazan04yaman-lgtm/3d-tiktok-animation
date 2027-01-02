# Schneeaffe -> Yeti im realistischen Stil, 19 Szenen.  python film.py v 0,3 [Stellen]  |  python film.py f <rest> <mod>   Umgebung: SK (% von 1080x1920), SP (Strahlen), FPS, DIR_, LOD (Haardichte)
import sys, time; exec(open('figur.py').read()); exec(open('berge.py').read()); from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageOps; from bpy_extras.object_utils import world_to_camera_view as wc
mode = sys.argv[1]; SK, SP, FPS, DIR = int(os.environ.get('SK', 50)), int(os.environ.get('SP', 5)), int(os.environ.get('FPS', 15)), os.environ.get('DIR_', 'build/roh')
T = json.load(open('zeiten.json')); S = T['sentences']; NS = len(S); st = [0.] + [S[i]['start'] - .08 for i in range(1, NS)] + [T['duration']]; DUR = [st[i + 1] - st[i] for i in range(NS)]
def wu(i, p): return next((w['s'] - st[i]) / DUR[i] for w in S[i]['words'] if w['w'].lower().startswith(p))
def blinz(t, mal, lid): return max([lid] + [lid + (2.3 - lid) * max(0, 1 - abs(t - m) / .10) for m in mal])
def zitt(t, f=52): return math.sin(t * f) * (.75 + .25 * math.sin(t * 7))
def puls(u, a, b, n=3):  # Wachstum in n Schüben mit Überschwingen
    q = np.clip((u - a) / (b - a), 0, 1) * n; k = min(int(q), n - 1); v = min(1, (q - k) / .55); return 0. if q <= 0 else float(min(1.04, (k + (1 + 2.0 * (v - 1)**3 + 1.0 * (v - 1)**2)) / n))
ca = setup(1080, 1920, SP); W = Hoch(); W.bauen(); H = Real(W); r = sc.render; r.resolution_percentage = SK; r.threads_mode = 'FIXED'; r.threads = 2; ca.data.sensor_fit = 'VERTICAL'; ca.data.sensor_height = 36; r.image_settings.file_format = 'PNG'
# Beute und Bär aus dem Bärenhund-Video (echte Haare)
sys.path.insert(0, os.path.abspath('../baer2')); _d = os.getcwd(); os.chdir('../baer2'); import tier as _t; E, B = _t.Tier(W, 'hirsch'), _t.Tier(W, 'baer'); os.chdir(_d)
for _T in (E, B): _T.lod = None if LOD >= .9 else .3; _T.weg(); _T.zeigen = lambda s=_T: ([setattr(q['o'], 'hide_render', False) for q in s.teile], [setattr(o, 'hide_render', False) for o, _ in s.auge])
for _T in (E, B): _T.pose = (lambda p, s: lambda *a, **k: (s.zeigen(), p(*a, **k)))(_T.pose, _T)
exec(open('kulisse.py').read())
back = lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2
AT = Wolken(W, 90, (.80, .84, .90)); PU = []
def puff(q, t, n0=0, n=10, g=.30, d=.7, hoch=.5, breit=.7):  # aufgewirbelter Schnee am Ort q, t Sekunden nach dem Aufprall
    u = t / d
    if 0 < u < 1:
        for k in range(n): a = k * 2.4; PU.append((A_(q) + (math.cos(a) * breit * (.3 + .7 * u**.6), math.sin(a) * breit * .5 * (.3 + .7 * u**.6), .08 + hoch * (.3 + .7 * ((k * .37) % 1)) * u**.7), g * 2.6 * (.5 + .8 * ((k * .61) % 1)) * (.5 + u), .55 * min(1, u * 8) * (1 - u)**1.2))
def spur_(x, y, v, t, n0=0, n=14, g=.17):
    for k in range(n):
        a = (t * 9 + k) % n / 9; tt = t - a
        if tt > 0: PU.append(((x - v * a + .1 * math.sin(k * 5), y + .18 * math.sin(k * 3.1), .05 + .45 * a**.7), g * 2.4 * (.6 + a), .5 * max(0, 1 - a / (n / 9))))
ZO = {9: 1.05, 10: 1.05, 14: 1., 16: 1., 15: 1.05, 8: 1.08, 6: 1.1}; AKT = [0]
def cam(p, z, lens=38, fokus=None, blende=1.8, roll=0): p, z = Vector(p), Vector(z); look(ca, p, z, lens * ZO.get(AKT[0], 1.18), roll, 3.5 if blende < 2 else 5.); ca.data.dof.focus_distance = (p - Vector(fokus or z)).length
def bild(i, u):
    AKT[0] = i; t = u * DUR[i]; PU.clear(); H.aus(); E.weg(); B.weg(); fx = []; eisblock(); [zeig(o, False) for o in (*PIO, *LUO, BUE.o, TIE.o, ABD.o, *[o for o, _ in SPT])]; OR = SZ[i]; nm_ = None; H.boden = i in (0, 1, 2, 3, 6, 7, 8, 9, 10, 15, 18)
    if i == 0:
        q = min(1, t / .55); z = 3.4 * (1 - q * q); la = t - .55; sq = .16 * math.exp(-max(0, la) * 7) * math.cos(max(0, la) * 20) if la > 0 else 0; n0 = wu(0, 'nacht'); e = wu(0, 'eis'); d = ez(u, wu(0, 'landet'), n0 - .02); g = back(min(1, max(0, (u - n0 + .02) * DUR[0] / .22))); hoch = ez(u, e - .06, e + .03); kl = ez(u, n0 - .08, n0); zi = zitt(t) * d * (1 - kl); h_ = .62 * hoch; hg = (1 - d) * (q >= 1)
        H.setz(form(), (.02 + .012 * zi, 0, z + h_), yaw=-.60 - .35 * kl + .25 * math.sin(hoch * 3.14), duck=.5 * sq + .05 * d, offen=.55 * (q < 1) + .15 + .10 * abs(zi) + .12 * kl, hy=.55 * math.sin(t * 3) * hg, hr=.06 * zi, hand=((.20, -.70, 1.25 + .12 * math.sin(t * 30)), (.20, .70, 1.25 - .12 * math.sin(t * 30))) if q < 1 else ((.30, -.14 + .01 * zi, .78), (.30, .14, .72)) if d > .3 else (None, None), blauk=.75 * d, frost=.9 * ez(u, n0 - .2, n0), lid=.15 if q < 1 else blinz(t, (1.2,), .30), mood=-.5, pup=.55 - .15 * d, blick=(3.5, -6, 1.2 + h_), schritt=.2 * (q < 1), ph=t * 25); eisblock((.04, 0, h_ - .05), -.95, .01 + .92 * g) if u > n0 - .02 else None
        puff((.1, 0, 0), la, 0, 26, .30, .9, .35, 1.1); puff((.1, -.2, 0), (u - e + .05) * DUR[0], 26, 16, .18, .6, .3, .7); cam((1.9, -4.9 + .1 * u, 1.05 + .2 * (1 - q)), (-.02, 0, .90 + .6 * (1 - q) + .22 * hoch), 38, (.1, -.3, .9)); nm_ = ('nacht', d * (1 - ez(u, e - .10, e + .02))); fx += [('schnee', t, .3 + .7 * d, 60 * d)];
    elif i == 1:
        z = zitt(t); k = ez(u, .1, .9); H.setz(form(), (.012 * z, 0, 0), yaw=-.68 + .015 * z, duck=.07, buckel=.45, offen=.12 + .10 * abs(zitt(t, 60)), hr=.03 * z, hy=-.10 + .03 * z, hp=-.10, hand=((.26, .10 + .01 * z, .70), (.27, -.10, .60)), frost=.25 + .6 * k, blauk=.15 + .40 * k, lid=blinz(t, (1.3,), .55), mood=-.75, pup=.42, blick=(3, -5, 1.2), wind=(-.35 - .15 * math.sin(t * 9), .1, .15 * math.sin(t * 13))); cam((1.75 - .2 * u, -4.0 + .5 * u, 1.15), (.03, 0, .86), 39, (.15, -.25, 1.1)); fx += [('schnee', t, 1, 330), ('atem', H.maul_(), t, 1.)]
    elif i == 2:
        a = wu(2, 'langes') - .10; b = wu(2, 'fell') + .06; k = puls(u, a, b, 3); dr = ez(u, b, wu(2, 'schlafsack')); wa = k < 1 and k > 0; H.setz(form(0, .55 * k), (0, 0, .015 * math.sin(t * 45) * wa), yaw=-.68 + 6.283 * dr * 0 + .35 * math.sin(dr * 6.28), duck=.02, plust=.35 * math.sin(min(1, max(0, (u - a) / (b - a))) * 3.14) , frost=.8 * (1 - ez(u, a, b)), blauk=.5 * (1 - ez(u, a, b)), offen=.12 + .25 * (.0 < k < 1), hand=((.42, -.34 - .1 * k, .60 + .10 * k), (.42, .34 + .1 * k, .60 + .10 * k)), griff=.1, hp=-.35 * (1 - dr) * (u > a), hy=.35 * math.sin(t * 2.5) * (u > a), lid=le(.5, .28, k), mood=-.3 * (1 - k), blick=(1.2, -.9, .3) if a < u < b + .08 else (3, -6, 1.1), pup=.6); cam((1.9, -4.9 + .5 * u, 1.10), (.02, 0, .84), 38, (.1, -.3, .9)); fx.append(('schnee', t, .5, 60)); wa and puff((0, -.1, .2), ((t * 1.0) % .6), 0, 12, .07, .6, .8, .7)
    elif i == 3:
        H.setz(form(0, .55), (0, 0, 0), yaw=-.72 + .10 * math.sin(t * 4), roll=.07 * math.sin(t * 4), duck=.03, offen=.05, hand=((.33, .12, .66), (.34, -.12, .56)), hr=.16 * math.sin(t * 4), hp=.12, lid=1.35, mood=.0, pup=.6, blick=(3, -6, 1.2)); cam((1.8, -4.2 + .35 * u, 1.15), (.02, 0, .90), 39, (.1, -.3, 1.)); fx += [('schnee', t, .4, 40)]
    elif i == 4:
        OR = 'tief'; zeig(TIE.o, True); x = -1.0 + .30 * t + .06 * math.sin(t * 6.5); tiefschnee(x, .70); k = ez(u, wu(4, 'kaum') - .1, 1); A1, A2 = math.sin(t * 6.5), math.sin(t * 6.5 + math.pi); H.setz(form(0, .55), (x, 0, .0), yaw=-.12 - .5 * k, neig=.28, buckel=.1, offen=.18 + .22 * max(0, A1), hand=((.52 + .13 * A1, -.40, .84 + .14 * max(0, math.cos(t * 6.5))), (.52 + .13 * A2, .40, .84 + .14 * max(0, -math.cos(t * 6.5)))), hp=.10, hr=.10 * A1, hy=-.35 * k, lid=.5, mood=-.55, pup=.5, blick=(x + 3, -1.5, 1.2) if k < .5 else (x + 2.5, -6, 1.6), frost=.35, ph=t * 6.5, schritt=.10); puff((x + .5, -.2, .65), (t * 1.03) % .97, 0, 14, .10, .7, .35, .45); cam((x * .6 + 1.5, -4.7, 1.62), (x * .6 + .20, 0, .92), 37, (x, -.3, 1.)); fx.append(('schnee', t, .8, 90))
    elif i == 5:
        OR = 'tief'; zeig(TIE.o, True); a = wu(5, 'zwei'); b = wu(5, 'breit'); f0 = wu(5, 'füße'); k = puls(u, f0 - .04, wu(5, 'schneeschuhe') + .02, 3); auf = ez(u, .03, a + .04); hz_ = .70 * ez(k, .05, .95); n = ez(u, a + .05, f0) * (1 - ez(u, .97, 1.)); tiefschnee(.1, .70, ez(k, .0, .9)); wa = 0 < k < 1
        H.setz(form(0, .55, k), (0, 0, max(hz_, .05) + .10 * (1 - ez(u, 0, .02)) * 0), yaw=-.66, neig=.75 * (1 - auf), buckel=.25, offen=.14 + .2 * wa, hand=((.45, -.40, .74 - .2 * n), (.45, .40, .74 - .2 * n)) if auf < 1 or wa else ((.15, -.50, .62), (.15, .50, .62)), griff=.1, fuss=(A_([.14 + .04 * math.sin(t * 6), -.20 - .12 * k, .0 + .06 * k, .16 * k]), A_([.08, .20 + .12 * k, 0])), hp=-.45 * n, hy=.05, lid=.35, mood=.0, blick=(.9, -1.2, .3) if u > a else (3, -5, 1.4), frost=.25); puff((.1, -.25, .62), (u - f0) * DUR[5] - .1, 0, 22, .14, 1., .4, .8); cam(le(Vector((1.8, -4.8, 1.75)), Vector((1.9, -3.5, 1.70)), n), le(Vector((.05, 0, 1.0)), Vector((.15, 0, 1.18)), n), 37, (.2, -.4, .95)); fx.append(('schnee', t, .4, 50))
    elif i == 6:
        v = 2.7; x = -2.2 + v * t; H.setz(form(0, .55, 1), (x, 0, .04 * abs(math.sin(t * 11))), yaw=-.06, offen=.32, ph=-t * 11, schritt=.24, hub=.30, schwung=1.3, buckel=.12, hp=.10, hy=-.45, lid=.75, mood=.25, pup=.6, blick=(x + 2.5, -6, 1.4)); spur_(x - .1, -.1, v, t, 0, 22, .12); cam((x + 1.15 - .2 * u, -4.7, .85), (x + .10, 0, .80), 37, (x, -.3, .8)); fx.append(('schnee', t, .4, 200))
    elif i == 7:
        z = zitt(t); k = ez(u, .12, .85); H.setz(form(0, .55), (.10 + .010 * z * k, 0, 0), yaw=-.66, duck=.10 * k, buckel=.25 + .3 * k, offen=.10 + .12 * abs(z) * k, hand=((.33, .10, .62), (.33, -.12, .54)), frost=.9 * k, blauk=.75 * k, hp=-.12 * k, hr=.03 * z * k, lid=blinz(t, (.9,), .3 + .35 * k), mood=-.7, pup=.45, blick=(3, -6, 1.1)); cam((1.9, -4.9 + .2 * u, 1.05), (.0, 0, .84), 38, (.1, -.3, .9)); fx += [('schnee', t, .8, 120), ('atem', H.maul_(), t, .7)]
    elif i == 8:
        k = puls(u, wu(8, 'wächst') - .06, wu(8, 'groß') - .02, 5); wa = .0 < k < .99; c = ez(u, .02, .80); k_ = ez(k, 0, 1) * .25 + k * .75; H.setz(form(k_, le(.55, 1, min(1, k_))), (.12, 0, .02 * math.sin(t * 45) * wa), yaw=-.62, offen=.12 + .25 * wa, hand=((.45 + .5 * k, -.30 - .55 * k, .62 + .75 * k), (.45 + .5 * k, .30 + .55 * k, .62 + .75 * k)) if k < .98 else (None, None), griff=.15, plust=.18 * wa, hp=-.20 + .25 * c, hy=.25 * math.sin(t * 2.2), hau=ez(k, .7, 1) * .8, haut=.25 * k, lid=.25 if wa else .5, mood=.0 + .25 * k, pup=.55, blick=(1.5, -1.5, .5) if u < .35 else (3, -8, 2.2)); cam(le(Vector((1.9, -5.2, 1.0)), Vector((2.6, -9.3, 1.75)), c), le(Vector((-.25, 0, .90)), Vector((-.15, 0, 1.72)), c), 38, (.1, -.3, le(.9, 2., c))); puff((.1, -.2, 0), (u - wu(8, 'groß')) * DUR[8] + .1, 0, 30, .50, .9, .35, 1.5); fx.append(('schnee', t, .4, 50))
    elif i == 9:
        w_ = wu(9, 'sieht'); f = wu(9, 'weitem') - .08; x = -2.6 + 1.1 * min(t, f * DUR[9]); g = max(0, (u - f) * DUR[9]); A1 = math.sin(t * 5); H.setz(form(1), (x, 1.5, 0), yaw=-.22 - .5 * ez(u, f, f + .1), duck=.16, buckel=.5, neig=.10, haut=.25, hau=.8, ph=-t * 5, schritt=.30 * (g <= 0), hub=.35, hand=((.95, -.45 + .05 * A1, 1.60), (.95, .45, 1.50 - .05 * A1)), griff=.7, offen=.10 + .45 * ez(u, f, f + .1), lid=.75 if g <= 0 else .2, mood=.6 if g <= 0 else -.5, blick=(1.2, -.4, .8) if g <= 0 else (5, -4, .6)); kh = ez(u, w_ - .12, w_); ex = 1.15 + 3.2 * g + 1.6 * g * g
        E.pose((ex, -.5, 0), yaw=math.pi - .30 + .35 * min(1, g * 2), t=t, hals=(le(-.95, .75, kh), -.9 * kh * (g <= 0)), kopf=(le(.9, .1, kh), -.5 * kh * (g <= 0), 0), jaw=.12 + .10 * math.sin(t * 9) * (1 - kh), weg=ex - 1.15, geh=min(1, g * 4), gang='galopp' if g > 0 else 'schritt'); g > 0 and puff((ex - .9, -.5, .05), (g * 1.9) % .6, 0, 14, .22, .6, .35, .6); cam((1.0, -9.6, 1.55), (.55, 0, 1.30), 36, (.3, .2, 1.5)); fx.append(('schnee', t, .4, 50))
    elif i == 10:
        a, b = wu(10, 'fell') - .04, wu(10, 'schnee') + .05; k = ez(u, a, b); un = wu(10, 'praktisch'); g = ez(u, un - .25, un + .08); H.setz(form(1), (-.35, .7, 0), yaw=-.72, weiss=k, haut=.25 + .75 * k, hau=.8, plust=.12 * math.sin(k * 3.14), offen=.08 + .06 * g, hand=((.80, -.75, 1.30), (.80, .75, 1.30)) if 0 < k < 1 else (None, None), griff=.1, hp=-.25 * (k > 0) * (1 - g), hy=(.35 * math.sin(t * 2.4)) * (1 - g) + .12 * g, lid=blinz(t, (le(un, 1, .55) * DUR[10],), .35 + .2 * g), mood=.1 + .25 * g, blick=(1.2, -1.2, .6) if 0 < k < .95 else ((1.1, -1.2, .6) if .55 < g and u < .88 else (3, -9, 2.0))); ex = le(5.2, 1.75, g); n = ez(u, un + .05, un + .18)
        E.pose((ex, -.75, 0), yaw=.28, t=t, weg=5.2 - ex, geh=1. * (0 < g < 1), hals=(le(.45, -.85, n), .2 * math.sin(t * 1.5)), kopf=(le(.15, .8, n), 0, 0), jaw=.10 + .10 * abs(math.sin(t * 9)) * n); cam((2.0, -9.0 + .2 * u, 1.65), (.25, 0, 1.56), 37, (.1, .0, 1.8)); fx.append(('schnee', t, .4, 50))
    elif i == 11:
        s_ = wu(11, 'drei') ; ke = wu(11, 'keuchst') - .12; q = np.clip(u / ke, 0, 1); x = -1.3 + 1.3 * q; p = -q * 3 * math.pi; m = ez(u, ke - .04, ke + .06); at = math.sin(t * 9); H.setz(form(1), (x, 0, 0), yaw=-.45 - .30 * m, weiss=1, hau=.8, neig=.10 + .42 * m + .03 * at * m, buckel=.25 + .25 * m, duck=.10 * m, brust=-.15 + .22 * at * m, ph=p, schritt=.36 * (1 - m), hub=.30, hand=((.62, -.42, .95 + .02 * at), (.62, .42, .95 + .02 * at)) if m > .5 else (None, None), offen=.12 + .35 * m + .14 * at * m, hp=-.05 + .25 * m, lid=le(.5, .95, m), mood=-.6, pup=.5, blick=(3, -8, 1.6)); cam((2.3, -8.7 + .6 * m, 1.6), (.05, 0, le(1.60, 1.42, m)), 37, (.2, -.4, 1.7)); fx += [('atem', H.maul_(), t * (1 + m), .4 + m), ('schnee', t, .5, 160), ('schwindel', m * (.55 + .45 * at))]
    elif i == 12:
        a, b = wu(12, 'riesige') - .06, wu(12, 'brust'); k = puls(u, a, b + .04, 2); tr = ez(u, b + .04, b + .10); s_ = math.sin(t * 19); H.setz(form(1), (0, 0, .015 * math.sin(t * 45) * (0 < k < 1)), yaw=-.62, weiss=1, hau=1, brust=1.25 * k + .08 * math.sin(t * 5), buckel=.25 - .25 * k, offen=.12 + .30 * tr, hand=((1.02 + .28 * max(0, s_), -.20, 1.72), (1.02 + .28 * max(0, -s_), .20, 1.72)) if tr > .4 else ((.25, -1.05, 1.0), (.25, 1.05, 1.0)), griff=1.1 if tr > .4 else .4, hp=.10 + .15 * tr, lid=.45, mood=.35, pup=.5, blick=(3, -8, 1.9), plust=.15 * (0 < k < 1)); cam((2.2, -8.4 + .5 * u, 1.45), (.10, 0, 1.68), 37, (.3, -.4, 1.8), roll=.006 * s_ * tr); fx.append(('schnee', t, .4, 60))
    elif i == 13:
        k = ez(u, .0, .3); z = zitt(t, 40); H.setz(form(1), (0, 0, 0), yaw=-.55, weiss=1, hau=1, brust=1.0, offen=.20 + .60 * k, zahn=.9, hp=.06 * k, hand=((.25, -1.45, 3.20 + .03 * z), (.25, 1.45, 3.20 - .03 * z)), griff=.9, lid=.5, mood=.5, pup=.4, blick=(3, -8, 3.5), hr=.02 * z, wind=(-.3, .1, .1)); cam((3.6 - 1.3 * u, -9.0 + .2 * u, .55 + .2 * u), (.05, 0, 1.72), 34, (.3, -.3, 2.)); fx += [('schnee', t, .7, 260)]; puff((0, 0, 0), t, 0, 30, .26, 1.2, .4, 2.0)
    elif i == 14:
        OR = 'morgen'; zeig(ABD.o, True); j = wu(14, 'jahr'); w_ = ez(t, .10, .42); hb_ = ez(u, j - .02, j + .10); dr = ez(w_, .75, 1); abdruck(dr); fi = wu(14, 'bergsteiger'); fa = wu(14, 'fußabdruck')
        if u < j + .11: H.setz(form(1), (-.30, -.34 * 1.05, 0), weiss=1, fuss=(A_([.05 - 1.4 * ez(u, 0, .2) * 0, -.45, 0]), A_([.30 + .9 * hb_, .357, .85 * (1 - w_)**2 - .17 * dr + 1.5 * hb_, -.2 * (1 - w_) - .5 * hb_])), yaw=0, blick=(5, 0, 2)); [zeig(o, False) for o in (H.ok, H.uk, H.kf.o)]
        p = ez(u, fi, fi + .07); pz = (1 - p) * 1.6; [zeig(o, p > .01) for o in PIO]; PICK.location = (.12, -.55, .05 + pz); PICK.rotation_euler = (0, .03 + .5 * (1 - p), .04); puff((.15, -.05, 0), t - .36, 0, 26, .15, .8, .35, .8); puff((.1, -.55, 0), (u - fi - .06) * DUR[14], 26, 12, .06, .5, .15, .5)
        n = ez(u, j, fi + .1); cam(le(Vector((1.5, -3.4, 1.35)), Vector((.34, -1.15, 1.95)), n), le(Vector((.10, 0, .55)), Vector((.16, -.16, 0)), n), le(36, 34, n), (.15, -.1, 0), 3.); fx.append(('schnee', t, .4, 40)); g = (u - fa) * DUR[14]; g > 0 and fx.append(('foto', min(1, g))); -.10 < g < .25 and fx.append(('hell', 1 - abs(g - .0) / (.25 if g > 0 else .10)))
    elif i == 15:
        k = wu(15, 'aber'); m = wu(15, 'meister'); s1 = math.sin(t * 1.5 - .9); s2 = math.sin(t * 1.25 + 2.4); au = ez(u, m - .03, m + .06); H.setz(form(1), (.05, .55, 0), yaw=-1.45, weiss=1, hau=.0, duck=.55, buckel=.65, neig=.25, hand=((.45, -1.05, .55), (.45, 1.05, .55)), griff=.5, hp=-.30 + .1 * au, hy=.25 * math.sin(t * 1.3) * au, lid=blinz(t, ((m + .14) * DUR[15],), le(2.1, .30, au)), mood=.2, blick=(3.2 * s1, -9, 1.2), frost=.5)
        cam(le(Vector((.3, -10.2, 1.7)), Vector((.25, -6.6, 1.5)), ez(u, k - .1, m + .1)), (.05, 0, le(1.25, 1.2, ez(u, k - .1, m + .1))), 36, (0, .1, 1.5)); SPOT = [(3.1 * s1, 1.2, .9), (-3.3 * s2, 1.6, 1.1)]; fx += [('strahl', (-60, 1010), SPOT[0]), ('strahl', (600, 1010), SPOT[1]), ('schnee', t, .6, 40)]
        for (o, l), p in zip(SPT, SPOT): zeig(o, True); o.location = (-2.2 if p is SPOT[0] else 2.6, -10, 1.3); o.rotation_euler = (Vector(p) - o.location).to_track_quat('-Z', 'Y').to_euler()
    elif i == 16:
        k = wu(16, 'aber') - .01
        if u < k: BUE.o.hide_render = False; [zeig(o, True) for o in LUO]; q = ez(u, .02, .30); LUPE.location = (le(2.4, .10, q) + .10 * math.sin(t * 2), -.25 + .06 * math.cos(t * 1.7), .72); LUPE.rotation_euler = (.40, .10 * math.sin(t), -.5); cam((.25, -3.3 + .4 * u, 2.35), (.05, .22, .18), 36, (.05, 0, .2), 4.)
        else: OR = 'berg'; v = (u - k) / (1 - k); b = wu(16, 'bären'); g = ez(u, b - .05, b + .05); B.pose((-1.25, 1.1, 0), yaw=math.pi - .62, t=t, hals=(.10 + .25 * g, .25 * math.sin(v * 5) * (1 - g)), kopf=(.15 - .1 * g, .2 * math.sin(v * 5) * (1 - g), .12 * g), jaw=.08 + .45 * g, schwanz=(-.6, 0)); cam((2.0, -4.6 + .5 * v, 1.25), (.05, 0, .92), 42, (.3, -.3, 1.1)); fx += [('schnee', t, .4, 50)]
    elif i == 17:
        gr_ = wu(17, 'grinst'); g = ez(u, gr_ - .05, gr_ + .03); H.setz(form(0), (0, .10, -.28), yaw=-1.0, duck=.05, buckel=.10, neig=-.10, hand=((.34, -.40, .66), (.30, .46, .66)), griff=.5, fuss=(A_([.35, -.15, .05]), A_([.35, .15, .05])), offen=.02 + .26 * g, hp=.06 + .04 * math.sin(t * 1.5), hr=.10 * math.sin(t * 1.3), lid=le(1.75, .75, g), mood=-.05, blick=(1.2, -5, 1.2), frost=.30); cam((.95 - .2 * u, -3.7 + .5 * u, 1.22), (.0, 0, .72), 37, (.1, -.1, .9))
        for k_ in range(34): a = (t * .35 + k_ * .137) % 1; PU.append(((1.3 * math.sin(k_ * 2.4) + .15 * math.sin(t + k_), .1 + .85 * math.cos(k_ * 1.7) + (.0 if abs(math.sin(k_ * 2.4)) > .5 else .8), .40 + 1.3 * a), .35 + .9 * a, .30 * math.sin(a * 3.14)))
        fx.append(('schnee', t, .6, 15))
    else:
        k = wu(18, 'yeti'); g = ez(u, k - .10, k) * (1 - ez(u, .93, 1)); w_ = math.sin(t * 9); H.setz(form(1), (.05, 0, 0), yaw=-.72, weiss=1, hau=1, brust=.7, offen=.12 + .55 * g, hp=.02 + .05 * g, hand=((.25, -1.42 + .16 * w_ * (1 - g), 3.20), (.25, le(1.25, 1.42, g), le(1.3, 3.25, g))), griff=.15 + .6 * g, hr=.06 * math.sin(t * 3), lid=blinz(t, (.5,), .5), mood=.15, pup=.58, blick=(3, -9, 2.0)); cam((3.0 - .7 * ez(u, 0, .7), -9.2 + .5 * u, 1.25), (.02, 0, 1.66), 35, (.3, -.4, 2.)); fx.append(('schnee', t, .6, 60)); puff((0, 0, 0), (u - k + .04) * DUR[18], 0, 30, .28, 1.1, .4, 2.0)
    ort(OR, t, *(nm_ if nm_ and nm_[1] > 0 else (None, 0))); AT.neu(); [AT.setze(p, z, a, ca) for p, z, a in PU]; return fx
# ---- 2D: Schneeflocken, Atem, altes Foto
def nach(p, fx):
    im = Image.open(p).convert('RGB'); W_, H_ = im.size; q = W_ / 540; xy = lambda v: (lambda c: (c.x * W_, (1 - c.y) * H_))(wc(sc, ca, Vector(v)))
    for f in sorted(fx, key=lambda f: f[0] in ('foto', 'hell')):
        o = Image.new('RGBA', im.size, (240, 246, 255, 0)); d = ImageDraw.Draw(o)
        if f[0] == 'schnee':
            _, t, m, wi = f; tags = np.asarray(im.resize((8, 8))).mean(); al = .75 if tags > 90 else .6; fern = Image.new('RGBA', im.size, (240, 246, 255, 0)); df = ImageDraw.Draw(fern)
            for n in range(int(150 * m)):
                tief_ = .25 + .75 * ((n * .37) % 1)**1.6; x = (n * 97.3 - wi * t * tief_ + 20 * math.sin(t * 1.3 + n)) % 600 - 30; y = (n * 171.7 + t * (70 + .25 * wi) * tief_) % 1000 - 20; z = .5 + 2.3 * tief_**3; l = wi * .030 * tief_; c = (240, 246, 255, int(al * (90 + 120 * tief_))); e = d if tief_ > .72 else df; e.line([(x * q, y * q), ((x + l) * q, (y - l * .4) * q)], fill=c, width=max(1, int(z * 1.6 * q))); e.ellipse(((x - z) * q, (y - z) * q, (x + z) * q, (y + z) * q), fill=c)
            o = o.filter(ImageFilter.GaussianBlur(2.2 * q)); fern = fern.filter(ImageFilter.GaussianBlur(.5 * q)); im.paste(fern, (0, 0), fern)
        elif f[0] == 'atem':
            x0, y0 = xy(f[1])
            for n in range(9): a = (f[2] * .9 + n / 9) % 1; z = (6 + 36 * a) * q; x, y = x0 + (75 * a + 8 * math.sin(n * 3)) * q, y0 - (22 * a + 6 * math.cos(n * 2)) * q; d.ellipse((x - z, y - z, x + z, y + z), fill=(235, 242, 252, int(min(1, f[3]) * 60 * (1 - a))))
            o = o.filter(ImageFilter.GaussianBlur(9 * q))
        elif f[0] == 'schwindel': x, y = np.meshgrid(np.linspace(-1, 1, 54), np.linspace(-1, 1, 96)); a = np.clip((np.hypot(x, y * .9) - .62) * 1.5, 0, 1) * 190 * max(0, f[1]); im.paste((6, 9, 22), (0, 0), Image.fromarray(a.astype('uint8')).resize(im.size, 1)); continue
        elif f[0] == 'strahl': x, y = xy(f[2]); x0, y0 = f[1][0] * q, f[1][1] * q; n = math.hypot(x - x0, y - y0); nx, ny = -(y - y0) / n, (x - x0) / n; g = Image.new('L', im.size, 0); e = ImageDraw.Draw(g); z = 80 * q; e.polygon([(x0 - nx * 8 * q, y0 - ny * 8 * q), (x0 + nx * 8 * q, y0 + ny * 8 * q), (x + nx * z, y + ny * z), (x - nx * z, y - ny * z)], fill=40); g = g.filter(ImageFilter.GaussianBlur(16 * q)); im = ImageChops.screen(im, Image.merge('RGB', [g.point(lambda v, k=k: int(v * k)) for k in (1., .94, .78)])); continue
        elif f[0] == 'hell' and f[1] > 0: im = Image.blend(im, Image.new('RGB', im.size, 'white'), min(1, f[1]) * .92); continue
        elif f[0] == 'foto':
            g = ImageOps.autocontrast(ImageOps.grayscale(im), 1).convert('RGB'); k = .80; w2, h2 = int(W_ * k), int(H_ * .52); hq = int(W_ * h2 / w2); g = g.crop((0, int(H_ * .5 - hq / 2), W_, int(H_ * .5 - hq / 2) + hq)).resize((w2, h2)); ra = Image.new('RGBA', (w2 + int(44 * q), h2 + int(44 * q)), (250, 246, 236, 255)); ra.paste(g, (int(22 * q), int(22 * q))); ra = ra.rotate(3.5 - 2 * f[1], expand=True, resample=Image.BICUBIC); im = ImageOps.colorize(ImageOps.grayscale(im).filter(ImageFilter.GaussianBlur(16 * q)), (10, 12, 18), (70, 84, 110)); im.paste(ra, (int((W_ - ra.width) / 2), int(H_ * .42 - ra.height / 2)), ra); continue
        else: continue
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
        K = max(2, round(DUR[i] * FPS))
        for k in range(K):
            n += 1; z = f'{DIR}/{i:02d}_{k:04d}.jpg'
            if n % b == a and not os.path.exists(z): rechne(i, k / (K - 1), z); print('bild', i, k, flush=True)
    print('fertig', flush=True)
