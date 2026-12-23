import sys, os, time, numpy as np; sys.path.insert(0, '../hai'); from szene import *; from wald import Wald; import rexbau
w, h, spp = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3]); ca = setup(w, h, spp); t0 = time.time(); bpy.context.scene.view_settings.exposure = .8
W = Wald(); W.boden(frei=lambda x, y: (-1.5 < x < 13 and -1.7 < y < 1.7) or (x - 3)**2 / 90 + (y + 5)**2 / 30 < 1 or (-12 < x < 0 and -4 < y < 3)); W.strahlen(ca); R = rexbau.rex(W); print('aufbau', round(time.time() - t0, 1), flush=True)
V = dict(A=((-7.5, -10.5, 1.5), (3.2, 0, 3.0), 26, 8), B=((-3.6, -3.4, 4.1), (.6, 0, 4.72), 40, 5), C=((-6.2, -1.7, 1.2), (1.5, 0, 3.7), 24, 8))
for k in sys.argv[4]: p, t, l, f = V[k]; look(ca, p, t, l, 0, f); a = time.time(); shot(f'build/t_{k}.jpg'); print(k, round(time.time() - a, 1), flush=True)
