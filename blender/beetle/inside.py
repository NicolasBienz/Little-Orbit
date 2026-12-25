"""The Beetle's inside: lining, dashboard, wheel, levers, seats. The driver sits on the left (+x), his eye at CARM.eye (.33, 1.17, -.16)."""
from body import *

def make_inside():
    # floor, tunnel, lining of the roof
    P = np.array([[[x, .30, z] for z in (.80, .45, -.40, -.75)] for x in (0, .32, .60)]); N = np.zeros_like(P); N[..., 1] = 1; skin(BODY, 'carpet', P, N); box('body', 'carpet', .17, .13, 1.55, (0, .345, .02), .03); P = np.array([[[x, y*k, .80] for y in (.30, .60, .93)] for x, k in ((0, 1), (.3, .985), (.50, .90))]); N = np.zeros_like(P); N[..., 2] = -1; skin(BODY, 'carpet', P, N)
    ls = np.linspace(LT+.02, LRt-.02, 9); v = np.linspace(0, .97, 7); D = np.stack(np.meshgrid(ls, v, indexing='ij'), -1); p, n = TP.P(D), TP.N(D); skin(BODY, 'cloth', p-n*.028, -n)
    make_seats(); make_dash()
def cushion(part, w, h, d, o, R, r=.045, ribs=6, mat='leather'):
    """a padded block with piping round it; its front/top (local +z) is ribbed"""
    nu, nv = 13, 9; u = np.linspace(-1, 1, nu); v = np.linspace(-1, 1, nv); U, W_ = np.meshgrid(u, v, indexing='ij'); f = lambda a: np.sign(a)*(1-(1-np.abs(a))**1.6); X = f(U)*w/2; Y = f(W_)*h/2; e = np.maximum(np.abs(U), np.abs(W_)); Z = d/2*np.sqrt(np.clip(1-e**5, 0, 1))+.006*np.cos(X/w*TAU*ribs)*(e < .8)
    for s in (1, -1): P = np.stack([X, Y, Z*s*(1 if s > 0 else .75)], -1); N = gnorm(P); N = N*np.sign((N[..., 2]*s).sum()); skin(part, mat, P@R.T+o, N@R.T)
    k = 28; t = np.linspace(0, TAU, k+1)[:-1]; ro = rr(w*.985, h*.985, r, 5); tube(part, 'piping', np.c_[ro, 0*ro[:, 0]]@R.T+o, .0065, 4, closed=True)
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
