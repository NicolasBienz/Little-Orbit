"""What the floors are painted with (make_floors.py): seamless pictures in numpy, worked out at twice the size and shrunk.
Lengths are metres. A floor = colour c (N,N,3: 0..1 as on screen), height h (metres), roughness r (0..1), maybe glow g (N,N,3)."""
import numpy as np
N = 2048
f32 = np.float32


class W: S = 4.; X = Y = None; seed = 0      # the floor being made: its size and the place of every pixel


def begin(S, seed):
    a = ((np.arange(N) + .5) / N * S).astype(f32)
    W.S = float(S); W.Y, W.X = np.meshgrid(a, a, indexing='ij'); W.seed = seed


def rng(s=0): return np.random.default_rng(W.seed * 1000 + s)
def cl(x, a=0., b=1.): return np.clip(x, a, b)
def st(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mix(a, b, t):
    if getattr(t, 'ndim', 0) == 2 and (np.ndim(a) in (1, 3) or np.ndim(b) in (1, 3)): t = t[..., None]
    return a + (b - a) * t
def col(h): h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], f32)
def flat(c): return np.broadcast_to(col(c) if isinstance(c, str) else c, (N, N, 3)).astype(f32).copy()
def mul(c, k): return c * (k[..., None] if getattr(k, 'ndim', 0) == 2 else k)


_T = {}
def nz(x, y, s=0):
    """smooth noise 0..1 at any place; repeats every 256"""
    if s not in _T: _T[s] = np.random.default_rng(9000 + s).random((256, 256)).astype(f32)
    g = _T[s]; i = np.floor(x); j = np.floor(y); u = (x - i).astype(f32); v = (y - j).astype(f32); i = i.astype(np.int32) & 255; j = j.astype(np.int32) & 255
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); i1 = (i + 1) & 255; j1 = (j + 1) & 255
    a = g[j, i]; b = g[j1, i]
    a = a + (g[j, i1] - a) * u; b = b + (g[j1, i1] - b) * u
    return a + (b - a) * v


def fb(x, y, s=0, o=4, g=.5):
    t = w = 0.; a = 1.
    for k in range(o): t = t + a * nz(x * 2 ** k + 17.3 * k, y * 2 ** k + 9.1 * k, s + k); w += a; a *= g
    return t / w


def per(f, s=0, o=4, g=.5, fy=None):
    """noise that closes on itself at the picture's edge: f waves to a picture"""
    fy = fy or f; t = w = 0.; a = 1.
    for k in range(o):
        n, m = f * 2 ** k, fy * 2 ** k
        G = rng(70 + s * 13 + k).random((m, n)).astype(f32)
        x, y = W.X / W.S * n, W.Y / W.S * m; i = np.floor(x).astype(np.int32); j = np.floor(y).astype(np.int32); u, v = x - i, y - j
        u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        p = G[j % m, i % n]; q = G[(j + 1) % m, i % n]
        p = p + (G[j % m, (i + 1) % n] - p) * u; q = q + (G[(j + 1) % m, (i + 1) % n] - q) * u
        t = t + a * (p + (q - p) * v); w += a; a *= g
    return (t / w).astype(f32)


_F = {}
def blur(a, r):
    """r in metres"""
    s = r / W.S; k = round(s, 7)
    if k not in _F:
        fy, fx = np.fft.fftfreq(N)[:, None] * N, np.fft.rfftfreq(N)[None, :] * N
        _F[k] = np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy)).astype(f32)
        if len(_F) > 4: _F.pop(next(iter(_F)))
    return np.fft.irfft2(np.fft.rfft2(a) * _F[k], s=(N, N)).astype(f32)


# ---------- pieces: boards, tiles, stones... each a shape somewhere on the picture ----------
class Pieces:
    """d: metres inside the nearest edge (below 0 = in the joint), u v: place on the piece, from its middle, along its own direction, n: which piece.
    a(k): a random number 0..1 per piece, spread over its pixels; of(list): a value per piece"""
    def __init__(s, pad=.012):
        s.d = np.full((N, N), -9., f32); s.u = np.zeros((N, N), f32); s.v = np.zeros((N, N), f32); s.n = np.zeros((N, N), np.int32); s.pad = pad; s.m = 0; s.kind = []

    def _win(s, x0, x1, y0, y1):
        k = N / W.S; i0, i1, j0, j1 = [int(np.floor(q * k)) for q in (x0 - s.pad, x1 + s.pad, y0 - s.pad, y1 + s.pad)]
        I = np.arange(i0, i1 + 2); J = np.arange(j0, j1 + 2)
        x, y = np.meshgrid((I + .5) / k, (J + .5) / k); return I % N, J % N, x.astype(f32), y.astype(f32)

    def _put(s, I, J, d, u, v, kind):
        I_ = np.ix_(J, I); o = s.d[I_]; m = d > np.maximum(o, -s.pad)
        for A, B in ((s.d, d), (s.u, u), (s.v, v)): q = A[I_]; q[m] = B[m]; A[I_] = q
        q = s.n[I_]; q[m] = s.m; s.n[I_] = q; s.m += 1; s.kind.append(kind)

    def poly(s, P, ang=0., kind=0, rk=0, c=None, wob=None):
        """a convex shape; rk: how sharp its corners are (0 = sharp, else 1/metres)"""
        P = np.asarray(P, float); q = np.roll(P, -1, 0); A = .5 * np.sum(P[:, 0] * q[:, 1] - q[:, 0] * P[:, 1])
        if A < 0: P = P[::-1]; q = np.roll(P, -1, 0)
        I, J, x, y = s._win(P[:, 0].min(), P[:, 0].max(), P[:, 1].min(), P[:, 1].max())
        E = []
        for (ax, ay), (bx, by) in zip(P, q):
            l = np.hypot(bx - ax, by - ay)
            if l > 1e-9: E.append((-(by - ay) * (x - ax) + (bx - ax) * (y - ay)) / l)
        d = np.minimum.reduce(E) if not rk else -np.log(np.maximum(sum(np.exp(-np.clip(e * rk, -60, 60)) for e in E), 1e-30)) / rk
        if wob is not None: d = d + wob[np.ix_(J, I)]
        cx, cy = c if c is not None else P.mean(0)
        co, si = np.cos(ang), np.sin(ang); dx, dy = x - cx, y - cy
        s._put(I, J, d.astype(f32), dx * co + dy * si, -dx * si + dy * co, kind); return s

    def rect(s, x, y, w, h, ang=0., **k):
        """middle x y, w along ang"""
        co, si = np.cos(ang), np.sin(ang)
        return s.poly([(x + a * w / 2 * co - b * h / 2 * si, y + a * w / 2 * si + b * h / 2 * co) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], ang, **k)

    def disc(s, x, y, r, kind=0, ang=0.):
        I, J, X, Y = s._win(x - r, x + r, y - r, y + r); dx, dy = X - x, Y - y; co, si = np.cos(ang), np.sin(ang)
        s._put(I, J, (r - np.hypot(dx, dy)).astype(f32), dx * co + dy * si, -dx * si + dy * co, kind); return s

    def shape(s, x, y, r, f, kind=0, ang=0.):
        """f(u, v) -> metres inside"""
        I, J, X, Y = s._win(x - r, x + r, y - r, y + r); dx, dy = X - x, Y - y; co, si = np.cos(ang), np.sin(ang); u, v = dx * co + dy * si, -dx * si + dy * co
        s._put(I, J, f(u, v).astype(f32), u, v, kind); return s

    def of(s, L): return np.asarray(L)[s.n]
    def a(s, k=0): return s.of(rng(500 + k).random(max(1, s.m)).astype(f32))
    def K(s): return s.of(np.asarray(s.kind))


def grid(nx, ny=None, off=0., gap=0., rk=0, kind=None, pad=.012):
    """nx by ny tiles to a picture; off: how far each row is shifted (of a tile)"""
    ny = ny or nx; P = Pieces(pad); w, h = W.S / nx, W.S / ny
    for j in range(ny):
        for i in range(nx): P.rect((i + .5 + (j * off) % 1) * w, (j + .5) * h, w - gap, h - gap, rk=rk, kind=kind(i, j) if kind else 0)
    return P


def planks(rows, lens, gap=.0015, seed=1, widths=None, rk=0):
    """boards along x: rows of them across the picture, about lens long"""
    P = Pieces(); g = rng(seed); ws = np.array(widths if widths is not None else [1.] * rows, float); ws = ws / ws.sum() * W.S; y = 0; last = 0
    for w in ws:
        n = max(1, round(W.S / lens)); c = np.sort((np.arange(n) + g.uniform(-.28, .28, n)) / n); o = g.random()
        while min(abs(((c + o) % 1)[:, None] - np.atleast_1d(last)).ravel()) < .06 and n < 6: o = g.random()
        c = np.sort((c + o) % 1); last = c; x = c * W.S; e = np.append(x[1:], x[0] + W.S)
        for a, b in zip(x, e): P.rect((a + b) / 2, y + w / 2, b - a - gap, w - gap, ang=np.pi * g.integers(2), rk=rk)
        y += w
    return P


def herring(n, k, gap=.0012, rk=0):
    """herringbone: n blocks' widths to a picture (a multiple of 2k), blocks k times as long as wide"""
    P = Pieces(); w = W.S / n; L = k * w
    for j in range(n):
        for i in range(n):
            t = (i - j) % (2 * k)
            if t == 0: P.rect((i + k / 2) * w, (j + .5) * w, L - gap, w - gap, 0., kind=0, rk=rk)
            if t == k: P.rect((i + .5) * w, (j + k / 2) * w - (k - 1) * w + 0 * w, L - gap, w - gap, np.pi / 2, kind=1, rk=rk)
    return P


def chevron(cols, rows, slope=1., gap=.0012):
    """cols (even) columns of slanted boards"""
    P = Pieces(); w, h = W.S / cols, W.S / rows
    for i in range(cols):
        s = slope * w * (1 if i % 2 else -1); x0, x1 = i * w + gap / 2, (i + 1) * w - gap / 2; y0 = 0 if i % 2 else slope * w
        g2 = gap / 2 * np.hypot(1, slope); a = np.arctan2(s, w)
        for j in range(rows):
            y = j * h + y0; P.poly([(x0, y + g2), (x1, y + s + g2), (x1, y + s + h - g2), (x0, y + h - g2)], a, kind=i % 2)
    return P


def hexes(nx, ny, gap=.002, kind=None, rk=0):
    """pointy hexagons, nx to a row, ny rows (even)"""
    P = Pieces(); w = W.S / nx; h = W.S / ny; r = h / 1.5
    for j in range(ny):
        for i in range(nx):
            x, y = (i + .5 * (j % 2) + .5) * w, (j + .5) * h; a = w / 2 - gap / 2; b = r - gap / 1.73
            P.poly([(x, y - b), (x + a, y - b / 2), (x + a, y + b / 2), (x, y + b), (x - a, y + b / 2), (x - a, y - b / 2)], kind=kind(i, j) if kind else 0, rk=rk)
    return P


def stones(n, seed=1, jit=.8, gap=.012, rk=60, relax=1, wob=0., pad=.03, hexy=False):
    """natural stones: cells round scattered points -> Pieces"""
    g = rng(seed); j, i = np.meshgrid(np.arange(n), np.arange(n), indexing='ij')
    p = np.stack([(i.ravel() + (.5 * (j.ravel() % 2) if hexy else 0) + .5 + g.uniform(-.5, .5, n * n) * jit) / n * W.S, (j.ravel() + .5 + g.uniform(-.5, .5, n * n) * jit) / n * W.S], 1) % W.S
    P = Pieces(pad); w = None
    if wob: w = (per(int(W.S * 3), 41, 3) - .5) * 2 * wob
    al = np.concatenate([p + np.array([a, b]) * W.S for a in (-1, 0, 1) for b in (-1, 0, 1)])
    for c in p:
        d = al - c; r = np.hypot(d[:, 0], d[:, 1]); o = np.argsort(r)[1:22]
        Q = [c + np.array(v) * W.S / n * 2 for v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        for k in o:
            nn = d[k] / r[k]; m = c + nn * (r[k] / 2 - gap / 2); R = []
            for a, b in zip(Q, Q[1:] + Q[:1]):
                da, db = np.dot(a - m, nn), np.dot(b - m, nn)
                if da <= 0: R.append(a)
                if (da <= 0) != (db <= 0): R.append(a + (b - a) * da / (da - db))
            Q = R
            if len(Q) < 3: break
        if len(Q) > 2: P.poly(Q, ang=g.uniform(0, 6.28), rk=rk, c=c, wob=w)
    return P


# ---------- what they're made of ----------
def bevel(P, b=.002, dep=.0015): t = cl(P.d / b); return (np.sqrt(np.maximum(0, 1 - (1 - t) ** 2)) - 1) * dep


def wood(P, pal, tone=.16, ring=1., fib=1., knots=0., hue=0., pick=None, scale=1., contrast=1., pore=.5, wear=0.):
    """pal: light, dark, pore colours. ring: how strong the figure is"""
    a, b, c3, d4 = P.a(1), P.a(2), P.a(3), P.a(4); ou, ov = a * 211, b * 197; u, v = P.u / scale + ou, P.v / scale + ov
    L, D, Q = [col(x) if isinstance(x, str) else x for x in pal]
    wv = nz(u * 1.1, v * 5, 1) - .5; wv2 = nz(u * 3.4, v * 16, 2) - .5
    # cathedral arches: rings cut lengthways, off the middle of the board
    vc = P.v / scale + (c3 - .5) * .11 + wv * .05 + wv2 * .010; uc = (P.u / scale + (d4 - .5) * 1.6) * .055
    kd = 0
    if knots:
        g = rng(9); kn = g.random(P.m) < knots; ku = P.of((g.random(P.m) - .5) * .9); kv = P.of((g.random(P.m) - .5) * .06); kr = P.of(np.where(kn, g.uniform(.008, .018, P.m), -1.))
        du, dv = (P.u - ku) * .62, P.v - kv; q = np.sqrt(du * du + dv * dv); kd = np.where(kr > 0, st(kr * 1.25, kr * .75, q), 0); near = np.where(kr > 0, np.exp(-(q / (kr * 2.2 + 1e-4)) ** 2), 0); vc = vc + near * np.sign(dv) * .02
    r = np.sqrt(vc * vc + uc * uc + 1e-6); ph = r * (150 + 60 * d4) + nz(u * .8, v * 3, 3) * 1.4
    f = ph - np.floor(ph); rg = st(0, .72, f) * st(1, .86, f)                       # slow light growth, then a sudden dark line
    fine = nz(u * 9, v * 420, 4) * .6 + nz(u * 22, v * 900, 5) * .4
    por = st(.66, .86, nz(u * 26, v * 700, 6)) * (.35 + .65 * rg)
    big = nz(u * .7, v * 7, 7)
    t = cl(.30 + contrast * (.52 * ring * (rg - .35) + .34 * fib * (fine - .5) + .55 * (big - .5)) + tone * 2.2 * (P.a(5) - .5))
    x = mix(L, D, t); x = mix(x, Q, cl(por * pore * fib))
    if hue: x = x * (1 + hue * np.stack([P.a(6) - .5, (P.a(7) - .5) * .5, P.a(8) - .5], -1))
    x = mul(x, 1 + tone * (P.a(9) - .5))
    if knots: x = mix(x, D * .42, cl(kd * (.72 + .28 * np.sin(q * 900)))); x = mix(x, D * .8, near * .35 * (kr > 0))
    h = -.00016 * por * pore * fib - .00010 * rg * ring + .00005 * fine
    ro = .52 + .10 * (fine - .5) + .12 * por - .06 * rg
    if wear: w = st(.52, .75, fb(W.X * 0 + u * 2, v * 9, 11)); x = mix(x, mix(x, np.array([1, .96, .9], f32) * x.mean(-1, keepdims=True), .5) * 1.06, w * wear); ro = ro + .14 * w * wear
    return x.astype(f32), h.astype(f32), ro.astype(f32)


def marble(P, base, veins, freq=2.2, warp=.55, sharp=9., cloud=None, turn=1., amt=1., s=0):
    """veins: [(colour, strength, how much finer)]"""
    a = P.a(11) * 173 if P is not None else 0; b = P.a(12) * 151 if P is not None else 0; T = P.a(13) * 6.28 * turn if P is not None else 0
    U, V = (P.u, P.v) if P is not None else (W.X, W.Y); co, si = np.cos(T + .6), np.sin(T + .6); x, y = U * co - V * si + a, U * si + V * co + b
    w1 = fb(x * freq, y * freq, 20 + s, 4) - .5; w2 = fb(x * freq + 40, y * freq + 7, 24 + s, 4) - .5
    B = col(base) if isinstance(base, str) else base; c = np.broadcast_to(B, (N, N, 3)).copy()
    if cloud: k = st(.30, .75, fb(x * freq * .8 + w1, y * freq * .8 + w2, 28 + s, 4)); c = mix(c, col(cloud), k * .8)
    tot = 0
    for i, (vc, am, fn) in enumerate(veins):
        n = nz(x * freq * fn * .55 + w1 * warp * 5 + 31 * i, y * freq * fn * 1.5 + w2 * warp * 5, 32 + i + s) * .65 + .35 * nz(x * freq * fn * 1.4 + w2 * 6, y * freq * fn * 2.6 + w1 * 6 + 9 * i, 40 + i + s)
        rd = 1 - np.abs(n - .5) * 2; v = np.exp(-(1 - rd) * sharp * 3) + .30 * np.exp(-(1 - rd) * sharp * .8); v = v * st(.28, .62, fb(x * freq * .9 + 5 * i, y * freq * .9, 50 + i + s, 2)); v = cl(v * am * amt)
        c = mix(c, col(vc), v); tot = tot + v
    return c.astype(f32), cl(tot)


def speck(c, n=.03, f=900, s=0): return mul(c, 1 + n * (nz(W.X * f, W.Y * f, 60 + s) - .5) * 2)
def grain(s=0): return rng(80 + s).random((N, N)).astype(f32)


def grout(P, c, h, r, gc, gap=0., depth=.0025, rough=.92, edge=.0007, dirt=.12):
    """lay the joints: gc their colour"""
    m = st(-edge, edge, P.d - gap); g = flat(gc); n = .7 * grain(3) + .3 * per(int(W.S * 40), 8, 2); g = mul(g, .90 + .18 * n)
    g = mul(g, 1 - dirt * per(int(W.S * 3), 9, 3)); hh = -depth + .0003 * n
    return mix(g, c, m), mix(hh, h, m), mix(rough, r, m), m


def ink(c, P, w=.0012, k=.35, at=0.):
    """a soft dark line round every piece, as if inked"""
    return mul(c, 1 - k * np.exp(-((P.d - at) / w) ** 2))


def scuff(c, r, k=1.):
    """years of feet: faint cloudy dulling and a few scratches"""
    w = per(int(max(2, W.S * 1.2)), 21, 5); r = r + k * .10 * (w - .5); c = mul(c, 1 + k * .05 * (w - .5))
    return c, r


def chips(sizes, dens, seed=3, border=0., tries=1., inside=None):
    """broken bits of stone that don't touch: -> Pieces. sizes [(radius, share)]; inside: only where this is above the radius"""
    P = Pieces(.004); g = rng(seed); occ = np.zeros((N, N), bool); k = N / W.S; A = W.S ** 2
    for r, sh in sizes:
        for _ in range(int(A * dens * sh / (3 * r * r) * tries)):
            x, y = g.random(2) * W.S; R = r * g.uniform(.7, 1.35); i, j = int(x * k) % N, int(y * k) % N
            if occ[j, i] or (inside is not None and inside[j, i] < R * 1.1): continue
            n = g.integers(5, 9); an = np.sort((np.arange(n) + g.uniform(-.34, .34, n)) / n * 6.2832); e = g.uniform(.68, 1); t = g.uniform(0, 6.28); q = np.stack([np.cos(an) * R * g.uniform(.75, 1.05, n), np.sin(an) * R * e * g.uniform(.75, 1.05, n)], 1)
            q = q @ np.array([[np.cos(t), np.sin(t)], [-np.sin(t), np.cos(t)]]) + (x, y)
            w = R * 1.12 + .0008; I = np.arange(int((x - w) * k), int((x + w) * k) + 1) % N; J = np.arange(int((y - w) * k), int((y + w) * k) + 1) % N; ix = np.ix_(J, I)
            yy, xx = np.mgrid[-1:1:len(J) * 1j, -1:1:len(I) * 1j]; ro = xx * xx + yy * yy < .92
            if (occ[ix] & ro).any(): continue
            occ[ix] |= ro; P.poly(q, ang=t, kind=0, rk=900)
    return P


# ---------- shapes for painted patterns, on a tile's own -1..1 ----------
def ln(x, w): return st(w, w * .55, np.abs(x))
def circ(x, y, r): return r - np.hypot(x, y)
def fill(d, e=.012): return st(-e, e, d)
def star(x, y, n, r1, r2):
    a = np.arctan2(y, x); s = np.pi / n; a = np.abs((a + s) % (2 * s) - s); r = np.hypot(x, y); px, py = r * np.cos(a), r * np.sin(a)
    ax, ay, bx, by = r1, 0., r2 * np.cos(s), r2 * np.sin(s); l = np.hypot(bx - ax, by - ay); return ((px - ax) * (-(by - ay)) + (py - ay) * (bx - ax)) / l


# ---------- finishing ----------
def finish(c, h, r, g=None, ao=1., aoR=.006, sun=0.):
    """creases darken a little; shrink; the lean of the surface -> two pictures"""
    d = h - blur(h, aoR); c = mul(c, cl(1 + ao * d * 170, .62, 1.10)); d = h - blur(h, aoR * 5); c = mul(c, cl(1 + ao * d * 45, .8, 1.06))
    dn = lambda a: (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
    c, h, r = dn(cl(c)), dn(np.broadcast_to(h, (N, N))), dn(np.broadcast_to(r, (N, N))); m = N // 2; e = W.S / m
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) / (2 * e); dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) / (2 * e); dx, dy = dx * 2.5, dy * 2.5; l = np.sqrt(dx * dx + dy * dy + 1)   # stored 2.5 times steeper than it is: small leans survive the packing (01c takes it back)
    n = np.stack([-dx / l * .5 + .5, -dy / l * .5 + .5, cl(r)], -1)
    return c, n, None if g is None else dn(cl(g))
