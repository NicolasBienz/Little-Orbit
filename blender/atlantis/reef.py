"""The small fish of the reef."""
from fishparts import *

@creature
def clown():
    s = Sea('clown', 768); O, O2, K, W = hx('#ff7a12'), hx('#ffa32e'), hx('#0e0b0f'), hx('#f7f8f4')
    L = Loft([[.496, -.010, -.028, .020, 2, 2, .5], [.487, .018, -.050, .036, 2, 2, .48], [.464, .058, -.078, .053, 2, 2, .47], [.42, .106, -.110, .070, 2, 2, .48], [.35, .150, -.143, .085, 1.95, 2, .49], [.25, .182, -.170, .094, 1.9, 2, .5], [.11, .196, -.187, .097, 1.85, 1.95, .5], [-.05, .177, -.173, .084, 1.85, 1.9, .5], [-.18, .130, -.128, .058, 1.9, 1.9, .5], [-.28, .087, -.085, .035, 2, 2, .5], [-.335, .074, -.072, .020], [-.362, .072, -.070, .005]])
    top, bot = spl(L.R[:, [0, 1]]), spl(L.R[:, [0, 2]]); EZ, EY, ER = .378, .042, .034
    G1 = [[.300, .105], [.262, .070], [.247, .015], [.258, -.050], [.300, -.098], [.350, -.118]]; G0 = [[.340, .075], [.318, .02], [.322, -.045], [.365, -.085]]; LL = [[.27, .085], [.12, .110], [-.05, .095], [-.18, .055], [-.36, .0]]
    def bars(z, y):
        """the three white bars: how white, how black (their edges)"""
        a = z + y * y * 1.6 + .006 * np.sin(y * 42); d1 = np.abs(a - .262) - .037 * (1 - .25 * ss(.05, .16, np.abs(y))); c2 = .030 + .055 * np.exp(-((y + .015) / .055) ** 2) * (z > .0) + .010 * np.sin(y * 25); d2 = np.where(z > -.02, z - c2 - .030, -(z + .055 + .012 * np.cos(y * 20))); d3 = np.abs(z + .318 + y * y * 1.2) - .023
        d = np.minimum(np.minimum(d1, d2), d3); return 1 - ss(-.0035, .0025, d), (1 - ss(.010, .0145, d + .002 * np.sin(y * 60 + z * 40)))
    def disp(e):
        z, y = e.z, e.y; n = fbm(e.P, 14, 3, seed=4); h, sl, x, t = plate(z, y, G1, .0065, .0055); h0, s0, x0, _ = plate(z, y, G0, .0030, .0012, back=.02); e.sl, e.gx = sl, x; dE = np.hypot(z - EZ, y - EY); h = h + h0 + .004 * rim(dE, ER * 1.45, .012) - .004 * g(dE, 0, ER * 1.1); hn, e.no = nostril(z, y, .440, .035, .0055); h = h + hn
        hs, e.id, e.la, e.lb, e.ed = shingle(L, e, 21, 1.0, 3, .055); body_ = ss(.004, -.012, x) * (1 - .6 * ss(-.28, -.36, z)); chk = ss(.02, .05, x0) * 0 + ss(.36, .30, z) * .35; e.sc = np.maximum(body_, chk * (1 - ss(-.004, .01, -x)) * .8); h = h + hs * e.sc; d, tl, _ = line(z, y, LL); e.ll = g(d, 0, .0035) * body_; h = h - .0012 * e.ll; h = h + .0010 * n * (1 - e.sc) + .0012 * fbm(e.P, 60, 2, seed=8) * (1 - e.sc); return h
    def paint(e):
        z, y = e.z, e.y; w, k = bars(z, y); n = fbm(e.P, 7, 4, seed=2); c = mix(O, O2, np.clip(.45 + .5 * n - (y - .02) * 3.2, 0, 1)); c = mix(c, hx('#e24a06'), ss(.02, .17, y) * .75); c = mix(c, hx('#ffc05a'), g(np.hypot(z - .45, y + .02), 0, .05) * .5); c = c * (1 + .10 * (e.id - .5) * e.sc + .13 * (e.la - .5) * e.sc)[..., None]; c = mix(c, c * .62, e.sc * (1 - ss(0, .14, e.ed)) * .75)
        wc = W * (1 - .10 * e.sc * (1 - ss(0, .15, e.ed)))[..., None]; wc = mix(wc, hx('#b9d3e6'), ss(.3, .9, np.abs(fbm(e.P, 9, 3, seed=6))) * .5); c = mix(c, K, k); c = mix(c, wc, w); c = mix(c, hx('#7a2606'), e.sl * .8 * (1 - w)); c = mix(c, hx('#6b5a55'), e.sl * .6 * w); c = mix(c, hx('#5a1c06'), e.no * .8); c = mix(c, hx('#ffb27a'), e.lipk * .55); c = mix(c, hx('#5a1410'), e.inn); c = mix(c, hx('#2b0606'), e.inn * e.deep); return c, .34 + .16 * n * .5 + .10 * e.sl, e.sc * .10
    b = s.body(L, 57, 25, (600, 250), dict(zc=.452, gap=.0036, lip=.0078, front=.55, bulge=.75, deep=.05, fold=.45), disp, paint, ao=1.)
    s.eye(EZ, EY, ER, paint_eye(['#ff9a2a', '#7a2c08'], pupil=.56, gold='#ffd27a', seed=2), out=.52, px=84, lidh=.17, lidw=.30)
    def fc(e, dark=.80, bar=True):
        P = e.P; w, k = bars(e.rz, P[..., 1] * 0 + (.19 if e.p.id == 1 else -.19)) if bar else (0 * e.t, 0 * e.t); c = mix(hx('#ff8a1e'), hx('#ffb347'), e.t * .9); c = mix(c, hx('#e8590a'), e.ray * .55); c = mix(c, K, k); c = mix(c, W, w * (1 - .4 * e.t)); c = mix(c, K, ss(dark, dark + .07, e.t + .012 * np.sin(e.k * 2.1))); c = mix(c, hx('#a8c4d8'), ss(.975, 1., e.t) * .5); return c, .42, .50 * (1 - .5 * ss(dark, dark + .07, e.t))
    s.fin(ridgefin(top, [[.265, .022], [.22, .080], [.13, .088], [.03, .074], [-.045, .054], [-.10, .088], [-.17, .120], [-.235, .108], [-.278, .046]], lean=.5, curl=.45), 25, (300, 74), 2, 1, 6, fc, spiny=11, ripple=.003, name='dorsal'); s.fin(ridgefin(bot, [[-.055, .022], [-.10, .072], [-.17, .092], [-.235, .080], [-.272, .036]], lean=.6, dir=-1, curl=.5), 15, (180, 70), 2, 2, 6, fc, spiny=2, ripple=.003, name='anal')
    s.fin(fan([(0, -.060, -.352), (0, .062, -.352)], (0, 0, -1), (0, 1, 0), [[0, -34], [.5, 0], [1, 34]], [[0, .115], [.25, .145], [.5, .150], [.75, .145], [1, .115]]), 15, (150, 130), 1, 0, 6, lambda e: fc(e, .78, False), name='tail', edge=.03, ripple=.003)
    s.fin(fan([(.083, -.050, .205), (.087, .018, .200)], nz(np.array([.62, -.10, -.80])), nz(np.array([.30, 1, .1])), [[0, -52], [.5, 0], [1, 40]], [[0, .085], [.35, .150], [.7, .150], [1, .095]], cup=(-.012, 0, 0)), 15, (150, 110), 3, 0, 6, lambda e: fc(e, .84, False), mirror=True, name='pec', edge=.03)
    s.fin(fan([(.030, -.150, .150), (.022, -.158, .105)], nz(np.array([.24, -.80, -.55])), nz(np.array([0, .45, -1.])), [[0, -14], [1, 34]], [[0, .110], [.3, .150], [1, .070]]), 7, (100, 56), 3, 2, 5, lambda e: fc(e, .72, False), mirror=True, name='pelvic', spiny=1)
    return s
