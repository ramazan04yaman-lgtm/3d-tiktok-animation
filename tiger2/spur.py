# Bildschirm-Positionen der Beschriftungen je Szene -> build/spur.json
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc
def ohr_(): T.pose; return T.kopfp(.80, .25, .36)
P = dict(st3=(3, lambda: T.welt((1.75, .30, 1.0))), ba5=(5, lambda: T.welt((1.12, -.195, .02), bein=(1, -1, 3))), kr5=(5, lambda: T.welt((.98, -.195, .035), bein=(1, -1, 3))), oh13=(13, ohr_))
out = {}; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for n, (s, f) in P.items():
    q = []
    for u in np.linspace(0, 1, 41): bild(s, float(u) * DUR[s], None, True); c = wc(bpy.context.scene, ca, Vector(f())); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[4], q[20], q[36], flush=True)
out['kr5']['p'] = [[x - 14, y + 95] for x, y in out['kr5']['p']]  # Zeiger auf die Zehen
json.dump(out, open('build/spur.json', 'w'))
