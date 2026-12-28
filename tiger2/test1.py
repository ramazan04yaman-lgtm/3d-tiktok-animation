import sys; sys.path.insert(0, '../hai'); from szene import *; from tier import *; from wald import *
class Leer(Wald):
    def h(s, x, y): return 0.
import bpy; ca = setup(480, 640, 6); W = Leer(); W.stimmung('mittag'); bpy.context.scene.view_settings.exposure = .8; bpy.ops.mesh.primitive_plane_add(size=80); bpy.context.object.data.materials.append(plain('bo', W, (.13, .12, .07), .9)); T = Tier(W, 'tiger')
def A(): T.farbe(1); T.pose((0, 0, 0), t=1., jaw=.05, hals=(.25, 0), schwanz=(-.6, 0)); look(ca, (-3.0, -5.8, 1.2), (-.62, 0, .55), 52, 0, 9)
def B(): T.farbe(0); T.pose((0, 0, 0), t=1., jaw=.05, hals=(.25, 0), weg=.4, geh=1); look(ca, (-3.0, -5.8, 1.2), (-.62, 0, .55), 52, 0, 9)
def C(): T.farbe(1); T.pose((0, 0, 0), t=1., jaw=.0, hals=(.25, .0), kopf=(.1, .35, 0)); q = T.kopfp(.5); look(ca, q + (-1.7, -1.1, .10), q + (.1, 0, -.05), 60, 0, 9)
def D(): T.farbe(1); T.pose((0, 0, 0), t=1., jaw=1.1, hals=(.25, .0), kopf=(.0, .35, 0)); q = T.kopfp(.5); look(ca, q + (-1.7, -1.1, .10), q + (.1, 0, -.05), 60, 0, 9)
def F(): T.farbe(1); T.pose((0, 0, 0), t=1., jaw=.0, hals=(.25, .0), kopf=(.1, .0, 0)); q = T.kopfp(.5); look(ca, q + (-2.0, -.25, .12), q + (0, 0, -.05), 60, 0, 9)
def E(): T.farbe(1); T.flecken(True); T.pose((0, 0, 0), t=1., jaw=.0, hals=(.35, .0), kopf=(.1, 0, 0)); q = T.kopfp(.8, 0, .2); look(ca, q + (1.5, -.7, .6), q, 60, 0, 9)
def G(): T.jung = 1.; T.gross = .42; T.gross_fell = 1.5; T.pose((0, 0, 0), t=1., jaw=.1, hals=(.4, .0), kopf=(.1, .35, 0)); look(ca, (-1.5, -2.6, .5), (-.28, 0, .25), 50, 0, 9)
for i, n in enumerate(sys.argv[1]): globals()[n](); shot(f'build/t{i}.jpg')
