"""Build one game character and export it:  blender -b -P blender/people.py -- <id> [preview]
Body, skin and face units are MakeHuman (CC0). Pose, cloth, fur, beard, trims and baked weathering are made here."""
import bpy, bmesh, sys, os, math, glob, random, time
import numpy as np
from mathutils import Vector, Matrix, Quaternion, Euler
from mathutils.kdtree import KDTree
from mathutils.bvhtree import BVHTree
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, R + '/blender')
from cast import CAST
from facs import FACS, U
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
from bl_ext.user_default.mpfb.services.locationservice import LocationService as L
A = R + '/blender/cache/assets/'; TD = L.get_mpfb_data('targets') + '/'
argv = sys.argv[sys.argv.index('--') + 1:]; who = argv[0]; c = CAST[who]; SEAT = c.get('seat', False)
rng = np.random.default_rng(abs(hash(who)) % 1000 if False else sum(map(ord, who))); T0 = time.time()
def log(*a): print(f'[{time.time() - T0:5.1f}s]', *a, flush=True)
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
S = bpy.context.scene

# ---------- body
m = T.get_default_macro_info_dict(); m.update(gender=float(c['sex']), age=c['age'], muscle=c['muscle'], weight=c['weight'], height=c['height'])
m['race'] = dict(asian=float(c['race'][0]), caucasian=float(c['race'][1]), african=0.)
body = H.create_human(macro_detail_dict=m)
for k, w in c['t'].items():
    fs = glob.glob(f'{TD}{k}.target.gz'); assert fs, k
    for f in fs: T.load_target(body, f, weight=w)
T.bake_targets(body)
def coords(me): a = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', a); return a.reshape(-1, 3)
P0 = coords(body.data)
# expression deltas, measured on the neutral head
FX = {}
for name, mix in FACS.items():
    d = np.zeros_like(P0)
    for u, w in mix.items():
        T.load_target(body, TD + U + u + '.target.gz', weight=1.0, name='tmp'); kb = body.data.shape_keys.key_blocks['tmp']
        a = np.empty(len(P0) * 3, 'f4'); kb.data.foreach_get('co', a); d += (a.reshape(-1, 3) - P0) * w; body.shape_key_remove(kb)
    FX[name] = d
if body.data.shape_keys: body.shape_key_clear()
rig = H.add_builtin_rig(body, 'game_engine'); log('body', len(P0))
parts = {}
for typ, f in (('Eyes', 'eyes/high-poly/high-poly.mhclo'), ('Eyebrows', f"eyebrows/{c['brow']}/{c['brow']}.mhclo"), ('Eyelashes', 'eyelashes/eyelashes02/eyelashes02.mhclo'), ('Teeth', 'teeth/teeth_base/teeth_base.mhclo')):
    parts[typ] = H.add_mhclo_asset(A + f, body, asset_type=typ, subdiv_levels=0)

# ---------- pose, then make the pose the rest pose, so cloth is modelled on the real stance
bpy.context.view_layer.objects.active = rig
pb = rig.pose.bones
def aim(bone, d, roll=0):
    """Turn a bone so it points along world direction d."""
    b = pb[bone]; bpy.context.view_layer.update(); mw = b.matrix.copy(); q = (mw.to_3x3() @ Vector((0, 1, 0))).rotation_difference(Vector(d).normalized())
    n = Matrix.Translation(mw.translation) @ (q.to_matrix() @ mw.to_3x3()).to_4x4()
    if roll: n = n @ Matrix.Rotation(math.radians(roll), 4, 'Y')
    b.matrix = n; bpy.context.view_layer.update()
POSES = {  # upper arm, forearm (left = +x); front is -y
 'fists': (((.26, .08, -.96), (.16, -.46, -.87)), ((-.42, .04, -.95), (-.05, -.86, .12))),
 'folded': (((.30, -.12, -.95), (-.62, -.72, .0)), ((-.30, -.12, -.95), (.62, -.72, -.05))),
 'lap': (((.30, -.18, -.92), (-.38, -.80, -.30)), ((-.30, -.18, -.92), (.38, -.80, -.30))),
 'work': (((.26, -.30, -.92), (-.30, -.92, -.10)), ((-.26, -.36, -.92), (.26, -.92, .05))),
 'hang': (((.20, .05, -.97), (.12, -.20, -.97)), ((-.20, .05, -.97), (-.10, -.34, -.93))),
}
for s, (u, f) in zip('lr', POSES[c.get('pose', 'fists')]):
    aim('upperarm_' + s, u); aim('lowerarm_' + s, f); aim('hand_' + s, f)
    for fn in ('index', 'middle', 'ring', 'pinky'):
        for j, a in ((1, 38), (2, 52), (3, 34)):
            b = pb.get(f'{fn}_0{j}_{s}')
            if b: b.rotation_mode = 'XYZ'; b.rotation_euler.x = math.radians(a * c.get('grip', .8))
if SEAT:
    for s, k in (('l', 1), ('r', -1)): aim('thigh_' + s, (.72 * k, -.72, -.10)); aim('calf_' + s, (-.86 * k, -.28, -.34)); aim('foot_' + s, (-.6 * k, -.6, -.2))
else:
    for s, k in (('l', 1), ('r', -1)): aim('thigh_' + s, (.10 * k, -.02, -1)); aim('calf_' + s, (.04 * k, .06, -1))
bpy.context.view_layer.update()
meshes = [body] + list(parts.values())
MP = {}
for o in meshes:  # freeze posed shape, moving the expression deltas with the head
    dg = bpy.context.evaluated_depsgraph_get(); 
    for md in o.modifiers:
        if md.type in ('MASK', 'SUBSURF'): md.show_viewport = False
    dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); me = ev.to_mesh(); q = coords(me); assert len(q) == len(o.data.vertices), o.name; ev.to_mesh_clear()
    o.data.vertices.foreach_set('co', q.ravel()); MP[o.name] = q
bpy.ops.object.mode_set(mode='POSE'); bpy.ops.pose.armature_apply(selected=False); bpy.ops.object.mode_set(mode='OBJECT')
P = MP[body.name]; log('posed')
head = rig.data.bones['head']; hz = head.head_local.z; chinz = P[:13380][(abs(P[:13380, 0]) < .02) & (P[:13380, 1] < head.head_local.y - .06), 2]
gi = {g.name: g.index for g in body.vertex_groups}
def grp(name):
    i = gi[name]; return np.array([v.index for v in body.data.vertices if any(g.group == i and g.weight > .3 for g in v.groups)])
neck0 = P0[grp('joint-neck'), 2].mean() - .06; HEADV = np.where(P0[:13380, 2] > neck0)[0]
scalp, lips = grp('scalp'), grp('lips'); eyeL = P[grp('joint-l-eye')].mean(0); eyeR = P[grp('joint-r-eye')].mean(0)
top = P[HEADV, 2].max(); mouth = P[lips].mean(0); tri = [tuple(p.vertices) for p in body.data.polygons if all(i < 13380 for i in p.vertices)]
BV = BVHTree.FromPolygons([Vector(v) for v in P], tri)
kd = KDTree(13380); [kd.insert(P[i], i) for i in range(13380)]; kd.balance()

# ---------- materials
def srgb(h): h = h.lstrip('#'); v = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in v]
def mat(name, col, rough=.85, metal=0., vc=False):
    k = bpy.data.materials.get(name)
    if k: return k
    k = bpy.data.materials.new(name); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb(col), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; return k
def obj(name, V, F, material, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, v)) for v in V], [], F); me.update(); me.materials.append(material)
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); o = bpy.data.objects.new(name, me); S.collection.objects.link(o); return o
ARM = ('upperarm', 'lowerarm', 'hand', 'thumb', 'index', 'middle', 'ring', 'pinky'); ARMSEG = []
def skin_to(o, bone=None, torso=False):
    """Rig a made mesh: one bone, or the weights of the body underneath."""
    if bone: g = o.vertex_groups.new(name=bone); g.add(range(len(o.data.vertices)), 1, 'REPLACE')
    else:
        keep = [b.name for b in rig.data.bones]; W = {}
        for v in o.data.vertices:
            acc = {}; vc = np.array(v.co); arm_ok = not torso and (not ARMSEG or any(np.linalg.norm(vc - a_ - min(1, max(0, (vc - a_) @ (b_ - a_) / ((b_ - a_) @ (b_ - a_)))) * (b_ - a_)) < r_ for a_, b_, r_ in ARMSEG))
            for co, i, d in kd.find_n(v.co, 6 if arm_ok else 40):
                for g in body.data.vertices[i].groups:
                    n = body.vertex_groups[g.group].name
                    if n in rig.data.bones and (arm_ok or not n.startswith(ARM)) and (bone is None and o.name != 'robe' or not n.startswith(ARM[2:])): acc[n] = acc.get(n, 0) + g.weight / (d + .01)
            if not acc:  # only arm nearby: look further, so that no plate is left hanging in the air
                for co, i, d in kd.find_n(v.co, 900):
                    for g in body.data.vertices[i].groups:
                        n = body.vertex_groups[g.group].name
                        if n in rig.data.bones and not n.startswith(ARM) and len(acc) < 4: acc[n] = acc.get(n, 0) + g.weight / (d + .01)
            t = sum(acc.values()) or 1
            for n, w in sorted(acc.items(), key=lambda x: -x[1])[:4]: W.setdefault(n, []).append((v.index, w / t))
        for n, l in W.items():
            g = o.vertex_groups.new(name=n)
            for i, w in l: g.add([i], w, 'REPLACE')
    o.parent = rig; md = o.modifiers.new('arm', 'ARMATURE'); md.object = rig

# ---------- strands: tapered ribbons, real geometry, so there is no alpha sorting to go wrong
def strands(name, roots, normals, length, down, width, material, bone, seg=4, curl=.06, spread=.12, lift=.45, clump=0, cl=.75):
    """clump = hairs per lock; cl = how tightly the tips of a lock gather."""
    n = len(roots); roots = np.asarray(roots, 'f4'); N = np.asarray(normals, 'f4'); length = np.broadcast_to(length, n)[:, None] * rng.uniform(.6, 1.12, (n, 1)); down = np.asarray(down, 'f4')
    tan = down - (down * N).sum(1, keepdims=True) * N; tan /= np.linalg.norm(tan, axis=1, keepdims=True) + 1e-6
    d = tan + N * lift + rng.normal(0, spread, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); p = roots.copy(); rows = [p]; bend = rng.normal(0, curl, (n, 3))
    for k in range(seg):
        p = p + d * length / seg; rows.append(p); d = d + down * .30 + bend + rng.normal(0, curl * .4, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True)
    if clump and n > clump * 3:
        G = rng.choice(n, max(2, n // clump), replace=False); kg = KDTree(len(G)); [kg.insert(roots[g], j) for j, g in enumerate(G)]; kg.balance(); own = G[[kg.find(r)[1] for r in roots]]; tight = rng.uniform(.35, 1, (n, 1)) * cl
        for k in range(1, seg + 1): f = tight * (k / seg) ** 1.4; rows[k] = rows[k] * (1 - f) + (rows[k][own] + (roots - roots[own]) * .25) * f
    side = np.cross(rows[-1] - rows[0], N + rng.normal(0, .45, (n, 3))); side /= np.linalg.norm(side, axis=1, keepdims=True) + 1e-9; w = width * rng.uniform(.6, 1.25, (n, 1))
    V = [r + sgn * side * w * (1 - (k / seg) ** 2 * .92) / 2 for k, r in enumerate(rows) for sgn in (-1, 1)]; V = np.stack(V, 1).reshape(-1, 3); m_ = 2 * (seg + 1)
    b = np.arange(n)[:, None] * m_; F = np.concatenate([b + np.array([2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2]) for k in range(seg)])
    o = obj(name, V, F.tolist(), material); sh = N * .8 + rng.normal(0, .22, (n, 3)); ns = np.repeat(sh, m_, 0) + np.tile(np.repeat([-.35, .35], 1), n * (seg + 1))[:, None] * np.repeat(side, m_, 0); ns /= np.linalg.norm(ns, axis=1, keepdims=True)
    o.data.normals_split_custom_set_from_vertices(ns.tolist()); skin_to(o, bone); return o, np.repeat(roots, m_, 0)
def sample(faces_pts, n, dens=None):
    """n random points on triangles, weighted by area and an optional density."""
    a, b, d = faces_pts[:, 0], faces_pts[:, 1], faces_pts[:, 2]; cr = np.cross(b - a, d - a); ar = np.linalg.norm(cr, axis=1); w = ar * (dens if dens is not None else 1); i = rng.choice(len(ar), n, p=w / w.sum())
    u, v = rng.random((2, n)); f = u + v > 1; u[f] = 1 - u[f]; v[f] = 1 - v[f]; return a[i] + (b - a)[i] * u[:, None] + (d - a)[i] * v[:, None], cr[i] / ar[i][:, None]
ft = np.array([t for q in tri if P[q[0], 2] > hz - .1 for t in ((q[0], q[1], q[2]), (q[0], q[2], q[3]))])
fc = P[ft].mean(1); X, Y, Z = fc.T; ax = abs(X); mz, my = mouth[2], mouth[1]; ez = eyeL[2]; H_ = ez - mz  # H_: eye-to-mouth, the face's own ruler
jaw = lambda lo, hi, v: np.clip((v - lo) / (hi - lo), 0, 1)
grey = c.get('grey', 0); ROOTS = {}
HC = [mat('hair', '#0b0807', .5), mat('hair2', '#1c120c', .5), mat('hair3', '#33211a', .55)]; greym = mat('hairgrey', '#8d857b', .55); greyd = mat('hairgreyd', '#57504a', .55); hairm = HC[0]
def shades(n, g):
    """Which colour each hair is: mostly near-black, some brown, and grey by age."""
    r = rng.random(n); k = np.where(r < .55, 0, np.where(r < .86, 1, 2)); gr = rng.random(n) < g; k[gr] = np.where(rng.random(gr.sum()) < .68, 3, 4); return [(k == i, m_) for i, m_ in enumerate(HC + [greym, greyd])]
if c['beard']:
    b = c['beard']; front = Y < head.head_local.y + .0
    lipkeep = 1 - np.exp(-(((ax / .031) ** 2 + ((Z - mz) / (H_ * .20)) ** 2)) ** 3)  # never on the lips
    chin = np.exp(-((ax / .030) ** 2)) * jaw(mz - H_ * .16, mz - H_ * .42, Z) * jaw(mz - H_ * 1.45, mz - H_ * 1.05, Z)
    mous = np.exp(-(((ax - .014) / .022) ** 2)) * np.exp(-(((Z - (mz + H_ * .27 - ax * .55)) / (H_ * .12)) ** 2)) * 1.3
    line = jaw(ez - H_ * .35, mz + H_ * .05, Z - (ax - .055) * 2.2) * jaw(mz - H_ * 1.5, mz - H_ * 1.05, Z) * jaw(.018, .042, ax)
    D = {'full': chin * 1.2 + mous * 1.3 + line * .75, 'short': chin * .9 + mous + line * .8, 'goatee': chin * 1.3 + mous * .7, 'moustache': mous * 1.5 + chin * .35, 'long': chin * 1.6 + mous * 1.2 + line * .3}[b] * lipkeep * front * (Z > mz - H_ * 1.6)
    LEN = {'full': .030, 'short': .009, 'goatee': .045, 'moustache': .022, 'long': .105}[b]; N_ = {'full': 19000, 'short': 13000, 'goatee': 12000, 'moustache': 9000, 'long': 18000}[b]; BEARD = (fc, np.clip(D, 0, 1))
    pts, nr = sample(P[ft], N_, np.clip(D, 0, None) ** 1.1 + 1e-9); isM = pts[:, 2] > mz + H_ * .04; mid = np.exp(-(pts[:, 0] / .026) ** 2); edge = np.clip((mz + H_ * .1 - pts[:, 2]) / (H_ * .7), 0, 1); ln = np.where(isM, min(LEN, .017) * (.55 + .7 * np.clip(abs(pts[:, 0]) / .02, 0, 1)), LEN * (.30 + .30 * edge + .55 * mid * edge))
    dn = np.zeros((N_, 3)); dn[:, 2] = -1; dn[:, 0] = np.where(isM, np.sign(pts[:, 0]) * 1.25, -pts[:, 0] * 5); dn[:, 1] = np.where(isM, 0, .12); dn /= np.linalg.norm(dn, axis=1, keepdims=True)
    for i, (sel, mt) in enumerate(shades(N_, 0)) if not grey else enumerate(shades(N_, grey)):
        for mm, k_ in ((isM, 0), (~isM, 1)):
            q_ = sel & mm
            if q_.sum() > 8: o, r = strands(f'beard{i}{k_}', pts[q_] - nr[q_] * .0012, nr[q_], ln[q_], dn[q_], .00031, mt, 'head', seg=5 if LEN > .04 and k_ else 3, curl=.05 if b != 'full' else .11, spread=.13, lift=.30 if k_ == 0 else .38, clump=14 if k_ == 0 else 26, cl=.55 if b in ('full', 'short') else .8); ROOTS[o.name] = r
# hair that shows below the hat: temples and nape, and side braids for the Mongol men
SC = np.isin(ft, scalp).all(1) & (Z < ez + .060) & (Y > head.head_local.y - .058); pts, nr = sample(P[ft][SC], 9000); dn = np.zeros((len(pts), 3)); dn[:, 2] = -.75; dn[:, 1] = .66
for i, (sel, mt) in enumerate(shades(len(pts), grey)):
    if sel.sum() > 8: strands(f'hd{i}', pts[sel] + nr[sel] * .001, nr[sel], .055, dn[sel], .00055, mt, 'head', seg=4, curl=.03, spread=.05, lift=.10, clump=30, cl=.7)
def tube(name, path, rad, material, bone=None, n=10, plait=0, torso=False):
    V, F = [], []; path = [Vector(p) for p in path]
    for i, p in enumerate(path):
        t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized(); u = t.cross(Vector((0, 1, .01))).normalized(); w = t.cross(u); r = rad(i / (len(path) - 1)) if callable(rad) else rad
        for k in range(n): a = 2 * math.pi * k / n; rr = r * (1 + plait * abs(math.sin(i * .9 + (a > math.pi) * 1.57))); V.append(p + u * math.cos(a) * rr + w * math.sin(a) * rr)
    for i in range(len(path) - 1):
        for k in range(n): F.append((i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k))
    o = obj(name, V, F, material); skin_to(o, bone, torso); return o
if c['sex'] and c['race'][0] > .5 and not c.get('mask'):  # a true three-strand plait on each side, made of hairs
    for s in (-1, 1):
        p0 = np.array([s * .074, head.head_local.y + .016, ez - .004]); K = 46; tt = np.linspace(0, 1, K); L_ = .19
        base = np.stack([p0[0] + s * (.010 * np.sin(tt * 2.8) + .022 * tt), p0[1] + .010 * tt - .024 * np.sin(tt * 2.6), p0[2] - L_ * tt], 1); amp = .0056 * (1 - .45 * tt); hairs = []
        for ph in range(3):
            w_ = tt * 2 * math.pi * 4.2 + ph * 2 * math.pi / 3; core = base + np.stack([np.zeros(K), amp * 1.15 * np.sin(w_), np.zeros(K)], 1) + np.stack([s * amp * .62 * np.sin(2 * w_), np.zeros(K), np.zeros(K)], 1)
            for h in range(58):
                a_ = rng.uniform(0, 6.28); r_ = .0043 * math.sqrt(rng.random()) ** .5 * (1 - .4 * tt); hairs.append((core + np.stack([np.cos(a_ + tt * 3) * r_, np.sin(a_ + tt * 3) * r_, np.zeros(K)], 1) + rng.normal(0, .00018, (K, 3)), np.array([math.cos(a_), math.sin(a_), .1])))
        for h in range(70): a_ = rng.uniform(0, 6.28); e_ = base[-1] + np.stack([np.cos(a_) * .004 * (1 + np.linspace(0, 1.2, K)), np.sin(a_) * .004 * (1 + np.linspace(0, 1.2, K)), -np.linspace(-.006, rng.uniform(.018, .036), K)], 1); hairs.append((e_, np.array([math.cos(a_), math.sin(a_), 0])))
        ks = shades(len(hairs), grey)
        for i, (sel, mt) in enumerate(ks):
            V, F, NN = [], [], []
            for j in np.where(sel)[0]:
                c_, n_ = hairs[j]; t_ = np.gradient(c_, axis=0); sd = np.cross(t_, n_); sd /= np.linalg.norm(sd, axis=1, keepdims=True) + 1e-9; b_ = len(V); V += [v for q_ in range(K) for v in (c_[q_] - sd[q_] * .00042, c_[q_] + sd[q_] * .00042)]; NN += [tuple(n_ / np.linalg.norm(n_))] * (2 * K); F += [(b_ + 2 * q_, b_ + 2 * q_ + 1, b_ + 2 * q_ + 3, b_ + 2 * q_ + 2) for q_ in range(K - 1)]
            if V: o = obj(f'plait{s}{i}', V, F, mt); o.data.normals_split_custom_set_from_vertices(NN); skin_to(o, 'head')
        tube(f'tie{s}', [base[-1] + np.array([0, 0, z_]) for z_ in (.006, .003, 0, -.003)], .0062, mat('lace', '#8e1f16', .7), 'head', 10)

# ---------- robe: inflate the tights and skirt helpers over the posed body, fuse them, then carve folds
def helper(lo, hi): return [tuple(p.vertices) for p in body.data.polygons if all(lo <= i <= hi for i in p.vertices)]
nrm = np.zeros_like(P)
for q in helper(15328, 18001) + helper(18002, 18721):
    v = P[list(q)]; n_ = np.cross(v[1] - v[0], v[2] - v[0]); [nrm.__setitem__(i, nrm[i] + n_) for i in q]
nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-9
bones = rig.data.bones; wrist = {s: np.array(bones['hand_' + s].head_local) for s in 'lr'}; elbow = {s: np.array(bones['lowerarm_' + s].head_local) for s in 'lr'}; neckz = bones['neck_01'].head_local.z; pel = bones['pelvis'].head_local.z
ARMSEG += [(np.array(bones['upperarm_' + s].head_local), elbow[s], .098) for s in 'lr'] + [(elbow[s], wrist[s], .092) for s in 'lr']
V = P.copy(); rad = np.full(len(V), .022); z01 = np.clip((pel + .12 - V[:, 2]) / .5, 0, 1); rad += .02 * z01
for s in 'lr':
    d = wrist[s] - elbow[s]; t = np.clip(((V - elbow[s]) @ d) / (d @ d), 0, 1); dist = np.linalg.norm(V - elbow[s] - t[:, None] * d, axis=1); near = dist < .09; rad[near] = .014 + .022 * np.sin(np.pi * np.clip(t[near] * .8, 0, 1))
V += nrm * rad[:, None]
faces = helper(15328, 18001) + ([] if SEAT else helper(18002, 18721)); used = sorted({i for f in faces for i in f}); ix = {i: k for k, i in enumerate(used)}
cloth = mat('cloth', c['robe'][0], .92); robe = obj('robe', V[used], [tuple(ix[i] for i in f) for f in faces], cloth)
bpy.context.view_layer.objects.active = robe
def mod(o, typ, **k):
    md = o.modifiers.new('m', typ); [setattr(md, a, v) for a, v in k.items()]; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=md.name); o.data.validate()
mod(robe, 'SOLIDIFY', thickness=.012, offset=-1); mod(robe, 'REMESH', mode='VOXEL', voxel_size=.0062, use_smooth_shade=True); mod(robe, 'SMOOTH', factor=.6, iterations=16)
q = coords(robe.data); nn = np.empty(len(q) * 3, 'f4'); robe.data.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3)
from mathutils import noise as nz
def fold(p):
    x, y, z = map(float, p); a = math.atan2(y, x); k = min(max((pel + .06 - z) / .5, 0), 1); f = 0
    f += k * .024 * math.sin(a * 13 + 2.5 * nz.noise((x * 3, y * 3, z * 1.2)))                                        # skirt pleats fall from the belt
    w = Vector((x * 9 + nz.noise((x * 5, y * 5, z * 5)) * 1.5, y * 9, z * 15)); f += (.5 - abs(nz.noise(w))) * .026; f += (.4 - abs(nz.noise(w * 2.3 + Vector((3, 1, 7))))) * .009   # body creases
    b = math.exp(-((z - pel - .11) / .055) ** 2); f += b * .008 * math.sin(a * 21 + z * 30)                            # gathers at the belt
    return f
fd = np.array([fold(p) for p in q])
for s in 'lr': fd += np.exp(-(np.linalg.norm(q - elbow[s], axis=1) / .07) ** 2) * .0045 * np.sin((q[:, 2] - elbow[s][2]) * 170 + q[:, 0] * 60)  # elbow bunching
nkb = np.array(bones['neck_01'].head_local) + (0, -.01, .02); calm = np.exp(-(np.maximum(0, np.linalg.norm((q - nkb) * (1, 1, 1.3), axis=1) - .085) / .035) ** 2)  # cloth is held flat where bands are sewn on
for s in 'lr': calm = np.maximum(calm, np.exp(-(np.maximum(0, np.linalg.norm(q - wrist[s], axis=1) - .045) / .030) ** 2))
mid_ = np.exp(-((q[:, 2] - pel - .115) / .026) ** 2) * (np.abs(q[:, 0]) < .24); fd = fd * (1 - mid_) - .005 * mid_; fd = fd * (1 - calm) - .004 * calm; q += nn * fd[:, None]; robe.data.vertices.foreach_set('co', q.astype('f4').ravel())
bm = bmesh.new(); bm.from_mesh(robe.data); hand = {s: (wrist[s] - elbow[s]) / np.linalg.norm(wrist[s] - elbow[s]) for s in 'lr'}
def cut(v):
    p = np.array(v.co)
    if p[2] > neckz + .035 - .5 * max(0, -(p[1] - bones['neck_01'].head_local.y)) : return True
    return any(-.004 < (p - wrist[s]) @ hand[s] < .10 and np.linalg.norm(p - wrist[s] - ((p - wrist[s]) @ hand[s]) * hand[s]) < .062 for s in 'lr') or (not SEAT and p[2] < c.get('hem', .10))
bmesh.ops.delete(bm, geom=[v for v in bm.verts if cut(v)], context='VERTS'); bm.to_mesh(robe.data); bm.free()
mod(robe, 'SMOOTH', factor=.5, iterations=2); mod(robe, 'DECIMATE', ratio=min(1, 64000 / max(1, len(robe.data.polygons) * 2)))
# box-mapped UVs in metres, so the scanned weave tiles at true scale in the game
def metres_uv(o, s=1.):
    me = o.data; uv = (me.uv_layers.active or me.uv_layers.new(name='UVMap')).data
    for p in me.polygons:
        n = p.normal; k = max(range(3), key=lambda i: abs(n[i]))
        for l in p.loop_indices: v = me.vertices[me.loops[l].vertex_index].co; uv[l].uv = [(v.y, v.z), (v.x, v.z), (v.x, v.y)][k]
        for l in p.loop_indices: uv[l].uv *= s
bm = bmesh.new(); bm.from_mesh(robe.data); EDGE = np.array([v.co[:] for v in bm.verts if any(e.is_boundary for e in v.link_edges)]); bm.free()
metres_uv(robe); skin_to(robe); log('robe', len(robe.data.vertices))
RB = BVHTree.FromObject(robe, bpy.context.evaluated_depsgraph_get())
# trims: lapel crossing to the wearer's right, collar, belt
def ribbon(name, path, width, material, lift=.006, thick=.005, sub=3, cast=None):
    V, F = [], []; path = [Vector(p) for p in path]; w_ = [-.5, -.3, 0, .3, .5]
    for i, p in enumerate(path):
        co, n, *_ = RB.find_nearest(p); n = n or Vector((0, -1, 0)); t = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized(); s = n.cross(t).normalized()
        for k in w_:
            c2, n2, *_ = RB.find_nearest(co + s * k * width); base = co + s * k * width; h = (c2 - base).dot(n); V.append(base + n * (max(h, -.004) + lift + thick * (1 - (2 * k) ** 4)))
    m_ = len(w_)
    for i in range(len(path) - 1):
        for k in range(m_ - 1): F.append((i * m_ + k, i * m_ + k + 1, (i + 1) * m_ + k + 1, (i + 1) * m_ + k))
    o = obj(name, V, F, material); mod(o, 'SMOOTH', factor=.5, iterations=4); mod(o, 'SOLIDIFY', thickness=.004, offset=-1); mod(o, 'SUBSURF', levels=1); metres_uv(o); skin_to(o); return o
def ring(z, n=72, yc=0.):
    """Outer surface of the torso at height z, found from the inside so sleeves never count."""
    out = []
    for i in range(n + 1):
        a = 2 * math.pi * i / n; d = Vector((math.sin(a), -math.cos(a), 0)); o_ = Vector((0, yc, z)); best, t = None, 0
        while True:
            h = RB.ray_cast(o_ + d * t, d)
            if not h[0] or t + h[3] > .30 or (best and h[3] > .045): break
            t += h[3] + .0005; best = h[0]
        if best: out.append(best)
    return out
trim = mat('trim', c['robe'][1], .8); chest = neckz - .02; yb = bones['spine_02'].head_local.y; pts = []
for i in range(26):
    t = i / 25; x = .062 * (1 - t) - .150 * t ** 1.15; z = chest + .058 - (.073 * t + .135 * t ** 2); h = RB.ray_cast(Vector((x, -.8, z)), Vector((0, 1, 0)))
    if h[0]: pts.append(h[0])
for i in range(1, 15): z = pts[-1].z - .022; h = RB.ray_cast(Vector((-.150 - .001 * i, -.8, z)), Vector((0, 1, 0))); (h[0] and z > pel + .13) and pts.append(h[0])
for i_ in range(14, len(pts)):  # stop where a forearm crosses in front of the chest
    if pts[i_].y < pts[i_ - 1].y - .022: pts = pts[:i_]; break
if not c.get('armor'): ribbon('lapel', pts, .044, trim, lift=.004, thick=.003)
zb = pel + .115
belt = ring(zb, yc=yb); ribbon('belt', belt, .052, mat('belt', {'silver': '#2a1a10', 'plain': '#3b2616', 'sash': c['robe'][1], 'rope': '#8a7550'}[c['belt']], .6), lift=.004)
if c['belt'] == 'silver':
    sil = mat('silver', '#b9b4a8', .34, 1.)
    for p in [q_ for i, q_ in enumerate(ring(zb, 22, yb)) if i % 1 == 0]:
        co, n, *_ = RB.find_nearest(p); bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=.0165, depth=.006, location=co + n * .015); o = bpy.context.object; o.name = 'plate'; o.rotation_euler = n.to_track_quat('Z', 'Y').to_euler(); bpy.ops.object.transform_apply(); o.data.materials.append(sil); mod(o, 'BEVEL', width=.002, segments=2); skin_to(o)
# collar and cuffs: soft rolls that follow the cut edges of the robe
def edge_roll(name, ctr, axis, reach, radius, material, bone=None):
    axis = np.array(axis, float); axis /= np.linalg.norm(axis); u = np.cross(axis, [0, 1, .1]); u /= np.linalg.norm(u); w = np.cross(axis, u)
    e = EDGE[np.linalg.norm(EDGE - ctr, axis=1) < reach]; r = e - ctr; an = np.arctan2(r @ w, r @ u); B = 28; path = []
    for k in range(B):
        t = -math.pi + 2 * math.pi * (k + .5) / B; d = np.abs((an - t + math.pi) % (2 * math.pi) - math.pi); g = np.exp(-(d / .28) ** 2); path.append((e * g[:, None]).sum(0) / g.sum())
    path = np.array(path)
    for _ in range(3): path = (np.roll(path, 1, 0) + 2 * path + np.roll(path, -1, 0)) / 4
    # a sewn band, not a roll: a flat folded strip standing on the cut edge, with a fine cord along its rim
    half, thick, shift, lift = radius; prof = [(-1, -.6), (-.9, .7), (-.5, 1), (0, 1.08), (.5, 1), (.9, .7), (1, 0), (.9, -.7), (0, -1), (-.9, -.9)]; V, F = [], []; m_ = len(prof); rims = []
    for p in path:
        rd = p - ctr; rd -= (rd @ axis) * axis; rd /= np.linalg.norm(rd); base = p + axis * shift + rd * lift
        for a_, r_ in prof: V.append(base + axis * a_ * half + rd * (r_ * thick - .10 * a_ * half * (1 if bone is None and half > .015 else 0)))
        rims.append(base - axis * half * .97 + rd * (thick * .9 + .0012))
    for i in range(B):
        for k in range(m_): F.append((i * m_ + k, i * m_ + (k + 1) % m_, ((i + 1) % B) * m_ + (k + 1) % m_, ((i + 1) % B) * m_ + k))
    o = obj(name, V, F, material); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False); mod(o, 'SUBSURF', levels=1); metres_uv(o); skin_to(o)
    tube(name + 'cord', rims + [rims[0]], .0014, mat('lace', '#8e1f16', .7), bone, 6); return o
nk = np.array(bones['neck_01'].head_local); edge_roll('collar', nk + (0, -.01, .02), (0, 0, 1), .16, (.022, .0040, -.006, .0075), trim)
BT = BVHTree.FromPolygons([Vector(p_) for p_ in P], [tuple(p_.vertices) for p_ in body.data.polygons if all(i_ < 13380 for i_ in p_.vertices)])
for s in 'lr':
    band = edge_roll('cuff' + s, wrist[s], -hand[s], .085, (.025, .0034, .013, .0105), trim); ax_ = np.array(hand[s]); u_ = np.cross(ax_, [0, 1, .1]); u_ /= np.linalg.norm(u_); w_ = np.cross(ax_, u_); V, F, M_, Z_ = [], [], 40, (-.030, -.018, -.006, .004, .010, .012)
    e_ = EDGE[np.linalg.norm(EDGE - wrist[s], axis=1) < .085]; far = np.median(np.linalg.norm((e_ - wrist[s]) - ((e_ - wrist[s]) @ ax_)[:, None] * ax_, axis=1))
    for j_, z_ in enumerate(Z_):
        for k_ in range(M_):
            a_ = 2 * math.pi * k_ / M_; d_ = u_ * math.cos(a_) + w_ * math.sin(a_); c_ = wrist[s] + ax_ * z_; h_ = BT.ray_cast(Vector(c_ + d_ * .075), Vector(-d_)); r_ = (np.array(h_[0]) - c_) @ d_ if h_[0] else .03; f_ = min(1, j_ / 3); V.append(c_ + d_ * ((far * (1.07 if j_ == 0 else 1.0)) * (1 - f_) + (max(.015, r_) + .0045 + .0012 * math.sin(k_ * 2.1 + j_ * 1.7)) * f_))
    F = [(j_ * M_ + k_, j_ * M_ + (k_ + 1) % M_, (j_ + 1) * M_ + (k_ + 1) % M_, (j_ + 1) * M_ + k_) for j_ in range(len(Z_) - 1) for k_ in range(M_)]
    o = obj('undersleeve' + s, V, F, mat('turban', '#cfc6b2' if c.get('hat') == 'turban' else '#5b5146', .9)); mod(o, 'SMOOTH', factor=.5, iterations=2); mod(o, 'SUBSURF', levels=1); metres_uv(o); skin_to(o)

if c.get('hem'):  # trousers and riding boots, so the stride can be seen
    for nm_, lo_, hi_, r_, col_ in (('trousers', .30, pel + .02, .020, '#241d18'), ('boots', -.1, .40, .017, '#1c130d')):
        V2 = P + nrm * r_; V2[:, 2] = np.where(P[:, 2] < .05, V2[:, 2] - .004, V2[:, 2]); fc_ = [q_ for q_ in helper(15328, 18001) if all(lo_ < P[i, 2] < hi_ for i in q_)]; us_ = sorted({i for q_ in fc_ for i in q_}); mp_ = {i: k for k, i in enumerate(us_)}; o = obj(nm_, V2[us_], [tuple(mp_[i] for i in q_) for q_ in fc_], mat(nm_, col_, .85 if nm_ == 'trousers' else .5)); mod(o, 'SUBSURF', levels=1); metres_uv(o); skin_to(o)
        if nm_ == 'boots':
            for s in 'lr': bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, location=(P[grp('joint-%s-ankle' % s)].mean(0)[0] * 1.08, P[grp('joint-%s-ankle' % s)].mean(0)[1] - .065, .042)); o = bpy.context.object; o.scale = (.052, .145, .052); bpy.ops.object.transform_apply(location=False, rotation=False); [setattr(v.co, 'z', max(v.co.z, -.040)) for v in o.data.vertices]; o.data.materials.append(mat('boots', '#1c130d', .5)); bpy.ops.object.shade_smooth(); skin_to(o, 'foot_' + s)

# ---------- armour: every lamella is its own curved plate, laced in rows
class Plates:
    PID = 0
    def __init__(s): s.V, s.F, s.U = [], [], []
    def add(s, p, n, up, w, h, lift):
        n = n / np.linalg.norm(n); up = up - (up @ n) * n; up /= np.linalg.norm(up); t = np.cross(up, n); b = len(s.V); X = (-1, 0, 1); Plates.PID += 1; iu, iv = Plates.PID % 61, Plates.PID // 61; gr = [(iu + .5 + x_ * .48, iv + .02 + z_ * .96) for z_ in (0, .5, 1) for x_ in X]; s.U += gr + [gr[i] for i in (0, 1, 2, 5, 8, 7, 6, 3)]
        for z in (0, .5, 1):
            for x in X: s.V.append(p + t * x * w / 2 * (.86 if z != .5 else 1) + up * (z * h - (0 if x or z else .1 * h)) + n * (lift + .0030 * (1 - x * x) + .0050 * (1 - z)))
        for i in (0, 1, 2, 5, 8, 7, 6, 3): s.V.append(s.V[b + i] - n * .0032)
        g = lambda i, j: b + i * 3 + j; s.F += [(g(i, j), g(i, j + 1), g(i + 1, j + 1), g(i + 1, j)) for i in (0, 1) for j in (0, 1)]; e = (0, 1, 2, 5, 8, 7, 6, 3); s.F += [(b + e[(k + 1) % 8], b + e[k], b + 9 + k, b + 9 + (k + 1) % 8) for k in range(8)]
    def done(s, name, m, bone=None, torso=False):
        o = obj(name, s.V, s.F, m); uv = o.data.uv_layers.new(name='UVMap').data; [setattr(uv[l_.index], 'uv', s.U[l_.vertex_index]) for l_ in o.data.loops]; bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=.6); o.select_set(False); skin_to(o, bone, torso); return o
def even(pts_, step, closed):
    q = np.array([list(p) for p in pts_], float); q = np.vstack([q, q[:1]]) if closed else q; L_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q, axis=0), axis=1))]; n = max(2, round(L_[-1] / step)); u = np.linspace(0, L_[-1], n + 1)[: n if closed else n + 1]; return np.stack([np.interp(u, L_, q[:, i]) for i in range(3)], 1)
if c.get('armor'):
    steel = mat('platesteel' if c['armor'] == 'steel' else 'lacquer', '#c3c7cc' if c['armor'] == 'steel' else '#4a120d', .24, 1. if c['armor'] == 'steel' else 0.); lace = mat('lace', '#8e1f16', .7); pl = Plates(); UP = np.array([0, 0, 1.]); PW, PH = .024, .050
    def row(z, keep=None, lift=.010, grow=0):
        r = [np.array(p) for p in ring(z, 96, yb)][:-1]
        if len(r) < 60: return
        r = np.array(r); ct = np.array([0, yb, z])
        for _ in range(14): r = np.maximum(0, 1) * (np.roll(r, 1, 0) + r * 2 + np.roll(r, -1, 0)) / 4
        d = r - ct; R_ = np.linalg.norm(d, axis=1, keepdims=True); r = ct + d / R_ * (R_ + .010 + grow); e = even(r, PW * .80, True); T_ = np.roll(e, -1, 0) - np.roll(e, 1, 0); T_ /= np.linalg.norm(T_, axis=1, keepdims=True); N_o = np.cross(T_, UP); N_o *= np.sign((N_o * (e - ct)).sum(1, keepdims=True)); seg_ = []
        for p, n in zip(e, N_o):
            if keep is None or keep(p): pl.add(p, n, UP, PW, PH, lift); seg_.append(p + n * (lift + .0085) + UP * PH * .74)
        return seg_
    top_ = neckz - .175; laces = []
    z = pel + .150
    while z < top_: laces.append(row(z)); z += PH * .68
    while z < neckz - .035: laces.append(row(z, lambda p: abs(p[0]) < .125)); z += PH * .68
    if not SEAT:
        z = pel + .062; g_ = 0
        while z > pel - .40: laces.append(row(z, lambda p: abs(p[0]) > .022 or p[1] > yb, grow=g_)); z -= PH * .68; g_ += .0025
    torso_l = len(laces); pl.done('plates', steel, None, True); lb = [None] * torso_l
    for s in 'lr':  # a yoke over each shoulder, laced from the neck outward
        pl = Plates(); sg_ = 1 if s == 'l' else -1; x_ = abs(bones['upperarm_' + s].head_local.x) + .072
        while x_ > .072:
            path = []
            for y in np.linspace(yb - .105, yb + .115, 25):
                h = RB.ray_cast(Vector((sg_ * x_, y, neckz + .12)), Vector((0, 0, -1)))
                if h[0] and h[1].z > .10 and h[0].z > neckz - .20: path.append(h[0])
            if len(path) > 4:
                q = np.array([list(p) for p in path]); q[1:-1] = (q[:-2] + 2 * q[1:-1] + q[2:]) / 4; q = even(q, PW * .80, False); sg = []
                for p in q:
                    co, n, *_ = RB.find_nearest(Vector(p)); n = np.array(n) * (.6, .6, 1) + (0, 0, .25); n /= np.linalg.norm(n); pl.add(p, n, np.array([-sg_, 0, .35]), PW, PH, .013); sg.append(p + n * .0195 + np.array([-sg_, 0, .35]) * PH * .66)
                laces.append(sg); lb.append(None)
            x_ -= PH * .62
        pl.done('yoke' + s, steel, None)
    for s in 'lr':  # shoulder guards, rigid to the arm that carries them
        pl = Plates()
        a0, a1 = np.array(bones['upperarm_' + s].head_local), elbow[s]; ax_d = (a1 - a0) / np.linalg.norm(a1 - a0); out = np.array([1. if s == 'l' else -1., -.12, .35]); out -= (out @ ax_d) * ax_d; out /= np.linalg.norm(out); sd = np.cross(ax_d, out)
        for k in range(8):
            o_ = a0 + ax_d * (-.012 + k * PH * .68); arc = []
            for an in np.linspace(-1.75, 1.75, 27):
                d = out * math.cos(an) + sd * math.sin(an); h = RB.ray_cast(Vector(o_ + d * .22), Vector(-d)); arc.append(min(.13, (np.array(h[0]) - o_) @ d) if h[0] else np.nan)
            arc = np.array(arc); 
            if np.isnan(arc).all(): continue
            arc = np.where(np.isnan(arc), np.nanmean(arc), arc); arc = np.convolve(np.pad(arc, 3, 'edge'), np.ones(7) / 7, 'valid'); q = even([o_ + (out * math.cos(an) + sd * math.sin(an)) * (r_ + .016) for an, r_ in zip(np.linspace(-1.75, 1.75, 27), arc)], PW * .80, False); sg = []
            for p in q: n = p - o_; pl.add(p + ax_d * PH, n, -ax_d, PW, PH, .006); sg.append(p + n / np.linalg.norm(n) * .015 + ax_d * PH * .26)
            laces.append(sg); lb.append('upperarm_' + s)
        pl.done('pauldron' + s, steel, 'upperarm_' + s)
    for i, l in enumerate(laces):
        if l and len(l) > 4: tube(f'lace{i}', l + ([l[0]] if np.linalg.norm(l[0] - l[-1]) < .05 else []), .0023, lace, lb[i], 5, 0, lb[i] is None)
    # polished breast mirror
    hs_ = [RB.ray_cast(Vector((x_, -.8, neckz - .155 + z_)), Vector((0, 1, 0)))[0] for x_ in (-.05, 0, .05) for z_ in (-.055, 0, .055)]; my_ = sorted(p_.y for p_ in hs_ if p_)[1]; tilt_ = math.atan2(hs_[5].y - hs_[3].y, .11) if hs_[3] and hs_[5] else 0; bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=.066, location=(0, my_ - .034, neckz - .155)); o = bpy.context.object; o.scale = (1, .20, 1); mc = np.array(o.location); bpy.ops.object.transform_apply(); o.data.materials.append(mat('steel', '#c3c7cc', .24, 1.)); bpy.ops.object.shade_smooth(); skin_to(o, None, True); tube('mirrorrim', [mc + np.array([math.cos(a) * .067, .001, math.sin(a) * .067]) for a in np.linspace(0, 6.2832, 41)], .0052, mat('brass', '#a8823e', .3, 1.), None, 8, 0, True)

# ---------- hats
crown = P[HEADV]; cy = (P[scalp, 1].min() + P[scalp, 1].max()) / 2; hw = P[scalp, 0].max() + .012; hd = (P[scalp, 1].max() - P[scalp, 1].min()) / 2 + .010; base = ez + .052
def dome(name, prof, material, nseg=56, tilt=.10):
    V, F = [], []
    for r, z in prof:
        for k in range(nseg): a = 2 * math.pi * k / nseg; y = cy + math.sin(a) * hd * r; V.append((math.cos(a) * hw * r, y, base + z - (y - cy) * tilt + .0015 * math.sin(a * 5 + z * 60)))
    for i in range(len(prof) - 1):
        for k in range(nseg): F.append((i * nseg + k, i * nseg + (k + 1) % nseg, (i + 1) * nseg + (k + 1) % nseg, (i + 1) * nseg + k))
    o = obj(name, V, F, material); mod(o, 'SUBSURF', levels=1); metres_uv(o); skin_to(o, 'head'); return o
def fur(name, o, n, ln, col, width=.0007, down=(0, 0, -1), k=.25):
    me = o.data; me.calc_loop_triangles(); Q = coords(me); t_ = np.array([t.vertices[:] for t in me.loop_triangles]); p, nr = sample(Q[t_], n); ctr = np.array([0, cy, base]); fl = ((p - ctr) * nr).sum(1) < 0; nr[fl] *= -1
    for j, h in enumerate(col): s_ = np.arange(n) % len(col) == j; strands(f'{name}{j}', p[s_], nr[s_], ln, np.tile(np.array(down) * k, (s_.sum(), 1)), width, mat(f'fur{h}', h, .75), 'head', seg=3, curl=.10, spread=.30, lift=1.3, clump=16, cl=.45)
felt = mat('felt', c.get('hatc', '#4b3a2c'), .95)
if c['hat'] == 'helmet':
    st = mat('steel', '#c3c7cc', .24, 1.); br = mat('brass', '#a8823e', .3, 1.); prof = [(1.05, -.022), (1.07, .02), (1.03, .062), (.88, .108), (.60, .150), (.28, .180), (.10, .192)]; dome('helm', prof, st, tilt=.06)
    for k in range(8):
        a = 2 * math.pi * k / 8 + math.pi / 8; tube(f'rib{k}', [Vector((math.cos(a) * hw * r * 1.012, cy + math.sin(a) * hd * r * 1.012, base + z - math.sin(a) * hd * r * .06 + .002)) for r, z in prof], .0042, br, 'head', 8)
    dome('helmrim', [(1.05, -.028), (1.10, -.024), (1.115, -.004), (1.10, .016), (1.05, .020)], br, tilt=.06); dome('spike', [(.17, .186), (.20, .196), (.12, .210), (.075, .250), (.12, .262), (.075, .274), (.035, .330), (.002, .372)], st, 24, 0)
    n = 1500; an = rng.uniform(0, 6.28, n); rt_ = np.stack([np.cos(an) * .007, cy + np.sin(an) * .007, np.full(n, base + .262)], 1); nn_ = np.stack([np.cos(an), np.sin(an), np.full(n, .5)], 1)
    for j, h_ in enumerate(('#0d0907', '#6e1510')): q_ = np.arange(n) % 3 == 0 if j else np.arange(n) % 3 != 0; strands(f'plume{j}', rt_[q_], nn_[q_], .17, np.tile([0, .25, -1.], (q_.sum(), 1)), .0010, mat(f'fur{h_}', h_, .6), 'head', seg=6, curl=.05, spread=.20, lift=.9, clump=18, cl=.4)
    av = Plates()
    for k in range(6):
        rr = 1.08 + .075 * k; arc = [np.array([math.sin(a) * hw * rr, cy - math.cos(a) * hd * rr + .010 * k, base - .062 - .033 * k]) for a in np.linspace(.92, 2 * math.pi - .92, 60)]; e = even(arc, .0175, False)
        for p in e: av.add(p, np.array([p[0] / hw ** 2, (p[1] - cy) / hd ** 2, .25 / hw]), np.array([0, 0, 1.]), .021, .044, .001)
        tube(f'avl{k}', [p + (p - np.array([0, cy, p[2]])) * .050 + np.array([0, 0, .033]) for p in e[1:-1]], .0018, mat('lace', '#8e1f16', .7), 'head', 5)
    av.done('aventail', mat('platesteel', '#c3c7cc', .24, 1.), 'head')
    if c.get('mask'):  # an iron face, taken from the face underneath
        fn = np.zeros_like(P); [fn.__setitem__(list(q_), fn[list(q_)] + np.cross(P[q_[1]] - P[q_[0]], P[q_[2]] - P[q_[0]])) for q_ in tri]; fn /= np.linalg.norm(fn, axis=1, keepdims=True) + 1e-9
        def on(i):
            p = P[i]; ey = min(((abs(p[0]) - abs(eyeL[0])) / .0185) ** 2 + ((p[2] - ez + .001) / .0095) ** 2, 9); mo = (p[0] / .021) ** 2 + ((p[2] - mz) / .0055) ** 2
            return i in hset and p[1] < head.head_local.y - .030 and mz - H_ * .98 < p[2] < ez + .060 and abs(p[0]) < .066 and ey > 1
        hset = set(HEADV.tolist()); fcs = [q_ for q_ in tri if all(on(i) for i in q_)]; us = sorted({i for q_ in fcs for i in q_}); mp = {i: k for k, i in enumerate(us)}; Vm = P[us] + fn[us] * .0105; o = obj('mask', Vm, [tuple(mp[i] for i in q_) for q_ in fcs], mat('maskiron', '#5a5c60', .32, 1.)); mod(o, 'SMOOTH', factor=.5, iterations=5); mod(o, 'SOLIDIFY', thickness=.0035, offset=0); mod(o, 'SUBSURF', levels=1); skin_to(o, 'head')
        n = 900; sx = np.sign(rng.random(n) - .5); q_ = np.stack([sx * rng.uniform(.004, .022, n), np.full(n, 0.), mz + H_ * .30 + rng.normal(0, .0022, n)], 1); MB = BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get()); hh = [MB.ray_cast(Vector((v[0], -.9, v[2])), Vector((0, 1, 0)))[0] for v in q_]; ok_ = np.array([h_ is not None for h_ in hh]); r_ = np.array([list(h_) for h_ in hh if h_]); strands('maskhair', r_, np.tile([0, -1., 0], (len(r_), 1)), .034, np.stack([sx[ok_] * 1.0, np.zeros(len(r_)), np.full(len(r_), -.8)], 1), .0007, hairm, 'head', seg=4, curl=.03, spread=.08, lift=.25, clump=16, cl=.8)
elif c['hat'] == 'fur':
    dome('hat', [(1.02, .0), (1.04, .03), (1.0, .062), (.84, .098), (.55, .124), (.25, .140), (.02, .146)], felt); o = dome('brim', [(1.0, -.012), (1.13, -.004), (1.18, .018), (1.13, .040), (1.0, .046)], mat('furbase', '#24180f', .9)); fur('brimfur', o, 17000, .027, ('#3d2a1a', '#6a4a2c', '#1d130c'))
elif c['hat'] == 'felt':
    dome('hat', [(1.02, .0), (1.04, .03), (1.0, .060), (.82, .098), (.52, .128), (.22, .150), (.02, .166)], felt); dome('brim', [(1.03, -.006), (1.10, .004), (1.13, .024), (1.10, .040), (1.03, .042)], trim); bpy.ops.mesh.primitive_uv_sphere_add(radius=.012, location=(0, cy, base + .172)); o = bpy.context.object; o.name = 'knob'; o.data.materials.append(mat('silver', '#b9b4a8', .34, 1.)); bpy.ops.object.shade_smooth(); skin_to(o, 'head')
elif c['hat'] in ('turban', 'scarf'):
    tm = mat('turban', c.get('hatc', '#a89a80'), .95)
    for i in range(6):
        t = i / 5; r = 1.10 - .10 * t - .22 * t * t; pt = [Vector((math.cos(a) * hw * r, cy + math.sin(a) * hd * r, base + .002 + .076 * t + .014 * math.sin(a + i * 1.3))) for a in np.linspace(0, 2 * math.pi, 49)]; o = tube(f'wrap{i}', pt, .0185, tm, 'head', 12, .10); metres_uv(o)
    dome('cap', [(.98, .03), (.84, .078), (.5, .104), (.02, .112)], tm)
elif c['hat'] == 'futou':  # an official's cap of lacquered gauze: low in front, a knot behind, two stiff ribbons
    gz = mat('gauze', '#0e0d10', .42); dome('hat', [(1.03, -.018), (1.05, .02), (1.03, .058), (.92, .082), (.60, .092), (.02, .096)], gz, tilt=.04)
    V, F = [], []
    for z, r in ((-.02, .92), (.02, .97), (.058, .92), (.078, .72), (.084, .02)):
        for k_ in range(32): a = 2 * math.pi * k_ / 32; V.append((math.cos(a) * hw * .80 * r, cy + hd * .42 + math.sin(a) * hd * .52 * r, base + .055 + z))
    for i in range(4):
        for k_ in range(32): F.append((i * 32 + k_, i * 32 + (k_ + 1) % 32, (i + 1) * 32 + (k_ + 1) % 32, (i + 1) * 32 + k_))
    o = obj('knot', V, F, gz); mod(o, 'SUBSURF', levels=1); skin_to(o, 'head')
    for s_ in (-1, 1): tube(f'wing{s_}', [Vector((s_ * (hw * .6 + .055 * u), cy + hd * (1.0 + .10 * u), base + .012 - .05 * u * u)) for u in np.linspace(0, 1.9, 12)], lambda u: .011 * (1 - .3 * u), gz, 'head', 10)
elif c['hat'] == 'crown':  # a gold crown of standing leaves over a dark cap
    gd = mat('brass', '#c79a3c', .26, 1.); dome('hat', [(1.02, -.01), (1.04, .03), (.98, .062), (.78, .094), (.45, .112), (.02, .118)], mat('gauze', '#1a1210', .6)); dome('band', [(1.05, -.020), (1.09, -.016), (1.09, .020), (1.05, .024)], gd, tilt=.06); V, F = [], []
    for k_ in range(12):
        a = 2 * math.pi * k_ / 12; L_ = [(-.11, 0), (-.125, .030), (-.06, .058), (0, .082), (.06, .058), (.125, .030), (.11, 0)]; tall = 1.25 if k_ == 9 else 1.; b0 = len(V)
        for r_ in (1.085, 1.115):
            for da, z in L_: V.append((math.cos(a + da) * hw * r_, cy + math.sin(a + da) * hd * r_, base + .015 + z * tall - math.sin(a) * hd * .06))
        m_ = len(L_); F += [tuple(range(b0, b0 + m_)), tuple(range(b0 + m_, b0 + 2 * m_))[::-1]] + [(b0 + j, b0 + (j + 1) % m_, b0 + m_ + (j + 1) % m_, b0 + m_ + j) for j in range(m_)]
    o = obj('leaves', V, F, gd, smooth=False); skin_to(o, 'head')
if c['hat'] == 'scarf':
    bk = [Vector((.5 * hw * math.sin(t * 2.2), cy + hd * 1.04 + .025 * math.sin(t * 3), base + .02 - .24 * t)) for t in np.linspace(0, 1, 16)]; metres_uv(tube('tail', bk, lambda t: .026 * (1 - .35 * t), tm, 'head', 12, .35))
log('dressed')

# ---------- skin: bake weathering, pores and wrinkles into head-and-hands textures
fs = {i for i in HEADV}; vis = lambda i: i < 13380 and (i in fs or any(np.linalg.norm(P[i] - wrist[s]) < .24 and (P[i] - wrist[s]) @ hand[s] > -.05 for s in 'lr') or (not SEAT and P[i, 2] < .13 and not c.get('hem')))
bm = bmesh.new(); bm.from_mesh(body.data); bm.verts.ensure_lookup_table(); old = bm.verts.layers.int.new('old'); [v.__setitem__(old, v.index) for v in bm.verts]
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not vis(v.index)], context='VERTS'); bm.to_mesh(body.data); a = [d.value for d in body.data.attributes['old'].data]; bm.free(); old = np.array(a); log('skin verts', len(old))
body.modifiers.clear(); md = body.modifiers.new('arm', 'ARMATURE'); md.object = rig
for nm in ('nose', 'cheek', 'age', 'lipm', 'eyem', 'stub'):
    at = body.data.attributes.new(nm, 'FLOAT', 'POINT'); p = P[old]; noset = P[HEADV][P[HEADV][:, 1].argmin()]
    st_ = np.zeros(len(old))
    if nm == 'stub' and c['beard']:
        kb_ = KDTree(len(BEARD[0])); [kb_.insert(q_, i_) for i_, q_ in enumerate(BEARD[0])]; kb_.balance(); st_ = np.array([np.mean([BEARD[1][i_] for _, i_, _ in kb_.find_n(q_, 5)]) for q_ in p]) * (p[:, 2] > hz - .1)
    v = {'stub': st_, 'nose': np.exp(-(np.linalg.norm(p - noset, axis=1) / .028) ** 2), 'cheek': np.exp(-(((abs(p[:, 0]) - .042) / .022) ** 2 + ((p[:, 2] - (ez - H_ * .45)) / .020) ** 2)) * (p[:, 1] < head.head_local.y), 'age': (p[:, 2] > hz - .1) * 1., 'lipm': np.isin(old, lips) * 1., 'eyem': np.maximum(np.exp(-(np.linalg.norm(p - eyeL, axis=1) / .024) ** 2), np.exp(-(np.linalg.norm(p - eyeR, axis=1) / .024) ** 2))}[nm]
    at.data.foreach_set('value', v.astype('f4'))
mhmat = open(f"{A}skins/{c['skin']}/{c['skin']}.mhmat").read(); png = [l.split(None, 1)[1].strip() for l in mhmat.splitlines() if l.startswith('diffuseTexture')][0]
k = bpy.data.materials.new('skin'); body.data.materials.clear(); body.data.materials.append(k); body.data.polygons.foreach_set('material_index', [0] * len(body.data.polygons)); nt = k.node_tree if k.use_nodes else (setattr(k, 'use_nodes', True) or k.node_tree); N = nt.nodes; K = nt.links; bs = N['Principled BSDF']
def nd(t, **kw):
    n = N.new('ShaderNode' + t); [setattr(n, a, v) for a, v in kw.items()]; return n
def mth(op, a, b=None, cc=None):
    n = nd('Math', operation=op)
    for i, v in enumerate((a, b, cc)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: K.new(v, n.inputs[i])
    return n.outputs[0]
def attr(n): x = nd('Attribute'); x.attribute_name = n; return x.outputs['Fac']
def mix(f, a, col, mode='MIX'):
    n = nd('Mix', data_type='RGBA', blend_type=mode); fi = n.inputs['Factor']; K.new(f, fi) if not isinstance(f, (int, float)) else setattr(fi, 'default_value', f)
    i6, i7 = [i for i in n.inputs if i.type == 'RGBA'][:2]; K.new(a, i6); i7.default_value = (*col, 1); return [o for o in n.outputs if o.type == 'RGBA'][0]
geo = nd('NewGeometry').outputs['Position']
def noi(sc, det=4, rough=.55, vec=geo): n = nd('TexNoise'); n.inputs['Scale'].default_value = sc; n.inputs['Detail'].default_value = det; n.inputs['Roughness'].default_value = rough; K.new(vec, n.inputs['Vector']); return n.outputs[0]
def vor(sc, feat='F1'): n = nd('TexVoronoi', feature=feat); n.inputs['Scale'].default_value = sc; K.new(geo, n.inputs['Vector']); return n.outputs['Distance']
img = nd('TexImage'); img.image = bpy.data.images.load(f"{A}skins/{c['skin']}/{png}"); w = c.get('weather', .8); isH = attr('age'); lm = attr('lipm'); notlip = mth('SUBTRACT', 1, lm)
colr = mix(.55 * w, img.outputs['Color'], (.66, .52, .42), 'MULTIPLY'); colr = mix(c.get('cool', 0.), colr, (.30, .20, .145)); ruddy = mth('MULTIPLY', mth('ADD', attr('nose'), attr('cheek')), mth('MULTIPLY', noi(55), c.get('ruddy', .8) * w)); colr = mix(mth('MINIMUM', ruddy, .75), colr, (.42, .11, .07))
colr = mix(mth('MULTIPLY', mth('GREATER_THAN', noi(260, 2), .66), mth('MULTIPLY', isH, .28 * w)), colr, (.16, .075, .04)); colr = mix(mth('MULTIPLY', mth('SMOOTH_MIN', mth('MULTIPLY', mth('SUBTRACT', noi(24, 5, .7), .5), 3), 1, .1), .30 * w), colr, (.13, .085, .055)); colr = mix(mth('MULTIPLY', attr('eyem'), .34), colr, (.17, .08, .065)); colr = mix(mth('MULTIPLY', lm, .35), colr, (.30, .10, .08))
colr = mix(mth('MINIMUM', mth('MULTIPLY', attr('stub'), mth('ADD', .42, mth('MULTIPLY', mth('GREATER_THAN', noi(900, 1), .5), .4))), .8), colr, (.035, .026, .022)); sep = nd('SeparateXYZ'); K.new(geo, sep.inputs[0]); x, y, z = sep.outputs; ax_ = mth('ABSOLUTE', x)
def gauss(e): return mth('EXPONENT', mth('MULTIPLY', mth('POWER', e, 2), -1))
def lines(coord, freq, wob=1.6): return mth('POWER', mth('ABSOLUTE', mth('SINE', mth('ADD', mth('MULTIPLY', coord, freq), mth('MULTIPLY', noi(38, 2), wob * 3)))), .45)
def nrmz(v, c0, r): return mth('DIVIDE', mth('SUBTRACT', v, float(c0)), float(r))
fh = mth('MULTIPLY', gauss(nrmz(z, ez + .040, .017)), gauss(nrmz(x, 0, .042))); forehead = mth('MULTIPLY', mth('SUBTRACT', 1, lines(z, 520)), fh)
crow = mth('MULTIPLY', gauss(nrmz(ax_, abs(eyeL[0]) + .026, .012)), gauss(nrmz(z, ez - .003, .014))); crowl = mth('MULTIPLY', mth('SUBTRACT', 1, lines(mth('ADD', z, mth('MULTIPLY', ax_, .25)), 620)), mth('MULTIPLY', crow, .5))
frown = mth('MULTIPLY', mth('MULTIPLY', gauss(nrmz(ax_, .0085, .0022)), gauss(nrmz(z, ez + .020, .010))), 1.1)
fold_ = mth('MULTIPLY', gauss(nrmz(mth('SUBTRACT', ax_, mth('MULTIPLY', mth('SUBTRACT', float(ez - H_ * .5), z), .55)), .0225, .0030)), gauss(nrmz(z, mz + H_ * .22, H_ * .32)))
age = c.get('lines', .7); wr = mth('MULTIPLY', mth('ADD', mth('ADD', forehead, crowl), mth('ADD', frown, mth('MULTIPLY', fold_, .9))), age)
pore = mth('MULTIPLY', mth('SUBTRACT', 1, mth('MINIMUM', mth('MULTIPLY', vor(1150), 2.1), 1)), notlip); fine = mth('MULTIPLY', vor(1250, 'DISTANCE_TO_EDGE'), .5); liplin = mth('MULTIPLY', mth('SUBTRACT', 1, lines(x, 1500)), lm)
hgt = mth('SUBTRACT', mth('ADD', mth('MULTIPLY', fine, .5), mth('MULTIPLY', noi(210, 9, .66), mth('ADD', .22, mth('MULTIPLY', isH, .28)))), mth('ADD', mth('MULTIPLY', pore, mth('ADD', .06, mth('MULTIPLY', isH, .34))), mth('ADD', mth('MULTIPLY', wr, 1.45), mth('MULTIPLY', liplin, .16))))
bp = nd('Bump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .0009; hgt = mth('ADD', mth('MULTIPLY', hgt, mth('ADD', .10, mth('MULTIPLY', isH, .90))), mth('MULTIPLY', mth('MULTIPLY', mth('SUBTRACT', 1, isH), mth('MINIMUM', vor(620, 'DISTANCE_TO_EDGE'), .25)), .5)); K.new(hgt, bp.inputs['Height']); K.new(bp.outputs[0], bs.inputs['Normal'])
colr = mix(mth('MULTIPLY', mth('MINIMUM', wr, 1), .24), colr, (.20, .09, .06)); colr = mix(mth('MULTIPLY', pore, mth('MULTIPLY', isH, .16)), colr, (.25, .12, .08)); colr = mix(mth('MULTIPLY', mth('SMOOTH_MIN', mth('MAXIMUM', mth('MULTIPLY', mth('SUBTRACT', noi(430, 7, .7), .52), 4), 0), 1, .1), mth('MULTIPLY', isH, .16)), colr, (.33, .10, .07)); colr = mix(mth('MULTIPLY', mth('SMOOTH_MIN', mth('MAXIMUM', mth('MULTIPLY', mth('SUBTRACT', noi(300, 7, .7, nd('NewGeometry').outputs['Position']), .55), 4), 0), 1, .1), mth('MULTIPLY', isH, .10)), colr, (.78, .60, .46)); K.new(colr, bs.inputs['Base Color'])
rgh = mth('SUBTRACT', mth('ADD', .50, mth('MULTIPLY', noi(420, 6, .7), mth('ADD', .03, mth('MULTIPLY', isH, .17)))), mth('ADD', mth('MULTIPLY', attr('nose'), .13), mth('MULTIPLY', lm, .14))); K.new(rgh, bs.inputs['Roughness'])
# new layout: the head gets most of the sheet
me = body.data; src = me.uv_layers[0]; src.name = 'mh'; dst = me.uv_layers.new(name='game'); K.new(nd('UVMap', uv_map='mh').outputs[0], img.inputs['Vector']); hs = {k_ for k_, i in enumerate(old) if i in fs}; me.uv_layers.active = dst; dst.active_render = True
bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
b0 = np.array([src.data[l].uv[:] for l in range(len(me.loops))]); lv = np.array([l.vertex_index for l in me.loops]); isH_ = np.isin(lv, list(hs))
def pack(sel, x0, y0, x1, y1):
    q_ = b0[sel]; lo, hi = q_.min(0), q_.max(0); s_ = min((x1 - x0) / (hi[0] - lo[0]), (y1 - y0) / (hi[1] - lo[1])); b0[sel] = (q_ - lo) * s_ + (x0, y0)
# split the sheet into islands; the face is cut free of the skull and takes two thirds of the page
uvk = {}; par = list(range(len(b0)))
def root(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for pg in me.polygons:
    ls = list(pg.loop_indices)
    for l in ls: par[root(l)] = root(ls[0]); ky = (int(lv[l]), round(b0[l][0], 5), round(b0[l][1], 5)); par[root(l)] = root(uvk.setdefault(ky, l))
comp = np.array([root(l) for l in range(len(b0))]); co_ = P[old]; tip = int(np.argmin(np.where(np.isin(np.arange(len(old)), list(hs)), co_[:, 1], 9))); main = comp[np.where(lv == tip)[0][0]]
hc_ = co_[[k_ for k_ in hs]]; ymid = hc_[:, 1].min() + .115; face_ = np.zeros(len(b0), bool)
for pg in me.polygons:
    ls = list(pg.loop_indices); m_ = co_[lv[ls]].mean(0)
    if comp[ls[0]] == main and m_[1] < ymid and mz - .075 < m_[2] < ez + .085 and abs(m_[0]) < .078: face_[ls] = True
pack(face_, .004, .004, .685, .996); back = (comp == main) & ~face_; pack(back, .692, .50, .996, .996)
rest = [comp == k_ for k_ in set(comp) if k_ != main]; ishand = [lv[np.where(r_)[0][0]] not in hs for r_ in rest]
for r_, h_ in zip(rest, ishand):
    if not h_: b0[r_] *= .38
ext = [np.ptp(b0[r_], axis=0) for r_ in rest]; order = sorted(range(len(rest)), key=lambda i: -ext[i][1]); sc_ = 6.
while True:
    x_, y_, hh, spots = .692, .006, 0, {}
    for i in order:
        w_, h_ = ext[i] * sc_
        if x_ + w_ > .996: x_, y_, hh = .692, y_ + hh + .008, 0
        if x_ + w_ > .996: y_ = 9
        spots[i] = (x_, y_); x_ += w_ + .008; hh = max(hh, h_)
    if y_ + hh < .494: break
    sc_ *= .96
for i, (x_, y_) in spots.items(): b0[rest[i]] = (b0[rest[i]] - b0[rest[i]].min(0)) * sc_ + (x_, y_)
log('sheet: face', np.ptp(b0[face_], axis=0).round(2), 'islands', len(rest), 'scale', round(sc_, 2))
S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.cycles.device = 'CPU'; S.render.bake.margin = 10
dst.data.foreach_set('uv', b0.astype('f4').ravel()); SZ = 2048 if c.get('hem') else 3072; tn = nd('TexImage'); os.makedirs(R + '/art/models', exist_ok=True); maps = {}
for nm, typ, cs in (('col', 'DIFFUSE', 'sRGB'), ('nor', 'NORMAL', 'Non-Color'), ('rgh', 'ROUGHNESS', 'Non-Color')):
    im = bpy.data.images.new(f'{who}_{nm}', *([min(SZ, 2048)] * 2 if nm == 'rgh' else [SZ] * 2)); im.colorspace_settings.name = cs; tn.image = im; N.active = tn; tn.select = True; kw = dict(pass_filter={'COLOR'}) if nm == 'col' else {}
    bpy.ops.object.bake(type=typ, use_clear=True, **kw); maps[nm] = im
log('baked'); me.uv_layers.remove(me.uv_layers['mh'])
gm = bpy.data.materials.new('skinGame'); gm.use_nodes = True; n2 = gm.node_tree; b2 = n2.nodes['Principled BSDF']
for nm in maps:
    i_ = n2.nodes.new('ShaderNodeTexImage'); i_.image = maps[nm]
    if nm == 'col': n2.links.new(i_.outputs[0], b2.inputs['Base Color'])
    if nm == 'nor': q_ = n2.nodes.new('ShaderNodeNormalMap'); n2.links.new(i_.outputs[0], q_.inputs['Color']); n2.links.new(q_.outputs[0], b2.inputs['Normal'])
    if nm == 'rgh': n2.links.new(i_.outputs[0], b2.inputs['Roughness'])
me.materials[0] = gm
def simple(o, name, tex, rough, alpha):
    k = bpy.data.materials.new(name); k.use_nodes = True; n = k.node_tree; b = n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough; i = n.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(tex); n.links.new(i.outputs[0], b.inputs['Base Color'])
    if alpha: n.links.new(i.outputs[1], b.inputs['Alpha'])
    o.data.materials.clear(); o.data.materials.append(k)
def dtex(f): t = open(f).read(); return os.path.join(os.path.dirname(f), [l.split(None, 1)[1].strip() for l in t.splitlines() if l.startswith('diffuseTexture')][0])
simple(parts['Eyes'], 'eyes', dtex(f"{A}eyes/materials/{c['eyes']}.mhmat"), .12, True); simple(parts['Eyebrows'], 'brows', dtex(f"{A}eyebrows/{c['brow']}/{c['brow']}.mhmat"), .7, True); simple(parts['Eyelashes'], 'lashes', dtex(A + 'eyelashes/eyelashes02/eyelashes02.mhmat'), .7, True); simple(parts['Teeth'], 'teeth', dtex(A + 'teeth/teeth_base/teeth.mhmat'), .3, False)
for n_, o in parts.items():
    for md in list(o.modifiers):
        if md.type != 'ARMATURE': o.modifiers.remove(md)

# ---------- expressions on skin, brows, lashes and beard
def morphs(o, D):
    o.shape_key_add(name='Basis'); q_ = coords(o.data)
    for nm, d in D.items():
        kb = o.shape_key_add(name=nm, from_mix=False); kb.value = 0; kb.data.foreach_set('co', (q_ + d).astype('f4').ravel())
morphs(body, {k_: v[old] for k_, v in FX.items()})
def follow(pts_):
    idx = np.empty((len(pts_), 4), int); w_ = np.empty((len(pts_), 4)); cache = {}
    for i, p in enumerate(pts_):
        key = tuple(np.round(p, 5)); r = cache.get(key)
        if r is None: r = cache[key] = kd.find_n(p, 4)
        idx[i] = [a[1] for a in r]; w_[i] = [1 / (a[2] + 1e-4) for a in r]
    w_ /= w_.sum(1, keepdims=True); return lambda d: (d[idx] * w_[..., None]).sum(1)
for o, r in [(parts['Eyebrows'], None), (parts['Eyelashes'], None)] + [(bpy.data.objects[n_], r) for n_, r in ROOTS.items()]:
    f = follow(coords(o.data) if r is None else r); D = {k_: f(v) for k_, v in FX.items() if r is None or k_ in ('open', 'snarl', 'smile')}; morphs(o, {k_: d for k_, d in D.items() if abs(d).max() > 2e-4})
log('morphs')
body.name = 'body'
for n_, o in parts.items(): o.name = n_.lower()
# join by material so the game draws each person in a handful of calls
groups = {}
for o in list(S.objects):
    if o.type == 'MESH' and not o.data.shape_keys and o.name != 'body': groups.setdefault(o.data.materials[0].name, []).append(o)
for n_, l in groups.items():
    if len(l) > 1:
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in l]; bpy.context.view_layer.objects.active = l[0]; bpy.ops.object.join()
    l[0].name = n_
for o in list(S.objects):
    if o.type not in ('MESH', 'ARMATURE'): bpy.data.objects.remove(o)
rig.name = who; log('tris', sum(len(p.vertices) - 2 for o in S.objects if o.type == 'MESH' for p in o.data.polygons))
bpy.ops.export_scene.gltf(filepath=f'{R}/art/models/{who}.glb', export_format='GLB', export_image_format='WEBP', export_image_quality=92, export_animations=False, export_morph_normal=False, export_apply=False, export_yup=True)
log('exported', os.path.getsize(f'{R}/art/models/{who}.glb') // 1024, 'KB')
if 'preview' in argv:
    S.cycles.samples = 24; S.cycles.use_denoising = True; f = np.array([0, head.head_local.y, ez - .05])
    def light(loc, e, size, col):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = size; l.color = col; o = bpy.data.objects.new('l', l); S.collection.objects.link(o); o.location = Vector(f) + Vector(loc); o.rotation_euler = (Vector(f) - o.location).to_track_quat('-Z', 'Y').to_euler()
    light((-1, -1.1, -.1), 24, .35, (1, .6, .3)); light((1.2, .8, .6), 34, .5, (.5, .65, 1)); light((.7, -1.6, .5), 9, 1, (.8, .86, 1))
    S.world = S.world or bpy.data.worlds.new('w'); S.world.use_nodes = True; S.world.node_tree.nodes['Background'].inputs[0].default_value = (.012, .014, .02, 1)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(cam); S.camera = cam; S.render.resolution_x = 560; S.render.resolution_y = 640
    for nm, off, lens, at in (('face', (.18, -1.2, .02), 78, (0, 0, .02)), ('bust', (-.35, -2.4, .0), 60, (0, 0, -.30))):
        cam.data.lens = lens; cam.location = Vector(f) + Vector(off); cam.rotation_euler = (Vector(f) + Vector(at) - cam.location).to_track_quat('-Z', 'Y').to_euler(); S.render.filepath = f'{R}/blender/cache/shots/{who}_{nm}.png'; bpy.ops.render.render(write_still=True)
    log('previewed')

# ---------- the crowd: a light copy of this soldier, walking, running and waiting, stored as moving vertices
if c.get('hem'):
    import json
    bpy.ops.object.select_all(action='DESELECT'); LOW = {'platesteel': 2500, 'steel': 420, 'cloth': 900, 'trousers': 420, 'boots': 420, 'maskiron': 300, 'skinGame': 260, 'brass': 200, 'belt': 60}; keep = []
    for o in list(S.objects):
        if o.type != 'MESH': continue
        n_ = o.data.materials[0].name
        if o.data.shape_keys: o.shape_key_clear()
        if n_.startswith('fur#'):
            bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); isl = 14; [setattr(v, 'tag', (v.index // isl) % 7 == 0) for v in bm.verts]; bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.tag], context='VERTS'); bm.to_mesh(o.data); bm.free(); keep.append(o); continue
        if n_ not in LOW: bpy.data.objects.remove(o); continue
        T_ = sum(len(p.vertices) - 2 for p in o.data.polygons); md = o.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, LOW[n_] / T_); bpy.context.view_layer.objects.active = o
        while o.modifiers[0] != md: bpy.ops.object.modifier_move_up(modifier=md.name)
        bpy.ops.object.modifier_apply(modifier=md.name); keep.append(o)
    # A fist holds a shaft across the palm, along the line of the knuckles. GK is that line (towards the thumb), GC the middle of the closed hand.
    FN_ = ('index', 'middle', 'ring', 'pinky'); GK = {q_: (bones[f'index_01_{q_}'].head_local - bones[f'pinky_01_{q_}'].head_local).normalized() for q_ in 'lr'}; GC = {q_: sum((bones[f'{f_}_01_{q_}'].head_local + bones[f'{f_}_03_{q_}'].tail_local for f_ in FN_), Vector()) / 8 for q_ in 'lr'}
    k3 = GK['r']; kx = k3.cross(Vector((0, 0, 1))).normalized(); ky = k3.cross(kx); on_ = lambda x_, y_, t_: tuple(GC['r'] + kx * x_ + ky * y_ + k3 * t_); log('grip', [round(v_, 2) for v_ in k3], [round(v_, 2) for v_ in GC['r']])
    sp = tube('spear', [on_(0, 0, t_) for t_ in np.linspace(-1.0, 1.34, 5)], .014, mat('wood', '#4a3018', .8), 'hand_r', 6); tip = obj('tip', [on_(x_, y_, z_) for x_, y_, z_ in ((0, 0, 1.66), (.030, 0, 1.42), (0, .008, 1.42), (-.030, 0, 1.42), (0, -.008, 1.42), (0, 0, 1.32))], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 1), (5, 2, 1), (5, 3, 2), (5, 4, 3), (5, 1, 4)], mat('steel', '#c3c7cc'), False); skin_to(tip, 'hand_r'); keep += [sp, tip]
    [o.select_set(True) for o in keep]; bpy.context.view_layer.objects.active = keep[0]; SPN = len(sp.data.vertices) + len(tip.data.vertices); SPV = np.arange(SPN); keep.sort(key=lambda o: o in (sp, tip)); bpy.context.view_layer.objects.active = keep[0]; bpy.ops.object.join(); low = bpy.context.object; me = low.data; me.calc_loop_triangles(); nv = len(me.vertices); vm = np.zeros((nv, 4), 'f4'); vm[:, :3] = .1
    for p_ in me.polygons:
        k = me.materials[p_.material_index]; b_ = k.node_tree.nodes['Principled BSDF']; col = b_.inputs['Base Color'].default_value[:3] if k.name != 'skinGame' else (.24, .13, .08)
        if k.name.startswith('skin'): col = (.24, .13, .08)
        for i in p_.vertices: vm[i] = (*col, b_.inputs['Metallic'].default_value)
    for i in SPV + (nv - SPN): vm[i, 3] += 2
    for p_ in me.polygons:  # nor a plume
        if me.materials[p_.material_index].name.startswith('fur'):
            for i in p_.vertices: vm[i, 3] = 2
    index = np.array([t.vertices[:] for t in me.loop_triangles], 'u4').ravel(); log('crowd mesh', nv, len(index) // 3)
    rest = {b.name: b.matrix_local.copy() for b in rig.data.bones}; L1 = {s: (rest['calf_' + s].translation - rest['thigh_' + s].translation).length for s in 'lr'}; L2 = {s: (rest['foot_' + s].translation - rest['calf_' + s].translation).length for s in 'lr'}; ank = {s: rest['foot_' + s].translation.copy() for s in 'lr'}; fdir = {s: rest['foot_' + s].to_3x3() @ Vector((0, 1, 0)) for s in 'lr'}
    pb = rig.pose.bones; [setattr(b, 'rotation_mode', 'QUATERNION') for b in pb]; upd = bpy.context.view_layer.update
    def spin(name, rx=0, ry=0, rz=0, move=(0, 0, 0)):
        """Rotate a bone about its own head in body axes: x = pitch (positive leans forward), z = turn."""
        b = pb[name]; upd(); mw = b.matrix.copy(); h_ = mw.translation.copy(); b.matrix = Matrix.Translation(h_ + Vector(move)) @ Euler((math.radians(rx), math.radians(ry), math.radians(rz))).to_matrix().to_4x4() @ Matrix.Translation(-h_) @ mw; upd()
    def leg(s, y, z, pitch):
        hp_ = pb['thigh_' + s].head.copy(); t_ = Vector((ank[s].x * .85, ank[s].y + y, z)); d_ = t_ - hp_; r_ = min(d_.length, (L1[s] + L2[s]) * .998); d_.normalize(); a_ = (L1[s] ** 2 - L2[s] ** 2 + r_ * r_) / (2 * r_); f_ = Vector((.10 if s == 'l' else -.10, -1, 0)); f_ = (f_ - f_.dot(d_) * d_).normalized(); kn_ = hp_ + d_ * a_ + f_ * math.sqrt(max(0, L1[s] ** 2 - a_ * a_)); aim('thigh_' + s, kn_ - hp_); aim('calf_' + s, hp_ + d_ * r_ - kn_); aim('foot_' + s, Euler((math.radians(pitch), 0, 0)).to_matrix() @ fdir[s])
    def spear(d, s='r'):
        b = pb['hand_' + s]; upd(); m3 = b.matrix.to_3x3(); now = (m3 @ rest['hand_' + s].to_3x3().inverted()) @ GK[s]; b.matrix = Matrix.Translation(b.matrix.translation) @ (now.rotation_difference(Vector(d).normalized()).to_matrix() @ m3).to_4x4(); upd()
    def held(s): upd(); return pb['hand_' + s].matrix @ rest['hand_' + s].inverted() @ GC[s]
    ss_ = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
    def gait(ph, stride, duty, lift, drop, bob, lean, arm, elbow_, kick, hold='low'):
        for b in pb: b.matrix_basis = Matrix.Identity(4)
        w_ = 2 * math.pi * ph; flight = math.cos(2 * w_ - 2 * math.pi * duty * (1 if duty > .5 else 1.0)); spin('pelvis', lean * .35, 2.2 * math.sin(w_), 7 * math.cos(w_) * (1 if kick < .2 else 1.4), (.016 * math.sin(w_), 0, -drop - bob * flight)); spin('spine_01', lean * .3, 0, -5 * math.cos(w_)); spin('spine_03', lean * .35, -1.5 * math.sin(w_), -8 * math.cos(w_)); spin('neck_01', -lean * .5, 0, 5 * math.cos(w_)); spin('head', -lean * .3 + 1.5 * math.sin(2 * w_), 0, 2 * math.cos(w_))
        A_ = stride * duty / 2
        for s, o_ in (('l', 0), ('r', .5)):
            q_ = (ph + o_) % 1
            if q_ < duty: u_ = q_ / duty; y = -A_ + 2 * A_ * u_; hl = ss_(.62, 1, u_); z = ank[s].z; pit = -14 * (1 - ss_(0, .16, u_)) * (1 if kick < .2 else .3) + 38 * hl
            else: u_ = (q_ - duty) / (1 - duty); e_ = u_ * u_ * (3 - 2 * u_); y = A_ - 2 * A_ * e_ + kick * math.sin(math.pi * u_) * (1 - u_); z = ank[s].z + lift * math.sin(math.pi * u_ ** .8) ** 1.2; pit = 38 * (1 - ss_(0, .5, u_)) + (26 if kick > .2 else 0) * math.sin(math.pi * u_) - 14 * ss_(.6, 1, u_) * (1 if kick < .2 else .3)
            # roll over the ball at push-off and over the heel at landing, so whatever touches the ground stays put
            Lp = .185 if pit > 0 else -.055; hp2 = ank[s].z + (.012 if pit > 0 else 0); th_ = math.radians(pit); dy_ = Lp * math.cos(th_) - hp2 * math.sin(th_) - Lp; dz_ = Lp * math.sin(th_) + hp2 * math.cos(th_) - hp2
            leg(s, y + dy_, z + dz_, pit)
        for s, sg in (('l', 1), ('r', -1)):
            if hold == 'tied':  # wrists roped together in front, so the arms can only hang and sway
                spin('upperarm_' + s, -14 + 3 * math.sin(2 * w_), 0, -sg * 10); spin('lowerarm_' + s, -44 + 4 * math.sin(2 * w_ + 1), 0, -sg * 34); continue
            lag = w_ - (.45 if kick < .2 else .15); sw = sg * math.cos(lag); k_ = .45 if s == 'r' else 1
            if hold == 'slope' and s == 'r': spin('upperarm_r', -12 + 4 * sw); spin('lowerarm_r', -96 + 4 * math.sin(2 * w_), 0, 10); continue
            if s == 'r': spin('upperarm_r', arm * sw * (.35 if kick < .2 else .30) + 4); spin('lowerarm_r', (-58 if kick < .2 else -20) + 3 * math.sin(2 * w_)); continue  # the arm with the spear hardly swings
            spin('upperarm_' + s, arm * sw * k_ + (6 if arm > 25 else 2)); spin('lowerarm_' + s, -elbow_ - max(0, -sg * math.cos(lag - .35)) * arm * .7 * k_ - (8 if s == 'r' else 0)); spin('hand_' + s, 0)
        spear((-.06, -.97, .16 + .05 * math.sin(2 * w_)) if kick > .2 else (-.05 + .02 * math.sin(w_), .62 + .03 * math.sin(2 * w_), .78) if hold == 'slope' else (-.02, -.16 + .03 * math.sin(w_), 1))
        if hold == 'tied': spin('neck_01', 14); spin('head', 16 + 3 * math.sin(w_), 0, 3 * math.sin(w_))
    def idle(ph):
        for b in pb: b.matrix_basis = Matrix.Identity(4)
        w_ = 2 * math.pi * ph; spin('pelvis', 0, 1.0 * math.sin(w_), 1.5 * math.sin(w_), (.018 * math.sin(w_), 0, -.012)); spin('spine_02', -.8 * math.sin(2 * w_)); spin('spine_03', -1.2 * math.sin(2 * w_), 0, -1.2 * math.sin(w_)); spin('head', 1.2 * math.sin(2 * w_ + 1), 0, 7 * math.sin(w_ + .6)); [leg(s, 0, ank[s].z, 0) for s in 'lr']; spin('upperarm_r', 4 + .6 * math.sin(w_)); spin('lowerarm_r', -60); spear((0, -.03, 1))
    def base():
        for b in pb: b.matrix_basis = Matrix.Identity(4)
    L3 = {s: (rest['lowerarm_' + s].translation - rest['upperarm_' + s].translation).length for s in 'lr'}; L4 = {s: (rest['hand_' + s].translation - rest['lowerarm_' + s].translation).length for s in 'lr'}
    def hand(s, p, pole):
        """Put a wrist at a place; the elbow goes where the pole points."""
        a = pb['upperarm_' + s].head.copy(); d_ = Vector(p) - a; r_ = max(.12, min(d_.length, (L3[s] + L4[s]) * .995)); d_.normalize(); k_ = (L3[s] ** 2 - L4[s] ** 2 + r_ * r_) / (2 * r_); f_ = Vector(pole); f_ = (f_ - f_.dot(d_) * d_).normalized(); e_ = a + d_ * k_ + f_ * math.sqrt(max(0, L3[s] ** 2 - k_ * k_)); aim('upperarm_' + s, e_ - a); aim('lowerarm_' + s, a + d_ * r_ - e_)
    def curve(keys, t, loop=True):
        """A smooth line through the key poses. Slopes are limited, so nothing swings past a pose and back."""
        n = len(keys); T_ = [k[0] for k in keys]; V_ = [np.array(k[1], 'f8') for k in keys]
        if loop: t %= 1; T_ = [T_[-1] - 1] + T_ + [T_[0] + 1, T_[1] + 1]; V_ = [V_[-1]] + V_ + [V_[0], V_[1]]; T_ = [T_[-3] - 1 if n > 1 else T_[0]] + T_[1:]
        t = min(max(t, T_[0]), T_[-1]); i_ = max(0, min(len(T_) - 2, int(np.searchsorted(T_, t, 'right')) - 1)); s_ = lambda a: (V_[a + 1] - V_[a]) / (T_[a + 1] - T_[a])
        def m_(a):
            if not loop and a in (0, len(T_) - 1): return V_[a] * 0
            if a == 0 or a == len(T_) - 1: return s_(min(a, len(T_) - 2))
            p_, q_ = s_(a - 1), s_(a); return np.where(p_ * q_ > 0, 2 * p_ * q_ / np.where(p_ * q_ > 0, p_ + q_, 1), 0)
        h = T_[i_ + 1] - T_[i_]; u = (t - T_[i_]) / h; return (2 * u ** 3 - 3 * u * u + 1) * V_[i_] + (u ** 3 - 2 * u * u + u) * h * m_(i_) + (3 * u * u - 2 * u ** 3) * V_[i_ + 1] + (u ** 3 - u * u) * h * m_(i_ + 1)
    # One exchange. Two men play it half a turn apart, so each thrust meets the other man's parry. Every move starts in the feet and hips and reaches the hands last.
    DU = dict(
        hip=[(0, (0, .02, -.11)), (.09, (.015, .05, -.12)), (.17, (.02, .13, -.15)), (.255, (-.01, -.27, -.20)), (.30, (-.01, -.28, -.21)), (.42, (0, -.03, -.13)), (.52, (-.015, .03, -.11)), (.62, (0, .05, -.12)), (.70, (.03, .17, -.13)), (.79, (.05, .19, -.14)), (.90, (.02, .06, -.12))],  # side, back, down
        tw=[(0, (5, -20, 5, -10)), (.09, (4, -22, 4, -12)), (.17, (1, -32, 1, -20)), (.255, (15, 4, 13, 18)), (.30, (16, 6, 14, 20)), (.42, (7, -14, 7, -4)), (.52, (5, -20, 5, -10)), (.62, (4, -20, 3, -10)), (.70, (-1, -8, -3, 8)), (.79, (0, -2, -1, 14)), (.90, (4, -16, 4, -6))],  # hips: pitch, turn; chest: pitch, turn
        lf=[(0, (-.32, 0)), (.16, (-.32, 0)), (.245, (-.64, 0)), (.33, (-.64, 0)), (.42, (-.34, 0)), (.64, (-.34, 0)), (.72, (-.22, 0)), (.84, (-.22, 0)), (.93, (-.32, 0))],
        rf=[(0, (.34, 0)), (.33, (.34, 0)), (.60, (.34, 0)), (.69, (.50, 0)), (.86, (.50, 0)), (.95, (.34, 0))],
        rh=[(0, (-.20, .05, 1.02)), (.09, (-.21, .08, 1.03)), (.17, (-.25, .24, 1.09)), (.25, (-.10, -.52, 1.17)), (.295, (-.09, -.54, 1.14)), (.40, (-.19, -.04, 1.05)), (.52, (-.20, .05, 1.02)), (.63, (-.20, .06, 1.04)), (.72, (-.12, .02, 1.20)), (.79, (-.05, .04, 1.23)), (.90, (-.18, .05, 1.07))],
        sd=[(0, (.10, -1, .17)), (.09, (.13, -1, .21)), (.17, (.10, -1, .08)), (.25, (.05, -1, .04)), (.295, (-.13, -1, .15)), (.40, (.04, -1, .22)), (.52, (.10, -1, .17)), (.63, (.18, -1, .10)), (.725, (-.36, -1, .46)), (.79, (-.58, -1, .52)), (.90, (.02, -1, .24))])
    def fight(ph):
        base(); hx, hy, hz = curve(DU['hip'], ph); pp, py, _, _ = curve(DU['tw'], ph); _, _, cp, cy = curve(DU['tw'], ph - .012); w_ = 2 * math.pi * ph; br = math.sin(4 * w_)
        spin('pelvis', pp, 0, py, (hx, hy, hz + .006 * br)); spin('spine_01', cp * .4, 0, cy * .4); spin('spine_02', cp * .3, 0, cy * .3); spin('spine_03', cp * .3 + 1.2 * br, 0, cy * .3)
        for b, f in (('neck_01', .42), ('head', .46)): spin(b, -(pp + cp) * f, 0, -(py + cy) * f)  # his eyes never leave the other man
        for s, k in (('l', 'lf'), ('r', 'rf')):
            y = curve(DU[k], ph)[0]; v = abs(curve(DU[k], ph + .008)[0] - curve(DU[k], ph - .008)[0]) / .016; up_ = math.tanh(v / 2.2); back = max(0, y - hy - .22) * 70; leg(s, y, ank[s].z + .055 * up_ + .0012 * back, back - 8 * up_ * (s == 'l'))
        p = Vector(curve(DU['rh'], ph - .02)); d = Vector(curve(DU['sd'], ph - .028)).normalized(); hand('r', p, (-.8, .7, -.5)); spear(d); on = held('r') + d * .44; hand('l', on, (.7, .1, -1)); spear(d, 'l'); hand('l', on - (held('l') - pb['hand_l'].head), (.7, .1, -1)); spear(d, 'l')  # both fists close on the same shaft
    FA = dict(  # struck in the chest, a step back, the knees go, and he comes down on his face
        hip=[(0, (.05, .16, -.13)), (.10, (.03, .27, -.10)), (.24, (0, .24, -.17)), (.42, (.02, .12, -.44)), (.56, (.03, .02, -.52)), (.76, (.03, -.16, -.70)), (.86, (.03, -.20, -.765)), (1, (.03, -.20, -.77))],
        tw=[(0, (0, -4, 0, 10)), (.10, (-8, -12, -20, -10)), (.24, (4, 6, -12, -4)), (.42, (6, 16, 6, 8)), (.56, (20, 20, 16, 10)), (.76, (74, 20, 12, 8)), (.86, (86, 18, 3, 4)), (1, (86, 18, 2, 4))],
        nk=[(0, (0, 0)), (.10, (-22, 4)), (.24, (18, 8)), (.42, (26, 14)), (.56, (22, 18)), (.76, (-14, 26)), (.86, (-4, 34)), (1, (-2, 36))],
        lf=[(0, (-.22, 0)), (.20, (-.20, 0)), (.42, (.12, 0)), (.56, (.34, .02)), (.80, (.58, .03)), (1, (.62, .03))], rf=[(0, (.48, 0)), (.14, (.62, 0)), (.42, (.56, .02)), (.56, (.50, .03)), (.80, (.66, .02)), (1, (.70, .02))], ft=[(0, (0, 14)), (.14, (0, 26)), (.42, (44, 52)), (.56, (66, 70)), (.80, (78, 80)), (1, (80, 82))],
        ur=[(0, (-.25, -.3, -.9)), (.12, (-.8, -.4, -.1)), (.42, (-.45, -.2, -.85)), (.62, (-.5, -.55, -.7)), (.82, (-.75, -.66, -.10)), (1, (-.76, -.64, -.05))], lr=[(0, (-.1, -.9, .1)), (.14, (-.4, -.6, .6)), (.42, (-.1, -.6, -.7)), (.62, (-.1, -.8, -.5)), (.82, (-.1, -.99, -.06)), (1, (-.1, -.99, -.03))],
        ul=[(0, (.3, -.4, -.85)), (.12, (.75, -.45, .15)), (.42, (.2, -.45, -.85)), (.62, (.45, -.5, -.7)), (.82, (.85, .30, -.12)), (1, (.86, .34, -.08))], ll=[(0, (-.3, -.9, .1)), (.14, (.1, -.7, .7)), (.42, (-.75, -.4, .2)), (.62, (.1, -.5, -.85)), (.82, (.25, .95, -.06)), (1, (.25, .95, -.04))],
        sd=[(0, (-.5, -1, .5)), (.2, (-.8, -.7, .7)), (.5, (-1, -.35, .10)), (.8, (-1, -.2, .0)), (1, (-1, -.2, 0))])
    def fall(ph):
        c_ = lambda k, d=0: curve(FA[k], ph - d, False); base(); hx, hy, hz = c_('hip'); pp, py, _, _ = c_('tw'); _, _, cp, cy = c_('tw', .015); np_, ny_ = c_('nk', .025); spin('pelvis', pp, 0, py, (hx, hy, hz)); spin('spine_01', cp * .5, 0, cy * .5); spin('spine_03', cp * .5, 0, cy * .5); spin('neck_01', np_ * .5, 0, ny_ * .5); spin('head', np_ * .5, 0, ny_ * .5); pl, pr = c_('ft')
        for s, k, p_ in (('l', 'lf', pl), ('r', 'rf', pr)): y, z = c_(k); leg(s, y, ank[s].z + z, p_)
        for s in 'rl': aim('upperarm_' + s, c_('u' + s, .02)); aim('lowerarm_' + s, c_('l' + s, .035))
        spear(c_('sd', .03))
    def die(ph):  # struck, knees go, the weapon leaves the hand
        base(); a_, b_ = ss_(0, .22, ph), ss_(.15, .95, ph); spin('pelvis', -8 * a_ + 20 * b_, 8 * b_, 26 * b_, (.05 * b_, .10 * a_, -.02 - .46 * b_)); spin('spine_01', -12 * a_ + 24 * b_, 5 * b_, 8 * b_); spin('spine_03', -20 * a_ + 34 * b_, -8 * b_, 20 * a_); spin('neck_01', -22 * a_ + 34 * b_, 10 * b_); spin('head', -14 * a_ + 24 * b_, 12 * b_, 18 * b_)
        leg('l', -.18 * b_, ank['l'].z, 0); leg('r', .30 * b_, ank['r'].z + .05 * b_, 34 * b_)
        spin('upperarm_r', -30 * a_ + 14 * b_, 48 * a_ - 18 * b_); spin('lowerarm_r', -40 * a_); spin('upperarm_l', -46 * a_ + 40 * b_, -54 * a_ + 24 * b_); spin('lowerarm_l', -62 * a_ + 26 * b_); spear((-.9 * b_ - .02, -.3 * b_, 1 - .95 * b_))
    def kneel(ph):  # sat back on his heels, wrists tied, head down, breathing fast and shallow
        base(); upd(); w_ = 2 * math.pi * ph; hz = pb['thigh_l'].head.z; spin('pelvis', 4 + 1.2 * math.sin(w_), 1.5 * math.sin(w_), 0, (.008 * math.sin(w_), .06, -(hz - .36))); spin('spine_01', 12 + 1.2 * math.sin(2 * w_)); spin('spine_03', 12 + 2.0 * math.sin(2 * w_), 0, 2 * math.sin(w_)); spin('neck_01', 16 - 2 * math.sin(2 * w_)); spin('head', 17 + 4 * math.sin(w_), 3 * math.sin(w_ + 1), 6 * math.sin(w_ + .5))
        for s, sg in (('l', 1), ('r', -1)):
            aim('thigh_' + s, Vector((sg * .20, -.80, -.62))); aim('calf_' + s, Vector((-sg * .08, 1, -.02))); aim('foot_' + s, Vector((-sg * .05, .95, .12)))
            spin('upperarm_' + s, -12 - 1.5 * math.sin(2 * w_), 0, -sg * 10); spin('lowerarm_' + s, -40, 0, -sg * 36)
    def ride(ph):  # knees out and forward, hips taking up the horse
        base(); w_ = 2 * math.pi * ph; spin('pelvis', 10 + 5 * math.sin(w_), 0, 0, (0, .03 * math.cos(w_), .035 * math.sin(w_))); spin('spine_01', 8 - 3 * math.sin(w_)); spin('spine_03', 6 - 4 * math.sin(w_), 0, 5); spin('neck_01', -14); spin('head', -6 - 2 * math.sin(w_))
        for s, sg in (('l', 1), ('r', -1)): aim('thigh_' + s, Vector((sg * .52, -.62, -.46))); aim('calf_' + s, Vector((sg * .02, .36, -.93))); aim('foot_' + s, Euler((math.radians(-6), 0, 0)).to_matrix() @ fdir[s])
        spin('upperarm_l', -28 + 6 * math.sin(w_)); spin('lowerarm_l', -52, 0, 12); spin('upperarm_r', -12 + 6 * math.sin(w_)); spin('lowerarm_r', -66); spear((-.08, -.42 + .05 * math.sin(w_), .90))
    W_ = dict(stride=1.30, duty=.63, lift=.070, drop=.040, bob=.020, lean=5, arm=22, elbow_=14, kick=.02)
    CL = {'walk': (32, 1.30, lambda p_: gait(p_, **W_)), 'run': (26, 2.45, lambda p_: gait(p_, 2.45, .36, .20, .085, .040, 17, 40, 74, .34)), 'idle': (12, 0, idle), 'fight': (60, 0, fight), 'fall': (32, 0, fall), 'ride': (12, 0, ride), 'march': (22, 1.36, lambda p_: gait(p_, **{**W_, 'stride': 1.36, 'lean': 7, 'arm': 26, 'hold': 'slope'})), 'trudge': (22, .92, lambda p_: gait(p_, .92, .68, .045, .065, .014, 15, 0, 0, .02, 'tied')), 'kneel': (14, 0, kneel)}; fr_P, fr_N, meta, st_ = [], [], {}, 0
    for nm, (F_, stride, fn_) in CL.items():
        meta[nm] = dict(start=st_, frames=F_, stride=stride); st_ += F_
        for fi in range(F_):
            fn_(fi / (F_ - 1 if nm == 'fall' else F_)); upd(); ev = low.evaluated_get(bpy.context.evaluated_depsgraph_get()); m2 = ev.to_mesh(); q = coords(m2); nn = np.empty(nv * 3, 'f4'); m2.vertices.foreach_get('normal', nn); nn = nn.reshape(-1, 3); body_ = np.setdiff1d(np.arange(nv), SPV + (nv - SPN)) if fi == 0 and nm == 'walk' else body_; q[:, 2] -= min(0, q[body_, 2].min() + .012) if nm in ('fight', 'fall') else 0; fr_P.append(q[:, [0, 2, 1]] * (1, 1, -1)); fr_N.append(nn[:, [0, 2, 1]] * (1, 1, -1)); ev.to_mesh_clear()
    PP = np.stack(fr_P).astype('f4'); NN = np.stack(fr_N).astype('f4'); lo, hi = PP.min((0, 1)), PP.max((0, 1)); meta.update(verts=nv, tris=len(index) // 3, rows=st_, lo=lo.tolist(), hi=hi.tolist()); qz = np.round((PP - lo) / (hi - lo) * 65535).astype('<u2'); qn = np.round(NN * 127).astype('i1')
    # how far a planted foot slides, once the body's own travel is added back: should be close to nothing
    sole = np.array([v.index for v in me.vertices if v.co.z < .05])
    for nm in ('walk', 'run'):
        a_, F_ = meta[nm]['start'], meta[nm]['frames']; Q = PP[a_:a_ + F_, sole]; step = meta[nm]['stride'] / F_; v_ = np.diff(Q[:, :, 2], axis=0) + step; low_ = (Q[1:, :, 1] < .008) & (Q[:-1, :, 1] < .008); log('slide', nm, 'mm/frame', round(float(np.abs(v_[low_]).mean() * 1000), 1) if low_.any() else 'none', 'contacts', int(low_.sum()), 'lowest', round(float(Q[:, :, 1].min()), 3))
    with open(f'{R}/art/models/crowd.bin', 'wb') as fh: fh.write(qz.tobytes()); fh.write(qn.tobytes()); fh.write(b'\0' * (-fh.tell() % 4)); meta['at_index'] = fh.tell(); fh.write(index.astype('<u4').tobytes()); meta['at_mat'] = fh.tell(); fh.write(vm.astype('<f4').tobytes())
    json.dump(meta, open(f'{R}/art/models/crowd.json', 'w')); log('crowd', os.path.getsize(f'{R}/art/models/crowd.bin') // 1024, 'KB')
    if 'preview' in argv:
        S.render.engine = 'CYCLES'; S.cycles.samples = 8; S.render.resolution_x = 300; S.render.resolution_y = 380; cam.data.lens = 38; cam.location = (3.6, -.6, 1.2); cam.rotation_euler = (Vector((0, -.1, 1.12)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); light((2.5, -1, .6), 90, 2, (1, .95, .9))
        for i, (fn_, p_) in enumerate([(fight, x_ / 10) for x_ in range(10)] + [(fight, .25), (fight, .75)] + [(fall, x_ / 7) for x_ in range(8)]): fn_(p_); upd(); S.render.filepath = f'{R}/blender/cache/shots/gait{i}.png'; bpy.ops.render.render(write_still=True)
