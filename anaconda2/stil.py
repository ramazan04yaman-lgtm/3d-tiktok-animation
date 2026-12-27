import sys, time; sys.path[:0] = ['../hai', '../rex']; from szene import *; from fluss import *; from schlange import *; from capy import Capy
S = 'build/'; fein = len(sys.argv) > 2; ca = setup(*((1080, 1920, 10) if fein else (450, 800, 5))); a = time.time(); W = Fluss().boden(); W.time(1.); print('fluss', round(time.time() - a, 1), flush=True); B = Schlange(W); C = Capy(W); print('bau', round(time.time() - a, 1), flush=True); ca.data.dof.use_dof = fein
bogen = lambda x, y, a=1.: [(x, y, .0), (x + .8, y + .1), (x + 1.7, y + .9 * a), (x + 2.8, y + 1.2 * a), (x + 3.7, y + .4 * a), (x + 4.3, y - .7 * a), (x + 5.3, y - 1.0 * a), (x + 6.4, y - .1 * a), (x + 7.4, y + .7 * a), (x + 8.6, y + .5 * a)]
def heb(P, h=.55): return [(x, y, z + h * max(0, 1 - i / 2.2)**1.5) for i, (x, y, z) in enumerate(P)]
for n in sys.argv[1].split(','):
    W.stimmung('gold' if n in 'ce' else 'hell'); B.weg(); C.weg(); a = time.time()
    if n == 'a': B.teil.update(haut=0.); B.pose(heb(liegen(W, bogen(-3.0, -1.2))), kopf=(.1, 0, 0), auf=.75, spreiz=.5); look(ca, (-6.9, -5.6, 1.15), (-2.3, -.7, .50), 33, 0, 8)
    if n == 'b': B.teil.update(haut=0.); B.pose(heb(liegen(W, bogen(-3.0, -1.2))), kopf=(.1, 0, 0), auf=1.1, spreiz=.9, vor=(.08, 0)); q = B.B['K'][:3, 3]; look(ca, (q[0] - 1.6, q[1] - 1.7, q[2] + .25), (q[0] - .30, q[1], q[2] - .05), 50, 0, 8)
    if n == 'c': B.teil.update(haut=1.); B.pose(heb(liegen(W, bogen(-3.0, -1.2))), kopf=(.1, 0, 0), zunge=1., t=.3); look(ca, (-6.9, -5.6, 1.15), (-2.3, -.7, .50), 33, 0, 8)
    if n == 'd': C.pose((-3.4, -1.0), yaw=.35, weg=.2, geh=1.); look(ca, (-6.3, -3.7, .85), (-3.6, -1.0, .55), 42, 0, 8)
    if n == 'e': B.teil.update(haut=0.); B.pose(liegen(W, bogen(-4.6, -1.0, .8)), beule=[(2.6, .55, .75)]); look(ca, (-4.2, -6.6, 1.9), (-2.2, -.4, .35), 32, 0, 8)
    ring = lambda x, y: [(x, y), (x + .7, y + .25), (x + 1.35, y + .95), (x + 2.2, y + 1.25), (x + 2.95, y + .7), (x + 2.75, y - .15), (x + 1.95, y - .45), (x + 1.2, y - .75), (x + 1.7, y - 1.35), (x + 2.8, y - 1.25), (x + 3.9, y - .6), (x + 4.9, y + .3)]
    if n in 'gh':
        B.teil.update(haut=float(n == 'h')); L = liegen(W, ring(-1.5, .2)); L = [(x, y, z + (1.15, .85, .22)[i] if i < 3 else z) for i, (x, y, z) in enumerate(L)]; B.pose(L, kopf=(.25, .15, 0), auf=.95 if n == 'g' else 0., spreiz=.6, zunge=float(n == 'h'), t=.3); C.pose((-3.75, -.55), yaw=2.75, kopf=(-.05, -.75)); look(ca, (-2.9, -6.4, .75), (-1.75, -.2, 1.02), 38, 0, 8)
    if n == 'i': B.teil.update(haut=0.); L = liegen(W, ring(-1.5, .2)); B.pose([(x, y, z + (.8, .55, .15)[i] if i < 3 else z) for i, (x, y, z) in enumerate(L)], kopf=(.15, 0, 0), auf=1.15, spreiz=1., vor=(.06, 0)); q = B.B['K'][:3, 3]; look(ca, (q[0] - 2.3, q[1] - 2.2, q[2] + .15), (q[0] - .30, q[1], q[2] - .12), 42, 0, 8)
    shot(S + f's_{n}{"f" if fein else ""}.jpg'); print(n, round(time.time() - a, 1), flush=True)
