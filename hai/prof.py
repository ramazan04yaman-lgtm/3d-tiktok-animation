from szene import *
ca = setup(720, 1280, 8); W = Wasser(); W.boden(); W.oberflaeche(); W.strahlen(ca); W.schwebe(); H = Tier('shark', W); O = Tier('orca', W); W.time(2.)
H.pose((0, 0, 0), phase=1, jaw=1.1, bend=-.2); O.pose((7, 6, .8), yaw=-.35, phase=2); look(ca, (-3.4, -1.1, -.35), (-1.2, 0, -.02), 38, f=4); W.schweb_t(2, ca.location)
def go(n):
    t = time.time(); shot(f'build/p_{n}.jpg'); print(n, round(time.time() - t, 1), flush=True)
go('warm'); go('basis')
for o in W.pl if W.pl else [o for o in bpy.data.objects if o.name.startswith('Plane') and o.parent]: o.hide_render = True
[setattr(o, 'hide_render', True) for o in bpy.data.objects if o.parent == ca]; go('ohne_strahlen')
c = bpy.context.scene.cycles; c.max_bounces = 1; c.diffuse_bounces = 0; go('ohne_bounce'); c.samples = 4; go('4spp')
