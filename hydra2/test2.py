from test1 import *; from mann import *
if __name__ == '__main__':
    H = Held(W); [h.weg() for h in HA]; K.weg(); print('held', round(time.time() - t0, 1)); z = W.h(-4, -1)
    H.pose((-4, -1, z), yaw=math.pi, hR=(-.10, -.55, 1.75), hL=(-.38, .22, 1.25), schwert=('R', (.35, -.25, 1)), schild=('L', (-1, .15, .05), .03), beuge=.12, dreh=.25, tief=.10, fL=(-.30, .06, 0), fR=(.30, -.08, 0), t=1.); c = A3(-4, -1, z + 1.05)
    for k, p, l, t_ in (('a', (1.6, -3.2, .9), 38, 0), ('b', (.9, -1.4, 1.0), 40, .5), ('c', (-3.5, -2.8, .6), 38, 0)): look(ca, c + A3(p), c + A3(0, 0, t_), l, 0, 5); shot(f'build/t_{k}.jpg')
    H.pose((-4, -1, z), yaw=0, lauf=1., weg=.6, beuge=.25, fackel=('R', (-.3, 0, 1)), t=1.); look(ca, c + A3(-2.2, -3.6, .4), c, 38, 0, 5); shot('build/t_d.jpg'); print(round(time.time() - t0, 1))
