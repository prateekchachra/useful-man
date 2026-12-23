"""Landmarks and war elephants -> art/models/city.glb, and a galloping horse baked frame by frame -> art/models/horse.bin/json."""
import bpy, bmesh, math, random, os, sys, json, numpy as np
from mathutils import Vector, Matrix, noise as nz
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); random.seed(7)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
S = bpy.context.scene
def mat(n):
    m = bpy.data.materials.get(n)
    if not m: m = bpy.data.materials.new(n); m.use_nodes = True
    return m
class B:
    def __init__(s, name): s.name, s.V, s.F, s.M, s.mats = name, [], [], [], []
    def add(s, V, F, m):
        if m not in s.mats: s.mats.append(m)
        n = len(s.V); s.V += [tuple(v) for v in V]; s.F += [tuple(i + n for i in f) for f in F]; s.M += [s.mats.index(m)] * len(F)
    def lathe(s, prof, m, n=48, c=(0, 0, 0), wob=0.):
        V, F = [], []
        for r, z in prof:
            for k in range(n): a = 2 * math.pi * k / n; q = r + wob * nz.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * .7))); V.append((c[0] + q * math.cos(a), c[1] + q * math.sin(a), c[2] + z))
        for j in range(len(prof) - 1):
            for k in range(n): F.append((j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k))
        s.add(V, F, m)
    def box(s, a, b, m, wob=0., sub=1):
        """Corner to corner. sub>1 cuts the faces so that wob can wear the edges."""
        a, b = Vector(a), Vector(b); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
        if sub > 1: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=sub, use_grid_fill=True)
        for v in bm.verts:
            v.co = Vector([(a[i] + b[i]) / 2 + v.co[i] * (b[i] - a[i]) for i in range(3)])
            if wob: v.co += Vector([wob * nz.noise(v.co * .9 + Vector((i * 7, 3, 1))) for i in range(3)])
        bm.verts.index_update(); s.add([v.co.copy() for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], m); bm.free()
    def done(s, sharp=35):
        me = bpy.data.meshes.new(s.name); me.from_pydata(s.V, [], s.F); [me.materials.append(mat(m)) for m in s.mats]; me.polygons.foreach_set('material_index', s.M); me.validate(); me.update()
        o = bpy.data.objects.new(s.name, me); S.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(sharp))
        uv = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            n = p.normal
            for li in p.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co; uv.data[li].uv = (v.x, v.y) if abs(n.z) > .7 else (v.y, v.z) if abs(n.x) > abs(n.y) else (v.x, v.z)
        return o
def arch(b, w, h, y0, y1, m, back, z0=0, x0=0, frame=.6, top=1.2):
    """A tall gateway with a pointed arch: a frame around a dark recess."""
    N = 14; P = [(-w / 2, 0)] + [(-w / 2 + w / 2 * (1 - math.cos(t * math.pi / 2)) ** .9, h * .62 + h * .38 * math.sin(t * math.pi / 2)) for t in [k / N for k in range(N + 1)]]; P += [(-x, z) for x, z in reversed(P[:-1])]
    out = [(x0 + max(-w / 2 - frame, min(w / 2 + frame, x * 9)) if z < h * .62 else x0 + (x / (w / 2)) * (w / 2 + frame), (h + top) if z >= h * .62 else z) for x, z in P]; V = [(x0 + x, y0, z0 + z) for x, z in P] + [(x, y0, z0 + z) for x, z in out] + [(x0 + x, y1, z0 + z) for x, z in P]; n = len(P)
    b.add(V, [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)] + [(k, k + 1, 2 * n + k + 1, 2 * n + k) for k in range(n - 1)], m); b.add([(x0 + x, y1 - .02 * (1 if y1 > y0 else -1), z0 + z) for x, z in P], [tuple(range(n))], back)
# --- the Kalyan minaret: 45 m of patterned brick, ringed with bands
b = B('minaret'); prof = []
for k in range(121):
    t = k / 120; r = 4.6 - 1.75 * t; band = int(t * 14); u = t * 14 - band; prof.append((r + (.10 if u < .10 else 0) + (.045 * (k % 2) if band % 2 else 0), t * 36))
b.lathe(prof, 'brick', 64); b.lathe([(2.85, 36), (3.5, 36.8), (3.9, 37.8), (3.9, 38.3)], 'brick', 64); b.lathe([(2.4, 38.2), (2.4, 42.6)], 'dark', 32); b.lathe([(3.9, 42.4), (4.1, 43), (3.7, 43.8), (2.9, 44.4), (1.9, 45), (1.4, 46), (.7, 46.8), (.02, 47.3)], 'brick', 64)
for k in range(16): a = 2 * math.pi * k / 16; c = Vector((3.5 * math.cos(a), 3.5 * math.sin(a), 0)); b.box((c.x - .28, c.y - .28, 38.2), (c.x + .28, c.y + .28, 42.6), 'brick')
b.done()
# --- a mosque front: a great gateway and a tiled dome behind it
b = B('mosque'); arch(b, 8, 15, -8, -4, 'brick', 'dark', frame=2.2, top=3); b.box((-6.2, -7.99, 0), (-6.18, 2, 18), 'brick'); b.box((6.18, -7.99, 0), (6.2, 2, 18), 'brick'); b.box((-6.2, -7.9, 17.9), (6.2, 2, 18.2), 'brick')
for s in (-1, 1):
    b.box((s * 6.2, -5, 0), (s * 24, 6, 7.5), 'brick', .10, 6)
    for k in range(4): arch(b, 2.6, 5, -5.06, -4.2, 'brick', 'dark', x0=s * (9 + k * 4.1), frame=.5, top=.7)
b.lathe([(7.4, 0), (7.4, 14), (7.7, 14.2), (7.7, 15)], 'brick', 48, (0, 10, 0)); b.lathe([(7.4, 15), (7.75, 17), (7.7, 19), (7.1, 21.4), (5.9, 23.8), (4.2, 25.8), (2.2, 27.4), (.6, 28.6), (.08, 29.6), (.05, 31)], 'tile', 64, (0, 10, 0)); b.done()
# --- mud houses with flat roofs, beams showing
for n, (w, d, h) in {'housea': (7, 6, 3.4), 'houseb': (5.5, 7, 5.6)}.items():
    b = B(n); b.box((-w / 2, -d / 2, 0), (w / 2, d / 2, h), 'mud', .16, 9); b.box((-w / 2 - .1, -d / 2 - .1, h - .06), (w / 2 + .1, d / 2 + .1, h + .28), 'mud', .14, 7); b.box((-.6, -d / 2 - .14, 0), (.6, -d / 2 + .1, 2.1), 'dark'); b.box((-.75, -d / 2 - .22, 2.1), (.75, -d / 2 + .1, 2.28), 'wood')
    for k in range(int(w / .8)): x = -w / 2 + .5 + k * .8; b.box((x - .07, -d / 2 - .55, h - .35), (x + .07, -d / 2 + .1, h - .21), 'wood')
    for x in ((-w / 2 + 1.1), (w / 2 - 1.1)): b.box((x - .35, -d / 2 - .13, 1.3), (x + .35, -d / 2 + .1, 2.0), 'dark')
    b.done()
# --- burned-out house: walls broken off, roof beams black
b = B('ruin')
for (x0, y0, x1, y1) in ((-3.6, -3, 3.6, -2.5), (-3.6, 2.5, 3.6, 3), (-3.6, -3, -3.1, 3), (3.1, -3, 3.6, 3)):
    N = 26; V = []
    for k in range(N + 1):
        t = k / N; x, y = (x0 + (x1 - x0) * t, y0) if abs(x1 - x0) > 1 else (x0, y0 + (y1 - y0) * t); dx, dy = (0, y1 - y0) if abs(x1 - x0) > 1 else (x1 - x0, 0); h = max(.3, 2.2 + 2.1 * nz.noise(Vector((x * .55, y * .55, 4))) + .5 * nz.noise(Vector((x * 2.6, y * 2.6, 1)))); V += [(x, y, 0), (x, y, h), (x + dx, y + dy, h * .97), (x + dx, y + dy, 0)]
    b.add(V, [(4 * k + j, 4 * k + j + 1, 4 * k + j + 5, 4 * k + j + 4) for k in range(N) for j in range(3)], 'mud')
for k in range(7): a = Vector((random.uniform(-3, 3), random.uniform(-2.4, 2.4), .1)); c = a + Vector((random.uniform(-2.4, 2.4), random.uniform(-1.6, 1.6), random.uniform(1, 3.2))); q = (c - a).to_track_quat('Z', 'Y').to_matrix(); L = (c - a).length; b.add([a + q @ Vector((x * .09, y * .09, z * L)) for z in (0, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], 'char')
b.done()
# --- Zhongdu: a brick-faced wall and a gate tower with two curved roofs
b = B('jinwall'); b.box((-9, -1.5, 0), (9, 5, 12), 'brick', .05, 3); [b.box((-9 + k * 1.8, -1.6, 12), (-9 + k * 1.8 + 1.1, -1.0, 13.2), 'brick') for k in range(10)]; b.box((-2.6, -4.6, 0), (2.6, 0, 12.4), 'brick', .05, 3); [b.box((-2.6 + k * 1.3, -4.7, 12.4), (-2.6 + k * 1.3 + .8, -4.2, 13.4), 'brick') for k in range(4)]; b.done()
def roof(b, w, d, z, h, over=1.8):
    N, Mv = 28, 12
    for sx, sy, W, D in ((1, 0, d, w), (-1, 0, d, w), (0, 1, w, d), (0, -1, w, d)):
        V = []; ridge = max(0, w - d) / 2 * .9
        for j in range(Mv + 1):
            t = j / Mv
            for k in range(N + 1):
                u = -1 + 2 * k / N; half = (W / 2 + over) * (1 - t) + (ridge if sy else 0) * t; dist = (D / 2 + over) * (1 - t) + (0 if sy else ridge) * t; lift = .95 * abs(u) ** 5 * (1 - t) ** 3; zz = z + h * t ** 1.55 + lift + .035 * (k % 2); V.append((u * half, sy * dist, zz) if sy else (sx * dist, u * half, zz))
        b.add(V, [(j * (N + 1) + k, j * (N + 1) + k + 1, (j + 1) * (N + 1) + k + 1, (j + 1) * (N + 1) + k) for j in range(Mv) for k in range(N)], 'rooftile')
b = B('jingate'); b.box((-13, -4, 0), (13, 7, 12), 'brick', .05, 4); arch(b, 5, 7.5, -4.1, 1, 'brick', 'dark', frame=.7, top=.8); [b.box((-13 + k * 1.86, -4.1, 12), (-13 + k * 1.86 + 1.1, -3.5, 13.2), 'brick') for k in range(14)]
for z, w, d, h in ((12, 19, 7, 5), (19.2, 15, 5, 3.8)):
    b.box((-w / 2 + .6, -d / 2 + .6 + 1.5, z), (w / 2 - .6, d / 2 - .6 + 1.5, z + h), 'dark')
    for k in range(9): x = -w / 2 + .3 + (w - .6) * k / 8; [b.box((x - .19, y + 1.5 - .19, z), (x + .19, y + 1.5 + .19, z + h), 'red') for y in (-d / 2 + .3, d / 2 - .3)]
    b.box((-w / 2, -d / 2 + 1.45, z + h - .7), (w / 2, -d / 2 + 1.75, z + h - .2), 'red'); b.box((-w / 2, -d / 2 + 1.4, z + .8), (w / 2, -d / 2 + 1.6, z + 1.0), 'red'); n0 = len(b.V); roof(b, w, d, z + h - .3, 2.9 if z < 15 else 3.6); b.V[n0:] = [(x, y + 1.5, q) for x, y, q in b.V[n0:]]
b.done()
# --- book chest, spilled
b = B('bookchest'); [b.box(*q, 'wood') for q in (((-.6, -.35, 0), (.6, .35, .05)), ((-.6, -.35, 0), (-.55, .35, .5)), ((.55, -.35, 0), (.6, .35, .5)), ((-.6, -.35, 0), (.6, -.30, .5)), ((-.6, .30, 0), (.6, .35, .5)))]
for k in range(26):
    inside = k < 14; c = Vector((random.uniform(-.42, .42), random.uniform(-.22, .22), .08 + k * .028)) if inside else Vector((random.uniform(-1.3, 1.5), random.uniform(-1.5, -.5), .03)); q = Matrix.Rotation(random.uniform(0, 6), 3, 'Z') @ Matrix.Rotation(random.uniform(-.3, .3) * (1 if inside else .2), 3, 'X'); w, d, h = random.uniform(.10, .14), random.uniform(.13, .18), random.uniform(.02, .035)
    for m, i in (('leather', 0), ('paper', .008)): b.add([c + q @ Vector((x * (w - i), y * (d - i) + i * 1.2, z * (h - (0 if i == 0 else .006)))) for z in (-1, 1) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3), (4, 5, 6, 7), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)] if i == 0 else [(0, 1, 5, 4)], m)
b.done()
# --- bow, dropped shield, sword in the ground
b = B('sword'); b.box((-.018, -.004, .0), (.018, .004, .82), 'steel'); b.box((-.07, -.012, .82), (.07, .012, .845), 'iron'); b.lathe([(.014, .845), (.016, .96), (.022, .98), (.001, 1.0)], 'leather', 8); b.done()
b = B('shield'); b.lathe([(.001, .10), (.06, .095), (.07, .05), (.2, .035), (.36, 0), (.38, -.02), (.36, -.02), (.2, .015), (.001, .03)], 'leather', 40); b.lathe([(.35, .008), (.39, .0), (.385, -.025)], 'iron', 40); [b.lathe([(.0, .012), (.018, .008), (.02, 0)], 'silver', 8, (.27 * math.cos(a), .27 * math.sin(a), .018)) for a in [k * math.pi / 4 for k in range(8)]]; b.done()
# --- war elephant, armoured head, with a fighting box
def animal(name, build, vox, ratio, m):
    bm = bmesh.new()
    def cap(a, b_, r0, r1, q=(1, 1, 1)):
        a, b_ = Vector(a), Vector(b_)
        for k in range(15): t = k / 14; bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r0 + (r1 - r0) * t, matrix=Matrix.Translation(a.lerp(b_, t)) @ Matrix.Diagonal((*q, 1)))
    build(cap); me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    for t, k in (('REMESH', dict(mode='VOXEL', voxel_size=vox)), ('SMOOTH', dict(factor=.6, iterations=8)), ('DECIMATE', dict(ratio=ratio))): md = o.modifiers.new('m', t); [setattr(md, a, v) for a, v in k.items()]; bpy.ops.object.modifier_apply(modifier=md.name)
    for v in o.data.vertices: p = v.co; v.co = p + v.normal * (.018 * nz.noise(p * 5) + .010 * nz.noise(Vector((p.x * 4, p.y * 4, p.z * 16))))
    o.data.materials.append(mat(m)); bpy.ops.object.shade_smooth(); uv = o.data.uv_layers.new(name='UVMap'); [setattr(uv.data[l.index], 'uv', (o.data.vertices[l.vertex_index].co.y, o.data.vertices[l.vertex_index].co.z)) for l in o.data.loops]; return o
def eleph(cap):
    cap((0, -.8, 2.0), (0, .9, 1.95), .82, .80, (.88, 1, 1)); cap((0, .9, 2.0), (0, 1.35, 1.75), .72, .50, (.85, 1, 1)); cap((0, -1.0, 2.3), (0, -1.65, 2.55), .60, .52, (.85, 1, 1)); cap((0, -1.7, 2.75), (0, -1.75, 2.5), .44, .46, (.95, .9, 1)); cap((0, -1.9, 2.3), (0, -2.25, 1.75), .30, .22); cap((0, -2.25, 1.75), (0, -2.36, 1.0), .22, .14); cap((0, -2.36, 1.0), (0, -2.24, .40), .14, .085); cap((0, -2.24, .40), (0, -2.42, .22), .085, .06)
    for s in (-1, 1):
        cap((s * .46, -.85, 1.6), (s * .46, -.9, .85), .33, .24); cap((s * .46, -.9, .85), (s * .46, -.86, .12), .24, .25); cap((s * .46, .95, 1.6), (s * .46, .8, .85), .38, .24); cap((s * .46, .8, .85), (s * .46, .95, .12), .23, .25)
        for k in range(9): a = k / 8; cap((s * (.45 + .0 * a), -1.52, 2.75 - a * .55), (s * (1.0 - .28 * a * a), -1.22 + .1 * a, 2.85 - a * 1.15), .07, .045, (1, .8, 1.5))
    cap((0, 1.6, 1.9), (0, 1.78, .95), .06, .03)
e = animal('elephant', eleph, .030, .30, 'hide'); b = B('howdah')
for s in (-1, 1):
    V = [(s * (.20 + .01 * k), -2.10 - .055 * k - .010 * k * k * .5, 1.92 - .055 * k + .006 * k * k) for k in range(13)]
    for k in range(12): r0, r1 = .055 - .004 * k, .055 - .004 * (k + 1); b.add([(V[i][0] + r * math.cos(a), V[i][1], V[i][2] + r * math.sin(a)) for i, r in ((k, r0), (k + 1, r1)) for a in [j * math.pi / 4 for j in range(8)]], [(j, (j + 1) % 8, 8 + (j + 1) % 8, 8 + j) for j in range(8)], 'tusk')
    b.box((s * .90, -.75, 2.0), (s * .78, .85, 3.55), 'red', .0, 4)
b.box((-.9, -.78, 2.72), (.9, .88, 2.80), 'wood'); b.box((-.9, -.80, 2.72), (.9, -.72, 3.55), 'red'); b.box((-.9, .82, 2.72), (.9, .90, 3.55), 'red'); b.box((-.95, -.35, 1.2), (.95, .5, 1.24), 'red')
for row in range(7):
    for k in range(9): x = -.36 + k * .09; z = 2.95 - row * .10; y = -2.18 + .02 * row - .05 * (1 - (x / .4) ** 2); b.box((x - .042, y - .012, z - .06), (x + .042, y, z + .04), 'steel')
h = b.done(); bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); e.select_set(True); bpy.context.view_layer.objects.active = e; bpy.ops.object.join()
for o in S.objects: print(o.name, len(o.data.polygons))
if 'horse' not in sys.argv: bpy.ops.export_scene.gltf(filepath=R + '/art/models/city.glb', export_format='GLB', export_animations=False, export_yup=True); print('CITY', os.path.getsize(R + '/art/models/city.glb') // 1024, 'KB')
# ---------- a horse at full gallop, as moving vertices
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
bpy.ops.import_scene.gltf(filepath=R + '/art/models/props.glb'); new = [o for o in S.objects if o.name == 'horse' or (o.parent and o.parent.name == 'horse')]; ms = [o for o in new if o.type == 'MESH']; [bpy.data.objects.remove(o) for o in list(S.objects) if o not in new]; bpy.ops.object.select_all(action='DESELECT')
KEEP = {'horse': 3600, 'mane': 1300, 'leather': 500, 'hoof': 200, 'eye': 40}
bpy.context.view_layer.objects.active = ms[0]; [o.select_set(True) for o in ms]
if len(ms) > 1: bpy.ops.object.join()
o = bpy.context.object; bpy.ops.object.transform_apply(); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=.0004); bpy.ops.mesh.separate(type='MATERIAL'); bpy.ops.object.mode_set(mode='OBJECT'); parts = [x for x in bpy.context.selected_objects if x.type == 'MESH']
for x in parts:
    n = x.data.materials[x.data.polygons[0].material_index].name.split('.')[0]; T = sum(len(p.vertices) - 2 for p in x.data.polygons); bpy.context.view_layer.objects.active = x
    if n == 'mane':
        bm = bmesh.new(); bm.from_mesh(x.data); bm.verts.ensure_lookup_table(); seen, isl = {}, 0
        for v in bm.verts:
            if v in seen: continue
            st = [v]; seen[v] = isl
            while st:
                for e_ in st.pop().link_edges:
                    for w in e_.verts:
                        if w not in seen: seen[w] = isl; st.append(w)
            isl += 1
        cen = {}
        for v, i in seen.items(): cen.setdefault(i, []).append(v)
        for i, vs in cen.items():
            c = sum((v.co for v in vs), Vector()) / len(vs)
            for v in vs: v.co = c + (v.co - c) * Vector((2.6, 1.25, 1.12)) # fewer hairs, each one thicker
        bmesh.ops.delete(bm, geom=[v for v, i in seen.items() if i % 10], context='VERTS'); bm.to_mesh(x.data); bm.free()
    elif T > KEEP.get(n, 300): md = x.modifiers.new('d', 'DECIMATE'); md.ratio = KEEP.get(n, 300) / T; bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in parts]; bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join(); o = bpy.context.object
# saddle cloth and saddle, so that a rider has something to sit on
b = B('tack'); N = 12
for z0, r, y0, y1, m in ((1.06, .305, -.34, .30, 'felt2'), (1.075, .315, -.24, .18, 'saddle')):
    V = [((r + .012) * math.sin(a) * .93, y, z0 + r * math.cos(a) + (.07 * abs((y - (y0 + y1) / 2) / (y1 - y0) * 2) ** 3 if m == 'saddle' else 0)) for y in np.linspace(y0, y1, 9) for a in np.linspace(-1.9 if m == 'felt2' else -1.1, 1.9 if m == 'felt2' else 1.1, N + 1)]; b.add(V, [(j * (N + 1) + k, j * (N + 1) + k + 1, (j + 1) * (N + 1) + k + 1, (j + 1) * (N + 1) + k) for j in range(8) for k in range(N)], m)
q = b.done(); bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); me = o.data; me.calc_loop_triangles(); nv = len(me.vertices); V0 = np.empty(nv * 3, 'f4'); me.vertices.foreach_get('co', V0); V0 = V0.reshape(-1, 3).astype('f8'); index = np.array([t.vertices[:] for t in me.loop_triangles], 'u4').ravel()
CL = {'horse': (.30, .165, .085, 0), 'mane': (.018, .013, .010, 0), 'leather': (.07, .035, .02, 0), 'hoof': (.06, .045, .035, 0), 'eye': (.01, .008, .006, 0), 'felt2': (.22, .045, .03, 0), 'saddle': (.09, .05, .03, 0)}; vm = np.zeros((nv, 4), 'f4'); hair = np.zeros(nv, bool)
for p in me.polygons:
    n = me.materials[p.material_index].name.split('.')[0]
    for i in p.vertices: vm[i] = CL.get(n, (.2, .1, .06, 0)); hair[i] = n == 'mane'
ss = lambda a, b_, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b_ - a), 0, 1))
def rot(P, w, piv, ang):  # turn about a left-right axis; positive swings the lower end forward (-y)
    c, s = np.cos(ang * w), np.sin(ang * w); y, z = P[:, 1] - piv[1], P[:, 2] - piv[2]; P[:, 1] = piv[1] + y * c + z * s; P[:, 2] = piv[2] - y * s + z * c
x, y, z = V0.T; body = ~hair
LEGS = [(-1, 0, .30), (1, 0, .42), (-1, 1, .0), (1, 1, .11)] # side, hind?, when it lands
WALK = [(-1, 0, .25), (1, 0, .75), (-1, 1, .0), (1, 1, .5)]
def pose(ph, amt=1., walk=False):
    P = V0.copy(); w2 = 2 * math.pi
    for side, hind, t0 in (WALK if walk else LEGS):
        m = body * (x * side > .02) * ((y > .12) if hind else (y < -.12)); f = (ph - t0) % 1; duty = .62 if walk else .24
        if f < duty: u = f / duty; a = math.radians(30 - 62 * u); k1 = 0; fet = -12 * math.sin(math.pi * u)
        else: u = (f - duty) / (1 - duty); e = u * u * (3 - 2 * u); a = math.radians(-32 + 62 * e + 10 * math.sin(math.pi * u)); k1 = math.sin(math.pi * min(1, u * 1.25)) ** 1.2; fet = 60 * k1
        swing = .62 if walk else amt; a *= swing; k1 *= .42 if walk else amt; fet *= .45 if walk else amt
        if hind: hip, knee, fl = (0, .50, 1.02), (0, .60, .50), (0, .60, .15); wh = m * (1 - ss(.70, 1.08, z)) * ss(.30, .42, y) + m * (1 - ss(.55, .75, z)) * (y <= .30); bend = math.radians(62) * k1
        else: hip, knee, fl = (0, -.46, .98), (0, -.50, .54), (0, -.49, .15); wh = m * (1 - ss(.66, 1.02, z)) * (1 - ss(-.34, -.22, y)); bend = -math.radians(95) * k1
        wk = m * (1 - ss(knee[2] - .05, knee[2] + .05, z)); wf = m * (1 - ss(fl[2] - .03, fl[2] + .03, z)); rot(P, wf, fl, -math.radians(fet)); rot(P, wk, knee, bend); rot(P, wh, hip, a)
        if hind: rot(P, m * (1 - ss(.70, 1.08, z)) * 0, hip, 0)
    nod = math.radians(9 * math.sin(w2 * (ph - .30))) * amt; rot(P, ss(.42, .75, -y) * (z > .95), (0, -.52, 1.18), nod - .16 * amt)
    tail = hair * (y > .5); fl = tail * np.clip((1.15 - z) / .8, 0, 1); P[:, 1] += fl * (.42 + .10 * np.sin(w2 * ph + z * 4)) * amt; P[:, 2] += fl * (.34 + .07 * np.sin(w2 * ph * 1 + z * 5)) * amt
    mane = hair * (y < -.4); P[:, 1] += mane * np.clip((1.62 - z) / .5, 0, 1) * .16 * amt; P[:, 2] += mane * (.05 + .05 * np.sin(w2 * ph + y * 6)) * amt
    rot(P, np.ones(nv), (0, 0, 1.0), math.radians(5.5 * math.sin(w2 * (ph - .10))) * amt); P[:, 2] += (.075 * math.sin(w2 * (ph - .38)) + .03) * amt; return P
def normals(P):
    T = P[index.reshape(-1, 3)]; n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N = np.zeros_like(P); [np.add.at(N, index.reshape(-1, 3)[:, i], n) for i in range(3)]; return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
fr = [pose(k / 20) for k in range(20)] + [pose(.05, .0)] + [pose(k / 20, .16, True) for k in range(20)]
low = min(f[:, 2].min() for f in fr[:20]); lw = [f[:, 2].min() for f in fr[21:]]; print('lowest hoof', round(float(low), 3), 'walk', round(float(min(lw)), 3), round(float(max(lw)), 3)); fr = [f - (0, 0, low * .6) for f in fr[:20]] + [fr[20]] + [f - (0, 0, l) for f, l in zip(fr[21:], lw)]
to = lambda A: A[:, [0, 2, 1]] * (1, 1, -1); PP = np.stack([to(f) for f in fr]).astype('f4'); NN = np.stack([to(normals(f)) for f in fr]); lo, hi = PP.min((0, 1)), PP.max((0, 1)); qz = np.round((PP - lo) / (hi - lo) * 65535).astype('<u2'); qn = np.round(NN * 127).astype('i1')
meta = {'gallop': dict(start=0, frames=20, stride=5.2), 'stand': dict(start=20, frames=1, stride=0), 'walk': dict(start=21, frames=20, stride=1.75), 'verts': nv, 'tris': len(index) // 3, 'rows': 41, 'lo': lo.tolist(), 'hi': hi.tolist()}
with open(f'{R}/art/models/horse.bin', 'wb') as fh: fh.write(qz.tobytes()); fh.write(qn.tobytes()); fh.write(b'\0' * (-fh.tell() % 4)); meta['at_index'] = fh.tell(); fh.write(index.astype('<u4').tobytes()); meta['at_mat'] = fh.tell(); fh.write(vm.astype('<f4').tobytes())
json.dump(meta, open(f'{R}/art/models/horse.json', 'w')); print('HORSE', nv, len(index) // 3, os.path.getsize(f'{R}/art/models/horse.bin') // 1024, 'KB')
# contact sheet
S.render.engine = 'BLENDER_WORKBENCH'; S.render.resolution_x = 420; S.render.resolution_y = 300; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; cam.location = (6.2, -1.4, 1.5); cam.data.lens = 50; cam.rotation_euler = (Vector((0, -.05, 1.0)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); os.makedirs(f'{R}/blender/cache/shots', exist_ok=True)
for k in range(8): me.vertices.foreach_set('co', fr[21 + int(k * 2.5)].astype('f4').ravel()); me.update(); S.render.filepath = f'{R}/blender/cache/shots/gallop{k}.png'; bpy.ops.render.render(write_still=True)
