# Löwin: ein Netz (Distanzfeld), einfache Knochen, Gang und Lauern
from tier import *; from form import cap, ell, smin, smax, body, mesh, curve
import form
LV = A3([(-.56, .125, .80), (-.40, .15, .52), (-.48, .145, .17), (-.54, .145, .0)]); LH = A3([(.52, .11, .82), (.38, .15, .50), (.68, .14, .27), (.56, .14, .0)])
def loewin(X, Y, Z):
    A = np.abs(Y); b = body(X, Y, Z, [-.86, -.70, -.50, -.20, .15, .45, .65, .74], [1.06, 1.05, 1.03, .96, .94, .98, .92, .84], [.82, .70, .58, .54, .60, .66, .72, .78], [.105, .135, .175, .195, .185, .165, .11, .04], 2.1)
    h = ell(X, A, Z, (-1.00, .02, 1.05), (.17, .125, .125)); h = smin(h, ell(X, A, Z, (-1.15, .018, 1.00), (.115, .062, .062)), .05); h = smin(h, ell(X, A, Z, (-1.12, .0, .955), (.10, .055, .035)), .03); h = smin(h, ell(X, A, Z, (-.97, .085, 1.0), (.09, .055, .08)), .04); h = smin(h, ell(X, A, Z, (-.93, .105, 1.165), (.022, .048, .055)), .02); h = smax(h, -ell(X, A, Z, (-.955, .110, 1.17), (.018, .032, .038)), .01); b = smin(b, h, .08)
    b = smin(b, ell(X, A, Z, (-.52, .11, .80), (.13, .08, .20)), .06); b = smin(b, ell(X, A, Z, (.50, .10, .78), (.19, .09, .20)), .06)
    for P_, R in ((LV, (.085, .058, .040, .042)), (LH, (.115, .066, .036, .040))):
        l = 9
        for i in range(3): l = smin(l, cap(X, A, Z, P_[i], P_[i + 1] + ((0, 0, .03) if i == 2 else 0), R[i], R[i + 1]), .03 if i else 9)
        l = smin(l, ell(X, A, Z, P_[3] + (-.035, 0, .035), (.080, .055, .036)), .02); b = smin(b, smax(l, -Z, .01), .05)
    return b
def m_fell(W):
    m, t = neu('loewenfell'); r = attr(t, 'ruhe').outputs['Vector']; s = nd(t, 'ShaderNodeSeparateXYZ'); t.links.new(r, s.inputs[0]); x, y, z = s.outputs; n = noise(t, r, 6, 4, .6); f = noise(t, r, 60., 3, .7, (.25, 1., 1.)); c = mixc(t, rng_(t, n, .3, .7), (.30, .155, .055), (.215, .105, .036)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, z, .72, .52), rng_(t, x, -1.3, -.8)), c, (.42, .27, .14)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, x, -1.13, -1.18), rng_(t, z, 1.0, .97)), c, (.50, .36, .22))
    na = mth(t, 'MULTIPLY', rng_(t, x, -1.235, -1.25), rng_(t, z, 1.0, 1.02)); c = mixc(t, na, c, (.05, .02, .015)); c = mixc(t, mth(t, 'MULTIPLY', rng_(t, f, .5, .75), .3), c, (.22, .12, .045)); W.finish(t, pbr(t, c, .85, bump(t, f, .7, .012), 0, .15).outputs[0]); return m
class Loewin:
    def __init__(s, W, mat=None):
        import os; s.W = W
        if not os.path.exists('build/loewin.npz'): v, f = mesh(loewin, (-1.35, -.35, -.03), (.85, .35, 1.3), .011); np.savez('build/loewin.npz', v=v.astype(np.float32), f=f.astype(np.int32))
        q = np.load('build/loewin.npz'); v, f = q['v'].astype(float), q['f']; s.v = np.c_[v, np.ones(len(v))]; s.mat = mat or m_fell(W); s.o = netz('loewin', v, f, s.mat, dict(ruhe=v)); s.bn = ['R', 'K'] + [a + b + c for a in 'VH' for b in 'ouf' for c in 'rl']; w = np.zeros((len(v), 14)); k = ss(-.62, -.88, v[:, 0]); w[:, 1] = k; w[:, 0] = 1 - k; z = v[:, 2]
        for a, P_ in (('V', LV), ('H', LH)):
            for c, sd in (('r', 1), ('l', -1)):
                y = v[:, 1] * sd; g = ss(.0, .07, y) * ss(.26, .16, np.abs(v[:, 0] - np.interp(z, P_[::-1, 2], P_[::-1, 0]))) * ss(.90, .62, z); g = np.where(z < .50, (y > 0) * (np.abs(v[:, 0] - P_[2, 0]) < .45), g); u1, u2 = ss(P_[1, 2] + .07, P_[1, 2] - .07, z), ss(P_[2, 2] + .04, P_[2, 2] - .04, z)
                for b, kk in (('o', 1 - u1), ('u', u1 * (1 - u2)), ('f', u1 * u2)): w[:, s.bn.index(a + b + c)] += g * kk
                w[:, 0] *= 1 - g; w[:, 1] *= 1 - g
        s.w = w / w.sum(1)[:, None]; vv, ff, uu = viele([(np.zeros((22, 3)) + np.linspace(0, 1, 22)[:, None], .02, (0, 1, 0), 1.)], 10); s.sch = netz('lschwanz', vv, ff, s.mat, dict(ruhe=np.zeros((len(vv), 3)) + (.3, 0, .9))); n, m_ = 16, 10; th, ph = np.meshgrid(np.linspace(0, pi, m_), np.linspace(0, 2 * pi, n, endpoint=False), indexing='ij'); kv = np.stack([np.sin(th) * np.cos(ph), np.cos(th), np.sin(th) * np.sin(ph)], -1).reshape(-1, 3); am = m_auge(W); s.auge = [(netz('lauge', kv, flaechen(m_, n), am), sd) for sd in (1, -1)]; s.alle = [s.o, s.sch] + [o for o, _ in s.auge]
    def weg(s): [setattr(o, 'hide_render', True) for o in s.alle]
    def pose(s, loc, yaw=0., weg=0., geh=0., tief=0., kopf=(0, 0), t=0.):
        [setattr(o, 'hide_render', False) for o in s.alle]; h = s.W.h; x, y = loc[:2]; w = weg / 1.15 * 2 * pi; R = tr((x, y, h(x, y) - tief + .012 * geh * sin(2 * w))) @ rz(yaw); B = dict(R=R, K=R @ um((-.72, 0, .92), rz(kopf[1]) @ ry(kopf[0]))); Ri = np.linalg.inv(R); G = tr((x, y, 0)) @ rz(yaw)
        for a, P0, ph in (('V', LV, .25), ('H', LH, 0.)):
            for c, sd in (('r', 1), ('l', -1)):
                Pr = P0 * (1, sd, 1); q = (w / 2 / pi + ph + (.5 if sd < 0 else 0)) % 1; d = .62; hub = 1.15 * d
                if q < d: fx, fz, nk = mix(-.5, .5, q / d) * hub, 0., .5 * ss(.75, 1, q / d)
                else: u = (q - d) / (1 - d); fx, fz, nk = mix(.5, -.5, u * u * (3 - 2 * u)) * hub, .10 * sin(pi * u), .5 + .4 * sin(pi * u) - .5 * u
                F = anw(G, Pr[3] + (fx * geh, 0, 0)); F[2] = h(F[0], F[1]) + fz * geh; F = anw(Ri, F); nk *= geh; f = Pr[2] - Pr[3]; ca, sa = cos(-nk), sin(-nk); K_ = F + (f[0] * ca - f[2] * sa, 0, f[0] * sa + f[2] * ca); l1, l2 = np.hypot(*(Pr[1] - Pr[0])[[0, 2]]), np.hypot(*(Pr[2] - Pr[1])[[0, 2]]); dv = (K_ - Pr[0])[[0, 2]]; D = np.hypot(*dv); D2 = np.clip(D, abs(l1 - l2) * 1.05, .998 * (l1 + l2)); K_[[0, 2]] = Pr[0][[0, 2]] + dv / D * D2 if D > D2 else K_[[0, 2]]
                al = math.acos(np.clip((l1 * l1 + D2 * D2 - l2 * l2) / (2 * l1 * D2), -1, 1)) * (1 if a == 'V' else -1); g = math.atan2(dv[1], dv[0]) + al; E = Pr[0] + (l1 * cos(g), Pr[1, 1] - Pr[0, 1], l1 * sin(g)); seg = lambda p, q_, P, Q: tr(P) @ ry(math.atan2((Q - P)[2], (Q - P)[0]) - math.atan2((q_ - p)[2], (q_ - p)[0])) @ tr(-p)
                B[a + 'o' + c] = R @ seg(Pr[0], Pr[1], Pr[0], E); B[a + 'u' + c] = R @ seg(Pr[1], Pr[2], E, K_); B[a + 'f' + c] = R @ tr(K_) @ ry(-nk) @ tr(-Pr[2])
        Q = np.stack([B[b][:3] for b in s.bn]); setz(s.o, np.einsum('nij,nj->ni', np.einsum('nb,bij->nij', s.w, Q), s.v)); u = np.linspace(0, 1, 22); P = anw(R, np.stack([.70 + .55 * u**.8, .16 * np.sin(u * 3 - t * 2.4) * u, .86 - .62 * u + .30 * u**3], -1)); setz(s.sch, rohr(P, np.interp(u, [0, .82, .9, .97, 1], [.034, .017, .032, .024, .003]), R[:3, :3] @ A3(0, 1, 0), 10))
        for o, sd in s.auge: o.matrix_world = Matrix((B['K'] @ tr((-1.105, .072 * sd, 1.055)) @ rz(-.75 * sd) @ np.diag([.021, .021 * sd, .021, 1])).tolist())
