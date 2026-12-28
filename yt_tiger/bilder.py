# 3D-Bilder des Entwurfs: python bilder.py <rest> <mod> (läuft im Ordner tiger2)
import sys, os; HIER = os.path.abspath(os.path.dirname(__file__)); r_, m_ = int(sys.argv[1]), int(sys.argv[2]); os.chdir(HIER + '/../tiger2'); sys.path[:0] = ['.', HIER]
from text import K as TX, BK, nb; sys.argv = ['film.py', 'n']; exec(open('film.py').read()); R = bpy.context.scene.render; R.resolution_x, R.resolution_y = 640, 360; OUT = HIER + '/build/b'; os.makedirs(OUT, exist_ok=True)
def richtung(X): v = X.kopfp(0.) - X.kopfp(1.); v[2] = 0; v /= np.linalg.norm(v) + 1e-9; s = A3(-v[1], v[0], 0); return v, (s if s[1] < 0 else -s)
def kam(n, e):
    X = K if n == 'kind' else T; v, s = richtung(X); c = X.welt((1.9, 0, .60)); h = X.kopfp(.45); g = lambda p: (p.__setitem__(2, max(p[2], W.h(p[0], p[1]) + .22)), p)[1]
    if n in ('kopf', 'kind'): q = X.sc if n == 'kind' else 1.; look(ca, g(h + v * 1.2 * q + s * (2.2 - .4 * e) * q + A3(0, 0, .18)), h - v * .15 * q, 42, 0, 6)
    elif n == 'front': look(ca, g(h + v * (3.0 - .5 * e) + s * .7 + A3(0, 0, .10)), h + A3(0, 0, -.12), 45, 0, 6)
    elif n == 'profil': look(ca, g(c + s * (5.0 - .5 * e) + A3(0, 0, .25)), c, 34, 0, 8)
    elif n == 'seite': look(ca, g(c + s * 4.6 + v * (1.6 - e) + A3(0, 0, -.1)), c + v * .4, 32, 0, 8)
    elif n == 'weit': look(ca, g(c + s * (9. - e) + v * 2 + A3(0, 0, 1.6)), c + A3(0, 0, .5), 30, 0, 9)
    elif n == 'pfote': p = pfote(-1 if s @ (pfote(-1) - pfote(1)) > 0 else 1); look(ca, g(p + v * (1.5 - .2 * e) + s * 1.5 + A3(0, 0, .12)), p + A3(0, 0, .05), 42, 0, 6)
    elif n == 'maul': look(ca, h + v * .95 + s * 1.75 + A3(0, 0, .02), h + v * .12 + A3(0, 0, -.08), 58, 0, 14)
    elif n == 'maulvorn': look(ca, h + v * 1.9 + s * .5 + A3(0, 0, .12), h + v * .1 + A3(0, 0, -.12), 62, 0, 14)
    elif n == 'gesicht': look(ca, h + v * 2.1 + s * .75 + A3(0, 0, .06), h + A3(0, 0, -.02), 58, 0, 14)
    elif n == 'hinten': look(ca, h - v * 1.7 + s * .9 + A3(0, 0, .75), h - v * .1 + A3(0, 0, .02), 55, 0, 14)
    if n in ('maul', 'maulvorn', 'gesicht', 'hinten'): return
def grasweg(k):  # Gras zwischen Kamera und Tier ausblenden
    if not W.an: return
    a = np.array(ca.location)[:2]
    for X, hoehe in ((T, .9), (K, .5)) if k == 12 else ((T, .9),):
        for x_ in (.2, 1.6, 3.2):
            b = X.welt((x_, 0, .5))[:2]; q = W.hp - a; d_ = b - a; u = np.clip(q @ d_ / (d_ @ d_), 0, .93); weg = np.hypot(*(q - u[:, None] * d_).T) < hoehe * (1.05 - .6 * u)
            for o, w_ in zip(W.hoch, weg): o.hide_render = True if w_ else o.hide_render
FO = {}; GZ = [None]
def grau(q):  # Rohling: Fell ohne Farbe
    if GZ[0] == q or (GZ[0] is None and q == 0): return
    GZ[0] = q
    for i_, Q in enumerate(T.teile):
        if Q['n'] not in ('haut', 'fell'): continue
        a = Q['o'].data.attributes['fa']; f = 'color' if 'COLOR' in a.data_type else 'vector'; c_ = 4 if f == 'color' else 3
        if i_ not in FO: x = np.empty(len(a.data) * c_, 'f4'); a.data.foreach_get(f, x); FO[i_] = x.reshape(-1, c_)
        x = FO[i_][:len(a.data)].copy(); L = x[:, :3].mean(1, keepdims=True) * np.array([[.52, .50, .46]]); x[:, :3] = x[:, :3] * (1 - q) + L * q; a.data.foreach_set(f, x.ravel()); Q['o'].data.update_tag()
def zeigteile(s, wachs={}):  # fehlende Bauteile verstecken, neue wachsen lassen
    for Q in T.teile:
        ab = dict(ballen=3, kralle=4, zahn=5, schnurr=7).get(Q['n'])
        if ab is None: continue
        if s < ab: Q['o'].hide_render = True; continue
        q = wachs.get(Q['n'])
        if q is not None and Q['n'] in ('zahn', 'kralle'): me = Q['o'].data; x = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', x); x = x.reshape(-1, 49, 3); b = x[:, :8].mean(1, keepdims=True); x = b + (x - b) * max(q, .001); me.vertices.foreach_set('co', x.ravel()); me.update()
        elif q is not None: Q['o'].hide_render = q < .5
def studio(was, kam_, e, s, p):  # Bauplan-Aufnahme: nur das Tier, durchsichtiger Hintergrund
    g = 1. if was == 'glanz' else ez(.25, .65, e); W.stimmung('hell'); T.flecken(was == 'ohren' or s >= 11); T.gross = mix(.72, 1., g) if was == 'koerper' else .72 if s < 1 else 1.; grau(1 - g if was == 'orange' else 1. if s < 2 and was != 'streifen' else 0.)
    Tier.farbe(T, (g if was == 'ohren' else 1.) if s >= 11 else g if was == 'streifen' else 1. if s >= 2 else 0.); T.krall = 1.; T.ballen = max(.03, g) if was == 'ballen' else 1.; T.bauch = g if was == 'bauch' else 0.
    yaw = {'profil': .15, 'kopf': .45, 'maul': .2, 'maulvorn': .8, 'gesicht': .8, 'hinten': .2}.get(kam_, .2) + (.9 - 1.8 * e if was == 'dreh' else .12 * e); k = dict(yaw=yaw, t=e * 3, hals=(.22, 0), kopf=(.03, 0, 0), jaw=.04, schwanz=(-.35, 0), wedel=.2)
    if was in ('zahnlos', 'zaehne', 'offen'): k['jaw'] = 1.0
    if was == 'zunge': k['jaw'] = .9
    if was == 'zubeissen': k['jaw'] = 1.05 * abs(math.cos(e * math.pi * 2.5))
    if was == 'sprung': u = ez(.2, .5, e) * (1 - ez(.6, .95, e)); k.update(tief=.32 * u, krumm=.04 * u)
    if kam_ == 'pfote':
        T.krall = g if was == 'krallen' else (.5 + .5 * math.cos(e * 4 * math.pi)) if was == 'huelle' else 1.; k = dict(yaw=pi - .25, t=0, tief=.10, hals=(.10, 0), kopf=(.25, -.1, 0), schwanz=(-.3, 0), arm=[None, tuple(A3(*PF))])
    T.pose(O(-2.2 if kam_ == 'pfote' else 0, 0), **k)
    if kam_ == 'pfote': c = pfote(-1); look(ca, O(.95 - .1 * e, -1.15, .34), c + A3(-.05, .05, .02), 62, 0, 14)
    else: kam(kam_, 0); ca.data.lens = 50 if kam_ == 'profil' else ca.data.lens
    zeigteile(s, {'zaehne': dict(zahn=g), 'krallen': dict(kralle=g), 'schnurr': dict(schnurr=g), 'augen': dict(schnurr=0)}.get(was, {})); T.krall = 0.; T.bauch = 0.
    mein = {Q['o'].name for Q in T.teile} | {o.name for o, _ in T.auge}; alt = [(o, o.hide_render) for o in bpy.context.scene.objects]; [setattr(o, 'hide_render', True) for o, _ in alt if o.type not in ('LIGHT', 'CAMERA') and o.name not in mein]
    R.film_transparent = True; R.image_settings.file_format = 'PNG'; R.image_settings.color_mode = 'RGBA'; bpy.context.view_layer.update(); shot(p); R.film_transparent = False; R.image_settings.file_format = 'JPEG'; R.image_settings.color_mode = 'RGB'; [setattr(o, 'hide_render', q) for o, q in alt]
    if was in ('augen', 'glanz'):  # Augen leuchten auf
        im = Image.open(p).convert('RGBA'); A = np.asarray(im, float).copy(); Y, X = np.mgrid[:im.height, :im.width]
        for o, _ in T.auge: q = wc(bpy.context.scene, ca, o.matrix_world.translation); R2 = np.hypot(X - q.x * im.width, Y - (1 - q.y) * im.height); A[..., :3] += (g * np.array((90, 255, 190)) * (.8 * np.exp(-(R2 / 5)**2) + .22 * np.exp(-(R2 / 13)**2))[..., None])
        Image.fromarray(np.clip(A, 0, 255).astype('u1')).save(p)
JOBS = [(i, k[2], j) for i, k in enumerate(TX) for j in range(nb(k[2]))]; JOBS = [J_ for J_ in JOBS if J_[0] % m_ == r_]; JOBS.sort(key=lambda x: (x[2] > 0, x[0], x[2]))
for i, b, j in JOBS:
    s = TX[i][3]; stu = b[0] == 'st'; p = f'{OUT}/{BK[i]}_{j:03d}.' + ('png' if stu else 'jpg')
    if os.path.exists(p): continue
    e = j / max(1, nb(b) - 1); tmp = f'{OUT}/tmp{r_}.' + ('png' if stu else 'jpg')
    if stu:
        for o in (T, T2, K, D1, D2): o.weg()
        studio(b[1], b[2], e, s, tmp)
    else:
        k = b[1]; t = (b[2] + (b[3] - b[2]) * e) * DUR[k]; T.gross = .72 if s < 1 else 1.; grau(1. if s < 2 else 0.); T.farbe = lambda q, s=s, k=k: Tier.farbe(T, 0 if s < 2 else (q if s >= 11 else 0) if k == 13 else 1); bild(k, t, None, True)
        (AT.neu(), kam(b[4], e)) if b[4] else None; zeigteile(s); grasweg(k); bpy.context.view_layer.update(); shot(tmp); nach(k, t, tmp) if k != 8 else None
        if len(b) > 6: A = np.asarray(Image.open(tmp).convert('RGB'), float) / 255; A = A**1.25 * np.array((.42, .60, .92)); Image.fromarray((np.clip(A, 0, 1) * 255).astype('u1')).save(tmp, quality=92)
    os.replace(tmp, p); print('bild', i, j, flush=True)
print('fertig', flush=True)
