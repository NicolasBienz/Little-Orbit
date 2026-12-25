"""The pictures of the cartoon, magic and planet walls (12wb-walls-toon.js): each 2 m along the wall (it closes on itself there) and 3 m up.
    python3 tools/walls/make_walls_toon.py [id ...] [--sheet out.jpg]        needs numpy, Pillow, scipy (pip install scipy)
Gives images/wl_<id>.webp (colour), _n (red, green = which way the surface leans, right and DOWN, 2.2 times as steep as it is (the kit's material takes .4 of it); blue = how rough), _g (what glows, some).
A wall = a function that lays shapes on each other, back to front (lay): each with its colour, how far its top stands out (z, metres), a rounded edge, an ink line and a soft shadow on what's behind it.
Shapes are lists of outlines in metres, y up from the floor: disc, box, poly, line, star, heart, blob, text."""
import io, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gauss
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); OUT = os.path.join(ROOT, 'images'); f32 = np.float32
K = 512; NX, NY = 2 * K, 3 * K; WL = {}; PI = np.pi


def wl(name, cap=88, q=74):
    def d(f): WL[name] = (f, cap, q); return f
    return d


def col(h):
    if not isinstance(h, str): return np.asarray(h, f32)
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], f32)
def st(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t): return a + (b - a) * (t[..., None] if np.ndim(t) == 2 and (np.ndim(a) in (1, 3) or np.ndim(b) in (1, 3)) else t)


def noise(fx, fy, s=0, o=4, gain=.5):
    """0..1, fx fy bumps a metre, closes on itself along the wall"""
    t = w = 0.; a = 1.; g = np.random.default_rng(700 + s)
    for k in range(o):
        n, m = max(1, round(fx * 2 * 2 ** k)), max(2, round(fy * 3 * 2 ** k)); G = g.random((m + 1, n)).astype(f32)
        x = np.arange(NX) / NX * n; y = np.arange(NY) / NY * m; i = x.astype(int); j = y.astype(int); u = x - i; v = (y - j)[:, None]; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        A = G[:, i % n] + (G[:, (i + 1) % n] - G[:, i % n]) * u; t = t + a * (A[j] + (A[j + 1] - A[j]) * v); w += a; a *= gain
    return (t / w).astype(f32)


# ---------- shapes ----------
def disc(x, y, r, ry=None, n=40): t = np.arange(n) / n * 2 * PI; return [np.stack([x + np.cos(t) * r, y + np.sin(t) * (ry or r)], 1)]
def turn(P, x, y, a): c, s = np.cos(a), np.sin(a); return [np.stack([x + (p[:, 0] - x) * c - (p[:, 1] - y) * s, y + (p[:, 0] - x) * s + (p[:, 1] - y) * c], 1) for p in P]
def poly(*P): return [np.array(P, float)]
def box(x0, y0, x1, y1, r=0., a=0., wob=0., g=None):
    r = min(r, (x1 - x0) / 2, (y1 - y0) / 2); Q = []
    for cx, cy, t0 in ((x1 - r, y1 - r, 0), (x0 + r, y1 - r, .5), (x0 + r, y0 + r, 1), (x1 - r, y0 + r, 1.5)):
        for t in (np.linspace(0, .5, 7) if r else [0]): Q.append((cx + r * np.cos((t0 + t) * PI), cy + r * np.sin((t0 + t) * PI)))
    P = np.array(Q)
    if wob:
        P = np.concatenate([np.linspace(p, q, max(2, int(np.hypot(*(q - p)) / .05)), endpoint=False) for p, q in zip(P, np.roll(P, -1, 0))]); P = P + g.normal(0, wob, P.shape)
    P = [P]; return turn(P, (x0 + x1) / 2, (y0 + y1) / 2, a) if a else P
def star(x, y, r, r2=None, n=5, a=PI / 2): t = np.arange(2 * n) / (2 * n) * 2 * PI + a; R = np.where(np.arange(2 * n) % 2, r2 or r * .45, r); return [np.stack([x + np.cos(t) * R, y + np.sin(t) * R], 1)]
def heart(x, y, r): t = np.linspace(0, 2 * PI, 48); return [np.stack([x + r * np.sin(t) ** 3, y + r * (13 * np.cos(t) - 5 * np.cos(2 * t) - 2 * np.cos(3 * t) - np.cos(4 * t)) / 16], 1)]
def blob(x, y, r, g, j=.12, n=9, ry=None): t = np.arange(48) / 48 * 2 * PI; k = 1 + sum(j / (i + 1) * np.cos((i + 2) * t + g.uniform(0, 6.3)) * g.uniform(.5, 1) for i in range(4)); return [np.stack([x + np.cos(t) * r * k, y + np.sin(t) * (ry or r) * k], 1)]
def smooth(P, n=8):
    P = np.array(P, float); Q = np.concatenate([2 * P[:1] - P[1:2], P, 2 * P[-1:] - P[-2:-1]]); o = []
    for i in range(1, len(Q) - 2):
        for t in np.arange(n) / n: a, b, c, d = Q[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-1]])
def line(P, w, sm=8, w1=None):
    """a band along points, w wide (w1: at its end), round ends"""
    P = smooth(P, sm) if sm and len(P) > 2 else np.array(P, float); o = []; n = len(P)
    for i in range(n):
        ww = w if w1 is None else w + (w1 - w) * i / (n - 1); o += disc(P[i, 0], P[i, 1], ww / 2, n=14)
        if i: wa = w if w1 is None else w + (w1 - w) * (i - 1) / (n - 1); d = P[i] - P[i - 1]; l = np.hypot(*d) or 1; m = np.array([-d[1], d[0]]) / l; o.append(np.array([P[i - 1] + m * wa / 2, P[i] + m * ww / 2, P[i] - m * ww / 2, P[i - 1] - m * wa / 2]))
    return o
_F = {}
def text(s, x, y, h, a=0.):
    """a drawn word, h tall, its middle at x y"""
    return ('text', s, x, y, h, a)
def tmask(T, x0, y0, w, h):
    _, s, x, y, H, a = T; px = int(H * K * 1.38)
    if px not in _F:
        _F[px] = ImageFont.truetype(os.path.join(ROOT, 'fonts/Fredoka.woff2'), px)
        try: _F[px].set_variation_by_axes([700, 100][:len(_F[px].get_variation_axes())])
        except Exception: pass
    im = Image.new('L', (w, h)); b = _F[px].getbbox(s); t = Image.new('L', (b[2] - b[0] + 8, b[3] - b[1] + 8)); ImageDraw.Draw(t).text((4 - b[0], 4 - b[1]), s, 255, font=_F[px], stroke_width=0)
    if a: t = t.rotate(np.degrees(a), expand=True, resample=Image.BICUBIC)
    im.paste(t, (int((x - x0) * K - t.width / 2), int(h - (y - y0) * K - t.height / 2))); return np.asarray(im) > 127


class Art:
    def __init__(s, base, rough=.7, seed=1): s.c = np.broadcast_to(col(base) if isinstance(base, str) else base, (NY, NX, 3)).astype(f32).copy(); s.h = np.zeros((NY, NX), f32); s.r = np.full((NY, NX), rough, f32); s.g = np.zeros((NY, NX, 3), f32); s.R = np.random.default_rng(seed); s.X, s.Y = np.meshgrid((np.arange(NX) + .5) / K, (NY - .5 - np.arange(NY)) / K); s.X = s.X.astype(f32); s.Y = s.Y.astype(f32); s.any = False
    def tint(s, k): s.c *= k[..., None]
    def lay(s, S, c=None, z=.01, bev=.012, ink=.005, inkc='#1c1220', sh=.45, shw=.022, r=None, glow=0., halo=0., f=None, z0=None, tex=0.):
        """c colour (or f(d, X, Y) -> picture of the part), z how far it stands out, z0 how far at its edge (z - bev*.7), glow 0..1 of its own light, halo metres of light round it"""
        pad = max(shw * 2.2, halo * 2.5, .02); tx = isinstance(S, tuple)
        if tx: _, w_, x, y, H, a = S; L = H * (.62 * len(w_) + .6); x0, x1, y0, y1 = x - L, x + L, y - max(H, L * abs(np.sin(a))) - .02, y + max(H, L * abs(np.sin(a))) + .02
        else: A = np.concatenate(S); (x0, y0), (x1, y1) = A.min(0), A.max(0)
        i0, i1 = int(np.floor((x0 - pad) * K)), int(np.ceil((x1 + pad) * K)); j0, j1 = max(0, int(np.floor((y0 - pad) * K))), min(NY, int(np.ceil((y1 + pad) * K)))
        if j1 <= j0: return s
        w, h = i1 - i0, j1 - j0
        if tx: m = tmask(S, i0 / K, j0 / K, w, h)
        else:
            im = Image.new('1', (w, h)); D = ImageDraw.Draw(im)
            for p in S: D.polygon([(q[0] * K - i0, h - (q[1] * K - j0)) for q in p], 1)
            m = np.asarray(im)
        if not m.any(): return s
        d = ((edt(m) - edt(~m)) / K).astype(f32); ix = np.ix_(np.arange(NY - j1, NY - j0), np.arange(i0, i1) % NX); X = (np.arange(i0, i1) + .5)[None, :] / K; Y = (j1 - .5 - np.arange(h))[:, None] / K
        if w > NX:                                                                        # wider than the picture: of the places that fall together, the one deepest inside counts
            I = np.arange(i0, i1) % NX; D2 = np.full((h, NX), -9., f32); X2 = np.zeros((h, NX), f32); XX = np.broadcast_to(X, (h, w))
            for q in range(0, w, NX): e = slice(q, min(w, q + NX)); m2 = d[:, e] > D2[:, I[e]]; D2[:, I[e]] = np.where(m2, d[:, e], D2[:, I[e]]); X2[:, I[e]] = np.where(m2, XX[:, e], X2[:, I[e]])
            d, X, ix = D2, (np.arange(NX) + .5)[None, :] / K, np.ix_(np.arange(NY - j1, NY - j0), np.arange(NX))
        a = st(-1.2 / K, 1.2 / K, d); C = s.c[ix]
        if sh: C = C * (1 - sh * np.exp(np.minimum(d, 0) / shw) * (d < .004))[..., None]
        P = f(d, X, Y) if f else np.broadcast_to(col(c) if isinstance(c, str) else np.asarray(c, f32), C.shape); P = np.asarray(P, f32)
        if ink: P = mix(P, col(inkc), st(ink * 1.25, ink * .75, d))
        s.c[ix] = mix(C, P, a); t = np.clip(d / max(bev, 1e-4), 0, 1); e = z - bev * .7 if z0 is None else z0; s.h[ix] = mix(s.h[ix], e + (z - e) * np.sqrt(np.maximum(0, 1 - (1 - t) ** 2)), a)
        if r is not None: s.r[ix] = mix(s.r[ix], r, a)
        G = s.g[ix]
        if halo: G = np.maximum(G, (P * .9 if f else col(c)) * (glow * .55 * np.exp(-np.maximum(-d, 0) / halo))[..., None]); s.any = True
        if glow: s.any = True
        s.g[ix] = mix(G, P * glow, a); return s


def finish(A, lit=.9):
    h = A.h; b = lambda x, r: gauss(x, r * K, mode=('nearest', 'wrap')); d = h - b(h, .006); c = A.c * np.clip(1 + d * 45, .72, 1.12)[..., None]; d = h - b(h, .03); c = c * np.clip(1 + d * 14, .74, 1.08)[..., None]
    dn = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
    c, h, r, g = dn(np.clip(c, 0, 1)), dn(h), dn(A.r), dn(np.clip(A.g, 0, 1)); e = 2 / K; dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * e); u = np.pad(h, ((1, 1), (0, 0)), 'edge'); dy = (u[:-2] - u[2:]) / (2 * e)
    c = c * np.clip(1 + lit * .30 * np.clip(-dy * .8 + dx * .25, -.9, .9), .66, 1.22)[..., None]; dx, dy = dx * 2.2, -dy * 2.2; l = np.sqrt(dx * dx + dy * dy + 1); return np.clip(c, 0, 1), np.stack([-dx / l * .5 + .5, -dy / l * .5 + .5, np.clip(r, 0, 1)], -1), g if A.any else None


def pack(im, path, q, cap, small=None):
    for k in range(q, 17, -4):
        b = io.BytesIO(); im.save(b, 'webp', quality=k, method=6)
        if len(b.getvalue()) <= cap * 1024: break
    open(path, 'wb').write(b.getvalue()); return len(b.getvalue()) / 1024


def make(n):
    f, cap, q = WL[n]; c, nn, g = finish(f()); I = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); s = 0
    if g is not None: s += pack(I(g).resize((256, 384), Image.LANCZOS), f'{OUT}/wl_{n}_g.webp', 70, 12)
    s += pack(I(nn).resize((384, 576), Image.LANCZOS), f'{OUT}/wl_{n}_n.webp', 52, 22); s += pack(I(c), f'{OUT}/wl_{n}.webp', q + 8, cap - s); print(n, round(s), 'KB', flush=True); return c, nn, g


# ================= the walls =================
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'toon_designs.py')).read())

if __name__ == '__main__':
    a = sys.argv[1:]; sh = a[a.index('--sheet') + 1] if '--sheet' in a else None; L = [x for x in a if x in WL] or list(WL); T = []
    for n in L:
        c, nn, g = make(n)
        if sh: li = np.clip(1 - .5 * (nn[..., 1] - .5) * 2 - .5 * (nn[..., 0] - .5) * 2, .4, 1.6)[..., None]; x = np.clip(c * li * (.95 if g is None else .8) + (0 if g is None else g * .7), 0, 1); T.append(Image.fromarray((x * 255).astype(np.uint8)))
    if sh:
        n = min(4, len(T)); W, H = T[0].size; o = Image.new('RGB', (n * (W + 8), -(-len(T) // n) * (H + 8)))
        for i, t in enumerate(T): o.paste(t, (i % n * (W + 8), i // n * (H + 8)))
        o.save(sh, quality=88)
