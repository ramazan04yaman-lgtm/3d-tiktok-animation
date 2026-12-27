# Elefant im Muskel-Stil: 17 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path[:0] = ['../hai', '../rex']; from szene import *; from savanne import *; from loewe import *; from wald import Wolken, Splitter; import json, re
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 5); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
LOCH = (13., 3.4, 4.2, .62); ca = setup(w, h, spp); W = Savanne(ca, LOCH); E = Elefant(W); K2 = Elefant(W, False, .40); L1 = Loewin(W); L2, L3 = Loewin(W, L1.mat), Loewin(W, L1.mat); bpy.context.scene.view_settings.exposure = .25; bpy.context.scene.cycles.transparent_max_bounces = 16
class Dunstlos:  # Wolken/Splitter erwarten W.finish und caustic
    finish = lambda s, t, sh: W.finish(t, sh); caustic = lambda s, t, col: col
ST = Wolken(W, 60, (.60, .40, .24)); SPL = Splitter(Dunstlos(), 70, (.42, .26, .14))
ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); auf = lambda a, b, t: (lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2)((t - a) / (b - a)); wack = lambda q, k=.05, d=6: k * math.exp(-max(q, 0) * d) * (q > 0)
def kam(p, z, lens=32, w=0., t=0., f=11): p, z = A3(p), A3(z); p[2] = max(p[2], W.h(p[0], p[1]) + .12); look(ca, p + A3(w * sin(t * 57), w * .5 * sin(t * 71), w * sin(t * 66)), z + A3(w * .6 * sin(t * 49), 0, w * .6 * sin(t * 61)), lens, 0, f)
def staub(c, t, n=6, a=.35, g=.7, v=1., d=1.4, seed=0): ST.stoss((c[0], c[1], W.h(c[0], c[1])), t, ca, n=n, v=v, g=g, a=a, d=d, seed=seed)
def teil(**k): E.teil = dict(ruessel=1., ohr=1., polster=1., haut=0., muskel=1., glut=0., kuehl=0.) | k
def schritte(weg0, v, t, x0, yaw, ez_=E, st=.30):  # Staub bei jedem Auftreten
    for k in range(12):
        s_ = k * .525; tt = (s_ - weg0) / max(v, .01)
        if 0 <= t - tt < 1.4: staub((x0 - v * tt * cos(yaw) - 1.0 * cos(yaw), -v * tt * sin(yaw) + (.5 if k % 2 else -.5)), t - tt, 4, st, .55, .8, seed=k)
# Wasser: Scheibe, die vom Becken begrenzt wird
def scheibe(name, R, m): a = np.linspace(0, 2 * pi, 72, endpoint=False); rr = np.r_[.0005, np.linspace(0, 1, 13)[1:]]; v = [(0, 0, 0)] + [(R * q * cos(x), R * q * sin(x), 0) for q in rr for x in a]; f = [(0, 1 + i, 1 + (i + 1) % 72, 0) for i in range(72)]; f = [(1 + j * 72 + i, 1 + (j + 1) * 72 + i, 1 + (j + 1) * 72 + (i + 1) % 72, 1 + j * 72 + (i + 1) % 72) for j in range(12) for i in range(72)]; v = v[1:] ; f = [tuple(q - 1 for q in x) for x in f]; f += [(i, (i + 1) % 72, 71 - ((i + 1) % 72), 71 - i) for i in range(0)]; return netz(name, v, f, m)
mw, tw = neu('wasser'); g_ = nd(tw, 'ShaderNodeNewGeometry').outputs['Position']; WT_ = nd(tw, 'ShaderNodeMapping'); tw.links.new(g_, WT_.inputs[0]); n_ = noise(tw, WT_.outputs[0], 2.6, 3, .5); p_ = pbr(tw, (.09, .17, .18), .04, bump(tw, n_, .22, .05), 0, .9); W.finish(tw, p_.outputs[0]); WAS = scheibe('wasser', 5.2, mw); WAS2 = scheibe('wasser2', .62, mw)
# gegrabene Grube: Wall mit Mulde, wächst mit k
def grubenform(k):
    v = []; n, m = 30, 64
    for r in np.linspace(0, 1, n):
        for a in np.linspace(0, 2 * pi, m, endpoint=False): R = r * 1.55; u = R + .10 * N.noise((cos(a) * 2, sin(a) * 2, 4.)) * r; z = .26 * math.exp(-((u - .80) / .24)**2) * (1 + .5 * N.noise((R * 3 * cos(a), R * 3 * sin(a), 2.))) + .035 * (1 - ss(.35, .62, u)) + .02 * N.noise((R * 9 * cos(a), R * 9 * sin(a), 0.)) - .04 * ss(1.2, 1.55, u); v.append((R * cos(a), R * sin(a), z * k))
    return v, flaechen(n, m)
mg, tg = neu('grube'); gg = nd(tg, 'ShaderNodeTexCoord').outputs['Object']; dd = nd(tg, 'ShaderNodeVectorMath', operation='LENGTH'); tg.links.new(gg, dd.inputs[0]); ng = noise(tg, gg, 9, 5, .7); cg = mixc(tg, rng_(tg, ng, .3, .7), (.34, .19, .09), (.46, .28, .15)); NASS = nd(tg, 'ShaderNodeValue'); cg = mixc(tg, rng_(tg, mth(tg, 'ADD', dd.outputs['Value'], mth(tg, 'MULTIPLY', ng, .25)), .95, .55), cg, (.10, .052, .028)); W.finish(tg, pbr(tg, cg, .9, bump(tg, ng, .9, .06), 0, .2).outputs[0]); v_, f_ = grubenform(1.); GR = netz('grube', v_, f_, mg)
GP = A3(-3.35, .0, 0); GP[2] = W.h(GP[0], GP[1])
def grube(k, wasser=-1., wo=GP): GR.hide_render = k < .01; GR.location = tuple(wo); GR.scale = (.55 + .45 * k,) * 2 + (max(k, .01),); WAS2.hide_render = wasser < 0; WAS2.location = (wo[0], wo[1], wo[2] + .045 + .11 * max(wasser, 0)); q = .50 + .36 * max(wasser, 0); WAS2.scale = (q, q, 1)
# Fußspuren
mf = m_glatt(W, 'spur', (.085, .042, .018), .95); SPU = [scheibe('spur', .21, mf) for _ in range(90)]; BUE = [o for o in W.gras if abs(o.location[1]) < 9 and abs(o.location[0]) < 14]
def busch(p, k=1.): o = FG; o.hide_render = False; o.location = p; o.scale = (k,) * 3
FG = bpy.data.objects.new('fressgras', W.gras[0].data); bpy.context.collection.objects.link(FG)
# ---------------------------------------------------------------- Szenen
def s0(t, D):  # Muskeln wachsen aufs Skelett, Löwinnen weichen zurück
    W.stimmung('tag'); teil(ruessel=0, ohr=0, polster=0, muskel=mix(.12, 1, ez(0, 1.15, t))); q = WZ(0, 'löwe'); v = 1.05; x = 2.6 - v * t; E.pose((x, 0), yaw=.12, weg=v * t, geh=1, t=t, hals=(-.05, .10), jaw=.25 * ez(q - .4, q, t)); schritte(0, v, t, 2.6, .12)
    rz_ = max(0, t - q + .25); d = 2.3 * rz_ * ez(q - .25, q + .3, t)
    for L, (a, b, w_, o) in ((L1, (-2.9, -3.3, 2.75, 0.)), (L2, (-4.3, -1.9, 3.0, .4)), (L3, (-3.3, 1.3, 3.4, .9))): dr = ez(q - .3 + o * .2, q + .25 + o * .2, t); yy = mix(w_, .12, dr); L.pose((a - d * 1.0 , b - d * .12), yaw=yy, weg=d + o, geh=min(1, d * 2), tief=mix(.16, .05, dr), kopf=(mix(-.05, .1, dr), 0), t=t + o)
    e = ez(0, D, t); kam((mix(-6.6, -6.9, e), mix(-6.6, -7.6, e), mix(.85, .95, e)), (mix(-1.3, -2.5, e), -.2, mix(1.45, 1.40, e)), 27, .012 * (1 - ez(1.0, 1.4, t)), t)
def s1(t, D):  # Maul kommt nicht bis zum Boden
    W.stimmung('tag'); teil(ruessel=0, ohr=0, polster=0); q = WZ(1, 'maul'); a = ez(.2, 1.5, t); b = ez(q, q + .5, t); st = b * abs(sin((t - q) * 4.2)); E.pose((0, 0), t=t, hals=(.42 * a + .16 * st, .05 * sin(t * 2)), pitch=.10 * a + .05 * st, tief=.05 * a, jaw=.18 * a + .30 * b * (.5 + .5 * sin(t * 9))); busch((-2.75, -.1, W.h(-2.75, -.1)), 1.15); e = ez(0, D, t); kam((mix(-6.6, -5.2, e), mix(-6.4, -4.4, e), mix(1.2, .75, e)), (mix(-1.3, -2.2, e), 0, mix(1.7, 1.15, e)), 32)
def s2(t, D):  # Rüssel wächst, greift Gras, führt es zum Maul
    W.stimmung('tag'); q = WZ(2, 'nase'); k = ez(q - .1, q + 1.15, t); teil(ruessel=k, ohr=0, polster=0); m = WZ(2, 'zehn'); n = WZ(2, 'keinem'); g = A3(-3.05, -.25, .16); u = ez(m, m + .55, t); z = ez(n - .1, n + .8, t); zi = A3(-2.95, 0, .22) + A3(.14 * sin(t * 3.1), .22 * sin(t * 2.3), .05 * sin(t * 4)) * (1 - u); zi = mix(zi, g, u * (1 - z)) if z <= 0 else mix(g, A3(-2.62, .0, 1.62), z) + A3(-.75, -.25, .15) * sin(pi * z); E.pose((0, 0), t=t, rus=zi, rend=mix(A3(-.1, 0, -1.), A3(.55, 0, .85), z) if z else (.35 * sin(t * 2), .3 * cos(t * 1.7), -1.), hals=(.04 - .10 * z, 0), jaw=.35 * z)
    p = E.rspitze if z > .01 else A3(-3.05, -.25, 0) + (0, 0, W.h(-3.05, -.25)); busch(tuple(p - (0, 0, .10 * (z > .01))), .75); FG.hide_render = t < m - 1.2 and False
    e = ez(0, q + 1.2, t); f = ez(m - .5, m + .9, t); kam(mix(mix(A3(-6.4, -5.6, 1.3), A3(-5.9, -4.6, 1.25), e), A3(-5.0, -2.7, 1.45), f), mix(A3(-1.9, 0, 1.55), A3(-2.75, -.05, 1.35), f), mix(33, 36, f))
def s3(t, D):  # Hitze: Körper glüht
    W.stimmung('heiss'); g = ez(.3, D * .8, t); teil(ohr=0, polster=0, glut=.42 * g * (.85 + .15 * sin(t * 6))); v = .55; x = .9 - v * t; E.pose((x, 0), yaw=-.10, weg=v * t, geh=.8, t=t, hals=(.10 + .16 * g, .05 * sin(t)), jaw=.16 + .10 * sin(t * 7), schwanz=.3 * sin(t * 2)); e = ez(0, D, t); kam((mix(-3.4, -2.6, e), mix(-8.0, -7.0, e), .7), (mix(-.6, -1.35, e), 0, mix(1.9, 1.8, e)), 29)
def s4(t, D):  # Ohren wachsen, Blut wird kühl
    W.stimmung('heiss'); q = WZ(4, 'ohren'); k = auf(q - .35, q + .45, t); c = WZ(4, 'fächer'); kk = ez(c - .2, D - .1, t); teil(ohr=max(0, k), polster=0, kuehl=kk, glut=.40 * (1 - ez(c, D - .2, t))); fa = .75 + .42 * sin((t - q) * 5.2) * ez(q + .4, q + .9, t); E.pose((0, 0), yaw=.0, t=t, ohr=(fa, fa), hals=(-.02, .10 * sin(t * .9))); e = ez(q - .3, D, t); kam(mix(A3(-8.8, -2.4, 1.9), A3(-5.6, -3.4, 2.3), e), mix(A3(-1.9, 0, 2.0), A3(-1.75, -.50, 2.32), e), 34)
def s5(t, D):  # Fuß kracht auf den Boden
    W.stimmung('tag'); teil(polster=0); q = WZ(5, 'tonnen') - .1; T = 1.15; ph = (t - q) / T; a = ph % 1 if ph > -1 else 0; hoch = lambda p: .42 * sin(pi * min(1, p / .82))**1.0 if p < .82 else 0; z = hoch(a) if t < q + T * 1.2 else 0; la = (t - q) % T if t > q else -1; wk = wack(la, .06, 7) if la >= 0 else 0; E.pose((0, 0), t=t, fuss=dict(Vl=(-.12, z, .45 * z)), tief=.03 * (la > 0) * exp_(-5 * max(la, 0)), rus=(-3.0, .9, .5), rend=(.4, 0, -.8)); F = A3(-1.15, -.54, W.h(-1.15, -.54))
    if la >= 0: staub(F, la, 10, .40, .55, 1.5, seed=1); SPL.knall(tuple(F + (0, 0, .05)), la, 2.6, .030, 1.5)
    e = ez(0, D, t); kam((mix(-3.9, -3.1, e), mix(-3.0, -2.5, e), mix(.30, .34, e)), (-1.05, -.45, mix(.36, .16, e)), 34, wk * .6, t, 8)
def s6(t, D):  # Polster, dann leiser Gang
    W.stimmung('tag'); q = WZ(6, 'polster') - .1; k = auf(q, q + .45, t); l = WZ(6, 'plötzlich') - .2; f = ez(l, l + .5, t); teil(polster=max(0, k)); v = .95; w_ = v * max(0, t - l); E.pose((0 - w_, 0), weg=w_, geh=f, t=t, fuss=dict(Vl=(-.12, .30 * (1 - ez(q + .3, q + .75, t)), 0)) if t < l else None, tief=-.0, ohr=(.4, .4)); e = ez(0, l, t); kam(mix(mix(A3(-3.3, -2.7, .32), A3(-3.1, -2.5, .34), e), A3(-6.6, -4.8, .55), f), mix(A3(-1.05, -.45, .14), A3(-1.4 - w_ * .5, 0, 1.45), f), mix(34, 30, f), 0, 0, 8)
def s7(t, D):  # Wasserloch trocknet aus
    W.stimmung('heiss'); teil(); q = WZ(7, 'dürre'); k = ez(q - .1, D - .3, t); lx, ly, R, T = LOCH; WAS.hide_render = False; WAS.location = (lx, ly, -.04 - .60 * k); WT_.inputs[1].default_value = (t * .3, t * .2, 0); E.pose((lx - .6 + 2.3, ly + 5.6), yaw=.95, t=t, rus=(-3.2, 0, mix(.05, -.15, k)), rend=(-.3, 0, -1), hals=(.10 + .06 * k, 0), ohr=(.6 + .3 * sin(t * 3), .6 + .3 * sin(t * 3))); e = ez(0, D, t); kam((lx - 5.6 + .8 * e, ly - 7.4 + 1.2 * e, mix(1.6, 2.2, e)), (lx - .1, ly + 1.6, mix(.85, .65, e)), 28)
def s8(t, D):  # dreht um, läuft in den Staub
    W.stimmung('staub'); teil(); d = ez(.0, 1.7, t); v = 1.35; w_ = 1.0 * t + max(0, t - 1.2) * .55; ya = mix(.5, pi + .25, d); gx = max(0, t - 1.1) * 1.55; E.pose((.0 + gx * cos(.25), .3 + gx * sin(.25)), yaw=ya, weg=w_, geh=1, t=t, hals=(.06, .12 * sin(t)), schwanz=.2 * sin(t * 2)); [staub((gx + .6 * cos(k * 2.1), .3 + .8 * sin(k * 1.7)), t - .35 * k, 4, .28, .9, .9, 1.8, seed=k) for k in range(10)]; e = ez(0, D, t); kam((mix(-6.0, -6.9, e), mix(-4.6, -3.4, e), mix(1.3, 1.0, e)), (mix(.2, 1.8, e), .2, mix(1.7, 1.75, e)), 31)
    for k in range(9): ST.setze(((t * 2.2 + k * 3.1) % 24 - 9, 3 + 2.3 * (k % 4), 1.2 + .4 * (k % 3)), 6.5, .16, ca)
def s9(t, D):  # drei Tage
    a, b = WZ(9, 'zwei') - .06, WZ(9, 'drei') - .06; n = 0 if t < a else 1 if t < b else 2; W.stimmung(('tag', 'abend', 'heiss')[n]); teil(); u = t - (0, a, b)[n]; v = 1.35; w_ = v * t; x0 = (1.5, 3.0, 2.2)[n]; x = x0 - v * u; E.pose((x, 0), weg=w_, geh=1, t=t, hals=(.05 + .07 * n, .04 * sin(t)), ohr=(.35, .35)); schritte(0, v, u, x0, 0.); e = u
    if n == 0: kam((-3.5, -11.5, 1.1), (x0 - 2.4 - .6 * e, 0, 1.8), 30)
    elif n == 1: kam((-7.5 - .3 * e, -5.8, .45), (x0 - 2.6 - .5 * e, 0, 1.75), 28)
    else: kam((x - 1.3, -7.8 + .5 * e, 3.6), (x - .5, 0, 1.35), 30)
def s10(t, D):  # Löwinnen folgen
    W.stimmung('abend'); teil(); v = 1.15; x = -2.2 - v * t; E.pose((x, .3), weg=v * t, geh=1, t=t, hals=(.14, .06 * sin(t)), schwanz=.25 * sin(t * 2.2)); schritte(0, v, t, -2.2, 0.)
    for L, a, b, o in ((L1, 5.4, -2.1, 0.), (L2, 6.5, -.5, .5), (L3, 4.4, .9, .27)): L.pose((a - 1.45 * t, b), yaw=.05 * sin(t + o * 5), weg=1.45 * t + o, geh=1, tief=.06, kopf=(.05, .1 * sin(t * 1.3 + o * 7)), t=t + o)
    e = ez(0, D, t); kam((mix(9.6, 7.4, e), mix(-4.6, -4.9, e), mix(.75, .85, e)), (mix(1.6, -.4, e), -.2, mix(1.25, 1.2, e)), 31)
def s11(t, D):  # von oben, allein mit seiner Spur
    W.stimmung('heiss'); teil(); v = 1.1; x = -2 - v * t; E.pose((x, 0), weg=v * t + 30, geh=1, t=t); e = ez(0, D, t); a0 = x - 1.0
    for k, o in enumerate(SPU):
        s_ = -3.0 - v * D + k * .525; o.hide_render = s_ < x - .6
        if not o.hide_render: y = (.5 if k % 2 else -.5) + .0; o.location = (s_, y, W.h(s_, y) + .022); o.scale = (1.35, 1.2, 1)
    kam((mix(8, 9.5, e), mix(-9, -10.5, e), mix(11, 15, e)), (mix(.5, 1.0, e), .5, .4), 30, f=22)
def graben(t, q, bis):  # Vorderfuß scharrt, Sand fliegt
    a = max(0, t - q) if t < bis else 0; p = (a / .62) % 1; an = ez(0, .22, a)  # vor (angehoben) und zurück (scharrend), ohne Sprung
    return (-.75 * (ez(0, .40, p) - ez(.44, 1., p)), an * .12 + .28 * sin(pi * min(1, p / .44)) * an, .5 * an), a, p
def s12(t, D):  # bleibt stehen und gräbt
    W.stimmung('abend'); teil(); q = WZ(12, 'gräbt') - .35; v = 1.1; w_ = min(t, .75) * v; f, a, p = graben(t, q, 99); E.pose((.85 - w_, 0), weg=w_, geh=1 - ez(.6, 1.0, t), t=t, fuss=dict(Vl=f) if a else None, hals=(.05 + .22 * ez(.9, 1.6, t), 0), rus=mix(A3(-2.9, .1, .35), A3(-3.25 + .15 * sin(t * 5), .30, .22), ez(q - .2, q + .2, t)), rend=(-.1, 0, -1), ohr=(.35 + .5 * ez(.8, 1.1, t),) * 2); k = ez(q, D + .6, t); grube(k)
    for n in range(8):
        tt = q + .62 * n + .31
        if 0 <= t - tt < 1.3: staub(GP + (.55, -.3, 0), t - tt, 5, .32, .5, 1.3, seed=n)
    n = int(max(0, t - q - .2) / .62); (SPL.knall(tuple(GP + (.35, -.25, .15)), t - (q + .2 + .62 * n), 2.1, .026, 2.4) if t > q + .2 else None); e = ez(0, D, t); f_ = ez(q - .5, q + .4, t); kam(mix(A3(-8.2, -5.8, 1.0), A3(-6.6, -3.7, 1.15), f_), mix(A3(-1.2, 0, 1.75), A3(-2.45, -.05, .95), f_), mix(30, 32, f_))
def s13(t, D):  # Wasser steigt
    W.stimmung('abend'); teil(); q = WZ(13, 'loch') - .1; k = ez(q, D + .15, t); WT_.inputs[1].default_value = (t * .5, t * .3, 0); E.pose((.05, 0), t=t, hals=(.16, 0), rus=(-3.30, .05, mix(.62, .26, ez(WZ(13, 'wasser') - .1, D, t))), rend=(-.25, 0, -1), ohr=(.8, .8)); grube(1, max(.0, k)); e = ez(0, D, t); kam(mix(A3(-5.2, -2.1, 1.55), A3(-4.7, -1.7, 1.25), e), GP + (.12, .05, mix(.25, .30, e)), 32, 0, 0, 7)
def s14(t, D):  # Erinnerung: Kalb mit Mutter am selben Loch
    W.stimmung('tag'); teil(); WT_.inputs[1].default_value = (t * .5, t * .3, 0); E.pose((.25, .35), yaw=.0, t=t, hals=(.18, -.05), rus=(-3.35, -.15, .30 + .05 * sin(t * 2)), rend=(-.05, 0, -1), ohr=(.5 + .15 * sin(t * 2),) * 2); K2.teil = dict(E.teil); q = ez(.0, 1.2, t); z = ez(WZ(14, 'getrunken') - .2, WZ(14, 'getrunken') + .6, t); xk = mix(-1.2, -2.0, q); K2.pose((xk + .02, -1.45), yaw=-.95, weg=1.0 * q, geh=1 - ez(.9, 1.2, t), t=t * 1.5, hals=(.05 + .20 * z, .0), rus=mix(A3(-3.1, .2, 1.1), A3(-3.35, .0, .62), z), rend=(-.1, 0, -1), ohr=(.7 + .4 * sin(t * 6), .7 + .4 * sin(t * 6 + .5))); grube(1, 1.); e = ez(0, D, t); kam(mix(A3(-7.6, -4.6, 1.0), A3(-6.6, -4.2, .85), e), mix(A3(-1.8, -.3, 1.25), A3(-2.3, -.5, 1.0), e), 31)
def s15(t, D):  # Auge
    W.stimmung('abend'); teil(); e = ez(0, D, t); q = ez(WZ(15, 'erinnert') - .5, WZ(15, 'erinnert') + .3, t); E.pose((0, 0), t=t, hals=(.10 - .12 * q, -.10), rus=(-3.0, .1, .4), rend=(.1, 0, -1), ohr=(.35 + .35 * q,) * 2); grube(1, 1.); a = E.welt(AUGE * (1, -1, 1), 'K'); kam(mix(A3(-6.0, -4.0, 1.9), a + (-1.25, -1.75, .05), e), mix(A3(-2.0, 0, 2.1), a + (.05, .1, -.03), e), mix(33, 42, e), 0, 0, 9)
def s16(t, D):  # Haut wächst, Trompeten
    W.stimmung('abend'); q = WZ(16, 'elefant'); h_ = ez(.15, q + .1, t); teil(haut=min(1, h_ * 1.02), ruessel=1); r = ez(q - .25, q + .35, t); E.pose((0, 0), yaw=.22, t=t, hals=(.02 - .22 * r, 0), rus=mix(A3(-2.95, 0, .40), A3(-3.95, -.10, 3.45), r) + A3(-.5, 0, -.2) * sin(pi * r), rend=mix(A3(.1, 0, -1), A3(-.45, 0, .9), r), jaw=.4 * r, ohr=(.4 + .65 * r + .12 * sin(t * 5) * r,) * 2, fuss=None); e = ez(0, D, t); kam((mix(-6.6, -7.4, e), mix(-5.4, -6.3, e), mix(.8, .6, e)), (mix(-1.0, -1.35, e), 0, mix(1.8, 2.1, e)), 32)
exp_ = math.exp; SZ = [s0, s1, s2, s3, s4, s5, s6, s7, s8, s9, s10, s11, s12, s13, s14, s15, s16]
schnitt = lambda k, t: f'{k}' if k != 9 else f'9{"abc"[(t >= WZ(9, "zwei") - .06) + (t >= WZ(9, "drei") - .06)]}'; FEST = {a: np.array(b, bool) for a, b in json.load(open('build/gras.json')).items()} if os.path.exists('build/gras.json') and mode != 'g' else {}  # je Einstellung feste Auswahl, damit kein Gras aufploppt
def frei_vor_kamera(k, t):  # Grasbüschel direkt vor der Linse und in der Grube ausblenden
    c, z = np.array(ca.location), None; d = np.array(ca.matrix_world.to_3x3() @ Vector((0, 0, -1)))[:2]; P = GRP - c[:2]; nah = (np.hypot(*P.T) < 2.6) | ((np.hypot(*P.T) < 5.2) & (P @ (d / np.hypot(*d)) > 0) & (np.abs(P @ np.array([-d[1], d[0]])) < (2.4 if k == 0 else 1.5)) & (k in (0, 1, 3, 12, 14, 16))); gr = (np.hypot(*(GRP - GP[:2]).T) < 1.9) & (k in (12, 13, 14, 15)); weg = nah | gr; frei_vor_kamera.roh = weg; weg = weg if FEST.get(schnitt(k, t)) is None else FEST[schnitt(k, t)]
    for i in np.nonzero(weg != frei_vor_kamera.w)[0]: W.gras[i].hide_render = bool(weg[i])
    frei_vor_kamera.w = weg
GRP = np.array([o.location[:2] for o in W.gras]); frei_vor_kamera.w = np.zeros(len(W.gras), bool)
def bild(k, t, p, nur=False):
    [x.weg() for x in (L1, L2, L3, K2)]; ST.neu(); SPL.neu(); GR.hide_render = WAS.hide_render = WAS2.hide_render = FG.hide_render = True; [setattr(o, 'hide_render', True) for o in SPU]; SZ[k](t, DUR[k]); bpy.context.view_layer.update(); frei_vor_kamera(k, t); [setattr(o, 'rotation_euler', ca.rotation_euler) for o in ST.o]; (None if nur else shot(p))
if mode == 'g':  # Grasauswahl je Einstellung sammeln, betroffene Bilder melden
    from bpy_extras.object_utils import world_to_camera_view as wcv
    r, m = int(sys.argv[2]), int(sys.argv[3]); al, betr = {}, {}
    for k in range(r, NZ, m):
        L = []
        for i in range(0, round(DUR[k] * FPS)):
            bild(k, i / FPS, None, True); weg = frei_vor_kamera.roh.copy(); a = schnitt(k, i / FPS); al[a] = al.get(a, 0) | weg; V = [wcv(bpy.context.scene, ca, Vector((*o.location[:2], o.location[2] + .3))) for o in W.gras]; L.append((i, a, weg, np.array([v.z > 0 and -.25 < v.x < 1.25 and -.3 < v.y < 1.1 for v in V])))
        betr[k] = [i for i, a, weg, sicht in L if ((al[a] & ~weg) & sicht).any()]; print('szene', k, len(betr[k]), 'von', len(L), flush=True)
    json.dump([{a: b.tolist() for a, b in al.items()}, betr], open(f'build/gras{r}.json', 'w')); print('fertig', flush=True)
elif mode == 'v':
    os.makedirs('build/v', exist_ok=True)
    for k in map(int, sys.argv[2].split(',')):
        for j, u in enumerate(map(float, sys.argv[3].split(','))): bild(k, u * DUR[k], f'build/v/{k:02d}_{j}.jpg'); print('ok', k, u, flush=True)
elif mode == 'e':  # betroffene Bilder neu nach build/neu
    r, m = int(sys.argv[2]), int(sys.argv[3]); os.makedirs('build/neu', exist_ok=True); B = json.load(open('build/betroffen.json'))
    for j, (k, i) in enumerate((k, i) for k in map(int, sys.argv[4].split(',')) for i in B[str(k)]):
        p = f'build/neu/{k:02d}_{i:04d}.jpg'
        if j % m != r or os.path.exists(p): continue
        bild(k, i / FPS, f'build/neu/tmp{r}.jpg'); os.replace(f'build/neu/tmp{r}.jpg', p); print('bild', k, i, flush=True)
    print('fertig', flush=True)
elif mode in 'fp':
    DIR = 'build/film' if mode == 'f' else 'build/roh'; ST_E = 1 if mode == 'f' else 4; os.makedirs(DIR, exist_ok=True); r, m = int(sys.argv[2]), int(sys.argv[3]); only = [int(q) for q in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(NZ)
    for k in only:
        for i in range(0, round(DUR[k] * FPS), ST_E):
            p = f'{DIR}/{k:02d}_{i:04d}.jpg'
            if (i // ST_E) % m != r or os.path.exists(p): continue
            bild(k, i / FPS, f'{DIR}/tmp{r}.jpg'); os.replace(f'{DIR}/tmp{r}.jpg', p); print('bild', k, i, flush=True)
    print('fertig', flush=True)
