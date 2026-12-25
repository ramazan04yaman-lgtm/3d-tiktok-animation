# Bärenhund: 16 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path.insert(0, '../hai'); from szene import *; from tal import *; from tier import *; from zubehoer import *; import json, re
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 4); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
ca = setup(w, h, spp); W = Tal().bauen(ca); H, B, D1 = Tier(W, 'hund'), Tier(W, 'baer'), Tier(W, 'hirsch'); D2 = None; KN = Knochen(W); bpy.context.scene.view_settings.exposure = .95; bpy.context.scene.cycles.transparent_max_bounces = 32
D2, D3 = Tier(W, 'hirsch', .5, .92), Tier(W, 'hirsch', .5, .88); D3.teile = [T for T in D3.teile if T['n'] != 'geweih' or bpy.data.objects.remove(T['o'])]
for T_ in (H, B, D1, D2, D3): T_.lod = .30 if mode in 'vpn' else None  # Vorschau: weniger, dafür dickere Haare
ST = Wolken(W, 44, (.46, .36, .22)); AT = Wolken(W, 14, (.70, .70, .68)); SPL = Splitter(W, 60, (.72, .62, .44))
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); wack = lambda q, k=.08, d=4: k * math.exp(-max(q, 0) * d) * (q > 0); exp = math.exp; auf = lambda a, b, t: (lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2)((t - a) / (b - a))
def key(u, K_):
    K_ = [(a, A3(b)) for a, b in K_]
    if u <= K_[0][0]: return K_[0][1]
    for (a, x), (b, y) in zip(K_, K_[1:]):
        if u <= b: return x + (y - x) * ez(a, b, u)
    return K_[-1][1]
def form_(masse=1., arme=1., schwanz=1., hals=1., kiefer=1., farbe=1.): H.fm = dict(masse=masse, arme=arme, schwanz=schwanz, hals=hals, kiefer=kiefer); H.farbe(farbe)
def staub(c, t, n=8, a=.5, g=.7, v=1.2, d=1.4, seed=0): ST.stoss((c[0], c[1], W.h(c[0], c[1])), t, ca, n=n, v=v, g=g, a=a, d=d, seed=seed)
def ansehen(p, z, lens=32, w=0., f=8, t=0.): look(ca, A3(p) + A3(w * sin(t * 57), w * .5 * sin(t * 71), w * sin(t * 66)), A3(z) + A3(w * .6 * sin(t * 49), 0, w * .6 * sin(t * 61)), lens, 0, f)
def mund(T, ziel, loc, **k):  # Maul zum Ziel: Hals heben/senken, Hüfte in x/y nachführen
    loc = A3(loc[0], loc[1], 0); ziel = A3(ziel); h = k.pop('h0', -.2); sd = k.pop('seit', 0.)
    for _ in range(9): T.pose(loc, hals=(h, sd), nur=True, **k); e = ziel - T.welt(T.MUND); loc[:2] += e[:2]; h = min(1.2, max(-1.25, h + e[2] / (.95 * T.sc)))
    T.pose(loc, hals=(h, sd), **k); return loc
def tot(T, p, yaw=1.9, seite=1, t=0.): T.pose(A3(p) + (0, 0, W.h(p[0], p[1]) + .19 * T.gross), yaw=yaw, roll=1.47 * seite, modus='schwimm', hals=(-.05, .25), kopf=(.35, .1, 0), arm=[(-.5, .5, .3), (.1, .2, .2)], bein=[(.4, -.3, .3), (-.1, -.1, .2)], schwanz=(-.3, 0), wedel=0, atem=0, jaw=.12)
def flug(T, a, p0, p1, hoch, dauer, dreh, yaw, t, auf_=None, **k):  # weggeschleudert, landet auf der Seite; auf_ = Zeit, ab der es wieder aufsteht
    u = min(1, max(0, a / dauer)); p = A3(p0) + (A3(p1) - A3(p0)) * (1 - (1 - u)**1.5); sc = T.gross * (mix(.64, 1, T.fm['masse']) if T.hund else 1.); li = .26 * sc; st = T.f.ZC * sc; z = W.h(p[0], p[1]) + mix(st, li, ez(.1, 1, u)) + 4 * hoch * u * (1 - u) + .07 * max(0, sin((a - dauer) * 9)) * exp(-3 * max(0, a - dauer)) * (a > dauer); hf = 0 if auf_ is None else ez(auf_, auf_ + .9, a)
    if hf >= 1: return T.pose((p[0], p[1], 0), yaw=yaw, t=t, **k)
    z = mix(z, W.h(p[0], p[1]) + st, hf); zp = 1 - .7 * ez(dauer, dauer + .8, a); T.pose((p[0], p[1], z), yaw=yaw, roll=dreh * ez(0, .9, u) * (1 - hf), modus='schwimm', t=t, arm=[mix(1, 0, hf) * A3(-.5 + .6 * sin(t * 13 + q) * zp, .5 + .4 * sin(t * 11 + q) * zp, .3, .25) for q in (0, 2)], bein=[mix(1, 0, hf) * A3(.4 + .6 * sin(t * 12 + q) * zp, -.3 + .4 * sin(t * 10 + q) * zp, .3, .2) for q in (1, 3)], **k)
def hieb(a, sd=1):  # Prankenhieb: ausholen (a<0), durchziehen (a=0 Treffer)
    au = ez(-.75, -.18, a); du = ez(-.16, .10, a); zu = ez(.30, .95, a); k = au * (1 - zu); return tuple(A3(mix(0, -1.75, au) + .75 * du, mix(0, -.55, au) + .35 * du, .1, mix(0, .95, au) - 1.35 * du) * (1 - zu)) if k > .01 else None
arm_ = lambda v, sd: [v, None] if sd > 0 else [None, v]
# ---------------- Szenen ----------------
def s0(t, D):  # Der Bär schlägt den Wolf von der Beute weg und schleppt sie davon
    q, n = WZ(0, 'prankenhieb') + .10, WZ(0, 'nimmt'); W.stimmung('tag'); form_(0, 0, 0, 0, 0, 0); a = t - q; zi = ez(n + .25, D + .5, t)
    if a < 0: mund(H, (.15, -.05, .33 + .04 * sin(t * 9)), (-1.2, -.1), yaw=pi, t=t, jaw=.35 + .3 * sin(t * 9), kopf=(.55 - .75 * ez(-.75, -.35, a), .12 * sin(t * 5) - .2 * ez(-.75, -.35, a), .15 * sin(t * 6)), schwanz=(-.35, 0), h0=-.7)
    else: flug(H, a, (-1.2, -.1), (-3.3, -.75), .55, .62, -1.5, pi + .35 * ez(0, .5, a), t, 1.15, hals=(.2, .2), kopf=(.1, 0, 0), jaw=.55, schwanz=(-.5, 0))
    x = mix(3.75, 2.62, ez(0, q - .1, t)); ho = ez(-.75, -.2, a) * (1 - ez(.35, 1., a)); he = hieb(a)
    tot(D1, (.95 + 1.9 * zi, .55 + .2 * zi, 0), yaw=1.15, seite=1)
    if t < n - .1 or he: B.pose((x - .25 * ez(-.2, .1, a), -.05, 0), t=t, pitch=-.42 * ho, weg=max(0, 3.75 - x), geh=1 - ez(q - .5, q - .2, t), hals=(.15 - .1 * ho, 0), kopf=(.1 + .3 * ho, .1, 0), jaw=.25 + .75 * ho, arm=arm_(he, 1), schwanz=(-.6, 0))
    else: c = D1.kopfp(.95, 0, -.05); g = ez(n - .1, n + .3, t); mund(B, mix(A3(1.0, -.05, .8), c + (0, 0, .06), g), (2.6 + 1.9 * zi, .0), t=t, weg=-1.9 * zi, geh=min(1, 3 * zi * (1 - zi) + .3 * zi), jaw=mix(.5, .28, g), kopf=(.3 * g, .1 * sin(t * 6) * g, 0), schwanz=(-.6, 0), h0=-.4)
    staub((-2.9, -.2), a - .55, 9, .35, .7); staub((1.6, 0), a, 6, .4, .5); [staub((1.4 + .5 * k, .6), t - n - .5 - .35 * k, 5, .3, .5, seed=k) for k in range(4)]
    e = ez(0, D, t); f = ez(-.05, .45, a) * (1 - ez(n - q - .15, n - q + .7, a)); ansehen((mix(-1.9, -.6, e) - .9 * f, mix(-4.5, -5.6, ez(-.3, 1.2, a)), mix(.75, 1.0, e)), (.55 - 2.0 * f + .9 * zi, 0, .60), 30, wack(a, .10, 4), 6, t)
def s1(t, D):  # Der Körper wächst
    g = WZ(1, 'wächst') + .05; h_ = WZ(1, 'halbe'); W.stimmung('morgen'); k = min(1.03, auf(g, g + 1.5, t)); form_(k, .12 * k, .1 * k, .1 * k, .15 * k, .62 * min(1, k)); H.pose((-.9, 0, 0), yaw=pi - .25, t=t, hals=(.28 + .08 * sin(t * 1.1), .15), kopf=(.12, .35 + .15 * sin(t * .9), 0), jaw=.12 + .2 * ez(g, g + .5, t) * (1 - ez(h_, h_ + .4, t)), schwanz=(-.45, 0), krumm=-.10 * sin(pi * ez(g, g + 1.5, t)), arm=[tuple(A3(-.75, -.5, .3) * sin(pi * ez(h_ - .45, h_ + .12, t))), None] if h_ - .45 < t < h_ + .12 else None)
    B.pose((6.8, 3.4, 0), yaw=.15, t=t, hals=(.15, 0), kopf=(.1, .2, 0), jaw=.05); staub((.35, -.3), t - h_ - .12, 12, .6, .7); e = ez(0, D, t); ansehen((mix(2.6, 3.0, e), mix(-3.2, -4.5, e), mix(.55, .65, e)), (mix(-.1, .05, e), 0, mix(.45, .66, e)), 33, wack(t - h_ - .12, .06), 6, t)
def s2(t, D):  # Der Bär richtet sich auf und schlägt zu
    r, q = WZ(2, 'richtet'), WZ(2, 'pranken') + .10; W.stimmung('tag'); form_(1, .12, .1, .1, .15, .62); a = t - q; ho = ez(r - .1, r + 1.0, t) * (1 - .75 * ez(-.05, .8, a)); he = hieb(a) or (0, 0, 0, 0); mi = ez(r, r + .7, t) * (1 - ez(.5, 1.0, a)); ar = A3(-.55, -.75, .3, .25) * mi
    B.pose((2.55 - .45 * ez(-.2, .2, a), 0, 0), pitch=-1.22 * ho, t=t, hals=(-.25 * ho + .1, 0), kopf=(.95 * ho + .05, .1 * sin(t * 2), 0), jaw=.3 + .8 * ez(r + .3, r + .8, t), arm=[tuple(ar * (abs(he[0]) < .05) + A3(*he)), tuple(ar)] if mi > .02 or he[0] else None, schwanz=(-.6, 0))
    if a < 0: H.pose((-2.2, 0, 0), yaw=pi, t=t, hals=(.25 + .35 * ho, 0), kopf=(-.1 - .1 * ho, .1, 0), jaw=.55, tief=.08 * ho, schwanz=(-.7, 0), wedel=.03)
    else: flug(H, a, (-2.2, 0), (-3.4, -.4), .22, .55, -1.5, pi + .2 * ez(0, .4, a), t, None, hals=(.2, .3 * exp(-2 * a)), kopf=(.1, .5 * exp(-3 * a), 0), jaw=.7, schwanz=(-.5, 0))
    staub((-2.9, .5), a - .48, 10, .38, .8); e = ez(0, D, t); ansehen((mix(-3.6, -2.6, e), mix(-4.9, -5.9, e), mix(.6, .8, e)), (mix(.1, -1.0, ez(0, .7, a)), 0, mix(.9, 1.15, ho) - .25 * ez(.1, .8, a)), 27, wack(a, .14, 3.5), 6, t)
def s3(t, D):  # Vorderbeine wie Baumstämme
    g, p = WZ(3, 'dick') - .1, WZ(3, 'pfoten'); W.stimmung('morgen'); k = min(1.03, auf(g, g + .9, t)); form_(1, .12 + .88 * k, .1, .1, .15, .62 + .13 * min(1, k)); tr_ = [p + .10, p + .75]; hb = lambda q: sin(pi * ez(q - .5, q, t)) if q - .5 < t < q else 0.
    H.pose((-1.0, 0, 0), yaw=pi - .35, t=t, hals=(.35, .1), kopf=(.45 + .1 * sin(t), .25, 0), jaw=.08, schwanz=(-.5, 0), arm=[tuple(A3(-.9, -.6, .5) * hb(tr_[0])) if hb(tr_[0]) > .02 else None, tuple(A3(-.9, -.6, .5) * hb(tr_[1])) if hb(tr_[1]) > .02 else None])
    F_ = [H.welt((1.13, sd * .205, .03), bein=(1, sd, 3)) for sd in (1, -1)]; [staub(F_[i], t - q, 8, .32, .4, seed=i) for i, q in enumerate(tr_)]; c = (F_[0] + F_[1]) / 2; e = ez(p - .7, p + .3, t); ansehen(c + mix(A3(1.7, -2.3, .75), A3(1.25, -1.35, .32), e), c + mix(A3(-.1, 0, .55), A3(-.05, 0, .16), e), 32, max(wack(t - q, .035) for q in tr_), 5, t)
def s4(t, D):  # Eigener Schlag geht ins Leere, wegrutschen, umkippen
    r, k_ = WZ(4, 'rutschst') - .05, WZ(4, 'kippst'); W.stimmung('tag'); form_(1, 1, .1, .1, .15, .75); q = max(.55, r - .10); a = t - q; b = t - k_ + .15; he = hieb(a, -1); w_ = -.55 * ez(0, .7, t - r) * (1 - ez(0, .3, b))
    if b < 0: H.pose((-2.0 + .35 * ez(-.2, .2, a) - .1 * ez(.1, .5, a), .25 * ez(0, .5, t - r), 0), yaw=pi + .30 * ez(.0, .6, a), roll=-.38 * ez(0, .55, t - r), pitch=-.30 * ez(-.6, -.1, a) * (1 - ez(.1, .5, a)), t=t, hals=(.25, .1), kopf=(.05, .2 * ez(0, .4, a), .3 * ez(0, .5, a)), jaw=.7, arm=arm_(he, -1), schwanz=(-.3, 1.0 * sin(t * 9) * ez(0, .4, a)), tief=.10 * ez(0, .5, t - r))
    else: flug(H, b, (-1.75, .25), (-2.0, -.55), .05, .5, -1.5, pi + .3, t, None, hals=(.2, .2), kopf=(.1, .2, 0), jaw=.6, schwanz=(-.3, .4 * sin(t * 9) * exp(-2 * b)))
    aus = ez(-.25, .05, a) * (1 - ez(.5, 1.1, a)); B.pose((2.35 + .45 * aus, 0, 0), t=t, pitch=-.25 * aus, hals=(.15 + .3 * aus, 0), kopf=(.05, .1, 0), jaw=.35, schwanz=(-.6, 0), weg=-.4 * aus, geh=.8 * aus); staub((-1.2, .1), t - r, 9, .5, .6); staub((-1.9, -.5), b - .42, 13, .6, .9, seed=2); e = ez(0, D, t); ansehen((mix(-1.8, -3.4, e), mix(-6.0, -5.2, e), mix(1.0, .7, e)), (mix(-.1, -.9, ez(0, D * .8, t)), 0, mix(.85, .6, e)), 27, wack(b - .42, .10), 6, t)
def s5(t, D):  # Schwanz wächst, damit aufgerichtet im Gleichgewicht
    g, q = WZ(5, 'langer') - .1, WZ(5, 'gleichgewicht') - .55; W.stimmung('tag'); k = min(1.04, auf(g, g + 1.0, t)); form_(1, 1, .1 + .9 * k, .1, .15, .75 + .1 * min(1, k)); ho = ez(q - .3, q + .6, t); H.pose((-.4, 0, 0), yaw=pi - .10, pitch=-.95 * ho, t=t, hals=(-.15 * ho + .35, 0), kopf=(.65 * ho + .05, -.5 * (1 - ho) * ez(.1, .8, t), 0), jaw=.1 + .7 * ez(q, q + .5, t), schwanz=(mix(-.25, .55, ho), .25 * sin(t * 3) * (1 - .5 * ho)), wedel=.22, arm=[tuple(A3(-.8 + .5 * sin(t * 7 + p) * ho, -.55, .3, .25) * ho) for p in (0, pi)] if ho > .02 else None)
    e = ez(q - .5, q + .5, t); ansehen(mix(A3(-4.1, -2.2, .95), A3(-.9, -5.9, .85), e), mix(A3(-.55, .05, .74), A3(-.35, 0, 1.02), e), 29, 0, 6, t); staub((-.5, 0), t - q - .1, 6, .35, .6); B.pose((7.4, 2.2, 0), yaw=.2, t=t, hals=(.2, 0), kopf=(.1, 0, 0), jaw=.1)
def nackenbiss(t, zerr, ho=0., k=None):  # Bär hat den Hund im Nacken
    N_ = H.welt((.86, -.02, H.f.ZC + .17)); B.pose((1.5, 1.6, 0), yaw=.95, pitch=-.28 - ho, t=t, hals=(.25, .25 * zerr), kopf=(.45 + .15 * ho, .35 * zerr, .5 * zerr), jaw=.42, an=N_ + A3(.02, .02, -.02), an_p=B.f.kh((.22, 0, -.085)), arm=[None, tuple(A3(-.9, -.4, .4, .1))], schwanz=(-.6, 0))
def s6(t, D):  # Nackenbiss und Schütteln
    q, z = WZ(6, 'beißt') + .15, WZ(6, 'schüttelst' if 0 else 'schüttelt'); W.stimmung('mittag'); form_(1, 1, 1, .1, .15, .85); a = t - q; zz = sin(t * 11) * ez(z - .1, z + .2, t); g = ez(-.05, .2, a); H.pose((-1.75 + .06 * zz, 0, 0), yaw=pi + .10 * zz, roll=.10 * zz, t=t, hals=(.32 - .55 * g + .06 * abs(zz), .22 * zz), kopf=(.1 + .25 * g, .25 * zz, .2 * zz), jaw=.25 + .6 * g, tief=.13 * g, schwanz=(-.6, .3 * zz), krumm=.1 * g)
    if a > -.02: nackenbiss(t, zz)
    else: v = ez(-.8, -.02, a); N_ = H.welt((.86, -.02, H.f.ZC + .17)); B.pose((1.5, 1.6, 0), yaw=.95, pitch=-.55 * sin(pi * v**.8) - .28 * v, t=t, hals=(.35 - .1 * v, 0), kopf=(.2 + .25 * v, 0, 0), jaw=.2 + .85 * v, an=N_ + A3(1.35, 1.25, .1) * (1 - v) + A3(0, 0, .35 * sin(pi * v)), an_p=B.f.kh((.22, 0, -.085)), arm=[tuple(A3(-1.2, -.5, .3, .3) * v), tuple(A3(-.9, -.4, .4, .1) * v)], schwanz=(-.6, 0))
    [staub((-.9, 0), t - z - .3 * k, 6, .35, .6, seed=k) for k in range(4)]; e = ez(0, D, t); ansehen((mix(.2, -.6, e), mix(-5.0, -3.9, e), mix(1.05, .95, e)), (mix(-.15, -.05, e), 0, mix(.85, .82, e)), 28, wack(a, .08) + .015 * abs(zz), 6, t)
def s7(t, D):  # Hals wächst, Losreißen
    g, q = WZ(7, 'breit') - .1, WZ(7, 'reißt') + .10; W.stimmung('mittag'); k = min(1.05, auf(g, g + 1.0, t)); form_(1, 1, 1, .1 + .9 * k, .15 + .3 * min(1, k), .85 + .15 * min(1, k)); a = t - q; zz = sin(t * 10) * (1 - ez(q - .2, q, t)) * .5; w_ = ez(-.18, .12, a) * (1 - ez(.25, .8, a)); st = ez(g, g + 1, t); H.pose((-1.75 + .35 * ez(-.1, .3, a), 0, 0), yaw=pi + .05 * zz - .35 * w_, t=t, hals=(mix(-.2, .15, st) + .35 * ez(-.1, .2, a), .1 * zz - .5 * w_), kopf=(.2 - .3 * w_, .1 * zz - .5 * w_, .35 * w_), jaw=.5 + .5 * ez(-.2, .1, a), tief=.12 * (1 - st), schwanz=(-.4, .5 * w_))
    if a < 0: nackenbiss(t, zz * .6, .12 * ez(q - .4, q, t))
    else: flug(B, a, (1.15, 1.35), (2.9, 1.9), .20, .55, 1.35, .95 - .5 * ez(0, .5, a), t, 1.0, hals=(.2, .1), kopf=(.1, .2, 0), jaw=.7, schwanz=(-.6, 0))
    staub((2.7, 1.7), a - .48, 14, .6, 1.); e = ez(0, D, t); c = H.welt((.95, 0, H.f.ZC)); f = ez(-.5, .3, a); ansehen(mix(A3(-.3, -3.0, 1.15), A3(-1.2, -6.2, 1.1), f), mix(A3(c[0], 0, .92), A3(.45, .3, .8), f), 28, wack(a, .12), 6, t)
def reste(t, k=1., x=.2):  # Knochenreste am Boden
    KN.setze('korb', (x + .2, .75, W.h(x, .7) - .02), (.12, 0, .3), 1.); KN.setze('lose', (x + .1, 0, W.h(x, 0)))
def s8(t, D):  # Bär frisst alles, nur Knochen bleiben
    q = WZ(8, 'lässt'); W.stimmung('tag'); form_(1, 1, 1, 1, .45, 1); a = t - q; g = ez(-.1, 1.5, a); (tot(D1, (.35, .6, 0), yaw=1.15) if a < -.1 else reste(t))
    if a < -.1: mund(B, (.35, .5, .30 + .10 * max(0, sin(t * 4.5))), (2.3, .5), yaw=-.05, t=t, jaw=.3 + .35 * sin(t * 12), kopf=(.55, .12 * sin(t * 4), .2 * sin(t * 4.5)), schwanz=(-.6, 0), h0=-.8)
    else: B.pose((2.35 + 2.6 * g, .5 + 1.0 * g, 0), yaw=-.05 - 2.4 * ez(-.1, 1.0, a), t=t, weg=3.0 * g, geh=1, hals=(mix(-.7, .2, ez(-.1, .5, a)), .4 * ez(-.1, .8, a)), kopf=(.3, .3 * ez(0, .6, a), 0), jaw=.1, schwanz=(-.6, 0))
    H.pose((-3.3 + .9 * ez(0, 1.4, a), .1, 0), yaw=pi + .05, t=t, weg=.9 * ez(0, 1.4, a), geh=ez(0, .3, a) * (1 - ez(1.1, 1.4, a)), hals=(mix(.35, -.45, ez(.3, 1.5, a)), .1), kopf=(mix(.05, .5, ez(.3, 1.5, a)), .1 * sin(t * 1.5), 0), jaw=.08, schwanz=(-.7, 0)); e = ez(0, D, t); ansehen((mix(-.4, -1.0, e), mix(-5.2, -3.7, e), mix(1.0, .85, e)), (mix(.55, .05, e), .2, mix(.62, .40, e)), 28, 0, 6, t)
def s9(t, D):  # Kiefer wächst, Knochen kracht
    g, q = WZ(9, 'kiefer') - .15, WZ(9, 'knackt') + .05; W.stimmung('morgen'); k = min(1.05, auf(g, g + .8, t)); form_(1, 1, 1, 1, .45 + .55 * k, 1); a = t - q; zu = ez(-.45, -.15, a); dr = ez(-.12, .0, a); an_ = mix(.95, .40, zu) - .24 * dr + .12 * abs(sin(a * 8)) * exp(-1.0 * max(a, 0)) * (a > .15); H.pose((-1.5, 0, 0), yaw=pi - .45, t=t, hals=(.22, .1), kopf=(.10 + .06 * sin(t * 24) * (-.15 < a < 0), .15, .1 * sin(t * 1.4)), jaw=an_ if t > g else .15 + .3 * ez(0, g, t), schwanz=(-.6, 0)); c = H.kopfp(.36, 0, -.155, kiefer=False); R = (0, .1, pi / 2 - .45)
    if t > g - .1:
        if a < 0: p = c + A3(.25, -.35, -.55) * (1 - ez(g - .1, q - .5, t)); KN.setze('l', p, R, .85); KN.setze('r', p, R, .85)
        else: f = lambda sd: c + A3(.15 * a, sd * (.9 * a + .02), .8 * a - 4.9 * a * a); [(lambda p: (KN.setze(n, (p[0], p[1], max(p[2], W.h(0, 0) + .04)), (sd * a * 5 * (p[2] > .06), .1 + sd * a * 6 * (p[2] > .06), R[2]), .85)))(f(sd)) for n, sd in (('l', -1), ('r', 1))]
    SPL.knall(c, a, 1.6, .020, 1.1); staub(c, a, 5, .25, .25) if 0 else None; h_ = H.kopfp(.45, 0, 0); e = ez(0, D, t); ansehen(h_ + mix(A3(1.9, -1.9, .10), A3(1.25, -1.35, .02), e), h_ + A3(.05, 0, -.06), 34, wack(a, .035), 6, t)
def s10(t, D):  # Hirsche galoppieren davon, der Bärenhund wird langsam
    z = WZ(10, 'jagd') - .3; W.stimmung('morgen'); form_(); sch = min(t, z) + max(0, min(t - z, 1.4)) * (1 - .36 * max(0, min(t - z, 1.4))); xh = -13 + 5.4 * sch; la = 1 - ez(z, z + 1.3, t); tr_ = t * 5.4; H.pose((xh, 0, 0), yaw=pi, t=t, weg=xh, geh=max(la, .0), gang='galopp', hals=(.15 - .3 * (1 - la), 0), kopf=(.05 + .25 * (1 - la), .0, 0), jaw=.5 + .15 * sin(t * 14) * (1 - la), schwanz=(-.05 - .5 * (1 - la), 0), tief=.03 * (1 - la), atem=1 + 5 * (1 - la))
    for T, x0, y, v in ((D1, -9.7, .75, 5.9), (D2, -8.4, -.35, 6.2), (D3, -7.2, 1.7, 6.4)): x = x0 + v * t; T.pose((x, y + .03 * x, 0), yaw=pi - .03, t=t, weg=x, geh=1, gang='galopp', hals=(.75, 0), kopf=(.15, 0, 0), schwanz=(.2, 0)); [staub((x - 1. - .9 * j, y), .25 + .16 * j, 3, .25, .4, seed=j) for j in range(3)]
    [staub((xh - .9 - .8 * j, 0), .2 + .15 * j, 3, .30 * la, .45, seed=j + 5) for j in range(4)]; e = ez(0, z, t); f = ez(z, D, t); ansehen((xh + mix(mix(-4.6, -4.0, e), 2.7, f), mix(-3.3, -3.2, f), mix(1.35, .85, f)), (xh + mix(2.9, .95, f), mix(.55, 0, f), .70), 28, .012 * la, 6, t)
def s11(t, D):  # Lauern im hohen Gras, Sprung
    q = WZ(11, 'springst'); n = WZ(11, 'nah'); W.stimmung('drama'); form_(); a = t - q + .1; fl = max(.7, n - q + .15); u = min(1, max(0, a / fl)); xz = .95; duck = ez(-.4, -.05, a); xh = -3.2; gx = mix(2.7, 1.75, ez(0, q, t)); L = [(xh + .9, 0, 1.6, .5)]
    if u <= 0: H.pose((xh, 0, 0), yaw=pi, t=t, tief=.46 + .04 * duck, hals=(-.05 + .12 * sin(t * .9) * (1 - duck), 0), kopf=(-.02, .08 * sin(t * .8), 0), jaw=.05 + .2 * duck, schwanz=(.25, .25 * sin(t * 2.6)), krumm=.06 * duck); L = [(xh + 1.0, -.2, 1.7, .5)]
    else: x = xh + (xz - xh - .55) * u; z = W.h(x, 0) + H.f.ZC - .35 * (1 - u)**3 + 1.15 * 4 * u * (1 - u) * .8 - .25 * ez(.8, 1, u); H.pose((x, .02, z), yaw=pi, pitch=mix(-.45, .38, u), modus='schwimm', t=t, hals=(.15, 0), kopf=(-.05, 0, 0), jaw=.9, schwanz=(.05, 0), arm=[A3(mix(-.6, -1.45, ez(0, .5, u)), -.25, .3, .12)] * 2, bein=[A3(mix(.3, 1.05, ez(0, .35, u)) - .7 * ez(.7, 1, u), -.1, .3, .05)] * 2)
    schr = ez(-.02, .15, a - .30); D1.pose((gx + 1.0 + .5 * schr, .15, 0), yaw=.18 + .5 * schr, t=t, pitch=-.45 * schr * (1 - ez(.8, 1, u)), hals=(mix(-.75 + .1 * sin(t * 2), .9, ez(-.15, .1, a)), .1), kopf=(mix(.55, .1, ez(-.15, .1, a)), .2 * sin(t), 0), jaw=.05 + .12 * abs(sin(t * 6)) * (a < 0), arm=[tuple(A3(-.8, .9, .4) * schr)] * 2 if schr > .02 else None, weg=.5 * t, geh=.5 * (a < -.4))
    for T, x, y in ((D2, 5.6, 2.2), (D3, 6.6, -.9)): f = max(0, a - .35); T.pose((x + 5.5 * f, y, 0), yaw=.3 if f <= 0 else pi - .2, t=t, weg=5.5 * f, geh=min(1, f * 5), gang='galopp', hals=(mix(-.7, .8, ez(-.1, .2, a)), .1), kopf=(mix(.5, .1, ez(-.1, .2, a)), 0, 0))
    e = ez(0, q, t); f = ez(-.1, fl, a); cp = mix(mix(A3(-5.6, -4.3, 1.75), A3(-4.9, -4.6, 1.6), e), A3(-2.0, -6.2, 1.45), f); W.hochgras(True, cp, L + [(0, 0, 60, .72)]); staub((xh + .2, 0), a, 8, .4, .7); ansehen(cp, mix(A3(-.35, .1, .62), A3(.35, 0, .85), f), 28, 0, 7, t)
def s12(t, D):  # Der Bär wittert die Beute und kommt
    q, z = WZ(12, 'gerochen'), WZ(12, 'wegnehmen'); W.stimmung('drama'); form_(); ho = ez(0, .7, t) * (1 - ez(q + .35, q + 1.05, t)); g = ez(q + .7, D + 1.0, t); x = 4.6 - 3.6 * g; B.pose((x, .2, 0), yaw=.03, pitch=-1.12 * ho, t=t, weg=3.6 * g, geh=ez(q + .7, q + 1., t), hals=(-.05 * ho + .1, 0), kopf=(.75 * ho + .1 - .22 * abs(sin(t * 5)) * ho, .3 * sin(t * 2.2) * ho, 0), jaw=.08 + .4 * ez(z - .3, z, t), arm=[tuple(A3(-.35, -.8, .3, .1) * ho)] * 2 if ho > .02 else None, schwanz=(-.6, 0))
    tot(D1, (-3.1, .45, 0), yaw=1.6); k = ez(q + .9, q + 1.5, t); (mund(H, (-3.2, .15, .42 + .05 * sin(t * 7)), (-5.4, .1), yaw=pi - .1, t=t, jaw=.3 + .2 * sin(t * 9), kopf=(.5, .1 * sin(t * 4), 0), schwanz=(-.5, 0), h0=-.6) if k <= 0 else None); (H.pose((-5.3, .05, 0), yaw=pi - .1, t=t, hals=(mix(-.6, .5, k), 0), kopf=(mix(.5, .0, k), 0, 0), jaw=.3 * (1 - k) + .05, schwanz=(-.5, 0)) if k > 0 else None)
    cp = A3(mix(7.7, 6.6, ez(0, D, t)), mix(-3.4, -3.0, ez(0, D, t)), 1.45); W.hochgras(True, cp, [(-3.4, .2, 3.0, .22), (2.6, .2, 2.4, .35), (5, -.6, 2., .5)]); ansehen(cp, (mix(2.6, -.6, ez(q, D, t)), .1, mix(1.25, .85, ez(q, D, t))), 27, 0, 7, t)
def s13(t, D):  # Drohen mit dem riesigen Gebiss
    g = WZ(13, 'riesiges') - .25; W.stimmung('abend'); form_(); a = ez(g, g + .45, t); v = ez(0, .9, t); H.pose((-1.9 + .7 * v, 0, 0), yaw=pi - .22, t=t, weg=.7 * v, geh=1 - ez(.7, 1., t), hals=(.30 + .05 * a, .05), kopf=(-.02 - .10 * a, .12, .06 * sin(t * 15) * a), jaw=.10 + 1.12 * a + .03 * sin(t * 26) * a, schwanz=(-.1, 0), wedel=.05, tief=.05); h_ = H.kopfp(.45, 0, 0); e = ez(0, g + .3, t); zr = ez(g + .3, D, t); [AT.setze(H.kopfp(.10 - .55 * ((t * .9 + i / 5) % 1), 0, -.12 + .1 * ((t * .9 + i / 5) % 1)), .15 + .4 * ((t * .9 + i / 5) % 1), .22 * a * (1 - (t * .9 + i / 5) % 1), ca) for i in range(5)]
    tot(D1, (-2.9, 1.7, 0), yaw=1.2); B.pose((3.9 + .3 * a, 1.0, 0), yaw=.1, t=t, hals=(.2, 0), kopf=(.1, 0, 0), jaw=.2); ansehen(h_ + mix(A3(2.7, -2.2, .05), A3(1.45, -1.05, -.05), e) + A3(.15, -.1, 0) * zr, h_ + A3(-.08, 0, -.05), 32, .012 * a, 6, t)
def s14(t, D):  # Der Bär flieht
    q, z = WZ(14, 'läuft') - .3, WZ(14, 'biss') - .5; W.stimmung('abend'); form_(); a = t - q; dr = ez(0, .55, a); f = max(0, a - .4); x = 1.9 + .3 * dr + 2.6 * f * min(1, f) + 1.5 * f; B.pose((x, .4 + .12 * x, 0), yaw=.1 + (pi - .25) * dr, t=t, weg=x, geh=min(1, .3 + f * 3) if a > 0 else 0, gang='galopp' if f > .2 else 'schritt', hals=(.2, 0), kopf=(.1, 0, 0), jaw=.35, schwanz=(-.4, 0), pitch=-.25 * sin(pi * dr)); [staub((x - .8 - .8 * j, .5), .2 + .15 * j, 3, .4 * min(1, f * 2), .6, seed=j) for j in range(5)]
    H.pose((-2.0, -.1, 0), yaw=pi - .05, t=t, hals=(.45, .1), kopf=(0, .15 * ez(z, z + 1, t), 0), jaw=mix(.95, .12, ez(q + .6, q + 1.2, t)) + .55 * sin(pi * ez(z, z + 1.0, t)), schwanz=(-.2, 0), tief=.02); e = ez(z - .4, z + .8, t); h_ = H.kopfp(.5, 0, 0); ansehen(mix(A3(-4.9, -2.7, 1.55), h_ + A3(2.0, -2.3, -.10), e), mix(A3(1.0, .25, .75), h_ + A3(-.45, 0, -.12), e), 28, 0, 7, t)
def s15(t, D):  # Titelbild
    q = WZ(15, 'bärenhund'); W.stimmung('drama'); form_(); a = ez(q - .1, q + .3, t); H.pose((1.15, 0, 0), yaw=.18, t=t, hals=(.45 + .12 * a, .0), kopf=(-.02 - .22 * a, .28 * (1 - a), 0), jaw=.08 + .85 * a * (1 - ez(q + 1.0, q + 1.4, t)), schwanz=(-.15, 0), wedel=.16); e = ez(0, D, t); ansehen((mix(-2.6, -3.1, e), mix(-6.2, -5.6, e), mix(.55, .50, e)), (.0, 0, mix(1.05, 1.10, e)), 35, wack(t - q, .04), 7, t)
SZ = [globals()[f's{i}'] for i in range(NZ)]
def bild(k, t, p, nur=False):
    for o in (H, B, D1, D2, D3, KN): o.weg()
    ST.neu(); AT.neu(); SPL.neu(); W.hochgras(False); T = ST_[k] + t; W.time(T); SZ[k](t, DUR[k]); cl = A3(ca.location); nah = np.hypot(*(W.gp - cl[:2]).T) < W.nr
    for i in np.nonzero(nah != W.gw)[0]: W.gras[i].hide_render = bool(nah[i])
    W.gw = nah
    for B_ in (ST, AT):
        for o in B_.o: o.rotation_euler = ca.rotation_euler
    bpy.context.view_layer.update(); (None if nur else shot(p))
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
