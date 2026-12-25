"""The Beetle's outside: its panels, everything screwed onto them, wheels, what is under it. bkit.py: the kit · shape.py: the curves every panel is cut from.
What is the same left and right is drawn once, on the left (x > 0): part names ending in '|m' are mirrored by the game when it loads the file."""
import numpy as np
from bkit import *; from shape import *
GAP = .0022            # half the gap between two panels
BODY = 'body|m'

# ---------- panels ----------
def turn(P, N, T):     # triangles the way their normals say
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; return T if (np.cross(b-a, c-a)*N[T[:, 0]]).sum() >= 0 else T[:, ::-1]
def skin(part, mat, P, N, S=None):
    P = np.asarray(P); N = np.asarray(N); nu, nv = P.shape[:2]; p, n = P.reshape(-1, 3), N.reshape(-1, 3); I = np.arange(nu*nv).reshape(nu, nv); a, b, c, d = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel()
    s = (np.linalg.norm(p[a]-p[c], axis=1) <= np.linalg.norm(p[b]-p[d], axis=1)+1e-9)[:, None]
    T = np.concatenate([np.where(s, np.stack([a, b, c], 1), np.stack([a, b, d], 1)), np.where(s, np.stack([a, c, d], 1), np.stack([b, c, d], 1))]); B.add(part, mat, p, n, turn(p, n, T), None if S is None else np.asarray(S).reshape(-1), LOD[0], (P, N, False, False, S))
def lip(part, mat, P, N, inside, r=.004, deep=.014, seg=2, S0=1., S1=.08):
    """a panel's edge, rolled inwards: P N along the edge, inside = the row of points next to it"""
    T = np.gradient(P, axis=0); O = unit(np.cross(T, N)); O = O*np.sign((O*(P-inside)).sum()+1e-12); R = [], [], []
    for k in range(seg+1): a = np.pi/2*k/seg; R[0].append(P+O*(r*np.sin(a))-N*(r*(1-np.cos(a)))); R[1].append(N*np.cos(a)+O*np.sin(a)); R[2].append(np.full(len(P), mix(S0, .15, k/seg)))
    R[0].append(P+O*r-N*(r+deep)); R[1].append(O); R[2].append(np.full(len(P), S1)); skin(part, mat+'~lip', np.array(R[0]), np.array(R[1]), np.array(R[2]))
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
# the pressing: two leaves beside the middle, a step proud of the rest. Their outline (l along the bonnet, x from the middle), taken from the photo: up the outside from the narrow bend beside the handle, round the back corner, back down along the strip
LEAF = [(1.080, .0235), (1.115, .030), (1.140, .043), (1.155, .062), (1.158, .084), (1.148, .107), (1.127, .130), (1.100, .1525), (1.070, .170), (1.035, .189), (.993, .210), (.949, .2315), (.905, .250), (.865, .2645), (.826, .279), (.787, .2935), (.746, .306), (.700, .320), (.651, .334), (.616, .345), (.580, .3555), (.529, .369), (.489, .381), (.429, .399), (.335, .421), (.260, .437), (.188, .453),
        (.135, .4655), (.105, .4705), (.083, .466), (.065, .451), (.052, .425), (.0425, .385), (.036, .340), (.034, .290), (.036, .240), (.044, .180), (.058, .135), (.078, .098), (.100, .068), (.130, .040), (.170, .0265), (.230, .0235)]
_raw = lambda D: FR.raw(D[..., 0], D[..., 1])
def leafline(n=1200, r=.010):
    """the leaf's outline as n places (l, t), evenly spread along it, its corners softened"""
    D = np.array([[l, float(FR.t(l, x))] for l, x in LEAF])[::-1]
    for m, w in ((n, r), (n, 0)):
        P = _raw(np.r_[D, D[:1]]); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = np.linspace(0, k[-1], m+1)[:-1]; D = np.stack([np.interp(u, k, np.r_[D[:, i], D[:1, i]]) for i in (0, 1)], 1)
        if w: c = np.arange(-60, 61)*k[-1]/m; g = np.exp(-(c/w)**2/2); g /= g.sum(); D = np.stack([np.convolve(np.r_[D[-60:, i], D[:, i], D[:60, i]], g, 'valid') for i in (0, 1)], 1)
    return D
LFD = leafline(); LFP = _raw(LFD)[::4]; LFq = LFD[::4]
LW = [-.010, .010]      # the step begins and ends so far from the outline
def leaf(l, t, P):
    """how far the skin stands proud there: 9 mm on a leaf, a step 2 cm wide at its outline"""
    s = np.shape(l); l, t, Q = np.ravel(l), np.abs(np.ravel(t)), (np.abs(P)*[1, 0, 0]+P*[0, 1, 1]).reshape(-1, 3); h = np.zeros(len(l)); a, b = LFq, np.roll(LFq, -1, 0); A, V_ = LFP, np.roll(LFP, -1, 0)-LFP
    for i in np.array_split(np.flatnonzero((l > .01) & (l < 1.19) & (t < 1)), 1+len(l)//8000):
        if not len(i): continue
        x, y = l[i, None], t[i, None]; c = (a[:, 1] > y) != (b[:, 1] > y); k = np.where(np.abs(b[:, 1]-a[:, 1]) < 1e-12, 1, b[:, 1]-a[:, 1]); q = ((c & (x < (b[:, 0]-a[:, 0])*(y-a[:, 1])/k+a[:, 0])).sum(1) % 2)*2-1
        v = Q[i, None]-A; u = np.clip((v*V_).sum(-1)/(V_*V_).sum(-1), 0, 1); h[i] = .0090*smooth(*LW, q*np.sqrt(((v-V_*u[..., None])**2).sum(-1).min(1)))
    return h.reshape(s)
FR.dent = leaf
def make_bonnet():
    """a net of points that follows the leaf: from the bonnet's outline (its half: back edge, side, the middle) in to the leaf's, close rows on the step, then the leaf's own field"""
    E, _ = bonnet_line(5, 38, GAP+.004); m, n1, n3 = len(E), 12, 34; l0 = E[0, 0]; B = np.r_[np.stack([np.full(n1, l0), E[0, 1]*np.arange(n1)/n1], 1), E, np.stack([np.linspace(E[-1, 0], l0, n3+2)[1:-1], np.zeros(n3)], 1)]; n = len(B)
    x = _raw(LFD)[:, 0]; N0 = len(LFD); at = lambda l, w: int(((LFD[:, 0]-l)**2+(x-w)**2).argmin()); c = [at(.100, .068), at(.055, .432), at(.135, .4655), at(1.158, .080)]; c = [c[0]]+[c[0]+(i-c[0]) % N0 for i in c[1:]]+[c[0]+N0]
    e = _raw(E[4:]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(e, axis=0), axis=1))]; k = np.r_[mix(c[0], c[1], np.arange(n1)/n1), np.linspace(c[1], c[2], 5)[:-1], mix(c[2], c[3], d/d[-1]), np.linspace(c[3], c[4], n3+2)[1:-1]]; K = LFD[np.round(k).astype(int) % N0]
    inn = [.55, .45]; ring_ = [inset(_raw, K, d, inn, True) for d in (-.012, -.004, .004, .012)]; D = np.array([B*(1-f)+ring_[0]*f for f in (0, .15, .40, .70)]+ring_); D = np.concatenate([D, D[:, :1]], 1); P, N = FR.P(D), FR.N(D); P[D[..., 1] == 0, 0] = 0; skin('hood|m', 'paint~lip', P, N)
    i = n1+m-1; h = n//2; j = np.arange(h+1); R = rowsof(ring_[3][(i+j) % n], ring_[3][(i-j) % n], 7); skin('hood|m', 'paint~lip', FR.P(R), FR.N(R))
    # from further away, and for the ink: the same leaves with a soft slope in place of the step, or the few points left would make dents
    LW[:] = -.018, .060; r = inset(_raw, K, .030, inn, True); F = np.array([B, B*.5+ring_[0]*.5, ring_[0], ring_[3], r]); F = np.concatenate([F, F[:, :1]], 1); Q = FR.P(F); Q[F[..., 1] == 0, 0] = 0; skin('hood|m', 'paint~soft', Q, FR.N(F)); F = rowsof(r[(i+j) % n], r[(i-j) % n], 9); skin('hood|m', 'paint~soft', FR.P(F), FR.N(F)); LW[:] = -.010, .010
    q = slice(0, n1+m); lip('hood|m', 'paint', P[0, q], N[0, q], P[1, q], deep=.018); seal(P[0, q], N[0, q], P[1, q], w=.010, deep=.015)
    E, _ = bonnet_line(5, 46, GAP+.004); n = len(E); u = np.linspace(0, 1, n); M = np.stack([np.maximum(1.085*np.clip((u-.10)/.72, 0, 1)**.92, E[0, 0]), 0*u], 1); a = FR.raw(E[:, 0], E[:, 1]); b = FR.raw(M[:, 0], M[:, 1]); L = np.linalg.norm(a-b, axis=1)
    # its inner side: a pressed frame round the edge
    k = np.unique(np.round(np.linspace(0, n-1, 16)).astype(int)); h = [(.004, .008), (.012, .026), (.050, .026), (.062, .012), (.12, .010)]; G, Z = [], []
    for i in k: s = np.r_[[min(d/L[i], .75*(q+1)/5) for q, (d, _) in enumerate(h)], .8, 1]; G.append(E[i]*(1-s[:, None])+M[i]*s[:, None]); Z.append([z for _, z in h]+[.010, .010])
    G = np.array(G); f = FR.N(G); P = FR.P(G)-f*np.array(Z)[..., None]; P[:, -1, 0] = 0; N = gnorm(P); N = N*np.sign(-(N*f).sum()); skin('hood|m', 'inpaint', P, N)

# --- what lies between the bonnet and the wings, the apron ---
def hoodside(n=20):
    """places l along the bonnet's side edge, from its back corner to the wing: the side panel meets it there"""
    l = np.linspace(0, .7, 3000); return np.linspace(0, l[np.abs(FR.e(l)[:, 2]-1.24).argmin()], n)
def make_nose():
    I, _ = bonnet_line(5, 44, -GAP); i0 = int(np.argmin(np.abs(I[:, 0]-.335))); I = I[i0:]; I[-1] = [HTIP+GAP, 0]
    # its outer line: under the side's edge, then the wing's inner line, then the apron's lower edge. Q its points, u[c] the one that belongs to column c: straight across, evenly spread
    l = np.linspace(I[0, 0], .7, 200); a = FR.P(np.stack([l, 0*l+1.03], 1)); th = np.radians(np.linspace(104, -8, 600)); w = WFr.at(th, 0*th)-WFr.nor(th, 0*th+.02)*.003; t = np.linspace(1, 0, 60); Q = along(np.r_[a[a[:, 2] < 1.10], w[(w[:, 2] > 1.20) & (w[:, 1] > .264)], FR.P(np.stack([0*t+FR.L, t], 1))], 2400)
    A = FR.P(I); n = len(I); T = unit(np.gradient(Q, axis=0)); h = np.linalg.norm(Q[1]-Q[0]); u = np.linspace(0, 2399, n)
    for _ in range(3000): k = np.round(u).astype(int); f = ((A-Q[k])*T[k]).sum(1)/h; u[1:-1] += np.clip(.06*f[1:-1]+.45*(u[:-2]+u[2:]-2*u[1:-1]), -40, 40); u = np.clip(np.maximum.accumulate(u), 0, 2399)
    k = int(np.linalg.norm(Q-V(.300, .264, 1.617), axis=1).argmin()); u[np.abs(u-k).argmin()] = k; Q = Q[np.round(u).astype(int)]; low = u >= k      # one column runs to the corner beside the wing's foot
    g = np.stack(np.meshgrid(np.linspace(I[0, 0], FR.L, 700), np.linspace(0, 1.03, 260), indexing='ij'), -1).reshape(-1, 2); G = FR.P(g); O = np.array([g[((G-q)**2).sum(1).argmin()] for q in Q]); O[-1, 1] = 0
    s = np.array([0, .12, .3, .55, .8, 1]); D = rowsof(I, O, s); P = FR.P(D); P = P+(Q-P[-1])[None]*smooth(0, 1, s)[:, None, None]; P[:, -1, 0] = 0
    N = FR.N(D); g = gnorm(P); g = g*np.sign((g*N).sum(-1).mean()); N = unit(mix(N, g, smooth(.9995, .985, (g*N).sum(-1))[..., None])); N[:, -1, 0] = 0; panel(BODY, 'paint', P, N, 'a', deep=.012); lip(BODY, 'paint', P[-1][low], N[-1][low], P[-2][low], deep=.03)
    # beside the bonnet, from its round back corner to the nose: the gap is the same all along. Its outer points are the side's own, behind the corner the scuttle's
    c, _ = bonnet_line(24, 240, -GAP); lh = hoodside(); lh = lh[1:][lh[1:] < I[0, 0]-.012]; o = np.r_[[[0, .8], [0, .9], [0, 1.]], np.stack([lh, 0*lh+1], 1), [[I[0, 0], 1.]]]; q = np.r_[c[0, 0], .0039, .0139, o[3:, 0]]; D = rowsof(np.stack([q, np.interp(q, c[:, 0], c[:, 1])], 1), o, [0, .5, 1])
    P, N = FR.P(D), FR.N(D); g = gnorm(P); g = g*np.sign((g*N).sum(-1).mean()); bad = (g*N).sum(-1) < .9; bad[:, 0] = False; N[bad] = g[bad]; N[-1, :3] = TP.N(o[:3]); N[:, 0] = N[-1, 0]; panel(BODY, 'paint', P, N, 'a', deep=.012)

# --- the top: windscreen frame, roof, back ---
LB, LT = TP.l(1.024, .492), TP.l(1.339, .301)                 # the windscreen's rubber: bottom and top, along the middle line
LRt, LRb = TP.l(1.322, -1.058), TP.l(1.090, -1.322)           # the back window's
LRoof0, LRoof1 = LT+.085, LRt-.075; LQ = LRb+.060; LA = TP.L
def half(o):
    """the part of an outline (l, x) right of the middle, as (l, t)"""
    k = o[:, 1] > 0; r = o[k]; r = np.r_[[[r[0][0], 0]], r, [[r[-1][0], 0]]]; r = along(r, 200); return np.stack([r[:, 0], TP.t(r[:, 0], r[:, 1])], 1)
WSO = half(rpoly([[LB, -.2], [LB, .524], [LT, .456], [LT, -.2]], [0, .085, .095, 0], 8)); RWO = half(rpoly([[LRt, -.2], [LRt, .372], [LRb, .432], [LRb, -.2]], [0, .10, .095, 0], 8))
def surround(hole, l0, l1, n, rows, mat='paint', part=BODY):
    """the skin round a hole (l, t), out to the lines l0 and l1 and the gutter (n: points along l0, the gutter, l1; the gutter's may come as a list of places l)"""
    G = np.linspace(l0, l1, n[1]) if np.isscalar(n[1]) else np.asarray(n[1]); n = (n[0], len(G), n[2])
    m = hole*[1, .5]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(m, axis=0), axis=1))]; i, j = int((m[:, 0]-m[:, 1]*.6).argmin()), int((m[:, 0]+m[:, 1]*.6).argmax()); f0, f1 = d[i]/d[-1], d[j]/d[-1]
    I = np.r_[along(m, n[0], 0, f0), along(m, n[1], f0, f1)[1:], along(m, n[2], f1, 1)[1:]]/[1, .5]
    O = np.r_[seg([l0, 0], [l0, 1], n=n[0]), np.stack([G, 0*G+1], 1)[1:], seg([l1, 1], [l1, 0], n=n[2])[1:]]; D = rowsof(I, O, rows); P, N = TP.P(D), TP.N(D); g = gnorm(P); g = g*np.sign((g*N).sum(-1).mean()); bad = (g*N).sum(-1) < .9; bad[:-1] = False; N[bad] = g[bad]; skin(part, mat, P, N); return P, N      # at the windscreen pillar's foot the skin's own normals are no good on its very edge
def pillarfoot(n=7):
    """the roof's edge in front of the door: n places l from the bonnet's back corner up to the door's front corner. The top and the side meet there, point for point"""
    l = np.linspace(0, TP.l(1.06, .452), 3000); l = l[TP.e(l)[:, 2] > DF+GAP+.004]; return np.linspace(0, l[-1], n)
def make_top():
    lp = pillarfoot(); P, N = surround(WSO, 0, LRoof0, (11, np.r_[lp, np.linspace(lp[-1], LRoof0, 13)[1:]], 11), [0, .12, .35, .62, .86, 1]); lip(BODY, 'paint', P[-1][:9], N[-1][:9], P[-2][:9], deep=.03, S0=.10); ls = np.linspace(LRoof0, LRoof1, 13); v = np.linspace(0, 1, 11); D = np.stack(np.meshgrid(ls, v, indexing='ij'), -1); skin(BODY, 'paint', TP.P(D), TP.N(D))
    surround(RWO, LRoof1, LQ, (11, 11, 17), [0, .12, .28, .46, .64, .82, 1])

# --- the engine lid and the skin round it ---
LIDO = half(rpoly([[TP.l(.955, -1.434), -.3], [TP.l(.955, -1.434), .315], [TP.l(.66, -1.655), .372], [TP.l(.415, -1.763), .345], [TP.l(.415, -1.763), -.3]], [0, .13, .5, .13, 0], 7))
def make_tail():
    c = [LIDO[:, 0].mean(), 0]; o = inset(TP.P, LIDO, -GAP, c); o[0], o[-1] = [LIDO[0, 0]-GAP, 0], [LIDO[-1, 0]+GAP, 0]
    P, N = surround(o, LQ, LA, (17, 17, 11), [0, .10, .24, .42, .62, .82, 1]); lip(BODY, 'paint', P[0], N[0], P[1], deep=.012); lip(BODY, 'paint', P[-1][-11:], N[-1][-11:], P[-2][-11:], deep=.03)
    I = inset(TP.P, LIDO, GAP+.004, c); I[0], I[-1] = [LIDO[0, 0]+GAP+.004, 0], [LIDO[-1, 0]-GAP-.004, 0]; k = int(np.argmax(I[:, 0] > I[0, 0]+1e-4)); r = along(I*[1, .5], 40)/[1, .5]; ls = np.unique(np.r_[r[:, 0]]); ls = ls[np.r_[True, np.diff(ls) > .004]]; ls[-1] = I[-1, 0]; W = np.interp(ls, *np.unique(np.round(I, 6), axis=0).T) if False else np.array([I[np.abs(I[:, 0]-l) < .004][:, 1].max() if (np.abs(I[:, 0]-l) < .004).any() else np.interp(l, I[:, 0], I[:, 1]) for l in ls])
    v = np.array([0, .15, .32, .5, .68, .84, .94, 1]); D = np.stack([np.repeat(ls[:, None], len(v), 1), W[:, None]*v], -1); P, N = TP.P(D), TP.N(D); panel('lid|m', 'paint', P, N, 'abd', deep=.018)
    for a, b, e in ((P[:, -1], N[:, -1], P[:, -2]), (P[0], N[0], P[1]), (P[-1], N[-1], P[-2])): seal(a, b, e, w=.014, deep=.013)

# --- the sides: z y in the side's own plane ---
DF, DR, DB = .47, -.46, .318          # the door's front, back and bottom edge
gz = GUT.n(400); gutz = lambda z: np.interp(z, gz[::-1, 2], gz[::-1, 1])                  # the gutter's height at z
def gutline(z0, z1, n, off=0):
    k = GUT.near([[gutz(z0), z0], [gutz(z1), z1]], (1, 2)); p = GUT.at(np.linspace(k[0], k[1], n)); zy = p[:, [2, 1]]; t = unit(np.gradient(zy, axis=0)); m = np.stack([t[:, 1], -t[:, 0]], 1); m = m*np.sign((m*(np.array([-.3, .9])-zy)).sum()); return zy+m*off
DWO = rpoly([[.402, .962], [-.345, .956], [-.350, 1.274], [-.12, 1.272], [.06, 1.249], [.185, 1.214], [.275, 1.160], [.345, 1.080], [.392, 1.010]], [.022, .045, .045, .6, .5, .35, .25, .25, .3], 5)
QWO = rpoly([[-.5115, .969], [-1.000, .967], [-1.022, 1.031], [-1.005, 1.093], [-.953, 1.1625], [-.866, 1.2165], [-.754, 1.2575], [-.638, 1.276], [-.5115, 1.278]], [.040, .045, .13, .28, .28, .38, .48, .48, .045], 5)
def yw(z): return np.stack([z, YW(z)], -1)
def ringD(inner, sides, rows):
    """inner: a closed outline; sides: [(outer line, points)...] all round, starting opposite the inner outline's first point"""
    n = sum(len(s)-1 for s in sides); O = np.concatenate([s[:-1] for s in sides]); L = [np.linalg.norm(np.diff(s, axis=0), axis=1).sum() for s in sides]; c = inner.mean(0)
    # the inner outline is met by angle at the outer corners, evenly in between
    ang = lambda p: np.arctan2(p[..., 1]-c[1], p[..., 0]-c[0]); I0 = along(inner, 720, closed=True); ia = ang(I0); idx = [int(np.abs(np.angle(np.exp(1j*(ia-ang(s[0]))))).argmin()) for s in sides]; I = []
    dirn = np.sign(np.sum(np.angle(np.exp(1j*np.diff(ang(O))))));
    if np.sign(np.sum(np.angle(np.exp(1j*np.diff(ia))))) != dirn: I0 = I0[::-1]; idx = [len(I0)-1-i for i in idx]
    e = np.roll(I0, -6, 0)-np.roll(I0, 6, 0); w = np.angle(np.exp(1j*(np.roll(np.arctan2(e[:, 1], e[:, 0]), -6)-np.roll(np.arctan2(e[:, 1], e[:, 0]), 6)))); w = 1+3.5*np.clip(np.abs(w)/.6, 0, 1); W = np.r_[0, np.cumsum(np.r_[w, w])]      # the columns gather where the outline turns: round corners stay round
    for k, s in enumerate(sides):
        a, b = idx[k], idx[(k+1) % len(sides)]; b = b+len(I0) if b <= a else b; q = np.r_[0, np.cumsum(np.linalg.norm(np.diff(s, axis=0), axis=1))]; J = np.round(np.interp(W[a]+(W[b]-W[a])*q/q[-1], W, np.arange(len(W)))).astype(int)[:-1] % len(I0); I.append(I0[J])
    I = np.concatenate(I); I, O = np.r_[I, I[:1]], np.r_[O, O[:1]]; return rowsof(I, O, rows), I, O
def ring(part, inner, sides, rows, mat='paint'): D, I, O = ringD(inner, sides, rows); P, N = sideP(D), sideN(D); skin(part, mat, P, N); return P, N, I, O
DOORS = 'doorL'
def room(P, N, deep, gap=.005):
    """how deep an edge may go in from P (at most deep) before it comes out of the skin of the top: the windscreen pillar is thin at its foot"""
    l, t = np.meshgrid(np.linspace(0, TL, 420), np.linspace(.55, 1, 46), indexing='ij'); S, n = TP.at(l, t).reshape(-1, 3), TP.nor(l, t).reshape(-1, 3); d = np.full(len(P), deep); free = np.ones(len(P), bool)
    for s in np.arange(.002, deep+.001, .002): q = P-N*s; i = np.array([((c-S)**2).sum(1).argmin() for c in q]); out = ((q-S[i])*n[i]).sum(1) > -gap; d[free & out] = s-.002; free &= ~out
    return d[:, None]
def make_door():
    g = GAP+.004; a, b = DF-g, DR+g; z = np.linspace(a, b, 15); t = np.array([0, .10, .28, .48, .66, .82, .93, .975, 1]); lo = np.stack([z, 0*z+DB+g], 1); r = .03     # below the waist
    lo[0, 1] += .003; lo[-1, 1] += .003; D = rowsof(lo, yw(z), t); D[0, 0, 0] -= .003; D[0, -1, 0] += .003; P, N = sideP(D), sideN(D); panel(DOORS, 'paint', P, N, 'acd', deep=.03)
    zt = float(np.interp(0, [0, 1], [a, a])); gl = gutline(a, b, 16, .016); F = np.array([[a, YW(a)], [a, gl[0, 1]]]); gl[0, 0] = a; gl[-1, 0] = b
    S = [yw(np.linspace(b, a, 14)), seg(F[0], F[1], n=3), gl, seg(gl[-1], [b, YW(b)], n=7)]; P, N, I, O = ring(DOORS, DWO, S, [0, .16, .5, .84, 1]); n0 = 13; lip(DOORS, 'paint', P[-1][n0:], N[-1][n0:], P[-2][n0:], deep=np.where(P[-1][n0:, 2:] > .30, room(P[-1][n0:], N[-1][n0:], .03), .03)); lip(DOORS, 'paint', P[0], N[0], P[1], r=.012, deep=.016, seg=3)      # the frame turns in softly to the pane: a bright line all round it
    # black rubber behind the gap, on the body
    e = np.r_[seg([DF, .30], [DF, gutz(DF)-.012], n=12), gutline(DF, DR, 16, .010)[1:], seg([DR, gutz(DR)-.012], [DR, .30], n=12)[1:], seg([DR, DB], [DF, DB], n=10)[1:]]; p, n = sideP(e), sideN(e); T = np.gradient(p, axis=0); O = unit(np.cross(T, n)); O = O*np.sign((O*(p-p.mean(0))).sum()); w = np.clip(np.linalg.norm(GUT.n(900)[None, :, [2, 1]]-e[:, None], axis=2).min(1)-.007, .003, .02)[:, None]; skin(BODY, 'black', np.array([p-O*.02-n*.012, p+O*w-n*.012]), np.array([n, n]))      # narrow along the gutter: it looked out of the pillar there
def flange(W, a, b, n, off=0):
    th = np.linspace(np.radians(a), np.radians(b), n); p = W.raw(th, 0*th); zy = p[:, [2, 1]]; c = np.array([W.z0, R0]); return zy+unit(zy-c)*off
def make_sides():
    # in front of the door: under the bonnet's edge, down to the wing and the sill
    e1 = TP.e(pillarfoot())[::-1, [2, 1]]; hb = FR.e(hoodside())[1:, [2, 1]]
    f = flange(WFr, 186, 84, 24, -.014); lo = np.r_[[[DF+GAP+.004, YS]], [[.60, YS]], f]; U = np.r_[e1, hb]; Lw = along(lo, len(U))
    # matched so that the lines stand upright near the door
    t = np.array([0, .1, .25, .42, .6, .78, .9, .96, 1]); D = rowsof(Lw, U, t); P, N = sideP(D), sideN(D); panel(BODY, 'paint', P, N, 'c', deep=room(P[:, 0], N[:, 0], .03))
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
def round_lamp(W, TT, U, P):
    """the front wing's skin: its grid, but rings of points where it swells round the head lamp, and a hole under the lamp's ring"""
    import bpy; from mathutils.geometry import delaunay_2d_cdt; from mathutils import Vector
    xy = lambda q: W.raw(q[:, 0], q[:, 1])[:, :2]; K = np.array([.46, .36]); far = lambda q: np.linalg.norm(xy(q)-LAMP[:2], axis=1); a, b = np.meshgrid(np.linspace(W.t0, 1.2, 160), np.linspace(0, 1, 90), indexing='ij'); G = np.stack([a.ravel(), b.ravel()], 1); GX = xy(G); R = []
    for r, n in ((.93, 36), (1., 36), (1.07, 36), (1.15, 36), (1.24, 36), (1.34, 34), (1.45, 32), (1.57, 32), (1.70, 30), (1.84, 28), (2.02, 26)):
        c = np.arange(n)/n*TAU+(len(R) % 2)*np.pi/n; X = LAMP[:2]+LR*r*np.stack([np.cos(c), np.sin(c)], 1); q = G[((GX[None]-X[:, None])**2).sum(-1).argmin(1)].copy()
        for _ in range(12):
            h = 1e-4; f = xy(q)-X; A = (xy(q+[h, 0])-xy(q-[h, 0]))/(2*h); C = (xy(q+[0, h])-xy(q-[0, h]))/(2*h); D = A[:, 0]*C[:, 1]-A[:, 1]*C[:, 0]; q = q-np.clip(np.stack([(f[:, 0]*C[:, 1]-f[:, 1]*C[:, 0])/D, (A[:, 0]*f[:, 1]-A[:, 1]*f[:, 0])/D], 1), -.1, .1)
        R.append(q[(np.linalg.norm(xy(q)-X, axis=1) < 1e-5) & (q[:, 1] > .012) & (q[:, 1] < .985) & (q[:, 0] > W.t0+.02)])
    assert len(R[0]) == 36; q = np.stack([TT.ravel(), U.ravel()], 1); i, j = np.indices(TT.shape); edge = ((i == 0) | (i == TT.shape[0]-1) | (j == 0) | (j == TT.shape[1]-1)).ravel(); q = q[edge | (far(q) > LR*2.13) | (P[..., 2].ravel() < 1.2)]; o = len(q); q = np.concatenate([q]+R)
    v, _, F = delaunay_2d_cdt([Vector(p) for p in q*K], [(o+k, o+(k+1) % 36) for k in range(36)], [], 0, 1e-7)[:3]; q = np.array([tuple(p) for p in v])/K; T = np.array([tuple(f) for f in F]); m = q[T].mean(1); T = T[~((far(m) < LR*.925) & (m[:, 0] < 1.1))]
    p, n = W.at(q[:, 0], q[:, 1]), W.nor(q[:, 0], q[:, 1], .002); t = np.cross(p[T[:, 1]]-p[T[:, 0]], p[T[:, 2]]-p[T[:, 0]]); T = np.where(((t*n[T[:, 0]]).sum(1) < 0)[:, None], T[:, ::-1], T); return p, n, T
def make_wing(W, nt, nu, part=BODY, mat='wing'):
    th = np.linspace(W.t0, W.t1, nt) if W.lamp is None else np.r_[np.linspace(W.t0, 1.1, nt//2), np.linspace(1.1, W.t1, nt-nt//2+1)[1:]]; u = np.array([0, .02, .06, .13, .22, .32, .43, .54, .65, .75, .84, .91, .96, 1.]) if nu is None else np.linspace(0, 1, nu); TT, U = np.meshgrid(th, u, indexing='ij'); P, N = W.at(TT, U), W.nor(TT, U)
    if W.lamp is None: P2, N2 = P.reshape(-1, 3), N.reshape(-1, 3); T = turn(P2, N2, gtri(*P.shape[:2]))
    else: P2, N2, T = round_lamp(W, TT, U, P)
    B.add(part, mat, P2, N2, T, None, LOD[0]); lip(part, mat, P[:, -1], N[:, -1], P[:, -2], r=.007, deep=.012, seg=3, S1=.4)
    lip(part, mat, P[0], N[0], P[1], r=.004, deep=.01, S1=.5); lip(part, mat, P[-1], N[-1], P[-2], r=.004, deep=.01, S1=.5)
    # its dark inside
    u2 = np.linspace(.03, 1, 7); th2 = np.linspace(W.t0, W.t1, max(10, nt//3)); TT, U = np.meshgrid(th2, u2, indexing='ij'); p, n = W.at(TT, U), W.nor(TT, U); p = p-n*(.010+.03*(1-smooth(LR*1.0, LR*1.9, np.hypot(p[..., 0]-LAMP[0], p[..., 1]-LAMP[1])))[..., None]*(W.lamp is not None)); skin(part, 'dark~in', p, -n)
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
RUB = [(-.0165, -.004), (-.0150, .0045), (-.006, .0082), (.006, .0080), (.0145, .003), (.0155, -.004)]; CHR = [(-.0024, .0101), (.0024, .0101)]      # 'wline': the thin line in it, dark grey on the user's own car, else as the trim
RUBQ = [(-.0135, -.004), (-.0120, .0036), (-.005, .0064), (.004, .0062), (.0100, .002), (.0110, -.004)]; RUBD = [(-.0205, -.0150), (-.0185, -.0103), (-.0145, -.0095), (-.0118, -.0112), (-.0080, -.0088)]      # the door's window sits deeper, in a thin seal inside the rolled edge of the frame
def window_top(hole, n, rows, part=BODY):
    """a window in the top: rubber, its thin chrome line, the pane"""
    h = along(hole*[1, .5], n)/[1, .5]; P, N = TP.P(h), TP.N(h); O = outw(P, N, TP.at(hole[:, 0].mean(), 0)); O[0], O[-1] = unit(O[0]*[0, 1, 1]), unit(O[-1]*[0, 1, 1]); band(part, 'black', P, N, O, RUB); band(part, 'wline~in', P, N, O, CHR)
    ls, W = halfrows(along(hole*[1, .5], rows*2+6)/[1, .5], .012); D = np.stack([np.repeat(ls[:, None], 7, 1), W[:, None]*np.linspace(0, 1, 7)], -1); p, nn = TP.P(D), TP.N(D); skin(part, 'glass', p-nn*.003, nn)
def chains(o):
    """a closed outline cut at its two ends (least and most z): the lower and the upper chain, both from the back to the front"""
    i, j = int(o[:, 0].argmin()), int(o[:, 0].argmax()); a = np.r_[o[i:j+1]] if i < j else np.r_[o[i:], o[:j+1]]; b = np.r_[o[j:i+1]] if j < i else np.r_[o[j:], o[:i+1]]; b = b[::-1]; return (a, b) if a[:, 1].mean() < b[:, 1].mean() else (b, a)
def dense(D, step=.07):
    """a closed outline's own points (its round corners stay round), long stretches divided"""
    o = []
    for a, b in zip(D, np.roll(D, -1, 0)):
        if np.linalg.norm(b-a) > 1e-4: n = max(1, int(np.ceil(np.linalg.norm(b-a)/step))); o += [a+(b-a)*k/n for k in range(n)]
    return np.array(o)
def window_side(part, hole, n, cols, rows=5, rub=RUB, deep=.004):
    h = dense(hole, .10); P, N = sideP(h), sideN(h); O = outw(P, N, sideP(hole.mean(0)), True); band(part, 'black', P, N, O, rub, True)
    a, b = chains(along(hole, 200, closed=True)); D = rowsof(along(a, cols), along(b, cols), rows); p, nn = sideP(D), sideN(D); skin(part, 'glass', p-nn*deep, nn)
def make_rail():
    """the drip rail along the roof's edge, from the windscreen's foot over the door to behind the last window: it covers the gap above the door. Its upper foot lies on the roof's own skin, its ends are round"""
    e = np.array([0, .0012, .004, .009, .016, .026]); a, b = .02, GUT.L-.05; k = np.r_[a+e, np.linspace(a+.05, b-.05, 38), b-e[::-1]]; P = GUT.at(k); N = sideN(P[:, [2, 1]]); O = outw(P, N, V(.55, .75, -.35))
    u = np.clip(np.minimum(k-a, b-k)/.016, 0, 1); w = np.maximum(np.sqrt(1-(1-u)**2), .08)[:, None]; T = unit(np.gradient(P, axis=0)); F = []
    for p, d, o, c in zip(P, T, N, w):      # the point of the roof's skin 6 mm from the edge, square to the rail, and 9 mm under it: the rail's foot dives in steeply, or it would weave in and out of the skin
        l = np.linspace(0, TL, 1600); l = l[np.linalg.norm(TP.at(l, 1.)-p, axis=1).argmin()]; S = TP.at(*np.meshgrid(l+np.linspace(-.13, .13, 200), 1-np.linspace(0, 1, 120)**2*.4, indexing='ij')).reshape(-1, 3)-p; q = S[(np.abs(np.linalg.norm(S, axis=1)-.006)+np.abs(S@d)*3).argmin()]
        m = np.cross(d, q); F.append(p+q*c-unit(m)*np.sign(m@(o+V(0, .3, 0)))*.009)
    R = np.array([P+w*(-O*.0080+N*.0040), P+w*(-O*.0058+N*.0080), P+w*(-O*.0018+N*.0080), P+w*(O*.0015+N*.0045), np.array(F)]); n = gnorm(R); n = n*np.sign((n*N).sum(-1).mean())
    skin(BODY, 'rail~in', np.array([P-O*(.0070*w)-N*.014, R[0]]), np.array([-O, -O])); skin(BODY, 'rail~in', R, n)
STR = [(-.0065, 0), (-.0055, .0035), (-.002, .0062), (.002, .0062), (.0055, .0035), (.0065, 0)]
def strip(part, zy, fade=.02):
    P, N = sideP(zy), sideN(zy); N = unit(N*[1, .25, 1]); O = outw(P, N, P-V(0, 1, 0)); k = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; w = np.clip(np.minimum(k, k[-1]-k)/fade, .25, 1)[:, None]
    A = [P+O*(a*w)+N*(b*w) for a, b in STR]; nn = [O*a+N*b for a, b in ((-1, .3), (-.8, .6), (-.25, 1), (.25, 1), (.8, .6), (1, .3))]; skin(part, 'trim', np.array(A), unit(np.array(nn)))
def make_trim():
    window_top(WSO, 44, 14); window_top(RWO, 40, 12); window_side('doorL', DWO, 56, 14, rub=RUBD, deep=.0140); window_side(BODY, QWO, 48, 12, rub=RUBQ)
    g = GAP+.007; strip(BODY, yw(np.linspace(1.165, DF+g+.004, 16))); strip('doorL', yw(np.linspace(DF-g, DR+g, 14)), .008); strip(BODY, yw(np.linspace(DR-g, -1.075, 12)))
    # the quarter light's bar
    a = np.array([[.176, .970], [.157, 1.214]]); P, N = sideP(a), sideN(a); band('doorL', 'trim', P, N, outw(P, N, P-V(0, 0, 1)), [(-.009, -.0125), (-.008, -.0030), (-.002, -.0018), (-.001, -.0050), (.001, -.0050), (.002, -.0018), (.008, -.0030), (.009, -.0125)])
    # the bonnet's strip and handle, the round badge
    l = np.linspace(.115, 1.045, 26); P, N = FR.at(l, 0*l), FR.nor(l, 0*l); X = V(1, 0, 0); w = np.clip(np.minimum(l-l[0]+.004, l[-1]-l+.004)/.03, .2, 1)[:, None]; A = [P+N*(.0072*w), P+X*(.003*w)+N*(.0062*w), P+X*(.0055*w)+N*(.0032*w), P+X*(.0065*w)-N*.001]; n_ = [N, unit(N+X*.5), unit(N*.5+X), unit(X+N*.1)]; skin('hood|m', 'trim', np.array(A), np.array(n_))
    p0, n0 = FR.at(.055, 0.), FR.nor(.055, 0.); lathe('hood', 'mirror', [(.0240, .0070), (.0255, .0095), (.0285, .0095), (.0305, .006), (.031, -.004)][::-1], p0, n0, 28, up=(0, 0, 1)); B.add('hood', 'badge', *disc(p0+n0*.0078, n0, .0248, 28))
    a, b = FR.at(1.095, 0.), FR.at(1.215, 0.); na = FR.nor(1.1, 0.); path = Path([a-na*.004, a+na*.022+V(0, .004, 0), mix(a, b, .35)+na*.040, mix(a, b, .72)+na*.036, b+na*.018, b+na*.004]); tube('hood', 'chrome', path.n(14), np.interp(np.linspace(0, 1, 14), [0, .15, .5, .85, 1], [.0085, .0075, .0075, .010, .010]), 8, up=na, sx=1.25, sy=.8)
    ball('hood', 'chrome', .0125, b+na*.008-V(0, .012, 0), 10, 6, (1.5, 1, 1)); ball('hood', 'chrome', .0105, a+na*.002, 10, 6, (1.4, 1.2, .8))
def disc(o, n, r, k=20):
    a, b, d = frame(n, (0, 0, 1) if abs(n[1]) > .8 else (0, 1, 0)); t = np.linspace(0, TAU, k+1)[:-1]; P = np.r_[[o], o+np.outer(np.cos(t)*r, a)+np.outer(np.sin(t)*r, b)]; T = np.array([[0, 1+i, 1+(i+1) % k] for i in range(k)]); return P, np.repeat(d[None], k+1, 0), T
def make_lamps():
    # headlamps: a broad round ring, a black gasket, bowl, bulb, ribbed glass
    o = LAMP; r = LR; lathe('lf0', 'chrome', [(r*.95, -.085), (r*1.02, -.036), (r*1.010, -.020), (r*.965, -.006), (r*.90, .003), (r*.84, .0035), (r*.785, -.003), (r*.770, -.016)], o, (0, 0, 1), 32)
    lathe('lf0', 'black', [(r*.772, -.004), (r*.755, .0005), (r*.735, -.003), (r*.73, -.012)], o, (0, 0, 1), 28); lathe(BODY, 'bowl', [(0, -.060), (r*.25, -.056), (r*.50, -.042), (r*.68, -.022), (r*.83, -.013)][::-1], o, (0, 0, 1), 24); lathe('lf0', 'lens', [(r*.745, -.006), (r*.68, .006), (r*.50, .014), (r*.26, .019), (0, .0205)], o, (0, 0, 1), 28)
    lathe(BODY, 'dark~in', [(0, -.138), (r*.55, -.132), (r*.90, -.112), (r*1.03, -.088), (r*1.03, -.048)], o, (0, 0, 1), 18)      # the bowl behind it, seen from under the wing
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
    P = [[0, y0, zf], [.20, y0, zf-sg*.012], [.40, y0, zf-sg*.058], [.56, y0, zf-sg*.108], [.655, y0, zf-sg*.162], [.700, y0, zf-sg*.206], [.716, y0, zf-sg*.240]]; pa = Path(P); u = np.r_[np.linspace(0, pa.L-.055, 16), pa.L-np.array([.034, .018, .010, .005, .0016, 0])]; L = pa.at(u); T = unit(np.gradient(L, axis=0)); T[0] = [1, 0, 0]; O = np.cross(T, V(0, 1, 0)); O = O*np.sign(O[0, 2]*sg); Y = np.repeat(V(0, 1, 0)[None], len(L), 0)
    S = [(-.012, -.049), (.004, -.055), (.019, -.050), (.0285, -.036), (.0285, -.024), (.0225, -.021), (.0225, .004), (.0285, .007), (.031, .020), (.0265, .041), (.011, .054), (-.004, .056), (-.014, .051)]; k = np.sqrt(np.clip(1-((u-(pa.L-.018))/.018).clip(0, 1)**2, 0, 1))[:, None]; w = .72+.28*k      # cut off straight, its corners round
    band(BODY, 'chrome', L, O*w, Y*w, [(b, a) for a, b in S], hard=28); s = [(.0205, -.0205), (.0275, -.0195), (.0295, -.0085), (.0275, .0025), (.0205, .0035)]; band(BODY, 'black', L, O*w, Y*w, [(b, a) for a, b in s])
    for m, q, d in (('chrome', S, 0), ('black', s, .0006)):       # what closes the end
        c = L[-1]+T[-1]*d+np.array([O[-1]*w[-1]*a+Y[-1]*w[-1]*b for a, b in q]); c = np.r_[c, [c.mean(0)]]; n = len(q); B.add(BODY, m, c, np.repeat(T[-1:], n+1, 0), turn(c, np.repeat(T[-1:], n+1, 0), np.array([[n, i, (i+1) % n] for i in range(n)])))
    band(BODY, 'dark', L, O*w, Y*w, [(.051, -.013), (-.050, -.011)])
    for d in (.25, .52): p = pa.at(d); t = unit(pa.at(d+.01)-pa.at(d-.01)); o = np.cross(t, V(0, 1, 0)); o = o*np.sign(o[2]*sg); lathe(BODY, 'chrome', [(.0085, .026), (.0085, .031), (.006, .0335), (0, .0345)], p-V(0, .0085, 0), o, 10)
    # black arms that hold it, and their rubber collars in the wings
    if front: a, b = V(.335, .402, 1.600), V(.350, .408, zf-.045)
    else: a, b = V(.455, .430, -1.66), V(.440, .430, zf+.083)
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
def ribbon(part, mat, P, O, W, w, h, S=None):
    """a flat bar along P: its face towards O, W its sideways; w half its width, h how deep its sides go. Face and two sides, no back"""
    P, O, W = np.asarray(P, float), np.asarray(O, float), np.asarray(W, float); w = np.broadcast_to(np.asarray(w, float), (len(P),))[:, None]; e = .30
    skin(part, mat, np.array([P-W*w, P+W*w]), np.array([unit(O-W*e), unit(O+W*e)]), None if S is None else np.full((2, len(P)), S))
    for s in (1, -1): skin(part, mat.split('~')[0]+'~lip', np.array([P+W*w*s, P+W*w*s-O*h]), np.array([W*s, W*s]), np.array([np.full(len(P), .85), np.full(len(P), .45)]))
def make_wheel():
    """the tyre's tread and the rings on its side are drawn by the game (pattern 6 in 13zx-car.js); 'wh+lat' the black lattice, 'wh+cap' steel in the colour of the car with a chrome cap"""
    w = 'wh'; R = R0; h = .185/2; X = (1, 0, 0); r1 = .196; O = (0, 0, 0)
    lathe(w, 'tyre', [(r1-.004, -h*.80), (.240, -h*1.0), (.292, -h*.94), (R-.004, -h*.74), (R, -h*.42), (R, h*.42), (R-.004, h*.74), (.301, h*.88), (.280, h*.985), (.245, h*1.02), (r1+.02, h*.97), (r1-.004, h*.80)], O, X, 36, hard=60)
    lathe(w, 'dark', [(.194, -h*.80), (0, -h*.78)], O, X, 16)
    # the rim, deep, and its lattice: two crossing sets of bars from the hub out to the rim
    w = 'wh+lat'; barrel = [(.160, -h*.72), (.170, -h*.2), (.172, h*.45), (.179, h*.74), (.187, h*.86), (.195, h*.87), (.199, h*.72)]; lathe(w, 'rim', barrel, O, X, 30, hard=50, S=[.5, .55, .8, 1, 1, 1, 1])
    n = 15; xi, xo = h*.42, h*.40; Q = np.repeat(V(1, 0, 0)[None], 4, 0)
    for i in range(n):
        for s in (-1, 1):
            a0, a1 = TAU*i/n, TAU*(i+s*1.35)/n; g = np.array([a0, mix(a0, a1, .45), mix(a0, a1, .85), a1]); r = np.array([.066, .105, .150, .1735]); p = np.stack([np.array([xi+.004, xi+.010, xi+.006, xo])+.0012*s, r*np.sin(g), r*np.cos(g)], 1)
            T = unit(np.gradient(p, axis=0)*[0, 1, 1]); ribbon(w, 'rim~in', p, Q, np.cross(Q, T), [.0056, .0047, .0047, .0056], .013)
    # the hub: a deep dish, its black cap standing out, four nuts
    lathe(w, 'rim', [(.078, h*.12), (.078, h*.46), (.071, h*.545), (.037, h*.53), (.035, h*.80), (.031, h*.87), (.026, h*.87), (.023, h*.80), (0, h*.80)], O, X, 20, hard=35)
    for i in range(4): a = TAU*(i+.5)/4; lathe(w, 'nut', [(.0105, h*.53), (.0105, h*.66), (.0065, h*.72), (0, h*.72)], (0, .0555*np.sin(a), .0555*np.cos(a)), X, 6, hard=20)
    # a closed dark drum behind it all
    lathe(w, 'dark', [(.172, h*.42), (.166, h*.04), (.160, -h*.46), (.124, -h*.46), (.118, -h*.10), (0, -h*.06)][::-1], O, X, 16, hard=50)
    # steel: the same rim, a pressed dish with ten slots, a domed cap with the little planet on it
    w = 'wh+cap'; lathe(w, 'steel', barrel, O, X, 30, hard=50, S=[.5, .55, .8, 1, 1, 1, 1]); D = [(.1735, h*.20), (.1675, h*.22), (.1600, h*.31), (.1520, h*.44), (.1430, h*.535), (.1320, h*.575), (.1200, h*.565), (.1080, h*.52), (.1040, h*.40)]; lathe(w, 'steel', D, O, X, 30, hard=70, S=[.6, .72, .9, 1, 1, 1, 1, .85, .6])
    for i in range(10):
        a = TAU*(i+.5)/10; u = np.linspace(-1, 1, 7); P = []
        for v in np.linspace(0, 1, 4):
            r, x = mix(.1605, .1455, v), np.interp(mix(.1605, .1455, v), [q[0] for q in D[::-1]], [q[1] for q in D[::-1]])+.0009; e = .115*np.sqrt(1-abs(2*v-1)**3*.75); P.append(np.stack([np.full(7, x), r*np.sin(a+u*e), r*np.cos(a+u*e)], 1))
        P = np.array(P); N = gnorm(P); N *= np.sign(N[..., :1]); skin(w, 'dark~in', P, N)
    lathe(w, 'chrome', [(.1100, h*.46), (.1135, h*.535), (.1115, h*.60), (.1030, h*.70), (.0860, h*.81), (.0620, h*.895), (.0360, h*.94), (.0250, h*.95), (.0240, h*.972), (.0215, h*.975)], O, X, 28, hard=40)
    lathe(w, 'emblem~in', [(.0215, h*.975), (0, h*.980)], O, X, 16)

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
    lathe(name, 'black', [(.011, -.002), (.010, .012), (.0085, .030), (.0065, .034), (0, .035)], o, n, 10); f = lambda dx, up: np.array([o[0]+dx, 0, 0]); e = lambda xx, l: TP.at(l, TP.t(l, abs(xx)))*[np.sign(xx) if xx else 1, 1, 1]; nr = lambda xx, l: TP.nor(l, TP.t(l, abs(xx)))*[np.sign(xx) if xx else 1, 1, 1]
    # a flat arm to the middle of the blade, the blade: a bow, two short ones at its ends, the rubber on the glass
    p = lambda a, h: e(x+a, LB+.034+.042*np.clip((a-.13)/.265, 0, 1.1)**1.4)+nr(x+a, LB+.040)*h; up = nr(x+.265, LB+.04); bow = lambda a, b, h0, h1, k: np.array([p(mix(a, b, u), h0+(h1-h0)*(1-(2*u-1)**2)) for u in np.linspace(0, 1, k)])
    tube(name, 'black', Path([o+g*.9, e(x+.060, LB+.004)+nr(x+.06, LB)*.034, e(x+.165, LB+.034)+nr(x+.165, LB+.03)*.033, p(.250, .029), p(.278, .026)]).n(7), [.0066, .0062, .0056, .0052, .0050, .0050, .0044], 5, up=up, sx=1.25, sy=.62)
    tube(name, 'dark', np.array([p(a, .0085) for a in np.linspace(.130, .393, 8)]), .0062, 4, up=up, sx=.55, sy=1.05); tube(name, 'black', bow(.172, .351, .0135, .0235, 7), .0050, 4, up=up, sx=1., sy=.62)
    for a, b in ((.136, .212), (.311, .387)): tube(name, 'black', bow(a, b, .0105, .0165, 4), .0040, 4, up=up, sx=1., sy=.62)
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
        for s in (-1, 1): D = np.array([[c(e, s*q) for q in (.0040, .0058, .0082)] for e in (-.0235, -.0212, .0212, .0235)]); p, n = TP.P(D), TP.N(D); p = p+n*(np.array([.0002, .0024, -.0002])*np.array([0, 1, 1, 0])[:, None]-.0002)[..., None]; skin(BODY, 'paint~lip', p, unit(n+V(s, 0, 0)*np.array([-.8, .1, .8])[None, :, None]))

# ---------- under it ----------
def make_under():
    z = np.array([1.60, 1.30, .80, .45, -.40, -.82, -1.30, -1.72]); x = np.array([.27, .36, .52, .588, .655, .645, .50, .44]); y = np.array([.285, .27, .255, .25, .25, .26, .29, .32]); P = np.stack([np.stack([x*k, y+0*x, z], 1) for k in (0, .5, 1)]); N = np.zeros_like(P); N[..., 1] = -1; skin(BODY, 'dark', P, N)
    for zc, xx in ((WB, .56), (-WB, .56)): tube(BODY, 'dark', np.array([[0, R0-.01, zc], [xx, R0, zc]]), .032, 8, cap=False)
    # wheel arches: the body's own wall behind the wheels
    for W, a, b in ((WFr, 186, -6), (WRe, -8, 186)):
        f = flange(W, a, b, 16, .01); c = np.array([W.z0, .25]); D = rowsof(f, f*[1, 0]+[0, .25], np.array([0, .5, 1])); D[-1, :, 1] = .25; xx = np.minimum(side(D[..., 0], D[..., 1]), np.interp(D[..., 0], [-1.72, -1.3, -.8, .7, 1.2, 1.63], [.47, .56, .64, .58, .47, .30]))-.004; P = np.stack([xx, D[..., 1], D[..., 0]], -1); N = np.zeros_like(P); N[..., 0] = 1; skin(BODY, 'dark', P, N)
    # silencer and the two tail pipes
    tube(BODY+'!', 'metal', np.array([[-.40, .285, -1.80], [-.38, .285, -1.80], [.38, .285, -1.80], [.40, .285, -1.80]]), [.03, .062, .062, .03], 14); tube(BODY, 'chrome', Path([[.18, .27, -1.80], [.18, .255, -1.90], [.18, .24, -2.0], [.18, .234, -2.040]]).n(6), .019, 14, cap=False); lathe(BODY, 'chrome~in', [(.019, -.012), (.0212, -.004), (.0212, .004), (.0195, .0065), (.0168, .004), (.0160, -.012)], (.18, .2325, -2.050), (0, .15, -1), 14); lathe(BODY, 'dark~in', [(.0165, -.006), (.0130, -.022), (0, -.024)][::-1], (.18, .2325, -2.050), (0, .15, -1), 14)
