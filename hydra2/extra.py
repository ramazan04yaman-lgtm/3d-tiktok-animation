# Eidechse, Plattwurm, Feuer, Gift, Hiebspur, Tropfen, Röntgenhals
from hydra import *; from krake import glut, rohr; from wald import Wolken, Splitter
from sculpt import mesh, smin, smax, ell
def ech(X, Y, Z):
    A = np.abs(Y); d = body_(X, Y, Z); 
    for a, b, c in (((.30, .05, .055), (.25, .15, .06), (.19, .17, .012)), ((.53, .05, .055), (.58, .16, .065), (.66, .18, .012))):
        d = smin(d, smin(F.cap(X, A, Z, a, b, .026, .019), F.cap(X, A, Z, b, c, .018, .012), .012), .02)
        for w in (-.8, -.25, .3, .85): d = smin(d, F.cap(X, A, Z, c, (c[0] - .055 * math.cos(w), c[1] + .055 * math.sin(w) + .01, .008), .008, .005), .006)
    return d
def body_(X, Y, Z): x = np.clip(X, 0, 1.30); w = np.interp(x, [0, .04, .12, .19, .24, .32, .44, .55, .62, .75, 1.0, 1.30], [.012, .038, .058, .052, .042, .056, .066, .050, .040, .030, .017, .003]); return np.sqrt((X - x)**2 + (Y / 1.12)**2 + ((Z - .055 - .01 * np.exp(-((x - .1) / .1)**2)) / .85)**2) * .9 - w * .9
class Eidechse:
    def __init__(s, W):
        p = os.path.join(H_, 'build/eid.npz')
        if not os.path.exists(p): v, f = mesh(ech, (-.05, -.27, -.02), (1.33, .27, .16), .0055); np.savez(p, v=v, f=f)
        d = np.load(p); s.V = d['v'].astype(float); fc = d['f'].copy(); tl = (s.V[:, 0] > .66) & (np.abs(s.V[:, 1]) < .085); mx = np.nonzero(tl[fc].any(1) & ~tl[fc].all(1))[0]; al = np.unique(fc[mx][tl[fc[mx]]]); ne = {a: len(s.V) + i for i, a in enumerate(al)}
        for i in mx: fc[i] = [ne.get(q, q) for q in fc[i]]  # Schnittkante: Randpunkte doppelt, damit nichts gedehnt wird
        s.V = np.concatenate([s.V, s.V[al]]); s.tl = np.concatenate([tl, np.zeros(len(al), bool)]); z = np.zeros(len(s.V)); E = [(.34, .30, .13), (.16, .15, .05), (.10, .19, .04), (.035, .055, .02), (.02, .025, .012), (.3, .2, .05)]; kv, kf = kugel(16, 10); ev = np.concatenate([kv * .0145 + (.105, sd * .050, .080) for sd in (-1, 1)]); ef = kf + [tuple(q + len(kv) for q in g) for g in kf]
        me, s.A = netz2('eidechse', [(s.V, fc, dict(rest=s.V * 6, pat=np.clip((s.V[:, 2] - .05) / .05, -1, 1.2))), (ev, ef, {})], [haut(W, E, 18, 46), plain('eauge', W, (.01, .008, .005), .08)]); s.o = bpy.data.objects.new('eidechse', me); bpy.context.collection.objects.link(s.o); s.weg()
    def weg(s): s.o.hide_render = True
    def pose(s, loc, yaw, sc, t, ab=-1., lauf=0.):  # ab = Zeit seit Abwurf des Schwanzes
        V = s.A.copy(); x = V[:, 0]; k = np.clip(x - .15, 0, 2); V[:, 1] += .035 * np.sin(x * 7 - t * 9) * k * (1.5 if ab < 0 else .5); q = np.concatenate([s.tl, np.zeros(len(x) - len(s.tl), bool)])
        if ab >= 0:
            u = x[q] - .66; th = 2.6 * u * np.sin(ab * 21) + 1.2 * u * np.sin(ab * 13 + 1); y = V[q, 1].copy(); V[q, 0] = .70 + u * np.cos(th) - y * np.sin(th) + .12 * (1 - math.exp(-4 * ab)); V[q, 1] = u * np.sin(th) + y * np.cos(th); V[q, 2] += .04 * abs(math.sin(ab * 11)) * math.exp(-ab)
            V[~q, 0] -= lauf
        c, si = math.cos(yaw), math.sin(yaw); P = V * sc; s.o.data.vertices.foreach_set('co', np.stack([P[:, 0] * c - P[:, 1] * si + loc[0], P[:, 0] * si + P[:, 1] * c + loc[1], P[:, 2] + loc[2]], 1).astype('f4').ravel()); s.o.data.update(); s.o.hide_render = False
class Plattwurm:  # flacher Körper mit Pfeilkopf und zwei Augenflecken; Kopf wächst nach
    def __init__(s, W):
        s.nu, s.nv = 90, 32; i = np.arange(s.nu * s.nv).reshape(s.nu, s.nv); j = np.roll(i, -1, 1); f = np.stack([i[:-1], i[1:], j[1:], j[:-1]], -1).reshape(-1, 4); U, A = np.meshgrid(np.linspace(0, 1, s.nu), np.linspace(0, 2 * np.pi, s.nv, endpoint=False), indexing='ij'); s.U, s.Q = U.ravel(), A.ravel(); r = np.stack([s.U * 6, np.cos(s.Q) * 2, np.sin(s.Q)], 1)
        m = bpy.data.materials.new('wurm'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = attr(t, 'rest').outputs['Vector']; n = noise(t, g, 2.6, 5, .7); neu = nd(t, 'ShaderNodeValue'); s.neu = neu.outputs[0]; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g, sp.inputs[0]); c = mixc(t, rng_(t, n, .3, .7), (.10, .050, .030), (.24, .13, .075)); kf = rng_(t, sp.outputs[0], 2.1, 1.5); c = mixc(t, mth(t, 'MULTIPLY', kf, neu.outputs[0]), c, (.36, .19, .12)); p = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(c, p.inputs['Base Color']); t.links.new(c, p.inputs['Emission Color']); t.links.new(mth(t, 'MULTIPLY', mth(t, 'MULTIPLY', kf, neu.outputs[0]), .06), p.inputs['Emission Strength']); p.inputs['Roughness'].default_value = .16; W.finish(t, p.outputs[0])
        s.o = netz('wurm', np.zeros((len(r), 3)).tolist(), f, m, dict(rest=r)); kv, kf_ = kugel(14, 8); s.au = [netz('wauge', (kv * (1, 1, .5)).tolist(), kf_, plain('wa%d' % k, W, (.75, .75, .70) if k > 1 else (.006, .005, .005), .2)) for k in (2, 3, 0, 1)]; s.weg()
    def weg(s): [setattr(o, 'hide_render', True) for o in [s.o, *s.au]]
    def pose(s, loc, yaw, sc, t, kopf=1.):  # kopf 0 = abgeschnitten, 1 = nachgewachsen
        s.neu.default_value = 1 - kopf**6 if kopf > .02 else 0; x0 = mix_(.27, 0, kopf); x = x0 + s.U * (1 - x0); w = np.interp(x, [0, .03, .09, .15, .19, .26, .5, .8, .95, 1], [.012, .06, .105, .155, .098, .11, .135, .10, .04, .004]); w = np.where(x < .27, w * mix_(.7, 1, kopf), w); w = w * np.minimum(1, (s.U / .02 + .02)**.5); h = np.minimum(w * .42, .032); y0 = .045 * np.sin(x * 6 - t * 2.4); P = np.stack([x - .5, y0 + w * np.cos(s.Q), h * (1 + np.sin(s.Q)) + .012 * np.sin(x * 14 - t * 5) * np.abs(np.cos(s.Q))**4 + .006], 1) * sc; c, si = math.cos(yaw), math.sin(yaw); R_ = np.array([[c, -si, 0], [si, c, 0], [0, 0, 1]]); s.o.data.vertices.foreach_set('co', (P @ R_.T + loc).astype('f4').ravel()); s.o.data.update(); s.o.hide_render = False
        for o, (x, y, r, z) in zip(s.au, ((.115, .042, .027, .062), (.115, -.042, .027, .062), (.108, .036, .015, .074), (.108, -.036, .015, .074))): o.hide_render = kopf < .55; k = min(1, max(.01, (kopf - .5) * 2)); o.location = R_ @ (A3(x - .5, y + .045 * math.sin(x * 6 - t * 2.4), z) * sc) + A3(loc); o.scale = (r * sc * k,) * 3
mix_ = lambda a, b, t: a + (b - a) * t
class Tropfen:  # Kugeln in einem Netz: Gift (leuchtet), Stammzellen, Wasser
    def __init__(s, W, n, mat, seed=1): s.n = n; s.r = np.random.default_rng(seed).random((n, 6)); s.kv, f = kugel(10, 7); s.o = netz('tropfen', np.zeros((n * len(s.kv), 3)).tolist(), [tuple(q + i * len(s.kv) for q in g) for i in range(n) for g in f], mat); s.o.visible_shadow = False; s.weg()
    def weg(s): s.o.hide_render = True
    def setze(s, P, z): P, z = np.asarray(P), np.asarray(z); s.o.data.vertices.foreach_set('co', (P[:, None] + s.kv[None] * z[:, None, None]).astype('f4').ravel()); s.o.data.update(); s.o.hide_render = False
    def fontaene(s, c, t, v=4., up=5., r0=.3, z=.05):  # Wasserspritzer
        if t <= 0 or t > 2: return
        r = s.r; a = r[:, 0] * 6.283; q = r0 * np.sqrt(r[:, 1]); vr = v * (.15 + .85 * r[:, 2]); P = np.stack([c[0] + np.cos(a) * (q + vr * t * .55), c[1] + np.sin(a) * (q + vr * t * .55), .02 + up * (.25 + .75 * r[:, 3]) * t - 4.9 * t * t], 1); s.setze(P, z * .62 * (.2 + 1.1 * r[:, 4]**4) * (P[:, 2] > 0) * min(1, (2 - t) * 2))
class Bogen:  # Leuchtspur der Klinge
    def __init__(s, W):
        m = bpy.data.materials.new('bogen'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); g = attr(t, 'pat').outputs['Fac']; e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (.85, .95, 1, 1); e.inputs[1].default_value = 1.8; x = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'MULTIPLY', g, .34), x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); t.links.new(x.outputs[0], nd(t, 'ShaderNodeOutputMaterial').inputs[0]); s.n = 16; s.o = netz('bogen', np.zeros((32, 3)).tolist(), [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(15)], m, dict(pat=np.repeat(np.linspace(0, 1, 16)**1.6, 2) * np.tile((.15, 1.), 16))); s.o.visible_shadow = False; s.weg()
    def weg(s): s.o.hide_render = True
    def zieh(s, P): s.o.data.vertices.foreach_set('co', np.asarray(P, 'f4').ravel()); s.o.data.update(); s.o.hide_render = False
class Feuer:
    def __init__(s, W): s.a, s.b = Wolken(W, 26, (1.0, .27, .004), True, 5.), Wolken(W, 16, (1.9, 1.05, .16), True, 7.); l = bpy.data.lights.new('fl', 'POINT'); l.color = (1, .48, .14); l.shadow_soft_size = .15; s.l = bpy.data.objects.new('fl', l); bpy.context.collection.objects.link(s.l); s.weg()
    def weg(s): s.a.neu(); s.b.neu(); s.l.hide_render = True
    def brenn(s, p, t, k, cam, v=(0, 0, 0), sc=1.):
        if k <= .02: return
        for q, n, z, h, seed in ((s.a, 13, .30, .62, 0), (s.b, 8, .19, .34, 4)):
            r = np.random.default_rng(seed).random((n, 4))
            for i in range(n): a = (t * 1.9 + r[i, 0]) % 1; q.setze(A3(p) + A3((r[i, 1] - .5) * .10 * (1 + a), (r[i, 2] - .5) * .10 * (1 + a), a * h * sc) - A3(v) * a * .30, z * sc * k * (1.25 - .85 * a), .95 * min(1, a * 9) * (1 - a)**.7, cam)
        s.l.location = A3(p) + (0, 0, .25); s.l.data.energy = 130 * k * sc * (1 + .18 * math.sin(t * 23) + .12 * math.sin(t * 37)); s.l.hide_render = False
def xhaut(W, col=(.03, .55, .42)):
    m = bpy.data.materials.new('xhals'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); lw = nd(t, 'ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; e = nd(t, 'ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = .42; x = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'ADD', mth(t, 'POWER', lw.outputs[1], 1.5), .13), x.inputs[0]); t.links.new(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1]); t.links.new(e.outputs[0], x.inputs[2]); W.finish(t, x.outputs[0]); return m
class Innen:  # Adern + Muskelringe im Halsstumpf
    def __init__(s, W):
        s.xm = xhaut(W); am, _ = glut(W, 'hader', (.85, .012, .010), .75); rm, _ = glut(W, 'hring', (1.0, .30, .015), .75); s.n = 60; s.x = np.linspace(1.75, 4.6, s.n); f = [(i * 12 + j, i * 12 + (j + 1) % 12, i * 12 + 12 + (j + 1) % 12, i * 12 + 12 + j) for i in range(s.n - 1) for j in range(12)]; s.ad = [netz('hader', np.zeros((s.n * 12, 3)).tolist(), f, am) for _ in range(3)]; g = [(i * 10 + j, i * 10 + (j + 1) % 10, ((i + 1) % 48) * 10 + (j + 1) % 10, ((i + 1) % 48) * 10 + j) for i in range(48) for j in range(10)]; s.ri = [netz('hring', np.zeros((480, 3)).tolist(), g, rm) for _ in range(4)]; s.weg()
    def weg(s): [setattr(o, 'hide_render', True) for o in s.ad + s.ri]
    def pose(s, h, zu, t, ringe=1.):  # zu 0..1 = Ringe drücken die Adern ab
        A = np.linspace(0, 2 * np.pi, 12, endpoint=False)
        for k, o in enumerate(s.ad):
            y, z = .062 * math.cos(k * 2.09 + .5), .062 * math.sin(k * 2.09 + .5); pu = 1 + .22 * np.sin(s.x * 7 + t * 9); kl = 1 - .93 * zu * np.exp(-((s.x - 2.12) / .20)**2); r = .034 * pu * kl; kl2 = kl * np.where(s.x < 2.0, 1 - .9 * zu, 1); r = r * np.where(s.x < 2.0, 1 - .9 * zu, 1); V = np.stack([np.repeat(s.x, 12), (y * kl[:, None] + r[:, None] * np.cos(A)).ravel(), (z * kl[:, None] + r[:, None] * np.sin(A)).ravel()], 1); o.data.vertices.foreach_set('co', h.karte(V).astype('f4').ravel()); o.data.update(); o.hide_render = False
        B = np.linspace(0, 2 * np.pi, 10, endpoint=False); C = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        for k, o in enumerate(s.ri):
            R = mix_(.150, .050, zu * (1 if 0 < k < 3 else .8)); q = .020 + .016 * zu; V = np.stack([np.tile(1.92 + .135 * k + q * np.sin(B), 48), (np.cos(C)[:, None] * (R + q * np.cos(B))).ravel(), (np.sin(C)[:, None] * (R + q * np.cos(B))).ravel()], 1); o.data.vertices.foreach_set('co', h.karte(V).astype('f4').ravel()); o.data.update(); o.hide_render = ringe < .5
def steinf(X, Y, Z): return ell(X, Y, Z, (0, 0, 0), (1.25, .95, .42)) + .05 * np.sin(X * 4 + 1) * np.sin(Y * 5) + .02 * np.sin(X * 13) * np.sin(Y * 11 + 2)
def stein(): return mesh(steinf, (-1.4, -1.1, -.55), (1.4, 1.1, .55), .035)
