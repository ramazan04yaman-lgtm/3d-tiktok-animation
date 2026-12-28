import sys; sys.argv = ['film.py', 'n']; exec(open('film.py').read())
for l in LI: l.hide_render = True
W.stimmung('hell'); teil(); B.pose(linie(-1.5, -.1, .95), kopf=(.12, 0, 0), auf=.4, spreiz=.2); [x.weg() for x in (C, C2, C3)]; K = B.B['K'][:3, 3]; kam((K[0] - .9, K[1] - 1.1, K[2] + .25), (K[0] - .36, K[1], K[2] + .05), 45); shot('build/k0.jpg')
for j, t in enumerate((3.4, 5.0, 6.6)): s5(t, 7.4); shot(f'build/k{j+1}.jpg')
s7(4.0, 4.6); shot('build/k4.jpg')
