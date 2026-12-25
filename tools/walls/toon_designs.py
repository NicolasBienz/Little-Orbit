# the twelve pictures (read in by make_walls_toon.py)
@wl('wcand')
def _():
    A = Art('#fffaf2', .35, 5); g = A.R; X, Y = A.X, A.Y; A.h += .017 + .006 * noise(7, 7, 1); A.tint(.93 + .09 * noise(9, 9, 2))
    n1, n2, n3 = noise(5, 5, 3), noise(40, 40, 4), noise(120, 120, 5, 2)
    def ginger(c0, c1, k):
        def f(d, x, y):
            i = np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX); t = n1[i]; c = mix(col(c0), col(c1), np.clip(t * 1.3 - .2 + k, 0, 1)); c = c * (.90 + .16 * n2[i] + .10 * (n3[i] - .5))[..., None]
            return mix(c, col('#7a3c18'), .55 * np.exp(-np.maximum(d, 0) / .022))          # browner at the rim, as baked
        return f
    ys = np.linspace(.34, 2.62, 9); red, mint = '#e2364a', '#54c7a4'
    def swirl(x, y, r, c, n=6):
        A.lay(disc(x, y, r), '#fffaf4', z=.034, bev=.03, r=.12)
        for k in range(n):
            t = k / n * 2 * PI; P = [(x + np.cos(t + u * 1.1) * r * .93 * u, y + np.sin(t + u * 1.1) * r * .93 * u) for u in np.linspace(0, 1, 9)]; Q = [(x + np.cos(t + PI / n + u * 1.1) * r * .93 * u, y + np.sin(t + PI / n + u * 1.1) * r * .93 * u) for u in np.linspace(1, 0, 9)]; A.lay([np.array(P + Q)], c, z=.036, bev=.02, ink=0, sh=0, r=.12)
        A.lay([np.concatenate([line([(x - r * .55, y + r * .45), (x - r * .25, y + r * .68)], r * .13)[0]])], '#ffffff', z=.036, ink=0, sh=0)
    def drop(x, y, r, c):
        A.lay(box(x - r, y - r * .75, x + r, y + r * .9, r * .75), c, z=.045, bev=.045, r=.45, f=lambda d, X, Y: mix(col(c) * .80, np.minimum(col(c) * 1.18 + .05, 1), st(-r, r, Y - y)))
        for _ in range(int(r * 700)): t = g.uniform(0, 6.28); q = r * .8 * np.sqrt(g.random()); A.lay(disc(x + np.cos(t) * q, y + np.sin(t) * q, .0032), '#ffffff', z=.047, bev=.004, ink=0, sh=0, r=.2)
    for j in range(8):
        y0, y1 = ys[j] + .016, ys[j + 1] - .016; off = .25 * (j % 2) + g.uniform(-.04, .04)
        for i in range(4):
            x0, x1 = i * .5 + off + .017, (i + 1) * .5 + off - .017; A.lay(box(x0, y0, x1, y1, .045, g.uniform(-.012, .012), .0028, g), f=ginger('#c9773a', '#a8561f', g.uniform(-.25, .25)), z=.014, bev=.03, ink=.004, inkc='#5d2c12', sh=.10, shw=.008, r=.8, z0=.010)
            x, y, w = (x0 + x1) / 2, (y0 + y1) / 2, y1 - y0; k = (i * 3 + j * 5 + (j // 3)) % 8
            if k == 0: swirl(x, y, .092, red)
            elif k == 1:
                for q, c in zip((-.14, 0, .14), g.permutation(['#ff9f2e', '#8fd14f', '#c86be0', '#ffd43b', '#ff6f91'])[:3]): drop(x + q, y - .01, .050, str(c))
            elif k == 2:
                P = [(x - .19 + q * .38, y + (.055 if n % 2 else -.055)) for n, q in enumerate(np.linspace(0, 1, 9))]; A.lay(line(P, .017), '#fffdf8', z=.026, bev=.009, ink=0, r=.3); [A.lay(disc(px, py, .012), c, z=.032, bev=.012, ink=.002, r=.15) for (px, py), c in zip(P[1::2], [red, mint, '#ffd43b', '#5aa9ff'])]
            elif k == 3: A.lay(heart(x, y, .088), red, z=.03, bev=.03, r=.18); A.lay(line([(a, b) for a, b in heart(x, y, .066)[0][::3]], .010), '#ffe9ee', z=.034, bev=.006, ink=0, sh=.2); A.lay(line([(x - .12, y + .085), (x - .17, y + .03), (x - .12, y - .06)], .010), '#fffdf8', z=.02, bev=.006, ink=0); A.lay(line([(x + .12, y + .085), (x + .17, y + .03), (x + .12, y - .06)], .010), '#fffdf8', z=.02, bev=.006, ink=0)
            elif k == 4:
                for _ in range(26): a = g.uniform(0, PI); px, py = x + g.uniform(-.19, .19), y + g.uniform(-.09, .09); e = np.array([np.cos(a), np.sin(a)]) * .013; A.lay(line([(px - e[0], py - e[1]), (px + e[0], py + e[1])], .0105, 0), str(g.choice([red, mint, '#ffd43b', '#5aa9ff', '#ff8fd0', '#fffdf8'])), z=.021, bev=.006, ink=.0014, sh=.25, r=.2)
            elif k == 5: swirl(x - .09, y, .070, mint, 5); swirl(x + .09, y, .070, '#ff7db0', 5)
            elif k == 6:
                for px, py in ((-.13, .04), (0, -.045), (.13, .04), (-.05, .05), (.07, -.02)): A.lay(disc(x + px, y + py, .030), '#4a2414', z=.03, bev=.028, r=.25); A.lay(line([(x + px - .012, y + py + .011), (x + px + .002, y + py + .016)], .005, 0), '#b78564', z=.031, ink=0, sh=0)
            elif k == 7 and j % 2: A.lay(line([(x - .17, y - .05), (x - .10, y - .02), (x - .06, y + .05), (x, y + .055), (x + .035, y), (x, y - .035), (x - .03, y), (x + .02, y + .02), (x + .10, y - .03), (x + .18, y + .05)], .017), '#fffdf8', z=.026, bev=.009, ink=0, r=.3)
    # the foot: chocolate, two rows of it
    for j in range(2):
        for i in range(8):
            x0, y0 = i * .25 + .006, .012 + j * .165; A.lay(box(x0, y0, x0 + .238, y0 + .155, .012), '#5a2d18', z=.020, bev=.006, ink=.003, inkc='#2a120a', sh=.5, r=.3); A.lay(box(x0 + .028, y0 + .026, x0 + .21, y0 + .129, .010), '#6d3a20', z=.034, bev=.022, ink=0, sh=.25, r=.25, z0=.022); A.lay(line([(x0 + .045, y0 + .112), (x0 + .12, y0 + .114)], .007, 0), '#a87350', z=.034, ink=0, sh=0)
    # the top: pink icing running down
    P = [(0, 3.05)]; x = 0.; R = np.random.default_rng(8); D = []
    while x < 1.93: w = min(R.uniform(.085, .15), 2 - x); w = 2 - x if 2 - x - w < .07 else w; D.append((x, w, R.choice([.10, .16, .24, .34, .42]) * R.uniform(.85, 1.1))); x += w
    S_ = [np.array([(-.01, 3.02), (2.01, 3.02), (2.01, 2.74), (-.01, 2.74)])]
    for x, w, l in D: S_ += box(x + w * .12, 2.74 - l, x + w * .88, 2.9, w * .38)
    A.lay(S_, z=.05, bev=.036, ink=.006, inkc='#8c2a55', r=.12, z0=.02, f=lambda d, X, Y: mix(col('#ff86b8'), col('#ffb3d3'), st(.0, .05, d) * .8))
    for x, w, l in D: A.lay(line([(x + w * .30, 2.72 - l * .8), (x + w * .28, 2.80)], .012, 0), '#ffe3f0', z=.05, ink=0, sh=0, r=.05)
    for _ in range(120): a = g.uniform(0, PI); px, py = g.uniform(0, 2), g.uniform(2.76, 2.98); e = np.array([np.cos(a), np.sin(a)]) * .012; A.lay(line([(px - e[0], py - e[1]), (px + e[0], py + e[1])], .010, 0), str(g.choice(['#ffffff', mint, '#ffd43b', '#5aa9ff', red])), z=.056, bev=.005, ink=0, sh=.25, r=.2)
    return A


@wl('wclou', 70)
def _():
    A = Art('#8fd0f5', .85, 3); g = A.R; X, Y = A.X, A.Y; t = np.clip(Y / 3 + .05 * (noise(1.5, 1.5, 1) - .5), 0, 1); s = [(0, '#ffd9bf'), (.22, '#ffe9d2'), (.42, '#c9ecf7'), (.72, '#7cc6f2'), (1, '#4a9fe0')]
    for (a, p), (b, q) in zip(s, s[1:]): m = (t >= a) & (t <= b); A.c[m] = col(p) + (col(q) - col(p)) * ((t[m] - a) / (b - a))[:, None]
    A.tint(.97 + .06 * noise(60, 60, 2, 2))
    def curl(x, y, r, c, w, dr=1):                                                       # a painted breath of wind
        P = [(x + dr * (r * (1 - u * .13) * np.cos(-PI / 2 + u) * (1 - u * .05)), y + r * (1 - u * .13) * np.sin(-PI / 2 + u) * (1 - u * .05) + r) for u in np.linspace(0, 6.2, 22)]; L = [(x - dr * r * 5, y + .03), (x - dr * r * 3, y - .012), (x - dr * r * 1.3, y + .006)]; A.lay(line(L + P, w, 6, w * .45), c, z=.007, bev=.008, ink=0, sh=.12)
    for x, y, r, d in ((.62, 2.32, .10, 1), (1.62, 1.86, .085, -1), (1.05, 1.18, .075, 1), (.22, 1.52, .07, -1), (1.78, .92, .07, 1), (1.30, 2.66, .07, -1)): curl(x, y, r, '#e8f8ff', .022, d)
    # the sun, with a face
    x, y = .46, 2.02
    for i in range(16): a = i / 16 * 2 * PI; r1 = .285 if i % 2 else .33; q = .05 if i % 2 else .062; c, s_ = np.cos(a), np.sin(a); A.lay(poly((x + c * .19 - s_ * q, y + s_ * .19 + c * q), (x + c * r1, y + s_ * r1), (x + c * .19 + s_ * q, y + s_ * .19 - c * q)), '#ffb52e' if i % 2 else '#ffd34a', z=.022, bev=.015, ink=.006)
    A.lay(disc(x, y, .205), z=.045, bev=.07, ink=.0075, r=.6, f=lambda d, X, Y: mix(col('#ffc93a'), col('#ffe27a'), st(-.15, .15, Y - y - (X - x) * .5)))
    def face(x, y, k, ink='#1c1220', cheek='#ff9466'):
        for q in (-1, 1): A.lay(disc(x + q * .062 * k, y + .035 * k, .026 * k, .048 * k), ink, z=.05, bev=.008, ink=0, sh=0); A.lay(poly((x + q * .062 * k, y + .045 * k), (x + q * .062 * k + .035 * k, y + .085 * k), (x + q * .062 * k + .042 * k, y + .045 * k)), '#fff1c0', z=.05, ink=0, sh=0); A.lay(disc(x + q * .115 * k, y - .035 * k, .028 * k, .021 * k), cheek, z=.048, bev=.01, ink=0, sh=0)
        A.lay(line([(x - .085 * k, y - .04 * k), (x - .045 * k, y - .085 * k), (x, y - .10 * k), (x + .045 * k, y - .085 * k), (x + .085 * k, y - .04 * k)], .013 * k), ink, z=.049, ink=0, sh=0)
    face(x, y, 1.15)
    # the moon, asleep, further along
    x, y = 1.50, 2.36; P = [(x + np.cos(a) * .17, y + np.sin(a) * .17) for a in np.linspace(.9, 2 * PI - .9 + .55, 30)] + [(x + .072 + np.cos(a) * .135, y + .03 + np.sin(a) * .135) for a in np.linspace(2 * PI - 1.25 + .4, 1.12, 24)]
    A.lay([np.array(P)], '#fff3c4', z=.035, bev=.04, ink=.0065, r=.6); A.lay(line([(x - .115, y + .035), (x - .093, y + .022), (x - .072, y + .035)], .009), '#1c1220', z=.036, ink=0, sh=0); A.lay(line([(x - .085, y - .055), (x - .066, y - .066), (x - .045, y - .058)], .009), '#1c1220', z=.036, ink=0, sh=0); A.lay(disc(x - .10, y - .02, .017, .013), '#ffb38a', z=.036, ink=0, sh=0)
    for x, y, r in ((1.76, 2.52, .042), (1.24, 2.40, .030), (1.70, 2.12, .026), (1.92, 2.28, .032), (.12, 2.60, .036), (.86, 2.62, .028), (1.36, 2.02, .022), (.95, 2.12, .020)): A.lay(star(x, y, r, r * .5, 5, PI / 2 + g.uniform(-.3, .3)), '#ffe98a', z=.02, bev=.012, ink=.004, sh=.3)
    # clouds: puffs melted together, lit from above
    def cloud(x, y, k, z, c='#ffffff', lo='#c9d9ee'):
        S_ = []; [S_.extend(disc(x + a * k, y + b * k, r * k)) for a, b, r in ((-.20, .02, .10), (-.09, .075, .125), (.055, .09, .14), (.18, .035, .105), (.28, .0, .06), (-.29, -.005, .055))]; S_ += box(x - .30 * k, y - .06 * k, x + .30 * k, y + .05 * k, .05 * k); A.lay(S_, z=z, bev=.05 * k + .01, ink=.0055, inkc='#3a4a78', sh=.30, shw=.03, f=lambda d, X, Y: mix(col(lo), col(c), st(-.05 * k, .11 * k, Y - y + .03 * k * np.sin(X * 26 / k))))
        for a, b, r in ((-.09, .075, .075), (.055, .09, .085)): A.lay(line([(x + (a + r * np.cos(t)) * k, y + (b + r * np.sin(t)) * k) for t in np.linspace(2.3, 3.7, 7)], .007), '#b9cde6', z=z, ink=0, sh=0)
    for x, y, k, z in ((1.02, 1.72, .62, .022), (.24, 1.18, .72, .026), (1.52, 1.50, .85, .030), (.84, .82, .95, .034), (1.76, .62, .80, .032), (.36, .52, .80, .034), (1.30, .42, 1.0, .036), (.0, .20, 1.2, .040), (.72, .16, 1.25, .042), (1.42, .10, 1.3, .042)): cloud(x, y, k, z, '#fffdfb', '#d3dcf0' if y > .7 else '#f0d2cf')
    # a paper aeroplane on its way, a kite
    x, y = 1.14, 1.40; A.lay([line([(x - .42, y - .16), (x - .30, y - .10), (x - .22, y - .13), (x - .10, y - .02)], .004)[0]], '#ffffff', z=.01, ink=0, sh=0)
    for u in np.linspace(0, 1, 8): px = x - .44 + u * .36; A.lay(disc(px, y - .12 + .07 * np.sin(u * 5) + u * .06, .0055), '#ffffff', z=.01, bev=.004, ink=0, sh=.15)
    A.lay(poly((x - .07, y + .02), (x + .13, y + .07), (x + .0, y - .055)), '#ffffff', z=.03, bev=.01); A.lay(poly((x - .07, y + .02), (x + .13, y + .07), (x - .02, y - .005)), '#dfe7f5', z=.034, bev=.01, ink=.004); return A


@wl('wtoyb')
def _():
    A = Art('#4b3526', .7, 11); g = A.R; s = 1 / 3; gr = noise(3, 60, 3, 3); g2 = noise(60, 3, 4, 3); C = ['#e4423f', '#2f86d6', '#f6b82a', '#3fa85a', '#ef7f2d', '#8a56c2', '#28b0b0', '#ee6fa5']; T = list('ORBITMOONSTAR&PLAY1234'); used = 0
    def wood(c, v, k):
        def f(d, x, y): i = np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX); q = (g2 if v else gr)[i]; return col(c) * (.86 + .26 * q + k)[..., None]
        return f
    def brick(x0, y0, n, c):                                                              # a building brick lying flat: knobs towards you
        A.lay(box(x0 + .005, y0 + .005, x0 + n * s - .005, y0 + s - .005, .014), c, z=.012, bev=.012, ink=.005, r=.22, z0=.0)
        for i in range(2 * n):
            for j in range(2): cx, cy = x0 + (i + .5) * s / 2, y0 + (j + .5) * s / 2; A.lay(disc(cx, cy, .056), np.minimum(col(c) * 1.05, 1), z=.032, bev=.008, ink=.004, r=.2, z0=.014); A.lay(line([(cx + np.cos(t) * .042, cy + np.sin(t) * .042) for t in np.linspace(1.7, 2.9, 6)], .006), np.minimum(col(c) * .6 + .45, 1), z=.032, ink=0, sh=0)
    pat = ["LLBBLP", "PLLLPL", "BBLPLL", "LPLLBB", "LLPBBL", "PBBLLL", "LLLPLP", "BBPLBB", "LPLLLL"]
    for j in range(9):
        i = 0
        while i < 6:
            k = pat[j][i]; x0, y0 = i * s, j * s; ci = (i * 5 + j * 3 + i * j) % 8; c = C[ci]
            if k == 'B': brick(x0, y0, 2, c); i += 2; continue
            a = g.uniform(-.018, .018); cx, cy = x0 + s / 2, y0 + s / 2; A.lay(box(x0 + .006, y0 + .006, x0 + s - .006, y0 + s - .006, .028, a), f=wood('#ecc88f', g.random() < .5, g.uniform(-.05, .05)), z=.014, bev=.016, ink=.005, inkc='#3a2114', r=.6, z0=.0)
            if k == 'L':
                A.lay(box(x0 + .034, y0 + .034, x0 + s - .034, y0 + s - .034, .022, a), c, z=.019, bev=.006, ink=.0035, inkc='#3a2114', sh=.25, r=.45); A.lay(box(x0 + .056, y0 + .056, x0 + s - .056, y0 + s - .056, .014, a), f=wood('#f6dcae', 0, .03), z=.012, bev=.004, ink=.003, inkc='#3a2114', sh=0, r=.65, z0=.017)
                A.lay(text(T[used % len(T)], cx, cy, .165, a), c, z=.022, bev=.008, ink=.0035, inkc='#3a2114', sh=.3, r=.4, z0=.016); used += 1
            else:
                q = (i + j * 2) % 6; A.lay(disc(cx, cy, .122), c, z=.019, bev=.006, ink=.0035, sh=.25, r=.45); w = '#fff6e2'
                if q == 0: A.lay(star(cx, cy, .095, .045), '#ffd94a', z=.026, bev=.014, ink=.004)
                elif q == 1: A.lay(heart(cx, cy, .062), w, z=.026, bev=.014, ink=.004)
                elif q == 2:                                                              # a rocket
                    A.lay(poly((cx - .055, cy - .055), (cx - .02, cy - .01), (cx - .02, cy - .05)), '#f04a4a', z=.024, ink=.0035); A.lay(poly((cx + .055, cy - .055), (cx + .02, cy - .01), (cx + .02, cy - .05)), '#f04a4a', z=.024, ink=.0035); A.lay([smooth([(cx - .024, cy - .045), (cx - .033, cy + .01), (cx, cy + .09), (cx + .033, cy + .01), (cx + .024, cy - .045)])], w, z=.028, bev=.02, ink=.004); A.lay(disc(cx, cy + .018, .014), '#6cc6f0', z=.03, ink=.0035); A.lay(poly((cx - .018, cy - .05), (cx, cy - .095), (cx + .018, cy - .05)), '#ffb12e', z=.024, ink=.003)
                elif q == 3:                                                              # a cat
                    A.lay(disc(cx, cy - .008, .070, .062) + poly((cx - .066, cy + .01), (cx - .058, cy + .085), (cx - .01, cy + .045)) + poly((cx + .066, cy + .01), (cx + .058, cy + .085), (cx + .01, cy + .045)), '#2a2430', z=.026, bev=.016, ink=0)
                    for e in (-1, 1): A.lay(disc(cx + e * .027, cy + .004, .014, .020), w, z=.028, ink=0, sh=0); A.lay(disc(cx + e * .025, cy + .001, .006, .012), '#1c1220', z=.028, ink=0, sh=0); [A.lay(line([(cx + e * .03, cy - .027 + b * .3), (cx + e * .085, cy - .027 + b)], .003, 0), w, z=.028, ink=0, sh=0) for b in (.012, -.012)]
                    A.lay(disc(cx, cy - .022, .008, .006), '#ff8fb0', z=.029, ink=0, sh=0)
                elif q == 4: [A.lay(disc(cx, cy, r), c2, z=.022 + n * .002, bev=.006, ink=.003) for n, (r, c2) in enumerate(((.095, w), (.066, c), (.036, '#ffd94a')))]
                else:                                                                     # a duck
                    A.lay([smooth([(cx - .075, cy + .015), (cx - .055, cy - .045), (cx + .02, cy - .055), (cx + .062, cy - .02), (cx + .048, cy + .015), (cx, cy + .005), (cx - .04, cy + .002), (cx - .075, cy + .015)])] + disc(cx + .030, cy + .040, .035), '#ffd94a', z=.027, bev=.02, ink=.004); A.lay(poly((cx + .060, cy + .050), (cx + .096, cy + .036), (cx + .060, cy + .026)), '#ef7f2d', z=.028, ink=.003); A.lay(disc(cx + .038, cy + .050, .0065), '#1c1220', z=.029, ink=0, sh=0)
            if g.random() < .30: e = g.choice([-1, 1]); q = np.array([cx + e * .150, cy + g.uniform(-.1, .1)]); A.lay(line([q, q + (g.uniform(-.01, .01), .035)], .006, 0), '#a5763f', z=.012, ink=0, sh=.1)
            i += 1
    return A


@wl('wcomi')
def _():
    A = Art('#fbf3df', .8, 4); g = A.R; X, Y = A.X, A.Y; A.tint(.95 + .07 * noise(30, 30, 1)); INK = '#17131c'
    def dots(c0, c1, step=.030, a=.5, r=lambda x, y: .4): 
        def f(d, x, y): u = (x * np.cos(a) - y * np.sin(a)) / step; v = (x * np.sin(a) + y * np.cos(a)) / step; q = np.hypot(u - np.round(u), v - np.round(v)); return mix(col(c0), col(c1), st(.06, -.06, q - r(x, y)))
        return f
    clipd = []
    def panel(P, f):                                                                      # its frame stands out, what's in it lies deeper
        A.lay(poly(*P), INK, z=.016, bev=.004, ink=0, sh=.30, r=.55); c = np.mean(P, 0); P = np.array(P); d = P - c; Q = c + d * (1 - .016 / np.abs(d)); A.lay(poly(*Q), z=.004, bev=.002, ink=0, sh=0, f=f, z0=.004); clipd.append(Q); return Q
    def inn(S_, Q):                                                                       # cut to the panel
        x0, y0 = Q.min(0); x1, y1 = Q.max(0); return [np.stack([np.clip(p[:, 0], x0, x1), np.clip(p[:, 1], y0, y1)], 1) for p in S_]
    # 1: lift-off
    Q = panel([(.03, 2.03), (.98, 2.03), (.98, 2.95), (.03, 2.95)], dots('#2b63c9', '#1d3f94', .030, .5, lambda x, y: np.clip((y - 2.0) * .75, 0, .72)))
    for x, y, r in ((.16, 2.82, .022), (.30, 2.58, .015), (.80, 2.84, .018), (.90, 2.60, .024), (.12, 2.42, .014), (.70, 2.66, .012)): A.lay(star(x, y, r, r * .3, 4), '#fff6d0', z=.008, ink=0, sh=0)
    for a, b, c in ((.27, .36, '#ffe14d'), (.36, .27, '#ff8a2b'), (.45, .19, '#f2392f')): pass
    A.lay(inn([smooth([(.36, 2.40), (.30, 2.24), (.20, 2.16), (.12, 2.02), (.88, 2.02), (.80, 2.16), (.70, 2.24), (.64, 2.40)])], Q), '#ff8a2b', z=.010, ink=.006); A.lay(inn([smooth([(.41, 2.40), (.37, 2.22), (.32, 2.02), (.68, 2.02), (.63, 2.22), (.59, 2.40)])], Q), '#ffe14d', z=.012, ink=.004)
    for x, y, r in ((.10, 2.09, .09), (.24, 2.07, .075), (.76, 2.07, .08), (.92, 2.10, .085), (.36, 2.06, .05), (.63, 2.05, .05)): A.lay(inn(disc(x, y, r), Q), '#ffffff', z=.016, bev=.03, ink=.006)
    for e in (-1, 1): A.lay([smooth([(.5 + e * .09, 2.62), (.5 + e * .21, 2.48), (.5 + e * .20, 2.33), (.5 + e * .08, 2.42)])], '#e4333a', z=.016, bev=.015, ink=.007)
    A.lay([smooth([(.41, 2.38), (.375, 2.55), (.41, 2.74), (.50, 2.90), (.59, 2.74), (.625, 2.55), (.59, 2.38)])], '#fff7e6', z=.026, bev=.05, ink=.008); A.lay([smooth([(.428, 2.765), (.46, 2.84), (.50, 2.90), (.54, 2.84), (.572, 2.765), (.50, 2.75), (.428, 2.765)])], '#e4333a', z=.028, bev=.03, ink=.006); A.lay(disc(.5, 2.62, .060), '#e4333a', z=.032, bev=.01, ink=.006); A.lay(disc(.5, 2.62, .040), '#8fdcf7', z=.030, ink=.005); A.lay(line([(.478, 2.628), (.492, 2.645)], .009, 0), '#ffffff', z=.031, ink=0, sh=0); A.lay(box(.40, 2.36, .60, 2.42, .015), INK, z=.028, bev=.01, ink=0)
    # 2: ZOOM
    Q = panel([(1.02, 2.03), (1.97, 2.03), (1.97, 2.95), (1.02, 2.95)], lambda d, x, y: mix(col('#ffd23c'), col('#ff9a2a'), (np.sin(np.arctan2(y - 2.42, x - 1.48) * 22) > .1).astype(f32)))
    A.lay(star(1.495, 2.49, .43, .29, 13, .3), '#e4333a', z=.018, bev=.012, ink=.008); A.lay(star(1.495, 2.49, .365, .255, 13, .3), '#ffffff', z=.026, bev=.012, ink=.006); A.lay(text('ZOOM!', 1.515, 2.475, .185, .20), INK, z=.030, bev=.006, ink=0, sh=0); A.lay(text('ZOOM!', 1.495, 2.495, .185, .20), '#ffe14d', z=.042, bev=.010, ink=.007, sh=.4)
    # 3: far out, the whole width
    Q = panel([(.03, 1.08), (1.97, 1.08), (1.97, 1.98), (.03, 1.98)], dots('#5a2f8f', '#33175c', .034, .35, lambda x, y: np.clip(.62 - (y - 1.1) * .45, 0, .8)))
    for k in range(34): x, y = g.uniform(.08, 1.92), g.uniform(1.14, 1.93); A.lay(disc(x, y, g.uniform(.004, .010)), '#fff6d0', z=.007, bev=.004, ink=0, sh=0)
    x, y = .56, 1.42; A.lay(disc(x, y, .26), z=.022, bev=.10, ink=.008, f=lambda d, X, Y: mix(col('#58b84a'), col('#2f7d3a'), st(.03, .10, (X - x) * .7 - (Y - y) * .6) * ((np.hypot((X * 33.) % 1 - .5, (Y * 33.) % 1 - .5) < .36).astype(f32))))
    for a, b, r in ((-.08, .07, .07), (.10, -.07, .055), (-.10, -.12, .04)): A.lay(blob(x + a, y + b, r, g, .3), '#79cdf0', z=.021, bev=.02, ink=.0045, sh=0)
    A.lay(box(x - .055, y + .24, x + .055, y + .325, .004), '#fff1d6', z=.024, ink=.0055); A.lay(poly((x - .078, y + .32), (x, y + .395), (x + .078, y + .32)), '#e4333a', z=.026, ink=.0055); A.lay(box(x - .015, y + .24, x + .018, y + .29), '#7a4a25', z=.026, ink=.004); A.lay(box(x + .16, y + .175, x + .176, y + .27), '#7a4a25', z=.022, ink=.004); A.lay(disc(x + .168, y + .29, .042), '#58b84a', z=.026, bev=.02, ink=.005)
    A.lay([smooth([(1.02, 1.30), (1.20, 1.205), (1.55, 1.20), (1.72, 1.27), (1.55, 1.32), (1.20, 1.345), (1.02, 1.30)])], '#8f7bd0', z=.013, ink=.006); A.lay(disc(1.37, 1.30, .135), '#ff9d5c', z=.024, bev=.06, ink=.007); A.lay(line([(1.255, 1.33), (1.37, 1.355), (1.49, 1.33)], .018), '#ffc48a', z=.024, ink=0, sh=0); A.lay([smooth([(1.02, 1.30), (1.10, 1.245), (1.37, 1.222), (1.62, 1.238), (1.72, 1.27), (1.60, 1.262), (1.37, 1.250), (1.12, 1.272), (1.02, 1.30)])], '#c9baf5', z=.030, ink=.005)
    A.lay(poly((.92, 1.60), (.80, 1.50), (1.02, 1.64)), '#ffffff', z=.030, ink=.007); A.lay(disc(1.31, 1.735, .43, .155), '#ffffff', z=.032, bev=.02, ink=.007); A.lay(poly((.925, 1.625), (.86, 1.55), (1.02, 1.655)), '#ffffff', z=.0325, ink=0, sh=0); A.lay(text('ARE WE THERE', 1.31, 1.785, .072), INK, z=.034, bev=.002, ink=0, sh=0); A.lay(text('YET?', 1.31, 1.690, .072), INK, z=.034, bev=.002, ink=0, sh=0)
    # 4: the look
    Q = panel([(.03, .06), (1.12, .06), (.92, 1.03), (.03, 1.03)], dots('#f7a8b8', '#ee6f8d', .032, .8, lambda x, y: np.clip((.9 - y) * .55, 0, .7)))
    for q in (0, 1):
        ex = .32 + q * .30; A.lay(disc(ex, .60, .125, .205), '#ffffff', z=.028, bev=.05, ink=.010); A.lay(disc(ex + .03, .55, .070, .125), INK, z=.032, bev=.02, ink=0, sh=0); A.lay(poly((ex + .03, .565), (ex + .125, .70), (ex + .135, .60)), '#ffffff', z=.032, ink=0, sh=0); A.lay(line([(ex - .12, .845 + q * .03), (ex, .90), (ex + .11, .865 - q * .02)], .034, 8, .018), INK, z=.030, ink=0)
    A.lay(line([(.20, .25), (.34, .19), (.50, .185), (.66, .22), (.74, .30)], .026), INK, z=.026, ink=0); A.lay([smooth([(.845, .80), (.80, .70), (.845, .655), (.885, .70), (.845, .80)])], '#8fdcf7', z=.030, bev=.03, ink=.006)
    # 5: splat
    Q = panel([(1.17, .06), (1.97, .06), (1.97, 1.03), (.97, 1.03)], lambda d, x, y: mix(col('#bfeadf'), col('#7fd3c2'), (np.abs(((x + y) / .09) % 1 - .5) < .18).astype(f32)))
    S_ = star(1.52, .56, .30, .15, 11, .2) + [p for t in np.arange(11) / 11 * 2 * PI + .2 for p in disc(1.52 + np.cos(t) * .285, .56 + np.sin(t) * .285, .038)]; A.lay(S_, '#7a3fb8', z=.030, bev=.035, ink=.008, r=.25); [A.lay(disc(x, y, r), '#7a3fb8', z=.022, bev=.02, ink=.006, r=.25) for x, y, r in ((1.28, .18, .035), (1.84, .22, .028), (1.86, .88, .036), (1.22, .92, .026), (1.62, .13, .020))]; A.lay(line([(1.36, .70), (1.42, .755)], .022, 0), '#c79bf0', z=.031, ink=0, sh=0); A.lay(text('SPLAT', 1.52, .56, .135, -.12), '#ffe14d', z=.044, bev=.010, ink=.007)
    A.lay(box(1.60, .075, 1.955, .145, .006), '#fff3b8', z=.024, bev=.004, ink=.005); A.lay(text('TO BE CONTINUED', 1.778, .110, .027), INK, z=.025, bev=.001, ink=0, sh=0); A.lay(box(.045, 1.905, .40, 1.965, .006), '#fff3b8', z=.024, bev=.004, ink=.005); A.lay(text('MEANWHILE...', .222, 1.934, .036), INK, z=.025, bev=.001, ink=0, sh=0); return A


@wl('wbook')
def _():
    A = Art('#2a1710', .7, 21); g = A.R; X, Y = A.X, A.Y; A.tint(.7 + .5 * noise(30, 2, 1)); A.h -= .03
    def wood(c, v=0):
        q0 = noise(50, 2, 3, 3) if v else noise(2, 50, 4, 3)
        def f(d, x, y): i = np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX); return col(c) * (.74 + .5 * q0[i])[..., None]
        return f
    C = ['#8e2430', '#1f4e79', '#2f6b3c', '#6a3a86', '#b5622a', '#23636b', '#a88a2e', '#40304f', '#c24b4b', '#355a8f', '#7c8f3a', '#5b2a1c', '#d8c79a', '#2c2c38']; gold = '#e9bf55'
    def book(x, y, w, h, c, a=0, k=None):
        k = g.integers(7) if k is None else k; px, py = x + w / 2, y + h / 2; T = lambda S_: turn(S_, px, y, a) if a else S_; c2 = col(c)
        A.lay(T(box(x + .0015, y, x + w - .0015, y + h, .008)), z=.012, bev=w * .45, ink=.0035, inkc='#140a08', sh=.4, shw=.012, r=.55, z0=-.012, f=lambda d, X, Y: c2 * (.78 + .34 * st(0, w * .5, d) + .05 * np.sin(Y * 260))[..., None])
        def band(t, hh=.006, cc=gold, z=.0145): A.lay(T(box(x + .003, y + h * t - hh / 2, x + w - .003, y + h * t + hh / 2)), cc, z=z, bev=.003, ink=0, sh=.15, r=.3)
        if k in (0, 1, 4): [band(t) for t in (.10, .16, .84, .90)]
        if k == 0: A.lay(T(box(x + .005, y + h * .58, x + w - .005, y + h * .74, .003)), '#1c1016', z=.0135, ink=0, sh=0); [band(t, .004) for t in (.62, .66, .70)]
        if k == 1 and w > .045: A.lay(T(star(px, y + h * .66, w * .30, w * .13)), gold, z=.015, bev=.004, ink=0, r=.3); A.lay(T(disc(px, y + h * .34, w * .18)), gold, z=.015, bev=.004, ink=0, r=.3)
        if k == 2: [band(t, .013, np.minimum(c2 * .8, 1), .017) for t in (.14, .32, .50, .68, .86)]
        if k == 3: A.lay(T(box(x + .004, y + h * .30, x + w - .004, y + h * .78, .004)), '#efe2bd', z=.0135, bev=.002, ink=.002, sh=.1); [A.lay(T(line([(px, y + h * t), (px, y + h * t + h * .05)], .005, 0)), '#3a2418', z=.0137, ink=0, sh=0) for t in (.38, .47, .56, .65)]; band(.12); band(.90)
        if k == 4 and w > .05: A.lay(T([np.concatenate([disc(px, y + h * .5, w * .32)[0]])]), gold, z=.0145, bev=.003, ink=0); A.lay(T(disc(px + w * .10, y + h * .5, w * .27)), c, z=.014, ink=0, sh=0)
        if k == 5: [band(t, .004) for t in np.linspace(.2, .8, 9)]
        if k == 6: A.lay(T(disc(px, y + h * .72, w * .28, w * .40)), gold, z=.015, bev=.004, ink=.002, r=.3); A.lay(T(disc(px, y + h * .72, w * .14, w * .22)), '#7fe0ff', z=.017, bev=.006, ink=0, r=.1, glow=.45); band(.12); band(.18); band(.92)
    SH = [.14, .70, 1.27, 1.83, 2.37, 2.90]
    obj = {(0, 1.38): 'globe', (1, .30): 'skull', (1, 1.45): 'stack', (2, .98): 'candle', (3, .36): 'potion', (3, 1.52): 'ball', (4, 1.05): 'scrolls', (4, .1): 'stack'}
    W_ = {'globe': .30, 'skull': .23, 'stack': .31, 'candle': .15, 'potion': .27, 'ball': .25, 'scrolls': .27}
    for r in range(5):
        y0, y1 = SH[r] + .022, SH[r + 1] - .022; o = sorted((x, n) for (q, x), n in obj.items() if q == r); x = 0.
        while x < 1.995:
            nx = o[0] if o else (2., None)
            if x >= nx[0] - .034:
                if not o: break
                n = o.pop(0)[1]; w = W_[n]; cx = x + w / 2; y = y0
                if n == 'globe':
                    A.lay(box(cx - .07, y, cx + .07, y + .022, .01), '#8a5a2b', z=.02, r=.4); A.lay(box(cx - .012, y + .02, cx + .012, y + .07), gold, z=.018, r=.3); A.lay(line([(cx + np.cos(t) * .135, y + .195 + np.sin(t) * .135) for t in np.linspace(-2.1, 1.1, 16)], .015), gold, z=.02, bev=.007, r=.3); A.lay(disc(cx, y + .195, .115), '#3f8fc4', z=.05, bev=.08, ink=.005, r=.3)
                    for a, b, q in ((-.04, .03, .045), (.05, -.03, .038), (.03, .065, .022), (-.05, -.055, .022)): A.lay(blob(cx + a, y + .195 + b, q, g, .3), '#7fb35a', z=.05, bev=.012, ink=.002, sh=.1)
                elif n == 'skull':
                    A.lay(box(cx - .05, y, cx + .05, y + .075, .018), '#efe4c8', z=.03, bev=.03, ink=.005); A.lay(disc(cx, y + .125, .092, .080), '#f4ead0', z=.045, bev=.06, ink=.005); [A.lay(disc(cx + e * .036, y + .115, .022, .027), '#1c1220', z=.03, bev=.01, ink=0) for e in (-1, 1)]; A.lay(poly((cx - .011, y + .07), (cx, y + .092), (cx + .011, y + .07)), '#1c1220', z=.03, ink=0); [A.lay(line([(cx + q, y + .010), (cx + q, y + .045)], .004, 0), '#4a3a2c', z=.03, ink=0, sh=0) for q in (-.024, -.008, .008, .024)]
                elif n == 'stack':
                    yy = y
                    for k in range(4): h = g.uniform(.050, .072); L = w - g.uniform(.03, .08); q = cx - L / 2 + g.uniform(-.015, .015); c = col(C[g.integers(len(C) - 1)]); A.lay(box(q, yy, q + L, yy + h, .010), c, z=.02, bev=.02, ink=.004, z0=-.01, f=lambda d, X, Y, c=c: c * (.8 + .3 * st(0, .02, d))[..., None]); A.lay(box(q + L - .055, yy + .009, q + L - .002, yy + h - .009, .002), '#f3e6c4', z=.012, bev=.002, ink=.002, sh=0); [A.lay(box(q + L * t, yy + .004, q + L * t + .008, yy + h - .004), gold, z=.022, ink=0, sh=0, r=.3) for t in (.14, .60)]; yy += h
                elif n == 'candle':
                    A.lay(disc(cx, y + .016, .056, .016), gold, z=.03, bev=.012, r=.3); A.lay(box(cx - .024, y + .02, cx + .024, y + .165, .010), '#fbeecb', z=.035, bev=.022, r=.4); A.lay(box(cx - .024, y + .115, cx - .010, y + .168, .007) + box(cx + .006, y + .085, cx + .020, y + .168, .007), '#fff8e2', z=.040, bev=.008, ink=.002, sh=.2)
                    A.lay([smooth([(cx, y + .172), (cx - .021, y + .200), (cx - .010, y + .232), (cx + .003, y + .275), (cx + .013, y + .230), (cx + .020, y + .198), (cx, y + .172)])], '#ffb02e', z=.03, bev=.02, ink=0, sh=0, glow=1, halo=.085); A.lay(disc(cx, y + .200, .010, .018), '#fff3b0', z=.031, ink=0, sh=0, glow=1)
                elif n == 'potion':
                    for q, c, s_ in ((-.066, '#49d17a', 1.), (.066, '#c45cf0', .82)):
                        a = cx + q; A.lay(box(a - .015, y + .10 * s_, a + .015, y + .195 * s_, .004), '#d9eef0', z=.02, bev=.012, ink=.004, r=.1); A.lay(disc(a, y + .060 * s_, .058 * s_), c, z=.04, bev=.05, ink=.0045, r=.08, glow=.55, halo=.03); A.lay(line([(a - .034 * s_, y + .062 * s_), (a - .020 * s_, y + .092 * s_)], .010, 0), '#ffffff', z=.041, ink=0, sh=0); A.lay(box(a - .013, y + .18 * s_, a + .013, y + .222 * s_, .004), '#a5703c', z=.024, ink=.003); [A.lay(disc(a + g.uniform(-.03, .03), y + g.uniform(.03, .08) * s_, .0055), '#eafff0', z=.041, bev=.004, ink=0, sh=0, glow=.5) for _ in range(4)]
                elif n == 'ball':
                    A.lay(poly((cx - .075, y), (cx + .075, y), (cx + .05, y + .055), (cx - .05, y + .055)), gold, z=.025, bev=.01, r=.3); A.lay(disc(cx, y + .150, .105), z=.055, bev=.085, ink=.005, r=.05, glow=.55, halo=.05, f=lambda d, X, Y: mix(col('#3a5fd0'), col('#c9a4ff'), st(.3, .75, .5 + .5 * np.sin((X - cx) * 34 + 5 * np.sin((Y - y) * 22))))); A.lay(line([(cx + np.cos(t) * .074, y + .150 + np.sin(t) * .074) for t in np.linspace(1.9, 2.9, 8)], .012), '#ffffff', z=.056, ink=0, sh=0, glow=.5)
                else:
                    for q, b in ((-.085, 0), (0, 0), (.085, 0), (-.042, .070), (.042, .070), (0, .140)): A.lay(disc(cx + q, y + .040 + b, .0405), '#f0dfb2', z=.03, bev=.01, ink=.004); A.lay(line([(cx + q + np.cos(t) * t * .0032, y + .040 + b + np.sin(t) * t * .0032) for t in np.linspace(0, 10.5, 40)], .0035, 0), '#8f6a3a', z=.03, ink=0, sh=0); 
                    A.lay(line([(cx, y + .18), (cx - .03, y + .155)], .009, 0), '#c23a3a', z=.034, ink=.002)
                x += w; continue
            w = g.choice([.036, .044, .052, .060, .072]); room = nx[0] - x
            if room < .06: w = max(room, .03)
            H = (y1 - y0) * g.uniform(.72, .97); a = 0.
            if g.random() < .10 and room > .16 and x > .05: a = .16; x += H * .16; H *= .95
            book(x, y0, w, H, C[g.integers(len(C))], a); x += w + (.004 if a else 0)
    # shelves and the uprights
    for y in SH: A.lay(box(-.02, y - .024, 2.02, y + .024, .004), f=wood('#8a5227'), z=.040, bev=.010, ink=.004, inkc='#22100a', sh=.65, shw=.03, z0=.022, r=.5); A.lay(box(-.02, y - .006, 2.02, y + .001), '#5c3216', z=.036, ink=0, sh=0)
    for y in SH[1:5]: [A.lay(box(x - .008, y - .034, x + .008, y - .016, .003), gold, z=.044, bev=.004, ink=.0025, r=.3) for x in np.arange(.125, 2, .25)]
    A.lay(box(-.02, -.02, 2.02, .118, 0), f=wood('#6f3f1d'), z=.034, bev=.01, ink=.004, r=.5); [A.lay(box(x + .02, .024, x + .48, .098, .012), f=wood('#80491f'), z=.044, bev=.012, ink=.003, sh=.3, r=.45) for x in (0, .5, 1, 1.5)]; A.lay(box(-.02, 2.922, 2.02, 3.02, 0), f=wood('#7a4620'), z=.05, bev=.01, ink=.004, r=.5); return A


def cells(A, n, m, jit=.8, sx=1., s=0):
    """stones round scattered points, n to a row: -> which, distance to the nearest joint (m), place from its middle"""
    g = np.random.default_rng(300 + s); w, h = 2 / n, 3 / m; P = np.array([((i + .5 * (j % 2) + .5 + g.uniform(-.5, .5) * jit) * w % 2, (j + .5 + g.uniform(-.5, .5) * jit) * h) for j in range(-1, m + 1) for i in range(n)]); L = len(P); Q = np.concatenate([P + (k, 0) for k in (-2, 0, 2)]); from scipy.spatial import cKDTree
    D, I = cKDTree(Q * (sx, 1)).query(np.stack([A.X * sx, A.Y], -1).reshape(-1, 2), k=3); I = I.reshape(NY, NX, 3); a, b, c = [Q[I[..., q]] for q in range(3)]; p = np.stack([A.X, A.Y], -1)
    def bis(u, v): d = (v - u) * (sx, 1); l = np.hypot(d[..., 0], d[..., 1]) + 1e-9; return ((((u + v) / 2 - p) * (sx, 1)) * d).sum(-1) / l
    return I[..., 0] % L, np.minimum(bis(a, b), bis(a, c)).astype(f32), (p - a).astype(f32), g.random((L, 6)).astype(f32)


@wl('wcrys')
def _():
    A = Art('#2b1b4a', .6, 31); g = A.R; X, Y = A.X, A.Y; n, d, uv, R = cells(A, 7, 10, .95, 1, 1); r = R[n]
    # facets: every stone falls away in its own few flat planes
    h = .5 + 0 * X
    for k in range(4): t = k / 4 * 2 * PI + r[..., 0] * 6.3; h = np.minimum(h, (.05 + .10 * r[..., k + 1] - (uv[..., 0] * np.cos(t) + uv[..., 1] * np.sin(t)) * (.35 + .5 * r[..., 5 - k % 3])))
    h = np.minimum(h, .034 + .03 * r[..., 4]); e = st(0, .02, d); A.h = (np.clip(h, -.02, .07) * e - .02 * (1 - e)).astype(f32) + .004 * noise(14, 14, 2)
    gx = np.gradient(gauss(A.h, 2, mode=('nearest', 'wrap')), 1 / K, axis=1); gy = -np.gradient(gauss(A.h, 2, mode=('nearest', 'wrap')), 1 / K, axis=0); li = np.clip(.5 - gy * .8 + gx * .35, 0, 1)
    A.c = mix(mix(col('#1e1238'), col('#4a2f7d'), li), col('#8b63c9'), st(.62, 1., li) * .8) * (.82 + .3 * noise(8, 8, 3))[..., None]; A.c = mix(A.c, col('#2d5a86'), st(.62, .9, r[..., 3]) * .45); A.c = mix(A.c, col('#120a24'), st(.012, .002, d)); A.r = .62 - .2 * r[..., 2]
    # light seeping through some of the joints
    v = st(.50, .68, noise(1.6, 1.6, 9, 3)); q = v * st(.010, .001, d); A.g = np.maximum(A.g, col('#58f0ff') * q[..., None]); hl = v * np.exp(-np.maximum(d, 0) / .035) * .42; A.g = np.maximum(A.g, col('#3aa8ff') * hl[..., None]); A.c = mix(A.c, col('#b9fbff'), q); A.any = True
    def crystal(x, y, L, w, a, c, z=.05):
        e = np.array([np.cos(a), np.sin(a)]); m = np.array([-e[1], e[0]]); o = np.array([x, y]); P = lambda u, v: tuple(o + e * u * L + m * v * w); c = col(c); hi, lo = np.minimum(c * .55 + .45, 1), c * .55; t = .80
        A.lay(poly(P(0, -.42), P(0, .42), P(t, .5), P(1, .06), P(1, -.06), P(t, -.5)), c, z=z, bev=.02, ink=.0055, inkc='#140a28', sh=.5, r=.08, glow=.30, halo=.05)
        for q, cc, gl in (((-.42, -.16, -.5, -.18, -.06, -.02), lo, .18), ((-.16, .17, -.18, .20, -.02, .03), c, .5), ((.17, .42, .20, .5, .03, .06), hi, .72)): A.lay(poly(P(.0, q[0]), P(.0, q[1]), P(t, q[3]), P(t, q[2])), cc, z=z, bev=.0, ink=0, sh=0, r=.08, glow=gl, z0=z); A.lay(poly(P(t, q[2]), P(t, q[3]), P(1, q[5]), P(1, q[4])), np.minimum(cc * 1.15 + .12, 1), z=z, ink=0, sh=0, r=.08, glow=gl * .9, z0=z)
        A.lay(line([P(t, -.18), P(t, .20)], .003, 0), '#ffffff', z=z, ink=0, sh=0, glow=.5); A.lay(line([P(.18, .28), P(.55, .31)], .006, 0), '#ffffff', z=z, ink=0, sh=0, glow=.6)
    for x, y, k, c, m in ((.34, .62, 1.0, '#46d8f2', 6), (1.40, .30, .8, '#ff6fc4', 5), (1.05, 1.36, .85, '#a56bff', 6), (1.76, 1.72, .95, '#46d8f2', 6), (.30, 2.10, .8, '#ff6fc4', 5), (.98, 2.52, .75, '#58e6b0', 5), (1.62, 2.62, .5, '#a56bff', 4), (.78, .22, .5, '#58e6b0', 4)):
        A.lay(blob(x, y, .075 * k, g, .3), '#1a1030', z=.02, bev=.03, ink=.004, sh=.4); T = [(PI / 2 + (i - (m - 1) / 2) * 2.5 / m + g.uniform(-.12, .12)) for i in range(m)]; T.sort(key=lambda t: -abs(t - PI / 2)); [crystal(x + np.cos(t) * .02, y + np.sin(t) * .01, k * g.uniform(.17, .22) * (1.75 - .55 * abs(t - PI / 2)), k * g.uniform(.062, .088), t, c, .05 + i * .008) for i, t in enumerate(T)]
        for _ in range(4): A.lay(poly(*[(a, b) for a, b in star(x + g.uniform(-.22, .22) * k, y + g.uniform(-.13, .02) * k, .016, .011, 3, g.uniform(0, 6))[0]]), c, z=.022, bev=.008, ink=.002, glow=.4)
    for _ in range(60): A.lay(star(g.uniform(0, 2), g.uniform(.05, 2.95), g.uniform(.006, .013), .002, 4), '#e8f6ff', z=.02, ink=0, sh=0, glow=.8)
    return A


@wl('wrune')
def _():
    A = Art('#1d2a30', .9, 41); g = A.R; X, Y = A.X, A.Y; A.h -= .02; n1, n2, n3 = noise(6, 6, 1), noise(30, 30, 2), noise(110, 110, 3, 2); pits = st(.66, .74, noise(26, 26, 4, 2)); glyph = []
    ys = [0, .44, .80, 1.24, 1.62, 2.04, 2.42, 2.74, 3.0]
    def rock(k):
        def f(d, x, y):
            i = np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX); c = mix(col('#53676d'), col('#7f9391'), np.clip(n1[i] * 1.5 - .3 + k, 0, 1)); c = c * (.84 + .22 * n2[i] + .16 * (n3[i] - .5))[..., None]; c = mix(c, col('#2c3a40'), pits[i] * .5); return mix(c, col('#9fb2a8'), .45 * st(.028, .006, d) * st(.006, .012, d))
        return f
    for j in range(8):
        W_ = {0: [.62, .78, .60], 1: [.42, .55, .48, .55], 2: [.70, .60, .70], 3: [.52, .40, .60, .48], 4: [.66, .74, .60], 5: [.46, .56, .40, .58], 6: [.64, .72, .64], 7: [.5, .5, .5, .5]}[j]; x = [.1, .32, .0, .4, .18, .05, .36, .12][j]
        for w in W_:
            x0, x1, y0, y1 = x + .012, x + w - .012, ys[j] + .012, ys[j + 1] - .012; A.lay(box(x0, y0, x1, y1, .05, g.uniform(-.008, .008), .0045, g), f=rock(g.uniform(-.3, .3)), z=.035 + g.uniform(-.006, .010), bev=.045, ink=.0055, inkc='#10181c', sh=.55, r=.88, z0=-.004)
            if j in (0, 2, 4, 6): glyph.append(((x0 + x1) / 2, (y0 + y1) / 2, y1 - y0))
            if g.random() < .45: px, py = g.uniform(x0 + .08, x1 - .08), y1 - .02; P = [(px, py)]; [P.append((P[-1][0] + g.uniform(-.04, .04), P[-1][1] - g.uniform(.02, .05))) for _ in range(4)]; A.lay(line(P, .009, 0, .002), '#18232a', z=.022, bev=.004, ink=0, sh=.2)
            x += w
    G = ['#3dffe0', '#7ad8ff']
    def cut(P, w=.017, sm=0, c=G[0]): A.lay(line(P, w * 2.0, sm), '#22363b', z=.026, bev=.006, ink=0, sh=0, r=.8); A.lay(line(P, w, sm), c, z=.016, bev=.004, ink=0, sh=0, glow=1., halo=.030, r=.4)
    Z = [[[(-.5, -1), (-.5, 1), (.45, .45), (-.5, .05)], [(.0, .28), (.5, -1)]], [[(0, -1), (0, 1)], [(-.55, .45), (0, 1), (.55, .45)], [(-.4, -.35), (.4, .05)]], [[(-.5, -1), (-.5, 1)], [(.5, -1), (.5, 1)], [(-.5, .35), (.5, -.35)]], [[(-.55, 0), (0, .9), (.55, 0), (0, -.9), (-.55, 0)], [(0, -.3), (0, .3)]], [[(-.5, 1), (0, .3), (.5, 1)], [(0, .3), (0, -1)], [(-.35, -.45), (.35, -.45)]], [[(-.45, -1), (-.45, 1), (.45, 0), (-.45, -.25)]], [[(-.5, .9), (.5, .35), (-.5, -.2), (.5, -.9)]], [[(-.6, -.8), (0, .9), (.6, -.8)], [(-.32, -.1), (.32, -.1)]]]
    for q, (x, y, h) in enumerate(glyph):
        if q in (4, 10):                                                                  # a round seal of signs
            k = .148; cut([(x + np.cos(t) * k, y + np.sin(t) * k) for t in np.linspace(0, 2 * PI, 40)], .012, c=G[1]); cut([(x + np.cos(t) * k * .62, y + np.sin(t) * k * .62) for t in np.linspace(0, 2 * PI, 30)], .009, c=G[1]); [cut([(x + np.cos(t) * k * .70, y + np.sin(t) * k * .70), (x + np.cos(t + .12) * k * .92, y + np.sin(t + .12) * k * .92)], .008, c=G[1]) for t in np.arange(12) / 12 * 2 * PI]; cut([(x + a, y + b) for a, b in star(0, 0, k * .50, k * .20, 4)[0]] + [(x, y + k * .5)], .010, c=G[1])
        else:
            for m, o in enumerate((-.13, .06, .22) if q % 3 == 0 else (-.09, .10)): [cut([(x + o + a * .062, y + b * h * .27) for a, b in p]) for p in Z[(q * 3 + m) % 8]]
    # moss on the ledges, thicker low down; ferns and ivy
    m = st(.50, .62, noise(5, 9, 6) * .75 + .34 * np.exp(-Y / .5) + .10 * (noise(50, 50, 7) - .5) + np.clip(np.gradient(gauss(A.h, 3), axis=0) * 9, -.05, .22)); A.c = mix(A.c, mix(col('#33551f'), col('#86a83c'), noise(60, 60, 8, 2)), m * (A.g.max(-1) < .15) * .92); A.h += m * .010 * (.5 + noise(70, 70, 9, 2)); A.r = mix(A.r, .97, m)
    for x, y in ((.06, 2.46), (1.36, 1.66), (.80, .84)):
        P = [(x, y)]; [P.append((P[-1][0] + g.uniform(-.045, .045), P[-1][1] - .065)) for _ in range(7)]; A.lay(line(P, .010, 6, .004), '#4a3a22', z=.05, bev=.004, ink=.002, sh=.3)
        for i, (a, b) in enumerate(smooth(P, 3)[1:]): t = (-.5 if i % 2 else PI + .5) + g.uniform(-.3, .3); c, s_ = np.cos(t), np.sin(t); L = g.uniform(.030, .042); A.lay([smooth([(a, b), (a + c * L * .5 - s_ * L * .42, b + s_ * L * .5 + c * L * .42), (a + c * L * 1.15, b + s_ * L * 1.15), (a + c * L * .5 + s_ * L * .42, b + s_ * L * .5 - c * L * .42), (a, b)], 5)], ['#4f8a34', '#6fa844', '#3f7030'][i % 3], z=.058, bev=.012, ink=.003, sh=.3)
    return A


@wl('wroot')
def _():
    A = Art('#3c2a1e', .92, 51); g = A.R; X, Y = A.X, A.Y; n1, n2, n3 = noise(5, 5, 1), noise(34, 34, 2), noise(120, 120, 3, 2); A.c = mix(col('#2e2018'), col('#5a4028'), n1) * (.75 + .5 * n2)[..., None]; A.h += -.03 + .012 * n1 + .004 * n2
    for _ in range(50): x, y, r = g.uniform(0, 2), g.uniform(0, 3), g.uniform(.015, .045); A.lay(blob(x, y, r, g, .15, ry=r * .8), str(g.choice(['#7d7466', '#8f8371', '#6a6358'])), z=-.004, bev=.03, ink=.004, sh=.4, r=.85, z0=-.03)
    def root(P, w, w1, c='#8a6238', z=.03):
        L = smooth(P, 12); n = len(L); seg = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(L, axis=0).T))]); rnd = g.uniform(0, 99)
        def f(d, x, y):
            i = np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX); q = d / w; s_ = .5 + .5 * np.sin(q * 38 + 4 * n1[i] * 6 + rnd); return mix(col(c) * .62, np.minimum(col(c) * 1.22, 1), st(.0, .42, q)) * (.80 + .20 * s_ + .22 * (n2[i] - .5))[..., None]
        A.lay(line(L, w, 0, w1), z=z, bev=w * .5, ink=.0055, inkc='#1c110a', sh=.6, shw=.03, r=.85, z0=z - w * .42, f=f)
        for q in g.integers(4, n - 4, max(1, n // 22)): A.lay(disc(L[q, 0], L[q, 1], w * .15, w * .11), '#4d331c', z=z - .003, bev=.004, ink=.003, sh=0)
    for x, w, z in ((.10, .10, .02), (.62, .08, .018), (1.22, .11, .02), (1.70, .085, .018)):       # the far ones
        root([(x + g.uniform(-.1, .1), -.1), (x + g.uniform(-.14, .14), .6), (x + g.uniform(-.2, .2), 1.3), (x + g.uniform(-.2, .2), 2.1), (x + g.uniform(-.1, .1), 3.1)], w, w * .8, '#5f4328', z)
    root([(.05, 3.1), (.18, 2.5), (.62, 2.02), (.70, 1.52), (.34, 1.05), (.20, .55), (.36, -.1)], .14, .20, '#96693b', .055); root([(1.10, 3.1), (.98, 2.62), (1.30, 2.18), (1.78, 1.86), (1.86, 1.30), (1.52, .86), (1.50, .4), (1.70, -.1)], .13, .21, '#8a5f36', .055)
    root([(1.86, 3.1), (1.72, 2.60), (1.20, 2.22), (.90, 1.86), (1.12, 1.30), (1.06, .80), (1.16, .35), (1.04, -.1)], .11, .17, '#a87843', .072)
    for P, w in (([(.62, 2.02), (.86, 2.22), (1.00, 2.50), (.86, 2.80)], .055), ([(.34, 1.05), (.05, 1.32), (-.14, 1.72), (-.02, 2.1)], .06), ([(1.86, 1.30), (2.10, 1.05), (2.22, .62)], .06), ([(1.12, 1.30), (1.40, 1.46), (1.46, 1.76)], .045), ([(.20, .55), (-.06, .34), (-.2, .0)], .07), ([(1.06, .8), (.86, .58), (.80, .22), (.66, -.05)], .06)): root(P, w, w * .4, '#a87843', .066)
    # somebody lives here: a round door and two windows, lit
    def win(x, y, r): A.lay(disc(x, y, r * 1.28), '#7a5330', z=.050, bev=.02, ink=.005, sh=.5); A.lay(disc(x, y, r), '#ffc24a', z=.022, bev=.004, ink=.004, sh=0, glow=.95, halo=.07); A.lay(line([(x - r, y), (x + r, y)], .010, 0) + line([(x, y - r), (x, y + r)], .010, 0), '#5a3a1e', z=.04, ink=.002, sh=0)
    x, y = .66, .19; A.lay(box(x - .125, y - .16, x + .125, y + .17, .125), '#8d8371', z=.06, bev=.02, ink=.005); A.lay(box(x - .095, y - .155, x + .095, y + .14, .095), '#2f7d5a', z=.056, bev=.01, ink=.005, r=.5); [A.lay(line([(x + q, y - .15), (x + q, y + .13)], .005, 0), '#1c5a40', z=.052, ink=0, sh=0) for q in (-.045, 0, .045)]; A.lay(disc(x, y + .05, .030), '#ffd36a', z=.058, ink=.004, glow=.9, halo=.05); A.lay(disc(x + .066, y - .02, .011), '#f2c14e', z=.07, bev=.01, ink=.003, r=.2); win(.62, 1.74, .062); win(1.80, 1.56, .055); win(.24, .82, .048)
    # mushrooms that glow, moss, leaves, fireflies
    def shroom(x, y, k, c, s_=1):
        A.lay([smooth([(x - .016 * k, y), (x - .010 * k, y + .05 * k), (x - .014 * k + .01 * s_, y + .095 * k), (x + .014 * k + .01 * s_, y + .095 * k), (x + .012 * k, y + .05 * k), (x + .018 * k, y)])], '#f3e6cf', z=.075, bev=.014, ink=.004, sh=.4, glow=.25); X_ = x + .01 * s_
        A.lay([smooth([(X_ - .066 * k, y + .088 * k), (X_ - .052 * k, y + .135 * k), (X_, y + .168 * k), (X_ + .052 * k, y + .135 * k), (X_ + .066 * k, y + .088 * k), (X_, y + .080 * k), (X_ - .066 * k, y + .088 * k)])], c, z=.095, bev=.03, ink=.0045, sh=.4, glow=.6, halo=.045, r=.3); [A.lay(disc(X_ + a * k, y + b * k, q * k), '#f6fffb', z=.097, bev=.006, ink=0, sh=0, glow=.75) for a, b, q in ((-.028, .115, .009), (.004, .143, .010), (.032, .112, .008))]
    for x, y, k, c in ((.38, .02, 1.25, '#38c9d8'), (.47, .01, .8, '#38c9d8'), (1.30, .01, 1.15, '#c86bf0'), (1.40, .02, .75, '#c86bf0'), (1.86, .02, 1.0, '#38c9d8'), (.94, 1.06, .8, '#7be07a'), (1.02, 1.12, .55, '#7be07a'), (1.56, 2.14, .8, '#c86bf0'), (.24, 2.42, .8, '#38c9d8'), (1.98, .92, .7, '#7be07a')): shroom(x, y, k, c)
    m = st(.55, .68, noise(4, 7, 6) * .8 + .22 * np.exp(-Y / .35) + .20 * np.exp(-(3 - Y) / .25) + .16 * (noise(46, 46, 7) - .5)) * (A.g.max(-1) < .12); A.c = mix(A.c, mix(col('#2f5220'), col('#8fb548'), noise(60, 60, 8, 2)), m * .9); A.h += m * .012 * (.4 + noise(80, 80, 9, 2))
    for _ in range(46):
        x, y = g.uniform(0, 2), g.choice([g.uniform(2.72, 2.98), g.uniform(.3, 2.8)], p=[.6, .4]); t = -PI / 2 + g.uniform(-.9, .9); L = g.uniform(.05, .085); c, s_ = np.cos(t), np.sin(t); A.lay([smooth([(x, y), (x + c * L * .45 - s_ * L * .30, y + s_ * L * .45 + c * L * .30), (x + c * L, y + s_ * L), (x + c * L * .45 + s_ * L * .30, y + s_ * L * .45 - c * L * .30), (x, y)], 6)], str(g.choice(['#4f8a34', '#79b04a', '#a3c45a', '#d99a3a'])), z=.10, bev=.02, ink=.0035, sh=.35); A.lay(line([(x, y), (x + c * L * .85, y + s_ * L * .85)], .003, 0), '#2f5a24', z=.10, ink=0, sh=0)
    for _ in range(22): A.lay(disc(g.uniform(0, 2), g.uniform(.3, 2.8), g.uniform(.004, .007)), '#fff6a0', z=.08, ink=0, sh=0, glow=1, halo=.02)
    return A


@wl('wstgl')
def _():
    A = Art('#8f8a86', .85, 61); g = A.R; X, Y = A.X, A.Y; A.tint(.82 + .22 * noise(8, 8, 1) + .10 * (noise(60, 60, 2, 2) - .5)); lead = '#17151c'; n1 = noise(10, 10, 4); n2 = noise(50, 50, 5, 2)
    st_ = lambda k: (lambda d, x, y: col('#a8a29b') * (k * (.80 + .20 * n1[np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX)] + .16 * n2[np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX)]))[..., None])
    for j, (y0, y1) in enumerate(((0, .22), (.22, .44), (.44, .84), (.84, 1.24), (1.24, 1.64), (1.64, 2.04), (2.04, 2.40), (2.40, 2.72), (2.72, 3.))):
        for i in range(4): x0 = i * .5 + (.25 if j % 2 else 0); A.lay(box(x0 + .004, y0 + .004, x0 + .496, y1 - .004, .012), z=.012, bev=.012, ink=.003, inkc='#3a3634', sh=.3, shw=.008, z0=.0, f=st_(g.uniform(.86, 1.08)))
    def arch(x, w, y0, y1, n=18):                                                         # a pointed window
        h = w * 1.05; r = (w * w / 4 + h * h) / w; ys = y1 - h; a0 = np.arcsin(h / r); L = [(x + w / 2 - r + r * np.cos(t), ys + r * np.sin(t)) for t in np.linspace(0, a0, n)]; return [np.array([(x + w / 2, y0)] + L + [(2 * x - a, b) for a, b in L[::-1]] + [(x - w / 2, y0)])]
    def glass(S_, c, k=1.): 
        c = col(c); A.lay(S_, z=.002, bev=.010, ink=.0052, inkc=lead, sh=0, r=.10, glow=.62 * k, z0=-.002, f=lambda d, x, y: np.clip(c * (.74 + .5 * n1[np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX)] + .10 * st(0, .05, d))[..., None], 0, 1))
    def clipto(P, W_):                                                                    # a piece cut to the window (both rather simple shapes): Sutherland-Hodgman against its convex outline
        P = [tuple(p) for p in P]
        for a, b in zip(W_, np.roll(W_, -1, 0)):
            if not P: return None
            o = []; s_ = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
            for p, q in zip(P, P[1:] + P[:1]):
                sp, sq = s_(p), s_(q)
                if sp >= 0: o.append(p)
                if (sp >= 0) != (sq >= 0): t = sp / (sp - sq); o.append((p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t))
            P = o
        return [np.array(P)] if len(P) > 2 else None
    for q, x in enumerate((.5, 1.5)):
        O = arch(x, .86, .40, 2.80); I = arch(x, .74, .47, 2.70); A.lay(O, z=.05, bev=.03, ink=.006, sh=.5, f=st_(1.12)); A.lay(arch(x, .79, .44, 2.745), z=.030, bev=.02, ink=.004, sh=.0, f=st_(.80)); A.lay(I, lead, z=-.012, bev=.004, ink=0, sh=0, z0=-.012); W_ = I[0]; W_ = W_ if np.sum(W_[:, 0] * np.roll(W_[:, 1], -1) - np.roll(W_[:, 0], -1) * W_[:, 1]) > 0 else W_[::-1]
        def put(P, c, k=1.):
            for p in P:
                r = clipto(p, W_)
                if r is not None: glass(r, c, k)
        # the ground of it: rays from the middle over bands of colour
        cx, cy = (x, 1.86) if q == 0 else (x, 1.62); B = ['#2b63d8', '#3f8ff0', '#59c2f5', '#8fe0f5'] if q == 0 else ['#2a1c78', '#4532b0', '#6a45cf', '#9a62dd']; n = 20; rs = [.17, .30, .47, .68, .95, 1.5]
        for k in range(len(rs) - 1):
            for i in range(n):
                t0, t1 = (i + .5 * (k % 2)) / n * 2 * PI, (i + 1 + .5 * (k % 2)) / n * 2 * PI; P = [(cx + rs[k + e] * np.cos(t), cy + rs[k + e] * np.sin(t)) for e, t in ((0, t0), (1, t0), (1, (t0 + t1) / 2), (1, t1), (0, t1), (0, (t0 + t1) / 2))]; put([P], B[(k + (i % 2) * (k % 3 != 0)) % 4] if g.random() > .08 else '#f5c542', .85)
        if q == 0:                                                                        # day: the sun over hills, a flower
            for i in range(12): t = i / 12 * 2 * PI; put([[(cx + np.cos(t - .16) * .16, cy + np.sin(t - .16) * .16), (cx + np.cos(t) * (.36 if i % 2 else .29), cy + np.sin(t) * (.36 if i % 2 else .29)), (cx + np.cos(t + .16) * .16, cy + np.sin(t + .16) * .16)]], '#ff9d2e' if i % 2 else '#ffd23f', 1.2)
            put(disc(cx, cy, .165), '#ffe066', 1.35); put(disc(cx, cy, .10), '#fff2b0', 1.4)
            H = lambda a, b, c, d, y: [np.array([(x - .45, y), (x + .45, y)] + [(x + .45 - .9 * u, a + (b - a) * u + c * np.sin(u * PI * d)) for u in np.linspace(0, 1, 16)])]
            for (a, b, c, d), cc in (((1.36, 1.12, .10, 1.), '#7bd06a'), ((.98, 1.22, .10, 1.), '#3fae5a'), ((1.02, .82, .06, 1.4), '#22875a')): put(H(a, b, c, d, .40), cc)
            for a, y1, c in ((-.20, 1.12, '#f0567c'), (.02, 1.34, '#ff7a3c'), (.22, 1.02, '#e24bc0')):
                put(line([(x + a, .46), (x + a * 1.05, (y1 + .46) / 2), (x + a, y1)], .030), '#1f9a4c'); put([smooth([(x + a, .60), (x + a + .10, .70), (x + a + .13, .84), (x + a + .03, .74), (x + a, .60)], 5)], '#4cc764'); put([smooth([(x + a, .55), (x + a - .09, .63), (x + a - .12, .77), (x + a - .03, .68), (x + a, .55)], 5)], '#6fdb74')
                for i in range(6): t = i / 6 * 2 * PI + .3; put(turn(disc(x + a + np.cos(t) * .062, y1 + np.sin(t) * .062, .046, .032), x + a + np.cos(t) * .062, y1 + np.sin(t) * .062, t), c, 1.1)
                put(disc(x + a, y1, .036), '#ffe066', 1.3)
        else:                                                                             # night: a ringed planet, a comet, stars
            put(disc(cx, cy, .205), '#ff8a4c', 1.2); 
            for a, b, c in ((.06, .13, '#ffc05c'), (-.05, .02, '#f2603e'), (-.15, -.09, '#ffc05c')): put([np.array([(cx + s_ * np.sqrt(max(0, .2 ** 2 - y_ ** 2)), cy + y_) for y_, s_ in ((a, -1), (a, 1), (b, 1), (b, -1))])], c, 1.2)
            E = lambda r, k, t: (cx + np.cos(t) * r * np.cos(.35) - np.sin(t) * k * np.sin(.35), cy + np.cos(t) * r * np.sin(.35) + np.sin(t) * k * np.cos(.35))
            for i in range(9): t0, t1 = PI * .93 + i * (PI * 1.14 / 9), PI * .93 + (i + 1) * (PI * 1.14 / 9); put([[E(.36, .10, t) for t in np.linspace(t0, t1, 4)] + [E(.255, .055, t) for t in np.linspace(t1, t0, 4)]], '#ffe39a' if i % 2 else '#7fe0e8', 1.25)
            sx, sy = x + .16, 2.28; put([[(sx, sy + .03), (sx - .34, sy - .12), (sx - .02, sy - .03)]], '#bff3ff', 1.1); put([[(sx + .01, sy + .02), (sx - .20, sy - .20), (sx + .02, sy - .04)]], '#7fd4ff', 1.1); put(star(sx + .02, sy, .085, .036, 5, .3), '#fff0a0', 1.4)
            for a, b, r in ((-.22, 1.98, .05), (.24, 1.94, .042), (-.24, 1.22, .055), (.20, 1.14, .05), (.0, 1.02, .04), (-.10, .72, .055), (.20, .72, .045)): put(star(x + a, b, r * 1.25, r * .5, 4), '#fff0a0', 1.35)
            put([smooth([(x - .37, .47), (x - .37, .60), (x - .15, .66), (x + .12, .58), (x + .37, .66), (x + .37, .47), (x - .37, .47)], 6)], '#1d8f9a')
        [A.lay(box(x - .37, y - .009, x + .37, y + .009), '#2b2830', z=.012, bev=.006, ink=.002, sh=.25, r=.5) for y in (.86, 1.30, 1.74, 2.18)]
    for x in (0, 1): A.lay(box(x - .045, .30, x + .045, 2.60, .02), z=.045, bev=.03, ink=.005, sh=.45, f=st_(1.10)); A.lay(box(x - .07, 2.56, x + .07, 2.66, .02), z=.06, bev=.02, ink=.005, f=st_(1.18)); A.lay(box(x - .07, .26, x + .07, .36, .02), z=.06, bev=.02, ink=.005, f=st_(1.18)); [A.lay(p, z=.05, bev=.02, ink=.004, f=st_(1.15)) for p in (disc(x, 2.80, .062), disc(x - .05, 2.74, .036), disc(x + .05, 2.74, .036), disc(x, 2.72, .034))]
    A.lay(box(-.02, .22, 2.02, .30, .01), z=.055, bev=.02, ink=.005, sh=.5, f=st_(1.15)); return A


@wl('wwaxx')
def _():
    A = Art('#6b3416', .3, 71); g = A.R; X, Y = A.X, A.Y; n1, n2 = noise(4, 1.2, 1), noise(9, 9, 2); A.c = mix(col('#8a431a'), col('#e09a45'), st(.0, .75, Y / 3 * .55 + n1 * .45)) * (.92 + .12 * n2)[..., None]
    def drip(x, w, y, c, z):
        P = [(x - w * .62, 3.05), (x - w * .50, max(y + .55, 2.2)), (x - w * .40, y + .30), (x - w * .46, y + .10), (x - w * .30, y), (x, y - w * .16), (x + w * .30, y), (x + w * .46, y + .10), (x + w * .40, y + .30), (x + w * .50, max(y + .55, 2.2)), (x + w * .62, 3.05)]; q = smooth(P, 8); c = col(c)
        A.lay([np.concatenate([q, [(x + w * .62, 3.05), (x - w * .62, 3.05)]])], z=z, bev=w * .42, ink=.0042, inkc='#5a2510', sh=.42, shw=.02, r=.22, z0=z - .035, f=lambda d, X, Y: mix(c * .72, np.minimum(c * 1.10, 1), st(0, w * .35, d)) * (1 + .16 * np.exp(-((Y - y) / .10) ** 2))[..., None])
        A.lay(line([(x - w * .20, y + .06), (x - w * .22, y + .17)], w * .11, 0), np.minimum(c * .4 + .62, 1), z=z + .001, ink=0, sh=0, r=.05)
    for lo, hi, n, C, z in ((.10, 1.2, 15, ['#c9702c', '#d98236', '#b85f28'], .010), (.75, 1.9, 14, ['#eda449', '#f0b45c', '#e09140'], .024), (1.45, 2.45, 12, ['#f8d08a', '#fbdca2', '#f3bf72'], .040), (2.15, 2.75, 11, ['#fff0cf', '#fde6bb', '#fff6e2'], .056)):
        o = g.random(); L = [(i + o + g.uniform(-.25, .25)) / n * 2 for i in range(n)]; T = g.permutation(np.linspace(lo, hi, n)); [drip(x, 2 / n * g.uniform(.95, 1.45), y, C[i % 3], z + .003 * (i % 3)) for i, (x, y) in enumerate(zip(L, T))]
    def flame(x, y, k):
        A.lay([smooth([(x, y - .004), (x - .030 * k, y + .035 * k), (x - .016 * k, y + .085 * k), (x + .004 * k, y + .145 * k), (x + .020 * k, y + .08 * k), (x + .029 * k, y + .033 * k), (x, y - .004)])], '#ff9a26', z=.05, bev=.02, ink=0, sh=0, glow=1, halo=.10 * k); A.lay([smooth([(x, y), (x - .016 * k, y + .028 * k), (x, y + .085 * k), (x + .015 * k, y + .028 * k), (x, y)])], '#fff2a8', z=.052, ink=0, sh=0, glow=1); A.lay(line([(x, y - .02 * k), (x + .003, y + .018 * k)], .006 * k, 0), '#2a1410', z=.053, ink=0, sh=0)
    def cndl(x, y0, w, h, c, z=.045):
        c = col(c); A.lay(box(x - w, y0, x + w, y0 + h, w * .35), z=z, bev=w * .9, ink=.0045, inkc='#5a2510', sh=.5, r=.25, f=lambda d, X, Y: mix(c * .80, np.minimum(c * 1.05, 1), st(0, w, d)) * (.80 + .34 * st(y0, y0 + h, Y))[..., None]); [A.lay(box(x + a * w - w * .20, y0 + h * b, x + a * w + w * .20, y0 + h + .004, w * .2), np.minimum(c * 1.08, 1), z=z + .008, bev=w * .2, ink=.0025, inkc='#8a4a20', sh=.25, r=.15) for a, b in ((-.62, .45), (.10, .68), (.70, .30))]; flame(x, y0 + h + .014, w / .034)
    # niches with a light in them
    for x, y, L in ((.36, .82, ((-.075, .034, .17, '#fff0d0'), (.03, .040, .27, '#ffe2b0'), (.115, .026, .10, '#ffd0a0'))), (1.40, .50, ((-.11, .028, .11, '#ffd9b0'), (-.02, .038, .23, '#fff3da'), (.085, .032, .16, '#f8b8a8'))), (1.02, 1.72, ((-.05, .030, .15, '#fff0d0'), (.055, .036, .22, '#d9b8f0')))):
        w = .20 if len(L) > 2 else .155; h = .50 if len(L) > 2 else .44; A.lay(box(x - w - .035, y - .05, x + w + .035, y + h + .035, w + .03), '#f6cf90', z=.075, bev=.04, ink=.005, inkc='#5a2510', sh=.6, shw=.03, r=.22); A.lay(box(x - w, y, x + w, y + h, w), z=.004, bev=.02, ink=.004, inkc='#3a160a', sh=0, z0=.02, f=lambda d, X, Y, x=x, y=y, w=w: mix(col('#5e230c'), col('#ffb04a'), np.exp(-(((X - x) / (w * .85)) ** 2 + ((Y - y - .26) / .19) ** 2))), glow=.35)
        for a, r, hh, c in L: cndl(x + a, y + .012, r, hh, c)
        A.lay(box(x - w - .055, y - .045, x + w + .055, y + .014, .024), '#fde2b2', z=.085, bev=.025, ink=.0045, inkc='#5a2510', sh=.5, r=.2); [A.lay(box(x + a - .017, y - .045 - l, x + a + .017, y, .017), '#fde2b2', z=.082, bev=.016, ink=.003, inkc='#7a3a18', sh=.35, r=.18) for a, l in ((-w * .8, .10), (-w * .35, .05), (w * .2, .13), (w * .75, .07))]
    # a pool of it at the foot
    q = [(-.05, -.1), (-.05, .10)] + [(x, .10 + .045 * np.sin(x * 2 * PI * 2) + .03 * np.sin(x * 2 * PI * 1 + 1)) for x in np.linspace(0, 2, 40)] + [(2.05, .10), (2.05, -.1)]; A.lay([np.array(q)], z=.075, bev=.05, ink=.005, inkc='#5a2510', sh=.45, r=.15, f=lambda d, X, Y: mix(col('#e8a050'), col('#fbd79a'), st(0, .06, d))); return A


@wl('wbolo')
def _():
    A = Art('#e8b84a', .85, 81); g = A.R; X, Y = A.X, A.Y; n1, n2, n3 = noise(4, 4, 1), noise(40, 40, 2), noise(120, 120, 3, 2)
    # above: palm leaf woven slantwise, each strip over two, under two
    a = 1 / 14; u = (X + Y) / (2 * a) * 1.; v = (X - Y) / (2 * a) + 60; i, j = np.floor(u).astype(int), np.floor(v).astype(int); fu, fv = u - i, v - j; over = ((i - j) % 4) < 2; w = np.where(over, fv, fu); l = np.where(over, (u - (i - (i - j) % 4)) / 2, (v - (j - ((j - i + 1) % 4) + 0)) / 2) % 1
    k = np.where(over, j * 7 + 3, i * 11 + 5); R = g.random((257, 3)).astype(f32); r = R[k % 257]; tone = mix(col('#d9b26a'), col('#f0d596'), r[..., 0]); tone = mix(tone, col('#a9bd62'), (r[..., 1] > .72) * .55); tone = mix(tone, col('#c0522f'), (r[..., 2] > .90) * .75)
    fib = .5 + .5 * np.sin(w * 2 * PI * 5 + n2 * 2); e = np.minimum(w, 1 - w); arch = np.sin(np.clip(l, 0, 1) * PI); c = tone * (.80 + .16 * fib + .10 * (n3 - .5) + .14 * arch)[..., None]; c = mix(c, col('#4a2e14'), st(.10, .02, e) * .85 + st(.12, .0, np.minimum(l, 1 - l)) * .35); A.c = c; A.h = (.012 * arch * st(0, .16, e) + .0015 * fib).astype(f32)
    # below: painted plaster
    A.lay(box(-.02, -.02, 2.02, 1.08, 0), z=.020, bev=.004, ink=0, sh=.4, f=lambda d, x, y: col('#1f8f9c') * (.86 + .20 * n1[np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX)] + .12 * (n2[np.ix_(np.clip((NY - y[:, 0] * K).astype(int), 0, NY - 1), (x[0] * K).astype(int) % NX)] - .5))[..., None])
    for x, y, r in ((.18, .92, .05), (1.24, .16, .06), (1.86, .62, .04)): A.lay(blob(x, y, r, g, .35), '#e6d6b4', z=.014, bev=.005, ink=.003, sh=.1)      # worn spots
    yel, red, wh, dk = '#f7c23a', '#d8402f', '#fff3dc', '#17415a'
    A.lay(box(-.02, .84, 2.02, 1.06, 0), yel, z=.024, bev=.004, ink=.004, sh=.3); A.lay(box(-.02, .0, 2.02, .16, 0), red, z=.030, bev=.008, ink=.004, sh=.3)
    for i in range(8): x = .125 + i * .25; A.lay(poly((x - .115, .95), (x, 1.045), (x + .115, .95), (x, .855)), red, z=.027, bev=.004, ink=.0035, sh=.15); A.lay(poly((x - .070, .95), (x, 1.008), (x + .070, .95), (x, .892)), wh, z=.029, bev=.004, ink=.003, sh=.1); A.lay(poly((x - .034, .95), (x, .978), (x + .034, .95), (x, .922)), dk, z=.031, bev=.004, ink=0, sh=0); [A.lay(poly((x + .125 - .028, y0), (x + .125, y0 + s_ * .040), (x + .125 + .028, y0)), dk, z=.027, bev=.002, ink=0, sh=0) for y0, s_ in ((.858, 1), (1.043, -1))]
    for i in range(16): A.lay(disc(.0625 + i * .125, .08, .022), wh, z=.034, bev=.006, ink=.003, sh=.2)
    # flowers, leaves and a toucan painted on it
    def leaf(x, y, L, t, c, w_=.24, veins=5):
        cc, s_ = np.cos(t), np.sin(t); P = lambda a, b: (x + cc * a * L - s_ * b * L, y + s_ * a * L + cc * b * L); A.lay([smooth([P(0, 0), P(.30, w_), P(.70, w_ * .85), P(1, 0), P(.70, -w_ * .85), P(.30, -w_), P(0, 0)], 7)], c, z=.027, bev=.010, ink=.004, sh=.22); A.lay(line([P(.02, 0), P(.92, 0)], .006, 0, .002), '#0f4a34', z=.028, ink=0, sh=0)
        for i in range(veins): q = .18 + i * .15; [A.lay(line([P(q, 0), P(q + .12, s * w_ * .70 * (1 - abs(q - .45)))], .0035, 0), '#0f4a34', z=.028, ink=0, sh=0) for s in (-1, 1)]
    def flower(x, y, r, c, c2, n=5):
        for i in range(n): t = i / n * 2 * PI + PI / 2; px, py = x + np.cos(t) * r * .58, y + np.sin(t) * r * .58; A.lay(turn(disc(px, py, r * .50, r * .36), px, py, t), c, z=.030, bev=.014, ink=.004, sh=.22); A.lay(line([(x + np.cos(t) * r * .30, y + np.sin(t) * r * .30), (x + np.cos(t) * r * .72, y + np.sin(t) * r * .72)], .008, 0, .003), c2, z=.031, ink=0, sh=0)
        A.lay(disc(x, y, r * .24), yel, z=.036, bev=.014, ink=.0035, sh=.2)
    for x, y, L, t, c in ((.34, .46, .26, 2.6, '#2f9e5a'), (.34, .46, .25, .5, '#57b85a'), (.34, .44, .24, -1.9, '#2f9e5a'), (.34, .44, .24, -.7, '#57b85a'), (.34, .5, .23, 1.55, '#238a50'), (1.52, .42, .26, 2.75, '#57b85a'), (1.52, .42, .28, .35, '#2f9e5a'), (1.52, .44, .24, 1.2, '#238a50'), (1.52, .40, .22, -1.0, '#57b85a'), (1.52, .42, .22, -2.3, '#2f9e5a')): leaf(x, y, L, t, c)
    flower(.34, .47, .135, '#f0567c', '#a3224a'); flower(1.52, .42, .135, '#ff7a3c', '#b8341c'); flower(.62, .28, .075, wh, '#e6a93a'); flower(1.24, .62, .075, wh, '#e6a93a'); flower(1.84, .30, .070, '#f0567c', '#a3224a'); flower(.08, .30, .065, '#ff7a3c', '#b8341c')
    x, y = .96, .50; A.lay(line([(x - .20, y - .135), (x, y - .115), (x + .22, y - .145)], .022), '#7a4a25', z=.028, bev=.01, ink=.004); A.lay([smooth([(x + .01, y - .08), (x + .085, y - .28), (x + .125, y - .27), (x + .085, y - .05)], 6)], '#17151c', z=.028, bev=.01, ink=.003); A.lay([smooth([(x - .055, y + .13), (x - .10, y + .04), (x - .085, y - .07), (x + .0, y - .125), (x + .085, y - .06), (x + .075, y + .04), (x + .02, y + .15), (x - .055, y + .13)])], '#1d1a24', z=.032, bev=.03, ink=.004); A.lay([smooth([(x - .075, y + .13), (x - .095, y + .05), (x - .055, y + .0), (x - .02, y + .05), (x - .015, y + .12), (x - .075, y + .13)])], wh, z=.034, bev=.02, ink=.003)
    A.lay(disc(x - .025, y + .145, .062, .056), '#1d1a24', z=.035, bev=.03, ink=.004); A.lay([smooth([(x - .060, y + .180), (x - .15, y + .195), (x - .235, y + .135), (x - .245, y + .085), (x - .18, y + .105), (x - .065, y + .115), (x - .060, y + .180)])], '#ff9a2a', z=.038, bev=.02, ink=.005); A.lay([smooth([(x - .205, y + .15), (x - .24, y + .115), (x - .245, y + .085), (x - .205, y + .098), (x - .205, y + .15)], 5)], red, z=.039, bev=.01, ink=.003, sh=0); A.lay(disc(x - .035, y + .155, .022), '#7fd6f0', z=.037, bev=.004, ink=.003); A.lay(disc(x - .037, y + .155, .011), '#17151c', z=.038, ink=0, sh=0); A.lay(disc(x - .041, y + .159, .0035), wh, z=.039, ink=0, sh=0); [A.lay(line([(x + a, y - .12), (x + a - .012, y - .145)], .012, 0), '#ff9a2a', z=.036, ink=.003) for a in (-.02, .02)]
    return A


@wl('wcora')
def _():
    A = Art('#ecd9b4', .9, 91); g = A.R; X, Y = A.X, A.Y; n1, n2, n3 = noise(4, 4, 1), noise(30, 30, 2), noise(130, 130, 3, 2); A.c = mix(col('#d9c294'), col('#f4e6c8'), n1) * (.88 + .16 * n2 + .16 * (n3 - .5))[..., None]; A.c = mix(A.c, col('#7fcfc6'), st(.55, .75, noise(3, 3, 5)) * .35); A.h += .006 * n1 + .002 * n3; rip = np.sin(Y * 46 + 5 * n1 + 1.2 * np.sin(X * PI * 3)); A.h += .0028 * rip * st(.5, .7, noise(1.5, 1.5, 6)); A.tint(1 + .04 * rip)
    # a wave laid in little glass stones
    B = ['#0f5f8f', '#1c86b4', '#35b0c4', '#7fdcd4', '#f3f7ea']
    for j in range(11):
        for i in range(56):
            x = (i + .5 * (j % 2)) / 28; w = .13 * np.sin(x * 2 * PI) + .05 * np.sin(x * 4 * PI + 1); y = 1.42 + j * .034 + w; t = np.arctan(2 * PI * .13 * np.cos(x * 2 * PI) + .2 * PI * np.cos(x * 4 * PI + 1)); k = min(4, int(j / 2.4 + g.uniform(-.35, .35) + .2)); c = col(B[max(0, k)]) * g.uniform(.86, 1.14)
            A.lay(box(x - .0155, y - .0145, x + .0155, y + .0145, .004, t), np.clip(c, 0, 1), z=.016 + g.uniform(-.002, .003), bev=.006, ink=.0014, inkc='#5a4c34', sh=.22, shw=.006, r=.12 if g.random() < .8 else .4)
    def scallop(x, y, r, a, c, c2):
        P = [(x + np.cos(t) * r * (1 + .05 * np.cos((t - PI / 2) * 14)), y + np.sin(t) * r * (1 + .05 * np.cos((t - PI / 2) * 14))) for t in np.linspace(-.35, PI + .35, 44)] + [(x - .22 * r, y - .62 * r), (x + .22 * r, y - .62 * r)]; T = lambda S_: turn(S_, x, y, a); b = (x, y - .55 * r); A.lay(T([np.array(P)]), z=.045, bev=r * .6, ink=.005, inkc='#5b3323', sh=.5, r=.35, f=lambda d, X, Y: mix(col(c), col(c2), .5 + .5 * np.sin(np.hypot(X - x + np.sin(a) * -.55 * r, Y - y + np.cos(a) * .55 * r) / r * 16)))
        for t in np.linspace(.42, PI - .42, 8): e = (x + np.cos(t) * r * .95, y + np.sin(t) * r * .95); A.lay(T(line([(b[0] + (e[0] - b[0]) * .16, b[1] + (e[1] - b[1]) * .16), e], r * .035, 0, r * .07)), np.asarray(col(c)) * .62, z=.034, ink=0, sh=0, bev=.004)
        A.lay(T([np.array([(x - .30 * r, y - .50 * r), (x - .24 * r, y - .74 * r), (x + .24 * r, y - .74 * r), (x + .30 * r, y - .50 * r)])]), c, z=.046, bev=.01, ink=.004, inkc='#5b3323')
    def snail(x, y, r, a, c, c2):
        P = [(x + np.cos(t) * r * np.exp(-.19 * t), y + np.sin(t) * r * np.exp(-.19 * t)) for t in np.linspace(0, 13, 60)]; T = lambda S_: turn(S_, x, y, a)
        A.lay(T(disc(x + r * .02, y, r * .95) + [np.array([(x + r * .5, y - r * .5), (x + r * 1.45, y + r * .05), (x + r * 1.30, y + r * .55), (x + r * .6, y + r * .6)])]), z=.050, bev=r * .6, ink=.005, inkc='#5b3323', sh=.5, r=.3, f=lambda d, X, Y: mix(col(c), col(c2), st(.3, .7, .5 + .5 * np.sin(np.arctan2(Y - y, X - x) * 12)))); A.lay(T(line(P, r * .10, 0, r * .03)), np.asarray(col(c)) * .5, z=.036, ink=0, sh=0)
    def starf(x, y, r, a, c): S_ = [smooth(np.concatenate([star(x, y, r, r * .36, 5, a)[0], star(x, y, r, r * .36, 5, a)[0][:1]]), 4)]; A.lay(S_, c, z=.040, bev=r * .28, ink=.005, inkc='#5b2a20', sh=.5, r=.7); [A.lay(disc(x + np.cos(a + k / 5 * 2 * PI) * r * q, y + np.sin(a + k / 5 * 2 * PI) * r * q, r * .045 * (1.3 - q)), '#ffe6c8', z=.044, bev=.006, ink=0, sh=.2) for k in range(5) for q in (.15, .32, .49, .66, .82)]
    # corals grow out of the foot
    def coral(x, y, L, a, w, c, z, n=0):
        e = (x + np.cos(a) * L, y + np.sin(a) * L); m = (x + np.cos(a + .18) * L * .5, y + np.sin(a + .18) * L * .5); cc = col(c); A.lay(line([(x, y), m, e], w, 6, w * .72), z=z, bev=w * .5, ink=.0045, inkc='#4a1f2a', sh=.4, r=.8, f=lambda d, X, Y: mix(cc * .70, np.minimum(cc * 1.18 + .03, 1), st(0, w * .4, d)))
        if n: [coral(e[0], e[1], L * g.uniform(.62, .80), a + t + g.uniform(-.12, .12), w * .76, c, z + .003, n - 1) for t in ((-.48, .46) if n < 3 else (-.62, .04, .60))]
        else: A.lay(disc(e[0], e[1], w * .46), np.minimum(cc * .6 + .42, 1), z=z + .004, bev=w * .4, ink=.003, inkc='#4a1f2a', sh=0)
    for x, y, L, w, c, n in ((.28, .06, .20, .052, '#f0605a', 3), (.94, .04, .15, .042, '#f79a3c', 3), (1.52, .06, .21, .054, '#c95ab8', 3), (1.92, .02, .12, .038, '#f0c24a', 2)): coral(x, y, L, PI / 2, w, c, .040, n)
    for x, c in ((.64, '#2f8f6a'), (.70, '#4bab74'), (1.22, '#2f8f6a'), (1.16, '#4bab74'), (.03, '#2f8f6a')):
        h = g.uniform(.55, .85); A.lay(line([(x + .035 * np.sin(t * 9 + x * 9) * (.4 + t), .02 + t * h) for t in np.linspace(0, 1, 12)], .040, 5, .010), c, z=.028, bev=.014, ink=.004, inkc='#123f35', sh=.35, r=.5)
    # what the sea left in the wall
    scallop(.46, 2.42, .125, .2, '#f59a8a', '#ffd3bd'); snail(1.10, 2.62, .085, .3, '#e8b36a', '#fff0d0'); starf(1.56, 2.36, .150, .35, '#f0703c'); scallop(1.90, 2.72, .085, -.3, '#c9a0e8', '#f0e0fb'); snail(.14, 1.98, .062, 2.6, '#7fb8d8', '#eaf6fb'); scallop(.80, 1.96, .075, -.4, '#fff0d8', '#f0c890'); starf(.86, 1.12, .085, .1, '#e24a6a'); scallop(1.36, 1.14, .078, .5, '#f59a8a', '#ffd3bd'); snail(1.72, 1.98, .056, .9, '#f08a6a', '#ffe6d0'); starf(.16, 2.78, .070, .5, '#f0b03c')
    for _ in range(80):
        x, y = g.uniform(0, 2), g.choice([g.uniform(1.95, 2.95), g.uniform(.03, 1.25)]); r = g.uniform(.007, .020); A.lay(blob(x, y, r, g, .15, ry=r * .8), str(g.choice(['#fffaf0', '#c9b48c', '#9fc9c4', '#e8a08a', '#a08c6c', '#5f8f99'])), z=.012 + r * .5, bev=r, ink=.0022, inkc='#5a4c34', sh=.35, shw=.008, r=.3)
    for x, y, r in ((.62, 2.72, .022), (1.32, 2.30, .018), (.30, 2.14, .016), (1.02, .98, .018), (1.90, 2.14, .020)): A.lay(disc(x, y, r), '#fdf6ff', z=.035, bev=r, ink=.0035, inkc='#7a6a86', sh=.5, r=.08); A.lay(disc(x - r * .3, y + r * .35, r * .22), '#ffffff', z=.036, ink=0, sh=0)
    return A
