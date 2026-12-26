import sys, time; sys.path[:0] = ['../hai', '../rex']; from szene import *; from tier import *; import tier
S='/tmp/claude-0/s/671981304068/scratchpad/ref/'; ca = setup(620, 620, 6)
class W0:
    def h(s, x, y): return 0.
    def dunst(s, t, sh): return sh
    def finish(s, t, sh): t.links.new(sh, nd(t, 'ShaderNodeOutputMaterial').inputs[0])
W = W0(); a = time.time(); E = Elefant(W); print('bau', time.time() - a)
w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .5, .75, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
l = bpy.data.lights.new('s', 'SUN'); l.energy = 4.5; l.angle = .02; l.color = (1, .85, .65); o = bpy.data.objects.new('s', l); bpy.context.collection.objects.link(o); o.rotation_euler = Vector((.45, .6, -.6)).to_track_quat('-Z', 'Y').to_euler(); mb, tt = neu('b'); W.finish(tt, pbr(tt, (.45, .30, .17), .9).outputs[0]); netz('b', [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(0, 1, 2, 3)], mb)
ca.data.dof.use_dof = False; Z = (-.7, 0, 1.6)
def go(n, p, z=Z, lens=40): look(ca, p, z, lens); shot(S + n)
for n in sys.argv[1:]:
    E.teil = dict(ruessel=1., ohr=1., polster=1., haut=0.)
    if n == 'a': a = time.time(); E.pose((0, 0), weg=.5, geh=1); print('pose', time.time() - a); go('t_a.jpg', (-6.5, -7.0, 2.0))
    if n == 'b': E.teil['ohr'] = 0; E.pose((0, 0), weg=1.2, geh=1); go('t_b.jpg', (-1, -9.5, 1.8))
    if n == 'c': E.teil['haut'] = 1.; E.pose((0, 0), weg=.5, geh=1); go('t_c.jpg', (-6.5, -7.0, 2.0))
    if n == 'd': E.pose((0, 0), ohr=(1.1, 1.1), t=1.); go('t_d.jpg', (-9.5, -3.0, 2.2), (-1.5, 0, 1.9))
