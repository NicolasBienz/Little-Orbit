"""Primitive stone PICKAXE (same recipe as blender/make_axe.py): a branch haft split at the top, a long knapped stone spike
pushed through the split (point forward, drooping a little toward the hand, short blunt butt behind),
and a twisted plant-fibre rope lashed below, across (figure-eight X wraps) and above the head.
Everything is generated procedurally (geometry + PBR textures) and exported as models/pickaxe.glb.
Run:  /tmp/bl/bin/python blender/make_pickaxe.py  [outdir]
The rope mesh is one continuous tube whose rings are stored in wrapping order, so the game can
reveal it progressively (drawRange) and it really wraps on, instead of fading in."""
import bpy, math, os, sys
import numpy as np

OUT = sys.argv[-1] if len(sys.argv) > 1 and os.path.isdir(sys.argv[-1]) else "/tmp/pickaxe"
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
TAU = 2 * math.pi
rng = np.random.default_rng(41)

# ---------------------------------------------------------------- noise helpers
def tnoise(h, w, octaves, seed, fx=1, fy=1):
    """tileable sum of sines (wraps in both directions), 0..1"""
    g = np.random.default_rng(seed); y = np.arange(h)[:, None] / h; x = np.arange(w)[None, :] / w
    out = np.zeros((h, w), np.float32)
    for o in range(octaves):
        f = 2 ** o
        for _ in range(5):
            kx = g.integers(-f - 1, f + 2) * fx; ky = g.integers(-f - 1, f + 2) * fy
            out += np.sin(TAU * (kx * x + ky * y) + g.random() * TAU) / (o + 1) ** 0.9
    return (out - out.min()) / (out.max() - out.min())

def vnoise3(p, seed, freq):
    """cheap smooth 3D value-ish noise from summed sines, for geometry (-1..1)"""
    g = np.random.default_rng(seed); s = 0
    for i in range(6):
        d = g.normal(size=3); d /= np.linalg.norm(d)
        s = s + np.sin((p @ d) * freq * (1 + i * 0.7) + g.random() * TAU) / (1 + i * 0.6)
    return s / 2.2

def save_img(name, arr, color=True):
    arr = np.asarray(arr, np.float32)
    if arr.ndim == 2: arr = np.repeat(arr[..., None], 3, 2)
    h, w, _ = arr.shape
    img = bpy.data.images.new(name, w, h, alpha=False)
    if not color: img.colorspace_settings.name = 'Non-Color'
    rgba = np.ones((h, w, 4), np.float32); rgba[..., :3] = np.clip(arr, 0, 1)
    img.pixels.foreach_set(rgba[::-1].ravel()); img.filepath_raw = os.path.join(OUT, name + '.png'); img.file_format = 'PNG'; img.save()
    return img

def normal_from_height(hgt, strength, wrap=(True, True)):
    """tangent-space (OpenGL, +Y up) normal map; image row 0 = top = v=1"""
    hy = np.roll(hgt, -1, 0) - np.roll(hgt, 1, 0) if wrap[0] else np.gradient(hgt, axis=0) * 2
    hx = np.roll(hgt, -1, 1) - np.roll(hgt, 1, 1) if wrap[1] else np.gradient(hgt, axis=1) * 2
    nx = -hx * strength; ny = hy * strength   # rows grow downward = -v
    n = np.stack([nx, ny, np.ones_like(hgt)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return n * 0.5 + 0.5

def pbr(name, col, rough, nrm, nstr=1.0, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = save_img(name + '_col', col); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    r = nt.nodes.new('ShaderNodeTexImage'); r.image = save_img(name + '_rough', rough, False)
    sep = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(r.outputs['Color'], sep.inputs['Color']); nt.links.new(sep.outputs['Green'], b.inputs['Roughness'])
    n = nt.nodes.new('ShaderNodeTexImage'); n.image = save_img(name + '_nrm', nrm, False)
    nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstr
    nt.links.new(n.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = metal
    return m

def make_mesh(name, verts, faces, uvs, mat, smooth=True):
    """faces: list of index tuples; uvs: per-face-corner list matching faces"""
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces]); me.update()
    uvl = me.uv_layers.new(name='UV'); flat = [uv for f in uvs for uv in f]
    uvl.data.foreach_set('uv', np.asarray(flat, np.float32).ravel())
    me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); return ob

def tube_faces(nr, ns, u_of, v_of, closed=True):
    """grid of nr rings x ns sides -> quads; ring order is kept (needed for the rope reveal)"""
    F, UV = [], []
    for i in range(nr - 1):
        for j in range(ns):
            j2 = j + 1
            a, b = i * (ns + 1) + j, i * (ns + 1) + j2
            c, d = (i + 1) * (ns + 1) + j2, (i + 1) * (ns + 1) + j
            F.append((a, b, c, d)); UV.append([(u_of(i), v_of(j)), (u_of(i), v_of(j2)), (u_of(i + 1), v_of(j2)), (u_of(i + 1), v_of(j))])
    return F, UV

# ================================================================= HANDLE (a branch)
L = 0.62                  # haft length (m); z = 0 butt end, z = L top
ZC = 0.488                # centre of the stone head on the haft
SLOT = 0.0225             # width of the split the stone sits in

def h_center(z):
    return np.stack([0.007 * np.sin(z * 4.3 + 0.4) + 0.004 * np.sin(z * 11 + 1), 0.005 * np.sin(z * 6.1 + 2.1), z], -1)

KNOTS = [(0.155, 2.2, 0.0035), (0.31, -0.9, 0.0042), (0.40, 1.1, 0.003), (0.075, -2.4, 0.0025)]
STUB = (0.255, 2.75)      # cut-off side twig: height, angle

def h_radius(z, a):
    z = np.asarray(z, float); a = np.asarray(a, float)
    r = 0.0168 + 0.0022 * np.clip(z / 0.3, 0, 1) + 0.0062 * np.clip((z - 0.36) / 0.2, 0, 1) ** 1.5   # thickens toward the old fork
    r = r + 0.0009 * np.sin(z * 37 + a * 2) + 0.0006 * np.sin(a * 5 + z * 13) + 0.0004 * np.sin(z * 91 + a * 3)
    for zk, ak, s in KNOTS:
        da = np.angle(np.exp(1j * (a - ak)))
        r = r + s * np.exp(-((z - zk) / 0.011) ** 2 - (da / 0.45) ** 2)
    zs, as_ = STUB; da = np.angle(np.exp(1j * (a - as_)))
    r = r + 0.0045 * np.exp(-((z - zs) / 0.016) ** 2 - (da / 0.6) ** 2)                               # swelling where the twig grew
    r = r * np.where(z < 0.012, np.sqrt(np.clip(1 - ((0.012 - z) / 0.016) ** 2, 0.35, 1)), 1)         # bevelled, worn butt end
    r = r * np.where(z > L - 0.01, np.sqrt(np.clip(1 - ((z - (L - 0.01)) / 0.016) ** 2, 0.55, 1)), 1)
    return r

NZ, NA = 150, 28
zs = np.concatenate([np.linspace(0, 0.02, 8), np.linspace(0.024, L - 0.024, NZ - 16), np.linspace(L - 0.02, L, 8)])
angs = np.linspace(0, TAU, NA + 1)
Z, A = np.meshgrid(zs, angs, indexing='ij')
Rr = h_radius(Z, A)
C = h_center(zs)
V = np.zeros(Z.shape + (3,)); V[..., 0] = C[:, None, 0] + Rr * np.cos(A); V[..., 1] = C[:, None, 1] + Rr * np.sin(A); V[..., 2] = Z
hverts = V.reshape(-1, 3)
F, UV = tube_faces(len(zs), NA, lambda i: 0, lambda j: 0)
# UVs: u around (0..1), v along the haft (0..1)
UV = []
for i in range(len(zs) - 1):
    for j in range(NA):
        UV.append([(j / NA, zs[i] / L), ((j + 1) / NA, zs[i] / L), ((j + 1) / NA, zs[i + 1] / L), (j / NA, zs[i + 1] / L)])

# end caps (end grain) as fans, UV'd into their own material
def cap(ring_idx, centre, flip):
    i0 = len(hv_extra) + len(hverts)
    hv_extra.append(centre); f, uv = [], []
    for j in range(NA):
        a, b = ring_idx * (NA + 1) + j, ring_idx * (NA + 1) + j + 1
        f.append((i0, b, a) if not flip else (i0, a, b))
        ua, ub = angs[j], angs[j + 1]
        uv.append([(0.5, 0.5), (0.5 + 0.48 * np.cos(ub), 0.5 + 0.48 * np.sin(ub)), (0.5 + 0.48 * np.cos(ua), 0.5 + 0.48 * np.sin(ua))] if not flip
                  else [(0.5, 0.5), (0.5 + 0.48 * np.cos(ua), 0.5 + 0.48 * np.sin(ua)), (0.5 + 0.48 * np.cos(ub), 0.5 + 0.48 * np.sin(ub))])
    return f, uv
hv_extra = []
capF_top, capUV_top = cap(len(zs) - 1, C[-1] + np.array([0, 0, 0.0015]), False)
capF_bot, capUV_bot = cap(0, C[0] - np.array([0, 0, 0.0015]), True)

# ---- bark texture (u around = 256 px, v along = 1024 px), with the grip worn to bare wood
HB, WB = 1024, 256
vv = (np.arange(HB)[::-1] / HB)[:, None] * np.ones((1, WB)); uu = np.ones((HB, 1)) * (np.arange(WB) / WB)[None, :]
n1 = tnoise(HB, WB, 5, 1, 1, 1); n2 = tnoise(HB, WB, 4, 2); n3 = tnoise(HB, WB, 6, 3)
# young-branch bark: thin, smooth-ish with fine lengthwise fissures and lenticels (small horizontal dashes)
rn = tnoise(HB, WB, 6, 4, 3, 1)                                        # stretched along the branch
rn2 = tnoise(HB, WB, 5, 12, 5, 2)
ridged = 1 - np.abs(rn * 2 - 1); ridged2 = 1 - np.abs(rn2 * 2 - 1)
fiss = np.clip((ridged - 0.86) * 9, 0, 1) * (0.5 + 0.5 * tnoise(HB, WB, 3, 13)) + 0.6 * np.clip((ridged2 - 0.9) * 10, 0, 1)
fiss = np.clip(fiss, 0, 1)
lent = np.zeros((HB, WB), np.float32)
for _ in range(260):
    cy, cx = rng.integers(0, HB), rng.integers(0, WB); w = rng.integers(3, 8); lent[cy:cy + 2, (cx + np.arange(w)) % WB] = rng.uniform(.4, 1)
bark_h = 0.55 + 0.25 * n3 - 0.6 * fiss + 0.25 * lent
bark_c = np.array([0.255, 0.205, 0.158]) * (0.72 + 0.5 * n2[..., None]) * (0.9 + 0.2 * tnoise(HB, WB, 6, 14)[..., None])
bark_c = bark_c * (1 - 0.6 * fiss[..., None]) + np.array([0.52, 0.47, 0.38]) * 0.5 * lent[..., None]
grey = (tnoise(HB, WB, 3, 5) > 0.62)[..., None] * 0.45                                  # weathered grey patches
bark_c = bark_c * (1 - grey) + np.array([0.42, 0.40, 0.37]) * (0.8 + 0.3 * n3[..., None]) * grey
lich = np.clip((tnoise(HB, WB, 4, 6) - 0.78) * 6, 0, 1)[..., None] * (vv[..., None] > 0.3)
bark_c = bark_c * (1 - 0.7 * lich) + np.array([0.55, 0.6, 0.42]) * 0.7 * lich
# bare wood (under the bark): pale, with fine grain
grain = 0.5 + 0.5 * np.sin((uu * 2 + 0.08 * np.sin(vv * 40) + 0.6 * n1) * TAU * 9)
wood_c = np.array([0.55, 0.45, 0.34]) * (0.86 + 0.18 * grain[..., None]) * (0.9 + 0.15 * n2[..., None])
# grip zone: bark peeled and polished by hands, ragged edges
gz = (vv > 0.06) & (vv < 0.33)
edge = 0.03 * (tnoise(HB, WB, 4, 7) - .5) * 2
grip = np.clip(np.minimum((vv - 0.065 - edge) / 0.012, (0.325 + edge - vv) / 0.012), 0, 1)
grip = grip * (1 - 0.8 * (tnoise(HB, WB, 5, 8) > 0.8))                                  # a few bark islands left
handc = wood_c * (0.78 + 0.12 * n3[..., None]) * np.array([0.9, 0.86, 0.84])            # darkened by hands
col = bark_c * (1 - grip[..., None]) + handc * grip[..., None]
# split at the top: dark crack running down both sides along the stone's plane (angles 0 and pi)
for ac in (0.0, 0.5, 1.0):
    du = np.abs(uu - ac); crack = np.clip(1 - du / 0.012, 0, 1) * np.clip((vv - (ZC - 0.095) / L) / 0.02, 0, 1)
    col = col * (1 - 0.75 * crack[..., None]); bark_h = bark_h - 0.8 * crack
hgt = bark_h * (1 - grip) + (0.5 + 0.08 * grain) * grip
rough = 0.88 - 0.12 * n2 - 0.38 * grip + 0.08 * fiss          # polished grip is satin
M_BARK = pbr('PickBark', col, rough, normal_from_height(hgt, 4.0), 1.0)

# end grain (cut ends of haft and twig)
N = 256; x = (np.arange(N) + .5) / N * 2 - 1; X, Y = np.meshgrid(x, x); r = np.sqrt(X ** 2 + Y ** 2); a = np.arctan2(Y, X)
rr = r * (1 + 0.05 * np.sin(a * 3 + 1)) + 0.02 * (tnoise(N, N, 3, 9) - .5)
rings = (0.5 + 0.5 * np.sin(rr * TAU * 7)) ** 3
end_c = np.array([0.74, 0.58, 0.40]) * (1 - 0.28 * rings[..., None]) * (0.85 + 0.2 * tnoise(N, N, 4, 10)[..., None])
end_c = end_c * (1 - 0.6 * (r > 0.9)[..., None])                                       # bark rim
end_c = end_c * (1 - 0.5 * np.clip(1 - r / 0.08, 0, 1)[..., None])                     # pith
chop = 0.5 + 0.5 * np.sin((X * 0.6 + Y) * 50 + 5 * tnoise(N, N, 3, 11))                  # stone-tool cut facets
end_c = end_c * (0.9 + 0.1 * chop[..., None])
split = np.clip(1 - np.abs(Y) / 0.05, 0, 1)                                             # the split across the top
M_END = pbr('PickEndGrain', end_c * (1 - 0.7 * split[..., None]), 0.85 + 0.1 * rings, normal_from_height(0.4 * rings + 0.3 * chop - 0.8 * split, 3, (False, False)), 1)

handle = make_mesh('Handle', np.concatenate([hverts, np.array(hv_extra)]), F + capF_top + capF_bot, UV + capUV_top + capUV_bot, M_BARK)
handle.data.materials.append(M_END)
nb = len(F); mi = [0] * nb + [1] * (len(capF_top) + len(capF_bot))
handle.data.polygons.foreach_set('material_index', mi)

# ---- cut-off twig stub (separate mesh, same materials)
zs_, as_ = STUB
base = h_center(np.array([zs_]))[0]; d0 = np.array([np.cos(as_), np.sin(as_), 0.0])
dirv = d0 * 0.8 + np.array([0, 0, 0.6]); dirv /= np.linalg.norm(dirv)
ref = np.array([0, 0, 1.0]); s1 = np.cross(dirv, ref); s1 /= np.linalg.norm(s1); s2 = np.cross(dirv, s1)
NS_, NR_ = 12, 7
sv, sF, sUV = [], [], []
for i in range(NR_):
    t = i / (NR_ - 1); rad = 0.0072 * (1 - 0.18 * t); cen = base + dirv * (0.004 + 0.022 * t)
    for j in range(NS_ + 1):
        ang = j / NS_ * TAU; sv.append(cen + rad * (np.cos(ang) * s1 + np.sin(ang) * s2))
for i in range(NR_ - 1):
    for j in range(NS_):
        a_, b_ = i * (NS_ + 1) + j, i * (NS_ + 1) + j + 1; c_, d_ = b_ + NS_ + 1, a_ + NS_ + 1
        sF.append((a_, b_, c_, d_)); sUV.append([(j / NS_ * .3, .42 + i * .01), ((j + 1) / NS_ * .3, .42 + i * .01), ((j + 1) / NS_ * .3, .42 + (i + 1) * .01), (j / NS_ * .3, .42 + (i + 1) * .01)])
ci = len(sv); tip = base + dirv * 0.027; sv.append(tip + 0.0015 * dirv)
last = (NR_ - 1) * (NS_ + 1)
for j in range(NS_):
    sF.append((ci, last + j, last + j + 1)); a0, a1 = j / NS_ * TAU, (j + 1) / NS_ * TAU
    sUV.append([(.5, .5), (.5 + .45 * np.cos(a0), .5 + .45 * np.sin(a0)), (.5 + .45 * np.cos(a1), .5 + .45 * np.sin(a1))])
stub = make_mesh('Twig', sv, sF, sUV, M_BARK); stub.data.materials.append(M_END)
stub.data.polygons.foreach_set('material_index', [0] * (len(sF) - NS_) + [1] * NS_)

# ================================================================= STONE HEAD (knapped flint)
XB, XE = -0.058, 0.205            # blunt butt (behind the haft) .. the point
def s_b(u, top=1):   # half height (along the haft): fat where it sits in the split, tapering to a point; a bit lumpy (knapped by hand)
    b = 0.0235 * (1 - np.clip((u - 0.3) / 0.7, 0, 1) ** 1.7) + 0.0009 + 0.004 * np.exp(-((u - .27) / .12) ** 2)
    b = b * (1 + (0.06 * np.sin(u * 19 + 1.3) + 0.03 * np.sin(u * 43 + 0.4) if top > 0 else 0.05 * np.sin(u * 15 + 4.1) + 0.035 * np.sin(u * 37 + 2.2)) * np.clip(u * 4, 0, 1))
    b = b * (1.04 if top > 0 else 0.98)
    return b * np.sqrt(np.clip(1 - np.clip((0.07 - u) / 0.07, 0, 1) ** 2, 0.05, 1))
def s_a(u):   # half thickness: as thick as the split allows, tapering to the point
    a = 0.0112 * (1 - np.clip((u - 0.3) / 0.7, 0, 1) ** 1.6) + 0.0008 + 0.0015 * np.exp(-((u - .22) / .14) ** 2)
    return a * np.sqrt(np.clip(1 - np.clip((0.07 - u) / 0.07, 0, 1) ** 2, 0.05, 1))
P_SE = 2.3
DROOP = 0.030                     # the point bends down toward the hand, like a real pick
def droop(x):
    return -DROOP * np.clip(x / XE, 0, 1) ** 2.2
# flake scars in the (x, z) plane, per face: thinning flakes from both margins all along, fine retouch toward the point
def make_scars(seed):
    g = np.random.default_rng(seed); S = []
    for _ in range(22):
        x0 = g.uniform(-0.03, 0.19); top = g.random() < .5; u0 = (x0 - XB) / (XE - XB)
        bz = s_b(np.clip(u0, 0, 1)); z0 = (1 if top else -1) * bz * g.uniform(0.7, 1.15)
        S.append((x0, z0, g.uniform(0.014, 0.028) * (1.1 - 0.5 * np.clip(u0, 0, 1)), g.uniform(0.0018, 0.0036)))
    for _ in range(26):
        x0 = g.uniform(0.12, XE); u0 = (x0 - XB) / (XE - XB); bz = s_b(np.clip(u0, 0, 1))
        S.append((x0, g.choice([-1, 1]) * bz * g.uniform(.6, 1.1), g.uniform(0.005, 0.01), g.uniform(0.0006, 0.0013)))
    for _ in range(8):
        S.append((g.uniform(0.01, 0.14), g.uniform(-0.012, 0.012), g.uniform(0.012, 0.02), g.uniform(0.001, 0.002)))
    return np.array(S)
SCARS = {1: make_scars(5), -1: make_scars(9)}

def scar_field(x, z, side):
    """returns depth (max over scars), index of winning scar, gap to the runner-up (for ridges), distance ratio"""
    S = SCARS[side]; x = x[..., None]; z = z[..., None]
    d = np.sqrt((x - S[:, 0]) ** 2 + (z - S[:, 1]) ** 2) / S[:, 2]
    dep = S[:, 3] * np.clip(1 - d ** 2, 0, None) ** 0.45
    srt = np.sort(dep, -1); win = np.argmax(dep, -1)
    dr = np.take_along_axis(d, win[..., None], -1)[..., 0]
    return srt[..., -1], win, srt[..., -1] - srt[..., -2], dr

def stone_point(u, phi):
    """parametric surface: u along the head, phi around its cross-section"""
    a, b = s_a(u), s_b(u)
    c, s = np.cos(phi), np.sin(phi)
    b = np.where(s >= 0, s_b(u, 1), s_b(u, -1))
    y = a * np.sign(c) * np.abs(c) ** (2 / P_SE); z = b * np.sign(s) * np.abs(s) ** (2 / P_SE)
    x = XB + (XE - XB) * u
    side = np.where(c >= 0, 1, -1)
    face = np.abs(c) ** 0.6                        # flake scars live on the broad faces
    dep = np.zeros_like(u); gap = np.zeros_like(u); win = np.zeros_like(u, dtype=int); dr = np.ones_like(u)
    for sd in (1, -1):
        m = side == sd
        d_, w_, g_, r_ = scar_field(x[m], z[m], sd); dep[m] = d_; win[m] = w_; gap[m] = g_; dr[m] = r_
    dep = dep * face * np.clip((u - 0.06) / 0.2, 0, 1)            # butt keeps its rind
    y = y - np.sign(c) * np.minimum(dep, np.abs(y) * 0.85 + 0.0002)
    # gentle irregular lumpiness overall
    p = np.stack([x, y, z], -1); y = y + np.sign(c) * 0.0006 * vnoise3(p, 3, 160) * face
    z = z + droop(x)
    return np.stack([x, y, z], -1), dep, gap, win, dr, side

NU, NP = 110, 52
uu_ = np.concatenate([np.linspace(0, 0.04, 8)[:-1], np.linspace(0.04, 0.9, 80)[:-1], np.linspace(0.9, 1, 36)])
uu_ = uu_[:NU] if len(uu_) >= NU else uu_
pp_ = np.linspace(0, TAU, NP + 1)
U_, P_ = np.meshgrid(uu_, pp_, indexing='ij')
SP, _, _, _, _, _ = stone_point(U_, P_)
SP[..., 2] += ZC
sverts = SP.reshape(-1, 3)
sF, sUV = [], []
nu = len(uu_)
for i in range(nu - 1):
    for j in range(NP):
        a_, b_ = i * (NP + 1) + j, i * (NP + 1) + j + 1; c_, d_ = b_ + NP + 1, a_ + NP + 1
        sF.append((a_, d_, c_, b_)); sUV.append([(uu_[i], j / NP), (uu_[i + 1], j / NP), (uu_[i + 1], (j + 1) / NP), (uu_[i], (j + 1) / NP)])
# close the butt with a fan
ci = len(sverts); sverts = np.concatenate([sverts, [[XB - 0.0015, 0, ZC]]])
for j in range(NP):
    sF.append((ci, j, j + 1)); sUV.append([(0, .5), (0, j / NP), (0, (j + 1) / NP)])

# ---- flint texture in the same (u, phi) parameterisation: 768 (u) x 512 (phi)
TW, TH = 768, 512
tu = (np.arange(TW) + .5) / TW; tp = ((np.arange(TH)[::-1] + .5) / TH) * TAU
TU, TP = np.meshgrid(tu, tp)
_, dep, gap, win, dr, side = stone_point(TU, TP)
xyz, *_ = stone_point(TU, TP)
face = np.abs(np.cos(TP)) ** 0.6
chipped = np.clip(dep * 900, 0, 1) * face
f1 = tnoise(TH, TW, 5, 21); f2 = tnoise(TH, TW, 4, 22); f3 = tnoise(TH, TW, 6, 23)
# flint: dark grey-brown, mottled, with bands and some lighter speckle
band = 0.5 + 0.5 * np.sin((xyz[..., 0] * 90 + xyz[..., 2] * 40 + 4 * f1) * 1.0)
flint = np.array([0.215, 0.225, 0.235]) * (0.75 + 0.45 * f2[..., None]) + np.array([0.05, 0.05, 0.045]) * band[..., None]
flint = flint + np.array([0.05, 0.06, 0.07]) * (f3[..., None] > 0.72)
thin = np.clip(1 - s_a(TU) / 0.004, 0, 1)[..., None]                    # thin edge goes translucent honey-brown
flint = flint * (1 - 0.5 * thin) + np.array([0.40, 0.38, 0.34]) * 0.5 * thin
rip_f = 14 + (win % 5) * 2.5
ripples = (0.5 + 0.5 * np.sin(dr * rip_f + 5 * f1 + win)) * np.clip((f2 - .35) * 2.5, 0, 1) * np.clip(1 - dr, 0, 1)   # faint, broken conchoidal ripples
ridge = np.exp(-gap / 0.00018) * chipped                                # arrises between scars catch light
tone = (0.86 + 0.28 * ((win * 0.618 + (side > 0) * 0.3) % 1))[..., None]
flint = flint * (1 + (tone - 1) * chipped[..., None]) * (0.97 + 0.05 * ripples[..., None] * chipped[..., None]) + 0.07 * ridge[..., None]
# cortex: chalky rind where no flake has been taken (mostly at the butt and on the top/bottom)
cortex = np.clip((0.35 - chipped) * 3, 0, 1) * np.clip((0.45 - TU) / 0.25 + 0.6 * (1 - face), 0, 1)
cortex = np.clip(cortex + (f3 > 0.86) * (TU < 0.5) * 0.6, 0, 1) * np.clip((tnoise(TH, TW, 3, 24) - .2) * 3, 0, 1)
cort_c = np.array([0.50, 0.46, 0.38]) * (0.7 + 0.4 * f1[..., None]) * (1 - 0.3 * (tnoise(TH, TW, 7, 26)[..., None] > .55))
scol = flint * (1 - cortex[..., None]) + cort_c * cortex[..., None]
srough = 0.42 - 0.12 * chipped + 0.48 * cortex + 0.05 * f2
shgt = 0.12 * ripples * chipped + 0.7 * f3 * cortex + 0.2 * tnoise(TH, TW, 7, 25) * cortex + 0.06 * f1
M_STONE = pbr('PickStone', scol, srough, normal_from_height(shgt, 2.5, (True, False)), 0.8)
stone = make_mesh('StoneHead', sverts, sF, sUV, M_STONE)

# ================================================================= ROPE (twisted plant fibre, one continuous strand)
RR = 0.0031                          # rope radius
PITCH = 2 * RR * 1.04                # coil spacing, strands touching

def surf_r(z, a):                    # where the rope lies on the haft: pressed slightly into the bark (tension)
    return h_radius(z, a) + RR * 0.82

def on_haft(z, a, extra=0.0):
    c = h_center(np.atleast_1d(z)); r = surf_r(z, a) + extra
    return np.stack([c[:, 0] + r * np.cos(a), c[:, 1] + r * np.sin(a), np.atleast_1d(z)], -1)

pts = []
def add(seg):
    seg = np.asarray(seg)
    if pts:
        prev = pts[-1][-1]; gapd = np.linalg.norm(seg[0] - prev)
        if gapd > 0.003:   # bridge smoothly
            n = int(gapd / 0.0025) + 1; t = np.linspace(0, 1, n + 2)[1:-1, None]; pts.append(prev * (1 - t) + seg[0] * t)
    pts.append(seg)

STEP = 0.0034
def coil(z0, z1, a0, turns, extra=0.0):
    length = turns * TAU * 0.028; n = int(length / STEP)
    t = np.linspace(0, 1, n); a = a0 + t * turns * TAU; z = z0 + (z1 - z0) * t
    return on_haft(z, a, extra), a[-1]

# 1) tail end tucked under the first coils, then tight coils up to the stone
ZLO0, ZLO1 = ZC - 0.098, ZC - 0.050
a0 = 0.6
tail = on_haft(np.linspace(ZLO0 - 0.028, ZLO0 - 0.004, 9), np.full(9, a0 - 0.15), 0.0)
tail[:3] += np.array([np.cos(a0) * 0.004, np.sin(a0) * 0.004, 0]) * np.linspace(1, 0, 3)[:, None]   # end lifts off a little
add(tail)
turns_lo = (ZLO1 - ZLO0) / PITCH
seg, a_end = coil(ZLO0, ZLO1, a0, turns_lo); add(seg)

# 2) figure-eight X lashing over the head: loops tilted one way, then the other, lying side by side
B_AT_HAFT = s_b(np.array([(0 - XB) / (XE - XB)]))[0]
AMP = B_AT_HAFT + RR * 2.2
def tilted_loops(a_start, nloops, sign, layer):
    out = []; a_cur = a_start
    for k in range(nloops):
        n = int(TAU * 0.03 / STEP)
        t = np.linspace(0, 1, n); a = a_cur + t * TAU
        ca = np.cos(a)
        zz = ZC + sign * AMP * np.sign(ca) * np.abs(ca) ** 0.55
        # parallel loops: shift each one along the haft where the loop runs flat (over/under the stone),
        # and around the haft where it runs steep (across the faces) -> evenly spaced side-by-side strands
        steep = np.abs(np.sin(a)) ** 1.5
        zz = zz + (k - (nloops - 1) / 2) * PITCH * 1.05 * (1 - steep) * sign * np.sign(ca)
        a_sh = a + (k - (nloops - 1) / 2) * (PITCH * 1.05 / 0.028) * steep
        extra = layer * RR * 1.7 + 0.0005 * k
        p = on_haft(zz, a_sh, extra)
        out.append(p); a_cur = a[-1]
    return np.concatenate(out), a_cur

seg, a_end = tilted_loops(a_end + 0.2, 2, +1, 0.0); add(seg)
seg, a_end = tilted_loops(a_end + 0.2, 2, -1, 1.0); add(seg)

# 3) coils above the head
ZHI0, ZHI1 = ZC + 0.050, ZC + 0.093
seg, a_end = coil(ZHI0, ZHI1, a_end + 0.4, (ZHI1 - ZHI0) / PITCH); add(seg)
# 4) finish: a half hitch (tucked back under the last coil) and a short frayed tail sticking out
a_h = a_end
hitch = on_haft(np.linspace(ZHI1 + 0.001, ZHI1 - 0.012, 8), np.linspace(a_h + 0.2, a_h + 0.9, 8), RR * 1.4)
add(hitch)
outd = np.array([np.cos(a_h + 0.95), np.sin(a_h + 0.95), -0.35]); outd /= np.linalg.norm(outd)
add(hitch[-1] + outd[None, :] * np.linspace(0.002, 0.026, 9)[:, None])

path = np.concatenate(pts)
# resample to even spacing
seglen = np.linalg.norm(np.diff(path, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seglen)])
s_new = np.arange(0, cum[-1], STEP)
path = np.stack([np.interp(s_new, cum, path[:, k]) for k in range(3)], -1)
# light smoothing (keeps coils, softens joins)
for _ in range(2):
    path[1:-1] = path[1:-1] * 0.5 + (path[:-2] + path[2:]) * 0.25
NRp = len(path); ROPE_LEN = s_new[-1]
# parallel-transport frames
T = np.gradient(path, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
Nf = np.zeros_like(T); n0 = np.cross(T[0], [0, 0, 1.0]); Nf[0] = n0 / np.linalg.norm(n0)
for i in range(1, NRp):
    v = Nf[i - 1] - T[i] * np.dot(Nf[i - 1], T[i]); Nf[i] = v / np.linalg.norm(v)
Bf = np.cross(T, Nf)
NSR = 8
ph = np.linspace(0, TAU, NSR + 1)
radius = np.full(NRp, RR)
radius[:4] *= np.linspace(0.55, 1, 4)                       # cut ends
radius[-9:] *= np.linspace(1, 0.5, 9)
twist = s_new / 0.013 * TAU                                  # 3-ply twist, one twist every 13 mm
rverts = []
for i in range(NRp):
    for j in range(NSR + 1):
        ang = ph[j]
        lobe = 1 + 0.10 * np.cos(3 * (ang - twist[i]))      # the plies show in the silhouette
        rverts.append(path[i] + radius[i] * lobe * (np.cos(ang) * Nf[i] + np.sin(ang) * Bf[i]))
rF, rUV = [], []
for i in range(NRp - 1):
    for j in range(NSR):
        a_, b_ = i * (NSR + 1) + j, i * (NSR + 1) + j + 1; c_, d_ = b_ + NSR + 1, a_ + NSR + 1
        u0, u1 = s_new[i] / 0.013, s_new[i + 1] / 0.013
        rF.append((a_, b_, c_, d_)); rUV.append([(u0, j / NSR), (u0, (j + 1) / NSR), (u1, (j + 1) / NSR), (u1, j / NSR)])
# rope texture: 3 plies spiralling (one period along u = one twist), fibres along each ply
RW, RH = 256, 128
ru = (np.arange(RW) + .5) / RW; rv = ((np.arange(RH)[::-1] + .5) / RH)
RU, RV = np.meshgrid(ru, rv)
phase = (RU - RV * 3) % 1 * 3                                   # three plies across one period
ply = np.abs(np.sin(np.pi * phase)) ** 0.6
fib = 0.5 + 0.5 * np.sin((RU * 3 + RV * 9) * TAU * 6 + 3 * tnoise(RH, RW, 3, 31))     # fibres twisted the other way
fn = tnoise(RH, RW, 5, 32, 1, 1)
rcol = np.array([0.56, 0.47, 0.30]) * (0.55 + 0.5 * ply[..., None]) * (0.86 + 0.16 * fib[..., None]) * (0.85 + 0.25 * fn[..., None])
greenish = (tnoise(RH, RW, 2, 33) > .6)[..., None] * 0.25
rcol = rcol * (1 - greenish) + np.array([0.44, 0.44, 0.27]) * greenish * (0.6 + 0.4 * ply[..., None])
rhgt = 0.7 * ply + 0.15 * fib + 0.1 * fn
M_ROPE = pbr('PickRope', rcol, 0.88 - 0.1 * ply, normal_from_height(rhgt, 5.0), 1.0)
rope = make_mesh('Rope', rverts, rF, rUV, M_ROPE)

# ================================================================= assemble: pivot at the grip
GRIP = 0.13
root = bpy.data.objects.new('StonePick', None); bpy.context.scene.collection.objects.link(root)
for ob in (handle, stub, stone, rope):
    ob.data.transform(__import__('mathutils').Matrix.Translation((0, 0, -GRIP)))
    ob.parent = root
# stone keeps its own pivot at the haft centre (so it can slide in during crafting)
from mathutils import Matrix
stone.data.transform(Matrix.Translation((0, 0, -(ZC - GRIP)))); stone.location = (0, 0, ZC - GRIP)

tris = sum(len(o.data.polygons) for o in (handle, stub, stone, rope))
print('faces', {o.name: len(o.data.polygons) for o in (handle, stub, stone, rope)}, 'rope length', round(ROPE_LEN, 3), 'rings', NRp, 'sides', NSR + 1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'pickaxe.blend'))
for ob in bpy.context.scene.objects: ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'pickaxe.glb'), export_format='GLB', export_image_format='JPEG', export_jpeg_quality=88,
                          export_yup=True, export_apply=True)
print('glb', os.path.getsize(os.path.join(OUT, 'pickaxe.glb')))
