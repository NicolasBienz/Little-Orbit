"""The giants: sperm whale, megalodon, crocodile shark, alien swordfish. Same measures, hinges and part numbers as 13m6 (0 body 1 tail 3 flippers 4 eyes 6 lights 7 thin fins 11 bone 12, 13 the jaws in the throat 14 blade;
15 = skin, gums, teeth that go with the lower jaw, ray = how far)."""
from fishparts import *
BIG = lambda hz, jw=.6: [[90, 3, 1.62, (0, 0, 0), 36], [38, 8, 1.35, (0, 0, .12), 36], [62, 3, .62, (0, .0, .33), 38], [42, -4, .66, (0, -.02, .36), 38, jw], [150, 26, 1.5, (0, 0, -.05), 36], [90, 2, .42, (0, 0, .30), 34], [8, 2, .62, (0, -.02, .40), 38, jw], [100, 12, .60, (0, 0, -.32), 36]]

def hull(s, L, rows, cols, px, disp, paint, zs=None, part=0, ray=None, name='hull', v0=0., v1=1., **k):
    """a loft as one patch, half of it (the other half is its mirror). zs: [[u, z], ...] where the rows go (more of them where there's more to see)"""
    zf = spl(zs) if zs else None; full = v0 == 0 and v1 == 1
    def f(e): e.q = L.qz(zf(e.u)) if zf else e.u; e.w = v0 + (v1 - v0) * e.v; return L.pos(e.q, e.w)
    p = s.patch(f, rows, cols, px, part, 0, disp, paint, ray=ray, mirror=True, sym=full, name=name, **k); c = L.R[len(L.R) // 2]; p.out = (0, float((c[1] + c[2]) / 2), float(c[0])); return p
def _sec(c): return (.2969 * np.sqrt(np.maximum(c, 0)) - .126 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1015 * c ** 4) / .1001
def foil(s, LE, TE, th, rows, cols, px, part, id=0, disp=None, paint=None, half=False, mirror=True, up=(0, 1, 0), name='foil', tipk=1.35, camber=0., lods=None, blunt=.0, ray=None, **k):
    """a thick fin: LE(t), TE(t) its front and back edge from root to tip, th(t) half its thickness, up: the thick way. On e: t, c (0 front edge .. 1 back edge), top (the side facing up). half: only one side, the other is its mirror (fins on the middle line)"""
    up = nz(np.array(up, float))
    def f(e):
        t = 1 - (1 - e.u) ** tipk; a = e.v * (PI if half else 2 * PI); c = .5 + .5 * np.cos(a); A, B = LE(t), TE(t); w = B - A; N = nz(np.cross(np.cross(w, up), w)); h = th(t) * (_sec(c) + blunt * c * (1 - c)) * np.where(a <= PI, 1, -1); e.t, e.c, e.top = t, c, a <= PI; P = A + w * c[..., None] + N * (h + camber * np.sin(PI * c) * t)[..., None]
        if half: P[..., 0] = np.where((c > 1 - 1e-9) | (c < 1e-9), 0, P[..., 0])
        return P
    m = np.array([.3, .5]); q = (LE(m) + TE(m)) / 2; p = s.patch(f, rows, cols, px, part, id, disp, paint, ray=ray or (lambda e: 1 - (1 - e.u) ** tipk), mirror=mirror, sym=half, wrap=not half, name=name, lods=lods or [(1, 1), (2, 2), (4, 4), (4 if rows < 14 else 8, 8 if cols > 14 else 4)], **k); p.out = q[0] - up * (0 if not half else 1) * .05; return p
def path3(P): c = cub(P, p=1.); return lambda t: c(t)
def fang(P, D, l, w, bend=None, rows=6, cols=7, flat=1., side=None, sharp=.8, foot=.0):
    """teeth, spikes, claws: roots P (n, 3), pointing along D, as long as l, w thick at the root (flat: how thick the other way), bend (n, 3): where the tips lean to → points for Sea.mesh"""
    P = np.asarray(P, float); n = len(P); D = nz(np.broadcast_to(np.asarray(D, float), P.shape)); l = np.broadcast_to(np.asarray(l, float), (n,)); w = np.broadcast_to(np.asarray(w, float), (n,)); X = np.broadcast_to(np.asarray(side if side is not None else (1, .2, .3), float), P.shape); X = nz(X - D * (X * D).sum(-1, keepdims=True)); Y = np.cross(D, X); b = np.zeros_like(P) if bend is None else np.broadcast_to(np.asarray(bend, float), P.shape)
    t = np.linspace(0, 1, rows); a = np.linspace(0, 2 * PI, cols); r = np.maximum(1 - t ** (1 / sharp), 0) ** .8 * (1 + foot * np.exp(-t * 9)); r[-1] = 0; c = P[:, None] + D[:, None] * (l[:, None] * t)[..., None] + b[:, None] * (t * t)[None, :, None]
    return (c[:, :, None] + X[:, None, None] * (np.cos(a) * r[:, None])[None, ..., None] * w[:, None, None, None] + Y[:, None, None] * (np.sin(a) * r[:, None])[None, ..., None] * (w * flat)[:, None, None, None])[:, :, ::-1]
def ivory(lo='#7a5a34', hi='#f3ead2', tip='#fffdf4', seed=1, crack=.5):
    def f(e): Q = V(e.u * 2, np.cos(e.v * 2 * PI) * .5, np.sin(e.v * 2 * PI) * .5); n = fbm(Q, (3, 9, 9), 3, seed=seed); st = np.abs(np.sin(e.v * 2 * PI * 9 + n * 2)) ** 6; c = mix(hx(lo), hx(hi), ss(-.02, .34, e.u + .10 * n)); c = mix(c, hx(tip), ss(.55, 1, e.u)); c = c * (1 - .16 * crack * st * (1 - e.u) + .10 * n)[..., None]; return c, .16 + .12 * n * n, 0.
    return f
def rings(P, N, r, w=.12):
    """round scars (from squids' suckers) at places P (n, 3), radius r: 0..1 where the ring is, and inside it"""
    def f(Q):
        o = np.zeros(Q.shape[:-1]); i = np.zeros(Q.shape[:-1])
        for p, q in zip(P, r): d = np.linalg.norm(Q - p, axis=-1) / q; an = np.arctan2(Q[..., 1] - p[1], Q[..., 2] - p[2]); o = np.maximum(o, g(d, 1, w) * (.65 + .35 * np.sin(an * 11))); i = np.maximum(i, 1 - ss(.8, 1, d))
        return o, i
    return f
def scratches(Q, lines, w=.0012):
    """old scratches: lines of [(z, y) ...] seen from the side → 0..1"""
    o = np.zeros(Q.shape[:-1])
    for k, P in enumerate(lines): d, t, _ = line(Q[..., 2], Q[..., 1], P); o = np.maximum(o, np.exp(-(d / (w * (1 + .4 * (k % 3)))) ** 2) * np.sin(PI * np.clip(t, .02, .98)) ** .4)
    return o

@creature
def whale():
    s = Sea('whale', 2048, 1.33); s.hinge = (-.066, .222, 0); s.jaw_ao = .55; s.shots = BIG(.2, .55); rng = np.random.RandomState(5)
    L = Loft([[.5012, .0165, .0155, .0006, 2, 2, .5], [.5008, .036, -.003, .013, 2.3, 2.3, .55], [.4990, .066, -.026, .032, 2.5, 2.4, .56], [.4925, .093, -.047, .050, 2.8, 2.5, .57], [.474, .112, -.063, .0625, 3.0, 2.6, .58], [.43, .1235, -.0755, .0700, 3.1, 2.55, .60], [.35, .1265, -.0815, .0750, 3.0, 2.4, .60], [.27, .1245, -.0855, .0800, 2.7, 2.3, .57], [.20, .1215, -.0945, .0870, 2.45, 2.2, .54], [.12, .1205, -.1120, .0970, 2.2, 2.1, .50], [.03, .1205, -.1245, .1030, 2.05, 2.05, .48], [-.05, .1155, -.1215, .1005, 2, 2, .48], [-.14, .1015, -.1040, .0850, 2, 2, .48], [-.24, .0760, -.0740, .0590, 1.9, 1.9, .5], [-.33, .0515, -.0475, .0345, 1.8, 1.8, .5], [-.40, .0315, -.0285, .0200, 1.8, 1.8, .5], [-.440, .0175, -.0155, .0130, 2, 2, .5], [-.458, .004, -.003, .004, 2, 2, .5]])
    jw = spl([[.19, .048], [.23, .037], [.26, .0275], [.31, .0190], [.38, .0150], [.43, .0145], [.445, .0100], [.449, .002]]); TZ = .4385 - np.arange(23) * .0085; TW = jw(TZ) * .66
    rp = np.array([[.07, .03, .45], [.074, -.01, .40], [.05, .10, .47], [.076, .06, .30], [.07, -.045, .33], [.03, .02, .5], [.05, -.03, .488], [.085, .02, .22], [.045, .118, .36], [.02, .09, .497], [.09, .07, .12], [.1, -.02, .06], [.066, .085, .42], [.060, .045, .482]]); rr = np.array([.0085, .0055, .0075, .010, .0045, .0095, .006, .0075, .008, .0055, .009, .007, .0042, .0048]); R_ = rings(rp, None, rr)
    SC = [[tuple(q) for q in (np.array([[a, b], [a - l * .5 + rng.normal(0, .006), b + d * .6 + rng.normal(0, .006)], [a - l, b + d]]))] for a, b, l, d in zip(rng.uniform(-.25, .47, 26), rng.uniform(-.07, .10, 26), rng.uniform(.02, .08, 26), rng.uniform(-.04, .04, 26))] + [[(.48, .06), (.42, .03), (.36, .035)], [(.475, .045), (.41, .016), (.35, .022)], [(.40, -.03), (.33, .01), (.28, .06)], [(.30, .09), (.22, .05), (.10, .06)], [(.29, .078), (.21, .038), (.10, .045)], [(.10, .02), (.0, -.03), (-.08, -.02)], [(.05, .09), (-.06, .05), (-.16, .055)], [(-.1, -.03), (-.2, .0), (-.28, -.01)], [(.49, .0), (.47, -.03), (.44, -.035)], [(.18, .0), (.12, -.04), (.04, -.05)], [(-.18, .04), (-.26, .02), (-.33, .02)]]
    def disp(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; n = fbm(P, 9, 3, seed=3); h = .0022 * n * ss(.5, .2, z)
        # the case of the head: a soft bulge, a long hollow over the mouth, the lip
        h = h + .0045 * g(z, .37, .10) * g(y, .045, .045) - .0050 * g(z, .33, .12) * g(y, -.030, .020) * ss(.02, .05, x); un = ss(-.055, -.075, y) * band(z, .196, .447, .006); w = jw(z) * 1.16 + .002; e.gr = un * (1 - ss(w * .92, w * 1.10, x)); h = h - .0125 * e.gr + .0040 * un * g(x, w + .0065, .0050); e.lipw = un * (1 - ss(w + .004, w + .020, x)) + 0 * z; e.lipw = np.maximum(e.lipw, g(z, .452, .010) * ss(-.03, -.05, y) * (1 - ss(.01, .03, x)) * .8)
        so = 0 * z
        for a, b in zip(TZ, TW): so = np.maximum(so, g(np.hypot(z - a + .001, x - b), 0, .0026))
        e.so = so * e.gr; h = h - .0045 * e.so + .0016 * e.gr * (1 - so) * g(np.abs(x - jw(z) * .66), 0, .004)
        # wrinkled like a prune behind the head: folds that run along it and join up
        k = ss(.245, .16, z) * ss(-.42, -.33, z); wp = P + .012 * V(fbm(P, 11, 2, seed=11), fbm(P, 11, 2, seed=12), fbm(P, 11, 2, seed=13)); fo = np.abs(fbm(wp, (30, 30, 7), 3, .52, seed=7)); fo2 = np.abs(fbm(wp, (58, 58, 15), 2, .5, seed=9)); e.fold = (1 - ss(0, .16, fo)) * k; e.fold2 = (1 - ss(0, .15, fo2)) * k; h = h - .0032 * e.fold - .0013 * e.fold2 + .0012 * k
        e.cr = (1 - ss(0, .09, np.abs(fbm(P, (26, 60, 34), 3, seed=21)))) * (1 - k) * (1 - un); h = h - .0003 * e.cr * ss(.42, .22, z); h = h + .0007 * fbm(P, (40, 9, 40), 3, seed=22) * (1 - k)
        # pleats under the throat; folds behind the mouth's corner; the hump and the knuckles down the back; the keel under the tail
        pl = 0 * z
        for i, c in enumerate((.010, .024, .040)): pl = np.maximum(pl, np.exp(-((x - c - .15 * (.16 - z) * (i - .6)) / .0022) ** 2) * band(z, .085 + .012 * i, .185 - .008 * i, .02))
        e.pl = pl * ss(-.06, -.09, y); h = h - .0035 * e.pl; d, t, sd = line(z, y, [(.232, -.066), (.205, -.071), (.180, -.080), (.160, -.090)]); e.co = np.exp(-(d / .0030) ** 2) * ss(1, .8, t) * ss(0, .1, t); h = h - .0035 * e.co + .0022 * g(d, .009, .006) * ss(.24, .2, z); top = np.exp(-(x / .020) ** 2) * (y > 0)
        for c, H, w_ in ((-.128, .0215, .034), (-.200, .0100, .0135), (-.238, .0088, .0120), (-.274, .0076, .0110), (-.308, .0064, .0100), (-.340, .0050, .0095)): h = h + H * np.exp(-(np.abs(z - c + .3 * w_ * (z > c)) / w_) ** 2.2) * top
        h = h + .010 * g(z, -.350, .034) * np.exp(-(x / .014) ** 2) * (y < 0)
        # the eye's hollow and folds, the rim about the blowhole, sucker rings and old bites
        dE = np.hypot(z - .183, (y + .050) * 1.2); e.eyer = g(dE, .013, .005); h = h + .0038 * g(dE, .021, .008) - .0016 * g(dE, .0135, .003); ri, inn = R_(np.stack([x, y, z], -1)); e.ri, e.rin = ri, inn; h = h + .0008 * ri - .0005 * inn; e.sc = scratches(P, SC, .00075) * ss(.008, .02, x); h = h - .0009 * e.sc; e.pore = fbm(P, 130, 2, seed=31); h = h + .00028 * e.pore; return h
    def paint(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; big = fbm(P, 4.5, 4, seed=41); n = fbm(P, 22, 3, seed=42); c = mix(hx('#393d45'), hx('#69717b'), np.clip(.42 + .80 * big + .32 * n, 0, 1)); c = mix(c, hx('#4b403c'), np.clip(.35 - .9 * fbm(P, 3, 3, seed=43), 0, 1) * .50); c = mix(c, hx('#7f8890'), ss(.05, .45, fbm(P, (10, 26, 10), 4, seed=49)) * .30); c = c * (1 - .16 * ss(.02, .13, y))[..., None]
        fl = ss(.60, .66, 1 - cells(P + .03 * V(fbm(P, 16, 2, seed=5), fbm(P, 16, 2, seed=6), fbm(P, 16, 2, seed=8)), 13, 4)[0] + .22 * fbm(P, 9, 3, seed=44) - .35 * ss(-.06, .06, y)); c = mix(c, hx('#a9acac'), fl * .34)   # peeling skin
        pat = fbm(P + .05 * V(big, n, big), 5.5, 4, seed=47); e.wh = ss(.04, .30, pat + .8 * ss(-.080, -.125, y) * band(z, -.22, .13, .05) - .40 + .22 * g(z, -.10, .07) * ss(-.02, -.09, y) + .40 * g(z, .5, .035)); c = mix(c, hx('#b9b7b1') * (1 + .16 * n)[..., None], e.wh * .60)
        lip = np.clip(e.lipw + .55 * fbm(P, 30, 3, seed=48) * (e.lipw > .02), 0, 1); c = mix(c, hx('#dcd6cd'), ss(.25, .75, lip) * .95); c = mix(c, hx('#cfa9a0'), e.gr * .85); c = mix(c, hx('#e9dcd2'), e.gr * ss(.0, .25, n) * .5); c = mix(c, hx('#7c4a48'), e.so * .9)
        c = c * (1 - .42 * e.fold - .22 * e.fold2 - .10 * e.cr * ss(.42, .22, z) - .45 * e.pl - .5 * e.co)[..., None]; c = mix(c, hx('#878d95'), np.clip(.5 - np.abs(e.fold - .45) * 2, 0, 1) * .16); c = mix(c, hx('#8f959b'), e.eyer * .55); c = mix(c, hx('#bcbfc0'), e.ri * .70); c = mix(c, c * .86, e.rin); c = mix(c, hx('#b4b8b9'), e.sc * (.55 + .45 * ss(-.2, .4, fbm(P, 30, 2, seed=52)))); c = c * (1 + .07 * e.pore)[..., None]
        return c, .36 + .10 * n - .10 * e.gr + .10 * e.wh, 0.
    s.body_ = hull(s, L, 113, 41, (1300, 430), disp, paint, zs=[[0, .5012], [.018, .5006], [.05, .4975], [.11, .478], [.20, .435], [.34, .33], [.48, .20], [.62, .03], [.75, -.14], [.86, -.29], [.95, -.41], [1, -.458]], ao=1.); s.loft = L
    s.eye(.183, -.050, .0088, paint_eye(['#5a3a22', '#1d120c'], pupil=.52, gold='#8a6238', seed=3, pup=(1.25, .8)), out=.50, px=80, lidh=.30, lidw=.55)
    # the blowhole: a crooked slit with fat lips, on the left at the front
    def bf(e): r = e.u; a = e.v * 2 * PI; zz = .4705 + .0155 * r * np.cos(a); xx = .0165 + .0100 * r * np.sin(a) + .003 * np.cos(a) * r; e.px, e.pz = (xx - .0165), zz - .4705; e.r = r; q = L.qz(zz); vv = np.interp(xx, [0, .05], [0, .25]); P = L.pos(q, vv); k = .0035 * (1 - ss(.45, 1, r)) - .0032 * ss(.72, 1, r); P[..., 1] += k; P[..., 0] = xx; return P
    def bd(e): d, t, _ = line(e.pz, e.px, [(-.0085, -.0022), (-.003, .0012), (.003, -.0010), (.0085, .0020)]); e.sl = np.exp(-(d / .0010) ** 2) * ss(0, .1, t) * ss(1, .9, t); return .0022 * np.exp(-((d - .0022) / .0014) ** 2) - .0050 * e.sl + .0006 * np.sin(d * 3600) * np.exp(-d / .004) * (1 - e.r)
    def bp(e): n = fbm(e.P, 60, 3, seed=4); c = mix(hx('#3a3f47'), hx('#5a616b'), .5 + n); return mix(c, hx('#120d0d'), e.sl), .32, 0.
    p = s.patch(bf, 9, 25, (96, 128), 0, 0, bd, bp, wrap=True, name='blow', lods=[(1, 1), (2, 2), (4, 4), None]); p.out = (.0165, 0, .47)
    # the lower jaw: a long thin beam, wide at the back where it hangs on the skull
    J = Loft([[.4490, -.0755, -.0790, .0020, 2, 2, .5], [.4465, -.0725, -.0830, .0075, 2.2, 2, .6], [.437, -.0712, -.0865, .0125, 2.4, 2, .68], [.41, -.0715, -.0890, .0142, 2.6, 2, .70], [.37, -.0725, -.0905, .0150, 2.6, 2, .70], [.32, -.0725, -.0945, .0185, 2.5, 2, .66], [.275, -.0700, -.0985, .0245, 2.4, 2, .62], [.235, -.0660, -.1020, .0345, 2.2, 2, .6], [.195, -.0600, -.1035, .0460, 2, 2, .6], [.155, -.0560, -.1040, .0520, 2, 2, .6]])
    def jr(e): z = e.z if hasattr(e, 'z') else e.P[..., 2]; return ss(.165, .245, z)
    def jd(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; n = fbm(P, 40, 3, seed=61); so = 0 * z
        for a, b in zip(TZ, TW): so = np.maximum(so, g(np.hypot(z - a, x - b), .0036, .0016) * 1.)
        e.top = ss(-.0785, -.0745, y); e.gum = so * e.top; d = np.abs(fbm(P, (60, 60, 20), 3, seed=62)); e.fo = (1 - ss(0, .14, d)); return .0012 * e.gum + .0006 * n - .0011 * e.fo * (1 - e.top) - .0016 * g(x, 0, .0022) * e.top * ss(.2, .3, z)
    def jp(e): n = fbm(e.P, 24, 3, seed=63); c = mix(hx('#454a52'), hx('#6a7078'), .5 + .8 * n); w = ss(.0, .35, e.top + .5 * n * (e.top > 0) + .25 * ss(-.092, -.080, e.y) * ss(.25, .32, e.z)); c = mix(c, hx('#d9cfc6'), w); c = mix(c, hx('#c99a92'), e.gum * .55 + .35 * g(np.abs(e.x), 0, .006) * e.top); c = c * (1 - .3 * e.fo * (1 - w))[..., None]; return c, .30, 0.
    p = hull(s, J, 45, 25, (420, 150), jd, jp, part=15, ray=lambda e: ss(.165, .245, J.c(e.u)[..., 0]), name='jaw', zs=None)
    sw = s.swatch(ivory('#8a6a44', '#efe4c8', '#fffaf0', 3), (56, 48)); n = len(TZ); sz = 1 - .35 * ss(12, 23, np.arange(n)) - .35 * (np.arange(n) == 0) + rng.uniform(-.10, .10, n); s.mesh(fang(np.stack([TW, np.interp(TZ, J.z[::-1], J.c(J.q)[::-1, 1]) - .0030, TZ], -1), np.stack([.22 + 0 * TZ, 1 + 0 * TZ, -.10 + 0 * TZ], -1), .0165 * sz, .0034 * (.8 + .2 * sz), bend=np.stack([-.0012 + 0 * TZ, 0 * TZ, -.0030 + 0 * TZ], -1), rows=6, cols=7, sharp=.72), uv=_uv(6, 7), use=sw, part=15, ray=1., mirror=True, wrap=True, lods=[(1, 1), (2, 2), (5, 3), None], name='teeth')
    # paddles: finger bones show through, creases at the root
    fLE = path3([[.074, -.078, .142], [.105, -.096, .138], [.140, -.114, .118], [.166, -.126, .088], [.1755, -.131, .060]]); fTE = path3([[.078, -.092, .058], [.104, -.105, .036], [.135, -.120, .022], [.160, -.129, .030], [.1755, -.1315, .058]])
    def fd(e): k = np.cos(e.c * PI * 5) * .5 + .5; return .0009 * k * ss(.25, .5, e.t) * ss(1, .8, e.t) + .0016 * fbm(e.P, 25, 3, seed=71) - .0018 * (1 - ss(0, .14, np.abs(fbm(e.P, (24, 40, 60), 3, seed=72)))) * ss(.55, 0, e.t)
    def fp(e): n = fbm(e.P, 18, 3, seed=73); c = mix(hx('#30343c'), hx('#565d67'), .40 + .9 * n); c = mix(c, hx('#9da1a3'), ss(.86, 1, e.c) * .4 + ss(.2, .5, fbm(e.P, 40, 3, seed=74)) * .25); return c, .36, 0.
    foil(s, fLE, fTE, lambda t: .0125 * (1 - .75 * t) + .0006, 21, 21, (190, 230), 3, 0, fd, fp, name='flipper', up=(.35, 1, 0))
    # the flukes: broad, swept, a deep notch in the middle
    lLE = path3([[0, .001, -.394], [.030, .0, -.411], [.075, -.001, -.436], [.120, -.001, -.470], [.150, 0, -.503], [.1605, 0, -.5215]]); lTE = path3([[0, .001, -.4735], [.010, .0, -.4865], [.040, 0, -.4945], [.085, 0, -.4990], [.130, 0, -.5110], [.1605, 0, -.5225]])
    def ld(e): r = np.abs(fbm(e.P, (60, 60, 24), 3, seed=81)); e.fo = 1 - ss(0, .13, r); return -.0008 * e.fo + .0014 * fbm(e.P, 14, 3, seed=82) + .0016 * g(np.abs(e.x), 0, .010) * ss(1, .5, e.c)
    def lp(e): n = fbm(e.P, 14, 4, seed=83); c = mix(hx('#30353d'), hx('#555c66'), .42 + .8 * n); w = ss(.12, .30, fbm(e.P, 16, 4, seed=84) + (.10 if True else 0) * np.where(e.top, 0, 1.)); c = mix(c, hx('#bdbcb6'), w * .55 * np.where(e.top, .5, 1)); c = mix(c, hx('#a6aaab'), ss(.93, 1, e.c) * .45); c = c * (1 - .25 * e.fo)[..., None]; return c, .34, 0.
    foil(s, lLE, lTE, lambda t: .0135 * (1 - t) ** .8 + .0011, 21, 25, (260, 280), 1, 0, ld, lp, name='fluke', tipk=1.25)
    # barnacles on the lip's front, the brow and the flippers' edges
    bz = []
    for c0, k, sp in (((.028, -.047, .489), 9, .007), ((.040, .104, .470), 7, .008), ((.066, -.052, .36), 7, .007), ((.055, .06, .485), 5, .007)):
        for i in range(k): bz.append(np.array(c0) + rng.normal(0, sp * .55, 3))
    Q = []
    for i, b in enumerate(bz):
        q = L.qz(b[2]); yy = b[1]; x0 = float(L.side(np.array(b[2]), np.array(yy))[0]); e_ = 2e-3; dz = (float(L.side(np.array(b[2] + e_), np.array(yy))[0]) - float(L.side(np.array(b[2] - e_), np.array(yy))[0])) / (2 * e_); dy = (float(L.side(np.array(b[2]), np.array(yy + e_))[0]) - float(L.side(np.array(b[2]), np.array(yy - e_))[0])) / (2 * e_); N = nz(np.array([1, -dy, -dz])); r = rng.uniform(.0014, .0027); Q.append(cone(np.array([x0, yy, b[2]]) - N * .0006, N, r, r * rng.uniform(.7, 1.1), rng))
    bs = s.swatch(barn(), (40, 48)); s.mesh(np.stack(Q), uv=_uv(5, 13), use=bs, part=0, mirror=True, wrap=True, lods=[(1, 1), (2, 3), None, None], name='barnacles'); return s
def _uv(r, c): return np.stack(np.meshgrid(np.linspace(0, 1, r), np.linspace(0, 1, c), indexing='ij'), -1)
def cone(p, N, r, h, rng, cols=13):
    """a barnacle: a little volcano with ribs → (5, cols, 3)"""
    X = nz(np.cross(N, [.3, 1, .2])); Y = np.cross(N, X); a = np.linspace(0, 2 * PI, cols); k = 1 + .07 * np.cos(a * 6 + rng.uniform(0, 6)) + .06 * np.cos(a * 2 + rng.uniform(0, 6)); P = []
    for t, q in ((0, 1.25), (.55, .80), (1, .46), (.90, .34), (.35, .05)): P.append(p + N * h * t + (X * np.cos(a)[:, None] + Y * np.sin(a)[:, None]) * (r * q * (k if q > .4 else 1 + 0 * a))[:, None])
    return np.stack(P)[:, ::-1]
def barn(c0='#b9b2a2', c1='#e6e0d2'):
    def f(e): st = .5 + .5 * np.cos(e.v * 2 * PI * 12); c = mix(hx(c0), hx(c1), st * .6 + .3 * fbm(V(e.u, e.v, 0 * e.u), 20, 2, seed=3)); c = mix(c, hx('#2a2320'), ss(.72, .95, e.u)); c = mix(c, hx('#6e6a5c'), 1 - ss(0, .15, e.u)); return c, .7, 0.
    return f
