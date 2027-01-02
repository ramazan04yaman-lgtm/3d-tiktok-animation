# Hochgebirge: Schneeboden mit Windrippen, Felswände aus Rauschen, Dunst, Stimmungen. Erwartet figur.py
from wald import Wald, Wolken, N as NN; from mathutils import noise as N
ALLES = {}
def merke(n, f): vor = set(sc.objects); f(); ALLES[n] = [o for o in sc.objects if o not in vor]
def rn(X, Y, f, o=0., okt=5, grat=True):  # Gratrauschen, in Blöcken über Blenders Rauschen
    Z = np.zeros(X.shape); amp, ges = 1., 0.; w = np.ones(X.shape)
    for k in range(okt): q = np.array([N.noise((a * f + o, b * f + 1.7 * k, k * 3.1 + o)) for a, b in zip(X.ravel(), Y.ravel())]).reshape(X.shape); q = (1 - np.abs(q) * 1.7)**2 * w if grat else q; w = np.clip(q * 1.6, 0, 1) if grat else w; Z += amp * q; ges += amp; amp *= .5; f *= 2.05
    return Z / ges
class Hoch(Wald):
    ST = dict(  # Horizont, Zenit, Sonnenschein am Himmel | Sonne, Farbe, Stärke | Belichtung
        tag=((.52, .66, .84), (.050, .16, .42), (.95, .85, .65), (.62, -.60, .52), (1, .90, .76), 4.6, .15), sturm=((.50, .56, .64), (.30, .36, .45), (.2, .2, .2), (.4, -.6, .7), (.85, .92, 1.), 1.6, .35), nacht=((.030, .055, .115), (.006, .012, .034), (.05, .08, .13), (-.45, -.60, .55), (.50, .68, 1.), 1.05, 1.2),
        abend=((.78, .40, .24), (.12, .14, .30), (1.6, .62, .22), (.78, -.52, .24), (1, .60, .34), 4.6, .25), morgen=((.70, .58, .55), (.13, .24, .46), (1.2, .75, .45), (.70, -.25, .36), (1, .78, .56), 3.6, .2))
    def __init__(s): super().__init__(vis=210.); s.h = lambda x, y: .045 * N.noise((x * .5, y * .5, 5.)) + .018 * N.noise((x * 1.7, y * 1.7, 9.)) + (min(1, max(0, (math.hypot(x, y) - 5) / 16)))**1.5 * (1.5 + 2.3 * N.noise((x * .07, y * .07, 2.)))
    def stimmung(s, name, mit=None, k=0.):
        A = s.ST[name]; B_ = s.ST[mit] if mit else A; m = lambda a, b: tuple(p * (1 - k) + q * k for p, q in zip(a, b)) if not np.isscalar(a) else a * (1 - k) + b * k; c0, c1, c2, sun, col, E, ex = [m(a, b) for a, b in zip(A, B_)]
        for q, v in zip(s.hc, (c0, c1, c2)): q.default_value = (*v, 1)
        sun = A_(sun) / np.linalg.norm(sun); s.hs.default_value = tuple(sun); s.light.energy, s.light.color = E, col; s.so.rotation_euler = Vector(-sun).to_track_quat('-Z', 'Y').to_euler(); sc.view_settings.exposure = ex
    def schneem(s, name='schnee', fels=False, farbe=None):
        m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; g = nd(t, 'ShaderNodeNewGeometry'); P = g.outputs['Position']; p = nd(t, 'ShaderNodeBsdfPrincipled'); weiss = mixc(t, rng_(t, rau(t, P, .8, 4, .6), .3, .7), (.66, .73, .82), (.80, .83, .87)); b = nd(t, 'ShaderNodeBump'); b.inputs['Strength'].default_value = .55
        if farbe: weiss = mixc(t, attr(t, 'Col').outputs['Fac'], weiss, farbe)
        if not fels:
            h = mth(t, 'ADD', mth(t, 'MULTIPLY', rau(t, P, 2.2, 4, .6, (1, 3.2, 1)), 1.2), mth(t, 'ADD', mth(t, 'MULTIPLY', rau(t, P, 26, 4, .7), .28), mth(t, 'MULTIPLY', rau(t, P, 140, 2, .5), .07))); b.inputs['Distance'].default_value = .09; L(h, b.inputs['Height']); c = weiss; p.inputs['Roughness'].default_value = .62; p.inputs['Subsurface Weight'].default_value = .0
        else:
            f, d = fels; sp = nd(t, 'ShaderNodeSeparateXYZ'); L(g.outputs['Normal'], sp.inputs[0]); n = rau(t, P, f, 6, .68); k = rng_(t, mth(t, 'ADD', sp.outputs[2], mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n, .5), 1.1)), (.62 if f < 1 else .60), (.68 if f < 1 else .72)); st = mixc(t, rng_(t, rau(t, P, f * 3, 5, .7, (1, 1, 3.5)), .32, .68), (.030, .029, .031), (.155, .135, .118)); c = mixc(t, k, st, weiss); L(mth(t, 'ADD', mth(t, 'MULTIPLY', rau(t, P, f * 4, 6, .72, (1, 1, 2.)), mth(t, 'SUBTRACT', 1.25, k)), mth(t, 'MULTIPLY', k, .5)), b.inputs['Height']); b.inputs['Distance'].default_value = d; b.inputs['Strength'].default_value = .9; L(rng_(t, k, 0, 1, .85, .6), p.inputs['Roughness'])
        L(c, p.inputs['Base Color']); L(b.outputs[0], p.inputs['Normal']); p.inputs['Specular IOR Level'].default_value = .35; s.finish(t, p.outputs[0]); return m
    def gitter_(s, n_, X, Y, Z, M): P = np.stack([X, Y, Z], -1); me = bpy.data.meshes.new(n_); V_, F = gitter(P); me.from_pydata(V_.tolist(), [], F); me.shade_smooth(); me.materials.append(M); o = bpy.data.objects.new(n_, me); sc.collection.objects.link(o); return o
    def bauen(s):
        s.sm = s.schneem(); s.fm = s.schneem('bergfels', (.13, 1.2)); s.fm2 = s.schneem('fels', (1.3, .10)); cache = 'build/berge.npz'
        q = np.linspace(-1, 1, 330); q = np.sign(q) * np.abs(q)**1.9 * 62; X, Y = np.meshgrid(q, q, indexing='ij'); Xb, Yb = np.meshgrid(np.linspace(-150, 150, 420), np.linspace(34, 215, 250), indexing='ij')
        if not os.path.exists(cache):
            Z = np.array([[s.h(a, b) for b in q] for a in q]); R_ = rn(Xb, Yb, .0125, 3.3, 7); big = sum(h * np.exp(-np.hypot((Xb - x) / w, (Yb - y) / w * .9)**1.15) for x, y, h, w in ((4, 128, 78, 34), (-52, 110, 52, 28), (58, 105, 46, 27), (-98, 130, 55, 34), (105, 135, 58, 32), (30, 170, 70, 40), (-28, 168, 64, 36))); auf = np.clip((Yb - 34) / 50, 0, 1); Zb = -3 + auf * (big * (.28 + .62 * R_) + 15 * R_ - 4); np.savez(cache + '.tmp.npz', Z=Z, Zb=Zb); os.replace(cache + '.tmp.npz', cache)
        K = np.load(cache); merke('boden', lambda: s.gitter_('boden', X, Y, K['Z'], s.sm)); merke('berge', lambda: s.gitter_('berge', Xb, Yb, K['Zb'], s.fm)); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5); o = bpy.context.object; s.ico = o.data.copy(); bpy.data.objects.remove(o)
        merke('felsen', lambda: [s.stein(*p) for p in ((-3.4, 4.6, .95, 1), (3.5, 5.4, 1.15, 2), (-2.3, 3.5, .30, 3), (4.4, 3.6, .42, 4), (-6.2, 8.5, 1.6, 5), (7.2, 10.5, 1.9, 6), (1.2, 12, 1.1, 7), (-10, 15, 2.6, 8))])
    def stein(s, x, y, k, q, z=None, M=None):
        me = s.ico.copy(); v = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', v); v = v.reshape(-1, 3); a = np.array([1 + .42 * N.noise(Vector(p * 1.1 + q * 7.3)) + .20 * N.noise(Vector(p * 2.6 + q * 3.1)) + .07 * N.noise(Vector(p * 7. + q)) for p in v]); v = v * a[:, None]; v = np.sign(v) * np.abs(v)**.9 * A_([k * 1.25, k, k * .78]); me.vertices.foreach_set('co', v.astype('f4').ravel()); me.shade_smooth(); me.materials.clear(); me.materials.append(M or s.fm2); o = bpy.data.objects.new('stein', me); sc.collection.objects.link(o); o.location = (x, y, (s.h(x, y) if z is None else z) + .12 * k); o.rotation_euler = (0, 0, q); return o
