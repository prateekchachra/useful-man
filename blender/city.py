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
for s in (-1, 1):  # the great gateway is as rich at the side as it is in front
    b.box((s * 6.35 - .16, -8.1, 0), (s * 6.35 + .16, 2.1, 18), 'brick', .0, 3)
    for t, (z0, h_) in enumerate(((.8, 4.6), (6.4, 4.6), (12.0, 4.4))):
        for q in range(2):
            y = -5.6 + q * 5.0; A_ = [(-1.7, 0), (-1.7, h_ * .6)] + [(-1.7 * math.cos(k / 8 * math.pi / 2), h_ * (.6 + .4 * math.sin(k / 8 * math.pi / 2))) for k in range(1, 9)]; A_ += [(-u, v) for u, v in reversed(A_[:-1])]; x_ = s * 6.56; b.add([(x_, y + u, z0 + v) for u, v in A_] + [(x_ + s * .16, y + u * 1.16, z0 + v * 1.05 - .05) for u, v in A_], [(k, k + 1, len(A_) + k + 1, len(A_) + k) for k in range(len(A_) - 1)], 'brick'); b.add([(x_ - s * .02, y + u, z0 + v) for u, v in A_], [tuple(range(len(A_)))], 'tile' if t == 1 else 'jinbrick2')
        b.box((s * 6.62 - .05, -8.1, z0 + h_ + .42), (s * 6.62 + .05, 2.1, z0 + h_ + .74), 'tile')
    b.lathe([(.95, 0), (.95, .6), (.72, .9), (.66, 17.2), (.86, 17.7), (.95, 18.6), (.80, 19.2), (.62, 19.3), (.62, 20.6), (.80, 20.8), (.66, 21.5), (.30, 22.1), (.03, 22.6)], 'brick', 28, (s * 6.5, -7.9, 0)); [b.lathe([(.74, z), (.76, z + .06), (.76, z + .5), (.74, z + .56)], 'tile', 28, (s * 6.5, -7.9, 0)) for z in (3, 7, 11, 15)]
b.box((-6.5, 1.9, 0), (6.5, 2.2, 18), 'brick', 0, 3); b.box((-6.0, -8.13, 15.6), (6.0, -8.03, 17.2), 'tile'); b.box((-5.95, -8.12, .6), (-5.45, -8.03, 15.4), 'tile'); b.box((5.45, -8.12, .6), (5.95, -8.03, 15.4), 'tile'); b.box((-6.5, -8.3, 17.7), (6.5, 2.3, 18.4), 'brick', .0, 2)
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
def eleph(cap):  # an Indian elephant: high double forehead, humped back, short tusks
    cap((0, -.75, 2.02), (0, .15, 2.10), .80, .86, (.90, 1, 1)); cap((0, .15, 2.10), (0, 1.0, 1.98), .86, .72, (.90, 1, 1)); cap((0, 1.0, 1.98), (0, 1.36, 1.74), .70, .48, (.86, 1, 1)); cap((0, -.7, 1.66), (0, .7, 1.58), .62, .66, (.92, 1, 1))
    cap((0, -.95, 2.28), (0, -1.52, 2.46), .58, .50, (.84, 1, 1)); cap((0, -1.62, 2.52), (0, -1.78, 2.34), .47, .44, (.92, .88, 1.06)); cap((0, -1.88, 2.16), (0, -2.06, 1.86), .34, .27, (.95, 1, 1)); cap((0, -1.58, 1.98), (0, -1.96, 1.76), .24, .10, (.8, 1, .8))
    T = [(-2.02, 1.98, .27), (-2.20, 1.62, .225), (-2.29, 1.26, .185), (-2.31, .92, .150), (-2.27, .62, .118), (-2.21, .40, .094), (-2.25, .24, .078), (-2.38, .17, .066), (-2.48, .22, .056)]
    for (y0, z0, r0), (y1, z1, r1) in zip(T, T[1:]): cap((0, y0, z0), (0, y1, z1), r0, r1)
    for s in (-1, 1):
        cap((s * .15, -1.66, 2.86), (s * .15, -1.76, 2.70), .24, .25, (.95, .9, 1)); cap((s * .30, -1.74, 2.42), (s * .27, -1.90, 2.12), .17, .13); cap((s * .335, -1.88, 2.375), (s * .325, -1.90, 2.36), .075, .070)  # brow, cheek, the ridge over the eye
        cap((s * .47, -.80, 1.75), (s * .46, -.88, 1.10), .36, .245); cap((s * .46, -.88, 1.10), (s * .46, -.84, .78), .235, .245); cap((s * .46, -.84, .78), (s * .46, -.86, .22), .235, .205); cap((s * .46, -.87, .20), (s * .46, -.89, .07), .235, .27, (1, 1.02, .6))
        cap((s * .46, .95, 1.75), (s * .47, .74, 1.05), .44, .27); cap((s * .47, .74, 1.05), (s * .46, .84, .72), .25, .215); cap((s * .46, .84, .72), (s * .46, 1.0, .22), .21, .19); cap((s * .46, .98, .20), (s * .46, .95, .07), .22, .25, (1, 1.04, .6))
    cap((0, 1.68, 1.98), (0, 1.86, 1.30), .065, .032); cap((0, 1.86, 1.30), (0, 1.84, .82), .032, .022)
e = animal('elephant', eleph, .021, .22, 'hide')
from mathutils.bvhtree import BVHTree
ET = BVHTree.FromObject(e, bpy.context.evaluated_depsgraph_get()); EV = [v.co.copy() for v in e.data.vertices]
for v in e.data.vertices:  # folds: rings down the trunk, creases at knee and shoulder, a wet line for the mouth
    q = v.co; d = 0.
    if q.y < -1.95 and q.z < 1.95: d += .008 * (.5 + .5 * math.sin(q.z * 68 + q.y * 20 + 2 * nz.noise(q * 3))) * min(1, (1.95 - q.z) * 3)
    if q.z < 1.3 and abs(q.y) < 1.4: d += .009 * max(0, math.sin(q.z * 30 + 2.2 * nz.noise(q * 4))) * (1 - abs(q.z - .75) / .75 if q.z < 1.5 else 0)
    d += .013 * abs(nz.noise(Vector((q.x * 6, q.y * 6, q.z * 15)))) * (q.z > .9); v.co = q - v.normal * d
b = B('war')
def tubey(P, rad, m, n=9):
    P = [Vector(q) for q in P]; V = []
    for k, q in enumerate(P):
        t = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized(); u = t.cross(Vector((.13, .21, 1))).normalized(); w = t.cross(u); r = rad(k / (len(P) - 1)) if callable(rad) else rad; V += [q + (u * math.cos(a) + w * math.sin(a)) * r for a in [2 * math.pi * j / n for j in range(n)]]
    b.add(V, [(k * n + j, k * n + (j + 1) % n, (k + 1) * n + (j + 1) % n, (k + 1) * n + j) for k in range(len(P) - 1) for j in range(n)] + [tuple(range(n))[::-1], tuple(range((len(P) - 1) * n, len(P) * n))], m)
def sheet(f, nu, nv, m, th=.012):
    """A surface with a back to it: f(u, v) -> point."""
    G = [[Vector(f(u / nu, v / nv)) for v in range(nv + 1)] for u in range(nu + 1)]; V, W = [], []
    for u in range(nu + 1):
        for v in range(nv + 1): a = G[min(u + 1, nu)][v] - G[max(u - 1, 0)][v]; c = G[u][min(v + 1, nv)] - G[u][max(v - 1, 0)]; n = a.cross(c).normalized() * th / 2; V.append(G[u][v] + n); W.append(G[u][v] - n)
    N = len(V); q = nv + 1; F = [(u * q + v, u * q + v + 1, (u + 1) * q + v + 1, (u + 1) * q + v) for u in range(nu) for v in range(nv)]; E = [(v, v + 1) for v in range(nv)] + [(nu * q + v + 1, nu * q + v) for v in range(nv)] + [((u + 1) * q, u * q) for u in range(nu)] + [(u * q + nv, (u + 1) * q + nv) for u in range(nu)]
    b.add(V + W, F + [tuple(i + N for i in f[::-1]) for f in F] + [(i, j, j + N, i + N) for i, j in E], m)
def onto(o, d, lift=.012):
    h = ET.ray_cast(Vector(o), Vector(d).normalized()); return h[0] - Vector(d).normalized() * lift if h[0] else None
for s in (-1, 1):
    # ears: smaller than an African elephant's, the top edge folded over, the lower corner drawn to a point
    def ear(u, v, s=s):
        at = Vector((s * (.40 - .02 * v), -1.50 + .16 * v, 2.84 - .84 * v)); w = .86 * (math.sin(math.pi * (.16 + .74 * v ** .85)) ** .75) * (1 - .10 * v); fold = max(0, .22 - v) * 4.2; r = u * w
        return at + Vector((s * (.74 * r + .12 * math.sin(u * 2.6) - .12 * fold * u * u), r * (.80 - .25 * fold * u), -.22 * u * u * (1 - v) - .30 * u * v * v * (1.15 - u) - .20 * fold * u ** 2)) + Vector((s * .020 * math.sin(v * 13 + u * 4) * u, 0, .008 * math.sin(v * 31) * u ** 4))
    sheet(ear, 14, 20, 'hide', .024)
    tubey([(s * (.20 + .13 * math.sin(k / 14 * 1.5)), -2.02 - .60 * math.sin(k / 14 * 1.45), 1.90 - .36 * k / 14 + .34 * (k / 14) ** 2.4) for k in range(15)], lambda t: .064 * (1 - .62 * t ** 1.6), 'tusk', 14)
    end = [(s * (.20 + .13 * math.sin(k / 14 * 1.5)), -2.02 - .60 * math.sin(k / 14 * 1.45), 1.90 - .36 * k / 14 + .34 * (k / 14) ** 2.4) for k in range(9, 15)]; a_, z_ = Vector(end[-2]), Vector(end[-1]); tubey([Vector(q) for q in end] + [z_ + (z_ - a_).normalized() * .17], lambda t: .052 * (1 - .93 * max(0, t - .45) / .55) - .004 * t, 'iron', 12)
    for q in (9, 11): c_ = Vector(end[q - 9]); d_ = (Vector(end[q - 8]) - c_).normalized(); tubey([c_ - d_ * .012, c_ + d_ * .012], .060, 'gilt', 14)
    e_ = onto((s * 1, -1.905, 2.30), (-s, 0, 0), -.012); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=18, v_segments=12, radius=.030, matrix=Matrix.Translation(e_ or Vector((s * .33, -1.9, 2.3)))); bm.verts.index_update(); b.add([v.co.copy() for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], 'eye'); bm.free()
    for y0 in (-.88, .95):  # toenails
        for k in range(5): a = -math.pi / 2 + (k - 2) * .42; b.lathe([(.0, .060), (.034, .048), (.042, .0), (.036, -.03)], 'tusk', 8, (s * .46 + .255 * math.cos(a), y0 + .265 * math.sin(a), .055))
# armour laid on the real shape of the head: small steel plates in rows, laced, with a gilt boss
def plate(p, n, up, w, h, m='steel', th=.006):
    n = Vector(n).normalized(); x = Vector(up).cross(n).normalized(); y = n.cross(x); P = [(-.5, -.42), (-.5, .5), (.5, .5), (.5, -.42), (0, -.56)]; f = [p + x * (a * w) + y * (c * h) + n * th for a, c in P]; g = [p + x * (a * w) + y * (c * h) for a, c in P]; m_ = p + n * (th + .006)
    b.add(f + g + [m_], [(k, (k + 1) % 5, 10) for k in range(5)] + [(k, k + 5, (k + 1) % 5 + 5, (k + 1) % 5) for k in range(5)], m)
def scales(o, d, n, up, w, h, lift=.014, m='steel'):
    q = ET.ray_cast(Vector(o), Vector(d).normalized())
    if q[0]: plate(q[0] + q[1] * lift, q[1] + Vector(n), up, w, h, m)
for r in range(15):  # forehead to the root of the trunk
    z = 3.03 - r * .072; wd = .40 - .020 * max(0, r - 5)
    for k in range(-5, 6):
        x = k * .078 + (.039 if r % 2 else 0)
        if abs(x) < wd: scales((x, -3, z), (0, 1, 0), (0, -.25, .12), (0, 0, 1), .076, .092)
for r in range(18):  # rings down the front of the trunk
    z = 1.94 - r * .066; q0 = onto((0, -3.2, z), (0, 1, 0), 0)
    if not q0: continue
    cy = q0.y + .16 - .004 * r
    for k in range(-3, 4):
        a = k * .36; d = Vector((-math.sin(a), math.cos(a), 0)); scales(Vector((0, cy, z)) - d * .8, d, (0, 0, .15), (0, 0, 1), .070 - .0018 * r, .088)
o_ = onto((0, -3, 2.60), (0, 1, 0), .03); b.lathe([(.0, .05), (.05, .045), (.10, .02), (.125, .0), (.12, -.02)], 'gilt', 32, (0, 0, 0)); n_ = len(b.V); L = 5 * 32
for i in range(n_ - L, n_): v = b.V[i]; b.V[i] = (o_.x + v[0], o_.y - v[2], o_.z + v[1])
for s in (-1, 1):  # cheek guard hanging behind the eye
    for r in range(6):
        for k in range(4): scales((s * 2, -1.62 + k * .074 - .03 * r, 2.12 - r * .07), (-s, 0, 0), (0, 0, .1), (0, 0, 1), .072, .088)
# the great cloth: quilted red, bordered, over a coat of plates along the flank
def drape(u, v, y0, y1, low, lift):
    a = (u - .5) * 2; y = y0 + (y1 - y0) * v; zt = 1.55; q = None
    ang = a * 1.85; d = Vector((math.sin(ang), 0, math.cos(ang))); c = Vector((0, y, 1.95)); h = ET.ray_cast(c + d * 2.2, -d)
    if abs(ang) < 1.35 and h[0]: return h[0] + d * lift
    s = 1 if a > 0 else -1; h2 = ET.ray_cast(Vector((s * 2.4, y, 1.95 + math.cos(1.35) * .8)), Vector((-s, 0, 0))); x = (abs(h2[0].x) if h2[0] else .8) + lift; t = (abs(ang) - 1.35) / .5; z0 = 1.95 + math.cos(1.35) * .86; return Vector((s * (x + .05 * t + .022 * math.sin(y * 9 + s) * t), y + .012 * math.sin(y * 21) * t, z0 - (z0 - low) * t))
sheet(lambda u, v: drape(u, v, -.78, 1.20, 1.10, .045), 64, 40, 'drape', .02)
for s in (-1, 1):
    for r in range(9):
        for k in range(22):
            y = -.70 + k * .084 + (.042 if r % 2 else 0); z = 2.42 - r * .092; h = ET.ray_cast(Vector((s * 2.6, y, z)), Vector((-s, 0, 0)))
            if h[0] and y < .98 and abs(h[1].y) < .55: plate(h[0] + h[1] * .075, h[1] + Vector((0, 0, .15)), (0, 0, 1), .080, .112)
    edge = [drape(1 if s > 0 else 0, v / 40, -.78, 1.20, 1.10, .05) for v in range(41)]; tubey(edge, .026, 'gilt', 8)
    for v in range(1, 40, 2): q = edge[v]; tubey([q, q - Vector((0, 0, .05)), q - Vector((0, .0, .15))], lambda t: .010 + .012 * t, 'gilt', 6)
for y in (-.74, 1.16): tubey([drape(u / 60, (y + .78) / 1.98, -.78, 1.20, 1.10, .055) for u in range(61)], .022, 'gilt', 8)
# neck collar with bells
def neck(a, l=.03): d = Vector((math.sin(a), 0, math.cos(a))); c = Vector((0, -1.02, 2.2)); h = ET.ray_cast(c + d * 1.6, -d); q = (h[0] if h[0] else c + d * .6); return Vector((q.x, -1.02, q.z)) + d * l
tubey([neck(k / 40 * 2 * math.pi) for k in range(41)], .030, 'leather', 8)
for k in range(-4, 5): q = neck(math.pi + k * .24, .05); b.lathe([(.012, .06), (.030, .03), (.042, -.03), (.05, -.05)], 'gilt', 14, (q.x, q.y, q.z - .04))
# the fighting platform: a timber floor on a padded saddle, roped round the belly, open above a rail hung with shields
H0 = 3.06; X, Y0, Y1 = .74, -.52, .98
b.box((-.70, Y0 + .02, 2.80), (.70, Y1 - .02, H0 - .02), 'leather', .05, 5)
for k in range(9): y = Y0 - .06 + k * (Y1 - Y0 + .12) / 9; b.box((-X - .08, y + .006, H0 - .03), (X + .08, y + (Y1 - Y0 + .12) / 9 - .006, H0 + .025), 'wood', .006, 2)
for s in (-1, 1): b.box((s * (X - .10) - .05, Y0 - .10, H0 - .13), (s * (X - .10) + .05, Y1 + .10, H0 - .03), 'wood', .008, 3)
PO = [(-X, Y0), (X, Y0), (X, .23), (X, Y1), (-X, Y1), (-X, .23)]
for x, y in PO: b.box((x - .035, y - .035, H0), (x + .035, y + .035, H0 + .92), 'wood', .006, 3); b.lathe([(.0, .09), (.03, .07), (.045, .03), (.03, .0)], 'gilt', 12, (x, y, H0 + .92))
for (x0, y0), (x1, y1) in zip(PO, PO[1:] + PO[:1]):
    if y0 == y1 == Y1 or abs(y1 - y0) + abs(x1 - x0) < .1: pass
    for z, r in ((.88, .026), (.46, .018), (.10, .020)): tubey([(x0, y0, H0 + z), ((x0 + x1) / 2, (y0 + y1) / 2, H0 + z - .004), (x1, y1, H0 + z)], r, 'wood', 8)
    L_ = math.hypot(x1 - x0, y1 - y0); n = max(2, int(L_ / .15))
    for k in range(n): t0, t1 = k / n, (k + 1) / n; [tubey([(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, H0 + za), (x0 + (x1 - x0) * c, y0 + (y1 - y0) * c, H0 + zc)], .009, 'wood', 5) for a, c, za, zc in ((t0, t1, .10, .46), (t1, t0, .10, .46))]
    nx, ny = (y1 - y0) / L_, -(x1 - x0) / L_; m_ = Vector(((x0 + x1) / 2, (y0 + y1) / 2, H0 + .60))
    if m_.x * nx + (m_.y - .23) * ny < 0: nx, ny = -nx, -ny
    for off in ((-.32, .32) if L_ > 1.2 else (0,)):
        c_ = m_ + Vector((x1 - x0, y1 - y0, 0)) / L_ * off + Vector((nx, ny, 0)) * .05; k0 = len(b.V); b.lathe([(.0, .085), (.055, .078), (.07, .04), (.17, .028), (.27, .0), (.285, -.012)], 'red' if off <= 0 else 'leather', 30); b.lathe([(.0, .098), (.04, .09), (.062, .05)], 'gilt', 18); b.lathe([(.268, .008), (.292, .0), (.288, -.018)], 'iron', 30)
        for i in range(k0, len(b.V)): v = b.V[i]; b.V[i] = (c_.x + nx * v[2] - ny * v[0], c_.y + ny * v[2] + nx * v[0], c_.z + v[1])
for y in (-.36, .42):
    pts = []
    for k in range(49):
        a = 2 * math.pi * k / 48; d = Vector((math.sin(a), 0, math.cos(a))); h = ET.ray_cast(Vector((0, y, 1.95)) + d * 2.4, -d); q = (h[0] if h[0] else Vector((0, y, 1.95)) + d * .8) + d * .085; pts.append(Vector((q.x, q.y, min(q.z, H0 - .06))))
    tubey(pts, .024, 'rope', 7)
for s in (-1, 1):
    k0 = len(b.V); b.lathe([(.0, 0), (.055, .01), (.062, .06), (.070, .56), (.078, .60), (.066, .61), (.0, .57)], 'leather', 18); b.lathe([(.072, .50), (.076, .52), (.072, .54)], 'gilt', 18)
    for i in range(k0, len(b.V)): v = b.V[i]; b.V[i] = (s * .86 + v[0], -.34 + v[1] - (v[2] - .3) * .22, 2.98 + v[2])
    for k in range(7): a = k * .9; x_, y_ = s * .86 + .035 * math.cos(a), -.41 + .035 * math.sin(a); tubey([(x_, y_, 3.5), (x_ + .02 * math.cos(a), y_ - .06, 3.78)], .005, 'wood', 5); tubey([(x_ + .015 * math.cos(a), y_ - .045, 3.70), (x_ + .02 * math.cos(a), y_ - .06, 3.79)], .013, 'paper', 4)
# arrow cases
h = b.done(); bpy.ops.object.select_all(action='DESELECT'); h.select_set(True); e.select_set(True); bpy.context.view_layer.objects.active = e; bpy.ops.object.join()
# --- the walls of the western cities: sun-dried brick, leaning back, fluted like the forts of Khwarazm, with arrow slits and rounded merlons
def merlon(b, x, y, z, w=.86, h=1.25, d=.42, ry=0):
    N = 9; P = [(-w / 2, 0)] + [(-w / 2 * math.cos(t * math.pi / 2) ** .55 if t < 1 else 0, h * (.58 + .42 * math.sin(t * math.pi / 2))) for t in [k / N for k in range(N + 1)]]; P += [(-a, c) for a, c in reversed(P[:-1])]; n = len(P); f = lambda a, dy, c: (x + a * math.cos(ry) - dy * math.sin(ry), y + a * math.sin(ry) + dy * math.cos(ry), z + c + .02 * nz.noise(Vector((x + a, c, dy)) * 3))
    b.add([f(a, -d / 2, c) for a, c in P] + [f(a, d / 2, c) for a, c in P], [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(k, k + n, (k + 1) % n + n, (k + 1) % n) for k in range(n)], 'mudbrick'); q = [f(a, -d / 2 - .012, c) for a, c in ((-.05, .30), (.05, .30), (.05, .86), (-.05, .86))]; b.add(q, [(0, 1, 2, 3)], 'dark')
def slit(b, p, n, h=1.1, w=.13):  # an arrow slit with a pointed head and a brick surround
    p, n = Vector(p), Vector(n).normalized(); x = Vector((-n.y, n.x, 0)); q = lambda a, c, o: p + x * a + Vector((0, 0, c)) + n * o; O = [(-w, 0), (w, 0), (w, h * .8), (0, h * 1.02), (-w, h * .8)]; W = [(a * 2.1, c * 1.12 - .06) for a, c in O]; b.add([q(a, c, .03) for a, c in O], [(0, 1, 2, 3, 4)], 'dark'); b.add([q(a, c, .06) for a, c in O] + [q(a, c, .06) for a, c in W] + [q(a, c, -.10) for a, c in W] + [q(a, c, .02) for a, c in O], [(k, (k + 1) % 5, (k + 1) % 5 + 5, k + 5) for k in range(5)] + [(k + 5, (k + 1) % 5 + 5, (k + 1) % 5 + 10, k + 10) for k in range(5)] + [(k + 15, (k + 1) % 5 + 15, (k + 1) % 5, k) for k in range(5)], 'mudbrick')
def curtain(b, x0, x1, h, foot):
    N, Mv = int((x1 - x0) * 9), 44; V = []; fl = 1.5
    for j in range(Mv + 1):
        z = h * j / Mv
        for k in range(N + 1):
            x = x0 + (x1 - x0) * k / N; y = -foot * (1 - z / h) ** 1.25; up = min(1, max(0, (z - 2.3) / .3)) * min(1, max(0, (h - 1.25 - z) / .25)); c = abs(((x / fl) % 1) - .5) * 2; y -= up * .34 * math.sqrt(max(0, 1 - (c * 1.04) ** 2) if c < .96 else 0)  # half-columns of brick
            if h - 1.0 < z: y -= .20
            y += .05 * nz.noise(Vector((x * .7, z * .7, 1))) + .022 * nz.noise(Vector((x * 3, z * 3, 2))) - .10 * max(0, nz.noise(Vector((x * .35, z * .30, 9)))) ; V.append((x, y, z))
    b.add(V, [(j * (N + 1) + k, j * (N + 1) + k + 1, (j + 1) * (N + 1) + k + 1, (j + 1) * (N + 1) + k) for j in range(Mv) for k in range(N)], 'mudbrick')
b = B('wall'); curtain(b, -9, 9, 8.5, 1.5); b.box((-9, -.25, 8.44), (9, 3.2, 8.52), 'mudbrick', .02, 3)
for k in range(14): merlon(b, -8.36 + k * 1.286, -.02, 8.5)
for k in range(6): slit(b, (-7.5 + k * 3.0, -1.02 if k % 2 else -.86, 3.4 if k % 2 else 5.3), (0, -1, 0))
for k in range(12): b.box((-8.3 + k * 1.5, -.72, 7.28), (-8.18 + k * 1.5, .1, 7.40), 'wood', .01, 2)
b.done()
b = B('tower'); curtain(b, -9, -2.6, 8.5, 1.5); curtain(b, 2.6, 9, 8.5, 1.5); b.box((-9, -.25, 8.44), (9, 3.2, 8.52), 'mudbrick', .02, 3); HT = 12.2; NA, Mv = 132, 60; V = []  # a round bastion standing forward of the wall
for j in range(Mv + 1):
    z = HT * j / Mv; r = 3.35 - .85 * min(1, z / 10.6) ** .8
    for k in range(NA + 1):
        a = math.pi * 1.24 * k / NA - math.pi * .12; up = min(1, max(0, (z - 2.6) / .3)) * min(1, max(0, (9.4 - z) / .3)); c = abs(((a / math.pi * 11) % 1) - .5) * 2; q = r + up * .20 * math.sqrt(max(0, 1 - (c * 1.04) ** 2) if c < .96 else 0) + (.10 if 9.55 < z < 9.8 else 0) + (.30 if z > 10.55 else .16 if z > 10.3 else 0) + .04 * nz.noise(Vector((math.cos(a) * 3, math.sin(a) * 3, z * .8))) + .018 * nz.noise(Vector((math.cos(a) * 9, math.sin(a) * 9, z * 3)))
        V.append((q * math.cos(a), -q * math.sin(a) + .4, z))
b.add(V, [(j * (NA + 1) + k, (j + 1) * (NA + 1) + k, (j + 1) * (NA + 1) + k + 1, j * (NA + 1) + k + 1) for j in range(Mv) for k in range(NA)], 'mudbrick'); b.lathe([(0, HT - .9), (2.72, HT - .9), (2.76, HT)], 'mudbrick', 60, (0, .4, 0))
for k in range(9): a = math.pi * (k + .5) / 9; merlon(b, 2.62 * math.cos(a), .4 - 2.62 * math.sin(a), HT - .02, .80, 1.2, .38, math.pi / 2 - a)
for k, z in ((1, 6.6), (3, 4.2), (5, 6.6), (7, 4.2), (2.4, 9.9), (5.6, 9.9)): a = math.pi * k / 8; r = (3.35 - .85 * min(1, z / 10.6) ** .8) + (.17 if z < 9 else .03); slit(b, (r * math.cos(a), .4 - r * math.sin(a), z), (math.cos(a), -math.sin(a), 0), 1.0 if z < 9 else .55)
for k in range(13): a = math.pi * k / 12; b.box((2.72 * math.cos(a) - .06, .4 - 2.72 * math.sin(a) - .06, 9.98), (2.72 * math.cos(a) + .06, .4 - 2.72 * math.sin(a) + .06, 10.5), 'wood', .01, 2)  # beam ends under the parapet
for k in range(8): x = (-8.36 + k * .0) ; 
for x in [-8.36 + k * 1.286 for k in range(14)]:
    if abs(x) > 3.1: merlon(b, x, -.02, 8.5)
b.done()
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
