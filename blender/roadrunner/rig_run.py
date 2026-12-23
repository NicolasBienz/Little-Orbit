"""Rig the user's roadrunner and give it a real run cycle for the engine wheel.
    /tmp/bl/bin/python rig_run.py -- /tmp/rr/mesh.blend /tmp/rr/tex_fixed.png /tmp/rr/rig.glb [/tmp/rr/rig.blend]
(mesh.blend and tex_fixed.png come from prep.py mesh + fix_tex.py, see README.md.)

The model is one posed mesh made of hundreds of loose pieces, front leg reaching forward and back leg trailing. Here:
 - the two legs (orange pieces under the body) are slid so both join the body at one hip, under its middle;
 - a skeleton is fitted to the geometry: Body (root) → Neck → Head → Crest, Tail1 → Tail2, Wing.L/.R, and for each leg
   Thigh → Shin → Foot (the visible orange tube bends at a backward-pointing joint, like a real bird's ankle);
 - every vertex is weighted from its place in the model (legs by projection onto their own bone chain, blended at the
   joints; head, neck, crest, tail and wings by soft regions);
 - actions 'Run' (one stride, 24 frames) and 'Idle' (48 frames) are computed with two-bone IK in the side plane:
   in stance the foot lies flat on the wheel's curved tread (a circle: the game's wheel, in model units) and slides back
   at the tread's speed, rolls up onto its toes, curls through the swing and reaches forward toes-up to land again;
   the body bobs (lowest at mid-stance), the head holds steady against it, the tail and crest follow with a lag, the
   wings flutter a little. The feet never go below the tread.
Model units: Blender x = beak forward, z up, y across; 1 long. The wheel (game: radius .878 to the rung tops, centre .95
above the bird's group, bird at y .06, scale 1.6) → in model units centre (0, .556), radius .549."""
import bpy, sys, math, numpy as np
from mathutils import Matrix, Vector

a = sys.argv[sys.argv.index('--') + 1:]
BLEND, TEX, OUT = a[0], a[1], a[2]
SAVE = a[3] if len(a) > 3 else None
bpy.ops.wm.open_mainfile(filepath=BLEND)
o = bpy.data.objects['Roadrunner']; me = o.data
img = bpy.data.images.load(TEX); img.file_format = 'JPEG'
for n in me.materials[0].node_tree.nodes:
    if n.type == 'TEX_IMAGE': n.image = img
me.materials[0].name = 'Roadrunner'

RRS = 1.5                                        # the bird's scale in the game (RR_S)
WC = np.array([0.0, (.95 - .06) / RRS]); WR = .878 / RRS   # the tread circle (x, z) in model units
def floor_z(x): return WC[1] - math.sqrt(max(1e-6, WR * WR - x * x))
def floor_ang(x): return math.atan2(x, math.sqrt(max(1e-6, WR * WR - x * x)))   # slope of the tread there

# ---- vertex colours from the texture: the legs are the orange pieces under the body ----
V = np.array([v.co[:] for v in me.vertices], dtype=np.float64)
uvl = me.uv_layers.active.data; W, H = img.size; px = np.array(img.pixels[:], dtype=np.float32).reshape(H, W, 4)
C = np.zeros((len(V), 3))
for l in me.loops:
    u = uvl[l.index].uv; C[l.vertex_index] = px[min(H - 1, int(u[1] * H)), min(W - 1, int(u[0] * W)), :3]
orange = (C[:, 0] > C[:, 2] + .08) & (C[:, 0] > .25)
# loose pieces: a piece is a leg piece if most of it is orange and it lies low
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
comp = -np.ones(len(V), int); k = 0
for v in bm.verts:
    if comp[v.index] >= 0: continue
    st = [v]; comp[v.index] = k
    while st:
        q = st.pop()
        for e in q.link_edges:
            b = e.other_vert(q)
            if comp[b.index] < 0: comp[b.index] = k; st.append(b)
    k += 1
leg = np.zeros(len(V), bool)
for c in range(k):
    idx = np.where(comp == c)[0]; P = V[idx]
    warm = float((C[idx, 0] - C[idx, 2]).mean())
    if P[:, 0].min() > .27 and P[:, 2].min() > .25: continue          # the beak
    if (P[:, 2].min() < .16 and P[:, 2].max() < .235) or (P[:, 2].max() < .215 and warm > .02): leg[idx] = True
    elif P[:, 2].min() < .16: print('piece spans leg and body', len(idx), P.min(0).round(3), P.max(0).round(3))
# the thin speed streak left lying behind the bird (pale, flat, at the hip's height) goes
streak = np.zeros(len(V), bool)
for c in range(k):
    idx = np.where(comp == c)[0]; P = V[idx]
    if P[:, 0].max() < -.25 and np.ptp(P[:, 2]) < .01 and P[:, 2].mean() < .2: streak[idx] = True
print('streak verts', streak.sum())
front = leg & (V[:, 0] > .1); back = leg & (V[:, 0] <= .1)
print('leg verts', front.sum(), back.sum())
# slide both legs to one hip under the middle of the body
HIP = np.array([.08, .18])
V[front, 0] -= .10; V[back, 0] += .10
# longer legs: the model's are so short that nobody could see them run. Each is stretched along its own hip-to-ankle line, the foot carried along
LEGK = 1.75
for m_, rt, an in ((front, (.08, .17), (.225, .055)), (back, (.08, .185), (-.10, .155))):
    rt, an = np.array(rt), np.array(an); d_ = an - rt; t_ = np.clip(((V[m_][:, [0, 2]] - rt) @ d_) / (d_ @ d_), 0, 1)
    V[np.ix_(np.where(m_)[0], [0, 2])] += np.outer(t_, d_ * (LEGK - 1))
for i, v in enumerate(me.vertices): v.co = V[i]
me.update()

# ---- the skeleton (rest pose = the model's pose, legs as slid) ----
LEGS = {  # root, ankle, toe (x, z); y across
    'F': dict(m=front, y=float(V[front, 1].mean()), root=(.08, .17), ankle=(.225, .055), toe=(.385, .115)),
    'B': dict(m=back, y=float(V[back, 1].mean()), root=(.08, .185), ankle=(-.10, .155), toe=(-.21, .115)),
}
for L in LEGS.values():
    _r, _a = np.array(L['root']), np.array(L['ankle']); _d = (_a - _r) * (LEGK - 1); L['ankle'] = tuple(_a + _d); L['toe'] = tuple(np.array(L['toe']) + _d)
for L in LEGS.values():
    r, an = np.array(L['root']), np.array(L['ankle']); mid = (r + an) / 2
    # the joint sits a little behind the straight line (birds' ankles point backwards)
    d = an - r; nrm = np.array([-d[1], d[0]]); nrm /= np.linalg.norm(nrm)
    if nrm[0] > 0: nrm = -nrm
    L['mid'] = tuple(mid + nrm * .012)
arm = bpy.data.armatures.new('RRRig'); ao = bpy.data.objects.new('RRRig', arm); bpy.context.scene.collection.objects.link(ao)
bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
def P3(xz, y=.04): return Vector((xz[0], y, xz[1]))
def bone(name, h, t, par=None, conn=False):
    b = arm.edit_bones.new(name); b.head = h; b.tail = t; b.roll = 0
    if par: b.parent = arm.edit_bones[par]; b.use_connect = conn
    return b
bone('Body', P3((.08, .2)), P3((.22, .25)))
bone('Neck', P3((.22, .25)), P3((.31, .335)), 'Body', True)
bone('Head', P3((.31, .335)), P3((.43, .40)), 'Neck', True)
bone('Crest', P3((.27, .43)), P3((.17, .57)), 'Head')
bone('Tail1', P3((.0, .24)), P3((-.2, .32)), 'Body')
bone('Tail2', P3((-.2, .32)), P3((-.47, .42)), 'Tail1', True)
WY = float(np.median(V[(V[:, 2] > .2) & (V[:, 2] < .32) & (V[:, 0] > -.05) & (V[:, 0] < .22), 1]))
bone('Wing.L', Vector((.12, WY + .05, .27)), Vector((.06, WY + .2, .26)), 'Body')
bone('Wing.R', Vector((.12, WY - .05, .27)), Vector((.06, WY - .2, .26)), 'Body')
for s, L in LEGS.items():
    y = L['y']
    bone(f'Thigh.{s}', P3(L['root'], y), P3(L['mid'], y), 'Body')
    bone(f'Shin.{s}', P3(L['mid'], y), P3(L['ankle'], y), f'Thigh.{s}', True)
    bone(f'Foot.{s}', P3(L['ankle'], y), P3(L['toe'], y), f'Shin.{s}', True)
bpy.ops.object.mode_set(mode='OBJECT')
REST = {b.name: (np.array([b.head_local.x, b.head_local.z]), math.atan2(b.tail_local.z - b.head_local.z, b.tail_local.x - b.head_local.x),
                 (b.tail_local - b.head_local).length) for b in arm.bones}

# ---- weights ----
def ss(e0, e1, x): t = np.clip((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t)
Wt = {b.name: np.zeros(len(V)) for b in arm.bones}
x, y, z = V[:, 0], V[:, 1], V[:, 2]
body = ~leg
head = ss(.27, .31, x) * ss(.27, .31, z); neck = ss(.19, .23, x) * ss(.21, .25, z) * (1 - head)
crest = ss(.41, .46, z) * ss(.0, .05, x) * (1 - ss(.36, .4, x))
tail = ss(-.02, -.08, x) * ss(.2, .23, z); tail2 = tail * ss(-.17, -.26, x)
wing = ss(.075, .11, np.abs(y - WY)) * ss(.19, .22, z) * (1 - ss(.32, .35, z)) * (1 - ss(.22, .26, x)) * ss(-.08, -.03, x)
Wt['Head'] = body * head * (1 - crest); Wt['Crest'] = body * crest; Wt['Neck'] = body * neck * (1 - crest)
Wt['Tail2'] = body * tail2; Wt['Tail1'] = body * (tail - tail2)
Wt['Wing.L'] = body * wing * (y > WY); Wt['Wing.R'] = body * wing * (y <= WY)
rest = body * 1.0 - (Wt['Head'] + Wt['Crest'] + Wt['Neck'] + Wt['Tail1'] + Wt['Tail2'] + Wt['Wing.L'] + Wt['Wing.R'])
Wt['Body'] = np.clip(rest, 0, 1) * body
def seg_t(p, a, b):
    ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1); return t, np.linalg.norm(p - (a + np.outer(t, ab)), axis=1)
for s, L in LEGS.items():
    m = L['m']; P = V[m][:, [0, 2]]
    r, mi, an, to = map(np.array, (L['root'], L['mid'], L['ankle'], L['toe']))
    l1, l2 = np.linalg.norm(mi - r), np.linalg.norm(an - mi)
    t1, d1 = seg_t(P, r, mi); t2, d2 = seg_t(P, mi, an); t3, d3 = seg_t(P, an, to)
    # distance along the chain from the hip, from the nearest segment (the foot blob round the heel counts as foot)
    sA = np.where(d1 <= d2, t1 * l1, l1 + t2 * l2)
    footy = d3 < np.minimum(d1, d2) + .004
    sJ = np.where(footy, l1 + l2 + .03, sA)
    wF = ss(l1 + l2 - .012, l1 + l2 + .012, sJ)
    wT = (1 - ss(l1 - .025, l1 + .025, sJ)) * (1 - wF)
    wS = 1 - wT - wF
    for nm, w in ((f'Thigh.{s}', wT), (f'Shin.{s}', wS), (f'Foot.{s}', wF)):
        Wt[nm][m] += w
for nm, w in Wt.items():
    vg = o.vertex_groups.new(name=nm)
    for i in np.where(w > .002)[0]: vg.add([int(i)], float(w[i]), 'REPLACE')
if streak.any():
    bm2 = bmesh.new(); bm2.from_mesh(me); bm2.verts.ensure_lookup_table()
    bmesh.ops.delete(bm2, geom=[bm2.verts[i] for i in np.where(streak)[0]], context='VERTS'); bm2.to_mesh(me); bm2.free(); me.update()
    keep = ~streak; leg = leg[keep]; front = front[keep]; back = back[keep]
mod = o.modifiers.new('Armature', 'ARMATURE'); mod.object = ao; o.parent = ao

# each foot's shape in its own bone frame (u along the bone from the ankle, w square to it, upward): to keep it above the tread
FOOTPTS = {}
for s_, L in LEGS.items():
    an, to = np.array(L['ankle']), np.array(L['toe']); dd = (to - an) / np.linalg.norm(to - an); nn = np.array([-dd[1], dd[0]])
    m = L['m'] & (Wt[f'Foot.{s_}'] > .5); P = V[m][:, [0, 2]] - an
    FOOTPTS[s_] = np.stack([P @ dd, P @ nn], 1)[::3]
def clearance(ankle, phi, s_):
    c, sn = math.cos(phi), math.sin(phi); F = FOOTPTS[s_]
    pts = ankle + np.outer(F[:, 0], [c, sn]) + np.outer(F[:, 1], [-sn, c])
    return float((WR - np.hypot(pts[:, 0] - WC[0], pts[:, 1] - WC[1])).min())
# ---- the motion ----
def ik2(Hp, A, L1, L2):
    """hip Hp, ankle A (x,z) → knee position, the joint behind the hip-ankle line (a bird's ankle points back)"""
    d = A - Hp; dist = float(np.linalg.norm(d)); dist = min(max(dist, abs(L1 - L2) + 1e-4), L1 + L2 - 1e-4)
    ang = math.atan2(d[1], d[0]); al = math.acos(np.clip((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1))
    k1 = Hp + L1 * np.array([math.cos(ang + al), math.sin(ang + al)]); k2 = Hp + L1 * np.array([math.cos(ang - al), math.sin(ang - al)])
    return k1 if k1[0] < k2[0] else k2
def mat(head_xz, y, ang, name):
    """armature-space matrix for a bone: its rest orientation turned in the side plane so it points at angle ang"""
    b = arm.bones[name]; d = ang - REST[name][1]
    R = Matrix.Rotation(-d, 4, 'Y') @ b.matrix_local.to_3x3().to_4x4()
    R.translation = Vector((head_xz[0], y, head_xz[1])); return R
PB = ao.pose.bones
def pose_bone(name, M):
    PB[name].matrix = M; bpy.context.view_layer.update()
def key_all(f):
    for p in PB:
        p.keyframe_insert('rotation_quaternion', frame=f); p.keyframe_insert('location', frame=f)
for p in PB: p.rotation_mode = 'QUATERNION'
LY = {'F': .03, 'B': -.035}   # the legs a little apart, so they pass each other without touching

D, XF, XB = .42, .165, -.20   # stance share of the stride, where the foot lands and leaves (from the hip)
def settle(ankle, phi, s_, touch):
    """move the ankle along the line to the tread's centre until the foot clears it by .003 (stance: lies right on it)"""
    up = WC - ankle; up = up / np.linalg.norm(up)
    for _ in range(30):
        c = clearance(ankle, phi, s_)
        if c < .003 or (touch and c > .006): ankle = ankle + up * (.003 - c + (.0015 if touch else 0))
        else: break
    return ankle, phi
def foot_state(u, s, hip):
    """phase u of this leg → ankle (x, z) and foot angle"""
    Lf = REST[f'Foot.{s}'][2]; lift = .025 if s == 'F' else .022
    if u < D:
        k = u / D; xa = hip[0] + XF + (XB - XF) * k
        fa = floor_ang(xa + Lf * .5)
        ankle = np.array([xa, floor_z(xa) + lift]); phi = fa
        roll = ss(.72, 1.0, k)               # rolling up onto the toes before it leaves
        if roll > 0:
            toe = ankle + Lf * np.array([math.cos(phi), math.sin(phi)])
            phi = fa - roll * math.radians(48)
            ankle = toe - Lf * np.array([math.cos(phi), math.sin(phi)])
        return settle(ankle, phi, s, True)
    sw = (u - D) / (1 - D)
    e = sw * sw * (3 - 2 * sw)
    xa = hip[0] + XB + (XF - XB) * e
    h = .155 * math.sin(math.pi * min(1, sw ** .8))
    phi0 = floor_ang(hip[0] + XB) - math.radians(48)
    # curl: the toes fold down early in the swing, then reach forward and up to land toes-first
    curl = math.radians(-78) * math.sin(math.pi * min(1, sw / .7)) * (sw < .7)
    reach = math.radians(16) * ss(.55, .9, sw) * (1 - ss(.92, 1, sw))
    phi = phi0 * (1 - ss(0, .35, sw)) + curl + reach + floor_ang(hip[0] + XF) * ss(.9, 1, sw)
    ankle = np.array([xa, floor_z(xa) + .025 + h])
    return settle(ankle, phi, s, False)
def turn(name, up=0., yaw=0., roll=0.):
    """a bone turned from how it rests, in the bird's own space whatever its parent does: up (beak or tail tip rising), yaw (to its left), roll"""
    bpy.context.view_layer.update(); h = PB[name].head.copy(); b = arm.bones[name]
    M = (Matrix.Rotation(yaw, 3, 'Z') @ Matrix.Rotation(-up, 3, 'Y') @ Matrix.Rotation(roll, 3, 'X') @ b.matrix_local.to_3x3()).to_4x4(); M.translation = h
    PB[name].matrix = M; bpy.context.view_layer.update()
def legs(hip, feet):
    for s, (ankle, phi) in feet.items():
        L1, L2 = REST[f'Thigh.{s}'][2], REST[f'Shin.{s}'][2]; yy = LEGS[s]['y'] + LY[s]; knee = ik2(hip, ankle, L1, L2)
        pose_bone(f'Thigh.{s}', mat(hip, yy, math.atan2(*(knee - hip)[::-1]), f'Thigh.{s}'))
        pose_bone(f'Shin.{s}', mat(knee, yy, math.atan2(*(ankle - knee)[::-1]), f'Shin.{s}'))
        pose_bone(f'Foot.{s}', mat(ankle, yy, phi, f'Foot.{s}'))
RAD = math.radians
BH, BA, _ = REST['Body']; BY = arm.bones['Body'].head_local.y
def body(dx, dz, up, yaw=0., roll=0.):
    """the body moved and turned about its own root; returns where the hip is then"""
    M = (Matrix.Rotation(yaw, 3, 'Z') @ Matrix.Rotation(-up, 3, 'Y') @ Matrix.Rotation(roll, 3, 'X') @ arm.bones['Body'].matrix_local.to_3x3()).to_4x4()
    M.translation = Vector((BH[0] + dx, BY, BH[1] + dz)); pose_bone('Body', M); v = HIP - BH; c, sn = math.cos(up), math.sin(up)
    return np.array([BH[0] + dx + v[0] * c - v[1] * sn, BH[1] + dz + v[0] * sn + v[1] * c])
def pose_run(u):
    """one stride: the body bobs twice (lowest in mid-stance), leaning into it, the head steady, crest, tail and wings following a moment later"""
    w = 4 * math.pi; bob = -.020 * math.cos(w * (u - D / 2)); up = RAD(3 + 3 * math.sin(w * u)); hip = body(0, .105 + bob, up)
    turn('Neck', RAD(-2) - .3 * up); turn('Head', RAD(1.5) * math.sin(w * u - .6)); lag = w * (u - .12)
    turn('Crest', RAD(-6) + RAD(7) * math.sin(lag)); turn('Tail1', RAD(4) + RAD(6) * math.sin(lag + .6)); turn('Tail2', RAD(4) + RAD(9) * math.sin(lag + 1.2))
    for sg, wn in ((1, 'Wing.L'), (-1, 'Wing.R')): PB[wn].rotation_quaternion = Matrix.Rotation(RAD(12) * math.sin(w * u + .8), 4, 'Z').to_quaternion()
    legs(hip, {s: foot_state((u + off) % 1, s, hip) for s, off in (('F', 0.0), ('B', .5))})
IDLE = 7.0
def env(a, b, c, d, t): return ss(a, b, t) * (1 - ss(c, d, t))
def pose_idle(t):
    """standing: up on straight legs, chest raised, neck tall, breathing and shifting his weight. He looks round with quick bird's jerks and
    cocks his head (.7-2.2), flicks his tail up and lets it sink (2.3-3.7), preens his chest (3.7-5.1), shakes himself out (5.1-5.9), looks the other way"""
    tau = 2 * math.pi; br = math.sin(tau * t / IDLE * 3); sw = math.sin(tau * t / IDLE)
    look = env(.70, .82, 1.38, 1.48, t); tilt = env(.95, 1.08, 2.05, 2.2, t); look2 = env(1.38, 1.50, 2.08, 2.2, t)
    flick = ss(2.30, 2.44, t) * (1 - ss(2.62, 3.75, t)); pre = env(3.70, 4.05, 4.80, 5.10, t); nib = pre * math.sin(tau * 5.5 * t); shk = env(5.10, 5.20, 5.45, 5.90, t); wob = shk * math.sin(tau * 8 * t)
    oth = env(6.00, 6.10, 6.62, 6.76, t); antic = env(5.55, 5.7, 5.95, 6.05, t)
    up = RAD(27 + 1.2 * br - 9 * pre + 3 * flick)
    dz = .170 + .0035 * br - .010 * pre + .004 * shk; hip = body(-.030 + .008 * sw - .012 * pre, dz, up, RAD(3) * sw * .5 + RAD(5) * wob, RAD(9) * wob)
    turn('Neck', RAD(30 + 1.5 * br - 34 * pre + 6 * antic + 4 * oth), RAD(-20) * look + RAD(14) * look2 + RAD(24) * oth + RAD(16) * pre, RAD(6) * wob)
    turn('Head', RAD(2 - 112 * pre + 9 * nib + 4 * look), RAD(-52) * look + RAD(38) * look2 + RAD(58) * oth + RAD(8) * wob + RAD(30) * pre, RAD(20) * tilt * (1 if t < 1.43 else -1) + RAD(16) * wob)
    turn('Crest', RAD(-4 - 20 * flick - 14 * look2 - 16 * oth + 8 * pre + 2 * br), RAD(12) * wob); turn('Tail1', RAD(16 + 1.5 * br - 40 * flick + 5 * pre), RAD(10) * wob); turn('Tail2', RAD(14 + 2 * br - 58 * flick + 6 * pre), RAD(18) * wob)
    for sg, wn in ((1, 'Wing.L'), (-1, 'Wing.R')): PB[wn].rotation_quaternion = Matrix.Rotation(sg * RAD(2 * br) + sg * RAD(22) * shk * (.6 + .4 * math.sin(tau * 9 * t)), 4, 'Z').to_quaternion()
    feet = {}
    for s, x in (('F', .030), ('B', -.035)):
        xa = HIP[0] - .025 + x; ankle = np.array([xa, floor_z(xa) + .03]); feet[s] = settle(ankle, floor_ang(xa + .05), s, True)
    legs(hip, feet)
ao.animation_data_create()
def make_action(name, frames, fn, step=1):
    act = bpy.data.actions.new(name); ao.animation_data.action = act
    for f in range(0, frames + 1, step):
        fn(f % frames); key_all(f)
    act.use_fake_user = True
    tr = ao.animation_data.nla_tracks.new(); tr.name = name; tr.strips.new(name, 1, act)
    return act
make_action('Run', 24, lambda f: pose_run(f / 24))
make_action('Idle', int(IDLE * 24), lambda f: pose_idle(f / 24))
ao.animation_data.action = None
FRONT_K, BACK_K = front, back
# check: lowest point of each foot over the run, against the tread
ao.animation_data.action = bpy.data.actions['Run']
worst = 1
for f in range(0, 24):
    bpy.context.scene.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg); m2 = ev.to_mesh()
    P = np.array([v.co[:] for v in m2.vertices]); ev.to_mesh_clear()
    d = np.hypot(P[:, 0] - WC[0], P[:, 2] - WC[1]); pen = WR - d
    worst = min(worst, pen.min())
    if pen.min() < -.003: i = int(np.argmin(pen)); print('frame', f, 'through by', round(float(-pen.min()), 3), 'at', P[i].round(3), 'front' if FRONT_K[i] else 'back' if BACK_K[i] else 'other')
print('closest leg vertex to the tread (model units, >= 0 means never through it):', round(float(worst), 4))
ao.animation_data.action = None
if SAVE: bpy.ops.wm.save_as_mainfile(filepath=SAVE)
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); ao.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_image_format='JPEG', export_jpeg_quality=88,
                          export_skins=True, export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True)
print('wrote', OUT)
