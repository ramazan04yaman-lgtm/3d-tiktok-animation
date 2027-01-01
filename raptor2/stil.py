# Stilprobe der Figuren: python stil.py <0..n> -> build/stil_<n>.png
import sys; exec(open('figur.py').read()); n = int(sys.argv[1]); boden(-.02, (.80, .48, .20))
def licht2(rot, e, col): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = col; l.angle = .08; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = rot
licht2((.75, .25, .5), 3.6, (1, .93, .80)); licht2((-1.0, .3, .3), 1.2, (.6, .75, 1)); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .62, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
for m in bpy.data.materials:
    if m.node_tree: [setattr(q.inputs['From Min'], 'default_value', 50) or setattr(q.inputs['From Max'], 'default_value', 90) for q in m.node_tree.nodes if q.type == 'MAP_RANGE']
c = Vector((5.2, -7.5, 1.9)); z = Vector((0, 0, 1.35))
if n == 0: V = held(); V.setz(form(0, 0, 0), yaw=-.35, blick=(5, -7, 2), offen=.25); z = Vector((0, 0, .95)); c = Vector((3.4, -4.6, 1.6))
if n == 1: V = held(); V.setz(form(1, 1, 1), yaw=-.5, blick=(5, -7, 2), offen=.45, zahn=1, h=1, sichel=1, klapp=1, mood=.3, ph=.6, schritt=.0, wed=.3)
if n == 2: V = held(); V.setz(form(.3, .3, .3), yaw=-.5, blick=(5, -7, 2), offen=.3, zahn=.3, h=.3, sichel=.3, klapp=0, flatter=1.2)
if n == 4: V = held(); V.setz(form(1, 1, 1), yaw=-1.0, offen=.1, zahn=1, h=1, sichel=1, klapp=1, schritt=.0, lid=.9, mood=.5, blick=(3, -7, 1)); c = Vector((3.0, -3.6, 1.0)); z = Vector((0, 0, .6))
if n == 5: V = held(); V.setz(form(1, 1, 1), yaw=0, offen=.5, zahn=1, h=1, sichel=1, klapp=1, ph=1., schritt=.75, hub=.45, kopf=(.25, 0, -.35)); c = Vector((.3, -10.5, 1.7)); z = Vector((-.5, 0, 1.4))
if n == 3: P = proto(); P.setz(yaw=-.5, blick=(5, -7, 2), offen=.2); E_ = echse(); E_.setz((1.5, -2.2, 0), yaw=-.3, offen=.2)
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(ca); sc.camera = ca; ca.data.sensor_fit = 'VERTICAL'; ca.data.sensor_height = 36; ca.location = c; ca.rotation_euler = (z - c).to_track_quat('-Z', 'Y').to_euler(); ca.data.lens = 50
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; r.threads_mode = 'FIXED'; r.threads = 2; r.resolution_x, r.resolution_y = 700, 800; sc.view_settings.view_transform = 'Khronos PBR Neutral'; r.filepath = os.path.abspath(f'build/stil_{n}.png'); bpy.ops.render.render(write_still=True)
