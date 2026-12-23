# Bildschirm-Positionen der Beschriftungen je Szene -> build/spur.json
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc
_ho = hai
def hai(ps=None, **k):  # merkt sich zusätzlich Hai-Punkte (Nase, Rücken, Kieme)
    global HP; q = [A3((.05, 0, 0)), A3((1.3, 0, .45)), A3((1.5, -.42, -.05))]; n = 0 if ps is None else len(ps); r = _ho(ps=A3((list(ps) if n else []) + q), **k); HP = r[n:]; return r[:n] if n else None
P = dict(hai0=(0, lambda: HP[1]), loch1=(1, lambda: LO), nase2=(2, lambda: HP[0]), nase4=(4, lambda: HP[0]), ader6=(6, lambda: K_.punkt(6, .9)), herz7=(7, lambda: K_.welt(K_.hz[0][0].location)), arm9=(9, lambda: K_.punkt(6, 1.8)), kieme13=(13, lambda: HP[2]))
out = {}; bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for n, (s, f) in P.items():
    q = []
    for u in np.linspace(0, 1, 41): bild(s, float(u) * DUR[s], None, True); c = wc(bpy.context.scene, ca, Vector(f())); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[4], q[20], q[36], flush=True)
json.dump(out, open('build/spur.json', 'w'))
