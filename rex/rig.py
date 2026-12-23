# Skelett: Haut folgt Knochen (numpy), Beine mit IK (Füße bleiben am Boden), Kiefer, Hals, Schwanz, Wachstum
from rexbau import *; import triform as T_; from sculpt import body, ell; from mathutils import Matrix
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, -s, 0], [0, 1, 0, 0], [s, 0, c, 0], [0, 0, 0, 1.]])   # + = Nase runter
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0, 0], [s, c, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]])
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0, 0], [0, c, -s, 0], [0, s, c, 0], [0, 0, 0, 1.]])
def tr(p): m = np.eye(4); m[:3, 3] = p; return m
def sk(*s): return np.diag([*(s if len(s) == 3 else s * 3), 1.])
def um(p, M): return tr(p) @ M @ tr(-np.array(p))
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def seg(v, a, b, ra, rb): return F_.cap(v[:, 0], np.abs(v[:, 1]), v[:, 2], a, b, ra, rb)
class Dino:
    def __init__(s, W, art):
        s.W = W; s.art = art; s.teile = []; s.sc = 1.; s.R = art == 'rex'
        if s.R:
            f = F_; d = np.load('build/rex.npz'); s.hip = np.array(f.HIP) * (1, 0, 1); s.NK, s.KO, s.JA = (2.6, 0, 4.15), (1.62, 0, 4.72), tuple(f.kh((f.JH[0], 0, f.JH[1]))); s.TX = (6.4, 8.0, 9.8)
            s.legs = [dict(P=[f.HIP, f.KNEE, f.ANK, f.TOE], r=[(.72, .42), (.40, .20), (.20, .19)], off=0., knie=-1)]; Z, K, D = teile()
            mats = [(d, haut(W)), (Z, plain('zahn', W, (.70, .58, .38), .25)), (K, plain('kralle', W, (.035, .026, .02), .35)), (D, plain('stachel', W, (.10, .022, .014), .5))]; s.auge = augen(W)
        else:
            f = T_; d = np.load('build/tri.npz'); s.hip = np.array((4.1, 0, 1.95)); s.NK, s.KO = (2.15, 0, 1.75), (1.72, 0, 1.75); s.JA = s.KO; s.TX = (6.0, 6.8, 7.5)
            s.legs = [dict(P=[f.HIP, f.KNEE, f.ANK, f.TOE], r=[(.62, .37), (.33, .21), (.21, .24)], off=0., knie=-1), dict(P=[f.SHO, f.ELB, f.WRI, f.FIN], r=[(.46, .29), (.27, .19), (.19, .21)], off=.28, knie=1)]
            H, H2, E = ([], []), ([], []), ([], [])
            for sd in (-1, 1): s._horn(H if sd > 0 else H2, (1.00, sd * .36, 2.08), (-.80, sd * .16, .50), 1.25, .150, (-.35, 0, .55))
            s._horn(H, (.42, 0, 1.76), (-.25, 0, 1), .34, .10, (-1, 0, 0))
            for q in np.linspace(-.52, np.pi + .52, 21):  # Zacken am Schildrand
                u, y = .97 * math.sin(q), 1.10 * math.cos(q); n = -.20 * y * y + .10 * u * u; c, si = math.cos(T_.FA), math.sin(T_.FA); p = (T_.FC[0] + u * c - n * si, y, T_.FC[2] + u * si + n * c); kegel(*E, p, (math.sin(q) * c, math.cos(q), math.sin(q) * si), .17, .085, (1, 0, 0), 0, .55)
            hm = s._hornmat(); mats = [(d, haut(W, TRIF, 17, 46)), (H, hm), (H2, hm), (E, plain('zacke', W, (.30, .22, .13), .6))]; s.auge = augen(W)
            for o, sd in zip(s.auge, (-1, 1)): o.scale = (.062,) * 3; o.location = (1.03, sd * .435, 1.785); o.rotation_euler = Vector((-.30, sd, .08)).to_track_quat('Z', 'Y').to_euler()
        for i, (q, m) in enumerate(mats):
            if isinstance(q, tuple): v = np.array(q[0], 'f8'); o = netz(f'{art}{i}', q[0], q[1], m); n = 49; b = np.repeat(v[::n] * 0 + v.reshape(-1, n, 3)[:, :8].mean(1), n, 0) if len(v) % n == 0 else v
            else: v = q['v'].astype('f8'); o = netz(f'{art}{i}', q['v'], q['f'], m, dict(rest=q['v'], pat=q['pat'], pat2=q['pat2'], mouth=q['mouth'])); b = v
            if not s.R and i in (1, 2, 3): w = {'kopf': np.ones(len(v))}
            else: w = s._gew(b, i)
            s.teile.append((o, v, [(k, np.nonzero(x > .002)[0], x[x > .002]) for k, x in w.items()]))
        for o in s.auge: bpy.context.view_layer.update(); o['r'] = [list(r) for r in o.matrix_world]
        s.am = [np.array([list(r) for r in o.matrix_world]) for o in s.auge]; s.main = s.teile[0][0]; s.luft = False; s.nur = False; s.fs = 1.
        if not s.R:  # rechtes Horn (zur Kamera, y<0): Bruchlinie
            s._spitze = True; s.h2 = s.teile[2]; v = s.h2[1]; ax = np.array((-.80, -.16, .50)); ax /= np.linalg.norm(ax); s.ht = (v - np.array((1.0, -.36, 2.08))) @ ax
            q = s.ht > .42; sv = v - (np.array((1.0, -.36, 2.08)) + ax * .42); sv[~q] = 0; s.spitze = netz('spitze', sv.tolist(), [tuple(p.vertices) for p in s.h2[0].data.polygons], s.h2[0].data.materials[0]); s.spitze.hide_render = True; s.hp = np.array((1.0, -.36, 2.08)) + ax * .42
    def _hornmat(s):
        m = bpy.data.materials.new('horn'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = attr(t, 'len').outputs['Fac']; g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; b = nd(t, 'ShaderNodeBsdfPrincipled'); n = noise(t, g, 9, 4, .6); c = mixc(t, rng_(t, n, .3, .7), (.42, .32, .20), (.66, .55, .38)); c = mixc(t, rng_(t, o, .55, 1.), c, (.05, .035, .025)); t.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .38
        bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .4; bp.inputs['Distance'].default_value = .02; t.links.new(n, bp.inputs['Height']); t.links.new(bp.outputs[0], b.inputs['Normal']); s.W.finish(t, b.outputs[0]); return m
    def _horn(s, VF, p, d, l, w, q): kegel(*VF, p, d, l, w, q, .22, 1., 20, 24)
    def _gew(s, v, teil):
        x, y, z = v.T; w = {}; A = np.abs(y); f = F_ if s.R else T_; tb = body(x, y, z, f.BX, f.BT, f.BB, f.BW, 2.2); frei = np.ones(len(v))
        if s.R:
            r = np.minimum(seg(v, f.SHO, f.ELB, .17, .105), seg(v, f.ELB, f.WRI, .10, .065)); r = np.minimum(r, seg(v, f.WRI, (2.78, .79, 2.2), .10, .08)); wa = ss(-.06, .10, tb - r) * (x < 3.9) * (z < 3.4) * (A > .35); w['armL'], w['armR'] = wa * (y > 0), wa * (y < 0); frei = frei - wa
        for i, L in enumerate(s.legs):
            P, R = L['P'], L['r']; D = [seg(v, P[j], P[j + 1], *R[j]) for j in range(3)]; tz = P[3][0]; D.append(np.where(z < .33, np.abs(np.maximum(x - (tz + .12), 0)) - .10 + np.maximum(z - .24, 0) * 2, 9)); dl = np.minimum.reduce(D); hoch = P[0][2]
            wl = ss(-.22, .22, tb - dl) * ss(hoch + .5, hoch - .5, z) * (np.abs(x - P[1][0]) < 1.7); wl = np.where(z < P[1][2] - .1, np.maximum(wl, (A > .12) * (np.abs(x - P[2][0]) < 1.5)), wl); wl = np.minimum(wl, frei); e = np.stack([np.exp(-np.clip(q, -.5, 9) / .07) for q in D]); e /= e.sum(0) + 1e-30
            for k in range(4): w[f'{i}L{k}'] = wl * e[k] * (y > 0); w[f'{i}R{k}'] = wl * e[k] * (y < 0)
            frei = frei - wl
        if s.R: wn, wk = ss(3.3, 2.1, x), ss(1.95, 1.35, x)
        else: s_ = T_.schild(x, A, z)[0]; wk = np.maximum(ss(1.85, 1.45, x), ss(.16, .03, s_)); wn = np.maximum(ss(2.7, 1.9, x), wk)
        wj = 0 * x
        if s.R:
            X, Y, Z = f.hk(x, y, z); a = np.arctan2(-(Z - f.JH[1]), -(X - f.JH[0])); wj = ss(.38 * f.OPEN, .62 * f.OPEN, a) * ss(f.JH[0] + .22, f.JH[0] - .02, X)
        w['kiefer'] = frei * wn * wk * wj; w['kopf'] = frei * wn * wk * (1 - wj); w['hals'] = frei * wn * (1 - wk); rest = frei * (1 - wn); t1, t2, t3 = (ss(q - .7, q + .9, x) for q in s.TX)
        w['rumpf'] = rest * (1 - t1); w['s1'] = rest * t1 * (1 - t2); w['s2'] = rest * t1 * t2 * (1 - t3); w['s3'] = rest * t1 * t2 * t3; return w
    def pose(s, loc, yaw=0., weg=0., geh=1., pitch=0., roll=0., tief=0., hals=(0, 0), kopf=(0, 0), jaw=0., schwanz=0., heb=0., arm=0., t=0., kg=1., sg=1., ag=1., fuss=None, schritt=None, lauf=0., bruch=False, krolle=0.):
        """loc = Boden unter der Hüfte; hals/kopf = (runter, seitwärts); weg = gelaufene Strecke; tief = Hüfte absenken; kg/sg/ag = Größe Kopf/Schwanz/Arme"""
        W, sc, hip = s.W, s.sc, s.hip; loc = np.array(loc, float); loc[2] += W.h(loc[0], loc[1]); st = (schritt or (3.3 if s.R else 2.3)) ; g = weg / sc / st; duty = .60 - .14 * lauf
        bob = (-.05 * geh + .05 * geh * math.cos(4 * math.pi * g)) * (1 + 2 * lauf); s.M = B = tr(loc) @ rz(yaw) @ tr((0, 0, sc * (hip[2] - tief + bob))) @ rx(roll + .025 * geh * math.sin(2 * math.pi * g)) @ ry(pitch) @ sk(sc) @ tr(-hip); BI = np.linalg.inv(B); s.lage = tr(loc) @ rz(yaw) @ sk(sc) @ tr(-hip * (1, 1, 0)); bk = {}
        n1 = um(s.NK, rz(hals[1]) @ ry(hals[0] + .03 * geh * math.sin(4 * math.pi * g + 1))); k1 = n1 @ um(s.KO, rz(kopf[1]) @ rx(krolle) @ ry(kopf[0])) @ um(s.KO, sk(kg)); bk['rumpf'] = np.eye(4); bk['hals'], bk['kopf'] = n1, k1; bk['kiefer'] = k1 @ um(s.JA, ry((jaw - 1) * F_.OPEN)) if s.R else k1
        a, m = schwanz + .05 * math.sin(1.3 * t) + .07 * geh * math.sin(2 * math.pi * g), np.eye(4); zs = [np.interp(q, s_.BX, (np.array(s_.BT) + np.array(s_.BB)) / 2) for q in s.TX] if (s_ := (F_ if s.R else T_)) else 0
        m = um((s.TX[0] - .7, 0, zs[0]), sk(sg, .5 + .5 * sg, .5 + .5 * sg))
        for i in range(3): m = m @ um((s.TX[i], 0, zs[i]), rz(a * (1 + .5 * i)) @ ry(heb * .5 + .02 * math.sin(1.7 * t - i))); bk[f's{i + 1}'] = m
        if s.R:
            for sd, k in ((1, 'armL'), (-1, 'armR')): p = np.array(F_.SHO) * (1, sd, 1); bk[k] = um(p, ry(arm + .10 * math.sin(2 * t + sd)) @ sk(ag))
        s.fuesse = []
        for i, L in enumerate(s.legs):
            for sd, nm, ph in ((1, 'L', 0.), (-1, 'R', .5)):
                P = [np.array(p) * (1, sd, 1) for p in L['P']]; u = (g + ph + L['off'] * (1 - lauf)) % 1; amp = st * duty * geh
                if u < duty: q = u / duty; dx = amp * (q - .5); hz = 0.; sw = 0.
                else: q = (u - duty) / (1 - duty); dx = amp * (.5 - (q * q * (3 - 2 * q))); sw = math.sin(math.pi * q) * geh; hz = sw * (.55 if s.R else .30) * (1 + .5 * lauf)
                fz = 0.
                if fuss and (i, nm) in fuss: ex = fuss[(i, nm)]; dx, hz, sw = dx + ex[0], hz + ex[1], max(sw, ex[2])
                q3 = P[3] + (dx, 0, 0); wp = s.lage @ np.array([*q3, 1.]); wp[2] = W.h(wp[0], wp[1]) + sc * (q3[2] + hz); tz = q3 + (0, 0, hz + .35 + .25 * math.sin(9 * t + ph * 6.28 + i)) if s.luft else (BI @ np.array([wp[0], wp[1], wp[2], 1.]))[:3]
                mu = .16 * dx / max(st * .3, .1) + sw * (.62 if s.R else .5) - pitch; mv = (ry(-mu) @ np.array([*(P[2] - P[3]), 0]))[:3]; an = tz + mv; h, k, a0 = P[0], P[1], P[2]
                l1, l2 = math.hypot(*(k - h)[[0, 2]]), math.hypot(*(a0 - k)[[0, 2]]); d = (an - h)[[0, 2]]; r = math.hypot(*d); r2 = min(max(r, abs(l1 - l2) + .05), (l1 + l2) * .998)
                if r2 != r: an = an.copy(); an[[0, 2]] = h[[0, 2]] + d / r * r2; d = (an - h)[[0, 2]]
                ca_ = (l1 * l1 + r2 * r2 - l2 * l2) / (2 * l1 * r2); al = math.acos(max(-1, min(1, ca_))); di = math.atan2(d[1], d[0]); ka = di + (-al if L['knie'] < 0 else al); kn = h + np.array([l1 * math.cos(ka), (an - h)[1] * .5 if False else k[1] - h[1], l1 * math.sin(ka)]); an[1] = a0[1] + (tz[1] - P[3][1]) * .8; kn[1] += (tz[1] - P[3][1]) * .4
                def bone(a, b, a2, b2): w0 = math.atan2(b[2] - a[2], b[0] - a[0]); w1 = math.atan2(b2[2] - a2[2], b2[0] - a2[0]); return tr(a2) @ ry(w1 - w0) @ tr(-a)
                bk[f'{i}{nm}0'] = bone(h, k, h, kn); bk[f'{i}{nm}1'] = bone(k, a0, kn, an); bk[f'{i}{nm}2'] = bone(a0, P[3], an, an - mv); bk[f'{i}{nm}3'] = tr(an - mv) @ ry((0 if s.luft else -pitch) - sw * .55) @ sk(1 + .4 * (s.fs - 1), 1 + .5 * (s.fs - 1), s.fs) @ tr(-P[3]); s.fuesse.append((an - mv, u, sd))
        s.bk = bk
        if s.nur: return
        for o, v, ws in s.teile:
            out = np.zeros_like(v)
            for k, ix, w in ws: m = B @ bk[k]; out[ix] += w[:, None] * (v[ix] @ m[:3, :3].T + m[:3, 3])
            if not s.R and o is s.h2[0] and bruch: q = s.ht > .42; p0 = out[~q][-20:].mean(0); out[q] = p0 + (out[q] - p0) * 0
            o.data.vertices.foreach_set('co', out.astype('f4').ravel()); o.data.update(); o.hide_render = False
        for o, m in zip(s.auge, s.am): o.matrix_world = Matrix((B @ bk['kopf'] @ m).tolist()); o.hide_render = False
    def punkt(s, p, k='kopf'): return (s.M @ s.bk[k] @ np.array([*p, 1.]))[:3]
    def weg(s): [setattr(o, 'hide_render', True) for o in [q[0] for q in s.teile] + s.auge]
from mathutils import Matrix

MUND = F_.kh((.42, 0, F_.H0 - .30))
def beiss(R, ziel, hals0=.4, **kw):  # Hüfte und Hals so stellen, dass das Maul am Ziel ist
    loc = np.array(kw.pop('loc'), float); h = hals0; sd = kw.pop('seit', 0.); ko = kw.pop('ko', .15); R.nur = True
    for _ in range(9): R.pose(loc, hals=(h, sd), kopf=(ko, 0), **kw); e = np.array(ziel) - R.punkt(MUND); loc[:2] += e[:2]; h = min(1.25, max(-.4, h - e[2] / (3.0 * R.sc)))
    R.nur = False; R.pose(loc, hals=(h, sd), kopf=(ko, 0), **kw); return loc, h
