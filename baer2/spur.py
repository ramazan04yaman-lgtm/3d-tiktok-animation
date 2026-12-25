# Bildschirm-Positionen der Beschriftungen je Szene -> build/spur.json
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc
P = dict(ba0=(0, lambda: B.kopfp(.75, 0, .25)), pf3=(3, lambda: H.welt((1.06, -.205, .09), bein=(1, -1, 3))), sw5=(5, lambda: H.welt((3.1, 0, H.f.ZC + .06))), na7=(7, lambda: H.welt((.92, -.05, H.f.ZC + .20))), ki9=(9, lambda: H.kopfp(.62, -.18, -.02)))
out = {}; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for n, (s, f) in P.items():
    q = []
    for u in np.linspace(0, 1, 41): bild(s, float(u) * DUR[s], None, True); c = wc(bpy.context.scene, ca, Vector(f())); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[4], q[20], q[36], flush=True)
json.dump(out, open('build/spur.json', 'w'))
