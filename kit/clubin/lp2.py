p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/tools/park/clubin_art.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("# Ten square pictures, 512 dots each","# Twelve square pictures, 512 dots each")
r("'cloth', 'boards', 'signA', 'signB', 'signC', 'signD']","'cloth', 'boards', 'carpet', 'signA', 'signB', 'signC', 'signD', 'signE']")
r("T['boards'] = pic(ramp(.55 + a, [(0, (70, 62, 56)), (.5, (166, 156, 148)), (1, (246, 238, 230))])); return T","T['boards'] = pic(ramp(.55 + a, [(0, (70, 62, 56)), (.5, (166, 156, 148)), (1, (246, 238, 230))])); T['carpet'] = carpet(rg); return T")
r('''# ---------------------------------------------------------------- handwriting''','''def carpet(rg):
    """the club carpet by the pool table, 62 cm of it: navy, a trellis of small diamonds in paler blue, a gold flower where they cross and a red bud between, all in tufts"""
    k = 2; im = Image.new('RGB', (N * k, N * k), (24, 31, 62)); d = ImageDraw.Draw(im); c = N * k // 4
    def blob(x, y, r, col):
        for ox in (-N * k, 0, N * k):
            for oy in (-N * k, 0, N * k): d.ellipse([x + ox - r, y + oy - r, x + ox + r, y + oy + r], fill=col)
    for i in range(-5, 10):
        for s_ in (1, -1):
            for w, col in ((9 * k, (17, 22, 48)), (4.6 * k, (52, 98, 152))): d.line([(i * c + s_ * -N * k, -N * k), (i * c + s_ * 2 * N * k, 2 * N * k)], fill=col, width=int(w))
    for i in range(4):
        for j in range(4):
            x, y = i * c, j * c      # (where the lines cross: a gold flower of eight petals; between: a red bud with leaves)
            if (i + j) % 1 == 0:
                blob(x, y, 15 * k, (17, 22, 48))
                for q in range(8): a = q * math.pi / 4; blob(x + math.cos(a) * 9 * k, y + math.sin(a) * 9 * k, 3.6 * k, (190, 146, 78) if q % 2 == 0 else (142, 102, 54))
                blob(x, y, 4.4 * k, (214, 190, 140))
            x += c / 2
            for a, l in ((0, 13), (math.pi / 2, 13), (math.pi, 13), (-math.pi / 2, 13)): blob(x + math.cos(a) * l * k, y + math.sin(a) * l * k, 3.0 * k, (58, 106, 156)); blob(x + math.cos(a) * l * .62 * k, y + math.sin(a) * l * .62 * k, 2.2 * k, (40, 74, 118))
            blob(x, y, 5.4 * k, (134, 34, 44)); blob(x, y, 2.4 * k, (200, 92, 84))
    a = np.asarray(im.resize((N, N), Image.LANCZOS)).astype('f8'); y, x = np.mgrid[0:N, 0:N]; tuft = np.sin(x * math.pi * 2 * 128 / N) * np.sin(y * math.pi * 2 * 128 / N + (x // 4 % 2) * math.pi); a = a * (1 + .10 * tuft[..., None] + .07 * noise(rg, 5, 5, 3)[..., None] + .13 * noise(rg, 120, 120, 2)[..., None]); return pic(a)

# ---------------------------------------------------------------- handwriting''')
r(" 'I': (.46,"," 'J': (.5, [[(.4, 1), (.4, .2), (.22, 0), (.03, .16)]]), 'I': (.46,")
r('''def art():
    T = tiles()''','''# ---- and for the left-hand side: the darts, the pool table, what's on its walls, what's in the tall fridge
def dart():
    p = Pic(200, 200, (18, 18, 20)); c = 100; k = 100 / 225.5 * .985; CR, BK, RD, GN = (232, 218, 182), (22, 22, 24), (186, 28, 34), (22, 112, 58); O = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5]; d = p.d
    for r0, a, b in ((170, RD, GN), (162, BK, CR), (107, RD, GN), (99, BK, CR)):
        for i in range(20): r1 = r0 * k; d.pieslice([(c - r1) * K, (c - r1) * K, (c + r1) * K, (c + r1) * K], -99 + i * 18, -81 + i * 18, fill=a if i % 2 == 0 else b)
    for i in range(20): t = math.radians(-99 + i * 18); p.line([(c + math.cos(t) * 16 * k, c + math.sin(t) * 16 * k), (c + math.cos(t) * 172 * k, c + math.sin(t) * 172 * k)], (170, 172, 176), .7)
    for r0 in (170, 162, 107, 99): r1 = r0 * k; d.ellipse([(c - r1) * K, (c - r1) * K, (c + r1) * K, (c + r1) * K], outline=(170, 172, 176), width=3)
    p.blob(c, c, 15.9 * k, 15.9 * k, GN); p.blob(c, c, 7 * k, 7 * k, RD)
    for i, n in enumerate(O): t = math.radians(-90 + i * 18); p.type(str(n), c + math.cos(t) * 196 * k, c + math.sin(t) * 196 * k, 15, (226, 226, 222), style='SemiBold')
    return p.done()
def ladder():
    p = Pic(150, 200, (34, 38, 42)); W, G = (222, 226, 222), (120, 206, 226); p.write('POOL', 14, 28, 20, G, 2.1); p.write('LADDER', 68, 28, 20, G, 2.1, to=138); p.line([(12, 35), (138, 33)], LIME, 2)
    for i, t in enumerate(('Joan', 'Ron', 'Maureen', 'Derek', 'Sheila', 'Ken')): y = 58 + i * 19; p.write(str(i + 1), 14, y, 15, (240, 160, 110), 1.7); p.write(t, 34, y, 15, W, 1.7, jit=.4, seed=i)
    p.write('6', 122, 58, 15, G, 1.7); p.write('4', 122, 77, 15, G, 1.7); p.write('4', 122, 96, 15, G, 1.7); p.write('3', 122, 115, 15, G, 1.7); p.write('1', 122, 134, 15, G, 1.7); p.write('1', 122, 153, 15, G, 1.7)
    p.write('Winner stays on!', 10, 186, 15, LIME, 1.7, to=140); return smudge(p.done(), 31, 3)
def dartscore():
    p = Pic(80, 170, (36, 40, 44)); W, G = (224, 226, 222), (240, 160, 110); p.write('US', 8, 20, 14, G, 1.6); p.write('THEM', 38, 20, 13, G, 1.6, to=76); p.line([(35, 6), (34, 164)], W, 1.3); p.line([(4, 26), (76, 25)], W, 1.3)
    for i, (a, b) in enumerate((('301', '301'), ('256', '241'), ('196', '200'), ('111', '119'), ('51', '74'), ('8', '40'))): p.write(a, 6, 46 + i * 20, 13, W, 1.4, jit=.3, seed=i); p.write(b, 42, 46 + i * 20, 13, W, 1.4, jit=.3, seed=i + 9)
    return smudge(p.done(), 33, 3)
def coinplate():
    p = Pic(70, 90, (150, 150, 154)); p.box(3, 3, 67, 87, (176, 178, 182), 4); p.box(8, 8, 62, 30, (150, 24, 32), 2); p.type('50p', 35, 15, 13, (250, 246, 236), style='Black'); p.type('PER GAME', 35, 25, 7, (250, 246, 236)); p.box(14, 40, 56, 46, (30, 30, 33), 2)
    for i in range(3): p.blob(21 + i * 14, 43, 5, 1.7, (8, 8, 9))
    p.box(18, 54, 52, 78, (96, 98, 102), 3); p.blob(35, 66, 8, 8, (30, 30, 33)); return p.done()
def eight(): p = Pic(40, 40, (246, 244, 238)); p.type('8', 20, 20, 32, (20, 20, 22), style='Black'); return p.done()
def sign(t, w, h=34, bg=(24, 52, 92), size=17): p = Pic(w, h, bg); p.box(2, 2, w - 2, h - 2, (226, 196, 128), 3); p.box(3.4, 3.4, w - 3.4, h - 3.4, bg, 2); p.type(t, w / 2, h / 2, size, (244, 236, 214), style='SemiBold'); return p.done()
def sea():
    """a painting: the sun going down over the estuary, boats at their moorings"""
    w, h = 180, 120; p = Pic(w, h, (250, 200, 130)); rg = np.random.default_rng(17)
    for i in range(62): t = i / 62; a = np.array([70, 96, 150]) * (1 - t) ** 1.2 + np.array([252, 176, 104]) * (1 - (1 - t) ** 1.2); p.box(0, i, w, i + 2, tuple(int(v) for v in a))
    for i in range(9): x, y = rg.uniform(0, w), rg.uniform(10, 48); [p.blob(x + j * 9, y + rg.uniform(-2, 2), 12, 2.6, (246, 158 + int(y), 130)) for j in range(4)]
    p.blob(118, 55, 9, 9, (255, 244, 206)); p.box(0, 62, w, h, (86, 104, 136)); p.box(0, 59, w, 64, (62, 62, 86)); p.poly([(0, 60), (30, 52), (62, 57), (90, 61)], (58, 58, 82))
    for i in range(150): y = 65 + rg.uniform(0, 1) ** 1.3 * 54; x = rg.uniform(0, w) if i % 3 else 118 + rg.normal(0, 4 + (y - 64) * .3); l = 3 + (y - 62) * .22; p.line([(x - l, y), (x + l, y)], (250, 196, 128) if i % 3 == 0 else ((112, 126, 156) if i % 2 else (64, 80, 116)), 1.1 + (y - 62) * .02)
    for x, y, k, c in ((46, 82, 1.5, (40, 60, 96)), (78, 72, .9, (150, 50, 44)), (148, 90, 1.9, (238, 232, 220))): p.poly([(x - 13 * k, y - 3 * k), (x + 14 * k, y - 4 * k), (x + 9 * k, y + 2 * k), (x - 10 * k, y + 2 * k)], c); p.line([(x, y - 3 * k), (x + 1, y - 26 * k)], (70, 52, 44), 1.2 * k); p.poly([(x + 2 * k, y - 24 * k), (x + 2 * k, y - 6 * k), (x + 11 * k, y - 7 * k)], (250, 238, 214))
    return p.done()
def huts():
    """another: beach huts in a row"""
    w, h = 140, 105; p = Pic(w, h, (142, 190, 220))
    for i in range(40): t = i / 40; p.box(0, i * 1.5, w, i * 1.5 + 2, (int(112 + 90 * t), int(170 + 50 * t), int(214 + 20 * t)))
    for x, y in ((20, 14), (84, 20), (120, 10)): [p.blob(x + j * 6, y + (j % 2) * 2, 9, 4, (244, 246, 248)) for j in range(4)]
    p.box(0, 78, w, h, (226, 202, 156)); p.box(0, 62, w, 79, (122, 164, 96))
    for i, c in enumerate(((58, 128, 176), (214, 84, 80), (238, 200, 96), (92, 160, 128), (226, 140, 160))): x = 6 + i * 27; p.box(x, 46, x + 22, 86, c); [p.line([(x + 3 + j * 4, 47), (x + 3 + j * 4, 85)], tuple(int(v * .86) for v in c), .7) for j in range(5)]; p.poly([(x - 2, 47), (x + 11, 31), (x + 24, 47)], (244, 240, 230)); p.poly([(x + 2, 46), (x + 11, 35), (x + 20, 46)], c); p.box(x + 6, 58, x + 16, 86, (248, 246, 240)); p.box(x + 8, 61, x + 14, 70, (70, 90, 110)); p.box(x - 1, 86, x + 23, 89, (150, 120, 90))
    return p.done()
CANS = [((200, 24, 34), (250, 246, 240), 'COLA'), ((238, 120, 26), (252, 240, 220), 'ORANGE'), ((30, 130, 70), (240, 244, 236), 'LIME'), ((236, 222, 90), (40, 90, 60), 'LEMON'), ((24, 28, 34), (196, 200, 206), 'ZERO'), ((60, 110, 190), (244, 246, 250), 'TONIC'), ((214, 216, 220), (170, 30, 40), 'SODA'), ((150, 90, 40), (250, 230, 180), 'GINGER')]
def cans():
    p = Pic(256, 50, (200, 200, 204))
    for i, (bg, fg, t) in enumerate(CANS): x = i * 32; p.box(x, 0, x + 32, 50, bg); p.box(x, 0, x + 32, 3, (196, 198, 202)); p.box(x, 47, x + 32, 50, (196, 198, 202)); p.poly([(x, 36), (x + 32, 26), (x + 32, 33), (x, 43)], fg); p.type(t, x + 16, 17, 10 if len(t) < 5 else 7.6, fg, style='Black', wide=.9); p.blob(x + 16, 8, 3, 2, fg)
    return p.done()
def icecold():
    p = Pic(200, 34, (16, 60, 130))
    for t in np.linspace(1, 0, 16): p.blob(100, 17, 120 * t, 30 * t, (int(24 + 60 * (1 - t)), int(86 + 90 * (1 - t)), int(176 + 60 * (1 - t))))
    p.type('ICE COLD DRINKS', 100, 17, 17, (248, 252, 255), style='Black', wide=.95); return p.done()
def barmat():
    p = Pic(180, 60, (22, 24, 30)); p.box(4, 4, 176, 56, (34, 38, 48), 3); p.type('SANDY BAY', 90, 22, 19, (232, 200, 128), style='Black'); p.type('SOCIAL CLUB', 90, 42, 11, (220, 224, 230)); return p.done()
def merry():
    """a foil banner, a letter to a pennant's worth"""
    t = 'MERRY CHRISTMAS'; p = Pic(330, 44, (176, 24, 34)); W = 330 / len(t)
    for i, ch in enumerate(t): x = i * W; c = ((186, 26, 36), (20, 104, 58))[i % 2]; p.box(x, 0, x + W, 44, c); p.box(x + .8, 1.5, x + W - .8, 3, (232, 196, 110)); p.box(x + .8, 41, x + W - .8, 42.5, (232, 196, 110)); p.type(ch, x + W / 2, 22, 26, (246, 214, 132), style='Black', wide=.86) if ch != ' ' else p.poly([(x + W / 2 + (9 if j % 2 == 0 else 4) * math.sin(j * math.pi / 5), 22 - (9 if j % 2 == 0 else 4) * math.cos(j * math.pi / 5)) for j in range(10)], (246, 214, 132))
    return p.done()
def art():
    T = tiles()''')
r('''    return T
if __name__''','''    layer('signE', [('dart', 1, 1, dart()), ('ladder', 203, 1, ladder()), ('coinplate', 355, 1, coinplate()), ('eight', 427, 1, eight()), ('toilets', 355, 93, sign('TOILETS', 110)), ('staff', 355, 129, sign('STAFF ONLY', 110, size=14)), ('sea', 1, 203, sea()), ('huts', 183, 203, huts()), ('dartscore', 325, 203, dartscore()), ('merry', 1, 376, merry()), ('cans', 1, 424, cans()), ('ice', 259, 424, icecold()), ('barmat', 325, 460 - 0, sign('POOL', 80, 40)), ('mat', 1, 476 - 0, barmat().resize((90, 30), Image.LANCZOS))])
    return T
if __name__''')
r("s = Image.new('RGB', (N * 4, N * 3))","s = Image.new('RGB', (N * 4, N * 4))")
open(p,'w').write(s)
