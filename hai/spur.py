# Bildschirm-Positionen der Beschriftungspunkte je Szene -> build/spur.json (Anteil u -> x, y in 1080x1920)
import sys; sys.argv = ['film.py', 'n']; src = open('film.py').read(); exec(src[:src.index("if mode == 'v':")])
from bpy_extras.object_utils import world_to_camera_view as wc
P = {'hai': (0, 'H', (.75, -.2, .30)), 'orca': (0, 'O', (1.6, -.3, .66)), 'tempo': (1, 'H', (2.5, 0, 1.0)), 'nase': (3, 'H', (.17, -.125, -.03)), 'meter': (5, 'H', (2.5, 0, .95)), 'leber': (6, 'H', (2.0, -.48, .05)), 'zahn': (7, 'H', (.62, -.18, -.26)), 'warm': (9, 'H', (1.7, -.4, .35)), 'wal': (11, 'W', (4.0, -1.0, .4)), 'orca2': (12, 'O', (1.6, 0, .66)), 'riese': (12, 'H', (1.0, 0, .4)), 'mega': (13, 'H', (1.0, 0, .42))}
TI = {'H': H, 'O': O[0], 'W': WH}; out = {}
idx = {n: int(np.argmin(((TI[k].parts[0][1] - np.array(r))**2).sum(1))) for n, (s, k, r) in P.items()}
bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y = 720, 1280
for n, (s, k, r) in P.items():
    q = []
    for u in np.linspace(0, 1, 41):
        H.sc = 1; SZ[s](u * DUR[s], DUR[s]); bpy.context.view_layer.update(); o = TI[k].main; c = wc(bpy.context.scene, ca, o.matrix_world @ o.data.vertices[idx[n]].co); q.append([round(c.x * 1080, 1), round((1 - c.y) * 1920, 1)])
    out[n] = dict(s=s, p=q); print(n, q[0], q[20], q[40])
json.dump(out, open('build/spur.json', 'w'))
