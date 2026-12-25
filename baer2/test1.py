import sys, time; sys.path.insert(0, '../hai'); from szene import *; from tier import *
t0 = time.time(); w = int(sys.argv[2]); ca = setup(w, int(w * float(sys.argv[3])), 4)
class Leer(Wald):
    def h(s, x, y): return 0.
W = Leer(); bpy.ops.mesh.primitive_plane_add(size=200); bpy.context.object.data.materials.append(W.mat('b', (.05, .06, .02), (.10, .10, .04), 2.)); bpy.context.scene.cycles.transparent_max_bounces = 32
Z = {}
def tier(n): Z[n] = Z.get(n) or Tier(W, n); return Z[n]
def WOLF(): h = tier('hund'); h.fm = dict.fromkeys(h.fm, 0.); h.farbe(0); return h
def HUND_(): h = tier('hund'); h.fm = dict.fromkeys(h.fm, 1.); h.farbe(1); return h
def A(): WOLF().pose((0, 0, 0), t=1., jaw=.1); look(ca, (-1.6, -4.2, 1.1), (-.3, 0, .55), 50, 0, 9)
def B(): HUND_().pose((0, 0, 0), t=1., jaw=.1); look(ca, (-2.2, -5.4, 1.4), (-.3, 0, .75), 45, 0, 9)
def C(): tier('baer').pose((0, 0, 0), t=1., jaw=.1, hals=(.1, 0)); look(ca, (-2.2, -5.4, 1.4), (-.5, 0, .75), 45, 0, 9)
def D(): tier('hirsch').pose((0, 0, 0), t=1., hals=(1.0, .2), kopf=(.2, .3, 0)); look(ca, (-2.2, -5.4, 1.4), (-.5, 0, .95), 45, 0, 9)
def E(): h = HUND_(); h.pose((0, 0, 0), t=1., jaw=.8, hals=(.35, .1), kopf=(.1, .25, 0)); q = h.kopfp(.5); look(ca, q + (-1.3, -1.5, .15), q, 55, 0, 7)
def G(): h = tier('baer'); h.pose((0, 0, 0), t=1., jaw=.9, hals=(.3, .1), kopf=(.1, .3, 0)); q = h.kopfp(.5); look(ca, q + (-1.3, -1.6, .15), q, 50, 0, 7)
def H(): h = tier('baer'); h.pose((0, 0, 0), pitch=-1.15, t=1., jaw=.9, hals=(-.3, .1), kopf=(1.0, .3, 0), arm=[(-.9, .5, .3), (-.5, .7, .2)]); look(ca, (-3.4, -5.4, 1.4), (-.2, 0, 1.2), 40, 0, 9)
def I(): HUND_().pose((0, 0, 0), t=1., weg=.5, geh=1, gang='galopp', hals=(.2, 0)); look(ca, (-2.2, -5.4, 1.4), (-.3, 0, .75), 45, 0, 9)
def J(): h = tier('baer'); h.pose((0, 0, 0), t=1., jaw=0., hals=(.2, .0), kopf=(.1, .75, 0)); q = h.kopfp(.4); look(ca, q + (-1.6, -1.0, .1), q, 45, 0, 7)
def K(): h = WOLF(); h.pose((0, 0, 0), t=1., jaw=0., hals=(.45, .0), kopf=(.1, .5, 0)); q = h.kopfp(.5); look(ca, q + (-1.1, -.9, .1), q, 50, 0, 7)
for k in sys.argv[1]:
    [q.weg() for q in Z.values()]; a = time.time(); globals()[k](); b = time.time(); bpy.context.view_layer.update(); shot(f'build/t_{k}.jpg'); print(k, 'Pose', round(b - a, 1), 'Bild', round(time.time() - b, 1), flush=True)
