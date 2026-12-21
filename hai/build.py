import sys, time; from sculpt import *
import shark, orca, whale
t = time.time(); n, h = sys.argv[1], float(sys.argv[2])
if n == 'shark': v, f = mesh(shark.shark, (-.05, -1.5, -1.0), (5.35, 1.5, 1.35), h); d, m = shark.shark_attr(v); e = d * 0
if n == 'orca': v, f = mesh(orca.orca, (-.05, -1.7, -1.3), (7.15, 1.7, 2.25), h); d, e, m = orca.orca_attr(v)
if n == 'whale': v, f = mesh(whale.whale, (-.1, -4., -3.6), (15.4, 4., 1.8), h); d, e, m = whale.whale_attr(v)
np.savez(f'build/{n}.npz', v=v.astype('f4'), f=f, pat=d.astype('f4'), pat2=e.astype('f4'), mouth=m.astype('f4')); print(n, len(v), round(time.time() - t, 1), 's')
