from szene import *
FPS = 24; DUR = 5.6; mode = sys.argv[1]; w, h, spp = (360, 640, 4) if mode == 'v' else (720, 1280, 4)
ca = setup(w, h, spp); W = Wasser(); W.boden(); W.oberflaeche(); W.strahlen(ca); W.schwebe(); H = Tier('shark', W); O = Tier('orca', W); ez = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
def frame(T):
    W.time(T + 2)
    if T < 2.7:  # Verfolgung: der Orca taucht aus dem Dunst auf
        x = 1.5 - 1.5 * T; H.pose((x, 0, 0), phase=T * 5.5, amp=1, jaw=.12, bend=.12 * math.sin(T), roll=.05 * math.sin(T * 1.5))
        O.pose((x + 12.5 - 2.6 * T, 2.6 - .5 * T, -1.7 + .3 * T), phase=T * 6, amp=1.1, jaw=.1 + .8 * ez(1.6, 2.6, T), yaw=-.10, pitch=.06)
        look(ca, (x - 4.6 + .25 * T, -3.5 + .15 * T, -.75), (x + 1.3 + .3 * T, .2, -.05), 27, roll=.03, f=5)
    else:  # frontal auf die Linse zu
        t = T - 2.7; d = 7.6 - 2.12 * t; H.pose((d, .05 * math.sin(t * 3), .1 - .10 * t), phase=T * 6.5, amp=.9, jaw=.1 + 1.55 * ez(1.7, 2.7, t), pitch=-.10 * ez(1.6, 2.8, t), roll=.10 * math.sin(t * 1.7), yaw=.05)
        O.pose((d + 9, 3.2, .9), phase=T * 6, amp=1, yaw=.12); look(ca, (-.9, -.35, -.42), (d + .4, .02, -.02), 27, roll=-.04, f=4)
    W.schweb_t(T, ca.location)
os.makedirs('build/tz', exist_ok=True); N = int(DUR * FPS)
for i in ([62, 112, 124, 133] if mode == 'v' else range(int(sys.argv[2]), N, int(sys.argv[3]))):
    p = f'build/tz/{mode}{i:04d}.jpg'
    if mode != 'v' and os.path.exists(p): continue
    frame(i / FPS); shot(p); print('bild', i, flush=True)
print('fertig', flush=True)
