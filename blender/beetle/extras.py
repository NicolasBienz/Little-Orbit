"""What can be put on the car: roof rack, suitcases, surfboard, sun visor, a small figure on the bonnet.
A part is called 'where+choice': the part it moves with and the name of the choice in 13zx-car.js (carLook). It gets its light from the car and from itself, the car gets no shade from it (bake), so one car can wear any mixture."""
from body import *
RACK = 1.520; TOPY = RACK+.0235      # the rack's lower frame, and the top of its slats
def gut_at(z): return GUT.at(GUT.near([[z]], (2,)))[0]
def flat(part, mat, o, n, r, k=16, sx=1.): P, N, T = disc(np.asarray(o, float), np.asarray(n, float), r, k)[:3]; B.add(part, mat, P, N, T)

def make_rack():
    w = 'body+rack'; zf, zr = .17, -.90; zc, zl = (zf+zr)/2, zf-zr
    loop = lambda a, b, y, r: np.stack([(P := rr(a, b, r, 5))[:, 0], np.full(len(P), y), P[:, 1]+zc], 1)
    tube(w, 'chrome', loop(1.00, zl, RACK, .10), .0105, 8, closed=True); tube(w, 'chrome', loop(1.06, zl+.06, RACK+.088, .125), .0085, 8, closed=True)
    post = lambda a, b: tube(w, 'chrome~in', [a, mix(a, b, .5)+(b-a)*[.12, 0, .12], b], .0058, 6, cap=False)
    for z in (zf-.13, -.20, -.53, zr+.13):
        for s in (-1, 1): post(V(s*.50, RACK, z), V(s*.53, RACK+.088, z))
    for x in (-.25, .25): post(V(x, RACK, zf), V(x, RACK+.088, zf+.03)); post(V(x, RACK, zr), V(x, RACK+.088, zr-.03))
    for z in (.06, -.21, -.52, -.79): tube(w, 'chrome~in', [[-.50, RACK, z], [.50, RACK, z]], .0085, 6, cap=False)
    for i in range(7):
        x = -.396+.132*i; box(w, 'wood', .070, .014, zl-.035, (x, RACK+.0165, zc), .0035)
        for z in (.06, -.21, -.52, -.79): lathe(w, 'metal~fine', [(.0055, 0), (.0045, .0018), (0, .0022)], (x, TOPY-.0003, z), (0, 1, 0), 8)
    # six feet that grip the gutter
    for z in (.03, -.36, -.75):
        g = gut_at(z)
        for s in (-1, 1):
            m = V(s, 1, 1); tube(w, 'chrome', np.array([[.497, RACK-.004, z], [.531, RACK-.020, z], [.545, RACK-.060, z], [g[0]+.034, g[1]+.050, z], [g[0]+.026, g[1]+.004, z], [g[0]+.012, g[1]-.012, z]])*m, .0062, 8, up=(0, 0, 1), sx=.55, sy=2.0)
            box(w, 'black~in', .026, .024, .046, (s*(g[0]+.006), g[1]+.016, z), .005); lathe(w, 'metal~in', [(.009, 0), (.009, .006), (.005, .009), (.005, .016), (0, .017)], (s*(g[0]+.030), g[1]+.026, z), (s, 0, 0), 8)

def suitcase(w, o, size, yaw, mat, edge, metal='chrome', stickers=()):
    """size: across, high, along; it lies flat, its handle and locks on the side towards +z of its own"""
    a, h, d = size; R = rot('y', yaw); o = np.asarray(o, float)+[0, h/2, 0]; at = lambda x, y, z: o+R@V(x, y, z); bx = lambda m, x, y, z, p, b=.004, n=1: box(w, m, x, y, z, at(*p), b, R, n)
    bx(mat, a, h, d, (0, 0, 0), .024, 2); bx(edge+'~in', a+.005, .010, d+.005, (0, h*.16, 0), .004)
    for x in (-1, 1):
        for y in (-1, 1):
            for z in (-1, 1): bx(edge+'~in', .058, .050, .058, (x*(a/2-.0265), y*(h/2-.0225), z*(d/2-.0265)), .020, 1)
        bx(edge, .030, h+.009, d+.009, (x*a*.27, 0, 0), .006); bx(metal+'~fine', .040, .026, .005, (x*a*.27, -h*.10, d/2+.0065), .003); bx(metal+'~in', .046, .034, .012, (x*a*.40, h*.16, d/2+.003), .003)
    tube(w, edge+'~in', [at(*q) for q in ((-.062, h*.05, d/2-.002), (-.060, h*.05, d/2+.020), (-.034, h*.05, d/2+.030), (.034, h*.05, d/2+.030), (.060, h*.05, d/2+.020), (.062, h*.05, d/2-.002))], [.006, .007, .010, .010, .007, .006], 8, cap=False)
    for m, x, z, r in stickers: flat(w, m+'~in', at(x, h/2+.0008, z), (0, 1, 0), r, 20)
    return at
def make_bags():
    """a big leather suitcase, a smaller one on it, a rolled blanket, a hat box; two ropes over all"""
    w = 'body+bag'; y = TOPY
    suitcase(w, (-.105, y, -.150), (.70, .175, .47), 0, 'case', 'lstrap', stickers=(('turq', -.075, .10, .040), ('ivory', .02, -.13, .046)))
    suitcase(w, (-.02, y+.180, -.165), (.47, .130, .33), -.12, 'caseB', 'ivory', stickers=(('emblem', .0, .04, .046), ('redk', .055, -.075, .030)))
    # the blanket, rolled up: bands of colour, a spiral at both ends, two straps
    r = .088; c = V(-.13, y+r-.004, -.525); xs = [(-.36, -.30, 'ivory'), (-.30, -.17, 'redk'), (-.17, -.14, 'ivory'), (-.14, .14, 'redk'), (.14, .17, 'ivory'), (.17, .30, 'redk'), (.30, .36, 'ivory')]
    for a, b, m in xs: k = lambda x: r*(1-.16*(abs(x)/.36)**6); lathe(w, m, [(k(x), x) for x in np.linspace(a, b, 3)], c, (1, 0, 0), 20, hard=80)
    for s in (-1, 1):
        lathe(w, 'redk~in', [(r*.84, 0), (r*.72, .010), (r*.62, .003), (r*.50, .010), (r*.40, .003), (r*.28, .010), (r*.18, .004), (0, .006)], c+V(s*.36, 0, 0), (s, 0, 0), 18, hard=80); lathe(w, 'lstrap', [(r+.001, -.016), (r+.0045, -.0145), (r+.0045, .0145), (r+.001, .016)], c+V(s*.155, 0, 0), (1, 0, 0), 20); box(w, 'chrome~fine', .040, .024, .006, c+V(s*.155, r*.70, r*.74), .003, rot('x', -.76))
    # a hat box behind it all
    c = V(.24, y, -.735); lathe(w, 'ivory', [(0, 0), (.128, 0), (.132, .004), (.132, .125)], c, (0, 1, 0), 28); lathe(w, 'turq', [(.1335, .100), (.1375, .101), (.1375, .146), (.133, .152), (0, .154)], c, (0, 1, 0), 28)
    ribbon_x = lambda q: box(w, 'redk~in', .022, .0025, .270, c+V(0, .1555, 0), .001, rot('y', q)); ribbon_x(.5); ribbon_x(.5+np.pi/2); [ball(w, 'redk~in', .024, c+V(.024*np.cos(q), .168, .024*np.sin(q)), 8, 5, (1, .55, .55), R=rot('y', -q)) for q in (.4, 2.0, 3.6, 5.2)]
    box(w, 'case', .30, .105, .20, (-.20, y+.0525, -.755), .020, rot('y', .10), 2); box(w, 'lstrap~in', .026, .112, .207, (-.20, y+.0525, -.755), .006, rot('y', .10)); box(w, 'chrome~fine', .034, .026, .006, (-.189, y+.060, -.651), .003, rot('y', .10))
    # ropes from rail to rail
    for z, t, xl, xr in ((-.075, .324, -.265, .225), (-.255, .324, -.265, .225)):
        yr = RACK+.088; q = np.array([[-.530, yr-.008, z], [-.530, yr+.006, z], [-.462, y+.176, z], [-.446, y+.186, z], [xl-.012, y+t-.010, z], [xl+.010, y+t+.0035, z], [xr-.010, y+t+.0035, z], [xr+.012, y+t-.010, z], [.262, y+.184, z], [.530, yr+.006, z], [.530, yr-.008, z]]); tube(w, 'ivory~in', q, .0042, 6)
        for s in (-1, 1): ball(w, 'ivory~in', .0125, (s*.532, yr, z), 8, 6)

def make_surf():
    """a longboard, fins up, on the front and back rail"""
    w = 'body+surf'; L = 2.26; z0 = -1.43; f = spl([0, .012, .04, .10, .22, .40, .55, .72, .80, .90], [.090, .118, .143, .178, .228, .264, .270, .247, .222, .18])
    # the outline: smooth, with a round nose
    u = np.linspace(0, 1, 200); e = np.where(u < .80, f(np.minimum(u, .80)), f(.80)*np.sqrt(np.clip(1-((u-.80)/.20)**2.25, 0, 1))); W = lambda t: np.interp(t, u, e)
    H = lambda t: .066*np.interp(t, [0, .06, .3, .6, .88, 1], [.30, .52, .92, 1, .62, .16]); K = lambda t: 1.6505-.085*np.clip((t-.62)/.38, 0, 1)**2.1-.045*np.clip((.26-t)/.26, 0, 1)**2
    T = np.r_[0, .004, .02, .06, np.linspace(.12, .80, 13), .86, .91, .95, .975, .99, .998, 1]; ph = np.linspace(0, TAU, 25)[:-1]; c, s = np.cos(ph), np.sin(ph); X = np.sign(c)*abs(c)**.72; Y = np.sign(s)*abs(s)**.92
    P = np.stack([W(T)[:, None]*X[None], K(T)[:, None]+H(T)[:, None]/2*Y[None], np.repeat((z0+L*T)[:, None], 24, 1)], -1); N = gnorm(P, cv=True); C = P.mean(1, keepdims=True); N *= np.sign(((P-C)*N).sum(-1).mean()); N[-1] = V(0, 0, 1); N[0] = unit(N[0]+V(0, 0, -.6))
    grid(w, 'board', P, N, cv=True, flip=((P-C)*np.cross(np.gradient(P, axis=0), np.roll(P, -1, 1)-np.roll(P, 1, 1))).sum() < 0, best=False)
    tail = np.r_[P[0].mean(0)[None], P[0]]; tt = np.array([[0, 1+i, 1+(i+1) % 24] for i in range(24)]); fl = np.cross(tail[2]-tail[1], tail[0]-tail[1])[2] > 0; B.add(w, 'board', tail, np.repeat(V(0, 0, -1)[None], 25, 0), tt[:, ::-1] if fl else tt)
    top = lambda x, t: K(t)+H(t)/2*np.sqrt(np.clip(1-(np.minimum(abs(x)/np.maximum(W(t), 1e-3), 1))**(2/.72), 0, 1))**.92
    def strip(x0, x1, a, b, mat, n=22):
        t = np.linspace(a, b, n); xs = np.array([x0, x1]); P = np.array([[[x, top(x, q)+.0011, z0+L*q] for x in xs] for q in t]); N = gnorm(P); N *= np.sign(N[..., 1:2]); skin(w, mat, P, N)
    strip(-.004, .004, .015, .97, 'wood~in'); [strip(*sorted((s*.052, s*.118)), .035, .925, 'board2') for s in (-1, 1)]; [strip(*sorted((s*.128, s*.137)), .045, .915, 'board2~in') for s in (-1, 1)]
    def fin(x, t, h, c0, toe=0.):
        zb = z0+L*t; v = np.linspace(0, TAU, 13)[:-1]; R = []
        for q in np.r_[0, .15, .35, .55, .75, .9, 1]: ch = c0*(1-.72*q**1.6); zc = zb-h*.95*q**1.25; R.append(np.stack([x+.0042*(1-.7*q)*np.sin(v)+toe*np.cos(v)*ch/2, np.full(12, top(x, t)-.004+h*q), zc+ch/2*np.cos(v)], 1))
        P = np.array(R); N = gnorm(P, cv=True); cen = P.mean(1, keepdims=True); N *= np.sign(((P-cen)*N).sum(-1).mean()); grid(w, 'board2', P, N, cv=True, flip=((P-cen)*np.cross(np.gradient(P, axis=0), np.roll(P, -1, 1)-np.roll(P, 1, 1))).sum() < 0, best=False); e = P[-1]; B.add(w, 'board2', np.r_[e.mean(0)[None], e], np.repeat(V(0, 1, 0)[None], 13, 0), np.array([[0, 1+(i+1) % 12, 1+i] for i in range(12)]))
    fin(0, .125, .170, .165); fin(.125, .205, .085, .100, .10); fin(-.125, .205, .085, .100, -.10)
    # two straps
    for z in (.02, -.75):
        t = (z-z0)/L; a = W(t); yt = top(0, t); q = [[.533, RACK+.080, z], [.531, RACK+.096, z], [a+.030, K(t)+.006, z], [a-.012, K(t)+.030, z], [a*.62, top(a*.62, t)+.003, z], [0, yt+.0035, z]]; q = np.array(q); tube(w, 'strap', np.r_[q, q[-2::-1]*[-1, 1, 1]], .0030, 8, up=(0, 0, 1), sx=.7, sy=5.2); box(w, 'chrome~in', .046, .010, .036, (a*.45, top(a*.45, t)+.007, z), .003)

def make_visor():
    """a sun visor over the windscreen, in the colour of the car, with a bright edge"""
    w = 'body+visor'; l = LT+.040; u = np.linspace(-1, 1, 29); x = .470*u; pi, no = TP.at(l, TP.t(l, abs(x))), TP.nor(l, TP.t(l, abs(x))); m = np.where(u < 0, -1, 1)[:, None]*[1, 0, 0]+[0, 1, 1]; pi, no = pi*m, unit(no*m); pi = pi+no*.004
    po = pi+np.stack([.085*u*abs(u), -.026-.024*u*u, .205-.050*abs(u)**3], 1); v = np.linspace(0, 1, 7)
    P = pi[:, None]*(1-v)[None, :, None]+po[:, None]*v[None, :, None]+V(0, 1, 0)*(.030*np.sin(np.pi*v*.92)*1.)[None, :, None]; N = gnorm(P); N *= np.sign(N[..., 1:2]); skin(w, 'paint', P, N); skin(w, 'black', P-N*.004, -N)
    edge = np.r_[P[0, 1:], P[1:-1, -1], P[-1, :0:-1]]; tube(w, 'chrome', edge-V(0, .002, 0), .0048, 6)
    for i, s in ((3, -1), (-4, 1)): g = gut_at(.085)*[s, 1, 1]; tube(w, 'chrome~in', [P[i, 4]-N[i, 4]*.006, mix(P[i, 4], g, .5)+V(s*.012, -.012, .0), g+V(s*.008, .010, 0)], .005, 6, sx=.6, sy=1.6)
    for i in (7, 14, 21): box(w, 'chrome~in', .034, .012, .030, pi[i]+V(0, .004, .010), .003, rot('x', .85))

def make_figures():
    """on the bonnet's bright strip: a planet with its ring, a rocket, a bathtub duck"""
    l = .565; o = FR.at(l, 0.); n = unit(FR.nor(l, 0.)); X = V(1, 0, 0); R = np.stack([X, n, np.cross(X, n)], 1); at = lambda x, y, z: o+R@V(x, y, z); tilt = lambda a: R@rot('x', a)
    for g in ('pla', 'rok', 'duk'): ball('hood+'+g, 'chrome', .030, at(0, .002, 0), 18, 5, (.82, .40, 1.55), (0, 90), R)
    w = 'hood+pla'; lathe(w, 'chrome', [(.0105, .008), (.0060, .020), (.0048, .034), (.0062, .050)], o, n, 10); c = at(0, .084, 0); ball(w, 'turq', .037, c, 22, 14); ax = R@unit(V(.38, 1, -.30)); Q = [(.049, -.0016), (.068, -.0014), (.0692, 0), (.068, .0014), (.049, .0016), (.0478, 0), (.049, -.0016)]; lathe(w, 'gild', Q, c, ax, 32, hard=20)
    a, b, d = frame(ax); ball(w, 'ivory', .0105, c+(a*.62+b*.78)*.0660, 10, 7)
    w = 'hood+rok'; lathe(w, 'chrome', [(.0105, .008), (.0060, .020), (.0050, .036), (.0070, .052)], o, n, 10); d = R@unit(V(0, .42, 1)); c = at(0, .072, -.004); e = R@unit(V(0, 1, -.42)); lathe(w, 'chrome', [(0, -.078), (.0130, -.078), (.0165, -.070), (.0230, -.030), (.0255, .006), (.0230, .034), (.0172, .058)], c, d, 20, hard=50); lathe(w, 'redk', [(.0172, .058), (.0115, .076), (.0050, .092), (0, .101)], c, d, 20, hard=80); lathe(w, 'gild', [(.0118, -.079), (.0150, -.094), (.0120, -.092), (0, -.082)], c, d, 14)
    for i in range(3):
        q = TAU*i/3; k = unit(e*np.cos(q)+np.cross(d, e)*np.sin(q)); t = np.cross(d, k); f = lambda r, h: c+k*r+d*h; F = np.array([f(.018, -.018), f(.036, -.052), f(.048, -.100), f(.034, -.090), f(.0145, -.072)])
        for s in (-1, 1): T = np.array([[0, 1, 4], [1, 3, 4], [1, 2, 3]]); nn = np.cross(F[1]-F[0], F[4]-F[0])@t; B.add(w, 'redk', F+t*s*.0022*np.array([1, .8, .35, .6, 1])[:, None], np.repeat((t*s)[None], 5, 0), T if nn*s > 0 else T[:, ::-1])
    for s in (1,): lathe(w, 'turq~in', [(.0085, 0), (.0075, .0022), (0, .0030)], c+e*.0246+d*.008, e, 12); lathe(w, 'gild~in', [(.0105, -.001), (.0112, .0010), (.0100, .0026), (.0086, .0018)], c+e*.0246+d*.008, e, 14)
    w = 'hood+duk'; bl = lambda m, r, p, sc, a=0., n=14, k=9: ball(w, m, r, at(*p), n, k, sc, R=tilt(a)); bl('duck', .046, (0, .044, -.004), (.84, .74, 1.16), -.05, 20, 12); bl('duck', .022, (0, .066, -.050), (.70, .62, 1.25), .75); bl('duck', .0305, (0, .104, .024), (.96, 1., .98), 0, 18, 11); [bl('duck', .029, (s*.0345, .050, -.010), (.32, .62, 1.10), .22) for s in (-1, 1)]
    bl('beak', .0150, (0, .0985, .054), (1.0, .34, 1.05), -.10, 12, 7); bl('beak', .0125, (0, .0925, .051), (.85, .28, .9), .22, 10, 6)
    for s in (-1, 1): bl('white~in', .0078, (s*.0152, .1125, .0465), (.80, 1.15, .55), -.30, 10, 7); bl('black~in', .0045, (s*.0158, .1125, .0512), (.8, 1.2, .5), -.30, 8, 6)

def make_taxi():
    """a lit sign on the roof; its two faces carry a picture (taxiF, taxiR: PIC in 13zx-car.js)"""
    w = 'body+taxi'; o = V(0, 1.476, -.345); S = [(0, .96, .96), (.010, 1, 1), (.120, .93, .70), (.136, .91, .62), (.143, .86, .50)]; ring = lambda a, b: rr(.47*a, .135*b, .030*min(a, b), 5)
    P = np.array([np.stack([(q := ring(a, b))[:, 0], np.full(len(q), y), q[:, 1]], 1)+o for y, a, b in S]); N = gnorm(P, cv=True); C = P.mean(1, keepdims=True); N *= np.sign(((P-C)*N).sum())
    grid(w, 'sign', P, N, cv=True, flip=((P-C)*np.cross(np.gradient(P, axis=0), np.roll(P, -1, 1)-np.roll(P, 1, 1))).sum() < 0, best=False); e = np.r_[P[-1].mean(0)[None], P[-1]]; k = len(P[-1]); t = np.array([[0, 1+i, 1+(i+1) % k] for i in range(k)]); up = np.cross(e[2]-e[1], e[0]-e[1])[1] > 0; B.add(w, 'sign', e, np.repeat(V(0, 1, 0)[None], k+1, 0), t if up else t[:, ::-1])
    for s, m in ((1, 'taxiF'), (-1, 'taxiR')):
        a, b = V(0, S[1][0]+.007, .135*S[1][2]/2-.0022), V(0, S[2][0]-.004, .135*S[2][2]/2+.0009); n = unit(np.cross(V(1, 0, 0), b-a)); Q = np.array([[o+(V(x*.200, 0, 0)+q+n*.0016)*[1, 1, s] for x in (-1, 1)] for q in (a, b)]); skin(w, m, Q, np.broadcast_to(n*[1, 1, s], Q.shape))
    box(w, 'black', .43, .020, .115, o+[0, -.006, 0], .006); [box(w, 'rubber', .070, .014, .085, o+[x, -.017, 0], .005) for x in (-.15, .15)]

def make_extras(): make_taxi(); make_rack(); make_bags(); make_surf(); make_visor(); make_figures()
