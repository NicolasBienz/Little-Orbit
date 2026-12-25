#!/usr/bin/env python3
"""The pictures of the ten walls of stone, brick and clay (src/js/12wb-walls-stone.js), painted with the floors' kit (tools/floors/kit.py).
   python3 tools/walls/make_walls_stone.py [name ...] [--sheet out.jpg]      --sheet: all of them side by side, lit from the upper left so the relief shows
Each is 3 x 3 metres: the top of the picture is the top of the wall, it repeats sideways. images/wl_<name>.webp colour, _n lean and roughness (as the floors'), together at most 90 KB.
The outlines of the painted stones go to src/js/12wb-walls-stone-lay.js (written by this script, never by hand): the game lifts some of them out of the picture (K.lift). Paint all ten, or run it with one name: the others keep their rows."""
import io, json, os, re, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); sys.path.insert(0, os.path.join(ROOT, 'tools/floors'))
from kit import *
PC = []
_i = Pieces.__init__
def _init(s, *a, **k): _i(s, *a, **k); PC.append(s)
Pieces.__init__ = _init
OUT = os.path.join(ROOT, 'images'); H = 3.; WL = {}


def wl(name, q=70, kb=60, size=768):
    def d(f): WL[name] = (f, q, kb, size); return f
    return d


def courses(ys, cut, seed, gap=.02, rk=40, wob=.004, name=None, jit=0.):
    """rows of blocks: ys = the heights of the joints from the top down; cut(row, rng) = widths of a row (any sum: scaled to the picture)"""
    P = Pieces(.03); g = rng(seed); w = (per(8, 41, 3) - .5) * 2 * wob if wob else None
    for j, (a, b) in enumerate(zip(ys, ys[1:])):
        ws = np.array(cut(j, g), float); ws = ws / ws.sum() * W.S; x = (g.random() if jit == 0 else (j % 2) * jit) * W.S
        for q in ws:
            P.rect(x + q / 2, (a + b) / 2, q - gap, b - a - gap, rk=rk) if w is None else P.poly([(x + gap / 2, a + gap / 2), (x + q - gap / 2, a + gap / 2), (x + q - gap / 2, b - gap / 2), (x + gap / 2, b - gap / 2)], rk=rk, wob=w)
            x += q
    return P


def pick(P, pal, s=2): return np.stack([col(x) for x in pal])[P.of(rng(s).integers(0, len(pal), P.m))]
def dome(P, w): z = cl(P.d / w); return np.sqrt(np.maximum(0, 1 - (1 - z) ** 2))
def rock(P, c, big=6, amt=.4, s=5):
    """the painted grain of a stone: big clouds, small specks, and brush strokes that catch the light at its top edge and leave shade at its foot"""
    a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90; n = fb(a * big, b * big, s, 5); f = nz(a * 150, b * 150, s + 3); c = mul(c, 1 - amt / 2 + amt * n + .05 * (f - .5)); return c, n, f
def edge(c, P, h, w=.02, li=.16, da=.20):
    """painted light on the upper edges, shade under the lower ones"""
    gy = (np.roll(h, -8, 0) - np.roll(h, 8, 0)); k = gy / (np.abs(gy).max() + 1e-6); return mul(c, 1 + li * cl(k * 2.2) - da * cl(-k * 2.2))
def low(a, b): return st(H - a, H - b, W.Y)      # 0 above a metres from the floor, 1 below b
def high(a, b): return st(H - a, H - b, W.Y)     # 1 above a...
def moss(c, h, k, col1='#6f8a3c', col2='#98ab52', s=11):
    n = fb(W.X * 0 + per(24, s, 5) * 3, per(30, s + 1, 5) * 3, s, 3); m = cl(k * st(.38, .62, per(14, s + 2, 5) * .75 + .25 * per(60, s + 3, 3))); g = mix(col(col1), col(col2), per(70, s + 4, 3)); return mix(c, g, m * .92), h + .006 * m * (.6 + .8 * per(90, s + 5, 2)), m


@wl('wfield')
def _():   # fieldstone: greys and warm greys, big ones at the foot, pale lime between, moss low down
    P = stones(9, 5, .86, .020, 55, wob=.012, pad=.05)
    x = 0; G = rng(77); w = (per(9, 41, 3) - .5) * .03; e = W.Y > H - .56 + .05 * np.sin(W.X * 2 * np.pi / 3 * 4); P.d[e] = -9.; ws = np.array([.62, .80, .52, .60, .46]); ws = ws / ws.sum() * H      # the big ones he started with
    for q in ws: P.poly([(x + .012, H - .50 + G.uniform(-.05, .04)), (x + q * .5, H - .56 + G.uniform(-.03, .03)), (x + q - .012, H - .50 + G.uniform(-.05, .04)), (x + q - .012, H - .01), (x + .012, H - .01)], rk=30, wob=w); x += q
    c = pick(P, ('#938877', '#a8997f', '#7d7364', '#b5a080', '#8f7d68', '#76706a', '#a08c6c')); c = mul(c, .84 + .3 * P.a(4)); c, n, f = rock(P, c, 7, .5)
    band = nz(P.u * 4 + P.a(6) * 50, P.v * 26, 6); c = mix(c, mul(c, .74), st(.62, .72, band) * (P.a(7) > .6)); D = dome(P, .085); h = .040 * D + .006 * (n - .5); c = mul(c, .72 + .36 * D); m = st(-.002, .004, P.d)
    g = mul(flat('#cbbf a6'.replace(' ', '')), .80 + .3 * per(50, 3, 4)); c, h, r = mix(g, c, m), mix(.004 * per(40, 4, 3), h, m), mix(.95, .80 + .1 * n, m); c = edge(c, P, h); c = mul(c, 1 - .35 * np.exp(-(P.d / .010) ** 2)); c, h, k = moss(c, h, .62 * low(.75, .02) + .35 * (1 - m)); return c, h, mix(r, .95, k)


@wl('wcast')
def _():   # a castle: big dressed blocks, a little out of true, chisel marks, soot and damp
    ys = [0, .42, .88, 1.36, 1.84, 2.36, 3.]; P = courses(ys, lambda j, g: g.uniform(.62, 1.15, 4 if j % 2 else 3), 6, .022, 34, .010, 'wcast'); c = pick(P, ('#ab9a7c', '#9b8a70', '#b9a582', '#8f826e', '#a5906f')); c = mul(c, .88 + .24 * P.a(4)); c, n, f = rock(P, c, 4, .44)
    ta = P.a(5) * .8 - .4 + .7; chis = np.sin((P.u * np.cos(ta) + P.v * np.sin(ta)) * 300 + 6 * n); mk = st(.42, .6, fb(P.u * 5 + P.a(3) * 60, P.v * 5, 8, 3)); D = dome(P, .040); marg = st(.050, .058, P.d); h = .022 * D + .0014 * chis * mk * marg - .003 * marg + .005 * (n - .5)
    c = mul(c, 1 + .07 * chis * mk * marg - .05 * (1 - marg)); c = mul(c, .78 + .28 * D); cr = np.abs(nz(P.u * 3.2 + P.a(8) * 80, P.v * 1.6, 9) - .5); ck = np.exp(-(cr / .006) ** 2) * (P.a(9) > 2); c = mul(c, 1 - .55 * ck); h = h - .006 * ck
    m = st(-.002, .003, P.d); g = mul(flat('#6f675a'), .8 + .35 * per(50, 3, 4)); c, h, r = mix(g, c, m), mix(.002 * per(40, 4, 3), h, m), mix(.95, .82 + .1 * n, m); c = edge(c, P, h, li=.2); c = mul(c, 1 - .30 * np.exp(-(P.d / .009) ** 2))
    st_ = st(.52, .70, per(16, 21, 4, fy=1)) * st(2.4, .2, W.Y); c = mul(c, 1 - .22 * st_); c, h, k = moss(c, h, .8 * low(.6, .02)); return c, h, mix(r, .95, k)


def bricks(nx, ny, gap, name, bond='flemish', wob=.0016, rk=160):
    P = Pieces(.02); w = (per(26, 41, 3) - .5) * 2 * wob; bh = W.S / ny; u = W.S / nx   # u = a stretcher and a header
    for j in range(ny):
        x = (j % 2) * u / 2
        for i in range(nx):
            for a, k in ((.0, .6667), (.6667, .3333)) if bond == 'flemish' else ((0, 1.),):
                q = u * k; X = x + (i + a) * u; P.poly([(X + gap / 2, j * bh + gap / 2), (X + q - gap / 2, j * bh + gap / 2), (X + q - gap / 2, (j + 1) * bh - gap / 2), (X + gap / 2, (j + 1) * bh - gap / 2)], rk=rk, wob=w, kind=0 if k > .5 else 1)
    return P


@wl('wbrik')
def _():   # red brick, stretchers and headers in turn, some fired dark
    P = bricks(8, 25, .016, 'wbrik'); c = pick(P, ('#a94f36', '#b85b3e', '#9a4430', '#c06a48', '#8c3d2e', '#b0573a')); dk = (P.K() == 1) & (P.a(5) > .62); c = mix(c, col('#5b3a38'), dk * .8); c = mul(c, .86 + .28 * P.a(4)); c, n, f = rock(P, c, 14, .40)
    D = dome(P, .012); pit = st(.86, .93, nz(P.u * 60 + P.a(6) * 50, P.v * 60, 9)); h = .010 * D * (.7 + .5 * P.a(7)) - .002 * pit + .002 * (n - .5); c = mul(c, (.82 + .22 * D) * (1 - .25 * pit)); c = mix(c, col('#e0c3a8'), st(.60, .74, fb(P.u * 12 + P.a(8) * 90, P.v * 22, 12, 4)) * .30)
    m = st(-.001, .0015, P.d); g = mul(flat('#cdbfa8'), .80 + .30 * per(60, 3, 4)); c, h, r = mix(g, c, m), mix(.001 * per(90, 4, 2), h, m), mix(.95, .82 + .1 * n, m); c = edge(c, P, h, li=.12, da=.16); c = mul(c, 1 - .22 * np.exp(-(P.d / .004) ** 2)); c = mix(c, col('#efe6d6'), .35 * st(.55, .75, per(9, 23, 5)) * low(.7, .05)); return c, h, r


@wl('wbrkw')
def _():   # a loft: old brick painted white many times over, worn through here and there
    P = bricks(9, 24, .018, 'wbrkw', 'run', .0022, 130); n0 = fb(P.u * 12 + P.a(1) * 90, P.v * 12 + P.a(2) * 90, 5, 5); D = dome(P, .016); w = cl(per(7, 31, 5) * .62 + .25 * n0 + .16 * P.a(5)); off = st(.63, .675, w + .10 * low(.5, .0) + .05 * D)
    red = mul(pick(P, ('#a4553d', '#8f4633', '#b06a4c')), .8 + .4 * n0); wh = mul(flat('#ece8df'), .93 + .08 * n0 + .06 * (P.a(4) - .5)); m = st(-.002, .003, P.d); wh = mul(wh, .84 + .16 * D); wh = mix(mul(flat('#d8d2c5'), .95), wh, m); base = mix(mul(flat('#a89a86'), .8 + .3 * per(60, 3, 3)), red, m)
    rim = np.exp(-((w + .10 * low(.5, .0) + .05 * D - .63) / .012) ** 2); c = mix(wh, base, off); c = mul(c, 1 - .22 * rim * (1 - off)); h = mix(0, .011 * D * (.7 + .5 * P.a(7)), m) + .0016 * (1 - off) + .0008 * nz(W.X * 0 + per(120, 8, 2) * 9, per(60, 9, 2) * 9, 3); drip = st(.70, .78, per(40, 25, 2, fy=2)) * .0012; c = edge(c, P, h, li=.05, da=.14); return c, h + drip, mix(.50, .88, off)


@wl('wslat')
def _():   # thin strips of slate stacked dry, no two as deep
    g = rng(3); ys = [0.]
    while ys[-1] < H - .05: ys.append(ys[-1] + g.choice([.048, .062, .078, .10]))
    ys = np.array(ys) / ys[-1] * H; P = courses(list(ys), lambda j, g: g.uniform(.5, 1.6, 6 + j % 3), 8, .005, 260, .0022, 'wslat'); c = pick(P, ('#5e5d5a', '#4c4945', '#66695c', '#72645a', '#625e58', '#8a7358', '#47443f', '#55585a')); c = mul(c, .84 + .34 * P.a(4)); a, b = P.u + P.a(1) * 90, P.v + P.a(2) * 90
    n = fb(a * 5, b * 20, 5, 5); lay = n * 6; e = lay - np.floor(lay); c = mul(c, .76 + .48 * n); c = mul(c, 1 + .28 * st(.86, .98, e)); c = mix(c, col('#a0704a'), st(.62, .76, fb(a * 3, b * 8, 9, 4)) * .55); D = dome(P, .008); h = .034 * P.a(7) + .006 * D + .003 * np.floor(lay) / 3; m = st(-.0008, .001, P.d)
    c = mul(c, .74 + .30 * D); c, h = mix(col('#14171a'), c, m), mix(-.012, h, m); return edge(c, P, h, li=.22, da=.25), h * .55, mix(.95, .60 + .2 * (n - .5), m)


@wl('wmarb', 74, 62)
def _():   # tall slabs of white marble, their veins mirrored from one to the next, and a dark green one below the rail
    x = W.X; k = np.floor(x / .75).astype(int); fx = np.abs(((x / .75) % 2) - 1) * .75; X0, Y0 = W.X, W.Y; W.X = fx.astype(f32) + 3; c, v = marble(None, '#f1eee8', [('#7f848e', .95, .7), ('#c4a878', .7, 1.1), ('#a9adb5', .7, 1.9)], 1.5, .34, 7, '#dedcd8')
    g, vg = marble(None, '#1d4637', [('#a9c9b4', .55, .9), ('#4c8468', .8, 2.), ('#123327', .8, 1.5)], 2.0, .36, 8, '#2c6650'); W.X, W.Y = X0, Y0; yy = H - W.Y; lo = st(.905, .900, yy); c = mix(c, g, lo); d = np.minimum((x % .75), .75 - (x % .75)); d = np.minimum(d, np.abs(yy - .90)); d = np.minimum(d, np.minimum(np.abs(yy), np.abs(H - yy)) + .01)
    m = st(.004, .0055, d); bv = st(.0055, .013, d); c = mul(c, 1 + .10 * (1 - bv) * m); c = mix(mul(flat('#c79a45'), .85 + .3 * nz(W.X * 200, W.Y * 14, 4)), c, m); return c, .004 * bv * m + .001 * (1 - m), mix(.30, .16 + .05 * v, m)


@wl('wadob')
def _():   # clay smoothed on by hand, washed a warm pink; a patch has come off and shows the mud bricks with their straw
    a = fb(W.X * 0 + per(3, 5, 5) * 4, per(3, 6, 5) * 4, 3, 3); p = per(5, 7, 5); arc = np.sin(per(4, 9, 3) * 26 + per(9, 10, 3) * 5); c = mix(col('#dd9560'), col('#cb7c49'), p); c = mul(c, .95 + .08 * a + .045 * arc + .05 * (per(120, 31, 2) - .5)); c = mix(c, col('#eab888'), .30 * st(.55, .62, per(9, 12, 5))); h = .016 * per(4, 8, 3) + .0012 * arc
    P = grid(9, 23, .5, .014, rk=90); b = mul(flat('#9a6a45'), .78 + .4 * fb(P.u * 14 + P.a(1) * 50, P.v * 14, 5, 5)); straw = st(.80, .86, nz(P.u * 24 + P.a(3) * 60, P.v * 260, 9)); b = mix(b, col('#dcbf7a'), straw * .8); mm = st(-.002, .003, P.d); b = mix(col('#7d5337'), b, mm); hb = -.020 + .010 * dome(P, .02) * mm
    q = np.full((N, N), -9., f32)
    for cx, cy, rx, ry in ((.62, 1.12, .34, .24), (2.20, 1.72, .30, .17)): dx = (W.X - cx + 1.5) % 3 - 1.5; q = np.maximum(q, 1 - np.hypot(dx / rx, (W.Y - cy) / ry))
    q = q + (per(9, 14, 4) - .5) * .9; off = st(.10, .14, q); rim = np.exp(-((q - .08) / .05) ** 2); cr = np.exp(-(np.abs(per(5, 15, 4) - .5) / .0045) ** 2) * st(-.9, -.1, q); c = mix(c, b, off); c = mul(c, 1 - .5 * cr * (1 - off)); c = mul(c, 1 + .16 * rim * (1 - off)); h = mix(h - .004 * cr, hb, off)
    band = low(.42, .40); wob = .012 * np.sin(W.X * 2 * np.pi) ; band = st(H - .44, H - .425, W.Y + wob); c = mix(c, mul(flat('#3f8f8c'), .86 + .24 * p), band * (1 - off) * (.72 + .28 * st(.75, .55, per(26, 17, 3)))); return c, h, np.full((N, N), .92, f32)


@wl('wmine')
def _():   # rock hewn out with picks: it breaks off in steps and slanting faces; a thin seam of copper in it
    P = stones(6, 8, .95, .0, 0, wob=.03, pad=.05); tx, ty = (P.a(1) - .5) * 2, (P.a(2) - .5) * 2; ou, ov = P.a(5) * 60, P.a(6) * 60; n = fb(P.u * 4 + ou, P.v * 7 + ov, 5, 5); pl = (P.u * tx + P.v * ty) * .10 + P.a(3) * .05
    q = pl * 26 + n * 4.5 + .35 * per(9, 6, 4); fl_ = np.floor(q); e = q - fl_; k = nz(fl_ * 7.31 + ou, fl_ * 3.17 + ov, 9); h = pl * .5 + .016 * fl_ * .8 + .014 * st(.80, 1, e) + .004 * n; h = blur(h, .0025)      # steps
    c = mix(col('#6b5642'), col('#a08460'), cl(.55 * k + .5 * (n - .1))); c = mul(c, .84 + .30 * n + .06 * (nz(P.u * 120 + ou, P.v * 120, 3) - .5)); d1 = np.exp(-(P.d / .009) ** 2); c = mul(c, 1 - .42 * d1); c = mul(c, 1 + .24 * st(.80, .97, e)); c = mul(c, 1 - .34 * st(.10, .0, e)); h = h - .010 * d1
    G = rng(31); pk = Pieces(.02)
    for _ in range(80): x, y = G.random(2) * 3; L = G.uniform(.05, .11); pk.shape(x, y, L * 1.1, lambda u, v, L=L: np.minimum(.007 * (1 - (u / L) ** 2) - np.abs(v), .02), ang=G.uniform(.9, 1.4))
    mk = st(0, .003, pk.d); c = mix(c, col('#b8a48c'), mk * .55); h = h - .008 * mk
    s = np.abs(((W.Y - .9 - .30 * np.sin(W.X * 2 * np.pi / 3) - .7 * (per(3, 21, 4) - .5) + .75) % 1.5) - .75); vein = st(0, .010, .085 * per(5, 22, 3) - s) * st(.50, .56, per(12, 23, 4)); og = nz(per(50, 24, 2) * 30, per(60, 25, 2) * 30, 4); c = mix(c, mix(col('#c8743a'), col('#f0b070'), og), vein * .92); h = h + .010 * vein * og; c = edge(c, P, blur(h, .002), li=.24, da=.24); return c, h * .5, mix(.88, .40, vein)


@wl('wspar')
def _():   # sun-bleached limestone in even courses, a painted key pattern round the top, a red foot
    yy = H - W.Y; ys = [0, .24, .66, 1.12, 1.58, 2.04, 2.50, 3.]; P = courses(ys, lambda j, g: [1, 1, 1] if j != 1 else [1.], 6, .010, 90, .003, 'wspar', .1667); c = pick(P, ('#d9c08c', '#cdb27c', '#e2cb9a', '#c6a970')); c, n, f = rock(P, c, 5, .30); D = dome(P, .016); pit = st(.80, .88, nz(P.u * 30 + P.a(6) * 50, P.v * 44, 9)) * st(.45, .62, n); h = .012 * D - .005 * pit; c = mul(c, (.86 + .16 * D) * (1 - .22 * pit))
    m = st(-.001, .002, P.d); c, h = mix(mul(flat('#a58f6a'), .9 + .2 * per(40, 3, 3)), c, m), mix(0., h, m); c = edge(c, P, h, li=.1, da=.16)
    wear = st(.66, .58, per(20, 17, 5) + .1 * per(70, 18, 2)); red = mul(flat('#a5392a'), .84 + .3 * per(12, 6, 4)); blk = mul(flat('#2c2622'), .9 + .3 * per(12, 6, 4)); f0 = st(2.335, 2.345, yy) * st(2.765, 2.755, yy); c = mix(c, red, f0 * wear)
    t = .25; x = (W.X % t) / t * 8; y = (yy - 2.40) / .30 * 7; X, Y = np.floor(x).astype(int), np.floor(y).astype(int); K = ['11111111', '00000001', '01111101', '01000101', '01011101', '01000001', '11111111'][::-1]; key = np.array([[int(v) for v in r] for r in K]); ins = (y >= 0) & (y < 7); kk = np.where(ins, key[np.clip(Y, 0, 6), np.clip(X, 0, 7)], 0).astype(f32); kk = cl(blur(kk, .0022) * 2 - .5)
    c = mix(c, mul(flat('#ecdcb8'), .9 + .15 * n), kk * wear); h = h + .004 * kk * f0; ft = low(.50, .49); c = mix(c, red, ft * wear * .92); ln_ = np.exp(-((yy - .53) / .008) ** 2) + np.exp(-((yy - 2.30) / .008) ** 2); c = mix(c, blk, cl(ln_) * wear); return c, h, np.full((N, N), .86, f32) + .06 * (n - .5)


@wl('wmaze')
def _():   # the Maze: huge dark blocks grown together with moss, scratched and stained
    ys = [0, .62, 1.18, 1.86, 2.40, 3.]; P = courses(ys, lambda j, g: g.uniform(.7, 1.5, 3), 14, .030, 22, .020, 'wmaze'); c = pick(P, ('#5d6259', '#6c6e62', '#52574f', '#747161', '#5a6163')); c, n, f = rock(P, c, 4, .55); D = dome(P, .075); h = .040 * D + .012 * (n - .5); c = mul(c, .62 + .46 * D)
    sc = np.zeros((N, N), f32); G = rng(9)
    for x0, y0 in ((.5, 1.5), (2.1, .85), (1.5, 2.1)):   # three claws, side by side
        for k in range(3): dx = (W.X - x0 - .07 * k + 1.5) % 3 - 1.5; dy = W.Y - y0 - .02 * k; L = .26; u = dx + .35 * dy + .05 * np.sin(dy * 6); sc = np.maximum(sc, st(.011, .004, np.abs(u) + .02 * (dy / L) ** 2) * (np.abs(dy) < L))
    c = mix(c, col('#a8a590'), sc * .65); h = h - .010 * sc; m = st(-.003, .006, P.d); c, h = mix(mul(flat('#2b2f28'), .8 + .4 * per(40, 3, 3)), c, m), mix(-.004, h, m); c = edge(c, P, h, li=.22); wet = st(.55, .72, per(22, 21, 4, fy=1)); c = mul(c, 1 - .28 * wet); k0 = .9 * low(1.0, .05) + .75 * cl(1 - m) + .8 * st(.25, .0, W.Y) + .25; gy = np.roll(h, -10, 0) - np.roll(h, 10, 0)
    c, h, k = moss(c, h, cl(k0 + .7 * cl(gy * 60)), '#4a6a34', '#7d9a48'); return c, h, mix(.80 - .25 * wet, .95, k)


KEEP = {'wfield': (99, .05), 'wcast': (99, .05), 'wbrik': (44, .012), 'wbrkw': (44, .012), 'wslat': (56, .012), 'wspar': (99, .05), 'wmaze': (99, .05), 'wmine': (99, .05)}   # how many outlines, at least this many metres from edge to middle
def outlines(P, c, name):
    """[colour, s, y, s, y, ...] in millimetres, y from the floor, for the pieces of a picture; s may run past the picture's edge"""
    many, least = KEEP[name]; k = W.S / N; out = []; inn = P.d > .001; ids = P.n.ravel(); order = np.argsort(ids, kind='stable'); b = np.searchsorted(ids[order], np.arange(P.m + 1)); C = c.reshape(-1, 3); D = P.d.ravel()
    for i in range(P.m):
        w = order[b[i]:b[i + 1]]; w = w[inn.ravel()[w]]
        if len(w) < 60 or D[w].max() < least: continue
        y, x = np.divmod(w, N); t = x * 2 * np.pi / N; mx = np.angle(np.exp(1j * t).mean()) / 2 / np.pi * N; dx = (x - mx + N / 2) % N - N / 2; dy = y - y.mean(); cy = y.mean(); dx -= 0; an = np.arctan2(dy, dx); r_ = np.hypot(dx, dy); bn = ((an + np.pi) / 2 / np.pi * 96).astype(int) % 96; rad = np.zeros(96); np.maximum.at(rad, bn, r_)
        for q in np.where(rad == 0)[0]: rad[q] = max(rad[q - 1], rad[(q + 1) % 96])
        A = (np.arange(96) + .5) / 96 * 2 * np.pi - np.pi; pts = np.stack([mx + rad * np.cos(A), cy + rad * np.sin(A)], 1) * k
        # its convex hull, then only the corners that matter
        q = sorted(map(tuple, pts)); H_ = []
        for part in (q, q[::-1]):
            L = []
            for v in part:
                while len(L) > 1 and (L[-1][0] - L[-2][0]) * (v[1] - L[-2][1]) - (L[-1][1] - L[-2][1]) * (v[0] - L[-2][0]) <= 0: L.pop()
                L.append(v)
            H_ += L[:-1]
        P_ = [np.array(v) for v in H_]; tol = .0035 if least < .02 else .008
        while len(P_) > 4:
            e = []
            for j in range(len(P_)): a_, o_, z_ = P_[j - 1], P_[j], P_[(j + 1) % len(P_)]; d_ = z_ - a_; e.append(abs(d_[0] * (o_[1] - a_[1]) - d_[1] * (o_[0] - a_[0])) / (np.hypot(*d_) + 1e-9))
            j = int(np.argmin(e))
            if e[j] > tol and len(P_) <= 10: break
            P_.pop(j)
        m = C[w].mean(0); out.append(['#%02x%02x%02x' % tuple(int(v * 255) for v in np.clip(m, 0, 1))] + [int(round(v * 1000)) for q in P_ for v in (q[0], H - q[1])])
    if len(out) > many: g = rng(5); out = [out[i] for i in sorted(g.permutation(len(out))[:many])]
    return out


def put_lay(name, L):
    p = os.path.join(ROOT, 'src/js/12wb-walls-stone-lay.js'); head = '/* outlines of the stones painted on the walls of 12wb-walls-stone.js: [colour, s, y, s, y, ...] in mm, y from the floor; the picture repeats every 3 m. Written by tools/walls/make_walls_stone.py, never by hand */\nvar WSL={};\n'
    import fcntl
    with open('/tmp/wsl.lock', 'w') as k:
        fcntl.flock(k, fcntl.LOCK_EX); old = [l for l in (open(p).read().split('\n') if os.path.exists(p) else []) if l.startswith('WSL.') and not l.startswith('WSL.%s=' % name)]; old.append('WSL.%s=%s;' % (name, json.dumps(L, separators=(',', ':')))); open(p, 'w').write(head + '\n'.join(sorted(old)) + '\n')


def pack(im, path, q, cap):
    for k in range(q, 14, -4):
        b = io.BytesIO(); im.save(b, 'webp', quality=k, method=6)
        if len(b.getvalue()) <= cap * 1024: break
    open(path, 'wb').write(b.getvalue()); return '%dk q%d' % (len(b.getvalue()) // 1024, k)


def make(name):
    f, q, kb, size = WL[name]; begin(H, sum(ord(x) * (i + 3) for i, x in enumerate(name)) % 9973); PC.clear(); c, n, g = finish(*f(), aoR=.010); c0 = c; P = lambda a, s: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((s, s), Image.LANCZOS)
    if name in KEEP: s_ = max(1, N // c.shape[0]); Q_ = PC[0 if name != 'wadob' else -1]; put_lay(name, outlines(Q_, np.repeat(np.repeat(c, s_, 0), s_, 1), name))
    print(name, pack(P(c, size), f'{OUT}/wl_{name}.webp', q, kb), pack(P(n, 512), f'{OUT}/wl_{name}_n.webp', 60, 88 - kb), flush=True)


def sheet(L, out, s=640, cols=4):
    im = Image.new('RGB', (cols * s, -(-len(L) // cols) * s))
    for i, k in enumerate(L):
        a = np.asarray(Image.open(f'{OUT}/wl_{k}.webp').convert('RGB').resize((s, s), Image.LANCZOS), f32) / 255; b = np.asarray(Image.open(f'{OUT}/wl_{k}_n.webp').convert('RGB').resize((s, s), Image.LANCZOS), f32) / 255; li = np.clip(1 + (b[..., 1] - .5) * 1.0 - (b[..., 0] - .5) * .7, .3, 1.7)[..., None]
        im.paste(Image.fromarray((np.clip(a * li, 0, 1) * 255).astype(np.uint8)), (i % cols * s, i // cols * s))
    im.save(out, quality=88)


if __name__ == '__main__':
    A = sys.argv[1:]; out = None
    if '--sheet' in A: i = A.index('--sheet'); out = A[i + 1]; del A[i:i + 2]
    for n in A or list(WL): make(n)
    if out: sheet(A or list(WL), out)
