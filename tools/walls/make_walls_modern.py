"""The pictures of the modern walls (12wb-walls-modern): python3 tools/walls/make_walls_modern.py [names] [--sheet out.jpg]
Painted with the floors' kit (tools/floors/kit.py). A picture is S by S metres; Y() = metres up from the floor (the picture's bottom row is the floor). images/wl_<id>.webp colour, _n lean and roughness, _g glow; at most 90 KB a wall."""
import sys, os, io
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); sys.path.insert(0, os.path.join(ROOT, 'tools', 'floors'))
from kit import *; import kit
from PIL import Image
WL = {}
def wl(name, S, kb=(62, 24, 4), px=768):
    def f(g): WL[name] = (g, S, kb, px); return g
    return f
def Y(): return W.S - W.Y
def G(x, y, w): return np.exp(-(x * x + y * y) / (w * w))
def drip(x0, y0, L, w):
    """a stain running down from (x0, y0 metres up)"""
    d = y0 - Y(); x = (W.X - x0 + W.S / 2) % W.S - W.S / 2; k = cl(d / L); return st(0, .02, d) * (1 - k) ** 1.5 * np.exp(-(x / (w * (.6 + .8 * k) * (.7 + .6 * nz(W.X * 0 + x0 * 40, W.Y * 9, 3)))) ** 2) * (.6 + .5 * nz(W.X * 90, W.Y * 3, 5))


@wl('wconc', 3)
def _():   # cast between rough boards: their grain, their joints with a rib of leaked concrete, holes of the ties
    P = planks(12, 2.4, .004, 5, widths=[1.2, .9, 1.1, 1.3, .8, 1.1, 1, 1.25, .85, 1.05, 1.2, .95]); wd, wh, wr = wood(P, ('#c9c4ba', '#8e8980', '#6d6860'), tone=.10, ring=1.5, knots=.45, contrast=1.1, pore=.35)
    gy = wd.mean(-1); gy = gy / gy.mean() - 1; n = per(3, 1, 6, .55); fi = per(150, 3, 3) - .5; c = mix(col('#a09789'), col('#7a736b'), st(.28, .72, n)); c = mix(c, col('#b3a996'), st(.55, .8, per(4, 14, 5)) * .5); c = mul(c, 1 + .11 * gy + .13 * fi); c = mul(c, .94 + .12 * P.a(3))
    e = np.exp(-(np.maximum(P.d, 0) / .006) ** 2); rib = st(.45, .62, per(9, 5, 3)); c = mul(c, 1 - .30 * e); c = mix(c, col('#bbb2a2'), st(.0015, -.001, P.d) * rib * .8)
    g = rng(12); po = np.zeros((N, N), f32)
    for i in range(420):   # air bubbles, thickest just under a joint
        x, y, r = g.random() * 3, g.random() * 3, .0035 + .010 * g.random() ** 4; q = int(r * 1.6 / 3 * N) + 2; ii = (int(x / 3 * N) + np.arange(-q, q)) % N; jj = (int(y / 3 * N) + np.arange(-q, q)) % N; X, Y_ = np.meshgrid(np.arange(-q, q) * 3 / N, np.arange(-q, q) * 3 / N); ix = np.ix_(jj, ii); po[ix] = np.maximum(po[ix], st(r * 1.1, r * .8, np.hypot(X, Y_ * g.uniform(.9, 1.4))))
    c = mul(c, 1 - .62 * po)
    s = 0
    for x0, y0, L in ((.5, 2.62, .9), (1.5, 1.62, .55), (2.5, 2.62, .6), (.98, 3, .7), (2.1, 3, 1.1)): s = np.maximum(s, drip(x0, y0, L, .035))
    c = mix(c, col('#5d5750'), s * .42); lo = st(.30, 0, Y() + .10 * (per(5, 9, 4) - .5)); c = mix(c, col('#7d766b'), lo * .5)
    h = .0026 * gy + .003 * (P.a(2) - .5) + .0035 * rib * st(.002, -.001, P.d) - .004 * po
    return c, h, .80 + .10 * (n - .5)


@wl('wtile', 3)
def _():   # metre and a half wide tiles of dark stone, veins of copper and chalk that run on from tile to tile
    P = Pieces()
    for j in range(4):
        for i in range(2): P.rect((i + .5 + .5 * (j % 2)) * 1.5, (j + .5) * .75, 1.4955, .7455, rk=600)
    u, v = W.X, W.Y; t = 2 * np.pi / 3; w1 = per(3, 1, 6) - .5; w2 = per(3, 2, 6) - .5; cl_ = per(2, 3, 6, .55); c = mix(col('#4f4c4a'), col('#37363a'), st(.3, .7, cl_)); c = mix(c, col('#6b655f'), st(.58, .82, per(4, 4, 5)) * .5)
    ve = 0
    for q, (k, m, wd, cc, a) in enumerate(((1, -2, .010, '#c98a5a', .95), (2, -3, .005, '#d9d2c6', .75), (3, -1, .004, '#c98a5a', .65), (1, 3, .0035, '#d9d2c6', .5))):
        f = np.abs(np.sin((k * u + m * v) * t / 2 * 2 / 2 * 1. + 5.2 * w1 + (3 + q) * w2 + q * 1.7)); th = wd * (1.2 + 5 * per(5, 20 + q, 3) ** 2); r = np.exp(-(f / (th * 3)) ** 2) * st(.30, .55, per(4, 30 + q, 3)); r = np.maximum(r, .07 * np.exp(-(f / (th * 12)) ** 2) * st(.35, .6, per(4, 30 + q, 3))); c = mix(c, col(cc), cl(r * a)); ve = np.maximum(ve, r * a)
    c = mul(c, .90 + .20 * P.a(3)); c = speck(c, .07, 300); m = st(-.0008, .0008, P.d); c = ink(c, P, .004, .35); c = mix(col('#0f1012'), c, m); h = np.where(P.d < 0, -.004, bevel(P, .006, .0035)) + .0004 * ve; return c, h, mix(.9, .30 + .16 * (cl_ - .5) - .08 * ve, m)


@wl('wcort', 3)
def _():   # weathering steel: deep orange rust in clouds, darker where water ran, scale that flakes
    n = per(3, 1, 7, .58); f = per(24, 2, 5, .6); g = per(110, 3, 2); c = mix(col('#b3592a'), col('#8a4526'), st(.30, .68, n)); c = mix(c, col('#d98a45'), st(.56, .80, per(5, 4, 6, .6)) * .75); c = mix(c, col('#4b2118'), st(.58, .78, per(6, 5, 6, .6)) * .7); c = mul(c, .78 + .28 * f + .20 * g)
    ru = per(60, 7, 3, .5, fy=2); c = mix(c, col('#53261a'), st(.58, .82, ru) * .40); c = mix(c, col('#e6a05a'), st(.70, .90, per(44, 8, 3, .5, fy=2)) * .45)
    s = 0
    for i in range(12): s = np.maximum(s, drip(.13 + (i % 6) * .5 + .24 * (i % 2), 2.95 if i < 6 else 1.48, .5 + .06 * (i * 7 % 6), .016))
    c = mix(c, col('#3f1b12'), s * .65); fl = st(.67, .71, per(16, 9, 5, .6)); c = mix(c, c * .80, fl); c = mul(c, 1 + .20 * (st(.635, .67, per(16, 9, 5, .6)) - fl)); lo = st(.4, 0, Y() + .2 * (per(6, 11, 4) - .5)); c = mix(c, col('#46221a'), lo * .55)
    return c, .0010 * f + .0007 * g - .0009 * fl, .82 - .10 * st(.6, .8, n)


@wl('wterz', 3)
def _():   # below dark green, above cream, big bits of marble, coral and glass; brass between
    P0 = Pieces()
    for i in range(3):
        P0.rect(i + .5, 3 - .55, .988, 1.088, kind=1); P0.rect(i + .5, .95, .988, 1.888, kind=0)
    lo = P0.K() == 1; g = rng(6); P = chips([(.052, .34), (.026, .26), (.012, .22), (.006, .12)], .66, 3, inside=P0.d, tries=1.5)
    A = np.stack([col(x) for x in ('#b9603f', '#6f6a66', '#d9b98a', '#3f6e63', '#c9c0b2', '#8a4b3c', '#e0a24a')]); B = np.stack([col(x) for x in ('#efe6d4', '#7fa38f', '#d98f63', '#c9d6c4', '#e4b85e', '#25453b', '#f3ede0')]); k = g.integers(0, 7, P.m); ca, cb = A[P.of(k)], B[P.of(k)]
    c = mix(ca, cb, lo.astype(f32)); a = P.a(1) * 99; c = mul(c, .84 + .30 * fb(P.u * 26 + a, P.v * 26, 5, 5)); c = mix(c, col('#fff6e6'), np.exp(-(np.sin(P.u * 46 + 6 * nz(P.u * 20 + a, P.v * 20, 9)) / .10) ** 2) * .35 * (P.a(2) > .6))
    b = mix(flat('#efe5d2'), flat('#2f5a4c'), lo.astype(f32)); b = mul(b, .94 + .12 * per(90, 4, 2)); m = st(-.0008, .0008, P.d); c = mix(b, c, m); c = mul(c, 1 - .22 * np.exp(-(P.d / .0016) ** 2))
    q = st(-.0008, .0008, P0.d); br = mul(flat('#d2a14a'), .85 + .3 * nz(W.X * 160, W.Y * 160, 7)); c = mul(c, 1 - .4 * np.exp(-(P0.d / .003) ** 2)); c = mix(br, c, q); return c, .0005 * m + .001 * (1 - q), mix(.34, .26 + .10 * per(8, 5, 3), q)


@wl('wmoss', 3)
def _():   # cushions of moss in five greens, darker between them, with reindeer moss like coral
    g = rng(5); H = np.zeros((N, N), f32) - .02; Z = np.zeros((N, N), f32); I = np.zeros((N, N), np.int32); cc = np.stack([col(x) for x in ('#5d8f35', '#7fa83e', '#3f7436', '#9cb750', '#35633a', '#bdb964', '#68944a', '#4f8240')]); ks = []; w1 = (per(14, 31, 4) - .5) * .07; w2 = (per(14, 32, 4) - .5) * .07
    for i in range(330):   # cushions lie over each other, big ones first
        r = .20 * (1 - i / 330) ** 1.4 + .035; x, y = g.random(2) * 3; q = int(r * 1.5 / 3 * N); ii = (int(x / 3 * N) + np.arange(-q, q)) % N; jj = (int(y / 3 * N) + np.arange(-q, q)) % N; ix = np.ix_(jj, ii); X, Y_ = np.meshgrid(np.arange(-q, q) * 3 / N, np.arange(-q, q) * 3 / N); d = np.hypot(X + w1[ix], Y_ + w2[ix]) / r; h = np.sqrt(np.maximum(0, 1 - d * d)); hh = h * (.25 + r * 1.6) * .16 + .012 * i / 330 * (h > 0); m = (hh > H[ix]) & (h > 0)
        for A_, B_ in ((H, hh), (Z, h)): t = A_[ix]; t[m] = B_[m]; A_[ix] = t
        t = I[ix]; t[m] = i; I[ix] = t; ks.append(g.integers(0, 8))
    c = cc[np.asarray(ks)[I]]; fa = fb(W.X * 0 + per(40, 2, 4) * 9, per(40, 3, 4) * 9, 4, 2); g1 = per(64, 2, 3); g2 = per(200, 3, 2); sp = st(.60, .80, per(150, 6, 1)); c = mul(c, (.34 + .74 * Z ** 1.3) * (.60 + .44 * g1 + .36 * g2)); c = mix(c, c * np.array([1.30, 1.16, .75], f32), sp * Z); c = mix(c, col('#e4e7b4'), st(.72, .86, per(110, 9, 1)) * Z * (np.asarray(ks)[I] == 5) * .7)
    c = mix(c, col('#132319'), st(.30, 0, Z) * .75); return c, H * .55 + .006 * g1 + .004 * g2, np.full((N, N), .93, f32)


@wl('wgblk', 1.2, (52, 30, 4))
def _():   # blocks of cast glass, a wave in each, in white joints
    P = grid(6, 6, 0, .014, 260); x, y = P.u / .093, P.v / .093; a = P.a(1); th = P.a(4) * .5 + .6; w = np.sin((P.u * np.cos(th) + P.v * np.sin(th)) * 95 + 5 * nz(P.u * 14 + a * 50, P.v * 14, 5) + a * 9); inn = st(.016, .024, P.d); T = [col(x_) for x_ in ('#a9d8d6', '#7fbfc6', '#c8ead9', '#8fcbb8')]; k = P.of(rng(3).integers(0, 4, P.m)); c = np.stack(T)[k]
    c = mul(c, .80 + .20 * w * inn + .16 * (y * -1)); c = mix(c, col('#f4fffb'), st(.55, .95, w) * inn * .55); c = mix(c, col('#3d7f88'), st(.45, .95, -w) * inn * .45); rim = np.exp(-((P.d - .012) / .005) ** 2); c = mix(c, col('#2f6a74'), rim * .55); c = mix(c, col('#ffffff'), st(.004, 0, np.abs(P.d - .006)) * .5); bub = st(.0025, .0015, np.hypot(P.u - (a - .5) * .1, P.v - (P.a(6) - .5) * .1)); c = mix(c, col('#ffffff'), bub * .8)
    m = st(-.0008, .0008, P.d); j = mul(flat('#ece7dc'), .88 + .16 * per(60, 3, 3)); c = mix(j, c, m); h = np.where(P.d < 0, 0, .006 * np.sqrt(np.maximum(0, 1 - (1 - cl(P.d / .02)) ** 2)) + .0016 * w * inn); return c, h, mix(.85, .07, m)


def pack(im, path, cap):
    for k in range(84, 15, -4):
        b = io.BytesIO(); im.save(b, 'webp', quality=k, method=6)
        if len(b.getvalue()) <= cap * 1024: break
    open(path, 'wb').write(b.getvalue()); return len(b.getvalue()) // 1024, k


def make(n):
    f, S, kb, px = WL[n]; begin(S, sum(ord(x) * (i + 3) for i, x in enumerate(n)) % 9973); o = f(); c, nn, g = finish(*o, aoR=.008); I = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((px, px), Image.LANCZOS)
    p = f'{ROOT}/images/wl_{n}'; print(n, pack(I(c), p + '.webp', kb[0]), pack(I(nn).resize((512, 512), Image.LANCZOS), p + '_n.webp', kb[1]), pack(I(g), p + '_g.webp', kb[2]) if g is not None else '', flush=True)


def far():   # slats and padding seen from far away: what the kit draws as shapes near by, flat (the same measures as in 12wb-walls-modern.js)
    from PIL import ImageDraw, ImageFilter
    import random
    q = 400; R = random.Random(5); W = 3; im = Image.new('RGB', (W * q, 3 * q), '#24211f'); d = ImageDraw.Draw(im)
    for i in range(36):
        x = (i / 12 + .017) * q; w = .049 * q; c = R.choice(['#b8834f', '#ad7843', '#bf8e59', '#a4703c']); d.rectangle([x, 0, x + w, 3 * q], fill=c); d.rectangle([x + w * .82, 0, x + w, 3 * q], fill='#7d5230'); d.rectangle([x, 0, x + w * .12, 3 * q], fill='#cfa271')
    print('wslts far', pack(im.resize((512, 512), Image.LANCZOS), f'{ROOT}/images/wl_wslts_far.webp', 14))
    W = 4; im = Image.new('RGB', (W * q, 3 * q), '#5e2d22'); d = ImageDraw.Draw(im); C = ['#bf6b4c', '#b56045', '#c87858']; k = lambda c, m: tuple(min(255, int(int(c[i:i + 2], 16) * m)) for i in (1, 3, 5))
    def pad(a, b, y0, y1, c):   # y up, softly rounded
        for n, m in ((0, .62), (.012, .80), (.028, .94), (.05, 1.02)): d.rounded_rectangle([(a + .004 + n) * q, (3 - y1 + .004 + n) * q, (b - .004 - n) * q, (3 - y0 - .004 - n) * q], .03 * q, fill=k(c, m))
    for i in range(16): pad(i * .25, i * .25 + .25, .31, 1.62, R.choice(C))
    h = (2.945 - 1.648) / 2
    for j in range(2):
        for i in range(6):
            a = i * 2 / 3; y = 1.648 + (j + .5) * h; pad(a, a + 2 / 3, y - h / 2, y + h / 2, '#d9a05c' if (i * 2 + j * 3) % 7 == 3 else R.choice(C))
            for u in (-1, 1):
                for v in (-1, 1): X, Z = (a + 1 / 3 + u * .125) * q, (3 - y + v * .125) * q; d.ellipse([X - 12, Z - 12, X + 12, Z + 12], fill='#5e2d22'); d.ellipse([X - 8, Z - 8, X + 8, Z + 8], fill='#d0a14c')
    print('wupho far', pack(im.filter(ImageFilter.GaussianBlur(2)).resize((512, 384), Image.LANCZOS), f'{ROOT}/images/wl_wupho_far.webp', 14))


if __name__ == '__main__':
    A = sys.argv[1:]; out = None
    if '--sheet' in A: i = A.index('--sheet'); out = A[i + 1]; del A[i:i + 2]
    L = A or list(WL)
    if 'far' in L or not A: far()
    L = [n for n in L if n != 'far']
    for n in L: make(n)
    if out:
        s = 640; im = Image.new('RGB', (min(3, len(L)) * s, -(-len(L) // 3) * s))
        for i, n in enumerate(L): im.paste(Image.open(f'{ROOT}/images/wl_{n}.webp').convert('RGB').resize((s, s), Image.LANCZOS), (i % 3 * s, i // 3 * s))
        im.save(out, quality=88)
