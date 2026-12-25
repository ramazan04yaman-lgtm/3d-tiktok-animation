# Bildschirm-Positionen der Beschriftungen je Szene -> build/spur.json
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc
P = dict(kro0=(0, lambda: P_(K, 1.2, .35)), nase1=(1, lambda: S.welt(S.f.kh((.64, -.142, S.f.ZC + .165)))), zahn3=(3, lambda: S.welt(S.f.kh((.22, -.10, S.f.ZC - .12)))), kro6=(6, lambda: P_(K, 1.4, .3)), pad7=(7, lambda: S.welt((12.2, 0, S.f.ZC + .5))), kro8=(8, lambda: P_(K, 1.2, .4)), sen9=(9, lambda: S.welt(S.f.kh((.28, -.1, S.f.ZC + .05)))), seg13=(13, lambda: S.welt((6.0, 0, S.f.ZC + 1.6))))
out = {}; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for n, (s, f) in P.items():
    q = []
    for u in np.linspace(0, 1, 41): bild(s, float(u) * DUR[s], None, True); c = wc(bpy.context.scene, ca, Vector(f())); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[4], q[20], q[36], flush=True)
json.dump(out, open('build/spur.json', 'w'))
