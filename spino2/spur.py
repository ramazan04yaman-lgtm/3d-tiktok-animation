# Bildschirm-Positionen der Beschriftungen je Szene -> build/spur.json
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc
P = dict(held0=(0, lambda: M.welt((-.02, 0, 1.98), 'kopf')), ring1=(1, lambda: HA[0].punkt(2.06, .0, .06)), eid1=(1, lambda: P0 + A3(-.45, .05, .62)), zelle3=(3, lambda: HA[0].punkt(2.7)), wurm3=(3, lambda: P0 + A3(.05, .05, .60)), schild8=(8, lambda: M.mD[:3, 3]), held13=(13, lambda: M.welt((-.02, 0, 1.98), 'kopf')))
out = {}; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for n, (s, f) in P.items():
    q = []
    for u in np.linspace(0, 1, 41): bild(s, float(u) * DUR[s], None, True); c = wc(bpy.context.scene, ca, Vector(f())); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[4], q[20], q[36], flush=True)
json.dump(out, open('build/spur.json', 'w'))
