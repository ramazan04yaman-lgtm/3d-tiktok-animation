# Stilprobe: python stil.py <n>
import sys, time; exec(open('figur.py').read()); exec(open('berge.py').read()); n = int(sys.argv[1]); ca = setup(540, 720, 6); W = Hoch(); W.bauen(); s = Real(W); W.stimmung('tag'); f = 8
if n == 0: s.setz(form(0), yaw=-.75, blick=(3, -5, 1.3), offen=.12, hand=((.50, -.25, .75), None)); p, z, l = (2.3, -3.6, 1.2), (0, 0, .82), 50
if n == 1: s.setz(form(1), yaw=-.75, blick=(5, -7, 2.2), weiss=1, hau=.6, offen=.25); p, z, l = (4.2, -6.4, 2.0), (0, 0, 1.55), 48
if n == 2: s.setz(form(0), yaw=-.75, blick=(2, -3, 1.3), offen=.0, lid=.4); q = s.welt(s.o + s.R @ (A_([.5, 0, 0]) * s.HS)); p, z, l = q + Vector((.75, -1.15, .08)), q, 50
if n == 3: s.setz(form(1), yaw=-.75, blick=(3, -4, 2.4), weiss=1, hau=.6, offen=.5); q = s.welt(s.o + s.R @ (A_([.5, 0, 0]) * s.HS)); p, z, l = q + Vector((1.25, -1.9, .05)), q, 50
if len(sys.argv) > 2: sc.render.resolution_percentage = int(sys.argv[2])
a = time.time(); look(ca, p, z, l, 0, f); sc.render.threads_mode = 'FIXED'; sc.render.threads = 2; sc.render.filepath = os.path.abspath(f'build/stil_{n}.jpg'); bpy.ops.render.render(write_still=True); print('RENDER', time.time() - a)
