"""What you find when you open the Beetle: spare wheel, tank, suitcase and tools under the bonnet, the flat four with its fan under the engine lid. Parts boot, motor and belt: drawn only while one of the two is open (LATE; whole() in 13zx-car.js)."""
from inside import *

def pressed(part, F, E, M, h, k):
    """the inner side of a panel (F its surface): a frame pressed out along its edge E, h [[metres in from the edge, metres under the skin]...], flat in towards the middle line M; k which points of E"""
    a, b = F.P(E), F.P(M); L = np.linalg.norm(a-b, axis=1); G, Z = [], []
    for i in k: s = np.r_[[min(d/L[i], .75*(q+1)/len(h)) for q, (d, _) in enumerate(h)], .8, 1]; G.append(E[i]*(1-s[:, None])+M[i]*s[:, None]); Z.append([z for _, z in h]+[h[-1][1]]*2)
    G = np.array(G); f = F.N(G); P = F.P(G)-f*np.array(Z)[..., None]; P[:, -1, 0] = 0; N = gnorm(P); skin(part, 'inpaint', P, N*np.sign(-(N*f).sum()))
def into(P, c): n = gnorm(P); return n*np.sign((n*(np.asarray(c)-P)).sum())
def make_lid_in():
    c = [LIDO[:, 0].mean(), 0]; E = along(inset(TP.P, LIDO, GAP+.006, c)*[1, .5], 24)/[1, .5]; E[0], E[-1] = [LIDO[0, 0]+GAP+.006, 0], [LIDO[-1, 0]-GAP-.006, 0]; M = np.stack([np.clip(np.interp(np.arange(24), [3, 20], [E[0, 0]+.12, E[-1, 0]-.12]), E[0, 0]+.12, E[-1, 0]-.12), np.zeros(24)], 1)
    pressed('lid|m', TP, E, M, [(.004, .008), (.012, .030), (.048, .030), (.062, .014), (.12, .012)], range(24))
    for x0 in (.075, .215):                                   # light falls through the louvres
        for i in range(8): l = TP.l(.930, -1.452)+i*.0205+.015; D = np.array([[[a, float(TP.t(a, x))] for x in (x0+.012, x0+.058, x0+.103)] for a in (l-.003, l+.003)]); skin('lid|m', 'black~fine', TP.P(D)-TP.N(D)*.0135, -TP.N(D))
    l = TP.l(.455, -1.755); o = TP.at(l, 0.); n = TP.nor(l, 0.); box('lid', 'metal~fine', .050, .030, .014, o-n*.030, .003, frame_R(n)); tube('lid', 'metal~fine', np.array([o-n*.034+V(.014, 0, 0), o-n*.052+V(.012, -.004, 0), o-n*.052+V(-.012, -.004, 0), o-n*.034+V(-.014, 0, 0)]), .0032, 5)
def make_hinges():
    # the bonnet hangs on two curved arms, a loop at its tip catches the lock
    s = .385; tube('hood|m', 'dark', Path([[s, .925, .93], [s, .868, .87], [s, .828, .79], [s, .824, .715], [s, .862, .655], [s, .920, .628], [s, .965, .622]]).n(10), .0100, 6, up=(1, 0, 0), sx=.55, sy=1.3)
    o = FR.at(1.215, 0.)-FR.nor(1.215, 0.)*.026; n = FR.nor(1.215, 0.); tube('hood', 'metal~fine', np.array([o+V(.016, 0, 0), o-n*.030+V(.014, 0, 0), o-n*.030+V(-.014, 0, 0), o+V(-.016, 0, 0)]), .0038, 5); box('hood', 'metal~fine', .060, .026, .006, o, .002, frame_R(n))

# ---------- under the bonnet ----------
def make_boot():
    q = 'boot|m'; E, _ = bonnet_line(5, 34, -GAP-.014); E = E[np.r_[0:4, np.unique(np.round(np.linspace(4, len(E)-1, 17)).astype(int))]]; e = FR.P(E)-FR.N(E)*.006; e[-1, 0] = 0
    f = np.stack([np.minimum(e[:, 0], np.interp(e[:, 2], [.62, .80, 1.2, 1.5, 1.62, 1.686], [.53, .53, .445, .33, .24, 0])), np.interp(e[:, 2]-.02, [1.50, 1.58], [.346, .303]), np.clip(e[:, 2]-.02, .808, 1.625)], 1); m = f*[1, 0, 1]+(e*.35+f*.65)*[0, 1, 0]; P = np.array([e, e*.55+m*.45, m, f+V(0, 1, 0)*np.minimum(.039, (m-f)[:, 1:2]*.5), f*[.94, 1, .995], f*[.5, 1, 1], f*[0, 1, 1]]); skin(q, 'inpaint', P, into(P, (0, .7, 1.2)))      # in front of the spare wheel the floor is lower
    # the board in front of the dashboard's back, with fuses, a loom and the brake fluid
    t = np.linspace(0, .80, 6); a = FR.at(0*t-.002, t)-FR.nor(0*t-.002, t)*.026; P = np.array([a, np.stack([a[:, 0], np.minimum(a[:, 1]-.04, .905), np.maximum(a[:, 2]+.02, .775)], 1), np.stack([a[:, 0], 0*t+.84, 0*t+.806], 1), np.stack([a[:, 0]*.95, 0*t+.306, 0*t+.808], 1)]); skin(q, 'dark', P, into(P, (0, .7, 2.5)))
    tube('boot', 'black', Path([[-.50, .80, .815], [-.30, .865, .817], [-.05, .872, .817], [.20, .868, .817], [.36, .845, .815], [.47, .74, .815]]).n(12), .0085, 5); o = V(.215, .846, .818); box('boot', 'black', .125, .046, .022, o, .004); box('boot', 'ivory', .112, .034, .010, o+V(0, 0, .013), .002)
    for i in range(6): lathe('boot', 'redk' if i%3 else 'turq', [(.0040, -.012), (.0040, .012)], o+V(-.044+i*.0176, 0, .020), (0, 1, 0), 6, hard=60)
    o = V(.42, .775, .845); lathe('boot', 'white', [(.030, 0), (.0315, .004), (.0315, .058), (.026, .068), (.017, .070)], o, (0, 1, 0), 14); lathe('boot', 'black', [(.0195, .068), (.0195, .084), (.017, .087), (0, .087)], o, (0, 1, 0), 12)
    # the tank: two pressed halves, their seam, the filler with its cap, the gauge's wire
    top = lambda x, z, d: np.stack(np.broadcast_arrays(x, .515+np.asarray(d, float), z), -1); pad('boot', 'black', top, (0, 1.004), .84, .352, .07, [(0, 0), (.001, .003), (.014, .004), (.017, .050), (.030, .070), (.070, .078)], 4, 2); pad('boot', 'black', lambda x, z, d: top(x, z, -np.asarray(d, float)), (0, 1.004), .84, .352, .07, [(0, 0), (.014, .001), (.018, .16)], 1, 1)
    o = V(.285, .590, 1.085); lathe('boot', 'black', [(.040, -.004), (.036, .010), (.0345, .034)], o, unit(V(.10, 1, .22)), 16); lathe('boot', 'metal', [(.0345, .030), (.0400, .031), (.0405, .046), (.036, .052), (.012, .053), (.010, .058), (0, .059)], o, unit(V(.10, 1, .22)), 18); o = V(.02, .592, 1.07); lathe('boot', 'metal', [(.032, -.002), (.032, .005), (.012, .008), (0, .009)], o, (0, 1, 0), 14); tube('boot', 'black', Path([o+V(0, .006, 0), o+V(.03, .03, -.05), [.07, .64, .90], [.10, .76, .822], [.12, .84, .818]]).n(9), .0035, 4)
    # the spare wheel leans back in the nose
    c, n = V(0, .606, 1.338), unit(V(0, np.sin(np.radians(44)), np.cos(np.radians(44)))); R, h = .298, .070; r0 = .190
    lathe('boot', 'rubber', [(r0-.004, -h*.62), (r0+.016, -h*.80), (r0+.055, -h*1.0), (R-.022, -h*.90), (R-.005, -h*.66), (R, -h*.30), (R-.004, -h*.27), (R-.004, -h*.21), (R, -h*.18), (R, h*.18), (R-.004, h*.21), (R-.004, h*.27), (R, h*.30), (R-.005, h*.66), (R-.022, h*.90), (r0+.055, h*1.0), (r0+.016, h*.80), (r0-.004, h*.62)], c, n, 32)
    lathe('boot', 'metal', [(r0-.004, h*.52), (r0+.006, h*.76), (r0+.002, h*.80), (r0-.012, h*.72), (r0-.018, h*.40), (r0-.034, h*.10), (.120, h*.02), (.098, h*.16), (.070, h*.34), (.060, h*.34), (.048, h*.18), (0, h*.18)], c, n, 28); a, b, _ = frame(n)
    for k in range(10): u = a*np.cos(k*TAU/10)+b*np.sin(k*TAU/10); B.add('boot', 'black', *disc(c+u*.142+n*(h*.11), n, .0105, 8))
    for k in range(5): u = a*np.cos(k*TAU/5+.3)+b*np.sin(k*TAU/5+.3); B.add('boot', 'black', *disc(c+u*.066+n*(h*.345), n, .0075, 7))
    # a round tin of spanners sits in it, held by a strap
    lathe('boot', 'redk', [(.088, h*.10), (.090, h*.90), (.087, h*1.02), (.074, h*1.08), (.070, h*1.03), (0, h*1.03)], c, n, 24); B.add('boot', 'emblem', *disc(c+n*(h*1.036), n, .046, 20)); L = np.array([c+b*(-.275*s)+n*(h*e) for s, e in ((-1.05, .80), (-.72, .98), (-.33, 1.12), (.33, 1.12), (.72, .98), (1.05, .80))])
    # a small suitcase with labels, tools rolled up in canvas
    R = rot('y', .07); o = V(-.150, .667, .940); w, d, k = .405, .205, .118; put = lambda x, y, z: o+R@V(x, y, z); case = lambda x, z, e: np.stack(np.broadcast_arrays(x, np.asarray(e, float), z), -1)@R.T+o
    pr = [(0, 0), (.0015, .004), (.006, .004), (.0065, k*.40), (.012, k*.47), (.024, k*.5)]; pad('boot', 'case', case, (0, 0), w, d, .026, pr, 3, 2); pad('boot', 'case', lambda x, z, e: case(x, z, -np.asarray(e, float)), (0, 0), w, d, .026, pr, 1, 1)
    for s in (1, -1):
        x = s*.118; tube('boot', 'strap', np.array([put(x, y, z) for y, z in ((-.056, .101), (.045, .103), (.061, .088), (.0625, .03), (.0625, -.03), (.061, -.088), (.045, -.103), (-.056, -.101))]), .010, 4, up=R@V(1, 0, 0), sx=1.25, sy=.30, cap=False); box('boot', 'metal', .030, .022, .004, put(x, .012, .1055), .001, R)
        for z in (1, -1): ball('boot', 'strap', .020, put(s*(w/2-.017), .044, z*(d/2-.017)), 8, 5, (1, .85, 1))
    tube('boot', 'strap', np.array([put(-.045, .006, .102), put(-.043, .008, .124), put(-.025, .008, .134), put(.025, .008, .134), put(.043, .008, .124), put(.045, .006, .102)]), [.0055, .006, .0075, .0075, .006, .0055], 6)
    for (x, z, r), mt in zip(((-.045, .012, .034), (.048, -.030, .024), (.040, .044, .019), (-.050, -.062, .017)), ('emblem', 'turq', 'redk', 'white')): B.add('boot', mt, *disc(put(x, k*.5+.0014, z), V(0, 1, 0), r, 16))
    o = V(.245, .640, .925); roll = [(.010, -.108), (.034, -.110), (.041, -.106), (.044, -.05), (.043, 0), (.044, .05), (.041, .106), (.034, .110), (.010, .108)]; lathe('boot', 'visor', roll, o, unit(V(1, 0, -.12)), 14); d = unit(V(1, 0, -.12))
    for s in (-.055, .055): lathe('boot', 'case', [(.0435, s-.009), (.0465, s-.008), (.0465, s+.008), (.0435, s+.009)], o, d, 14, hard=50); box('boot', 'metal', .016, .004, .020, o+d*s+V(0, .047, 0), .001)
    for y, z, l in ((.014, .010, .034), (-.012, .014, .026), (.004, -.018, .042)): tube('boot', 'chrome', np.array([o+d*.10+V(0, y, z), o+d*(.108+l)+V(0, y, z)]), [.0065, .0065], 5, up=(0, 1, 0), sx=1, sy=.45); lathe('boot', 'chrome', [(.0125, -.003), (.0125, .003)], o+d*(.112+l)+V(0, y, z), unit(V(0, 1, .3)), 8, hard=40)

# ---------- under the engine lid ----------
def wallz(y): return np.interp(y, [.30, .476, .885], [-1.215, -1.245, -1.378])
def fanbelt(c0, r0, c1, r1, z, n=9):
    """round two pulleys one above the other"""
    s = np.arcsin((r1-r0)/(c0-c1)); a, b = np.linspace(-s, np.pi+s, n), np.linspace(np.pi+s, TAU-s, n); return np.r_[np.stack([r0*np.cos(a), c0+r0*np.sin(a), 0*a+z], 1), np.stack([r1*np.cos(b), c1+r1*np.sin(b), 0*b+z], 1)]
def pulley(part, o, r, k=24): lathe(part, 'chrome', [(r, 0), (r, .004), (r-.013, .010), (r-.013, .014), (r, .020), (r, .024), (r-.004, .0255), (r-.012, .021), (.026, .018), (.021, .021), (.020, .027), (0, .027)], o, (0, 0, -1), k)
def make_motor():
    q = 'motor|m'; c = [LIDO[:, 0].mean(), 0]; E = along(inset(TP.P, LIDO, -GAP-.012, c)*[1, .5], 22)/[1, .5]; e = TP.P(E)-TP.N(E)*.006; e[0, 0] = e[-1, 0] = 0
    y = np.where(e[:, 1] < .455, .400, np.clip(e[:, 1], .400, .872)); f = np.stack([np.minimum(e[:, 0]*1.25, .44), y, wallz(y)], 1); m = np.stack([np.minimum(e[:, 0]*1.10, .425), y, mix(e[:, 2], f[:, 2], .22)], 1); P = np.array([e, m, m*.4+f*.6, f]); skin(q, 'inpaint', P, into(P, (0, .62, -1.5)))
    x, y = np.meshgrid(np.linspace(0, .44, 4), np.linspace(.40, .874, 5), indexing='ij'); P = np.stack([x, y, wallz(y)-.004], -1); skin(q, 'mat', P, into(P, (0, .62, -3)))
    # the fan's housing: half round above, wide shoulders below
    a = np.linspace(np.pi/2, 0, 9); o = Path(np.r_[np.stack([.200*np.cos(a), .640+.200*np.sin(a)], 1), [[.208, .575], [.240, .520], [.305, .490], [.340, .465], [.346, .405]]]).n(20); o[0, 0] = 0; m = np.stack([0*o[:, 0], np.interp(np.arange(20), [0, 19], [.77, .42])], 1); z0 = -1.438; rows = [(0, z0+.092), (0, z0+.010), (.003, z0+.003), (.010, z0), (.022, z0), (.026, z0+.005), (.34, z0+.005), (1, z0+.005)]
    n = unit(np.stack([np.gradient(o[:, 1]), -np.gradient(o[:, 0])], 1))*-1; n = n*np.sign((n*(o-V(0, .60))).sum()); G = []
    for d, z in rows: k = o-n*d if d < .03 else mix(o-n*.026, m, (d-.026)/.974); k = np.array(k); k[0, 0] = 0; k[:, 0] = np.maximum(k[:, 0], 0); G.append(np.c_[k, 0*k[:, 0]+z])
    P = np.array(G); skin(q, 'paint', P, into(P, (0, .60, -4)))
    lathe('motor', 'black', [(.074, -.006), (.074, .006), (.070, .010), (.060, .010), (.056, .004)], (0, .60, z0+.004), (0, 0, -1), 26); B.add('motor', 'emblem', *disc(V(0, .762, z0+.0035), V(0, 0, -1), .034, 22))
    for k in range(5): b = np.pi*(.12+.19*k); knob('motor', 'metal', V(.186*np.cos(b), .640+.186*np.sin(b), z0+.004), V(0, 0, -1), [(.0062, 0), (.0062, .004), (0, .005)], 6)
    # the generator on its foot; its pulley is the part that turns
    lathe('motor', 'dark', [(.052, -.002), (.052, .052), (.049, .058), (.040, .062), (.018, .066), (.010, .080)], (0, .60, z0), (0, 0, -1), 20); lathe('motor', 'metal', [(.0535, .010), (.0545, .012), (.0545, .024), (.0535, .026)], (0, .60, z0), (0, 0, -1), 20, hard=50); box('motor', 'metal', .070, .110, .046, (0, .500, z0-.030), .010); box('motor', 'metal', .124, .018, .056, (0, .452, z0-.030), .004)
    zp = -1.518; pulley('belt', V(0, .60, zp), .060); [B.add('belt', 'black', *disc(V(.036*np.cos(k*TAU/6), .60+.036*np.sin(k*TAU/6), zp-.0206), V(0, 0, -1), .0072, 8)) for k in range(6)]; lathe('belt', 'metal', [(.0095, .026), (.0095, .033), (0, .0335)], (0, .60, zp), (0, 0, -1), 6, hard=40)
    pulley('motor', V(0, .432, zp), .078, 28); lathe('motor', 'metal', [(.013, .026), (.013, .034), (0, .0345)], (0, .432, zp), (0, 0, -1), 6, hard=40); tube('motor', 'rubber', fanbelt(.60, .0545, .432, .0725, zp-.012), .0070, 4, closed=True, up=(0, 0, 1), sx=.95, sy=.95)
    # black tin all round, the slot for the lower pulley left out by its height
    zt = np.array([-1.300, -1.44, -1.58, -1.70, -1.742]); xt = np.array([.43, .425, .390, .335, .290]); P = np.array([[[x*k, .4085+(.010 if i in (0, 4) else 0), z] for k in (0, .35, .75, .97, 1)] for i, (z, x) in enumerate(zip(zt, xt))]); P[:, -1, 1] = .4185; skin(q, 'black', P, into(P, (0, 9, -1.5)))
    # intake pipe, carburettor, air filter with its snout
    tube('motor', 'metal', Path([[-.335, .425, -1.452], [-.320, .470, -1.468], [-.270, .492, -1.482], [-.10, .497, -1.486], [.10, .497, -1.486], [.270, .492, -1.482], [.320, .470, -1.468], [.335, .425, -1.452]]).n(19), .0125, 7, cap=False)
    x, z = .162, -1.500; tube('motor', 'metal', np.array([[x-.03, .497, -1.488], [x-.008, .505, -1.494], [x, .530, z], [x, .548, z]]), [.0125, .0135, .0150, .0215], 8); box('motor', 'metal', .058, .046, .052, (x, .572, z), .006); lathe('motor', 'metal', [(.024, 0), (.024, .030), (.030, .032), (.030, .038)], (x, .592, z), (0, 1, 0), 14); lathe('motor', 'metal', [(.0155, 0), (.0155, .024), (.011, .027), (0, .0275)], (x-.022, .572, z-.020), (0, 0, -1), 10)
    tube('motor', 'black', np.array([[x+.03, .575, z-.02], [x+.036, .560, z-.024], [x+.036, .53, z-.024], [x+.02, .50, z-.02]]), .0028, 4); lathe('motor', 'black', [(.040, 0), (.052, .006), (.060, .020), (.0745, .026), (.0755, .048), (.0745, .052)], (x, .624, z-.012), (0, 1, 0), 24); lathe('motor', 'chrome', [(.0765, .050), (.0775, .054), (.0745, .064), (.050, .071), (.022, .073), (.020, .070), (0, .070)], (x, .624, z-.012), (0, 1, 0), 24)
    tube('motor', 'chrome', np.array([[x, .702, z-.012], [x, .710, z-.012]]), .0055, 6); box('motor', 'chrome', .034, .010, .005, (x, .7085, z-.012), .002, rot('y', .5)); tube('motor', 'black', Path([[x+.055, .660, z-.004], [x+.095, .664, z+.006], [x+.135, .650, z+.018], [x+.150, .615, z+.024]]).n(6), [.020, .020, .021, .022, .023, .024], 10)
    for k in range(3): b = .9+k*TAU/3; box('motor', 'metal', .009, .026, .005, (x+.0785*np.cos(b), .674, z-.012+.0785*np.sin(b)), .001, rot('y', np.pi/2-b))
    # ignition: distributor, coil, leads
    o = V(.078, .462, -1.545); lathe('motor', 'metal', [(.015, -.05), (.015, .010), (.0245, .016), (.0245, .030)], o, (0, 1, 0), 12); lathe('motor', 'case', [(.0265, .028), (.0265, .046), (.021, .056), (0, .057)], o, (0, 1, 0), 14); k0 = V(-.150, .690, -1.466); kd = unit(V(-.30, 1, 0)); lathe('motor', 'turq', [(.0225, 0), (.0245, .003), (.0245, .078), (.022, .083)], k0, kd, 16); lathe('motor', 'black', [(.0215, .082), (.0200, .094), (.009, .100), (.008, .112), (0, .113)], k0, kd, 12); lathe('motor', 'metal', [(.0255, .030), (.0255, .048)], k0, kd, 16, hard=50)
    for (dx, dz), way in zip(((.012, 0), (-.012, 0), (0, .012), (0, -.012), (0, 0)), ([[.17, .56, -1.560], [.27, .50, -1.530], [.315, .425, -1.500]], [[-.10, .528, -1.575], [-.24, .505, -1.530], [-.300, .425, -1.500]], [[.15, .575, -1.545], [.29, .515, -1.500], [.335, .425, -1.470]], [[-.09, .512, -1.585], [-.25, .478, -1.540], [-.325, .425, -1.480]], [[.02, .690, -1.480], [-.10, .800, -1.472], [-.176, .815, -1.466], [-.183, .801, -1.466]])):
        s = o+V(dx, .055, dz); tube('motor', 'black' if len(way) == 3 else 'redk', Path([s, s+V(dx*.8, .030, dz*.8), *way]).n(12), .0036, 4); lathe('motor', 'case', [(.0050, 0), (.0050, .010)], s, (0, 1, 0), 6, hard=60)
    # oil: the filler with its cap; the fuel pump with a glass filter in its hose
    o = V(-.092, .455, -1.520); d = unit(V(-.10, 1, -.22)); lathe('motor', 'black', [(.019, 0), (.017, .02), (.017, .085)], o, d, 12); lathe('motor', 'metal', [(.0225, .082), (.0265, .084), (.0265, .100), (.0225, .105), (.007, .106), (.006, .111), (0, .112)], o, d, 14); o = V(-.185, .440, -1.520); lathe('motor', 'metal', [(.014, -.03), (.016, .008), (.028, .012), (.028, .020), (.024, .024), (.020, .040), (.008, .047), (0, .047)], o, (0, 1, 0), 14)
    tube('motor', 'black', Path([o+V(.02, .034, -.01), [-.12, .505, -1.575], [0, .520, -1.590], [.10, .555, -1.575], [.142, .574, -1.545]]).n(10), .0045, 5); lathe('motor', 'ivory', [(.0045, -.018), (.0105, -.014), (.0105, .014), (.0045, .018)], (.035, .5275, -1.590), unit(V(.98, .20, .03)), 10)
    # warm air: a ribbed hose on each side, the head's cover below it
    r = np.where(np.arange(17)%2, .0215, .0262); tube(q, 'visor', Path([[.262, .520, -1.440], [.285, .520, -1.485], [.318, .490, -1.520], [.330, .440, -1.535], [.330, .400, -1.540]]).n(17), r, 9, cap=False); lathe(q, 'metal', [(.0275, 0), (.0275, .010)], (.262, .520, -1.442), unit(V(.35, 0, -1)), 14, hard=50)
def make_open(): make_lid_in(); make_hinges(); make_boot(); make_motor()
