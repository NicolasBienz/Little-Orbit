"""Shapes for the Beetle, in plain numpy: smooth curves, surfaces laid out as grids with the true normals of the surface (not of the triangles), turned parts, tubes, bars with round edges, and a small .glb writer.
Axes are the game's: metres, y up, +z forward, +x the driver's left. A mesh = (points, normals, triangles, shade), collected under (part, material, detail). shade 0..1 darkens a point (what light doesn't reach)."""
import numpy as np, json, struct
TAU = 2*np.pi
V = lambda *a: np.array(a, float)
def unit(v): return v/np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
def smooth(a, b, x): t = np.clip((np.asarray(x, float)-a)/(b-a), 0, 1); return t*t*(3-2*t)
def mix(a, b, t): return a+(b-a)*t

def spl(xk, yk):
    """a smooth (C2) curve through points, straight beyond its ends. yk: (n,) or (n,d)"""
    x = np.asarray(xk, float); y = np.asarray(yk, float); o = np.argsort(x); x = x[o]; y = y[o]; n = len(x); sh = y.shape[1:]; Y = y.reshape(n, -1); h = np.diff(x)
    A = np.zeros((n, n)); B = np.zeros((n, Y.shape[1])); A[0, 0] = A[-1, -1] = 1
    for i in range(1, n-1):
        A[i, i-1] = h[i-1]; A[i, i] = 2*(h[i-1]+h[i]); A[i, i+1] = h[i]; B[i] = 6*((Y[i+1]-Y[i])/h[i]-(Y[i]-Y[i-1])/h[i-1])
    M = np.linalg.solve(A, B)
    def f(t):
        t = np.asarray(t, float); q = t.reshape(-1); i = np.clip(np.searchsorted(x, q)-1, 0, n-2); u = np.clip(q, x[0], x[-1]); d = u-x[i]; H = h[i]
        b = (Y[i+1]-Y[i])/H[:, None]-H[:, None]*(2*M[i]+M[i+1])/6
        r = Y[i]+b*d[:, None]+M[i]/2*(d**2)[:, None]+(M[i+1]-M[i])/(6*H[:, None])*(d**3)[:, None]
        s = b+M[i]*d[:, None]+(M[i+1]-M[i])/(2*H[:, None])*(d**2)[:, None]
        return (r+s*(q-u)[:, None]).reshape(t.shape+sh)
    return f

class Path:
    """a smooth path through points; at(s) by length, s 0..L; k = the length at each given point"""
    def __init__(s, P):
        P = s.P = np.asarray(P, float); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
        for _ in range(4):
            f = spl(d, P); k = [0]
            for a, b in zip(d[:-1], d[1:]): k.append(k[-1]+np.linalg.norm(np.diff(f(np.linspace(a, b, 32)), axis=0), axis=1).sum())
            d = np.array(k)
        s.at, s.L, s.k = spl(d, P), d[-1], d
    def n(s, n, a=0, b=None): return s.at(np.linspace(a, s.L if b is None else b, n))
    def near(s, q, dims=(0, 1, 2), n=1200):
        """length at the point nearest to each q (looking only at these axes)"""
        t = np.linspace(0, s.L, n); P = s.at(t)[:, dims]; q = np.atleast_2d(q); o = []
        for c in q:
            d = ((P-c)**2).sum(1); i = int(d.argmin()); a = t[max(0, i-1)]; b = t[min(n-1, i+1)]
            u = np.linspace(a, b, 80); e = ((s.at(u)[:, dims]-c)**2).sum(1); o.append(u[int(e.argmin())])
        return np.array(o)

# ---------- collecting ----------
class Bag:
    def __init__(s): s.m = {}; s.rec = []; s.tag = ''; s.quiet = 0
    def add(s, part, mat, P, N, T, S=None, lod=0, g=None):
        """g: (points, normals, closed in u, closed in v, shade) when it is a grid: the light versions take fewer of its rows (lighter)"""
        if lod == 0 and not s.quiet: s.rec.append((part, mat, s.tag, g, None if g else (np.asarray(P, float).reshape(-1, 3), unit(np.asarray(N, float).reshape(-1, 3)), np.asarray(T, int).reshape(-1, 3), S)))
        P = np.asarray(P, float).reshape(-1, 3); N = unit(np.asarray(N, float).reshape(-1, 3)); T = np.asarray(T, int).reshape(-1, 3)
        S = np.ones(len(P)) if S is None else np.broadcast_to(np.asarray(S, float).reshape(-1), (len(P),)).copy()
        a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; ok = np.linalg.norm(np.cross(b-a, c-a), axis=1) > 1e-10; T = T[ok]
        s.m.setdefault((part, mat, lod), []).append((P, N, T, S))
    def join(s, key):
        o = 0; A = [], [], [], []
        for P, N, T, S in s.m[key]:
            A[0].append(P); A[1].append(N); A[2].append(T+o); A[3].append(S); o += len(P)
        return [np.concatenate(a) for a in A]
    def tris(s, lod=None, part=None, mat=None): return sum(len(q[2]) for k, L in s.m.items() if (lod is None or k[2] == lod) and (part is None or k[0] == part) and (mat is None or k[1] == mat) for q in L)
B = Bag()
LOD = [0]      # what is being made now

def gtri(nu, nv, cu=False, cv=False):
    I = np.arange(nu*nv).reshape(nu, nv); a = np.r_[I, I[:1]] if cu else I; a = np.c_[a, a[:, :1]] if cv else a
    p, q, r, t = a[:-1, :-1], a[1:, :-1], a[1:, 1:], a[:-1, 1:]
    return np.concatenate([np.stack([p, q, r], -1).reshape(-1, 3), np.stack([p, r, t], -1).reshape(-1, 3)])
def gnorm(P, cu=False, cv=False):
    def g(A, ax, c):
        if c: return np.roll(A, -1, ax)-np.roll(A, 1, ax)
        return np.gradient(A, axis=ax)
    return unit(np.cross(g(P, 0, cu), g(P, 1, cv)))
def grid(part, mat, P, N=None, flip=False, cu=False, cv=False, S=None, lod=None, best=True):
    """points P[u][v] as a skin. The outside is where u x v points (flip: the other way)"""
    P = np.asarray(P, float); nu, nv = P.shape[:2]
    if N is None:
        N = gnorm(P, cu, cv)
        if flip: N = -N
    T = gtri(nu, nv, cu, cv)
    if best and not cu and not cv:   # the shorter diagonal of every four points: fewer kinks
        I = np.arange(nu*nv).reshape(nu, nv); a, b, c, d = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel(); Q = P.reshape(-1, 3)
        s = np.linalg.norm(Q[a]-Q[c], axis=1) <= np.linalg.norm(Q[b]-Q[d], axis=1)+1e-9
        T = np.concatenate([np.where(s[:, None], np.stack([a, b, c], 1), np.stack([a, b, d], 1)), np.where(s[:, None], np.stack([a, c, d], 1), np.stack([b, c, d], 1))])
    if flip: T = T[:, ::-1]
    B.add(part, mat, P, N, T, S, LOD[0] if lod is None else lod, (P, np.asarray(N, float), cu, cv, S)); return P, N
def soft(part, mat, P, T, ang=40, S=None, lod=None):
    """any triangles: round where faces meet at less than ang degrees, sharp elsewhere"""
    P = np.asarray(P, float); T = np.asarray(T, int); key = np.round(P, 6); _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.reshape(-1)
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; fn = np.cross(b-a, c-a); ar = np.linalg.norm(fn, axis=1); fu = fn/np.maximum(ar, 1e-15)[:, None]
    C = np.stack([a, b, c], 1); W = np.zeros((len(T), 3))
    for k in range(3):
        u = unit(C[:, (k+1) % 3]-C[:, k]); v = unit(C[:, (k+2) % 3]-C[:, k]); W[:, k] = np.arccos(np.clip((u*v).sum(1), -1, 1))
    at = {}
    for f in range(len(T)):
        if ar[f] < 1e-14: continue
        for k in range(3): at.setdefault(inv[T[f, k]], []).append((f, k))
    ca = np.cos(np.radians(ang)); OP, ON, OS, OT, seen = [], [], [], np.zeros_like(T), {}
    S = np.ones(len(P)) if S is None else np.broadcast_to(S, (len(P),))
    for v, L in at.items():
        for f, k in L:
            n = sum(fu[g]*W[g, j] for g, j in L if fu[g]@fu[f] >= ca); n = n/max(np.linalg.norm(n), 1e-12); q = (v, *np.round(n, 3))
            if q not in seen: seen[q] = len(OP); OP.append(P[T[f, k]]); ON.append(n); OS.append(S[T[f, k]])
            OT[f, k] = seen[q]
    if len(OP): B.add(part, mat, OP, ON, OT[ar >= 1e-14], OS, LOD[0] if lod is None else lod)

# ---------- turned parts, tubes, bars ----------
def frame(d, up=(0, 1, 0)):
    d = unit(np.asarray(d, float)); u = np.asarray(up, float)
    if abs(d@unit(u)) > .97: u = V(0, 0, 1) if abs(d[2]) < .9 else V(1, 0, 0)
    a = unit(np.cross(u, d)); return a, np.cross(d, a), d
def lathe(part, mat, prof, o=(0, 0, 0), ax=(0, 0, 1), n=24, up=(0, 1, 0), hard=35, S=None, lod=None, arc=None, sx=1, sy=1):
    """prof [[r, h]...] turned round the axis; corners sharper than hard degrees stay sharp. Outside = to the right of the profile's way seen with h up (from the bottom outwards and up)"""
    prof = np.asarray(prof, float); a, b, d = frame(ax, up); full = arc is None; t = np.linspace(0, TAU, n+1)[:-1] if full else np.linspace(arc[0], arc[1], n+1)
    ct, st = np.cos(t), np.sin(t); s = np.diff(prof, axis=0); L = np.linalg.norm(s, axis=1); keep = np.r_[True, L > 1e-9]; prof = prof[keep]; s = np.diff(prof, axis=0); L = np.linalg.norm(s, axis=1)
    nn = np.stack([s[:, 1], -s[:, 0]], 1)/L[:, None]; runs, cur = [], [0]
    for i in range(1, len(prof)-1):
        cur.append(i)
        if nn[i-1]@nn[i] < np.cos(np.radians(hard)): runs.append(cur); cur = [i]
    cur.append(len(prof)-1); runs.append(cur)
    SS = None if S is None else np.broadcast_to(np.asarray(S, float), (len(prof),)) if np.ndim(S) else np.full(len(prof), S)
    for R in runs:
        P, N, Z = [], [], []
        for j, i in enumerate(R):
            m = (nn[i-1] if j else 0)+(nn[i] if j < len(R)-1 else 0); m = m/np.linalg.norm(m); r, h = prof[i]
            P.append(np.asarray(o)+np.outer(ct*r*sx, a)+np.outer(st*r*sy, b)+d*h); N.append(np.outer(ct*m[0]/sx, a)+np.outer(st*m[0]/sy, b)+d*m[1]); Z.append(np.full(len(t), 1 if SS is None else SS[i]))
        P, N = np.array(P), np.array(N); grid(part, mat, P.transpose(1, 0, 2), N.transpose(1, 0, 2), cu=full, S=np.array(Z).T, lod=lod, flip=False, best=False)
def ring_frames(P, closed, up):
    T = np.roll(P, -1, 0)-np.roll(P, 1, 0) if closed else np.gradient(P, axis=0); T = unit(T)
    if up is not None:
        up = np.broadcast_to(np.asarray(up, float), P.shape); X = unit(np.cross(up, T)); return X, np.cross(T, X), T
    a, b, _ = frame(T[0]); X = [a]
    for i in range(1, len(P)): v = X[-1]-T[i]*(X[-1]@T[i]); X.append(v/np.linalg.norm(v))
    X = np.array(X)
    if closed:
        v = X[-1]-T[0]*(X[-1]@T[0]); v /= np.linalg.norm(v); w = np.arctan2(np.cross(v, X[0])@T[0], v@X[0]); k = np.linspace(0, 1, len(P)+1)[:-1]*w; Y = np.cross(T, X); X = X*np.cos(k)[:, None]+Y*np.sin(k)[:, None]
    return X, np.cross(T, X), T
def tube(part, mat, P, r, n=6, closed=False, cap=True, S=None, lod=None, up=None, sx=1, sy=1):
    """a round bar along points; r one number or one per point; sx sy = its width and height for an oval one"""
    P = np.asarray(P, float); r = np.broadcast_to(np.asarray(r, float), (len(P),)); X, Y, T = ring_frames(P, closed, up); t = np.linspace(0, TAU, n+1)[:-1]
    c, s = np.cos(t), np.sin(t); D = X[:, None]*(c*sx)[None, :, None]+Y[:, None]*(s*sy)[None, :, None]; N = X[:, None]*(c/sx)[None, :, None]+Y[:, None]*(s/sy)[None, :, None]
    SS = None if S is None else np.repeat(np.broadcast_to(np.asarray(S, float), (len(P),))[:, None], n, 1)
    Q = P[:, None]+D*r[:, None, None]; grid(part, mat, Q, unit(N), flip=True, cu=closed, cv=True, S=SS, lod=lod, best=False)
    if cap and not closed:
        for i, sg in ((0, -1), (-1, 1)):
            if r[i] < 1e-6: continue
            K = np.r_[[P[i]+T[i]*sg*r[i]*.35], Q[i]]; Tn = np.array([[0, 1+k, 1+(k+1) % n] for k in range(n)]); NN = unit(np.r_[[T[i]*sg], unit(N[i])*.6+T[i]*sg*.8]); B.add(part, mat, K, NN, Tn if sg > 0 else Tn[:, ::-1], None if S is None else np.full(n+1, np.broadcast_to(S, (len(P),))[i]), LOD[0] if lod is None else lod)
def sweep(part, mat, path, sec, up=(0, 1, 0), closed=False, csec=True, cap=False, hard=35, S=None, lod=None, scale=None):
    """an outline sec [[x, y]...] (counted so that the outside is on its right, i.e. anticlockwise seen along the way back) pushed along a path; x = to the right hand of the way with y up"""
    P = np.asarray(path, float); sec = np.asarray(sec, float); X, Y, T = ring_frames(P, closed, up); m = len(sec)
    e = (np.roll(sec, -1, 0)-sec) if csec else np.diff(sec, axis=0); L = np.linalg.norm(e, axis=1); en = np.stack([e[:, 1], -e[:, 0]], 1)/np.maximum(L, 1e-12)[:, None]
    runs, cur = [], []; k = m if csec else m-1; ch = np.cos(np.radians(hard)); start = 0
    if csec:
        for i in range(m):
            if en[i-1]@en[i] < ch: start = i; break
        else: start = None
    if start is None: runs = [list(range(m))+[0]]; loop = True
    else:
        loop = False; cur = [start]
        for j in range(1, k+1):
            i = (start+j) % m; cur.append(i)
            if j < k and en[(i-1) % m]@en[i % len(en)] < ch: runs.append(cur); cur = [i]
        runs.append(cur)
    sc = np.ones((len(P), 1)) if scale is None else np.asarray(scale, float).reshape(len(P), -1)
    for R in runs:
        Q, N = [], []
        for j, i in enumerate(R):
            a = en[(i-1) % len(en)] if (j or loop) else 0; b = en[i % len(en)] if (j < len(R)-1 or loop) else 0; q = a+b; q = q/np.linalg.norm(q)
            Q.append(P+X*(sec[i, 0]*sc[:, :1])+Y*(sec[i, 1]*sc[:, -1:])); N.append(X*q[0]+Y*q[1])
        Q = np.array(Q).transpose(1, 0, 2); N = np.array(N).transpose(1, 0, 2); SS = None if S is None else np.repeat(np.broadcast_to(np.asarray(S, float), (len(P),))[:, None], len(R), 1)
        grid(part, mat, Q, N, flip=True, cu=closed, S=SS, lod=lod, best=False)
    if cap and not closed:
        for i, sg in ((0, -1), (-1, 1)):
            q = P[i]+X[i]*sec[:, :1]*sc[i, 0]+Y[i]*sec[:, 1:]*sc[i, -1]; c = q.mean(0); K = np.r_[[c], q]; t = np.array([[0, 1+j, 1+(j+1) % m] for j in range(m)])
            f = np.cross(q[1]-c, q[2]-c)@T[i]; soft(part, mat, K, t if sum(np.cross(q[j]-c, q[(j+1) % m]-c)@T[i] for j in range(m))*sg > 0 else t[:, ::-1], 40, None if S is None else np.full(m+1, np.broadcast_to(S, (len(P),))[i]), lod)
def rr(w, h, r, n=3):
    """a rectangle with round corners, anticlockwise"""
    o = []
    for cx, cy, a in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for k in range(n+1): t = np.radians(a+90*k/n); o.append((cx+r*np.cos(t), cy+r*np.sin(t)))
    return np.array(o)
def box(part, mat, w, h, d, o=(0, 0, 0), b=.004, R=None, n=1, S=None, lod=None, ang=40):
    """a block w x h x d (x y z) with its edges rounded by b (n steps)"""
    if b > 0 and n > 0 and not B.quiet and (LOD[0] if lod is None else lod) == 0:
        k = len(B.rec); box(part, mat, w, h, d, o, 0, R, 0, S, 90, ang); q = [x for x in B.m.pop((part, mat, 90))]; B.rec += [(part, mat, B.tag, None, x) for x in q]; B.quiet += 1
        try: return box(part, mat, w, h, d, o, b, R, n, S, lod, ang)
        finally: B.quiet -= 1
    b = min(b, min(w, h, d)*.49); P, T = [], []
    if b <= 0 or n < 1:
        c = [(x, y, z) for x in (-w/2, w/2) for y in (-h/2, h/2) for z in (-d/2, d/2)]; P = np.array(c); T = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]])
        N = None
    else:
        k = n+1; m = 2*k; g = np.linspace(-1, 1, m); idx = {}   # a cube's skin whose points are pushed onto the rounded block
        ax = [np.r_[np.linspace(-1, -1, 1), 1]]
        def pt(q):
            q = np.asarray(q, float); c = np.sign(q)*np.array([w/2-b, h/2-b, d/2-b]); return q, c
        P, N, T = [], [], []
        th = np.linspace(-np.pi/4, np.pi/4, n+1); tt = np.tan(th)
        for a in range(3):
            for s in (-1, 1):
                u, v = [(1, 2), (2, 0), (0, 1)][a]; rows = np.r_[tt-0, tt]; lo = np.r_[-np.ones(n+1), np.ones(n+1)]; H = [w/2, h/2, d/2]; base = len(P)
                for i in range(2*(n+1)):
                    for j in range(2*(n+1)):
                        dv = np.zeros(3); dv[a] = s; dv[u] = np.tan((np.linspace(-np.pi/4, 0, n+1)[i] if i <= n else np.linspace(0, np.pi/4, n+1)[i-n-1])); dv[v] = np.tan((np.linspace(-np.pi/4, 0, n+1)[j] if j <= n else np.linspace(0, np.pi/4, n+1)[j-n-1]))
                        nn = dv/np.linalg.norm(dv); c = np.zeros(3); c[a] = s*(H[a]-b); c[u] = lo[i]*(H[u]-b); c[v] = lo[j]*(H[v]-b); P.append(c+nn*b); N.append(nn)
                t = gtri(2*(n+1), 2*(n+1))+base; T.append(t if s > 0 else t[:, ::-1])
        P, N, T = np.array(P), np.array(N), np.concatenate(T)
    if R is not None:
        P = P@np.asarray(R).T; N = None if N is None else N@np.asarray(R).T
    P = P+np.asarray(o, float)
    if N is None: soft(part, mat, P, T, 20, S, lod)
    else: B.add(part, mat, P, N, T, S, LOD[0] if lod is None else lod)
def rot(ax, a):
    c, s = np.cos(a), np.sin(a); return {'x': np.array([[1, 0, 0], [0, c, -s], [0, s, c]]), 'y': np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]), 'z': np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])}[ax]
def ball(part, mat, r, o=(0, 0, 0), n=12, m=8, sc=(1, 1, 1), half=None, R=None, S=None, lod=None):
    """a ball or egg; half=(a, b): only that stretch of its height, in degrees from the top (+y)"""
    a, b = np.radians(half or (0, 180)); u = np.linspace(a, b, m+1); t = np.linspace(0, TAU, n+1)[:-1]; q = np.stack([np.sin(u)[None]*np.sin(t)[:, None], np.repeat(np.cos(u)[None], n, 0), np.sin(u)[None]*np.cos(t)[:, None]], -1)
    sc = np.asarray(sc, float); P = q*r*sc; N = unit(q/sc)
    if R is not None: P, N = P@np.asarray(R).T, N@np.asarray(R).T
    grid(part, mat, P+np.asarray(o, float), N, flip=True, cu=True, S=S, lod=lod, best=False)

# ---------- light versions ----------
def rows(P, tol, closed):
    """which rows of a grid are needed so that nothing is further than tol from where it was"""
    n = len(P); Q = np.r_[P, P[:1]] if closed else P; m = len(Q); keep = {0, m-1} | ({m//3, 2*m//3} if closed else set())
    while True:
        k = sorted(keep); w, at = tol, None
        for a, b in zip(k, k[1:]):
            if b-a < 2: continue
            t = np.arange(1, b-a)/(b-a); A, B_ = Q[a], Q[b]; d = B_-A; L = (d*d).sum(-1); r = Q[a+1:b]-A[None]; u = np.clip((r*d[None]).sum(-1)/np.maximum(L, 1e-12)[None], 0, 1); e = np.linalg.norm(r-d[None]*u[..., None], axis=-1).max(-1); i = int(e.argmax())
            if e[i] > w: w, at = e[i], a+1+i
        if at is None: break
        keep.add(at)
    k = sorted(keep); return np.array([i for i in k if i < n])
def lighter(lod, tol, small, drop=lambda part, mat, tag: False, to=lambda part, mat: (part, mat), tols={}):
    """everything drawn so far once more with fewer triangles; parts smaller than small are left out"""
    for part, mat, tag, g, t in list(B.rec):
        if drop(part, mat, tag): continue
        P = g[0] if g else t[0]; q = P.reshape(-1, 3); 
        if np.linalg.norm(q.max(0)-q.min(0)) < small: continue
        p2, m2 = to(part, mat); e = tols.get(mat, tol)
        if g:
            P, N, cu, cv, S = g; i, j = rows(P, e, cu), rows(P.transpose(1, 0, 2), e, cv); P, N = P[np.ix_(i, j)], N[np.ix_(i, j)]; T = gtri(len(i), len(j), cu, cv); a = P.reshape(-1, 3); n = N.reshape(-1, 3); c = np.cross(a[T[:, 1]]-a[T[:, 0]], a[T[:, 2]]-a[T[:, 0]])
            if (c*n[T[:, 0]]).sum() < 0: T = T[:, ::-1]
            B.add(p2, m2, P, N, T, None if S is None else np.asarray(S).reshape(g[0].shape[:2])[np.ix_(i, j)], lod)
        else: B.add(p2, m2, t[0], t[1], t[2], t[3], lod)

# ---------- .glb ----------
def glb(path, nodes):
    """nodes: [{name, children, translation, rotation, extras, mesh:(P, N, T, S|None)}...] -> a .glb with plain numbers (the packer makes it small). Roots = those nobody has as a child"""
    bin_ = bytearray(); views, acc, meshes, out = [], [], [], []
    def put(a, tgt):
        while len(bin_) % 4: bin_.append(0)
        views.append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': a.nbytes, 'target': tgt}); bin_.extend(a.tobytes()); return len(views)-1
    for n in nodes:
        o = {'name': n['name']}
        for k in ('children', 'translation', 'rotation', 'extras'):
            if n.get(k) is not None and len(n[k]): o[k] = n[k]
        if n.get('mesh') is not None:
            P, N, T, S = n['mesh']; P = P.astype('<f4'); at = {}
            acc.append({'bufferView': put(P, 34962), 'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()}); at['POSITION'] = len(acc)-1
            acc.append({'bufferView': put(N.astype('<f4'), 34962), 'componentType': 5126, 'count': len(P), 'type': 'VEC3'}); at['NORMAL'] = len(acc)-1
            if S is not None:
                c = np.clip(np.round(np.repeat(S[:, None], 4, 1)*255), 0, 255).astype('u1'); c[:, 3] = 255; acc.append({'bufferView': put(c, 34962), 'componentType': 5121, 'normalized': True, 'count': len(P), 'type': 'VEC4'}); at['COLOR_0'] = len(acc)-1
            acc.append({'bufferView': put(T.astype('<u4').reshape(-1), 34963), 'componentType': 5125, 'count': T.size, 'type': 'SCALAR'}); meshes.append({'name': n['name'], 'primitives': [{'attributes': at, 'indices': len(acc)-1}]}); o['mesh'] = len(meshes)-1
        out.append(o)
    kid = {c for n in out for c in n.get('children', [])}
    while len(bin_) % 4: bin_.append(0)
    j = json.dumps({'asset': {'version': '2.0', 'generator': 'make_beetle.py'}, 'scene': 0, 'scenes': [{'nodes': [i for i in range(len(out)) if i not in kid]}], 'nodes': out, 'meshes': meshes, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(bin_)}]}, separators=(',', ':')).encode()
    j += b' '*(-len(j) % 4)
    with open(path, 'wb') as f: f.write(struct.pack('<III', 0x46546C67, 2, 12+8+len(j)+8+len(bin_))+struct.pack('<II', len(j), 0x4E4F534A)+j+struct.pack('<II', len(bin_), 0x004E4942)+bytes(bin_))
