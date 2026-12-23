"""Pieces every bony fish of Atlantis shares: gill covers, side line, nostrils, scales, the usual fins and the list of creatures (@creature)."""
from seakit import *
ALL = {}
def creature(f): ALL[f.__name__] = f; return f
FISH = [[90, 4, 1.62, (0, 0, 0), 36], [36, 10, 1.45, (0, 0, .06), 36], [58, 4, .60, (0, .0, .33), 34], [12, 4, .72, (0, 0, .36), 34], [140, 30, 1.5, (0, 0, 0), 36], [62, -24, 1.45, (0, 0, 0), 36], [90, 4, .62, (0, 0, .30), 34], [90, 4, .70, (0, 0, -.28), 34]]
def plate(Z, Y, pts, H, G, back=.045, e=.004, gw=.006):
    """the edge of a gill cover drawn from top to bottom: raised on the head's side, a slit behind it. → height, how much in the slit, signed distance (+ on the head's side)"""
    d, t, s = line(Z, Y, pts); x = d * s; end = ss(0, .10, t) * (1 - ss(.92, 1, t)); h = np.where(x > 0, H * np.exp(-x / back) * ss(-.2, 1, x / e), 0) * end; sl = np.exp(-(np.minimum(x + gw * .8, 0) / gw) ** 2) * (x < e * .4) * end; return h - G * sl, sl, x, t
def shingle(L, e, rows, asp, seed, H, rad=1., rings=6, jit=.16):
    """overlapping scales over a loft: height, and (their number 0..1, how far back on the scale, across, distance to the free edge)"""
    a, b = L.scale(e.q, e.w, rows, asp); n, la, lb, ed = scales(a, b, seed, rad, jit); sz = np.interp(e.q, L.q, np.maximum(L.girth, .12 * L.girth.max())) / rows; h = H * sz * (la * .95 + .30 * (1 - lb ** 2) - .05) * ss(0, .16, ed); h = h + H * sz * .10 * np.cos(ed * rings * 2 * PI) * ss(.05, .3, ed); return h, n, la, lb, ed
def nostril(Z, Y, z, y, r, H=.0025): d = np.hypot(Z - z, (Y - y) * 1.15); return H * g(d, r * 1.05, r * .55) - H * 1.6 * g(d, 0, r * .62), g(d, 0, r * .6)
def rim(d, r, w): return g(d, r, w)
