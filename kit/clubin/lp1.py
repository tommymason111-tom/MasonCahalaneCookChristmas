# changes to clubin_parts.py for the opened-up left-hand side
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/tools/park/clubin_parts.py'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r('''W3, U3, UN = 8.35, -1.4, Z0 - ZA                         # the wall behind the bar, the wall at its far end (the bingo photo's television), the wall with the big one''',
'''W3, U3, UN = 8.35, round(Z0 - ZB, 3), Z0 - ZA          # the wall behind the bar; the two end walls: the left one, past the pool table (the bingo photo's television), and the right one with the big one
MID = -4.32                                              # where the bar's end of the room stops and the pool table's starts: the dark ceiling and the boards one side, the white one and the carpet the other''')
r('''rg = np.random.default_rng(7)''','''PIERS = ((U3, -13.61), (-8.9, -8.45), (-4.77, MID), (1.23, 1.68), (4.32, 4.77), (8.49, UN))      # what holds the long beam up
# the lamps, for here and for the light (clubin.py). On the walls: u, w, how high, which way they face; hung under the beam: u; the little spots in the bar's ceiling, and in the pool table's: u, w
WALLLAMPS = ((UN, 3.35, 2.12, -math.pi / 2), (UN, .4, 2.12, -math.pi / 2), (3.2, W3, 2.18, 0), (.75, W3, 2.2, 0), (U3, 6.28, 2.03, math.pi / 2), (U3, 7.76, 2.03, math.pi / 2), (U3, 2.95, 2.03, math.pi / 2), (U3, -.15, 2.03, math.pi / 2), (-5.15, W3, 1.98, 0), (-7.95, W3, 1.98, 0), (-9.72, W3, 1.98, 0), (-12.18, W3, 1.98, 0))
PENDANTS = (-3.0, -.6, 2.27, 3.70); BARSPOTS = ((5.2, 5.9), (6.45, 6.6), (6.7, 6.8), (2.2, 6.4), (.3, 5.2), (.3, 6.6), (-1.5, 5.5), (-1.5, 7.1), (-3.2, 5.3)); POOLSPOTS = ((-5.6, 5.6), (-7.4, 5.6), (-5.6, 7.2), (-7.4, 7.2), (-9.5, 7.6), (-12.6, 7.4), (-12.9, 5.0))
rg = np.random.default_rng(7)''')
# --- the shell
r('''    S.sheet((xw, FLOOR, ZA), (0, 0, 1), (1, 0, 0), zs - ZA, xp - .5 - xw, 22 * q); S.sheet((X1, FLOOR, P['z0'])''','''    zm = Z0 - MID; S.sheet((xw, FLOOR, ZA), (0, 0, 1), (1, 0, 0), zm - ZA, xp - .5 - xw, 22 * q); S.sheet((X1, FLOOR, P['z0'])''')
r('''X2 - X1, 30 * q)
    S.wear('plaster', WALL''','''X2 - X1, 30 * q)
    S.wear('carpet', (255, 255, 255), .0, m=.62); S.sheet((xw, FLOOR, zm), (0, 0, 1), (1, 0, 0), zs - zm, xp - .5 - xw, 40 * q); S.wear('plaster', (190, 150, 84), .7, METAL); S.box(xp - .522, FLOOR, zm, xp - .488, FLOOR + .005, zs, .002) if not far else None; S.box(xw, FLOOR, zm - .017, xp - .49, FLOOR + .005, zm + .017, .002) if not far else None      # (the pool table's carpet, a brass strip where it stops)
    S.wear('plaster', WALL''')
r('''S.sheet((X1, FLOOR, ZB), (-1, 0, 0), (0, 1, 0), X1 - xp, H, 26 * q); S.sheet((xp, FLOOR, ZB), (0, 0, -1), (0, 1, 0), ZB - zs, H, 22 * q)
    S.sheet((xp, FLOOR, zs), (-1, 0, 0), (0, 1, 0), xp - xw, H, 32 * q); S.sheet((xw, FLOOR, zs), (0, 0, -1), (0, 1, 0), zs - ZA, H, 22 * q)''',
'''S.sheet((X1, FLOOR, ZB), (-1, 0, 0), (0, 1, 0), X1 - xw, H, 30 * q)
    S.sheet((xw, FLOOR, zm), (0, 0, -1), (0, 1, 0), zm - ZA, H, 22 * q); S.sheet((xw, FLOOR, zs), (0, 0, -1), (0, 1, 0), zs - zm, H, 28 * q)''')
r('''S.box(xp, FLOOR, ZB - .016, X1, FLOOR + .1, ZB, .004); S.box(xp, FLOOR, zs, xp + .016, FLOOR + .1, ZB, .004); S.box(xw, FLOOR, zs - .016, xp, FLOOR + .1, zs, .004)''','''S.box(xw, FLOOR, ZB - .016, X1, FLOOR + .1, ZB, .004); S.box(xw, FLOOR, ZA, xw + .016, FLOOR + .1, ZB, .004)''')
# --- the beam, its piers, the ceilings
r('''nx = 20 if h.far else 70; at = lambda s: U3''','''nx = 45 if h.far else 155; at = lambda s: U3''')
r('''    for u0, u1 in ((1.23, 1.68), (4.32, 4.77), (8.49, UN)):      # (the piers)
        d = 30 if not h.far else 12; h.sheet((u0, FLOOR, -3.73)''','''    for u0, u1 in PIERS:
        d = 30 if not h.far else 12; h.sheet((u0, FLOOR, -3.73)''')
r('''; h.sheet((u0, FLOOR, -4.22), (0, 0, 1), (0, 1, 0), .49, SOFFIT - FLOOR + .02, d); h.sheet((u1, FLOOR, -3.73)''','''; h.sheet((u0, FLOOR, -4.22), (0, 0, 1), (0, 1, 0), .49, SOFFIT - FLOOR + .02, d) if u0 > U3 else None; h.sheet((u1, FLOOR, -3.73)''')
r('''n = 5 if h.far else 14; xs = np.linspace(1.2, UN, n + 1); G''','''n = 8 if h.far else 24; xs = np.linspace(MID, UN, n + 1); G''')
r('''for u in np.linspace(U3, 1.25, 6)]''','''for u in np.linspace(U3, MID, 12)]''')
r('''h.box(U3, LOW + .015, -w, 1.03, LOW + .1, -w - .07, .004, 'x', seg=1)''','''h.box(U3, LOW + .015, -w, MID - .23, LOW + .1, -w - .07, .004, 'x', seg=12)''')
r('''h.box(1.2, LOW - .05, -6.16, UN, LOW + .1, -6.27, .012, 'x'); h.box(1.2, LOW + .0, -5.12, UN, LOW + .1, -5.24, .012, 'x')''','''h.box(MID, LOW - .05, -6.16, UN, LOW + .1, -6.27, .012, 'x'); h.box(MID, LOW + .0, -5.12, UN, LOW + .1, -5.24, .012, 'x')''')
r('''enumerate(np.arange(1.45, UN, .74 if h.far else .37))''','''enumerate(np.arange(1.45 - .37 * 15, UN, .74 if h.far else .37))''')
r('''(a white boxed beam across at the far end, by the wall with the bingo photo's television, and another past the bar)
    for u in (-.4, 1.02):''','''(a white boxed beam across where the pool table's end begins, and another half way along it, each from its pier)
    for u in (MID - .335, -8.785):''')
# --- the bar: on to just past the middle of the room
r('''E0, E1, BL, BR = 5.40, 5.985, 2.0, 7.55     #''','''E0, E1, BL, BR, BE = 5.40, 5.985, -3.55, 7.55, 7.2     # (from the right-hand end to just past the middle of the room, and how far its left end comes round)
#''')
r('''h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), BR - BL - .12, y - FLOOR - .16, .1, 0, 4)
    with h.at(BL + .06, FLOOR, -7.3, ry=-math.pi / 2): h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), 1.72, y''','''h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), BR - BL - .12, y - FLOOR - .16, .1, 0, 4)
    with h.at(BL + .06, FLOOR, -BE + .05, ry=-math.pi / 2): h.boards((0, .13, 0), (1, 0, 0), (0, 1, 0), BE - 5.63, y''')
r('''h.box(BL + .04, FLOOR, -5.56, BL + .08, FLOOR + .13, -7.3, .005, 'z')''','''h.box(BL + .04, FLOOR, -5.56, BL + .08, FLOOR + .13, -BE + .05, .005, 'z')
    h.box(BL + .04, FLOOR, -BE + .055, BL + .575, y, -BE + .035, .004, 'y')      # (its end, by the way in)''')
r('''h.box(BL + .1, FLOOR, -5.94, BR - .08, y, -5.95); h.wear('plaster', (52, 54, 58), .3); h.box(2.62, .62, -5.95, BR - .1, .65, -6.12) if not h.far else None''','''h.box(BL + .1, FLOOR, -5.94, BR - .08, y, -5.95); h.box(BL + .56, FLOOR, -5.95, BL + .57, y, -BE + .05); h.wear('plaster', (52, 54, 58), .3); h.box(BL + .57, .62, -5.95, BR - .1, .65, -6.12) if not h.far else None''')
r('''(BL + .62, E1), (BL + .62, 7.35), (BL, 7.35)]''','''(BL + .62, E1), (BL + .62, BE), (BL, BE)]''')
r('''h.solid(BL + .31, -6.67, .62, 1.38, BT)''','''h.solid(BL + .31, -(E1 + BE) / 2, .62, BE - E1, BT)''')
r('''h.tube([(BL + .02 + i * (BR - BL - .04) / 6, ry, -rw) for i in range(7)], .0245, n)''','''h.tube([(BL + .02 + i * (BR - BL - .04) / 12, ry, -rw) for i in range(13)], .0245, n)''')
r('''np.arange(6.15 - .86 * 4, BR, .86)''','''np.arange(6.15 - .86 * 11, BR, .86)''')
r('''h.tube([(BL + .1 + i * (BR - BL - .2) / 4, fy, -fw) for i in range(5)], .021''','''h.tube([(BL + .1 + i * (BR - BL - .2) / 8, fy, -fw) for i in range(9)], .021''')
# --- the taps in the middle, and their reflection
r('''    with h.at(0, BT, 0): fontB(h)
    if h.far: return
''','''    for u in FONTS:
        with h.at(u, BT, 0): fontB(h)
    if h.far: return
''')
r('''h.wear('plaster', (40, 40, 44), .2); h.box(4.2, BT, -5.82, 5.0, BT + .006, -5.92, .002); h.wear('cloth', (176, 30, 60), 0, m=.2); h.box(4.35, BT, -5.62, 4.62, BT + .006, -5.78, .002)''','''
    for u in FONTS: h.wear('plaster', (40, 40, 44), .2); h.box(u + 4.2, BT, -5.82, u + 5.0, BT + .006, -5.92, .002); h.wear('cloth', (176, 30, 60), 0, m=.2); h.box(u + 4.35, BT, -5.62, u + 4.62, BT + .006, -5.78, .002)''')
r('''def fontB_under(h):
    with h.at(0, BT, 0): fontB(h)''','''def fontB_under(h):
    for u in FONTS:
        with h.at(u, BT, 0): fontB(h)''')
r('''def onbars(h):''','''FONTS = (0, -5.9)      # (the row of small badges, where the photo has it, and again in the middle, facing the doors)
def onbars(h):''')
# --- behind it
r('''h.wear('plaster', BLUE2, .3, m=.8); h.box(3.0, CT - .08, -7.46, 7.6, CT - .032, -7.5, .004, 'x')''','''h.wear('plaster', BLUE2, .3, m=.8); h.box(CL, CT - .08, -7.46, 7.6, CT - .032, -7.5, .004, 'x')''')
r('''    for i in range(6): u = 3.05 + i * .755;''','''    for i in range(-5, 6): u = 3.05 + i * .755;''')
r('''slab(h, [(3.0, 7.46), (7.6, 7.46), (7.6, 8.33), (3.0, 8.33)], CT, .032, tint=(196, 140, 108), dots=26); h.solid(5.3, -7.9, 4.6, .88, CT)''','''slab(h, [(CL, 7.46), (7.6, 7.46), (7.6, 8.33), (CL, 8.33)], CT, .032, tint=(196, 140, 108), dots=26); h.solid((CL + 7.6) / 2, -7.9, 7.6 - CL, .88, CT); h.box(CL + .004, FLOOR, -7.5, CL + .02, CT - .034, -8.33) if not far else None''')
r('''def backbar(h):''','''CL = -.725      # (where the counter behind the bar starts, on its left)
def backbar(h):''')
a=s.index("    # the dark glass shelves on the wall past the end of the bar"); b=s.index("def walls_bits(h):")
s=s[:a]+s[b:]
# --- the walls
r('''    for u, w, y, ry in ((UN, 3.35, 2.12, -math.pi / 2), (UN, .4, 2.12, -math.pi / 2), (3.2, W3, 2.18, 0), (.75, W3, 2.18, 0), (U3, 6.28, 2.03, math.pi / 2), (U3, 7.76, 2.03, math.pi / 2), (-4.2, BEAM, 2.0, 0), (-7.4, BEAM, 2.0, 0), (-10.6, BEAM, 2.0, 0), (Z0 - ZB, 2.6, 2.0, math.pi / 2), (Z0 - ZB, .2, 2.0, math.pi / 2)):''','''    for u, w, y, ry in WALLLAMPS:''')
r('''    for u in (2.27, 3.70):
        with h.at(u, SOFFIT + .012, -3.88): pendant(h)''','''    for u in PENDANTS:
        with h.at(u, SOFFIT + .012, -3.88): pendant(h)''')
r('''for u, w in ((5.2, 5.9), (6.45, 6.6), (6.7, 6.8), (2.2, 6.4), (.3, 5.2), (.3, 6.6), (-.9, 5.6), (-.9, 7.1)):''','''for u, w in BARSPOTS + POOLSPOTS:''')
r('''    for u, y, nm, wd, ht in ((-3.0, 1.35, 'paper', .21, .297), (-3.3, 1.35, 'nosmoke', .16, .22), (-2.7, 1.32, 'police', .15, .33), (-5.8, 1.3, 'specials', .42, .53), (-9.0, 1.3, 'bingo', .42, .6)):
        with h.at(u, y, -BEAM + .004):''','''    for u, w, y, nm, wd, ht in ((-3.72, W3, 1.35, 'paper', .21, .297), (-3.42, W3, 1.37, 'nosmoke', .16, .22), (-4.545, 3.73, 1.3, 'specials', .34, .43), (-8.675, 3.73, 1.27, 'bingo', .34, .486)):
        with h.at(u, y, -w + .008):''')
r('''        with h.at(u, y, -BEAM + .0175): h.label(nm, wd, ht)''','''        with h.at(u, y, -w + (.0215 if wd > .3 else .003)): h.label(nm, wd, ht)''')
# --- the furniture on the left
r('''    for k in range(5):
        u = -4.95 - k * 1.86;''','''    for k in range(3):      # (past these it's the darts, the high table and the Christmas tree: clubin_left.py)
        u = -4.95 - k * 1.86;''')
r('''    for u, w in ((2.08, 3.71), (2.84, 3.71), (3.60, 3.71), (2.45, 5.2),''','''    for u, w in ((2.08, 3.71), (2.84, 3.71), (3.60, 3.71), (-3.05, 5.14), (-2.3, 5.14), (2.45, 5.2),''')
r('''furniture(h); h.group = 'bar'; mirrored(h); 
''','''furniture(h); left(h); h.group = 'bar'; mirrored(h)
''')
r('''def build(far=False):
''','''def build(far=False):
    from clubin_left import left
''')
open(p,'w').write(s)
# the light, the packing
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/tools/park/clubin.py'; s=open(p).read()
r('''for u in (2.27, 3.70): pt(u, P.SOFFIT - .31, 3.88, 7)''','''for u in P.PENDANTS: pt(u, P.SOFFIT - .31, 3.88, 7)''')
r('''    for u, w, y, du, dw in ((P.UN, 3.35, 2.12, -1, 0), (P.UN, .4, 2.12, -1, 0), (3.2, P.W3, 2.18, 0, -1), (.75, P.W3, 2.18, 0, -1), (P.U3, 6.28, 2.03, 1, 0), (P.U3, 7.76, 2.03, 1, 0), (-4.2, P.BEAM, 2.0, 0, -1), (-7.4, P.BEAM, 2.0, 0, -1), (-10.6, P.BEAM, 2.0, 0, -1), (P.Z0 - P.ZB, 2.6, 2.0, 1, 0), (P.Z0 - P.ZB, .2, 2.0, 1, 0)): pt(u + du * .175, y - .04, w + dw * .175, 5.5, .04)''','''    for u, w, y, ry in P.WALLLAMPS: pt(u + math.sin(ry) * .175, y - .04, w - math.cos(ry) * .175, 5.5, .04)''')
r('''(a, .2) for a in (1, 3, 5, 7)] + [(-4 - k * 1.8, q) for k in range(5) for q in (2.44, .2)]: spot(u, P.JOIST''','''(a, .2) for a in (1, 3, 5, 7)] + [(-4 - k * 1.8, q) for k in range(5) for q in (2.44, .2)]: spot(u, P.JOIST''')
r('''kin[0] = 'bar'; pt(P.U3 + .175, 1.99, 6.28, 9, .04); pt(P.U3 + .175, 1.99, 7.76, 9, .04)
    for u, w in ((5.2, 5.9), (6.45, 6.6), (2.2, 6.4)): spot(''','''kin[0] = 'bar'
    for u, w in ((5.2, 5.9), (6.45, 6.6), (2.2, 6.4), (-3.2, 5.3)): spot(''')
r('''aim(light('AREA', pf(.6, 2.2, 6.3), 70, (1, .95, .88), shape='RECTANGLE', size=3.6, size_y=2.4), (0, 0, -1)); aim(light('AREA', pf(.4, 1.2, 6.6), 75, (1, .95, .88), shape='RECTANGLE', size=3.2, size_y=2.4), (0, 0, 1)); aim(light('AREA', pf(1.7, 1.7, 6.9), 42, (1, .95, .88), shape='RECTANGLE', size=2.2, size_y=.9), (-1, 0, 0))
    for u, w in ((.3, 5.2), (.3, 6.6), (-.9, 5.6), (-.9, 7.1)): spot(u, P.LOW - .1, w, 24, (0, -1, 0), 130)''','''aim(light('AREA', pf(-1.2, 2.2, 6.3), 95, (1, .95, .88), shape='RECTANGLE', size=2.4, size_y=6.2), (0, 0, -1)); aim(light('AREA', pf(-1.2, 1.2, 6.6), 60, (1, .95, .88), shape='RECTANGLE', size=2.0, size_y=5.4), (0, 0, 1)); aim(light('AREA', pf(1.0, 1.7, 6.9), 60, (1, .95, .88), shape='RECTANGLE', size=4.4, size_y=.9), (-1, 0, 0))
    for u, w in ((.3, 5.2), (.3, 6.6), (-1.5, 5.5), (-1.5, 7.1)): spot(u, P.LOW - .1, w, 20, (0, -1, 0), 130)
    LEFT.lamps(light, aim, spot, pt, pf, kin, math)''')
r('''; pt(-.14, 2.05, 8.15, 2.5, .05, (.9, .95, 1)); pt(-.14, 1.68, 8.15, 2, .05, (.9, .95, 1))''','')
r('''import clubin_kit as K, clubin_parts as P''','''import clubin_kit as K, clubin_parts as P, clubin_left as LEFT''')
r('''LM = 1024; HDR, ENV''','''LM, LH = 1024, 1536; HDR, ENV''')
r('''assert w <= LM and y + h <= LM, ''','''assert w <= LM and y + h <= LH, ''')
r('''print('light picture used to', y + row, 'of', LM)''','''print('light picture used to', y + row, 'of', LH)''')
r('''q[on, 1] = (r[:, 1] + .5 + fy * (r[:, 3] - 1)) / LM''','''q[on, 1] = (r[:, 1] + .5 + fy * (r[:, 3] - 1)) / LH''')
r('''p = go(['shell', 'flats'], LM, LM, q, 4, parts)''','''p = go(['shell', 'flats'], LM, LH, q, 4, parts)''')
r('''for kind in ('day', 'up', 'lamps', 'bar', 'sun', 'bounce'):''','''for kind in ('day', 'up', 'lamps', 'bar', 'left', 'sun', 'bounce'):''')
r('''lamps=.93, bar=1.0, sun''','''lamps=.93, bar=1.0, left=1.0, sun''')
r('''EYES = [(1.4, 1.3, .6), (6.0, 1.45, 5.0)]      # (the two places it's seen all round from: over the tables, over the bar: u, y, w)''','''EYES = [(1.4, 1.3, .6), (6.0, 1.45, 5.0), (-10.4, 1.35, 5.3)]      # (the three places it's seen all round from: over the tables, over the bar, by the pool table: u, y, w)''')
r('''(5.5, 16)[i]''','''(5.5, 16, 8)[i]''')
r('''slats(-13, -.4, .0, 2.1, .165, .1)''','''slats(-13, -.4, .0, 2.1, .165, .1)''')
open(p,'w').write(s)
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/tools/park/clubin_pack.py'; s=open(p).read()
r('''GROUPS = ['room', 'bar', 'back', 'bits', 'north', 'south', 'under']''','''GROUPS = ['room', 'bar', 'back', 'bits', 'north', 'south', 'pool', 'under']''')
r('''w[:, 3] = 1 if g in ('bar', 'back', 'under') else 0;''','''w[:, 3] = 1 if g in ('bar', 'back', 'under') else 2 if g == 'pool' else 0;''')
open(p,'w').write(s)
p='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/club/tools/park/clubin_kit.py'; s=open(p).read()
r('''boards=(170, 160, 152))''','''boards=(170, 160, 152), carpet=(58, 66, 92))''')
r('''if lm is None and lay < 6 and len(UV)''','''if lm is None and lay < 7 and len(UV)''')
open(p,'w').write(s)
