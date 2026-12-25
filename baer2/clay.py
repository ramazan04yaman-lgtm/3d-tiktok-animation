import sys, os, numpy as np; sys.path.insert(0, '../hai'); from szene import *; import form
ca = setup(620, 440, 6); ca.data.dof.use_dof = False; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.25, .28, .32, 1); l = bpy.data.lights.new('s', 'SUN'); l.energy = 3.5; o = bpy.data.objects.new('s', l); o.rotation_euler = (.7, -.5, .3); bpy.context.collection.objects.link(o)
for n in sys.argv[1:]:
    d = np.load(f'build/{n}.npz'); me = bpy.data.meshes.new('m'); me.from_pydata(d['v'].tolist(), [], d['f'].tolist()); me.shade_smooth(); o = bpy.data.objects.new('m', me); bpy.context.collection.objects.link(o); f = form.ALLE[n]; h = f.kh((.45, 0, .05))
    for i, (p, t, le) in enumerate([((1.5, -5.6, 1.3), (f.L * .47, 0, .75), 40), (tuple(h + (-.9, -1.15, .25)), tuple(h + (.05, 0, 0)), 50), ((-2.3, -2.6, 1.3), (1.1, 0, .75), 45)]): look(ca, p, t, le); shot(f'build/c_{n}{i}.jpg')
    bpy.data.objects.remove(o)
