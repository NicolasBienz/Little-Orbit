"""The path materials (12w8 in src/js): seamless pictures painted with numpy.
   python3 tools/paths/make_paths.py [name ...] [--sheet out.jpg]
Each gives images/pt_<name>.webp (colour) and images/pt_<name>_n.webp (red, green = which way the surface leans, blue = height).
kerbs too: pt_kstone, pt_kwood (colour only). SIZE px a side stand for TILE metres (PATH_M in 12w8 has the same numbers)."""
import os, sys
import numpy as np
from PIL import Image
N = 1024
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'images')
yy, xx = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij')
f32 = np.float32
xx, yy = xx.astype(f32), yy.astype(f32)


def rng(s): return np.random.default_rng(s)
def st(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * t
def col(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], f32)


def noise(cx, seed, cy=None, x=None, y=None):
    """value noise that repeats: cx by cy cells to a tile, 0..1"""
    cy = cy or cx
    g = rng(seed).random((cy, cx)).astype(f32)
    X, Y = (xx if x is None else x) * cx, (yy if y is None else y) * cy
    i, j = np.floor(X).astype(int), np.floor(Y).astype(int)
    u, v = X - i, Y - j
    u, v = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)
    a = lambda di, dj: g[(j + dj) % cy, (i + di) % cx]
    return mix(mix(a(0, 0), a(1, 0), u), mix(a(0, 1), a(1, 1), u), v)


def fbm(c, seed, o=4, g=.5, x=None, y=None, cy=None):
    s = t = 0
    a = 1
    for k in range(o):
        s = s + a * noise(c * 2 ** k, seed + k * 31, (cy or c) * 2 ** k, x, y); t += a; a *= g
    return s / t


def blur(a, r):
    fy, fx = np.fft.fftfreq(N)[:, None], np.fft.rfftfreq(N)[None, :]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi * r) ** 2 * (fx * fx + fy * fy)), s=(N, N)).astype(f32)


def cells(g, seed, jit=.8, k=60, warp=0, gy=None, relax=0, x=None, y=None, size=0):
    """stones: g by gy of them, scattered. -> d: how far inside its stone (in tiles, corners rounded; k: how sharp), id 0..1, more ids, centre offsets.
    size: how much they differ in size"""
    gy = gy or g
    r = rng(seed)
    P = np.stack([(np.arange(g)[None, :] + .5 + (r.random((gy, g)) - .5) * jit) / g, (np.arange(gy)[:, None] + .5 + (r.random((gy, g)) - .5) * jit) / gy], -1).astype(f32)
    ids = r.random((gy, g, 4)).astype(f32)
    X = (xx if x is None else x) + (0 if not warp else warp * (fbm(6, seed + 5, 3) - .5))
    Y = (yy if y is None else y) + (0 if not warp else warp * (fbm(6, seed + 9, 3) - .5))
    ci, cj = np.floor(X * g).astype(int), np.floor(Y * gy).astype(int)
    best = np.full((N, N), 9e9, f32); px = np.zeros((N, N), f32); py = px.copy(); ii = np.zeros((N, N), int); jj = ii.copy(); w1 = px.copy()
    R = 2
    def cand(di, dj):
        i, j = ci + di, cj + dj
        q = P[j % gy, i % g]
        return i, j, q[..., 0] + np.floor(i / g) - X, q[..., 1] + np.floor(j / gy) - Y, ids[j % gy, i % g, 3] * size / g / g
    for dj in range(-R, R + 1):
        for di in range(-R, R + 1):
            i, j, dx, dy, w = cand(di, dj)
            d = dx * dx + dy * dy - w
            m = d < best
            best = np.where(m, d, best); px = np.where(m, dx, px); py = np.where(m, dy, py); ii = np.where(m, i, ii); jj = np.where(m, j, jj); w1 = np.where(m, w, w1)
    acc = np.zeros((N, N), f32)
    for dj in range(-R - 1, R + 2):
        for di in range(-R - 1, R + 2):
            i, j, dx, dy, w = cand(di, dj)
            same = (i == ii) & (j == jj)
            ex, ey = dx - px, dy - py
            l = np.sqrt(ex * ex + ey * ey) + 1e-9
            e = ((dx * dx + dy * dy - w) - (px * px + py * py - w1)) / (2 * l)
            acc += np.where(same, 0, np.exp(-np.minimum(e * g * k, 80)))
    d = -np.log(np.maximum(acc, 1e-30)) / (g * k)
    I = ids[jj % gy, ii % g]
    return d, I[..., 0], I, (px, py)


def bricks(rows, cols, seed, off=.5, joint=.0, wob=.0):
    """rows of blocks -> distance to the edge (tiles), ids, place in the block 0..1"""
    r = rng(seed)
    X = xx + wob * (fbm(8, seed + 3, 2) - .5); Y = yy + wob * (fbm(8, seed + 4, 2) - .5)
    j = np.floor(Y * rows).astype(int); fy = Y * rows - j
    sh = (np.arange(rows) * off) % 1 if off is not None else r.random(rows)
    Xs = X * cols + sh[j % rows]; i = np.floor(Xs).astype(int); fx = Xs - i
    ids = r.random((rows, cols, 4)).astype(f32)[j % rows, i % cols]
    return boxd(fx / cols, fy / rows, 1 / cols, 1 / rows), ids, (fx, fy)


def boxd(x, y, w, h, r=.006):
    """inside distance of a box with rounded corners"""
    ax, ay = np.minimum(x, w - x), np.minimum(y, h - y)
    q = np.minimum(ax, ay)
    cx, cy = np.maximum(r - ax, 0), np.maximum(r - ay, 0)
    return np.where((cx > 0) & (cy > 0), r - np.sqrt(cx * cx + cy * cy), q).astype(f32)


def normal(h, amp, tile):
    """h 0..1 is amp metres high, a tile is `tile` metres"""
    px = tile / N
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * amp / (2 * px); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * amp / (2 * px)
    l = np.sqrt(1 + gx * gx + gy * gy)
    return -gx / l, -gy / l, 1 / l


def pal(t, *cs):
    """one of several colours by an id 0..1, a little blended"""
    C = np.stack([col(c) for c in cs]); n = len(cs)
    return C[np.minimum((t * n).astype(int), n - 1)]


def ao(h, *rs):
    o = 1
    for r, k in rs: o = o * np.clip(1 - k * np.maximum(blur(h, r) - h, 0), .15, 1)
    return o
A = lambda m: m[..., None]


def cracks(seed, g, w, amt=.5):
    d, i, *_ = cells(g, seed, 1, 200, warp=.05)
    return st(w, w * .2, d) * (i > 1 - amt) * st(.4, .6, fbm(4, seed + 1, 2))


# ---------------------------------------------------------------- the materials: each returns colour (sRGB 0..1), height 0..1, how high in metres, tile in metres
def dirt():
    big, md, fi = fbm(3, 1, 4), fbm(9, 2, 4), fbm(64, 3, 4, .7)
    c = mix(col('8a5f3a'), col('a97a4c'), A(st(.3, .7, big))); c = mix(c, col('6d4727'), A(st(.50, .74, md) * .65)); c = c * A(.80 + .40 * fi)
    h = .45 + .30 * (big - .5) + .28 * (md - .5) + .16 * (fi - .5)
    cr = cracks(20, 9, .0035, .5) * st(.5, .62, fbm(4, 6, 2)); h -= .10 * cr; c = c * A(1 - .45 * cr)
    for g, s, sz, dens in ((26, 11, .30, .10), (60, 12, .30, .13), (120, 13, .32, .20)):   # little stones pressed in
        d, i, I, _ = cells(g, s, .7, 6); on = (I[..., 1] < dens); e = (d * g - (.5 - sz)*.62) * on; m = st(0, .05, e) * on; dome = np.sqrt(np.clip(e * 3, 0, 1)) * on
        sc = pal(i, 'a08a72', '8f7d6b', 'b7a184', '7d6858', 'c0ad93') * A(.75 + .35 * dome); c = mix(c * A(1 - .35 * st(-.10, 0, np.where(on, e, -1)) * (1 - m)), sc, A(m)); h = np.maximum(h, h + .30 * dome * 20 / g * m)
    st_ = st(.66, .72, fbm(40, 31, 2, x=xx, y=yy)) * st(.55, .7, fbm(5, 8, 2)); c = mix(c, col('c79c5e') * A(.8 + .4 * fi), A(st_ * .35))
    return c, h, .035, 2.4


def gravel():
    h = np.zeros((N, N), f32) + .02; c = np.zeros((N, N, 3), f32) + col('5d4e42') * A(.7 + .6 * fbm(90, 5, 2))
    for k, (g, s) in enumerate(((58, 41), (52, 42), (40, 43), (30, 44))):   # four layers, the big ones on top
        d, i, I, (px, py) = cells(g, s, .85, 7, size=.35); e = d * g - .05; on = I[..., 1] < (1, .8, .55, .30)[k]
        dome = np.power(np.clip(e * 2.6, 0, 1), .55) * on; z = (.10 + .13 * k) + (.30 + .10 * k) * dome + .12 * (I[..., 2] - .5) + (px * (I[..., 0] - .5) + py * (I[..., 3] - .5)) * g * .25
        z = np.where(dome > .02, z, 0); m = z > h
        sc = pal(i, 'b9ada0', 'a3968a', 'cdbfac', '8d8580', 'c2a88c', '9c8b7a', 'd6ccbd', '7b736e', 'b29a86') * A(.70 + .38 * dome) * A(.86 + .28 * fbm(110, s, 2))
        c = np.where(A(m), sc, c * A(1 - .35 * ((dome > 0) & ~m))); h = np.maximum(h, z)
    return c * A(ao(h, (4, 1.6), (12, .9))), h, .030, 1.8


def sand():
    w = fbm(4, 51, 3); ph = (yy * 15 + (w - .5) * 5 + xx * 0 + 1.2 * np.sin(xx * 2 * np.pi) * .6) % 1
    rip = np.where(ph < .68, ph / .68, (1 - ph) / .32); rip = rip * rip * (3 - 2 * rip); am = .35 + .65 * st(.35, .6, fbm(3, 52, 2))
    fi = fbm(200, 53, 2, .8); big = fbm(3, 54, 3)
    c = mix(col('d8b67c'), col('ecd29c'), A(st(.3, .7, big))) * A(.90 + .13 * rip * am) * A(.90 + .20 * fi)
    r = rng(5).random((N, N)); c = np.where(A(r < .006), c * .62, c); c = np.where(A(r > .993), np.minimum(c * 1.12, 1), c)
    h = .35 + .40 * rip * am + .12 * (fi - .5) + .25 * (big - .5)
    d, i, I, _ = cells(26, 55, .8, 6); on = I[..., 1] < .10; e = (d * 26 - .22) * on; m = st(0, .05, e) * on
    c = mix(c * A(1 - .3 * st(-.12, 0, np.where(on, e, -1)) * (1 - m)), pal(i, 'f4ead6', 'd9b9a0', 'c9b190') * A(.8 + .3 * np.sqrt(np.clip(e * 3, 0, 1))), A(m)); h = h + m * .3 * np.sqrt(np.clip(e * 3, 0, 1))
    return c, h, .022, 2.4


def stones(g, seed, k, joint, soft, pals, rough, tilt=.12, warp=.03, jit=.75, size=.5, crack=.35):
    """cut or broken stones lying flat: colour, height and how far into a stone"""
    d, i, I, (px, py) = cells(g, seed, jit, k, warp=warp, size=size)
    jw = joint * (.75 + .6 * fbm(12, seed + 2, 3)); e = d * g - jw
    wear = .05 * (fbm(24, seed + 3, 3) - .5); e = e + wear
    m = st(0, .035, e); prof = np.power(np.clip(e / soft, 0, 1), .6)
    f1, f2, f3 = fbm(10, seed + 11, 5, .6), fbm(48, seed + 12, 4, .65), fbm(5, seed + 13, 3)
    x2, y2 = xx + (i * 7.3) % 1, yy + (I[..., 1] * 5.1) % 1   # each stone cut from another place
    v = fbm(7, seed + 14, 5, .6, x2, y2)
    h = m * (.62 + .22 * prof + .10 * (I[..., 2] - .5) + tilt * g * (px * (I[..., 0] - .5) + py * (I[..., 1] - .5)) + rough * (.5 * (v - .5) + .35 * (f2 - .5) + .3 * (f1 - .5)))
    c = pal(i, *pals) * A(.70 + .62 * v) * A(.86 + .28 * f2); c = c * A(.90 + .22 * I[..., 2])
    ed = st(.16, .03, e) * m; c = mix(c, np.minimum(c * 1.30 + .03, 1), A(ed * st(.40, .62, f1) * .75))   # worn edges
    c = mix(c, c * .74, A(st(.55, .75, f3) * .35))
    if crack:
        ck = cracks(seed + 40, max(4, g // 2 + 2), .0032, crack) * m; c = c * A(1 - .55 * ck); h = h - .12 * ck
    return c, h, e, m, i, I


def moss(seed, dry=0):
    f = fbm(110, seed, 3, .7); b = fbm(8, seed + 1, 3); tuft, _, I, _ = cells(90, seed + 2, .9, 5); t = np.clip(tuft * 90 * 2.4, 0, 1)
    c = mix(col('34521f'), col('6f8f38'), A(np.clip(.25 + .75 * t * f * 1.6, 0, 1))); c = mix(c, col('90b344'), A(st(.72, .95, I[..., 1]) * t * .8)); c = c * A(.75 + .5 * b)
    return c, .25 + .45 * t * (.5 + f) + .3 * (b - .5)


def flag():
    c, h, e, m, i, I = stones(6, 71, 26, .075, .22, ('b7ab99', 'a59c90', 'c2b195', '9b978f', 'b39c82', 'cbbfa9', 'a8a59c'), .22, .10, .05, .8, .6)
    mc, mh = moss(75); over = st(.02, -.03, e - .05 * (fbm(30, 78, 3) - .42) * 2)
    c = mix(c * A(1 - .45 * st(.05, 0, e)), mc * A(.62 + .38 * st(.0, -.10, e)), A(over)); h = np.where(over > .5, mh * .75, h)
    li = st(.68, .76, fbm(22, 79, 4)) * m * (1 - over); c = mix(c, col('8f9d5c') * A(.8 + .4 * fbm(80, 80, 2)), A(li * .55))   # lichen
    return c, h, .045, 2.8


def cobble():
    d, i, I, (px, py) = cells(13, 91, .5, 13, warp=.012, size=.25); e = d * 13 - .045 - .02 * (fbm(40, 92, 2) - .5)
    m = st(0, .04, e); dome = np.power(np.clip(e / .42, 0, 1), .5); f1, f2 = fbm(20, 93, 4, .6), fbm(90, 94, 3, .7)
    h = m * (.25 + .62 * dome + .12 * (I[..., 2] - .5) + .10 * (f1 - .5) + .06 * (f2 - .5))
    c = pal(i, '8f8a88', '7a7674', 'a39a92', '6c6a6e', '9a8c80', 'b0a89f', '84807a', '8a7568') * A(.72 + .36 * dome) * A(.70 + .6 * f1) * A(.84 + .32 * f2); c = mix(c, np.minimum(c * 1.25, 1), A(st(.7, 1, dome) * st(.45, .65, f1) * .5))
    s = col('4d4034') * A(.6 + .8 * fbm(120, 95, 2)); mc, mh = moss(96); s = mix(s, mc * .8, A(st(.52, .62, fbm(6, 97, 3)) * .9)); c = mix(s, c, A(m)); h = np.where(m > .4, h, .10 + .12 * fbm(100, 98, 2))
    return c * A(ao(h, (5, .8), (14, .6))), h, .042, 2.2


def brickface(ids, e, seed, pals, fr=.35):
    f1, f2, f3 = fbm(16, seed, 4, .6), fbm(100, seed + 1, 3, .75), fbm(6, seed + 2, 3)
    c = pal(ids[..., 0], *pals) * A(.72 + .56 * f1) * A(.80 + .40 * f2) * A(.90 + .20 * ids[..., 1])
    burn = st(.80, .95, ids[..., 2]); c = mix(c, c * col('8a7a80'), A(burn * .8)); c = mix(c, np.minimum(c * 1.22 + .02, 1), A(st(.012, .003, e) * st(.4, .6, f1) * .7))
    pit = blur(st(.70, .80, fbm(110, seed + 4, 2, .8)), 1.); return c * A(1 - fr * pit), .07 * (f1 - .5) + .05 * (f2 - .5) - .10 * pit + .10 * (ids[..., 2] - .5)


def mortar(seed, a, b, mossy=0):
    f = fbm(140, seed, 2, .8); c = mix(col(a), col(b), A(fbm(9, seed + 1, 3))) * A(.68 + .62 * f)
    if mossy: mc, _ = moss(seed + 5); c = mix(c, mc, A(st(.56, .64, fbm(5, seed + 3, 3)) * mossy))
    return c, .12 + .10 * f


def herring():
    n = 16; X = xx * n + .10 * (fbm(10, 101, 2) - .5); Y = yy * n + .10 * (fbm(10, 102, 2) - .5)   # bricks of 2 by 1 squares, 16 squares a tile
    i, j = np.floor(X).astype(int), np.floor(Y).astype(int); k = (i - j) % 4   # herringbone: 0,1 = left and right half of one lying, 2,3 = of one standing
    fx, fy = X - i, Y - j
    lying = k < 2
    bx, by = np.where(lying, i - k, i), np.where(lying, j, j - (3 - k)); u = np.where(lying, fx + k, fx); v = np.where(lying, fy, fy + (3 - k))
    d = np.where(lying, boxd(u, v, 2, 1, .10), boxd(u, v, 1, 2, .10)) / n
    ids = rng(103).random((n, n, 4)).astype(f32)[by % n, bx % n]
    e = d - .0034 - .0016 * (fbm(60, 104, 2) - .5); m = st(0, .0022, e); c, dh = brickface(ids, e, 105, ('a5482f', 'b5583a', '97402c', 'c06a45', 'a95040', '8c3a2c'))
    s, sh = mortar(110, '8b7a66', 'b09c82', .9); tl = (u - np.where(lying, 1, .5)) * (ids[..., 3] - .5) + (v - np.where(lying, .5, 1)) * (ids[..., 1] - .5)
    h = np.where(m > .5, .70 + .16 * np.power(np.clip(e / .010, 0, 1), .5) + dh + .14 * tl, sh)
    c = mix(s, c * A(.80 + .20 * st(0, .006, e)), A(m)); return c * A(ao(h, (4, .5), (10, .35))), h, .020, 1.6


def terra():
    e0, ids, (fx, fy) = bricks(6, 6, 121, 0, wob=.004); e = e0 - .0075; m = st(0, .0025, e)
    f1, f2 = fbm(9, 122, 4, .6), fbm(100, 123, 3, .7); r = np.sqrt((fx - .5) ** 2 + (fy - .5) ** 2)
    c = pal(ids[..., 0], 'c8744a', 'd2835a', 'bd6640', 'da9468', 'c47b55') * A(.80 + .40 * f1) * A(.88 + .24 * f2); c = mix(c, np.minimum(c * col('ffeedd') * 1.18, 1), A(st(.15, .55, r) * st(.4, .6, f1) * .45)); c = mix(c, c * .72, A(st(.62, .75, fbm(5, 124, 4)) * .5))
    s, sh = mortar(125, 'a8977f', 'c9b89d', .25)
    chip = st(.62, .68, fbm(30, 127, 3)) * st(.020, .0, e) * m; c = mix(c, c * .62, A(chip)); ck = cracks(128, 7, .003, .25) * m; c = c * A(1 - .5 * ck)
    h = np.where(m > .5, .74 + .13 * np.power(np.clip(e / .016, 0, 1), .5) + .07 * (f1 - .5) + .04 * (f2 - .5) - .25 * chip - .12 * ck + .30 * ((fx - .5) * (ids[..., 1] - .5) + (fy - .5) * (ids[..., 2] - .5)), sh)
    c = mix(s, c, A(m)); return c * A(ao(h, (5, .5))), h, .016, 1.8


def slab():
    """cut slabs of four sizes on a grid of 6: a set piece fitted together by trying"""
    G = 6; r = rng(8); own = -np.ones((G, G), int); B = []
    for j in range(G):
        for i in range(G):
            if own[j, i] >= 0: continue
            for (w, h) in sorted([(2, 2), (2, 1), (1, 2), (1, 1), (3, 2), (2, 3)], key=lambda q: -q[0] * q[1] * r.random()):
                cs = [((j + b) % G, (i + a) % G) for a in range(w) for b in range(h)]
                if all(own[q] < 0 for q in cs):
                    for q in cs: own[q] = len(B)
                    B.append((i, j, w, h)); break
    X, Y = xx * G + .03 * (fbm(8, 131, 2) - .5), yy * G + .03 * (fbm(8, 132, 2) - .5); o = own[np.floor(Y).astype(int) % G, np.floor(X).astype(int) % G]; BB = np.array(B)[o]
    w, hh = BB[..., 2], BB[..., 3]; u, v = (X - BB[..., 0]) % G, (Y - BB[..., 1]) % G; e = boxd(u, v, w, hh, .05) / G - .0050 - .002 * (fbm(50, 133, 2) - .5); m = st(0, .0025, e); I = rng(134).random((len(B), 4)).astype(f32)[o]
    f1, f2 = fbm(6, 135, 5, .6, xx + I[..., 0], yy + I[..., 1]), fbm(90, 136, 3, .7)
    c = pal(I[..., 0], 'cfc3ae', 'c2b7a4', 'd8ccb6', 'b8afa0', 'cbb99e') * A(.74 + .5 * f1) * A(.88 + .24 * f2); c = mix(c, c * .74, A(st(.60, .72, fbm(5, 137, 4)) * .5)); c = mix(c, np.minimum(c * 1.14, 1), A(st(.018, .004, e) * st(.42, .6, fbm(18, 138, 3)) * .8))
    pit = blur(st(.74, .84, fbm(60, 139, 4, .7)), 1.2) * m; c = c * A(1 - .30 * pit); ck = cracks(140, 6, .0028, .3) * m; c = c * A(1 - .5 * ck)
    s, sh = mortar(141, '6f6150', '8e7d67', .85); h = np.where(m > .5, .72 + .14 * np.power(np.clip(e / .012, 0, 1), .5) + .09 * (f1 - .5) + .05 * (f2 - .5) - .12 * pit - .12 * ck + .10 * ((u / w - .5) * (I[..., 2] - .5) + (v / hh - .5) * (I[..., 3] - .5)), sh)
    c = mix(s, c, A(m)); return c * A(ao(h, (5, .5))), h, .024, 3.0


def planks():
    """boards laid across the path: x runs along it, each board .2 m"""
    n = 12; X = xx * n; i = np.floor(X).astype(int) % n; fx = X - np.floor(X); I = rng(151).random((n, 4)).astype(f32)[i]
    Y = yy + I[..., 0]; e0 = np.minimum(fx, 1 - fx) / n; jt = np.abs(((yy + I[..., 1]) * 1) % 1 - .5); e = np.minimum(e0 - .0028 - .002 * (fbm(5, 152, 3, cy=18) - .5), jt - .0025); m = st(0, .0018, e)
    kn = np.zeros((N, N), f32); r = rng(153); wx = xx * 0
    for q in range(n):   # knots, with the grain bending round them
        for _ in range(2):
            if r.random() < .8:
                kx, ky = (q + .3 + .4 * r.random()) / n, r.random(); dy = (yy - ky + .5) % 1 - .5; dx = (xx - kx + .5) % 1 - .5; on = (i == q); rr = np.sqrt((dx * 1.5) ** 2 + (dy * .75) ** 2) / .011
                kn = np.maximum(kn, np.exp(-rr ** 2) * on); wx = wx + dx * np.exp(-(rr / 2.8) ** 2) * on * .85
    gx = xx - wx; g1 = fbm(48, 154, 3, .6, gx, Y, cy=2); g2 = fbm(160, 155, 2, .7, gx, Y, cy=5); ring = .5 + .5 * np.sin((gx * 210 + 9 * fbm(6, 156, 2, .5, gx, Y, cy=2)))
    gr = .5 * g1 + .3 * g2 + .2 * ring; c = pal(I[..., 2], '9c6f45', 'a97c50', '8d6440', 'b58a5c', '96704f') * A(.60 + .75 * gr); c = mix(c, col('9a9184') * A(.7 + .5 * gr), A(st(.45, .75, fbm(5, 157, 3)) * .35)); c = mix(c, col('4a2c18'), A(np.clip(kn * 1.1, 0, 1) * .85))
    c = mix(c, np.minimum(c * 1.2, 1), A(st(.012, .002, e) * st(.45, .6, fbm(14, 158, 3)) * .7)); split = st(.80, .86, fbm(60, 159, 2, .5, gx, Y, cy=2)) * m; c = c * A(1 - .5 * split)
    nd = np.sqrt((((fx - .5 + .22 * np.sign(fx - .5) * -1)) / n) ** 2 + (np.minimum(np.abs(jt - .035), 9)) ** 2); nail = st(.0052, .0036, nd); c = mix(c, col('3a3634') * A(.8 + .8 * st(.004, 0, nd)), A(nail))
    h = np.where(m > .5, .72 + .15 * np.power(np.clip(e / .011, 0, 1), .5) + .12 * (gr - .5) + .12 * (I[..., 3] - .5) - .18 * split + .05 * nail - .05 * kn, .04); c = mix(col('1d130c')[None, None] * A(.8 + .5 * g2), c, A(m))
    return c * A(ao(h, (4, .4))), h, .022, 2.4


def slate():
    c, h, e, m, i, I = stones(7, 161, 26, .038, .14, ('4a5058', '565c62', '3f454f', '5c5a62', '4b5560', '666a6c', '544c56'), .34, .10, .03, .9, .7, .45)
    lay = fbm(5, 170, 3, .5, xx + I[..., 0], yy + I[..., 1]) * 9; lf = lay % 1; led = st(.10, 0, np.minimum(lf, 1 - lf)) * m * st(.45, .55, fbm(9, 171, 3)); h = h + .10 * (np.floor(lay) % 3 - 1) * m * .5 - .05 * led; c = c * A(1 + .22 * led)
    s, sh = mortar(172, '6e675f', '8a8176', .55); c = mix(s, c * A(.8 + .2 * st(0, .05, e)), A(m)); h = np.where(m > .5, h, sh); return c * A(ao(h, (5, .4))), h, .026, 2.4


def checker():
    n = 4; X, Y = xx * n, yy * n; i, j = np.floor(X).astype(int), np.floor(Y).astype(int); e = boxd(X - i, Y - j, 1, 1, .03) / n - .0028; m = st(0, .0016, e); I = rng(181).random((n, n, 4)).astype(f32)[j % n, i % n]; w = ((i + j) % 2) == 0
    x2, y2 = xx + I[..., 0], yy + I[..., 1]; a = fbm(4, 182, 5, .55, x2, y2); vn = np.abs(fbm(5, 183, 5, .55, x2 + .15 * (a - .5), y2) - .5); v = st(.022, .0, vn); v2 = st(.012, 0, np.abs(a - .52)) * .6; f2 = fbm(120, 184, 2)
    wc = mix(col('efe8da'), col('d9cfbd'), A(st(.4, .65, a))); wc = mix(wc, col('9f978c'), A(np.clip(v * .55 + v2 * .5, 0, 1))); bc = mix(col('26242a'), col('38353c'), A(st(.4, .65, a))); bc = mix(bc, col('b9b2a8'), A(np.clip(v * .55 + v2 * .35, 0, 1)))
    c = np.where(A(w), wc, bc) * A(.95 + .10 * f2); sc = st(.60, .72, fbm(24, 185, 4)) * st(.03, 0, e); c = c * A(1 - .22 * sc); s, sh = mortar(186, '7d7468', '948a7c', .0)
    h = np.where(m > .5, .80 + .10 * np.power(np.clip(e / .008, 0, 1), .5) + .02 * (f2 - .5) - .10 * sc + .06 * ((X - i - .5) * (I[..., 2] - .5) + (Y - j - .5) * (I[..., 3] - .5)), sh); return mix(s, c, A(m)) * A(ao(h, (4, .35))), h, .012, 1.6


def bark():
    h = np.zeros((N, N), f32); c = np.zeros((N, N, 3), f32) + col('3a2416') * A(.6 + .8 * fbm(90, 191, 2)); r = rng(192)
    for q in range(2600):   # chips, thrown down one on another
        x, y, a = r.random(3); a *= np.pi; L, W = .014 + .030 * r.random(), .005 + .009 * r.random(); R = int((L + W) * N) + 3; cx, cy = int(x * N), int(y * N); ix = np.arange(cx - R, cx + R); iy = np.arange(cy - R, cy + R)
        dx = (ix[None, :] + .5) / N - x; dy = (iy[:, None] + .5) / N - y; u = dx * np.cos(a) + dy * np.sin(a); v = -dx * np.sin(a) + dy * np.cos(a); w = W * (1 - .45 * (u / L) ** 2 * r.random()); e = np.minimum(L - np.abs(u) + .25 * v * (r.random() - .5), w - np.abs(v)); k = np.ix_(iy % N, ix % N)
        z = .12 + .75 * (q / 2600) * .62 + .22 * r.random() + u * (r.random() - .5) * 7 + .10 * np.clip(e / .004, 0, 1); m = (e > 0) & (z > h[k]); b = col(('8a5836', '7a4a2c', 'a06c42', '6b3f26', 'b58252', '5c3824', '94603a')[r.integers(7)])
        g = .78 + .20 * np.sin(v * 2600 + 3 * np.sin(u * 160 + q)) * .6 + .25 * np.clip(e / .003, 0, 1) - .10; c[k] = np.where(m[..., None], b * g[..., None], c[k]); h[k] = np.where(m, z, h[k])
    h = np.clip(h, 0, 1); return c * A(.82 + .36 * fbm(140, 194, 2)) * A(ao(h, (4, 1.3), (12, .7))), h, .035, 1.8


def road():
    # asphalt: chips of stone in tar, worn paler in broad patches, a mended piece, tar run into the cracks
    d, i, *_ = cells(74, 231, .95, 90); b = np.clip(1 - d / (.72 / 74), 0, 1); g = fbm(3, 233, 4, .55); f2 = fbm(150, 234, 2); hi = (i * 7.31) % 1
    c = mix(col('35333a'), col('4a474d'), A(st(.35, .68, g))); st1 = st(.10, .34, b) * (hi > .42); c = mix(c, pal(i, '6a666a', '5a575e', '78726e', '4b4a52', '857d74'), A(st1 * (.35 + .5 * st(.3, .7, g))))
    h = .42 + .30 * b * (.35 + .65 * hi) + .10 * (f2 - .5) + .10 * (g - .5)
    e = boxd(xx * 3 - 1.62, yy * 3 - 1.05, .86, .62, .10) / 3 + .004 * (fbm(18, 235, 3) - .5); m = st(-.001, .002, e); c = mix(c, c * .70 + col('1c1a20') * .10, A(m)); h = h + .06 * m; rim = st(.007, .003, np.abs(e))
    q = np.abs(fbm(3, 236, 4, .52) - .5); k = st(.0075, .003, q) * st(.44, .56, fbm(2, 237, 2)); t = np.maximum(rim, k); c = mix(c, col('1b191f') * A(.9 + .3 * f2), A(t * .92)); h = h * (1 - .5 * t) + .34 * t
    return c * A(.90 + .20 * f2) * A(ao(h, (3, .7))), h, .010, 3


def kstone():
    f1, f2, b = fbm(8, 201, 5, .6), fbm(90, 202, 3, .7), fbm(3, 203, 3); c = mix(col('e4dccb'), col('cfc4ae'), A(st(.35, .65, f1))) * A(.84 + .30 * f2); c = mix(c, c * .78, A(st(.55, .75, b) * .4)); pit = blur(st(.72, .84, fbm(50, 204, 4, .7)), 1.5); c = c * A(1 - .25 * pit); ck = cracks(205, 7, .003, .4); return c * A(1 - .4 * ck), None, 0, 1
def kwood():
    y = yy; g1, g2 = fbm(36, 211, 3, .6, cy=2), fbm(150, 212, 2, .7, cy=4); sp = st(.74, .84, fbm(44, 213, 2, .5, cy=2)); c = mix(col('6b4527'), col('a87a4a'), A(.55 * g1 + .45 * g2)); return c * A(1 - .55 * sp) * A(.80 + .35 * fbm(5, 214, 3)), None, 0, 1


M = dict(dirt=dirt, gravel=gravel, sand=sand, flag=flag, cobble=cobble, herring=herring, terra=terra, slab=slab, planks=planks, slate=slate, checker=checker, bark=bark, road=road, kstone=kstone, kwood=kwood)


def save(a, name, q, size=N):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8))
    if size != N: im = im.resize((size, size), Image.LANCZOS)
    im.save(os.path.join(OUT, name + '.webp'), quality=q, method=6)


if __name__ == '__main__':
    a = sys.argv[1:]; sheet = None
    if '--sheet' in a: k = a.index('--sheet'); sheet = a[k + 1]; del a[k:k + 2]
    tiles = []
    for n in a or list(M):
        c, h, amp, tile = M[n]()
        if h is None: save(c, 'pt_' + n, 82, 512); lit = c
        else:
            h = np.clip(h, 0, 1).astype(f32); nx, ny, nz = normal(blur(h, .6), amp, tile); save(c, 'pt_' + n, 80); save(np.stack([nx * .5 + .5, ny * .5 + .5, h], -1), 'pt_' + n + '_n', 88)
            print(n, 'mean', [round(float(x), 3) for x in (np.clip(c, 0, 1) ** 2.2).mean((0, 1))], 'h', round(float(h.mean()), 2))
            l = np.clip(nx * -.55 + ny * -.45 + nz * .70, 0, 1); lit = np.clip(((np.clip(c, 0, 1) ** 2.2) * A(.35 + .95 * l)), 0, 1) ** (1 / 2.2)
        tiles.append(Image.fromarray((np.clip(lit, 0, 1) * 255).astype(np.uint8)).resize((512, 512), Image.LANCZOS))
    if sheet:
        W = 4 if len(tiles) > 3 else len(tiles); S = Image.new('RGB', (W * 512, -(-len(tiles) // W) * 512))
        for i, t in enumerate(tiles): S.paste(t, (i % W * 512, i // W * 512))
        S.save(sheet, quality=88)
