"""What the ten battles between need: pines, halls, a stone city, boats, boards -> art/models/more.glb. Same brushes as city.py."""
import os, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src = open(R + '/blender/city.py').read(); exec(compile(src[:src.index('# --- the Kalyan minaret')], 'city.py', 'exec'), globals()); random.seed(11)
def beam(b, a, c, r, m, n=8, r2=None):
    a, c = Vector(a), Vector(c); t = (c - a).normalized(); u = t.cross(Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((1, 0, 0))).normalized(); w = t.cross(u); V = []
    for p, q in ((a, r), (c, r2 or r)): V += [p + u * math.cos(2 * math.pi * k / n) * q + w * math.sin(2 * math.pi * k / n) * q for k in range(n)]
    b.add(V, [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m)
def grid(b, f, nu, nv, m): b.add([f(i / nu, j / nv) for j in range(nv + 1) for i in range(nu + 1)], [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)], m)
# --- a mountain pine: whorls of drooping boughs, every bough a spray of needles
for name, H, seed in (('pine', 11., 3), ('pineb', 8.4, 8)):
    random.seed(seed); b = B(name); P = [(0.10 * math.sin(k * .9), .08 * math.cos(k * .7), H * k / 10) for k in range(11)]; [beam(b, P[k], P[k + 1], .20 * (1 - k / 11) + .02, 'bark', 9, .20 * (1 - (k + 1) / 11) + .02) for k in range(10)]; z = H * .16
    while z < H * .97:
        L = (H * .30) * (1 - z / H) ** .75 + .25; n = 6 if z < H * .7 else 5
        for k in range(n):
            if random.random() < .12: continue
            a = 2 * math.pi * (k + random.random() * .7) / n + z; l = L * random.uniform(.7, 1.1); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); tip = lambda t: Vector((0, 0, z)) + d * l * t + Vector((0, 0, .10 * l * t - .42 * l * t * t)); beam(b, tip(0), tip(.95), .035, 'bark', 5, .008); q = int(20 + l * 24)
            for j in range(q):  # short flat tufts, thicker towards the end of the bough
                t = random.uniform(.12, 1.02) ** .8; c = tip(t); w = (.34 * l * (1 - t) + .16) * random.uniform(-1, 1); o = c + s * w + Vector((0, 0, random.uniform(-.05, .06) - abs(w) * .22)); r = random.uniform(.11, .20); f = (d * random.uniform(.5, 1) + s * math.copysign(random.uniform(.3, .9), w) + Vector((0, 0, random.uniform(-.35, .15)))).normalized() * r * 1.5; g = f.cross(Vector((random.uniform(-.4, .4), random.uniform(-.4, .4), 1))).normalized() * r * .42
                b.add([o - g * .4, o + f * .5 - g, o + f, o + f * .5 + g], [(0, 1, 2, 3)], 'pine')
        z += random.uniform(.34, .52) * (H / 10)
    b.done()
random.seed(11)
# --- the wooden collar, locked and broken open
b = B('cangue'); N = 28
for s in (-1, 1):
    I = [(.105 * math.cos(math.pi * k / N) * 1., s * .105 * math.sin(math.pi * k / N)) for k in range(N + 1)]; O = [(.46, 0), (.46, s * .34), (-.46, s * .34), (-.46, 0)]; gap = s * .012; poly = [(x, y + gap) for x, y in I] + [(x, y + gap) for x, y in reversed(O)]; n = len(poly); b.add([(x, y, z) for z in (0, .055) for x, y in poly], [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], 'wood')
    for z in (0, .055): m_ = N + 1; V = [(x, y + gap, z) for x, y in I] + [(-.46 + .92 * (1 - k / N), s * .34 + gap, z) for k in range(N + 1)]; b.add(V, [(k, k + 1, m_ + k + 1, m_ + k) for k in range(N)] + [(0, m_, m_)][:0], 'wood')
for x in (-.34, .34): b.box((x - .035, -.14, .053), (x + .035, .14, .064), 'iron'); b.box((x - .02, -.03, .06), (x + .02, .03, .10), 'iron')
b.done()
# --- raw fleeces in a heap, to fit the bed of a cart
b = B('woolheap')
def fleece(u, v):
    a = 2 * math.pi * u; e = math.pi / 2 * v; p = Vector((math.cos(a) * math.cos(e), math.sin(a) * math.cos(e), math.sin(e))); q = 1 + .22 * nz.noise(p * 2.2 + Vector((3, 1, 0))) + .11 * nz.noise(p * 6) + .05 * nz.noise(p * 15); return (p.x * .82 * q, p.y * 1.18 * q, max(-.02, p.z * .95 * q))
grid(b, fleece, 96, 44, 'wool'); b.done()
# --- an open campaign pavilion: poles, a sagging roof, back and side curtains tied up
b = B('pavtent'); W, D, H = 3.4, 2.6, 2.35
for x in (-W, 0, W): beam(b, (x, -D, 0), (x, -D, H), .045, 'red'); beam(b, (x, D, 0), (x, D, H - .3), .045, 'red')
beam(b, (-W, 0, 0), (-W, 0, H + .95), .05, 'red'); beam(b, (W, 0, 0), (W, 0, H + .95), .05, 'red')
def top(u, v): x, y = -W - .35 + (2 * W + .7) * u, -D - .45 + (2 * D + .9) * v; k = abs(y) / (D + .45); return (x, y, H + .95 - (1.0 if y < 0 else 1.25) * k ** .85 - .13 * math.sin(math.pi * k) - .07 * math.sin(3 * math.pi * abs(x) / W) ** 2 * k)
grid(b, top, 56, 40, 'drape')
def val(u, v): x = -W - .35 + (2 * W + .7) * u; return (x, -D - .45 - .03 * math.sin(u * 60), H - .05 - .30 * v * (1 - .45 * abs(math.sin(u * math.pi * 14))))
grid(b, val, 168, 4, 'gold')
def back(u, v): x = -W + 2 * W * u; return (x, D + .10 * math.sin(u * 44) * (1 - v * .4), (H - .3) * v)
grid(b, back, 132, 8, 'drape')
for s in (-1, 1):
    def side(u, v, s=s): y = -D * .15 + (D * 1.15) * u; return (s * (W + .07 * math.sin(u * 40)), y, (H + .3 - .25 * u) * v)
    grid(b, side, 60, 8, 'drape')
b.done()
# --- a hall of the northern dynasties, seen from inside: red columns, painted beams, paper windows
b = B('hallroom'); X, Y, H = 5.2, 5.0, 4.0; b.box((-X, -Y - 3, -.10), (X, Y, 0), 'jinbrick', 0, 5)
for x in (-X + .35, -1.9, 1.9, X - .35):
    for y in (Y - .35, .2, -Y + .2): b.lathe([(.34, 0), (.36, .08), (.26, .20), (.205, .26), (.20, H - .35), (.23, H - .33)], 'red', 28, (x, y, 0)); [b.box((x - .55 + .16 * k, y - .10, H - .40 + .13 * k), (x + .55 - .16 * k, y + .10, H - .27 + .13 * k), 'gold' if k % 2 else 'green') for k in range(0, 3)]
for y in (Y - .35, .2, -Y + .2): b.box((-X, y - .13, H - .02), (X, y + .13, H + .32), 'green'); b.box((-X, y - .14, H + .10), (X, y + .14, H + .17), 'gold')
for k in range(27): x = -X + 2 * X * k / 26; b.box((x - .05, -Y - .8, H + .34), (x + .05, Y, H + .46), 'wood')
b.box((-X, -Y - .8, H + .46), (X, Y, H + .52), 'dark')
def lattice(b, x0, x1, at, axis, z0=.9, z1=3.0):
    pt = lambda u, z, d: (u, at + d, z) if axis == 'x' else (at + d, u, z); bx = lambda u0, u1, a, c, d, m: b.box([min(p, q) for p, q in zip(pt(u0, a, -d), pt(u1, c, d))], [max(p, q) for p, q in zip(pt(u0, a, -d), pt(u1, c, d))], m)
    bx(x0, x1, 0, z0, .05, 'red'); bx(x0, x1, z1, H, .05, 'plaster'); b.add([pt(x0, z0, .03), pt(x1, z0, .03), pt(x1, z1, .03), pt(x0, z1, .03)], [(0, 1, 2, 3)], 'window'); n = round((x1 - x0) / .17)
    for k in range(n + 1): u = x0 + (x1 - x0) * k / n; w = .045 if k % 6 == 0 else .013; bx(u - w, u + w, z0, z1, .035 if k % 6 == 0 else .018, 'red')
    for k in range(int((z1 - z0) / .17) + 1): bx(x0, x1, z0 + k * .17 - .013, z0 + k * .17 + .013, .017, 'red')
    for k in range(max(1, n // 6)): u = x0 + (x1 - x0) * (k + .5) / max(1, n // 6); bx(u - .30, u + .30, .22, .68, .065, 'gold'); bx(u - .26, u + .26, .26, .64, .072, 'red')
for x0, x1 in ((-X + .35, -1.9), (-1.9, 1.9), (1.9, X - .35)): lattice(b, x0, x1, Y - .35, 'x')
for s in (-1, 1): [lattice(b, y0, y1, s * (X - .30), 'y') for y0, y1 in ((-Y + .2, .2), (.2, Y - .35))]
b.done(30)
# --- planks laid across, and a supper on top of them
b = B('boards')
for k in range(17): y = -1.7 + k * .205; b.box((-3.3 + random.uniform(-.2, .2), y, .40 + random.uniform(-.012, .012)), (3.3 + random.uniform(-.2, .2), y + .19, .455), 'wood', .012, 4)
for x in (-2.6, 0, 2.6): b.box((x - .09, -1.75, .28), (x + .09, 1.75, .40), 'wood', .02, 3)
for k in range(15):
    x, y = random.uniform(-2.7, 2.7), random.uniform(-1.35, 1.35)
    if k % 3 == 0: b.lathe([(.01, 0), (.20, 0), (.26, .05), (.25, .055), (.02, .02)], 'silver', 28, (x, y, .46)); [b.lathe([(.001, .02), (.06, .03), (.075, .07), (.05, .12), (.001, .13)], 'meat', 10, (x + random.uniform(-.09, .09), y + random.uniform(-.09, .09), .47), .02) for _ in range(4)]
    elif k % 3 == 1: b.lathe([(.01, 0), (.05, 0), (.03, .02), (.025, .05), (.07, .10), (.075, .15), (.065, .15), (.02, .07)], 'silver', 20, (x, y, .46))
    else: b.lathe([(.01, 0), (.09, .0), (.13, .08), (.12, .20), (.05, .27), (.045, .34), (.06, .36), (.04, .36)], 'leather', 20, (x, y, .46))
b.done()
# --- ladder, river boat, tent pegs and a mallet, a wooden cross, a pile of brushwood and stakes
b = B('ladder'); [beam(b, (s * .30, 0, 0), (s * .24, 0, 9.5), .045, 'wood', 7, .035) for s in (-1, 1)]; [beam(b, (-.34, 0, .4 + k * .36), (.34, 0, .4 + k * .36 + random.uniform(-.02, .02)), .024, 'wood', 6) for k in range(25)]; b.done()
b = B('boat'); L = 5.2
def hull(u, v): t = -1 + 2 * u; a = math.pi * (v - .5); w = 1.05 * (1 - abs(t) ** 2.6); return (math.sin(a) * w * (1 + .1 * math.cos(a)), t * L, .75 - math.cos(a) * .72 * (1 - .35 * abs(t) ** 3) + .62 * abs(t) ** 3)
grid(b, hull, 40, 18, 'wood')
def hull2(u, v): x, y, z = hull(u, v); return (x * .93, y * .985, z + .05)
grid(b, hull2, 40, 18, 'wood'); [b.box((-.92, y - .14, .50), (.92, y + .14, .55), 'wood') for y in (-2.6, -.6, 1.4, 3.0)]; beam(b, (.6, -2.4, .62), (2.6, .6, .3), .03, 'wood', 6); b.done()
b = B('pegs')
for k in range(24): a = random.uniform(0, 6.28); c = Vector((random.gauss(0, .16), random.gauss(0, .12), .03 + .03 * (k // 8))); d = Vector((math.cos(a), math.sin(a), random.uniform(-.1, .1))) * .16; beam(b, c - d, c + d, .018, 'wood', 6, .006)
beam(b, (.35, -.3, .05), (.62, .28, .07), .022, 'wood', 8); beam(b, (.24, -.24, .08), (.46, -.36, .08), .075, 'wood', 14); b.done()
b = B('cross'); b.box((-.09, -.06, 0), (.09, .06, 4.2), 'wood', .02, 5); b.box((-1.0, -.07, 3.0), (1.0, .07, 3.18), 'wood', .02, 5); b.box((-.45, -.07, 3.6), (.45, .07, 3.74), 'wood', .02, 3); b.done()
b = B('stakes')
for k in range(34): x = -4 + 8 * k / 33; beam(b, (x + random.uniform(-.1, .1), random.uniform(-.15, .15), -.6), (x + random.uniform(-.12, .12), .3 + random.uniform(-.1, .1), random.uniform(1.0, 1.7)), .055, 'wood', 7, .03)
for k in range(260): x = random.uniform(-4, 4); z = random.uniform(-.1, .9); a = random.uniform(-.25, .25); beam(b, (x - .8, .1 + random.uniform(-.25, .25), z), (x + .8, .1 + random.uniform(-.25, .25), z + a), random.uniform(.008, .02), 'bark', 4, .004)
b.done()
# --- nine white tails, for the day he was named
b = B('tugwhite'); beam(b, (0, 0, 0), (0, 0, 4.6), .035, 'wood'); b.lathe([(.20, 4.40), (.23, 4.46), (.20, 4.52), (.05, 4.62), (.03, 4.8), (.001, 5.05)], 'gold', 28)
for j in range(9):
    a0 = 2 * math.pi * j / 9; r0 = .19 if j % 2 else .30; z0 = 4.44 if j % 2 else 4.05
    for k in range(70): a = a0 + random.gauss(0, .12); x, y = r0 * math.cos(a), r0 * math.sin(a); l = random.uniform(.8, 1.15); q = random.uniform(1.1, 1.6); b.add([(x, y, z0), (x + .012, y + .004, z0), (x * q + random.uniform(-.04, .04), y * q, z0 - l)], [(0, 1, 2)], 'wool')
b.lathe([(.27, 4.03), (.31, 4.06), (.27, 4.09)], 'gold', 28); b.done()
# --- a mountain house from inside: dry stone, a post in the middle, a smoke-black roof
b = B('hut'); X, Y, H = 3.3, 3.0, 2.45
for s in (-1, 1):
    def w(u, v, s=s): y, z = -Y - .8 + (2 * Y + .8) * u, H * v; return (s * (X + .10 * nz.noise(Vector((y * 1.4, z * 2.2, s))) + .06 * nz.noise(Vector((y * 4, z * 5, 2)))), y, z)
    grid(b, w, 60, 26, 'fieldstone')
def w(u, v): x, z = -X + 2 * X * u, H * v; return (x, Y + .10 * nz.noise(Vector((x * 1.4, z * 2.2, 5))) + .06 * nz.noise(Vector((x * 4, z * 5, 3))), z)
grid(b, w, 60, 26, 'fieldstone')
for k in range(15): y = -Y - .7 + (2 * Y + .7) * k / 14; beam(b, (-X - .1, y, H + random.uniform(-.03, .03)), (X + .1, y + random.uniform(-.1, .1), H + random.uniform(-.03, .05)), .065, 'bark', 8)
beam(b, (0, -Y - .8, H - .12), (0, Y, H - .14), .12, 'bark', 10); beam(b, (1.15, .9, 0), (1.12, .9, H - .1), .10, 'wood', 10); b.box((-X, -Y - .8, H + .06), (X, Y, H + .12), 'dark'); b.box((-1.5, Y - .42, 0), (1.5, Y, .42), 'fieldstone', .05, 6)
for k in range(6): b.lathe([(.01, 0), (.10, .0), (.15, .10), (.13, .22), (.07, .27), (.08, .30), (.06, .30)], 'clay', 18, (-1.2 + k * .46, Y - .2, .42), .01)
b.done()
# --- Jerusalem: a wall with a gate, an arcaded house, and the dome on its eight sides
b = B('stonewall'); b.box((-9, -.6, 0), (9, 2.4, 9), 'limestone', .10, 14); [b.box((-9 + k * 1.5, -.7, 9), (-9 + k * 1.5 + .95, -.1, 10.2), 'limestone', .03, 2) for k in range(12)]; b.done()
b = B('stonegate'); arch(b, 3.6, 5.8, -1.6, 1.2, 'limestone', 'dark', frame=1.5, top=1.6); [b.box((s * 3.3 if s > 0 else -9, -.6, 0), (9 if s > 0 else s * 3.3, 2.4, 9), 'limestone', .08, 8) for s in (-1, 1)]; b.box((-3.3, -1.6, 7.4), (3.3, 2.4, 11), 'limestone', .05, 6); [b.box((-3.3 + k * 1.2, -1.7, 11), (-3.3 + k * 1.2 + .7, -1.2, 12), 'limestone') for k in range(6)]; [slit(b, (x, -1.62, 8.6), (0, -1, 0), .9, .10) if 'slit' in globals() else None for x in (-1.6, 1.6)]; b.done()
b = B('stonehouse'); b.box((-4, -3, 0), (4, 3, 5.6), 'limestone', .07, 9); b.box((-4.15, -3.15, 5.6), (4.15, 3.15, 6.1), 'limestone', .05, 6); [arch(b, 1.7, 3.0, -3.22, -3.12, 'limestone', 'dark', x0=x, frame=.25, top=.3) for x in (-2.4, 0, 2.4)]; [arch(b, .8, 1.3, -3.20, -3.12, 'limestone', 'dark', z0=3.6, x0=x, frame=.16, top=.18) for x in (-2.4, -.8, .8, 2.4)]; b.lathe([(1.7, 6.0), (1.65, 6.5), (1.3, 7.1), (.7, 7.55), (.02, 7.7)], 'limestone', 40, (1.6, .6, 0)); b.done()
b = B('rockdome'); R8 = 13.5
for k in range(8):
    a0, a1 = math.pi / 8 + k * math.pi / 4, math.pi / 8 + (k + 1) * math.pi / 4; p, q = Vector((math.cos(a0) * R8, math.sin(a0) * R8, 0)), Vector((math.cos(a1) * R8, math.sin(a1) * R8, 0))
    for z0, z1, m in ((0, 3.8, 'marble'), (3.8, 9.2, 'mosaic'), (9.2, 10, 'marble')): grid(b, lambda u, v: tuple(p.lerp(q, u) + Vector((0, 0, z0 + (z1 - z0) * v))), 12, 3, m)
    nn = ((p + q) / 2).normalized(); d = (q - p) / 7
    for j in range(7): c = p + d * (j + .5) + nn * .04; w = d * .30; b.add([tuple(c - w + Vector((0, 0, 4.4))), tuple(c + w + Vector((0, 0, 4.4)))] + [tuple(c + w * math.cos(t) + Vector((0, 0, 7.0 + 1.1 * math.sin(t)))) for t in [math.pi * i / 10 for i in range(11)]], [tuple(range(13))], 'dark')
b.add([(math.cos(math.pi / 8 + k * math.pi / 4) * R8, math.sin(math.pi / 8 + k * math.pi / 4) * R8, 9.6) for k in range(8)] + [(math.cos(math.pi / 8 + k * math.pi / 4) * 6.9, math.sin(math.pi / 8 + k * math.pi / 4) * 6.9, 11.4) for k in range(8)], [(k, (k + 1) % 8, 8 + (k + 1) % 8, 8 + k) for k in range(8)], 'lead')
b.lathe([(6.9, 11.2), (6.9, 15.4), (7.15, 15.6), (7.15, 16.0)], 'mosaic', 72); b.lathe([(6.95, 16.0)] + [(7.1 * math.cos(t) ** .8 if t < 1.5 else .02, 16.0 + 8.6 * math.sin(t)) for t in [k / 22 * math.pi / 2 for k in range(23)]], 'gilded', 96); b.lathe([(.12, 24.4), (.30, 24.9), (.08, 25.3), (.22, 25.7), (.04, 26.2), (.02, 27.2)], 'gilded', 20); b.done()
# --- one small cannon of the time: an iron pot of powder with a fuse
b = B('thunder'); b.lathe([(.01, 0), (.10, .01), (.16, .08), (.17, .16), (.12, .25), (.05, .28), (.045, .31), (.06, .32), (.02, .32)], 'iron', 28); beam(b, (0, 0, .31), (.05, .02, .42), .008, 'rope', 6); b.done()
for o in S.objects: print(o.name, len(o.data.polygons), [m.name for m in o.data.materials])
bpy.ops.export_scene.gltf(filepath=R + '/art/models/more.glb', export_format='GLB', export_animations=False, export_yup=True); print('MORE', os.path.getsize(R + '/art/models/more.glb') // 1024, 'KB')
