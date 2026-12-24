"""The giant squid and its cousin from elsewhere: mantle, fins, head, beak, funnel; the skin of the arms and one sucker (pictures '@arm', '@suck': the game builds the arms itself, 13m6 gntSuck, along chains of points)."""
from giants import *
from giants import _burn, _uv

def _squid(id, al):
    s = Sea(id, 2048, 1.18); s.shots = [[90, 4, 1.35, (0, 0, .08), 36], [38, 14, 1.2, (0, 0, .10), 36], [66, 4, .46, (0, 0, -.22), 38], [150, 6, .50, (0, 0, -.26), 38], [35, 40, 1.2, (0, 0, .12), 36], [90, 2, .34, (.0, 0, -.24), 34], [110, -28, .6, (0, -.02, -.12), 38], [90, 70, .8, (0, 0, .28), 38]]; s.hinge = (-.004, -.316, 0); rng = np.random.RandomState(12 + al)
    L = Loft([[.5010, .0012, .0004, .0006], [.4920, .0090, -.0080, .0090], [.4620, .0250, -.0245, .0265], [.4200, .0425, -.0420, .0450], [.3600, .0635, -.0630, .0670], [.2800, .0855, -.0845, .0890], [.1800, .1005, -.0995, .1045], [.0800, .1080, -.1070, .1120], [-.0200, .1075, -.1065, .1115], [-.1000, .1005, -.0995, .1045], [-.1500, .0925, -.0915, .0965], [-.1720, .0870, -.0860, .0905]]); top = L
    H = Loft([[-.1100, .056, -.056, .058], [-.1500, .060, -.058, .061], [-.1800, .0575, -.0555, .0585], [-.2050, .0625, -.0600, .0680], [-.2350, .0680, -.0635, .0770], [-.2620, .0675, -.0635, .0775], [-.2880, .0610, -.0590, .0690], [-.3100, .0520, -.0505, .0560], [-.3260, .0400, -.0395, .0420], [-.3330, .0240, -.0240, .0250], [-.3345, .003, -.003, .003]])
    if al: PE, DK, MD, SP = hx('#3a2a63'), hx('#0b0716'), hx('#241542'), hx('#38d8d0')
    else: PE, DK, MD, SP = hx('#efd6c6'), hx('#5e0f14'), hx('#a32a24'), hx('#fff4ea')
    def skin(P, y, k=1.):
        """chromatophores over pearl: → colour, how much is covered"""
        big = fbm(P, 5, 4, seed=41); n = fbm(P, 24, 4, .55, seed=42); fl = fbm(P + .02 * V(big, n, big), (13, 13, 7), 5, .58, seed=43)
        if al: c = mix(DK, MD, np.clip(.5 + .9 * big + .5 * n, 0, 1)); c = mix(c, PE, ss(.15, .6, n + .4 * big) * .5); d1, _, i1 = cells(P, 105, 7); c = mix(c, hx('#6a4fb0'), (1 - ss(.12, .30, d1)) * (i1 > .5) * .7); return c, big, n, fl
        cv = np.clip(ss(-.22, .02, fl + .55 * y * 4 + .10) , 0, 1); d1, _, i1 = cells(P, 120, 7); d2, _, i2 = cells(P, 64, 8); dots = np.maximum((1 - ss(.26, .44, d1)) * (i1 > .15), (1 - ss(.20, .34, d2)) * (i2 > .4)); c = mix(MD, DK, np.clip(.40 + .9 * big + .7 * n, 0, 1)); base = mix(PE, hx('#e09a8a'), np.clip(.45 + n, 0, 1) * .55); base = mix(base, MD, dots * (.35 + .4 * ss(-.4, .1, fl))); c = mix(base, mix(c, DK, dots * .4), cv * .93); return c, big, n, cv
    def f_(e):
        # the rim of the mantle: longer on the back, cut out over the funnel
        q = L.qz(spl([[0, .5010], [.05, .490], [.16, .440], [.38, .300], [.66, .080], [.90, -.110], [1, -.1720]])(e.u)); P = L.pos(q, e.v); k = ss(-.08, -.172, P[..., 2]); P[..., 2] -= k * (.020 * np.exp(-(e.v / .13) ** 2) - .014 * np.exp(-((1 - e.v) / .16) ** 2)); e.q, e.w = q, e.v; return P
    def disp(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; n = fbm(P, 16, 3, seed=3); h = .0012 * n; wr = np.abs(fbm(P, (30, 30, 9), 3, .5, seed=5)); e.wr = 1 - ss(0, .13, wr); h = h - .0011 * e.wr * ss(.45, .30, z); h = h + .0035 * g(z, -.160, .014) - .0018 * g(z, -.128, .010); rg = np.abs(fbm(P, (55, 55, 22), 2, seed=6)); h = h - .0004 * (1 - ss(0, .15, rg)); e.gl = 0 * z
        if al:   # ribs along it, organs shining through, warts
            a = np.arctan2(y, x); k = np.maximum(0, np.cos(a * 6 + .25 * np.sin(z * 18))) ** 5 * ss(.46, .36, z) * ss(-.15, -.02, z); h = h + .0062 * k; e.rib = k; d1, d2, i, _w = cells(P + .02 * V(n, n, 0 * n), (15, 15, 10), 4, vec=True); org = (1 - ss(.18, .42, d1)) * (i > .55); h = h + .0042 * org; e.org = org; v = 1 - ss(0, .050, np.abs(fbm(P + .012 * V(n, n, n), 9, 3, seed=9))); e.v_ = v; h = h + .0012 * v; w1, _, wi = cells(P, 60, 14); h = h + .0016 * (1 - ss(.1, .35, w1)) * (wi > .6)
        else: h = h + .0016 * np.exp(-(x / .006) ** 2) * (y > 0) * ss(.45, .3, z)
        return h
    def paint(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; c, big, n, cv = skin(P, y); c = c * (1 - .22 * e.wr)[..., None]
        if al:
            c = mix(c, hx('#5a3fa0'), e.rib * .5); gw = np.clip(e.org * (.55 + .6 * n) + e.v_ * .55 * ss(-.17, .0, z), 0, 1); c = mix(c, hx('#a487ff'), np.clip(gw * 1.1, 0, 1) * .85); c1, _, i1 = cells(P, 34, 15); cy = (1 - ss(.08, .20, c1)) * (i1 > .62); c = mix(c, SP, cy * .9); return c, .17, np.where(gw > .08, .5 + .5 * gw, .30)
        st = ss(.30, .55, fbm(P, (60, 60, 5), 3, seed=46)); c = mix(c, PE, st * .30); c = mix(c, hx('#4a0a10'), g(z, -.168, .006) * .6); return c, .20 + .10 * (1 - cv), .16 + .26 * (1 - cv)
    p = s.patch(f_, 73, 37, (900, 430), 0, 0, disp, paint, mirror=True, sym=True, name='mantle'); p.out = (0, 0, .1); s.body_ = p; s.loft = L
    # its rim rolls in; dark inside
    def rf(e): t = e.u; k = np.exp(-(e.v / .13) ** 2) * .020 - np.exp(-((1 - e.v) / .16) ** 2) * .014; zz = np.interp(t, [0, .25, .5, 1], [-.1705, -.1760, -.1700, -.1300]) - k; r = np.interp(t, [0, .25, .5, 1], [1.0, .955, .88, .84]); P = L.pos(np.ones_like(t), e.v); return V(P[..., 0] * r, P[..., 1] * r, zz)
    def rp(e): c, *_ = skin(e.P, e.y); return mix(c, hx('#16060a') if not al else hx('#050309'), ss(.25, .7, e.u)), .25, 0.
    p = s.patch(rf, 6, 37, (40, 300), 0, 0, None, rp, mirror=True, sym=True, name='rim', lods=[(1, 1), (5, 2), (5, 4), (5, 9)]); p.out = (0, 0, -.1)
    # the head: thick folds at the neck, swollen round the eyes, spreading into the arms
    EY = [(-.246, .008, .0285)] if not al else [(-.243, .020, .0245), (-.2700, -.0220, .0150), (-.2780, .0370, .0115)]
    def hd(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; a = np.arctan2(y, x); n = fbm(P, 26, 3, seed=7); h = .0010 * n; cr = np.maximum(0, np.cos(a * 4 + .6)) ** 3 * g(z, -.186, .020); h = h + .0050 * cr; e.ed = np.min([np.hypot(z - b, y - c) / r for b, c, r in EY], 0); h = h + .0055 * np.exp(-((e.ed - 1.32) / .22) ** 2) - .0030 * (1 - ss(.9, 1.2, e.ed)); wr = np.abs(fbm(P, (60, 60, 26), 3, seed=8)); e.wr = 1 - ss(0, .13, wr); h = h - .0009 * e.wr; h = h + .0055 * np.abs(np.cos(a * 4)) ** 2 * ss(-.285, -.315, z); return h
    def hp(e):
        P, x, y, z = e.P, np.abs(e.x), e.y, e.z; c, big, n, cv = skin(P, y); c = c * (1 - .25 * e.wr)[..., None]
        if al: gw = (1 - ss(0, .05, np.abs(fbm(P, 16, 3, seed=9)))) * .6; c = mix(c, hx('#a487ff'), gw * .8); c = mix(c, hx('#06030c'), (1 - ss(1.0, 1.4, e.ed)) * .7); return c, .17, np.where(gw > .08, .5 + .5 * gw, .3)
        c = mix(c, hx('#f3e0d2'), np.exp(-((e.ed - 1.25) / .16) ** 2) * .7); c = mix(c, hx('#3c0a10'), np.exp(-((e.ed - 1.75) / .30) ** 2) * .45); return c, .20, .2
    p = hull(s, H, 45, 37, (300, 420), hd, hp, zs=[[0, -.1100], [.18, -.165], [.72, -.290], [.92, -.329], [1, -.3345]], name='head')
    for k, (z, y, r) in enumerate(EY):
        q = _burn(paint_eye(['#c9b0ff', '#4a1fb8'], ring='#0a0418', pupil=.56, gold='#ffffff', seed=5 + k, pup=(1.35, .42), fib=.9)) if al else paint_eye(['#f3e2ae', '#a8742c'], ring='#1a0f0a', pupil=.54, gold='#fff6d6', seed=4, fib=1.0); s.eye(z, y, r, q, L=H, body=p, out=.62, px=110 if k == 0 else 60, lidh=.16, lidw=.34, rows=9 if k == 0 else 7, cols=25 if k == 0 else 17, lidrows=6)
    # the funnel it swims with, the beak inside its ring of lips
    T = cub(np.array([[-.071, -.112, .024], [-.082, -.150, .0295], [-.0845, -.195, .0265], [-.080, -.235, .0215], [-.0775, -.250, .0205], [-.0775, -.2520, .0180], [-.079, -.245, .0160], [-.083, -.210, .0150]]))
    def ff(e): q = T(e.u); a = e.v * 2 * PI; return V(q[..., 2] * np.cos(a) * 1.12, q[..., 0] + q[..., 2] * np.sin(a) * .92, q[..., 1])
    def fpt(e): c, big, n, cv = skin(e.P, e.y + .05); c = mix(c, PE, .35); c = mix(c, hx('#14060a'), ss(.66, .9, e.u)); return c, .2, .2 * (e.u < .6)
    p = s.patch(ff, 19, 21, (150, 130), 0, 0, lambda e: .0012 * np.cos(e.v * 2 * PI * 7) * ss(.3, .6, e.u) * ss(.75, .62, e.u) + .0008 * fbm(e.P, 40, 3, seed=5), fpt, wrap=True, name='funnel', lods=[(1, 1), (2, 2), (6, 4), None]); p.out = (0, -.082, -.17)
    def lf(e): r = np.interp(e.u, [0, .35, .7, 1], [.036, .028, .021, .010]) * (1 + .09 * np.cos(e.v * 2 * PI * 7) * (e.u < .6)); a = e.v * 2 * PI; return V(r * np.cos(a), r * np.sin(a) - .002, np.interp(e.u, [0, .35, .7, 1], [-.322, -.341, -.337, -.318]))
    p = s.patch(lf, 8, 29, (60, 170), 0, 0, lambda e: .0016 * np.cos(e.v * 2 * PI * 30) * ss(.1, .4, e.u), lambda e: (mix(mix(hx('#d98a80') if not al else hx('#4a2a78'), hx('#8a2a2c') if not al else hx('#160a2a'), .5 + .5 * np.cos(e.v * 2 * PI * 30)), hx('#1a0408'), ss(.6, 1, e.u)), .18, 0.), wrap=True, name='lips', lods=[(1, 1), (7, 2), (7, 4), None]); p.out = (0, 0, -.31)
    def beak(sg):
        def f(e): t = e.u; a = (e.v - .5) * PI * 1.25; r = (.0225 if sg > 0 else .0185) * (1 - t ** 1.5) + .0006; zz = -.314 - (.047 if sg > 0 else .038) * t; yb = sg * .004 - sg * (.020 if sg > 0 else .006) * t ** 2.2; return V(r * np.sin(a) * .86, yb + sg * (r * np.cos(a) * .95), zz)
        return f
    for sg in (1, -1): p = s.patch(beak(sg), 11, 13, (90, 70), 15 if sg > 0 else 5, 0, lambda e: .0003 * np.cos(e.u * 2 * PI * 9 + 2 * fbm(e.P, 30, 2, seed=3)) + .0012 * np.exp(-((e.v - .5) / .06) ** 2), lambda e: (mix(mix(hx('#140807'), hx('#4a2413'), np.clip(.4 + fbm(e.P, 60, 3, seed=5), 0, 1)), hx('#c98a3e'), np.maximum(ss(.10, .0, np.minimum(e.v, 1 - e.v)), ss(.9, 1, e.u)) * .6), .14, 0.), ray=lambda e: 1., name='beak', lods=[(1, 1), (2, 2), (5, 4), None], ao=.6); p.out = (0, sg * -.004, -.33)
    # fins: soft, striped with muscle, thin at the edge
    wd = spl([[0, .004], [.12, .070], [.32, .145], [.55, .158], [.80, .100], [1, .010]]) if not al else spl([[0, .004], [.10, .080], [.30, .175], [.55, .212], [.80, .150], [1, .010]])
    def FF(s_, t): z = .462 - .315 * s_; x0 = L.side(z, 0 * z)[0] * .96; w = wd(s_) * (1 + (.13 * np.abs(np.sin(s_ * PI * 9)) if al else 0)); return V(x0 + w * t, .006 * np.sin(t * PI) - .020 * t * t, z - (.02 + .062 * s_) * t)
    def fp(e):
        P = e.P; c, big, n, cv = skin(P * 1., 0 * e.t + .01); st = .5 + .5 * np.cos(e.v * 2 * PI * 46 + 3 * n); c = c * (1 - .12 * st)[..., None]
        if al: v = 1 - ss(0, .06, np.abs(fbm(P, 14, 3, seed=9))); c = mix(c, hx('#7a5ae0'), v * .55 * e.t + ss(.90, 1, e.t) * .7); c = mix(c, hx('#38d8d0'), (1 - ss(.10, .22, cells(P, 40, 15)[0])) * .5 * e.t); return c, .2, .30 + .45 * e.t
        return mix(c, PE, ss(.75, 1, e.t) * .55), .22, .22 + .5 * ss(.2, 1, e.t)
    s.fin(FF, 25, (300, 210), 7, 0, 9, fp, spiny=0, edge=.004 if not al else .05, ridge=.0007, branch=2., seg=0, thin=.6, mirror=True, name='fin', lods=[(1, 1), (2, 2), (4, 4), (8, 8)])
    if al:   # thorns: a crown behind the head, a row along each rib
        th = s.swatch(ivory('#1a1030', '#6a52b8', '#d8ccff', 9, 1.2), (72, 60)); a = np.arange(5) / 4 * PI - PI / 2 + .0; P = np.stack([np.cos(a) * .090, np.sin(a) * .088, -.150 + 0 * a], -1); D = np.stack([np.cos(a) * .80, np.sin(a) * .80, -.55 + 0 * a], -1); s.mesh(fang(P, D, .066, .0100, bend=np.stack([0 * a, 0 * a, -.016 + 0 * a], -1), rows=9, cols=9, foot=.8), uv=_uv(9, 9), use=th, part=11, ray=.5, mirror=True, wrap=True, lods=[(1, 1), (2, 2), (4, 4), (8, 4)], name='crown')
        Q, R = [], []
        for ang in (0., PI / 3, -PI / 3):
            for zz in np.arange(.30, -.09, -.052): q = L.qz(zz); v = .5 - ang / PI; pp = L.pos(np.array(q), np.array(np.clip(v, 0, 1))); Q.append(pp); R.append([np.cos(ang), np.sin(ang), -.7])
        s.mesh(fang(np.array(Q), np.array(R), .020, .0052, bend=(0, 0, -.006), rows=7, cols=7, foot=.8), uv=_uv(7, 7), use=th, part=11, ray=.5, mirror=True, wrap=True, lods=[(1, 1), (2, 2), (6, 3), None], name='thorns')
        ltp = s.swatch(lambda e: (mix(hx('#f4fffe'), hx('#1fc8c8'), ss(.0, .8, e.u)), .08, 0.), (24, 16)); al_ = np.linspace(0, PI * .5, 5); be = np.linspace(0, 2 * PI, 9)
        for i in range(9): z = .36 - i * .054; v = .5 + .28 * np.sin(i * 2.4); q = L.qz(z); p0 = L.pos(np.array(q), np.array(v)); N = nz(np.array([p0[0], p0[1], .02])); X = nz(np.cross(N, [0, 0, 1.])); Y = np.cross(N, X); s.mesh((p0 + N * (.0050 * np.cos(al_)[:, None, None] - .001) + .0068 * np.sin(al_)[:, None, None] * (np.sin(be)[None, :, None] * X * 1. + np.cos(be)[None, :, None] * Y * 1.5))[:, ::1], uv=_uv(5, 9), use=ltp, part=6, id=i, ray=1., mirror=True, wrap=True, lods=[(1, 1), (2, 2), (4, 4), None], name='light')
    # what the game wraps round the arms: along u (root .. tip) and round v (0 = the side with the suckers), and one sucker from its foot to its middle
    def ap(e):
        t = e.u; a = e.v * 2 * PI; P = V(np.cos(a) * .020, np.sin(a) * .020, t * .62 + 3.); c, big, n, cv = skin(P * 1., .05 * -np.cos(a)); inn = ss(.45, .85, np.cos(a)); st = .5 + .5 * np.cos(t * 2 * PI * 60 + 2 * n)
        if al: v = 1 - ss(0, .07, np.abs(fbm(P, 20, 3, seed=9))); gw = v * (1 - inn) * .75; c = mix(c, hx('#a487ff'), gw * .8); bd = ss(.80, .95, np.sin(t * 2 * PI * 11)) * (1 - inn); c = mix(c, SP, bd * .8); gw = np.maximum(gw, bd * .7); c = mix(c, hx('#5a3a90'), inn * .6) * (1 - .2 * st * inn)[..., None]; return c, .18, np.where(gw > .08, .5 + .5 * gw, .3)
        c = mix(c, mix(hx('#f2ddd0'), hx('#e3a79a'), np.clip(.4 + n, 0, 1)), inn * .85); c = c * (1 - .18 * st * inn)[..., None]; return c, .2, .2
    s.swatch(ap, (560, 96), disp=lambda e: .0005 * np.cos(e.u * 2 * PI * 60) * ss(.3, .8, np.cos(e.v * 2 * PI)) - .0006 * (1 - ss(0, .14, np.abs(fbm(V(np.cos(e.v * 2 * PI) * .02, np.sin(e.v * 2 * PI) * .02, e.u * .62), (80, 80, 30), 3, seed=8)))), name='@arm')
    def sk(e):
        t = e.u; th = .5 + .5 * np.cos(e.v * 2 * PI * 16); ring = band(t, .62, .80, .03); c = mix(hx('#e7b7a8') if not al else hx('#3a2468'), hx('#fbeee4') if not al else hx('#8f74e0'), ss(.1, .6, t)); c = mix(c, (hx('#c79a52') if not al else hx('#c9b8ff')) * 1., ring); c = mix(c, hx('#fff6e0'), ring * ss(.55, .9, th)); c = mix(c, hx('#5a1c1c') if not al else hx('#0a0418'), ss(.82, .97, t)); return c, .16, np.where((ring > .3) & bool(al), .5 + .42 * ring, 0.)
    s.swatch(sk, (48, 72), disp=lambda e: .0006 * np.cos(e.v * 2 * PI * 16) * band(e.u, .62, .80, .03), name='@suck'); s.swatch(ivory('#2a1a3c' if al else '#7a4a2a', '#b8a4e8' if al else '#e8d0a0', '#ffffff', 4), (40, 24), name='@hook'); return s
@creature
def squid(): return _squid('squid', 0)
@creature
def asquid(): return _squid('asquid', 1)
