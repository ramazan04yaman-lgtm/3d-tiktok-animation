import re; s = open('../hai/clay.py').read(); s = s[:s.index('views = ')]
import sys; sys.argv = ['c', 'rex', '1']; exec(s)
V = [((3, -15, 3.6), (6.2, 0, 2.7), 38), ((-2.0, -3.4, 4.9), (.6, 0, 4.6), 42), ((-6, -5.5, 2.2), (3.8, 0, 2.9), 36), ((-3.4, -1.2, 4.3), (.6, 0, 4.55), 42)]
import os
for i, (p, t, f) in enumerate(V): ca.location = p; ca.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); ca.data.lens = f; s_ = bpy.context.scene; s_.render.filepath = os.path.abspath(f'build/c{i}.png'); bpy.ops.render.render(write_still=True)
