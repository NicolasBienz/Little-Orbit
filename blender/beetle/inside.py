"""The Beetle's inside: lining, door cards, dashboard, wheel, levers, seats, what hangs and lies about. The driver sits on the left (+x), his eye at CARM.eye (.33, 1.17, -.16).
~fine after a material: small things, drawn only when you're within about 5 m (C.close in 13zx-car.js). 'out' below always means: towards the people inside."""
from body import *

DIAL = V(.33, .905, .434)                                     # CARM.dial in 13zx-car.js
# ---------- a kit for flat things with round corners ----------
def rgrid(w, h, r, ins, nu, nv):
    """a grid over a rectangle with round corners: rows at the insets ins from its edge, nu x nv squares inside. X, Y, E (how far in from the edge)"""
    f = lambda a, n: np.r_[-a/2+np.array(ins), np.linspace(-a/2+ins[-1], a/2-ins[-1], n+1)[1:-1], a/2-np.array(ins)[::-1]]
    X, Y = np.meshgrid(f(w, nu), f(h, nv), indexing='ij'); cx, cy = w/2-r, h/2-r; u, v = (np.abs(X)-cx)/r, (np.abs(Y)-cy)/r; k = (u > 0) & (v > 0); m = np.where(k, np.maximum(u, v)/np.maximum(np.hypot(u, v), 1e-9), 1)
    X, Y = np.where(k, np.sign(X)*(cx+u*m*r), X), np.where(k, np.sign(Y)*(cy+v*m*r), Y); q0, q1 = np.abs(X)-cx, np.abs(Y)-cy; return X, Y, r-np.hypot(np.maximum(q0, 0), np.maximum(q1, 0))-np.minimum(np.maximum(q0, q1), 0)
def pad(part, mat, f, c, w, h, r, prof, nu=4, nv=3, up=None, S=None, split=None):
    """a slab with rolled edges lying on a surface: f(a, b, out) -> its points, c its middle, prof [[in from the edge, out]...], up(X, Y, E) = more out. split (inset, material): its middle in another material"""
    p = np.array(prof, float); X, Y, E = rgrid(w, h, r, p[:, 0], nu, nv); Z = np.interp(E, p[:, 0], p[:, 1]); Z = Z if up is None else Z+up(X, Y, E); P = f(c[0]+X, c[1]+Y, Z); O = f(c[0]+X, c[1]+Y, Z+.01)-P; N = gnorm(P); N = N*np.sign((N*O).sum())
    if split is None: skin(part, mat, P, N, S); return P, N
    I = np.arange(X.size).reshape(X.shape); a, b, d, e = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel(); T = np.concatenate([np.stack([a, b, d], 1), np.stack([a, d, e], 1)]); k = E.reshape(-1)[T].min(1) > split[0]-1e-6; q, n = P.reshape(-1, 3), N.reshape(-1, 3); T = turn(q, n, T)
    B.add(part, mat, q, n, T[~k]); B.add(part, split[1], q, n, T[k]); return P, N
def toline(p, L, closed=True):
    """how far points are from a line"""
    L = np.r_[L, L[:1]] if closed else L; a, d = L[:-1], np.diff(L, axis=0); q = np.asarray(p, float)[..., None, :]-a; t = np.clip((q*d).sum(-1)/np.maximum((d*d).sum(-1), 1e-12), 0, 1); return np.linalg.norm(q-d*t[..., None], axis=-1).min(-1)
def inward(P, N): n = gnorm(P); return n*np.sign(-(n*N).sum())
def knob(part, mat, o, n, prof, k=10, **q): lathe(part, mat, prof, o, n, k, **q)

# ---------- the door from inside: a pressed steel pan, the window's frame, the card and what sits on it ----------
RIM, PAN = .034, .056                                          # how far behind the outer skin its rim and its flat middle lie
g_ = GAP+.004; DZ0, DZ1, DLO = DR+g_, DF-g_, DB+g_
_gl = gutline(DZ1, DZ0, 14, .016); _gl[0, 0] = DZ1; _gl[-1, 0] = DZ0; DOUT = np.r_[[[DZ0, DLO], [DZ1, DLO]], _gl]
def toedge(D, k=.012):
    """how far in from the door's edge, its corners rounded: a soft minimum over its sides"""
    d = np.stack([toline(D, DOUT[1:3]), toline(D, DOUT[:2]), toline(D, DOUT[[-1, 0]]), toline(D, _gl, False)], -1); m = d.min(-1); return m-k*np.log(np.exp((m[..., None]-d)/k).sum(-1))
def doordeep(D): e, h = toedge(D), toline(D, DWO); return mix(.017, mix(RIM, PAN, smooth(.004, .026, e)), smooth(.004, .040, h))
def doorf(z, y, o): D = np.stack(np.broadcast_arrays(np.asarray(z, float), np.asarray(y, float)), -1); return sideP(D)-sideN(D)*(PAN+np.asarray(o, float))[..., None]
def rubber_in(part, P, N, inside, closed=False, prof=((-.013, .003), (-.010, .012), (.002, .0185), (.011, .0185), (.014, .013))):
    """the window's rubber from inside. P N its line on the skin"""
    O = outw(P, N, inside, closed); band(part, 'black~fine', P, -N, O, prof, closed)
def fittings(part, f, z0=0.):
    """a crank for the window, the lever that opens the door, an armrest to pull it shut by, a pocket, the lock's button. f(z, y, out) = the card"""
    at = lambda z, y: (f(z, y, 0.), unit(f(z, y, .01)-f(z, y, 0.)))
    o, n = at(.150, .672); knob(part, 'chrome~fine', o, n, [(.023, -.002), (.0225, .003), (.017, .006), (.009, .008), (.009, .020), (.007, .023), (0, .0235)], 12); a = unit(V(0, -.70, .71)-n*(V(0, -.70, .71)@n)); e = o+a*.098; tube(part, 'chrome~fine', np.array([o+n*.017-a*.010, o+n*.018+a*.03, e-a*.02+n*.022, e+n*.022]), [.0065, .0062, .0052, .0062], 6, up=n, sx=1.25, sy=.62); knob(part, 'black~fine', e, n, [(.0075, .020), (.0105, .026), (.0115, .038), (.010, .049), (.005, .053), (0, .0535)], 10)
    pad(part, 'black~fine', f, (.262, .764), .105, .046, .012, [(0, -.001), (.002, .004), (.006, .0045), (.010, .001), (.014, -.001)], 1, 1); o, n = at(.292, .764); knob(part, 'chrome~fine', o, n, [(.011, 0), (.011, .010), (.007, .013), (0, .0135)], 8); tube(part, 'chrome~fine', np.array([f(.292, .764, .011), f(.262, .766, .015), f(.232, .768, .015), f(.216, .768, .011)]), [.0085, .0080, .0072, .0055], 6, up=n, sx=.55, sy=1.0)
    # the armrest: a padded bar whose front end turns up
    L = Path([f(z, y, d) for z, y, d in ((-.335, .598, .000), (-.31, .602, .026), (-.22, .606, .036), (-.08, .610, .038), (.005, .622, .032), (.035, .648, .006))]); tube(part, 'leather', L.n(11), [.016, .023, .026, .027, .027, .027, .027, .027, .026, .024, .016], 8, up=(0, 1, 0), sx=1.0, sy=.80)
    # the pocket in front, its elastic edge
    z = np.linspace(.105, .398, 8); y = np.array([.384, .392, .44, .50, .536]); Z, Y = np.meshgrid(z, y, indexing='ij'); u = np.clip((Z-.105)/.293, 0, 1); b = np.clip(1-(2*u-1)**4, 0, 1); q = np.array([0, .012, .024, .029, .025]); P = f(Z, Y-.012*(1-(2*u-1)**2)*(Y > .53), .002+b*q[None]); skin(part, 'leather', P, inward(P, sideN(np.stack([Z, Y], -1)))); tube(part, 'piping~fine', P[:, -1], .0048, 5, cap=False)
    o = sideP(np.array([-.338, .945]))-V(.036, 0, 0); knob(part, 'black~fine', o, V(0, 1, 0), [(.0085, -.010), (.0085, -.002), (.0048, .002), (.0048, .014), (.0085, .020), (.0080, .028), (0, .030)], 8)
def inset2(L, d):
    """a closed flat outline, d further in"""
    c = L.mean(0); e = unit(np.roll(L, -1, 0)-L); m = np.stack([-e[:, 1], e[:, 0]], 1); m = m*np.sign((m*(c-L)).sum()); k = np.roll(m, 1, 0); b = unit(m+k); return L+b*(d/np.maximum((b*m).sum(1), .45))[:, None]
def between(I, O, hole, edge, hs, ds):
    """rows of points from a window's outline I to the points O opposite, by their true distance from both edges (hs from the window, ds from the edge): where the skin bends"""
    v = O-I; L = np.linalg.norm(v, axis=1); u = v/L[:, None]; ch, ce = (np.clip(toline(a, l)/.02, .5, 1) for a, l in ((I+u*.02, hole), (O-u*.02, edge))); a, b = np.outer(hs, 1/ch), np.outer(ds[::-1], 1/ce); f = np.minimum(1, .96*L/(a[-1]+b[0])); return I[None]+u[None]*np.r_[a*f, L-b*f][..., None]
def make_door_in():
    part = 'doorL'; ins = np.array([0, .007, .020, .032]); z = np.r_[DZ0+ins, np.linspace(DZ0+.032, DZ1-.032, 13)[1:-1], DZ1-ins[::-1]]; y = np.r_[DLO+ins, .50, .68]; D = np.stack(np.meshgrid(z, y, indexing='ij'), -1); D = np.concatenate([D, yw(z)[:, None]], 1); P = sideP(D)-sideN(D)*doordeep(D)[..., None]; skin(part, 'inpaint', P, inward(P, sideN(D)))
    gl = gutline(DZ1, DZ0+.075, 28, .016); gl = np.r_[gl, gutline(DZ1, DZ0, 30, .016)[-1:]]; gl[0, 0] = DZ1; gl[-1, 0] = DZ0; k = np.array([.055, .040, .027, .016, .007])[:, None]; r = [DZ0, YW(DZ0)]-gl[-1]; r = r/np.linalg.norm(r); q = unit(gl[-2]-gl[-1]); S = [yw(z), seg([DZ1, YW(DZ1)], gl[0], n=3), np.r_[gl[:-1], gl[-1]+q*k, gl[-1:]], np.r_[gl[-1:], gl[-1]+r*k[::-1], seg(gl[-1]+r*.05, [DZ0, YW(DZ0)], n=9)]]; _, I, O = ringD(DWO, S, [0, 1]); D = between(I, O, DWO, DOUT, np.array([0, .006, .016, .027, .040]), np.array([0, .007, .014, .020, .030])); P = sideP(D)-sideN(D)*doordeep(D)[..., None]; skin(part, 'inpaint', P, inward(P, sideN(D)))
    h = dense(DWO); rubber_in(part, sideP(h), sideN(h), sideP(DWO.mean(0)), True, ((-.0140, .0120), (-.0115, .0165), (.002, .0200), (.011, .0190), (.014, .013)))
    # rubber strip on the door's rim (seen when it's open), the lock on its back edge
    e = inset2(DOUT, .006); r = np.zeros(len(e)); r[[0, 1, 2, -1]] = .012; e = dense(rpoly(e, r, 3)); tube(part, 'black~fine', sideP(e)-sideN(e)*(RIM+.0005), .0050, 4, closed=True); box(part, 'metal~fine', .022, .075, .004, sideP(np.array([DZ0, .80]))+V(-.022, 0, -.001), .001)
    # the card: padded, pressed pleats between two seams (the game draws them, pattern 7), a chrome line
    pad(part, 'card', doorf, ((.424-.409)/2, .604), .833, .464, .045, [(0, -.004), (.0015, .003), (.006, .0065), (.018, .0075)], 7, 4); z = np.linspace(-.395, .41, 8); a = doorf(z, 0*z+.782, 0*z+.0075); n = -sideN(np.stack([z, 0*z+.782], 1)); skin(part, 'chrome~fine', np.array([a-V(0, .0045, 0), a+n*.003, a+V(0, .0045, 0)]), np.array([unit(n-V(0, .8, 0)), n, unit(n+V(0, .8, 0))])); fittings(part, lambda z, y, o: doorf(z, y, np.asarray(o, float)+.0075))

# ---------- the lining: cloth over the roof, round the windows, down to the waist; cards below it ----------
_le = np.linspace(LB-.05, TP.l(.62, -1.68), 900); _ez = TP.e(_le)
def welt(z=None, l=None):
    """the line where the roof's lining and the sides' meet, just inside the gutter"""
    l = np.interp(z, _ez[::-1, 2], _le[::-1]) if l is None else np.asarray(l, float); p = TP.e(l); return p-unit(TP.nor(l, 0*l+1)+sideN(p[..., [2, 1]]))*.017
RV, RD = np.array([0, .25, .5, .72, .88, 1]), np.array([.025, .025, .025, .024, .021, 0])      # across the roof from the middle to the gutter: t, how far under the skin
def surD(hole, l0, l1, n, rows):
    """like surround (body.py), only the places: (l, t) between a window and the lines l0, l1 and the gutter"""
    m = hole*[1, .5]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(m, axis=0), axis=1))]; i, j = int((m[:, 0]-m[:, 1]*.6).argmin()), int((m[:, 0]+m[:, 1]*.6).argmax()); f0, f1 = d[i]/d[-1], d[j]/d[-1]
    q = len(RV); I = np.r_[along(m, q, 0, f0), along(m, n, f0, f1)[1:], along(m, q, f1, 1)[1:]]/[1, .5]; O = np.r_[np.stack([0*RV+l0, RV], 1), seg([l0, 1], [l1, 1], n=n)[1:], np.stack([0*RV+l1, RV[::-1]], 1)[1:]]; return rowsof(I, O, rows), O
LSH = TP.l(.977, -1.418)                                       # where the lining ends under the back window: over the engine lid's upper edge
def make_lining():
    r = [0, .10, .35, .7, 1]; dp = np.array([.012, .017, .024, .025, .024])
    for hole, l0, l1, n in ((WSO, LB-.030, LRoof0, 9), (RWO, LRoof1, LSH, 8)):
        D, O = surD(hole, l0, l1, n, r); P = TP.P(D)-TP.N(D)*dp[:, None, None]; P[-1] = TP.P(O)-TP.N(O)*np.interp(O[:, 1], RV, RD)[:, None]; k = O[:, 1] > .999; P[-1][k] = welt(l=O[k, 0]); P[-2][k] = mix(P[-3][k], P[-1][k], .55); P[D[..., 1] == 0, 0] = 0; skin(BODY, 'cloth', P, inward(P, TP.N(D)))
        h = along(hole*[1, .5], 26)/[1, .5]; p, n_ = TP.P(h), TP.N(h); O = outw(p, n_, TP.at(hole[:, 0].mean(), 0)); O[0], O[-1] = unit(O[0]*[0, 1, 1]), unit(O[-1]*[0, 1, 1]); band(BODY, 'black~fine', p, -n_, O, [(-.013, .003), (-.010, .012), (.002, .0185), (.011, .0185), (.014, .013)])
    ls = np.linspace(LRoof0, LRoof1, 9); D = np.stack(np.meshgrid(ls, RV, indexing='ij'), -1); P = TP.P(D)-TP.N(D)*RD[None, :, None]; P[:, -1] = welt(l=ls); P[:, 0, 0] = 0; skin(BODY, 'cloth', P, inward(P, TP.N(D)))
    # the sides behind the door, round the window
    a = DR-g_; zz = TP.e(np.linspace(TP.l(1.12, -1.295), TP.l(.88, -1.492), 200)); i = int(np.abs(zz[:, 1]-YW(zz[:, 2])).argmin()); ze = zz[i, 2]; g = np.array([[p[2], p[1]] for p in TP.e(np.linspace(TP.l(1.466, -.35), TP.l(1.12, -1.295), 300))]); g = g[g[:, 0] < a]; g = np.r_[[[a, gutz(a)]], g, zz[:i+1, [2, 1]]]
    D, I, O = ringD(QWO, [yw(np.linspace(ze, a, 8)), seg([a, YW(a)], [a, gutz(a)], n=5), along(g, 14)], [0, .15, .5, 1]); P = sideP(D)-sideN(D)*np.array([.012, .017, .026, .030])[:, None, None]; k = np.arange(len(O)) >= 11; k[-1] = False; P[-1][k] = welt(O[k, 0]); fr = np.abs(O[:, 0]-a) < 1e-6; P[-1][fr] = sideP(O[fr])-sideN(O[fr])*RIM; skin(BODY, 'cloth', P, inward(P, sideN(D)))
    h = dense(QWO); rubber_in(BODY, sideP(h), sideN(h), sideP(QWO.mean(0)), True)
    # a soft welt along the gutter, over the doors too
    z = np.r_[.455, .43, .40, .36, .30, np.linspace(.23, -1.16, 17)]; w = welt(z); s = smooth(.28, .42, z); w[:, 0] -= .009*s; tube(BODY, 'cloth', w, .0085-.0055*s, 5, cap=False)      # thin and further in at the pillar's foot, or it peeps out beside the door
    # below the waist: a card, bulging over the wheel
    z = np.r_[a, a-.010, np.linspace(a-.07, -.78, 4), -.82, -.86, -.92, -1.10, -1.31]; y = np.array([.30, .36, .47, .56, .60, .64, .68, .72, .80, .85, .862]); D = np.stack(np.meshgrid(z, y, indexing='ij'), -1); w = YW(z); D[:, -1, 1] = w+.010; D[:, -2, 1] = w+.006; D[:, -3, 1] = np.minimum(D[:, -3, 1], w-.03); d = mix(RIM, .047, smooth(0, .03, a-D[..., 0])); d[:, -1] = .022; arch = (1-smooth(.795, .852, D[..., 1]))*(1-smooth(-.86, -.80, D[..., 0]));      # it stands in the car as a box beside the bench
    X = side(D[..., 0], D[..., 1])-d; X = X-np.maximum(X-.540, 0)*arch; P = np.stack([X, D[..., 1], D[..., 0]], -1); skin(BODY, 'card', P, inward(P, sideN(D)))
    # in front of the door, beside the feet
    z = np.array([DF+g_, DF+g_+.010, .56, .68, .80]); y = np.array([.30, .50, .70, .82, .90]); D = np.stack(np.meshgrid(z, y, indexing='ij'), -1); D[:2, -1, 1] = .965; D[2, -1, 1] = .93; d = mix(RIM, .045, smooth(0, .02, D[..., 0]-DF-g_)); P = np.stack([np.minimum(side(D[..., 0], D[..., 1])-d, np.interp(D[..., 0], [.47, .80], [.70, .50])), D[..., 1], D[..., 0]], -1); skin(BODY, 'carpet', P, inward(P, sideN(D)))
    # the sill, its tread plate
    z = np.linspace(DF+g_, DR-g_, 6); x = side(z, 0*z+.31); pr = [(.002, .272), (.002, .306), (.005, .312), (.030, .3135), (.036, .3165), (.038, .324), (.082, .324), (.088, .318), (.090, .298)]; P = np.array([[[x[i]-d, y, z[i]] for d, y in pr] for i in range(6)]); N = gnorm(P); N = N*np.sign(N[:, 3:7, 1].sum()); skin(BODY, 'inpaint', P, N); z = np.linspace(DF-.02, DR+.02, 6); P = np.array([[[x[i]-d, y, z[i]] for d, y in ((.0405, .3245), (.0425, .3268), (.0775, .3268), (.0795, .3245))] for i in range(6)]); N = gnorm(P); N = N*np.sign(N[..., 1].sum()); skin(BODY, 'tread', P, N)
def make_floor():
    P = np.array([[[x, .30, z] for z in (.80, .62, .45, .10, -.25, -.60, -.92, -1.22)] for x in (0, .10, .22, .45, .60)]); N = np.zeros_like(P); N[..., 1] = 1; skin(BODY, 'carpet', P, N)
    # the tunnel in the middle, the wall in front of the feet with its slope
    z = np.array([.80, .62, .30, 0, -.30, -.62]); pr = [(0, .412), (.040, .411), (.064, .401), (.078, .382), (.086, .34), (.090, .30)]; P = np.array([[[x, y+(.035*smooth(.55, .80, q)), q] for x, y in pr] for q in z]); N = gnorm(P); N = N*np.sign((N*[1, 1, 0]).sum()); skin(BODY, 'carpet', P, N)
    P = np.array([[[x, y, zz] for y, zz in ((.30, .690), (.36, .735), (.46, .785), (.62, .80), (.76, .80), (.88, .775))] for x in (0, .12, .30, .44, .52)]); N = gnorm(P); N = N*np.sign(-N[..., 2].sum()); skin(BODY, 'carpet', P, N)
    # rubber mats with a raised edge
    top = lambda x, z, o: np.stack(np.broadcast_arrays(x, .3005+np.asarray(o, float), z), -1)
    for c, w, h in (((.325, .385), .40, .50), ((.325, -.665), .42, .17)): pad(BODY, 'mat~fine', top, c, w, h, .04, [(0, 0), (.001, .008), (.008, .0085), (.011, .0045), (.016, .004)], 3, 3)
    # behind the bench: the shelf and the low wall behind it, up to the lining
    P = np.array([[[(side(z, .888)-.028)*k, .888, z] for z in (-1.22, -1.30, -1.386)] for k in (0, .45, .8, 1)]); N = np.zeros_like(P); N[..., 1] = 1; skin(BODY, 'carpet', P, N)
    e = P[-1]; P = np.array([e, e+[.004, .055, 0]]); skin(BODY, 'carpet', P, np.broadcast_to(V(-1, 0, 0), P.shape))      # turned up at its ends, behind the lining
    t = np.linspace(0, 1, 9); a = np.stack([0*t+LSH, t], 1); a = TP.P(a)-TP.N(a)*.024; a[-1] = welt(l=LSH); lb = TP.l(.880, -1.487); b = np.stack([0*t+lb, t], 1); b = TP.P(b)-TP.N(b)*.030; b[-1] = welt(l=lb); b[:, 2] = np.maximum(b[:, 2], -1.388); b[:, 1] = .8885; a[0, 0] = b[0, 0] = 0; P = np.array([a, a*.5+b*.5, b]); n = gnorm(P); skin(BODY, 'cloth', P, n*np.sign(n[..., 2].sum()))

# ---------- seats ----------
def cushion(part, w, h, d, o, R, r=.06, nu=5, nv=5, seam=.070):
    """a padded block: round edges, a pleated middle inside a welt (its +z is where he sits)"""
    R = np.asarray(R); f = lambda x, y, z: np.stack(np.broadcast_arrays(x, y, z), -1)@R.T+o; pr = [(0, 0), (.006, d*.24), (.020, d*.38), (.044, d*.475), (seam, d*.49)]; crown = lambda X, Y, E: .016*smooth(.05, min(w, h)*.5, E)-.004*np.exp(-((E-seam)/.007)**2)
    pad(part, 'leather', f, (0, 0), w, h, r, pr, nu, nv, up=crown, split=(seam, 'pleat')); g = lambda x, y, z: f(x, y, -np.asarray(z, float)); pad(part, 'leather', g, (0, 0), w, h, r, [(0, 0), (.008, d*.26), (.030, d*.42), (.060, d*.45)], max(1, nu-3), max(1, nv-3))
    q = rr(w*.998, h*.998, r, 4); tube(part, 'piping', np.c_[q, 0*q[:, 0]]@R.T+o, .0062, 4, closed=True); q = rr(w-2*seam, h-2*seam, max(r-seam, .018), 2); tube(part, 'piping~fine', np.c_[q, 0*q[:, 0]+d*.488]@R.T+o, .0040, 3, closed=True)
def make_seats():
    x = .33; p = BODY; cushion(p, .47, .48, .15, V(x, .410, -.275), rot('x', -np.pi/2-.10)); cushion(p, .46, .57, .125, V(x, .735, -.560), rot('x', -.20), nv=6)
    # its frame, the rails, the round wheel that tips the back
    box(p, 'dark', .37, .085, .40, V(x, .335, -.27), .004)
    for s in (1, -1): knob(p, 'metal~fine', V(x+s*.232, .470, -.490), V(s, 0, 0), [(.030, -.012), (.030, -.002), (.026, .003), (0, .004)], 14); box(p, 'metal~fine', .006, .012, .46, V(x+s*.15, .306, -.24), .001)
    knob(p, 'black~fine', V(x+.236, .470, -.490), V(1, 0, 0), [(.021, .002), (.021, .016), (.017, .021), (0, .022)], 12)
    cushion('body', 1.03, .46, .16, V(0, .425, -.935), rot('x', -np.pi/2-.12), nu=8, nv=4); cushion('body', 1.02, .50, .14, V(0, .735, -1.205), rot('x', -.32), nu=8, nv=5)
    # belts: from the pillar behind the door down to the floor, the tongue hanging on it, the buckle beside the tunnel
    q = lambda z, y, o=.034: sideP(np.array([z, y]))-sideN(np.array([z, y]))*o; L = Path([q(-.505, 1.105, .036), q(-.500, 1.09, .047), q(-.495, .95, .052), q(-.490, .72, .066), q(-.488, .50, .064), q(-.487, .345, .058)]).n(9); n = -sideN(L[:, [2, 1]]); W = unit(np.cross(np.gradient(L, axis=0), n)); skin(p, 'strap', np.array([L-W*.023, L+W*.023]), np.array([n, n]))
    knob(p, 'black~fine', q(-.505, 1.112, .030), -sideN(np.array([-.505, 1.112])), [(.026, 0), (.026, .008), (.020, .013), (0, .014)], 12); box(p, 'metal~fine', .004, .050, .030, L[5]+n[5]*.006, .001); box(p, 'black~fine', .010, .026, .050, L[5]+n[5]*.007+V(0, .018, 0), .002); box(p, 'black~fine', .050, .10, .040, L[-1]+V(-.012, .01, 0), .004)
    tube(p, 'strap', np.array([[.105, .315, -.44], [.100, .39, -.425], [.098, .43, -.415]]), .010, 4, up=(1, 0, 0), sx=2.0, sy=.35); box(p, 'black~fine', .024, .062, .046, V(.097, .462, -.408), .004, rot('x', .25)); box(p, 'redk~fine', .016, .006, .030, V(.097, .495, -.399), .001, rot('x', .25))

# ---------- the dashboard ----------
DX = np.array([0, .15, .30, .45, .56]); DZ = np.array([.505, .500, .487, .462, .436]); zc = lambda x: np.interp(np.abs(x), DX, DZ); FY = np.array([.765, .772, .785, .81, .90, .962]); FZ = np.array([.06, .01, -.012, -.024, -.030, -.030])
def dashf(x, y, o): x, y, o = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(o, float)); return np.stack([x, y, zc(x)+np.interp(y, FY, FZ)-o], -1)
def dashn(x, y): h = .004; n = np.cross(dashf(x, y+h, 0)-dashf(x, y-h, 0), dashf(x+h, y, 0)-dashf(x-h, y, 0)); return unit(n*-np.sign(n[2]))       # which way it faces there
def make_dash():
    p = 'body'; x = np.sort(np.r_[-DX[:0:-1], DX, .075, -.075, .225, -.225, .375, -.375, .51, -.51])
    P = np.array([[[a, y, zc(a)+z] for z, y in zip(FZ, FY)] for a in x]); N = gnorm(P); N = N*np.sign(-N[..., 2].sum()); skin(p, 'paint', P, N)
    top = [(-.030, .9625), (-.0375, .966), (-.041, .976), (-.036, .990), (-.020, 1.000), (.010, 1.005), (.045, 1.012)]; P = np.array([[[a, y, zc(a)+z] for z, y in top] for a in x])
    for i, a in enumerate(x): l = np.linspace(0, .30, 90); q = TP.at(l, TP.t(l, abs(a))); q = q[np.argsort(q[:, 2])]; P[i, -3:, 1] = np.minimum(P[i, -3:, 1], np.interp(P[i, -3:, 2], q[:, 2], q[:, 1])-[.008, .009, .010])      # it ends under the steel before the windscreen
    N = gnorm(P); N = N*np.sign((N*V(0, .7, -.7)).sum()); skin(p, 'pad', P, N)
    n = V(0, 0, -1)
    # a chrome line along its lower edge
    a = dashf(x, 0*x+.793, 0*x); skin(p, 'chrome', np.array([a+V(0, -.004, .001), a+n*.0032, a+V(0, .004, .001)]), np.array([np.repeat(unit(V(0, s, -1))[None], len(x), 0) for s in (-.9, 0, .9)]))
    # the speedometer
    lathe(p, 'chrome', [(.076, -.040), (.076, -.004), (.074, .003), (.069, .006), (.0645, .004), (.063, -.007)], DIAL, n, 32); B.add(p, 'dial', *disc(DIAL+V(0, 0, .006), n, .064, 32))
    # fresh air on the left, the loudspeaker's grille in the middle
    c = dashf(.470, .895, 0); n1 = dashn(.470, .895); knob(p, 'chrome', c, n1, [(.034, -.002), (.0335, .004), (.029, .0065), (.0265, .004), (.0255, -.004)], 18); B.add(p, 'black', *disc(c+n1*.0022, n1, .0262, 14))
    for i in range(-2, 3): w = np.sqrt(.0250**2-(i*.0092)**2); z = np.array([-w, w]); a = c+n1*.0045+z[:, None]*unit(V(1, 0, 0)-n1*n1[0])+V(0, i*.0092, 0); skin(p, 'metal~fine', np.array([a-V(0, .0026, 0)+n*.002, a+V(0, .0026, 0)-n*.001]), np.repeat(unit(V(0, .55, -1))[None, None], 2, 0).repeat(2, 1))
    gx, gy, gw, gh = .105, .912, .235, .076; pad(p, 'chrome', dashf, (gx, gy), gw+.016, gh+.016, .012, [(0, 0), (.0015, .0048), (.005, .0058), (.0085, .003)], 6, 2, split=(.0084, 'black'))
    for i in range(7): y = gy+(i-3)*.0108; z = np.linspace(gx-gw/2, gx+gw/2, 7); a = dashf(z, 0*z+y, 0*z+.0035); skin(p, 'chrome~fine', np.array([a+V(0, -.0034, .0015), a+n*.0035, a+V(0, .0034, .0015)]), np.array([np.repeat(unit(V(0, s, -1))[None], 7, 0) for s in (-1, 0, 1)]))
    # the radio: its scale, five keys, two knobs
    rx, ry = .105, .828; pad(p, 'black', dashf, (rx, ry), .222, .058, .006, [(0, 0), (.001, .005), (.004, .006)], 5, 1); pad(p, 'radio', dashf, (rx, ry+.0085), .128, .030, .002, [(0, .0062), (.001, .0068)], 4, 1)
    for i in range(5): box(p, 'chrome~fine', .0205, .0095, .012, dashf(rx-.0512+i*.0256, ry-.0170, .009), .0015)
    for s in (1, -1): c = dashf(rx+s*.088, ry, .006); knob(p, 'chrome~fine', c, dashn(rx+s*.088, ry), [(.0165, 0), (.0160, .003), (.0115, .004), (.0110, .016), (.0095, .018), (0, .0185)], 14)
    # switches with black buttons, the ashtray
    for a, y in ((.452, .832), (.408, .820), (-.045, .905)): c = dashf(a, y, 0); n1 = dashn(a, y); knob(p, 'chrome~fine', c, n1, [(.0135, 0), (.0130, .003), (.0065, .004), (.0055, .010)], 12); knob(p, 'black~fine', c, n1, [(.0068, .009), (.0112, .012), (.0112, .021), (.0092, .024), (0, .0245)], 12)
    pad(p, 'black', dashf, (-.062, .832), .076, .048, .007, [(0, .0006), (.002, .0008)], 1, 1); pad(p, 'paint', dashf, (-.062, .832), .070, .042, .006, [(0, .001), (.0012, .005), (.004, .006)], 1, 1); box(p, 'chrome~fine', .040, .005, .008, dashf(-.062, .846, .009), .001)
    # the glove box, its button, the handle over it
    gx, gy, gw, gh = -.312, .872, .345, .140; pad(p, 'black', dashf, (gx, gy), gw+.007, gh+.007, .020, [(0, .0005), (.002, .0007)], 6, 2); pad(p, 'paint', dashf, (gx, gy), gw, gh, .018, [(0, .0006), (.0012, .0040), (.004, .0055), (.012, .006)], 6, 3); c = dashf(gx, gy+.045, .006); knob(p, 'chrome~fine', c, n, [(.0135, -.001), (.0130, .004), (.0090, .006), (.0085, .010), (0, .011)], 14)
    a = [(-.185, .955, -.004), (-.190, .957, .020), (-.215, .958, .036), (-.31, .958, .040), (-.405, .958, .036), (-.430, .957, .020), (-.435, .955, -.004)]; tube(p, 'black', Path(dashf(*np.array(a).T)).n(13), [.0095, .0095, .0098, .0102, .0105, .0105, .0105, .0105, .0105, .0102, .0098, .0095, .0095], 7)
    for s in (-.186, -.434): knob(p, 'chrome~fine', dashf(s, .955, 0), n, [(.0155, -.002), (.0150, .004), (.0110, .007)], 12)
def make_steer():
    n = 'steer'; r = .20; tube(n, 'black', np.array([[r*np.cos(a), r*np.sin(a), 0] for a in np.linspace(0, TAU, 33)[:-1]]), .012, 7, closed=True)
    for s in (1, -1): tube(n, 'black', np.array([[.030*s, -.004, -.030], [.10*s, -.010, -.018], [.192*s, -.012, -.002]]), [.010, .0085, .008], 7, up=(0, 0, 1), sx=1.5, sy=.7, cap=False)
    lathe(n, 'black', [(.036, -.050), (.038, -.030), (.034, -.018), (.026, -.013)], (0, 0, 0), (0, 0, 1), 18); lathe(n, 'chrome~fine', [(.026, -.013), (.0245, -.0095), (.0225, -.0095)], (0, 0, 0), (0, 0, 1), 18); B.add(n, 'emblem', *disc(V(0, 0, -.0098), V(0, 0, 1), .0228, 18)); a = np.linspace(np.pi*1.08, np.pi*1.92, 15); tube(n, 'chrome', np.stack([.128*np.cos(a), .128*np.sin(a), 0*a-.010], 1), .0045, 5)
    # the column: its cover, the stalk for the indicators, the key with a little planet on it
    ax = 'steerAx'; lathe(ax, 'black', [(.024, -.34), (.026, -.12), (.034, -.085), (.036, -.058)], (0, 0, 0), (0, 0, 1), 12, hard=60); tube(ax, 'black', np.array([[0, 0, -.33], [0, 0, -.45]]), .016, 7)
    tube(ax, 'metal~fine', np.array([[.028, 0, -.080], [.085, .004, -.074], [.128, .008, -.066]]), .0042, 5); tube(ax, 'black~fine', np.array([[.122, .0076, -.067], [.150, .0095, -.063], [.168, .0108, -.060]]), [.0062, .0082, .0070], 7)
    knob(ax, 'chrome~fine', V(-.024, .010, -.105), unit(V(-1, .25, .55)), [(.0125, 0), (.0125, .010), (.009, .013), (0, .0135)], 10); k = V(-.040, .014, -.096); d = unit(V(-1, .25, .55)); box(ax, 'metal~fine', .016, .018, .0022, k+d*.010, .0004, rot('y', 1.15)); tube(ax, 'chrome~fine', np.array([k+d*.018, k+d*.024+V(0, .020, -.006), k+d*.024+V(0, .034, -.012)]), .0014, 3)
    q = k+d*.024+V(0, .046, -.016); ball(ax, 'turq~fine', .0125, q, 8, 6); lathe(ax, 'white~fine', [(.0150, -.0006), (.0200, 0), (.0150, .0006)], q, unit(V(.35, 1, .2)), 12, hard=80)
    for key in [k for k in B.m if k[0] == 'steer']: B.m[key] = [(P*[-1, -1, 1], N*[-1, -1, 1], T, S) for P, N, T, S in B.m[key]]      # drawn as he sees it; in the game its y points down (CARM.sw.ax)
def make_levers():
    # gear stick: bent steel, a round knob, a rubber boot
    p, t = V(0, .34, .10), V(0, .66, -.02); L = Path([p-V(0, .03, 0), p+V(0, .10, -.015), mix(p, t, .62)+V(0, .004, .006), t-V(0, .018, -.004)]); tube('gear', 'chrome', L.n(8), np.linspace(.0075, .0052, 8), 7); ball('gear', 'black', .0225, t, 14, 9, (1, .96, 1))
    lathe('gear', 'boot~fine', [(.050, .058), (.047, .072), (.037, .078), (.038, .086), (.028, .094), (.029, .102), (.020, .110), (.019, .118), (.0072, .130)], V(0, .335, .102), unit(V(0, 1, -.12)), 16, hard=70)
    # hand brake, the two heater levers beside it
    p = V(0, .36, -.12); up = V(0, .055, 0); tube('hand', 'metal', np.array([p+V(0, -.02, .02), p+up*.6, p+up+V(0, .012, -.06), p+up+V(0, .018, -.12)]), [.012, .012, .010, .010], 7); tube('hand', 'black', np.array([p+up+V(0, .017, -.105), p+up+V(0, .020, -.14), p+up+V(0, .022, -.18), p+up+V(0, .023, -.207)]), [.0125, .0145, .0145, .0125], 9); lathe('hand', 'chrome', [(.0062, 0), (.0062, .012), (.004, .015), (0, .0155)], p+up+V(0, .023, -.207), unit(V(0, .05, -1)), 8)
    for s, m in ((1, 'redk~fine'), (-1, 'ivory~fine')): a = V(s*.040, .405, -.16); tube('body', 'metal~fine', np.array([a, a+V(0, .035, -.045), a+V(0, .052, -.105)]), [.0045, .0042, .004], 5); ball('body', m, .0115, a+V(0, .053, -.112), 9, 6, (1, .9, 1.25))
    # pedals: ribbed rubber on arms out of the floor; the gas is a long plate
    for n, (x, y, z) in dict(clutch=(.43, .36, .60), brake=(.33, .36, .60)).items():
        o = V(x, y, z); R = rot('x', .35); box(n, 'mat', .056, .062, .012, o, .003, R); box(n, 'metal', .058, .064, .004, o+R@V(0, 0, .007), 0, R)
        for k in range(4): box(n, 'black~fine', .046, .005, .005, o+R@V(0, -.021+k*.014, -.0075), 0, R)
        tube(n, 'dark', np.array([o+V(0, -.004, .010), o+V(0, -.028, .026), o+V(0, -.055, .030), o+V(0, -.075, .022)]), .006, 5)
    o = V(.20, .34, .62); R = rot('x', .75); box('gas', 'mat', .046, .118, .010, o, .003, R)
    for k in range(7): box('gas', 'black~fine', .038, .005, .005, o+R@V(0, -.048+k*.016, -.006), 0, R)
def make_needle():
    c = DIAL+V(0, 0, .0015); P = np.array([[-.0026, -.012, 0], [.0026, -.012, 0], [.0006, .047, 0], [-.0006, .047, 0]])+c; B.add('needle', 'red', P, np.repeat(V(0, 0, -1)[None], 4, 0), np.array([[0, 2, 1], [0, 3, 2]])); lathe('needle', 'black', [(.0085, 0), (.0085, .003), (.006, .005), (0, .0055)], c+V(0, 0, .001), (0, 0, -1), 12)

# ---------- overhead ----------
LANT = V(0, 1.262, .232)                                      # CARM.lant: where the paper lantern hangs from the mirror
def make_above():
    # sun visors, folded up against the lining over the windscreen
    f = lambda a, b, o: (lambda D: TP.P(D)-TP.N(D)*(.030+np.asarray(o, float))[..., None])(np.stack(np.broadcast_arrays(LT+.095+np.asarray(b, float), TP.t(LT+.095+np.asarray(b, float), a)), -1))
    pad(BODY, 'visor', f, (.272, 0), .345, .118, .022, [(0, -.004), (.002, .006), (.008, .0105), (.018, .012)], 5, 2); a, o = np.array([(.085, .003), (.085, .010), (.12, .013), (.42, .013), (.455, .012), (.468, -.004)]).T; tube(BODY, 'chrome~fine', f(a, 0*a-.052, o), .0036, 5)
    # the mirror on its arm
    a = TP.at(LT+.045, 0.)-TP.nor(LT+.045, 0.)*.022; m = V(0, 1.292, .222); tube('body', 'chrome', Path([a, a+V(0, -.020, -.020), m+V(0, .012, .024), m+V(0, 0, .012)]).n(7), .0055, 6); knob('body', 'chrome~fine', a, V(0, -1, -.35), [(.020, -.003), (.019, .004), (.010, .008)], 12)
    R = rot('x', -.10)@rot('y', .06); mf = lambda x, y, o: np.stack(np.broadcast_arrays(x, y, -np.asarray(o, float)), -1)@R.T+m; pad('body', 'mirror', mf, (0, 0), .212, .052, .016, [(0, .0052), (.002, .0056)], 3, 1); pad('body', 'black', mf, (0, 0), .220, .060, .020, [(0, 0), (.001, .0055), (.0032, .0066), (.0050, .0050)], 5, 1); pad('body', 'black', lambda x, y, o: mf(x, y, -np.asarray(o, float)), (0, 0), .220, .060, .020, [(0, 0), (.004, .008), (.014, .012)], 5, 1)
    # a paper lantern hangs from it (its own part: it swings)
    q = 'lant'; o = LANT; tube(q, 'black', np.array([o, o-V(0, .046, 0)]), .0011, 3, cap=False); h = o-V(0, .080, 0); k = np.linspace(-1, 1, 9); prof = [(.0300*np.sqrt(max(0, 1-(t*.88)**2))*(1+.035*(-1)**i), .0285*t) for i, t in enumerate(k)]; lathe(q, 'paper', prof, h, (0, 1, 0), 14, hard=89)
    for s in (1, -1): lathe(q, 'redk', [(.0150, -.0035), (.0158, 0), (.0135, .0035), (0, .004)], h+V(0, s*.0295, 0), (0, s, 0), 10)
    lathe(q, 'redk~fine', [(.0010, 0), (.0040, -.004), (.0050, -.022), (0, -.0225)][::-1], h-V(0, .034, 0), (0, 1, 0), 7)
    # the lamp in the lining, a strap to hold on to and a hook behind each door
    c = V(0, 1.4445, -.35); up = lambda x, y, o: np.stack(np.broadcast_arrays(x+c[0], c[1]-np.asarray(o, float), y+c[2]), -1); pad('body', 'chrome~fine', up, (0, 0), .108, .060, .014, [(0, -.006), (.001, .007), (.004, .009), (.007, .008)], 1, 1); pad('body', 'domelens', up, (0, 0), .094, .046, .010, [(0, .007), (.004, .014), (.012, .017)], 1, 1)
    q = lambda z, y, o: sideP(np.array([z, y]))-sideN(np.array([z, y]))*o; tube(BODY, 'strap~fine', Path([q(-.481, 1.262, .026), q(-.481, 1.240, .050), q(-.481, 1.195, .062), q(-.481, 1.150, .050), q(-.481, 1.128, .026)]).n(9), .0085, 6, up=(0, 0, 1), sx=1.25, sy=.42)
    for y in (1.262, 1.128): knob(BODY, 'chrome~fine', q(-.481, y, .029), unit(V(-1, 0, 0)), [(.011, 0), (.010, .004), (0, .006)], 8)
    c = q(-.545, 1.306, .0235); knob(BODY, 'chrome~fine', c, V(-1, 0, 0), [(.0125, -.003), (.0120, .003), (.007, .0055), (0, .006)], 10); L = Path([c+V(-x, y, 0) for x, y in ((.003, 0), (.017, -.003), (.0225, -.015), (.029, -.0235), (.0385, -.020), (.0415, -.008))]); tube(BODY, 'chrome~fine', L.n(10), [.0046, .0044, .0040, .0036, .0035, .0034, .0034, .0034, .0034, .0032], 6, up=(0, 0, 1)); knob(BODY, 'chrome~fine', c+V(-.0415, -.010, 0), V(0, 1, 0), [(.0030, 0), (.0056, .0035), (.0052, .0075), (0, .0100)], 8)
def make_inside(): make_door_in(); make_lining(); make_floor(); make_seats(); make_dash(); make_above()
