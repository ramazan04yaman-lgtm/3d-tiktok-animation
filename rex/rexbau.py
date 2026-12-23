# T-Rex in Blender: Schuppenhaut (oben rot), Zähne, Krallen, Augen, Rückenstacheln
import bpy, math, numpy as np, os, sys
from wald import *; from tiere import attr, plain; import rexform as F_
REXF = [(.25, .165, .09), (.105, .052, .024), (.30, .020, .010), (.15, .010, .008), (.045, .014, .010), (.025, .008, .006)]
TRIF = [(.24, .20, .12), (.085, .085, .045), (.055, .075, .042), (.022, .034, .022), (.030, .028, .016), (.42, .13, .025)]
def haut(W, C=REXF, s1=24, s2=62):
    m = bpy.data.materials.new('haut'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new; re = attr(t, 'rest').outputs['Vector']; pat = attr(t, 'pat').outputs['Fac']; au = attr(t, 'pat2').outputs['Fac']; mo = attr(t, 'mouth').outputs['Fac']
    n1, n2 = noise(t, re, 1.3, 4, .6), noise(t, re, 6, 4, .65)
    def vor(sc, feat='F1'):
        v = nd(t, 'ShaderNodeTexVoronoi', feature=feat); w = nd(t, 'ShaderNodeVectorMath', operation='MULTIPLY_ADD'); nz = nd(t, 'ShaderNodeTexNoise'); L(re, nz.inputs['Vector']); nz.inputs['Scale'].default_value = 5; L(nz.outputs[1], w.inputs[0]); w.inputs[1].default_value = (.035,) * 3; L(re, w.inputs[2]); L(w.outputs[0], v.inputs['Vector']); v.inputs['Scale'].default_value = sc; return v
    a, b = vor(s1, 'DISTANCE_TO_EDGE'), vor(s2, 'DISTANCE_TO_EDGE'); big = rng_(t, a.outputs[0], .0, .30); kl = rng_(t, b.outputs[0], .0, .3); cell = vor(s1); cc = nd(t, 'ShaderNodeSeparateColor'); L(cell.outputs['Color'], cc.inputs[0])
    h = mth(t, 'ADD', mth(t, 'MULTIPLY', pat, 1.), mth(t, 'ADD', mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n1, .5), 1.3), mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', n2, .5), .5)))
    c = mixc(t, rng_(t, h, -.75, .05), C[0], C[1]); c = mixc(t, rng_(t, h, .12, .62), c, C[2]); c = mixc(t, rng_(t, h, .75, 1.25), c, C[3])
    sp = nd(t, 'ShaderNodeSeparateXYZ'); L(re, sp.inputs[0]); st = mth(t, 'SINE', mth(t, 'ADD', mth(t, 'MULTIPLY', sp.outputs[0], 5.2), mth(t, 'MULTIPLY', n1, 7.))); c = mixc(t, mth(t, 'MULTIPLY', mth(t, 'MULTIPLY', rng_(t, st, .35, .8), rng_(t, sp.outputs[0], 1.6, 3.)), mth(t, 'MULTIPLY', rng_(t, h, -.35, .4), .7)), c, C[4])
    c = mixc(t, mth(t, 'MULTIPLY', cc.outputs[0], .5), c, (.62, .40, .24), 'OVERLAY'); c = mixc(t, mth(t, 'MULTIPLY', mth(t, 'SUBTRACT', 1., big), .34), c, (.02, .010, .007)); c = mixc(t, mth(t, 'MULTIPLY', au, .8), c, C[5]); c = mixc(t, mo, c, mixc(t, n2, (.22, .035, .035), (.46, .13, .12)))
    p = nd(t, 'ShaderNodeBsdfPrincipled'); L(c, p.inputs['Base Color']); L(mixc(t, mo, (.55,) * 3, (.2,) * 3), p.inputs['Roughness']); p.inputs['Specular IOR Level'].default_value = .45
    bp = nd(t, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .03; ht = mth(t, 'ADD', mth(t, 'MULTIPLY', big, .8), mth(t, 'ADD', mth(t, 'MULTIPLY', kl, .25), mth(t, 'MULTIPLY', n2, 1.9))); L(mth(t, 'MULTIPLY', ht, mth(t, 'SUBTRACT', 1., mth(t, 'MULTIPLY', mo, .8))), bp.inputs['Height']); L(bp.outputs[0], p.inputs['Normal']); W.finish(t, p.outputs[0]); return m
def kegel(V, F, p, d, l, w, seite, bieg=.25, th=.75, n=8, K=6):  # gebogener Zahn/Kralle/Stachel
    p, d, q = (np.array(v, float) for v in (p, d, seite)); d /= np.linalg.norm(d); q -= d * (q @ d); q /= np.linalg.norm(q); r = np.cross(d, q); b0 = len(V)
    for k in range(K):
        u = k / K; c = p + d * l * (u * 1.12 - .12) + q * bieg * l * u * u; rr = w * (1 - u**1.7)**.8 + .001; V.extend(c + rr * (math.cos(a) * q + th * math.sin(a) * r) for a in np.linspace(0, 6.2832, n, endpoint=False))
    V.append(p + d * l + q * bieg * l); F.extend((b0 + k * n + j, b0 + k * n + (j + 1) % n, b0 + k * n + n + (j + 1) % n, b0 + k * n + n + j) for k in range(K - 1) for j in range(n)); F.extend((b0 + (K - 1) * n + j, b0 + (K - 1) * n + (j + 1) % n, len(V) - 1) for j in range(n))
def teile():
    r = np.random.default_rng(3); Z, K, D = ([], []), ([], []), ([], []); co, si = math.cos(F_.OPEN), math.sin(F_.OPEN); f = F_; H = f.HS
    for sd in (-1, 1):
        for i in range(13):  # oben
            t = i / 12; x = .045 + 1.0 * t**1.08; w = float(np.interp(x, f.HX, f.HW)); y = w * .80 if x > .1 else w * (.25 + .55 * x / .1); z = f.H0 + float(np.interp(x, f.HX, f.HB)) - .005; l = (.095 + .13 * math.exp(-((t - .36) / .22)**2)) * r.uniform(.8, 1.12) * (1 - .35 * t); kegel(*Z, f.kh((x, sd * y, z + .02)), (.10, sd * .10, -1), l * H, .034 * H * (.75 + l * 1.8), (1, 0, 0))
        for i in range(12):  # unten
            t = i / 11; u = .955 - .72 * t; xj = -u * f.JL; wj = (.37 - .19 * u) * math.sqrt(max(0, 1 - max(0, (u - .8) / .2)**2.2)) * .74; zj = -.02 + .03 * math.sin(u * 3); p = (f.JH[0] + xj * co - zj * si, sd * max(.03, wj), f.JH[1] + xj * si + zj * co); l = (.085 + .075 * math.exp(-((t - .3) / .25)**2)) * r.uniform(.8, 1.1) * (1 - .3 * t); kegel(*Z, f.kh(p), (-si * .6, 0, co), l * H, .030 * H * (.75 + l * 1.8), (1, 0, .1))
        for dy, L in ((-.30, .60), (0, .78), (.30, .62)): kegel(*K, (5.10 - L - .02, sd * (.74 + dy), .125), (-1, sd * dy * .5, -.12), .27, .085, (0, 0, -1), .22, .8)
        for dy in (-.045, .05): kegel(*K, (2.80, sd * (.79 + dy * 1.4), 2.21), (-.8, 0, -.6), .15, .034, (0, 0, -1), .3)
        for i, x in enumerate(np.linspace(2.0, 9.6, 44)): z = float(np.interp(x, f.BX, f.BT)); w = float(np.interp(x, f.BX, f.BW)); kegel(*D, (x, sd * w * .16, z - .03), (.5, sd * .15, 1), r.uniform(.07, .13) * (1.2 if x < 6 else .8), .038, (1, 0, 0), .3)
    for x in np.linspace(1.75, 10.6, 60): z = float(np.interp(x, f.BX, f.BT)); kegel(*D, (x, 0, z - .03), (.55, 0, 1), .19 * math.sin(math.pi * min(1, (x - 1.0) / 11))**.6, .05, (1, 0, 0), .3, .6)
    return Z, K, D
def netz(name, V, F, mat, attrs={}):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F if isinstance(F, list) else F.tolist()); me.shade_smooth()
    for k, v in attrs.items(): me.attributes.new(k, 'FLOAT_VECTOR' if v.ndim == 2 else 'FLOAT', 'POINT').data.foreach_set('vector' if v.ndim == 2 else 'value', v.astype('f4').ravel())
    me.materials.append(mat); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
def augen(W):
    m = bpy.data.materials.new('auge'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); o = nd(t, 'ShaderNodeTexCoord').outputs['Object']; sp = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(o, sp.inputs[0]); r = mth(t, 'SQRT', mth(t, 'ADD', mth(t, 'MULTIPLY', sp.outputs[0], sp.outputs[0]), mth(t, 'MULTIPLY', sp.outputs[1], sp.outputs[1])))
    c = mixc(t, rng_(t, r, .75, .95), mixc(t, noise(t, o, 6, 3, .6), (.60, .16, .01), (.80, .38, .03)), (.03, .01, .005)); c = mixc(t, rng_(t, r, .36, .30), c, (.002, .002, .002)); b = nd(t, 'ShaderNodeBsdfPrincipled'); t.links.new(c, b.inputs['Base Color']); b.inputs['Roughness'].default_value = .05; b.inputs['Coat Weight'].default_value = 1; W.finish(t, b.outputs[0]); out = []
    for sd in (-1, 1): bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.scale = (.056,) * 3; o.location = F_.kh((.90, sd * .322, F_.H0 + .372)); o.rotation_euler = Vector((-.38, sd, .06)).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); out.append(o)
    return out
def rex(W):
    d = np.load('build/rex.npz'); Z, K, D = teile(); return [netz('rex', d['v'], d['f'], haut(W), dict(rest=d['v'], pat=d['pat'], pat2=d['pat2'], mouth=d['mouth'])), netz('zaehne', *Z, plain('zahn', W, (.70, .58, .38), .25)), netz('krallen', *K, plain('kralle', W, (.035, .026, .02), .35)), netz('stacheln', *D, plain('stachel', W, (.10, .022, .014), .5))] + augen(W)
