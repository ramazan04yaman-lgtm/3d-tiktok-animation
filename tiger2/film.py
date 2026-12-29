# Tiger: 15 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path.insert(0, '../hai'); from szene import *; from tier import *; from dschungel import *; from wald import Wolken, Splitter; import json, re, os; from PIL import Image, ImageFilter; from bpy_extras.object_utils import world_to_camera_view as wc
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 5); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
ca = setup(w, h, spp); W = Dschungel(); W.boden(); T, T2, K = Tier(W, 'tiger'), Tier(W, 'tiger', .7, 1.06), Tier(W, 'tiger', .45, .40); K.jung = 1.; K.gross_fell = 1.35; K.krall = T.krall = T2.krall = 0.; D1, D2 = Tier(W, 'hirsch', 1., .98), Tier(W, 'hirsch', .8, .88); D2.teile = [Q for Q in D2.teile if Q['n'] != 'geweih' or bpy.data.objects.remove(Q['o'])]; T2.farbe(1); K.farbe(1)
bpy.context.scene.view_settings.exposure = 1.12; bpy.context.scene.cycles.transparent_max_bounces = 32
for T_ in (T, T2, K, D1, D2): T_.lod = .30 if mode in 'vpn' else None
ST = Wolken(W, 40, (.40, .30, .18)); AT = Wolken(W, 20, (.75, .75, .73)); SPL = Splitter(W, 60, (.34, .17, .06)); GI = Splitter(W, 60, (.55, .62, .60), 9)
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); wack = lambda q, k=.08, d=4: k * math.exp(-max(q, 0) * d) * (q > 0); exp = math.exp; auf = lambda a, b, t: (lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2)((t - a) / (b - a))
O = lambda x, y, z=0.: A3(x, J + y, z)
def staub(c, t, n=8, a=.5, g=.7, v=1.2, d=1.4, seed=0): ST.stoss((c[0], c[1], W.h(c[0], c[1])), t, ca, n=n, v=v, g=g, a=a, d=d, seed=seed)
def ansehen(p, z, lens=32, w=0., f=8, t=0.): look(ca, A3(p) + A3(w * sin(t * 57), w * .5 * sin(t * 71), w * sin(t * 66)), A3(z) + A3(w * .6 * sin(t * 49), 0, w * .6 * sin(t * 61)), lens, 0, f)
def mund(T, ziel, loc, **k):  # Maul zum Ziel: Hals heben/senken, Hüfte in x/y nachführen
    loc = A3(loc[0], loc[1], 0); ziel = A3(ziel); h = k.pop('h0', -.2); sd = k.pop('seit', 0.)
    for _ in range(9): T.pose(loc, hals=(h, sd), nur=True, **k); e = ziel - T.welt(T.MUND); loc[:2] += e[:2]; h = min(1.2, max(-1.25, h + e[2] / (.95 * T.sc)))
    T.pose(loc, hals=(h, sd), **k); return loc
def tot(T, p, yaw=1.9, seite=1): T.pose(A3(p) + (0, 0, W.h(p[0], p[1]) + .19 * T.gross), yaw=yaw, roll=1.47 * seite, modus='schwimm', hals=(-.05, .25), kopf=(.35, .1, 0), arm=[(-.5, .5, .3), (.1, .2, .2)], bein=[(.4, -.3, .3), (-.1, -.1, .2)], schwanz=(-.3, 0), wedel=0, atem=0, jaw=.05)
def flucht(T, x0, y0, a, v=6.5, yaw=pi, r=(1., 0.), aesen=True, t=0.):  # Hirsch äst, hebt den Kopf, galoppiert davon; a = Zeit seit dem Schreck
    k = ez(-.02, .16, a); f = max(0, a - .28); s = v * f * min(1, f * 2.2 + .25); T.pose((x0 + r[0] * s, y0 + r[1] * s, 0), yaw=yaw, t=t, weg=s, geh=min(1, f * 5), gang='galopp', hals=(mix(-.80 + .05 * sin(t * 1.7) if aesen else .6, .85, k), .1 * (1 - k)), kopf=(mix(.55 if aesen else .1, .08, k), .25 * k * (1 - ez(.2, .4, a)), 0), jaw=(.10 + .10 * sin(t * 7)) * (1 - k) * aesen, schwanz=(mix(-.4, .5, k), 0), pitch=.10 * sin(pi * ez(.1, .5, a)))
lauer = lambda t, tief=.27, k=.0: dict(tief=tief, hals=(-.02 + .03 * sin(t * 1.3), 0), kopf=(-.02, .03 * sin(t * .8), 0), schwanz=(-.10, .10 * sin(t * 2.2)), krumm=-.02 + k, jaw=.0, wedel=.16)
# ---------------- Szenen ----------------
def s0(t, D):  # Hetzjagd im dichten Dschungel: der Hirsch verschwindet, der Tiger bleibt stehen
    z = WZ(0, 'nicht') - .2; W.stimmung('hell'); T.farbe(0); W.zeig(vor=True); br = min(1.5, max(0, t - z)); s = 3.9 * min(t, z) + 3.9 * (br - br * br / 3.); x = -9.2 + s; la = 1 - ez(z + .2, z + 1.5, t); y = .25 * sin(s * .5)
    T.pose(O(x, y), yaw=pi + .10 * cos(s * .5) * la, t=t, weg=s, geh=la, gang='galopp', hals=(.10 + .15 * (1 - la), 0), kopf=(.02, 0, 0), jaw=.35 + (.10 + .10 * sin(t * 15)) * (1 - la), schwanz=(-.05 - .5 * (1 - la), 0), atem=1 + 5 * (1 - la))
    sh = 4.4 * t + 1.1 * max(0, t - 1.5); D1.pose(O(-6.0 + sh, .5 + .35 * sin(sh * .45) + 1.9 * ez(1.6, 2.7, t)), yaw=pi - .15 * cos(sh * .45) - .4 * ez(1.5, 2.0, t), t=t, weg=sh, geh=1, gang='galopp', hals=(.75, 0), kopf=(.12, 0, 0), schwanz=(.3, 0)) if t < 3.1 else D1.weg()
    [staub(O(x - .9 - .8 * j, y), .22 + .15 * j, 3, .30 * la, .45, seed=j) for j in range(4)]; staub(O(x + 1., y), t - z - .15, 9, .45, .7)
    e = ez(0, z, t); f = ez(z - .1, D, t); ansehen(O(x + mix(mix(.2, .9, e), 3.3, f), mix(-5.4, -3.7, f), mix(1.0, .95, f)), O(x + mix(mix(1.4, 1.7, e), 1.5, f), 0, mix(.70, .72, f)), mix(22, 30, f), .015 * la, 6, t)
def s1(t, D):  # Anschleichen durchs hohe Gras
    W.stimmung('hell'); T.farbe(0); s = 2.1 * ez(-.6, D + .7, t); x = -3.2 + s; T.pose(O(x, -.1), yaw=pi, t=t, weg=s, geh=.85, **lauer(t)); D1.pose(O(4.3, .75), yaw=.25, t=t, hals=(-.80 + .06 * sin(t * 1.6), .1), kopf=(.55, .15 * sin(t), 0), jaw=.12 + .10 * sin(t * 7), schwanz=(-.4, .3 * sin(t * 5)))
    e = ez(0, D, t); cp = O(mix(-1.9, .5, e), mix(-3.7, -4.6, e), .85); W.hochgras(True, [(-.5, J - .3, 3.0, .50), (3.7, J + .4, 1.6, .35), (1.4, J - 2.8, 1.9, .15), (-2.1, J - 2.5, 2.1, .16)], .85, O(0, -4.5)[:2].tolist() + [2.2]); ansehen(cp, O(mix(-2.4, .55, e), 0, .52), 28, 0, 7, t)
def s2(t, D):  # Oranges Fell leuchtet, der Hirsch entdeckt den Tiger
    q = WZ(2, 'leuchtet') + .15; W.stimmung('hell'); T.farbe(0); a = t - q; T.pose(O(-1.6, .55), yaw=pi - .35, t=t, **(lauer(t, .22) | dict(hals=(.12, -.05), kopf=(-.02, -.1, 0), jaw=.02 + .25 * ez(.2, .5, a)))); flucht(D2, 2.2, J - .55, a, yaw=mix(.35, pi + .1, ez(.15, .45, a)), r=(1., -.12), t=t); staub(O(2.6, -.8), a - .35, 9, .5, .6)
    W.hochgras(True, [(.6, J - .4, 2.2, .30), (1.6, J - 2.5, 2.2, .12), (-1.3, J - 2.3, 2.0, .16)], .80, O(0, -4.5)[:2].tolist() + [2.1]); e = ez(0, q, t) - .55 * ez(q + .7, D + .2, t); ansehen(O(mix(-1.3, 1.0, e), mix(-3.5, -5.2, e), mix(.8, 1.0, e)), O(mix(-1.2, .95, e), .1, mix(.55, .66, e)), 26, wack(a, .03), 7, t)
def s3(t, D):  # Streifen wachsen; dann der Blick des Hirsches (Rot-Grün-Schwäche, siehe nach())
    g = WZ(3, 'schwarze') - .1; W.stimmung('hell'); k = min(1., ez(g, g + 1.0, t)); T.farbe(k); e = ez(0, D, t); T.pose(O(1.0, .5), yaw=pi - .15, t=t, hals=(.22 + .03 * sin(t * 1.2), .10), kopf=(.05, -.30 + .5 * ez(g, g + 1.2, t), 0), jaw=.03, schwanz=(-.35, 0), wedel=.18, tief=.05 + .12 * ez(g + 1., g + 1.8, t), krumm=-.07 * sin(pi * ez(g, g + 1., t)))
    W.hochgras(True, [(1.4, J - .8, 2.8, .30)], .85, O(1.7, -4.6)[:2].tolist() + [2.4]); D2.pose(O(6.8, 2.2), yaw=.3, t=t, hals=(.7, 0), kopf=(.1, .2, 0)); ansehen(O(mix(2.6, 1.5, e), mix(-3.2, -4.4, e), .95), O(mix(2.3, 1.75, e), .3, mix(.72, .62, e)), 29, 0, 7, t)
def pfote(sd=1): return T.welt((1.12, sd * .195, .04), bein=(1, sd, 3))
def s4(t, D):  # Die Pfote zertritt trockenes Laub, der Hirsch horcht auf
    q = WZ(4, 'schritt') + .12; q2 = WZ(4, 'verrät') - .1; W.stimmung('hell'); T.farbe(1); T.krall = 1.; T.ballen = .03; W.zeig(laub=True); hb = lambda q: sin(pi * ez(q - .55, q, t)) if q - .55 < t < q else 0.; A = [hb(q2), hb(q)]
    T.pose(O(-2.35, 0), yaw=pi, t=t, tief=.16, hals=(-.05, 0), kopf=(.05, 0, 0), schwanz=(-.2, 0), arm=[tuple(A3(-.75, -.35, .55) * a) if a > .02 else None for a in A]); F_ = [pfote(1), pfote(-1)]; T.krall = 0.; T.ballen = 1.
    for i, c in ((0, q2), (1, q)): SPL.knall(tuple(F_[i] + (0, 0, .03)), t - c, 1.5, .030, 1.7) if 0 < t - c < .9 else None; staub(F_[i], t - c, 6, .35, .35, seed=i)
    a = t - q; flucht(D1, 3.4, J + 1.7, min(a - .1, .25), yaw=.5, t=t); W.hochgras(True, [(0, J - 1., 3.6, .02), (3.2, J + 1.2, 1.3, .3)], .6, O(-2.3, -2.2)[:2].tolist() + [2.0]); e = ez(0, D, t); ansehen(O(mix(-2.35, -2.05, e), mix(-2.25, -2.0, e), .42), O(mix(-.55, -.1, e), .1, mix(.26, .42, e)), 28, wack(a, .035) + wack(t - q2, .035), 5, t)
PF = (-1.5, .1, .2, .1, .6)
def s5(t, D):  # Weiche Ballen wachsen, Krallen ziehen sich ein, lautloser Schritt
    b, k = WZ(5, 'ballen') - .35, WZ(5, 'krallen') - .05; W.stimmung('hell'); T.farbe(1); W.zeig(laub=True); T.ballen = max(.03, auf(b, b + .7, t)); T.krall = 1 - ez(k + .2, k + .75, t); st = k + 1.0; he = ez(-.6, .35, t) * (1 - ez(st, st + .55, t)); T.pose(O(-2.2, 0), yaw=pi - .25, t=t, tief=.10, hals=(.10, 0), kopf=(.25, -.1, 0), schwanz=(-.3, 0), arm=[None, tuple(A3(*PF) * he) if he > .02 else None]); c = pfote(-1); T.krall = 0.; T.ballen = 1.
    e = ez(0, st, t); f = ez(st, st + .6, t); W.hochgras(True, [(0, J - 1., 3.6, .02)], .6); ansehen(mix(O(.95, -1.15, .34), O(.75, -1.55, .30), e) + A3(0, -.35 * f, .05 * f), mix(c, O(-.75, -.2, .30), .25 + .5 * f), 40, 0, 6, t)
def s6(t, D):  # Sprung ins Leere
    q = WZ(6, 'klappt') - .15; W.stimmung('gold'); T.farbe(1); a = t - q; fl = .75; u = min(1, max(0, a / fl)); b = a - fl
    if a <= 0: T.pose(O(-3.6, 0), yaw=pi, t=t, **lauer(t, .32 + .04 * ez(-.3, 0, a), .05 * ez(-.3, 0, a)))
    elif b <= 0: x = -3.6 + 4.3 * u; T.pose(O(x, 0, W.h(x, J) + T.f.ZC - .32 * (1 - u)**3 + 2.6 * u * (1 - u) - .18 * ez(.8, 1, u)), yaw=pi, pitch=mix(-.42, .34, u), modus='schwimm', t=t, hals=(.12, 0), kopf=(-.05, 0, 0), jaw=.95, schwanz=(.05, 0), arm=[A3(mix(-.6, -1.40, ez(0, .5, u)), -.25, .3, .14)] * 2, bein=[A3(mix(.3, 1.05, ez(0, .35, u)) - .7 * ez(.7, 1, u), -.1, .3, .05)] * 2)
    else: g = ez(0, .6, b); T.pose(O(.7 + .9 * (1 - exp(-3.5 * b)), 0), yaw=pi - .35 * g, t=t, tief=mix(.26, .06, ez(.2, .9, b)), krumm=.12 * (1 - g), hals=(mix(-.2, .15, ez(.3, 1., b)), 0), kopf=(.15 * (1 - g), -.15 * g, 0), jaw=mix(.8, .3, g), schwanz=(-.1 - .4 * g, .5 * (1 - g)), atem=4)
    flucht(D1, 3.0, J + .25, a - .22, 7., yaw=mix(.15, pi - .25, ez(.02, .3, a - .22)), r=(1., .22), t=t); staub(O(-3.2, 0), a, 7, .4, .7); [staub(O(2.6 + .3 * j, -.1), b - .08 * j, 8, .5, .8, seed=j) for j in range(2)]; e = ez(0, D, t)
    W.hochgras(True, [(-1.4, J, 2.0, .45), (1.7, J, 2.6, .20), (.6, J - 2.8, 2.6, .12)], .85, O(.8, -5.8)[:2].tolist() + [2.8]); ansehen(O(mix(-.6, 2.2, ez(q - .3, q + 1.2, t)), mix(-6.4, -5.8, e), 1.05), O(mix(-.4, 2.6, ez(q - .2, q + 1.1, t)), 0, .80), 26, wack(b, .08), 6, t)
def s7(t, D):  # Fressen, dann satt und kugelrund liegen
    c = WZ(7, 'brauchst') - .35; W.stimmung('gold'); T.farbe(1); g = WZ(7, 'dreißig'); e = ez(0, c, t); W.hochgras(True, [(-.6, J - .6, 3.2, .16)], .8, (O(-.0, -4.4) if t < c else O(-2.2, -4.2))[:2].tolist() + [2.3])
    if t < c: T.bauch = .5 * ez(g, c, t); tot(D1, O(-.1, .45), yaw=1.25); mund(T, O(.05, -.10, .36 + .07 * max(0, sin(t * 4.5))), O(-2.2, -.2), yaw=pi - .12, t=t, jaw=.30 + .28 * sin(t * 11), kopf=(.5, .12 * sin(t * 4), .18 * sin(t * 4.5)), schwanz=(-.45, 0), h0=-.7, tief=.05); ansehen(O(mix(.9, .2, e), mix(-4.7, -3.9, e), .85), O(-.75, 0, .50), 29, 0, 6, t)
    else: b = t - c; T.bauch = 1.; T.pose(O(.9, .1), yaw=.12, t=t, tief=.47, hals=(.18 + .06 * sin(b * 1.2), -.1), kopf=(.15 - .25 * sin(pi * ez(.7, 1.9, b)), .25, .0), jaw=.02 + .95 * sin(pi * ez(.7, 1.9, b)), schwanz=(-.55, .5 * sin(b * 1.6)), atem=5); e = ez(0, D - c, b); ansehen(O(mix(-2.3, -2.0, e), mix(-4.3, -3.9, e), .75), O(-.25, 0, .42), 29, 0, 6, t)
    T.bauch = 0.
def s8(t, D):  # Mittagshitze: hecheln
    W.stimmung('hell'); W.light.energy = 10.; W.jetzt = 'heiss'; T.farbe(1); e = ez(0, D, t); T.pose(O(.8, 0), yaw=.30, t=t, tief=.04 + .10 * e, hals=(.02 - .16 * e, 0), kopf=(.12 + .10 * e, .15, .03 * sin(t * 2)), jaw=.55 + .10 * sin(t * 15), schwanz=(-.6, 0), wedel=.05, atem=6); h_ = T.kopfp(.45)
    [AT.setze(T.kopfp(.02 - .9 * ((t * 1.3 + i / 6) % 1), 0, -.10 + .25 * ((t * 1.3 + i / 6) % 1)), .10 + .35 * ((t * 1.3 + i / 6) % 1), .16 * (1 - (t * 1.3 + i / 6) % 1), ca) for i in range(6)]; W.hochgras(True, [(-.6, J - 1., 3.4, .10)], .7, O(-2.6, -3.4)[:2].tolist() + [2.]); ansehen(mix(O(-3.0, -4.3, .95), O(-2.9, -2.6, .72), e), mix(O(-.7, 0, .62), h_ + A3(.25, 0, -.04), e), 30, 0, 6, t)
def s9(t, D):  # Ab in den Fluss
    l = WZ(9, 'fluss') - .5; W.stimmung('hell'); T.farbe(1); W.zeig(wand=False); s = 2.2 * ez(-.6, l + .3, t); k = ez(l, l + .8, t); B = A3(3.3 - s, 3.9 + .15 * s, 0); T.pose(B, yaw=.12, t=t, weg=s, geh=1 - ez(l, l + .3, t), tief=.10 + .22 * k, hals=(.30 + .05 * sin(t * 1.1), .1 * k), kopf=(.02, .25 * sin(t * .9) * k, 0), jaw=.10 * (1 - k), schwanz=(-.05, .3 * sin(t * 1.5)), wedel=.2); p = T.welt((1.6, 0, .4)); q = T.welt((1.0, 0, .4))
    W.welle([(q[0], q[1], t - .35 * j, .030) for j in range(9)] + [(p[0], p[1], t - l - .45, .10)]); GI.knall((p[0], p[1], .05), t - l - .40, 1.7, .030, 2.6); e = ez(0, D, t); ansehen((mix(-1.0, -2.9, e), mix(-.8, .4, e), mix(1.15, .85, e)), (mix(1.1, -.35, e), 4.0, mix(.45, .28, e)), 27, 0, 7, t)
def s10(t, D):  # Der Rivale kommt
    W.stimmung('gold'); T.farbe(1); s = 1.7 * ez(-.4, 1.4, t); d = ez(.7, 1.3, t); T2.pose(O(3.9 - s, .15), yaw=-.04, t=t, weg=s, geh=1 - ez(1.0, 1.4, t), hals=(.12 - .1 * d, 0), kopf=(.02, .0, .04 * sin(t * 15) * d), jaw=.15 + .75 * d + .04 * sin(t * 25) * d, schwanz=(.0, .35 * sin(t * 4)), tief=.05)
    T.pose(O(-2.5, 0), yaw=pi, t=t, hals=(.15 - .05 * d, 0), kopf=(.02 - .06 * d, 0, .04 * sin(t * 14) * d), jaw=.10 + .70 * ez(.9, 1.4, t), schwanz=(-.05, .35 * sin(t * 4.4 + 1)), tief=.04 + .05 * d, krumm=.04 * d); W.hochgras(True, [(0, J - 1., 4.4, .15)], .75, O(0, -5.8)[:2].tolist() + [2.4]); e = ez(0, D, t); ansehen(O(mix(-.6, -.2, e), mix(-6.0, -4.9, e), mix(.85, .75, e)), O(mix(.1, -.05, e), 0, mix(.75, .72, e)), 27, 0, 7, t)
def s11(t, D):  # Kratzbaum, dann Brüllen
    k = WZ(11, 'kratzspuren') - .25; c = WZ(11, 'brüllen') - .55; W.stimmung('gold'); T.farbe(1); W.hochgras(True, [(.4, J - 1., 3.4, .14)], .75, O(-1.6, -4.4)[:2].tolist() + [2.])
    if t < c:
        z1, z2 = ez(k, k + .45, t), ez(k + .55, k + 1.0, t); W.kratz(True, (z1, z2), W.h(1.55, J) * 0 + 2.15); T.krall = 1.35; ho = ez(-.5, .35, t); m = lambda z, zv: -1.55 + .75 * z - .0 * zv; T.pose(O(-.12, .1), yaw=pi, pitch=-1.10 * ho, t=t, hals=(-.10, .12 * sin(t * 2)), kopf=(.55 * ho, .2, 0), jaw=.12 + .3 * z1, schwanz=(.1, 0), wedel=.2, arm=[(m(z1 * (1 - ez(k + .6, k + 1., t)), 0), -.45, .15, .05), (m(z2, 0), -.45, .15, .05)]); T.krall = 0.
        for a, q in ((t - k, 1), (t - k - .55, -1)): SPL.knall(O(1.20, .12 * q, 1.7), a, 1.0, .022, .6) if 0 < a < .5 else None
        e = ez(0, c, t); ansehen(O(mix(-2.6, -1.7, e), mix(-5.2, -4.4, e), mix(1.1, 1.35, e)), O(mix(.25, .55, e), 0, mix(1.05, 1.35, e)), 29, wack(t - k, .02), 7, t)
    else: b = t - c; r = ez(.15, .55, b) * (1 - ez(D - c - .5, D - c, b) * .6); T.pose(O(.9, 0), yaw=.28, t=t, hals=(.22 + .20 * r, 0), kopf=(.06 - .28 * r, .10, .02 * sin(t * 22) * r), jaw=.05 + 1.15 * r + .04 * sin(t * 28) * r, schwanz=(-.1, .3 * sin(t * 3)), atem=4); h_ = T.kopfp(.4); [AT.setze(T.kopfp(.0 - 1.1 * ((b * 1.5 + i / 5) % 1), 0, -.10 + .2 * ((b * 1.5 + i / 5) % 1)), .12 + .5 * ((b * 1.5 + i / 5) % 1), .20 * r * (1 - (b * 1.5 + i / 5) % 1), ca) for i in range(5)]; e = ez(0, D - c, b); ansehen(mix(O(-3.2, -2.9, .85), h_ + A3(-1.75, -1.75, -.05), e), h_ + A3(.12, 0, -.05), 33, .010 * r, 6, t)
def s12(t, D):  # Das Junge verliert die Mutter im hohen Gras
    q = WZ(12, 'verlieren'); W.stimmung('gold'); T.farbe(1); s = 1.5 * t; T.pose(O(3.2 + s, 1.0 + .25 * s), yaw=pi - .16, t=t, weg=s, geh=1, hals=(.12, 0), kopf=(.05, 0, 0), schwanz=(-.05, 0), wedel=.15); a = ez(q, q + .5, t); u = min(.9, .55 * t); K.pose(O(-.9 + u, -.6), yaw=pi - .25 + .35 * sin(1.9 * max(0, t - q)) * a, t=t, weg=u, geh=1 - ez(1.2, 1.6, t), hals=(.35 + .20 * a, .35 * sin(2.3 * max(0, t - q)) * a), kopf=(-.05, .55 * sin(2.3 * max(0, t - q)) * a, 0), jaw=.05 + .6 * max(0, sin(t * 4.2)) * a, schwanz=(.35, 0), wedel=.25)
    W.hochgras(True, [(-.5, J - 1.4, 1.5, .20), (-.2, J - 2.6, 1.5, .06)], 1.0, O(-1.1, -3.5)[:2].tolist() + [1.7]); e = ez(0, D, t); ansehen(O(mix(-1.9, -.5, e), mix(-3.6, -3.1, e), mix(.75, .55, e)), O(mix(.35, .35, e), -.3, mix(.55, .36, e)), 29, 0, 6, t)
def s13(t, D):  # Weiße Ohrflecken wachsen, das Junge folgt ihnen
    g = WZ(13, 'weiße') - .2; c = WZ(13, 'wahrscheinlich') - .15; W.stimmung('gold'); T.flecken(True); T.farbe(ez(g, g + .6, t)); s = 1.0 * t; T.pose(O(-.6 + s, .15), yaw=pi, t=t, weg=s, geh=.9, hals=(.22, 0), kopf=(.10, .06 * sin(t * 1.3), 0), schwanz=(-.05 if t < c else .10, 0), wedel=.2)
    if t < c: h_ = T.kopfp(.75, 0, .30); e = ez(0, c, t); W.hochgras(True, [(1.6, J, 3.2, .35)], .8); ansehen(h_ + mix(A3(-1.7, -.95, .55), A3(-1.15, -.42, .42), e), h_ + A3(.05, 0, -.03), 38, 0, 6, t)
    else: b = t - c; W.hochgras(True, [(1.8, J - .3, 4., .42), (1.5, J - 2.8, 3., .08)], .85, O(1.2, -5.)[:2].tolist() + [2.4]); q = 1.35 * b; K.pose(O(-1.15 + c + q * .8, -.55), yaw=pi - .05, t=t, weg=q, geh=1, hals=(.50, 0), kopf=(-.12, 0, 0), jaw=.15, schwanz=(.6, 0), wedel=.3); e = ez(0, D - c, b); ansehen(O(s - 2.2, mix(-4.4, -3.8, e), 1.0), O(s + .35, 0, .62), 28, 0, 6, t)
def s14(t, D):  # Titelbild: Tiger mit Jungem
    q = WZ(14, 'tiger'); W.stimmung('gold'); T.farbe(1); T.flecken(False); a = ez(q - .1, q + .25, t) * (1 - ez(q + .9, q + 1.3, t)); T.pose(O(1.25, .1), yaw=.30, t=t, hals=(.32 + .12 * a, 0), kopf=(.02 - .20 * a, .22 * (1 - a), 0), jaw=.03 + 1.05 * a, schwanz=(-.1, 0), wedel=.18); K.pose(O(.35, -1.05), yaw=.45, t=t, hals=(.50 + .1 * a, .1), kopf=(-.05 - .15 * a, .2, 0), jaw=.05 + .9 * ez(q + .15, q + .35, t) * (1 - ez(q + .8, q + 1.1, t)), schwanz=(.4, 0), wedel=.3)
    W.hochgras(True, [(-.4, J - .8, 3.2, .16), (-2.1, J - 2.7, 2.0, .06)], .8, O(-2.6, -4.6)[:2].tolist() + [2.2]); e = ez(0, D, t); ansehen(O(mix(-2.5, -2.6, e), mix(-4.4, -3.7, e), mix(.62, .52, e)), O(-.15, -.1, mix(.72, .76, e)), 32, wack(t - q, .03), 7, t)
SZ = [globals()[f's{i}'] for i in range(NZ)]
def nach(k, t, p):  # Bildwirkung nach dem Rendern: Hirschblick, Hitzeflimmern, Schallwellen
    if k == 3:
        g = WZ(3, 'hirsche') - .15; u = ez(g, g + .5, t)
        if u <= 0: return
        A = np.asarray(Image.open(p).convert('RGB'), float) / 255; L = A**2.2; r, g_, b = L[..., 0], L[..., 1], L[..., 2]; m = .36 * r + .64 * g_; D_ = np.stack([m * .95, m * 1.06, .10 * m + .55 * b], -1)**(1 / 2.2); x = np.linspace(0, 1, A.shape[1])[None, :, None] + .12 * np.linspace(-1, 1, A.shape[0])[:, None, None]; w_ = np.clip((u * 1.4 - .2 - x) / .02, 0, 1); q = A * (1 - w_) + D_ * w_; q = q + .8 * np.exp(-((u * 1.4 - .2 - x) / .008)**2) * (u < 1)
    elif k == 8: im = Image.open(p).convert('RGB'); A = np.asarray(im, float) / 255; H, B, _ = A.shape; y = np.arange(H); f = np.clip(1.25 - 1.6 * np.abs(y / H - .42), 0, 1); dx = (B / 360 * 1.5 * f * (np.sin(y / H * 95 - t * 9) + .6 * np.sin(y / H * 171 + t * 13))); i = np.clip(np.arange(B)[None] + np.round(dx)[:, None], 0, B - 1).astype(int); q = A[y[:, None], i]; q = q * np.array((1.05, 1.0, .90)) + .02
    elif k == 11 and t > WZ(11, 'brüllen') - .3:
        A = np.asarray(Image.open(p).convert('RGB'), float) / 255; H, B, _ = A.shape; c = wc(bpy.context.scene, ca, Vector(T.kopfp(.05, 0, -.1))); cx, cy = c.x * B, (1 - c.y) * H; Y, X = np.mgrid[:H, :B]; R = np.hypot(X - cx, Y - cy) / B + 1e-6; b = t - WZ(11, 'brüllen') + .3; a = sum(np.exp(-((R - .75 * ((b - .28 * j))) / .035)**2) * exp(-.9 * (b - .28 * j)) for j in range(12) if 0 < b - .28 * j < 2.2 and .28 * j < DUR[11] - WZ(11, 'brüllen') - .2); d = a * .022 * B if not np.isscalar(a) else 0 * R; xi = np.clip(np.round(X - d * (X - cx) / (R * B)), 0, B - 1).astype(int); yi = np.clip(np.round(Y - d * (Y - cy) / (R * B)), 0, H - 1).astype(int); q = A[yi, xi] + .07 * (d / (.022 * B))[..., None]
    else: return
    Image.fromarray((np.clip(q, 0, 1) * 255).astype('u1')).save(p, quality=95)
def bild(k, t, p, nur=False):
    for o in (T, T2, K, D1, D2): o.weg()
    T.flecken(False) if k != 13 else None; ST.neu(); AT.neu(); SPL.neu(); GI.neu(); W.hochgras(False) if k in (0, 9) else None; W.kratz(False); W.zeig(wand=k != 9, vor=k == 0, laub=k in (4, 5)); (setattr(W, 'jetzt', None) if getattr(W, 'jetzt', '') == 'heiss' else None); W.welle() if k == 9 else None; W.time(ST_[k] + t); SZ[k](t, DUR[k])
    for B_ in (ST, AT):
        for o in B_.o: o.rotation_euler = ca.rotation_euler
    bpy.context.view_layer.update()
    if not nur: shot(p); nach(k, t, p)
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
