"""The Beetle's own shape: the curves and surfaces every panel is cut from. Metres, y up, +z forward, x half the car (the other half is its mirror picture).
Worked out from the user's photo (its camera solved from the car's symmetry) and the measures of a 1300 of about 1974, .98 of its size (CARM in src/js/13zx-car.js)."""
from bkit import *

WB = 1.175; R0 = .315                     # axles at z = +-WB, tyre radius
# ---------- the side: x of the body's skin at (z, y) ----------
YW = spl([1.45, 1.22, .95, .47, 0, -.46, -.8, -1.1, -1.4], [.800, .832, .850, .864, .879, .889, .891, .886, .872])      # the waist line (chrome strip)
XW = spl([1.45, 1.2, 1.0, .8, .47, .2, -.1, -.46, -.75, -1.0, -1.2, -1.4], [.400, .476, .528, .562, .594, .620, .648, .674, .682, .674, .650, .605])    # half width there
XS = spl([1.4, 1.0, .47, 0, -.46, -.8, -1.1, -1.4], [.44, .545, .592, .640, .664, .658, .625, .56])   # and at the sill
TH = spl([.6, .47, .34, .15, -.1, -.35, -.62, -.9, -1.17, -1.4], [.10, .13, .185, .245, .285, .318, .325, .305, .26, .22])     # how much it leans in above the waist (metres a metre up)
YS = .285
def side(z, y):
    z, y = np.broadcast_arrays(np.asarray(z, float), np.asarray(y, float)); yw, xw, xs = YW(z), XW(z), XS(z)
    d = yw-y; lo = np.clip(d/(yw-YS), 0, 1.3); low = xw+.008*np.sin(np.clip(lo, 0, 1)*np.pi*.9)-(xw-xs)*lo**2.4
    up = -d; high = xw-.004-TH(z)*up-.035*np.clip(up, 0, 1)**2
    k = .012; h = np.clip(.5+.5*(high-low)/k, 0, 1); return high*(1-h)+low*h-k*h*(1-h)        # the smaller of the two, rounded over 12 mm
def sideP(zy):
    zy = np.asarray(zy, float); return np.stack([side(zy[..., 0], zy[..., 1]), zy[..., 1], zy[..., 0]], -1)
# ---------- the bonnet ----------
HC = Path([[0, 1.003, .745], [0, .988, .88], [0, .945, 1.075], [0, .893, 1.25], [0, .829, 1.405], [0, .748, 1.525], [0, .652, 1.612], [0, .55, 1.664], [0, .45, 1.688], [0, .352, 1.688]])
HE_ = [(z, y) for z, y in ((.600, .884), (.70, .880), (.85, .868), (1.0, .850), (1.15, .815))]
HE = Path([[side(z, y)-.003, y, z] for z, y in HE_]+[[.428, .752, 1.30], [.372, .655, 1.435], [.300, .540, 1.545], [.212, .430, 1.628], [.110, .366, 1.677], [0, .347, 1.690]])
# ---------- the top: from the scuttle over the windscreen, the roof, the back window and the lid to the rear apron ----------
#        centre y, z      edge z, y, (x)         corner x, y, z          fullness
TOP = [((1.003, .745), (.600, .884), (.565, .992, .665), .95),        # = the bonnet's first section
       ((1.010, .62), (.550, .892), (.572, 1.002, .570), 1.1),
       ((1.020, .50), (.505, .915), (.572, 1.012, .490), 1.3),
       ((1.060, .452), (.475, .985), (.562, 1.052, .425), 1.6),
       ((1.150, .405), (.410, 1.090), (.542, 1.142, .365), 1.7),
       ((1.250, .352), (.300, 1.195), (.520, 1.240, .305), 1.6),
       ((1.335, .305), (.170, 1.268), (.503, 1.325, .240), 1.25),
       ((1.385, .245), (.050, 1.303), (.494, 1.378, .170), .95),
       ((1.423, .13), (-.070, 1.324), (.490, 1.418, .060), .75),
       ((1.452, -.05), (-.190, 1.337), (.492, 1.449, -.090), .62),
       ((1.466, -.27), (-.340, 1.343), (.496, 1.465, -.285), .56),
       ((1.464, -.48), (-.520, 1.339), (.498, 1.464, -.490), .55),
       ((1.444, -.68), (-.700, 1.321), (.495, 1.445, -.690), .56),
       ((1.402, -.87), (-.870, 1.281), (.490, 1.405, -.880), .58),
       ((1.335, -1.035), (-1.015, 1.215), (.490, 1.340, -1.055), .60),
       ((1.240, -1.170), (-1.135, 1.125), (.505, 1.248, -1.195), .62),
       ((1.120, -1.295), (-1.225, 1.020), (.530, 1.130, -1.320), .65),
       ((1.000, -1.398), (-1.290, .920), (.560, 1.008, -1.420), .66),
       ((.880, -1.492), (-1.360, .835, .612), (.582, .884, -1.508), .68),
       ((.750, -1.594), (-1.465, .738, .575), (.560, .753, -1.608), .70),
       ((.620, -1.682), (-1.565, .620, .540), (.532, .620, -1.690), .72),
       ((.500, -1.742), (-1.635, .500, .512), (.508, .500, -1.748), .75),
       ((.390, -1.768), (-1.670, .390, .495), (.492, .390, -1.772), .78),
       ((.280, -1.755), (-1.675, .280, .485), (.482, .280, -1.758), .80)]
TC = Path([[0, *r[0]] for r in TOP]); TL = TC.L
_E = [[r[1][2] if len(r[1]) > 2 else float(side(*r[1][:2])), r[1][1], r[1][0]] for r in TOP]
TE, TM, TW = spl(TC.k, _E), spl(TC.k, [r[2] for r in TOP]), spl(TC.k, [r[3] for r in TOP])
GUT = Path(_E[2:18])
def tl(y, z):
    """how far along the top's middle line the point (y, z) is"""
    return float(TC.near([[y, z]], (1, 2))[0])
def top(l, x):
    """the top's skin at l metres along its middle line, x metres off the middle"""
    l, x = np.broadcast_arrays(np.asarray(l, float), np.asarray(x, float)); C, E, M, w = TC.at(l), TE(l), TM(l), np.maximum(TW(l), .2)
    xm, xe = M[..., 0], E[..., 0]     # x(t)*(1+(2w-2)t(1-t)) = 2t(1-t)w xm + t2 xe
    k = 2*w-2; X = np.abs(x); a = -2*w*xm+xe+X*k; b = 2*w*xm-X*k; c = -X; D = np.sqrt(np.maximum(b*b-4*a*c, 0)); t = np.where(np.abs(b+D) > 1e-9, -2*c/(b+D), 0)
    t = np.clip(t, 0, 1.2); q = 1+k*t*(1-t); P = (((1-t)**2)[..., None]*C+(2*t*(1-t)*w)[..., None]*M+(t**2)[..., None]*E)/q[..., None]
    P[..., 0] = x; return P
def topx(l): return TE(l)[..., 0]

# ---------- the front: bonnet and nose, down to the wings and the apron ----------
FRO = [((1.003, .745), (.600, .884), (.565, .992, .665), .95),
       ((.978, .930), (.800, .874), (.545, .968, .860), .95),
       ((.940, 1.095), (.985, .852), (.512, .932, 1.035), .92),
       ((.893, 1.250), (1.150, .815), (.472, .886, 1.200), .88),
       ((.829, 1.405), (1.305, .750, .440), (.428, .823, 1.375), .82),
       ((.748, 1.525), (1.435, .655, .388), (.384, .745, 1.505), .76),
       ((.652, 1.612), (1.525, .560, .351), (.352, .650, 1.598), .68),
       ((.550, 1.664), (1.592, .465, .326), (.330, .548, 1.655), .60),
       ((.450, 1.688), (1.622, .395, .312), (.316, .449, 1.684), .56),
       ((.360, 1.688), (1.630, .335, .304), (.308, .359, 1.686), .55),
       ((.270, 1.660), (1.612, .262, .299), (.302, .269, 1.660), .55)]
class Loft:
    """a skin between a middle line and an edge, given by sections: at(l, t) = the point l metres along the middle line and t of the way from the middle (0) round to the edge (1)"""
    def __init__(s, rows, dent=None, sg=1):
        s.sg = sg; s.C = Path([[0, *r[0]] for r in rows]); s.L = s.C.L; s.E = [[r[1][2] if len(r[1]) > 2 else float(side(*r[1][:2])), r[1][1], r[1][0]] for r in rows]
        s.e, s.m, s.w, s.dent = spl(s.C.k, s.E), spl(s.C.k, [r[2] for r in rows]), spl(s.C.k, [r[3] for r in rows]), dent
    def raw(s, l, t):
        l, t = np.broadcast_arrays(np.asarray(l, float), np.asarray(t, float)); C, E, M, w = s.C.at(l), s.e(l), s.m(l), np.maximum(s.w(l), .2); sg = np.where(t < 0, -1., 1.); t = np.abs(t)
        q = 1+(2*w-2)*t*(1-t); P = (((1-t)**2)[..., None]*C+(2*t*(1-t)*w)[..., None]*M+(t**2)[..., None]*E)/q[..., None]-(2*w*t*np.maximum(1-t, 0)**4)[..., None]*(M-C)*[0, 1, 1]; P[..., 0] *= sg; return P      # the last term: every section leaves the middle straight to the side, so the halves meet without a ridge
    def t(s, l, x):
        """which t is x metres off the middle"""
        l, X = np.broadcast_arrays(np.asarray(l, float), np.abs(np.asarray(x, float))); E, M, w = s.e(l), s.m(l), np.maximum(s.w(l), .2); xm, xe = M[..., 0], E[..., 0]; k = 2*w-2; a = -2*w*xm+xe+X*k; b = 2*w*xm-X*k
        return np.clip(2*X/np.maximum(b+np.sqrt(np.maximum(b*b+4*a*X, 0)), 1e-9), 0, 1.25)
    def at(s, l, t):
        P = s.raw(l, t)
        if s.dent is not None: P = P+s.nor(l, t, s.raw)*np.asarray(s.dent(np.asarray(l, float), np.asarray(t, float), P))[..., None]
        return P
    def nor(s, l, t, f=None, h=.0015):
        f = f or s.at; l, t = np.broadcast_arrays(np.asarray(l, float), np.asarray(t, float)); g = 2*h; return s.sg*unit(np.cross(f(l, t+g)-f(l, t-g), f(l+h, t)-f(l-h, t)))   # outwards (sg: which way the middle line runs)
    def P(s, D): return s.at(D[..., 0], D[..., 1])
    def N(s, D): return s.nor(D[..., 0], D[..., 1])
    def wide(s, l): return s.e(l)[..., 0]
    def l(s, y, z): return float(s.C.near([[y, z]], (1, 2))[0])
    def find(s, q):
        """(l, t) of the skin's point nearest to q"""
        l0, l1, t0, t1 = 0, s.L, 0, 1.1
        for _ in range(6):
            l, t = np.meshgrid(np.linspace(l0, l1, 41), np.linspace(t0, t1, 41), indexing='ij'); d = ((s.raw(l, t)-q)**2).sum(-1); i, j = np.unravel_index(d.argmin(), d.shape); a, b = l[i, 0], t[0, j]; dl, dt = (l1-l0)/12, (t1-t0)/12; l0, l1, t0, t1 = a-dl, a+dl, b-dt, b+dt
        return a, b
FR = Loft(FRO, sg=-1); TP = Loft([(a, b if len(b) > 2 else (b[0], b[1], float(side(*b))), c, d) for a, b, c, d in TOP])
# the bonnet's outline on it, as (l, t): from its back corner along the wing to the tip
_h = [FR.find(np.array(p)) for p in ([.428, .752, 1.30], [.372, .655, 1.435], [.300, .540, 1.545], [.212, .430, 1.628], [.110, .366, 1.677], [0, .347, 1.690])]; _h[-1] = (_h[-1][0], 0.); HTIP = _h[-1][0]
HO = Path([[l, .985] for l in (0, .19, .36, .53)]+[[a, min(b, .985)] for a, b in _h])
def inset(f, D, d, inn=None, closed=False):
    """a line of points D (in a skin's own two numbers) moved d metres along the skin f, square to the line; inn = a point on the side it goes to"""
    D = np.asarray(D, float); h = 1e-3; T = (np.roll(D, -1, 0)-np.roll(D, 1, 0)) if closed else np.gradient(D, axis=0); a = (f(D+[h, 0])-f(D-[h, 0]))/(2*h); b = (f(D+[0, h])-f(D-[0, h]))/(2*h); t3 = unit(a*T[:, :1]+b*T[:, 1:]); n = unit(np.cross(a, b)); o = np.cross(t3, n)
    aa, ab, bb = (a*a).sum(1), (a*b).sum(1), (b*b).sum(1); ao, bo = (a*o).sum(1), (b*o).sum(1); q = aa*bb-ab*ab; G = np.stack([(bb*ao-ab*bo)/q, (aa*bo-ab*ao)/q], 1)
    if inn is not None: G = G*np.sign((G*(np.asarray(inn)-D)*np.array([1, 1])).sum())
    return D+G*(d if np.ndim(d) == 0 else np.asarray(d)[:, None])

# ---------- the wings: round the wheels, th in degrees from straight ahead (0) over the top (90) to the back (180), u 0 at the body .. 1 at the wheel opening ----------
#        th    at the body (x, r)   two points the skin leans towards      the opening's edge
WF = [(-8, (.300, .450), (.420, .462), (.620, .472), (.688, .398)),
      (10, (.312, .456), (.440, .472), (.655, .487), (.712, .402)),
      (28, (.338, .440), (.470, .472), (.685, .502), (.733, .396)),
      (45, (.374, .428), (.505, .494), (.703, .527), (.744, .383)),
      (63, (.425, .440), (.545, .517), (.718, .540), (.751, .370)),
      (82, (.480, .466), (.585, .536), (.732, .548), (.757, .362)),
      (100, (.527, .482), (.612, .546), (.742, .546), (.760, .360)),
      (120, (.558, .482), (.632, .543), (.750, .538), (.762, .362)),
      (140, (.580, .470), (.648, .524), (.754, .522), (.764, .374)),
      (160, (.592, .462), (.660, .504), (.755, .510), (.766, .402)),
      (180, (.598, .464), (.668, .494), (.752, .504), (.767, .438)),
      (196, (.601, .474), (.668, .500), (.745, .508), (.763, .458))]
WR = [(-10, (.660, .388), (.718, .400), (.768, .398), (.776, .346)),
      (8, (.667, .374), (.727, .402), (.777, .406), (.781, .338)),
      (28, (.676, .383), (.736, .430), (.786, .438), (.784, .334)),
      (48, (.681, .420), (.741, .480), (.795, .486), (.785, .331)),
      (68, (.674, .492), (.737, .552), (.800, .538), (.785, .329)),
      (88, (.660, .548), (.727, .602), (.801, .573), (.784, .328)),
      (108, (.618, .551), (.703, .616), (.791, .586), (.780, .331)),
      (128, (.568, .511), (.668, .598), (.775, .587), (.772, .343)),
      (148, (.527, .494), (.638, .582), (.756, .581), (.760, .363)),
      (168, (.499, .500), (.612, .575), (.732, .576), (.743, .388)),
      (186, (.485, .503), (.592, .560), (.702, .560), (.722, .405))]
LAMP = V(.520, .598, 1.588); LR = .108           # the headlamp's middle, at the front of its ring, and the ring's radius
class Wing:
    def __init__(s, rows, z0, lamp=None):
        t = np.radians([r[0] for r in rows]); s.t0, s.t1, s.z0, s.lamp = t[0], t[-1], z0, lamp; s.f = [spl(t, [r[i] for r in rows]) for i in range(1, 5)]
    def raw(s, th, u):
        th, u = np.broadcast_arrays(np.asarray(th, float), np.asarray(u, float)); a, b, c, d = [f(th) for f in s.f]; v = 1-u
        q = (v**3)[..., None]*a+(3*v*v*u)[..., None]*b+(3*v*u*u)[..., None]*c+(u**3)[..., None]*d; return np.stack([q[..., 0], R0+q[..., 1]*np.sin(th), s.z0+q[..., 1]*np.cos(th)], -1)
    def at(s, th, u):
        P = s.raw(th, u)
        if s.lamp is not None:      # the skin comes forward to the upright lamp and lies round it like a socket
            d = np.hypot(P[..., 0]-s.lamp[0], P[..., 1]-s.lamp[1]); up = (P[..., 1]-s.lamp[1])/np.maximum(d, .5*LR); w = np.clip((d-LR*.96)/(LR*(1.70+.18*up)-LR*.96), 0, 1); w = 1-w*w*w*(w*(w*6-15)+10); w = w*(P[..., 2] > 1.2); z = s.lamp[2]-.030-.016*up-(.08+.22*up)*np.clip(d-LR, 0, 1)      # just behind its face below, further back at the top
            P = P.copy(); P[..., 2] = P[..., 2]*(1-w)+z*w
        return P
    def nor(s, th, u, h=.004): return -unit(np.cross(s.at(th+h, u)-s.at(th-h, u), s.at(th, u+h)-s.at(th, u-h)))
WFr, WRe = Wing(WF, WB, LAMP), Wing(WR, -WB)
