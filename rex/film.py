# Teil 2 neu: 14 Szenen, auf die Wörter der Stimme getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path.insert(0, '../hai'); from szene import *; from wald import *; from rig import *; import json, re
TL = json.load(open('build/timeline.json')); SA = TL['sentences']; ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, 14)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(14)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 4); nw = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
nm_ = nw; ca = setup(w, h, spp); bpy.context.scene.view_settings.exposure = .8
W = Wald(); W.boden(farne=1500, frei=lambda x, y: math.hypot(x, y) < 11.5); W.strahlen(ca); R = Dino(W, 'rex'); T = Dino(W, 'tri'); SB = Wolken(W, 26, (.36, .27, .17)); DU = Wolken(W, 60, (.10, .75, .38), True, 3.4); SP = Splitter(W)
def knochen():  # Oberschenkelknochen
    v, f = [], []; N_, M_ = 40, 16
    for i in range(N_ + 1):
        u = i / N_; r = .085 + .10 * (math.exp(-(u / .09)**2) + math.exp(-((1 - u) / .09)**2)); r *= min(1, (u + .004) * 30, (1.004 - u) * 30)
        for a in np.linspace(0, 6.2832, M_, endpoint=False): v.append((r * (1 + .35 * abs(math.cos(a)) * (abs(u - .5) > .38)) * math.cos(a), (u - .5) * 1.7, r * math.sin(a)))
    f = [(i * M_ + j, i * M_ + (j + 1) % M_, i * M_ + M_ + (j + 1) % M_, i * M_ + M_ + j) for i in range(N_) for j in range(M_)]; m = plain('knochen', W, (.50, .40, .26), .7); out = []
    for sd in (-1, 1): q = np.array(v); b = q[:, 1] * sd < 0; q[b, 1] = 0; o = netz('knochen', q.tolist(), f, m); o.hide_render = True; out.append(o)
    return out
KN = knochen(); sin, cos, pi, exp = math.sin, math.cos, math.pi, math.exp
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); mix = lambda a, b, t: a + (b - a) * t; wack = lambda q, k=.08, d=4: k * exp(-max(q, 0) * d) * (q > 0)
KIND = dict(sg=.55, ag=1.7); JUNG = .30
def tritt(D_, col=SB, z=1.):  # Staub unter den Füßen
    for i, (p, u, sd) in enumerate(D_.fuesse):
        if u < .30: c = (D_.M @ np.array([*p, 1.]))[:3]; col.stoss((c[0], c[1], c[2] - .1), u * 1.6 + .02, ca, 2, .7 * z, .8 * z, .38, i, .5)
def s0(t, D):  # Triceratops jagt den kleinen Räuber und schleudert ihn hoch
    W.stimmung('tag'); ti = WZ(0, 'spießt') + .55; v = 3.4; x = 4.2 - v * min(t, ti) - 1.0 * (1 - exp(-2 * max(0, t - ti))); q = t - ti
    k = ez(ti - .9, ti - .1, t); hoch = ez(0, .35, q); T.pose((x, 0, 0), weg=9 - x, lauf=1, geh=1 - ez(0, .9, q), hals=(.30 * k - .62 * hoch + .25 * ez(.6, 1.8, q), .10 * sin(t * 3)), kopf=(.42 * k - .55 * hoch + .2 * ez(.6, 1.8, q), 0), t=t, schwanz=.1 * sin(t * 4)); tritt(T)
    R.sc = JUNG; rx_ = x - mix(4.9, 4.65, ez(0, ti, t)) if q < 0 else None
    if q < 0: R.pose((rx_, .15 * sin(t * 4), 0), weg=-rx_, lauf=1, jaw=.35 + .2 * sin(t * 8), hals=(-.1, .5 * sin(t * 2.5)), t=t, **KIND)
    else:
        z = 1.0 + 6.4 * q - 4.0 * q * q; a = (x - 4.2) if q < 0 else (4.2 - v * ti - 4.7); R.luft = z > -.05; zz = max(z, 0.) if q > .3 else z
        if R.luft: R.pose((a - 2.2 * q, -.9 * q, zz), pitch=-4.6 * q, roll=1.2 * q, jaw=1, t=t * 1.6, geh=.6, weg=t * 3, **KIND)
        else: R.luft = False; ql = q - 1.75; R.pose((a - 3.85, -1.58, 0), pitch=.15, roll=1.35, tief=2.7, jaw=.5 + .1 * sin(t * 3), geh=0, t=t * .3, **KIND); SB.stoss((a - 3.8, -1.6, .1), ql, ca, 9, 1.6, 1.1, .6, 5)
    s = wack(q, .10); c = ez(0, ti, t); b = ez(ti, ti + 1.4, t); look(ca, (x - 9.6 - .6 * b + s * sin(t * 70), -4.3 - 1.2 * b, 1.15 + .3 * b + s * sin(t * 55)), (x - 3.9 - 1.1 * b, -.3, 1.45 + 1.3 * ez(0, .5, q) - 1.2 * ez(1.0, 1.9, q)), mix(27, 25, b), .03, 6)
def s1(t, D):  # 20 Jahre wachsen
    W.stimmung('tag'); a, e = WZ(1, 'wächst'), WZ(1, 'schwerer') + .5; g = ez(a, e, t); st = .04 * abs(sin(t * 7)) * (0 < g < 1); R.sc = mix(JUNG, 1, g) * (1 + st * .3); ro = ez(e - .1, e + .45, t); R.pose((1.0 + 2.6 * g, 0, 0), geh=.0, jaw=.2 + 1.0 * ro - .15 * abs(sin(t * 20)) * ro, hals=(-.10 - .22 * ro, .12 * sin(t * 1.6)), kopf=(-.05 - .10 * ro, .1 * sin(t * 1.3)), t=t * 2, schwanz=.15 * sin(t * 2), tief=.15 * sin(t * 7)**2 * (0 < g < 1), **KIND); T.pose((10.5, 1.2, 0), yaw=.10, geh=0, hals=(.05 - .12 * g, -.1), kopf=(.1 - .2 * g, 0), t=t)
    for i in range(4): u = a + (e - a) * (i + .5) / 4; SB.stoss((1.0 + 2.6 * ez(a, e, u), 0, 0), t - u, ca, 6, 2.2 + i * .6, .9 + .3 * i, .45, i)
    s = wack(t - e, .06, 2); look(ca, (mix(-5.0, -9.4, g) + s * sin(t * 60), mix(-4.6, -9.2, g), mix(.95, 1.4, g) + s * sin(t * 47)), (mix(1.2, 1.4, g), .4, mix(1.35, 3.0, g)), 25, -.03, 6)
def s2(t, D):  # Schild gegen Räuber
    W.stimmung('mittag'); k = sin(t * 1.15); L = ez(1.0, 1.7, t) - ez(1.9, 2.6, t) + ez(3.4, 4.1, t) - ez(4.4, 5.2, t); R.pose((-7.6 + 1.0 * L, .5 + 1.3 * k, 0), yaw=pi + .12 * k, geh=.55, weg=t * 1.5, jaw=.25 + .95 * L, hals=(.42 * L + .16, -.22 * k), kopf=(.10, 0), t=t, schwanz=.2 * k, **KIND)
    T.pose((4.4 - .5 * L, .2 + .2 * k, 0), yaw=.16 * k, geh=.5, weg=t * 1.2, hals=(.10 + .12 * L, .22 * k), kopf=(.22 + .25 * L, .15 * k), krolle=.12 * sin(t * 2.2), t=t); tritt(T, z=.8); look(ca, (-4.2 + .35 * t, -14.6 + .1 * t, 2.2), (-.7 + .05 * t, 0, 2.55), 23.5, .03, 7)
def s3(t, D):  # Bananen-Zähne, dann knackt der Knochen
    W.stimmung('tag'); T.weg(); ti = WZ(3, 'zertrümmern') + .25; q = t - ti; kn = ez(ti - 1.9, ti - 1.2, t); jw = mix(1.05, .62, kn) - .50 * ez(-.10, .06, q) + .06 * sin(t * 2.4) * (1 - kn); R.pose((5.2, 0, 0), geh=0, jaw=jw, hals=(-.02, .05 * sin(t)), kopf=(-.03 + .06 * ez(-.1, .1, q), 0), t=t, **KIND)
    if kn > 0:
        c = R.punkt(F_.kh((.34, 0, F_.H0 - .32))) + np.array((-1.6 * (1 - kn), 0, -.5 * (1 - kn)))
        for o, sd in zip(KN, (1, -1)): f = max(q, 0); o.hide_render = False; o.location = c + np.array((-.25 * f, -sd * -1.6 * f * -1 if False else (-1 if sd > 0 else 1) * -1.2 * f * sd * sd, .9 * f - 4.9 * f * f)) + np.array((0, 0, 0)); o.location[2] = max(o.location[2], .12); o.rotation_euler = ((1 if o is KN[1] else -1) * 2.6 * f, 0, .12)
        SP.knall(c, q, 3.4, .05, 2.)
    a = ez(0, ti - 1.6, t); b = ez(ti - 2.0, ti - .6, t); s = wack(q, .05); p = np.array((mix(-1.0, .75, a), mix(-1.55, -1.75, a), mix(4.55, 4.4, a))) * (1 - b) + np.array((-2.7, -2.9, 4.5)) * b; look(ca, p + np.array((s * sin(t * 70), 0, s * sin(t * 53))), (mix(.0, .55, a) * (1 - b) - .1 * b, -.25 * (1 - b), mix(4.38, 4.35, a) * (1 - b) + 4.45 * b), 28, .03, 5)
def s4(t, D):  # Kopf zu schwer
    W.stimmung('tag'); T.weg(); ti = WZ(4, 'umkippst') + .25; q = t - ti; k = ez(.2, 1.6, t); f = ez(ti - .65, ti, t)**1.6; w_ = .07 * sin(t * 5) * k * (1 - f); R.pose((3.2 - .5 * f, 0, 0), geh=0, pitch=.10 * k + w_ + .50 * f - .03 * exp(-max(q, 0) * 5) * sin(max(q, 0) * 20), tief=.1 * k + .55 * f, hals=(.12 * k + .16 * f, .04 * sin(t * 3)), kopf=(.10 * k - .16 * f, 0), jaw=.25 + .35 * f * (q < .1) - .2 * (q > .1), t=t, kg=1 + .38 * k, sg=.55, ag=1.7 + .1 * sin(t * 14) * k, arm=-.5 * k + .5 * sin(t * 13) * (.2 < f < .98))
    n = R.punkt(F_.kh((.1, 0, F_.H0))); SB.stoss((n[0], n[1], 0), q, ca, 14, 3.0, 1.5, .6, 3, 2.); SP.knall((n[0], n[1], .1), q, 3, .035, 2., .5); s = wack(q, .14); look(ca, (-7.4 + .2 * t + s * sin(t * 65), -10.4, 2.0 + s * sin(t * 51)), (.3, 0, mix(3.0, 2.0, f)), 25, .02, 7)
def s5(t, D):  # Schwanz wächst, Arme schrumpfen
    W.stimmung('mittag'); T.weg(); a = WZ(5, 'riesiger'); u = ez(0, a + .2, t); g = ez(a, a + 1.5, t); ar = WZ(5, 'schrumpfen'); z = ez(ar, ar + 1.0, t); R.pose((1.5, 0, 0), geh=0, pitch=.48 * (1 - u) - .04 * sin(g * pi), tief=.5 * (1 - u), hals=(.22 * (1 - u) - .05, .10 * sin(t)), kopf=(.05 + .35 * z * ez(ar + .8, ar + 1.6, t), -.15 * z), jaw=.15 + .1 * sin(t * 2), t=t, kg=1 + .38 * (1 - g), sg=mix(.55, 1.0, g) + .10 * sin(g * pi), ag=mix(1.7, .92, z) + .12 * sin(t * 16) * (0 < z < 1), arm=.35 * sin(t * 6) * ez(ar, ar + .3, t), schwanz=.35 * sin(t * 2.2) * g)
    b = ez(ar - .5, ar + .4, t); p0 = np.array((3.4 + .45 * t, -16.0, 3.2)); p1 = np.array((-6.3, -5.0, 2.8)); look(ca, p0 * (1 - b) + p1 * b + np.array((0, -2.0 * sin(b * pi), 0)), np.array((1.3 + .35 * t, 0, 2.7)) * (1 - b) + np.array((-1.7, -.2, 3.3)) * b, 25, .02, 6)
def s6(t, D):  # Nacht: Versteck im Farn
    W.stimmung('nacht'); [setattr(o, 'hide_render', False) for o in W.busch]; T.pose((4.2, -5.6, 0), yaw=.10, geh=0, tief=.30, hals=(.20 + .03 * sin(t), .10 * sin(t * .9)), kopf=(.05, .12 * sin(t * .9)), t=t); x = 6.5 - .9 * t; R.pose((x, 5.5, 0), yaw=.10, weg=12 - x, geh=.8, hals=(.02, .50 * sin(t * 1.4)), kopf=(.05, .45 * sin(t * 1.4 - .4)), jaw=.12, t=t, schwanz=-.2 * sin(t * 1.4)); look(ca, (-6.6 + .25 * t, -13.4 + .1 * t, 2.0), (1.7 - .1 * t, -2.0, 2.65), 24, -.02, 9)
def s7(t, D):  # Supernase: leuchtende Duftspur
    W.stimmung('nacht'); T.pose((-.2 - .25 * t, 11.5, 0), yaw=.12, weg=t * .25, geh=.4, hals=(.35 + .05 * sin(t * 2), 0), kopf=(.2, 0), t=t); x = 5.8 - .55 * t; sn = .07 * abs(sin(t * 5)); R.pose((x, 0, 0), weg=8 - x, geh=.7, hals=(.20, -.22 + .06 * sin(t * .9)), kopf=(-.16 + sn, -.25 + .06 * sin(t * 1.4)), jaw=.05, t=t, tief=.1); n = R.punkt(F_.kh((.02, 0, F_.H0 + .26))); r = np.random.default_rng(5).random((60, 4)); e = np.array((-2.2 - .25 * t, 11.0, 1.9)); m = np.array((-4.6, 5.0, 2.0)); a0 = ez(-.3, .8, t)
    for i in range(60):
        u = (i / 60 + t * .10) % 1; p = e * (1 - u)**2 + 2 * m * u * (1 - u) + n * u * u; f = (1 - u)**.7; p = p + np.array((0, .45 * sin(u * 11 - t * 1.5 + (i % 2) * 2.4), .40 * sin(u * 9 - t * 1.2 + (i % 2) * 3.1) + .1 * r[i, 2])) * f; DU.setze(p, mix(.85, .22, u) * (.8 + .4 * r[i, 3]), .32 * a0 * min(1, u * 8) * min(1, (1 - u) * 10), ca)
    look(ca, (x - 11.0 + .1 * t, -7.6, 2.2), (x - 6.2, .6, 2.9), 25, .02, 7)
def s8(t, D):  # Horn ins Bein
    W.stimmung('drama'); ti = WZ(8, 'horn') + .15; q = t - ti; a0 = WZ(8, 'stürmt') - .25; v = 6.2; tx = 1.25 + v * max(0, ti - max(t, a0)); st = ez(0, .15, q) * (1 - ez(.7, 1.5, q)); T.pose((tx - .25 * ez(0, .3, q), -.55, 0), weg=20 - tx, lauf=1, geh=ez(a0 - .1, a0 + .3, t) * (1 - ez(-.05, .3, q)), hals=(mix(.0, .32, ez(a0, ti - .3, t)) - .35 * ez(0, .25, q), 0), kopf=(mix(.0, .42, ez(a0, ti - .3, t)) - .35 * ez(0, .25, q), -.2 * ez(.1, .6, q)), t=t); (tritt(T) if a0 < t < ti else None)
    rx_ = -1.9 - .55 * min(t, ti) * 1.0 + .55 * ti; R.pose((rx_ - .5 * ez(0, .5, q), .15 * ez(0, .4, q), 0), weg=-rx_ + 3.05, geh=.8 * (1 - ez(-.1, .2, q)), roll=.20 * st, pitch=-.10 * st, hals=(.05 - .30 * ez(0, .3, q), .35 * ez(ti - .9, ti - .3, t) + .25 * ez(0, .4, q)), kopf=(-.10 * st, .3 * ez(0, .4, q)), jaw=.12 + 1.05 * ez(0, .15, q) * (1 - .4 * ez(.9, 1.6, q)), t=t, fuss={(0, 'R'): (-.35 * ez(0, .3, q), .55 * ez(0, .3, q), .5 * ez(0, .3, q))}, schwanz=.4 * ez(0, .5, q)); (tritt(R, z=1.5) if t < ti else None); SB.stoss((-1.9, -.6, .2), q, ca, 9, 2.4, 1.1, .5, 2)
    s = wack(q, .15); b = ez(ti - 1.2, ti, t); look(ca, (mix(-9.6, -8.4, b) + s * sin(t * 66), mix(-9.4, -10.0, b), 1.5 + s * sin(t * 52)), (mix(-1.2, -2.3, b), 0, 2.5), 24, -.03, 7)
def s9(t, D):  # Polster unter den Füßen, Anschleichen
    W.stimmung('tag'); c = WZ(9, 'schleichst') - .35; T.weg()
    if t < c:
        R.fs = mix(.72, 1.12, ez(WZ(9, 'dicke') - .1, WZ(9, 'dicke') + .7, t)); u = ez(.5, 2.0, t); h_ = (1 - u); R.pose((3.6, 0, 0), geh=0, tief=.25, hals=(.25, 0), fuss={(0, 'R'): (-.55 - .25 * h_, .60 * h_, .7 * h_), (0, 'L'): (.7, 0, .15)}, t=t); f = (R.M @ np.array([*R.fuesse[1][0], 1.]))[:3]; SB.stoss((f[0] - .2, f[1], 0), t - 2.0, ca, 4, .5, .5, .25, 1); look(ca, (f[0] - 2.9 + .1 * t, f[1] - 2.7, .62), (f[0] - .15, f[1], .48), 30, .02, 4)
    else:
        q = t - c; T.pose((-10.5, 3.2, 0), yaw=-.15, geh=0, hals=(.45, .1 * sin(t)), kopf=(.15, 0), t=t); x = 5.2 - .95 * q; R.pose((x, 0, 0), weg=6 - x, geh=.85, tief=.75, pitch=.06, hals=(.34, .05 * sin(q * 2)), kopf=(-.22, 0), jaw=.10, t=t, schwanz=.15 * sin(q * 2)); look(ca, (x - 9.2, -5.4, 1.5), (x - 3.2, .4, 2.35), 25, .03, 6)
def s10(t, D):  # Hinter dem ahnungslosen Triceratops
    W.stimmung('tag'); u = WZ(10, 'umdreht'); k = ez(u - .5, u + .5, t); fr = .05 * sin(t * 5); T.pose((0, 0, 0), geh=0, hals=(.50 * (1 - k) + fr * (1 - k), -.38 * k), kopf=(.30 * (1 - k), -.55 * k), krolle=.1 * k, t=t); x = 9.6 - .62 * min(t, u) ; R.pose((x - 1.2, 8.6 - 1.6 * ez(0, u, t), 0), yaw=.42, weg=12 - x, geh=.8 * (1 - ez(u - .3, u, t)), tief=.45, hals=(.22, 0), kopf=(-.12, 0), jaw=.10 + .35 * ez(1, 3, t), t=t); look(ca, (-8.6 + .30 * t, -3.0 - .1 * t, 1.5 + .04 * t), (-.6, 1.3, 2.25), 26, -.02, 5)
def s11(t, D):  # Der Biss
    W.stimmung('drama'); a, b = WZ(11, 'zu') + .10, WZ(11, 'bricht') + .05; q, p = t - a, t - b; k = ez(a - .75, a, t); zer = sin(t * 11) * ez(0, .4, q) * (p < 0); T.pose((1.5, 0, 0), geh=.0, hals=(-.06 + .05 * zer - .12 * ez(0, .4, p), .05 * zer - .5 * ez(.1, .7, p)), kopf=(.05 + .04 * zer + .2 * ez(0, .4, p), .06 * zer), krolle=.16 * ez(0, .3, q) * (p < 0) + .05 * zer, tief=.22 * ez(0, .3, q) * (p < 0), t=t, bruch=p > 0)
    hw = T.punkt(T.hp); ziel = hw + np.array((-.05, .10, .10)); zu = np.array((ziel[0] + .9, ziel[1] + 3.2, 4.6)); z = zu * (1 - k) + ziel * k; auf = ez(.12, .9, p); z = z + np.array((-.5 * auf, 1.1 * auf, 2.7 * auf)); jw = .35 + .85 * ez(a - .9, a - .3, t) - .92 * ez(a - .07, a + .05, t) + (.0 if p < 1.4 else 0)
    beiss(R, z, .5, loc=(z[0], z[1] + 5.4, 0), yaw=pi / 2 - .10, geh=.0, jaw=jw, tief=.55 * k * (1 - auf), pitch=.12 * k * (1 - auf), t=t, krolle=.28 * ez(-.12, .12, p) * (1 - auf), schwanz=.2 * sin(t * 2), ko=.20 - .25 * auf)
    if p > 0:  # Hornspitze bleibt im Maul
        T.spitze.hide_render = False; m = R.M @ R.bk['kopf']; o = Matrix((m @ tr(F_.kh((.40, .02, F_.H0 - .16)))).tolist()) @ Vector((-.8, -.16, .5)).rotation_difference(Vector((-.45, .9, -.05))).to_matrix().to_4x4(); T.spitze.matrix_world = o
    SP.knall(hw, p, 4.2, .055, 2.6); s = wack(p, .16, 3) + .02 * abs(zer); c = ez(a, b, t); look(ca, (mix(-7.6, -5.6, c) - .8 * auf + s * sin(t * 68), mix(-6.4, -5.0, c) - 1.6 * auf, mix(1.5, 2.0, c) + s * sin(t * 53)), (mix(-1.2, -1.5, c) - 1.1 * auf, .3 + .9 * auf, mix(2.9, 2.6, c) + .9 * auf), 27, .04, 6)
yaw_ = lambda m: math.atan2(m[1][0], m[0][0])
def s12(t, D):  # Triceratops flieht
    W.stimmung('drama'); v = 4.3; x = 9.0 - v * t * .62; T.pose((x, -.5 + .3 * sin(t * 2), 0), weg=20 - x + 1.6 * t, lauf=1, hals=(-.08, .16 * sin(t * 3)), kopf=(.02, .1 * sin(t * 3)), roll=.03 * sin(t * 6), t=t, schwanz=.3 * sin(t * 5), bruch=True); tritt(T, z=1.3); rx_ = x + 8.0 - .30 * t; R.pose((rx_, 3.9, 0), yaw=.10, weg=30 - rx_ + 1.4 * t, lauf=.8, jaw=.35 + .85 * ez(1.6, 2.6, t) - .12 * abs(sin(t * 19)), hals=(.14, .08 * sin(t * 3)), kopf=(-.08, 0), t=t, schwanz=.2 * sin(t * 3)); tritt(R, z=1.6); s = .025; look(ca, (x - 9.3 + s * sin(t * 40), -3.3, 1.9 + s * sin(t * 31)), (x - 1.0, .75, 2.6), 26, .03, 7)
def s13(t, D):  # Auftritt
    W.stimmung('drama'); T.weg(); a = ez(0, D, t); ro = ez(WZ(13, 'trex') - .25, WZ(13, 'trex') + .25, t); x = 5.2 - 1.0 * min(t, 1.4); R.pose((x, 0, 0), yaw=.30, weg=6 - x, geh=1 - ez(1.1, 1.5, t), hals=(.05 - .22 * ro, -.05), kopf=(.02 - .05 * ro, .05 * sin(t * 9) * ro), jaw=.22 + 1.0 * ro - .13 * abs(sin(t * 22)) * ro, t=t, schwanz=.2 * sin(t * 1.5)); (tritt(R, z=1.5) if t < 1.5 else None); s = .05 * ro; look(ca, (mix(-7.6, -6.2, a) + s * sin(t * 62), mix(-5.9, -4.9, a), mix(1.1, 1.5, a) + s * sin(t * 49)), (.4, -.5, 3.35), 28, .03, 7)
SZ = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13]
def bild(k, t, p, nur=False):
    R.sc = 1.; R.luft = False; R.fs = 1.; [x.neu() for x in (SB, DU, SP)]; [setattr(o, 'hide_render', True) for o in KN + [T.spitze] + W.busch]; W.time(ST_[k] + t); SZ[k](t, DUR[k]); bpy.context.view_layer.update(); (None if nur else shot(p))
if mode == 'v':
    os.makedirs('build/v', exist_ok=True)
    for k in map(int, sys.argv[2].split(',')):
        for j, u in enumerate(map(float, sys.argv[3].split(','))): bild(k, u * DUR[k], f'build/v/{k:02d}_{j}.jpg'); print('ok', k, u, flush=True)
elif mode in 'fp':
    DIR = 'build/film' if mode == 'f' else 'build/roh'; ST = 1 if mode == 'f' else 4; os.makedirs(DIR, exist_ok=True); r, m = int(sys.argv[2]), int(sys.argv[3]); only = [int(q) for q in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(14)
    for k in only:
        for i in range(0, round(DUR[k] * FPS), ST):
            p = f'{DIR}/{k:02d}_{i:04d}.jpg'
            if (i // ST) % m != r or os.path.exists(p): continue
            bild(k, i / FPS, f'{DIR}/tmp{r}.jpg'); os.replace(f'{DIR}/tmp{r}.jpg', p); print('bild', k, i, flush=True)
    print('fertig', flush=True)
