# Bildschirm-Positionen der Beschriftungen je Szene -> build/spur.json
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc; kh = F_.kh; H0 = F_.H0
P = dict(klein=(0, 'R', kh((.8, 0, H0 + .5)), 'kopf'), tri0=(0, 'T', (1.95, 0, 3.0), 'kopf'), horn0=(0, 'T', (.35, -.45, 2.7), 'kopf'), last=(1, 'R', (4.4, -.6, 4.6), 'rumpf'), schild=(2, 'T', (2.3, -.3, 3.0), 'kopf'), zahn=(3, 'R', kh((.42, -.24, H0 - .22)), 'kopf'), kopf4=(4, 'R', kh((.7, -.2, H0 + .5)), 'kopf'), schwanz=(5, 'R', (9.0, 0, 4.0), 's2'), arm=(5, 'R', (3.0, -.8, 2.4), 'armR'), nase=(7, 'R', kh((.1, -.18, H0 + .3)), 'kopf'), fuss=(9, 'R', (4.7, -.9, .15), '0R3'), biss=(11, 'R', kh((.7, .35, H0 + .1)), 'kopf'), stumpf=(12, 'T', (.72, -.42, 2.28), 'kopf'))
out = {}; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for D_ in (R, T): D_.teile = []  # nur Knochen, keine Haut
for n, (s, k, p, b) in P.items():
    q = []
    for u in np.linspace(0, 1, 41): bild(s, u * DUR[s], None, True); c = wc(bpy.context.scene, ca, Vector({'R': R, 'T': T}[k].punkt(p, b))); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[4], q[20], q[36])
json.dump(out, open('build/spur.json', 'w'))
