# Flussufer im Tropenwald: Sumpf ohne Ruine, helles Tageslicht, Dunst auch für durchsichtige Haut
import sys, os; sys.path[:0] = ['../hydra2', '../rex', '../hai']; import sumpf; from sumpf import *
def palme(r, H=7.):  # Stamm + gebogene Fiederwedel -> zwei Netze
    V, F = [], []; K = 9; n = 16; b = r.uniform(-.9, .9)
    for i in range(n): u = i / (n - 1); q = .17 * (1 - .35 * u) * (1 + .10 * (i % 2)); V += [(b * u * u + q * math.cos(a), q * math.sin(a), H * u) for a in np.linspace(0, 2 * math.pi, K, endpoint=False)]
    F = [(i * K + j, i * K + (j + 1) % K, i * K + K + (j + 1) % K, i * K + K + j) for i in range(n - 1) for j in range(K)]; V2, F2 = [], []
    for k in range(17):
        a = k * 2.4 + r.uniform(-.2, .2); el = r.uniform(-.2, 1.15); L = r.uniform(2.3, 3.2); d = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-d[1], d[0], 0)); P = [np.array((b, 0, H)) + d * L * u * math.cos(el * (1 - u * .4)) + np.array((0, 0, L * (math.sin(el) * u - .75 * u * u))) for u in np.linspace(0, 1, 34)]
        for i in range(2, 34):
            T = P[i] - P[i - 1]; T /= np.linalg.norm(T); l = .85 * math.sin(math.pi * min(1, (i + 3) / 37))**.7
            for q in (1, -1): c = P[i]; e = c + (sd * q * .85 + T * .55 + np.array((0, 0, -.35))) * l * r.uniform(.85, 1.1); m = (c + e) / 2 + np.array((0, 0, .05)); o = len(V2); V2 += [c - T * .02, c + T * .02, m + T * .035, m - T * .035, e]; F2 += [(o, o + 1, o + 2, o + 3), (o + 3, o + 2, o + 4)]
    return V, F, V2, F2
def busch(r):  # große Blätter (Bananenstaude)
    V, F = [], []
    for k in range(15):
        a = k * 2.4; el = r.uniform(.5, 1.35); L = r.uniform(1.1, 2.1); d = np.array((math.cos(a), math.sin(a), 0)); sd = np.array((-d[1], d[0], 0)); o = len(V); U = np.linspace(0, 1, 12)
        for u in U: c = d * L * u * math.cos(el) + np.array((0, 0, L * (math.sin(el) * u - .55 * u**2.4))); w = .02 + .26 * math.sin(math.pi * max(0, u - .22) / .78)**.8 if u > .22 else .02; V += [c - sd * w + (0, 0, .07 * w / .26), c, c + sd * w + (0, 0, .07 * w / .26)]
        F += [(o + 3 * i + j, o + 3 * i + j + 1, o + 3 * i + j + 4, o + 3 * i + j + 3) for i in range(11) for j in range(2)]
    return V, F
class Fluss(Sumpf):
    def tief(s, x, y):  # Fluss quer hinter dem Ufer
        u = 2.6 + .7 * math.sin(x * .33 + .6) + .35 * N.noise((x * .5, 1.3, 3.)); return max(0., min(1., (y - u) / 2.6)) * max(0., min(1., (21 + 1.5 * math.sin(x * .2) - y) / 3.))
    def stimmung(s, name='tag'):
        super().stimmung(dict(hell='mittag', gold='tag').get(name, name))
        for q, v in zip(s.hc, dict(hell=((.34, .42, .44), (.045, .17, .42), (1.2, .95, .60)), gold=((.52, .33, .16), (.09, .16, .32), (1.9, .95, .36))).get(name, ())): q.default_value = (*v, 1)
        if name in ('hell', 'gold'): s.light.energy = dict(hell=7.2, gold=7.)[name]; s.jetzt = name + '_'
    def boden(s):
        super().boden(); s.vis = 300.; r = np.random.default_rng(11); neu_ = lambda n, V, F, m: (lambda me: (me.from_pydata([tuple(map(float, v)) for v in V], [], F), me.materials.append(m), me.shade_smooth(), me)[-1])(bpy.data.meshes.new(n)); mb = s.mat('palmblatt', (.040, .085, .014), (.12, .19, .035), 1.4, .45, 0, trans=.4); ms = s.mat('palmstamm', (.13, .095, .06), (.27, .21, .14), 3., .9, .8, .04, vec='Object', stretch=(1, 1, 5)); mk = s.mat('staude', (.045, .11, .016), (.13, .23, .04), 1.2, .38, 0, trans=.45)
        for o in list(bpy.data.objects):
            if o.name.startswith(('stamm', 'aeste')): bpy.data.objects.remove(o)
        PA = [palme(r, h) for h in (5.2, 7., 8.6)]; PM = [(neu_('ps', a, b, ms), neu_('pb', c, d, mb)) for a, b, c, d in PA]; BM = [neu_('staude', *busch(r), mk) for _ in range(3)]; obj = lambda me, x, y, sc: (lambda o: (bpy.context.collection.objects.link(o), setattr(o, 'location', (x, y, s.h(x, y) - .08)), setattr(o, 'rotation_euler', (0, 0, r.uniform(0, 6.28))), setattr(o, 'scale', (sc,) * 3), o)[-1])(bpy.data.objects.new(me.name, me)); s.palm = []; n = 0
        while n < 100:
            a, d = r.uniform(0, 6.28), 0; x, y = (r.uniform(-34, 34), 21.5 + 16 * r.random()**1.6) if n < 62 else (r.uniform(-30, 30), r.uniform(-24, 2.2)); a = math.atan2(y, x) % 6.2832; d = math.hypot(x, y)
            if s.h(x, y) < .02 or (y < 5 and (abs(x) < 9.5 or y < -5 and x < 8)): continue
            sc = r.uniform(.8, 1.25); w = r.uniform(0, 6.28); L = [obj(m, x, y, sc) for m in PM[n % 3]]; [setattr(o, 'rotation_euler', (0, 0, w)) for o in L]; [setattr(o, 'visible_shadow', not (180 < math.degrees(a) < 300 and d < 26)) for o in L]; s.palm += L; n += 1
        n = 0
        while n < 380:
            a, d = 0, 0; x, y = (r.uniform(-34, 34), 20.8 + 14 * r.random()**2) if n < 330 else (r.uniform(-26, 26), r.uniform(-20, 2.4))
            if s.h(x, y) < .03 or (y < 4 and (abs(x) < 8.5 or y < -4 and x < 7)): continue
            o = obj(BM[n % 3], x, y, r.uniform(.6, 1.35)); s.palm.append(o); n += 1
        for i, o in enumerate(s.gras):  # niedriges Ufergras, vorn viel freier Schlamm
            x, y = o.location[:2]; d = max(abs(x) - 1.5, abs(y + 1.5) * 1.3); fr = r.random(); o.hide_render = bool(fr < (.86 if d < 5.5 else .40)); o.scale = tuple(q * (.30 if d < 8 else .6) for q in o.scale)
        V, F, V2, F2 = [], [], [], []   # Kiesel und gefallene Blätter auf dem Ufer
        for _ in range(1500):
            x, y = r.uniform(-9, 9), r.uniform(-7, 2.9); z = s.h(x, y); q = .012 + .05 * r.random()**4; o = len(V); K = 8
            if N.noise((x * .5, y * .5, 7.)) < -.05: continue
            for zz, rr in ((-.3, .8), (.25, 1.), (.62, .62), (.75, .02)): V += [(x + q * rr * math.cos(a) * 1.25, y + q * rr * math.sin(a), z + q * zz) for a in np.linspace(0, 6.283, K, endpoint=False) + x]
            F += [(o + i * K + j, o + i * K + (j + 1) % K, o + i * K + K + (j + 1) % K, o + i * K + K + j) for i in range(3) for j in range(K)]
        for _ in range(520):
            x, y = r.uniform(-9, 9), r.uniform(-7, 2.7); a = r.uniform(0, 6.28); L = r.uniform(.05, .13); d = np.array((math.cos(a), math.sin(a), 0)); e = np.array((-d[1], d[0], 0)); o = len(V2); c = np.array((x, y, s.h(x, y) + .012)); bg = r.uniform(.0, .3)
            for u in np.linspace(0, 1, 6): w_ = L * .30 * math.sin(math.pi * u)**.7 + .001; m_ = c + d * L * (u - .5) * 2 + np.array((0, 0, bg * L * (2 * u - 1)**2)); V2 += [m_ - e * w_ + (0, 0, .3 * w_), m_, m_ + e * w_ + (0, 0, .3 * w_)]
            F2 += [(o + 3 * i + j, o + 3 * i + j + 1, o + 3 * i + j + 4, o + 3 * i + j + 3) for i in range(5) for j in range(2)]
        for n_, v_, f_, m_ in (('kiesel', V, F, s.mat('kiesel', (.10, .085, .065), (.26, .22, .17), 9., .7, .4, .01)), ('laub', V2, F2, s.mat('laub', (.12, .055, .015), (.26, .17, .04), 6., .7, 0, trans=.2))): bpy.context.collection.objects.link(bpy.data.objects.new(n_, neu_(n_, v_, f_, m_)))
        for i, o in enumerate(s.sch):  # Schilf ans Ufer
            k = i // 2; q = np.random.default_rng(k + 50); hin = k % 3; x = q.uniform(-24, 24) if hin else q.choice((-1, 1)) * q.uniform(4.5, 15)
            Y = np.linspace(18, 23, 40) if hin else np.linspace(1.5, 6, 40); H_ = np.array([s.h(x, y) for y in Y]); y = float(Y[np.argmin(np.abs(H_ - q.uniform(-.3, .06)))]); o.location = (x, y, s.h(x, y) - .05); o.scale = (q.uniform(.75, 1.2),) * 3
        for i, o in enumerate(s.ros): x, y = r.uniform(-13, 13), r.uniform(4.2, 15); o.location = (x, y, .012); o.hide_render = s.h(x, y) > -.25
        return s
    def saeulen(s, r): pass
    def dunst(s, t, sh):
        cd = nd(t, 'ShaderNodeCameraData'); g = nd(t, 'ShaderNodeNewGeometry'); d = nd(t, 'ShaderNodeVectorMath', operation='SCALE'); t.links.new(g.outputs['Incoming'], d.inputs[0]); d.inputs['Scale'].default_value = -1; e = nd(t, 'ShaderNodeEmission'); t.links.new(s.himmel(t, d.outputs[0]), e.inputs[0]); q = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], q.inputs[0])
        dn = mth(t, 'ADD', .7, mth(t, 'MULTIPLY', rng_(t, q.outputs[2], 3., .0), .35)); f = mth(t, 'SUBTRACT', 1., mth(t, 'EXPONENT', mth(t, 'MULTIPLY', dn, mth(t, 'DIVIDE', cd.outputs['View Distance'], -s.vis)))); lp = nd(t, 'ShaderNodeLightPath'); m = nd(t, 'ShaderNodeMixShader'); t.links.new(mth(t, 'MULTIPLY', f, lp.outputs['Is Camera Ray']), m.inputs[0]); t.links.new(sh, m.inputs[1]); t.links.new(e.outputs[0], m.inputs[2]); return m.outputs[0]
