# (read in by builds_kit.py) WHAT STANDS ABOUT the park's buildings: lamps, wreaths, strings of lights, the big tree, planters, railings, tables, bins

# ---------------------------------------------------------------- Christmas
HOLLY = lin('2f5a2a')
def wreath(F, u, y, d, r=.27):
    """a wreath hung on a door: a ring of leaves, berries, a red bow at the bottom"""
    S = F.S; n = 14; k = r * .3
    if S.far: return
    F = F.at(0, 0); R0 = r - k * .55
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; c = lambda a, rr, dd: F.p(u + math.cos(a) * rr, y + math.sin(a) * rr, d + dd); w = .85 + .3 * ((i * 7) % 5) / 4; o0, o1 = R0 + k * (.75 + .35 * (i % 2)), R0 + k * (.75 + .35 * ((i + 1) % 2)); i0, i1 = R0 - k * (.7 + .3 * ((i + 1) % 2)), R0 - k * (.7 + .3 * (i % 2)); t = (.75 * w, w, .7 * w)
        for A, B, C, D in ((c(a0, R0, k * .75), c(a0, o0, 0), c(a1, o1, 0), c(a1, R0, k * .75)), (c(a0, i0, 0), c(a0, R0, k * .75), c(a1, R0, k * .75), c(a1, i1, 0))): S.poly([A, B, C, D], 'hedge', [(0, 0), (.09, 0), (.09, .08), (0, .08)], tuple(min(1, x) for x in t))
        if i % 2: ball(S, c(a0, R0 + k * .25 * (1 if i % 4 == 1 else -1), k * .8), k * .2, RED if i % 4 == 1 else GOLD, n=0)
    yb = y - R0
    for g in (-1, 1): F.shape([(u, yb + .01), (u + g * k * 1.35, yb + k * .75), (u + g * k * 1.35, yb - k * .45)], d + k * .95, 'plain', RED); F.shape([(u + g * k * .12, yb), (u + g * k * .95, yb - k * 2.1), (u + g * k * .25, yb - k * 2.2)], d + k * .85, 'plain', dim(RED, .8))
    F.box(u - k * .25, u + k * .25, yb - k * .22, yb + k * .3, d + k * .6, d + k * 1.12, 'plain', dim(RED, 1.15), faces='flrtb')
def lights(S, pts, step=.4, size=.032, sag=.05, cols=(WARM,), wire=dim(GREEN, .35), drops=0.0):
    """a string of lights along pts, pinned every so often; far away, a thin warm line. drops: it hangs in icicles this deep"""
    k = 0
    for a, b in zip(pts, pts[1:]):
        a, b = np.asarray(a, 'f8'), np.asarray(b, 'f8'); L = np.linalg.norm(b - a); w = (b - a) / L
        if S.far: h = v3(0, .035, 0); q = [a - h, b - h, b + h, a + h]; S.poly(q, 'plain', [(0, 0)] * 4, dim(cols[0], .8), GLOW); S.poly(q[::-1], 'plain', [(0, 0)] * 4, dim(cols[0], .8), GLOW); continue
        n = max(1, round(L / step)); m = max(1, round(L / 1.6)); at = lambda t: a + (b - a) * t - UP * (math.sin(math.pi * ((t * m) % 1.0 if t < 1 else 0)) * sag); g = m * (2 if sag else 1); T_ = [at(i / g) for i in range(g + 1)]
        for p, q in zip(T_, T_[1:]): bar(S, p, q, .006, 'plain', wire, n=3)
        for i in range(n):
            p = at((i + .5) / n); c = cols[k % len(cols)]; e = drops * (.35 + .65 * ((k * 5) % 7) / 6); k += 1
            if e: bar(S, p, p - UP * e, .004, 'plain', wire, n=3)
            for y in ((0,) if not e else np.arange(0, e, .13)): bulb(S, p - UP * (.02 + y), size, c)
def bulb(S, p, r, c):      # (a little lamp: six sides)
    A = [v3(math.cos(t) * r * .62, 0, math.sin(t) * r * .62) for t in (0, 2.0944, 4.1888)]
    for i in range(3): q, w = p + A[i], p + A[(i + 1) % 3]; S.poly([w, q, p + UP * r * .7], 'plain', [(0, 0)] * 3, c, GLOW); S.poly([q, w, p - UP * r * 1.3], 'plain', [(0, 0)] * 3, c, GLOW)
def garland(S, pts, r=.1, step=.2):
    """fir branches bound along a rope: over a door and down its sides, with baubles and small lamps in it"""
    if S.far: [bar(S, v3(*a), v3(*b), r, 'hedge', (.8, 1, .8), n=3) for a, b in zip(pts, pts[1:])]; return
    a0, b0, a1, b1 = SHEET['fir']; k = 0
    for a, b in zip(pts, pts[1:]):
        a, b = v3(*a), v3(*b); L = np.linalg.norm(b - a); w = (b - a) / L; n = max(1, round(L / step)); u = nrm(np.cross(w, (1, 0, 0) if abs(w[0]) < .9 else (0, 1, 0))); q = np.cross(w, u); bar(S, a, b, r * .55, 'hedge', (.3, .42, .3), n=5)
        for i in range(n):
            for j in range(4):
                k += 1; t = j * 1.5708 + (i % 2) * .7854; e = u * math.cos(t) + q * math.sin(t); f = np.cross(w, e); o = a + w * L * (i + .15 * (j % 2)) / n + e * r * .3; tip = o + w * step * 1.35 + e * r * (.95 + .25 * ((k * 5) % 4) / 3); m = o + w * step * .6 + e * r * .85; V = [o, m + f * r * .85 - e * r * .15, tip, m - f * r * .85 - e * r * .15]; uv = [((a0 + a1) / 2, b0), (a1, b0 + (b1 - b0) * .5), ((a0 + a1) / 2, b1), (a0, b0 + (b1 - b0) * .5)]; nn = np.cross(V[1] - V[0], V[2] - V[0]); V, uv = (V, uv) if nn @ e > 0 else (V[::-1], uv[::-1]); sh = [.45 + .5 * float(np.linalg.norm(p - o) > 1e-6) for p in V]; S.poly(V, 'plain', uv, WHITE, SIGN, n=nrm(e + UP * .3), tints=[(x,) * 3 for x in sh])
            p = a + w * L * (i + .5) / n; e = u * math.cos(i * 2.4) + q * math.sin(i * 2.4); (ball(S, p + e * r * 1.05, .042, [RED, GOLD][i // 3 % 2], METAL, n=0) if i % 3 == 1 else bulb(S, p + e * r * 1.1, .03, WARM))
MULTI = tuple(lin(c) for c in ('ffcf80', 'ff5a48', 'ffcf80', '6fd46a', 'ffcf80', '6aa8ff'))
def fir(S, x, z, h, R, y0=0.0, tiers=10, n=14, seed=3, baubles=42, bulbs=66, star=True):
    """a decorated fir: tiers of drooping boughs, each one a leaf-shaped spray; baubles, lights wound round it, a star"""
    rg = np.random.default_rng(seed); c = v3(x, y0, z); prof = lambda t: R * (1 - t) ** .92 + .05      # (how wide it is, t up it)
    if S.far:
        lathe(S, c, [(R * .7, h * .06), (R * .55, h * .5), (.0, h)], 'hedge', (.25, .36, .25), n=7); a0, b0, a1, b1 = SHEET['fir']
        for k in range(6):
            t = k / 6; y = h * (.07 + .87 * t); r = prof(t) * 1.03; dy = h * .87 / 6; m = max(5, round(9 * (1 - t * .5)))
            for i in range(m):
                a = k * 1.1 + 6.2832 * i / m; g = math.pi / m * 1.25; e = lambda aa, rr, yy: c + v3(math.cos(aa) * rr, yy, math.sin(aa) * rr); q = nrm(v3(math.cos(a), .7, math.sin(a))); S.poly([e(a, r * .1, y + dy * 1.7), e(a + g, r * .74, y + dy * .15), e(a, r, y - dy * .3), e(a - g, r * .74, y + dy * .15)], 'plain', [((a0 + a1) / 2, b0), (a1, b0 + (b1 - b0) * .6), ((a0 + a1) / 2, b1), (a0, b0 + (b1 - b0) * .6)], WHITE, SIGN, n=q, noao=True, tints=[(.35,) * 3, (.8,) * 3, (.95,) * 3, (.8,) * 3])
        cl = [RED, GOLD, WARM, WARM]
        for i in range(16): t = .06 + .86 * (i + .5) / 16; a = i * 2.4; bulb(S, c + v3(math.cos(a) * prof(t), h * (.06 + .88 * t), math.sin(a) * prof(t)), .075, cl[i % 4])
        o = c + UP * h * 1.0; q = [o + v3(0, dy_, dz) for dy_, dz in ((-.1, 0), (.12, .24), (.4, 0), (.12, -.24))]; [S.poly(q, 'plain', [(0, 0)] * 4, lin('ffdf8a'), GLOW, n=v3(sg, 0, 0)) for sg in (1, -1)] if star else None
        return
    bar(S, c - UP * .05, c + UP * h * .2, .09, 'timber', lin('8a7258'), n=6); a0, b0, a1, b1 = SHEET['fir']; SP = [(0, 0), (.36, 0), (.66, 0), (1, 0), (.44, .98), (.53, .5), (.77, .7), (.82, .27)]; TR = [(0, 1, 4), (1, 5, 4), (1, 2, 5), (2, 6, 5), (2, 7, 6), (2, 3, 7)]      # (a spray: along its stem, out to its side; one side of it)
    for k in range(tiers):
        t = k / tiers; y = h * (.07 + .87 * t ** .94); r = prof(t); dy = h * .87 / tiers; up = dy * 1.85; m = max(6, round(n * (1 - t * .62))); ph = k * 1.1
        for i in range(m):
            a = ph + 2 * math.pi * (i + rg.uniform(-.2, .2)) / m; L = r * rg.uniform(.86, 1.14); W = (L + .06) * math.tan(math.pi / m) * 1.45; lift = rg.uniform(-.05, .06) * dy * 2; e, f = v3(math.cos(a), 0, math.sin(a)), v3(-math.sin(a), 0, math.cos(a)); N_ = nrm(e + UP * .8); tn = rg.uniform(.78, 1.0); flip = i % 2; P = lambda s, q: c + e * (.05 * r + L * s * .97) + f * (q * W) + UP * (y - y0 * 0 + up * (1 - s) ** 1.3 - dy * .42 * s + .1 * L * s ** 4 - abs(q) ** 1.5 * W * .34 + lift * s)
            for g in (1, -1):
                for tr in TR:
                    V = [P(SP[q][0], SP[q][1] * g) for q in tr]; uv = [(a0 + (a1 - a0) * (.5 + .48 * SP[q][1] * g * (-1 if flip else 1)), b0 + (b1 - b0) * (.02 + .96 * SP[q][0])) for q in tr]; sh = [min(1, tn * (.34 + .72 * max(SP[q][0], .6 * SP[q][1])) * (.6 + .4 * min(1, (V[ii][1] - y0) / (h * .25)))) for ii, q in enumerate(tr)]; nn = nrm(np.cross(V[1] - V[0], V[2] - V[0]))
                    if nn @ N_ < 0: V, uv, sh, nn = V[::-1], uv[::-1], sh[::-1], -nn
                    S.poly(V, 'plain', uv, WHITE, SIGN, n=nrm(nn * .8 + N_ * .7), noao=True, tints=[(v,) * 3 for v in sh])
    lathe(S, c, [(R * .7, h * .09), (R * .52, h * .38), (R * .13, h * .88)], 'hedge', (.2, .3, .2), n=9)      # (the dark inside it)
    cl = [RED, GOLD, lin('d8dde0'), RED, lin('b4483a')]
    for i in range(baubles): t = (i + .5) / baubles; a = i * 2.39996; t = 1 - math.sqrt(1 - t * .97); rr = prof(t) * rg.uniform(.9, 1.0); ball(S, c + v3(math.cos(a) * rr, h * (.045 + .87 * t), math.sin(a) * rr), .068 * rg.uniform(.85, 1.3), cl[i % 5], METAL, n=1 if i % 5 < 2 else 0)
    for i in range(bulbs): t = (i + .5) / bulbs; t = 1 - math.sqrt(1 - t * .98); a = t * 6.28 * 9 + i * .25; rr = prof(t) * rg.uniform(.95, 1.04); bulb(S, c + v3(math.cos(a) * rr, h * (.06 + .88 * t), math.sin(a) * rr), .042, MULTI[i % 6] if i % 3 == 0 else WARM)
    if star:
        o = c + UP * (h * .985)
        for s in (1, -1):
            for i in range(5): a, b, d = math.pi / 2 + i * 1.2566, math.pi / 2 + i * 1.2566 + .6283, math.pi / 2 + i * 1.2566 - .6283; P = lambda t, r: o + v3(0, math.sin(t) * r + .13, -math.cos(t) * r * s); mid = o + v3(.06 * s, .13, 0); q = [mid, P(d, .11), P(a, .28), P(b, .11)]; S.poly(q, 'plain', [(0, 0)] * 4, lin('ffdf8a'), GLOW)

# ---------------------------------------------------------------- on the walls
def lantern(F, u, y=2.05, tint=BLACK, k=1.0):
    """an outside lamp on its bracket, lit"""
    S = F.S
    if S.far: return
    F.box(u - .05, u + .05, y - .12 * k, y + .1 * k, 0, .02, 'plain', tint, faces='flrtb'); c = F.p(u, y - .16 * k, .13); bar(S, F.p(u, y + .06, .02), F.p(u, y + .1 * k, .13), .009, 'plain', tint); bar(S, c, c + UP * .2 * k, .05 * k, 'plain', lin('ffe2b0'), GLOW, 4); bar(S, c - UP * .015, c + UP * .01, .062 * k, 'plain', tint, caps=True); bar(S, c + UP * .19 * k, c + UP * .27 * k, .068 * k, 'plain', tint, r1=.012)
    for a in range(4): t = math.pi / 4 + a * math.pi / 2; q = v3(math.cos(t), 0, math.sin(t)) * .072 * k; bar(S, c + q, c + q + UP * .2 * k, .006, 'plain', tint, n=3)
def updown(F, u, y=2.0, tint=ANTH):      # (a modern one: a tube, lit at both ends)
    S = F.S
    if S.far: return
    c = F.p(u, y, .07); F.box(u - .03, u + .03, y - .05, y + .05, 0, .04, 'plain', tint, faces='flrtb'); bar(S, c - UP * .11, c + UP * .11, .045, 'plain', tint, n=6); [bar(S, c + UP * s * .1, c + UP * s * .115, .04, 'plain', lin('fff0cc'), GLOW, 6, True) if s > 0 else S.poly([c - UP * .112 + v3(math.cos(a) * .04, 0, math.sin(a) * .04) for a in (0, 1.047, 2.094, 3.1416, 4.189, 5.236)], 'plain', [(0, 0)] * 6, lin('fff0cc'), GLOW, n=-UP) for s in (1, -1)]
def vent(F, u, y, w=.24, h=.18, tint=ANTH):
    if F.S.far: return
    F.box(u - w / 2, u + w / 2, y, y + h, 0, .014, 'plain', tint, faces='flrtb'); n = max(3, round(h / .045)); [F.quad(u - w / 2 + .015, u + w / 2 - .015, y + h * (k + .15) / n, y + h * (k + .75) / n, .016, 'plain', dim(tint, 1.9), d1=.028, n=nrm(F.n + UP * .4)) for k in range(n)]
def louvres(F, a, b, y0, y1, tint=ANTH):
    """a big louvred opening (a plant room's)"""
    if F.S.far: F.quad(a, b, y0, y1, .04, 'plain', dim(tint, .8)); return
    F.box(a, b, y0, y1, 0, .05, 'upvc', tint, faces='lrtb'); t = .05; [F.quad(*q, .05, 'upvc', tint) for q in ((a, b, y1 - t, y1), (a, b, y0, y0 + t), (a, a + t, y0 + t, y1 - t), (b - t, b, y0 + t, y1 - t))]; F.quad(a + t, b - t, y0 + t, y1 - t, .003, 'plain', dim(tint, .3)); n = round((y1 - y0 - 2 * t) / .085); h = (y1 - y0 - 2 * t) / n; [F.quad(a + t, b - t, y0 + t + k * h, y0 + t + (k + 1) * h, .045, 'upvc', dim(tint, .9), d1=.004, n=nrm(F.n + UP * .6)) for k in range(n)]
def cabinet(F, u, y=.5, w=.42, h=.58, d=.16, tint=(.86,) * 3):      # (a meter cupboard)
    if F.S.far: return
    F.box(u - w / 2, u + w / 2, y, y + h, 0, d, 'upvc', tint, faces='flrtb'); F.box(u - w / 2 + .025, u + w / 2 - .025, y + .025, y + h - .025, d, d + .008, 'upvc', dim(tint, 1.08), faces='flrtb'); F.box(u + w * .28, u + w * .34, y + h * .46, y + h * .54, d + .008, d + .018, 'plain', BLACK, faces='flrtb')
def aircon(F, u, y=.12, w=.95, h=.72, d=.34):
    """an air conditioning unit stood by the wall"""
    S = F.S; t = lin('dcdcd6')
    if S.far: F.box(u - w / 2, u + w / 2, y, y + h, .1, .1 + d, 'plain', t, faces='flrt'); return
    F.box(u - w / 2, u + w / 2, y, y + h, .1, .1 + d, 'upvc', t); [F.box(u + s * w * .36 - .04, u + s * w * .36 + .04, 0, y, .12, .08 + d, 'plain', BLACK, faces='flr') for s in (-1, 1)]; o = F.p(u - w * .14, y + h / 2, .104 + d); A = lambda i, r: o + F.U * math.cos(i * math.pi / 6) * r + UP * math.sin(i * math.pi / 6) * r; S.poly([A(i, .27) for i in range(12)], 'plain', [(0, 0)] * 12, lin('2c2e30')); [S.poly([A(i, r) + F.n * .006, A(i + 1, r) + F.n * .006, A(i + 1, r + .014) + F.n * .006, A(i, r + .014) + F.n * .006][::-1], 'plain', [(0, 0)] * 4, t) for r in (.08, .17, .26) for i in range(12)]; bar(S, F.p(u + w * .4, y + .15, .2 + d / 2), F.p(u + w * .4, y + .15, 0), .025, 'plain', lin('e8e6e0'), n=6)
def flatcanopy(F, a, b, y, out, posts=(), tint=ANTH, under=BOARD, th=.2):
    """a flat canopy off the wall from a to b; posts: where its posts stand"""
    S = F.S; F.box(a, b, y, y + th, 0, out, 'upvc', tint, faces='flr'); F.box(a, b, y, y, 0, out, 'upvc', under, faces='b'); F.box(a, b, y + th, y + th, 0, out, 'plain', dim(GREY, .8), faces='t')
    if not S.far: F.box(a - .025, b + .025, y + th, y + th + .035, 0, out + .025, 'plain', dim(tint, .8), faces='flrt'); [S.poly([F.p(u + math.cos(t) * .06, y - .004, out * .5 - math.sin(t) * .06) for t in (0, 1.047, 2.094, 3.1416, 4.189, 5.236)][::-1], 'plain', [(0, 0)] * 6, lin('ffe9c4'), GLOW, n=-UP) for u in np.linspace(a + .5, b - .5, max(2, round((b - a) / 1.3)))]
    for u in posts: p = F.p(u, 0, out - .14); bar(S, p, p + UP * y, .06, 'upvc', tint); (bar(S, p, p + UP * .04, .1, 'plain', dim(tint, .8), caps=True) if not S.far else None)

# ---------------------------------------------------------------- stood about
def pier(b, x, z, h=1.0, w=.44, top='pot', ry=0.0, seed=0):
    """a brick pier with a stone cap, and a planter of winter colour on it (or a ball)"""
    S = b.S; u = v3(math.cos(ry), 0, -math.sin(ry)); F = Face(S, v3(x, 0, z), u); r = w / 2; F.box(-r, r, 0, h, -r, r, 'brick', BRICK, faces='flrk'); F.box(-r - .04, r + .04, h, h + .07, -r - .04, r + .04, 'render', STONE, faces='flrkt' if S.far else 'flrktb')
    if top == 'pot' and not S.far: F.box(-.19, .19, h + .07, h + .29, -.19, .19, 'plain', lin('3a3d41'), faces='flrk'); F.box(-.17, .17, h + .26, h + .26, -.17, .17, 'gravel', (.34, .23, .15), faces='t'); bush(S, v3(x, h + .38, z), .2, seed=seed, n=0, flowers=5)
    elif top == 'pot': cube(S, (x, z), .38, .22, .38, 'plain', lin('3a3d41'), y0=h + .07, ry=ry, faces='flrkt'); ball(S, (x, h + .38, z), .2, (.8, 1, .7), lay='hedge', n=0)
    elif top == 'ball': bar(S, v3(x, h + .07, z), v3(x, h + .14, z), .06, 'render', STONE, n=6); ball(S, (x, h + .27, z), .15, STONE, lay='render')
    b.solid(x, z, w + .06, w + .06, h + .4, ry)
def bush(S, c, r, seed=0, n=1, flowers=0, squash=.75, tint=(.9, 1.0, .8), lit=0):
    """a clipped or a flowering bush"""
    rg = np.random.default_rng(abs(seed)); c = np.asarray(c, "f8"); ball(S, c, r, tint, lay='hedge', squash=squash, n=n)
    if S.far: return
    cl = [lin(k) for k in ('c8283a', 'f4f0ea', 'e8b43a', '8a4aa0', 'f4f0ea')]
    for i in range(flowers): a = i * 2.4 + rg.random(); t = rg.uniform(.35, .85); ball(S, c + v3(math.cos(a) * r * t, r * squash * math.sqrt(1 - t * t) * 1.02, math.sin(a) * r * t), r * .2, cl[(i + seed) % 5], n=0, squash=.6)
    for i in range(lit): a = i * 2.39996; t = 1 - (i + .5) / lit * 1.3; q = math.sqrt(max(0, 1 - t * t)); bulb(S, c + v3(math.cos(a) * q, t * squash, math.sin(a) * q) * r * 1.03, .026, WARM)
def baytree(b, x, z, h=1.75, solid=True):
    """a clipped bay in a square planter, with a few lights in it"""
    S = b.S; cube(S, (x, z), .5, .48, .5, 'plain', ANTH, faces='flrk'); (cube(S, (x, z), .54, .05, .54, 'plain', dim(ANTH, 1.3), y0=.46, faces='flrkb'), S.flat([(x - .25, z - .25), (x + .25, z - .25), (x + .25, z + .25), (x - .25, z + .25)], .47, 'gravel', (.34, .23, .15))) if not S.far else None; bar(S, v3(x, .45, z), v3(x, h - .3, z), .028, 'timber', (.7,) * 3, n=5 if not S.far else 3); bush(S, v3(x, h - .08, z), .34, n=2 if not S.far else 0, squash=1, lit=16); (b.solid(x, z, .5, .5, h) if solid else None)
def rail(b, pts, h=1.0, y=0.0, tint=BLACK, gap=.13, post=1.9, solid=True, top=.028, ends=(True, True), bars=True, S=None, closed=False):
    """dark railings along pts [(x, z)...]: posts, a rail top and bottom, upright bars"""
    S = S or b.S
    for k, ((x0, z0), (x1, z1)) in enumerate(zip(pts, pts[1:])):
        a, c = v3(x0, y, z0), v3(x1, y, z1); L = np.linalg.norm(c - a)
        if L < .05: continue
        w = (c - a) / L; F = Face(S, a, w); G = Face(S, c, -w); n = max(1, round(L / post / (2 if S.far else 1))); last = k == len(pts) - 2
        if solid and b: b.solid((x0 + x1) / 2, (z0 + z1) / 2, L, .08, y + h, math.atan2(-w[2], w[0]))
        if S.far:
            for q in (F, G): q.quad(0, L, h - .05, h, 0, 'plain', tint); q.quad(0, L, .1, .14, 0, 'plain', tint); [q.quad(L * i / n - .025, L * i / n + .025, 0, h, .001, 'plain', tint) for i in range(n + 1)]
            continue
        for i in range(n + 1):
            if (i == 0 and (not ends[0] if k == 0 else True)) and not (k == 0 and ends[0]): continue
            if i == n and last and (closed or not ends[1]): continue
            bar(S, a + w * L * i / n, a + w * L * i / n + UP * (h + .06), .022, 'plain', tint, caps=True)
        F.box(0, L, h - .02, h + .018, -.022, .022, 'plain', tint, faces='fktb'); F.box(0, L, .1, .125, -.012, .012, 'plain', tint, faces='fkt'); m = max(1, round(L / gap))
        if bars:
            for i in range(m):
                u = L * (i + .5) / m
                if min(abs(u - L * j / n) for j in range(n + 1)) < .045: continue
                F.quad(u - .009, u + .009, .125, h - .02, .002, 'plain', tint); G.quad(L - u - .009, L - u + .009, .125, h - .02, .002, 'plain', tint)
def slab(S, x0, x1, z0, z1, y=.012, lay='slabs', tint=WHITE, edge=True):
    """paving, with a thin edge to it"""
    nx, nz = (1, 1) if S.far else (max(1, round((x1 - x0) / 1.3)), max(1, round((z1 - z0) / 1.3))); X, Z = np.linspace(x0, x1, nx + 1), np.linspace(z0, z1, nz + 1)
    for i in range(nx): [S.flat([(X[i], Z[j]), (X[i + 1], Z[j]), (X[i + 1], Z[j + 1]), (X[i], Z[j + 1])], y, lay, tint) for j in range(nz)]
def margin(b, P=None, w=.42, lay='gravel', tint=(.95, .93, .88)):
    """a strip of shingle round the foot of the walls, so they meet the ground the way real ones do"""
    P = P or b.P; Q = grow(P, w); R = grow(P, w + .06); S = b.S; n = len(P)
    for i in range(n):
        j = (i + 1) % n; S.flat([P[i], P[j], Q[j], Q[i]], .008, lay, tint)
        if not S.far: S.flat([Q[i], Q[j], R[j], R[i]], .02, 'kerb', (.75, .74, .72))
def table(b, x, z, ry=0.0, chairs=4, tint=lin('4a4d50'), top=lin('8a7258')):
    """a round café table and its chairs, tipped up for the winter? no: tucked in, waiting for a mild day"""
    S = b.S; c = v3(x, 0, z)
    if S.far: cube(S, (x, z), .8, .05, .8, 'plain', top, y0=.7, ry=ry); return
    lathe(S, c, [(.22, .0), (.2, .03), (.03, .05), (.03, .7), (.38, .71), (.4, .73), (.4, .75), (0, .752)], 'plain', tint, n=10)
    for i in range(chairs):
        a = ry + 2 * math.pi * i / chairs; q = v3(x + math.sin(a) * .62, 0, z + math.cos(a) * .62); u = v3(math.cos(a), 0, -math.sin(a)); F = Face(S, q, u); F.box(-.2, .2, .43, .46, -.2, .2, 'deck', top, faces='flrktb'); [bar(S, F.p(s * .18, 0, t * .18), F.p(s * .18, .43 if t < 0 else .86, t * .18 + (.05 if t > 0 else 0)), .013, 'plain', tint) for s in (-1, 1) for t in (-1, 1)]; [F.box(-.19, .19, .62 + .13 * j, .71 + .13 * j, .2 + .012 * j, .215 + .012 * j, 'deck', top, faces='fkt') for j in range(2)]
    b.solid(x, z, 1.5, 1.5, .85, ry)
def bench(b, x, z, ry=0.0, w=1.6, tint=lin('8a7258')):
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry)))
    if S.far: F.box(-w / 2, w / 2, .4, .46, -.22, .22, 'deck', tint, faces='flrkt'); F.box(-w / 2, w / 2, .46, .85, -.24, -.2, 'deck', tint, faces='fk'); return
    for k in range(4): F.box(-w / 2, w / 2, .42, .455, -.2 + k * .105, -.115 + k * .105, 'deck', tint, faces='flrktb')
    for k in range(3): F.box(-w / 2, w / 2, .56 + k * .12, .65 + k * .12, -.245 - k * .025, -.215 - k * .025, 'deck', tint, faces='flrktb')
    for s in (-1, 1): u = s * (w / 2 - .12); [F.box(u - .025, u + .025, *q, 'plain', ANTH, faces='flrktb') for q in ((0, .42, .14, .19), (0, .9, -.27, -.21), (.37, .42, -.21, .14), (.62, .65, -.21, .2), (.42, .62, .15, .19))]
    b.solid(x, z, w, .55, .9, ry)
def wheelie(b, x, z, ry=0.0, lid=lin('2f3a2c'), body=lin('2f3a2c'), big=False):
    """a wheelie bin; big: a four-wheeled one"""
    S = b.S; w, d, h = (1.2, .95, 1.2) if big else (.56, .62, .98); F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); k = .88; P = F.p; y0 = .14
    if S.far: F.box(-w / 2, w / 2, 0, h, -d / 2, d / 2, 'plain', body, faces='flrkt'); b.solid(x, z, w, d, h, ry); return
    lo = [(-w / 2 * k, d / 2 * k), (w / 2 * k, d / 2 * k), (w / 2 * k, -d / 2 * k), (-w / 2 * k, -d / 2 * k)]; hi = [(-w / 2, d / 2), (w / 2, d / 2), (w / 2, -d / 2), (-w / 2, -d / 2)]
    for i in range(4): j = (i + 1) % 4; S.poly([P(lo[i][0], y0, lo[i][1]), P(lo[j][0], y0, lo[j][1]), P(hi[j][0], h - .08, hi[j][1]), P(hi[i][0], h - .08, hi[i][1])], 'upvc', [(0, 0), (.6, 0), (.6, .9), (0, .9)], body)
    F.box(-w / 2 - .02, w / 2 + .02, h - .08, h - .03, -d / 2, d / 2 + .03, 'upvc', lid, faces='flrkb'); S.poly([P(-w / 2 - .02, h - .03, d / 2 + .03), P(w / 2 + .02, h - .03, d / 2 + .03), P(w / 2, h + .03, -d / 2 + .06), P(-w / 2, h + .03, -d / 2 + .06)], 'upvc', [(0, 0), (.6, 0), (.6, .6), (0, .6)], lid); S.poly([P(w / 2, h + .03, -d / 2 + .06), P(w / 2, h - .03, -d / 2), P(-w / 2, h - .03, -d / 2), P(-w / 2, h + .03, -d / 2 + .06)], 'upvc', [(0, 0)] * 4, lid); bar(S, P(-w / 2 + .06, h - .02, -d / 2 - .05), P(w / 2 - .06, h - .02, -d / 2 - .05), .016, 'plain', body, n=5)
    for s in (-1, 1):
        for t in ((-1, 1) if big else (-1,)): c = P(s * (w / 2 - .06), .1, t * (d / 2 - .1)); bar(S, c - F.U * .03 * s, c + F.U * .03 * s, .1, 'plain', BLACK, n=8, caps=True)
    b.solid(x, z, w, d, h, ry)
def litter(b, x, z, ry=0.0):
    S = b.S; bar(S, v3(x, 0, z), v3(x, .82, z), .24, 'plain', ANTH, n=10 if not S.far else 6); (lathe(S, (x, 0, z), [(.255, .8), (.265, .84), (.265, .88), (.1, 1.02), (0, 1.03)], 'plain', dim(ANTH, .8), n=10), bar(S, v3(x, .5, z), v3(x, .54, z), .245, 'plain', TURQ, n=10)) if not S.far else None; b.solid(x, z, .5, .5, 1.0)
def noticeboard(b, x, z, ry=0.0, w=1.3, h=.95):
    """a glazed noticeboard on two posts: cards and pictures, no words"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); y = .85; [bar(S, F.p(s * (w / 2 + .03), 0, 0), F.p(s * (w / 2 + .03), y + h + .22, 0), .04, 'plain', ANTH, caps=True) for s in (-1, 1)]; F.box(-w / 2, w / 2, y, y + h, -.035, .035, 'plain', ANTH, faces='flrktb'); F.sign(-w / 2 + .05, w / 2 - .05, y + .05, y + h - .05, .047, 'board'); b.solid(x, z, w + .15, .12, y + h, ry)
    if not S.far: P = F.p; a = [P(-w / 2 - .12, y + h + .12, .17), P(w / 2 + .12, y + h + .12, .17), P(w / 2 + .12, y + h + .24, 0), P(-w / 2 - .12, y + h + .24, 0)]; S.poly(a, 'plain', [(0, 0)] * 4, dim(ANTH, .9)); c = [P(w / 2 + .12, y + h + .12, -.17), P(-w / 2 - .12, y + h + .12, -.17), P(-w / 2 - .12, y + h + .24, 0), P(w / 2 + .12, y + h + .24, 0)]; S.poly(c, 'plain', [(0, 0)] * 4, dim(ANTH, .9)); S.poly([a[1], a[0], c[1], c[0]], 'plain', [(0, 0)] * 4, dim(ANTH, .7), n=-UP)
def flagpole(b, x, z, h, name, ry=0.0, w=1.5, k=.66, seed=0):
    """a white pole with a flag out in the breeze (both its faces off the sheet)"""
    S = b.S; c = v3(x, 0, z); bar(S, c, c + UP * h, .055, 'plain', (.86,) * 3, n=8 if not S.far else 4, r1=.03); (ball(S, c + UP * (h + .05), .07, GOLD, METAL, n=1), bar(S, c, c + UP * .06, .16, 'plain', GREY, n=8, caps=True), bar(S, c + v3(.07, 1.0, 0), c + v3(.07, h - .1, 0), .004, 'plain', (.8,) * 3, n=3)) if not S.far else None
    u = v3(math.cos(ry), 0, -math.sin(ry)); n = 8 if not S.far else 3; H = w * k; q = np.cross(u, UP); y1 = h - .15; a, bb, cc, e = SHEET.get(name, (0, 0, 1, 1)); pt = lambda t: u * w * t * .96 + q * .13 * t * math.sin(t * 7.0 + seed) + UP * (-.16 * t * t); pn = lambda t: nrm(np.cross(nrm(pt(min(1, t + .02)) - pt(t - .02 if t > .02 else 0)), UP))
    for i in range(n):
        t0, t1 = i / n, (i + 1) / n; A, B = c + u * .06 + pt(t0), c + u * .06 + pt(t1); n0, n1 = pn(t0), pn(t1); P = [A + UP * (y1 - H), B + UP * (y1 - H), B + UP * y1, A + UP * y1]; U0, U1 = a + (cc - a) * t0, a + (cc - a) * t1; UV = [(U0, bb), (U1, bb), (U1, e), (U0, e)]; sh = [.86 + .14 * math.sin(t * 7 + seed + 1) for t in (t0, t1, t1, t0)]; cs = [(v,) * 3 for v in sh]; S.poly(P, 'plain', UV, WHITE, SIGN, normals=[n0, n1, n1, n0], n=n0, noao=True, tints=cs); S.poly([P[1], P[0], P[3], P[2]], 'plain', [UV[0], UV[1], UV[2], UV[3]] if 0 else [(a + (cc - a) * (1 - t1), bb), (a + (cc - a) * (1 - t0), bb), (a + (cc - a) * (1 - t0), e), (a + (cc - a) * (1 - t1), e)], WHITE, SIGN, normals=[-n1, -n0, -n0, -n1], n=-n0, noao=True, tints=[cs[1], cs[0], cs[3], cs[2]])
    b.solid(x, z, .2, .2, h)
def post_sign(b, x, z, ry, name, w, h, y=1.2, posts=2, back=ANTH, tint=ANTH, both=False, round_=False):
    """a sign on a post or two"""
    S = b.S; F = Face(S, v3(x, 0, z), v3(math.cos(ry), 0, -math.sin(ry))); us = (0,) if posts == 1 else (-w / 2 + .08, w / 2 - .08); [bar(S, F.p(u, 0, -.045), F.p(u, y + h + (.05 if posts == 1 else .1), -.045), .032, 'plain', tint, caps=True) for u in us]
    if round_:
        n = 20 if not S.far else 10; c = y + h / 2; C = [(math.cos(2 * math.pi * i / n) * w / 2, c + math.sin(2 * math.pi * i / n) * w / 2) for i in range(n)]; a, bb, cc, e = SHEET.get(name, (0, 0, 1, 1)); S.poly([F.p(u, yy, .012) for u, yy in C], 'plain', [(a + (cc - a) * (.5 + u / w), bb + (e - bb) * (.5 + (yy - c) / w)) for u, yy in C], WHITE, SIGN, F.n); S.poly([F.p(u, yy, -.012) for u, yy in C][::-1], 'plain', [(0, 0)] * n, lin('9a9c9e'), OWN, -F.n)
    else: F.box(-w / 2, w / 2, y, y + h, -.015, .015, 'plain', back, faces='flrktb'); F.sign(-w / 2 + .02, w / 2 - .02, y + .02, y + h - .02, .027, name); (Face(S, F.p(0, 0, 0), -F.U).sign(-w / 2 + .02, w / 2 - .02, y + .02, y + h - .02, .027, name) if both else None)
    b.solid(x, z, w if posts > 1 else .15, .15, y + h, ry)
def bollard(b, x, z, h=.85, lit=True):
    S = b.S; bar(S, v3(x, 0, z), v3(x, h, z), .07, 'plain', ANTH, n=8 if not S.far else 4, caps=True); (bar(S, v3(x, h - .2, z), v3(x, h - .1, z), .073, 'plain', lin('fff0cc'), GLOW, 8) if lit and not S.far else None); b.solid(x, z, .18, .18, h)
def tudor(F, top, y0, studs=.58, w=.15, d=.045, tint=OAK, brace=True, collar=None, keep=None):
    """black timbers over the gable's white wall: top: the wall's outline [(u, y)...] left to right; keep: a sign's place (u0, u1, y0, y1) no timber crosses"""
    f = lambda u: next(p[1] + (q[1] - p[1]) * (u - p[0]) / (q[0] - p[0]) for p, q in zip(top, top[1:]) if p[0] - 1e-6 <= u <= q[0] + 1e-6); a, b = top[0][0], top[-1][0]; m = (a + b) / 2; ya = max(y for _, y in top); far = F.S.far; d = .05 if far else d; e = .0 if not far else .03
    F.beam((a, y0 + w * .55), (b, y0 + w * .55), w * 1.15, e, d + .012, tint=tint); n = max(1, int((b - a) / 2 / studs)); us = [m + studs * i for i in range(-n, n + 1) if a + .12 < m + studs * i < b - .12]; cy = collar or 0
    if collar: hw = (ya - collar) / ((ya - f(a)) / (m - a)) if f(a) < collar else (m - a); F.beam((m - hw + .1, collar), (m + hw - .1, collar), w, e, d + .008, tint=tint)
    for u in us:
        t = f(u) - .06 - abs(top[0][1] - top[1][1]) / (top[1][0] - top[0][0]) * w / 2; lo = y0 + w
        if keep and keep[0] - w / 2 < u < keep[1] + w / 2: (F.beam((u, lo), (u, keep[2]), w * .85, e, d, tint=tint) if keep[2] - lo > .12 else None); lo = keep[3]
        if t - lo > .1: F.beam((u, lo), (u, t), w * .85, e, d, tint=tint)
    if brace:
        for s in (-1, 1):
            q = [(m + s * (m - a) * .93, y0 + w * .8), (m + s * (m - a) * .60, y0 + (f(m + (m - a) * .60) - y0) * .52), (m + s * (m - a) * .43, f(m + (m - a) * .43) - .22)]
            if far: F.beam(q[0], q[2], w * .8, e, d + .003, tint=tint); continue
            for i in range(2): F.beam(*((q[i], q[i + 1])), w * .85, e, d + .003 + .001 * i, tint=tint)
def chimney(S, x, z, y0, y1, w=.9, d=.62, pots=2):
    F = Face(S, v3(x, 0, z), (1, 0, 0)); F.box(-w / 2, w / 2, y0, y1, -d / 2, d / 2, 'brick', BRICK, faces='flrk')
    if S.far: F.box(-w / 2, w / 2, y1, y1, -d / 2, d / 2, 'plain', dim(GREY, .6), faces='t'); return
    [F.box(-w / 2 - e, w / 2 + e, a, c, -d / 2 - e, d / 2 + e, 'brick', dim(BRICK, .92), faces='flrktb') for e, a, c in ((.035, y1 - .26, y1 - .18), (.06, y1 - .18, y1 - .06))]; F.box(-w / 2, w / 2, y1 - .06, y1 + .04, -d / 2, d / 2, 'render', dim(STONE, .75), faces='flrkt'); [lathe(S, v3(x + (i - (pots - 1) / 2) * .4, 0, z), [(.13, y1 + .02), (.115, y1 + .3), (.14, y1 + .32), (.14, y1 + .38), (.1, y1 + .38), (.0, y1 + .3)], 'plain', lin('b4653e'), n=10) for i in range(pots)]; F.box(-w / 2 - .1, w / 2 + .1, y0, y0 + .02, -d / 2 - .12, d / 2 + .12, 'plain', LEAD, faces='flrkt')
