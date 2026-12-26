# Ausgetrocknete Savanne: rissiger Boden, trockenes Gras, Schirmakazien, Felsen, Tafelberge im Dunst, Himmel mit Wolken, Wasserloch
import bpy, math, numpy as np; from mathutils import Vector, noise as N
from tier import *
class Savanne:
    def __init__(s, ca, loch=None, seed=7, gras=2600, frei=None):
        s.ca = ca; s.loch = loch; s.grp = None; s.sun = A3(-.55, -.62, .56); s.sun /= np.linalg.norm(s.sun); s.r = np.random.default_rng(seed); s._welt(); s._boden(); s._pflanzen(gras, frei or (lambda x, y: abs(y) < 1.3 and abs(x) < 16)); s.stimmung('tag')
    # Himmel
    def _himmelfarbe(s, t, d):  # Gruppe: Richtung -> Farbe (auch für den Dunst)
        if s.grp is None:
            G = bpy.data.node_groups.new('himmel', 'ShaderNodeTree'); G.interface.new_socket('Vector', in_out='INPUT', socket_type='NodeSocketVector'); G.interface.new_socket('Color', in_out='OUTPUT', socket_type='NodeSocketColor'); gi, go = nd(G, 'NodeGroupInput'), nd(G, 'NodeGroupOutput'); sp = nd(G, 'ShaderNodeSeparateXYZ'); G.links.new(gi.outputs[0], sp.inputs[0]); rgb = lambda: nd(G, 'ShaderNodeRGB'); s.c1, s.c2, s.c3 = rgb(), rgb(), rgb(); dt = nd(G, 'ShaderNodeVectorMath', operation='DOT_PRODUCT'); G.links.new(gi.outputs[0], dt.inputs[0]); s.sd = dt.inputs[1]
            c = mixc(G, rng_(G, sp.outputs[2], -.02, .42), s.c1.outputs[0], s.c2.outputs[0]); c = mixc(G, mth(G, 'MULTIPLY', mth(G, 'POWER', mth(G, 'MAXIMUM', dt.outputs['Value'], 0.), 7.), .7), c, s.c3.outputs[0]); G.links.new(c, go.inputs[0]); s.grp = G
        n = nd(t, 'ShaderNodeGroup', node_tree=s.grp); t.links.new(d, n.inputs[0]); return n.outputs[0]
    def _welt(s):
        w = bpy.data.worlds.new('himmel'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); g = nd(t, 'ShaderNodeTexCoord').outputs['Generated']; c = s._himmelfarbe(t, g); sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g, sp.inputs[0]); z = mth(t, 'ADD', mth(t, 'MAXIMUM', sp.outputs[2], .0), .10); q = vek(t, mth(t, 'DIVIDE', sp.outputs[0], z), mth(t, 'DIVIDE', sp.outputs[1], z), 0.)
        a = noise(t, q, 1.05, 7, .60); a2 = noise(t, q, .22, 2, .5); m = mth(t, 'MULTIPLY', rng_(t, mth(t, 'ADD', a, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', a2, .5), .7)), .49, .62), rng_(t, sp.outputs[2], .02, .16)); s.wc = nd(t, 'ShaderNodeRGB'); c = mixc(t, mth(t, 'MULTIPLY', m, .85), c, s.wc.outputs[0]); lp = nd(t, 'ShaderNodeLightPath'); s.wk = nd(t, 'ShaderNodeValue'); st = mth(t, 'ADD', mth(t, 'MULTIPLY', lp.outputs['Is Camera Ray'], mth(t, 'SUBTRACT', 1., s.wk.outputs[0])), s.wk.outputs[0])
        b = nd(t, 'ShaderNodeBackground'); t.links.new(c, b.inputs[0]); t.links.new(st, b.inputs[1]); t.links.new(b.outputs[0], nd(t, 'ShaderNodeOutputWorld').inputs[0]); l = bpy.data.lights.new('sonne', 'SUN'); l.angle = .012; s.licht = l; s.so = bpy.data.objects.new('sonne', l); bpy.context.collection.objects.link(s.so)
    def stimmung(s, n):
        if getattr(s, 'jetzt', None) == n: return
        s.jetzt = n; c1, c2, c3, wc, wk, col, E, sun = dict(tag=((.52, .50, .46), (.030, .135, .42), (1.0, .86, .62), (1.0, .95, .88), .62, (1, .83, .60), 6.0, (-.55, -.62, .56)), heiss=((.98, .66, .34), (.20, .30, .46), (1.9, 1.2, .55), (1.1, .95, .75), .7, (1, .80, .52), 7.2, (-.35, -.52, .78)), abend=((.72, .34, .16), (.13, .15, .34), (2.0, .75, .2), (1.2, .55, .32), .6, (1, .60, .30), 6.2, (-.74, -.56, .27)), staub=((.80, .52, .28), (.46, .36, .26), (1.1, .7, .36), (.8, .6, .4), .85, (1, .76, .50), 3.8, (-.55, -.62, .56)))[n]
        for q, v in ((s.c1, c1), (s.c2, c2), (s.c3, c3), (s.wc, wc)): q.outputs[0].default_value = (*v, 1)
        s.wk.outputs[0].default_value = wk; sun = A3(sun); sun /= np.linalg.norm(sun); s.sd.default_value = tuple(sun); s.licht.color = col; s.licht.energy = E; s.so.rotation_euler = Vector(-sun).to_track_quat('-Z', 'Y').to_euler(); s.vis = dict(staub=30.).get(n, 330.)
        for q in getattr(s, 'dn', []): q.default_value = -1 / s.vis
    def dunst(s, t, sh):
        cd = nd(t, 'ShaderNodeCameraData'); g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='MULTIPLY'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs[1].default_value = (-1, -1, 0); e = nd(t, 'ShaderNodeEmission'); t.links.new(s._himmelfarbe(t, d.outputs[0]), e.inputs[0]); k = nd(t, 'ShaderNodeMath'); k.operation = 'MULTIPLY'; t.links.new(cd.outputs['View Distance'], k.inputs[0]); k.inputs[1].default_value = -1 / 330; s.dn = getattr(s, 'dn', []) + [k.inputs[1]]; lp = nd(t, 'ShaderNodeLightPath'); m = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', 1., mth(t, 'EXPONENT', k.outputs[0])), lp.outputs['Is Camera Ray']), m.inputs[0]); t.links.new(sh, m.inputs[1]); t.links.new(e.outputs[0], m.inputs[2]); return m.outputs[0]
    def finish(s, t, sh): t.links.new(s.dunst(t, sh), nd(t, 'ShaderNodeOutputMaterial').inputs[0])
    # Boden
    def h(s, x, y):
        z = .10 * N.noise((x * .16, y * .16, 3.)) + .035 * N.noise((x * .7, y * .7, 8.)); r = math.hypot(x, y); z += max(0, r - 34)**1.1 * .012 * (1 + N.noise((x * .03, y * .03, 1.)))
        if s.loch: a, b, R, t = s.loch; d = math.hypot((x - a), (y - b) * 1.15) + .5 * N.noise((x * .5, y * .5, 5.)); z = z * min(1, max(0, d / R - .5)) - t * max(0, 1 - (d / R)**2)
        return z
    def _boden(s):
        n = 460; q = np.linspace(-1, 1, n); q = np.sign(q) * np.abs(q)**2.1 * 170; X, Y = np.meshgrid(q, q, indexing='ij'); Z = np.array([[s.h(a, b) for b in q] for a in q]); i = np.arange(n * n).reshape(n, n); f = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4); m, t = neu('boden'); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']
        vm = nd(t, 'ShaderNodeVectorMath', operation='ADD'); t.links.new(g, vm.inputs[0]); nt = nd(t, 'ShaderNodeTexNoise'); t.links.new(g, nt.inputs['Vector']); nt.inputs['Scale'].default_value = 2.6; sc = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(nt.outputs['Color'], sc.inputs[0]); sc.inputs['Scale'].default_value = .30; t.links.new(sc.outputs[0], vm.inputs[1]); x = nd(t, 'ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); t.links.new(vm.outputs[0], x.inputs['Vector']); x.inputs['Scale'].default_value = 2.1
        gr = noise(t, g, .35, 4, .6); riss = rng_(t, x.outputs['Distance'], .012, .075); wo = rng_(t, gr, .44, .56); fe = noise(t, g, 9., 5, .7); kies = noise(t, g, 42., 2, .6); a = mixc(t, rng_(t, fe, .3, .7), (.36, .205, .100), (.50, .32, .175)); b = mixc(t, rng_(t, fe, .3, .7), (.31, .145, .062), (.43, .225, .105)); c = mixc(t, wo, b, a); rk = mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', 1., riss), wo); c = mixc(t, mth(t, 'MULTIPLY', rk, .85), c, (.12, .062, .030)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, kies, .60, .72), .4), c, (.24, .14, .08))
        if s.loch: a_, b_, R, T_ = s.loch; dd = nd(t, 'ShaderNodeVectorMath', operation='DISTANCE'); t.links.new(g, dd.inputs[0]); dd.inputs[1].default_value = (a_, b_, 0); na = rng_(t, mth(t, 'ADD', dd.outputs['Value'], mth(t, 'MULTIPLY', gr, 1.2)), R * 1.05, R * .75); c = mixc(t, mth(t, 'MULTIPLY', na, .72), c, (.11, .060, .034)); ro = mth(t, 'SUBTRACT', .95, mth(t, 'MULTIPLY', na, .35))
        else: ro = .95
        h = mth(t, 'ADD', mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', 1., rk), .9), mth(t, 'ADD', mth(t, 'MULTIPLY', fe, .5), mth(t, 'MULTIPLY', kies, .16))); s.finish(t, pbr(t, c, ro, bump(t, h, .8, .06), 0, .2).outputs[0]); s.bo = netz('boden', np.stack([X, Y, Z], -1).reshape(-1, 3), f, m)
        # Tafelberge
        mb, t = neu('berg'); g = nd(t, 'ShaderNodeNewGeometry').outputs['Position']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g, sp.inputs[0]); w = noise(t, g, .12, 5, .6); st = mth(t, 'ADD', sp.outputs[2], mth(t, 'MULTIPLY', w, 3.)); ba = mth(t, 'SINE', mth(t, 'MULTIPLY', st, 2.4)); c = mixc(t, rng_(t, ba, -.6, .7), (.27, .105, .045), (.50, .26, .13)); n2 = noise(t, g, .8, 6, .7); s.finish(t, pbr(t, c, .95, bump(t, mth(t, 'ADD', n2, mth(t, 'MULTIPLY', ba, .25)), 1., .8), 0, .1).outputs[0])
        for k, (a, d, R, H_) in enumerate(((.50, 118, 15, 17), (.98, 150, 22, 24), (1.36, 112, 8, 13), (1.80, 140, 17, 21), (2.12, 150, 9, 16), (2.62, 125, 15, 17), (3.2, 130, 18, 22), (3.9, 118, 13, 15), (4.7, 135, 20, 20), (5.6, 125, 15, 17))):
            nu, nv = 90, 22; U = np.linspace(0, 2 * pi, nu, endpoint=False); pr = A3([(1.55, 0), (1.35, .10), (1.18, .28), (1.08, .45), (1.02, .55), (.99, .72), (.965, .88), (.93, .97), (.85, 1.), (.5, 1.02), (.0, 1.03)]); vv = np.linspace(0, len(pr) - 1, nv); pr = np.stack([np.interp(vv, np.arange(len(pr)), pr[:, i]) for i in (0, 1)], -1); v = [(d * cos(a) + R * p * cos(u) * (1 + .32 * N.noise((2.2 * cos(u) + k, 2.2 * sin(u), k * 3.)) + .09 * N.noise((9 * cos(u), 9 * sin(u) + k, z * 2.))), d * sin(a) + R * p * sin(u) * (1 + .32 * N.noise((2.2 * cos(u) + k, 2.2 * sin(u), k * 3.)) + .09 * N.noise((9 * cos(u), 9 * sin(u) + k, z * 2.))), -1 + z * H_) for p, z in pr for u in U]; netz('berg', v, flaechen(nv, nu), mb)
    # Pflanzen und Steine
    def _pflanzen(s, ng, frei):
        r = s.r; lk = lambda me, p, sc, rot: (lambda o: (bpy.context.collection.objects.link(o), setattr(o, 'location', p), setattr(o, 'scale', (sc,) * 3 if np.isscalar(sc) else sc), setattr(o, 'rotation_euler', rot), o)[-1])(bpy.data.objects.new(me.name + str(next(_z)), me)); raus = lambda o: (lambda me: (bpy.data.objects.remove(o), me)[1])(o.data)
        m, t = neu('gras'); u = attr(t, 'hoehe').outputs['Fac']; oi = nd(t, 'ShaderNodeObjectInfo').outputs['Random']; c = mixc(t, u, (.17, .10, .035), (.68, .48, .20)); c = mixc(t, mth(t, 'MULTIPLY', oi, .4), c, (.42, .24, .09)); p = pbr(t, c, .8, None, 0, .2); q = nd(t, 'ShaderNodeBsdfTranslucent'); t.links.new(c, q.inputs[0]); mx = nd(t, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .4; t.links.new(p.outputs[0], mx.inputs[1]); t.links.new(q.outputs[0], mx.inputs[2]); s.finish(t, mx.outputs[0]); s.mgras = m; arten = []
        for k in range(5):
            v, f, hh = [], [], []
            for j in range(70):
                a = r.uniform(0, 6.28); d = abs(r.normal(0, .075)); L = r.uniform(.28, .62) * (1 - d); ne = r.uniform(.1, .75); b = r.uniform(.003, .0055); w = a + r.normal(0, .5); q = len(v)
                for i, z in enumerate(np.linspace(0, 1, 5)): x = d + ne * L * z * z; c_ = A3(cos(a) * d + cos(w) * (x - d), sin(a) * d + sin(w) * (x - d), L * z * (1 - .25 * ne * z)); o = A3(-sin(w), cos(w), 0) * b * (1 - z * .9); v += [c_ - o, c_ + o]; hh += [z, z]
                f += [(q + 2 * i, q + 2 * i + 1, q + 2 * i + 3, q + 2 * i + 2) for i in range(4)]
            arten.append(raus(netz('grasb', v, f, m, dict(hoehe=hh))))
        s.gras = []
        for _ in range(ng):
            R = 4 + 62 * r.random()**1.5; a = r.uniform(0, 6.28); x, y = R * cos(a), R * sin(a)
            if frei(x, y) or N.noise((x * .13, y * .13, 4.)) < -.12 or (s.loch and math.hypot(x - s.loch[0], y - s.loch[1]) < s.loch[2] * 1.15): continue
            s.gras.append(lk(arten[r.integers(5)], (x, y, s.h(x, y) - .02), r.uniform(.8, 1.7) * (1 + R / 90), (r.normal(0, .1), r.normal(0, .1), r.uniform(0, 6.28))))
        # Felsen
        m, t = neu('fels'); g = nd(t, 'ShaderNodeTexCoord').outputs['Object']; w = noise(t, g, 1.6, 5, .6); sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g, sp.inputs[0]); ba = mth(t, 'SINE', mth(t, 'ADD', mth(t, 'MULTIPLY', sp.outputs[2], 16.), mth(t, 'MULTIPLY', w, 9.))); c = mixc(t, rng_(t, ba, -.8, .8), (.27, .125, .060), (.46, .27, .145)); n = noise(t, g, 7, 6, .7); s.finish(t, pbr(t, c, .92, bump(t, mth(t, 'ADD', n, mth(t, 'MULTIPLY', ba, .18)), .9, .05), 0, .2).outputs[0]); fe = []
        th, ph = np.meshgrid(np.linspace(0, pi, 26), np.linspace(0, 2 * pi, 44, endpoint=False), indexing='ij'); K = np.stack([np.sin(th) * np.cos(ph), np.sin(th) * np.sin(ph), np.cos(th)], -1).reshape(-1, 3)
        for k in range(5): v = [p * (1 + .42 * N.noise(p * 1.1 + A3(k * 7, 0, 0)) + .13 * N.noise(p * 3.2 + A3(0, k * 5, 0)) + .03 * N.noise(p * 9)) for p in K]; v = [(x, y, max(z, -.35) * .72) for x, y, z in v]; fe.append(raus(netz('felsb', v, flaechen(26, 44)[:, ::-1], m)))
        for _ in range(150):
            R = 5 + 50 * r.random()**1.3; a = r.uniform(0, 6.28); x, y = R * cos(a), R * sin(a); g_ = min(1.5, .10 + .5 * r.random()**3 * (1 + R / 25))
            if frei(x, y) or (abs(y) < 3.2 and g_ > .3) or (s.loch and math.hypot(x - s.loch[0], y - s.loch[1]) < s.loch[2] * 1.2): continue
            lk(fe[r.integers(5)], (x, y, s.h(x, y)), (g_ * r.uniform(.8, 1.4), g_, g_ * r.uniform(.6, 1.1)), (0, 0, r.uniform(0, 6.28)))
        for _ in range(420): R = 2 + 14 * r.random(); a = r.uniform(0, 6.28); x, y = R * cos(a), R * sin(a); lk(fe[r.integers(5)], (x, y, s.h(x, y)), .012 + .05 * r.random()**3, (0, 0, r.uniform(0, 6.28)))
        # Schirmakazien: verzweigter Stamm, flache Krone aus vielen kleinen Blattbüscheln
        mr = m_glatt(s, 'rinde', (.20, .125, .075), .95, 0, 0, .8, 9.); m, t = neu('laub'); oi = attr(t, 'hoehe').outputs['Fac']; c = mixc(t, oi, (.085, .095, .022), (.27, .25, .075)); p = pbr(t, c, .8, None, 0, .2); q = nd(t, 'ShaderNodeBsdfTranslucent'); t.links.new(c, q.inputs[0]); mx = nd(t, 'ShaderNodeMixShader'); mx.inputs[0].default_value = .35; t.links.new(p.outputs[0], mx.inputs[1]); t.links.new(q.outputs[0], mx.inputs[2]); s.finish(t, mx.outputs[0]); s.baum = []
        for k in range(4):
            L, tips = [], []
            def ast(p, d, l, q, n):
                P = [A3(p)]
                for i in range(6): d = d + r.normal(0, .10, 3) + (0, 0, .02); d /= np.linalg.norm(d); P.append(P[-1] + d * l / 6)
                L.append((P, np.linspace(q, q * .62, 7), (1, 0, .1), 1.))
                if n == 0: tips.append(P[-1]); return
                for j in range(3 if n > 1 else 4): w = r.uniform(0, 6.28); e = d * .75 + A3(cos(w), sin(w), .05) * r.uniform(.65, 1.0); e[2] = max(e[2], .12); ast(P[-1 - (j % 2)], e / np.linalg.norm(e), l * r.uniform(.62, .80), q * .58, n - 1)
            ast((0, 0, -.2), A3(r.normal(0, .15), r.normal(0, .15), 1), 2.6, .20, 3); v, f, u = viele(L, 7); st = raus(netz('stamm', v, f, mr)); T_ = A3(tips); top = np.percentile(T_[:, 2], 80); v, f, hh = [], [], []
            for p in T_:
                for _ in range(46): c_ = p + r.normal(0, 1, 3) * (.50, .50, .13); c_[2] = mix(c_[2], top + .1, .45); b = r.normal(0, 1, 3); b /= np.linalg.norm(b); o = np.cross(b, r.normal(0, 1, 3)); o /= np.linalg.norm(o); z = r.uniform(.05, .11); q = len(v); v += [c_ - b * z, c_ + o * z * .45, c_ + b * z, c_ - o * z * .45]; f.append((q, q + 1, q + 2, q + 3)); hh += [np.clip(.5 + (c_[2] - top) * 1.6 + r.normal(0, .15), 0, 1)] * 4
            s.baum.append((st, raus(netz('laub', v, f, m, dict(hoehe=hh)))))
        s.bp = []
        for x, y, g_ in [(9, 17, 1.35), (-13, 21, 1.5), (1.5, 30, 1.4), (-27, 26, 1.5), (24, 30, 1.6), (-6, 44, 1.6), (17, 50, 1.7), (-34, 8, 1.4), (33, 12, 1.5), (-40, 40, 1.8), (40, 44, 1.8), (-20, -24, 1.5), (18, -26, 1.5), (-48, -8, 1.6), (50, -4, 1.7), (0, -42, 1.6), (-30, 58, 1.8), (6, 64, 1.9)]:
            k = r.integers(4); w = r.uniform(0, 6.28); z = s.h(x, y)
            for me in s.baum[k]: s.bp.append(lk(me, (x, y, z), g_, (0, 0, w)))
_z = iter(range(10**9))
