import re
def ed(f, L):
    t=open(f).read()
    for a,b in L:
        assert t.count(a)>=1,(f,a[:110]); t=t.replace(a,b)
    open(f,'w').write(t)
def cut(f, a, b, new):
    t=open(f).read(); i=t.index(a); j=t.index(b,i); open(f,'w').write(t[:i]+new+t[j:])
f='tinsel.py'
cut(f,'# BOTTLE GREEN','from kit import','''# SLATE GREY AND SILVER: a climber's suit, made up all over of small raised panels with a finer pattern woven into every one; a smooth silver-grey yoke and collar; round steel goggles pushed up in his hair (his face is always in full
# view); a reel of strong grey cord round each wrist; and red gloves, with raised silver ridges to grip with and a line of coiled rope round the back
''')
ed(f,[("GREEN, DEEP, LEAF, SILVER, PALE, COPPER, GLASS = '#0f4a32', '#092c1f', '#287250', '#c3ccd2', '#e9eff3', '#c87a42', '#5b3a22'","SLATE, DEEP, LEAF, SILVER, PALE, STEEL, STRAP, RED = '#414c57', '#20272e', '#64717d', '#c3ccd2', '#e9eff3', '#bcc6ce', '#2b333b', '#b01e28'"),
 ("def lattice(a, w=0.046, h=0.062, k=1.0, u0=0.5, base=GREEN, puff=0.0042, stud=True):      # quilted: diamonds puffed up between two ways of silver stitching, a little silver bead at each crossing, and a finer pattern woven in each","def lattice(a, w=0.046, h=0.062, k=1.0, u0=0.5, base=SLATE, puff=0.0034):      # small raised panels, a dark join between them, and a finer pattern woven into each"),
 (" a.paint(LEAF, sm(0.25, 0.6, g) * 0.42 * sm(0.10, 0.18, r));"," a.paint(LEAF, sm(0.25, 0.6, g) * 0.40 * sm(0.10, 0.18, r));"),
 ("# (the weave: diamonds in diamonds, a cross-hatch of two greens, a silver thread round the third one in)","# (the weave: one shape inside another, a cross-hatch of two greys, a silver thread round the third one in)")])
cut(f,"    al = a.T * 1.2; a.stitch(d, al, PALE","    return dp, dq","    m = 1 - sm(0.0011, 0.0019, d); a.paint(DEEP, m); a.gloss(0.12, m); a.bump(-0.0012 * np.exp(-(d / 0.0018) ** 2) * k); e2 = np.exp(-((d - 0.0036) / 0.0009) ** 2); a.lit(1 + 0.28 * e2); a.bump(0.0004 * e2 * k)\n")
# his body: the yoke's edge plain and curved, no zigzag
cut(f,"        lattice(a); Y = a.X[..., 1]; vb = a.vat(1.315)","        stamp(a, 'badge_tinsel.png'","""        lattice(a); Y = a.X[..., 1]; vb = a.vat(1.315); cv = lambda u: 1.446 - 0.014 * np.cos((u - 0.5) * 4 * np.pi); d = Y - cv(a.U)
        for o, w, c in ((-0.016, 0.0034, PALE), (-0.026, 0.0016, SILVER)): m = 1 - sm(w - 0.0005, w + 0.0005, np.abs(d - o)); a.lit(0.7, np.exp(-((np.abs(d - o) - w) / 0.0016) ** 2) * 0.6); a.paint(c, m); a.gloss(0.6, m, 1); a.bump(0.0009 * m)
        y = sm(-0.0008, 0.0008, d); q = np.abs((d / 0.0135) % 1 - 0.5) * 2; gr = 1 - sm(0.10, 0.22, 1 - q); a.lit(0.55, np.exp(-(d / 0.003) ** 2) * (d < 0) * 0.9); a.paint('#8d98a2', y); a.hgt *= 1 - y; a.gloss(0.40, y, 1); a.bump((0.0018 - 0.0007 * gr) * y); a.lit(1 - 0.30 * gr, y); a.piping([(k / 28, a.vat(cv(k / 28), min(0.999, k / 28))) for k in range(29)], PALE, 0.0026, shine=0.8, metal=1)
""")
ed(f,[("# ---- his body: quilted; a silver yoke over the shoulders with a zigzag edge; his badge","# ---- his body: panels; a smooth grey yoke over the shoulders, fine lines cut in it; his badge")])
# the sleeves: straight bars
cut(f,"        for x0, amp in ((0.268, 0.026),):","    for sd in 'LR': S.add('sleeve' + sd","""        y = x - 0.268; band = 1 - sm(0.034, 0.035, np.abs(y)); a.paint(DEEP, band); a.hgt *= 1 - 0.8 * band; a.gloss(0.2, band, 0)      # (a band round the top of his arm: a row of slanted silver bars between two lines)
        t = np.abs(((a.U * 26 + y / 0.045) % 1) - 0.5); m = (1 - sm(0.20, 0.24, t)) * (1 - sm(0.0145, 0.0152, np.abs(y))); a.paint(SILVER, m); a.gloss(0.5, m, 1); a.bump(0.0010 * m)
        for s in (-1, 1): m = 1 - sm(0.0014, 0.0020, np.abs(y - s * 0.0225)); a.paint(PALE, m); a.gloss(0.7, m, 1); a.bump(0.0007 * m)
        for s in (-1, 1): d = np.abs(y - s * 0.035); a.lit(0.6, np.exp(-(d / 0.004) ** 2) * 0.6); m = 1 - sm(0.0024, 0.003, d); a.paint(PALE, m); a.gloss(0.75, m, 1); a.bump(0.0018 * m)
""")
# the bracer and the reel: cord
cut(f,"    def dbr(a):","    ax, c, _ = armaxis(B, 'L')","    def dbr(a): a.paint('#97a2ab'); sh = a.col.shape[:2]; a.lit(1 + 0.05 * fbm(sh, 0.02 / a.px, 5)); a.gloss(0.55, 1.0, 1); x = np.abs(a.X[..., 0]); m = sm(0.622, 0.624, x) * (1 - sm(0.676, 0.678, x)); a.paint(SLATE, m); a.gloss(0.35, m, 0); a.bump(-0.0010 * m); t = np.abs((a.U * 9) % 1 - 0.5); b = (1 - sm(0.30, 0.32, t)) * (1 - sm(0.0165, 0.0175, np.abs(x - 0.650))); a.paint(SILVER, b); a.gloss(0.6, b, 1); a.bump(0.0022 * b); a.lit(0.6, np.exp(-((np.abs(x - 0.65) - 0.0185) / 0.0015) ** 2) * m * 0.6); [a.lit(0.6, np.exp(-((x - k) / 0.002) ** 2)) for k in (0.618, 0.682)]\n")
ed(f,[("# ---- a silver bracer, and the reel on it: a spool of tinsel round his wrist between two silver rims","# ---- a steel bracer, and the reel on it: a spool of strong grey cord round his wrist between two steel rims"),
 ("pf = [rim(-0.0215, 1), rim(0.0215, -1)[::1]]; rng = np.random.default_rng(4); out = []","pf = [rim(-0.0215, 1), rim(0.0215, -1)[::1]]")])
cut(f,"        tp = np.array([[-0.0185, 0.050]","        T = lathe(at, axis, np.c_[tp","        tp = WOUND; jag = np.zeros((len(tp), nu + 1))\n")
cut(f,"    def dt(a):      # (tinsel:","    for sd in 'LR':\n        sg = 1","""    def dt(a, at=mid, ax=D):      # (cord, wound on side by side: five turns of it, each one's twist showing)
        p = (((a.X - at) @ unit(ax)) + 0.0185) / 0.0074; f = np.abs(p % 1 - 0.5) * 2; h = np.sqrt(np.clip(1 - f * f, 0, 1)); s = a.U * 34 + (p % 1) * 0.85; t = np.abs(np.sin(np.pi * s)); sh = a.col.shape[:2]; a.paint('#a9b3bb'); a.gloss(0.16); a.lit(0.42 + 0.62 * h); a.lit(0.72 + 0.34 * t ** 0.7); a.bump(0.0016 * h + 0.0009 * t * h); a.lit(1 + 0.06 * noise(sh, 1.3, 6)); a.paint(PALE, 0.35 * sm(0.75, 1.0, t) * sm(0.5, 0.9, h))
""")
ed(f,[("a.paint('#123f2c', h)","a.paint('#1b2127', h)"),
 ("def make(B):","WOUND = np.array([[-0.0185, 0.050]] + [[-0.0148 + 0.0074 * i + o, r] for i in range(5) for o, r in ((-0.0036, 0.0592), (-0.0016, 0.0640), (0.0016, 0.0640))] + [[0.0185, 0.0592], [0.0186, 0.050]])\ndef make(B):")])
# the collar: a plain funnel
ed(f,[("rr = r + 0.0036 * np.cos(q * 18) * sm(1.55, 1.575, y);","rr = r + 0 * q;"),("# ---- the collar: a crimped silver band stood up round his neck, as a bauble's cap is, with a green cord round the foot of it","# ---- the collar: a plain grey funnel round his neck, a steel edge to it")])
cut(f,"    def dc(a): silver(a, 9,","    S.add('collar'","    def dc(a): a.leather(SLATE, 9, grain=0.4, shine=0.30, worn=0.2, crease=0.4); a.piping([(0, 0.13), (1, 0.13)], PALE, 0.0026, shine=0.7, metal=1); a.piping([(0, 0.60), (1, 0.60)], SILVER, 0.0030, shine=0.7, metal=1); [a.seam([(0, v), (1, v)], None, k=0.5) for v in (0.28, 0.43)]; a.lit(0.55, np.exp(-((a.V - 0.06) / 0.03) ** 2))\n")
# his legs: a stripe of bars
cut(f,"z = (np.abs((a.T / 0.036) % 1 - 0.5) * 2 - 0.5) * 0.026","        for s in (-1, 1): d = np.abs(x - s * 0.0275)","t = np.abs(((a.T + x * 0.8) / 0.021) % 1 - 0.5); m = (1 - sm(0.20, 0.24, t)) * (1 - sm(0.0145, 0.0152, np.abs(x))) * band; a.paint(SILVER, m); a.gloss(0.5, m, 1); a.bump(0.0010 * m)\n")
ed(f,[("# ---- his legs: quilted, a silver zigzag down the outside","# ---- his legs: panels, a stripe of slanted silver bars down the outside")])
# belt and buckle
cut(f,"        z = np.abs((a.U * 48) % 1 - 0.5) * 2; d = np.abs((a.V - 0.5)","    fz = beltband","        m = (1 - sm(0.27, 0.30, np.abs((a.U * 44) % 1 - 0.5))) * (1 - sm(0.0068, 0.0074, np.abs((a.V - 0.5) * a.long))); a.paint(SILVER, m); a.gloss(0.6, m, 1); a.bump(0.0012 * m)\n")
cut(f,"    def dbk(a):","    S.add('buckle'","    def dbk(a): silver(a, 12, PALE, 0.82); fl = np.sin(a.U * 2 * np.pi * 40); X, Y = a.X[..., 0], a.X[..., 1] - 1.002; r = np.hypot(X, Y); m = sm(0.027, 0.0285, r) * (1 - sm(0.0355, 0.0365, r)); a.bump(0.0008 * fl * m); a.lit(1 + 0.18 * fl, m); k = 1 - sm(0.0255, 0.0262, r); a.paint(DEEP, k); a.gloss(0.9, k, 0); e = np.abs(X) / 0.0165 + np.abs(Y) / 0.0205; w = (1 - sm(0.97, 1.03, e)) * sm(0.60, 0.66, e) + (1 - sm(0.30, 0.36, e)); a.paint(PALE, w); a.gloss(0.7, w, 1); a.lit(0.6, np.exp(-((r - 0.0265) / 0.0015) ** 2))\n")
t=open(f).read(); i=t.index("; ring = tube(np.stack([0.0095"); j=t.index("\n",i); t=t[:i]+t[j:]; open(f,'w').write(t)
ed(f,[("# ---- the belt: dark green leather, silver edges, a round silver buckle with a loop on top: a bauble's cap again","# ---- the belt: dark leather, silver edges, a round steel buckle")])
# boots
ed(f,[("# ---- the boots: silver leather, a green zigzag round the top, green soles","# ---- the boots: grey leather, two silver lines round the top, dark soles"),("silver(a, 25, '#b4bec5', 0.36); a.gloss(0.36, 1.0, 1);","a.leather('#5c6772', 25, grain=0.5, shine=0.40, worn=0.3, crease=0.4);"),
 ("m, _ = zig(a, y, c, 0.0026, 0.020, 8, o); m = m * band;","m = (1 - sm(0.0024, 0.0030, np.abs(y - o))) * band;")])
t=open(f).read(); t=t.replace("'#17603f', m); a.gloss(0.45, m, 0); a.bump(0.0018 * m)","DEEP, m); a.gloss(0.45, m, 0); a.bump(0.0018 * m)").replace("a.paint('#0c3022', sole)","a.paint('#14181c', sole)").replace("a.paint('#17603f', toe)","a.paint('#2b333b', toe)"); open(f,'w').write(t)
# ================= the gloves: red
cut(f,"    # ---- the gloves: silver, green in the palms","    gloves(S, B, dg); goggles","""    # ---- the gloves: red leather; raised silver ridges in the palm to grip with, a coil of rope on the back
    def dg(a, back):
        a.leather(RED, 35, grain=0.3, shine=0.34, crease=0.5, worn=0.2); sg = np.sign(a.X[0, -1, 0] - a.X[0, 0, 0])
        if back: u, v = (0.803 - a.X[0, 0, 0]) / (a.X[0, -1, 0] - a.X[0, 0, 0]), 0.52; w, l = a.here(u, v); coil(a, (a.U - u) * w, (a.V - v) * l, 0.034, 0.024)
        else: x = a.X[..., 0]; m = 1 - sm(0.17, 0.21, np.abs((x / 0.0125) % 1 - 0.5)); m = m * sm(0.768, 0.772, x); a.paint(SILVER, m); a.gloss(0.45, m, 1); a.bump(0.0012 * m)
""")
ed(f,[("def neckish(B, p, w)","""def coil(a, X, Y, rx, ry, m=1.0, w=0.0021, tail=None):      # a coil of rope lying on something: two and a bit turns of it, one inside another, and the end of it going off
    def rope(d, s): k = (1 - sm(w * 0.9, w * 1.12, d)) * m; h = np.sqrt(np.clip(1 - (d / w) ** 2, 0, 1)); a.lit(0.5, np.exp(-((d - w * 1.25) / (w * 0.45)) ** 2) * m * 0.8); a.paint(SILVER, k); a.gloss(0.35, k, 1); t = np.abs(np.sin(np.pi * s / (w * 1.9))); a.lit(0.55 + 0.5 * t, k); a.bump((w * 0.75 * h + w * 0.2 * t) * k)
    th = np.arctan2(Y / ry, X / rx); r = np.hypot(X / rx, Y / ry); R = (rx + ry) / 2
    if tail is not None: rope(*tail)
    for k, z in ((0.62, 0.3), (0.81, 0.1), (1.0, 0.0)): rope(np.abs(r - k) * np.hypot(X, Y) / np.maximum(r, 1e-6), th * R * k + z + (r - k) * R * 0.7)
def neckish(B, p, w)"""),("a.leather(GLASS, 91, shine=0.35)","a.leather(STRAP, 91, shine=0.35)"),("a.S, '#e3c493', 0.0, thick","a.S, SILVER, 0.0, thick"),("a.brass(COPPER, 1.0, 0.72)","a.brass(STEEL, 1.0, 0.72)"),("a.brass(COPPER, 1.0, 0.75)","a.brass(STEEL, 1.0, 0.75)"),("a.paint('#20362f', g)","a.paint('#1c252d', g)"),("a.paint('#5e9b86', g * 0.5","a.paint('#7f97aa', g * 0.5"),("two round copper cups with dark glass","two round steel cups with dark glass"),("def goggles(S, B):      # up on his forehead, above his eyebrows","def goggles(S, B):      # up in his hair, well above his eyebrows")])
cut(f,"    a = HandArt(820); a.leather('#14573b'","    S.extra['hand'] = a; S.meta['hand']","""    a = HandArt(820); a.leather(RED, 55, grain=0.25, shine=0.34, crease=0.5, worn=0.2); back = seams(a, dart=False, thread='#f0d9d6'); J = a.J; wr = J['wrist']; f0 = a.fid
    # (to grip with: raised silver ridges across the palm, and across the inside of each finger between its joints)
    pal = ndi.gaussian_filter(((1 - back) * (a.along > 0.020)).astype(float), 1.2); c = np.where(f0 > 0, a.ft + 0.0010, a.along); fl = np.where(f0 > 0, a.ft > 0.004, (a.along < a.knuck * 0.96)); wide = np.where(f0 >= 0, 1 - sm(0.95, 1.15, np.abs(a.fa) - np.pi / 2 + 0.0 if False else np.pi - np.abs(a.fa)), 1.0); g = (1 - sm(0.17, 0.21, np.abs((c / 0.0075) % 1 - 0.5))) * pal * fl * wide; a.lit(0.72, np.exp(-((np.abs((c / 0.0075) % 1 - 0.5) - 0.23) / 0.05) ** 2) * pal * fl * wide * 0.8); a.paint(SILVER, g); a.gloss(0.45, g, 1); a.bump(0.0009 * g)
    # (on the back: a coil of rope, its end going round the wrist's side; two raised silver bars on each finger)
    k = J['middle-finger-phalanx-proximal']; c0 = mix(k, wr, 0.47); d0 = unit(k - wr); e0 = np.array([0, 1., 0]); e0 = unit(e0 - d0 * (e0 @ d0)); X, Y = (a.X - c0) @ e0, (a.X - c0) @ d0; tx = 0.0245 + 0 * Y; inn = (Y < 0.0) & (Y > -0.060); coil(a, X, Y, 0.0245, 0.0265, m=back * (a.along > 0.012), w=0.00195, tail=(np.where(inn, np.abs(X - tx + 0.05 * np.minimum(0, Y + 0.012) * -1.0 * 0), 9.0), Y))
    fm = (a.fid > 0) * a.isback
    for t0 in (0.017, 0.0235): q = (1 - sm(0.0011, 0.0016, np.abs(a.ft - t0))) * (1 - sm(0.75, 0.9, np.abs(a.fa))) * fm; a.paint(SILVER, q); a.gloss(0.5, q, 1); a.bump(0.0008 * q)
    y = a.along; m = 1 - sm(0.010, 0.011, y); a.paint(PALE, m); a.gloss(0.6, m, 1); a.lit(0.6, np.exp(-((y - 0.011) / 0.0016) ** 2) * 0.8)
""")
cut(f,"    rng = np.random.default_rng(4); tp = np.array([[-0.0185","P = c[:, None] + (P - c[:, None])","    tp = WOUND; P = spool((np.c_[tp[:, 0], np.ones(len(tp))], 48)); c = at + d * tp[:, :1]; jag = np.zeros((len(tp), 49)); ")
t=open(f).read(); print([l.strip()[:140] for l in t.split('\n') if re.search(r'GREEN|COPPER|GLASS|bauble|tinsel[^.]|zig|green|#1[0-9]5|#0f4a|#17',l)])
