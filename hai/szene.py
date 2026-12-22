import bpy, sys, os, time, math, numpy as np
from mathutils import Vector
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
from tiere import Tier; from wasser import Wasser
def setup(w=720, h=1280, spp=16):
    s = bpy.context.scene; r = s.render; r.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .04; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_quality = 'BALANCED'; c.max_bounces = 2; c.diffuse_bounces = 1; c.glossy_bounces = 1; c.transparent_max_bounces = 24; c.caustics_reflective = c.caustics_refractive = False
    r.resolution_x, r.resolution_y = w, h; r.use_persistent_data = True; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 95; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .75
    ca = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(ca); s.camera = ca; ca.data.clip_end = 500; ca.data.dof.use_dof = True; return ca
def look(ca, p, t, lens=35, roll=0, f=5.6):
    p, t = Vector(p), Vector(t); ca.location = p; q = (t - p).to_track_quat('-Z', 'Y'); ca.rotation_euler = (q.to_matrix().to_4x4() @ __import__('mathutils').Matrix.Rotation(roll, 4, 'Z')).to_euler(); ca.data.lens = lens; ca.data.dof.focus_distance = (t - p).length; ca.data.dof.aperture_fstop = f
def shot(path): bpy.context.scene.render.filepath = os.path.abspath(path); bpy.ops.render.render(write_still=True)
