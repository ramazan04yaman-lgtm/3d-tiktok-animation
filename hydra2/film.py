# Hydra: 15 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path.insert(0, '../hai'); from szene import *; from sumpf import *; from extra import *; from mann import Held; import json, re
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 4); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
ca = setup(w, h, spp); W = Sumpf().boden(); W.strahlen(ca); K = Koerper(W); HA = [Hals(W, i) for i in range(9)]; KO = [Hals(W, 10 + i) for i in range(2)]; M = Held(W); EI = Eidechse(W); PL = Plattwurm(W); FE = Feuer(W); BO = Bogen(W); IN = Innen(W)
bpy.context.scene.view_settings.exposure = .98; bpy.context.scene.cycles.transparent_max_bounces = 32
wm = plain('gischt', W, (.42, .50, .47), .12); SP = [Tropfen(W, 420, wm, i) for i in range(4)]; GI = Tropfen(W, 260, glut(W, 'gift', (.35, 1.0, .05), 1.4)[0], 7); ZE = Tropfen(W, 150, glut(W, 'zelle', (.08, 1.0, .22), 1.2)[0], 8); BL = Splitter(W, 34, (.035, .10, .03), 9); FU = Tropfen(W, 90, glut(W, 'funke', (1., .62, .15), 3.)[0], 11); DA = Wolken(W, 40, (.72, .78, .76)); RA = Wolken(W, 26, (.10, .10, .10)); GL = Wolken(W, 6, (.35, 1., .30), True, 3.)
_sv, _sf = stein(); STEIN = netz('stein', _sv, _sf, W.mat('fels', (.075, .080, .060), (.24, .22, .17), 2.2, .7, 1., .05)); LI = bpy.data.objects.new('li', bpy.data.lights.new('li', 'AREA')); LI.data.energy = 105; LI.data.size = 1.6; LI.data.color = (1, .88, .68); bpy.context.collection.objects.link(LI); P0 = A3(-7.2, -.4, W.h(-7.2, -.4)); LI.location = P0 + (-2.6, -2.2, 3.6); LI.rotation_euler = Vector((2.6, 2.2, -3.1)).to_track_quat('-Z', 'Y').to_euler(); STEIN.location = P0 + (0, 0, .12)
_oben = lambda x, y: P0[2] + .12 + float(_sv[(np.hypot(_sv[:, 0] - x, _sv[:, 1] - y) < .10), 2].max())
sin, cos, pi, exp = math.sin, math.cos, math.pi, math.exp; ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); mix = lambda a, b, t: a + (b - a) * t; wack = lambda q, k=.08, d=4: k * exp(-max(q, 0) * d) * (q > 0); Z3 = A3(0, 0, 1)
def key(u, K_):  # weiche Stützstellen [(zeit, wert)]
    K_ = [(a, A3(b)) for a, b in K_]
    if u <= K_[0][0]: return K_[0][1]
    for (a, x), (b, y) in zip(K_, K_[1:]):
        if u <= b: return x + (y - x) * ez(a, b, u)
    return K_[-1][1]
def bahn(p, d, m, g, back=.35): p, d, m, g = A3(p), A3(d), A3(m), norm(A3(g)); a = p + d * .35; mi = (a + m) / 2 + d * .35 + A3(back, 0, .10); return [p - d * .6, a, mi, m - g * .55 + A3(back * .3, 0, -.08), m + g * .05, m + g * .65, m + g * 1.25]
def wurf(h, q, g, up, jaw=.5, sc=1.): q, g = A3(q), norm(A3(g)); h.pose([q - g * 1.0, q - g * .3, q + g * .4, q + g * 1.0], up=up, jaw=jaw, cut=(0, 1.75))  # abgeschlagener Kopf
HB = [(0, (.12, -.50, 1.98)), (.42, (-.30, -.42, 2.0)), (.62, (-.60, -.02, 1.62)), (1, (-.25, .45, 1.12))]; HD = [(0, (.55, -.25, 1)), (.42, (-.55, -.7, 1)), (.62, (-1, .25, .12)), (1, (.1, 1, -.45))]
def hieb(u): return key(u, HB), norm(key(u, HD))
def mann(loc, t, u=None, spur=True, **k):  # Herkules; u = Fortschritt des Hiebs (None = Schwert erhoben)
    loc = A3(*loc[:2], W.h(*loc[:2])); hr, sd = hieb(max(0, min(1, u if u is not None else 0))); k.setdefault('hR', hr + (.0, 0, .012 * sin(t * 3))); k.setdefault('schwert', ('R', sd)); k.setdefault('hL', (-.38, .26, 1.25)); k.setdefault('schild', ('L', (-1, .12, .08), .03)); k.setdefault('fL', (-.30, .06, 0)); k.setdefault('fR', (.30, -.08, 0)); k.setdefault('tief', .09); k.setdefault('beuge', .10 + (.22 * ez(.2, .7, u) if u else 0)); k.setdefault('dreh', mix(-.30, .45, ez(.1, .8, u or 0)) * -1); M.pose(loc, t=t, **k)
    if u is not None and spur and .15 < u < 1.35:
        P = []
        for i in range(16): v = max(0, min(1, u) - .24 * (1 - i / 15) * (1 if u < 1 else max(0, 1 - (u - 1) / .35))); a, b = hieb(v); P += [M.welt(a + b * .35), M.welt(a + b * .98)]
        BO.zieh(P)
def neun(t, loc=(3.4, .2), z=0., ziel=(-4, -1, 1.4), wachs=lambda i: 1., m_=None, jaw=None, sicht=True, tau=0., g_=None, cut={}, **k):  # Körper + neun Hälse; wachs 0 = unter Wasser; m_(i, m) verschiebt den Nacken
    K.pose((*loc, W.h(*loc) if 'boden' not in k else k.pop('boden')), t=t, hoch=z, **k); K.o.hide_render = not sicht
    for i, h in enumerate(HA):
        q = wachs(i)
        if q <= .01: h.weg(); continue
        p, d = K.ansatz(i); y, zz, a, e = F.ANS[i]; hi = 1.75 + (1.35 if i > 4 else 0) + .45 * sin(i * 2.3) + .14 * sin(t * 1.5 + i * 2.1); s_ = .30 * sin(t * 1.2 + i * 1.7); R3 = K.M[:3, :3]; m = p + R3 @ A3(-1.35 - .35 * cos(i * 1.9) + .18 * sin(t * 1.7 + i), y * 2.5 + s_, hi); m = p + (m - p) * mix(.25, 1, q); m[2] -= (1 - q) * 1.6
        g = A3(ziel) + A3(0, y * .9, 0) - m; g /= np.linalg.norm(g); g[2] = min(.35, max(g[2], -.55)) + .10 * sin(t * 2.1 + i * 1.3); g = norm(g)
        if m_: m = A3(m_(i, m))
        if g_: g = norm(A3(g_(i, g)))
        j = (.25 + .55 * max(0, sin(t * 1.9 + i * 2.4))) if jaw is None else jaw(i); h.pose(bahn(p, d, m, g), jaw=j, zunge=.10 * max(0, sin(t * 5 + i * 2)), cut=cut.get(i))
def einer(t, m, g, h=None, p=(.15, 0, -.7), d=(0, 0, 1), **k): h = h or HA[0]; h.pose(bahn(p, d, m, g, k.pop('back', .55)), **k); return h
def nass(L): W.welle(L)
def dampf(c, t, n=8, a=.5, g=1., B=DA, v=.8, d=2., seed=0): B.stoss(c, t, ca, n=n, v=v, g=g, a=a, d=d, seed=seed)
MH = (-2.75, -.55)  # Standplatz von Herkules
# ---------------- Szenen ----------------
def s0(t, D):  # Schlange taucht auf, ein Hieb, Kopf ab
    q = WZ(0, 'hieb') + .12; u = (t - q + .30) / .42 if t > q - .30 else None; auf = ez(-.9, 1.1, t); vor = ez(q - 1.5, q - .35, t); m = A3(mix(-.45, -1.28, vor) + .10 * sin(t * 1.6), .10 + .22 * sin(t * 1.3) * (1 - vor), mix(.2, 2.05, auf) - .22 * vor); g = A3(-1, -.16, -.10 - .12 * vor + .06 * sin(t * 2.1)); b = t - q; ab = b > 0
    if ab: m = m + A3(.55 * ez(0, .7, b) + .18 * sin(b * 7) * exp(-b), .25 * sin(b * 5.5) * exp(-.5 * b), .10 * sin(b * 8) * exp(-b))
    einer(t, m, g, jaw=.2 + .75 * vor + .12 * sin(t * 6) * vor, zunge=.14 * max(0, sin(t * 7)) * (1 - vor), cut=(1.75, 99) if ab else None)
    if ab:
        m0 = A3(-1.28, .10, 1.83); a = b * 3.6; g1 = A3(-cos(a) * .95, -.25, -sin(a) - .10); q0 = m0 + A3(-.30, 0, -.05) + A3(-.15 * b, -.62 * b, 1.7 * b - 4.6 * b * b)
        if q0[2] > -.6: wurf(KO[0], q0, g1, (sin(a), 0, cos(a)), .75)
        BL.knall(m0 + A3(-.2, 0, 0), b, 1.7, .030, 1.6); tw = .80; SP[0].fontaene((-1.7, -.40), b - tw, 1.6, 3.4, .25, .04); dampf((-1.7, -.4, .1), b - tw, 5, .35, .5)
    mann(MH, t, u, yaw=pi - .10, wind=.25); nass([(.1, 0, t + .3, .10), (.1, 0, t - .7, .07), (.1, .05, t - 1.8, .05), (-1.7, -.4, b - .8, .12)]); SP[1].fontaene((.1, 0), t + .10, 1.2, 2.6, .35, .035)
    e = ez(q - .2, q + .1, t); look(ca, (mix(-5.7, -4.1, ez(0, D, t)) + wack(b, .05) * sin(t * 60), mix(-5.7, -4.9, ez(0, D, t)), 1.5 + wack(b, .05) * sin(t * 71)), (-1.5, -.05, mix(1.25, 1.35, e)), 34, 0, 8)
def stumpf(t, m, g, p=(.1, 0, -.9), **k): return einer(t, m, g, p=p, cut=(1.75, 99), **k)
def s1(t, D):  # Muskelringe schließen die Adern, dann die Eidechse
    te = WZ(1, 'wie') - .10
    if t < te:
        zu = ez(WZ(1, 'drücken') - .1, WZ(1, 'sofort') + .35, t); h = stumpf(t, (-.62 + .05 * sin(t * 2), .05 * sin(t * 1.4), 2.15), (-.72, -.30, .62), back=.4); h.me.materials[0] = IN.xm; IN.pose(h, zu, t); c = h.punkt(2.15)
        r = ZE.r; ag = (t * 1.1 + r[:, 0]) % 1; o = h.punkt(1.74); f = (1 - zu)**1.5; P = o + np.stack([-.35 * ag - .1 * r[:, 1], (r[:, 2] - .5) * .22, .15 * ag - 2.6 * ag * ag], 1); BT.setze(P, .020 * (.4 + r[:, 3]) * (r[:, 4] < .5 * f)); nass([(-.8, 0, (t * 1.1) % 1.6, .02 * f)])
        e = ez(0, te, t); look(ca, c + A3(mix(-1.7, -1.35, e), mix(-2.1, -1.75, e), .25), c + A3(.02, 0, -.04), 40, 0, 5)
    else:
        STEIN.hide_render = LI.hide_render = False; a = t - WZ(1, 'eidechse') - .45; z = _oben(0, 0); lf = .30 * ez(0, .8, a) + .12 * max(0, a - .6); EI.pose(P0 * (1, 1, 0) + A3(-.62, .02, z - .03), .22, 1.15, t, a, lf); e = ez(te, D, t); look(ca, P0 + A3(mix(-1.0, -.7, e), -2.5, 2.0), P0 + A3(-.05 + .1 * e, .05, .50), 43, 0, 6)
def s2(t, D):  # Kopflos und blind, Herkules holt aus
    q = WZ(2, 'schlag'); m = A3(-.75 + .35 * sin(t * 2.3), .55 * sin(t * 1.9), 1.95 + .18 * sin(t * 3.1)); stumpf(t, m, (-1, .8 * cos(t * 1.9), .25 + .3 * sin(t * 2.6))); z = ez(WZ(2, 'herkules'), q + .1, t); mann(MH, t, None, yaw=pi - .10, hR=mix(A3(-.25, -.42, 1.35), A3(.18, -.46, 2.02), z), schwert=('R', mix(A3(-.5, -.3, 1), A3(.8, -.2, .9), z)), dreh=.35 * z, beuge=.10 - .12 * z, tief=.09, wind=.3); nass([(.1, 0, (t * .9) % 2.2, .05), (.1, 0, (t * .9 + 1.1) % 2.2, .05)]); e = ez(0, D, t); look(ca, (mix(-4.9, -4.5, e), mix(-3.3, -2.4, e), mix(1.9, 1.05, e)), (-1.25, .05, 1.45), 30, .02, 7)
def s3(t, D):  # Stammzellen, Plattwurm, neuer Kopf
    a, b = WZ(3, 'wie') - .10, WZ(3, 'neuer') - .30
    if t < a or t >= b:
        k = ez(b + .05, D - .35, t); m = A3(-.62 + .05 * sin(t * 2), .05 * sin(t * 1.6), 2.15); g = A3(-.85 - .15 * k, -.32, mix(.50, -.05, k)); f = ez(WZ(3, 'füllst') - .2, WZ(3, 'stammzellen') + .5, t)
        if t < a:
            h = stumpf(t, m, g, back=.4); h.me.materials[0] = IN.xm; IN.pose(h, 1, t, 1.); r = ZE.r; x = mix(5.2, 1.86, 1) + (1 - f) * 3.2 * (.3 + r[:, 0]) + .9 * r[:, 0]**1.6; ra = .12 * np.sqrt(r[:, 1]); q = r[:, 2] * 6.283 + t * 1.5; ZE.setze(h.karte(np.stack([x + .03 * np.sin(t * 5 + r[:, 3] * 6), ra * np.cos(q), ra * np.sin(q)], 1)), .022 * (.6 + .8 * r[:, 4]) * (1 + .25 * np.sin(t * 8 + r[:, 5] * 6)) * np.where(x < 5.0, 1, 0)); c = h.punkt(2.0); e = ez(0, a, t); look(ca, c + A3(-1.5, mix(-1.9, -1.65, e), .20), c + A3(.02, 0, -.06), 40, 0, 5); GL.setze(h.punkt(1.8), .9 * f, .35 * f, ca)
        else:
            einer(t, m, g, kopf=mix(.10, 1, k), jaw=mix(.0, .85, ez(.75, 1, k)), back=.4); c = HA[0].punkt(1.2); GL.setze(HA[0].punkt(.7), 1.8, .55 * (1 - k) * ez(b, b + .2, t), ca); r = ZE.r; q = r[:, 2] * 6.283 + t * 3; ZE.setze(c + np.stack([(r[:, 0] - .6) * 1.0, np.cos(q) * .32 * (.5 + r[:, 1]), np.sin(q) * .32 * (.5 + r[:, 1])], 1), .016 * r[:, 4] * (1 - k)); look(ca, m + A3(-2.5, -2.35, .20), m + A3(-.45, 0, -.10), 38, 0, 5)
    else: STEIN.hide_render = LI.hide_render = False; z = _oben(0, 0); PL.pose(P0 * (1, 1, 0) + A3(0, .05, z - .01), .45, 1.15, t, ez(a + .35, b - .15, t)); e = ez(a, b, t); look(ca, P0 + A3(-1.15, -1.5, 1.75), P0 + A3(-.05, .05, .52), mix(52, 57, e), 0, 5)
def s4(t, D):  # Zwei Hiebe, zweimal Kopf ab
    q1, q2 = WZ(4, 'schlägt') + .25, WZ(4, 'jedes') + .10; n = 0 if t < q1 else 1 if t < q2 else 2; q = q1 if t < (q1 + q2) / 2 else q2; u = (t - q + .30) / .42 if t > q - .30 else None
    if u and u > 2.2 and q == q1: v = ez(2.2, 4.2, u); u = None; hx = dict(hR=mix(hieb(1)[0], hieb(0)[0], v), schwert=('R', norm(mix(hieb(1)[1], hieb(0)[1], v) + A3(-.6, 0, .3) * sin(pi * v))))
    else: hx = {}
    b = t - q1 if n == 1 else t - q2; k = 1. if n == 0 else ez(.55, 1.45, b) if n == 1 else 0; vor = ez(q - .9, q - .25, t) if n < 2 else 1; m = A3(-1.0 - .28 * vor + .08 * sin(t * 1.8), .10 + .12 * sin(t * 1.5) * (1 - vor), 2.0 - .17 * vor)
    if n and b < 1.2: m = m + A3(.40 * ez(0, .3, b) * (1 - ez(.5, 1.2, b) if n == 1 else 1), .22 * sin(b * 6) * exp(-b), .08 * sin(b * 9) * exp(-b))
    cut = (1.75, 99) if (n == 1 and b < .55) or n == 2 else None; einer(t, m, (-1, -.16, -.18), jaw=.4 + .5 * vor, kopf=max(.12, k) if n == 1 and b >= .55 else 1., cut=cut); GL.setze(m + A3(-.5, 0, 0), 1.4, .5 * (1 - k) * ez(.35, .6, b) if n == 1 else 0, ca)
    for o, qq in zip(KO, (q1, q2)):
        a = t - qq
        if a <= 0: continue
        w_ = a * 4.; q0 = A3(-1.58, .10 - .02, 1.78) + A3(-.1 * a, -.75 * a, 1.6 * a - 4.6 * a * a)
        if q0[2] > -.6: wurf(o, q0, (-cos(w_) * .95, -.25, -sin(w_) - .1), (sin(w_), 0, cos(w_)), .7)
    BL.knall((-1.45, .08, 1.8), b if n else -1, 1.7, .030, 1.6); SP[0].fontaene((-1.75, -.5), t - q1 - .78, 1.6, 3.2, .25, .04); SP[1].fontaene((-1.75, -.5), t - q2 - .78, 1.6, 3.2, .25, .04); nass([(-1.75, -.5, t - q1 - .78, .10), (-1.75, -.5, t - q2 - .78, .10), (.1, 0, (t % 2.), .04)])
    mann(MH, t, u, yaw=pi - .10, wind=.3, **hx); e = ez(0, D, t); an = mix(-2.05, -1.72, e); look(ca, (-1.7 + 4.4 * cos(an) + wack(b if n else -1, .05) * sin(t * 60), 4.4 * sin(an), 1.5 + wack(b if n else -1, .05) * sin(t * 71)), (-1.65, -.1, 1.38), 33, 0, 8)
def s5(t, D):  # Zwei Köpfe je Wunde, dann neun
    q, n9 = WZ(5, 'zwei') - .15, WZ(5, 'bald') - .05
    if t < n9:
        k = ez(q - .5, q + .75, t); m = A3(-.75, .05 * sin(t * 2), 1.95); p = (.15, 0, -.7)
        for s_, h in ((1, HA[0]), (-1, HA[1])): mm = m + A3(-.15 * k, s_ * .62 * k + .06 * sin(t * 3 + s_), .16 * k * s_ + .12 * k); pts = bahn(p, (0, 0, 1), mm, (-1, .22 * s_ * k - .15, .02), .55); h.pose(pts, kopf=mix(.10, 1, k), jaw=.9 * ez(q + .3, q + .8, t), cut=(1.75, 99) if t < q - .5 else None)
        GL.setze(m + A3(-.5, 0, 0), 2.0, .55 * (1 - k) * ez(.1, .6, t), ca); e = ez(0, n9, t); look(ca, (mix(-4.6, -4.3, e), -2.7, 1.75), (-1.1, 0, 1.78), 36, 0, 6); nass([(.1, 0, t, .06)])
    else:
        a = t - n9; neun(t, (2.0, .1), -1.35, ziel=(-4.2, -.8, 1.5), wachs=lambda i: 1. if i < 1 else ez(.04 + .13 * i, .62 + .13 * i, a), sicht=False, jaw=lambda i: .25 + .65 * ez(1.3, 1.9, a) * (.6 + .4 * sin(t * 4 + i * 2))); [S.fontaene((1.4 + .3 * i, (-1.2, .9, -.3, 1.6)[i]), a - .15 - .25 * i, 1.8, 3.6, .4, .05) for i, S in enumerate(SP)]; nass([(1.2, 0, a, .12), (1.5, 1, a - .3, .10), (1.5, -1, a - .6, .10)]); b = ez(.7, 2., a); mann((mix(-3.5, -4.1, b), -.9), t, None, yaw=pi - .1, weg=.55 * b if 0 < b < 1 else 0, wind=.3); e = ez(n9, D, t); look(ca, (mix(-6.6, -7.0, e), mix(-5.0, -5.4, e), 1.45), (-.75, .05, 1.95), 30, 0, 9)
def s6(t, D):  # Zu schwer: kippt nach vorne ins Wasser
    q = WZ(6, 'vorne') + .15; k = min(1, max(0, (t - q) / .62))**2; sch = ez(WZ(6, 'schwer') - .6, q, t); b = t - q - .60
    def nk(i, m): z = .18 + .16 * sin(i * 2.7) if b > 0 else 0; f = A3(-1.55 + .75 * (i % 3) * .6, F.ANS[i][0] * 3.0, z); m = m + A3(-.75 * sch + .12 * sin(t * 6 + i) * sch, .18 * sin(t * 5 + i * 1.3) * sch, -.55 * sch); return m + (f - m) * k + A3(0, 0, .12 * sin(max(b, 0) * 5 + i) * exp(-max(b, 0)))
    neun(t, (2.4, .1), -1.35, ziel=(-5, -.6, 1.2), sicht=False, m_=nk, g_=lambda i, g: mix(g, A3(-1, .25 * F.ANS[i][0], -.30 + .55 * ez(.1, .7, b)), max(k, .4 * sch)), jaw=lambda i: .15 + .55 * ez(-.2, .3, t - q) * (1 - .5 * ez(.3, 1., b))); [S.fontaene(((-1.2, -1.8, -1.0, -1.6)[i], (0, 1.3, -1.3, -.4)[i]), b - .04 * i, 3.4, 5.6, .9, .065) for i, S in enumerate(SP)]; dampf((-1.5, 0, .2), b, 12, .55, 1.6, v=2.2); nass([(-1.4, 0, b, .22), (-1.4, 1, b - .15, .16), (-1.4, -1, b - .3, .16), (1.5, 0, (t * .8) % 2, .05)]); e = ez(0, D, t); look(ca, (mix(-5.2, -4.8, e) + wack(b, .10) * sin(t * 55), -7.2, 2.0 + wack(b, .10) * sin(t * 66)), (.25, 0, mix(1.95, 1.05, ez(q, q + .7, t))), 30, wack(b, .02) * sin(t * 40), 9)
def s7(t, D):  # Beine wie Säulen, dicker Schwanz
    a, b = WZ(7, 'vier') - .5, WZ(7, 'dicken') - .3; k = ez(a, a + 1.6, t); x = mix(-1.2, -4.2, ez(a, D, t)); v = ez(b, b + .8, t); neun(t, (x, .3), mix(-1.0, 0, k), boden=mix(W.h(x, .3) - .4, W.h(x, .3), k), ziel=(x - 12, -4, 2.6), weg=-(x + 1.2), geh=1., schwanz=.10 + .42 * sin((t - b) * 2.6) * v, heb=-.05 - .07 * v, jaw=lambda i: .15 + .25 * max(0, sin(t * 2 + i * 2.2))); T0 = [a + .5 + .55 * i for i in range(4)]; [dampf((x + (.4, 3.3, .4, 3.3)[i], (-1.2, -1.0, 1.4, 1.4)[i], .2), t - T0[i], 6, .4, .7, seed=i) for i in range(4)]; [SP[i].fontaene((x + 5.5 + i, .3), t - b - .5 * i, 2, 3, .5, .05) for i in range(3)]; nass([(3, .3, t - a, .12), (4, .3, t - b, .12)]); g = ez(b - .5, b + .6, t); wk = sum(wack(t - q, .03, 7) for q in T0); look(ca, (x - mix(5.6, 8.6, g), mix(-7.4, -9.6, g), mix(1.2, 2.3, g) + wk * sin(t * 60)), (x + mix(.4, 2.3, g), 0, mix(1.9, 1.35, g)), mix(25, 26, g), 0, 9)
def s8(t, D):  # Schild: Zähne rutschen ab
    q = [WZ(8, 'schild') + .2, WZ(8, 'zähne') + .10, WZ(8, 'rutschen') + .10, WZ(8, 'metall') + .05]; c = A3(-3.9, -.5); ge = ez(0, .7, t); st = sum(wack(t - x, .10, 5) for x in q); mann(c + A3(-st, 0), t, None, yaw=pi, tief=.09 + .30 * ge, beuge=.12 + .18 * ge, hL=(-.46, .02, mix(1.25, 1.02, ge)), schild=('L', (-1, 0, .14), .04), hR=(.20, -.42, 1.25), schwert=('R', (-.35, -.35, 1)), fL=(-.36, .08, 0), fR=(.40, -.10, 0), dreh=.15); S_ = M.mD[:3, 3]
    def nk(i, m):
        j = (0, 2, 1, 6).index(i) if i in (0, 2, 1, 6) else None
        if j is None: return m
        a = t - q[j]; z = ez(-.42, 0, a) * (1 - ez(.55, 1.1, a)); gl = ez(.02, .5, a); return m + (S_ + A3(1.02 + .10 * gl, (0, -.10, .10, 0)[j] - .30 * gl * (1, 1, -1, -1)[j], .28 + .10 * j - .45 * gl) - m) * z
    def gg(i, g): j = (0, 2, 1, 6).index(i) if i in (0, 2, 1, 6) else None; return g if j is None else mix(g, A3(-1, -.18 * ez(.0, .5, t - q[j]) * (1, 1, -1, -1)[j], -.12 - .3 * ez(0, .5, t - q[j])), ez(-.42, 0, t - q[j]) * (1 - ez(.55, 1.1, t - q[j])))
    def jw(i): j = (0, 2, 1, 6).index(i) if i in (0, 2, 1, 6) else None; return .3 + .3 * sin(t * 2 + i) if j is None else .25 + .75 * ez(-.5, -.1, t - q[j]) - .55 * ez(-.03, .10, t - q[j]) * (1 - ez(.6, .9, t - q[j]))
    neun(t, (.9, .1), -.05, ziel=(-4.5, -.5, 1.2), m_=nk, g_=gg, jaw=jw); a = min([t - x for x in q if t >= x] or [-1]); r = FU.r
    if 0 < a < .7: P = S_ + A3(.12, 0, .1) + np.stack([.5 * r[:, 0] * 3 * a, (r[:, 1] - .5) * 5.5 * a, (r[:, 2] - .25) * 4.5 * a - 4.9 * a * a], 1); FU.setze(P, .014 * (.4 + r[:, 3]) * (1 - a / .7) * (r[:, 4] < .8)); FE.l.location = S_ + A3(.4, -.2, .2); FE.l.data.energy = 60 * exp(-a * 9); FE.l.hide_render = False
    e = ez(0, D, t); look(ca, (mix(-5.6, -5.0, e) + st * .5 * sin(t * 60), mix(-4.4, -4.0, e), 1.15 + st * .5 * sin(t * 70)), (-2.45, -.2, 1.45), 31, 0, 8)
def s9(t, D):  # Gift in die Augen
    q = WZ(9, 'gift') - .15; c = A3(-4.3, -.5); tr = t - q - .32; k = ez(0, .35, tr); z = ez(WZ(9, 'spuckst') - .5, q, t) * (1 - ez(q + 1.6, q + 2.2, t)); mann(c + A3(-.55 * k, 0), t, None, yaw=pi, beuge=.10 - .30 * k + .06 * sin(t * 11) * k, kopf=(-.25 * k, .18 * sin(t * 9) * k), hL=mix(A3(-.42, .30, 1.05), A3(-.24, .10, 1.80), k), schild=('L', mix(A3(-1, .3, .05), A3(-.2, 1, -.7), k), .04) if k < .98 else (A3(-.45, .55, .45), (0, .2, -1)), hR=mix(A3(-.05, -.50, 1.35), A3(-.22, -.12, 1.78), k), schwert=('R', mix(A3(-.4, -.4, 1), A3(.2, -1, .4), k)) if k < .98 else (A3(-.5, -.7, .06), (1, -.3, .02)), tief=.09 + .10 * k)
    neun(t, (1.7, .1), -.05, ziel=(-4.6, -.5, 1.7), m_=lambda i, m: m + (A3(-1.35, -.05, 2.35) + A3(-.18 * exp(-max(t - q, 0) * 5) * (t > q), 0, 0) - m) * z if i == 0 else m + A3(.25, 0, 0) * z, g_=lambda i, g: mix(g, norm(A3(-4.4, -.5, 1.75) - A3(-1.35, -.05, 2.35)) , z) if i == 0 else g, jaw=lambda i: .25 + .85 * z if i == 0 else .25 + .2 * sin(t * 2 + i))
    r = GI.r; o = HA[0].punkt(.22, 0, -.05); zi = M.welt((-.16, 0, 1.79), 'kopf') if k < .2 else A3(-4.32 - .55 * k, -.5, W.h(-4.3, -.5) + 1.72); o2 = o; ts = r[:, 0] * 1.15; a = t - q - ts; fl = .34; f = np.clip(a / fl, 0, 1.6); st = (r[:, 1:4] - .5) * A3(.10, .16, .16); P = o2 + (zi - o2) * np.minimum(f, 1)[:, None] + st * f[:, None]; P[:, 2] += .55 * np.minimum(f, 1) * (1 - np.minimum(f, 1)); na = np.maximum(a - fl, 0)[:, None]; P += na * (r[:, 1:4] - .5) * A3(1.6, 2.4, 1.6) + A3(.4, 0, 0) * na; P[:, 2] -= 4.2 * na[:, 0]**2; P[:, 2] = np.maximum(P[:, 2], .17)
    if t > q: GI.setze(P, .034 * (.35 + 1.1 * r[:, 4]**2) * ((a > 0) & (a < 1.1)))
    for i in range(3): GL.setze(zi + A3(.05, (i - 1) * .12, 0), .55, .45 * ez(.0, .15, tr) * (1 - ez(.9, 1.5, tr)), ca)
    e = ez(0, D, t); look(ca, (mix(-6.3, -6.0, e), mix(-4.9, -4.3, e), 1.45), (mix(-3.1, -3.95, ez(q, q + .8, t)), -.25, mix(1.8, 1.55, e)), 30, 0, 7)
def fackel(t, **k): FE.brenn((M.mF @ A3(0, 0, .46, 1.))[:3], t, 1., ca, **k)
def s10(t, D):  # Fackel: verbrannter Stumpf
    q = WZ(10, 'verbrannte') + .1; k = ez(WZ(10, 'fackel') - .7, WZ(10, 'fackel') + .1, t); v = ez(q - .5, q, t); mann((-3.7 + .55 * v, -.5), t, None, yaw=pi, schwert=None, hR=mix(mix(A3(-.1, -.40, 1.05), A3(-.30, -.36, 1.85), k), A3(-.62, -.05, 1.62), v), fackel=('R', mix(A3(-.3, -.1, 1), A3(-1, .1, .55), v)), hL=(-.36, .32, 1.15), beuge=.08 + .18 * v, dreh=-.35 * v, wind=.3); br = t - q; tip = (M.mF @ A3(0, 0, .55, 1.))[:3]
    neun(t, (1.9, .1), -.05, ziel=(-4, -.5, 1.7), m_=lambda i, m: mix(m, tip + A3(-.44 + .60 * ez(.6, 1.3, br) + .03 * sin(t * 30) * (br > 0), 0, .02 + .25 * ez(.6, 1.3, br)), ez(q - 1.3, q - .2, t)) if i == 0 else m + A3(.55 * k + .25 * v, 0, .15 * k), g_=lambda i, g: A3(-1, 0, .10) if i == 0 else g, cut={0: (1.75, 99)}, jaw=lambda i: .3 + .6 * k * max(0, sin(t * 3 + i * 1.7))); o = HA[0].punkt(1.74)
    if br > -.1: FE.a.setze(o, .55, .8 * ez(-.1, .2, br) * (1 - .55 * ez(.8, 1.8, br)), ca); FE.b.setze(o + A3(-.05, 0, 0), .30, .8 * ez(-.1, .2, br) * (1 - ez(.7, 1.6, br)), ca); [RA.setze(o + A3(.05 * sin(i * 3 + t), .08 * sin(i * 5), ((br * .8 + i / 9) % 1) * 1.5), .35 + .8 * ((br * .8 + i / 9) % 1), .55 * (1 - (br * .8 + i / 9) % 1) * ez(0, .5, br), ca) for i in range(9)]
    fackel(t); e = ez(0, D, t); f = ez(q - 1.0, q + .1, t); look(ca, (mix(mix(-6.6, -6.1, e), -4.6, f), mix(-4.0, -3.3, f), mix(1.35, 1.75, f)), mix(A3(-2.2, -.1, 1.75), A3(-2.35, -.25, 1.72), f), mix(31, 34, f), 0, 7)
def s11(t, D):  # Abtauchen, Feuer erlischt
    q, f = WZ(11, 'tauchst') + .1, WZ(11, 'erlischt') - .10; n0 = lambda i: q + .055 * i; neun(t, (2.2, .1), -1.35, ziel=(-4, -.5, 1.4), sicht=False, wachs=lambda i: 1., m_=lambda i, m: m * A3(1, 1, 1) + A3(-.5 * ez(0, .35, t - n0(i)), 0, .35 * ez(0, .25, t - n0(i)) - 5.6 * ez(.2, 1.0, t - n0(i))), g_=lambda i, g: mix(g, A3(-.55, 0, -1), ez(.05, .5, t - n0(i))), jaw=lambda i: .3); [S.fontaene(((.6, .2, 1.0)[i], (0, 1.1, -1.1)[i]), t - q - .62 - .12 * i, 2.4, 4.2, .6, .055) for i, S in enumerate(SP[:3])]
    wf = f - .62; a = t - wf; w0 = A3(-3.0, -.3, 1.9); mann((-3.6, -.5), t, None, yaw=pi, schwert=None, hR=key(t, [(wf - .45, (.15, -.45, 1.75)), (wf + .05, (-.55, -.25, 1.65)), (wf + .5, (-.35, -.35, 1.1))]), fackel=('R', key(t, [(wf - .45, (.5, 0, 1)), (wf + .05, (-1, 0, .6))])) if a < 0 else None, beuge=.08 + .2 * ez(wf - .1, wf + .2, t), wind=.3)
    if a < 0: fackel(t)
    else:
        P = w0 + A3(2.9, .1, 1.9) * a - A3(0, 0, 4.9 * a * a); u = min(a, .62)
        if a < .68: o = M.fa; d = Vector((cos(a * 9), .1, sin(a * 9))); m = np.eye(4); m[:3, :3] = np.array(d.to_track_quat('Z', 'Y').to_matrix()); m[:3, 3] = P; o.matrix_world = Matrix(m.tolist()); o.hide_render = False; FE.brenn(P + A3(d) * .4, t, 1 - .3 * ez(.5, .66, a), ca, v=A3(2.9, 0, 1.))
        c = (w0 + A3(2.9, .1, 0) * .66) * (1, 1, 0); b = a - .66; SP[3].fontaene(c, b, 1.6, 3.6, .15, .04); dampf(c + A3(0, 0, .15), b, 12, .8, .9, v=.8, d=1.8); [DA.setze(c + A3(.1 * sin(i * 4), .1 * cos(i * 5), ((b * .9 + i / 9) % 1) * 1.8), .5 + 1.1 * ((b * .9 + i / 9) % 1), .7 * (1 - (b * .9 + i / 9) % 1) * ez(0, .15, b), ca) for i in range(9) if b > 0]
    cc = (-1.09, -.23); nass([(.6, 0, t - q - .65, .20), (.2, 1, t - q - .8, .14), (1, -1, t - q - .95, .14), (*cc, a - .66, .12), (*cc, a - .95, .08)]); e = ez(0, D, t); z = ez(wf - .1, f + .1, t); look(ca, (mix(-7.2, -4.4, z), mix(-4.2, -3.6, z), mix(1.6, 1.5, z)), (mix(-.9, -1.5, z), 0, mix(1.7, .95, z)), 32, 0, 8)
def s12(t, D):  # Hinter ihm wieder auf
    q = WZ(12, 'hinter') - .1; dr = ez(WZ(12, 'gleichzeitig') - .05, WZ(12, 'gleichzeitig') + .7, t); lk = sin(t * 1.7) * (1 - dr); mann((-3.4, -.35), t, None, yaw=mix(0, 1.1, dr) + .15 * lk, kopf=(-.05 - .2 * dr, .55 * lk + 1.0 * dr), hR=(-.32, -.40, 1.15), schwert=('R', (-.6, -.3, .75)), hL=(-.36, .34, 1.15), fL=(-.18, .06, 0), fR=(.16, -.06, 0), tief=.06 + .05 * dr, beuge=.05 - .12 * dr, wind=.12); neun(t, (2.0, 0), mix(-2.6, -.25, ez(q - .2, q + 2.6, t)), ziel=(-3.4, -.35, 1.9), wachs=lambda i: ez(q + .13 * (i * 5 % 9), q + 1.1 + .13 * (i * 5 % 9), t), jaw=lambda i: .10 + .85 * ez(WZ(12, 'neun'), WZ(12, 'neun') + .8, t) * (.7 + .3 * sin(t * 5 + i * 2))); [S.fontaene(((.4, .0, .9, .5)[i], (0, 1.4, -1.5, .7)[i]), t - q - .25 - .28 * i, 1.3, 2.6, .5, .045) for i, S in enumerate(SP)]; nass([(.4, 0, t - q, .12), (.2, 1.3, t - q - .4, .10), (.6, -1.3, t - q - .8, .10), (.4, 0, t - q - 1.4, .08)]); e = ez(0, D, t); f = ez(q, q + 1.8, t); look(ca, (mix(-7.3, -8.4, f), mix(-1.5, -1.9, e), mix(1.35, 1.0, f)), (-1.2, 0, mix(1.35, 2.55, f)), mix(38, 30, f), 0, 9)
def s13(t, D):  # Herkules rennt weg
    v = 3.6; x = -.1 - v * t * .62; xh = x - 3.4 - .25 * t; neun(t * 1.3, (x + 1.8, .5), 0, ziel=(xh, -.9, 1.7), weg=-(x + .1) * 1.0, geh=1., schwanz=.18 * sin(t * 3), pitch=.03 * sin(t * 6), m_=lambda i, m: m + A3(-.55 - .25 * sin(t * 4 + i * 1.6), 0, -.45), jaw=lambda i: .55 + .4 * sin(t * 5 + i * 2.2)); mann((xh, -1.0), t, None, yaw=.0, lauf=1., weg=v * t * 1.05, beuge=.22, schwert=None, schild=None, hL=None, hR=None, fL=None, fR=None, tief=.03, kopf=(0, -.7 * ez(1.2, 1.5, t) * (1 - ez(2.2, 2.6, t)))); g = (v * t * 1.05 / 1.9) % .5; dampf((xh + .3, -1., .15), g * .55, 5, .3, .45, seed=int(v * t / .95)); nass([(3, .3, (t * 1.2) % 1.8, .08)]); wk = .02 * sin(t * 26); look(ca, (xh - 4.7, -3.6, 1.15 + wk), (xh + 1.7, -.3, 1.75 + wk * .5), 27, 0, 9)
def s14(t, D):  # Auftritt
    a = WZ(14, 'hydra') - .15; k = ez(a - .25, a + .30, t); neun(t, (-3.9, .3), 0, ziel=(-13, -4.5, 2.2), m_=lambda i, m: m + A3(-.15 * k, F.ANS[i][0] * .5 * k, .35 * k + .03 * sin(t * 40 + i) * k), jaw=lambda i: mix(.12, 1.05, k), schwanz=.25 * sin(t * 1.6)); dampf((-4.4, 0, .2), t - a, 12, .4, 1.8, v=2.6); nass([(3.5, 0, t - a, .15)]); b = ez(0, D, t); look(ca, (mix(-12.4, -11.8, b) + wack(t - a, .06, 2) * sin(t * 60), mix(-6.6, -6.2, b), 1.7 + wack(t - a, .06, 2) * sin(t * 70)), (-3.2, .15, mix(1.6, 1.95, k)), 28, 0, 9)
BT = Tropfen(W, 150, plain('blut', W, (.30, .012, .010), .15), 12); SZ = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14]
WEG = [K, M, EI, PL, FE, BO, IN, GI, ZE, FU, BT, *HA, *KO, *SP]
def bild(k, t, p, nur=False):
    [o.weg() for o in WEG]; [b.neu() for b in (BL, DA, RA, GL)]; STEIN.hide_render = LI.hide_render = True
    for q in HA + KO:
        if q.me.materials[0] != q.mats[0]: q.me.materials[0] = q.mats[0]
    T = ST_[k] + t; W.time(T); W.welle(); SZ[k](t, DUR[k]); cl = A3(ca.location)
    for o in W.sch: o.hide_render = bool(np.hypot(*(A3(o.location)[:2] - cl[:2])) < 2.5)
    nah = np.hypot(*(W.gp - cl[:2]).T) < 2.3
    for i in np.nonzero(nah != W.gw)[0]: W.gras[i].hide_render = bool(nah[i])
    W.gw = nah
    for B in (DA, RA, GL, FE.a, FE.b):
        for o in B.o: o.rotation_euler = ca.rotation_euler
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
