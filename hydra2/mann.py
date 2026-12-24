# Herkules: Skelett mit IK für Arme und Beine, Bronzepanzer, Helm mit Busch, Umhang, Schwert, Rundschild, Fackel
from hydra import *; import mannform as MF; import rig as R; from rexbau import kegel
def bone(a, b, a2, b2): q = Vector(b - a).rotation_difference(Vector(b2 - a2)).to_matrix(); M_ = np.eye(4); M_[:3, :3] = np.array(q); return R.tr(a2) @ M_ @ R.tr(-a)
def bronze(W, name, a=(.34, .17, .055), b=(.62, .36, .13), rough=.34):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = attr(t, 'rest').outputs['Vector']; n = noise(t, g, 7, 5, .65); n2 = noise(t, g, 38, 3, .6); p = nd(t, 'ShaderNodeBsdfPrincipled'); c = mixc(t, rng_(t, n, .32, .66), a, b); c = mixc(t, rng_(t, n2, .60, .74, 0, .55), c, (.05, .075, .05)); t.links.new(c, p.inputs['Base Color']); p.inputs['Metallic'].default_value = .85; t.links.new(mth(t, 'ADD', rough, mth(t, 'MULTIPLY', n2, .22)), p.inputs['Roughness']); bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .006; t.links.new(n2, bp.inputs['Height']); t.links.new(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0]); return m
def hautm(W):
    m = bpy.data.materials.new('mhaut'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; g = attr(t, 'rest').outputs['Vector']; pz = attr(t, 'pat').outputs['Fac']; n, n2, n3 = noise(t, g, 5, 4, .6), noise(t, g, 60, 3, .6), noise(t, g, 9, 5, .7); p = nd(t, 'ShaderNodeBsdfPrincipled')
    c = mixc(t, rng_(t, n, .3, .7), (.42, .20, .115), (.56, .30, .18)); c = mixc(t, rng_(t, n3, .56, .70, 0, .55), c, (.12, .075, .045)); b = mixc(t, rng_(t, n3, .34, .64), (.36, .18, .055), (.66, .39, .14)); b = mixc(t, rng_(t, n2, .60, .74, 0, .5), b, (.06, .08, .05)); L(mixc(t, pz, c, b), p.inputs['Base Color']); L(mth(t, 'MULTIPLY', pz, .85), p.inputs['Metallic']); L(mixc(t, pz, (.42,) * 3, (.34,) * 3), p.inputs['Roughness'])
    bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .004; L(n2, bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0]); return m
def dreh(pr, n=40):  # Drehkörper um z: [(r, z)]
    A = np.linspace(0, 2 * np.pi, n, endpoint=False); v = [(r * math.cos(a), r * math.sin(a), z) for r, z in pr for a in A]; return np.array(v), [(i * n + j, i * n + (j + 1) % n, i * n + n + (j + 1) % n, i * n + n + j) for i in range(len(pr) - 1) for j in range(n)]
class Held:
    def __init__(s, W):
        s.W = W; s.sc = 1.; d, h = (np.load(os.path.join(H_, f'build/{n}.npz')) for n in ('mann', 'helm')); v = d['v'].astype(float); A = np.abs(v[:, 1]); pz = ((v[:, 2] > 1.03) & (v[:, 2] < 1.60) & (A < .205 + .02 * np.clip((v[:, 2] - 1.45) * 8, -1, 0)) & ~((v[:, 2] > 1.555) & (A < .10))) * 1.
        seg_ = lambda a, b, r: F.cap(v[:, 0], A, v[:, 2], a, b, r, r); f = MF; seite = lambda q: ((v[:, 1] > 0) * 1., (v[:, 1] <= 0) * 1.)[q]
        D = dict(rumpf=np.minimum(F.ell(v[:, 0], v[:, 1], v[:, 2], (0, 0, 1.36), (.15, .215, .28)), 9), becken=F.ell(v[:, 0], v[:, 1], v[:, 2], (0, 0, .99), (.14, .19, .11)), kopf=F.ell(v[:, 0], v[:, 1], v[:, 2], (-.02, 0, 1.82), (.10, .09, .15)), oa=seg_(f.SHO, f.ELB, .07), ua=seg_(f.ELB, f.WRI, .05), hd=seg_(f.WRI, (-.04, .755, 1.03), .045), os=seg_((0, .125, .90), f.KNE, .09), us=seg_(f.KNE, f.ANK, .055), fu=seg_((.05, .165, .05), f.TOE, .045))
        D['fu'] = np.where(v[:, 2] > .13, 9, D['fu']); K_ = list(D); e = np.stack([np.exp(-np.clip(D[k], -.03, 9) / .022) for k in K_]); e /= e.sum(0) + 1e-30; s.g = {}
        for k, w in zip(K_, e):
            if k in ('rumpf', 'becken', 'kopf'): s.g[k] = w
            else: s.g[k + 'L'], s.g[k + 'R'] = w * seite(0), w * seite(1)
        T_ = [(v, d['f'], dict(rest=v, pat=pz), hautm(W), s.g)]; br = bronze(W, 'bronze'); hv = h['v'].astype(float); T_.append((hv, h['f'], dict(rest=hv), br, 'kopf')); leder = W.mat('leder', (.075, .030, .014), (.16, .070, .030), 14., .65, .5, .004, vec='Object'); rot = W.mat('busch', (.26, .012, .010), (.50, .035, .022), 30., .7, 0)
        bv, bf = [], []; r = np.random.default_rng(3)  # Helmbusch aus Borsten
        for i in range(520): a = r.uniform(-.75, 2.35); y = r.normal() * .013; p0 = A3(-.015 - .165 * math.cos(1.57 - a) * -1, y, 1.83 + .165 * math.cos(a)); dr = A3(math.sin(a), y * 5, math.cos(a)); kegel(bv, bf, p0, dr + r.normal(size=3) * .07 + (.12, 0, 0), .115 * r.uniform(.8, 1.15), .0055, (1, 0, -.4), .25, 1., 4, 3)
        T_.append((np.array(bv), bf, {}, rot, 'kopf')); pv, pf, pw = [], [], []  # Lederstreifen-Rock
        for row, (z0, L, rr) in enumerate(((1.075, .30, 1.10), (1.075, .24, 1.17))):
            for i in range(20):
                a = (i + .5 * row) / 20 * 6.2832; o = A3(math.cos(a) * .135, math.sin(a) * .195, 0) * rr; t = A3(-math.sin(a) * .135, math.cos(a) * .195, 0); t /= np.linalg.norm(t); n_ = o / np.linalg.norm(o); b = len(pv)
                for u in (0, .35, .7, 1.): c = o * (1 + .32 * u) + (0, 0, z0 - L * u); [pv.append(c + t * w * .027 + n_ * q) for w, q in ((-1, 0), (1, 0), (1, .008), (-1, .008))]
                pf += [(b + k * 4 + j, b + k * 4 + (j + 1) % 4, b + k * 4 + 4 + (j + 1) % 4, b + k * 4 + 4 + j) for k in range(3) for j in range(4)] + [(b + 12, b + 13, b + 14, b + 15)]
        pv = np.array(pv); fr = np.clip((1.05 - pv[:, 2]) / .28, 0, 1) * .75; li = sst(-.06, .06, pv[:, 1]); T_.append((pv, pf, {}, leder, dict(becken=1 - fr, osL=fr * li, osR=fr * (1 - li))))
        gv, gf = dreh([(1.10, 1.045), (1.16, 1.05), (1.16, 1.095), (1.10, 1.10)], 48); gv[:, 0] *= .128; gv[:, 1] *= .186; T_.append((gv, gf, dict(rest=gv), br, 'becken'))
        for sd, S in ((1, 'L'), (-1, 'R')):  # Beinschienen, Armschienen (Kegelstümpfe um die Knochen)
            for a, b, r0, r1, u0, u1, kn in ((f.KNE, f.ANK, .098, .062, .02, .86, 'us'), (f.ELB, f.WRI, .080, .050, .30, .98, 'ua')):
                a, b = A3(a) * (1, sd, 1), A3(b) * (1, sd, 1); q = np.array(Vector(b - a).to_track_quat('Z', 'Y').to_matrix()); l = np.linalg.norm(b - a); vv, ff = dreh([((r0 + (r1 - r0) * u) * (1 + .10 * math.sin(math.pi * min(1, u * 1.6))) + (.006 if k in (0, 8) else 0), l * (u0 + (u1 - u0) * u)) for k, u in enumerate(np.linspace(0, 1, 9))], 28); vv = vv @ q.T + a + ((.018, 0, 0) if kn == 'us' else (0, 0, 0)); T_.append((vv, ff, dict(rest=vv), br, kn + S))
        s.teile = []
        for i, (V, Fc, at, m, w) in enumerate(T_):
            V = np.asarray(V, float); at = {k: np.asarray(x) for k, x in at.items()}; o = netz(f'held{i}', V.tolist(), Fc, m, at); w = {w: np.ones(len(V))} if isinstance(w, str) else w; s.teile.append((o, V, [(k, np.nonzero(x > .003)[0], x[x > .003]) for k, x in w.items()]))
        # Schild (Mitte 0, Vorderseite -x)
        pr = [(.0, -.135), (.06, -.13), (.075, -.10), (.09, -.095), (.22, -.080), (.34, -.045), (.41, .0), (.445, .005), (.455, .02), (.44, .03), (.0, -.06)]; vv, ff = dreh(pr, 72); a = np.arctan2(vv[:, 1], vv[:, 0]); rr = np.hypot(vv[:, 0], vv[:, 1]); vv[:, 2] -= .012 * np.clip(np.cos(a * 8) * 3, -1, 1) * np.exp(-((rr - .22) / .06)**2); vv = vv[:, [2, 1, 0]]; s.sch = netz('schild', vv.tolist(), ff, bronze(W, 'schild', (.38, .20, .06), (.74, .47, .18), .22), dict(rest=vv))
        # Schwert (Griff 0, Klinge +z)
        st = bronze(W, 'stahl', (.42, .44, .46), (.72, .74, .76), .16); kl = []; L_ = .92; kf = []
        for z, w in ((.06, .030), (.30, .026), (.55, .034), (.78, .026), (L_, .001)): kl += [(-w, 0, z), (0, .007 if w > .01 else .001, z), (w, 0, z), (0, -.007 if w > .01 else -.001, z)]
        kf = [(i * 4 + j, i * 4 + (j + 1) % 4, i * 4 + 4 + (j + 1) % 4, i * 4 + 4 + j) for i in range(4) for j in range(4)]; g1, g2 = dreh([(.0, -.10), (.026, -.095), (.026, -.07), (.015, -.06), (.017, 0), (.015, .045), (.0, .05)], 16); g3 = np.array([(x, y, z) for z in (.04, .066) for x, y in ((-.085, -.016), (.085, -.016), (.085, .016), (-.085, .016))]); me = [(np.array(kl), kf, dict(rest=np.array(kl))), (np.concatenate([g1, g3]), g2 + [tuple(q + len(g1) for q in g) for g in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))], dict(rest=np.concatenate([g1, g3])))]
        q, _ = netz2('schwert', me, [st, br]); q.polygons.foreach_set('use_smooth', [False] * len(q.polygons)); s.sw = bpy.data.objects.new('schwert', q); bpy.context.collection.objects.link(s.sw)
        g1, g2 = dreh([(.0, -.22), (.020, -.21), (.024, .30), (.045, .34), (.050, .46), (.03, .50), (.0, .50)], 14); s.fa = netz('fackel', g1.tolist(), g2, leder); s._umhang(); s.alle = [q[0] for q in s.teile] + [s.sch, s.sw, s.fa, s.um]; s.weg()
    def _umhang(s):
        s.nu, s.nv = 22, 26; i = np.arange(s.nu * s.nv).reshape(s.nu, s.nv); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); m = s.W.mat('umhang', (.20, .010, .012), (.36, .030, .024), 9., .8, .4, .004, trans=.25, vec='Object'); s.um = netz('umhang', np.zeros((s.nu * s.nv, 3)).tolist(), f, m)
    def weg(s): [setattr(o, 'hide_render', True) for o in s.alle]
    def pose(s, loc, yaw=0., lauf=0., weg=0., beuge=0., dreh=0., kopf=(0, 0), hL=None, hR=None, tief=0., fL=None, fR=None, schwert=None, schild=None, fackel=None, wind=.2, t=0., roll=0., sc=1., ohneUmhang=False):
        """vorne = -x (yaw 0). hL/hR = Handziele in Körper-Koordinaten (x vorne negativ, y links +, z hoch); schwert/schild/fackel = (Hand, Richtung) in Körper-Koordinaten; lauf 0..1"""
        W = s.W; loc = A3(loc); g = weg / (1.0 + .9 * lauf); st = .75 + 1.1 * lauf; bo = .03 * lauf * math.cos(4 * math.pi * g); M0 = R.tr(loc) @ R.rz(yaw) @ R.sk(sc); hip = A3(0, 0, .98 - tief + bo - .04 * lauf); bk = {}; pel = R.tr(hip) @ R.rz(dreh * .35) @ R.rx(roll) @ R.ry(beuge * .35) @ R.tr((0, 0, -.98)); bk['becken'] = pel; ch = pel @ R.um((0, 0, 1.08), R.rz(dreh * .65) @ R.ry(beuge * .65)); bk['rumpf'] = ch; bk['kopf'] = ch @ R.um((.01, 0, 1.63), R.rz(kopf[1] - dreh * .6) @ R.ry(kopf[0] - beuge * .7))
        def ik(k, a, b, c, zi, pol):  # zwei Knochen, Ziel zi (Körperraum)
            l1, l2 = np.linalg.norm(b - a), np.linalg.norm(c - b); d = zi - k; r = np.linalg.norm(d); r2 = min(max(r, abs(l1 - l2) + .03), (l1 + l2) * .997); e = d / r; q = k + e * r2; ca = (l1 * l1 + r2 * r2 - l2 * l2) / (2 * l1 * r2); po = pol - e * (pol @ e); po /= np.linalg.norm(po) + 1e-9; return k + e * l1 * ca + po * l1 * math.sqrt(max(0, 1 - ca * ca)), q
        an = lambda M, p: (M @ np.array([*p, 1.]))[:3]
        for sd, S, hz, fz, ph in ((1, 'L', hL, fL, 0.), (-1, 'R', hR, fR, .5)):
            m = A3(1, sd, 1); a, b, c = A3(MF.HIP) * m, A3(MF.KNE) * m, A3(MF.ANK) * m; u = (g + ph) % 1; du = .5 - .12 * lauf + .1 * (lauf == 0)
            if weg or lauf: dx = st * (u / du - .5) * .55 if u < du else st * .55 * (.5 - (lambda q: q * q * (3 - 2 * q))((u - du) / (1 - du))); hh = 0 if u < du else (.10 + .30 * lauf) * math.sin(math.pi * (u - du) / (1 - du))
            else: dx, hh = 0., 0.
            zf = c + (dx, 0, hh) if fz is None else c + A3(fz); w = an(M0, zf); zf[2] += (W.h(w[0], w[1]) - loc[2]) / sc; k = an(pel, a); kn, q = ik(k, a, b, c, zf, A3(-1, sd * .15, .1)); bk['os' + S] = bone(a, b, k, kn); bk['us' + S] = bone(b, c, kn, q); bk['fu' + S] = R.tr(q) @ R.ry(hh * -1.6 + .0) @ R.tr(-c)
            a, b, c = A3(MF.SHO) * m, A3(MF.ELB) * m, A3(MF.WRI) * m; k = an(ch, a)
            if hz is None: sg = math.sin(2 * math.pi * (g + ph)) * (.18 + .30 * lauf) if (weg or lauf) else 0.; hz = A3(-.10 - .15 * lauf + sg, sd * .33, 1.02 + .22 * lauf + abs(sg) * .15 + .01 * math.sin(2 * t))
            kn, q = ik(k, a, b, c, A3(hz), A3(.8, sd * .5, -.7)); bk['oa' + S] = bone(a, b, k, kn); bk['ua' + S] = bone(b, c, kn, q); bk['hd' + S] = bone(b, c, kn, q)
            setattr(s, 'h' + S, q + (q - kn) / np.linalg.norm(q - kn) * .085)
        s.M, s.bk = M0, bk
        for o, V, ws in s.teile:
            out = np.zeros_like(V)
            for k, ix, w in ws: m = M0 @ bk[k]; out[ix] += w[:, None] * (V[ix] @ m[:3, :3].T + m[:3, 3])
            o.data.vertices.foreach_set('co', out.astype('f4').ravel()); o.data.update(); o.hide_render = False
        def ding(o, q, achse, extra=None):
            if q is None: o.hide_render = True; return
            H, d = q[0], norm(A3(q[1])); p = getattr(s, 'h' + H) if isinstance(H, str) else A3(H); r = np.eye(4); r[:3, :3] = np.array(Vector(d).to_track_quat(achse, 'Z' if achse != 'Z' else 'Y').to_matrix()); r[:3, 3] = p + d * (q[2] if len(q) > 2 else 0); m = M0 @ r; o.matrix_world = Matrix(m.tolist()); o.hide_render = False; return m
        s.mS = ding(s.sw, schwert, 'Z'); s.mF = ding(s.fa, fackel, 'Z'); s.mD = ding(s.sch, schild, '-X'); s.um.hide_render = ohneUmhang
        U, V_ = np.meshgrid(np.linspace(-1, 1, s.nu), np.linspace(0, 1, s.nv), indexing='ij'); m = M0 @ ch; ob = np.stack([.115 + .02 * (1 - U**2) - .03 * np.abs(U), U * .205, 1.545 - .03 * U**2], -1); L = 1.12; fall = np.einsum('ij,...j->...i', m[:3, :3], ob) + m[:3, 3]; hi = A3(M0[:3, :3] @ A3(1, 0, 0)); se = A3(M0[:3, :3] @ A3(0, 1, 0)); w = wind + .75 * lauf; q = V_ * L * sc; a = np.clip(.10 + w * .95 + .22 * V_ * w, 0, 1.45) + .10 * np.sin(5 * V_ - 5 * t + 2 * U) * (.3 + w) * V_; falt = .035 * np.sin(U * 9 + 1.5 * np.sin(t * 2 + V_ * 3)) * V_ * (1.2 + w); xw = np.cumsum(np.sin(a), 1) / s.nv * L * sc; zw = np.cumsum(np.cos(a), 1) / s.nv * L * sc
        P = fall + hi * (xw + falt)[..., None] + se * (U * .16 * V_ * sc + .05 * np.sin(3 * t + 4 * V_) * V_ * (.3 + w))[..., None] - A3(0, 0, 1) * zw[..., None]; P[..., 2] = np.maximum(P[..., 2], loc[2] + .03); s.um.data.vertices.foreach_set('co', P.reshape(-1, 3).astype('f4').ravel()); s.um.data.update(); return s
    def welt(s, p, k=None): m = s.M if k is None else s.M @ s.bk[k]; return (m @ np.array([*p, 1.]))[:3]
