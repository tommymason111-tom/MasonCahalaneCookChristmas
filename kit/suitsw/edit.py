f='tools/suits/tinsel.py'; t=open(f).read()
def r(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:110]); t=t.replace(a,b)
r("""a reel of strong grey cord round each wrist; and red gloves, with raised silver ridges to grip with and a line of coiled rope round the back
""","""a reel of strong grey cord round each wrist; and gloves to climb in: deep red, dark steel panels over the knuckles, a few fine dark ridges by the joints, small raised dots in the palm
# and on the fingertips to grip with, and a coil of cord on the back. (Nothing pale on them, and nothing evenly striped: that was a stick of rock from an arm's length away)
""")
r("STRAP, RED = '#414c57', '#20272e', '#64717d', '#c3ccd2', '#e9eff3', '#bcc6ce', '#2b333b', '#b01e28'","STRAP, RED, OX, GRIP, CORD = '#414c57', '#20272e', '#64717d', '#c3ccd2', '#e9eff3', '#bcc6ce', '#2b333b', '#98141f', '#5c0d15', '#39424b', '#6d7780'")
# the arm's band, the leg's stripe: plain dark, finely ribbed, a thin steel edge
i=t.index("        t = np.abs(((a.U * 26 + y / 0.045) % 1) - 0.5);"); j=t.index("    for sd in 'LR': S.add('sleeve' + sd",i)
t=t[:i]+"""        rib = np.sin(y / 0.0034 * 2 * np.pi); a.lit(1 + 0.10 * rib, band); a.bump(0.0003 * rib * band)
        for o in (-0.0118, 0.0070): m = 1 - sm(0.0009, 0.0014, np.abs(y - o)); a.paint(CORD, m); a.gloss(0.5, m, 1); a.bump(0.0006 * m)
        for s in (-1, 1): d = np.abs(y - s * 0.035); a.lit(0.6, np.exp(-(d / 0.004) ** 2) * 0.6); m = 1 - sm(0.0016, 0.0022, d); a.paint(CORD, m); a.gloss(0.6, m, 1); a.bump(0.0014 * m)
"""+t[j:]
r("# (a band round the top of his arm: a row of slanted silver bars between two lines)","# (a band round the top of his arm: dark, finely ribbed, two thin steel lines in it)")
r("# ---- his legs: panels, a stripe of slanted silver bars down the outside","# ---- his legs: panels, a plain dark ribbed stripe down the outside")
i=t.index(" t = np.abs(((a.T + x * 0.8) / 0.021) % 1 - 0.5);"); j=t.index("\n",i); t=t[:i]+" rib = np.sin(x / 0.0044 * 2 * np.pi); a.lit(1 + 0.10 * rib, band); a.bump(0.0003 * rib * band)"+t[j:]
r("m = 1 - sm(0.0018, 0.0024, d); a.paint(PALE, m); a.gloss(0.7, m, 1); a.bump(0.0014 * m)","m = 1 - sm(0.0013, 0.0019, d); a.paint(CORD, m); a.gloss(0.6, m, 1); a.bump(0.0012 * m)")
# the bracer and the cord: steel, not white
r("a.paint(SILVER, b); a.gloss(0.6, b, 1); a.bump(0.0022 * b);","a.paint(CORD, b); a.gloss(0.5, b, 1); a.bump(0.0022 * b);")
r("def dbr(a): a.paint('#97a2ab');","def dbr(a): a.paint('#6f7982');")
r("def dr(a): silver(a, 8, PALE, 0.8);","def dr(a): silver(a, 8, '#8f99a2', 0.7);")
r("a.paint('#a9b3bb'); a.gloss(0.16); a.lit(0.42 + 0.62 * h);","a.paint(CORD); a.gloss(0.16); a.lit(0.42 + 0.62 * h);")
r("a.paint(PALE, 0.35 * sm(0.75, 1.0, t) * sm(0.5, 0.9, h))","a.paint(SILVER, 0.22 * sm(0.75, 1.0, t) * sm(0.5, 0.9, h))")
# the gloves other people see
i=t.index("    # ---- the gloves: red leather;"); j=t.index("    gloves(S, B, dg); goggles(S, B)")
t=t[:i]+"""    # ---- the gloves, as everybody else sees them: the same as your own (fp), as near as they can be at this size. (Jimmy's hand laid out flat: x down his arm, z across it. Each finger: the middle of it, and its tip)
    FG = ((0.013, 0.922), (0.049, 0.946), (0.082, 0.962), (0.117, 0.931)); KN = 0.857
    def dg(a, back):
        a.leather(RED, 35, grain=0.4, shine=0.22, crease=0.5, worn=0.10); x, z = a.X[..., 0], a.X[..., 2]
        if back:
            u, v = (0.803 - a.X[0, 0, 0]) / (a.X[0, -1, 0] - a.X[0, 0, 0]), 0.52; w, l = a.here(u, v); coil(a, (a.U - u) * w, (a.V - v) * l, 0.026, 0.019, w=0.0017)
            for c, e in FG: panel(a, x - KN, z - c, 0.0085, 0.0085, 0.004); panel(a, x - KN - 0.45 * (e - KN), z - c, 0.0055, 0.0065, 0.003)
        else:
            for cx, cz, hx, hz in ((0.838, 0.062, 0.0085, 0.052), (0.790, 0.028, 0.017, 0.018), (0.792, 0.078, 0.018, 0.016)): grip(a, x - cx, z - cz, hx, hz, 0.007, 0.0040)
            for q, w in ((0.8165, 0.0007), (0.8215, 0.0005)): ridge(a, x - q + 0.9 * (z - 0.06) ** 2 / 0.12, w, 1 - sm(0.040, 0.044, np.abs(z - 0.060)))
            for c, e in FG:
                L = e - KN; m = 1 - sm(0.0085, 0.0100, np.abs(z - c)); grip(a, x - (e - 0.09 * L), z - c, 0.11 * L, 0.0095, 0.005, 0.0030)
                for q, w in ((0.29, 0.0006), (0.37, 0.0005), (0.52, 0.0006), (0.70, 0.0005)): ridge(a, x - KN - q * L, w, m)
"""+t[j:]
# helpers, and the coil's colour
r("def coil(a, X, Y, rx, ry, m=1.0, w=0.0021, tail=None):","""def ridge(a, d, w, m=1.0):      # a fine dark ridge: d how far off the middle of it, w half as wide as it is
    d = np.abs(d); e = max(w * 0.35, a.res * 0.5); a.lit(0.62, np.exp(-((d - w * 1.9) / (w * 0.9)) ** 2) * m * 0.8); k = (1 - sm(w, w + 2 * e, d)) * m; a.paint(GRIP, k); a.gloss(0.35, k, 0.4); a.bump(0.0007 * k)
def rbox(p, q, hp, hq, r): p, q = np.abs(p) - (hp - r), np.abs(q) - (hq - r); return np.hypot(np.maximum(p, 0), np.maximum(q, 0)) + np.minimum(np.maximum(p, q), 0) - r      # (how far outside a box with round corners)
def dots(p, q, gap): row = np.round(q / (gap * 0.866)); u = p / gap + 0.5 * (row % 2); return np.hypot((u - np.round(u)) * gap, q - row * gap * 0.866)
def panel(a, p, q, hp, hq, r, m=1.0):      # a dark steel panel let into the back of it: standing up a little, its edge turned in, two fine lines across it that aren't the same distance from its middle
    d = rbox(p, q, hp, hq, r); e = a.res * 0.7; a.lit(0.55, np.exp(-(np.maximum(d, 0) / 0.0011) ** 2) * m * (d > 0)); k = (1 - sm(-e, e, d)) * m; a.paint(GRIP, k); a.gloss(0.42, k, 0.5); a.bump(0.0014 * np.sqrt(np.clip(-d / 0.0022, 0, 1)) * m); a.lit(1.28, np.exp(-((d + 0.0010) / 0.0005) ** 2) * k)
    for o in (-0.30, 0.16): g = np.exp(-((p - o * hp) / max(0.00045, e)) ** 2) * k * (d < -0.0014); a.lit(0.55, g); a.bump(-0.0007 * g)
def grip(a, p, q, hp, hq, r, gap, m=1.0, base=OX):      # a patch that holds on: darker red, a fine seam round it, small dark raised dots all over
    d = rbox(p, q, hp, hq, r); e = a.res * 0.7; k = (1 - sm(-e, e, d)) * m; a.paint(base, k * 0.85); a.lit(0.5, np.exp(-(d / 0.0006) ** 2) * m); a.bump(-0.0005 * np.exp(-(d / 0.0007) ** 2) * m); s = (1 - sm(gap * 0.25, gap * 0.25 + 2 * e, dots(p, q, gap))) * k * (d < -gap * 0.35); a.paint(GRIP, s); a.gloss(0.25, s, 0); a.bump(0.0006 * s)
def coil(a, X, Y, rx, ry, m=1.0, w=0.0021, tail=None):""")
r("a.paint(SILVER, k); a.gloss(0.35, k, 1); t = np.abs(np.sin(np.pi * s / (w * 1.9))); a.lit(0.55 + 0.5 * t, k)","a.paint('#4a545d', k); a.gloss(0.30, k, 0.5); t = np.abs(np.sin(np.pi * s / (w * 1.9))); a.lit(0.62 + 0.44 * t, k)")
r("for k, z in ((0.62, 0.3), (0.81, 0.1), (1.0, 0.0)):","for k, z in ((0.70, 0.3), (1.0, 0.0)):")
# your own
i=t.index("    a = HandArt(820); a.leather(RED, 55"); j=t.index("    S.extra['hand'] = a; S.meta['hand']")
t=t[:i]+"""    a = HandArt(820); hand(a)
"""+t[j:]
r("    J2 = J; wr = J['wrist'];","    J = a.J; wr = J['wrist'];")
r("rr = [0.030, 0.034, 0.0375, 0.0385, 0.0385, 0.0400, 0.0435, 0.0455, 0.0500, 0.0500, 0.044]; nu = 32\n    J = a.J; wr = J['wrist'];","rr = [0.030, 0.034, 0.0375, 0.0385, 0.0385, 0.0400, 0.0435, 0.0455, 0.0500, 0.0500, 0.044]; nu = 32; J = a.J; wr = J['wrist'];")
r("def fp(S, B, rim, dr, dt, dbr):","""def hand(a):      # your own glove, on the hand model's own picture
    a.leather(RED, 55, grain=0.35, shine=0.22, crease=0.5, worn=0.10); back = seams(a, dart=False, thread='#4c0a11'); J = a.J; wr = J['wrist']; f0 = a.fid; K = a.knuck; soft = lambda m, s=1.0: ndi.gaussian_filter(m.astype(float), s); pal = soft((back < 0.5) & (a.along > 0.018), 1.2)
    # (inside each finger: a few fine ridges, close by its joints and none of them the same distance apart; dots on the tip)
    names = list(FINGERS); round_ = np.pi - np.abs(a.fa); arc = 0.0020 * (1 - np.cos(round_))
    for f, n in enumerate(names):
        ch = [J[c] for c in FINGERS[n]][0 if f == 'thumb' or n == 'thumb' else 1:]; L = np.linalg.norm(np.diff(ch, axis=0), axis=1); j1, j2, end = L[0], L[0] + L[1], L.sum(); m = soft(f0 == f, 0.6) * (1 - sm(1.05, 1.20, round_)); t = a.ft + arc
        for q, w in ((j1 - 0.0118, 0.00042), (j1 - 0.0062, 0.00060), (j1 + 0.0046, 0.00050), (j2 - 0.0066, 0.00055), (j2 - 0.0034, 0.00038)): ridge(a, t - q, w, m if n != 'thumb' or q > j2 - 0.02 else 0 * m)
        mid = (j2 + 0.0030 + end + 0.0075) / 2; grip(a, a.ft - mid, np.sign(a.fa) * round_ * np.maximum(a.fr, 0.004), (end + 0.0075 - j2 - 0.0030) / 2, 0.0088, 0.0045, 0.0023, soft(f0 == f, 0.6))
        # (over its knuckles, on the back: a panel on the big one, a smaller one on the next)
        for q, (hp, hq, rr) in ((0 if n != 'thumb' else 1, (0.0088, 0.0066, 0.0032)), (1 if n != 'thumb' else 2, (0.0054, 0.0050, 0.0024))):
            o = ch[q]; d = unit(ch[q + 1] - ch[max(0, q - 1)]) if q else unit(unit(ch[1] - ch[0]) + unit(o - wr)); bk = np.array([-1., 0, 0]) if n != 'thumb' else unit(np.array([-0.55, 0.75, 0.3])); bk = unit(bk - d * (bk @ d)); s = np.cross(d, bk); v = a.X - o; near = soft((v @ bk > 0) & (np.linalg.norm(v, axis=-1) < 0.022) & ((f0 == f) | (q == 0) & (a.along > 0.045)), 0.6); panel(a, v @ d, v @ s, hp, hq, rr, near)
    # (the palm: three patches of dots, on the bar under the fingers, the heel of the hand and the ball of the thumb; two fine ridges in the crease between them)
    A, C = a.along, a.across; low = soft((f0 != 0) | (a.ft < 0.030), 0.8) * pal
    for ca, cc, ha, hc in ((0.815 * K, -0.004, 0.0088, 0.0330), (0.385 * K, -0.021, 0.0180, 0.0120), (0.400 * K, 0.0175, 0.0175, 0.0125)): grip(a, A - ca - 0.10 * np.abs(C - cc) * (ca > 0.7 * K) * -1, C - cc, ha, hc, 0.0070, 0.0030, low)
    for q, w in ((0.628, 0.00060), (0.672, 0.00042)): ridge(a, A - q * K + 2.6 * (C - 0.004) ** 2, w, low * (1 - sm(0.024, 0.028, np.abs(C - 0.001))))
    # (on the back: a coil of dark cord, its end going round the wrist's side; the cuff's edge)
    k = J['middle-finger-phalanx-proximal']; c0 = mix(k, wr, 0.50); d0 = unit(k - wr); e0 = np.array([0, 1., 0]); e0 = unit(e0 - d0 * (e0 @ d0)); X, Y = (a.X - c0) @ e0, (a.X - c0) @ d0; inn = (Y < 0.0) & (Y > -0.060); coil(a, X, Y, 0.0185, 0.0200, m=back * (A > 0.012), w=0.00150, tail=(np.where(inn, np.abs(X - 0.0185), 9.0), Y))
    m = 1 - sm(0.0095, 0.0105, A); a.paint(GRIP, m); a.gloss(0.35, m, 0.4); a.lit(0.6, np.exp(-((A - 0.0108) / 0.0014) ** 2) * 0.8); return a
def fp(S, B, rim, dr, dt, dbr):""")
open(f,'w').write(t)
