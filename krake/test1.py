import sys; sys.path.insert(0, '../hai'); from szene import *; from riff import *; import time
t0 = time.time(); ca = setup(540, 960, 4); W = Wasser(floor=-2.0, top=11., vis=17.); W.boden(rocks=40); W.oberflaeche(); W.strahlen(ca); W.schwebe(); tang(W); garten(W); k = Krake(W); mu = Muscheln(W); print('laden', time.time() - t0)
z0 = W.H(0, 0); g = lambda x, y: W.H(x, y); sin = np.sin
def sitz(t=0., hub=.0): return lambda i, s: (.55 * np.exp(-((s - .3) / .35)**2) - 1.5 * sst(.35, .9, s) + .9 * sst(1.7, 2.6, s) * (i % 3 == 0) , (.55 * sin(s * 2.1 + i * 1.7 + t) + 1.3 * sst(1.5, 2.6, s) * (1 if i % 2 else -1)))
S = sys.argv[1] if len(sys.argv) > 1 else '0123'
W.time(1.); W.schweb_t(1., (0, 0, 0)); tang_t(W, 1.)
if '0' in S: k.pose((0, 0, z0 + .42), arme=sitz(), boden=g, mantel=(.75, .1)); look(ca, (-3.6, -4.0, z0 + 1.7), (0, 0, z0 + .55), 32, 0, 5); shot('build/k0.jpg'); print(time.time() - t0)
if '1' in S: look(ca, (-1.5, -2.2, z0 + 1.35), (-.1, 0, z0 + .75), 36, 0, 5); k.farbe(.5); k.pose((0, 0, z0 + .42), arme=sitz(), boden=g, mantel=(.75, .1), warz=.5); shot('build/k1.jpg')
if '2' in S: k.farbe(0); k.pose((0, 0, z0 + 2.2), pitch=-1.45, arme=lambda i, s: (-1.50 + .12 * sin(s * 3 + i), .1 * sin(s * 2 + i)), mantel=(0, 0), xray=True, puls=.1); look(ca, (.2, -5.5, z0 + 2.4), (.6, 0, z0 + 2.2), 30, 0, 5); shot('build/k2.jpg')
if '3' in S: k.pose((0, 0, z0 + .75), arme=lambda i, s: (1.9 * sst(.2, 1.3, s) + .5 * sst(1.2, 2.6, s), .2 * sin(i)), mantel=(.3, 0)); mu.pose((0, 0, z0 + .85), np.array((.95, .95, .95)), lambda u: 1. if u < .6 else 0., W); look(ca, (-3.6, -4.0, z0 + 2.0), (0, 0, z0 + .75), 32, 0, 5); shot('build/k3.jpg')
print(time.time() - t0)
