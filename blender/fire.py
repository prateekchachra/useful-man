"""Real fire: a small gas simulation, photographed as brightness only, and laid out as a looping sheet of frames.
   blender --background --python blender/fire.py -- [frames folder]     writes art/tex/fire.png (8 x 8 frames)"""
import bpy, sys, os, math, shutil
VORT, BETA, BURN, VEL, FUEL, WIND = .5, 2.0, .8, .5, .75, .6
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{R}/blender/cache/fire'; shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT + '/sim')
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.fps = 24; F0, N, FADE = 34, 64, 12; S.frame_start = 1; S.frame_end = F0 + N + FADE
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 1.15)); D = bpy.context.object; D.scale = (1.35, 1.35, 2.3); bpy.ops.object.transform_apply(location=False)
md = D.modifiers.new('f', 'FLUID'); md.fluid_type = 'DOMAIN'; d = md.domain_settings; d.domain_type = 'GAS'; d.resolution_max = 104; d.cache_directory = OUT + '/sim'; d.cache_type = 'ALL'; d.cache_frame_start = 1; d.cache_frame_end = S.frame_end
d.use_adaptive_domain = False; d.vorticity = VORT; d.beta = BETA; d.alpha = .4; d.burning_rate = BURN; d.flame_vorticity = .9; d.flame_max_temp = 3.2; d.flame_ignition = 1.4; d.flame_smoke = .2; d.time_scale = .9; d.use_dissolve_smoke = True; d.dissolve_speed = 12
d.use_collision_border_bottom = True
for i, (x, y, r, z) in enumerate([(0, 0, .16, .10), (.15, .07, .10, .08), (-.16, -.05, .11, .08), (.03, -.16, .09, .07), (-.04, .17, .09, .07)]):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z)); o = bpy.context.object; o.scale.z = .45; m = o.modifiers.new('f', 'FLUID'); m.fluid_type = 'FLOW'; f = m.flow_settings; f.flow_type = 'FIRE'; f.flow_behavior = 'INFLOW'; f.use_initial_velocity = True; f.velocity_coord = (0, 0, VEL); f.use_absolute = True; o.hide_render = True
    t = bpy.data.textures.new(f'n{i}', 'CLOUDS'); t.noise_scale = .16; t.contrast = 2.0
    f.use_texture = True; f.noise_texture = t; f.texture_size = 1; f.texture_map_type = 'AUTO'
    f.fuel_amount = .9; f.keyframe_insert('fuel_amount', frame=1)
    for k in range(1, S.frame_end, 5): f.fuel_amount = FUEL + .45 * math.sin(k * .43 + i * 2.1) * math.sin(k * .17 + i); f.keyframe_insert('fuel_amount', frame=k); t.noise_scale = .13 + .05 * math.sin(k * .3 + i); t.keyframe_insert('noise_scale', frame=k)
for i, (st_, sz_, z_) in enumerate(((WIND, .42, .5), (WIND * .6, .16, .9))):  # draughts that tear the tongues apart
    bpy.ops.object.effector_add(type='TURBULENCE', location=(0, 0, z_)); w = bpy.context.object; w.field.strength = st_; w.field.size = sz_; w.field.flow = 0; w.location.z = 0; w.keyframe_insert('location', frame=1); w.location.z = 6 + i * 3; w.keyframe_insert('location', frame=S.frame_end)
bpy.context.view_layer.objects.active = D; bpy.ops.object.select_all(action='DESELECT'); D.select_set(True)
print('baking', flush=True); print(bpy.ops.fluid.bake_all(), flush=True)
k = bpy.data.materials.new('v'); k.use_nodes = True; T = k.node_tree; T.nodes.clear(); o_ = T.nodes.new('ShaderNodeOutputMaterial'); em = T.nodes.new('ShaderNodeEmission'); a = T.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'flame'; mu = T.nodes.new('ShaderNodeMath'); mu.operation = 'POWER'; mu.inputs[1].default_value = 1.3; mm = T.nodes.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = 2.6
T.links.new(a.outputs['Fac'], mu.inputs[0]); T.links.new(mu.outputs[0], mm.inputs[0]); T.links.new(mm.outputs[0], em.inputs['Strength']); T.links.new(em.outputs[0], o_.inputs['Volume']); D.data.materials.clear(); D.data.materials.append(k)
S.world = bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera = c; c.data.type = 'ORTHO'; c.data.ortho_scale = 1.45; c.location = (0, -5, .70); c.rotation_euler = (math.pi / 2, 0, 0)
S.render.engine = 'CYCLES'; S.cycles.samples = 48; S.cycles.use_denoising = True; S.cycles.volume_step_rate = 1; S.render.resolution_x = 144; S.render.resolution_y = 256; S.view_settings.view_transform = 'Raw'; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'BW'; S.render.image_settings.color_depth = '8'
c.data.sensor_fit = 'VERTICAL'
try:
    p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices(); [setattr(q, 'use', True) for q in p.devices]; S.cycles.device = 'GPU'
except Exception as e: print('cpu', e)
S.frame_start, S.frame_end = F0, F0 + N + FADE - 1; S.render.filepath = OUT + '/f_'; bpy.ops.render.render(animation=True)
import numpy as np
def rd(i):
    im = bpy.data.images.load(f'{OUT}/f_{F0 + i:04d}.png'); im.colorspace_settings.name = 'Non-Color'; q = np.array(im.pixels[:], 'f4').reshape(256, 144, 4)[:, :, 0]; bpy.data.images.remove(im); return q
Q = [rd(i) for i in range(N + FADE)]; print('brightest', max(q.max() for q in Q), 'mean', np.mean(Q))
for i in range(FADE): w = i / FADE; Q[i] = Q[i] * w + Q[N + i] * (1 - w)
g = max(np.percentile(q, 99.7) for q in Q[:N]); A = np.zeros((2048, 1152, 4), 'f4'); A[..., 3] = 1
for i in range(N): r, x = divmod(i, 8); q = np.clip(Q[i] / g, 0, 1) ** .7; A[2048 - (r + 1) * 256:2048 - r * 256, x * 144:(x + 1) * 144, :3] = q[..., None]
im = bpy.data.images.new('a', 1152, 2048); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(A.ravel()); im.filepath_raw = f'{R}/art/tex/fire.png'; im.file_format = 'PNG'; im.save(); print('fire sheet', os.path.getsize(f'{R}/art/tex/fire.png') // 1024, 'KB'); shutil.rmtree(OUT + '/sim', ignore_errors=True)
