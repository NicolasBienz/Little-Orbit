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

class Bony:
    """What the bony fish share: a body made of rings (R, see Loft) with gill cover (gill: its edge from top to bottom; cheek: the edge of the plate in front of it), side line, nostrils, eye, mouth and overlapping scales.
    skin(paint) makes it: paint(e, z, y) gives the kind's own pattern, `coat` lays scales, slits, lips and mouth over it. rows: scales from back to belly; extra(e) → more relief; silver(e) → 0..1"""
    def __init__(b, id, R, eye, gill, cheek, ll, nos, W=768, rows=22, asp=1., sH=.055, seed=3, gk=(.0050, .0042), sc0=(.36, .30), scc=.35, tail=(-.28, -.36), dens=1., lip='#ffb27a', inn=('#6a1c18', '#240506'), slit='#4a1c10', nok='#2a1410', edge=.62, dark=.75, llh=.0012, llw=.0035, llc=None):
        b.s = Sea(id, W, dens); b.L = L = Loft(R); b.s.loft = L; b.E = eye; b.__dict__.update(gill=gill, cheek=cheek, ll=ll, nos=nos, rows=rows, asp=asp, sH=sH, seed=seed, gk=gk, sc0=sc0, scc=scc, tail=tail, lip=hx(lip), inn=[hx(q) for q in inn], slit=hx(slit), nok=hx(nok), edge=edge, dark=dark, llh=llh, llw=llw, llc=llc)
        b.top, b.bot = spl(L.R[:, [0, 1]]), spl(L.R[:, [0, 2]]); b.hw = spl(L.R[:, [0, 3]]); b.extra = None; b.silver = None
    def disp(b, e):
        z, y = e.z, e.y; EZ, EY, ER = b.E[:3]; n = fbm(e.P, 14, 3, seed=b.seed + 1); h, sl, x, t = plate(z, y, b.gill, *b.gk, e=.0060, gw=.0065); h0, s0, x0, _ = plate(z, y, b.cheek, b.gk[0] * .45, b.gk[1] * .25, back=.02); e.sl, e.gx, e.cx, e.s0, e.n = sl, x, x0, s0, n; dE = np.hypot(z - EZ, y - EY); e.dE = dE / ER; h = h + h0 + .12 * ER * rim(dE, ER * 1.45, ER * .35) - .12 * ER * g(dE, 0, ER * 1.1)
        e.no = 0 * z
        for q in (b.nos if isinstance(b.nos[0], (list, tuple)) else [b.nos]): hn, no = nostril(z, y, *q); h = h + hn; e.no = np.maximum(e.no, no)
        hs, e.id, e.la, e.lb, e.ed = shingle(b.L, e, b.rows, b.asp, b.seed, b.sH); body_ = ss(.004, -.012, x) * (1 - .6 * ss(*b.tail, z)); chk = ss(b.sc0[0], b.sc0[1], z) * b.scc * (1 - ss(-.004, .01, -x)) * (1 - ss(1.9, 1.3, e.dE)); e.bd = body_; e.sc = np.maximum(body_, chk); h = h + hs * e.sc; d, tl, _ = line(z, y, b.ll); e.ll = g(d, 0, b.llw) * body_; h = h - b.llh * e.ll + .5 * b.llh * g(d, b.llw * 1.8, b.llw) * body_; h = h + (.0010 * n + .0012 * fbm(e.P, 60, 2, seed=8)) * (1 - e.sc)
        return h + (b.extra(e) if b.extra else 0)
    def coat(b, e, c, w=0., ro=.34, sil=None):
        """scales, slits, nostrils, lips, inside of the mouth over the pattern c; w: where the pattern is white (softer edges)"""
        c = c * (1 + .10 * (e.id - .5) * e.sc + .13 * (e.la - .5) * e.sc)[..., None]; c = mix(c, c * b.edge, e.sc * (1 - ss(0, .14, e.ed)) * b.dark * (1 - .5 * w)); c = mix(c, c * .55, e.ll * .45) if b.llc is None else mix(c, hx(b.llc), e.ll * .8); c = mix(c, b.slit, np.clip(e.sl, 0, 1) * .85); c = mix(c, c * .75, e.s0 * .7); c = mix(c, b.nok, e.no * .85); c = mix(c, b.lip, e.lipk * .55); c = mix(c, b.inn[0], e.inn); c = mix(c, b.inn[1], e.inn * e.deep)
        sv = (np.asarray(b.silver(e)) if b.silver else 0) if sil is None else sil; return c, ro + .08 * e.n + .10 * e.sl - .12 * e.inn, np.clip(sv, 0, 1) * .5 * (1 - e.inn)
    def skin(b, paint, mouth, grid=(57, 25), px=(600, 250), **k):
        b.body = b.s.body(b.L, *grid, px, mouth, b.disp, lambda e: b.coat(e, *_t(paint(e, e.z, e.y))), **k); return b.body
    def eye(b, iris, px=84, out=.52, lidh=.17, lidw=.30, **k): return b.s.eye(*b.E[:3], iris, out=out, px=px, lidh=lidh, lidw=lidw, **k)
    def back(b, prof, rays, paint, px=(300, 74), spiny=0, lean=.5, curl=.45, rows=6, id=1, name='dorsal', ripple=.003, **k): return b.s.fin(ridgefin(b.top, prof, lean=lean, curl=curl), rays, px, 2, id, rows, paint, spiny=spiny, ripple=ripple, name=name, **k)
    def belly(b, prof, rays, paint, px=(180, 70), spiny=2, lean=.6, curl=.5, rows=6, id=2, name='anal', ripple=.003, **k): return b.s.fin(ridgefin(b.bot, prof, lean=lean, dir=-1, curl=curl), rays, px, 2, id, rows, paint, spiny=spiny, ripple=ripple, name=name, **k)
    def tailfin(b, h, ang, ln, rays, paint, px=(150, 130), z=None, rows=6, edge=.03, ripple=.003, bend=0., **k): z = b.L.R[-1][0] + .010 if z is None else z; return b.s.fin(fan([(0, -h, z), (0, h, z)], (0, 0, -1), (0, 1, 0), [[0, -ang], [.5, 0], [1, ang]], ln, bend=bend), rays, px, 1, 0, rows, paint, name='tail', edge=edge, ripple=ripple, **k)
    def pecs(b, z, y0, y1, ln, paint, rays=15, px=(150, 110), d=(.62, -.10, -.80), u=(.30, 1, .1), ang=(-50, 40), cup=(-.012, 0, 0), rows=6, id=0, edge=.03, name='pec', **k):
        x0, x1 = [float(b.L.side(np.array(z), np.array(y))[0]) for y in (y0, y1)]; return b.s.fin(fan([(x0 - .004, y0, z + .004), (x1 - .004, y1, z)], nz(np.array(d, float)), nz(np.array(u, float)), [[0, ang[0]], [.5, (ang[0] + ang[1]) / 2], [1, ang[1]]], ln, cup=cup), rays, px, 3, id, rows, paint, mirror=True, name=name, edge=edge, **k)
    def pelvics(b, z, ln, paint, rays=7, px=(100, 56), x=.028, d=(.24, -.80, -.55), u=(0, .45, -1.), ang=(-14, 34), w=.045, rows=5, up=.010, spiny=1, **k): y0, y1 = float(b.bot(z)), float(b.bot(z - w)); return b.s.fin(fan([(x, y0 + up, z), (x * .75, y1 + up * .6, z - w)], nz(np.array(d, float)), nz(np.array(u, float)), [[0, ang[0]], [1, ang[1]]], ln), rays, px, 3, 2, rows, paint, mirror=True, name='pelvic', spiny=spiny, **k)
def _t(r): return r if isinstance(r, tuple) else (r,)
def finpaint(a, b_, ray, edge=None, e0=.90, ek=.8, ro=.42, th=.55, rk=.55, rim_=None, seed=5):
    """a plain fin: colour a at the root, b_ at the tip, `ray` along the rays, `edge` from e0 on"""
    a, b_, ray = hx(a), hx(b_), hx(ray)
    def f(e):
        n = fbm(e.P, 26, 3, seed=seed); c = mix(a, b_, np.clip(e.t * .95 + .22 * n, 0, 1)); c = mix(c, ray, e.ray * rk)
        if edge: k = ss(e0, e0 + .06, e.t + .012 * np.sin(e.k * 2.1)); c = mix(c, hx(edge), k * ek)
        if rim_: c = mix(c, hx(rim_), ss(.965, 1., e.t) * .7)
        return c, ro, th
    return f
