"""Camp, tents, siege engines, walls, horses, distant soldiers -> art/models/props.glb. One named object each; the game instances them.
Material names are looked up in src/world.js, where scanned textures are applied. UVs are in metres."""
import bpy, bmesh, math, random, sys, os, glob
from mathutils.bvhtree import BVHTree
from mathutils import Vector, Matrix, noise as nz
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); random.seed(4)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
S = bpy.context.scene; COL = {'felt': '#b9ab93', 'feltdark': '#6e5f4e', 'wood': '#6b4a30', 'rope': '#8d7a58', 'iron': '#2c2b2b', 'sack': '#9a8560', 'stone': '#8a7f6e', 'mud': '#a08a68', 'horse': '#4a2c1a', 'mane': '#140d09', 'red': '#7a2a1e', 'rug': '#7d3126', 'paper': '#cdbf9c', 'leather': '#3d2718', 'soup': '#7a5a30', 'soldier': '#3a342c', 'skinfar': '#8a5d44', 'silver': '#b9b4a8', 'lamp': '#ffb050', 'hoof': '#2b221b', 'eye': '#0a0605'}
def mat(n):
    m = bpy.data.materials.get(n)
    if not m: m = bpy.data.materials.new(n); m.use_nodes = True; h = COL[n]; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*[(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], 1)
    return m
class B:
    """Collects primitives into one object."""
    def __init__(s, name): s.name, s.V, s.F, s.M, s.mats = name, [], [], [], []
    def add(s, V, F, m):
        if m not in s.mats: s.mats.append(m)
        k = len(s.V); s.V += [tuple(v) for v in V]; s.F += [tuple(i + k for i in f) for f in F]; s.M += [s.mats.index(m)] * len(F)
    def lathe(s, prof, m, n=32, c=(0, 0, 0), wob=0., a0=0, a1=2 * math.pi, cap=False):
        full = abs(a1 - a0 - 2 * math.pi) < 1e-6; N = n if full else n + 1; V = []
        for r, z in prof:
            for k in range(N): a = a0 + (a1 - a0) * k / n; q = r + wob * nz.noise(Vector((math.cos(a) * 2.3, math.sin(a) * 2.3, z * 1.7))); V.append((c[0] + math.cos(a) * q, c[1] + math.sin(a) * q, c[2] + z))
        F = [(i * N + k, i * N + (k + 1) % N, (i + 1) * N + (k + 1) % N, (i + 1) * N + k) for i in range(len(prof) - 1) for k in range(n)]
        s.add(V, F, m)
    def beam(s, a, b, r, m, n=8, r2=None):
        a, b = Vector(a), Vector(b); t = (b - a).normalized(); u = t.cross(Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))).normalized(); w = t.cross(u); V = []
        for p, q in ((a, r), (b, r2 or r)): V += [p + u * math.cos(2 * math.pi * k / n) * q + w * math.sin(2 * math.pi * k / n) * q for k in range(n)]
        s.add(V, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m)
    def box(s, c, d, m, rot=0):
        x, y, z = [v / 2 for v in d]; q = Matrix.Rotation(rot, 3, 'Z'); s.add([Vector(c) + q @ Vector((i * x, j * y, k * z)) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m)
    def done(s, bevel=0, smooth=True, sub=0):
        me = bpy.data.meshes.new(s.name); me.from_pydata(s.V, [], s.F); [me.materials.append(mat(m)) for m in s.mats]; me.polygons.foreach_set('material_index', s.M); me.update(); o = bpy.data.objects.new(s.name, me); S.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        for t, k in (('BEVEL', dict(width=bevel, segments=2, limit_method='ANGLE')) if bevel else (0, 0), ('SUBSURF', dict(levels=sub)) if sub else (0, 0)):
            if t: md = o.modifiers.new('m', t); [setattr(md, a, v) for a, v in k.items()]; bpy.ops.object.modifier_apply(modifier=md.name)
        me = o.data; me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons))
        if smooth: bpy.ops.object.shade_smooth_by_angle(angle=.7)
        uv = me.uv_layers.new(name='UVMap').data
        for p in me.polygons:
            k = max(range(3), key=lambda i: abs(p.normal[i]))
            for l in p.loop_indices: v = me.vertices[me.loops[l].vertex_index].co; uv[l].uv = [(v.y, v.z), (v.x, v.z), (v.x, v.y)][k]
        o.select_set(False); return o
# --- ger, outside
g = B('ger'); wall = [(2.72, 0), (2.76, .3), (2.74, .8), (2.72, 1.3), (2.70, 1.52)]; roof = [(2.86, 1.46), (2.62, 1.66), (1.9, 2.08), (1.15, 2.42), (.62, 2.60)]
g.lathe(wall, 'felt', 64, wob=.07); g.lathe(roof, 'felt', 64, wob=.09); g.lathe([(.66, 2.58), (.70, 2.66), (.60, 2.72), (.52, 2.66)], 'wood', 32)
for z in (.45, 1.0, 1.4): g.lathe([(2.82, z), (2.845, z + .02), (2.82, z + .04)], 'rope', 64, wob=.07)
for k in range(14): a = 2 * math.pi * k / 14 + .2; g.beam((2.9 * math.cos(a), 2.9 * math.sin(a), 1.44), (.66 * math.cos(a + .3), .66 * math.sin(a + .3), 2.64), .012, 'rope', 5)
g.box((0, -2.74, .78), (.95, .12, 1.5), 'wood'); g.box((0, -2.80, .78), (.78, .05, 1.34), 'red'); g.done()
# --- ger, inside: lattice wall, roof poles, crown ring, posts
i = B('gerin'); RAD = 3.4; HW = 1.55
i.lathe([(RAD + .06, -.05), (RAD + .06, HW), (RAD * .7, 2.36), (.75, 3.02)], 'felt', 72, wob=.05)
for k in range(56):
    for sgn in (-1, 1): a = 2 * math.pi * k / 56; b = a + sgn * .36; pts = [(RAD * math.cos(a + (b - a) * t), RAD * math.sin(a + (b - a) * t), HW * t) for t in (0, .33, .66, 1)]; [i.beam(pts[j], pts[j + 1], .013, 'wood', 5) for j in range(3)]
for k in range(56): a = 2 * math.pi * k / 56; i.beam((RAD * math.cos(a), RAD * math.sin(a), HW), (.72 * math.cos(a), .72 * math.sin(a), 2.98), .02, 'red', 6)
i.lathe([(.66, 2.94), (.80, 2.94), (.80, 3.06), (.66, 3.06), (.66, 2.94)], 'red', 40)
for a in (0, math.pi / 3, 2 * math.pi / 3): i.beam((.7 * math.cos(a), .7 * math.sin(a), 3.0), (-.7 * math.cos(a), -.7 * math.sin(a), 3.0), .025, 'red', 6)
for x in (-.62, .62): i.beam((x, .3, 0), (x, .3, 2.98), .05, 'red', 12)
i.done()
# --- ox cart
c = B('cart')
for s in (-1, 1):
    x = s * .78; c.lathe([(.62, -.04), (.70, -.04), (.70, .04), (.62, .04), (.62, -.04)], 'wood', 36, (0, 0, 0)); n = len(c.V) - 36 * 5
    for k in range(n, len(c.V)): v = c.V[k]; c.V[k] = (x + v[2], v[0], .70 + v[1])
    c.beam((x - .10, 0, .70), (x + .10, 0, .70), .10, 'wood', 14)
    for k in range(12): a = 2 * math.pi * k / 12; c.beam((x, .08 * math.cos(a), .70 + .08 * math.sin(a)), (x, .64 * math.cos(a), .70 + .64 * math.sin(a)), .02, 'wood', 6)
    c.beam((s * .52, -1.9, .72), (s * .56, 1.1, .86), .045, 'wood', 8)
    for k in range(6): c.beam((s * .60, -.95 + k * .38, .84), (s * .66, -.95 + k * .38, 1.34), .018, 'wood', 6)
    c.beam((s * .66, -1.0, 1.34), (s * .66, 1.0, 1.34), .024, 'wood', 6)
c.beam((-.86, 0, .70), (.86, 0, .70), .05, 'wood', 10)
for k in range(9): c.box((0, -.98 + k * .245, .87 + random.uniform(-.006, .006)), (1.22, .225, .035), 'wood')
c.done(bevel=.004)
def blob(name, m, size, sub=3, wob=.12, flat=.3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; o.name = name
    for v in o.data.vertices: p = v.co.copy(); q = 1 + wob * nz.noise(p * 1.6) + wob * .4 * nz.noise(p * 5); v.co = Vector((math.copysign(abs(p.x) ** .7, p.x) * size[0] * q, math.copysign(abs(p.y) ** .7, p.y) * size[1] * q, max(-flat, math.copysign(abs(p.z) ** .75, p.z)) * size[2] * q + size[2] * flat))
    o.data.materials.append(mat(m)); bpy.ops.object.shade_smooth(); uv = o.data.uv_layers.active.data
    for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; uv[l.index].uv = (v.x + v.y * .6, v.z + v.y * .5)
    o.select_set(False); return o
blob('sack', 'sack', (.30, .42, .22)); blob('stonea', 'stone', (.22, .19, .20), 3, .5, .6)
# --- pot, bowl, table, chest, rug, book, cushion, lamp, rack, fence rail, spear, banner
p = B('pot'); p.lathe([(.02, .16), (.22, .18), (.36, .32), (.40, .50), (.37, .66), (.42, .70), (.44, .72), (.40, .73), (.35, .66), (.36, .50)], 'iron', 40); p.lathe([(.36, .60), (.18, .605), (.01, .61)], 'soup', 40); [p.beam((.34 * math.cos(a), .34 * math.sin(a), .36), (.40 * math.cos(a), .40 * math.sin(a), 0), .022, 'iron', 6) for a in (.4, 2.5, 4.6)]; p.done()
p = B('bowl'); p.lathe([(.01, .012), (.04, .0), (.045, .012), (.085, .05), (.095, .075), (.088, .075), (.075, .05), (.01, .022)], 'wood', 28); p.lathe([(.082, .06), (.01, .062)], 'soup', 28); p.done()
p = B('table'); p.box((0, 0, .34), (1.25, .56, .045), 'wood'); p.box((0, 0, .29), (1.12, .46, .06), 'red'); [p.box((x, y, .15), (.07, .07, .30), 'wood') for x in (-.54, .54) for y in (-.2, .2)]; p.done(bevel=.008)
p = B('chest'); p.box((0, 0, .27), (.95, .48, .50), 'red'); p.box((0, 0, .54), (1.0, .53, .05), 'wood'); [p.box((x, -.245, .27), (.05, .01, .5), 'iron') for x in (-.34, .34)]; p.box((0, -.25, .42), (.12, .02, .13), 'silver'); p.done(bevel=.008)
p = B('rug'); N = 40; V = [(-1.3 + 2.6 * a / N, -.85 + 1.7 * b / N, .012 + .012 * nz.noise(Vector((a * .16, b * .16, 3)))) for b in range(N + 1) for a in range(N + 1)]; p.add(V, [(b * (N + 1) + a, b * (N + 1) + a + 1, (b + 1) * (N + 1) + a + 1, (b + 1) * (N + 1) + a) for a in range(N) for b in range(N)], 'rug'); p.done()
p = B('book')
for s in (-1, 1): V = [(s * x * .19, y * .13, .012 + .022 * math.sin(math.pi * min(1, x * 1.05)) ** .6 * (1 - x * .5)) for x in [k / 10 for k in range(11)] for y in (-1, 1)]; p.add(V, [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(10)], 'paper')
p.box((0, 0, .006), (.41, .28, .01), 'leather'); p.done()
blob('cushion', 'red', (.34, .34, .12), 3, .05, .5)
p = B('lamp'); p.lathe([(.01, 0), (.07, 0), (.03, .02), (.02, .09), (.055, .12), (.06, .14), (.01, .125)], 'silver', 24); p.lathe([(.001, .14), (.012, .155), (.008, .18), (.001, .205)], 'lamp', 12); p.done()
p = B('rail'); [p.beam((x, 0, 0), (x + .02, 0, 1.25), .05, 'wood', 8) for x in (-2.4, 0, 2.4)]; p.beam((-2.7, 0, 1.12), (2.7, .02, 1.16), .035, 'wood', 8); p.beam((-2.7, .03, .62), (2.7, 0, .60), .03, 'rope', 8); p.done()
p = B('spear'); p.beam((0, 0, 0), (0, 0, 2.5), .016, 'wood', 7); p.beam((0, 0, 2.48), (0, 0, 2.58), .022, 'iron', 7); p.beam((0, 0, 2.56), (0, 0, 2.80), .026, 'iron', 4, .002); p.done()
p = B('tug'); p.beam((0, 0, 0), (0, 0, 3.4), .028, 'wood', 8); p.lathe([(.16, 3.28), (.18, 3.32), (.16, 3.36)], 'silver', 24)
for k in range(260): a = random.uniform(0, 6.28); r = random.uniform(.12, .17); x, y = r * math.cos(a), r * math.sin(a); l = random.uniform(.5, .8); p.add([(x, y, 3.3), (x + .012, y, 3.3), (x * 1.25 + random.uniform(-.05, .05), y * 1.25 + random.uniform(-.05, .05), 3.3 - l)], [(0, 1, 2)], 'mane')
p.done()
# --- trebuchet: frame, beam, sling, crew ropes
f = B('trebframe')
for s in (-1, 1):
    x = s * .9; f.beam((x, -2.2, .15), (x, 2.2, .15), .11, 'wood'); f.beam((x, -1.7, .2), (x, 0, 3.9), .10, 'wood'); f.beam((x, 1.7, .2), (x, 0, 3.9), .10, 'wood'); f.beam((x, -.85, 2.0), (x, .85, 2.0), .07, 'wood')
for y in (-2.0, 0, 2.0): f.beam((-1.1, y, .15), (1.1, y, .15), .09, 'wood')
f.beam((-1.1, 0, 3.9), (1.1, 0, 3.9), .10, 'wood', 12); f.done()
a = B('trebarm'); a.beam((0, -1.6, 0), (0, 4.6, 0), .11, 'wood', 10, .05); a.beam((0, -1.6, 0), (0, -1.75, -.1), .16, 'wood'); [a.beam((x * .25, -1.65, 0), (x * .7, -1.9, -2.9), .014, 'rope', 5) for x in (-2, -1, 0, 1, 2)]; a.beam((0, 4.55, 0), (0, 4.9, -1.6), .014, 'rope', 5); a.done()
# --- city wall segment with a tower, crumbled at the top, in rammed earth
def wall(name, m, h, tower):
    N, Mv = 72, 30; V, F = [], []
    for j in range(Mv + 1):
        for k in range(N + 1):
            x = -9 + 18 * k / N; z = h * j / Mv; mer = .9 if (int((x + 9) / 1.0) % 2 == 0) else 0; z2 = z + (mer if j == Mv else 0); y = -.12 * (h - z) + .16 * nz.noise(Vector((x * .8, z * .8, 1))) + .06 * nz.noise(Vector((x * 4, z * 4, 2)))
            if tower: d = max(0, 1 - ((x) / 2.2) ** 6); y -= 1.7 * d; z2 += 1.6 * d * j / Mv
            V.append((x, y, z2 + (.25 * nz.noise(Vector((x * 1.3, 7, 1))) if j == Mv else 0)))
    F = [(j * (N + 1) + k, j * (N + 1) + k + 1, (j + 1) * (N + 1) + k + 1, (j + 1) * (N + 1) + k) for j in range(Mv) for k in range(N)]; w = B(name); w.add(V, F, m); T = len(V) - (N + 1); w.add(V[T:] + [(v[0], v[1] + 3, v[2]) for v in V[T:]], [(k, k + 1, N + 2 + k, N + 1 + k) for k in range(N)], m); w.done()
wall('wall', 'mud', 8.5, False); wall('tower', 'mud', 8.5, True)
# --- horse: skeleton of tapered limbs fused by a voxel remesh
def horse():
    bpy.ops.object.select_all(action='DESELECT'); bm = bmesh.new()
    def cap(a, b, r0, r1, flat=1.):
        a, b = Vector(a), Vector(b)
        for k in range(13): t = k / 12; m = Matrix.Translation(a.lerp(b, t)) @ Matrix.Diagonal((flat, 1, 1, 1)); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r0 + (r1 - r0) * t, matrix=m)
    cap((0, -.48, 1.02), (0, .48, 1.06), .27, .26, .82); cap((0, -.45, .98), (0, .1, .94), .27, .27, .8); cap((0, .45, 1.08), (0, .62, 1.0), .26, .20, .85); cap((0, -.56, 1.12), (0, -.98, 1.52), .20, .115, .62); cap((0, -.96, 1.54), (0, -1.10, 1.52), .115, .10, .72); cap((0, -1.08, 1.50), (0, -1.38, 1.22), .10, .062, .8); cap((0, -1.34, 1.25), (0, -1.40, 1.19), .066, .056, .95)
    for s in (-1, 1):
        cap((s * .06, -.96, 1.63), (s * .075, -.95, 1.75), .034, .008); cap((s * .15, -.48, .95), (s * .14, -.50, .55), .125, .058); cap((s * .14, -.50, .55), (s * .14, -.49, .14), .048, .034); cap((s * .14, -.49, .12), (s * .14, -.54, .03), .040, .054)
        cap((s * .15, .55, 1.0), (s * .15, .46, .66), .17, .085); cap((s * .15, .46, .66), (s * .14, .66, .50), .075, .050); cap((s * .14, .66, .50), (s * .14, .60, .13), .044, .034); cap((s * .14, .60, .12), (s * .14, .55, .03), .040, .054)
    def ball(p, r_, q=(1, 1, 1)): bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r_, matrix=Matrix.Translation(p) @ Matrix.Diagonal((*q, 1)))
    # what makes it a horse and not a balloon: belly, withers, muscle over the joints, the bones of the face
    ball((0, .10, .92), .29, (.92, 1.5, .92)); cap((0, -.40, 1.24), (0, -.10, 1.27), .085, .06, .8); ball((0, -.62, .98), .17, (1.05, .7, 1)); cap((0, -.52, 1.32), (0, -.98, 1.62), .10, .05, .45); cap((0, .30, 1.26), (0, .62, 1.22), .10, .08, 1.3)
    ball((0, -1.09, 1.40), .098, (.66, 1.0, 1.05)); cap((0, -1.06, 1.36), (0, -1.30, 1.17), .065, .036, .7); cap((0, -1.12, 1.575), (0, -1.36, 1.29), .040, .040, .85); ball((0, -1.385, 1.165), .040, (1, .8, .7))
    for s in (-1, 1):
        ball((s * .13, -.44, 1.08), .17, (.6, .8, 1.25)); ball((s * .155, -.45, .80), .10, (.8, 1, 1.3)); ball((s * .13, .44, 1.04), .22, (.62, 1.0, 1.05)); ball((s * .155, .44, .80), .13, (.72, 1, 1.2)); ball((s * .14, -.50, .56), .062); ball((s * .14, -.485, .135), .046); ball((s * .14, .645, .52), .060, (.8, 1, 1.2)); ball((s * .14, .60, .135), .046)
        cap((s * .062, -1.10, 1.555), (s * .066, -1.21, 1.50), .024, .018); cap((s * .066, -1.19, 1.47), (s * .040, -1.33, 1.33), .013, .010); ball((s * .038, -1.375, 1.235), .026, (.7, 1, .9))
    me = bpy.data.meshes.new('horse'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('horse', me); S.collection.objects.link(o); bpy.context.view_layer.objects.active = o; o.select_set(True)
    for t, k in (('REMESH', dict(mode='VOXEL', voxel_size=.0095)), ('SMOOTH', dict(factor=.6, iterations=11)), ('DECIMATE', dict(ratio=.30))): md = o.modifiers.new('m', t); [setattr(md, a, v) for a, v in k.items()]; bpy.ops.object.modifier_apply(modifier=md.name)
    for v in o.data.vertices:  # nostrils, mouth line, eye sockets
        p = v.co; a = abs(p.x)
        d = .016 * math.exp(-(((a - .036) / .009) ** 2 + ((p.y + 1.405) / .016) ** 2 + ((p.z - 1.228) / .012) ** 2)); d += .008 * math.exp(-((p.z - 1.178 - (p.y + 1.40) * .35) / .005) ** 2) * (p.y < -1.31) * (a > .012)
        d += .012 * math.exp(-(((p.y + 1.165) / .024) ** 2 + ((p.z - 1.512) / .018) ** 2)) * (a > .04); d += .010 * math.exp(-((a - .014) / .010) ** 2) * (p.y < -.6) * (p.z > 1.55) * (p.y > -.97)
        n = v.normal; v.co = p - n * d
    o.data.materials.append(mat('horse')); o.data.materials.append(mat('mane')); bpy.ops.object.shade_smooth(); h = B('horsehair')
    for k in range(4200): t = random.random(); p0 = Vector((0, -.50, 1.34)).lerp(Vector((0, -.98, 1.68)), t) + Vector((random.uniform(-.02, .02), 0, random.uniform(-.02, .02))); l = random.uniform(.16, .30); s = 1 if random.random() < .8 else -1; h.add([p0, p0 + Vector((0, .005, 0)), p0 + Vector((s * .10, .03 + random.uniform(-.03, .03), -l * .5)), p0 + Vector((s * .11, .05 + random.uniform(-.04, .04), -l))], [(0, 1, 2), (1, 3, 2)], 'mane')
    for k in range(2200): p0 = Vector((random.uniform(-.03, .03), .78, 1.12)); l = random.uniform(.5, .85); q = Vector((random.uniform(-.07, .07), .10 + random.uniform(0, .10), 0)); h.add([p0, p0 + Vector((.005, 0, 0)), p0 + q + Vector((0, 0, -l * .4)), p0 + q * 1.1 + Vector((0, 0, -l))], [(0, 1, 2), (1, 3, 2)], 'mane')
    for k in range(420): p0 = Vector((random.uniform(-.03, .03), -.99 + random.uniform(-.02, .02), 1.645)); l = random.uniform(.10, .20); q_ = Vector((random.uniform(-.035, .035), -.09, -.02)); h.add([p0, p0 + Vector((.005, 0, 0)), p0 + q_, p0 + q_ * 1.35 + Vector((0, -l * .25, -l * .8))], [(0, 1, 2), (1, 3, 2)], 'mane')  # forelock
    for s in (-1, 1):
        for y_, z_ in ((-.545, 0), (.545, 0)): h.beam((s * .14, y_ - .012, .004), (s * .14, y_ + .006, .075), .064, 'hoof', 14, .047)
    T_ = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())
    def strap(ctr, axis, rad_=.013):  # a halter strap, laid where it really touches the head
        ctr, axis = Vector(ctr), Vector(axis).normalized(); u = axis.cross(Vector((1, 0, 0))).normalized(); w = Vector((1, 0, 0)); pts = []
        for k in range(29):
            a_ = 2 * math.pi * k / 28; d_ = u * math.cos(a_) + w * math.sin(a_); hit = T_.ray_cast(ctr + d_ * .3, -d_); pts.append((hit[0] if hit[0] else ctr + d_ * .06) + d_ * .003)
        V_ = [p_ + axis * e_ + (p_ - ctr).normalized() * l_ for p_ in pts for e_, l_ in ((-rad_, 0), (-rad_ * .8, .005), (rad_ * .8, .005), (rad_, 0))]; h.add(V_, [(4 * k + j, 4 * k + j + 1, 4 * k + j + 5, 4 * k + j + 4) for k in range(28) for j in range(3)], 'leather')
    strap((0, -1.245, 1.36), (0, -.72, -.69)); strap((0, -1.02, 1.50), (0, -.86, -.35), .012)
    for s in (-1, 1):
        run = []
        for k in range(12): t = k / 11; c_ = Vector((0, -1.245, 1.36)).lerp(Vector((0, -1.02, 1.52)), t); hit = T_.ray_cast(c_ + Vector((s * .3, 0, 0)), Vector((-s, 0, 0))); run.append((hit[0] or c_ + Vector((s * .06, 0, 0))) + Vector((s * .004, 0, 0)))
        [h.beam(run[k], run[k + 1], .0085, 'leather', 6) for k in range(11)]
        e_ = T_.ray_cast(Vector((s * .3, -1.165, 1.512)), Vector((-s, 0, 0))); c_ = (e_[0] if e_[0] else Vector((s * .06, -1.165, 1.512))) - Vector((s * .010, 0, 0)); bm2 = bmesh.new(); bmesh.ops.create_uvsphere(bm2, u_segments=16, v_segments=10, radius=.019); [setattr(v, 'co', v.co + c_) for v in bm2.verts]; bm2.verts.index_update(); h.add([v.co.copy() for v in bm2.verts], [tuple(v.index for v in f.verts) for f in bm2.faces], 'eye'); bm2.free()
    q = h.done(); o.select_set(True); q.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join(); uv = o.data.uv_layers.active or o.data.uv_layers.new(name='UVMap')
    for l in o.data.loops: v = o.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (v.y, v.z)
    o.select_set(False)
horse()
# --- far soldiers, boiled down from the finished people
for name, src in (('soldier', 'jebe'), ('soldierb', 'bulgai')):
    f = f'{R}/art/models/{src}.glb'
    if not os.path.exists(f): print('no', f); continue
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in before]; bpy.ops.object.select_all(action='DESELECT'); keep = []
    for o in new:
        if o.type != 'MESH' or not o.data.materials: continue
        n = o.data.materials[0].name.split('.')[0]
        if n in ('cloth', 'trim', 'belt', 'felt', 'furbase', 'skinGame', 'brim'):
            if o.data.shape_keys: o.shape_key_clear()
            mw = o.matrix_world.copy(); o.parent = None;
            if n == 'cloth':  # close it into one solid skin, so no lining shows through
                bpy.context.view_layer.objects.active = o; o.modifiers.clear()
                for t_, k_ in (('REMESH', dict(mode='VOXEL', voxel_size=.013, use_smooth_shade=True)), ('SMOOTH', dict(factor=.5, iterations=3))): md = o.modifiers.new('r', t_); [setattr(md, a_, v_) for a_, v_ in k_.items()]; bpy.ops.object.modifier_apply(modifier='r')
            boots = n == 'skinGame'; o.matrix_world = mw; o.modifiers.clear(); o.data.materials.clear(); o.data.materials.append(mat({'skinGame': 'skinfar', 'cloth': 'soldier', 'trim': 'leather', 'belt': 'leather', 'felt': 'feltdark'}.get(n, 'mane'))); md = o.modifiers.new('d', 'DECIMATE'); T = sum(len(p.vertices) - 2 for p in o.data.polygons); md.ratio = min(1, {'cloth': 9000, 'skinGame': 900}.get(n, 220) / T); bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d'); keep.append(o)
            if boots:
                o.data.materials.append(mat('leather')); mm = o.matrix_world
                for p_ in o.data.polygons:
                    if (mm @ p_.center).z < .22: p_.material_index = 1
    for o in keep: o.select_set(True)
    bpy.context.view_layer.objects.active = keep[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = name; bpy.ops.object.transform_apply(); print(name, len(o.data.polygons))
    for x in new:
        try:
            if x != o and x.name in bpy.data.objects: bpy.data.objects.remove(x)
        except ReferenceError: pass
for o in S.objects: print(o.name, len(o.data.polygons) if o.type == 'MESH' else o.type)
bpy.ops.export_scene.gltf(filepath=R + '/art/models/props.glb', export_format='GLB', export_animations=False, export_yup=True); print('PROPS', os.path.getsize(R + '/art/models/props.glb') // 1024, 'KB')
