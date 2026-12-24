from test1 import *; from mann import *
H = Held(W); W.vis = 100; bpy.context.scene.view_settings.exposure = 1.25; bpy.context.scene.cycles.samples = 12; neun(loc=(3.6, .3, 0), ziel=(-5.2, -1.2, 1.2)); z = W.h(-3.6, -1.6)
H.pose((-3.6, -1.6, z), yaw=math.pi - .1, hR=(-.05, -.50, 1.85), hL=(-.40, .25, 1.25), schwert=('R', (.45, -.2, 1)), schild=('L', (-1, .1, .15), .03), beuge=.10, dreh=.25, tief=.10, fL=(-.32, .06, 0), fR=(.32, -.08, 0), t=1.)
look(ca, (-8.3, -5.4, 1.35), (.4, -.1, 2.35), 33, 0, 9); shot('build/stil1.jpg')
