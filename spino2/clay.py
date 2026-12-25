import sys, os, numpy as np; sys.path.insert(0, '../hai'); from szene import *; import spinoform as S
ca = setup(760, 480, 6); ca.data.dof.use_dof = False; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .28, .32, 1); l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.5; o = bpy.data.objects.new('s', l); o.rotation_euler = (.7, -.5, .3); bpy.context.collection.objects.link(o)
def add(v, f): me = bpy.data.meshes.new('m'); me.from_pydata(v.tolist(), [], f.tolist()); me.shade_smooth(); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o)
n = sys.argv[1]; d = np.load(f'build/{n}.npz'); add(d['v'], d['f'])
if n == 'spino': add(*S.segel()[:2]); add(*S.paddel()[:2])
V = dict(spino=[((5, -21, 3.2), (7.2, 0, 2.3), 40), ((-1.9, -2.7, 3.1), (.8, 0, 2.4), 42), ((-5, -6.5, 3.6), (5.5, 0, 2.2), 36), ((2.6, -4.2, 1.6), (5.4, 0, 1.4), 36)], kroko=[((3, -15, 5), (5.2, 0, .6), 40), ((-1.6, -2.2, 1.7), (1.0, 0, .75), 45), ((-4, -4.5, 2.6), (4., 0, .5), 36), ((2.5, -5, 3.5), (5, 0, .6), 36)])[n]
for i, (p, t, f) in enumerate(V): look(ca, p, t, f); shot(f'build/c{n}{i}.jpg')
os.system(f'montage build/c{n}?.jpg -tile 2x -geometry +2+2 build/clay_{n}.jpg')
