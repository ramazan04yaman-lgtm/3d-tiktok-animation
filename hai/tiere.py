# Tiere in Blender: Haut-Material, Zähne, Augen, Schwimmbewegung (Wirbelsäulen-Biegung + Kiefer)
import bpy, numpy as np, math
from mathutils import Vector, Matrix
import shark, orca, whale
sst = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
CFG = {'shark': dict(m=shark, piv=1.7, axis='y', wl=5.2, eye=(.50, .243, .085, .034)), 'orca': dict(m=orca, piv=2.4, axis='z', wl=8.5, eye=(.80, .44, .02, .034)), 'whale': dict(m=whale, piv=5.5, axis='z', wl=19., eye=(3.25, 1.24, -.32, .085))}
def upper_y(kind, x, z):  # halbe Breite des Kopfes auf Höhe z
    c = CFG[kind]['m']; t, b, w = (float(shark.P(c.S_, q)(x)) for q in (c.TOP, c.BOT, c.WID)); f = abs((z - (t + b) / 2) / ((t - b) / 2)); return w * max(0, 1 - f**2.1)**(1 / 2.1)
def teeth(kind):
    V, F = [], []; r = np.random.default_rng(5); c = CFG[kind]['m']; hx, hz = c.HINGE
    def tooth(p, out, along, h, w, th, up):
        n0 = len(V); p, out, along = map(np.array, (p, out, along)); 
        if kind == 'shark':  # dreieckig, flach, leicht gebogen
            for k, (s, l) in enumerate(((1, -.25), (.86, .18), (.55, .52), (.24, .82))):
                for a, o in ((-1, 0), (-.45, .8), (.45, .8), (1, 0), (0, -.7)): V.append(p + along * a * w * s + out * (o * th * s - l * l * th * .8) + np.array([0, 0, up * h * l]))
            m = 5; L = 4
        else:
            for k, (s, l) in enumerate(((1, -.3), (1, .2), (.8, .6), (.45, .88))):
                for q in range(6): a = q / 6 * 2 * math.pi; V.append(p + along * math.cos(a) * w * s + out * (math.sin(a) * w * s - l * l * th) + np.array([0, 0, up * h * l]))
            m = 6; L = 4
        for k in range(L - 1):
            for q in range(m): F.append((n0 + k * m + q, n0 + k * m + (q + 1) % m, n0 + (k + 1) * m + (q + 1) % m, n0 + (k + 1) * m + q))
        V.append(p - out * th * .8 + np.array([0, 0, up * h])); e = len(V) - 1
        for q in range(m): F.append((n0 + (L - 1) * m + q, n0 + (L - 1) * m + (q + 1) % m, e))
    co, si = math.cos(c.OPEN), math.sin(c.OPEN); rows = ((0, 1.), (.032, .72)) if kind == 'shark' else ((0, 1.),); n = 13 if kind == 'shark' else 11
    for row, sc in rows:
        for sd in (-1, 1):
            for i in range(n):
                t = (i + .5 + (.5 if row else 0)) / n
                # Oberkiefer
                if kind == 'shark': x = .455 + row + .42 * t**1.9; z = hz - .1 * (x - hx) + .012; y = upper_y(kind, x, z - .02) - .03 - row; y = (.016 + 1.25 * y * min(1, t * 2.2)) if t < .42 else y; h = .066 * (1 - .55 * t) * sc; w = .026 * (1 - .4 * t) * sc
                else: x = .16 + .72 * t; z = hz + .008; y = max(.02, upper_y(kind, x, z - .02) - .05); h = .075 * math.sin(math.pi * (.2 + .7 * t)); w = .021
                e = .01; y2 = upper_y(kind, x + e, z - .02) - .03 - row; tl = np.array([e, sd * (y2 - y if kind == 'shark' else (upper_y(kind, x + e, z - .02) - .05 - y)), 0]); tl /= np.linalg.norm(tl); ou = np.array([-abs(tl[1]), sd * tl[0], 0])
                tooth((x, sd * y, z), ou, tl, h * r.uniform(.9, 1.1), w, .011, -1)
                # Unterkiefer (in Kieferkoordinaten, dann drehen)
                LJ, WJ, tz = (.52, .285, -.02) if kind == 'shark' else (.98, .37, -.02); u = .995 - .75 * t**1.9 if kind == 'shark' else .93 - .7 * t
                fy = lambda u: WJ * max(0, 1 - u**(2.6 if kind == 'shark' else 2.8))**.5 - (.020 if kind == 'shark' else .05) - row * .6
                y = max(.010 + .035 * i, fy(u)) if t < .3 else fy(u); tl = np.array([.01 * LJ * co, sd * (max(.008, fy(u - .01)) - y), .0]); tl /= np.linalg.norm(tl); ou = np.array([-abs(tl[1]), sd * tl[0], 0]); xj = -u * LJ + row
                tooth((hx + xj * co - tz * si, sd * y, hz + xj * si + tz * co - .004), ou, tl, (.058 * (1 - .5 * t) * sc if kind == 'shark' else .07), (.017 if kind == 'shark' else .02) * sc, .010, 1)
    return np.array(V), F
def nd(t, typ, **kw):
    n = t.nodes.new(typ)
    for k, v in kw.items():
        if k[0] == 'i' and k[1:].isdigit(): (t.links.new(v, n.inputs[int(k[1:])]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[int(k[1:])], 'default_value', v))
        else: setattr(n, k, v)
    return n
def mth(t, op, *a, clamp=False):
    n = t.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
    for i, v in enumerate(a): (t.links.new(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], 'default_value', v))
    return n.outputs[0]
def mixc(t, f, a, b, mode='MIX'):
    n = t.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; n.clamp_factor = True
    for s, v in ((n.inputs[0], f), (n.inputs[6], a), (n.inputs[7], b)): (t.links.new(v, s) if isinstance(v, bpy.types.NodeSocket) else setattr(s, 'default_value', v if not isinstance(v, tuple) or len(v) == 4 else (*v, 1)))
    return n.outputs[2]
def attr(t, name): return nd(t, 'ShaderNodeAttribute', attribute_name=name)
def noise(t, vec, scale, detail=4, rough=.55, stretch=None):
    if stretch: m = nd(t, 'ShaderNodeMapping'); t.links.new(vec, m.inputs[0]); m.inputs['Scale'].default_value = stretch; vec = m.outputs[0]
    n = nd(t, 'ShaderNodeTexNoise'); t.links.new(vec, n.inputs['Vector']); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; return n.outputs[0]
def rng_(t, v, a, b, c=0., d=1.): n = nd(t, 'ShaderNodeMapRange', interpolation_type='SMOOTHSTEP'); t.links.new(v, n.inputs[0]); [setattr(n.inputs[i + 1], 'default_value', q) for i, q in enumerate((a, b, c, d))]; return n.outputs[0]
def skin(kind, water, look=None, mode=None):
    m = bpy.data.materials.new('haut_' + kind); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; k = CFG[kind].get('sc', 1)
    re = attr(t, 'rest').outputs['Vector']; pat = attr(t, 'pat').outputs['Fac']; p2 = attr(t, 'pat2').outputs['Fac']; mo = attr(t, 'mouth').outputs['Fac']
    n1 = noise(t, re, 2.2, 3, .6); n2 = noise(t, re, 14, 3, .65); n3 = noise(t, re, 60, 0, .5); scr = noise(t, re, 7, 2, .4, (1, 5, 6)); scars = rng_(t, mth(t, 'ABSOLUTE', mth(t, 'SUBTRACT', scr, .5)), .006, .0)
    scars = mth(t, 'MULTIPLY', scars, rng_(t, noise(t, re, 1.1, 1), .52, .62))
    if kind == 'shark':
        lk = look or dict(top=(.060, .078, .092), mid=(.135, .155, .165), belly=(.62, .63, .60))
        back = mixc(t, rng_(t, pat, .05, .45), lk['mid'], lk['top']); back = mixc(t, rng_(t, n1, .35, .7, 0, .55), back, lk['top']); back = mixc(t, mth(t, 'MULTIPLY', scars, .55), back, (.42, .45, .45))
        edge = mth(t, 'ADD', pat, mth(t, 'ADD', mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), .17), mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n2, .5), .10)))
        col = mixc(t, rng_(t, edge, -.022, .03), lk['belly'], back); rough = .42; bump = .22
    elif kind == 'whale':
        b0 = mixc(t, n1, (.045, .065, .085), (.11, .14, .165)); b0 = mixc(t, rng_(t, noise(t, re, 3.5, 2), .60, .72, 0, .6), b0, (.26, .29, .31)); col = mixc(t, rng_(t, mth(t, 'ADD', pat, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), .6)), -.12, .12), mixc(t, rng_(t, p2, -.9, .3), (.16, .18, .19), (.52, .53, .51)), b0); rough = .38; bump = .3
    else:
        blk = mixc(t, n1, (.006, .007, .009), (.016, .018, .022)); blk = mixc(t, mth(t, 'MULTIPLY', scars, .5), blk, (.11, .12, .13)); blk = mixc(t, mth(t, 'MULTIPLY', rng_(t, mth(t, 'ADD', p2, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), .2)), -.05, .1), .8), blk, (.17, .19, .21))
        col = mixc(t, rng_(t, mth(t, 'ADD', pat, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), .035)), -.006, .006), blk, mixc(t, n1, (.66, .66, .62), (.80, .80, .77))); rough = .26; bump = .05
    col = mixc(t, mth(t, 'MULTIPLY', n2, .35), col, (.5, .5, .5), 'OVERLAY'); col = mixc(t, mo, col, mixc(t, n2, (.30, .055, .05), (.50, .17, .15)))
    b = nd(t, 'ShaderNodeBsdfPrincipled'); L(water.caustic(t, col), b.inputs['Base Color']); L(mixc(t, mo, (rough,) * 3, (.18,) * 3), b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value = .4
    bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02 * k; L(mth(t, 'ADD', mth(t, 'MULTIPLY', n3, .5), mth(t, 'ADD', n2, mth(t, 'MULTIPLY', scars, -.6))), bp.inputs['Height']); L(bp.outputs[0], b.inputs['Normal'])
    out = b.outputs[0]
    if mode:
        lw = nd(t, 'ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; fc = lw.outputs[1]; e = nd(t, 'ShaderNodeEmission'); x = nd(t, 'ShaderNodeMixShader')
        if mode == 'xray': e.inputs[0].default_value = (.10, .62, .85, 1); e.inputs[1].default_value = 1.3; t.links.new(mth(t, 'ADD', mth(t, 'POWER', fc, 1.8), .05), x.inputs[0]); L(nd(t, 'ShaderNodeBsdfTransparent').outputs[0], x.inputs[1])
        else: f = mth(t, 'ADD', fc, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), .7)); c = mixc(t, rng_(t, f, .1, .45), (1.6, .75, .10), (.95, .10, .02)); c = mixc(t, rng_(t, f, .4, .95), c, (.16, .01, .16)); L(c, e.inputs[0]); x.inputs[0].default_value = .88; L(out, x.inputs[1])
        L(e.outputs[0], x.inputs[2]); out = x.outputs[0]
    water.finish(t, out); return m
def plain(name, water, col, rough, bump=0, caust=True, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); b = nd(t, 'ShaderNodeBsdfPrincipled'); c = nd(t, 'ShaderNodeRGB'); c.outputs[0].default_value = (*col, 1)
    t.links.new(water.caustic(t, c.outputs[0]) if caust else c.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = rough; water.finish(t, b.outputs[0]); return m
class Tier:
    def __init__(s, kind, water, name=None, look=None, scale=1):
        d = np.load(f'build/{kind}.npz'); s.kind = kind; s.c = CFG[kind]; name = name or kind; s.emp = bpy.data.objects.new(name, None); bpy.context.collection.objects.link(s.emp); s.sc = scale; s.parts = []
        me = bpy.data.meshes.new(name); me.from_pydata(d['v'], [], d['f'].tolist()); me.shade_smooth()
        for k in ('pat', 'pat2', 'mouth'): me.attributes.new(k, 'FLOAT', 'POINT').data.foreach_set('value', d[k])
        me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', d['v'].ravel()); s._add(me, d['v'], skin(kind, water, look))
        s.mats = {None: me.materials[0]}; s.main = s.parts[0][0]
        if kind == 'shark': s.mats.update({k: skin(kind, water, look, k) for k in ('xray', 'heat')})
        v, f = teeth(kind) if kind != 'whale' else (np.zeros((3, 3)), [(0, 1, 2)]); me = bpy.data.meshes.new(name + '_z'); me.from_pydata(v, [], f); me.shade_smooth(); s._add(me, v.astype('f4'), plain('zahn', water, (.80, .77, .68), .22))
        x, y, z, r = s.c['eye']; bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r); o = bpy.context.object; e = np.array([q.co for q in o.data.vertices]); fc = [tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o)
        v = np.concatenate([e + (x, -y, z), e + (x, y, z)]); f = fc + [tuple(i + len(e) for i in q) for q in fc]; me = bpy.data.meshes.new(name + '_a'); me.from_pydata(v, [], f); me.shade_smooth(); s._add(me, v.astype('f4'), plain('auge', water, (.004, .005, .008), .04, caust=False))
        if kind == 'shark':  # Leber: zwei lange Lappen (nur im Röntgenbild sichtbar)
            vs, fs = [], []
            for sd in (-1, 1):
                b = len(vs) * 1; U = np.linspace(0, 1, 26)
                for u in U:
                    r = .17 * math.sin(math.pi * min(1, u**.62 * .985 + .012)) + .004; vs += [(1.36 + 1.55 * u, sd * (.17 - .05 * u) + r * .85 * math.cos(a), -.10 + .10 * u + r * 1.25 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 18, endpoint=False)]
                fs += [(b + i * 18 + j, b + i * 18 + (j + 1) % 18, b + i * 18 + 18 + (j + 1) % 18, b + i * 18 + 18 + j) for i in range(25) for j in range(18)]
            me = bpy.data.meshes.new(name + '_leber'); me.from_pydata(vs, [], fs); me.shade_smooth(); m = bpy.data.materials.new('leber'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); lw = nd(t, 'ShaderNodeLayerWeight'); e = nd(t, 'ShaderNodeEmission'); t.links.new(mixc(t, lw.outputs[1], (1.5, .32, .05), (.5, .04, .02)), e.inputs[0]); s.glow = e.inputs[1]; water.finish(t, e.outputs[0]); s._add(me, np.array(vs, 'f4'), m); s.leber = s.parts[-1][0]
        s.zeig(False)
    def zeig(s, an=True, mode=None):
        for p in s.parts: p[0].hide_render = not an
        if s.kind == 'shark': s.leber.hide_render = not (an and mode == 'xray')
        if s.main.data.materials[0] != s.mats[mode]: s.main.data.materials[0] = s.mats[mode]
    def _add(s, me, rest, mat):
        me.materials.append(mat); o = bpy.data.objects.new(me.name, me); bpy.context.collection.objects.link(o); o.parent = s.emp; c = s.c['m']; a, b = rest[:, 0] - c.HINGE[0], rest[:, 2] - c.HINGE[1]
        # Gewicht Unterkiefer: Winkel um das Gelenk; nach hinten weich auslaufend
        ph = np.arctan2(-b, np.maximum(-a, 1e-4)); hi = .62 * c.OPEN; lo = .38 * c.OPEN; w = sst(lo, hi, ph) * sst(.22, -.12, a) * (b < .02); s.parts.append((o, rest.astype('f8'), w))
    def pose(s, loc=(0, 0, 0), yaw=0, pitch=0, roll=0, phase=0, amp=1, jaw=0., bend=0., arch=0.):
        """yaw 0 = schwimmt Richtung -x; jaw 0 = zu, 1 = Grundstellung offen, >1 weiter; bend = Kurve, arch = Bauch/Rücken"""
        if s.main.hide_render: s.zeig()
        c = s.c; m = c['m']; Lm = c['m'].S_[-1]; X = np.linspace(-.5, Lm * 1.12, 260); u = np.clip(X / Lm, 0, 1.12); k = 2 * np.pi / c['wl']
        A = amp * Lm * (.012 + .012 * (1 - u)**2 + .075 * np.clip(u - .15, 0, 2)**1.9); wave = A * np.sin(k * X - phase); sl = np.gradient(wave, X); lat, ver = (sl, 0 * sl) if c['axis'] == 'y' else (0 * sl, sl)
        lat = lat + bend * (X - c['piv']) / Lm * 1.0; ver = ver + arch * (X - c['piv']) / Lm; dx = np.cos(lat) * np.cos(ver); dy = np.sin(lat) * np.cos(ver); dz = np.sin(ver); h = X[1] - X[0]
        C = np.stack([np.cumsum(q) * h for q in (dx, dy, dz)], 1); i0 = np.argmin(abs(X - c['piv'])); C -= C[i0]
        off = np.interp(c['piv'], X, wave); C[:, 1 if c['axis'] == 'y' else 2] += off
        for o, R, w in s.parts:
            V = R.copy(); th = (1 - jaw) * m.OPEN * .96 * w; a, b = V[:, 0] - m.HINGE[0], V[:, 2] - m.HINGE[1]; ct, st = np.cos(th), np.sin(th); V[:, 0] = m.HINGE[0] + a * ct + b * st; V[:, 2] = m.HINGE[1] - a * st + b * ct
            x = V[:, 0]; cx = [np.interp(x, X, C[:, i]) for i in range(3)]; la, ve = np.interp(x, X, lat), np.interp(x, X, ver); y, z = V[:, 1], V[:, 2]
            out = np.stack([cx[0] - np.sin(la) * y - np.sin(ve) * np.cos(la) * z, cx[1] + np.cos(la) * y - np.sin(ve) * np.sin(la) * z, cx[2] + np.cos(ve) * z], 1); o.data.vertices.foreach_set('co', out.astype('f4').ravel()); o.data.update()
        s.emp.matrix_world = Matrix.Translation(loc) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Rotation(pitch, 4, 'Y') @ Matrix.Rotation(roll, 4, 'X') @ Matrix.Scale(s.sc, 4)
