# Stilprobe der Figuren: python stil.py <0..n> -> build/stil_<n>.png
import sys; exec(open('figur.py').read()); n = int(sys.argv[1]); boden(-.02, (.80, .88, .98))
def licht2(rot, e, col): l = bpy.data.lights.new('s', 'SUN'); l.energy = e; l.color = col; l.angle = .08; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = rot
licht2((.75, .25, .5), 3.6, (1, .93, .80)); licht2((-1.0, .3, .3), 1.2, (.6, .75, 1)); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.35, .62, .95, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7
for m in bpy.data.materials:
    if m.node_tree: [setattr(q.inputs['From Min'], 'default_value', 50) or setattr(q.inputs['From Max'], 'default_value', 90) for q in m.node_tree.nodes if q.type == 'MAP_RANGE']
c = Vector((3.6, -5.2, 1.5)); z = Vector((0, 0, .85)); V = held()
if n == 0: V.setz(form(0), yaw=-.75, blick=(4, -6, 1.5), offen=.25, hand=((.55, -.25, .75), None))
if n == 1: V.setz(form(1), yaw=-.75, blick=(5, -7, 2.2), weiss=1, hau=1, offen=.3); c = Vector((5.4, -7.8, 2.3)); z = Vector((0, 0, 1.55))
if n == 2: V.setz(form(0, 1, 1), yaw=-.9, blick=(4, -6, 1.5), offen=.1, schritt=.2, ph=1.); z = Vector((0, 0, .7))
if n == 3: V.aus(); P = schaf(); P.setz((-.6, 0, 0), yaw=-.6, blick=(5, -7, 2), offen=.1); B = baer(); B.setz((1.0, 2.6, 0), yaw=-.7, blick=(5, -7, 2), offen=.1); c = Vector((5.6, -9.0, 1.9)); z = Vector((.2, 0, .95))
if n == 4: V.setz(form(0), yaw=-.6, neig=1.0, buckel=.35, duck=.02, hand=((.62, -.2, .03), (.50, .2, .03)), blick=(4, -6, 1.)); z = Vector((.2, 0, .6))
if n == 5: V.setz(form(1), yaw=-.4, blick=(5, -7, 3), weiss=1, hau=1, offen=.8, hand=((.9, -1.5, 2.9), (.9, 1.5, 2.9)), mood=.4, brust=.6); c = Vector((5.4, -8.8, 2.3)); z = Vector((0, 0, 1.75))
ca = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(ca); sc.camera = ca; ca.data.sensor_fit = 'VERTICAL'; ca.data.sensor_height = 36; ca.location = c; ca.rotation_euler = (z - c).to_track_quat('-Z', 'Y').to_euler(); ca.data.lens = 78
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; r.threads_mode = 'FIXED'; r.threads = 2; r.resolution_x, r.resolution_y = 700, 800; sc.view_settings.view_transform = 'Khronos PBR Neutral'; r.filepath = os.path.abspath(f'build/stil_{n}.png'); bpy.ops.render.render(write_still=True)
