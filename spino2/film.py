# Spinosaurus: 16 Szenen, auf die Wörter getimt.  v <szenen> <anteile> = Vorschau | f <rest> <mod> = Endbilder | p = Rohfassung | n = nur laden
import sys; sys.path.insert(0, '../hai'); from szene import *; from fluss import *; from mehr import *; import json, re
TL = json.load(open('zeiten.json')); SA = TL['sentences']; NZ = len(SA); ST_ = [0.] + [SA[i]['start'] - .08 for i in range(1, NZ)] + [TL['duration']]; DUR = [ST_[i + 1] - ST_[i] for i in range(NZ)]
FPS = 24; mode = sys.argv[1]; w, h, spp = (360, 640, 3) if mode in 'vpn' else (720, 1280, 4); nm_ = lambda w: re.sub(r'[^a-zäöüß0-9]', '', w.lower())
def WZ(i, p): return next(w['s'] for w in SA[i]['words'] if nm_(w['w']).startswith(p)) - ST_[i]
ca = setup(w, h, spp); W = Fluss().bauen(ca); S, K = Wesen(W, 'spino'), Wesen(W, 'kroko'); bpy.context.scene.view_settings.exposure = .95; bpy.context.scene.cycles.transparent_max_bounces = 32
wm = plain('gischt', W, (.50, .58, .56), .12, caust=False); SP = [Tropfen(W, 420, wm, i) for i in range(4)]; BL = [Blasen(W, 260, 2 + i) for i in range(3)]; FI = [Fisch(W) for _ in range(4)]; LP = Tropfen(W, 60, glut(W, 'sensor', (.15, 1., .65), 2.2)[0], 8); RI = Ringe(W); DA = Wolken(W, 40, (.72, .74, .70)); BU = Wolken(W, 16, (.16, .010, .012)); STB = Wolken(W, 26, (.30, .25, .16)); SM = Wolken(W, 26, (.10, .12, .08))
_v, _f = knochen(); KN = netz('knochen', [tuple(q) for q in _v], _f, None); KN.data.materials.clear(); KM = glut(W, 'knochen', (1., .80, .42), .5)[0]; KN.data.materials.append(KM); KT = dict(n='knochen', o=KN, v=A3(_v), b=A3(_v), w=S._gew(A3(_v), 'knochen'), aus=True); S.teile.append(KT); XH = xhaut(W)
mix = lambda a, b, t: a + (b - a) * t; ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a)))); wack = lambda q, k=.08, d=4: k * math.exp(-max(q, 0) * d) * (q > 0); exp = math.exp; U = A3(UX, 0, 0); auf = lambda a, b, t: (lambda k: 0 if k <= 0 else 1 if k >= 1 else 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2)((t - a) / (b - a))
def key(u, K_):
    K_ = [(a, A3(b)) for a, b in K_]
    if u <= K_[0][0]: return K_[0][1]
    for (a, x), (b, y) in zip(K_, K_[1:]):
        if u <= b: return x + (y - x) * ez(a, b, u)
    return K_[-1][1]
def form(schnauze=1., zahn=1., paddel=0., segel=0.): S.schnauze, S.zahn, S.paddel, S.segel = schnauze, zahn, paddel, segel
def dampf(c, t, n=8, a=.5, g=1., B=DA, v=.8, d=2., seed=0): B.stoss(c, t, ca, n=n, v=v, g=g, a=a, d=d, seed=seed)
def ansehen(p, z, lens=32, w=0., f=8, t=0.): look(ca, A3(p) + A3(w * sin(t * 57), w * .5 * sin(t * 71), w * sin(t * 66)), A3(z) + A3(w * .6 * sin(t * 49), 0, w * .6 * sin(t * 61)), lens, 0, f)
def mund(ziel, loc, **k):  # stehend: Hals so senken, dass das Maul am Ziel ist, Hüfte in x/y nachführen
    loc = A3(loc[0], loc[1], 0); ziel = A3(ziel); h = k.pop('h0', -.3); sd = k.pop('seit', 0.)
    for _ in range(8): S.pose(loc, hals=(h, sd), nur=True, **k); e = ziel - S.welt(S.MUND); loc[:2] += e[:2]; h = min(1.1, max(-1.05, h + e[2] / 3.4))
    S.pose(loc, hals=(h, sd), **k); return loc
def nass(L): W.welle(L)
P_ = lambda o, x, z=0.: o.welt((x, 0, o.f.ZC + z)); V3 = lambda d, l: norm(A3(d)) * l
SCH = lambda x=0.: S.f.kh((x, 0, S.f.ZC - .02)); KM_ = lambda: K.MUND
# ---------------- Szenen ----------------
def s0(t, D):  # Trinken, das Krokodil schießt heraus und zieht dich hinein
    q, z = WZ(0, 'packt') + .05, WZ(0, 'zieht'); W.stimmung('ufer'); form(.55, .5); b = t - q; g = ez(-.12, .10, b); zg = ez(z - .15, z + 1.3, t); ru = sin(t * 9) * .12 * (b > .1); m = A3(4.3, 0, .16 + .05 * sin(t * 3.2)) + g * A3(.0, .1, .75) + zg * A3(3.8, .3, -1.25) + A3(0, .25 * ru, .12 * abs(ru))
    mund(m, (-2., 0), yaw=pi, kopf=(mix(.62, .1, g), .25 * ru, .35 * ru), jaw=.10 + .06 * sin(t * 5) * (1 - g) + .75 * g, pitch=.10 + .10 * zg, schwanz=(.22 * sin(t * 1.1) + .5 * ru, -.05), t=t, geh=.3 * zg, weg=-3 * zg, h0=-.35)
    an = S.welt(S.f.kh((1.55, 0, S.f.ZC + .02))); vor = ez(-.32, .06, b); K.pose((9, 0, 0), yaw=.05 + .25 * ru, pitch=mix(-.05, -.30, vor) + .25 * zg, modus='schwimm', t=t, welle=(.22, 7, .7), jaw=mix(.15, 1.15, ez(-.36, -.10, b)) - .62 * ez(-.02, .10, b), kopf=(0, 0, .5 * ru), an=an + (1 - vor) * A3(2.4, 0, -1.75) + A3(.1, -.05, -.05))
    if b < -.34: gl = ez(0, q - .5, t); K.pose((9, 0, 0), yaw=.12, modus='schwimm', t=t, welle=(.12, 2.5, .7), jaw=.03, an=A3(mix(7.0, 5.9, gl), -.7, .16 - 1.3 * ez(q - .8, q - .4, t)), an_p=(1.29, 0, K.f.ZC + .28))
    SP[0].fontaene((6.0, 0), b + .30, 4., 6.5, .9, .085); SP[1].fontaene((5.2, -.4), b + .05, 3.4, 5.0, .7, .08); SP[2].fontaene((6.6, .2), t - z - .35, 4.5, 5.5, 1., .085); SP[3].fontaene((7.4, 0), t - z - .95, 3.6, 4.6, .9, .055); dampf((5.8, 0, .3), b + .22, 9, .5, 1.1, v=1.5, d=1.3)
    nass([(4.3, 0, (t * .8) % 1.6, .05), (6., 0, b + .30, .30), (5.2, 0, b, .22), (6.6, 0, t - z - .35, .28), (7.4, 0, t - z - .95, .22)] + ([(mix(6.8, 5.7, ez(0, q - .5, t)), -.7, (t * 1.1 + j * .75) % 1.5, .035) for j in (0, 1)] if b < -.4 else [])); e = ez(0, D, t); ansehen((mix(1.2, 3.0, e), mix(-9.6, -8.4, e), mix(1.25, 1.5, e)), (mix(3.7, 4.7, ez(q - .4, z + 1, t)), 0, mix(1.45, 1.0, e)), 27, wack(b, .10, 3), 8, t)
def s1(t, D):  # Schnauze wächst, Nasenlöcher wandern, Atmen beim Fischen
    a, n, f = WZ(1, 'lang') - .1, WZ(1, 'nasenlöcher') + .2, WZ(1, 'fischen') - .5; W.stimmung('ufer'); form(mix(.55, 1, auf(a, a + 1.0, t)), .5); ta = ez(f - .1, f + .7, t); hd = mix(.10, .52, ta); m = A3(5.6, 0, mix(1.35, -.05, ta) + .05 * sin(t * 2)); mund(m, (-.5, 0), yaw=pi, kopf=(hd, .12 * sin(t * 1.1) * (1 - ta), 0), jaw=.10 + .25 * ta * (.6 + .4 * sin(t * 3)), schwanz=(.2, 0), t=t, geh=0, h0=.1)
    x = mix(.16, .64, ez(n, n + 1.0, t)); P = [S.welt(S.f.kh((x, sd * (.142 if x > .4 else .135), S.f.ZC + mix(.14, .165, ez(n, n + 1, t))))) for sd in (-1, 1)]; k = ez(n - .3, n, t) * (1 - ez(D - .6, D - .2, t)); (LP.setze(P + [P[0]] * 58, [.036 * k * (1 + .15 * sin(t * 9))] * 2 + [0] * 58) if k > .02 else None)
    for i in range(4):  # Atem
        u = ((t - f - .8) / 1.3 + i * .12) % 1
        if t > f + .8 and u < .75: DA.setze(P[0] + A3(.05, -.10 - .25 * u, .06 + .65 * u), .18 + .55 * u, .55 * (1 - u / .75) * min(1, u * 8), ca)
    for i, o in enumerate(FI[:3]): w_ = t * 1.2 + i * 2.1; (o.pose((6.6 + 1.1 * cos(w_), -.3 + .9 * sin(w_), -.10 + .06 * sin(t * 2 + i)), (-sin(w_), cos(w_), .05), t=t + i, zapp=.2, sc=.6) if ta > .3 else None)
    c = S.welt(SCH(.1)); nass([(c[0], c[1], (t * .9 + j * .5) % 1.8, .05 * ta) for j in range(3)]); e = ez(0, D, t); h_ = S.welt(S.f.kh((.75, 0, S.f.ZC))); ansehen(h_ * A3(1, 0, .55) + A3(mix(1.6, .5, e), mix(-5.4, -4.5, e), mix(.75, .95, e)), h_ + A3(-.15, 0, -.05), 34, 0, 8)
def s2(t, D):  # Fisch rutscht aus dem Maul, Krokodil schnappt ihn
    r, k = WZ(2, 'rutschen') + .1, WZ(2, 'schnappt') + .05; W.stimmung('ufer'); form(1, .5); he = ez(.1, 1.1, t); b = t - r; m = A3(5.3, 0, mix(.1, 1.9, he) + .04 * sin(t * 3)); mund(m, (-.5, 0), yaw=pi, kopf=(mix(.45, -.08, he) + .10 * sin(t * 8) * (0 < b < 1) + .12 * ez(k - .1, k + .4, t), .12 * sin(t * 9) * (b < .3) * he, 0), jaw=.32 + .5 * ez(0, .25, b) - .2 * ez(1.6, 2.2, b), schwanz=(.2, 0), t=t, geh=0, h0=0)
    M0 = S.welt(S.f.kh((.22, 0, S.f.ZC - .20))); fl = max(0, k - r); u = np.clip(b / max(fl, .1), 0, 1); P0 = M0 + A3(.05, 0, 0); Z = A3(7.2, -.2, 1.05); hoch = 1.6
    if b < 0: FI[0].pose(M0, (.15 * sin(t * 7), -1, .25 * sin(t * 9)), t=t, zapp=.45, tempo=16, sc=1.4)
    elif t < k + .5: p = P0 + (Z - P0) * u + A3(0, 0, hoch * 4 * u * (1 - u) * .45); p = p if t < k else K.welt(KM_()) if hasattr(K, 'M') else p; FI[0].pose(p, (cos(b * 7), -.8, sin(b * 7)), t=t, zapp=.45, tempo=16, sc=1.4)
    a = t - k; s_ = ez(-.45, .02, a); wg = ez(.35, 1.3, a); ziel = Z + (1 - s_) * A3(1.4, .1, -2.6) + wg * A3(1.6, .3, -3.0)
    if a > -.5: K.pose((9, 0, 0), yaw=.12, pitch=mix(-.75, -.55, s_) + .75 * wg, modus='schwimm', t=t, welle=(.2, 7, .7), jaw=1.1 - .95 * ez(-.03, .10, a), an=ziel); (FI[0].pose(K.welt(KM_()), (.2, -1, .3), t=t, zapp=.4, tempo=14, sc=1.4) if 0 < a < 1.2 else FI[0].weg() if a >= 1.2 else None)
    SP[0].fontaene((8.0, 0), a + .38, 3.8, 6.5, .8, .06); SP[1].fontaene((8.6, .1), a - .85, 4.6, 5.5, 1.1, .06); SP[2].fontaene((5.4, 0), t - .35, 1.4, 3.2, .3, .04); nass([(5.4, 0, t - .3, .12), (8.0, 0, a + .38, .28), (8.6, 0, a - .85, .30)]); e = ez(0, D, t); ansehen((mix(5.2, 6.2, e), mix(-8.0, -7.6, e), 1.35), (mix(5.0, 6.1, ez(r - .3, k, t)), 0, mix(1.55, 1.5, e)), 30, wack(a, .05), 8, t)
def s3(t, D):  # Zähne wie Spieße
    z, f = WZ(3, 'zähne') - .1, WZ(3, 'kein') - .25; W.stimmung('ufer'); form(1, mix(.5, 1.12, auf(z, z + .7, t))); st = ez(f - .15, f + .10, t); he = ez(f + .30, f + .95, t); m = A3(5.4, 0, mix(mix(1.7, -.25, st), 1.9, he)); mund(m, (-.4, 0), yaw=pi, kopf=(mix(mix(-.05, .55, st), -.02, he), .10 * sin(t * 1.4) + .14 * sin(t * 13) * he * (1 - ez(f + 1, f + 1.8, t)), 0), jaw=mix(mix(.75, 1.05, ez(z, z + .6, t)), .30, ez(f + .08, f + .22, t)), schwanz=(.2, 0), t=t, geh=0, h0=.1); b = t - f
    if b > .1: FI[0].pose(S.welt(S.f.kh((.30, 0, S.f.ZC - .19))), (.12 * sin(t * 8), -1, .2 * sin(t * 10)), t=t, zapp=.5 * (1 - .6 * ez(1, 2, b)), tempo=17, sc=1.4)
    SP[0].fontaene((5.5, 0), b, 2.6, 5.0, .4, .05); SP[1].fontaene((5.5, 0), b - .42, 2.0, 5.5, .35, .045); nass([(5.5, 0, b, .22), (5.5, 0, b - .4, .16)]); q = S.welt(S.f.kh((.55, 0, S.f.ZC - .08))); e = ez(f - .6, f, t); ansehen(mix(q * A3(1, 0, 1) + A3(1.5, -2.5, .10), A3(6.6, -6.6, 1.2), e), mix(q, A3(5.1, 0, 1.45), e), mix(38, 32, e), wack(b, .05), 8, t)
def kork(t, x=0., y=0., **k): zz = OBEN - .55 + .16 * sin(t * 2.1); S.pose(U + A3(x, y, zz), yaw=k.pop('yaw', .5), pitch=.05 * sin(t * 1.7) + k.pop('pitch', 0), roll=.10 * sin(t * 1.3), modus='schwimm', t=t, **k); return zz
def schweb(t): Wasser.schweb_t(W, t, ca.location)
def s4(t, D):  # Kroko taucht ab, du treibst wie ein Korken
    q = WZ(4, 'treibst'); W.stimmung('unten'); form(1); kork(t, 0, .5, yaw=.55, hals=(.05 - .35 * ez(q, q + .8, t), .1), kopf=(.25 * ez(q - .5, q + .5, t), .15 * sin(t), 0), jaw=.25, welle=(.12, 3, .6), takt=7., schwanz=(0, .02))
    e = ez(0, D * .9, t); p = U + key(t / D, [(0, (-3.5, -2.0, 4.3)), (.45, (-3.2, -2.4, .4)), (1, (1.2, -.5, -3.2))]); K.pose(p, yaw=mix(.6, 2.6, e), pitch=mix(.55, .15, e), modus='schwimm', t=t, welle=(.32, 5, .75), jaw=.15); BL[0].strom(lambda s: U + A3(-3 + s * .8, -2.2, 3.6 - 1.7 * s), t, 1.8, .5, .05); BL[1].strom(lambda s: U + A3(.3, .3, OBEN - 1.8), t, 1.0, 2.2, .035)
    ansehen(U + A3(mix(-11.4, -11.0, e), mix(-9.0, -9.4, e), mix(1.4, .0, e)), U + A3(-1.8, 0, mix(4.1, 2.4, e)), 27, 0, 9); schweb(t)
def s5(t, D):  # Röntgen: Knochen werden dicht, Absinken
    a, si = WZ(5, 'dicht') - .1, WZ(5, 'sinkst') - .25; W.stimmung('unten'); form(1); d = ez(a, a + .9, t); s_ = ez(si, D + .5, t); xr = t < si + .55; z0 = mix(OBEN - .75 + .12 * sin(t * 2.1), .2, s_)
    if xr:
        S.teile[0]['o'].data.materials[0] = XH; KT['aus'] = False; em = [n for n in KM.node_tree.nodes if n.type in ('EMISSION',)]
        for n in em: n.inputs[1].default_value = mix(.35, 1.0, d)
        v0 = A3(_v); c = v0.reshape(-1, 3); KT['v'] = c
    S.pose(U + A3(0, 0, z0), yaw=.42, pitch=.05 * sin(t * 1.7) * (1 - s_) + .10 * s_, modus='schwimm', t=t, hals=(.05, .05), kopf=(.10 + .25 * s_, .1, 0), jaw=.12, welle=(.12, 2.5, .6), takt=3.)
    if xr: S.teile[2]['o'].hide_render = False
    BL[0].strom(lambda s: S.welt(S.f.kh((.6, 0, S.f.ZC + .2))) if s > t - .1 else U + A3(-6.5, -2.4, z0 + .8 * 0), t, 1.4, .3, .035); e = ez(0, D, t); c_ = P_(S, 4.4); ansehen(c_ + A3(mix(-6.6, -5.6, e), mix(-10.4, -9.6, e), mix(-1.2, .7, s_)), c_ + A3(0, 0, -.25), 28, 0, 9); schweb(t)
    if s_ > .5: [SM.setze(U + A3(1.5 * cos(i * 2.4), 1.2 * sin(i * 2.4), -3.6), 2.0, .3 * ez(.5, 1, s_), ca) for i in range(6)]
def s6(t, D):  # Zu langsam, Rammstoß
    q = WZ(6, 'rammt') + .05; W.stimmung('unten'); form(1); b = t - q; st = ez(0, .55, b); x = 1.4 - .42 * t; S.pose(U + A3(x + .3 * st, 2.4 * st, .5 + .1 * sin(t * 2) + .5 * st), yaw=.12 - .35 * st, pitch=.04 * sin(t * 3), roll=-.75 * st * exp(-.4 * max(b, 0)) + .05 * sin(t * 4), modus='schwimm', t=t, takt=8., bein=[(.35 + .75 * sin(t * 8 + p), -.45 + .45 * sin(t * 8 + p - 1), .5) for p in (0, pi)], arm=[(.1 + .6 * sin(t * 8 + p + 1), .2, .2) for p in (0, pi)], hals=(.08, .1 - .5 * st), kopf=(.02, .15 * sin(t * 1.2) - .5 * st, 0), jaw=.12 + .7 * ez(0, .15, b), welle=(.10, 3, .6), biege=-.28 * st * exp(-.8 * max(b, 0)))
    v = ez(-1.5, .02, b); an = U + A3(x + .5, -.75, .35) + (1 - v) * A3(8.5, -5.2, -1.6) + A3(.3, 2.2, .4) * st; (K.pose(U, yaw=-.62 + .10 * (1 - v), pitch=-.12, modus='schwimm', t=t, welle=(.35, 9, .8), jaw=.18, an=an, an_p=(.05, 0, K.f.ZC)) if b > -1.6 else None); BL[0].knall(U + A3(x + .2, -.8, .5), b, 7., .07); BL[1].strom(lambda s: S.welt(S.f.kh((.4, 0, S.f.ZC - .1))) * 1., t, 1.2, .4, .04); e = ez(0, D, t); c_ = U + A3(x - 2.6, .3 + 1.2 * st, .35); vk = ez(-1.4, -.2, b); ansehen(c_ + mix(A3(-7.6, -7.6, 1.2), A3(-4.2, -11.0, 1.7), vk), c_ + A3(mix(.6, 2.6, vk), 0, 0), 28, wack(b, .14, 3), 9, t); schweb(t)
def s7(t, D):  # Paddelschwanz
    a, f = WZ(7, 'riesigen') - .15, WZ(7, 'durchs') - .35; W.stimmung('unten'); form(1, 1, auf(a, a + 1.0, t)); g = ez(f, f + .5, t); x = -9.5 * max(0, t - f)**1.6 * .42; S.pose(U + A3(1.5 + x, .4, .5 + .1 * sin(t * 2)), yaw=.10, modus='schwimm', t=t, welle=(mix(.20, .42, g), mix(3.2, 9.5, g) if g < 1 else 9.5, .72), hals=(.04, 0), kopf=(.02, 0, 0), jaw=.10, bein=[(1.25 + .05 * sin(t * 4 + p), -.75, .9) for p in (0, 2)] if g > .5 else None, arm=[(.95, .35, .2)] * 2 if g > .5 else None)
    BL[0].strom(lambda s: U + A3(8.0 - 9.5 * max(0, s - f)**1.6 * .42, .6 + .9 * sin(s * 6), .5), t, 1.5, .8, .05 * ez(a, a + .6, t) + .001); BL[1].knall(U + A3(6.5, .4, .4), t - f, 5., .06); e = ez(a - .8, a + .3, t); k = ez(f, D, t); ansehen(U + key(k, [(0, mix(A3(11.5, -8.4, 2.4), A3(13.2, -6.4, 2.2), e)), (.45, (1.0, -11.5, 2.2)), (1, (-14.5 + x * .6, -8.0, 1.6))]), U + key(k, [(0, mix(A3(3.0, 0, .5), A3(6.6, .3, .6), e)), (.45, (0 + x * .5, .4, .5)), (1, (-3.6 + x, .4, .5))]), 28, 0, 9); schweb(t)
VK = A3(-3.6, -3.4, -4.05)  # Versteck
def lauer(t, **k): K.pose(U + VK + A3(0, 0, .12), yaw=k.pop('yaw', -.55), modus='schwimm', t=t, welle=(.03, 1, .6), jaw=k.pop('jaw', .06), bein=[(.2, -.1, .1)] * 2, arm=[(.1, 0, 0)] * 2, **k)
def s8(t, D):  # Trübes Wasser, Versteck
    W.stimmung('truebe'); form(1, 1, 1); s_ = .5 * sin(t * 1.6); S.pose(U + A3(3.4 - .75 * t, 3.4, .4 + .15 * sin(t * 1.5)), yaw=.25, modus='schwimm', t=t, welle=(.22, 4, .72), hals=(.05, .5 * s_), kopf=(.12, s_ * 1.1, 0), jaw=.10); lauer(t, kopf=(.0, .12 * ez(1, 3, t), 0)); e = ez(0, D, t); [SM.setze(U + A3(-3 + 2.2 * sin(i * 2.1), -1 + 2 * cos(i * 1.7) + .2 * t, -2.6 + 1.6 * sin(i * 3.3)), 3.2, .30, ca) for i in range(12)]; BL[0].strom(lambda s: S.welt(SCH(.6)), t, 1.4, .3, .03)
    c = P_(K, 1.5); ansehen(c + A3(mix(-4.6, -4.2, e), mix(-3.3, -3.6, e), mix(.55, .8, e)), c + A3(1.0, 1.0, mix(.75, .95, e)), 25, 0, 12); schweb(t)
_r = np.random.default_rng(4); SEN = [(x, sd, z) for sd in (-1, 1) for x, z in zip(_r.uniform(.04, .52, 28), _r.uniform(-.055, .13, 28))]
def s9(t, D):  # Sensoren in der Schnauze spüren die Druckwellen
    a, f = WZ(9, 'sensoren') - .1, WZ(9, 'bewegung') - .5; W.stimmung('truebe'); form(1, 1, 1); g = ez(f + .5, f + 1.3, t); S.pose(U + A3(2.6, 1.0, -.2 + .1 * sin(t * 1.6)), yaw=.10, modus='schwimm', t=t, welle=(.14, 3, .72), hals=(-.12 - .22 * g, -.05 + .45 * g), kopf=(.10 + .18 * g, .05 * sin(t) + .62 * g, 0), jaw=.10); P = []; Z_ = []
    for i, (x, sd, z) in enumerate(SEN): yb = float(np.interp(x, S.f.HX, S.f.HW)); zt, zb = float(np.interp(x, S.f.HX, S.f.HT)), float(np.interp(x, S.f.HX, S.f.HB)); u = np.clip((z - (zt + zb) / 2) / ((zt - zb) / 2), -.95, .95); P.append(S.welt(S.f.kh((x, sd * yb * (1 - abs(u)**2.5)**.4 * .985, S.f.ZC + z)))); Z_.append(.0165 * auf(a + i % 28 * .025, a + .3 + i % 28 * .025, t) * (1 + .7 * max(0, sin(t * 9 - x * 8)) * ez(f, f + .4, t)))
    LP.setze(P + [P[0]] * (60 - len(P)), Z_ + [0] * (60 - len(P))); q = U + A3(-5.4, -4.9, -3.2); n = S.welt(SCH(.1)); d = norm(n - q); LL = np.linalg.norm(n - q); K.pose(U + VK + A3(.6, .4, .3), yaw=-2.3, modus='schwimm', t=t, welle=(.10 + .2 * ez(f, f + .5, t), 4, .6), jaw=.1)
    for i in range(6): u = ((t - f) * .75 - i * .17); (RI.setze(i, K.welt((1.0, 0, 1.0)) + norm(n - K.welt((1.0, 0, 1.0))) * np.linalg.norm(n - K.welt((1.0, 0, 1.0))) * (u % 1), norm(n - K.welt((1.0, 0, 1.0))), .35 + 1.1 * (u % 1), .75 * sin(pi * (u % 1)) * ez(0, .3, t - f)) if u > 0 else None)
    e = ez(f - .4, f + .5, t); h_ = S.welt(S.f.kh((.55, 0, S.f.ZC))); ansehen(mix(h_ + A3(-2.0, -3.3, .35), h_ + A3(-6.4, -5.8, 1.5), e), mix(h_ + A3(.25, 0, 0), h_ + A3(.6, -1.0, -1.1), e), mix(34, 26, e), 0, 9); schweb(t)
def s10(t, D):  # Biss ins Bein, Todesrolle
    b, r = t - WZ(10, 'beißt') - .1, WZ(10, 'dreht') - .15; W.stimmung('unten'); form(1, 1, 1); u = max(0, t - r); ro = 5.2 * (u - .35 * (1 - exp(-u / .35))); v = ez(-1.0, .02, b); zp = sin(t * 11) * .12 * ez(0, .2, b); S.pose(U + A3(-.8, .5, 1.7 + .15 * sin(t * 2)), yaw=.35 + .3 * zp, pitch=-.12, roll=.55 * sin(ro) + .9 * ez(0, 2, u) * 0, modus='schwimm', t=t, welle=(.34, 8, .72), hals=(.15, .5 * sin(ro * .5)), kopf=(-.1, .3 + .3 * sin(ro), .3 * sin(ro)), jaw=.15 + .85 * ez(0, .15, b), bein=[(.95 + .3 * sin(t * 9), -.5, .7), (.55 + .25 * sin(ro), -.2, .3)] if b > -.3 else None, biege=.18 * sin(ro))
    an = S.welt(A3(S.f.ANK) * (1, -1, 1), (0, -1, 1)); K.pose(U, yaw=-.45 + .10 * sin(ro), pitch=-.30, roll=ro, modus='schwimm', t=t, welle=(.30, 8, .8), jaw=.95 - .72 * ez(-.02, .10, b), an=an + (1 - v) * A3(5.5, -3.2, -2.0)); BL[0].knall(an, b, 4.5, .05); BL[1].strom(lambda s: U + A3(-1.5 + 1.8 * cos(s * 5), -1.6 + 1.2 * sin(s * 5), -.6), t, 1.3, 1.6, .065 * ez(r, r + .4, t) + .001); BL[2].strom(lambda s: S.welt(S.f.kh((.3, 0, S.f.ZC))), t, 1.1, .4, .04 * ez(0, .2, b) + .001)
    e = ez(0, D, t); ansehen(U + A3(mix(-2.6, -1.8, e), mix(-13.6, -12.6, e), mix(.2, -.4, e)), U + A3(1.2, -.6, .1), 27, .05 * ez(r, r + .5, t), 9, t); schweb(t)
def s11(t, D):  # Krallen in den Bauch
    q, l = WZ(11, 'krallen') + .12, WZ(11, 'loslässt') - .25; W.stimmung('unten'); form(1, 1, 1); b = t - q; k = lambda c: ez(c - .45, c - .12, t) - ez(c - .12, c + .04, t); h1 = max(k(q), k(q + .95)); d_ = ez(l, l + 1.0, t); st = wack(b, 1, 5) + wack(b - .95, 1, 5)
    S.pose(U + A3(1.0, .6, 1.35 + .1 * sin(t * 2)), yaw=.18, pitch=.16 - .18 * d_, modus='schwimm', t=t, welle=(.22, 5, .72), hals=(-.02, .05), kopf=(.30 - .2 * d_, .12 * sin(t * 2), 0), jaw=.35 + .45 * h1, arm=[(-.35 - .75 * h1 + .35 * st, -.35 - .5 * h1, -.2)] * 2, bein=[(.8, -.4, .6), (.35, -.25, .2)])
    H = (S.welt((3.9, .64, .45), (1, 1, 3)) + S.welt((3.9, -.64, .45), (1, -1, 3))) / 2; HR = getattr(s11, 'r', None)
    if HR is None: S0 = Wesen.pose(S, U + A3(1.0, .6, 1.35), yaw=.18, pitch=.16, modus='schwimm', t=0, arm=[(-.35, -.35, -.2)] * 2, nur=True); s11.r = HR = (S.welt((3.9, .64, .30), (1, 1, 3)) + S.welt((3.9, -.64, .30), (1, -1, 3))) / 2; return s11(t, D)
    K.pose(U, yaw=pi + .30, pitch=-.10 + .35 * d_, roll=pi + .22 * sin(t * 5) * (1 - d_) + .4 * st * .3, modus='schwimm', t=t, welle=(.28, 6, .8), jaw=.35 + .75 * ez(-.02, .12, b), kopf=(-.1 * st, .2 * sin(t * 4), 0), bein=[(.3 * sin(t * 10), .2, .2), (-.3 * sin(t * 10), .2, .2)], arm=[(.3 * sin(t * 11), .1, .1), (-.3 * sin(t * 11), .1, .1)], an=HR + A3(0, 0, -.05 - .22 * st) + d_ * A3(-2.2, -2.6, -3.6), an_p=(4.3, 0, K.f.ZC - .50))
    [BU.setze(HR + A3(.5 * sin(i * 2.3) * (1 + max(b, 0) * .5), .4 * cos(i * 1.9), .1 + .25 * max(b, 0) * (i % 3) * .5), .5 + .5 * min(2, max(b, 0)), .42 * ez(0, .4, b) * (1 - ez(1.6, 2.8, b)), ca) for i in range(8)]; BL[0].knall(HR, b, 4.0, .045); BL[1].knall(HR, b - .95, 4.0, .045); BL[2].strom(lambda s: K.welt(KM_()), t, 1.3, .5, .05); e = ez(0, D, t); ansehen(U + A3(mix(-6.6, -7.4, e), mix(-7.8, -8.4, e), mix(1.2, .8, e)), U + A3(-1.6, 0, mix(.9, .3, d_)), mix(31, 28, e), .07 * st, 9, t); schweb(t)
def s12(t, D):  # Am Ufer greift es noch einmal an
    q, m = WZ(12, 'greift') - .1, WZ(12, 'aufgerissenem') - .3; W.stimmung('abend'); form(1, 1, 1); b = t - q; v = ez(-.2, D - q - .45, b); S.pose((-6.2 - .9 * ez(m - .3, m + .6, t), 2.6, 0), yaw=pi - .25, weg=.9 * ez(m - .3, m + .6, t), geh=ez(m - .3, m, t) * (1 - ez(m + .5, m + .8, t)), hals=(.42, .10), kopf=(.18, .15, 0), jaw=.2 + .35 * ez(m, m + .4, t), schwanz=(.3 + .2 * sin(t * 1.5), .02), t=t)
    x = 13.5 - 7.6 * v; (K.pose((x, -.6, mix(.1, 1.05, ez(0, .7, b))), yaw=-.32, weg=max(0, b) * 2.6, t=t, geh=1., jaw=.15 + 1.05 * ez(m - .1, m + .35, t), kopf=(-.22 * ez(m - .1, m + .4, t), .10 * sin(t * 6), 0), schwanz=(.25 * sin(t * 6), 0), pitch=-.16 * ez(0, .7, b)) if b > -.15 else None); SP[0].fontaene((6.2, 0), b, 4.5, 6.0, 1.2, .06); SP[1].fontaene((5.0, .8), b - .45, 3.6, 4.6, 1., .055); SP[2].fontaene((4.6, -1.6), b - .7, 3.2, 4., .9, .055); nass([(6.2, 0, b, .3), (5.0, .5, b - .45, .25), (4.6, -1.4, b - .7, .2)]); e = ez(0, D, t); ansehen((mix(3.4, 2.6, e), mix(-9.6, -7.9, e), mix(2.4, 1.7, e)), (mix(2.0, 1.3, e), .4, mix(1.5, 1.45, e)), 27, .02 * ez(q, q + .5, t), 9, t)
def drohen(t, k, x=-1.6, y=2.2, yaw=1.25 + pi / 2, **kw): S.pose((x, y, 0), yaw=yaw, hals=(mix(.35, .62, k), mix(0, .35, k)), kopf=(mix(.15, .02, k), mix(.1, .55, k), 0), jaw=kw.pop('jaw', .2 + .8 * k), schwanz=(.25 * sin(t * 1.4), .03), t=t, **kw)
def s13(t, D):  # Das Segel
    a, r = WZ(13, 'segel') - .35, WZ(13, 'plötzlich'); W.stimmung('abend'); k = auf(a, a + 1.5, t); form(1, 1, 1, max(0, k) * (1 + .05 * sin(t * 30) * exp(-3 * abs(t - r)))); g = ez(a, a + 1.4, t); drohen(t, g, -1.6, 1.6, yaw=2.58, geh=0, jaw=.15 + .75 * ez(r - .1, r + .3, t)); z = ez(r, r + .8, t); K.pose((10.0 + .7 * z, -2.6, .95 - .25 * z), yaw=.10, t=t, geh=.5 * z, weg=-.7 * z, jaw=mix(.95, .25, z), kopf=(-.05, .05 * sin(t * 2), 0), schwanz=(.2 * sin(t * 2), 0)); K.weg() if t < r - 1.2 and False else None
    e = ez(0, D, t); f = ez(a - .3, a + 1.4, t); ansehen(mix(A3(3.6, -9.0, 2.2), A3(2.4, -15.2, 1.7), f) + A3(.6 * e, 0, 0), mix(A3(-1.6, 1.0, 3.0), A3(1.0, 0, 2.5), f), mix(31, 30, f), wack(t - r, .05), 9, t)
def s14(t, D):  # Krokodil flieht
    f = WZ(14, 'flieht') - .3; W.stimmung('abend'); form(1, 1, 1, 1); b = max(0, t - f); x = -.4 + 1.2 * b + .30 * b * b; g = ez(.2, .9, b); sx = -7.0 + .75 * t; S.pose((sx, 1.3, 0), yaw=pi - .10, weg=.75 * t, geh=.8, hals=(.38, -.05), kopf=(.10, .05 * sin(t * 2), 0), jaw=.35 + .65 * ez(f, f + .4, t) * (.8 + .2 * sin(t * 9)), schwanz=(.2 * sin(t * 1.5), .03), t=t); dr = ez(f - .5, f + .5, t); K.pose((x, -1.7, 0), yaw=mix(.15, pi + .12, dr), t=t, weg=3.2 * b, geh=min(1, b * 2 + .2), jaw=.35 * (1 - dr) + .08, kopf=(0, .15 * sin(t * 7), 0), schwanz=(.3 * sin(t * 8), 0)); q = f + .75; SP[0].fontaene((5.2, -1.7), t - q, 4., 5.5, 1.1, .06); SP[1].fontaene((6.6, -1.7), t - q - .4, 4.4, 5.5, 1.2, .06); SP[2].fontaene((8.2, -1.7), t - q - .8, 3.6, 4.5, 1.1, .055); nass([(5.2, -1.7, t - q, .3), (6.6, -1.7, t - q - .4, .3), (8.2, -1.7, t - q - .8, .25)]); [dampf((x + 1.2 * c, -1.7, .1), b - .2 - .3 * i, 5, .35, .7, B=STB, v=.8, d=1.2, seed=i) for i, c in enumerate((0, 1, 2)) if b < 2]
    e = ez(0, D, t); ansehen((mix(9.4, 10.2, e), mix(-8.0, -7.6, e), mix(1.2, 1.5, e)), (mix(-.4, 1.0, e), 0, mix(2.2, 2.0, e)), 29, .0, 9)
def s15(t, D):  # Auftritt
    a = WZ(15, 'spinosaurus') - .15; W.stimmung('abend'); k = ez(a - .25, a + .35, t); form(1, 1, 1, 1); S.pose((-1.5, 1.6, 0), yaw=.22, hals=(mix(.34, .55, k), .10 - .1 * k), kopf=(mix(.20, -.05, k), .15 * (1 - k) + .15, .04 * sin(t * 40) * k), jaw=mix(.10, 1.1, k), schwanz=(.25 * sin(t * 1.4), .04), t=t, geh=0, arm=[(-.25 * k, -.3 * k, 0)] * 2); dampf((-4, .5, .15), t - a, 10, .35, 1.4, B=STB, v=2.4); e = ez(0, D, t); ansehen((mix(-13.6, -12.8, e), mix(-13.2, -12.6, e), mix(1.5, 1.3, e)), (-4.9, .4, 2.9), 28, wack(t - a, .06, 2), 9, t)
SZ = [globals()[f's{i}'] for i in range(16)]; WEG = [S, K, LP, RI, *SP, *FI]; HS_ = S.teile[0]['o'].data.materials[0]
def bild(k, t, p, nur=False):
    [o.weg() for o in WEG]; [b.neu() for b in (DA, BU, STB, SM)]; [setattr(b.o, 'hide_render', True) for b in BL]; KT['aus'] = True; S.teile[0]['o'].data.materials[0] = HS_
    T = ST_[k] + t; W.time(T); W.welle(); SZ[k](t, DUR[k]); cl = A3(ca.location)
    for o in W.sch: o.hide_render = bool(np.hypot(*(A3(o.location)[:2] - cl[:2])) < 3)
    nah = np.hypot(*(W.gp - cl[:2]).T) < 2.3
    for i in np.nonzero(nah != W.gw)[0]: W.gras[i].hide_render = bool(nah[i])
    W.gw = nah
    for o, q in zip(W.kraut, W.kp): o.hide_render = bool(np.hypot(*(q + (UX * 0, 0) - cl[:2])) < (4.4 if k == 8 else 2.6))
    for B in (DA, BU, STB, SM):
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
