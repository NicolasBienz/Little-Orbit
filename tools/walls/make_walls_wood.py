"""Pictures for the wood and farm walls (src/js/12wb-walls-wood.js), painted with the floors' kit (tools/floors/kit.py).
   python3 tools/walls/make_walls_wood.py [id ...] [--sheet out.jpg]    -> images/wl_<id>.webp (colour) and wl_<id>_n.webp (lean + roughness, like the floors')
Pictures are square, S metres a side; x runs along the wall, y goes DOWN from the top of the picture (up on the wall = -y). At most 90 KB a wall, both files together."""
import io, os, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); sys.path.insert(0, os.path.join(ROOT, 'tools/floors'))
from kit import *
import kit
from PIL import Image
OUT = os.path.join(ROOT, 'images'); PX = 768; WL = {}


def wl(name, S, cap=62, capn=26):
    def d(f): WL[name] = (f, S, cap, capn); return f
    return d


def rows(n, lens, gap, seed, widths=None, up=0):
    """boards along the wall (up=1: standing)"""
    if not up: return planks(n, lens, gap, seed, widths)
    P = Pieces(); g = rng(seed); ws = np.array(widths if widths is not None else [1.] * n, float); ws = ws / ws.sum() * W.S; x = 0
    for w in ws:
        P.rect(x + w / 2, W.S / 2 + g.random() * W.S, W.S - gap * .8 if lens is None else lens, w - gap, ang=np.pi / 2 + np.pi * g.integers(2)); x += w
    return P


def nails(P, at, r=.006, rust=.5, c=None, h=None):
    """nail heads at [(x, y)], with a run of rust below each"""
    k = np.zeros((N, N), f32); run = np.zeros((N, N), f32); q = N / W.S; g = rng(77)
    for x, y in at:
        R = .16; I = np.arange(int((x - .03) * q), int((x + .03) * q)); J = np.arange(int((y - .02) * q), int((y + R) * q)); X, Y = np.meshgrid(I / q - x, J / q - y); ix = np.ix_(J % N, I % N)
        k[ix] = np.maximum(k[ix], st(r, r * .6, np.hypot(X, Y))); l = g.uniform(.04, R); run[ix] = np.maximum(run[ix], np.exp(-(X / (r * .8)) ** 2) * st(l, 0, Y) * (Y > 0) * g.uniform(.3, 1))
    c = mix(c, c * col('#a8603a') * 1.25, cl(run * rust)); c = mix(c, col('#4c4542'), k * .85); return c, h + k * .0012


def paint(c0, h0, r0, P, pc, wear=.5, s=0, edge=.010):
    """old paint over wood: brushed along the board, gone at the edges and where it flaked"""
    br = nz(P.u * 5 + P.a(31) * 50, P.v * 210, 12) - .5; n = fb(P.u * 5 + P.a(32) * 90, P.v * 16 + P.a(33) * 60, 13 + s, 5); e = st(edge, 0, P.d)
    lost = st(.60, .66, n + e * .16 + (wear - .5) * .30 + (P.a(34) - .5) * .12); lip = np.exp(-((lost - .5) / .22) ** 2)
    p = mul(flat(pc), .965 + .10 * (P.a(35) - .5) + .07 * br + .05 * (nz(P.u * 1.3, P.v * 9, 15) - .5)); c = mix(p, c0, lost); c = mul(c, 1 - .22 * lip * (lost > .4)); return c, h0 + (1 - lost) * .0009 + br * .00012, mix(.55, r0, lost), lost


@wl('wship', 2)
def _():   # whitewashed shiplap: ten boards to 2 m
    P = rows(10, 2.4, .012, 4); c, h, r = wood(P, ('#c9a57a', '#8a6340', '#4a3220'), tone=.2, knots=.5, ring=1.1); c, h, r, lost = paint(c, h, r, P, '#ece4d3', .28)
    # the wash is thin: the grain shows through as faint warm lines
    g2 = nz(P.u * 2.2 + P.a(1) * 211, P.v * 46 + P.a(2) * 197, 3); c = mul(c, 1 - .085 * st(.52, .78, g2) * (1 - lost)); c = c * (1 - .05 * (1 - lost)[..., None] * st(.5, .8, g2)[..., None] * np.array([0, .3, 1], f32))
    c, h, r, m = grout(P, c, h, r, '#3b2a1e', 0, .010, .95, .0010); g = rng(5); A = []
    for j in range(10):
        for x in (.24, 1.24): A += [(x + g.uniform(-.02, .02), j * .2 + .05), (x + g.uniform(-.02, .02), j * .2 + .15)]
    c, h = nails(P, A, .0058, .34, c, h); return c, h + bevel(P, .006, .004), r


RED = '#9c3a2c'


@wl('wplnk', 2)
def _():   # cabin planks: standing pine boards oiled brown, three tones, a darker rubbed band at hand height is left to the light, silver splash marks at the foot
    w = [1.15, .8, 1.25, .95, 1.1, .75, 1.2, 1.0]; P = rows(8, None, .014, 11, w, up=1); c, h, r = wood(P, ('#c08655', '#8c5836', '#482917'), tone=.30, knots=.85, ring=1.35, pore=.8, hue=.03)
    # every other board was sawn later and is redder; oil went in unevenly
    t = P.a(41); c = mix(c * col('#fff0de'), c * col('#ffd6b4') * 1.04, .8 * st(.45, .55, t)); oil = nz(P.u * 1.1 + P.a(42) * 60, P.v * 5, 21); c = mul(c, .90 + .20 * oil); r = r - .10 * st(.5, .8, oil)
    # saw marks across the board, faint arcs, and cracks along the grain
    a = np.sin((P.u + 1.1 * P.v * P.v + .03 * nz(P.u * 5, P.v * 9, 22)) * 2 * np.pi / .034); sm = st(.60, .85, nz(P.u * 1.6 + P.a(43) * 40, P.v * 3, 23)) * a; c = mul(c, 1 + .030 * sm); h = h + .00012 * sm
    for f, sd in ((34, 19), (27, 26)): k = np.exp(-(np.abs(nz(P.u * .9 + P.a(sd) * 80, P.v * f + P.a(sd + 1) * 40, sd) - .5) / .010) ** 2) * st(.52, .72, nz(P.u * 1.4 + P.a(sd + 2) * 50, P.v * 5, sd + 1)); c = mul(c, 1 - .60 * k); h = h - .0024 * k
    c, h, r, m = grout(P, c, h, r, '#1d0f07', 0, .014, .95, .0014); return c, h + bevel(P, .009, .006), r


@wl('wbarn', 2)
def _():   # standing barn boards, ox-blood red gone chalky, silver wood where it wore off, darker and splashed at the foot
    w = [1, .86, 1.12, .95, 1.05, .8, 1.15, .97, 1.1]; P = rows(9, None, .016, 6, w, up=1); c, h, r = wood(P, ('#b9aa94', '#83746a', '#40352e'), tone=.25, knots=.6, ring=1.3, wear=.5)
    c, h, r, lost = paint(c, h, r, P, RED, .34, edge=.014); f = nz(P.v * 60 + P.a(3) * 80, P.u * 1.6, 17); c = mul(c, 1 + .16 * (f - .5) + .16 * (P.a(36) - .5)); c = mix(c, col('#c78273'), .30 * st(.55, .85, nz(P.u * .9 + P.a(4) * 30, P.v * 14, 18)) * (1 - lost))
    # long cracks along the grain
    k = np.exp(-(np.abs(nz(P.u * .9 + P.a(37) * 80, P.v * 38 + P.a(38) * 40, 19) - .5) / .010) ** 2) * st(.5, .7, nz(P.u * 1.4 + P.a(39) * 50, P.v * 5, 20)); c = mul(c, 1 - .62 * k); h = h - .0022 * k
    c, h, r, m = grout(P, c, h, r, '#1c100c', 0, .012, .95, .0014); return c, h + bevel(P, .007, .005), r


@wl('wtimb', 2)
def _():   # daub between timbers: trowelled lime, warm, hair cracks, a few places where it fell off the wattle
    n1, n2, n3 = per(3, 1, 5), per(9, 2, 4), per(60, 3, 3); c = flat('#ece4d2'); tr = per(5, 5, 4, .5, 14); c = mul(c, .93 + .10 * n1 + .05 * n2 + .05 * (tr - .5)); c = mix(c, col('#d9bf93'), .40 * st(.52, .80, n1 * .7 + n2 * .3)); h = .0050 * tr + .0035 * n2 + .0005 * n3; r = .86 + .08 * n3
    a1 = np.abs(per(3, 7, 5, .55) - .5); a2 = np.abs(per(5, 27, 5, .55, 3) - .5); m1 = st(.56, .70, per(4, 8, 2)); m2 = st(.58, .72, per(5, 28, 2)); ck = np.maximum(np.exp(-(a1 / (.0010 + .0030 * m1)) ** 2) * m1, .8 * np.exp(-(a2 / (.0008 + .0022 * m2)) ** 2) * m2); c = mul(c, 1 - .50 * ck); h = h - .002 * ck
    hole = st(.752, .766, per(3, 12, 5, .42) + .05 * (n3 - .5)); rim = np.exp(-((hole - .5) / .3) ** 2)   # wattle: withies woven round stakes
    y = W.Y * 25; j = np.floor(y); x = W.X * 5; i = np.floor(x + .5 * (j % 2)); ov = np.cos((x + .5 * (j % 2)) * 2 * np.pi); wi = np.sqrt(cl(1 - ((y - j) * 2 - 1) ** 2)); wc = mix(flat('#8a5f38'), col('#5a3a22'), nz(W.X * 90, y * 3, 21)); wc = mul(wc, (.35 + .65 * wi) * (.72 + .28 * ov))
    c = mix(c, wc, hole); c = mul(c, 1 - .30 * rim); h = mix(h, -.018 + .008 * wi + .004 * ov, hole); return c, h, r + .0 * hole


@wl('wrecl', 2)
def _():   # boards from many places, all lengths and widths, scraps of old paint, saw marks, a stencil
    P = planks(0, .9, .006, 21, widths=[.9, 1.25, .7, 1.05, 1.4, .8, 1.15, .95, 1.3, .75, 1.1, .85]); pals = [('#c99a62', '#8f5f33', '#5a3719'), ('#b3aa9d', '#7b7369', '#4a443d'), ('#8a5a3a', '#4f2e1d', '#24130b'), ('#a87446', '#74481f', '#40260f'), ('#dcb277', '#b27f43', '#80501f'), ('#94826c', '#5f5041', '#2e251e')]
    g = rng(4); k = P.of(g.integers(0, 6, P.m)); L, D, Q = [np.stack([col(p[i]) for p in pals])[k] for i in range(3)]; c, h, r = wood(P, (L, D, Q), tone=.26, knots=.5, ring=1.25, wear=.8, pore=.8)
    saw = np.sin((P.u + P.v * .12 + .01 * nz(P.u * 9, P.v * 30, 90)) * 700) * (P.a(20) > .5); c = mul(c, 1 + .07 * saw); h = h + .0002 * saw
    pc = np.stack([col('#4f8a86'), col('#e0d5bb'), col('#b04a3a'), col('#d8a638')])[P.of(g.integers(0, 4, P.m))]; on = P.a(21) > .58; w = st(.40, .47, fb(P.u * 4 + P.a(22) * 50, P.v * 26 + P.a(23) * 50, 91, 5)) * on; c = mix(c, mul(pc, .86 + .22 * nz(P.u * 5, P.v * 200, 92)), w * .95); h = h + .0008 * w; rim = np.exp(-((w - .5) / .25) ** 2) * on; c = mul(c, 1 - .22 * rim)
    H = st(.0062, .0042, np.hypot((np.abs(P.u) % .40) - .20, np.abs(P.v) - .048)); c = mix(c, col('#1d1815'), H * .9); h = h - .0016 * H; halo = st(.03, .004, np.hypot((np.abs(P.u) % .40) - .20, (np.abs(P.v) - .048) * 1.5)); c = mix(c, col('#2a211c'), halo * .25)
    c, h, r, m = grout(P, c, h, r, '#140d08', 0, .010, .95, .0012); return c, h + bevel(P, .006, .004), r


@wl('wshin', 1.6)
def _():   # split cedar shingles, eight rows, silvered by the weather, fresh orange where one was replaced, moss in the shade
    P = Pieces(); g = rng(3); nr = 8; rh = W.S / nr
    for j in range(nr):
        ws = g.uniform(.6, 1.5, 13); ws = ws / ws.sum() * W.S; x = g.random() * .2
        for w in ws: P.rect(x + w / 2, (j + .5) * rh + g.uniform(-.008, .004), rh + .012, w - .007, ang=np.pi / 2); x += w
    pals = [('#b9a78f', '#8a7863', '#51453a'), ('#a59a8b', '#746a5f', '#443c36'), ('#c49a6c', '#97693f', '#5b3a22'), ('#cf8f55', '#a5622f', '#63371a')]; k = P.of(np.random.default_rng(8).choice(4, P.m, p=[.48, .37, .12, .03])); L, D, Q = [np.stack([col(p[i]) for p in pals])[k] for i in range(3)]
    c, h, r = wood(P, (L, D, Q), tone=.30, ring=.7, fib=1.5, wear=.5, scale=.7); f = nz(P.u * 3 + P.a(3) * 60, P.v * 120, 12); c = mul(c, .90 + .22 * f); h = h + .0012 * f
    y = (W.Y / rh) % 1; c = mul(c, .62 + .42 * st(.0, .30, y)); c = mul(c, 1 - .16 * st(.86, 1, y)); h = h + .012 * y   # thicker and lighter towards the butt, in shadow under the row above
    ms = st(.58, .74, per(4, 9, 5)) * st(.75, .0, y) * (P.a(8) > .35); c = mix(c, mix(col('#5f7a3a'), col('#93a852'), nz(W.X * 160, W.Y * 160, 13)), .75 * ms); h = h + .0016 * ms
    c, h, r, m = grout(P, c, h, r, '#1b130d', 0, .008, .95, .0010); return c, h + bevel(P, .004, .003), r


@wl('wpanl', 1)
def _():   # quarter-sawn oak, standing grain, waxed: used for frames and fields alike
    P = Pieces(); P.rect(.5, .5, 1.02, 1.02, ang=np.pi / 2); c, h, r = wood(P, ('#a86f3e', '#7c4a26', '#46260f'), tone=0, ring=.55, fib=1.1, pore=.6); y = W.Y; x = W.X; gr = per(3, 5, 5, .6, 1) - .5
    # closes on itself: rings from noise that repeats
    ln_ = per(46, 6, 3, .55, 2); b = per(9, 7, 4, .5, 1); t = cl(.42 + .75 * (ln_ - .5) + .55 * (b - .5)); c = mix(flat('#b07743'), col('#74431f'), t); po = st(.66, .84, per(150, 8, 2, .5, 7)); c = mix(c, col('#4a2a12'), .45 * po)
    fl_ = st(.66, .74, per(15, 11, 2, .5, 110)) * st(.42, .62, per(4, 12, 2)); c = mix(c, col('#c8925a'), .38 * fl_); h = -.0004 * po + .0002 * ln_; return c, h, .42 + .16 * po - .06 * fl_


@wl('wbamb', 1.5)
def _():   # split bamboo mat between the canes: a herringbone weave of flat strips
    n = 24; w = W.S / n; i = np.floor(W.X / w).astype(int); j = np.floor(W.Y / w).astype(int); u, v = W.X / w - i - .5, W.Y / w - j - .5; t = (i + j) % 4; over = t < 2; q = ((i + j) % 4).astype(f32)
    a = np.where(over, v, u); l = np.where(over, (q + (u + .5)) / 2 - .5, ((q - 2) + (v + .5)) / 2 - .5); idn = np.where(over, j * 7 + (i + j) // 4 * 3, i * 11 + (i + j) // 4 * 5 + 400); tb = rng(6).random(4096).astype(f32); o = tb[idn % n + (n * 3) * over]
    al = np.where(over, W.X, W.Y); ac = np.where(over, W.Y, W.X); fi = per(120, 3, 2); c = mix(flat('#dcbc7c'), col('#b98d4a'), cl(o * .9 + .5 * (fi - .5))); c = mix(c, col('#9aa35a'), .35 * (tb[(idn * 3) % 997] > .86)); s = nz(al * 6, ac * 420, 14) - .5; c = mul(c, 1 + .16 * s)
    e = cl((.5 - np.abs(a)) / .16); d = cl((.5 - np.abs(l)) / .10); c = mul(c, .45 + .55 * np.minimum(e, .35 + .65 * d)); h = .0060 * np.sqrt(cl(1 - (2 * l) ** 2)) + .0020 * e; return c, h, .60 + .1 * s


@wl('wstab', 2)
def _():   # stable boards: broad, dark, rubbed shiny by shoulders at horse height, chewed and scratched
    P = rows(8, 2.6, .012, 9, [1, 1.2, .9, 1.1, 1, 1.25, .95, 1.05]); c, h, r = wood(P, ('#a27a50', '#6f4a2c', '#38230f'), tone=.24, knots=.8, ring=1.35, wear=.5, pore=.9)
    for a, sd in ((38, 19), (30, 23)): k = np.exp(-(np.abs(nz(P.u * 1.1 + P.a(sd) * 80, P.v * a + P.a(sd + 1) * 40, sd) - .5) / .011) ** 2) * st(.52, .72, nz(P.u * 1.7 + P.a(sd + 2) * 50, P.v * 6, sd + 1)); c = mul(c, 1 - .62 * k); h = h - .0024 * k
    sc = np.zeros((N, N), f32); g = rng(12)
    for _ in range(26):   # hoof and tooth marks, in threes
        x0, y0, an, l = g.random() * 2, g.random() * 2, g.uniform(-.7, .7) + 1.2 * g.integers(0, 2), g.uniform(.05, .16)
        for m in range(3): dx, dy = (W.X - x0 - m * .012 + 1) % 2 - 1, (W.Y - y0 - m * .006 + 1) % 2 - 1; U, V = dx * np.cos(an) + dy * np.sin(an), -dx * np.sin(an) + dy * np.cos(an); sc = np.maximum(sc, st(.0030, .0012, np.abs(V + .15 * U * U / l)) * st(l, l * .7, np.abs(U)))
    c = mix(c, col('#c49b6b'), .62 * sc); h = h - .0014 * sc; wp = st(.45, .75, per(2, 14, 4)); c = mix(c, col('#c9bda6'), .22 * wp * st(.35, .7, nz(P.u * 4, P.v * 60, 24)))
    c, h, r, m = grout(P, c, h, r, '#160e08', 0, .012, .95, .0013); return c, h + bevel(P, .009, .006), r


@wl('wpatc', 2)
def _():   # a barn mended like a quilt: sixteen patches of boards, each in its own paint and pattern, big stitches along the seams
    n = 4; w = W.S / n; P = Pieces(); g = rng(15); K_ = []
    for j in range(n):
        for i in range(n):
            up = (i + j) % 2; m = [3, 4][int(g.integers(0, 2))]
            for q in range(m):
                o = (q + .5) / m - .5; x, y = (i + .5) * w, (j + .5) * w
                P.rect(x + (o * w if up else 0), y + (0 if up else o * w), w - .012, w / m - .007, ang=np.pi / 2 * up); K_.append(j * n + i)
    q = P.of(K_); c, h, r = wood(P, ('#cda274', '#94663c', '#4c311c'), tone=.2, knots=.35, ring=1.1); cols = ['#c8493a', '#e7dcc0', '#4f8f8a', '#e0a92f', '#7f9f56', '#d9783a', '#efe4cb', '#5a7fa8', '#e3c06a', '#a9443a', '#6fa79a', '#efe4cb', '#efe4cb', '#dc8f3c', '#b9503f', '#86a65c']
    pc = np.stack([col(x) for x in cols])[q]; x, y = (W.X / w) % 1, (W.Y / w) % 1; second = np.stack([col(x) for x in ['#efe4cb', '#c8493a', '#efe4cb', '#c8493a', '#efe4cb', '#efe4cb', '#5a7fa8', '#efe4cb', '#4f8f8a', '#e3c06a', '#efe4cb', '#7f9f56', '#c8493a', '#efe4cb', '#efe4cb', '#e0a92f']])[q]
    kd = np.array([1, 2, 0, 3, 0, 4, 1, 5, 2, 0, 4, 3, 5, 0, 2, 0])[q]; e = .012
    dots = st(.105 + e, .105 - e, np.minimum(np.hypot((x * 3) % 1 - .5, (y * 3) % 1 - .5), 9) * .42 + .0); d2 = st(.30, .27, np.hypot((x * 3) % 1 - .5, (y * 3) % 1 - .5)); str_ = st(.30, .27, np.abs((x * 4) % 1 - .5)); chk = ((np.floor(x * 4) + np.floor(y * 4)) % 2); star_ = fill(star(x * 2 - 1, y * 2 - 1, 5, .62, .30), .02); hrt = fill(.55 - np.hypot((x * 2 - 1) * 1.05, -(y * 2 - 1) * 1.1 + .12 - np.sqrt(np.abs(x * 2 - 1)) * .62 + .10), .02)
    pat = np.select([kd == 1, kd == 2, kd == 3, kd == 4, kd == 5], [d2, str_, chk, star_, hrt], 0.); pn = mix(pc, second, pat)
    br = nz(P.u * 5 + P.a(31) * 50, P.v * 210, 12) - .5; nn = fb(P.u * 5 + P.a(32) * 90, P.v * 16 + P.a(33) * 60, 13, 5); lost = st(.62, .68, nn + .14 * st(.012, 0, P.d) + (P.a(34) - .5) * .10); lip = np.exp(-((lost - .5) / .22) ** 2); pn = mul(pn, .96 + .08 * br + .10 * (P.a(35) - .5)); c = mix(pn, c, lost); c = mul(c, 1 - .22 * lip); h = h + (1 - lost) * .0009
    c, h, r, m = grout(P, c, h, r, '#2a1a10', 0, .010, .95, .0012); h = h + bevel(P, .005, .0035)
    # stitches across the seams between the patches, as thick as string
    S_ = np.zeros((N, N), f32)
    for A, B in ((W.X, W.Y), (W.Y, W.X)): t = (A / w + .5) % 1 - .5; s_ = (B / w * 9) % 1 - .5; sl = s_ + t * 1.6; S_ = np.maximum(S_, st(.17, .10, np.abs(sl)) * st(.060, .050, np.abs(t)))
    c = mix(c, mul(flat('#f0e2bd'), .82 + .3 * nz(W.X * 260, W.Y * 260, 25)), S_ * .96); h = h + .005 * S_; return c, h, mix(r, .8, S_)


def pack(im, path, cap, q=84):
    for k in range(q, 23, -4):
        b = io.BytesIO(); im.save(b, 'webp', quality=k, method=6)
        if len(b.getvalue()) <= cap * 1024: break
    open(path, 'wb').write(b.getvalue()); return f'{len(b.getvalue()) / 1024:.0f}KB(q{k})'


def make(name):
    f, S, cap, capn = WL[name]; begin(S, sum(ord(x) * (i + 3) for i, x in enumerate(name)) % 9973); c, n, g = finish(*f()); P = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).resize((PX, PX), Image.LANCZOS)
    print(name, pack(P(c), f'{OUT}/wl_{name}.webp', cap), pack(P(n), f'{OUT}/wl_{name}_n.webp', capn, 76), flush=True)


if __name__ == '__main__':
    A = sys.argv[1:]; out = None
    if '--sheet' in A: i = A.index('--sheet'); out = A[i + 1]; del A[i:i + 2]
    L = A or list(WL)
    for n in L: make(n)
    if out:
        im = Image.new('RGB', (len(L) * PX, PX * 2))
        for i, n in enumerate(L):
            for j, e in enumerate(('', '_n')): im.paste(Image.open(f'{OUT}/wl_{n}{e}.webp').convert('RGB'), (i * PX, j * PX))
        im.save(out, quality=88)
