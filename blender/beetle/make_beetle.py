"""The user's orange Beetle, all of it drawn here.   /tmp/bl/bin/python blender/beetle/make_beetle.py [--view out.jpg shot ...]
bkit.py: the kit (surfaces as grids with true normals, turned parts, tubes, .glb) · shape.py: the body's curves and surfaces, measured from the user's photo · this file: the panels, everything screwed onto them, the inside, the light versions, the file.
Writes /tmp/beetle_raw.glb and packs it into models/beetle.glb (tools/pack_plain.mjs).
What is the same left and right is drawn once, on the left (x > 0): part names ending in '|m' are mirrored by the game when it loads the file."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bkit import *; from shape import *
import bkit
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
GAP = .0022            # half the gap between two panels
BODY = 'body|m'
q = lambda n: n        # how fine (set per detail level)

# ---------- panels ----------
def turn(P, N, T):     # triangles the way their normals say
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; return T if (np.cross(b-a, c-a)*N[T[:, 0]]).sum() >= 0 else T[:, ::-1]
def skin(part, mat, P, N, S=None):
    P = np.asarray(P); N = np.asarray(N); nu, nv = P.shape[:2]; p, n = P.reshape(-1, 3), N.reshape(-1, 3); I = np.arange(nu*nv).reshape(nu, nv); a, b, c, d = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel()
    s = (np.linalg.norm(p[a]-p[c], axis=1) <= np.linalg.norm(p[b]-p[d], axis=1)+1e-9)[:, None]
    T = np.concatenate([np.where(s, np.stack([a, b, c], 1), np.stack([a, b, d], 1)), np.where(s, np.stack([a, c, d], 1), np.stack([b, c, d], 1))]); B.add(part, mat, p, n, turn(p, n, T), None if S is None else np.asarray(S).reshape(-1), LOD[0], (P, N, False, False, S))
def lip(part, mat, P, N, inside, r=.004, deep=.014, seg=2, S0=1., S1=.35):
    """a panel's edge, rolled inwards: P N along the edge, inside = the row of points next to it"""
    T = np.gradient(P, axis=0); O = unit(np.cross(T, N)); O = O*np.sign((O*(P-inside)).sum()+1e-12); R = [], [], []
    for k in range(seg+1): a = np.pi/2*k/seg; R[0].append(P+O*(r*np.sin(a))-N*(r*(1-np.cos(a)))); R[1].append(N*np.cos(a)+O*np.sin(a)); R[2].append(np.full(len(P), mix(S0, .7, k/seg)))
    R[0].append(P+O*r-N*(r+deep)); R[1].append(O); R[2].append(np.full(len(P), S1)); B.tag = 'lip'; skin(part, mat, np.array(R[0]), np.array(R[1]), np.array(R[2])); B.tag = ''
def panel(part, mat, P, N, lips='', S=None, **k):
    """a grid of points with rolled edges at: a first row, b last row, c first column, d last column"""
    skin(part, mat, P, N, S)
    for e in lips:
        i, j = {'a': (P[0], P[1]), 'b': (P[-1], P[-2]), 'c': (P[:, 0], P[:, 1]), 'd': (P[:, -1], P[:, -2])}[e]; n = {'a': N[0], 'b': N[-1], 'c': N[:, 0], 'd': N[:, -1]}[e]; lip(part, mat, i, n, j, **k)
def seal(P, N, inside, w=.016, deep=.010, part=BODY):
    """black rubber behind a gap, so nothing shows through it"""
    T = np.gradient(P, axis=0); O = unit(np.cross(T, N)); O = O*np.sign((O*(P-inside)).sum()+1e-12); skin(part, 'black', np.array([P-O*w-N*deep, P+O*w-N*deep]), np.array([N, N]))
def rowsof(a, b, n): t = np.linspace(0, 1, n)[:, None, None] if np.ndim(n) == 0 else np.asarray(n)[:, None, None]; return a[None]*(1-t)+b[None]*t
def seg(*p, n): """n points evenly along a broken line"""; P = np.array(p, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, P[:, k]) for k in range(P.shape[1])], 1)
def rpoly(P, R, n=6):
    """a closed or open outline with round corners: P the corners, R their radii"""
    P = np.asarray(P, float); o = []
    for i in range(len(P)):
        a, b, c = P[i-1], P[i], P[(i+1) % len(P)]; r = R[i]
        if r <= 0: o.append(b); continue
        u, v = unit(a-b), unit(c-b); an = np.arccos(np.clip(u@v, -1, 1)); d = r/np.tan(an/2); d = min(d, np.linalg.norm(a-b)*.5, np.linalg.norm(c-b)*.5); r = d*np.tan(an/2); m = b+unit(u+v)*r/np.sin(an/2); s, e = b+u*d-m, b+v*d-m; g = np.arccos(np.clip(unit(s)@unit(e), -1, 1))
        for k in range(n+1): t = k/n; o.append(m+(s*np.sin((1-t)*g)+e*np.sin(t*g))/np.sin(g))
    return np.array(o)
def along(P, n, a=0., b=1., closed=False):
    """n points evenly along a line of points, between the parts a and b of its length"""
    P = np.asarray(P, float); P = np.r_[P, P[:1]] if closed else P; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; t = np.linspace(a, b, n)*d[-1]; t = np.mod(t, d[-1]+1e-12) if closed else t; return np.stack([np.interp(t, d, P[:, k]) for k in range(P.shape[1])], 1)
def sideN(zy, h=.002):
    z, y = zy[..., 0], zy[..., 1]; dz = (side(z+h, y)-side(z-h, y))/(2*h); dy = (side(z, y+h)-side(z, y-h))/(2*h); return unit(np.stack([np.ones_like(dz), -dy, -dz], -1))

# --- the bonnet ---
_q = HO.n(3000); HTf = lambda l: np.interp(np.clip(l, 0, HTIP), _q[:, 0], np.maximum(_q[:, 1], 0))        # its edge at l
RC = .042                                                        # its back corners' radius
def bonnet_line(nc, ns, g):
    """its outline (l, t), g metres in from the gap's middle: round the back corner, then to the tip"""
    a = np.linspace(0, np.pi/2, nc); c = np.stack([RC*(1-np.cos(a)), .985-(RC/.135)*(1-np.sin(a))*.62], 1); o = HO.near([[RC, .985]], (0, 1))[0]; u = np.linspace(0, 1, ns); p = HO.at(o+(HO.L-o)*(1-(1-u)**1.3)); p[-1] = [HTIP, 0]; D = np.r_[c[:-1], p]; E = inset(FR.P, D, g, [.5, 0]); E[-1] = [HTIP-g, 0]; return E, D
_o = FR.raw(_q[::10, 0], np.maximum(_q[::10, 1], 0))
def leaf(l, t, P):
    """the pressing: two leaves beside the middle, proud of the rest; their edge runs along the bonnet's own, 6 cm in"""
    Q = np.abs(P)*[1, 0, 0]+P*[0, 1, 1]; d = np.sqrt(((Q.reshape(-1, 1, 3)-_o[None])**2).sum(-1).min(1)).reshape(P.shape[:-1]); return .0105*smooth(.050, .078, d)*smooth(.016, .046, Q[..., 0])*smooth(.05, .17, l)
FR.dent = leaf
def make_bonnet():
    E, _ = bonnet_line(5, 30, GAP+.004); n = len(E); u = np.linspace(0, 1, n); M = np.stack([np.maximum(1.085*np.clip((u-.10)/.72, 0, 1)**.92, E[0, 0]), 0*u], 1); a = FR.raw(E[:, 0], E[:, 1]); b = FR.raw(M[:, 0], M[:, 1]); L = np.linalg.norm(a-b, axis=1)
    ds = np.array([0, .022, .044, .054, .064, .074, .084]); xs = np.array([.050, .038, .027, .016, 0]); D = []
    for i in range(n):
        s = np.r_[np.minimum(ds/L[i], .62*np.arange(7)/6), 1-np.minimum(xs/L[i], .30*np.arange(5)[::-1]/4)]; s = np.r_[s[:7], np.linspace(s[6], s[7], 6)[1:-1], s[7:]]; D.append(E[i]*(1-s[:, None])+M[i]*s[:, None])
    D = np.array(D); P, N = FR.P(D), FR.N(D); P[:, -1, 0] = 0; panel('hood|m', 'paint', P, N, 'ac', deep=.018)
    seal(P[:, 0], N[:, 0], P[:, 1], w=.010, deep=.015); seal(P[0], N[0], P[1], w=.010, deep=.015)
    # its inner side: a pressed frame round the edge
    k = np.unique(np.round(np.linspace(0, n-1, 16)).astype(int)); h = [(.004, .008), (.012, .026), (.050, .026), (.062, .012), (.12, .010)]; G, Z = [], []
    for i in k: s = np.r_[[min(d/L[i], .75*(q+1)/5) for q, (d, _) in enumerate(h)], .8, 1]; G.append(E[i]*(1-s[:, None])+M[i]*s[:, None]); Z.append([z for _, z in h]+[.010, .010])
    G = np.array(G); f = FR.N(G); P = FR.P(G)-f*np.array(Z)[..., None]; P[:, -1, 0] = 0; N = gnorm(P); N = N*np.sign(-(N*f).sum()); skin('hood|m', 'inpaint', P, N)

# --- what lies between the bonnet and the wings, the apron ---
def make_nose():
    I, _ = bonnet_line(5, 44, -GAP); i0 = int(np.argmin(np.abs(I[:, 0]-.335))); I = I[i0:]; I[-1] = [HTIP+GAP, 0]
    lw = np.linspace(I[0, 0], FR.L, 60); out = np.r_[np.stack([lw, 0*lw+1.03], 1), np.stack([np.full(12, FR.L), np.linspace(1.03, 0, 12)], 1)]; O = along(out*[1, .3], len(I))/[1, .3]; O[-1, 1] = 0
    s = np.array([0, .12, .3, .55, .8, 1]); D = rowsof(I, O, s); P = FR.P(D)
    # its outer edge lies on the wing's inner line
    th = np.radians(np.linspace(-8, 104, 400)); w = WFr.at(th, 0*th)-WFr.nor(th, 0*th+.02)*.003; ok = O[:, 1] > .9
    for c in np.nonzero(ok)[0]:
        d = ((w-P[-1, c])**2).sum(1); k = int(d.argmin())
        if 0 < k < 399: P[:, c] += (w[k]-P[-1, c])[None]*smooth(0, 1, s)[:, None]*smooth(1.08, 1.22, P[-1, c, 2])
    N = gnorm(P); N = N*np.sign((N*FR.N(D)).sum()); panel(BODY, 'paint', P, N, 'a', deep=.012); lip(BODY, 'paint', P[-1][~ok], N[-1][~ok], P[-2][~ok], deep=.03)
    # the little corner behind the bonnet's round back corner
    c, _ = bonnet_line(6, 30, -GAP); c = c[:6]; t0, t1 = c[0, 1], c[-1, 0]; e = np.array([[0, t0], [0, mix(t0, 1.0, .5)], [0, 1.0], [t1*.35, 1.0], [t1*.7, 1.0], [t1, 1.0]]); D = rowsof(c, e, 2); skin(BODY, 'paint', FR.P(D), FR.N(D))

# --- the top: windscreen frame, roof, back ---
LB, LT = TP.l(1.024, .492), TP.l(1.339, .301)                 # the windscreen's rubber: bottom and top, along the middle line
LRt, LRb = TP.l(1.322, -1.058), TP.l(1.090, -1.322)           # the back window's
LRoof0, LRoof1 = LT+.085, LRt-.075; LQ = LRb+.060; LA = TP.L
def half(o):
    """the part of an outline (l, x) right of the middle, as (l, t)"""
    k = o[:, 1] > 0; r = o[k]; r = np.r_[[[r[0][0], 0]], r, [[r[-1][0], 0]]]; r = along(r, 200); return np.stack([r[:, 0], TP.t(r[:, 0], r[:, 1])], 1)
WSO = half(rpoly([[LB, -.2], [LB, .524], [LT, .456], [LT, -.2]], [0, .085, .095, 0], 8)); RWO = half(rpoly([[LRt, -.2], [LRt, .372], [LRb, .432], [LRb, -.2]], [0, .10, .095, 0], 8))
def surround(hole, l0, l1, n, rows, mat='paint', part=BODY):
    """the skin round a hole (l, t), out to the lines l0 and l1 and the gutter"""
    m = hole*[1, .5]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(m, axis=0), axis=1))]; i, j = int((m[:, 0]-m[:, 1]*.6).argmin()), int((m[:, 0]+m[:, 1]*.6).argmax()); f0, f1 = d[i]/d[-1], d[j]/d[-1]
    I = np.r_[along(m, n[0], 0, f0), along(m, n[1], f0, f1)[1:], along(m, n[2], f1, 1)[1:]]/[1, .5]
    O = np.r_[seg([l0, 0], [l0, 1], n=n[0]), seg([l0, 1], [l1, 1], n=n[1])[1:], seg([l1, 1], [l1, 0], n=n[2])[1:]]; D = rowsof(I, O, rows); P, N = TP.P(D), TP.N(D); skin(part, mat, P, N); return P, N
def make_top():
    surround(WSO, 0, LRoof0, (9, 11, 9), [0, .12, .35, .65, 1]); ls = np.linspace(LRoof0, LRoof1, 13); v = np.linspace(0, 1, 11); D = np.stack(np.meshgrid(ls, v, indexing='ij'), -1); skin(BODY, 'paint', TP.P(D), TP.N(D))
    surround(RWO, LRoof1, LQ, (9, 9, 9), [0, .2, .55, 1])

# --- the engine lid and the skin round it ---
LIDO = half(rpoly([[TP.l(.955, -1.434), -.3], [TP.l(.955, -1.434), .315], [TP.l(.66, -1.655), .372], [TP.l(.415, -1.763), .345], [TP.l(.415, -1.763), -.3]], [0, .13, .5, .13, 0], 7))
def make_tail():
    c = [LIDO[:, 0].mean(), 0]; o = inset(TP.P, LIDO, -GAP, c); o[0], o[-1] = [LIDO[0, 0]-GAP, 0], [LIDO[-1, 0]+GAP, 0]
    P, N = surround(o, LQ, LA, (9, 15, 9), [0, .10, .3, .62, 1]); lip(BODY, 'paint', P[0], N[0], P[1], deep=.012); lip(BODY, 'paint', P[-1][-9:], N[-1][-9:], P[-2][-9:], deep=.03)
    I = inset(TP.P, LIDO, GAP+.004, c); I[0], I[-1] = [LIDO[0, 0]+GAP+.004, 0], [LIDO[-1, 0]-GAP-.004, 0]; k = int(np.argmax(I[:, 0] > I[0, 0]+1e-4)); r = along(I*[1, .5], 40)/[1, .5]; ls = np.unique(np.r_[r[:, 0]]); ls = ls[np.r_[True, np.diff(ls) > .004]]; ls[-1] = I[-1, 0]; W = np.interp(ls, *np.unique(np.round(I, 6), axis=0).T) if False else np.array([I[np.abs(I[:, 0]-l) < .004][:, 1].max() if (np.abs(I[:, 0]-l) < .004).any() else np.interp(l, I[:, 0], I[:, 1]) for l in ls])
    v = np.array([0, .15, .32, .5, .68, .84, .94, 1]); D = np.stack([np.repeat(ls[:, None], len(v), 1), W[:, None]*v], -1); P, N = TP.P(D), TP.N(D); panel('lid|m', 'paint', P, N, 'abd', deep=.018)
    for a, b, e in ((P[:, -1], N[:, -1], P[:, -2]), (P[0], N[0], P[1]), (P[-1], N[-1], P[-2])): seal(a, b, e, w=.014, deep=.013)

# --- the sides: z y in the side's own plane ---
DF, DR, DB = .47, -.46, .318          # the door's front, back and bottom edge
gz = GUT.n(400); gutz = lambda z: np.interp(z, gz[::-1, 2], gz[::-1, 1])                  # the gutter's height at z
def gutline(z0, z1, n, off=0):
    k = GUT.near([[gutz(z0), z0], [gutz(z1), z1]], (1, 2)); p = GUT.at(np.linspace(k[0], k[1], n)); zy = p[:, [2, 1]]; t = unit(np.gradient(zy, axis=0)); m = np.stack([t[:, 1], -t[:, 0]], 1); m = m*np.sign((m*(np.array([-.3, .9])-zy)).sum()); return zy+m*off
DWO = rpoly([[.404, .974], [-.380, .956], [-.380, 1.293], [-.10, 1.288], [.045, 1.255], [.165, 1.198], [.275, 1.108], [.354, 1.012]], [.022, .045, .045, .5, .5, .5, .5, .3], 5)
QWO = rpoly([[-.568, .952], [-1.165, .946], [-1.160, 1.025], [-1.090, 1.130], [-.99, 1.205], [-.86, 1.262], [-.70, 1.287], [-.568, 1.289]], [.045, .05, .5, .5, .5, .5, .5, .055], 5)
def yw(z): return np.stack([z, YW(z)], -1)
def ring(part, inner, sides, rows, lips=True, mat='paint', deep=.014, S=None):
    """inner: a closed outline; sides: [(outer line, points)...] all round, starting opposite the inner outline's first point"""
    n = sum(len(s)-1 for s in sides); O = np.concatenate([s[:-1] for s in sides]); L = [np.linalg.norm(np.diff(s, axis=0), axis=1).sum() for s in sides]; c = inner.mean(0)
    # the inner outline is met by angle at the outer corners, evenly in between
    ang = lambda p: np.arctan2(p[..., 1]-c[1], p[..., 0]-c[0]); I0 = along(inner, 720, closed=True); ia = ang(I0); idx = [int(np.abs(np.angle(np.exp(1j*(ia-ang(s[0]))))).argmin()) for s in sides]; I = []
    dirn = np.sign(np.sum(np.angle(np.exp(1j*np.diff(ang(O))))));
    if np.sign(np.sum(np.angle(np.exp(1j*np.diff(ia))))) != dirn: I0 = I0[::-1]; idx = [len(I0)-1-i for i in idx]
    for k, s in enumerate(sides):
        a, b = idx[k], idx[(k+1) % len(sides)]; b = b+len(I0) if b <= a else b; J = np.round(np.linspace(a, b, len(s))).astype(int)[:-1] % len(I0); I.append(I0[J])
    I = np.concatenate(I); I, O = np.r_[I, I[:1]], np.r_[O, O[:1]]; D = rowsof(I, O, rows); P, N = sideP(D), sideN(D); skin(part, mat, P, N, S); return P, N, I, O
DOORS = 'doorL'
def make_door():
    g = GAP+.004; a, b = DF-g, DR+g; z = np.linspace(a, b, 15); t = np.array([0, .10, .28, .48, .66, .82, .93, .975, 1]); lo = np.stack([z, 0*z+DB+g], 1); r = .03     # below the waist
    lo[0, 1] += .012; lo[-1, 1] += .012; D = rowsof(lo, yw(z), t); D[0, 0, 0] -= .012; D[0, -1, 0] += .012; P, N = sideP(D), sideN(D); panel(DOORS, 'paint', P, N, 'acd', deep=.03)
    zt = float(np.interp(0, [0, 1], [a, a])); gl = gutline(a, b, 16, .016); F = np.array([[a, YW(a)], [a, gl[0, 1]]]); gl[0, 0] = a; gl[-1, 0] = b
    S = [yw(np.linspace(b, a, 14)), seg(F[0], F[1], n=3), gl, seg(gl[-1], [b, YW(b)], n=7)]; P, N, I, O = ring(DOORS, DWO, S, [0, .16, .5, .84, 1]); n0 = 13; lip(DOORS, 'paint', P[-1][n0:], N[-1][n0:], P[-2][n0:], deep=.03); lip(DOORS, 'paint', P[0], N[0], P[1], r=.006, deep=.012)
    # black rubber behind the gap, on the body
    e = np.r_[seg([DF, .30], [DF, gutz(DF)-.012], n=12), gutline(DF, DR, 16, .010)[1:], seg([DR, gutz(DR)-.012], [DR, .30], n=12)[1:], seg([DR, DB], [DF, DB], n=10)[1:]]; p, n = sideP(e), sideN(e); T = np.gradient(p, axis=0); O = unit(np.cross(T, n)); skin(BODY, 'black', np.array([p-O*.02-n*.012, p+O*.02-n*.012]), np.array([n, n]))
def flange(W, a, b, n, off=0):
    th = np.linspace(np.radians(a), np.radians(b), n); p = W.raw(th, 0*th); zy = p[:, [2, 1]]; c = np.array([W.z0, R0]); return zy+unit(zy-c)*off
def make_sides():
    # in front of the door: under the bonnet's edge, down to the wing and the sill
    k = np.linspace(0, 1, 26); e1 = np.array([[p[2], p[1]] for p in TP.e(np.linspace(0, TP.l(1.06, .452), 12))]); e1 = e1[e1[:, 0] > DF+.004]; hb = [[z, y] for z, y in HE_[1:]]+[[1.24, .783]]
    up = np.r_[[[DF+GAP+.004, gutz(DF)]], e1[::-1], hb]; f = flange(WFr, 186, 84, 24, -.014); lo = np.r_[[[DF+GAP+.004, YS]], [[.60, YS]], f]; U, Lw = along(up, 26), along(lo, 26)
    # matched so that the lines stand upright near the door
    U = np.stack([np.interp(np.linspace(0, 1, 26)**1.0, np.linspace(0, 1, 26), U[:, i]) for i in (0, 1)], 1); D = rowsof(Lw, U, np.array([0, .1, .25, .42, .6, .78, .9, .96, 1])); P, N = sideP(D), sideN(D); panel(BODY, 'paint', P, N, 'c', deep=.03)
    # behind the door, below the waist, to the tail's edge and down to the wing
    zz = TP.e(np.linspace(TP.l(1.12, -1.295), TP.l(.75, -1.594), 400)); i = int(np.abs(zz[:, 1]-YW(zz[:, 2])).argmin()); f = flange(WRe, -8, 116, 40, -.012); dd = np.linalg.norm(zz[i:, None, [2, 1]]-f[None], axis=-1); a, b = np.unravel_index(dd.argmin(), dd.shape)
    U = np.r_[yw(np.linspace(DR-GAP-.004, zz[i, 2], 24)), zz[i:i+a+1, [2, 1]][1:]]; lo = np.r_[[[DR-GAP-.004, YS]], f[:b+1]]; n0 = 26; U, Lw = along(U, n0), along(lo, n0); t = np.array([0, .12, .32, .54, .74, .88, .96, 1]); D = rowsof(Lw, U, t); P = sideP(D)
    for c in range(n0):      # where it meets the tail it has the tail's own width
        q = np.linalg.norm(zz[:, [2, 1]]-U[c], axis=1); j = int(q.argmin())
        if q[j] < .004: P[:, c, 0] += (zz[j, 0]-P[-1, c, 0])*smooth(.3, 1, t)
    N = gnorm(P); N = N*np.sign(N[..., 0].sum()); panel(BODY, 'paint', P, N, 'c', deep=.03)
    # and above it, round the window
    zz = TP.e(np.linspace(TP.l(1.12, -1.295), TP.l(.88, -1.492), 200)); i = int(np.abs(zz[:, 1]-YW(zz[:, 2])).argmin()); ze, ye = zz[i, 2], zz[i, 1]; a = DR-GAP-.004; g = np.array([[p[2], p[1]] for p in TP.e(np.linspace(TP.l(1.466, -.35), TP.l(1.12, -1.295), 300))]); g = g[g[:, 0] < a]; g = np.r_[[[a, gutz(a)]], g, zz[:i+1, [2, 1]]]
    S = [yw(np.linspace(ze, a, 14)), seg([a, YW(a)], [a, gutz(a)], n=7), along(g, 22)]; P, N, I, O = ring(BODY, QWO, S, [0, .16, .5, .84, 1]); lip(BODY, 'paint', P[-1][13:20], N[-1][13:20], P[-2][13:20], deep=.03); lip(BODY, 'paint', P[0], N[0], P[1], r=.006, deep=.012)

# --- the wings ---
def make_wing(W, nt, nu, part=BODY, mat='wing'):
    th = np.linspace(W.t0, W.t1, nt); u = np.array([0, .02, .06, .13, .22, .32, .43, .54, .65, .75, .84, .91, .96, 1.]) if nu is None else np.linspace(0, 1, nu); TT, U = np.meshgrid(th, u, indexing='ij'); P, N = W.at(TT, U), W.nor(TT, U)
    if W.lamp is not None:
        d = np.hypot(P[..., 0]-LAMP[0], P[..., 1]-LAMP[1]); hide = (d < LR*.95) & (P[..., 2] > 1.2)
    P2, N2 = P.reshape(-1, 3), N.reshape(-1, 3); T = gtri(*P.shape[:2]); T = turn(P2, N2, T)
    if W.lamp is not None: T = T[~hide.reshape(-1)[T].all(1)]
    B.add(part, mat, P2, N2, T, None, LOD[0], (P, N, False, False, None)); lip(part, mat, P[:, -1], N[:, -1], P[:, -2], r=.007, deep=.012, seg=3, S1=.4)
    lip(part, mat, P[0], N[0], P[1], r=.004, deep=.01, S1=.5); lip(part, mat, P[-1], N[-1], P[-2], r=.004, deep=.01, S1=.5)
    # its dark inside
    u2 = np.linspace(.03, 1, 7); th2 = np.linspace(W.t0, W.t1, max(10, nt//3)); TT, U = np.meshgrid(th2, u2, indexing='ij'); p, n = W.at(TT, U), W.nor(TT, U); p = p-n*(.010+.03*(1-smooth(LR*1.0, LR*1.9, np.hypot(p[..., 0]-LAMP[0], p[..., 1]-LAMP[1])))[..., None]*(W.lamp is not None)); skin(part, 'dark', p, -n)
    # the black piping where it meets the body
    f = W.at(th, 0*th)+W.nor(th, 0*th+.01)*.001; tube(part, 'black', f, .0045, 5, lod=LOD[0])

# ---------- what is put on the panels ----------
def outw(P, N, inside, closed=False):
    T = np.roll(P, -1, 0)-np.roll(P, 1, 0) if closed else np.gradient(P, axis=0); O = unit(np.cross(T, N)); return O*np.sign((O*(P-inside)).sum()+1e-12)
def band(part, mat, P, N, O, prof, closed=False, hard=50, S=None, cap=False):
    """a moulding along a line on the skin: prof [[outwards, up off the skin]...] from its inner foot over the top to its outer foot"""
    prof = np.asarray(prof, float); s = np.diff(prof, axis=0); L = np.linalg.norm(s, axis=1); n = np.stack([-s[:, 1], s[:, 0]], 1)/L[:, None]; runs, cur = [], [0]
    for i in range(1, len(prof)-1):
        cur.append(i)
        if n[i-1]@n[i] < np.cos(np.radians(hard)): runs.append(cur); cur = [i]
    cur.append(len(prof)-1); runs.append(cur)
    if closed: P, N, O = (np.r_[a, a[:1]] for a in (P, N, O))
    for R in runs:
        A, B_ = [], []
        for j, i in enumerate(R):
            q = (n[i-1] if j else 0)+(n[i] if j < len(R)-1 else 0); q = q/np.linalg.norm(q); A.append(P+O*prof[i, 0]+N*prof[i, 1]); B_.append(O*q[0]+N*q[1])
        skin(part, mat, np.array(A), np.array(B_), None if S is None else np.full((len(R), len(P)), S))
def halfrows(I, tol=.004):
    """rows across the middle from half an outline (l, t): the ls and how far each goes"""
    ls = [I[0, 0]]; 
    for l in I[:, 0]:
        if l > ls[-1]+tol: ls.append(l)
    ls[-1] = I[-1, 0]; j = int(np.argmax(I[:, 0] > I[0, 0]+tol)); W = [I[max(j-1, 1), 1]]
    for l in ls[1:-1]: W.append(np.interp(l, I[:, 0], I[:, 1]))
    k = len(I)-1-int(np.argmax(I[::-1, 0] < I[-1, 0]-tol)); W.append(I[min(k+1, len(I)-2), 1]); return np.array(ls), np.array(W)
RUB = [(-.0165, -.004), (-.0158, .003), (-.010, .0072), (0, .0082), (.009, .007), (.0145, .002), (.0155, -.004)]; CHR = [(-.0022, .0072), (-.0013, .0095), (.0013, .0095), (.0022, .0072)]
def window_top(hole, n, rows, part=BODY):
    """a window in the top: rubber, its thin chrome line, the pane"""
    h = along(hole*[1, .5], n)/[1, .5]; P, N = TP.P(h), TP.N(h); O = outw(P, N, TP.at(hole[:, 0].mean(), 0)); O[0], O[-1] = unit(O[0]*[0, 1, 1]), unit(O[-1]*[0, 1, 1]); band(part, 'black', P, N, O, RUB); band(part, 'chrome', P, N, O, CHR)
    ls, W = halfrows(along(hole*[1, .5], rows*2+6)/[1, .5], .012); D = np.stack([np.repeat(ls[:, None], 7, 1), W[:, None]*np.linspace(0, 1, 7)], -1); p, nn = TP.P(D), TP.N(D); skin(part, 'glass', p-nn*.003, nn)
def chains(o):
    """a closed outline cut at its two ends (least and most z): the lower and the upper chain, both from the back to the front"""
    i, j = int(o[:, 0].argmin()), int(o[:, 0].argmax()); a = np.r_[o[i:j+1]] if i < j else np.r_[o[i:], o[:j+1]]; b = np.r_[o[j:i+1]] if j < i else np.r_[o[j:], o[:i+1]]; b = b[::-1]; return (a, b) if a[:, 1].mean() < b[:, 1].mean() else (b, a)
def window_side(part, hole, n, cols, rows=5, chrome=True, rub=RUB):
    h = along(hole, n+1, closed=True)[:-1]; P, N = sideP(h), sideN(h); O = outw(P, N, sideP(hole.mean(0)), True); band(part, 'black', P, N, O, rub, True)
    if chrome: band(part, 'chrome', P, N, O, CHR, True)
    a, b = chains(along(hole, 200, closed=True)); D = rowsof(along(a, cols), along(b, cols), rows); p, nn = sideP(D), sideN(D); skin(part, 'glass', p-nn*.004, nn)
STR = [(-.0065, 0), (-.0055, .0035), (-.002, .0062), (.002, .0062), (.0055, .0035), (.0065, 0)]
def strip(part, zy, fade=.02):
    P, N = sideP(zy), sideN(zy); N = unit(N*[1, .25, 1]); O = outw(P, N, P-V(0, 1, 0)); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; w = np.clip(np.minimum(k, k[-1]-k)/fade, .25, 1)[:, None]
    A = [P+O*(a*w)+N*(b*w) for a, b in STR]; nn = [O*a+N*b for a, b in ((-1, .3), (-.8, .6), (-.25, 1), (.25, 1), (.8, .6), (1, .3))]; skin(part, 'chrome', np.array(A), unit(np.array(nn)))
def make_trim():
    window_top(WSO, 44, 14); window_top(RWO, 40, 12); window_side('doorL', DWO, 56, 14); window_side(BODY, QWO, 48, 12)
    g = GAP+.007; strip(BODY, yw(np.linspace(1.165, DF+g+.004, 16))); strip('doorL', yw(np.linspace(DF-g, DR+g, 14)), .008); strip(BODY, yw(np.linspace(DR-g, -1.075, 12)))
    # the quarter light's bar
    z = np.array([.150, .150]); a = np.array([[.155, .978], [.140, 1.195]]); P, N = sideP(a), sideN(a); band('doorL', 'chrome', P, N, outw(P, N, P-V(0, 0, 1)), [(-.009, -.003), (-.008, .004), (-.002, .005), (-.001, .002), (.001, .002), (.002, .005), (.008, .004), (.009, -.003)])
    # the bonnet's strip and handle, the round badge
    l = np.linspace(.115, 1.045, 26); P, N = FR.at(l, 0*l), FR.nor(l, 0*l); X = V(1, 0, 0); w = np.clip(np.minimum(l-l[0]+.004, l[-1]-l+.004)/.03, .2, 1)[:, None]; A = [P+N*(.0072*w), P+X*(.003*w)+N*(.0062*w), P+X*(.0055*w)+N*(.0032*w), P+X*(.0065*w)-N*.001]; n_ = [N, unit(N+X*.5), unit(N*.5+X), unit(X+N*.1)]; skin('hood|m', 'chrome', np.array(A), np.array(n_))
    p0, n0 = FR.at(.055, 0.), FR.nor(.055, 0.); lathe('hood', 'chrome', [(0, .006), (.024, .0055), (.0255, .0095), (.0285, .0095), (.0305, .006), (.031, -.004)][::-1], p0, n0, 28, up=(0, 0, 1)); B.add('hood', 'badge', *disc(p0+n0*.0072, n0, .0245))
    a, b = FR.at(1.095, 0.), FR.at(1.215, 0.); na = FR.nor(1.1, 0.); path = Path([a-na*.004, a+na*.022+V(0, .004, 0), mix(a, b, .35)+na*.040, mix(a, b, .72)+na*.036, b+na*.018, b+na*.004]); tube('hood', 'chrome', path.n(14), np.interp(np.linspace(0, 1, 14), [0, .15, .5, .85, 1], [.0085, .0075, .0075, .010, .010]), 8, up=na, sx=1.25, sy=.8)
    ball('hood', 'chrome', .0125, b+na*.008-V(0, .012, 0), 10, 6, (1.5, 1, 1)); ball('hood', 'chrome', .0105, a+na*.002, 10, 6, (1.4, 1.2, .8))
def disc(o, n, r, k=20):
    a, b, d = frame(n, (0, 0, 1) if abs(n[1]) > .8 else (0, 1, 0)); t = np.linspace(0, TAU, k+1)[:-1]; P = np.r_[[o], o+np.outer(np.cos(t)*r, a)+np.outer(np.sin(t)*r, b)]; T = np.array([[0, 1+i, 1+(i+1) % k] for i in range(k)]); return P, np.repeat(d[None], k+1, 0), T
def make_lamps():
    # headlamps: a broad round ring, a black gasket, bowl, bulb, ribbed glass
    o = LAMP; r = LR; lathe(BODY, 'chrome', [(r*.95, -.085), (r*1.0, -.055), (r*1.02, -.036), (r*1.012, -.022), (r*.975, -.008), (r*.92, .001), (r*.86, .004), (r*.80, .001), (r*.775, -.006), (r*.770, -.016)], o, (0, 0, 1), 36)
    lathe(BODY, 'black', [(r*.772, -.004), (r*.755, .0005), (r*.735, -.003), (r*.73, -.012)], o, (0, 0, 1), 28); lathe(BODY, 'bowl', [(0, -.060), (r*.25, -.056), (r*.50, -.042), (r*.68, -.022), (r*.75, -.010)][::-1], o, (0, 0, 1), 24); lathe('lf0', 'lens', [(r*.745, -.006), (r*.68, .006), (r*.50, .014), (r*.26, .019), (0, .0205)], o, (0, 0, 1), 28); ball('lf0', 'bulb', .015, o+V(0, 0, -.036), 10, 6)
    # the lights on top of the front wings
    th = np.radians(81.); p, n = WFr.at(th, .085), WFr.nor(th, .085); indic(p, n)
def egg(part, mat, o, f, s, n_, rows, lod=None):
    """a shape from round cross-sections stacked up: rows [(up, half length front, half length back, half width)...]; f forward, s sideways, n_ up"""
    t = np.linspace(0, TAU, 21)[:-1]; P = []
    for h, a, b, w in rows: c = np.cos(t); P.append(o+n_*h+np.outer(np.where(c > 0, c*a, c*b), f)+np.outer(np.sin(t)*w, s))
    P = np.array(P); nn = gnorm(P, False, True); c = P.mean((0, 1)); nn = nn*np.sign((nn*(P-c)).sum()); T = gtri(len(rows), 20, False, True); B.add(part, mat, P, nn, turn(P.reshape(-1, 3), nn.reshape(-1, 3), T), None, LOD[0] if lod is None else lod); return P, nn
def indic(p, n, k=1.30):
    S = lambda R: [(a*k*.9, b*k, c*k, d*k) for a, b, c, d in R]
    f = unit(V(0, 0, 1)-n*n[2]); s = np.cross(n, f); egg(BODY, 'black', p-n*.004, f, s, n, S([(0, .052, .062, .037), (.007, .052, .062, .037), (.0085, .048, .058, .033)])); egg('si0', 'amber', p, f, s, n, S([(.006, .047, .02, .032), (.020, .044, .02, .031), (.032, .038, .02, .028), (.036, .02, .012, .016)]))
    egg(BODY, 'chrome', p, f, s, n, S([(.007, .008, .057, .0325), (.022, .012, .054, .0325), (.034, .036, .048, .0305), (.041, .034, .038, .025), (.045, .018, .020, .012), (.0455, .001, .001, .001)]))
def make_bumper(front):
    zf = 1.848 if front else -2.055; sg = 1 if front else -1; y0 = .424
    P = [[0, y0, zf], [.20, y0, zf-sg*.012], [.40, y0, zf-sg*.058], [.56, y0, zf-sg*.108], [.655, y0, zf-sg*.162], [.700, y0, zf-sg*.206], [.716, y0, zf-sg*.240]]; pa = Path(P); u = np.r_[np.linspace(0, .93, 16), .955, .975, .989, .997, 1.]*pa.L; L = pa.at(u); T = unit(np.gradient(L, axis=0)); T[0] = [1, 0, 0]; O = np.cross(T, V(0, 1, 0)); O = O*np.sign(O[0, 2]*sg); Y = np.repeat(V(0, 1, 0)[None], len(L), 0)
    S = [(-.012, -.049), (.002, -.055), (.016, -.052), (.0255, -.043), (.029, -.032), (.0285, -.024), (.0225, -.021), (.0225, .004), (.0285, .007), (.031, .016), (.030, .031), (.0245, .044), (.013, .053), (-.002, .056), (-.014, .051)]; k = np.sqrt(np.clip(1-((u-(pa.L-.036))/.036).clip(0, 1)**2, .02, 1))[:, None]; w = .35+.65*k      # the end closes round
    band(BODY, 'chrome', L, O*w, Y*w, [(b, a) for a, b in S], hard=28); i = 18; band(BODY, 'black', L[:i], O[:i]*w[:i], Y[:i]*w[:i], [(b, a) for a, b in ((.0205, -.0205), (.0275, -.0195), (.0295, -.0085), (.0275, .0025), (.0205, .0035))]); band(BODY, 'dark', L, O*w, Y*w, [(.051, -.013), (-.050, -.011)])
    for d in (.25, .52): p = pa.at(d); t = unit(pa.at(d+.01)-pa.at(d-.01)); o = np.cross(t, V(0, 1, 0)); o = o*np.sign(o[2]*sg); lathe(BODY, 'chrome', [(.0085, .026), (.0085, .031), (.006, .0335), (0, .0345)], p-V(0, .0085, 0), o, 10)
    # black arms that hold it, and their rubber collars in the wings
    if front: a, b = V(.335, .402, 1.600), V(.350, .408, zf-.045)
    else: a, b = V(.455, .430, -1.66), V(.440, .430, zf+.055)
    box(BODY, 'dark', .010, .050, abs(b[2]-a[2])+.04, (a+b)/2, .002, rot('y', np.arctan2(b[0]-a[0], b[2]-a[2])))
    if front: tube(BODY, 'black', np.array([[.352, .355, 1.628], [.349, .38, 1.636], [.346, .41, 1.635], [.345, .437, 1.626], [.346, .460, 1.612]]), [.009, .0125, .013, .012, .007], 8)
def make_boards():
    z = np.array([.705, .69, .40, 0, -.40, -.76, -.785, -.80]); xi = side(z, .30)-.02; xo = np.array([.772, .776, .778, .780, .783, .785, .775, .745]); P, S = [], []
    prof = lambda i: [(xi[i], .292), (xi[i]+.03, .297), (xo[i]-.03, .297), (xo[i]-.012, .294), (xo[i]-.002, .284), (xo[i], .268), (xo[i]-.004, .252), (xo[i]-.012, .250), (xi[i], .262)]
    for i in range(len(z)): P.append([[x, y, z[i]] for x, y in prof(i)])
    P = np.array(P); N = gnorm(P); N = N*np.sign((N*(P-V(.70, .275, 0))).sum()); skin(BODY, 'rubber', P, N)
    for k in range(9): x0 = .655+k*.0125; tube(BODY, 'rubber', np.array([[x0+(z_*-.0)*0, .2985, z_] for z_ in (.695, -.775)]), .0022, 4, cap=False)
    for i in (0, -1): c = P[i].mean(0); K = np.r_[[c], P[i]]; n = np.repeat(V(0, 0, 1 if i == 0 else -1)[None], 10, 0); B.add(BODY, 'rubber', K, n, turn(K, n, np.array([[0, 1+j, 1+(j+1) % 9] for j in range(9)])), None, LOD[0])

# ---------- wheels: drawn round the x axis, the outside at +x ----------
def make_wheel():
    w = 'wh'; R = R0; h = .185/2; X = (1, 0, 0); r1 = .196
    lathe(w, 'tyre', [(r1-.004, -h*.80), (r1+.02, -h*.97), (.245, -h*1.02), (.285, -h*.97), (.304, -h*.86), (R-.003, -h*.72), (R, -h*.40), (R, h*.40), (R-.003, h*.72), (.304, h*.86), (.285, h*.97), (.245, h*1.02), (r1+.02, h*.97), (r1-.004, h*.80)], (0, 0, 0), X, 48, hard=60)
    # tread: blocks across, a little proud, in three rows
    B.tag = 'tread'
    for i in range(44):
        a = TAU*i/44
        for x0, x1, da in ((-h*.70, -h*.30, .02), (-h*.22, h*.22, -.03), (h*.30, h*.70, .02)):
            q0 = np.array([[x0, a-.05+da], [x1, a-.05-da], [x1, a+.045-da], [x0, a+.045+da]]); f = lambda r: np.array([[x, r*np.sin(t), r*np.cos(t)] for x, t in q0]); A, C = f(R-.001), f(R+.0055); n = unit(C.mean(0)*[0, 1, 1]); K = np.r_[A, C]; soft(w, 'tyre', K, np.array([[4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]])[:, ::-1] if np.cross(C[1]-C[0], C[2]-C[0])@n < 0 else np.array([[4, 5, 6], [4, 6, 7], [0, 1, 5], [0, 5, 4], [1, 2, 6], [1, 6, 5], [2, 3, 7], [2, 7, 6], [3, 0, 4], [3, 4, 7]]), 30)
    B.tag = ''
    # the rim, deep, and its lattice
    lathe(w, 'rim', [(.150, -h*.75), (.166, -h*.70), (.170, -h*.2), (.172, h*.45), (.178, h*.72), (.186, h*.84), (.194, h*.88), (.199, h*.82), (.1985, h*.72)], (0, 0, 0), X, 40, hard=50)
    n = 15; xi, xo = h*.42, h*.38; B.tag = 'lattice'
    for i in range(n):
        for s in (-1, 1):
            a0, a1 = TAU*i/n, TAU*(i+s*1.35)/n; p = np.array([[xi, .060*np.sin(a0), .060*np.cos(a0)], [xi+.006, .105*np.sin(mix(a0, a1, .45)), .105*np.cos(mix(a0, a1, .45))], [xi+.002, .150*np.sin(mix(a0, a1, .85)), .150*np.cos(mix(a0, a1, .85))], [xo-.004, .174*np.sin(a1), .174*np.cos(a1)]]); tube(w, 'rim', p, [.0062, .0055, .0055, .0065], 4, up=X, sx=.8, sy=1.5, cap=False)
    B.tag = ''
    lathe(w, 'rim', [(.150, h*.10), (.076, h*.10), (.076, h*.44), (.070, h*.52), (.036, h*.52), (.034, h*.80), (.031, h*.86), (.026, h*.86), (.024, h*.80), (0, h*.80)], (0, 0, 0), X, 24, hard=35)
    for i in range(4): a = TAU*(i+.5)/4; lathe(w, 'metal', [(.0105, h*.50), (.0105, h*.64), (.007, h*.69), (0, h*.70)], (0, .055*np.sin(a), .055*np.cos(a)), X, 6, hard=20)
    lathe(w, 'dark', [(.172, h*.46), (.166, h*.10), (.164, -h*.42), (.128, -h*.46), (.124, -h*.02), (.060, h*.06), (0, h*.06)][::-1], (0, 0, 0), X, 24, hard=50); lathe(w, 'dark', [(.196, -h*.80), (0, -h*.78)], (0, 0, 0), X, 20)

# ---------- screwed on ----------
def make_fit():
    # door handle
    zy = np.array([-.355, YW(-.355)-.050]); p, n = sideP(zy), sideN(zy); f = V(0, 0, 1); up = np.cross(f, n)*-1; up = up*np.sign(up[1]); g = [p+n*.004+f*.052, p+n*.026+f*.044, p+n*.032+f*.012, p+n*.030-f*.030, p+n*.022-f*.056, p+n*.016-f*.064]; tube('doorL', 'chrome', Path(g).n(12), [.007, .0075, .0078, .0078, .008, .0082, .0082, .0082, .008, .0075, .006, .003], 8, up=up, sx=.75, sy=1.25)
    for d in (.052, -.040): ball('doorL', 'chrome', .0125, p+f*d, 10, 6, (.6, 1, 1.35))
    # mirror
    a = sideP(np.array([.415, YW(.41)+.045])); na = sideN(np.array([.415, YW(.41)+.045])); m = V(.712, .980, .455); tube('doorL', 'chrome', Path([a-na*.004, a+na*.022+V(0, .004, 0), m+V(-.055, -.028, .012), m+V(-.02, -.012, .008)]).n(9), .0055, 7); ball('doorL', 'chrome', .014, a, 10, 5, (.55, 1.1, 1.1)); mirror('doorL', m)
    # hinge plates in front of the door
    for y in (.775, .47): b = sideP(np.array([DF+.012, y])); box(BODY, 'paint', .010, .058, .024, b+V(.004, 0, .004), .003); tube(BODY, 'paint', np.array([b+V(.010, -.034, -.012), b+V(.010, .034, -.012)]), .0068, 8)
    # the stub of the aerial
    zy = np.array([.555, .915]); p = TP.at(TP.l(1.013, .58), .93); n = TP.nor(TP.l(1.013, .58), .93); d = unit(n+V(-.15, 1.0, -.1)); tube(BODY+'!L', 'black', np.array([p-d*.004, p+d*.012, p+d*.030, p+d*.052]), [.013, .012, .009, .007], 9)
    # wipers
    for k, x in enumerate((-.205, .125)): make_wiper('wipR' if k == 0 else 'wipL', x)
def mirror(part, m):
    t = np.linspace(0, TAU, 25)[:-1]; e = lambda a, b, z: np.stack([np.sign(np.cos(t))*np.abs(np.cos(t))**.52*a, np.sign(np.sin(t))*np.abs(np.sin(t))**.52*b, 0*t+z], 1); R = rot('y', -.10); rows = [e(.082, .047, -.006), e(.084, .049, .000), e(.083, .048, .014), e(.075, .042, .030), e(.054, .029, .042), e(.022, .012, .047), e(.0005, .0005, .0475)]; P = np.array(rows)@R.T+m; N = gnorm(P, False, True); N = N*np.sign((N*(P-m-V(0, 0, .0))).sum()); T = gtri(7, 24, False, True); B.add(part, 'chrome', P, N, turn(P.reshape(-1, 3), N.reshape(-1, 3), T), None, LOD[0])
    g = np.r_[[[0, 0, -.005]], e(.078, .043, -.005)]@R.T+m; nn = np.repeat((R@V(0, 0, -1))[None], 25, 0); B.add(part, 'mirror', g, nn, turn(g, nn, np.array([[0, 1+i, 1+(i+1) % 24] for i in range(24)])), None, LOD[0])
WIP = {}
def make_wiper(name, x):
    l0 = LB-.030; o = TP.at(l0, TP.t(l0, abs(x))); o = o*[1, 1, 1] if x > 0 else np.array([-abs(o[0]), o[1], o[2]]); n = TP.nor(l0, TP.t(l0, abs(x))); n = n if x > 0 else n*[-1, 1, 1]; g = n*.030; WIP[name] = o
    lathe(name, 'rubber', [(.011, -.002), (.010, .012), (.0085, .030), (.0065, .034), (0, .035)], o, n, 10); f = lambda dx, up: np.array([o[0]+dx, 0, 0]); e = lambda xx, l: TP.at(l, TP.t(l, abs(xx)))*[np.sign(xx) if xx else 1, 1, 1]; nr = lambda xx, l: TP.nor(l, TP.t(l, abs(xx)))*[np.sign(xx) if xx else 1, 1, 1]
    A = [o+g*.9, e(x+.10, LB+.018)+nr(x+.1, LB+.018)*.032, e(x+.215, LB+.045)+nr(x+.215, LB+.045)*.024]; tube(name, 'rubber', Path(A).n(7), [.0062, .0058, .005, .0045, .004, .0038, .0036], 5); xs = np.linspace(x+.035, x+.395, 9); lb = LB+.040+.012*np.sin(np.linspace(0, np.pi, 9))
    bl = np.array([e(a, l)+nr(a, l)*.0125 for a, l in zip(xs, lb)]); tube(name, 'rubber', bl, .0048, 5); tube(name, 'rubber', np.array([e(a, l)+nr(a, l)*.0205 for a, l in zip(xs[2:7], lb[2:7])]), .0036, 4)
def make_rear():
    # the tall lamps on the rear wings: chrome frame, amber over red, a white strip below
    th = np.radians(149.); p, n = WRe.at(th, .50), WRe.nor(th, .50); n = unit(V(n[0]*.45, .10, -1)); p = p+n*.012; a, b, d = frame(n); R = np.stack([a, b, d], 1); k = 26; t = np.linspace(0, TAU, k+1)[:-1]
    e = lambda w, h, z: np.stack([np.sign(np.cos(t))*np.abs(np.cos(t))**.80*w, np.sign(np.sin(t))*np.abs(np.sin(t))**.80*h, 0*t+z], 1)@R.T+p
    rows = [e(.070, .114, -.060), e(.066, .110, -.012), e(.064, .108, .004), e(.060, .104, .009), e(.055, .099, .009)]; P = np.array(rows); N = gnorm(P, False, True); N = N*np.sign((N[1]*(P[1]-p)).sum()); T = gtri(5, k, False, True); B.add(BODY, 'chrome', P, N, turn(P.reshape(-1, 3), N.reshape(-1, 3), T), None, LOD[0])
    # the lens, cut in three by height
    hs = [-.099, -.045, -.012, .030, .099]; nm = [('lr0', 'red'), ('rv0', 'white'), ('lr0', 'red'), ('si2', 'amber')]
    for (q0, q1), (part, mat) in zip(zip(hs, hs[1:]), nm):
        ys = np.linspace(q0+.001, q1-.001, 5); xs = np.linspace(-1, 1, 7); w = .055*np.maximum(1-np.abs(ys/.0995)**2.5, 0)**.4; G = np.array([[[w[i]*x, y, .008+.016*max(0, 1-(x*w[i]/.058)**2-(y/.105)**2)**.6] for x in xs] for i, y in enumerate(ys)]); Q = G@R.T+p; N = gnorm(Q); N = N*np.sign((N@d).sum()); skin(part, mat, Q, N)
    # the lid's handle, the lamp over the plate
    l = TP.l(.505, -1.74); o = TP.at(l, 0.); n = TP.nor(l, 0.); box('lid', 'chrome', .085, .020, .022, o+n*.012, .007, frame_R(n)); ball('lid', 'chrome', .011, o+n*.026, 10, 6)
    l = TP.l(.705, -1.625); o = TP.at(l, 0.); n = TP.nor(l, 0.); r = frame_R(n); u = r[:, 1]
    P = []
    for s in np.linspace(-1, 1, 11): w = .080*s; f = np.sqrt(max(0, 1-abs(s)**3)); P.append([o+V(w, 0, 0)+u*.045*f-n*.002, o+V(w, 0, 0)+u*(.030*f)+n*(.030*f), o+V(w, 0, 0)+u*(.002*f)+n*(.047*f), o+V(w, 0, 0)-u*(.022*f)+n*(.047*f), o+V(w, 0, 0)-u*(.026*f)+n*(.040*f), o+V(w, 0, 0)-u*(.026*f)-n*.002])
    P = np.array(P); N = gnorm(P); N = N*np.sign((N[5]*(P[5]-o)).sum()); skin('lid', 'paint', P, N); box('lid', 'white', .085, .006, .026, o-u*.022+n*.022, .002, r)
    # louvres: two groups of slits
    for x0 in (.075, .215):
        for i in range(8):
            l0 = TP.l(.930, -1.452)+.012*0+i*.0205; ls = np.array([l0, l0+.006, l0+.013]); hs = [.000, .008, .0005]; xs = np.linspace(x0, x0+.115, 7); f = np.array([.0, .75, 1, 1, 1, .75, .0]); D = np.array([[[a, float(TP.t(a, x))] for x in xs] for a in ls]); P, N = TP.P(D), TP.N(D); Z = P+N*(np.array(hs)[:, None]*f[None]+.0006)[..., None]; nn = gnorm(Z); nn = nn*np.sign((nn*N).sum()); skin('lid|m', 'paint', Z, nn); D = np.array([[[a, float(TP.t(a, x))] for x in xs[1:-1]] for a in (l0+.0125, l0+.0175)]); skin('lid|m', 'black', TP.P(D)+TP.N(D)*.0010, TP.N(D))
def frame_R(n):
    a, b, d = frame(n); return np.stack([a, b, d], 1)
def make_plates():
    for nm, o, n in (('plateF', V(0, .365, 1.892), V(0, .06, 1)), ('plateR', TP.at(TP.l(.60, -1.692), 0.)+TP.nor(TP.l(.60, -1.692), 0.)*.024, TP.nor(TP.l(.60, -1.692), 0.))):
        n = unit(n); R = frame_R(n); part = BODY.split('|')[0] if nm == 'plateF' else 'lid'; w, h = .30, .150; r = rr(w, h, .012, 3); k = len(r); f = np.c_[r, 0*r[:, 0]+.0022]@R.T+o; b = np.c_[r, 0*r[:, 0]-.0010]@R.T+o; q = np.array([b, f]); N = np.repeat((np.c_[unit(r), 0*r[:, 0]]@R.T)[None], 2, 0); T = gtri(2, k, False, True); B.add(part, 'white', q, N, turn(q.reshape(-1, 3), N.reshape(-1, 3), T), None, LOD[0])
        F = np.r_[[n*.0022+o], f]; nn = np.repeat(n[None], k+1, 0); B.add(part, nm, F, nn, turn(F, nn, np.array([[0, 1+i, 1+(i+1) % k] for i in range(k)])), None, LOD[0]); g = np.r_[[o-n*.001], b]; B.add(part, 'white', g, -nn, turn(g, -nn, np.array([[0, 1+i, 1+(i+1) % k] for i in range(k)])), None, LOD[0])
def make_louvres():
    # before the windscreen: a row of slots
    for i in range(10):
        x = .009+i*.0178; l = .085; P = []
        c = lambda dl, dx: (l+dl, float(TP.t(l+dl, x+dx))); D = np.array([[c(-.020, -.0042), c(-.020, .0042)], [c(.020, -.0042), c(.020, .0042)]]); p, n = TP.P(D), TP.N(D); skin(BODY, 'black', p+n*.0012, n)
        D = np.array([[c(-.021, .0042), c(-.021, .0075), c(-.021, .0105)], [c(.021, .0042), c(.021, .0075), c(.021, .0105)]]); p, n = TP.P(D), TP.N(D); p[:, 0] += n[:, 0]*.0045; p[:, 1] += n[:, 1]*.0035; p[:, 2] += n[:, 2]*.0002; nn = n.copy(); nn[:, 0] = unit(n[:, 0]-V(.9, 0, 0)); nn[:, 2] = unit(n[:, 2]+V(.5, 0, 0)); skin(BODY, 'paint', p, nn)

# ---------- under it, and the simple inside ----------
def make_under():
    z = np.array([1.60, 1.30, .80, .45, -.40, -.82, -1.30, -1.72]); x = np.array([.27, .36, .52, .588, .655, .645, .50, .44]); y = np.array([.285, .27, .255, .25, .25, .26, .29, .32]); P = np.stack([np.stack([x*k, y+0*x, z], 1) for k in (0, .5, 1)]); N = np.zeros_like(P); N[..., 1] = -1; skin(BODY, 'dark', P, N)
    for zc, xx in ((WB, .56), (-WB, .56)): tube(BODY, 'dark', np.array([[0, R0-.01, zc], [xx, R0, zc]]), .032, 8, cap=False)
    # wheel arches: the body's own wall behind the wheels
    for W, a, b in ((WFr, 186, -6), (WRe, -8, 186)):
        f = flange(W, a, b, 16, .01); c = np.array([W.z0, .25]); D = rowsof(f, f*[1, 0]+[0, .25], np.array([0, .5, 1])); D[-1, :, 1] = .25; xx = np.minimum(side(D[..., 0], D[..., 1]), np.interp(D[..., 0], [-1.72, -1.3, -.8, .7, 1.2, 1.63], [.47, .56, .64, .58, .47, .30]))-.004; P = np.stack([xx, D[..., 1], D[..., 0]], -1); N = np.zeros_like(P); N[..., 0] = 1; skin(BODY, 'dark', P, N)
    # silencer and the two tail pipes
    tube(BODY+'!', 'metal', np.array([[-.40, .285, -1.80], [-.38, .285, -1.80], [.38, .285, -1.80], [.40, .285, -1.80]]), [.03, .062, .062, .03], 14); tube(BODY, 'chrome', Path([[.18, .27, -1.80], [.18, .255, -1.90], [.18, .24, -2.0], [.18, .232, -2.055]]).n(7), .019, 12, cap=False); lathe(BODY, 'dark', [(.017, 0), (.016, -.05), (0, -.06)], (.18, .232, -2.053), (0, 0, -1), 12)
def make_inside():
    # floor, tunnel, lining of the roof
    P = np.array([[[x, .30, z] for z in (.80, .45, -.40, -.75)] for x in (0, .32, .60)]); N = np.zeros_like(P); N[..., 1] = 1; skin(BODY, 'carpet', P, N); box('body', 'carpet', .17, .13, 1.55, (0, .345, .02), .03); P = np.array([[[x, y*k, .80] for y in (.30, .60, .93)] for x, k in ((0, 1), (.3, .985), (.50, .90))]); N = np.zeros_like(P); N[..., 2] = -1; skin(BODY, 'carpet', P, N)
    ls = np.linspace(LT+.02, LRt-.02, 9); v = np.linspace(0, .97, 7); D = np.stack(np.meshgrid(ls, v, indexing='ij'), -1); p, n = TP.P(D), TP.N(D); skin(BODY, 'cloth', p-n*.028, -n)
    make_seats(); make_dash()
def cushion(part, w, h, d, o, R, r=.045, ribs=6, mat='leather'):
    """a padded block with piping round it; its front/top (local +z) is ribbed"""
    nu, nv = 13, 9; u = np.linspace(-1, 1, nu); v = np.linspace(-1, 1, nv); U, W_ = np.meshgrid(u, v, indexing='ij'); f = lambda a: np.sign(a)*(1-(1-np.abs(a))**1.6); X = f(U)*w/2; Y = f(W_)*h/2; e = np.maximum(np.abs(U), np.abs(W_)); Z = d/2*np.sqrt(np.clip(1-e**5, 0, 1))+.006*np.cos(X/w*TAU*ribs)*(e < .8)
    for s in (1, -1): P = np.stack([X, Y, Z*s*(1 if s > 0 else .75)], -1); N = gnorm(P); N = N*np.sign((N[..., 2]*s).sum()); skin(part, mat, P@R.T+o, N@R.T)
    k = 28; t = np.linspace(0, TAU, k+1)[:-1]; ro = rr(w*.985, h*.985, r, 5); tube(part, 'piping', np.c_[ro, 0*ro[:, 0]]@R.T+o, .0065, 5, closed=True)
def make_seats():
    for nm, x in (('body', .33), ('body', -.33)):
        cushion(nm, .47, .47, .15, V(x, .41, -.27), rot('x', -np.pi/2-.10)); cushion(nm, .46, .56, .13, V(x, .73, -.555), rot('x', -.20)); box(nm, 'dark', .36, .09, .40, V(x, .335, -.27), .01)
    cushion('body', 1.02, .44, .16, V(0, .43, -.93), rot('x', -np.pi/2-.12), ribs=12); cushion('body', 1.00, .48, .14, V(0, .73, -1.20), rot('x', -.32), ribs=12)
def make_dash():
    # a painted metal board under the windscreen, its padded top edge, the round instrument
    x = np.array([0, .15, .30, .45, .54]); zc = np.array([.505, .500, .487, .462, .440]); prof = [(-.055, 1.004), (.010, 1.000), (-.022, .985), (-.032, .965), (-.030, .90), (-.022, .80), (.0, .775), (.05, .765)]; P = np.array([[[a, y, c+dz] for dz, y in prof] for a, c in zip(x, zc)]); P[:, 0, 2] = zc+.020; P[:, 0, 1] = .992; N = gnorm(P); N = N*np.sign((-N[..., 2]).sum()); skin(BODY, 'paint', P[:, 2:], N[:, 2:]); skin(BODY, 'black', P[:, :3], N[:, :3])
    c = DIAL; lathe('body', 'chrome', [(.076, -.040), (.076, -.004), (.074, .003), (.069, .006), (.0645, .004), (.063, -.007)], c, (0, 0, -1), 32); B.add('body', 'dial', *disc(c+V(0, 0, .006), V(0, 0, -1), .064, 32))
DIAL = V(.33, .905, .434)                                     # CARM.dial in 13zx-car.js
def make_steer():
    n = 'steer'; r = .20; tube(n, 'black', np.array([[r*np.cos(a), r*np.sin(a), 0] for a in np.linspace(0, TAU, 37)[:-1]]), .012, 8, closed=True)
    for s in (1, -1): tube(n, 'black', np.array([[.030*s, -.004, -.030], [.10*s, -.010, -.018], [.192*s, -.012, -.002]]), [.010, .0085, .008], 7, up=(0, 0, 1), sx=1.5, sy=.7, cap=False)
    lathe(n, 'black', [(.036, -.050), (.038, -.030), (.034, -.018), (.020, -.012), (0, -.010)], (0, 0, 0), (0, 0, 1), 20); a = np.linspace(np.pi*1.08, np.pi*1.92, 17); tube(n, 'chrome', np.stack([.128*np.cos(a), .128*np.sin(a), 0*a-.010], 1), .0045, 6)
    tube('steerAx', 'black', np.array([[0, 0, -.045], [0, 0, -.40]]), .016, 10)
    for key in [k for k in B.m if k[0] == 'steer']: B.m[key] = [(P*[-1, -1, 1], N*[-1, -1, 1], T, S) for P, N, T, S in B.m[key]]      # drawn as he sees it; in the game its y points down (CARM.sw.ax)

def make_levers():
    # gear stick: bent steel, a round knob, a rubber boot
    p, t = V(0, .34, .10), V(0, .66, -.02); L = Path([p-V(0, .03, 0), p+V(0, .10, -.015), mix(p, t, .62)+V(0, .004, .006), t-V(0, .018, -.004)]); tube('gear', 'chrome', L.n(9), np.linspace(.0075, .0052, 9), 8); ball('gear', 'black', .0225, t, 16, 10, (1, .96, 1))
    lathe('gear', 'rubber', [(.052, 0), (.050, .012), (.040, .018), (.041, .026), (.031, .034), (.032, .042), (.023, .050), (.022, .060), (.012, .066), (.0072, .078)], V(0, .335, .102), unit(V(0, 1, -.12)), 18, hard=70)
    # hand brake
    p = V(0, .36, -.12); tube('hand', 'metal', np.array([p+V(0, -.02, .02), p, p+V(0, .012, -.06), p+V(0, .018, -.12)]), [.012, .012, .010, .010], 8); tube('hand', 'black', np.array([p+V(0, .017, -.105), p+V(0, .020, -.14), p+V(0, .022, -.18), p+V(0, .023, -.207)]), [.0125, .0145, .0145, .0125], 10); lathe('hand', 'chrome', [(.0062, 0), (.0062, .012), (.004, .015), (0, .0155)], p+V(0, .023, -.207), unit(V(0, .05, -1)), 10)
    # pedals: ribbed rubber on arms out of the floor; the gas is a long plate
    for n, (x, y, z) in dict(clutch=(.43, .36, .60), brake=(.33, .36, .60)).items():
        o = V(x, y, z); R = rot('x', .35); box(n, 'rubber', .056, .062, .012, o, .004, R); box(n, 'metal', .058, .064, .004, o+R@V(0, 0, .007), .001, R)
        for k in range(4): box(n, 'rubber', .046, .005, .005, o+R@V(0, -.021+k*.014, -.0075), .001, R)
        tube(n, 'dark', np.array([o+V(0, -.004, .010), o+V(0, -.028, .026), o+V(0, -.055, .030), o+V(0, -.075, .022)]), .006, 6)
    o = V(.20, .34, .62); R = rot('x', .75); box('gas', 'rubber', .046, .118, .010, o, .004, R)
    for k in range(7): box('gas', 'rubber', .038, .005, .005, o+R@V(0, -.048+k*.016, -.006), .001, R)
def make_needle():
    c = DIAL+V(0, 0, .0015); P = np.array([[-.0026, -.012, 0], [.0026, -.012, 0], [.0006, .047, 0], [-.0006, .047, 0]])+c; B.add('needle', 'red', P, np.repeat(V(0, 0, -1)[None], 4, 0), np.array([[0, 2, 1], [0, 3, 2]]), None, LOD[0]); lathe('needle', 'black', [(.0085, 0), (.0085, .003), (.006, .005), (0, .0055)], c+V(0, 0, .001), (0, 0, -1), 14)
def make_all():
    make_bonnet(); make_nose(); make_top(); make_tail(); make_door(); make_sides(); make_wing(WFr, 44, None); make_wing(WRe, 40, None)
    make_trim(); make_lamps(); make_bumper(1); make_bumper(0); make_boards(); make_rear(); make_plates(); make_wheel(); make_fit(); make_louvres(); make_under(); make_inside(); make_steer(); make_levers(); make_needle()
INSIDE = {'carpet', 'cloth', 'piping', 'dial', 'bulb', 'mirror', 'bowl', 'white'}
def lights():
    """from 14 m: no lips, tread and lattice, the inside only as dark seats. From 45 m: one piece, the glass dark"""
    lighter(1, .0035, .055, lambda p, m, t: t in ('lip', 'tread', 'lattice') or m in INSIDE-{'white'} or p in ('steerAx', 'gear', 'hand', 'gas', 'brake', 'clutch', 'needle', 'steer'), lambda p, m: (p, 'bowl' if m == 'lens' else m), dict(leather=.03, tyre=.004, rim=.006, dark=.012, rubber=.006))
    far = lambda p, m: (('wh' if p == 'wh' else 'far|m' if p.endswith('|m') or p in ('doorL', 'lf0', 'si0', 'lr0', 'si2', 'rv0') else 'far'), {'glass': 'dark', 'lens': 'white', 'bowl': 'white'}.get(m, m))
    lighter(2, .016, .20, lambda p, m, t: t in ('lip', 'tread', 'lattice') or m in INSIDE-{'white'} or m in ('leather', 'black') or p in ('steerAx', 'gear', 'hand', 'gas', 'brake', 'clutch', 'needle', 'steer', 'wipL', 'wipR'), far, dict(dark=.03, tyre=.014, rim=.03, chrome=.012, rubber=.03))
def export(raw='/tmp/beetle_raw.glb'):
    """a mesh for each part and material, named part~material~detail; the game puts them together (13zx-car.js)"""
    nodes = []
    for k in sorted(B.m): P, N, T, S = B.join(k); nodes.append(dict(name='~'.join(map(str, k)), mesh=(P, N, T, S if (S < .995).any() else None)))
    glb(raw, nodes); out = os.path.join(ROOT, 'models', 'deco', 'beetle.glb'); t = os.environ.get('PACK', os.path.join(ROOT, 'tools', 'pack_plain.mjs'))
    import subprocess
    if '--pack' in sys.argv: subprocess.run(['node', t, raw, out], check=True); print(out, os.path.getsize(out))
if __name__ == '__main__':
    make_all(); lights(); export()
    print('triangles', B.tris(0), {k: sum(len(x[2]) for x in v) for k, v in sorted(B.m.items())})
    import view; view.main(B, sys.argv[1:])
