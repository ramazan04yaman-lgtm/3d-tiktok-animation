import sys, time; sys.path[:0] = ['../hai', '../rex']; from szene import *; from savanne import *
S='/tmp/claude-0/s/671981304068/scratchpad/ref/'; fein = len(sys.argv) > 2; ca = setup(*((1080, 1920, 10) if fein else (450, 800, 5))); a = time.time(); W = Savanne(ca); E = Elefant(W); print('bau', time.time() - a, flush=True); ca.data.dof.use_dof = fein; bpy.context.scene.view_settings.exposure = .25
for n in sys.argv[1].split(','):
    W.stimmung({'c': 'abend', 'd': 'heiss'}.get(n, 'tag')); E.teil = dict(ruessel=1., ohr=1., polster=1., haut=1. if n == 'c' else 0.); a = time.time()
    if n == 'a': E.pose((0, 0), yaw=.25, weg=.5, geh=1, ohr=(.55, .55)); look(ca, (-7.2, -7.4, 1.25), (-.5, 0, 1.75), 34, 0, 8)
    if n == 'b': E.pose((0, 0), yaw=.1, weg=1.2, geh=1, ohr=(.9, .9), t=1.); look(ca, (-7.6, -2.9, 1.7), (-1.9, -.1, 2.05), 42, 0, 8)
    if n == 'c': E.pose((0, 0), yaw=.25, weg=.5, geh=1); look(ca, (-7.2, -7.4, 1.25), (-.5, 0, 1.75), 34, 0, 8)
    if n == 'd': E.teil['ohr'] = 0; E.pose((0, 0), yaw=-.1, weg=1.5, geh=1); look(ca, (.5, -10.5, 1.6), (-.6, 0, 1.6), 34, 0, 8)
    shot(S + f's_{n}{"f" if fein else ""}.jpg'); print(n, time.time() - a, flush=True)
