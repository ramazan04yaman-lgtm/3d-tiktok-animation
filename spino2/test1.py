import sys, time; sys.path.insert(0, '../hai'); from szene import *; from fluss import *; from tier import *
t0 = time.time(); w = int(sys.argv[2]); ca = setup(w, w * 16 // 9, 4); W = Fluss().bauen(ca); bpy.context.scene.view_settings.exposure = .95; bpy.context.scene.cycles.transparent_max_bounces = 32; print('Welt', round(time.time() - t0, 1), flush=True); S, K = Wesen(W, 'spino'), Wesen(W, 'kroko'); print('Tiere', round(time.time() - t0, 1), flush=True); W.time(1.); W.welle()
def A(): W.stimmung('ufer'); S.pose((-2.5, 1.5, 0), yaw=.35, hals=(.45, .15), kopf=(.12, .25, 0), jaw=.6, schwanz=(.25, 0), t=1.); K.pose((3.5, -1., 0), yaw=.5, jaw=.9, kopf=(-.15, .1, 0), t=1.); look(ca, (-11.5, -8.5, 2.0), (-2.8, 0, 2.3), 30, 0, 9)
def B(): W.stimmung('unten'); c = A3(UX, 0, 0); S.pose(c + (2, 1.5, .8), yaw=.4, pitch=.05, modus='schwimm', hals=(.1, .1), kopf=(0, .1, 0), jaw=.5, welle=(.35, 4, .8), t=1.); K.pose(c + (-1, -3.2, -2.2), yaw=-.3, modus='schwimm', jaw=.8, welle=(.3, 4, .7), t=1.); look(ca, c + (-9.5, -8, -.8), c + (0, 0, -.2), 30, 0, 9); Wasser.schweb_t(W, 1., ca.location)
def C(): W.stimmung('ufer'); S.pose((-2.5, 1.5, 0), yaw=.2, hals=(.45, .0), kopf=(.12, .2, 0), jaw=.6, t=1.); K.weg(); q = S.welt(S.f.kh((.9, 0, 2.6))); look(ca, q + (-2.0, -3.3, .35), q + (.35, 0, -.05), 40, 0, 7)
def D(): W.stimmung('truebe'); c = A3(UX, 0, 0); S.weg(); K.pose(c + (0, 0, -3), yaw=.5, modus='schwimm', jaw=.8, t=1., welle=(.2, 4, .7)); look(ca, c + (-8, -3.5, -2.2), c + (-2, 0, -2.8), 34, 0, 9); Wasser.schweb_t(W, 1., ca.location)
for k in sys.argv[1]:
    a = time.time(); [o.weg() for o in (S, K)]; globals()[k](); cl = A3(ca.location)
    for o in W.sch: o.hide_render = bool(np.hypot(*(A3(o.location)[:2] - cl[:2])) < 2.5)
    for g, d in zip(W.gras, np.hypot(*(W.gp - cl[:2]).T)): g.hide_render = bool(d < 2.3)
    bpy.context.view_layer.update(); shot(f'build/t_{k}.jpg'); print(k, round(time.time() - a, 1), flush=True)
