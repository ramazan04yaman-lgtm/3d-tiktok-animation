import bpy, numpy as np, sys
from mathutils import Vector
def load(name, npz):
    d = np.load(npz); me = bpy.data.meshes.new(name); me.from_pydata(d['v'], [], d['f'].tolist()); me.shade_smooth(); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); return o
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
nm = sys.argv[1]; o = load(nm, f'build/{nm}.npz'); s = bpy.context.scene
m = bpy.data.materials.new('c'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.45, .45, .47, 1); o.data.materials.append(m)
s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .4, .5, 1)
l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; lo = bpy.data.objects.new('s', l); lo.rotation_euler = (.7, -.4, 0); bpy.context.collection.objects.link(lo)
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(ca); s.camera = ca
s.render.engine = 'CYCLES'; s.cycles.samples = 8; s.cycles.use_denoising = True; s.render.resolution_x = 800; s.render.resolution_y = 500
L = float(sys.argv[2]) if len(sys.argv) > 2 else 5.2
views = [((.5, -1.5, .12), (.5, 0, 0), 50), ((-.32, -.55, -.02), (.16, 0, 0), 50), ((.2, -.45, -.4), (.18, 0, -.03), 50), ((-.6, -.9, .5), (.45, 0, 0), 50)]
for i, (p, t, f) in enumerate(views):
    ca.location = Vector(p) * L; ca.rotation_euler = ((Vector(t) - Vector(p)) * L).to_track_quat('-Z', 'Y').to_euler(); ca.data.lens = f; s.render.filepath = f'//build/c{i}.png' if 0 else __import__('os').path.abspath(f'build/c{i}.png'); bpy.ops.render.render(write_still=True)
