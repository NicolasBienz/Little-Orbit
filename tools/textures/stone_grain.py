#!/usr/bin/env python3
"""Stone pictures for things in the game's finishes (12w4: DFIN, 12w7c: the spiral stairs): grey, dark = veins, pits. The game colours them per kind of stone.
Each is 512 x 1024 px for 0.6 x 1.8 m and repeats without a seam both ways. Needs numpy and Pillow.
  python3 tools/textures/stone_grain.py   ->  images/wd_marb.webp (polished marble: veins) wd_ston.webp (dressed stone: grain, pits, the chisel's strokes)"""
import numpy as np, os
from PIL import Image, ImageDraw
W, H = 512, 1024
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
Y, X = np.mgrid[0:H, 0:W].astype(np.float32); X /= W; Y /= H
FY, FX = np.fft.fftfreq(H)[:, None], np.fft.rfftfreq(W)[None, :]


def blur(a, s, sy=None):
    """soft by s pixels; wraps round the edges by itself"""
    sy = sy or s; return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * np.pi ** 2 * ((FX * s) ** 2 + (FY * sy) ** 2)), (H, W)).astype(np.float32)


def lat(rng, x, y, nx, ny):
    """smooth noise 0..1 with nx, ny waves to the picture, read at x, y (0..1, any place)"""
    G = rng.random((ny, nx)).astype(np.float32); u, v = x * nx, y * ny; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j
    a = a * a * a * (a * (a * 6 - 15) + 10); b = b * b * b * (b * (b * 6 - 15) + 10); g = lambda q, p: G[q % ny, p % nx]
    p = g(j, i) * (1 - a) + g(j, i + 1) * a; q = g(j + 1, i) * (1 - a) + g(j + 1, i + 1) * a; return p * (1 - b) + q * b


def fb(rng, x, y, f, o=5, g=.5):
    """f waves to 0.6 m"""
    t = w = 0; a = 1.
    for k in range(o): n = f * 2 ** k; t = t + a * lat(rng, x, y, n, n * 3); w += a; a *= g
    return t / w


def save(name, a, q=80):
    p = os.path.join(root, 'images', name + '.webp'); Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).save(p, quality=q, method=6); print(name, os.path.getsize(p) // 1024, 'KB', 'mean %.2f' % a.mean())


def marks(draw, n, r):
    """n marks drawn at random places, going on over the edges"""
    im = Image.new('L', (W * 2, H * 2)); d = ImageDraw.Draw(im); out = np.zeros((H, W), np.float32)
    for _ in range(n): draw(d, W // 2 + int(r.integers(0, W)), H // 2 + int(r.integers(0, H)))
    a = np.asarray(im, np.float32) / 255
    for ox in (-1, 0, 1):
        for oy in (-1, 0, 1):
            q = np.zeros((H, W), np.float32); y0, x0 = H // 2 + oy * H, W // 2 + ox * W; ya, yb, xa, xb = max(0, y0), min(2 * H, y0 + H), max(0, x0), min(2 * W, x0 + W)
            if ya < yb and xa < xb: q[ya - y0:yb - y0, xa - x0:xb - x0] = a[ya:yb, xa:xb]
            out = np.maximum(out, q)
    return out


# marble: a few long veins that wander across, thin ones off them, soft clouds
r = np.random.default_rng(5)
w1, w2 = fb(r, X, Y, 2, 5) - .5, fb(r, X, Y, 2, 5) - .5
a = .80 + .10 * (fb(r, X + .10 * w1, Y + .04 * w2, 3, 4) - .5)
for f, warp, sh, amt, m in ((2, .42, 26, .62, .42), (3, .36, 40, .42, .46), (5, .30, 46, .26, .44), (9, .22, 40, .13, .4)):
    n = fb(r, X + warp * w1 + .05, Y + warp * .5 * w2, f, 3, .42); v = np.abs(n - .5) * 2; where = np.clip((fb(r, X, Y, 2, 2) - m) / .16, 0, 1)
    a -= amt * where * (np.exp(-v * sh) + .24 * np.exp(-v * sh * .22))
save('wd_marb', a)

# dressed stone: clouds, sand grains, pits, slanting strokes of the chisel
r = np.random.default_rng(9)
nr = lambda s: (lambda q: q / q.std())(blur(r.standard_normal((H, W)), s))
a = .52 + .20 * (fb(r, X, Y, 3, 4) - .5) + .14 * (fb(r, X, Y, 20, 3) - .5)
a += .055 * nr(.8); mid = nr(2.2); a -= .16 * np.clip(mid - 1.7, 0, 1); a += .10 * np.clip(-mid - 1.8, 0, 1)
P = blur(marks(lambda d, x, y: (lambda L, t, w: d.line((x, y, x + L, y + L * .42), fill=int(255 * t), width=w))(r.uniform(14, 34), r.uniform(.3, 1), 1 if r.random() < .7 else 2), 620, r), .8)
a -= .085 * P; a += .05 * np.roll(P, 2, 0)
a -= .26 * blur(marks(lambda d, x, y: (lambda q, t: d.ellipse((x - q * 1.5, y - q * .8, x + q * 1.5, y + q * .8), fill=int(255 * t)))(r.uniform(1, 3.4), r.uniform(.4, 1)), 170, r), .8)
save('wd_ston', a, 62)
