import sys, time; sys.path.insert(0, '../hai'); from szene import *; from sumpf import *; from hydra import *
t0 = time.time(); ca = setup(int(sys.argv[2]) if len(sys.argv) > 2 else 450, int(sys.argv[2]) * 16 // 9 if len(sys.argv) > 2 else 800, 4); W = Sumpf().boden(); W.strahlen(ca); print('Sumpf', round(time.time() - t0, 1)); K = Koerper(W); HA = [Hals(W, i) for i in range(9)]; print('laden', round(time.time() - t0, 1), flush=True); W.time(1.)
def neun(t=0., loc=(4.2, 0, 0), ziel=(-6, 0, 1.6)):
    K.pose((*loc[:2], W.h(*loc[:2])), t=t, schwanz=.25); r = np.random.default_rng(1)
    for i, h in enumerate(HA):
        p, d = K.ansatz(i); y, z, a, e = F.ANS[i]; hoch = 1.7 + (1.3 if i > 4 else 0) + .5 * math.sin(i * 2.3); s_ = .25 * math.sin(t * 1.3 + i * 1.7); k = p + d * 1.4 + A3(.1, 0, .5); m = p + A3(-1.3 - .3 * math.cos(i), 2.0 * y * 1.25 + s_, hoch); g = A3(ziel) + A3(0, y * 1.5, 0) - m; g /= np.linalg.norm(g); g[2] = max(g[2], -.38); g /= np.linalg.norm(g); q = m + g * .25; h.pose([p - d * .4, p + d * .3, k, m + A3(.45, 0, -.35), m + g * .45 + A3(0, 0, .12), m + g * 1.0 , m + g * 1.9], up=(0, 0, 1), jaw=(.15, 1., .5, .9, .2, .7, 1., .1, .8)[i])
if __name__ == '__main__':
    neun(); V = dict(A=((-7.6, -7.5, 1.5), (3.4, 0, 2.6), 30, 8), B=((-3.2, -4.0, 3.0), (1.6, 0, 3.6), 38, 6), C=((3, -13, 2.6), (5, 0, 2.2), 32, 8))
    for k in sys.argv[1]: p, t, l, f = V[k]; look(ca, p, t, l, 0, f); a = time.time(); shot(f'build/t_{k}.jpg'); print(k, round(time.time() - a, 1), flush=True)
