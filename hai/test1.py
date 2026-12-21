from szene import *
ca = setup(*map(int, sys.argv[1].split('x')), int(sys.argv[2])); t0 = time.time(); W = Wasser(); W.boden(); W.oberflaeche(); W.strahlen(ca); W.schwebe(); H = Tier('shark', W); O = Tier('orca', W); print('aufbau', time.time() - t0); T = 2.0; W.time(T)
def A(): H.pose((0, 0, 0), phase=1, jaw=.35, bend=.25); O.pose((9, 7, .8), yaw=-.35, phase=2, jaw=.1); look(ca, (-3.6, -4.2, -.9), (.3, 0, .15), 30)
def B(): H.pose((0, 0, 0), phase=1, jaw=1.15, bend=-.2); O.pose((60, 0, 0)); look(ca, (-3.4, -1.1, -.35), (-1.2, 0, -.02), 38, f=4)
def C(): O.pose((0, 0, 0), phase=1.4, jaw=1.0, pitch=-.1); H.pose((60, 0, 0)); look(ca, (-5.6, -3.6, -.6), (-1.0, 0, .1), 33)
for n in sys.argv[3]:
    globals()[n](); W.schweb_t(T, ca.location); t = time.time(); shot(f'build/t_{n}.jpg'); print(n, round(time.time() - t, 1))
