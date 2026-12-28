# Anakonda zum Zusammenbauen: Schädel mit beweglichen Kieferhälften, Wirbel, Rippen, Muskelstränge, Luftröhre, Schuppenhaut.
# Körper: Punkte (s, y, z) entlang einer Kurve, s = 0 am Nacken; Kopf blickt nach -x. Maße: Kopf .62, Länge 10.
import sys, os; sys.path[:0] = ['../rex', '../hai', '../elefant']; from tier import *; import tier; from form import cap, ell, smin, smax, mesh
LG = 10.; KP = 1.25  # Kopfgröße
def rad(s): return np.interp(s, [0, .25, .7, 1.6, 3.2, 5.0, 6.8, 8.2, 9.2, 9.8, 10.], [.125, .118, .150, .215, .275, .290, .250, .170, .095, .040, .008])
# ---------------------------------------------------------------- Kopf (Distanzfelder, Kopfmaß: Nacken x = 0, Schnauze x = -.62)
OK = A3([(-.565, .040, .012), (-.50, .078, .002), (-.40, .106, -.004), (-.28, .124, -.002), (-.16, .130, .010)]); GF = A3([(-.47, .022, .012), (-.36, .036, .006), (-.24, .052, .002), (-.12, .085, -.002), (-.03, .118, -.012)])
UK = A3([(-.010, .140, -.045), (-.12, .150, -.050), (-.25, .143, -.062), (-.38, .112, -.066), (-.49, .066, -.062), (-.57, .020, -.054)]); GELENK = UK[0]; STAB = A3(-.045, .085, .085)
def kette(X, Y, Z, P, r, k=.01):
    d = 9
    for i in range(len(P) - 1): d = smin(d, cap(X, Y, Z, P[i], P[i + 1], r[i], r[i + 1]), k) if i else cap(X, Y, Z, P[0], P[1], r[0], r[1])
    return d
def f_schaedel(X, Y, Z):
    A = np.abs(Y); h = cap(X, Y, Z, (-.02, 0, .062), (-.26, 0, .080), .052, .062); h = smin(h, ell(X, A, Z, (-.17, .030, .066), (.10, .045, .042)), .02); h = smin(h, cap(X, A, Z, (-.27, .020, .088), (-.42, .026, .080), .038, .034), .025); h = smin(h, cap(X, A, Z, (-.42, .022, .076), (-.555, .016, .046), .032, .022), .02); h = smin(h, ell(X, A, Z, (-.575, .014, .022), (.028, .036, .022)), .02)
    h = smin(h, cap(X, A, Z, (-.255, .050, .108), (-.262, .108, .080), .016, .013), .012); h = smin(h, cap(X, A, Z, (-.262, .108, .080), (-.275, .116, .022), .013, .011), .010); h = smin(h, cap(X, A, Z, (-.40, .045, .095), (-.405, .098, .028), .020, .015), .015)   # Augenring
    h = smin(h, cap(X, Y, Z, (-.02, 0, .108), (-.24, 0, .135), .008, .012), .014); h = smax(h, -ell(X, A, Z, (-.52, .036, .062), (.036, .016, .014)), .008); return smin(h, cap(X, Y, Z, (.01, 0, .045), (.05, 0, .045), .034, .026), .02)
def f_ober(X, Y, Z): return kette(X, Y, Z, OK + (0, 0, .012), [.018, .023, .024, .021, .012], .012)
def f_gaumen(X, Y, Z): return kette(X, Y, Z, GF + (0, 0, .010), [.010, .013, .014, .016, .010], .01)
def f_unter(X, Y, Z): d = kette(X, Y, Z, UK, [.022, .026, .027, .024, .020, .015], .012); return smin(d, ell(X, Y, Z, (-.15, .150, -.020), (.055, .012, .030)), .015)
def f_hkopf(X, Y, Z):  # Haut: Oberkopf
    A = np.abs(Y); h = ell(X, A, Z, (-.20, .055, .055), (.24, .125, .090)); h = smin(h, cap(X, A, Z, (-.30, .050, .055), (-.55, .036, .036), .080, .046), .06); h = smin(h, cap(X, A, Z, (-.05, .02, .02), (.12, .0, .0), .110, .095), .06); h = smin(h, ell(X, A, Z, (-.355, .088, .092), (.050, .034, .032)), .02)
    h = smax(h, -(Z + .022 + .02 * np.clip((-X - .3) / .3, 0, 1) * 0), .012) if True else h; h = smax(h, -ell(X, A, Z, (-.572, .040, .052), (.012, .012, .010)), .006); return h
def f_hunter(X, Y, Z):  # Haut: Unterkiefer
    A = np.abs(Y); h = ell(X, A, Z, (-.18, .055, -.035), (.24, .115, .060)); h = smin(h, cap(X, A, Z, (-.28, .050, -.040), (-.535, .026, -.034), .062, .034), .05); h = smin(h, cap(X, A, Z, (-.05, .02, -.02), (.12, 0, 0), .100, .095), .05); return smax(h, Z + .024, .010)
def f_wirbel(X, Y, Z):  # Einheit: Abstand 1
    A = np.abs(Y); h = cap(X, Y, Z, (-.38, 0, 0), (.38, 0, 0), .27, .30); h = smin(h, cap(X, Y, Z, (.42, 0, 0), (.56, 0, 0), .20, .14), .05); h = smin(h, ell(X, A, Z, (0, .0, .36), (.46, .34, .16)), .12); h = smin(h, cap(X, A, Z, (-.30, .30, .34), (.32, .44, .30), .13, .13), .10)
    h = smin(h, smax(np.abs(Y) - .055, ell(X, Y, Z, (.12, 0, .62), (.34, .3, .36)), .04), .06); return smin(h, cap(X, A, Z, (-.05, .28, .02), (-.05, .44, -.04), .13, .11), .08)
def bau():
    B = dict(schaedel=(f_schaedel, (-.66, -.17, -.05), (.12, .17, .19), .0042), ober=(f_ober, (-.62, 0, -.05), (-.1, .19, .08), .004), gaumen=(f_gaumen, (-.52, 0, -.05), (.02, .16, .06), .004), unter=(f_unter, (-.63, -.02, -.13), (.05, .21, .05), .004), hkopf=(f_hkopf, (-.70, -.22, -.12), (.16, .22, .20), .0052), hunter=(f_hunter, (-.70, -.22, -.17), (.16, .22, .06), .0052), wirbel=(f_wirbel, (-.8, -.8, -.5), (.9, .8, 1.15), .10)); out = {}
    for n, (f, lo, hi, h) in B.items(): v, fa = mesh(f, lo, hi, h); out[n + '_v'] = v.astype(np.float32); out[n + '_f'] = fa.astype(np.int32); print(n, len(v), flush=True)
    np.savez('build/schlange.npz', **out)
# ---------------------------------------------------------------- Kurve
class Kurve:
    def __init__(s, P, n=700):  # Stützpunkte vom Nacken zum Schwanz (Mittellinie); hinten gerade verlängert
        P = A3(P); W = crw(len(P), n); Q = W @ P; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]
        if d[-1] < LG + .1: e = Q[-1] - Q[-2]; e /= np.linalg.norm(e); Q = np.r_[Q, [Q[-1] + e * (LG + .2 - d[-1])]]; d = np.r_[d, LG + .2]
        s.u = np.linspace(-.3, LG, 900); s.P = np.stack([np.interp(np.maximum(s.u, 0), d, Q[:, i]) for i in range(3)], -1); k = np.exp(-.5 * (np.arange(-24, 25) / 9.)**2); k /= k.sum(); s.P = np.stack([np.convolve(np.pad(s.P[:, i], 24, 'reflect', reflect_type='odd'), k, 'valid') for i in range(3)], -1)
        T = np.gradient(s.P, axis=0); T[s.u < .02] = T[np.searchsorted(s.u, .02)]; T /= np.linalg.norm(T, axis=1)[:, None]; s.P[s.u < 0] = s.P[np.searchsorted(s.u, 0)] + (s.u[s.u < 0] - s.u[np.searchsorted(s.u, 0)])[:, None] * T[0]; s.T = T
        up = np.zeros((len(T), 3)); up[0] = A3(0, 0, 1) - T[0] * T[0, 2]
        for i in range(1, len(T)): w = up[i - 1] * .985 + A3(0, 0, .015); up[i] = w - T[i] * (w @ T[i]); up[i] /= np.linalg.norm(up[i]) + 1e-9
        s.N = up; s.N[0] /= np.linalg.norm(s.N[0]); s.B = np.cross(s.N, T)
    def an(s, x, A): return np.stack([np.interp(x, s.u, A[:, i]) for i in range(3)], -1)
    def mitte(s, q): return s.an(q, s.P) + np.minimum(np.asarray(q) + .3, 0)[:, None] * s.T[0]
    def biege(s, q, y, z): return s.mitte(q) + s.an(q, s.B) * y[:, None] + s.an(q, s.N) * z[:, None]
    def rahmen(s, q=0.): M = np.eye(4); M[:3, 0] = s.an(q, s.T); M[:3, 1] = s.an(q, s.B); M[:3, 2] = s.an(q, s.N); M[:3, 3] = s.an(q, s.P); return M
def m_schuppen(W, name, kopf=False):  # Schuppen, dunkle Flecken; 'auf' = gewachsen, 'dehn' = Haut zwischen den Schuppen
    m, t = neu(name); q = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(attr(t, 'sth').outputs['Vector'], q.inputs[0]); s, th, b = q.outputs; r = attr(t, 'sth').outputs['Vector']; dv = nd(t, 'ShaderNodeValue'); dv.name = 'dehn'; dv.outputs[0].default_value = 0.; d_ = mth(t, 'MULTIPLY', dv.outputs[0], attr(t, 'beule').outputs['Fac'])
    A, B = (26., 15.) if not kopf else (30., 9.)   # Reihen je Meter, Schuppen je halbem Umfang; versetzte Rauten = zwei schräge Raster
    u, v = mth(t, 'MULTIPLY', s, A), mth(t, 'MULTIPLY', th, B); p1, p2 = mth(t, 'ADD', u, v), mth(t, 'SUBTRACT', u, v); f = lambda x: mth(t, 'ABSOLUTE', mth(t, 'SUBTRACT', mth(t, 'FRACT', x), .5)); e = mth(t, 'SUBTRACT', .5, mth(t, 'MAXIMUM', f(p1), f(p2)))   # 0 = Rand, .5 = Mitte
    kiel = mth(t, 'FRACT', p1); id_ = vek(t, mth(t, 'FLOOR', p1), mth(t, 'FLOOR', p2)); wn = nd(t, 'ShaderNodeTexWhiteNoise'); t.links.new(id_, wn.inputs[0]); z_ = wn.outputs['Value']; bau_ = rng_(t, b, .34, .24)   # Bauch: breite Querschilder
    eb = mth(t, 'SUBTRACT', .5, f(mth(t, 'MULTIPLY', s, 15.))); e = mixc(t, bau_, vek(t, e, e, e), vek(t, eb, eb, eb)); e_ = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(e, e_.inputs[0]); e = e_.outputs[0]
    n1 = noise(t, r, 3., 4, .6); c = mixc(t, rng_(t, n1, .3, .7), (.085, .098, .022), (.165, .150, .040)); yl = mixc(t, n1, (.42, .32, .10), (.50, .42, .18))
    def flecken(per, br, th0, tb, off): x = mth(t, 'SUBTRACT', mth(t, 'FRACT', mth(t, 'ADD', mth(t, 'DIVIDE', s, per), off)), .5); y = mth(t, 'SUBTRACT', mth(t, 'ABSOLUTE', th) if th0 > .15 else th, th0); dd = mth(t, 'ADD', mth(t, 'POWER', mth(t, 'DIVIDE', x, br), 2.), mth(t, 'POWER', mth(t, 'DIVIDE', y, tb), 2.)); return mth(t, 'ADD', dd, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', noise(t, r, 6., 3), .5), .7))
    sg = mth(t, 'MULTIPLY', mth(t, 'SIGN', th), .25); c = mixc(t, rng_(t, b, .46, .22), c, yl)
    if not kopf:
        f1 = flecken(.52, .30, .13, .17, 0.); f1b = flecken(.52, .30, -.13, .17, .5); f2 = flecken(.40, .30, .52, .105, .2); fl = mth(t, 'MINIMUM', f1, f1b); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, f2, 1.9, 1.5), .75), c, (.40, .27, .06)); c = mixc(t, rng_(t, f2, 1.0, .8), c, (.012, .011, .008)); c = mixc(t, rng_(t, fl, 1.1, .85), c, (.014, .013, .009))
    else: st = mth(t, 'ABSOLUTE', mth(t, 'SUBTRACT', b, mth(t, 'ADD', .54, mth(t, 'MULTIPLY', s, .25)))); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, st, .075, .05), rng_(t, s, .34, .42)), c, (.014, .012, .009))
    c = mixc(t, mth(t, 'MULTIPLY', z_, .28), c, (.05, .045, .015)); rand = rng_(t, mth(t, 'SUBTRACT', e, mth(t, 'MULTIPLY', d_, mth(t, 'ADD', .045, mth(t, 'MULTIPLY', rng_(t, noise(t, r, 4.5, 3, .6), .38, .68), .10)))), .07, .0); rv = nd(t, 'ShaderNodeValue'); rv.name = 'riss'; rv.outputs[0].default_value = 0.; haut = mixc(t, dv.outputs[0], (.018, .016, .010), mixc(t, rv.outputs[0], (.50, .34, .20), mixc(t, noise(t, r, 30., 3), (.20, .006, .005), (.42, .030, .018)))); c = mixc(t, rand, c, haut)
    bf = nd(t, 'ShaderNodeNewGeometry').outputs['Backfacing']; mu = mth(t, 'MAXIMUM', bf, attr(t, 'mund').outputs['Fac']); c = mixc(t, mu, c, mixc(t, noise(t, r, 14., 4, .6), (.50, .130, .115), (.72, .30, .25)))
    h = mth(t, 'POWER', rng_(t, mth(t, 'SUBTRACT', e, mth(t, 'MULTIPLY', d_, mth(t, 'ADD', .045, mth(t, 'MULTIPLY', rng_(t, noise(t, r, 4.5, 3, .6), .38, .68), .10)))), .0, .26), .6); p = pbr(t, c, mixc(t, rand, (.26,) * 3, (.7,) * 3), bump(t, mth(t, 'MULTIPLY', h, mth(t, 'SUBTRACT', 1., mu)), .8, .012), .35, .5)
    val = nd(t, 'ShaderNodeValue'); val.name = 'auf'; val.outputs[0].default_value = 1.; x = mth(t, 'ADD', mth(t, 'DIVIDE', mth(t, 'ADD', s, .7), 10.7), mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', noise(t, r, 5., 3), .5), .05)); k = mth(t, 'SUBTRACT', mth(t, 'MULTIPLY', val.outputs[0], 1.06), x); al = mth(t, 'GREATER_THAN', k, 0.); t.links.new(mth(t, 'MULTIPLY', rng_(t, k, .012, .0), 4.), p.inputs['Emission Strength']); p.inputs['Emission Color'].default_value = (1, .72, .25, 1)
    ts = nd(t, 'ShaderNodeBsdfTransparent'); mx = nd(t, 'ShaderNodeMixShader'); t.links.new(al, mx.inputs[0]); t.links.new(ts.outputs[0], mx.inputs[1]); t.links.new(W.dunst(t, p.outputs[0]) if hasattr(W, 'dunst') else p.outputs[0], mx.inputs[2])
    if hasattr(W, 'dunst'): t.links.new(mx.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0])
    else: W.finish(t, mx.outputs[0])
    return m
def reg(o, n, v): o.material_slots[0].material.node_tree.nodes[n].outputs[0].default_value = v
def zahnreihe(P, n, l, r, ab=-1, u0=.02, u1=.92):  # rückwärts gebogene Haken entlang einer Leiste
    W = crw(len(P), 60) @ P; L = []
    for u in np.linspace(u0, u1, n):
        b = A3([np.interp(u, np.linspace(0, 1, 60), W[:, i]) for i in range(3)]); k = l * (1.15 - .55 * abs(u - .15)); q = np.linspace(0, 1, 7)[:, None]; L.append((b + (0, 0, -ab * .006) + q * (0, 0, ab * k) + q**1.9 * (k * .85, 0, ab * k * -.12), r * (1 - .93 * q[:, 0]**1.3), (0, 1, 0), 1.))
    return L
class Schlange:
    def __init__(s, W, haut=True):
        s.W = W; q = np.load('build/schlange.npz'); mk, mz, mm = m_knochen(W), m_zahn(W), m_muskel(W); hol = lambda n, sd=1: (q[n + '_v'].astype(float) * (KP, KP * sd, KP), q[n + '_f']); s.fest = {}; s.zv = {}; s.teil = dict(haut=0., muskel=1., dehn=0., riss=0., fenster=None, band=1., zaehne=1., luft=0.)
        def fest(n, k, m, v, f, att=None): s.fest[n] = (netz('s_' + n, v, f, m, att), k)
        fest('schaedel', 'K', mk, *hol('schaedel')); s.am = m_auge(W); th, ph = np.meshgrid(np.linspace(0, pi, 12), np.linspace(0, 2 * pi, 20, endpoint=False), indexing='ij'); kv = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3); fest('kinn', 'K', mk, kv * (.050, .044, .026), flaechen(12, 20)); s.augen = [(netz('s_auge', kv, flaechen(12, 20), m_iris(W)), sd) for sd in (1, -1)]
        for c, sd in (('r', 1), ('l', -1)):
            fest('ober' + c, 'O' + c, mk, *hol('ober', sd)); fest('gaumen' + c, 'O' + c, mk, *hol('gaumen', sd)); fest('unter' + c, 'U' + c, mk, *hol('unter', sd)); sp_ = (1, sd, 1)
            for n, k, L in (('zo' + c, 'O' + c, zahnreihe(OK * KP + (0, 0, -.006), 15, .075, .0105) + zahnreihe(GF * KP + (0, 0, -.002), 13, .048, .008)), ('zu' + c, 'U' + c, zahnreihe((UK[::-1] + (0, 0, .020)) * KP, 14, .065, .0100, 1, .04, .62))): v, f, u = viele([(P * sp_, r, (0, 1, 0), 1.) for P, r, a, b in L], 8); fest(n, k, mz, v, f, dict(uvw=u)); q_ = v.reshape(-1, 56, 3); s.zv[n] = (v, np.repeat(q_[:, :8].mean(1), 56, 0), np.repeat(np.linspace(0, 1, len(q_)), 56))
        # Körper: ruhende Punkte (s, y, z, Knochenanteil)
        S_ = np.arange(.06, LG - .25, .088); wv, wf = q['wirbel_v'].astype(float), q['wirbel_f']; V, F, o = [], [], 0; RZ = .46
        for x in S_: g = .088; gr = max(.28, float(rad(x)) / .29); V.append(np.c_[wv[:, 0] * g + x, wv[:, 1] * .105 * gr, wv[:, 2] * .105 * gr + RZ * rad(x)]); F.append(wf + o); o += len(wv)
        s.kn = [(np.concatenate(V), 1., netz('wirbel', np.concatenate(V), np.concatenate(F), mk))]; L = []; a = np.linspace(0, 1, 16)
        for x in S_[3:-14]:
            R = float(rad(x))
            for sd in (1, -1): w = .42 + 2.28 * a; L.append((np.stack([x + .10 * a**1.2 + .02, sd * .80 * R * np.sin(w) * (1 - .1 * a), .05 * R + .80 * R * np.cos(w)], -1), .0125 * (.55 + 1.6 * R) * (1.25 - .8 * a), (0, sd, .01), .8))
        v, f, u = viele(L, 7); s.kn.append((v, 0., netz('rippen', v, f, mk))); L = []; r = np.random.default_rng(3); a = np.linspace(0, 1, 15); bauch = np.sin(pi * a)**.65
        for th0, l, dx, br, fl in ((.17, .56, .30, .080, 1.), (.47, .66, .30, .092, .95), (.80, .60, .30, .080, .8)):   # Längsstränge am Rücken
            for x in np.arange(.02, 9.1, dx):
                for sd in (1, -1): q_ = x + l * a * (1 if x < 8.4 else .6); R = rad(q_); w = th0 + .34 * a - .12 + r.uniform(-.02, .02); L.append((np.stack([q_, sd * (.86 * R) * np.sin(w), .06 * R + .84 * R * np.cos(w)], -1), br * R / .29 * 1.9 * (.12 + .88 * bauch) * .50, (0, sd * sin(th0), cos(th0)), 1.05))
        for x in np.arange(.15, 8.7, .264):  # schräge Zwischenrippenmuskeln (Lücken lassen Rippen sehen)
            for sd in (1, -1): q_ = x + .30 * a; R = rad(q_); w = 1.12 + 1.10 * a; L.append((np.stack([q_, sd * .84 * R * np.sin(w), .04 * R + .84 * R * np.cos(w)], -1), .030 * R / .29 * (.25 + .75 * bauch) * 1.15, (0, sd, 0), 1.45))
        v, f, u = viele(L, 9); s.mu = (v, 0., netz('strang', v, f, mm, dict(uvw=u)))
        # Haut
        n, K = 760, 56; x = np.linspace(-.02, LG - .002, n); a = np.linspace(0, 2 * pi, K, endpoint=False); y, z = np.sin(a), np.cos(a); z = np.where(z < 0, z * .93, z); R = rad(x)[:, None] * 1.04; v = np.stack([np.repeat(x, K), (R * y).ravel(), (R * z).ravel()], -1); th = np.tile(np.where(a > pi, a - 2 * pi, a) / pi, n); s.hv = v; s.ho = netz('haut', v, flaechen(n, K), m_schuppen(W, 'schuppen'), dict(sth=np.stack([v[:, 0], th, np.tile((np.cos(a) + 1) / 2, n)], -1), beule=np.zeros(len(v)))); mh = m_schuppen(W, 'kopfschuppen', True)
        for n, k in (('hkopf', 'K'), ('hunter', 'Um')):
            v, f = hol(n); nz = np.zeros((len(v), 3)); [np.add.at(nz, f[:, j], np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])) for j in range(f.shape[1])]; nz /= np.linalg.norm(nz, axis=1)[:, None] + 1e-12; nz *= np.sign((nz * (v - v.mean(0))).sum(1).mean()); fest(n, k, mh, v, f, dict(mund=ss(-.45, -.75, nz[:, 2]) * (v[:, 0] < .0) * (n == 'hkopf'), sth=np.stack([v[:, 0], np.arctan2(v[:, 1], np.maximum(v[:, 2] + .12, .03)) / pi, np.clip(.62 + v[:, 2] * 2.6, 0, 1)], -1), beule=np.zeros(len(v))))
        mg_ = m_glatt(W, 'zahnfleisch', (.70, .27, .23), .28, .6); s.gum = []
        for c, sd in (('r', 1), ('l', -1)):
            for n, k in (('ober', 'O'), ('gaumen', 'O'), ('unter', 'U')): v, f = hol(n, sd); v = v * ((.97, .92, .98) if n == 'unter' else (1, 1, 1)); s.gum.append((netz('g_' + n, v, f, mg_), k + c))
        s.nr, s.nk, s.nw = 9, 41, 34; mt = m_schuppen(W, 'kieferhaut', True); R_ = s.nr + s.nw + 3; i = np.arange(R_ - 1)[:, None] * s.nk + np.arange(s.nk - 1); xx = np.r_[np.linspace(.36, .02, s.nr), np.linspace(-.02, -.60, s.nw), [-.61, -.615, -.62]]; cc = np.linspace(-1, 1, s.nk)
        s.ta = netz('kiefertasche', np.random.rand(R_ * s.nk, 3), np.stack([i, i + 1, i + 1 + s.nk, i + s.nk], -1).reshape(-1, 4), mt, dict(sth=np.stack([np.repeat(xx, s.nk), np.tile(cc * .5 + (cc < 0) * 0 + .5, R_), np.tile(.29 + .22 * np.abs(cc)**2, R_)], -1), beule=np.tile(np.exp(-(cc / .42)**2), R_) * np.repeat(ss(.1, -.25, xx), s.nk))); a_, w_ = 13, 12; i = np.arange(w_ - 1)[:, None] * a_ + np.arange(a_ - 1); q_ = np.stack([i, i + 1, i + 1 + a_, i + a_], -1).reshape(-1, 4)
        s.wi = [netz('mundwinkel', np.random.rand(a_ * w_, 3), q_, mt, dict(sth=np.tile([-.1, .4, .42], (a_ * w_, 1)) + np.c_[np.repeat(np.linspace(0, -.2, w_), a_), np.tile(np.linspace(0, .2, a_), w_), np.zeros(a_ * w_)], beule=np.full(a_ * w_, .6))) for _ in range(2)]; s.orient = False; s.ho.data.flip_normals(); s.fest['hkopf'][0].data.flip_normals()
        # bewegliche Schläuche am Kopf
        def weich(n, k, K_, m): v, f, u = viele([(np.zeros((22, 3)) + np.linspace(0, 1, 22)[:, None], .01, (0, 0, 1), 1.)] * k, K_); o = netz('s_' + n, v, f, m, dict(uvw=u)); return o
        s.w = dict(stab=weich('stab', 4, 10, mk), kopfm=weich('kopfm', 30, 10, mm), band=weich('band', 5, 10, m_glatt(W, 'band', (.80, .55, .42), .35, .4)), luft=weich('luft', 1, 24, m_ringe(W)), zunge=weich('zunge', 3, 8, m_glatt(W, 'zunge', (.05, .02, .03), .3, .5)))
        s.alle = [s.ta] + s.wi + [o for o, _ in s.gum] + [o for o, _ in s.fest.values()] + [o for o, _ in s.augen] + [k[2] for k in s.kn] + [s.mu[2], s.ho] + list(s.w.values())
    def weg(s): [setattr(o, 'hide_render', True) for o in s.alle]
    def _b(s, q, beule): return beule(q) if callable(beule) else sum((h * np.exp(-((q - m) / w)**2) for m, w, h in beule), 0 * q)
    def _bieg(s, C, v, kn, beule):
        q, y, z = v.T; R = rad(q); b = s._b(q, beule)
        if kn: return C.biege(q, y, z + b * R * .9)   # Wirbel wandern nur nach oben
        return C.biege(q, y * (1 + b * 1.15), z * (1 + b * 1.0) + b * R * .0)
    def pose(s, P, kopf=(0, 0, 0), auf=0., spreiz=0., vor=(0, 0), beule=(), t=0., zunge=0., weit=0., bruch=True, boden=0.):
        """P = Mittellinie ab Nacken; kopf = (nicken, gieren, rollen); auf = Maulöffnung (Bogen), spreiz 0..1 = Kinn auseinander, vor = Vorschub rechts/links"""
        T = s.teil; W = s.W; C = s.C = P if isinstance(P, Kurve) else Kurve(P); K = C.rahmen(0.) @ rz(kopf[1]) @ ry(kopf[0]) @ rx(kopf[2]); B = s.B = dict(K=K @ ry(-.30 * auf)); s.auf = auf; J = GELENK * KP; ab = min(auf, 1.6)
        for i, (c, sd) in enumerate((('r', 1), ('l', -1))):
            v_ = vor[i]; B['O' + c] = B['K'] @ tr((-v_ * .7, sd * (.035 * spreiz + .35 * weit), 0)) @ um(OK[-1] * KP * (1, sd, 1), rz(-sd * .10 * spreiz)); g = J * (1, sd, 1) + (-.02 * auf - v_, sd * (.055 * spreiz + weit), -.075 * min(1, ab) - weit * .8); B['U' + c] = K @ tr(g) @ rz(sd * -.30 * spreiz) @ rx(sd * .35 * spreiz) @ ry(.72 * ab) @ tr(-J * (1, sd, 1))
        B['Um'] = K @ um(J * (1, 0, 1), ry(.72 * ab)); hh = T['haut']; roh = hh < .999
        for n, (o, k) in s.fest.items(): o.matrix_world = Matrix(B[k].tolist()); o.hide_render = (hh <= 0) if n == 'hkopf' else True if n == 'hunter' else (n[0] == 'z' and (T['zaehne'] <= 0 or not roh and auf < .06)) or (not roh and n[0] != 'z') or (n == 'kinn' and bruch)
        a, b = anw(B['Ur'], A3(-.565, .022, -.054) * KP), anw(B['Ul'], A3(-.565, -.022, -.054) * KP); M = B['Ur'].copy(); M[:3, 3] = (a + b) / 2; s.kinn = M[:3, 3]; s.fest['kinn'][0].matrix_world = Matrix(M.tolist()); zk = T['zaehne']
        if zk > 0 and zk != getattr(s, 'zk', 1.):
            for n, (v, w, i) in s.zv.items(): k = np.clip(zk * 2.2 - 1.2 * i, 0, 1)[:, None]; k = np.where(k >= 1, 1, 1 + 2.7 * (k - 1)**3 + 1.7 * (k - 1)**2); setz(s.fest[n][0], w + (v - w) * k)
            s.zk = zk
        for o, sd in s.augen: k_ = KP * (.034 if not roh else .040); o.matrix_world = Matrix((B['K'] @ tr(A3(-.340, .078 * sd if roh else .128 * sd, .070 if roh else .094) * KP) @ rz(-.35 * sd if roh else .32 * sd) @ np.diag([k_, k_ * sd, k_, 1])).tolist()); o.hide_render = False
        for v, kn, o in s.kn: o.hide_render = not roh; roh and setz(o, s._bieg(C, v, kn, beule))
        v, kn, o = s.mu; o.hide_render = not roh or T['muskel'] <= 0; m_ = T['muskel']
        if not o.hide_render:
            q = s._bieg(C, v, kn, beule)
            fe = T['fenster']
            if m_ < 1 or fe: n = 15 * 9; Q = q.reshape(-1, n, 3); c = np.repeat(Q.reshape(-1, 15, 9, 3).mean(2), 9, 1); k = ss(0, .12, m_ * 1.12 - v.reshape(-1, n, 3)[:, :1, 0] / LG) if m_ < 1 else np.ones((len(Q), 1)); k = k * (1 - fe[2] * ss(fe[1], fe[1] - .35, np.abs(v.reshape(-1, n, 3)[:, 67:68, 0] - fe[0]))) if fe else k; q = (c + (Q - c) * k[..., None]).reshape(-1, 3)
            setz(o, q)
        s.ho.hide_render = hh <= 0
        if hh > 0: setz(s.ho, s._bieg(C, s.hv, 0, beule)); b = s._b(s.hv[:, 0], beule); s.ho.data.attributes['beule'].data.foreach_set('value', np.clip(b * 1.1, 0, 1).astype(np.float32)); [(reg(o, 'auf', hh * 1.001), reg(o, 'dehn', T['dehn']), reg(o, 'riss', T['riss'])) for o in (s.ho, s.fest['hkopf'][0])]
        for o, k in s.gum: o.matrix_world = Matrix(B[k].tolist()); o.hide_render = roh or auf < .06
        for o in [s.ta] + s.wi: o.hide_render = hh <= 0
        if hh > 0: s._maul(C, beule, spreiz); [reg(o, 'auf', hh * 1.001) for o in [s.ta]]; reg(s.ta, 'dehn', min(1.2, .15 + 1.0 * spreiz)); reg(s.ta, 'riss', T['riss'])
        # Schläuche: Quadratbein, Kopfmuskeln, Band, Luftröhre, Zunge
        k = np.linspace(0, 1, 22); w = lambda p, b: anw(B[b], A3(p) * KP); Z = K[:3, 2]; Y = K[:3, 1]
        def strang(a, b, r, aus=(0, 0, 0), fl=1.3, dick=1.): q = a + (b - a) * k[:, None] + A3(aus) * np.sin(pi * k)[:, None]; l = np.linalg.norm(b - a); return q, r * dick * np.sqrt(.18 / max(l, .08))**.5 * (.18 + .82 * np.sin(pi * k)**.6), aus if np.linalg.norm(aus) > 1e-6 else Z, fl
        def setze(n, L, zeig=True): o = s.w[n]; o.hide_render = not zeig; zeig and setz(o, np.concatenate([rohr(A3(P), r, a, s.kk[n], f) for P, r, a, f in L]))
        s.kk = dict(stab=10, kopfm=10, band=10, luft=24, zunge=8); L = []; M = []; innen = roh or auf > .1
        for c, sd in (('r', 1), ('l', -1)):
            y = Y * sd; q0, q1 = w(STAB * (1, sd, 1), 'K'), w(GELENK * (1, sd, 1), 'U' + c); L += [(q0 + (q1 - q0) * k[:, None], .024 * (1 + .5 * (2 * k - 1)**4) * np.sqrt(np.clip(np.minimum(k, 1 - k) * 20 + .05, 0, 1)), y, 1.), (w((-.20, .045 * sd, .098), 'K') + (q0 + K[:3, 0] * .03 - w((-.20, .045 * sd, .098), 'K')) * k[:, None], .017 * np.sqrt(np.clip(np.minimum(k, 1 - k) * 20 + .05, 0, 1)), y, .7)]
            for x0, z0, x1, r_ in ((-.24, .10, -.20, .036), (-.18, .115, -.16, .042), (-.115, .105, -.12, .040), (-.06, .090, -.085, .034)): M.append(strang(w((x0, sd * .055, z0), 'K'), w((x1, sd * .160, -.030), 'U' + c), r_, y * .065 + Z * .015))
            for x0, x1, r_ in ((-.10, -.03, .030), (-.05, .010, .034)): M.append(strang(w((x0 + .03, sd * .06, .10), 'K'), w((x1, sd * .150, -.055), 'U' + c), r_, y * .035 + K[:3, 0] * .04))
            for a_, b_, r_ in ((.32, .14, .046), (.40, .055, .040)): q2 = C.biege(np.array([a_]), np.array([sd * rad(a_) * .62]), np.array([-.02]))[0]; M.append(strang(w((-.03, sd * b_, .0 if b_ > .1 else .09), 'U' + c if b_ > .1 else 'K'), q2, r_, y * .02))
            for b_, r_ in ((-.10, .024), (-.20, .022), (-.30, .020)): M.append(strang(w((b_, sd * .125, -.080), 'U' + c), C.biege(np.array([.30]), np.array([sd * .045]), np.array([-.10]))[0], r_, -Z * .015))
            for g0, r_ in ((.02, .020), (.08, .022), (.14, .020), (.20, .018)): M.append(strang(w((-.36 + g0, sd * .040, .020), 'K'), w((-.24 + g0, sd * .075, .005), 'O' + c), r_ * .8, y * .005))
        setze('stab', L, roh); setze('kopfm', M, roh and T['muskel'] > .05); a, b = w((-.565, .022, -.054), 'Ur'), w((-.565, -.022, -.054), 'Ul'); L = []
        for i in range(5): o_ = (i - 2) * .018; e = K[:3, 0] * abs(o_) * 1.2 + Z * o_ * .5; L.append((a + (b - a) * k[:, None] + e + (K[:3, 0] * .05 * spreiz - Z * .015 * spreiz) * np.sin(pi * k)[:, None], (.0125 if roh else .019) * (1.25 - .45 * np.sin(pi * k) * min(1, spreiz)), Z, 1.))
        setze('band', L, T['band'] > 0 and spreiz > .05); lu = T['luft']; g0 = C.biege(np.array([.55, .30]), np.zeros(2), np.array([-.055, -.060])); x1 = mix(-.16, -.66, lu); mu = lambda x, z: anw(K, A3(x, 0, z) * KP + (0, 0, 0)); tief = -.03 - .52 * ab * np.clip(-x1 - .05, 0, 1) - .05; u_ = -boden; g0 = g0 - Z * np.minimum(boden * A3(.35, .8), .55 * rad(A3(.55, .30)) * (1 + s._b(A3(.55, .30), beule)) - .02)[:, None]; Q = crw(5, 22) @ A3([g0[0], g0[1], mu(-.02, -.055) + Z * u_, mu(x1 * .55, -.055 + tief * .45) + Z * u_, mu(x1, tief + .03 * lu) + Z * u_ * .9]); s.schnorchel = Q[-1]; setze('luft', [(Q, .034 * (1 + .10 * np.cos(np.arange(22) * pi)) * np.where(k > .97, 1.1, 1), Z, 1.)], (roh or auf > .3) and not (boden > .12 and lu <= 0))
        z_ = zunge; sp = mu(-.60, -.02); r = K[:3, :3]; an = lambda x, y, z: sp + r @ A3(x, y, z); wl = .05 * sin(t * 22) * z_; setze('zunge', [(crw(3, 22) @ A3([an(.15, 0, -.02), an(-.08 * z_, 0, 0), an(-.20 * z_, 0, wl * .5)]), .0095, Y, 1.)] + [(crw(3, 22) @ A3([an(-.20 * z_, 0, wl * .5), an(-.27 * z_, sd * .02, wl), an(-.34 * z_, sd * .055, wl * 1.8)]), .0065 * (1 - .7 * k), Y, 1.) for sd in (1, -1)], z_ > .02)
    def _maul(s, C, beule, spreiz):  # Hauttasche: Hals unten -> Kieferäste -> Kinn; dazwischen dehnbare Haut
        B = s.B; ph = np.linspace(pi / 2, 1.5 * pi, s.nk); Q = []
        for x in np.linspace(.36, .02, s.nr): R = float(rad(x)) * 1.05; b = float(s._b(np.array([x]), beule)[0]); Q.append(C.biege(np.full(s.nk, x), R * np.sin(ph) * (1 + 1.15 * b), R * np.cos(ph) * (1 + b)))
        U_ = crw(len(UK), s.nw) @ UK; f = lambda c, sd, d: anw(B['U' + c], (U_ + d) * (KP, KP * sd, KP)); dn = lambda c: B['U' + c][:3, 2]; t_ = np.linspace(0, 1, s.nw)[:, None]
        A = [[f(c, sd, A3(*d)) for d in ((0, .020, .027), (0, .044, .006), (0, .034, -.032), (0, .002, -.048))] for c, sd in (('r', 1), ('l', -1))]; Z = -(dn('r') + dn('l')) / 2; m = (A[0][3] + A[1][3]) / 2 + Z * (.012 + .055 * spreiz * np.sin(pi * np.clip(t_ * .95 + .02, 0, 1))); P = np.stack(A[0] + [m] + A[1][::-1], 1); G = crw(9, s.nk); J = np.einsum('kn,wnd->wkd', G, P); Q = np.concatenate([np.stack(Q), J]); vorn = -(B['Ur'][:3, 0] + B['Ul'][:3, 0]) / 2; l = J[-1][0] + (J[-1][-1] - J[-1][0]) * np.linspace(0, 1, s.nk)[:, None]
        for q_, v_ in ((.35, .016), (.75, .016), (1., .004)): Q = np.concatenate([Q, (mix(J[-1], l, q_) + vorn * v_)[None]])
        for _ in range(3): Q[4:s.nr + 10] = .25 * Q[3:s.nr + 9] + .5 * Q[4:s.nr + 10] + .25 * Q[5:s.nr + 11]
        setz(s.ta, Q.reshape(-1, 3)); s.tq = Q; X = A3([(.03, .118, .0), (-.08, .136, -.012), (-.18, .140, -.016), (-.28, .128, -.018)]); t2 = np.linspace(0, 1, 12)
        for o, (c, sd) in zip(s.wi, (('r', 1), ('l', -1))):
            u = anw(B['K'], crw(4, 12) @ X * (KP, KP * sd, KP)); d = Q[s.nr:s.nr + 17, 0 if sd > 0 else -1]; d = np.stack([np.interp(t2 * 16, np.arange(17), d[:, i]) for i in range(3)], -1); a = np.linspace(0, 1, 13); V = u[:, None] + (d - u)[:, None] * a[None, :, None]; cn = (u[0] + d[0]) / 2; V += (cn - V) * (.62 * np.sin(pi * a)[None, :] * t2[:, None])[..., None]; setz(o, V.reshape(-1, 3))
        if not s.orient:
            s.orient = True; Y = B['K'][:3, 1]
            for o, z in ((s.ta, -B['K'][:3, 2]), (s.wi[0], Y), (s.wi[1], -Y)):
                o.data.update(); n = np.zeros(len(o.data.polygons) * 3); o.data.polygons.foreach_get('normal', n)
                if (n.reshape(-1, 3) @ z).sum() < 0: o.data.flip_normals()
def m_iris(W):  # senkrechte Schlitzpupille
    m, t = neu('iris'); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; q = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g, q.inputs[0]); x, y, z = q.outputs; c = mixc(t, rng_(t, noise(t, g, 9., 3, .6), .3, .7), (.38, .20, .03), (.62, .40, .08)); e = mth(t, 'ADD', mth(t, 'POWER', mth(t, 'DIVIDE', x, .17), 2.), mth(t, 'POWER', mth(t, 'DIVIDE', z, .62), 2.)); c = mixc(t, rng_(t, e, 1.1, .85), c, (.004, .003, .003)); W.finish(t, pbr(t, c, .06, None, 1., .6).outputs[0]); return m
def m_ringe(W):  # Luftröhre: helle Knorpelringe
    m, t = neu('luftroehre'); q = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(attr(t, 'uvw').outputs['Vector'], q.inputs[0]); w = mth(t, 'SINE', mth(t, 'MULTIPLY', q.outputs[0], 190.)); c = mixc(t, rng_(t, w, -.3, .3), (.62, .22, .18), (.90, .74, .62)); c = mixc(t, rng_(t, q.outputs[0], .985, .999), c, (.05, .005, .005)); W.finish(t, pbr(t, c, .35, bump(t, w, .5, .01), .4).outputs[0]); return m
def liegen(W, P, beule=None):  # Mittellinie auf den Boden legen: P = (x, y[, zusatz])
    P = [tuple(q) + (0,) * (3 - len(q)) for q in P]; d = np.r_[0, np.cumsum([math.dist(a[:2], b[:2]) for a, b in zip(P, P[1:])])]; return [(x, y, W.h(x, y) + .93 * float(rad(min(LG, a))) * (1 + (float(beule(np.array([a]))[0]) if beule else 0)) + z) for (x, y, z), a in zip(P, d)]
def beutel(tief, gr=1.):  # Ausbeulung, wenn die Nase der Beute bei s = tief liegt
    g_ = np.linspace(-1.2, 3.4, 460); k_ = np.exp(-.5 * (np.arange(-45, 46) / 15.)**2); p_ = np.convolve(np.pad(np.interp(g_, [-.40, -.05, .25, .6, .95, 1.7, 2.05, 2.50], [0, .11, .20, .25, .32, .32, .22, 0]), 45), k_ / k_.sum(), 'valid') * gr
    def f(q): x = tief - np.asarray(q, float); p = np.interp(x, g_, p_); v = p * 1.30 / rad(q) - 1; return .5 * (v + np.sqrt(v * v + .02)) * (p > 1e-4) * np.clip(p / .04, 0, 1) * ss(-.15, .30, q)
    return f
def schluck(C, X, Y, h, zK, tief):  # Capybara (steht bei X, Y mit yaw = pi, blickt nach +x) wird durchs Maul in den Körper verformt
    bt = beutel(tief)
    def f(v):
        xc = X - v[:, 0]; s = tief - (xc + 1.35); y = v[:, 1] - Y; zc = v[:, 2] - h; ax = np.interp(xc, [-1.0, -.4], [.86, .63]); k = ss(-1.0, -.15, s); z = mix(zc - (zK - h), zc - ax, k); R = np.interp(s, [-1.4, -.85, -.35, .3], [4., .62, .36, .285]); r = np.hypot(y, z) + 1e-9; g = (1 + (r / R)**4)**-.25; y, z = y * g, z * g; z = z + np.interp(s, [-.60, -.28, .0, .4], [0, -.16, -.05, 0]) * k; q_ = np.maximum(s, 0.); M = .90 * rad(q_) * (1 + bt(q_)) + .55 * np.clip(-s, 0, 1); r = np.hypot(y, z) + 1e-9; e = mix(1., (1 + (r / M)**6)**(-1 / 6), ss(-.30, .02, s)); return C.biege(s, y * e, z * e)   # im Hals bleibt alles innerhalb der Haut
    return f
if __name__ == '__main__': bau()
