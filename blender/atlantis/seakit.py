"""The kit the creatures of Atlantis are sculpted with (numpy + seakit.c; needs gcc once, no Blender).

A creature (class Sea) is a list of patches. A patch is a surface P(u, v) seen as a regular grid of points, so the game can thin it out for the far copies just by
skipping rows and columns (same picture, no visible swap). For a patch you give
  f(e)      where the smooth surface is, for e.u, e.v (0..1); it may leave notes on e for the next two
  disp(e)   how far the skin stands out from it (gills, eye sockets, scales, wrinkles...), in body lengths. The mesh follows it as far as it can, the rest becomes
            the height picture (its slopes are worked out in the game when it loads)
  paint(e)  (colour 0..1 sRGB, roughness, special). special: body: 0..0.5 silver, 0.5..1 glowing; fins: how thin (see-through) the skin is
Lengths are in body lengths (the body is 1 long, head at +z, y up, x to its left), like everywhere in 13m5/13m6. aC in the game: part, shade, ray 0..1, id.

bake() paints everything into one picture, bends in the shadows (rays through a box tree), save() writes models/far/sea_<id>.bin: see the end of this file for what's in it.
view() draws a sheet of pictures of the finished thing with the C previewer."""
import os, sys, ctypes, subprocess, hashlib, zlib, io, json, struct
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); PI = np.pi

def _lib():
    src = open(os.path.join(HERE, 'seakit.c'), 'rb').read(); so = '/tmp/seakit_%s.so' % hashlib.md5(src).hexdigest()[:10]
    if not os.path.exists(so): subprocess.check_call(['gcc', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', '-o', so, os.path.join(HERE, 'seakit.c'), '-lm'])
    return ctypes.CDLL(so)
os.environ.setdefault('OMP_NUM_THREADS', '3')
LIB = _lib(); _dp = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_double)); _fp = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); _ip = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_int))
cd, ci, cl, cf = ctypes.c_double, ctypes.c_int, ctypes.c_long, ctypes.c_float

# ---- small maths ----
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def g(x, c, w): return np.exp(-((x - c) / w) ** 2)
def mix(a, b, t):
    a = np.asarray(a, float); b = np.asarray(b, float); t = np.asarray(t, float)
    if (a.ndim and a.shape[-1] == 3) or (b.ndim and b.shape[-1] == 3): t = t[..., None]
    return a + (b - a) * t
def hx(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)]) / 255.
def band(x, a, b, e): return ss(a - e, a + e, x) * (1 - ss(b - e, b + e, x))
def nz(a): return a / (np.linalg.norm(a, axis=-1, keepdims=True) + 1e-12)
def V(*a): return np.stack(np.broadcast_arrays(*[np.asarray(q, float) for q in a]), -1)
def _pts(P, f): P = np.asarray(P, float) * f; return np.ascontiguousarray(P.reshape(-1, 3)), P.shape[:-1]
def fbm(P, f=1., oct=4, gain=.5, lac=2.03, seed=1, mode=0):
    """noise at points P (..., 3), f: how many per length (a number or three)"""
    p, sh = _pts(P, f); o = np.empty(len(p)); LIB.fbm(cl(len(p)), _dp(p), ci(oct), cd(lac), cd(gain), ci(seed), ci(mode), _dp(o)); return o.reshape(sh)
def cells(P, f=1., seed=1, jit=.9, vec=False):
    p, sh = _pts(P, f); n = len(p); a, b, i = np.empty(n), np.empty(n), np.empty(n); w = np.empty((n, 3)); LIB.cells(cl(n), _dp(p), ci(seed), cd(jit), _dp(a), _dp(b), _dp(i), _dp(w)); r = [q.reshape(sh) for q in (a, b, i)]
    return (*r, w.reshape(sh + (3,))) if vec else r
def scales(a, b, seed=1, rad=.98, jit=.18):
    a, b = np.broadcast_arrays(a, b); sh = a.shape; a = np.ascontiguousarray(a, float).ravel(); b = np.ascontiguousarray(b, float).ravel(); n = len(a); o = [np.empty(n) for _ in range(4)]
    LIB.scales(cl(n), _dp(a), _dp(b), ci(seed), cd(rad), cd(jit), *[_dp(q) for q in o]); return [q.reshape(sh) for q in o]
def spline(P, n=60):
    """a smooth line through points (natural cubic by distance), n points along it"""
    P = np.asarray(P, float); return cub(P)(np.linspace(0, 1, n))
def line(Z, Y, P, n=48, smooth=True):
    """distance of the points (Z, Y) to a drawn line, where along it (0..1), which side (+1 left of its direction)"""
    s = np.ascontiguousarray(spline(P, n) if smooth and len(P) > 2 else np.asarray(P, float)); Z, Y = np.broadcast_arrays(Z, Y); q = np.ascontiguousarray(np.stack([Z.ravel(), Y.ravel()], -1), float); m = len(q); o = [np.empty(m) for _ in range(3)]
    LIB.pdist(cl(m), _dp(q), ci(len(s)), _dp(s), *[_dp(x) for x in o]); return [x.reshape(Z.shape) for x in o]
def blur(a, sx, sy=None, wx=False, wy=False): a = np.array(a, float, order='C'); LIB.blur(ci(a.shape[0]), ci(a.shape[1]), _dp(a), cd(sx), cd(sx if sy is None else sy), ci(wx), ci(wy)); return a
_TU = {}
def turing(kind='maze', seed=1, n=256, steps=None):
    """a living skin's pattern on a square that repeats, 0..1: spots, maze, stripes, holes, dots"""
    k = (kind, seed, n)
    if k not in _TU:
        f, kk, st = {'spots': (.0367, .0649, 5200), 'maze': (.029, .057, 5200), 'worms': (.046, .063, 5200), 'holes': (.039, .058, 5200), 'dots': (.030, .062, 5200)}[kind]
        o = np.empty(n * n); LIB.turing(ci(n), cd(f), cd(kk), cd(1.), cd(.5), ci(steps or st), ci(seed), _dp(o)); o = o.reshape(n, n); lo, hi = np.percentile(o, [2, 98]); _TU[k] = np.clip((o - lo) / (hi - lo + 1e-9), 0, 1)
    return _TU[k]
def samp(im, x, y):
    """read a repeating picture at x, y (1 = once round)"""
    h, w = im.shape[:2]; x = np.asarray(x) * w; y = np.asarray(y) * h; X = np.floor(x).astype(int); Y = np.floor(y).astype(int); fx = x - X; fy = y - Y
    return (im[Y % h, X % w] * (1 - fx) + im[Y % h, (X + 1) % w] * fx) * (1 - fy) + (im[(Y + 1) % h, X % w] * (1 - fx) + im[(Y + 1) % h, (X + 1) % w] * fx) * fy
class cub:
    """natural cubic spline through rows P at knots t (default: by distance ^p), called with 0..1"""
    def __init__(s, P, t=None, p=.7):
        P = np.asarray(P, float); P = P[:, None] if P.ndim == 1 else P; s.P = P; n = len(P)
        if t is None: d = np.linalg.norm(np.diff(P, axis=0), axis=1) ** p + 1e-9; t = np.concatenate([[0], np.cumsum(d)])
        t = np.asarray(t, float); s.t = t = (t - t[0]) / (t[-1] - t[0]); h = np.diff(t); M = np.zeros((n, P.shape[1]))
        if n > 2:
            A = np.zeros((n, n)); A[0, 0] = A[-1, -1] = 1; r = np.zeros_like(P)
            for i in range(1, n - 1): A[i, i - 1] = h[i - 1]; A[i, i] = 2 * (h[i - 1] + h[i]); A[i, i + 1] = h[i]; r[i] = 6 * ((P[i + 1] - P[i]) / h[i] - (P[i] - P[i - 1]) / h[i - 1])
            M = np.linalg.solve(A, r)
        s.M, s.h = M, h
    def __call__(s, x):
        x = np.clip(np.asarray(x, float), 0, 1); i = np.clip(np.searchsorted(s.t, x, side='right') - 1, 0, len(s.h) - 1); h = s.h[i][..., None]; a = (s.t[i + 1] - x)[..., None]; b = (x - s.t[i])[..., None]
        return s.M[i] * a ** 3 / (6 * h) + s.M[i + 1] * b ** 3 / (6 * h) + (s.P[i] / h - s.M[i] * h / 6) * a + (s.P[i + 1] / h - s.M[i + 1] * h / 6) * b
def curve(P): c = cub(P); return lambda t: c(t)
def spl(P):
    """one number along something: [[where, value], ...] → smooth function without overshoot"""
    P = np.asarray(sorted([list(p) for p in P]), float); x, y = P[:, 0], P[:, 1]; h = np.diff(x); d = np.diff(y) / h; m = np.zeros(len(x)); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x) - 1): m[i] = 0 if d[i - 1] * d[i] <= 0 else 3 * (h[i - 1] + h[i]) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])
    def f(q):
        q = np.clip(np.asarray(q, float), x[0], x[-1]); i = np.clip(np.searchsorted(x, q, side='right') - 1, 0, len(h) - 1); t = (q - x[i]) / h[i]; t2, t3 = t * t, t * t * t
        return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h[i] * m[i + 1]
    return f

class Loft:
    """a body from rings along z: rows [z, top, bottom, half width, (squareness of the upper half, of the lower half: 2 = ellipse, less = keeled, more = boxy), (height of its widest line, 0 bottom..1 top)].
    q 0..1 runs nose → tail, v 0..1 from the back round the side to the belly (.5 = the widest line)"""
    def __init__(s, T, K=640, J=193):
        R = []
        for r in T: r = list(r); r += [2., 2., .5][len(r) - 4:]; R.append(r)
        s.R = np.array(R); s.c = cub(s.R[:, :4]); s.kn = s.c.t; s.ex = [spl(list(zip(s.kn, s.R[:, k]))) for k in (4, 5, 6)]; q = np.linspace(0, 1, K); s.q = q; A = s.c(q); s.z = A[:, 0]
        # the angle for each v: even steps along the skin, the upper and lower half apart
        s.J = J; ph = np.linspace(0, PI / 2, 257); s.Fu = np.empty((K, J // 2 + 1)); s.Fl = np.empty((K, J // 2 + 1)); s.gu = np.empty(K); s.gl = np.empty(K); vv = np.linspace(0, 1, J // 2 + 1)
        for k in range(K):
            z, a, b, w = A[k]; w = max(w, 1e-5); pt, pb, m = [f(q[k]) for f in s.ex]; M = b + (a - b) * m
            for F, gg, h, p in ((s.Fu, s.gu, a - M, pt), (s.Fl, s.gl, M - b, pb)):
                x = w * np.sin(ph) ** (2 / p); y = max(h, 1e-5) * np.cos(ph) ** (2 / p); L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]); gg[k] = L[-1]; F[k] = np.interp(vv * L[-1], L, ph)
        s.arc = np.concatenate([[0], np.cumsum(np.sqrt(np.diff(s.z) ** 2 + np.diff(A[:, 1]) ** 2 * .3))]); s.girth = s.gu + s.gl
    def ang(s, q, v):
        q, v = np.broadcast_arrays(np.asarray(q, float), np.asarray(v, float)); up = v <= .5; w = np.where(up, v * 2, (1 - v) * 2); K, J = s.Fu.shape; x = np.clip(q, 0, 1) * (K - 1); y = np.clip(w, 0, 1) * (J - 1); i = np.minimum(x.astype(int), K - 2); j = np.minimum(y.astype(int), J - 2); a, b = x - i, y - j
        def rd(F): return (F[i, j] * (1 - a) + F[i + 1, j] * a) * (1 - b) + (F[i, j + 1] * (1 - a) + F[i + 1, j + 1] * a) * b
        return np.where(up, rd(s.Fu), rd(s.Fl)), up
    def ring(s, q): A = s.c(q); return A[..., 0], A[..., 1], A[..., 2], np.maximum(A[..., 3], 1e-5), s.ex[0](q), s.ex[1](q), s.ex[2](q)
    def pos(s, q, v):
        q, v = np.broadcast_arrays(np.asarray(q, float), np.asarray(v, float)); z, a, b, w, pt, pb, m = s.ring(q); M = b + (a - b) * m; f, up = s.ang(q, v); p = np.where(up, pt, pb); sn = np.sin(f) ** (2 / p); cs = np.cos(f) ** (2 / p)
        return V(w * sn, np.where(up, M + (a - M) * cs, M - (M - b) * cs), z)
    def qz(s, z): return np.interp(-np.asarray(z, float), -s.z, s.q)   # z falls along q
    def side(s, z, y):
        """the skin at height y of the ring at z: x, q, v"""
        q = s.qz(z); _, a, b, w, pt, pb, m = s.ring(q); M = b + (a - b) * m; up = y >= M; h = np.where(up, a - M, M - b); e = np.clip(np.abs(y - M) / np.maximum(h, 1e-6), 0, 1); p = np.where(up, pt, pb); x = w * np.maximum(0, 1 - e ** p) ** (1 / p)
        ph = np.arctan2((x / w) ** (p / 2), e ** (p / 2)); K = len(s.q); k = np.clip((np.asarray(q) * (K - 1)).round().astype(int), 0, K - 1); vv = np.linspace(0, 1, s.Fu.shape[1]); q_, k_, ph_, up_ = np.broadcast_arrays(q, k, ph, up)
        v = np.array([np.interp(p_, (s.Fu if u_ else s.Fl)[kk], vv) for p_, u_, kk in zip(ph_.ravel(), up_.ravel(), k_.ravel())]).reshape(q_.shape) * .5; return x, q, np.where(up, v, 1 - v)
    def scale(s, q, v, rows, asp=1.):
        """coordinates counted in scales: as many rows on every ring, so they shrink towards the tail; asp: longer (>1) scales"""
        h = np.maximum(s.girth, .12 * s.girth.max()) / rows * asp; a = np.concatenate([[0], np.cumsum(np.diff(s.arc) / (.5 * (h[1:] + h[:-1])))]); return np.interp(q, s.q, a), np.asarray(v) * rows
    def len2(s, q, v):
        """the skin's own lengths: along from the nose, round from the back (body lengths): for patterns that shouldn't stretch"""
        gi = np.interp(q, s.q, s.gu), np.interp(q, s.q, s.gl); v = np.asarray(v); return np.interp(q, s.q, s.arc), np.where(v <= .5, v * 2 * gi[0], gi[0] + (v - .5) * 2 * gi[1])

class Env:
    def __init__(s, u, v): s.u, s.v = u, v
class Patch:
    def __init__(s, **k): s.__dict__.update(k)

class Sea:
    def __init__(s, id, W=1024, dens=1.): s.id, s.W, s.dens, s.p, s.body_, s.hinge, s.jaw_ao = id, W, dens, [], None, None, 0; s.eyes = []; s.notes = {}
    # ---- patches ----
    def patch(s, f, rows, cols, px, part=0, id=0, disp=None, paint=None, ray=None, mirror=False, sym=False, wrap=False, lods=None, name='', out=None, ao=1., shade=None, grp=0, weld=False, aorec=True):
        """rows×cols points; id: a number or id(e) (which arm or leg each point belongs to); px: its size in the picture (width along u, height along v); sym: its first and last column lie on the middle plane; wrap: closed round v; out: a point inside, to know which side is out"""
        p = Patch(f=f, rows=rows, cols=cols, px=(int(px[0] * s.dens), int(px[1] * s.dens)), part=part, id=id, disp=disp, paint=paint, ray=ray, mirror=mirror, sym=sym, wrap=wrap, lods=lods, name=name, out=out, ao=ao, shade=shade, grp=grp, weld=weld, n=1, uv=None, use=None, aorec=aorec); s.p.append(p); return p
    def mesh(s, P, rect=None, uv=None, part=0, id=0, ray=None, mirror=False, wrap=False, lods=None, name='', shade=None, use=None, ao=1., grp=0, pole=0):
        """ready-made points (copies, rows, cols, 3): teeth, suckers, spines; id: a number or an array that fits (copies, rows, cols). use: the patch whose picture they wear (uv 0..1 in it), or uv given"""
        P = np.asarray(P, float); P = P[None] if P.ndim == 3 else P; n, r, c = P.shape[:3]
        p = Patch(f=None, P=P, rows=r, cols=c, n=n, part=part, id=id, ray=ray, mirror=mirror, sym=False, wrap=wrap, lods=lods, name=name, shade=shade, uv=uv, use=use, ao=ao, px=None, disp=None, paint=None, out=None, grp=grp, weld=False, pole=pole, aorec=True); s.p.append(p); return p
    def swatch(s, paint, px, disp=None, name=''):
        """a piece of picture without a shape of its own, for mesh(use=...)"""
        p = Patch(f=None, P=None, px=(int(px[0] * s.dens), int(px[1] * s.dens)), paint=paint, disp=disp, name=name, rows=0, cols=0, n=0, uv=None, use=None, ao=0, mirror=False, sym=False, wrap=False, lods=None, part=0, id=0, ray=None, out=None, shade=None, grp=0, weld=False, aorec=False); s.p.append(p); return p
    # ---- eyes ----
    def eye(s, z, y, r, paint, L=None, tilt=(0, 0), out=.55, bulge=.72, px=72, rows=7, cols=25, lid=True, lidh=.22, lidw=.42, part=4, id=0, c=None, n=None, lidrows=5, body=None):
        """a round eye on the body at (z, y), radius r, sitting with `out` of its depth outside the skin, with lids that wear the body's own picture"""
        L = L or getattr(s, 'loft', None) or Loft([[z + 2 * r, y + r, y - r, r], [z, y + r, y - r, r], [z - 2 * r, y + r, y - r, r]]); x0 = float(L.side(np.array(z), np.array(y))[0]); e = r * .6; dz = (float(L.side(np.array(z + e), np.array(y))[0]) - float(L.side(np.array(z - e), np.array(y))[0])) / (2 * e); dy = (float(L.side(np.array(z), np.array(y + e))[0]) - float(L.side(np.array(z), np.array(y - e))[0])) / (2 * e)
        N = nz(np.array([1, -dy * .8 + tilt[1], -dz * .8 + tilt[0]])) if n is None else nz(np.array(n, float)); F = nz(np.array([0, 0, 1.]) - N * N[2]); U = np.cross(N, F); U = U if U[1] > 0 else -U; C = np.array([x0, y, z]) - N * r * bulge * (1 - out) * 1. if c is None else np.array(c, float)
        s.eyes.append((z, y, r)); al = np.linspace(0, 1, rows) ** .9 * PI * .52; be = np.linspace(0, 2 * PI, cols); A, B = np.meshgrid(al, be, indexing='ij')
        P = C + r * (np.cos(A)[..., None] * N * bulge + np.sin(A)[..., None] * (np.cos(B)[..., None] * F + np.sin(B)[..., None] * U)); k = np.sin(np.minimum(A, PI / 2)) * .5 * .98
        def pt(e): dx, dy = (e.u - .5) * 2, (e.v - .5) * 2; e.dx, e.dy, e.r = dx, dy, np.hypot(dx, dy); return paint(e)
        sw = s.swatch(pt, (px, px), name='eye%d' % len(s.eyes)); uv = np.stack([.5 + k * np.cos(B), .5 + k * np.sin(B)], -1)
        # P(rows from the pole out, round): turned so its skin faces out
        s.mesh(_out(P, C - N * r), uv=_out(P, C - N * r, uv), use=sw, part=part, id=id, ray=np.linspace(0, 1, rows)[:, None] * np.ones(cols), mirror=True, wrap=True, lods=[(1, 1), (2, 2), (3, 4), (3, 4) if cols <= 17 else (3, 8)], name='eye', pole=1)
        if lid:
            m = lidrows; ro = np.linspace(0, 1, m); Q = np.empty((m, cols, 3))
            for i in range(m):
                t = ro[i]; rr = r * (.90 + lidw * t + .12 * t * t); q = C + rr * (np.cos(be)[:, None] * F + np.sin(be)[:, None] * U); xs = L.side(q[:, 2], q[:, 1])[0]; sk = q.copy(); sk[:, 0] = xs; h = lidh * r * np.sin(PI * min(1, .30 + .70 * t)) * (1.25 - .25 * np.sin(be)) - r * .05 * t; skn = sk + N * h[:, None]
                inn = C + r * (.99 * np.sin(np.arccos(.36)) * (np.cos(be)[:, None] * F + np.sin(be)[:, None] * U) + .40 * bulge * N * 1.02); w = ss(0, .34, t); Q[i] = inn * (1 - w) + skn * w
            s.lid_(Q, C - N * r * 3, body, cols)
        return C, N, F, U
    def lid_(s, Q, inside, body, cols):
        b = body or s.body_; uv = b.near(Q.reshape(-1, 3)).reshape(Q.shape[0], cols, 2); s.mesh(_out(Q, inside), uv=_out(Q, inside, uv), use=b, part=0, mirror=True, wrap=True, lods=[(1, 1), (2, 2), None, None], name='lid')
    # ---- thin fins ----
    def fin(s, F, rays, px, part, id=0, rows=5, paint=None, disp=None, mirror=False, spiny=0, name='fin', thin=.75, ridge=.0016, sub=2, lods=None, branch=.55, colh=None, ao=.6, edge=.05, seg=26, ripple=.0, weld=False):
        """F(s, t): s along the root 0..1, t root → tip. rays: how many bony rays; the first `spiny` are hard spines with the skin cut in between them. paint(e) gets e.s, e.t, e.ray (1 on a ray), e.k (which)"""
        cols = (rays - 1) * sub + 1; n0 = spiny
        def f(e):
            k = e.v * (rays - 1); i = np.floor(k + .5); d = np.abs(k - i) * 2; sp = ss(n0 + .3, n0 - .3, k) if n0 else 0 * k; cut = (edge + (.17 - edge) * sp) * d ** 1.4; e.s, e.t, e.k, e.d, e.sp = e.v, e.u, i, d, sp; t = e.u * (1 - cut); e.tt = t; P = F(e.v, t); e.rz = F.rz(e.v) if hasattr(F, 'rz') else P[..., 2]
            if ripple: P = P + V(ripple * np.cos(k * PI * 2 * .5) * t, 0 * k, 0 * k)
            return P
        def dp(e):
            wd = .30 - .12 * e.t; spl_ = ss(branch, 1., e.t) * (1 - e.sp) * .34; a = np.maximum(np.exp(-((e.d - spl_) / wd) ** 2), 0); e.ray = a * (1 - .25 * e.t); h = ridge * a * (1.15 - .75 * e.t) * (1 + .8 * e.sp); sg = (1 - e.sp) * ss(.12, .3, e.t) * a * (.5 + .5 * np.cos(e.t * seg * 2 * PI)) * ridge * .35; h = h - sg
            return h + (disp(e) if disp else 0)
        def pt(e):
            r = paint(e); c, ro, th = (r + (None, None))[:3] if isinstance(r, tuple) else (r, None, None); ro = .42 if ro is None else ro; th = thin if th is None else th
            return c, ro, th * ss(.0, .16, e.t) * (1 - .62 * e.ray)
        return s.patch(f, rows, cols, px, part, id, dp, pt, ray=lambda e: e.u, mirror=mirror, lods=lods or [(1, 1), (2 if rows > 3 else 1, 2), ((rows - 1) // (2 if rows > 5 else 1) or 1, 4), (rows - 1, 8 if cols > 16 else 4)], name=name, ao=ao, weld=weld)
    def tube(s, P, R, cols=7, rows=None, part=0, id=0, use=None, uv=None, ray=None, mirror=False, lods=None, name='tube', up=(0, 1, .01), tip=False, rect=None):
        """round things along lines: P (copies, points, 3), R radii (points or copies×points, or (.., 2) for flat ones)"""
        P = np.asarray(P, float); P = P[None] if P.ndim == 2 else P
        if rows and rows != P.shape[1]: P = np.stack([cub(q)(np.linspace(0, 1, rows)) for q in P])
        n, m = P.shape[:2]; R = np.asarray(R, float)
        if R.ndim == 1: R = np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(R)), R)[None] * np.ones((n, 1))
        if R.ndim == 2: R = np.stack([R, R], -1)
        T = nz(np.gradient(P, axis=1)); up = np.asarray(up, float); up = np.broadcast_to(up if up.ndim > 1 else up[None, None], P.shape) if up.ndim < 3 else up; X = nz(np.cross(up, T)); Y = np.cross(T, X); a = np.linspace(0, 2 * PI, cols)[None, None, :, None]
        Q = P[:, :, None] + X[:, :, None] * np.cos(a) * R[:, :, None, 0:1] + Y[:, :, None] * np.sin(a) * R[:, :, None, 1:2]; Q = Q[:, :, ::-1]   # skin out
        uv = uv if uv is not None else np.stack(np.meshgrid(np.linspace(0, 1, m), np.linspace(0, 1, cols), indexing='ij'), -1); return s.mesh(Q, uv=uv, use=use, part=part, id=id, ray=ray if ray is not None else np.linspace(0, 1, m)[:, None] * np.ones(cols), mirror=mirror, wrap=True, lods=lods, name=name)
    # ---- baking ----
    def bake(s, view=False):
        pk = [p for p in s.p if p.px]; G = 3; W = s.W; order = sorted(pk, key=lambda p: (-p.px[1], -p.px[0])); x = y = sh = 0; free = []
        for p in order:   # shelves, small ones into the gaps left at the shelves' ends
            w, h = p.px[0] + 2 * G, p.px[1] + 2 * G; done = False
            for i, (fx, fy, fw, fh) in enumerate(free):
                if w <= fw and h <= fh: p.at = (fx + G, fy + G); free[i:i + 1] = [r for r in ((fx + w, fy, fw - w, h), (fx, fy + h, fw, fh - h)) if r[2] > 8 and r[3] > 8]; done = True; break
            if done: continue
            if x + w > W: free.append((x, y, W - x, sh)); x = 0; y += sh; sh = 0
            p.at = (x + G, y + G); free.append((x, y + h, w, sh - h)) if sh and sh - h > 8 else None; sh = max(sh, h); x += w
        H = int(np.ceil((y + sh) / 8) * 8); s.H = H; s.col = np.zeros((H, W, 3)); s.col[:] = .3; s.hgt = np.zeros((H, W)); s.rgh = np.full((H, W), .5); s.spc = np.zeros((H, W)); s.verts()
        occ = s.tris(0, s.jaw_ao)
        for p in pk:
            w, h = p.px; m = G; u = (np.arange(-m, w + m) + .5) / w; v = (np.arange(-m, h + m) + .5) / h; e = Env(*np.meshgrid(np.clip(u, 0, 1), np.clip(v, 0, 1))); e.p = p   # rows of the picture run along v
            if p.f is None: e.P = None; c = p.paint(e); D = p.disp(e) if p.disp else 0 * e.u; res = D; e.h = D
            else:
                P = p.f(e); e.P = P; e.x, e.y, e.z = P[..., 0], P[..., 1], P[..., 2]; e.N = p.sg * _nor(P); D = p.disp(e) * np.ones_like(e.u) if p.disp else 0 * e.u; e.h = D; c = p.paint(e)
                gu, gv = (np.clip(u, 0, 1) * (p.rows - 1)), (np.clip(v, 0, 1) * (p.cols - 1)); Dg = p.Dg; res = D - _cubic(gv, p.cols) @ Dg.T @ _cubic(gu, p.rows).T
            c, ro, sp = (tuple(c) + (.45, 0.))[:3] if isinstance(c, tuple) else (c, .45, 0.); c = np.asarray(c, float) * np.ones(e.u.shape + (3,)); ro = ro * np.ones_like(e.u); sp = sp * np.ones_like(e.u)
            if p.f is not None and p.ao > 0:   # the shadows in folds and under fins, painted in
                st = 2; Q = (e.P + e.N * (D - res)[..., None])[::st, ::st]; QN = e.N[::st, ::st]
                if s.jaw_ao and s.hinge is not None and p.part in (2, 8, 10, 15):   # a jaw: its shade as it hangs open, or the teeth above leave stains on it
                    rv = (p.ray(e) * np.ones_like(e.u))[::st, ::st] if p.ray is not None else None; Q2 = s.turned(Q + QN * 1e-3, p.part, rv, s.jaw_ao); Q = s.turned(Q, p.part, rv, s.jaw_ao); QN = nz(Q2 - Q)
                a = _ao(occ, Q, QN, 40, .0022, .16); a = blur(a, .8); a = np.repeat(np.repeat(a, st, 0), st, 1)[:e.u.shape[0], :e.u.shape[1]]; a = blur(a, 1.0); a = np.clip(a * 1.12, 0, 1) ** (.95 * p.ao); a = np.maximum(a, .52) if p.part in (1, 2, 3) else a   # what's hidden in the body at rest comes out when a fin swings
                tint = np.stack([a ** .82, a ** 1.02, a ** 1.06], -1); c = c * tint; sp = sp if p.part in (1, 2, 3, 7) else np.where(sp > .5, sp, sp * a)
            X, Y = p.at; s.col[Y - m:Y + h + m, X - m:X + w + m] = c; s.hgt[Y - m:Y + h + m, X - m:X + w + m] = res; s.rgh[Y - m:Y + h + m, X - m:X + w + m] = ro; s.spc[Y - m:Y + h + m, X - m:X + w + m] = sp
        s.col = np.clip(s.col, 0, 1); s.hs = float(np.clip(np.percentile(np.abs(s.hgt[s.hgt != 0]), 99.7), 1e-5, 1)) if (s.hgt != 0).any() else 1e-4; s.pack_tex(); return s
    def verts(s):
        """the mesh's points, the closest copy: skin out where the grid can show it"""
        for p in s.p:
            if p.px and p.f is not None:
                w, h = p.px; k = 2 if max(w, h) > 500 else 1; tw, th = max(8, w // k), max(8, h // k); e = Env(*np.meshgrid((np.arange(tw) + .5) / tw, (np.arange(th) + .5) / th)); e.p = p; P = p.f(e); e.P = P; e.x, e.y, e.z = P[..., 0], P[..., 1], P[..., 2]; N = _nor(P); sg = 1.
                if p.out is not None: sg = 1. if ((P - np.asarray(p.out)) * N).sum(-1).mean() > 0 else -1.
                p.sg = sg; e.N = N * sg; D = p.disp(e) * np.ones_like(e.u) if p.disp else 0 * e.u; D = blur(D, .42 * tw / (p.rows - 1), .42 * th / (p.cols - 1)); U, Vv = np.linspace(0, 1, p.rows), np.linspace(0, 1, p.cols)
                e2 = Env(*np.meshgrid(U, Vv, indexing='ij')); e2.p = p; Pg = p.f(e2); du = .25 / (p.rows - 1); eu, ev = Env(np.clip(e2.u + du, 0, 1), e2.v), Env(np.clip(e2.u - du, 0, 1), e2.v); dv = .25 / (p.cols - 1); ew, ex = Env(e2.u, np.clip(e2.v + dv, 0, 1)), Env(e2.u, np.clip(e2.v - dv, 0, 1))
                for q in (eu, ev, ew, ex): q.p = p
                Ng = nz(np.cross(p.f(eu) - p.f(ev), p.f(ew) - p.f(ex))) * sg; x = np.clip(U * tw - .5, 0, tw - 1); y = np.clip(Vv * th - .5, 0, th - 1); X0, Y0 = np.minimum(x.astype(int), tw - 2), np.minimum(y.astype(int), th - 2); fx, fy = (x - X0)[:, None], (y - Y0)[None]
                Dg = (D[np.ix_(Y0, X0)].T * (1 - fy) + D[np.ix_(Y0 + 1, X0)].T * fy) * (1 - fx) + (D[np.ix_(Y0, X0 + 1)].T * (1 - fy) + D[np.ix_(Y0 + 1, X0 + 1)].T * fy) * fx; p.Dg = Dg; Q = Pg + Ng * Dg[..., None]
                if p.sym: Q[:, [0, -1], 0] = 0
                if p.mirror: Q[..., 0] = np.where(np.abs(Pg[..., 0]) < 1e-7, 0, Q[..., 0])   # what lies on the middle stays there, or a gap opens between the two sides
                if p.wrap: Q[:, -1] = Q[:, 0]
                p.e2 = e2; p.P = Q[None]; p.rayv = (p.ray(e2) * np.ones((p.rows, p.cols)))[None] if p.ray is not None else None; p.cw = sg > 0; p.idv = np.broadcast_to(np.asarray(p.id(e2)), (1, p.rows, p.cols)) if callable(p.id) else None
            elif p.P is not None:
                p.cw = True; p.rayv = None if p.ray is None else np.broadcast_to(np.asarray(p.ray, float), p.P.shape[:3]) if np.ndim(p.ray) else np.full(p.P.shape[:3], float(p.ray)); p.idv = np.broadcast_to(np.asarray(p.id), p.P.shape[:3]) if np.ndim(p.id) else None
    def near(s, Q): raise NotImplementedError
    def tris(s, lod=0, jaw=0., groups=None):
        """all triangles as points (n, 3, 3), jaws opened by `jaw`"""
        T = []
        for p in s.p:
            if p.P is None or getattr(p, 'ghost', 0): continue   # ghost: throws no shade on the others (things on one side only: the skin under them is shared with the other side)
            P = s.posed(p, jaw); q = _quads(P, True); T.append(q)
            if p.mirror: T.append(q[:, ::-1] * np.array([-1, 1, 1.]))
        return np.concatenate(T).astype(np.float32)
    def posed(s, p, jaw): return s.turned(p.P, p.part, p.rayv, jaw)
    def turned(s, P, part, rayv, jaw):
        if jaw and s.hinge is not None and part in (2, 8, 10, 15):
            k = jaw * (1. if part != 15 or rayv is None else rayv); c, d = np.cos(k), np.sin(k); y, z = P[..., 1] - s.hinge[0], P[..., 2] - s.hinge[1]; P = P.copy(); P[..., 1] = s.hinge[0] + c * y - d * z; P[..., 2] = s.hinge[1] + d * y + c * z
            if len(s.hinge) > 2 and s.hinge[2]: b = k * s.hinge[2] * (np.clip(P[..., 0] * 36, -1, 1) if part == 15 else np.sign(P[..., 0] + 1e-5)); cz, sz = np.cos(b), np.sin(b); x, r = P[..., 0].copy(), P[..., 2] - s.hinge[1]; P[..., 0] = cz * x + sz * r; P[..., 2] = s.hinge[1] + cz * r - sz * x
        return P
    # ---- what the game gets ----
    def pack_tex(s, q=78, qd=72):
        im = Image.fromarray((s.col * 255 + .5).astype(np.uint8)); b = io.BytesIO(); im.save(b, 'webp', quality=q, method=6); s.wcol = b.getvalue(); H, W = s.hgt.shape; d = np.zeros((H, W + W // 2)); d[:, :W] = .5 + .5 * np.clip(s.hgt / s.hs, -1, 1); hf = lambda a: a.reshape(H // 2, 2, W // 2, 2).mean((1, 3)); d[:H // 2, W:] = hf(s.rgh); d[H // 2:, W:] = hf(s.spc)
        im = Image.fromarray((d * 255 + .5).astype(np.uint8), 'L'); b = io.BytesIO(); im.save(b, 'webp', quality=qd, method=6); s.wdet = b.getvalue()
    def shades(s, p, occ):
        P = s.posed(p, s.jaw_ao)
        if p.px or p.shade is False: return np.ones(P.shape[:3])
        N = np.stack([_gn(q, p) for q in P]); a = _ao(occ, P, N, 32, .0016, .10); return np.clip((np.clip(a * 1.15, 0, 1) ** p.ao - .0) * (1 if p.shade is None else np.asarray(p.shade)), 0, 1)
    def geo(s):
        """the points as whole numbers, each written as the difference with what its neighbours promise, low bytes apart from high bytes"""
        occ = s.tris(0, s.jaw_ao); L = []; J = []; q = 5e-5
        def put(a):
            a = a.astype(np.int64); d = a.copy(); d[..., 1:, :] -= a[..., :-1, :]; e = d.copy(); e[..., :, 1:] -= d[..., :, :-1]; z = np.where(e >= 0, e * 2, -e * 2 - 1).ravel().astype(np.uint32) & 0xffff; L.append((z & 255).astype(np.uint8).tobytes()); L.append((z >> 8).astype(np.uint8).tobytes())
        for p in s.p:
            if p.P is None: continue
            j = {'n': p.n, 'r': p.rows, 'c': p.cols, 't': p.part, 'i': p.id if p.idv is None else 'v'}; P = p.P; sh = s.shades(p, occ); ry = p.rayv; b = p.use or p; uv = p.uv
            if p.mirror: j['m'] = 1
            if p.sym: j['s'] = 1
            if p.wrap: j['w'] = 1
            if getattr(p, 'pole', 0): j['o'] = 1
            if p.weld: j['d'] = 1
            fl = not p.cw
            if fl: P = P[:, :, ::-1]; sh = sh[:, :, ::-1]; ry = None if ry is None else ry[:, :, ::-1]
            X, Y = b.at; w, h = b.px; R = [X / s.W, Y / s.H, w / s.W, h / s.H]
            if uv is None: j['u'] = [round(x, 5) for x in (R[0], R[1] + (R[3] if fl else 0), R[2], -R[3] if fl else R[3])]
            j['l'] = p.lods or [(1, 1), (2, 2), (4, 4), (8, 8)]; Q = np.round(P / q)
            for k in range(3): put(Q[..., k])
            if uv is not None:
                uv = np.asarray(uv, float); uv = np.broadcast_to(uv, P.shape[:3] + (2,)) if uv.ndim == 4 else uv[None]; j['e'] = uv.shape[0]; put(np.round((R[0] + uv[..., 0] * R[2]) * 32767)); put(np.round((R[1] + uv[..., 1] * R[3]) * 32767))
            if ry is None: j['y'] = 0
            elif np.ptp(ry) < 1e-6: j['y'] = round(float(ry.flat[0]), 4)
            elif np.abs(ry - np.linspace(0, 1, p.rows)[None, :, None]).max() < 1e-6: j['y'] = 'r'
            else: j['y'] = 'v'; put(np.round(np.clip(ry, 0, 1) * 255))
            if p.idv is not None: put(p.idv[:, :, ::-1] if fl else p.idv)   # which arm or leg, point by point
            if sh.min() < .995: j['h'] = 1; put(np.round(sh * 255))
            p.sh = sh if p.cw else sh[:, :, ::-1]; J.append(j)
        return J, b''.join(L)
    def save(s, path):
        J, raw = s.geo(); z = zlib.compress(raw, 9); hd = {'v': 1, 'id': s.id, 'q': 5e-5, 'w': s.W, 'h': s.H, 'k': round(s.hs, 7), 'g': [len(z), len(raw)], 'a': len(s.wcol), 'b': len(s.wdet), 'p': J, **s.notes}; sw = {p.name[1:]: [round(p.at[0] / s.W, 5), round(p.at[1] / s.H, 5), round(p.px[0] / s.W, 5), round(p.px[1] / s.H, 5)] for p in s.p if p.px and p.name[:1] == '@'}; hd.update({'sw': sw} if sw else {})   # pictures the game cuts out itself (@name)
        t = json.dumps(hd, separators=(',', ':')).encode(); t += b' ' * (-(len(t) + 4) % 4)
        open(path, 'wb').write(struct.pack('<I', len(t)) + t + z + s.wcol + s.wdet); n = [sum(p.n * (len(range(0, p.rows, l[k][0])) - 1) * (len(range(0, p.cols, l[k][1])) - 1) * 2 * (2 if p.mirror else 1) for p in s.p if p.P is not None for l in [p.lods or [(1, 1), (2, 2), (4, 4), (8, 8)]] if l[k]) for k in range(4)]
        print('%s: %.0f KB (shape %.0f, colour %.0f, height %.0f, head %.0f), picture %dx%d, triangles %s, height ±%.4f' % (s.id, os.path.getsize(path) / 1024, len(z) / 1024, len(s.wcol) / 1024, len(s.wdet) / 1024, len(t) / 1024, s.W, s.H, n, s.hs)); return n
    # ---- looking at it ----
    def vmesh(s, jaw=0.):
        """points, normals, uv, shade, part and triangles of the closest copy, both sides, as the previewer wants them"""
        occ = s.tris(0, s.jaw_ao); VV = []; II = []; n = 0
        for p in s.p:
            if p.P is None: continue
            P = s.posed(p, jaw); sh = getattr(p, 'sh', None); sh = s.shades(p, occ) if sh is None else sh; p.sh = sh; b = p.use or p; X, Y = b.at; w, h = b.px; uv = p.uv
            if uv is None: uv = np.stack(np.meshgrid(np.linspace(0, 1, p.rows), np.linspace(0, 1, p.cols), indexing='ij'), -1)
            uv = np.asarray(uv, float); uv = np.broadcast_to(uv, P.shape[:3] + (2,)); uv = np.stack([(X + uv[..., 0] * w) / s.W, (Y + uv[..., 1] * h) / s.H], -1); r, c = p.rows, p.cols; i, j = np.meshgrid(np.arange(r - 1), np.arange(c - 1), indexing='ij'); a = (i * c + j).ravel(); q = np.stack([a, a + c, a + c + 1, a, a + c + 1, a + 1], -1).reshape(-1, 3)
            if not p.cw: q = q[:, ::-1]
            for k in range(p.n):
                N = _gn(P[k], p) * (1 if p.cw else -1)
                for m in ((1, -1) if p.mirror else (1,)):
                    S = np.array([m, 1, 1.]); VV.append(np.concatenate([P[k] * S, N * S, uv[k], sh[k][..., None], np.full((r, c, 1), float(getattr(p, 'look', p.part)))], -1).reshape(-1, 10)); II.append((q if m > 0 else q[:, ::-1]) + n); n += r * c
        return np.concatenate(VV).astype(np.float32), np.concatenate(II).astype(np.int32)
    def view(s, path, shots, W=520, H=360, cols=4, ss_=2, jaw=0., light=None, plain=False, sharp=False):
        """shots: [azimuth (0 in front, 90 its left side), elevation, distance, look at (x, y, z), field of view, (jaw)]"""
        col = np.asarray(Image.open(io.BytesIO(s.wcol)).convert('RGB'), float) / 255; det = np.asarray(Image.open(io.BytesIO(s.wdet)).convert('L'), float) / 255; h = (det[:, :s.W] - .5) * 2 * s.hs; up = lambda a: np.repeat(np.repeat(a, 2, 0), 2, 1); ro = up(det[:s.H // 2, s.W:]); sp = up(det[s.H // 2:, s.W:]); lin = np.where(col <= .04045, col / 12.92, ((col + .055) / 1.055) ** 2.4)
        p = np.pad(h, 1, 'edge'); k = lambda a, b: (p[1 + a:p.shape[0] - 1 + a, 1 + b:p.shape[1] - 1 + b]); gx = ((k(0, 1) - k(0, -1)) * 2 + k(1, 1) - k(1, -1) + k(-1, 1) - k(-1, -1)) / 8 * s.W; gy = ((k(1, 0) - k(-1, 0)) * 2 + k(1, 1) - k(-1, 1) + k(1, -1) - k(-1, -1)) / 8 * s.H
        tex = np.concatenate([lin, gx[..., None], gy[..., None], ro[..., None], sp[..., None]], -1).astype(np.float32).copy(); n = len(shots); rows = (n + cols - 1) // cols; sheet = np.zeros((rows * H, cols * W, 3), np.uint8); cache = {}
        Lt = np.array(light or [2.6, 2.5, 2.25, .50, .72, .78, .16, .26, .28, .42, .85, .36, .055, .30, .36, .05, .92, 1], np.float32)
        for i, sh in enumerate(shots):
            az, el, d, at, fov = sh[:5]; jw = sh[5] if len(sh) > 5 else jaw
            if jw not in cache: cache[jw] = s.vmesh(jw)
            VV, II = cache[jw]; az, el = np.radians(az), np.radians(el); at = np.array(at, float); dr = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); E = at + dr * d; Z = -dr; X = nz(np.cross(Z, [0, 1, 0])); Y = np.cross(X, Z); cam = np.concatenate([E, X, Y, Z, [np.tan(np.radians(fov) / 2)]]).astype(np.float32)
            def ren(I, mode): o = np.empty((H, W, 3), np.float32); I = np.ascontiguousarray(I); LIB.render(ci(len(VV)), _fp(VV), ci(len(I)), _ip(I), ci(s.W), ci(s.H), _fp(tex), _fp(cam), _fp(Lt), ci(W), ci(H), ci(ss_), _fp(o), ci(mode)); return o
            pt = VV[II[:, 0], 9]
            if (pt == 20).any():   # a bell of glass: what's behind it first, then the glass over it
                q = VV[:, :3][II]; away = (np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]) * (q[:, 0] - E)).sum(-1) > 0; A = ren(II[(pt != 20) & ~(((pt == 21) | (pt == 22)) & away)], 0); g_ = II[(pt == 20) & ~away]; m = ren(g_, 2); out = A * (1 - m) + ren(g_, 0) * m
            else: out = ren(II, 1 if plain else 0)
            r, c = divmod(i, cols); sheet[r * H:r * H + H, c * W:c * W + W] = (np.clip(out, 0, 1) * 255 + .5).astype(np.uint8)
        Image.fromarray(sheet).save(path, quality=90); print('seen:', path)

def _out(P, inside, uv=None):
    """turn a grid (…, rows, cols) so that rows × cols faces away from `inside`; with uv: that array turned the same way"""
    N = np.cross(P[..., 1:, :-1, :] - P[..., :-1, :-1, :], P[..., :-1, 1:, :] - P[..., :-1, :-1, :]); f = ((P[..., :-1, :-1, :] - np.asarray(inside)) * N).sum() > 0; A = P if uv is None else uv; return A if f else A[..., ::-1, :]
def _nor(P):
    """normals of a picture-shaped grid of points (v down, u across): du × dv"""
    a = np.gradient(P, axis=1); b = np.gradient(P, axis=0); return nz(np.cross(a, b))
def _gn(P, p):
    """a grid's normals as the game works them out: rows × cols, with the neighbours over a closed seam or in the mirror"""
    r, c = P.shape[:2]; A = np.concatenate([P[:1] * 2 - P[1:2], P, P[-1:] * 2 - P[-2:-1]]); du = A[2:] - A[:-2]
    if p.wrap: B = np.concatenate([P[:, -2:-1], P, P[:, 1:2]], 1)
    elif p.sym: B = np.concatenate([P[:, 1:2] * [-1, 1, 1], P, P[:, -2:-1] * [-1, 1, 1]], 1)
    else: B = np.concatenate([P[:, :1] * 2 - P[:, 1:2], P, P[:, -1:] * 2 - P[:, -2:-1]], 1)
    dv = B[:, 2:] - B[:, :-2]; N = np.cross(du, dv); l = np.linalg.norm(N, axis=-1)
    if getattr(p, 'pole', 0): m = N[1:2].sum(1, keepdims=True); N[0] = m[0]
    bad = l < 1e-14
    if bad.any() and not getattr(p, 'pole', 0): N[bad] = np.roll(N, -1, 0)[bad] + np.roll(N, 1, 0)[bad]
    return nz(N)
def _quads(P, both=False):
    a, b, c, d = P[:, :-1, :-1], P[:, 1:, :-1], P[:, 1:, 1:], P[:, :-1, 1:]; return np.concatenate([np.stack([a, b, c], -2).reshape(-1, 3, 3), np.stack([a, c, d], -2).reshape(-1, 3, 3)])
def _cubic(x, n):
    """weights that read a row of n values smoothly at places x"""
    M = np.zeros((len(x), n)); i = np.clip(np.floor(x).astype(int), 0, n - 2); t = x - i; w = [(-t + 2 * t ** 2 - t ** 3) / 2, (2 - 5 * t ** 2 + 3 * t ** 3) / 2, (t + 4 * t ** 2 - 3 * t ** 3) / 2, (-t ** 2 + t ** 3) / 2]; r = np.arange(len(x))
    for k in range(4): np.add.at(M, (r, np.clip(i + k - 1, 0, n - 1)), w[k])
    return M
def _ao(T, P, N, rays, eps, maxd):
    p = np.ascontiguousarray(P.reshape(-1, 3), np.float32); n = np.ascontiguousarray(N.reshape(-1, 3), np.float32); o = np.empty(len(p), np.float32); T = np.ascontiguousarray(T.reshape(-1, 9), np.float32); LIB.ao(ci(len(T)), _fp(T), cl(len(p)), _fp(p), _fp(n), ci(rays), cf(eps), cf(maxd), _fp(o)); return o.astype(float).reshape(P.shape[:-1])
Patch.near = lambda p, Q: _near(p, Q)
def _near(p, Q):
    """where on a patch's picture the points Q lie (0..1): the nearest spot"""
    if getattr(p, 'nc', None) is None: e = Env(*np.meshgrid(np.linspace(0, 1, 241), np.linspace(0, 1, 121), indexing='ij')); e.p = p; p.nc = (p.f(e).reshape(-1, 3), np.stack([e.u, e.v], -1).reshape(-1, 2))
    P, U = p.nc; o = np.empty((len(Q), 2))
    for i, q in enumerate(Q):
        d = ((P - q) ** 2).sum(-1); j = np.argsort(d)[:6]; w = 1 / (d[j] + 1e-9); c = U[j[0]]; k = np.abs(U[j] - c).max(-1) < .03; o[i] = (U[j][k] * w[k, None]).sum(0) / w[k].sum()
    return o

# ---- a body with a mouth ----
def body(s, L, rows, cols, px, mouth, disp=None, paint=None, nin=3, nlip=3, a1=.16, part=0, lods=None, ao=1., mirror=True, name='body', half=None, gam=1.0, **kw):
    """The skin of a fish as one grid: it starts in the throat, rolls round the lips and goes back over the head to the tail root; e.v 0 is the back, .5 the mouth's corner and the side line, 1 the belly.
    The loft's first ring is the mouth seen from the front (a flat slit), its widest line (v = .5) is the mouth's line back to the corner.
    mouth: zc (the corner), gap (how far open in front, half), lip (thickness), front (part of the lip that faces forward, 0..1), bulge (how full the lips are), deep (how far back the throat ends), fold (how deep the crease round the lips), tail (how far the middle of the tail root reaches over the fin), cap (rows of the throat's end: 1 a shallow cap, more a gullet that narrows)
    On e: q, w (the loft's own coordinates), dl (distance from the lips), inn (1 inside the mouth), lip (0..1 round the lip), a (0 lips .. 1 tail root)"""
    m = dict(zc=.44, tail=.016, gap=.004, lip=.006, front=.35, bulge=.55, deep=.10, fold=.35, up=1., lo=1., inner=(.62, .30), cap=1); m.update(mouth); qc = float(L.qz(m['zc'])); n0, n1 = nin, nin + nlip; R1 = rows - 1; r_ = m['lip']; s.loft = L
    def path(a, b):
        """the grid's own line b, a from the lips to the tail → the loft's q, v"""
        up = b <= .5; t = np.where(up, b, 1 - b) * 2; fr = m['front']; k = np.clip((t - fr) / (1 - fr + 1e-9), 0, 1); ql = qc * k ** 1.25; vl = np.minimum(t / max(fr, 1e-6), 1) * .5; vl = np.where(up, vl, 1 - vl); ws = ss(fr * .6, min(1, fr * 1.6 + .1), t)
        A = np.clip(a, 0, 1) ** (gam + .5 * ws); S = 1 - (1 - np.minimum(1, np.clip(a, 0, 1) / a1)) ** 2; return ql + (1 - ql) * A, vl + (b - vl) * S, k
    def frame(q, v):
        P = L.pos(q, v); h = 1.5e-3; A = L.pos(np.minimum(q + h, 1), v) - L.pos(np.maximum(q - h, 0), v); B = L.pos(q, np.minimum(v + h, 1)) - L.pos(q, np.maximum(v - h, 0)); return P, nz(np.cross(B, A))
    # along the lips: where they are, which way is out (N) and away from the mouth (T), and how far along each line the lip reaches
    nb = 257; b = np.linspace(0, 1, nb); aa = np.concatenate([[0], np.geomspace(.0008, 1, 90)]); q, v, k = path(aa[:, None], b[None]); PP = L.pos(q, v); D = np.concatenate([np.zeros((1, nb)), np.cumsum(np.linalg.norm(np.diff(PP, axis=0), axis=-1), 0)])
    G_ = np.sqrt(np.clip(1 - k[0] ** 2.2, 0, 1)); rl = r_ * (.30 + .70 * G_) * np.where(b <= .5, m['up'], m['lo']); a0 = np.array([np.interp(rl[i], D[:, i], aa) for i in range(nb)]); M = PP[0]; q0, v0, _ = path(a0, b); E, N0 = frame(q0, v0); N0[..., 0] *= np.where((b < 1e-6) | (b > 1 - 1e-6), 0, 1); N0 = nz(N0); T0 = nz(E - M); T0 = nz(T0 - N0 * (T0 * N0).sum(-1, keepdims=True)); sgn = np.where(b <= .5, 1., -1.); op = np.stack([0 * b, sgn * m['gap'] * G_, 0 * b], -1); lp = lambda F, x: np.stack([np.interp(x, b, F[:, i]) for i in range(F.shape[1])], -1)
    C0 = E - N0 * (rl * (1 - m['bulge']))[:, None] + op; yc = float(M[nb // 2, 1]); xc = float(M[nb // 2, 0]); zt = m['zc'] - m['deep']
    def f(e):
        r = e.u * R1; B = e.v; rb = np.interp(B, b, rl); ea0 = np.interp(B, b, a0); a = np.clip((r - n1) / (R1 - n1), 0, 1); at = ea0 + (1 - ea0) * a; q, v, k = path(at, B); P, N = frame(q, v)
        # distance from the lips along the line
        ia = np.interp(at, aa, np.arange(len(aa))); i0 = np.minimum(ia.astype(int), len(aa) - 2); fa = ia - i0; jb = B * (nb - 1); j0 = np.minimum(jb.astype(int), nb - 2); fb = jb - j0; dl = (D[i0, j0] * (1 - fa) + D[i0 + 1, j0] * fa) * (1 - fb) + (D[i0, j0 + 1] * (1 - fa) + D[i0 + 1, j0 + 1] * fa) * fb
        g_ = np.interp(B, b, G_); sg = np.where(B <= .5, 1., -1.); x = dl / rb; P = P + N * (rb * (m['bulge'] * (1 - ss(1., 2.6, x)) - m['fold'] * g(x, 3.1, .85)))[..., None]; P[..., 1] += sg * m['gap'] * g_ * np.exp(-np.maximum(0, x - 1) / 5.)
        # the lip's roll and the way in
        t = np.clip((n1 - r) / nlip, 0, 1); ps = t * PI * .90; N_, T_, C_ = lp(N0, B), lp(T0, B), lp(C0, B); Lp = C_ + (N_ * np.cos(ps)[..., None] - T_ * np.sin(ps)[..., None]) * rb[..., None]; te = np.clip((n0 - r) / nin, 0, 1); pe = PI * .90; Le = C_ + (N_ * np.cos(pe) - T_ * np.sin(pe)) * rb[..., None]
        w = xc * m['inner'][0] + .001; K = V(w * np.sin(PI * B), yc + w * m['inner'][1] * np.cos(PI * B), zt); cp = m['cap']; O = V(0 * B, yc + 0 * B, zt - (.4 if cp == 1 else 1.1) * m['deep']); tt = te * nin / max(nin - cp, 1); sc = np.clip((tt - 1) * max(nin - cp, 1) / cp, 0, 1); In = Le + (K - Le) * np.minimum(tt, 1)[..., None] ** .85 + (O - K) * (np.stack([sc, sc, sc ** 1.6], -1) if cp > 1 else sc[..., None])
        e.inn = ss(n0 + .55 * nlip, n0 + .15 * nlip, r); e.lip = np.where(r < n1, t, 0) * (1 - (r < n0)) + (r < n0); e.lipk = np.where(r < n1, 1., np.exp(-(x - 1) / 1.1)) * (1 - e.inn); e.a, e.q, e.w, e.dl, e.k, e.up = a, q, v, np.where(r < n1, 0, dl), k, B <= .5; e.deep = te; e.rb = rb; e.out = (r >= n1) * 1.
        P[..., 2] -= m['tail'] * (1 - ((B - .5) * 2) ** 2) * ss(.86, 1, a); P = np.where((r >= n1)[..., None], P, np.where((r >= n0)[..., None], Lp, In)); P[..., 0] = np.where((B <= 0) | (B >= 1), 0, P[..., 0]); return P
    dp = (lambda e: disp(e) * ss(0, 1, np.minimum(1, (e.u * R1 - n0) / nlip))) if disp else None; p = s.patch(f, rows, cols, px, part, 0, dp, paint, mirror=mirror, sym=mirror, lods=lods, name=name, ao=ao, **kw); c = L.pos(np.array(.4), np.array(.25)); p.out = (0, float((L.R[len(L.R) // 2, 1] + L.R[len(L.R) // 2, 2]) / 2), float(L.R[len(L.R) // 2, 0])); s.body_ = p; return p
Sea.body = body

def paint_eye(iris, ring='#0a0a0c', pupil=.50, gold=None, seed=1, pup=(1., 1.), white=None, fib=.5, rough=.05):
    """an iris with fibres, a dark edge and a pupil. pup: its width and height; iris: one colour or two (inner, outer)"""
    a, b_ = (hx(iris[0]), hx(iris[1])) if isinstance(iris, (list, tuple)) else (hx(iris), hx(iris) * .62)
    def f(e):
        r = e.r; an = np.arctan2(e.dy, e.dx); Q = V(np.cos(an) * 3.2, np.sin(an) * 3.2, r * 1.2); n = fbm(Q, 2.6, 3, seed=seed); n2 = fbm(V(np.cos(an) * 9, np.sin(an) * 9, r * 2), 1.6, 2, seed=seed + 3); rp = np.hypot(e.dx / pup[0], e.dy / pup[1]); k = np.clip((rp - pupil) / (1 - pupil), 0, 1); c = mix(a, b_, k ** 1.1); c = c * (1 + fib * .55 * n + fib * .35 * n2)[..., None]
        if gold: c = mix(c, hx(gold), g(rp, pupil + .05, .045) * .9)
        c = mix(c, hx('#040406'), 1 - ss(pupil - .02, pupil + .03, rp)); c = mix(c, hx(ring), ss(.86, .97, r)); c = c * (1 - .35 * ss(-.2, .9, e.dy) * (rp > pupil))[..., None]
        if white: c = mix(c, hx(white), ss(.80, .86, r) * (1 - ss(.96, 1., r)))
        return np.clip(c, 0, 1), rough, 0.
    return f
def fan(B, A, U, ang, ln, bend=0., cup=(0, 0, 0), sweep=0.):
    """a fan of rays: B(s) the root (function or two points), rays at angle ang(s) (degrees, from A towards U), as long as ln(s); bend: tips curl round by that many degrees; cup: a push growing with t²"""
    if not callable(B): b0, b1 = np.array(B[0], float), np.array(B[1], float); Bf = lambda s: b0 + (b1 - b0) * np.asarray(s)[..., None]
    else: Bf = B
    A = np.array(A, float); U = np.array(U, float); an = spl(ang) if not callable(ang) else ang; l = spl(ln) if not callable(ln) else ln; cp = np.array(cup, float)
    def F(s_, t):
        th = np.radians(an(s_)); bd = np.radians(bend) * t * .5; th2 = th + bd; return Bf(s_) + (l(s_) * t)[..., None] * (np.cos(th2)[..., None] * A + np.sin(th2)[..., None] * U) + (t * t)[..., None] * cp
    return F
def ridgefin(base, prof, lean=.5, z0=None, z1=None, dir=1, sink=.012, curl=0., lx=0.):
    """a fin on the back (dir 1) or the belly (-1): base(z) = the skin's height there, prof: [[z, height], ...] of its tips as seen from their root, lean: how far the tips sit back per height"""
    z0 = prof[0][0] if z0 is None else z0; z1 = prof[-1][0] if z1 is None else z1; h = spl(prof)
    def F(s_, t): z = z0 + (z1 - z0) * s_; H = np.maximum(h(z), .002); b = base(z) - dir * sink; return V(lx * t * t + 0 * z, b + dir * (H + sink) * t, z - (lean * H + curl * H * t) * t)
    F.rz = lambda s_: z0 + (z1 - z0) * np.asarray(s_); return F
