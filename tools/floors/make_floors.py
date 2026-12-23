"""The floors (src/js/01c-floor-list.js): seamless pictures painted with numpy.
   python3 tools/floors/make_floors.py [name ...] [--sheet out.jpg]     paint these (all of them without names); --sheet also puts them side by side
   python3 tools/floors/make_floors.py --icons                          the small pictures for the build menu (images/fl_icons.webp) and the average colours
                                                                        (src/js/01b-floor-colours.js), from what's painted
Each gives images/fl_<name>.webp (colour) and images/fl_<name>_n.webp (red, green = which way the surface leans, blue = how rough), some fl_<name>_g.webp (what glows).
@fl(name, S): S = metres a side, the same number as in FL in 01c. The kit is kit.py: begin() sets the size, the functions below return colour, height, roughness[, glow]."""
import io, os, re, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import kit
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(ROOT, 'images')
FL = {}


def fl(name, S, q=74, qn=58):
    def d(f): FL[name] = (f, S, q, qn); return f
    return d


def boards(P, pal, gapc='#1c120b', b=.0022, dep=.0012, depth=.003, seam=.5, **k):
    c, h, r = wood(P, pal, **k); h = h + bevel(P, b, dep); c = ink(c, P, .0014, seam * .6)
    c, h, r, m = grout(P, c, h, r, gapc, 0, depth, .95, .0005); return c, h, r


def cell(n, m=None):
    """place on each of n by m tiles, -1..1, and which"""
    m = m or n; x, y = W.X / W.S * n, W.Y / W.S * m; i, j = np.floor(x), np.floor(y); return (x - i) * 2 - 1, (y - j) * 2 - 1, i.astype(int), j.astype(int)


OAK = ('#c99a62', '#8f5f33', '#5a3719'); WAL = ('#8a5a3a', '#4a2a1a', '#24130b'); ASH = ('#e2cfae', '#bd9f78', '#8d7048'); EBO = ('#4a3a33', '#231a18', '#0e0a09')
CHE = ('#b06a45', '#7a3c28', '#4a1f14'); PIN = ('#e6bd7c', '#c08a48', '#8a5526'); GRE = ('#b3aa9d', '#81796e', '#4e4840'); MAP = ('#ecd9b6', '#d0b283', '#a5835a'); TEA = ('#b47a42', '#7a4a22', '#43260f')


# ================================================================== wood
@fl('fwide', 4)
def _(): return boards(planks(16, 2.6, .002, 3), OAK, tone=.20, knots=.35, ring=1.1, hue=.05, wear=.5)
@fl('fwalnut', 4)
def _(): return boards(planks(20, 2, .0014, 5), WAL, tone=.26, ring=1.15, hue=.07, seam=.35)
@fl('fash', 4)
def _(): return boards(planks(18, 2, .0014, 7), ASH, '#6d5a42', tone=.10, ring=.9, seam=.35)
@fl('febony', 4)
def _(): return boards(planks(32, 1.3, .001, 9), EBO, '#050404', tone=.30, ring=.8, pore=.8, seam=.3)
@fl('fcherry', 4)
def _(): return boards(planks(22, 2, .0014, 11), CHE, '#250d07', tone=.18, ring=.8, hue=.05, seam=.35)
@fl('fmaple', 4)
def _(): return boards(planks(28, 1.3, .0010, 13), MAP, '#8a6f4a', tone=.12, ring=.6, pore=.25, seam=.35)
@fl('fteak', 4)
def _():   # a ship's deck: teak with black caulking
    P = planks(32, 2, .007, 15, rk=0); c, h, r = wood(P, TEA, tone=.18, ring=.8, wear=.3); h = h + bevel(P, .0015, .0008); m = st(-.0005, .0007, P.d); g = flat('#17161a'); g = mul(g, .9 + .2 * grain(1))
    e = P.of(np.abs([0] * P.m)); L = P.a(30) * 0; pl = 0
    return mix(g, c, m), mix(-.0008, h, m), mix(.6, r, m)
@fl('fpine', 4)
def _(): return boards(planks(14, 4, .003, 17), PIN, '#4a2c12', tone=.14, knots=.95, ring=1.2, b=.004, dep=.0022, hue=.05)
@fl('fgrey', 4)
def _(): return boards(planks(18, 2, .0022, 19), GRE, '#2b2724', tone=.20, ring=1.1, knots=.3, wear=.6)
@fl('freclaim', 4)
def _():   # old boards from different barns: sawn, stained, with nail holes and scraps of paint
    P = planks(0, 1.4, .004, 21, widths=[.9, 1.2, 1, .8, 1.3, 1, 1.1, .9, 1.25, .95, 1.1, .85, 1.2, 1, .9, 1.15])
    pals = [OAK, GRE, WAL, TEA, PIN, ('#8f7d68', '#5d4e40', '#2e251e')]; g = rng(4); k = P.of(g.integers(0, 6, P.m)); L, D, Q = [np.stack([col(p[i]) for p in pals])[k] for i in range(3)]
    c, h, r = wood(P, (L * .92, D * .95, Q), tone=.26, knots=.5, ring=1.25, wear=.9, pore=.8)
    saw = np.sin((P.u + P.v * .12 + .01 * nz(P.u * 9, P.v * 30, 90)) * 900) * (P.a(20) > .55); c = mul(c, 1 + .05 * saw); h = h + .00012 * saw
    pt = P.a(21) > .84; pc = np.stack([col('#5f8f8a'), col('#d9cfb6'), col('#a8453a')])[P.of(g.integers(0, 3, P.m))]; w = st(.47, .56, fb(P.u * 5 + P.a(22) * 50, P.v * 40 + P.a(23) * 50, 91)) * pt; c = mix(c, pc * (.9 + .15 * nz(P.u * 60, P.v * 300, 92))[..., None], w * .9); h = h + .0002 * w
    # two nails near each end: the board's own half length is not known, so they sit where d says the end is near
    e = P.of([1] * P.m); H = np.zeros((N, N), f32)
    for su in (-1, 1): H = np.maximum(H, st(.0055, .0038, np.hypot((np.abs(P.u) % .52) - .26, np.abs(P.v) - .075)))
    c = mix(c, col('#1d1815'), H * .9); h = h - .0012 * H; halo = st(.03, .004, np.hypot((np.abs(P.u) % .52) - .26, (np.abs(P.v) - .075) * 1.6)); c = mix(c, col('#2a211c'), halo * .22)
    h = h + bevel(P, .005, .0028); c = ink(c, P, .002, .4); c, h, r, m = grout(P, c, h, r, '#120c08', 0, .005); return c, h, r


def painted(pc, under, seed, wr=.5):
    P = planks(20, 2.6, .002, seed); c0, h0, r0 = wood(P, under, tone=.2, wear=.4); p = col(pc); c = flat(pc); c = mul(c, 1 + .05 * (P.a(9) - .5) + .05 * (nz(P.u * 4 + P.a(1) * 99, P.v * 260, 3) - .5)); h = h0 * .5 + .0003; r = np.full((N, N), .46, f32)
    w = fb(P.u * 3 + P.a(2) * 90, P.v * 26 + P.a(3) * 90, 95, 5); e = np.exp(-np.maximum(P.d, 0) / .006); s = per(3, 60, 3); k = st(.60, .66, w * .8 + .22 * e + wr * .34 * (s - .35)); c = mix(c, c0, k); h = mix(h, h0, k); r = mix(r, r0, k)
    c = mul(c, 1 - .22 * np.exp(-((k - .5) / .25) ** 2)); h = h + bevel(P, .003, .0018); c = ink(c, P, .0018, .42); return grout(P, c, h, r, '#2a2019', 0, .003)[:3]
@fl('fpaintw', 4)
def _(): return painted('#ece6d8', PIN, 23)
@fl('fpaintb', 4)
def _(): return painted('#5f8fa3', PIN, 25)
@fl('fpaintg', 4)
def _(): return painted('#7f9a72', OAK, 27)
@fl('fbamboo', 4)
def _():
    P = planks(28, 2, .001, 29); s = P.v / .0205; k = np.floor(s + 40 + P.a(3) * 9); f = s - np.floor(s); t = nz(k * 7.3 + P.a(1) * 200, P.a(2) * 200, 5); c = mix(col('#e3c583'), col('#bf9250'), t); u = P.u + P.a(4) * 50
    n = nz(u * 30, P.v * 1500, 6); c = mul(c, .94 + .12 * n); q = (u + nz(k * 3.1, P.a(5) * 99, 7) * 3) / .27; e = np.abs(q - np.round(q)) * .27; kn = np.exp(-(e / .0022) ** 2); c = mix(c, col('#7a4f22'), kn * .7); c = mix(c, col('#f0d9a0'), np.exp(-((e - .006) / .003) ** 2) * .35)
    c = mul(c, 1 - .28 * np.exp(-(np.minimum(f, 1 - f) * .0205 / .0006) ** 2)); h = bevel(P, .0016, .0009) - .0002 * kn; c = ink(c, P, .001, .3); return grout(P, c, h, np.full((N, N), .4, f32) + .06 * n, '#3f2a12', 0, .002)[:3]

# ================================================================== parquet
@fl('fherr', 3)
def _(): return boards(herring(36, 6), OAK, tone=.22, hue=.05, seam=.5, scale=.8)
@fl('fherrw', 3)
def _(): return boards(herring(36, 6), WAL, tone=.28, hue=.06, seam=.4, scale=.8)
@fl('fherrg', 3)
def _(): return boards(herring(24, 6), GRE, '#2b2724', tone=.18, seam=.5, scale=.8, wear=.5)
@fl('fchev', 3)
def _(): return boards(chevron(6, 30, 1.), OAK, tone=.18, seam=.4, scale=.8)
@fl('fchevm', 3)
def _():   # chevrons in three woods
    P = chevron(6, 24, .85); k = P.n % 24 % 3; pals = [WAL, ASH, TEA]; L, D, Q = [np.stack([col(p[i]) for p in pals])[k] for i in range(3)]; return boards(P, (L, D, Q), tone=.14, scale=.8, seam=.4)
@fl('fbasket', 3)
def _():
    P = Pieces(); n = 10; w = W.S / n
    for j in range(n):
        for i in range(n):
            for k in range(4):
                o = (k - 1.5) * w / 4; a = (i + j) % 2; P.rect((i + .5) * w + (o if a else 0), (j + .5) * w + (0 if a else o), w - .0012, w / 4 - .0012, ang=np.pi / 2 * a, kind=a)
    return boards(P, OAK, tone=.2, scale=.7, hue=.05, seam=.5)
@fl('ffinger', 3)
def _():
    P = Pieces(); n = 20; w = W.S / n
    for j in range(n):
        for i in range(n):
            for k in range(5):
                o = (k - 2) * w / 5; a = (i + j) % 2; P.rect((i + .5) * w + (o if a else 0), (j + .5) * w + (0 if a else o), w - .0008, w / 5 - .0007, ang=np.pi / 2 * a)
    return boards(P, TEA, tone=.36, scale=.5, hue=.10, seam=.45, b=.0012, dep=.0006, depth=.0015)
@fl('fversa', 2)
def _():   # parquet de Versailles: a framed square, a lattice on the slant inside it, small squares in between
    P = Pieces(); n = 2; w = W.S / n; f = .075; g = .0012; b = .088
    for J in range(n):
        for I in range(n):
            cx, cy = (I + .5) * w, (J + .5) * w; q = w / 2 - f; HF = w / 2
            for a in range(4):
                R = np.array([[np.cos(a * np.pi / 2), -np.sin(a * np.pi / 2)], [np.sin(a * np.pi / 2), np.cos(a * np.pi / 2)]]); T = [np.dot(R, p) + (cx, cy) for p in ((-HF + g, -HF + g / 2), (HF - g, -HF + g / 2), (q - g, -q - g / 2), (-q + g, -q - g / 2))]; P.poly(T, a * np.pi / 2)
            def clip(Q):   # keep to inside the frame
                q2 = q - g / 2
                for nx, ny in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    o = []
                    for A, B in zip(Q, Q[1:] + Q[:1]):
                        da, db = A[0] * nx + A[1] * ny - q2, B[0] * nx + B[1] * ny - q2
                        if da <= 0: o.append(A)
                        if (da <= 0) != (db <= 0): t = da / (da - db); o.append((A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t))
                    Q = o
                    if len(Q) < 3: return None
                return Q
            s = q * 2 / np.sqrt(2) / 2   # the lattice's step, along the slant
            rot = lambda L: [((x - y) * .70711, (x + y) * .70711) for x, y in L]
            for i in range(-3, 4):
                for j in range(-3, 4):
                    x, y = i * s, j * s; hb = b / 2 - g / 2; e = s - b / 2 - g / 2
                    # a crossing piece runs through, the other way is cut between; alternate which
                    o = (i + j) % 2; A = [(x - s + b / 2 + g / 2 if 0 else x - hb, y - hb), (x + hb, y - hb), (x + hb, y + hb), (x - hb, y + hb)]
                    for Lx in ([(x - hb - (s - b) * (1 if o else 0), y - hb), (x + hb + (s - b) * (1 if o else 0), y - hb), (x + hb + (s - b) * (1 if o else 0), y + hb), (x - hb - (s - b) * (1 if o else 0), y + hb)],) if o else ([(x - hb, y - hb - (s - b)), (x + hb, y - hb - (s - b)), (x + hb, y + hb + (s - b)), (x - hb, y + hb + (s - b))],):
                        Q = clip(rot(Lx))
                        if Q: P.poly([(a + cx, c + cy) for a, c in Q], np.pi / 4 + (0 if o else np.pi / 2))
                    k = (s - b) / 2 - g / 2; X, Y2 = x + s / 2, y + s / 2; Q = clip(rot([(X - k, Y2 - k), (X + k, Y2 - k), (X + k, Y2 + k), (X - k, Y2 + k)]))
                    if Q: P.poly([(a + cx, c + cy) for a, c in Q], np.pi / 4 * (1 + 2 * ((i + j) % 2)))
    return boards(P, OAK, tone=.22, scale=.8, hue=.05, seam=.55)
@fl('fcubes', 2.4)
def _():   # tumbling blocks: three woods read as a pile of cubes
    P = Pieces(); nx, ny = 12, 14; w = W.S / nx; h = W.S / ny; r = h / 1.5; g = .0006
    for j in range(ny):
        for i in range(nx):
            x, y = (i + .5 * (j % 2) + .5) * w, (j + .5) * h; V = [(x + w / 2 * a, y + r * b) for a, b in ((0, -1), (1, -.5), (1, .5), (0, 1), (-1, .5), (-1, -.5))]
            for k, (a, b, c) in enumerate(((5, 0, 1), (1, 2, 3), (3, 4, 5))): Q = np.array([(x, y), V[a], V[b], V[c]]); m = Q.mean(0); P.poly(m + (Q - m) * (1 - g / .04), [0, 2.09, 1.05][k], kind=k)
    k = P.K(); pals = [ASH, WAL, CHE]; L, D, Q = [np.stack([col(p[i]) for p in pals])[k] for i in range(3)]; return boards(P, (L, D, Q), tone=.10, scale=.5, seam=.35, b=.0008, dep=.0003, depth=.0006)
@fl('fstarwood', 2)
def _():   # eight-pointed stars let into walnut
    n = 4; x, y, i, j = cell(n); P = grid(n, gap=.0012); a = np.arctan2(y, x); s = np.pi / 4; q = (a + s / 2) % s - s / 2; D = star(x, y, 8, .92, .50); half = (np.floor(a / (s / 2)) % 2).astype(int); wed = np.floor((a + s / 2) / s)
    P.u = (x * np.cos(wed * s) + y * np.sin(wed * s)) * W.S / n / 2; P.v = (-x * np.sin(wed * s) + y * np.cos(wed * s)) * W.S / n / 2
    c1, h, r = wood(P, ASH, tone=.05, scale=.5); c2, _, _ = wood(P, CHE, tone=.05, scale=.5); P2 = grid(n, gap=.0012); c3, h3, r3 = wood(P2, WAL, tone=.12, scale=.7)
    S_ = fill(D); f = mix(c1, c2, half.astype(f32)); c = mix(c3, f, S_); e = np.exp(-(D / .012) ** 2) + np.exp(-((np.hypot(x, y) * np.minimum(np.abs(np.sin(q)), np.abs(np.sin(np.abs(q) - s / 2)))) / .008) ** 2) * S_; c = mul(c, 1 - .5 * cl(e)); D2 = np.hypot(x, y); dot = fill(.13 - D2); c = mix(c, col('#c9993f'), dot); r = mix(r, .32, dot)
    h = h + bevel(P2, .002, .001); c = ink(c, P2, .0014, .4); return grout(P2, c, h, r, '#1c120b', 0, .002)[:3]

# ================================================================== stone and marble
def slabs(P, c, h, r, gc='#8b857b', b=.0025, dep=.0015, depth=.002, ik=.3, rough=.92):
    h = h + bevel(P, b, dep); c = ink(c, P, .0014, ik); return grout(P, c, h, r, gc, 0, depth, rough)[:3]
@fl('cobble', 3)
def _():   # rounded river cobbles in sand
    P = stones(26, 3, .62, .010, 260, wob=.003); t = P.a(1); pal = np.stack([col(x) for x in ('#8f8a83', '#a39a8c', '#77756f', '#b3a995', '#8a7f74', '#6d7074')]); c = pal[P.of(rng(2).integers(0, 6, P.m))]; c = mul(c, .84 + .3 * P.a(2)); n = fb(P.u * 26 + t * 90, P.v * 26, 5, 5); c = mul(c, .80 + .4 * n)
    c = mix(c, col('#d8d0c0'), st(.72, .8, nz(P.u * 12 + t * 70, P.v * 55, 6)) * (P.a(3) > .7) * .5); z = cl(P.d / .045); dome = np.sqrt(np.maximum(0, 1 - (1 - z) ** 2)); c = mul(c, .72 + .36 * dome); h = .013 * dome + .0010 * (n - .5); r = .72 + .15 * (n - .5) - .12 * dome
    m = st(-.001, .002, P.d); sa = per(60, 3, 4); g = mix(col('#8d7b62'), col('#b7a486'), sa); g = mul(g, .85 + .3 * grain(5)); return mix(g, c, m), mix(-.001 + .0012 * grain(5) * .4 + .001 * sa, h, m), mix(.95, r, m)
@fl('fflag', 4)
def _():
    P = stones(9, 5, .7, .012, 90, wob=.010); t = P.a(1); pal = np.stack([col(x) for x in ('#a99f8f', '#978e82', '#b8ab95', '#8b867e', '#a08f7c')]); c = pal[P.of(rng(2).integers(0, 5, P.m))]; n = fb(P.u * 7 + t * 90, P.v * 7 + t * 40, 5, 6, .55); f = nz(P.u * 180, P.v * 180, 7)
    c = mul(c, .78 + .42 * n + .06 * f); lay = fb(P.u * 2.2 + t * 60, P.v * 2.2, 12, 5); st_ = np.floor(lay * 9) / 9; e = np.abs(lay * 9 - np.round(lay * 9)); c = mul(c, 1 - .16 * np.exp(-(e / .05) ** 2)); h = .006 * st_ + .0016 * n; r = .82 + .1 * (n - .5); return slabs(P, c, h, r, '#6f6656', .008, .004, .004, .3)
@fl('fslate', 4)
def _():
    P = grid(5, 10, .5, .006); t = P.a(1); pal = np.stack([col(x) for x in ('#4a545c', '#3f474f', '#56605f', '#5b5a63', '#474a4a')]); c = pal[P.of(rng(2).integers(0, 5, P.m))]; a, b = P.u + t * 90, P.v + P.a(2) * 90; n = fb(a * 5, b * 9, 5, 5); lay = n * 7 + .4 * nz(a * 30, b * 60, 8); e = lay - np.floor(lay); c = mul(c, .82 + .36 * n); c = mul(c, 1 + .22 * st(.86, .98, e)); c = mix(c, col('#8a6a4a'), st(.60, .78, fb(a * 3, b * 3, 9, 4)) * (P.a(3) > .55) * .45)
    h = .0016 * np.floor(lay) + .0003 * nz(a * 90, b * 200, 4); return slabs(P, c, h, .62 + .2 * (n - .5), '#2f3335', .004, .002, .0025, .35)
@fl('ftrav', 4)
def _():
    P = Pieces(); u = W.S / 8; g = .003  # the french pattern: four sizes that lock together
    for a, b, w, h in ((0, 0, 4, 3), (4, 0, 2, 3), (6, 0, 2, 2), (6, 2, 2, 3), (0, 3, 2, 2), (2, 3, 4, 3), (0, 5, 2, 3), (2, 6, 4, 2), (6, 5, 2, 3)): P.rect((a + w / 2) * u, (b + h / 2) * u, w * u - g, h * u - g, rk=700)
    a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; band = fb(a * .7, b * 11 + fb(a * 1.5, b * 2, 3) * 3, 5, 5); c = mix(col('#e3d2b4'), col('#b99a72'), st(.25, .75, band)); c = mul(c, .94 + .12 * P.a(4)); c = mul(c, .96 + .08 * nz(a * 200, b * 200, 6))
    pit = st(.70, .80, nz(a * 26, b * 120, 9)) * st(.45, .62, nz(a * 3, b * 16, 10)); c = mix(c, col('#8f7450'), pit * .75); return slabs(P, c, -.0020 * pit + .0003 * band, .42 + .3 * pit, '#c4b190', .003, .002, .0018, .25)
@fl('flime', 4)
def _():
    P = grid(5, 5, 0, .003); a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; n = fb(a * 3, b * 3, 5, 5); c = mix(col('#ded6c6'), col('#c3b8a4'), n); c = mul(c, .95 + .1 * P.a(4)); sh = st(.63, .70, fb(a * 40, b * 40, 11, 4)); c = mix(c, col('#a99c86'), sh * .5); c = mix(c, col('#efe9dc'), st(.64, .72, fb(a * 60 + 9, b * 34, 12, 4)) * .6); return slabs(P, speck(c, .03), -.0002 * sh, .5 + .1 * (n - .5), '#a89e8c', .0025, .0015, .0015, .25)
@fl('fcarr', 4)
def _(): P = grid(4, 4, 0, .002); c, v = marble(P, '#eceae6', [('#8d9197', .75, 1.), ('#b9bcc0', .6, 2.3)], 1.5, .5, 7, '#d3d5d8'); return slabs(P, c, 0, np.full((N, N), .20, f32) + .05 * v, '#bdbbb6', .002, .001, .001, .2, .7)
@fl('fnero', 4)
def _(): P = grid(4, 4, 0, .002); c, v = marble(P, '#17171b', [('#f1ede4', 1., .8), ('#8f8b86', .55, 2.6)], 1.7, .62, 16, '#232329'); return slabs(P, c, 0, np.full((N, N), .16, f32) + .06 * v, '#0b0b0d', .002, .001, .001, .1, .6)
@fl('fcala', 4)
def _():   # white marble, gold veins, brass strips let in between
    P = grid(4, 4, 0, .008); c, v = marble(P, '#f3f0ea', [('#b98f4e', .8, .7), ('#a5a3a3', .7, 1.3)], 1.3, .55, 9, '#e4e0da'); r = np.full((N, N), .18, f32); m = st(-.0006, .0006, P.d); b = mul(flat('#d2a24a'), .86 + .28 * nz(W.X * 260, W.Y * 260, 7)); c = mul(c, 1 - .35 * np.exp(-(P.d / .0012) ** 2)); return mix(b, c, m), mix(.0004, 0., m) + bevel(P, .001, .0004) * m, mix(.30, r, m)
@fl('fverde', 4)
def _(): P = grid(4, 4, 0, .002); c, v = marble(P, '#1f4a3a', [('#cfe0cf', .9, 1.), ('#6fa287', .8, 2.4)], 2., .8, 9, '#2f6a50'); return slabs(P, c, 0, np.full((N, N), .18, f32) + .05 * v, '#16251e', .002, .001, .001, .15, .7)
@fl('fonyx', 4)
def _():
    P = grid(4, 4, 0, .002); a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; w = fb(a * 1.2, b * 1.2, 3, 5); s = b * 2.2 + w * 3.4 + .2 * a; k = .5 + .5 * np.sin(s * 9 + 2 * nz(a * 4, b * 4, 5)); c = mix(col('#e8b98a'), col('#f8ead2'), k); c = mix(c, col('#b8693f'), st(.86, .99, .5 + .5 * np.sin(s * 5 + 1)) * .8); c = mix(c, col('#fff8ea'), st(.93, .995, .5 + .5 * np.sin(s * 23)) * .7); return slabs(P, c, 0, np.full((N, N), .17, f32), '#c79a72', .002, .001, .001, .2, .7)
@fl('fmcheck', 4)
def _():   # a hall's marble checkerboard, laid on the slant
    P = Pieces(); n = 8; w = W.S / n
    for j in range(n):
        for i in range(n):
            if (i + j) % 2: continue
            for k, o in enumerate((0, 1)): x, y = (i + o + .5 * 0) * w, j * w; P.poly([(x, y - w + .0015), (x + w - .0015, y), (x, y + w - .0015), (x - w + .0015, y)], np.pi / 4, kind=(j % 2 + o) % 2) if 0 else None
    P = grid(8, 8, 0, .0016, kind=lambda i, j: (i + j) % 2); c1, v1 = marble(P, '#efebe3', [('#9a9da2', .7, 1.2)], 2.2, .5, 7, '#dcdad6'); c2, v2 = marble(P, '#1c1c21', [('#d9d5cc', .9, 1.)], 2.4, .6, 15, '#2a2a31'); k = P.K().astype(f32); c = mix(c1, c2, k); c, r = scuff(c, np.full((N, N), .20, f32)); return slabs(P, c, 0, r, '#77736d', .002, .001, .001, .2, .7)
@fl('fbrick', 3)
def _():   # brick pavers in herringbone
    P = herring(24, 2, .007, 900); pal = np.stack([col(x) for x in ('#a4523a', '#8d4232', '#b7694a', '#7d3c33', '#a86046')]); c = pal[P.of(rng(2).integers(0, 5, P.m))]; a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; n = fb(a * 16, b * 16, 5, 5); c = mul(c, .76 + .44 * n); c = mix(c, col('#3b2a28'), st(.60, .72, fb(a * 70, b * 70, 7, 4)) * .45); c = mix(c, col('#d9b59c'), st(.62, .74, fb(a * 44, b * 90, 8, 4)) * .35); pit = st(.72, .8, nz(a * 120, b * 120, 9)); return slabs(P, c, .0016 * n - .0012 * pit, .85 - .1 * n, '#8f8474', .006, .004, .004, .3)
@fl('fpebble', 2)
def _():   # smooth pebbles set flat, dark swirls in light ones
    P = stones(38, 7, .55, .0035, 500, wob=.001, pad=.01); t = P.a(1); k = (nz(P.of([0]*P.m) + 0, 0*W.X, 1) * 0); sw = np.sin(2 * np.pi * (W.X * 2 / W.S + W.Y / W.S) + 7 * (per(2, 5, 2) - .5)); sw = P.of(np.bincount(P.n.ravel(), sw.ravel(), P.m) / np.maximum(1, np.bincount(P.n.ravel(), None, P.m))); dark = (sw > .35).astype(f32); lp = np.stack([col(x) for x in ('#e2dac9', '#cfc4b0', '#ddcdb2', '#c2b8a8')])[P.of(rng(2).integers(0, 4, P.m))]; dp = np.stack([col(x) for x in ('#7b7f84', '#6a6f75', '#8a8580', '#75807f')])[P.of(rng(3).integers(0, 4, P.m))]
    pk = (P.of(rng(4).random(P.m)) * .0); c = mix(lp, dp, dark); n = fb(P.u * 70 + t * 80, P.v * 70, 6, 3); c = mul(c, .84 + .3 * n); z = cl(P.d / .016); dome = np.sqrt(np.maximum(0, 1 - (1 - z) ** 2)); c = mul(c, .80 + .25 * dome); h = .0055 * dome; m = st(-.0005, .0008, P.d); g = mul(flat('#a79c8a'), .85 + .3 * grain(4)); return mix(g, c, m), mix(-.0005, h, m), mix(.95, .42, m)
@fl('dirt', 4)
def _():
    n = per(5, 1, 7, .55); f = per(90, 2, 4, .6); c = mix(col('#8f6a47'), col('#735135'), st(.25, .75, n)); c = mix(c, col('#a37d54'), st(.55, .75, per(9, 3, 5)) * .5); c = mul(c, .82 + .36 * f); c = mul(c, .93 + .14 * grain(3)); h = .006 * n + .0022 * f; P = chips([(.030, .08), (.016, .14), (.008, .12)], .16, 5, tries=1.6); t = P.a(1); m = st(-.0004, .0008, P.d); z = cl(P.d / .008); dome = np.sqrt(np.maximum(0, 1 - (1 - z) ** 2)); sc = mix(col('#9c8a70'), col('#6b5a48'), P.a(2)); sc = mul(sc, .8 + .3 * dome + .15 * (nz(W.X * 150, W.Y * 150, 8) - .5)); sh = np.exp(-np.maximum(-P.d, 0) / .003) * (P.d < 0); c = mul(c, 1 - .30 * sh * (P.d > -.0039))
    ck = np.abs(per(4, 7, 5) - .5); cr = 0 * ck; c = mul(c, 1 - .5 * cr); h = h - .003 * cr; return mix(c, sc, m), h + m * (.001 + .004 * dome), mix(.96, .8, m)

# ================================================================== terrazzo
def terrazzo(base, cols, sizes, dens=.55, seed=3, brass=0, S=2):
    ins = None; g = None
    if brass: P0 = grid(brass, brass, 0, .005); ins = P0.d
    P = chips(sizes, dens, seed, inside=ins, tries=1.8); cc = np.stack([col(x) for x in cols]); w = rng(6); c = cc[P.of(w.integers(0, len(cols), P.m))]; a = P.a(1) * 99; n = fb(W.X * 30 + a, W.Y * 30, 5, 4); c = mul(c, .84 + .3 * n); c = mix(c, c * .6 + .35, st(.80, .9, nz(W.X * 14 + a, W.Y * 60 + a, 7))[..., None] * .5) if 0 else c
    b = flat(base); sp = grain(4); b = mul(b, .95 + .10 * blur(sp, .0008) * 1.0); b = mul(b, 1 + .10 * (blur(grain(7), .0012) - .5) * 6 * .6); m = st(-.0006, .0006, P.d); c = mix(b, c, m); c = mul(c, 1 - .13 * np.exp(-(P.d / .0007) ** 2)); r = np.full((N, N), .24, f32); h = np.zeros((N, N), f32) + .00005 * m
    if brass: q = st(-.0005, .0005, P0.d); bb = mul(flat('#d0a04a'), .85 + .3 * nz(W.X * 260, W.Y * 260, 7)); c = mul(c, 1 - .35 * np.exp(-(P0.d / .001) ** 2)); c = mix(bb, c, q); r = mix(.30, r, q); h = mix(.0003, h, q)
    return scuff(c, r, .6)[0], h, scuff(c, r, .6)[1]
@fl('fterw', 2)
def _(): return terrazzo('#e9e4da', ('#8d8a86', '#c7b08c', '#5b5a5c', '#d5cabb', '#a57b62', '#fbf8f1'), [(.016, .30), (.009, .35), (.004, .30)])
@fl('fterb', 2)
def _(): return terrazzo('#26262b', ('#e8e2d6', '#9a958f', '#c08a5c', '#6f7480', '#f6f1e6'), [(.018, .30), (.009, .30), (.004, .25)], seed=5)
@fl('fterp', 2)
def _(): return terrazzo('#e6b8a6', ('#f7ece0', '#a8443a', '#7c5a50', '#f0d3a4', '#c97b66'), [(.024, .32), (.011, .30), (.004, .25)], seed=7)
@fl('fterg', 2)
def _(): return terrazzo('#9fb39b', ('#f1eee2', '#2f5244', '#d9b36a', '#6b8b78', '#e2ddcb'), [(.020, .30), (.010, .32), (.004, .25)], seed=9)
@fl('fterc', 2)
def _(): return terrazzo('#f4efe4', ('#e2583e', '#f2b632', '#2f8f9d', '#2b3a67', '#f08a9b', '#4fa36a'), [(.030, .30), (.013, .24), (.005, .20)], dens=.42, seed=11)
@fl('fterm', 2)
def _(): return terrazzo('#e9e2d4', ('#3b3b40', '#8d8a86', '#c9b28c', '#b8654a', '#6b7f86'), [(.040, .45), (.016, .28), (.006, .2)], dens=.60, seed=13, brass=2)

# ================================================================== modern tiles
def glaze(P, c, h, r, wav=.0003, s=0): w = nz(P.u * 28 + P.a(41) * 99, P.v * 28, 70 + s); return c, h + wav * w, r
@fl('fporc', 4)
def _():   # metre-wide porcelain, the look of cast stone
    P = grid(4, 4, 0, .002); a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; n = fb(a * 2.4, b * 2.4, 5, 6, .55); c = mix(col('#a9a7a2'), col('#8b8986'), st(.25, .75, n)); c = mix(c, col('#c0bdb6'), st(.62, .8, fb(a * 5, b * 1.6, 12, 4)) * .4); c = speck(mul(c, .97 + .06 * P.a(3)), .035, 420); return slabs(P, c, .0002 * n, .46 + .10 * (n - .5), '#6d6b67', .0016, .0012, .0014, .3)
@fl('fporcw', 4)
def _(): P = grid(4, 4, 0, .002); n = fb(P.u * 1.5 + P.a(1) * 90, P.v * 1.5, 5, 4); c = mul(mix(col('#f4f2ed'), col('#e6e3dd'), st(.4, .8, n)), .985 + .03 * P.a(3)); return slabs(P, c, 0, np.full((N, N), .10, f32), '#b9b6b0', .0016, .0012, .0012, .22, .8)
@fl('fporcb', 4)
def _(): P = grid(4, 8, .5, .002); a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; n = fb(a * 3, b * 3, 5, 6, .55); c = mix(col('#3a3d42'), col('#2a2c30'), st(.3, .7, n)); c = mix(c, col('#6b5a4c'), st(.62, .8, fb(a * 1.8, b * 1.8, 12, 5)) * .35); return slabs(P, speck(c, .06, 420), .0003 * n, .50 + .12 * (n - .5), '#17181a', .0016, .0012, .0014, .3)
@fl('fconc', 4)
def _():   # poured, trowelled concrete with saw cuts
    P = grid(2, 2, 0, .005); n = per(3, 1, 7, .55); f = per(40, 2, 4); tr = per(5, 3, 3, fy=11); c = mix(col('#a5a39e'), col('#86847f'), st(.28, .72, n)); c = mul(c, .95 + .1 * f); c = mul(c, 1 + .06 * (tr - .5)); c = mix(c, col('#6f6d69'), st(.60, .74, per(4, 5, 5)) * .28); po = st(.985, .997, blur(grain(4), .0011) * 0 + nz(W.X * 0, W.Y * 0, 1) * 0 + per(260, 6, 1)); c = mix(c, col('#4d4b48'), po * .7)
    ck = np.abs(per(3, 7, 6, .55) - .5); cr = 0 * ck; c = mul(c, 1 - .45 * cr); h = .0004 * n - .0009 * po - .0008 * cr; return slabs(P, c, h, .56 + .22 * (n - .5), '#5b5955', .0014, .0010, .003, .25)
@fl('fresin', 4)
def _():   # poured resin: slow swirls under gloss
    a = per(2, 1, 5) - .5; b = per(2, 2, 5) - .5; t = 2 * np.pi / W.S; k = .5 + .5 * np.sin(t * W.X + 9 * a + 3 * np.sin(t * W.Y + 5 * b)); e = .5 + .5 * np.sin(2 * t * W.Y + 14 * b + 6 * a); c = mix(col('#2e6f78'), col('#7fc4bf'), k); c = mix(c, col('#e9f3ea'), st(.80, 1, e) * .75); c = mix(c, col('#143a48'), st(.75, 1, 1 - k) * .6); m = np.exp(-(np.abs(e - .62) / .02) ** 2) * st(.4, .6, k); c = mix(c, col('#d8ae5c'), m * .8); return c, .0004 * a, np.full((N, N), .07, f32) + .05 * (per(5, 9, 3) - .4)
@fl('fresing', 4)
def _(): n = per(2, 1, 6); c = mix(col('#c9c6c0'), col('#b3afa8'), st(.3, .7, n)); c = mix(c, col('#dcd9d2'), st(.55, .8, per(3, 3, 5)) * .5); return speck(c, .02, 500), .0002 * n, np.full((N, N), .14, f32) + .10 * (per(4, 5, 4) - .45)
def hexf(nx, ny, S, kf, cols, gc, gl=.22, dep=.002, vary=.05, gap=.003):
    P = hexes(nx, ny, gap, kf, 900); cc = np.stack([col(x) for x in cols]); c = cc[P.K()]; c = mul(c, 1 + vary * (P.a(9) - .5) * 2); return P, c
@fl('fhexw', 2.42)
def _(): P, c = hexf(14, 16, 2.42, None, ('#f0ede6',), 0); c = mul(c, 1 + .03 * (nz(P.u * 40 + P.a(1) * 90, P.v * 40, 5) - .5)); return slabs(P, c, .0002 * nz(P.u * 30 + P.a(1) * 90, P.v * 30, 6), np.full((N, N), .16, f32), '#8f8b85', .003, .0018, .0018, .25)
@fl('fhexb', 2.42)
def _():
    P, c = hexf(10, 12, 2.42, None, ('#2a2b30',), 0, vary=.10); a = P.a(1) * 90; n = fb(P.u * 9 + a, P.v * 9, 5, 5); c = mul(c, .85 + .35 * n); g = P.a(2) > .86; c = mix(c, mul(flat('#c99a45'), .88 + .24 * fb(P.u * 24 + a, P.v * 160, 6, 3)), g.astype(f32)); return slabs(P, c, .0003 * n, np.where(g, .30, .52 + .1 * (n - .5)).astype(f32), '#121214', .003, .0018, .0018, .25)
@fl('fhexm', 2.42)
def _():   # hexagons in five quiet colours
    g = np.random.default_rng(8).choice(5, (12, 10), p=[.34, .22, .18, .14, .12]); P, c = hexf(10, 12, 2.42, lambda i, j: int(g[j, i]), ('#e9e2d3', '#c9d2c6', '#8fa9a6', '#d99a77', '#3f5a68'), 0, vary=.04); a = P.a(1) * 90; n = fb(P.u * 8 + a, P.v * 8, 5, 5); return slabs(P, mul(c, .92 + .16 * n), .0002 * n, .48 + .1 * (n - .5), '#cfc8ba', .0025, .0016, .0016, .3)
@fl('fkit', 1.92)
def _():   # kit-kat fingers, stacked, glazed
    P = grid(12, 80, 0, .0024, 1600, pad=.006); c = mix(col('#a9bfb2'), col('#7f9d90'), P.a(1)); a = P.a(2) * 99; n = nz(P.u * 30 + a, P.v * 90, 5); c = mul(c, .9 + .2 * n); rd = np.sqrt(np.maximum(0, 1 - (P.v / .0118) ** 2)); c = mul(c, .82 + .22 * rd); return slabs(P, c, .0026 * rd + .0002 * n, np.full((N, N), .14, f32), '#e4ded0', .001, .0006, .0012, .2)
@fl('fkitp', 1.92)
def _():
    P = grid(12, 64, .5, .0026, 1600, pad=.006); k = P.a(1); c = mix(col('#eadfcf'), col('#d9a98f'), st(.45, .55, k)); c = mix(c, col('#b8654f'), (k > .86).astype(f32)); a = P.a(2) * 99; n = nz(P.u * 30 + a, P.v * 90, 5); c = mul(c, .9 + .2 * n); rd = np.sqrt(np.maximum(0, 1 - (P.v / .0148) ** 2)); c = mul(c, .84 + .2 * rd); return slabs(P, c, .0026 * rd + .0002 * n, np.full((N, N), .16, f32), '#f1ebdf', .001, .0006, .0012, .2)
def zellige(cs, gc, n=20):
    P = Pieces(); g = rng(5); w = W.S / n
    for j in range(n):
        for i in range(n): q = g.uniform(-.0014, .0014, 2); P.rect((i + .5) * w + q[0], (j + .5) * w + q[1], w - .0022 + g.uniform(-.001, .0006), w - .0022 + g.uniform(-.001, .0006), ang=g.uniform(-.008, .008), rk=700)
    a = P.a(1) * 99; k = P.a(2); L = np.stack([col(x) for x in cs]); c = L[P.of(g.integers(0, len(cs), P.m))]; n1 = fb(P.u * 14 + a, P.v * 14, 5, 5); c = mul(c, .74 + .5 * n1); c = mix(c, col('#f4f1e4'), st(.60, .78, fb(P.u * 60 + a, P.v * 60, 6, 4)) * .22); e = np.exp(-np.maximum(P.d - .0, 0) / .0022) * st(.35, .75, nz(P.u * 120 + a, P.v * 120, 7)); c = mix(c, col('#b98a66'), e * .8); tl = (P.a(3) - .5) * P.u * .020 + (P.a(4) - .5) * P.v * .020; return slabs(P, c, tl + .0014 * fb(P.u * 16 + a, P.v * 16, 9, 2) - .0006 * e, .10 + .25 * e, gc, .0016, .0012, .0014, .3)
@fl('fzelg', 2)
def _(): return zellige(('#1f6b52', '#2a7f63', '#185544', '#3b8f72', '#226b5e'), '#d8cfba')
@fl('fzelb', 2)
def _(): return zellige(('#1f4f86', '#2a639c', '#173c6b', '#3f7cae', '#22507a'), '#d9d2c2')
@fl('fzelw', 2)
def _(): return zellige(('#efe8d8', '#e4dac5', '#f5f0e4', '#d9cfba'), '#b9ae99')
@fl('fscal', 2)
def _():   # fish scales
    P = Pieces(.006); nx, ny = 12, 24; w = W.S / nx; h = W.S / ny; r = w / 2 - .0012; R0 = w / 2; L = ('#1f7f86', '#2f9a9b', '#166a78', '#58b3aa', '#e8dcc0', '#247a8f')
    # each scale is a disc with the two below cut out of it
    def f(u, v): return np.minimum(np.minimum(r - np.hypot(u, v), np.hypot(u - R0, v - h) - R0 - .0012 + .0012 * 0), np.minimum(np.hypot(u + R0, v - h) - R0, np.hypot(u, v - 2 * h) - R0 + 0 * u)) if 0 else r - np.hypot(u, v)
    X, Y = W.X, W.Y; best = np.full((N, N), -1, np.int32)
    for j in range(-2, ny + 3):   # painted row over row
        for i in range(nx):
            x, y = (i + .5 * (j % 2) + .5) * w, (j + .5) * h
            I, J, xx, yy = P._win(x - R0, x + R0, y - R0 - .004, y + R0 + .004); d = (r - np.hypot(xx - x, yy - y)).astype(f32); ix = np.ix_(J, I); m = (d > -.0024) & (yy > 0) & (yy < W.S)
            for A, B in ((P.d, d), (P.u, xx - x), (P.v, yy - y)): q = A[ix]; q[m] = B[m]; A[ix] = q
            q = P.n[ix]; q[m] = (j % ny) * nx + i; P.n[ix] = q
    P.m = nx * ny; P.kind = [0] * P.m; g = rng(3); cc = np.stack([col(x) for x in L]); c = cc[P.of(g.choice(6, P.m, p=[.28, .24, .2, .12, .04, .12]))]; a = P.a(1) * 99; n = fb(P.u * 16 + a, P.v * 16, 5, 4); c = mul(c, .8 + .38 * n); c = mul(c, 1.08 - .25 * st(0, .12, P.v + .06)); return slabs(P, c, .0006 * n, np.full((N, N), .13, f32), '#e9e2d0', .004, .0022, .0014, .25)
def penny(n, ny, colf, gc, r=.13, gl=.0014):
    P = Pieces(.004); w = W.S / n; h = W.S / ny
    for j in range(ny):
        for i in range(n): P.disc((i + .5 * (j % 2) + .5) * w, (j + .5) * h, w * .455, kind=colf(i, j))
    return P
@fl('fpenny', 1.386, 66, 46)
def _():
    P = penny(56, 64, lambda i, j: 1 if (j % 8 == 0 and (i + (j // 8 % 2) * 4) % 8 == 0) else 2 if (j % 8 in (1, 7) and 0) else 0, 0); cc = np.stack([col('#f1eee6'), col('#1f2024')]); c = cc[P.K()]; c = mul(c, .95 + .1 * P.a(1)); z = cl(P.d / .008); return slabs(P, c, .0012 * np.sqrt(1 - (1 - z) ** 2), np.full((N, N), .15, f32), '#9b968d', .001, .0006, .001, .2)
@fl('fpennyc', 1.386, 66, 46)
def _():
    g = np.random.default_rng(5).random((64, 56)); P = penny(56, 64, lambda i, j: int(np.searchsorted([.42, .66, .82, .93], g[j, i])), 0); cc = np.stack([col(x) for x in ('#e98f7a', '#f3c9ae', '#c95f52', '#f6e6d2', '#d9a441')]); c = cc[P.K()]; c = mul(c, .93 + .14 * P.a(1)); z = cl(P.d / .008); return slabs(P, c, .0012 * np.sqrt(1 - (1 - z) ** 2), np.full((N, N), .15, f32), '#fbf4ea', .001, .0006, .001, .2)
@fl('fcheck', 3)
def _():   # a diner's black and white, with years of polish
    P = grid(10, 10, 0, .0012, kind=lambda i, j: (i + j) % 2); k = P.K().astype(f32); c = mix(col('#f0ece2'), col('#1d1e22'), k); a = P.a(1) * 99; sw = nz(P.u * 9 + a, P.v * 34 + 3 * nz(P.u * 5, P.v * 5 + a, 3), 5); c = c + ((sw - .5) * mix(.05, .07, k))[..., None]; fl_ = st(.80, .88, nz(P.u * 60 + a, P.v * 110, 8)); c = mix(c, mix(col('#c9c4b8'), col('#55565c'), k), fl_ * .5); c, r = scuff(c, np.full((N, N), .24, f32), 1.4); return slabs(P, c, 0, r, '#4a4844', .0012, .0005, .0006, .25)
@fl('fcheckg', 3)
def _(): P = grid(10, 10, 0, .0012, kind=lambda i, j: (i + j) % 2); k = P.K().astype(f32); c = mix(col('#f1ead8'), col('#7fa88f'), k); a = P.a(1) * 99; sw = nz(P.u * 9 + a, P.v * 34 + 3 * nz(P.u * 5, P.v * 5 + a, 3), 5); c = c + ((sw - .5) * .06)[..., None]; c, r = scuff(c, np.full((N, N), .24, f32), 1.4); return slabs(P, c, 0, r, '#8b8676', .0012, .0005, .0006, .25)
@fl('ftriang', 2.4)
def _():   # two-tone triangles, each tile turned its own way
    n = 12; x, y, i, j = cell(n); g = np.random.default_rng(12).integers(0, 4, (n, n))[j, i]; d = np.choose(g, [x - y, x + y, y - x, -x - y]) * .7071; P = grid(n, n, 0, .002); t = fill(d); nn = fb(P.u * 10 + P.a(1) * 90, P.v * 10, 5, 4); c = mix(col('#ece5d6'), col('#24455c'), t); c = mul(c, .93 + .14 * nn); return slabs(P, c, .0001 * nn, .42 + .1 * (nn - .5), '#b8b0a0', .0016, .001, .0012, .3)
@fl('farcs', 2.4)
def _():   # quarter circles that join up into curling roads
    n = 8; x, y, i, j = cell(n); g = np.random.default_rng(31).integers(0, 2, (n, n))[j, i]; x = np.where(g, x, -x); r1 = np.hypot(x + 1, y + 1); r2 = np.hypot(x - 1, y - 1); r = np.minimum(r1, r2); k = [fill(.21 - np.abs(r - 1)), fill(.07 - np.abs(r - 1))]; c = flat('#efe4cc'); c = mix(c, col('#d97b4a'), k[0]); c = mix(c, col('#f3ead6'), k[1]); c = mix(c, col('#2f5a5e'), fill(.42 - r) ); c = mix(c, col('#e5b04c'), fill(.18 - r)); P = grid(n, n, 0, .0016); nn = fb(P.u * 8 + P.a(1) * 90, P.v * 8, 5, 4); return slabs(P, mul(c, .92 + .16 * nn), .0001 * nn, .46 + .1 * (nn - .5), '#b3a68c', .0016, .001, .0010, .28)
@fl('fbauh', 2.4)
def _():   # bold shapes, one of eight to a tile
    n = 8; x, y, i, j = cell(n); G = np.random.default_rng(7); k = G.integers(0, 7, (n, n))[j, i]; t = G.integers(0, 4, (n, n))[j, i]; cs = np.stack([col(z) for z in ('#e8dcc3', '#d1503a', '#e8b03d', '#28505c', '#1f2126', '#8fb0a5')]); A = G.integers(0, 6, (n, n)); B = (A + G.integers(1, 6, (n, n))) % 6; C = (B + G.integers(1, 5, (n, n))) % 6; C = np.where(C == A, (C + 1) % 6, C); A, B, C = cs[A[j, i]], cs[B[j, i]], cs[C[j, i]]
    X = np.choose(t, [x, -y, -x, y]); Y = np.choose(t, [y, x, -y, -x]); q = np.hypot(X + 1, Y + 1); m1 = np.choose(k, [fill(2 - q), fill(.8 - np.hypot(X, Y)), fill(X), fill((X + Y) * .7), fill(1 - np.hypot(X, Y + 1)), fill(np.sin(Y * 2.5 * np.pi) * .13), fill(1.0 - np.hypot(X + 1, Y))]); m2 = np.choose(k, [fill(1.05 - q), fill(.36 - np.hypot(X, Y)), fill(.42 - np.hypot(X - .5, Y)), fill(.3 - np.hypot(X - .45, Y - .45)), fill(1 - np.hypot(X, Y - 1)), np.zeros((N, N), f32), fill(1 - np.hypot(X - 1, Y))]); c = mix(mix(A, B, m1), C, m2); P = grid(n, n, 0, .002); nn = fb(P.u * 8 + P.a(1) * 90, P.v * 8, 5, 4); return slabs(P, mul(c, .92 + .16 * nn), .0001 * nn, .44 + .1 * (nn - .5), '#d8cfbd', .0016, .001, .0012, .3)
@fl('fblack', 3)
def _(): P = grid(5, 10, .5, .0025); a = P.a(1) * 99; n = fb(P.u * 6 + a, P.v * 6, 5, 6, .6); c = mul(mix(col('#26272a'), col('#1b1b1e'), n), .92 + .16 * P.a(2)); return slabs(P, speck(c, .10, 500), .0005 * fb(P.u * 40 + a, P.v * 40, 9, 3), .72 + .1 * (n - .5), '#0c0c0d', .002, .0015, .0016, .2)
@fl('fglass', 2)
def _():   # lit from below
    P = grid(4, 4, 0, .026, 260); x = cl(P.d / .02); hx = P.u; n = fb(P.u * 8 + P.a(1) * 90, P.v * 8, 5, 4); f = np.exp(-(np.hypot(P.u, P.v) / .21) ** 2); g = mix(col('#8fd8ff'), col('#fff4d8'), f); g = mul(g, (.50 + .42 * f) * (.92 + .16 * n)); dots = st(.0032, .0024, np.hypot((P.u % .03) - .015, (P.v % .03) - .015)); g = mul(g, 1 - .3 * dots); m = st(-.0006, .0006, P.d); fr = mul(flat('#3c4046'), .85 + .3 * nz(W.X * 300, W.Y * 14, 6)); c = mix(fr, mix(col('#bfe4f2'), col('#e9f6f8'), f), m); return c, mix(.0015, .0006 * dots + bevel(P, .004, .002) * 1, m), mix(.38, .12 + .3 * dots, m), mul(g, m * st(0, .006, P.d))
@fl('fplank', 4)
def _():   # porcelain planks with a stone's grey grain
    P = planks(16, 1.33, .002, 7); c, h, r = wood(P, ('#d5cec3', '#a49c90', '#8a8278'), tone=.12, pore=.3, ring=1.); return slabs(P, c, h * .5, np.full((N, N), .38, f32), '#8f887d', .0014, .001, .0012, .3)
@fl('fsubw', 2.4)
def _():   # glazed brick tiles laid in blocks
    P = Pieces(.006); n = 8; w = W.S / n
    for j in range(n):
        for i in range(n):
            for k in range(3): o = (k - 1) * w / 3; a = (i + j) % 2; P.rect((i + .5) * w + (o if a else 0), (j + .5) * w + (0 if a else o), w - .003, w / 3 - .003, ang=np.pi / 2 * a, rk=900)
    c = mul(mix(col('#20406b'), col('#2d5a8e'), P.a(1)), 1); a = P.a(2) * 99; n1 = fb(P.u * 14 + a, P.v * 14, 5, 4); return slabs(P, mul(c, .84 + .32 * n1), .0008 * n1 + .002 * st(0, .012, P.d), np.full((N, N), .12, f32), '#e6dfd0', .002, .001, .0014, .3)
@fl('fwave', 2.4)
def _():   # long glazed waves
    P = Pieces(.01); n = 16; w = W.S / n; A = .032; t = 2 * np.pi / (W.S / 6); L = W.S / 6; yy = W.Y - A * np.sin(t * W.X) * 1.; k = yy / w; r0 = np.floor(k).astype(int); fy = (k - r0 - .5) * w; xs = W.X + (r0 % 2) * L / 2; ci = np.floor(xs / L).astype(int); fx = (xs / L - ci - .5) * L; P.d = np.minimum(w / 2 - np.abs(fy), L / 2 - np.abs(fx)).astype(f32) - .0014; P.d *= 1 / np.sqrt(1 + (A * t * np.cos(t * W.X)) ** 2) ** .5; P.u, P.v = fx.astype(f32), fy.astype(f32); P.n = ((r0 % n) * 6 + ci % 6).astype(np.int32); P.m = n * 6; c = np.stack([col(x) for x in ('#e7e0d0', '#7fa7a9', '#2f6878')])[(r0 % 4 // 1 % 4 == 0) * 2 + (r0 % 4 == 2) * 1]; a = P.a(1) * 99; n1 = fb(P.u * 9 + a, P.v * 9, 5, 4); return slabs(P, mul(c, .88 + .24 * n1), .0005 * n1, np.full((N, N), .16, f32), '#f3ecdd', .004, .002, .0014, .25)
@fl('fcross', 2.4)
def _():   # stars and crosses
    n = 8; x, y, i, j = cell(n); k = .7071; sq = lambda u, v: np.minimum(1 - np.maximum(np.abs(u), np.abs(v)) * 1 / .7071 * .7071, 1)
    d1 = .7071 - np.maximum(np.abs(x), np.abs(y)); d2 = .7071 - np.maximum(np.abs(x + y), np.abs(x - y)) * .7071; D = np.maximum(d1, d2) * W.S / n / 2; P = Pieces(); g = .0015; P.d = np.where(D > 0, D - g, -D - g).astype(f32); X2 = np.where(D > 0, x, (x % 2) - 1); Y2 = np.where(D > 0, y, (y % 2) - 1); u2, v2 = W.X / W.S * n + .5, W.Y / W.S * n + .5; ii, jj = np.floor(u2).astype(int) % n, np.floor(v2).astype(int) % n; P.u = np.where(D > 0, x, (u2 - np.floor(u2)) * 2 - 1).astype(f32) * W.S / n / 2; P.v = np.where(D > 0, y, (v2 - np.floor(v2)) * 2 - 1).astype(f32) * W.S / n / 2; P.n = np.where(D > 0, j * n + i, n * n + jj * n + ii).astype(np.int32); P.m = 2 * n * n; s = st(0, 1e-6, D); a = P.a(1) * 99; n1 = fb(P.u * 12 + a, P.v * 12, 5, 4); c = mix(mix(col('#c96a45'), col('#dc8a5e'), P.a(2)), mix(col('#f0e6d2'), col('#e2d4b9'), P.a(3)), s); return slabs(P, mul(c, .82 + .34 * n1), .0008 * n1, .24 + .15 * n1, '#a89b84', .003, .002, .0014, .3)
@fl('fcube3', 2.4)
def _():   # rhombs in three greys: steps, or cubes
    P = Pieces(.006); nx, ny = 10, 12; w = W.S / nx; h = W.S / ny; r = h / 1.5
    for j in range(ny):
        for i in range(nx):
            x, y = (i + .5 * (j % 2) + .5) * w, (j + .5) * h; V = [(x + w / 2 * a, y + r * b) for a, b in ((0, -1), (1, -.5), (1, .5), (0, 1), (-1, .5), (-1, -.5))]
            for k, (a, b, c) in enumerate(((5, 0, 1), (1, 2, 3), (3, 4, 5))): Q = np.array([(x, y), V[a], V[b], V[c]]); m = Q.mean(0); P.poly(m + (Q - m) * .975, 0, kind=k)
    c = np.stack([col('#e9e6df'), col('#3a3d44'), col('#9a9da0')])[P.K()]; a = P.a(1) * 99; n = fb(P.u * 8 + a, P.v * 8, 5, 5); return slabs(P, mul(c, .92 + .16 * n), .0002 * n, .42 + .1 * (n - .5), '#c5c1b8', .002, .0012, .0012, .3)
@fl('fpicket', 2.4)
def _():   # long pickets
    P = Pieces(.006); nx = 24; w = W.S / nx; L = W.S / 8; e = w * .55
    for j in range(8):
        for i in range(nx): x = (i + .5) * w; y = (j + .5 + .5 * (i % 2)) * L; a = w / 2 - .0014; b = L / 2 + e / 2 - .0016; b2 = L / 2 - e / 2 - .0008; P.poly([(x, y - b), (x + a, y - b2), (x + a, y + b2), (x, y + b), (x - a, y + b2), (x - a, y - b2)], np.pi / 2)
    c = mix(col('#d9c7c0'), col('#b58f8a'), st(.2, .9, P.a(1))); c = mix(c, col('#7a4a50'), (P.a(3) > .88).astype(f32)); a = P.a(2) * 99; n = fb(P.u * 12 + a, P.v * 12, 5, 4); return slabs(P, mul(c, .88 + .24 * n), .0006 * n, np.full((N, N), .15, f32), '#f0e9e0', .0025, .0016, .0014, .28)
@fl('fsteel', 3)
def _():   # brushed steel squares, turned alternately
    P = grid(6, 6, 0, .002, kind=lambda i, j: (i + j) % 2); k = P.K(); u, v = np.where(k, P.v, P.u), np.where(k, P.u, P.v); a = P.a(1) * 99; n = nz(u * 6 + a, v * 900, 5) * .6 + .4 * nz(u * 20 + a, v * 1900, 6); c = mul(mix(col('#b9bdc1'), col('#8d9297'), k.astype(f32) * .55), .80 + .34 * n); return slabs(P, c, .00002 * n, .30 + .12 * n, '#35383c', .002, .0015, .0014, .3, .6)
@fl('fcork', 4)
def _(): P = grid(8, 8, 0, .0008); Q = stones(110, 5, .9, .0004, 0, pad=.004); t = Q.a(1); c = mix(col('#d09a5e'), col('#9a6233'), st(.1, .95, t)); c = mix(c, col('#5a3318'), (Q.a(2) > .93).astype(f32) * .8); c = mul(c, .9 + .2 * nz(W.X * 240, W.Y * 240, 5)); c = mul(c, 1 - .28 * np.exp(-(Q.d / .0012) ** 2)); c = mul(c, .95 + .1 * P.a(3)); return slabs(P, c, .0003 * st(0, .002, Q.d), np.full((N, N), .72, f32), '#5e3b1e', .0012, .0006, .0006, .3)

# ================================================================== patterned tiles
def cement(c, P, gc='#8d8472', wear=.6):
    a = P.a(1) * 99; n = fb(P.u * 9 + a, P.v * 9, 5, 5); c = mul(c, .88 + .22 * n); w = st(.52, .72, per(5, 61, 5)); c = mix(c, c.mean(-1, keepdims=True) * .35 + c * .55 + .10, w * wear * .55); ch = np.exp(-np.maximum(P.d, 0) / .004) * st(.62, .74, nz(P.u * 60 + a, P.v * 60, 8)); c = mix(c, col('#cfc3ab'), ch * .8); return slabs(P, c, .0002 * n - .0012 * ch, .55 + .14 * (n - .5) + .1 * w, gc, .0016, .001, .0010, .28)
@fl('terra', 3)
def _():   # hand-made terracotta squares
    P = Pieces(); g = rng(5); n = 10; w = W.S / n
    for j in range(n):
        for i in range(n): q = g.uniform(-.0018, .0018, 2); P.rect((i + .5) * w + q[0], (j + .5) * w + q[1], w - .009, w - .009, ang=g.uniform(-.006, .006), rk=260)
    a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; n1 = fb(a * 7, b * 7, 5, 6, .55); cc = np.stack([col(x) for x in ('#c4673f', '#b55835', '#cf7a4c', '#a94f32', '#d18a5c')]); c = cc[P.of(g.integers(0, 5, P.m))]; c = mul(c, .78 + .42 * n1); c = mix(c, col('#e3b48c'), st(.60, .80, fb(a * 3, b * 3, 9, 4)) * .35); c = mix(c, col('#6e3524'), st(.62, .72, fb(a * 70, b * 70, 6, 4)) * .4); z = cl(P.d / .05); return slabs(P, c, .0012 * n1 + .0016 * z * (2 - z), .74 + .1 * (n1 - .5), '#b3a28a', .006, .004, .0035, .25)
@fl('fencst', 2)
def _():   # encaustic cement: eight-pointed stars
    n = 8; x, y, i, j = cell(n); P = grid(n, n, 0, .0012); r = np.hypot(x, y); c = flat('#e6dcc6'); X, Y = np.abs(x), np.abs(y); cr = star(X - 1, Y - 1, 8, .62, .40); c = mix(c, col('#7f9aa0'), fill(cr)); c = mix(c, col('#233a4c'), fill(star(x, y, 8, .92, .52))); c = mix(c, col('#e6dcc6'), fill(star(x, y, 8, .76, .43))); c = mix(c, col('#b5533c'), fill(star(x, y, 8, .60, .34))); c = mix(c, col('#e2b25c'), fill(star(x, y, 8, .28, .15))); c = mix(c, col('#233a4c'), fill(.20 - np.hypot(X - 1, Y - 1))); return cement(c, P)
@fl('fencfl', 2)
def _():   # encaustic cement: flowers in rings
    n = 8; x, y, i, j = cell(n); P = grid(n, n, 0, .0012); r = np.hypot(x, y); a = np.arctan2(y, x); X, Y = np.abs(x), np.abs(y); q = np.hypot(X - 1, Y - 1); c = flat('#d9cdb4'); c = mix(c, col('#2f4f46'), fill(.10 - np.abs(q - .78))); c = mix(c, col('#8fae9c'), fill(.62 - q)); pet = lambda k, R, w, o=0: R * np.abs(np.cos(k * (a - o) / 2)) ** w; c = mix(c, col('#2f4f46'), fill(pet(8, .86, .55) - r)); c = mix(c, col('#e8ddc6'), fill(pet(8, .74, .75) - r)); c = mix(c, col('#c4694a'), fill(pet(8, .52, .8, np.pi / 8) - r)); c = mix(c, col('#e6b95e'), fill(.17 - r)); b = np.arctan2(Y - 1, X - 1); c = mix(c, col('#e8ddc6'), fill(.46 * np.abs(np.cos(2 * b)) ** .7 - q)); c = mix(c, col('#c4694a'), fill(.15 - q)); return cement(c, P)
@fl('fdeco', 2)
def _():   # 1930s fans, black and cream with gold
    nx, ny = 5, 10; w = W.S / nx; h = W.S / ny; c = flat('#17171b'); D = np.full((N, N), -9., f32); gold = np.zeros((N, N), f32); R = w / 2
    for j in range(-3, ny + 3):
        for o in (-1, 0, 1):
            xx = ((W.X / w + .5 * (j % 2) + .5) % 1 - .5) * w; yy = W.Y - (j + 1) * h if 0 else W.Y - (j * h + R); r = np.hypot(xx, yy); a = np.arctan2(xx, -yy); m = (r < R).astype(f32) if 0 else st(R + .0006, R - .0006, r)
            if o: continue
            ray = .5 + .5 * np.cos(a * 14 * 2); f = flat('#efe6d0'); f = mix(f, col('#17171b'), st(.44, .56, ray) * st(R * .30, R * .30 + .0012, r) * st(R * .80, R * .80 - .0012, r)); f = mix(f, col('#1f4a4c'), st(R * .82, R * .82 + .0012, r) * st(R * .93, R * .93 - .0012, r)); gg = np.maximum.reduce([np.exp(-((r - R * k) / .0022) ** 4) for k in (.30, .81, .965)]); f = mix(f, col('#d3a545'), gg); f = mix(f, col('#d3a545'), st(R * .13, R * .13 - .0012, r)); f = mix(f, col('#17171b'), st(R * .985, R * .985 + .0008, r)); c = mix(c, f, m); gold = mix(gold, cl(gg + st(R * .13, R * .13 - .0012, r)), m)
    n = per(6, 3, 5); c = mul(c, .95 + .1 * n); c = mix(c, mul(c, .8 + .4 * nz(W.X * 260, W.Y * 260, 5)), gold); c, r = scuff(c, np.full((N, N), .20, f32)); return c, .0003 * gold, mix(r, .30, gold)
@fl('fsunb', 2)
def _():   # a sunburst to a tile, each turned
    n = 4; x, y, i, j = cell(n); P = grid(n, n, 0, .0014); sx, sy = np.where(i % 2, x, -x), np.where(j % 2, y, -y); X, Y = sx + 1, sy + 1; r = np.hypot(X, Y); a = np.arctan2(Y, X); k = 9; f = (a / (np.pi / 2) * k); t = st(.46, .54, np.abs((f % 2) - 1)); c = mix(col('#1f3f3f'), col('#e9dfc6'), t); e = np.abs(f - np.round(f)) / k * np.pi / 2 * r; gg = st(.016, .008, e); gg = np.maximum(gg, st(.022, .014, np.abs(r - 1.96))) ; out = st(1.95, 1.97, r); c = mix(c, col('#17171b'), out); c = mix(c, col('#e9dfc6'), fill(.46 - r) ); c = mix(c, col('#17171b'), fill(.36 - r)); gg = np.maximum(gg * st(.44, .47, r) * st(2.0, 1.97, r), st(.022, .014, np.abs(r - .46))); c = mix(c, col('#cf9f43'), gg); nn = fb(P.u * 6 + P.a(1) * 90, P.v * 6, 5, 4); c = mul(c, .94 + .12 * nn); return slabs(P, c, .0002 * gg, mix(np.full((N, N), .2, f32), .3, gg), '#2a2a2c', .0014, .0008, .0008, .25)
@fl('fazul', 2)
def _():   # azulejo: blue brushwork on white glaze
    n = 8; x, y, i, j = cell(n); P = grid(n, n, 0, .0016); wx, wy = .02 * (nz(W.X * 30, W.Y * 30, 3) - .5) * 2, .02 * (nz(W.X * 30, W.Y * 30, 4) - .5) * 2; x, y = x + wx, y + wy; X, Y = np.abs(x), np.abs(y); r = np.hypot(x, y); a = np.arctan2(y, x); q = np.hypot(X - 1, Y - 1); ink_ = np.zeros((N, N), f32); lt = ink_.copy()
    pet = lambda k, R, w, o=0: R * np.abs(np.cos(k * (a - o) / 2)) ** w; o1 = pet(8, .50, .7) - r; lt = np.maximum(lt, fill(o1)); ink_ = np.maximum(ink_, fill(.022 - np.abs(o1))); ink_ = np.maximum(ink_, fill(.12 - r)); o2 = pet(4, .92, 2.2, np.pi / 4) - r; lt = np.maximum(lt, fill(o2) * .8 * (1 - fill(o1))); ink_ = np.maximum(ink_, fill(.02 - np.abs(o2)) * (1 - fill(o1))); ink_ = np.maximum(ink_, fill(.05 - np.abs(q - .50))); ink_ = np.maximum(ink_, fill(.018 - np.abs(q - .60))); b = np.arctan2(Y - 1, X - 1); lt = np.maximum(lt, fill(.40 * np.abs(np.cos(2 * b)) ** .6 - q)); ink_ = np.maximum(ink_, fill(.10 - q)); s = np.minimum(np.hypot(X - .72, Y - .20), np.hypot(X - .20, Y - .72)); ink_ = np.maximum(ink_, fill(.045 - s)); s2 = np.minimum(np.hypot(X - .92, Y), np.hypot(X, Y - .92)); lt = np.maximum(lt, fill(.13 - s2)); ink_ = np.maximum(ink_, fill(.016 - np.abs(s2 - .13)))
    br = .72 + .5 * nz(W.X * 22, W.Y * 22, 7) * nz(W.X * 70, W.Y * 70, 8) * 1.6; c = flat('#f1efe6'); c = mul(c, .97 + .06 * P.a(2)); c = mix(c, col('#6f9bd1'), cl(lt * br * .85)); c = mix(c, col('#1c3f8a'), cl(ink_ * br)); cr = np.exp(-(np.abs(nz(W.X * 26 + P.a(3) * 40, W.Y * 26, 11) - .5) / .010) ** 2) * .16; c = mul(c, 1 - cr * .5); return slabs(P, c, .0006 * fb(P.u * 10 + P.a(1) * 90, P.v * 10, 5, 3), np.full((N, N), .13, f32), '#a59d8c', .002, .0014, .0012, .3)
@fl('fvict', 2.4)
def _():   # Victorian octagons and dots
    n = 12; x, y, i, j = cell(n); s = W.S / n / 2; q = .30; X, Y = np.abs(x), np.abs(y); d1 = np.minimum(1 - np.maximum(X, Y), (2 - q * 1.4142 * 1. - X - Y) * .7071) * s - .0012; d2 = (q * 1.4142 - (2 - X - Y)) * .7071 * s - .0012 ; P = Pieces(); D = d1 > d2; P.d = np.maximum(d1, d2).astype(f32); u2, v2 = W.X / W.S * n + .5, W.Y / W.S * n + .5; ii, jj = np.floor(u2).astype(int) % n, np.floor(v2).astype(int) % n; P.u = np.where(D, x, (u2 - np.floor(u2)) * 2 - 1).astype(f32) * s; P.v = np.where(D, y, (v2 - np.floor(v2)) * 2 - 1).astype(f32) * s; P.n = np.where(D, j * n + i, n * n + jj * n + ii).astype(np.int32); P.m = 2 * n * n
    c = mix(mix(col('#e9dfca'), col('#dccfb4'), P.a(1)), np.stack([col('#1f2024'), col('#9c3f30')])[(ii + jj) % 2], 1 - D.astype(f32)); a = P.a(2) * 99; n1 = fb(P.u * 12 + a, P.v * 12, 5, 4); return slabs(P, mul(c, .88 + .22 * n1), .0002 * n1, .38 + .12 * (n1 - .5), '#6e675a', .0016, .001, .0012, .3)
@fl('fgreek', 2.4)
def _():   # mosaic with a wave of little stones
    n = 160; m = 160; P = grid(n, m, 0, .0026, 0, pad=.003); g = rng(4); i, j = np.meshgrid(np.arange(n), np.arange(m)); t = 2 * np.pi / 40; band = (j % 40); c0 = np.where((band < 3) | ((band >= 25) & (band < 28)), 1, 0); y = band - 14; wv = 5.2 * np.sin(i * t * 2); c0 = np.where((np.abs(y - wv) < 1.9) & (band > 4) & (band < 24), 1, c0); wv2 = 5.2 * np.sin(i * t * 2 + np.pi); c0 = np.where((np.abs(y - wv2) < 1.9) & (band > 4) & (band < 24) & (c0 == 0), 2, c0); f1 = ((i % 20 - 10) ** 2 + (band - 33.5) ** 2); c0 = np.where((band >= 28) & (f1 < 11), 3, c0); c0 = np.where((band >= 28) & (f1 < 2.6), 1, c0); cc = np.stack([col(x) for x in ('#e9dfc9', '#2b2b30', '#b0573f', '#c89a4a')]); lum = g.uniform(.80, 1.08, (m, n)); c = mul(cc[c0.ravel()][P.n], lum.ravel().astype(f32)[P.n]); a = P.a(1) * 99; n1 = nz(W.X * 260 + a, W.Y * 260, 5); tl = (P.a(3) - .5) * P.u * .10 + (P.a(4) - .5) * P.v * .10; return slabs(P, mul(c, .9 + .2 * n1), tl, .40 + .2 * P.a(5), '#a3977f', .0016, .001, .0012, .15)
@fl('fmoroc', 2)
def _():   # a lattice of lanterns
    n = 5; x, y, i, j = cell(n); s = W.S / n / 2
    def lan(u, v): u, v = np.abs(u), np.abs(v); return np.maximum(np.minimum(.52 - np.hypot(u, v - .0) + .06, 9), np.maximum(np.minimum(.30 - np.hypot(u - .0, v - .62), 9), .30 - np.hypot(u - .62, v)))
    f = np.cos(np.pi * x) + np.cos(np.pi * y); wob = .32 * np.cos(2 * np.pi * x) * 1 + .32 * np.cos(2 * np.pi * y); F = f - .0 + .55 * np.sin(np.pi * x) * 0 + .42 * (np.cos(np.pi * x) ** 3 - np.cos(np.pi * y) ** 3) * 0 + .38 * np.sin(2 * np.pi * x) * np.sin(2 * np.pi * y) * 0 + .30 * (np.cos(3 * np.pi * x) + np.cos(3 * np.pi * y)); gx = np.gradient(F, axis=1); gy = np.gradient(F, axis=0); gl = np.sqrt(gx * gx + gy * gy) + .012; D = F / gl * W.S / N; D = np.clip(D, -.2, .2); P = Pieces(); IN = D > 0; P.d = (np.abs(D) - .0022).astype(f32); u2, v2 = W.X / W.S * n, W.Y / W.S * n; P.n = np.where(IN, j * n + i, n * n + (np.floor(v2 + .5).astype(int) % n) * n + np.floor(u2 + .5).astype(int) % n).astype(np.int32); P.m = 2 * n * n; P.u = np.where(IN, x, (u2 + .5) % 1 * 2 - 1).astype(f32) * s; P.v = np.where(IN, y, (v2 + .5) % 1 * 2 - 1).astype(f32) * s; a = P.a(1) * 99; n1 = fb(P.u * 12 + a, P.v * 12, 5, 5); c = mix(mix(col('#1d5f73'), col('#2b7f8d'), P.a(2)), mix(col('#e9dcc0'), col('#dcc9a3'), P.a(3)), 1 - IN.astype(f32)); return slabs(P, mul(c, .78 + .42 * n1), .001 * n1, .14 + .1 * n1, '#c0b08f', .004, .0025, .0016, .3)

# ================================================================== carpets and mats
def tuft(c, h, r=.95): return c, h, np.full((N, N), r, f32)
def loops(nx, ny, cf, off=.5, hh=.0035, fuzz=.4):
    """rows of little loops of yarn: cf(i, j) -> colour index"""
    x, y = W.X / W.S * nx, W.Y / W.S * ny; j = np.floor(y).astype(int); x = x + off * (j % 2); i = np.floor(x).astype(int) % nx; u, v = (x - np.floor(x)) * 2 - 1, (y - j) * 2 - 1; j = j % ny; g = rng(33).random((ny, nx, 3)).astype(f32)[j, i]; u = u + (g[..., 0] - .5) * .3; v = v + (g[..., 1] - .5) * .3; q = np.sqrt(np.maximum(0, 1 - u * u * .86 - v * v * .86)); st_ = .5 + .5 * np.sin((u * 2.2 + v * 5) * 3.2); return i, j, q, st_, g[..., 2], hh * q + .0004 * st_ * fuzz
@fl('fcarpg', 2, 66, 50)
def _(): i, j, q, s, g, h = loops(200, 200, None); c = mix(col('#8f959c'), col('#6b7178'), g); c = mul(c, .42 + .62 * q + .10 * s); c = mul(c, .94 + .12 * per(8, 3, 4)); return tuft(c, h)
@fl('fcarps', 2, 66, 50)
def _(): i, j, q, s, g, h = loops(180, 180, None); k = nz(j * .0 + (j // 6) * 3.7, 0 * W.X, 5); b = (j // 6) % 6; cc = np.stack([col(x) for x in ('#d9c9ab', '#c4683f', '#d9c9ab', '#2f5963', '#e0b04e', '#2f5963')]); c = mul(cc[b], .84 + .3 * g); return tuft(mul(c, .42 + .62 * q + .10 * s), h)
@fl('fplush', 4)
def _():   # deep red pile, brushed this way and that
    n = per(3, 1, 5); f = per(260, 2, 2); b = per(7, 4, 4); c = mix(col('#a02331'), col('#6e1322'), st(.35, .65, n)); c = mul(c, .80 + .40 * f); c = mul(c, 1 + .22 * (b - .5)); return tuft(c, .0022 * f + .002 * b, .98)
@fl('fshag', 2, 66, 50)
def _():   # long cream wool
    a = per(6, 1, 4) * 12.56; u = W.X; v = W.Y; H = np.zeros((N, N), f32) - 1; C = np.zeros((N, N), f32); g = rng(5); k = N / W.S
    n = 21000; x = g.random(n) * W.S; y = g.random(n) * W.S; th = a[(y * k).astype(int) % N, (x * k).astype(int) % N] + g.normal(0, .5, n); L = g.uniform(.03, .06, n); z = g.random(n); cu = g.normal(0, 9, n); m = 60; t = np.linspace(0, 1, m)[None]; an = th[:, None] + cu[:, None] * t * L[:, None]; px = x[:, None] + np.cumsum(np.cos(an), 1) * L[:, None] / m; py = y[:, None] + np.cumsum(np.sin(an), 1) * L[:, None] / m; hz = (z[:, None] * .7 + .5 * np.sin(t * 2.7)).astype(f32); tw = .5 + .5 * np.sin(t * L[:, None] * 900 + z[:, None] * 40); o = np.argsort(z)
    for w in range(-3, 4):
        for e in range(-3, 4):
            q = w * w + e * e
            if q > 10: continue
            I = ((px[o] * k).astype(int) + w) % N; J = ((py[o] * k).astype(int) + e) % N; val = hz[o] - q * .035; np.maximum.at(H, (J.ravel(), I.ravel()), val.ravel())
    H = blur(H, .0006); H = np.maximum(H, .12); t0 = st(-.1, 1.15, H); c = mix(col('#b3a084'), col('#f6ecd8'), t0); c = mul(c, .80 + .22 * t0); return tuft(c, .010 * H, .97)
@fl('fherrc', 2, 66, 50)
def _():   # woven wool herringbone
    n = 200; x, y = W.X / W.S * n, W.Y / W.S * n; z = np.abs((x % 20) - 10); s = (y + z) / 2; k = np.floor(s) % 4; f = s - np.floor(s); d = (k < 2); b = np.sqrt(np.maximum(0, 1 - (f * 2 - 1) ** 2)); g = nz(W.X * 700, W.Y * 700, 5); c = mix(col('#d8cdb8'), col('#5b5a5c'), d.astype(f32)); c = mul(c, (.62 + .40 * b) * (.86 + .28 * g)); e = np.exp(-(np.minimum(z, 10 - z) / .35) ** 2); c = mul(c, 1 - .25 * e); return tuft(c, .0011 * b + .0004 * g - .0005 * e)
@fl('ftartan', 2, 66, 50)
def _():
    sett = [(9, '#1f3d2e'), (2, '#e2b13c'), (9, '#1f3d2e'), (12, '#8f1f2a'), (2, '#ece4d2'), (12, '#8f1f2a'), (4, '#15161c')]; L = np.concatenate([[col(c)] * k for k, c in sett]); m = len(L); n = m * 4; x, y = W.X / W.S * n, W.Y / W.S * n; i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - i, y - j; up = ((i + j) % 4 < 2); c = np.where(up[..., None], L[i % m], L[j % m]); a = np.where(up, fx, fy); b = np.sqrt(np.maximum(0, 1 - (a * 2 - 1) ** 2)); g = nz(W.X * 800, W.Y * 800, 5); c = mul(c, (.60 + .42 * b) * (.84 + .32 * g)); return tuft(c, .0016 * b + .0005 * g)
@fl('fpersia', 2, 72, 50)
def _():   # an old patterned rug, wall to wall
    n = 2; x, y, i, j = cell(n); K = 90; x, y = np.floor(x * K) / K, np.floor(y * K) / K; X, Y = np.abs(x), np.abs(y); r = np.hypot(x, y); a = np.arctan2(y, x); q = np.hypot(X - 1, Y - 1); fa = lambda d: st(-.006, .006, d); c = flat('#8f2a2c')
    md = .72 - (X + Y * .82) + .06 * np.cos(10 * a); c = mix(c, col('#22324f'), fa(md)); c = mix(c, col('#d9b36a'), fa(.018 - np.abs(md))); m2 = .46 - (X + Y * .82) + .05 * np.cos(8 * a); c = mix(c, col('#c9a27a'), fa(m2)); c = mix(c, col('#8f2a2c'), fa(.30 * (.72 + .28 * np.cos(8 * a)) - r)); c = mix(c, col('#e9d9b4'), fa(.17 * (.72 + .28 * np.cos(8 * a)) - r)); c = mix(c, col('#22324f'), fa(.06 - r)); b = np.arctan2(Y - 1, X - 1); c = mix(c, col('#22324f'), fa(.60 + .05 * np.cos(12 * b) - q)); c = mix(c, col('#d9b36a'), fa(.016 - np.abs(.60 + .05 * np.cos(12 * b) - q))); c = mix(c, col('#c9a27a'), fa(.40 + .04 * np.cos(8 * b) - q)); c = mix(c, col('#8f2a2c'), fa(.25 * (.75 + .25 * np.cos(8 * b)) - q)); c = mix(c, col('#e9d9b4'), fa(.12 * (.75 + .25 * np.cos(8 * b)) - q))
    vx, vy = np.sin(9 * X + 2.2 * np.sin(6 * Y)), np.sin(9 * Y + 2.2 * np.sin(6 * X)); vine = fa(.10 - np.abs(vx * vy - .28)) * (1 - fa(md + .02)) * (1 - fa(.62 + .05 * np.cos(12 * b) - q)); c = mix(c, col('#d9b36a'), vine * .75); fl_ = fa(-.80 + vx * vy) * (1 - fa(md + .02)) * (1 - fa(.62 - q)); c = mix(c, col('#e9d9b4'), fl_)
    kn = 400; u, v = W.X / W.S * kn, W.Y / W.S * kn; fu, fv = u % 1 * 2 - 1, v % 1 * 2 - 1; bb = np.sqrt(np.maximum(0, 1 - .8 * (fu * fu + fv * fv))); g = nz(W.X * 330, W.Y * 330, 5); ab = per(5, 7, 3, fy=40); c = mul(c, (.66 + .38 * bb) * (.80 + .36 * g) * (.88 + .24 * ab)); return tuft(c, .0012 * bb + .0004 * g)
@fl('ftatami', 3.6, 70, 54)
def _():   # rush mats with cloth edges, laid the lucky way
    P = Pieces(); w = W.S / 4
    for J in range(2):
        for I in range(2):
            X0, Y0 = I * 2 * w, J * 2 * w; f = (I + J) % 2
            for k in range(2): P.rect(X0 + (w if not f else (k + .5) * w), Y0 + ((k + .5) * w if not f else w), 2 * w - .001, w - .001, ang=np.pi / 2 * f)
    u, v = P.u, P.v; a = P.a(1) * 99; rn = 330; s = (v + .9) * rn; k = np.floor(s); f = s - k; b = np.sqrt(np.maximum(0, 1 - (f * 2 - 1) ** 2)); t = nz(k * 7.1 + a, u * 6 + a, 5); wl = (u + 2) * 66; o = np.abs(((wl + (k % 2)) % 2) - 1); c = mix(col('#cfc68c'), col('#a8a468'), t); c = mul(c, (.72 + .30 * b) * (.80 + .24 * st(0, .8, o))); h = .0010 * b * st(0, .7, o); r = np.full((N, N), .80, f32)
    e = w / 2 - np.abs(v); ed = st(.0335, .0325, e); cn = nz(u * 0 + 1, v, 1) * 0; mu, mv = (u % .06) / .03 - 1, (e - .0165) / .0165; pt = fill(.5 - np.hypot(mu, mv * .55), .05); cc = mix(col('#1f3a34'), col('#a98f4a'), pt * .85); cc = mul(cc, .8 + .4 * nz(W.X * 600, W.Y * 600, 7)); c = mix(c, cc, ed); h = mix(h, .0016 + .0002 * pt, ed); c = mul(c, 1 - .4 * np.exp(-((e - .0338) / .0012) ** 2)); return grout(P, c, h + bevel(P, .004, .002), r, '#1d1a12', 0, .003)[:3]
@fl('fsisal', 2, 66, 50)
def _(): n = 110; x, y = W.X / W.S * n, W.Y / W.S * n; i, j = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - i) * 2 - 1, (y - j) * 2 - 1; o = (i + j) % 2; A, B = np.where(o, fx, fy), np.where(o, fy, fx); b = np.sqrt(np.maximum(0, 1 - A * A * .9)) * (1 - .35 * B * B); tw = .5 + .5 * np.sin((B * 2 + A * 1.4) * 5); g = rng(6).random((n, n)).astype(f32)[j % n, i % n]; c = mix(col('#d3b583'), col('#a98553'), g); c = mul(c, (.45 + .55 * b) * (.86 + .2 * tw)); return tuft(c, .003 * b + .0004 * tw, .9)

# ================================================================== from other worlds
@fl('ffloor', 4)
def _():   # factory: painted concrete panels, bolts, drains, a walkway
    P = grid(4, 4, 0, .012); n = per(4, 1, 7, .55); f = per(60, 2, 3); c = mul(mix(col('#96999c'), col('#7b7f84'), st(.3, .7, n)), .92 + .14 * f); c = mul(c, .95 + .1 * P.a(1)); h = .0004 * f; r = .70 + .16 * (n - .5); s = W.S / 4; x, y, i, j = cell(4); X, Y = np.abs(x) * s / 2, np.abs(y) * s / 2
    wk = st(-.002, .002, .055 - np.abs(W.Y - 1.5)); wn = st(.60, .52, per(16, 5, 5)); ye = mul(flat('#d9a92e'), .85 + .3 * f); c = mix(c, ye, wk * wn); r = mix(r, .5, wk * wn)
    bd = np.hypot(X - s / 2 + .055, Y - s / 2 + .055); m = st(.0175, .0165, bd); an = np.arctan2(Y - s / 2 + .055, X - s / 2 + .055); hx = .0125 - bd * np.cos((an % (np.pi / 3)) - np.pi / 6); c = mix(c, mul(flat('#5b6067'), .8 + .4 * st(.0175, .004, bd)), m); hm = st(-.0005, .0005, hx); c = mix(c, col('#aab0b6'), hm); c = mul(c, 1 - .55 * np.exp(-((bd - .0178) / .0014) ** 2)); h = h + .001 * m + .004 * hm; r = mix(r, .38, m)
    dr = (i == 1) & (j == 2); rr = np.hypot(X, Y); d1 = st(.190, .188, rr) * dr; sl = st(.0055, .0045, np.abs(((x * s / 2 + 5) % .032) - .016)) * st(.158, .156, rr) * dr; c = mix(c, mul(flat('#6b7178'), .85 + .3 * nz(W.X * 90, W.Y * 90, 6)), d1); c = mix(c, col('#0f1012'), sl); h = mix(h, .002, d1) - .007 * sl; r = mix(r, .42, d1); c = mul(c, 1 - .6 * np.exp(-((rr - .19) / .003) ** 2) * dr); c = mul(c, 1 - .35 * np.exp(-((rr - .166) / .0025) ** 2) * dr)
    ha = (i == 3) & (j == 0); q = .21 - np.maximum(X, Y); H1 = st(-.001, .001, q) * ha; dia = ((x * s / 2 / .024 + 40) % 1 - .5, (y * s / 2 / .024 + 40) % 1 - .5); tr = st(.10, .05, np.abs(dia[0] + dia[1]) * .5 + np.abs(dia[0] - dia[1]) * .16) * st(.012, .016, q) * ha; c = mix(c, mul(flat('#8a9097'), .85 + .25 * nz(W.X * 200, W.Y * 20, 7)), H1); c = mix(c, col('#c3c9ce'), tr * .7); h = mix(h, .0014, H1) + .0018 * tr; r = mix(r, .36, H1); c = mul(c, 1 - .6 * np.exp(-(q / .003) ** 2) * ha)
    st_ = st(.58, .72, per(3, 9, 4)) * .35; c = mix(c, col('#2b2825'), st_); sc = st(.80, .86, nz(W.X * 3, W.Y * 60, 12)) * st(.5, .7, per(5, 13, 3)); c = mul(c, 1 - .15 * sc); return slabs(P, c, h, r, '#26282b', .006, .003, .006, .35)
@fl('grate', 2)
def _():   # steel grating over a lit shaft
    n = 24; x, y = (W.X / W.S * n) % 1 - .5, (W.Y / W.S * n * 2) % 1 - .5; s = W.S / n; bx = s * .5 - np.abs(x) * s; by = s * .25 - np.abs(y) * s / 2; d = np.minimum(bx - .009, by - .006); P = Pieces(); P.d = d.astype(f32); bar = st(.0006, -.0006, d); f = per(6, 4, 3); c = mul(mix(col('#6f7a86'), col('#525c68'), per(5, 2, 5)), .80 + .35 * nz(W.X * 40, W.Y * 700, 5)); hb = np.sqrt(np.maximum(0, 1 - cl(1 + d / .008) ** 2)); deep = flat('#0a0f16'); g = mul(flat('#19e0f0'), (1 - bar) * st(0, .014, d) * .55 * (.6 + .6 * f)); rim = grid(1, 1, 0, .05); R_ = st(.0005, -.0005, rim.d); fr = mul(flat('#4a535e'), .85 + .3 * nz(W.X * 60, W.Y * 60, 6)); c = mix(deep, c, bar); c = mix(c, fr, R_); lt = st(.004, .003, np.abs(rim.d + .014)); g = mul(g, 1 - R_); g = g + mul(flat('#4df2ff'), lt); return c, mix(-.012, .003 * hb, bar) * (1 - R_) + .004 * R_, mix(.9, .36, np.maximum(bar, R_)), g
@fl('neon', 2)
def _():   # black glass squares, a pink tube in every joint
    P = grid(4, 4, 0, .022, 200); n = fb(P.u * 4 + P.a(1) * 90, P.v * 4, 5, 5); c = mix(col('#1d1730'), col('#0d0b18'), n); q = np.maximum(np.abs(P.u), np.abs(P.v)); cir = st(.0016, .0008, np.abs(q - .13)) * (P.a(2) > .5); g = mul(flat('#ff2fb4'), np.exp(-(np.minimum(P.d, 0) + .011) ** 2 / .0045 ** 2) * (P.d < .004)); g = g + mul(flat('#19f0ff'), cir) + mul(flat('#ff2fb4'), .16 * np.exp(-np.maximum(P.d, 0) / .03)); m = st(-.0006, .0006, P.d); c = mix(col('#3a1030'), c, m); return c, mix(-.004, bevel(P, .004, .002), m), mix(.5, .10 + .08 * n, m), g
@fl('hex', 2.42)
def _():   # hexagonal armour plates
    P = hexes(7, 8, .010, None, 500); a = P.a(1) * 99; n = fb(P.u * 6 + a, P.v * 6, 5, 5); c = mul(mix(col('#3d6472'), col('#24424f'), st(.2, .8, P.a(2))), .78 + .40 * n); ring = st(.0022, .0012, np.abs(P.d - .034)); c = mul(c, 1 - .5 * ring); bo = np.hypot(np.abs(P.u) - .0, np.abs(P.v) - .125); bo = np.minimum(bo, np.hypot(np.abs(P.u) - .108, np.abs(P.v) - .0625)); bm = st(.0098, .0088, bo); c = mix(c, col('#8fb1bb'), bm * .9); c = mul(c, 1 - .5 * np.exp(-((bo - .0105) / .0014) ** 2)); lit = (P.a(3) > .74); gl = lit * st(.030, .022, np.hypot(P.u, P.v)); g = mul(flat('#ffd400'), gl) + mul(flat('#ffb400'), .20 * lit * np.exp(-np.hypot(P.u, P.v) / .05)); c = mix(c, col('#2a2208'), gl * .5); ed = np.exp(-(cl(P.d) / .004) ** 2); c = mix(c, col('#8fb1bb'), ed * .35 * st(.4, .7, n)); C, H, R_ = slabs(P, c, .0004 * n - .0012 * ring + .003 * bm, .40 + .2 * (n - .5), '#0a1216', .006, .003, .005, .2, .6); return C, H, R_, g
@fl('deck', 4)
def _():   # synthetic deck boards with a strip of light
    P = planks(20, 2, .006, 9); a = P.a(1) * 99; n = nz(P.u * 5 + a, P.v * 300, 5); c = mul(mix(col('#5a3a2a'), col('#3a241b'), st(.1, .9, P.a(2))), .82 + .30 * n); gr = .5 + .5 * np.cos(P.v * 2 * np.pi / .0125); gr = st(.2, .8, gr); c = mul(c, .72 + .32 * gr); j = np.floor(W.Y / (W.S / 20)).astype(int) % 5 == 0; e = (W.Y / (W.S / 20)) % 1 * (W.S / 20); lt = j * st(.0070, .0058, e) + ((np.floor(W.Y / (W.S / 20)).astype(int) % 5 == 4) * st(W.S / 20 - .0070, W.S / 20 - .0058, e)); g = mul(flat('#ff8a2a'), lt) + mul(flat('#ff8a2a'), .14 * j * np.exp(-e / .03)); C, H, R_ = slabs(P, c, .0016 * gr, .55 - .1 * gr, '#0d0806', .003, .002, .004, .3); return C, H, R_, g
@fl('fngrid', 4)
def _():   # an endless grid of light on black glass
    n = 8; x, y, i, j = cell(n); s = W.S / n / 2; d = (1 - np.maximum(np.abs(x), np.abs(y))) * s; k = per(2, 1, 3); hue = .5 + .5 * np.sin(2 * np.pi * (W.X + W.Y) / W.S); tc = mix(col('#19f0ff'), col('#ff2fb4'), hue); sm = np.minimum(np.abs(((x + 1) * 2) % 1 - .5), np.abs(((y + 1) * 2) % 1 - .5)); s2 = np.minimum(.5 - np.abs(((x + 1) * 2) % 1 - .5), .5 - np.abs(((y + 1) * 2) % 1 - .5)) * s / 2; g = mul(tc, np.exp(-(d / .0045) ** 2) + .28 * np.exp(-d / .022) + .22 * st(.0016, .0008, s2)); nd = np.hypot(1 - np.abs(x), 1 - np.abs(y)) * s; g = g + mul(tc, st(.013, .011, nd)); c = mul(flat('#0c0d18'), .8 + .5 * k); return c, -.0008 * np.exp(-(d / .006) ** 2), np.full((N, N), .09, f32) + .06 * k, g
@fl('fwax', 4)
def _():   # candle wax, poured pool on pool
    P = Pieces(0); gg = rng(5); wb = (per(5, 41, 4) - .5) * .30
    for k in range(230):   # one after another, each over the ones before
        x, y = gg.random(2) * W.S; r0 = gg.uniform(.16, .42) * (1 - .35 * k / 230); I, J, xx, yy = P._win(x - r0 * 1.5, x + r0 * 1.5, y - r0 * 1.5, y + r0 * 1.5); ix = np.ix_(J, I); d = (r0 - np.hypot(xx - x, yy - y) + wb[ix]).astype(f32); m = (d > 0) & (np.hypot(xx - x, yy - y) < r0 * 1.45)
        for A, B in ((P.d, d), (P.u, xx - x), (P.v, yy - y)): q = A[ix]; q[m] = B[m]; A[ix] = q
        q = P.n[ix]; q[m] = P.m; P.n[ix] = q; P.m += 1; P.kind.append(0)
    t = P.a(1); c = mix(col('#f3dcae'), col('#e2b878'), t); c = mix(c, col('#c96f4a'), (P.a(3) > .9).astype(f32) * .7); d = np.maximum(P.d, 0); rip = .5 + .5 * np.cos(d * 95 + 2 * per(5, 7, 3)); c = mul(c, .86 + .10 * rip + .12 * st(0, .2, d)); lip = np.exp(-((d - .018) / .012) ** 2); c = mix(c, col('#fff3d6'), lip * .45); h = .0035 * lip + .0012 * rip * np.exp(-d / .15) - .002 * np.exp(-d / .004) + .0012 * per(6, 9, 3); dr = chips([(.022, .05), (.012, .05)], .05, 7, tries=2); z = cl(dr.d / .012); dome = np.sqrt(np.maximum(0, 1 - (1 - z) ** 2)); c = mix(c, col('#fff0cc'), dome * .5); c = mul(c, 1 - .22 * np.exp(-(P.d / .003) ** 2)); return c, h + .004 * dome, .30 + .1 * (per(8, 11, 3) - .5)
@fl('fplan', 3)
def _():   # fried plantain slices, side by side
    P = Pieces(.006); gg = rng(5); nx, ny = 16, 18; w, hh = W.S / nx, W.S / ny
    for j in range(ny):
        for i in range(nx):
            r0 = w * gg.uniform(.475, .515); e1, e2, f1, f2 = gg.uniform(.01, .045), gg.uniform(0, .03), *gg.uniform(0, 6.28, 2); P.shape((i + .5 * (j % 2) + .5) * w + gg.normal(0, .003), (j + .5) * hh + gg.normal(0, .003), r0 * 1.1, lambda u, v: r0 * (1 + e1 * np.cos(2 * np.arctan2(v, u) + f1) + e2 * np.cos(3 * np.arctan2(v, u) + f2)) - np.hypot(u, v), ang=gg.uniform(0, 6.28))
    t = P.a(1); q = np.hypot(P.u, P.v); an = np.arctan2(P.v, P.u); a = P.a(2) * 99; n = fb(P.u * 24 + a, P.v * 24, 5, 5); c = mix(col('#f3c04e'), col('#d9902a'), st(.25, .75, n * .7 + .3 * t)); br = np.exp(-np.maximum(P.d, 0) / .013); c = mix(c, col('#7a3b10'), cl(br * (.45 + .8 * n))); c = mix(c, col('#a4581a'), st(.60, .74, fb(P.u * 12 + a, P.v * 12, 9, 4)) * .6); fi = .5 + .5 * np.cos(an * 3 + t * 6); co = st(.022, .008, q * (1.1 - .3 * fi)); c = mix(c, col('#fbe08c'), co * .55); sd = 0
    for k in range(3): s = P.a(5) * 6.28 + k * 2.094; sd = np.maximum(sd, st(.0042, .0026, np.hypot((P.u - .013 * np.cos(s)) , (P.v - .013 * np.sin(s)))))
    c = mix(c, col('#4a2a12'), sd * .85); h = .004 * np.sqrt(cl(P.d / .02)) + .0022 * n + .0018 * br * n - .001 * sd; m = st(-.001, .001, P.d); oil = .42 + .2 * n; return mix(col('#5e2f0c'), c, m), mix(-.002, h, m), mix(.6, oil, m)
@fl('fgold', 2)
def _():   # hammered gold plates
    P = grid(4, 4, 0, .0016); Q = stones(56, 7, .7, 0, 0, pad=.03); t = Q.a(1); z = cl(1 - (np.hypot(Q.u, Q.v) / .030) ** 2); n = fb(W.X * 0 + P.u * 5 + P.a(1) * 90, P.v * 5, 5, 5); c = mix(col('#f0c65e'), col('#b87f28'), st(.25, .8, n)); c = mul(c, .84 + .14 * t + .10 * z); c = mix(c, col('#fff0b8'), st(.72, .86, nz(W.X * 90, W.Y * 90, 8)) * .18); ed = .035 - P.d; bd = np.exp(-((P.d - .022) / .004) ** 2); h = -.0016 * z + .0016 * bd; return slabs(P, c, h, .24 + .12 * n, '#4a2f0e', .003, .002, .002, .4, .6)
@fl('fice', 4)
def _():   # thick ice with cracks and bubbles in it
    w1, w2 = per(3, 1, 5) - .5, per(3, 2, 5) - .5; c = mix(col('#a9d8ea'), col('#5f9fc4'), st(.3, .7, per(3, 3, 5))); X0, Y0 = W.X, W.Y; Q = stones(5, 5, .9, 0, 0, wob=.06, pad=.3); e = np.abs(Q.d); cr = np.exp(-(e / .0022) ** 2) + .35 * np.exp(-(e / .016) ** 2); Q2 = stones(12, 8, .95, 0, 0, wob=.03, pad=.14); e2 = np.abs(Q2.d); cr2 = (np.exp(-(e2 / .0014) ** 2) * .8 + .22 * np.exp(-(e2 / .01) ** 2)) * st(.45, .62, per(4, 9, 3)); c = mix(c, c * .75 + .25 * Q.a(1)[..., None], .25); c = mix(c, col('#f4fcff'), cl(cr * .9 + cr2 * .8)); B = chips([(.010, .02), (.005, .03)], .05, 9, tries=3); bb = st(-.0004, .0006, B.d) * st(.5, .62, per(5, 12, 3)); ring = np.exp(-((B.d - .001) / .0008) ** 2) * bb; c = mix(c, col('#dff3fb'), cl(.35 * bb + .7 * ring)); sn = st(.60, .75, per(4, 14, 5)) ; c = mix(c, col('#f3f9fc'), sn * .55); return c, -.0012 * np.exp(-(e / .003) ** 2) + .0006 * w1 + .0004 * sn, .10 + .55 * sn * .8 + .25 * cl(cr)
@fl('fmoon', 4)
def _():   # moon dust with little craters
    n = per(4, 1, 7, .6); f = per(120, 2, 3); H = .012 * n; g = rng(5); al = np.zeros((N, N), f32); k = W.S
    for R, m in ((.34, 2), (.18, 6), (.09, 26), (.045, 70), (.022, 170)):
        for _ in range(m):
            x, y = g.random(2) * k; w = R * 1.9; P0 = Pieces(0); I, J, xx, yy = P0._win(x - w, x + w, y - w, y + w); q = np.hypot(xx - x, yy - y) / R / g.uniform(.8, 1.1); pr = np.where(q < 1, (q * q - 1) * .20 + .055, .055 * np.exp(-((q - 1) / .28) ** 2)) ; ix = np.ix_(J, I); H[ix] += (pr * R * st(1.85, 1.3, q)).astype(f32); al[ix] = np.maximum(al[ix], (np.exp(-((q - 1.04) / .20) ** 2) * .30).astype(f32))
    c = mix(col('#9b9a9c'), col('#7d7c80'), st(.3, .7, n)); c = mul(c, .84 + .3 * f); c = mix(c, col('#c9c8c8'), al * .55); lo = H - blur(H, .05); c = mul(c, cl(1 + lo * 16, .72, 1.15)); c = mul(c, .94 + .12 * grain(3)); return c, H + .0012 * f, np.full((N, N), .97, f32)
PAPER = '#efebe2'
def inkn(w, s): return w * (.75 + .5 * per(24, 40 + s, 2))
def paper(c): return mul(c, .955 + .06 * per(120, 50, 2) + .03 * grain(9))
def hat(x, y, step, w, ang=.8):
    """a pen's hatching"""
    q = (x * np.cos(ang) + y * np.sin(ang)) + .0015 * nz(x * 20, y * 20, 71); k = np.abs(((q / step) % 1) - .5) * step; return st(w, w * .45, k + .0006 * nz(x * 60, y * 60, 72))
@fl('ncheck', 2)
def _():
    P = grid(8, 8, 0, .003, 500, kind=lambda i, j: (i + j) % 2); k = P.K().astype(f32); a = P.a(1) * 99; c = mix(col(PAPER), col('#17171a'), k); sh = st(.02, .10, (P.u + P.v) * .7) * (1 - k); H = hat(P.u + P.a(2), P.v, .010, .0011) * sh; c = mix(c, col('#17171a'), H * .85); hl = hat(P.u + P.a(2), P.v, .012, .0011) * st(-.02, -.10, (P.u + P.v) * .7) * k; c = mix(c, col('#8d8a84'), hl * .8); c = paper(c); m = st(inkn(.0016, 1), 0, P.d) ; c = mix(c, col('#0d0d0f'), st(.0030, .0018, P.d + .0012 * (per(40, 5, 2) - .5))); h = bevel(P, .003, .0016); return c, np.where(P.d < 0, -.002, h), np.full((N, N), .42, f32)
@fl('nboard', 4)
def _():
    P = planks(18, 2, .003, 9); a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; vc = P.v + (P.a(3) - .5) * .12 + .05 * (nz(a * 1.1, b * 5, 1) - .5); uc = (P.u + (P.a(4) - .5)) * .06; ph = np.sqrt(vc * vc + uc * uc) * 95 + nz(a * .8, b * 3, 3) * 1.2; e = np.abs(ph - np.round(ph)); ln_ = st(.13, .06, e) * st(.30, .50, nz(a * 2.2, b * 30, 5)); c = mul(flat('#ddd7ca'), .90 + .14 * P.a(5)); c = mix(c, col('#17171a'), ln_ * .85); sh = st(.012, .002, P.d) * (P.v > 0) * hat(P.u, P.v * 0, .007, .0011, 0.); c = mix(c, col('#17171a'), sh * .7); kn = np.hypot(P.u - (P.a(6) - .5) * .8, (P.v - (P.a(7) - .5) * .06) * 1.7); kk = st(.020, .018, kn) * (P.a(8) > .55); c = mix(c, col('#17171a'), kk); c = mix(c, col('#ddd7ca'), st(.0015, .0008, np.abs(kn - .013)) * (P.a(8) > .55)); c = paper(c); c = mix(c, col('#0d0d0f'), st(.0030, .0016, P.d + .0014 * (per(40, 5, 2) - .5))); return c, np.where(P.d < 0, -.003, bevel(P, .004, .002)) - .0002 * ln_, np.full((N, N), .68, f32)
@fl('ncarpet', 2, 72, 50)
def _():
    n = 4; x, y, i, j = cell(n); K = 50; x, y = np.floor(x * K + .5) / K, np.floor(y * K + .5) / K; X, Y = np.abs(x), np.abs(y); d = np.abs(X + Y - 1) * .7071; w = st(.075, .055, d); w2 = st(.022, .010, np.abs(d - .13)); r = np.hypot(x, y); q = np.hypot(X - 1, Y - 1); r = np.minimum(r, q); p = np.maximum(w, w2); an = np.arctan2(np.where(np.hypot(x, y) < q, y, Y - 1), np.where(np.hypot(x, y) < q, x, X - 1)); p = np.maximum(p, st(0, .02, .30 * np.abs(np.cos(2 * an)) ** .8 - r)); p = p * (1 - st(.075, .055, r)); c = mix(col('#26262a'), col('#e6e1d5'), p); kn = 200; u, v = W.X / W.S * kn, W.Y / W.S * kn; v = v + .5 * (np.floor(u) % 2); fu, fv = u % 1 * 2 - 1, v % 1 * 2 - 1; b = np.sqrt(np.maximum(0, 1 - .85 * (fu * fu + fv * fv))); g = nz(W.X * 300, W.Y * 300, 5); c = mul(c, (.50 + .56 * b) * (.80 + .36 * g)); return tuft(c, .0024 * b + .0016 * p)
@fl('ncobble', 3)
def _():
    P = stones(15, 6, .7, .010, 170, wob=.004); t = P.a(1); c = mul(flat('#dcd7cb'), .82 + .24 * t); sh = st(.0, .07, (P.u * np.cos(.8) * 0 + 0)) * 0; g = rng(3); al = P.a(2) * 0; x, y = W.X, W.Y; co, si = P.a(20), 0; sd = st(.050, .008, P.d); gx, gy = np.gradient(blur(P.d.clip(-.01, .06), .004)); sha = st(.05, .9, (gx * 0 + (gx + gy)) / (np.abs(gx + gy).max() * .6) * -1); H = hat(x, y, .0095, .0013) * sd * sha; c = mix(c, col('#17171a'), H * .9); H2 = hat(x, y, .0095, .0011, -.7) * sd * sha * (t > .5); c = mix(c, col('#17171a'), H2 * .8); dt = st(.0030, .0020, np.hypot((P.u % .05) - .025 + .02 * (nz(P.u * 14, P.v * 14, 4) - .5), (P.v % .05) - .025)) * (P.a(5) > .7); c = mix(c, col('#17171a'), dt * .8); c = paper(c); z = cl(P.d / .05); dome = np.sqrt(np.maximum(0, 1 - (1 - z) ** 2)); m = st(.0040 + .0025 * (per(20, 5, 2) - .5), .0018, P.d); c = mix(c, col('#0d0d0f'), m); return c, np.where(P.d < 0, -.004, .011 * dome), np.full((N, N), .78, f32)


# ----------------------------------------------------------------------------------------------------------------------------------------
def names():
    """the floors in the game's own order (FL in 01c)"""
    s = open(os.path.join(ROOT, 'src/js/01c-floor-list.js')).read(); return re.findall(r"^\s*\['(\w+)','", s, re.M)


def pack(im, path, q, cap, small=0):
    """as good as fits in cap KB (the quality goes down to 20); small: rather half the size than that rough"""
    for k in range(q, 19, -5):
        b = io.BytesIO(); im.save(b, 'webp', quality=k, method=6)
        if len(b.getvalue()) <= cap * 1024: break
        if small and k <= q - 5: return pack(im.resize((512, 512), Image.BOX), path, q, cap)
    open(path, 'wb').write(b.getvalue()); return len(b.getvalue()) // 1024


def make(name):
    """FL_PNG=folder: keeps the pictures there unpacked, with --pack only packs those again"""
    f, S, q, qn = FL[name]; kp = os.environ.get('FL_PNG'); K = [f'{kp}/{name}{e}.png' for e in ('', '_n')] if kp else []; g = None
    if K and '--pack' in sys.argv: c, n = [Image.open(x) for x in K]
    else:
        begin(S, sum(ord(x) * (i + 3) for i, x in enumerate(name)) % 9973); c, n, g = finish(*f()); P = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); c, n = P(c), P(n)
        for x, im in zip(K, (c, n)): im.save(x, compress_level=1)
        if g is not None: P(g).resize((512, 512), Image.LANCZOS).save(f'{OUT}/fl_{name}_g.webp', quality=78, method=6)
    print(name, pack(c, f'{OUT}/fl_{name}.webp', q - 12, 74), pack(n, f'{OUT}/fl_{name}_n.webp', qn - 10, 19, 1), 'KB', flush=True)


def icons():
    L = names(); s = 96; cols = 10; sh = Image.new('RGB', (cols * s, -(-len(L) // cols) * s)); av = []
    for i, n in enumerate(L):
        im = Image.open(f'{OUT}/fl_{n}.webp').convert('RGB'); k = int(1024 * min(1, 1.25 / FL[n][1])); g = f'{OUT}/fl_{n}_g.webp'; a = np.asarray(im, f32) / 255
        if os.path.exists(g): G = np.asarray(Image.open(g).convert('RGB').resize((1024, 1024)), f32) / 255; im = Image.fromarray((np.clip(a + G, 0, 1) * 255).astype(np.uint8)); a = a + G * .5
        m = np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4).mean((0, 1)); m = np.where(m <= .0031308, m * 12.92, 1.055 * m ** (1 / 2.4) - .055); av.append('%s:0x%s' % (n, ''.join('%02x' % int(min(1, x) * 255 + .5) for x in m)))
        t = np.asarray(im.crop((0, 0, k, k)).resize((s, s), Image.LANCZOS), f32) / 255; nn = np.asarray(Image.open(f'{OUT}/fl_{n}_n.webp').convert('RGB').resize((1024, 1024)).crop((0, 0, k, k)).resize((s, s), Image.LANCZOS), f32) / 255; li = np.clip(1 - (nn[..., 0] - .5) * .9 - (nn[..., 1] - .5) * .9, .6, 1.4); t = np.clip(t * li[..., None], 0, 1); sh.paste(Image.fromarray((t * 255).astype(np.uint8)), (i % cols * s, i // cols * s))
    sh.save(f'{OUT}/fl_icons.webp', quality=80, method=6); open(os.path.join(ROOT, 'src/js/01b-floor-colours.js'), 'w').write('/* the average colour of each floor (made by tools/floors/make_floors.py --icons): what it looks like until its picture has come, and from far away */\nvar FL_AVG={' + ','.join(av) + '};\n'); print(len(L), 'icons', os.path.getsize(f'{OUT}/fl_icons.webp') // 1024, 'KB')


def sheet(L, out, s=512, cols=4):
    im = Image.new('RGB', (cols * s, -(-len(L) // cols) * s))
    for i, n in enumerate(L): im.paste(Image.open(f'{OUT}/fl_{n}.webp').convert('RGB').crop((0, 0, 1024, 1024)).resize((s, s), Image.LANCZOS), (i % cols * s, i // cols * s))
    im.save(out, quality=86)


if __name__ == '__main__':
    A = sys.argv[1:]; out = None
    if '--sheet' in A: i = A.index('--sheet'); out = A[i + 1]; del A[i:i + 2]
    if '--icons' in A: icons(); sys.exit()
    if '--pack' in A: A.remove('--pack')
    L = A or list(FL)
    for n in L: make(n)
    if out: sheet(L, out)
