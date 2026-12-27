# CHRISTMAS IN SANDY BAY'S CLUBHOUSE (assets/park/clubdeck.tex, and decor.webp / decor.tex, the printed things' picture it shares with the park's; js/xmas/club_deck.js puts it up).
#   python club.py <out: assets/park> <the tree: fir-club.tex, from ../trees/tree.py club> [only: pictures]      (Blender's python)
# Everything's in the building's own metres, as js/levels/clubspec.js has them: x towards the front, z towards the darts, y up. The light comes from the room's own (assets/park/clubin.tex: what's nearest, facing the same way), then what our own things keep off each other, then every fairy light
import sys; from kit import *; import art
OUT, TREE = sys.argv[1], sys.argv[2]; PAGE = art.art()
if 'pictures' in sys.argv: pictures(PAGE, OUT, 'decor'); prints(OUT); sys.exit()
D = Deck(art.REG, 25); FL = .02; WARM, REDL, GRNL, BLUL, AMB = 0xffd9a0, 0xff3a22, 0x30e060, 0x3a7cff, 0xffa030; R = D.r; NX, PX, PZ, NZ = -math.pi / 2, math.pi / 2, 0.0, math.pi      # (which way a thing faces: -x, +x, +z, -z)

# ---------------------------------------------------------------- the room as it is
_d = gzip.decompress(open(os.path.join(HERE, '../../assets/park/clubin.tex'), 'rb').read()); _n = struct.unpack('<I', _d[:4])[0]; _j = json.loads(_d[4:4 + _n]); Rp, Rn, Rl, Rt, _o = [], [], [], [], 0
for k, r in _j['near'].items():
    if k == 'under': continue
    g = lambda o, t, w: np.frombuffer(_d, t, r['n'] * w, 4 + _n + r[o]).reshape(-1, w); Rp.append(np.array(r['lo']) + g('p', '<u2', 3) / 65535 * np.array(r['d'])); Rn.append(g('k', 'i1', 4)[:, :3] / 127.0); l = (g('l', 'u1', 4)[:, :3] / 255.0) ** 2 * _j.get('hdr', 12.0); w = g('w', 'u1', 4); Rl.append(np.where(((w[:, 2] == 0) & (w[:, 1] < 2))[:, None], l, np.nan)); Rt.append(np.frombuffer(_d, '<u2', r['t'] * 3, 4 + _n + r['i']).reshape(-1, 3).astype(int) + _o); _o += r['n']
Rp, Rn, Rl, Rt = map(np.concatenate, (Rp, Rn, Rl, Rt)); from mathutils.bvhtree import BVHTree; from mathutils import Vector; ROOM = BVHTree.FromPolygons(Rp.tolist(), Rt.tolist())
def over(x, z, y=1.6): q = ROOM.ray_cast(Vector((x, y, z)), Vector((0, 1, 0))); return q[0][1] if q[0] else 2.46
def under(x, z, y=1.6): q = ROOM.ray_cast(Vector((x, y, z)), Vector((0, -1, 0))); return q[0][1] if q[0] else FL
def near(P, N):
    from scipy.spatial import cKDTree; ok = ~np.isnan(Rl[:, 0]); p, n, l = Rp[ok], Rn[ok], 1.25 * np.tanh(Rl[ok] / 1.25); out = np.zeros_like(P); w = np.zeros(len(P)); sides = np.abs(n).argmax(1) * 2 + (n[np.arange(len(n)), np.abs(n).argmax(1)] < 0)
    for s in range(6):      # (the light that falls on each of six ways round, from the room's nearest corners that face it; then mixed by which way this one faces)
        m = sides == s; t = cKDTree(p[m]); a, sg = s // 2, 1 - s % 2 * 2; f = np.maximum(N[:, a] * sg, 0) ** 2; d, i = t.query(P, k=60, distance_upper_bound=4.0, workers=3); bad = ~np.isfinite(d); g = np.exp(-(np.where(bad, 9, d) / .55) ** 2) + np.where(bad, 0, 1e-5); li = l[m][np.where(bad, 0, i)]; li = (li * g[..., None]).sum(1) / np.maximum(g.sum(1), 1e-9)[:, None]; out += li * f[:, None]; w += f
    return np.sqrt((out / np.maximum(w, 1e-6)[:, None]) ** 2 + np.array([.40, .37, .33]) ** 2)      # (and never less than the room's own soft light)

# ---------------------------------------------------------------- the tree, in the window by the doors
def tree(x, z):
    d = gzip.decompress(open(TREE, 'rb').read()); n = struct.unpack('<I', d[:4])[0]; j = json.loads(d[4:4 + n]); m = j['n']; A = j['at']; g = lambda k, t, w: np.frombuffer(d, t, m * w, 4 + n + A[k]).reshape(-1, w); b = np.array(j['box']); p = b[:3] + g('p', '<u2', 3) / 65535 * b[3:]; nk = g('n', 'i1', 4); s = g('s', 'i1', 4) / 127.0; c = g('c', 'u1', 4) / 255.0; I = np.frombuffer(d, '<u2', j['ni'], 4 + n + A['i']).astype(int); k = nk[:, 3].astype(int); s = s.copy(); balls = np.isin(k, BALLS); s[~balls, :3] *= .2; s[balls, 3] = np.sqrt(np.maximum(s[balls, 3], 0) * .1 / .5)
    import importlib.util as U; sp = U.spec_from_file_location('houses', os.path.join(HERE, '../trees/houses.py')); H = U.module_from_spec(sp); sp.loader.exec_module(H)
    D.part = 'tree'; D.B.append(dict(p=p + V(x, FL, z), t=I.reshape(-1, 3), k=k, n=norm(nk[:, :3] / 127.0 + 1e-9), uv=g('u', '<u2', 2) / 65535, c=np.c_[c[:, :3] ** 2, np.ones(m)], ax=g('x', 'i1', 4) / 127.0, sd=s, lit=c[:, 3] ** 2, small=0, part='tree', two=True, soft=0, glow=(g('g', 'u1', 4)[:, :3] / 255.0) ** 2 * j['glow'], r=.03, drop=g('g', 'u1', 4)[:, 3])); D.tree = dict(pieces=j['pieces'], foot=[x, FL, z]); D.part = ''
    for i, (bx, by, bz, h) in enumerate(H.HOUSES['club']['bulbs']()): D.bulb((x + bx, FL + by, z + bz), h, .0098, 0 if i % 2 else 2)
    D.solid(x, z, .78, .78, 0, 2.2); D.shadow(x, z, .62, .62, y=FL + .004, dark=.62, soft=.34); D.patch((x, FL + .0045, z), (1, 0, 0), (0, 0, 1), .05, .05, .95, (1.0, .62, .28, .10), 1)
    for (px, pz, ry, w, h, dd, pic, rib, bw) in ((-.46, -.38, .5, .30, .20, .24, 0, GOLD, .075), (-.60, .06, -.2, .22, .26, .22, 3, (.80, .79, .76), .065), (-.46, .46, .9, .34, .13, .25, 2, RED, .07), (.10, .60, .2, .26, .18, .20, 1, GOLD, .065), (.02, -.62, -.3, .24, .15, .30, 4, GREEN, .06), (-.40, -.02, .3, .16, .10, .16, 6, GOLD, .04)):
        with D.at(x + px, FL, z + pz, ry=ry): D.present(w, h, dd, pic, rib, bw)
        D.shadow(x + px, z + pz, w, dd, ry, FL + .005, .55, .05)

# ---------------------------------------------------------------- food
def pie(k=1.0): r = .033 * k; D.lathe([(r * .72, 0), (r * .98, r * .62), (r * 1.05, r * .70), (r * .92, r * .80)], 11, (.62, .34, .12), PLAIN, (.1, 0), wob=lambda j, q: (.0012 if q % 2 else -.0012) * (j > 0)); a = np.arange(11) / 11 * TAU; D.add([(0, r * .92, 0)] + [(math.sin(t) * r * .95, r * .78, math.cos(t) * r * .95) for t in a], [(0, i + 1, (i + 1) % 11 + 1) for i in range(11)], ART, [(0, 1, 0)] + [(math.sin(t) * .3, 1, math.cos(t) * .3) for t in a], D.uv('pie', [.5] + [.5 + .46 * math.sin(t) for t in a], [.5] + [.5 + .46 * math.cos(t) for t in a]), gloss=.12)
def plate(r, y=0.0, col=(.80, .80, .78), rim=None): D.lathe([(r * .55, y), (r * .62, y + .004), (r * .97, y + r * .10), (r, y + r * .115), (r * .96, y + r * .118), (r * .6, y + .010), (.0004, y + .009)], 18, col, PLAIN, (.55, 0), two=True); rim and D.lathe([(r * .965, y + r * .119), (r * 1.0, y + r * .1165)], 18, rim, METAL, (.2, 0))
def leafy(r, n=9):
    for i in range(n): a = i / n * TAU + R.uniform(-.2, .2); D.sprig(('s2', 'b2')[i % 2], (math.sin(a) * r * .8, .012, math.cos(a) * r * .8), (math.sin(a + .9), .10, math.cos(a + .9)), (0, 1, 0), .30, tint=(1, 1, 1))
def holly(k=.03, p=(0, 0, 0)):
    for a in (-.8, .8, 2.6): d = V(math.sin(a), .12, math.cos(a)); q = V(math.cos(a), 0, -math.sin(a)); e = [(0, .1), (.25, .34), (.36, .18), (.55, .36), (.68, .17), (.84, .24), (1, 0)]; P = [d * t * k + V(0, .002, 0) for t, _ in e]; D.add([np.asarray(p) + v for v in P] + [np.asarray(p) + v + q * w * k + UP * w * k * .35 for v, (t, w) in zip(P, e)] + [np.asarray(p) + v - q * w * k + UP * w * k * .35 for v, (t, w) in zip(P, e)], [t for i in range(6) for o in (7, 14) for t in ((i, i + 1, i + 1 + o), (i, i + 1 + o, i + o))], PLAIN, [UP] * 7 + [norm(UP - q * .5)] * 7 + [norm(UP + q * .5)] * 7, (.7, 0), (.012, .11, .035), two=True)
    for i in range(3): a = i * 2.1; D.ball(np.asarray(p) + (math.sin(a) * k * .15, k * .16, math.cos(a) * k * .15), k * .17, SATIN, (.55, .012, .014))
def cake():
    D.lathe([(.055, 0), (.062, .004), (.018, .02), (.016, .06), (.06, .075), (.165, .082), (.168, .088)], 24, (.80, .80, .78), PLAIN, (.6, 0)); y = .089
    with D.at(y=y): D.lathe([(.135, 0), (.135, .098)], 24, pic='cakeside', reps=4, gloss=.2); D.lathe([(.135, .098), (.139, .103), (.132, .112), (.06, .114), (.0004, .117)], 24, (.84, .84, .82), PLAIN, (.12, 0), wob=lambda j, k: .004 * math.sin(k * 2.3) * (j in (1, 2)))
    with D.at(.02, y + .113, .01): snowman(.052)
    with D.at(-.06, y + .114, .035): holly(.045)
    for x, z in ((.075, -.03), (.055, -.07), (-.02, -.08)):
        with D.at(x, y + .113, z): D.lathe([(.022, 0), (.0004, .062)], 7, (.02, .16, .05), PLAIN, (.1, 0), wob=lambda j, k: .004 * (k % 2)); D.lathe([(.010, .042), (.0004, .063)], 7, (.8, .8, .78), PLAIN, (.1, 0))
def snowman(h):
    """h tall, about: three balls, a hat, a scarf"""
    k = h; W = (.84, .85, .86); 
    with D.at(y=k * .34): D.blob(k * .36, k * .34, seg=12, col=W, uv=(.06, 0))
    with D.at(y=k * .80): D.blob(k * .25, seg=12, col=W, uv=(.06, 0))
    with D.at(y=k * 1.12): D.blob(k * .175, seg=12, col=W, uv=(.06, 0)); D.lathe([(k * .02, 0), (k * .0003, k * .17)], 6, (.85, .22, .02), PLAIN) if 0 else D.tube([(0, 0, k * .15), (0, -k * .01, k * .36)], k * .035, 6, (.85, .22, .02), k=[1, .15]); [D.blob(k * .022, seg=6, col=(.01, .01, .012)) for _ in ()]
    for x, y, z in ((-.065, 1.17, .155), (.065, 1.17, .155), (0, .86, .245), (0, .74, .245), (0, .46, .345)):
        with D.at(x * k, y * k, z * k): D.blob(k * .022, seg=6, col=(.012, .012, .014), uv=(.4, 0))
    with D.at(y=k * 1.24, rz=-.10): D.lathe([(k * .24, 0), (k * .245, k * .012), (k * .24, k * .025), (k * .15, k * .028), (k * .155, k * .20), (.0004, k * .205)], 12, (.018, .018, .022), CLOTH, (.7, 0)); D.lathe([(k * .158, k * .03), (k * .160, k * .07)], 12, RED, CLOTH, (.4, 0))
    a = np.linspace(0, TAU, 13); D.tube(np.stack([np.sin(a) * k * .20, np.full(13, k * .985) + np.cos(a) * k * .02, np.cos(a) * k * .20], 1), k * .042, 6, RED, CLOTH, (.9, 0), caps=False); D.tube([(k * .09, k * .97, k * .19), (k * .12, k * .82, k * .27), (k * .125, k * .66, k * .29)], k * .042, 6, RED, CLOTH, (.9, 0), k=[1, 1.1, 1.2])
def log():
    D.box(.36, .012, .15, pic='t_dark', b=.004, gloss=.3)
    with D.at(0, .012 + .040, 0): D.tube([(-.145, 0, 0), (-.05, .001, 0), (.05, .001, 0), (.145, 0, 0)], .040, 14, pic='bark', m=.12, gloss=.35)
    for sg in (-1, 1): a = np.arange(14) / 14 * TAU; D.add([(sg * .1455, .052, 0)] + [(sg * .1455, .052 + math.cos(t) * .040, math.sin(t) * .040) for t in a], [(0, i + 1, (i + 1) % 14 + 1) for i in range(14)], ART, (sg, 0, 0), D.uv('logend', [.5] + [.5 + .46 * math.sin(t) for t in a], [.5] + [.5 + .46 * math.cos(t) for t in a]), gloss=.15)
    with D.at(.03, .088, 0): D.blob(.085, .010, .022, 12, (.86, .86, .85), y0=0)
    with D.at(-.09, .092, .004): holly(.040)
def trifle():
    r = .105; D.lathe([(.05, 0), (.055, .005), (.014, .02), (.014, .05), (.05, .062)], 20, (.62, .66, .66), METAL, (.05, 0)); D.lathe([(.05, .062), (.088, .085), (r, .12), (r, .185)], 24, pic='trifle', reps=2, gloss=.9); D.lathe([(r * 1.0, .185), (r * 1.02, .20), (r * .98, .201)], 24, (.62, .66, .66), METAL, (.05, 0), two=True); D.lathe([(r * .98, .186), (r * .8, .205), (r * .4, .216), (.0004, .22)], 20, (.84, .80, .70), PLAIN, (.25, 0), wob=lambda j, k: .005 * math.sin(k * 1.9 + j))
    for i in range(7): a = i / 7 * TAU; D.ball((math.sin(a) * r * .62 * (i > 0), .222, math.cos(a) * r * .62 * (i > 0)), .0095, SATIN, (.50, .010, .016))
def sarnies():
    plate(.17, rim=GOLD)
    for i in range(15):
        a = i * 2.39996; q = .030 + .105 * math.sqrt((i % 11) / 11); lay = i // 11
        with D.at(math.sin(a) * q, .012 + lay * .030, math.cos(a) * q, ry=a * 1.7, rx=R.uniform(-.1, .1)):
            for y0, y1, c, e in ((0, .010, (.74, .60, .42) if i % 3 else (.40, .24, .12), 0), (.010, .015, ((.74, .30, .24), (.20, .42, .08), (.86, .62, .20))[i % 3], .002), (.015, .025, (.74, .60, .42) if i % 3 else (.40, .24, .12), 0)):
                t = .034 + e; P = [(-t, 0, -t * .55), (t, 0, -t * .55), (0, 0, t * 1.1)]; Q = [(x, y, z) for y in (y0, y1) for x, _, z in P]; q3, tt, nn = flat(Q, [(3, 4, 5), (0, 1, 4), (0, 4, 3), (1, 2, 5), (1, 5, 4), (2, 0, 3), (2, 3, 5)]); cen = np.mean(Q, 0); nn = np.where(((q3 - cen) * nn).sum(1)[:, None] < 0, -nn, nn); D.add(q3, tt, PLAIN, nn, (.05, 0), c)
def rolls():
    plate(.15, rim=GOLD)
    for i in range(17):
        a = i * 2.39996; q = .022 + .10 * math.sqrt((i % 12) / 12); lay = i // 12
        with D.at(math.sin(a) * q, .024 + lay * .021, math.cos(a) * q, ry=a * 2.1): D.tube([(-.024, 0, 0), (-.021, 0, 0), (.021, 0, 0), (.024, 0, 0)], .0125, 8, (.66, .34, .10), PLAIN, (.45, 0), k=[.75, 1, 1, .75]); D.blob(.0095, seg=6, col=(.40, .20, .10)) if 0 else None
def hedgehog():
    plate(.13)
    with D.at(y=.012): D.blob(.082, .070, seg=16, col=(.74, .75, .78), kind=METAL, uv=(.42, .12), y0=0)
    for i in range(30):
        y = 1 - (i + .5) / 30 * .92; r = math.sqrt(1 - y * y); a = i * 2.39996; o = V(math.cos(a) * r, y, math.sin(a) * r); b = o * V(.082, .070, .082) + UP * .012; D.tube([b, b + o * .046], .0009, 3, (.70, .52, .28), caps=False)
        for t, c in ((.030, (.86, .56, .12)), (.041, (.88, .66, .06))):
            with D.at(*(b + o * t), ry=a, rx=.4): D.box(.011, .010, .011, c, .35, b=.0015, y=-.005)
def turkey():
    D.lathe([(.15, 0), (.17, .004), (.235, .022), (.24, .026), (.16, .012), (.0004, .010)], 24, (.80, .80, .78), PLAIN, (.6, 0), two=True); G = (.46, .19, .055); g2 = (.40, .15, .040)
    with D.at(0, .095, 0): D.blob(.095, .088, .135, 18, G, uv=(.75, 0))
    with D.at(0, .11, .05): D.blob(.080, .080, .085, 14, G, uv=(.75, 0))
    for sg in (-1, 1):
        with D.at(sg * .078, .075, -.055, ry=sg * .35): D.blob(.042, .050, .075, 12, g2, uv=(.75, 0))
        D.tube([(sg * .080, .075, -.09), (sg * .070, .092, -.145), (sg * .062, .10, -.185)], .021, 8, g2, uv=(.7, 0), k=[1.3, .75, .5]); D.lathe
        with D.at(sg * .061, .101, -.19, rx=-1.3): D.lathe([(.013, -.006), (.018, .012), (.013, .026)], 10, (.82, .82, .80), CLOTH, (1, 0), wob=lambda j, k: .003 * (k % 2) * (j > 0), two=True)
        with D.at(sg * .098, .085, .035, ry=sg * .2): D.blob(.022, .034, .066, 10, g2, uv=(.7, 0))
    for i in range(26): a = i / 26 * TAU; q = .175 + .02 * (i % 2); c = ((.55, .30, .07), (.05, .20, .03), (.75, .26, .02), (.55, .30, .07))[i % 4]; D.at; D.ball((math.sin(a) * q * .9, .034, math.cos(a) * q), (.019, .014, .012, .018)[i % 4], SATIN, c)
def pudding():
    """a Christmas pudding, white sauce down it and holly on top"""
    plate(.115, rim=GOLD)
    with D.at(0, .062, 0): D.blob(.072, .058, .072, 16, (.070, .024, .012), uv=(.45, 0))
    for i in range(16): a = i * 2.39996; y = .1 - i / 16 * .75; r = math.sqrt(1 - y * y); D.ball((math.sin(a) * r * .071, .062 + y * .057, math.cos(a) * r * .071), .0050, SATIN, ((.20, .07, .02), (.30, .012, .015), (.035, .012, .008))[i % 3])
    wv = lambda a: .50 + .22 * math.sin(a * 3 + .6) + .16 * math.sin(a * 5 + 2); a = np.arange(21) / 20 * TAU; P, N, T = [], [], []
    for j in range(5):
        for t in a: b = j / 4 * wv(t) * 1.9; r = .0755 * math.sin(b); P.append((math.sin(t) * r, .062 + .0615 * math.cos(b), math.cos(t) * r)); N.append((math.sin(t) * math.sin(b), math.cos(b) + .01, math.cos(t) * math.sin(b)))
    for j in range(4): T += [t for i in range(20) for o in [j * 21 + i] for t in ((o, o + 21, o + 22), (o, o + 22, o + 1))]
    D.add(P, T, PLAIN, N, (.45, 0), (.84, .80, .68), two=True)
    with D.at(0, .122, 0): holly(.044)
def punch():
    D.lathe([(.06, 0), (.07, .006), (.05, .02), (.10, .05), (.145, .11), (.15, .15), (.146, .151)], 24, (.62, .68, .68), METAL, (.03, 0), two=True); D.lathe([(.143, .132), (.0004, .133)], 24, (.34, .006, .016), PLAIN, (.30, 0))
    for i in range(6): a = i * 1.1; D.at; D.ball((math.sin(a) * .08, .135, math.cos(a) * .08), .013, SATIN, ((.80, .30, .02), (.45, .012, .02))[i % 2])
    D.tube(smooth([(.05, .14, .02), (.10, .17, .05), (.16, .235, .08), (.175, .245, .088)], 3), .004, 6, (.72, .73, .75), METAL, (.05, 0))
    for i in range(8): a = i / 8 * 3.6 + 1.2; D.at; r_ = .215; c_ = (math.sin(a) * r_, 0, math.cos(a) * r_); D.R.append((D.R[-1][0], D.to(c_))); D.lathe([(.022, 0), (.026, .004), (.030, .05), (.031, .052), (.028, .05), (.024, .036)], 10, (.62, .68, .68), METAL, (.03, 0), two=True); D.lathe([(.027, .036), (.0004, .037)], 10, (.40, .012, .03), PLAIN, (.9, 0)); D.R.pop()
def satsumas():
    D.lathe([(.05, 0), (.06, .005), (.125, .055), (.13, .062), (.12, .058), (.05, .012), (.0004, .010)], 22, (.32, .17, .075), PLAIN, (.4, 0), two=True)
    for i in range(12): a = i * 2.39996; q = .085 * math.sqrt((i % 9) / 9); p = V(math.sin(a) * q, .052 + (i // 9) * .04 - q * .12, math.cos(a) * q); D.ball(p, .029, SATIN, (.78, .22, .010))
    for i in range(3): D.sprig('s2', (.10 * math.sin(i * 2), .05, .10 * math.cos(i * 2)), (math.sin(i * 2), .3, math.cos(i * 2)), UP, .25)
def crackers(rows=(4, 3, 2, 1), L=.21):
    r = .019
    for j, n in enumerate(rows):
        for i in range(n):
            with D.at(0, j * r * 1.74, (i - (n - 1) / 2) * r * 2.05): D.cracker(L, r, i + j)
def bottle(c=(.02, .07, .03), h=.30, lab=0, cap=GOLD, r=.037):
    D.lathe([(r * .9, 0), (r, .006), (r, h * .56), (r * .82, h * .66), (r * .38, h * .78), (r * .36, h * .97), (.0004, h * .972)], 14, c, PLAIN, (.95, 0)); D.lathe([(r * .39, h * .80), (r * .41, h * .985), (.0004, h)], 12, cap, METAL, (.35, .1))
    if lab is not None: a = np.linspace(-1.1, 1.1, 7); q = r * 1.012; P = [(math.sin(t) * q, y, math.cos(t) * q) for y in (h * .14, h * .48) for t in a]; D.add(P, [t for i in range(6) for t in ((i, i + 1, i + 8), (i, i + 8, i + 7))], ART, [(math.sin(t), 0, math.cos(t)) for _ in (0, 1) for t in a], D.uv(f'label{lab}', np.tile((a + 1.1) / 2.2, 2), np.repeat([1, 0], 7)), gloss=.25)
def tied(w, d, h, hem, pic=None, col=(.80, .79, .76), fold=.018, m=None, front=True):
    """a cloth over a table w by d, h high, its top at nought, hanging to hem off the floor, in folds. (Its front's +z)"""
    X, Z = w / 2, d / 2; drop = h - hem; per = 2 * (w + d); n = int(per / .058); C = [(-X, -Z), (-X, Z), (X, Z), (X, -Z)]; L = [d, w, d]; tot = sum(L)
    def f(u, v):
        s = u * tot; i = 0
        while i < 2 and s > L[i]: s -= L[i]; i += 1
        a, b = np.array(C[i]), np.array(C[i + 1]); t = (b - a) / L[i]; o = np.array([-t[1], t[0]]); o = o if o @ (a + b) > 0 else -o; q = a + t * s; e = min(s, L[i] - s); k = 1 - v; wv = math.sin(u * tot * 34 + 1.3 * math.sin(u * tot * 6.1)) * fold * k * min(1, e / .05); fl = .012 + k * .035; corner = max(0, 1 - e / .06); q = q + o * (fl + wv) + (t * (-1 if s < L[i] / 2 else 1)) * 0; c = np.sign(q) * 0; return V(q[0], -drop * k, q[1]) + (V(np.sign(C[i if s < L[i] / 2 else i + 1][0]), 0, np.sign(C[i if s < L[i] / 2 else i + 1][1])) * corner * k * .018)
    nu = max(24, int(tot / .045)); D.sheet(f, nu, 4, pic, col, CLOTH, (1.0, 0), m=(round(tot / (drop * 160 / 96)), 1) if pic else None, two=True); 
    e = .012; D.quad((-X - e, .0015, Z + e), (X + e, .0015, Z + e), (X + e, .0015, -Z - e), (-X - e, .0015, -Z - e), None, col, .05, CLOTH) if not pic else D.tiled((-X - e, .0015, Z + e), (1, 0, 0), (0, 0, -1), w + 2 * e, d + 2 * e, 't_snow', .6, (.96, .95, .93), .05)

def buffet(x, z):
    w, d, h = 3.0, .66, .76
    with D.at(x, FL + h, z, ry=NX):
        tied(w, d, h, .03, 't_cloth'); D.small = 1; D.sheet(lambda u, v: V((u - .5) * (w + .02), .004, (v - .5) * .30), 12, 1, None, (.30, .008, .014), CLOTH, (.45, 0)); [D.sheet(lambda u, v: V((u - .5) * (w + .02), .005, sg * .150 + (v - .5) * .008), 1, 1, None, GOLD, METAL, (.4, .2)) for sg in (-1, 1)]
        with D.at(-1.28, .005, -.10): satsumas()
        with D.at(-.97, .005, .05, ry=.5): turkey()
        with D.at(-.62, .005, -.15): cake()
        with D.at(-.62, .005, .19, ry=.25): log()
        with D.at(-.22, .005, .15): sarnies()
        with D.at(-.24, .005, -.16):      # (three tiers of mince pies)
            D.tube([(0, .01, 0), (0, .33, 0)], .0045, 8, GOLD, METAL, (.12, 0)); D.lathe([(.0004, .33), (.014, .345), (.018, .36), (.010, .372), (.0004, .375)], 10, GOLD, METAL, (.12, 0))
            for y, r, n in ((.004, .165, 11), (.13, .125, 8), (.245, .085, 5)):
                plate(r, y, rim=GOLD)
                for i in range(n): a = i / n * TAU + y * 9; 
                for i in range(n):
                    a = i / n * TAU + y * 9
                    with D.at(math.sin(a) * r * .70, y + .011, math.cos(a) * r * .70, ry=a): pie(1.0 if r > .1 else .92)
        with D.at(.10, .005, -.18): trifle()
        with D.at(.16, .005, .17): rolls()
        with D.at(.46, .005, .16): hedgehog()
        with D.at(.46, .005, -.17):      # (a big bowl of crisps)
            D.lathe([(.06, 0), (.07, .005), (.125, .07), (.13, .076), (.122, .072)], 20, (.44, .012, .018), PLAIN, (.6, 0), two=True)
            for i in range(34): a = i * 2.39996; q = .100 * math.sqrt((i % 24) / 24); D.at; p = V(math.sin(a) * q, .066 + (i // 24) * .016 + .012 * (1 - q / .1), math.cos(a) * q); o = norm(R.normal(size=3) + UP * 1.2); s_ = norm(np.cross(o, (1, .1, 0))); t_ = np.cross(o, s_); rr = .021; D.add([p + (s_ * math.cos(b) + t_ * math.sin(b)) * rr + o * .006 * math.cos(2 * b) for b in np.arange(7) / 7 * TAU] + [p], [(7, k, (k + 1) % 7) for k in range(7)], PLAIN, o, (.2, 0), (.80, .52, .14), two=True)
        with D.at(.80, .005, .20): pudding()
        with D.at(.88, .005, -.09): punch()
        with D.at(1.20, .005, .16, ry=.2): crackers()
        with D.at(1.20, .005, -.17):
            for i in range(9): plate(.105, i * .0045)
        with D.at(1.38, .005, -.02):
            for i in range(6):
                with D.at(0, i * .003, 0, ry=.05 * (i % 3)): D.quad((-.06, .002, .06), (.06, .002, .06), (.06, .002, -.06), (-.06, .002, -.06), None, ((.50, .012, .02), (.02, .20, .07))[i % 2], .05, CLOTH)
        for i, (a, b, k) in enumerate(((-1.42, .20, 1), (-.02, .27, .9), (.63, .25, 1), (1.42, -.24, 1.1))):
            with D.at(a, .005, b): D.candle(.034 * k, .09 * k)
        with D.at(-.40, .005, .285, ry=.1, rx=-.22): D.quad((-.055, 0, 0), (.055, 0, 0), (.055, .073, 0), (-.055, .073, 0), 'tent'); D.quad((.055, 0, -.002), (-.055, 0, -.002), (-.055, .073, -.002), (.055, .073, -.002), None, (.8, .79, .74))
        D.small = 0; D.rope([(-1.50, .05, -.30), (-.75, .055, -.31), (0, .05, -.30), (.75, .055, -.31), (1.50, .05, -.30)], .055, 34, back=(0, -1, 0), bulbs=8, hue=(WARM,), balls=(3, (.020, .026, .016), ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD))))
        for i in range(5): D.tinsel(swag(V(-1.5 + i * .6, -.035, .365), V(-.9 + i * .6, -.035, .365), .10, 8), .042, GOLD)
        for i in range(6): D.bow((-1.5 + i * .6, -.03, .385), .050, (0, 0, 1), RED)
    D.solid(x, z, d, w, 0, FL + h); D.shadow(x, z, d - .04, w - .04, 0, FL + .004, .62, .14)

# ---------------------------------------------------------------- the raffle
def bear(k=.16):
    c, c2 = (.40, .20, .075), (.62, .42, .22)
    with D.at(0, k * .42, 0): D.blob(k * .34, k * .42, k * .30, 12, c, CLOTH, (1, 0))
    with D.at(0, k * .98, k * .02):
        D.blob(k * .30, seg=12, col=c, kind=CLOTH, uv=(1, 0))
        with D.at(0, -k * .05, k * .22): D.blob(k * .13, k * .11, k * .12, 8, c2, CLOTH, (1, 0))
        with D.at(0, 0, k * .335): D.blob(k * .035, seg=6, col=(.012, .010, .010), uv=(.6, 0))
        for s in (-1, 1):
            with D.at(s * k * .10, k * .07, k * .265): D.blob(k * .028, seg=6, col=(.010, .008, .008), uv=(.8, 0))
            with D.at(s * k * .23, k * .23, 0): D.blob(k * .11, k * .11, k * .05, 8, c, CLOTH, (1, 0))
    for s in (-1, 1): D.tube([(s * k * .26, k * .66, 0), (s * k * .42, k * .44, k * .14), (s * k * .36, k * .30, k * .30)], k * .10, 8, c, CLOTH, (1, 0), k=[1, 1, .9]); D.tube([(s * k * .17, k * .14, k * .10), (s * k * .26, k * .11, k * .36), (s * k * .28, k * .13, k * .46)], k * .125, 8, c, CLOTH, (1, 0), k=[1, 1, .95])
    D.bow((0, k * .72, k * .28), k * .20, (0, .15, 1), RED, .7)
def hamper(w=.50, h=.24, d=.32):
    D.tiled((-w / 2, 0, d / 2), (1, 0, 0), (0, 1, 0), w, h, 't_wicker', .16, gloss=.25); D.tiled((w / 2, 0, -d / 2), (-1, 0, 0), (0, 1, 0), w, h, 't_wicker', .16, gloss=.25); D.tiled((-w / 2, 0, -d / 2), (0, 0, 1), (0, 1, 0), d, h, 't_wicker', .16, gloss=.25); D.tiled((w / 2, 0, d / 2), (0, 0, -1), (0, 1, 0), d, h, 't_wicker', .16, gloss=.25)
    e = .009; c = (.36, .19, .07); D.tube([(-w / 2, h, -d / 2), (-w / 2, h, d / 2), (w / 2, h, d / 2), (w / 2, h, -d / 2), (-w / 2, h, -d / 2)], e, 6, c, uv=(.25, 0)); D.tube([(-w / 2, .01, d / 2), (w / 2, .01, d / 2)], e, 6, c, uv=(.25, 0)); [D.tube([(x, 0, d / 2), (x, h, d / 2)], e, 6, c, uv=(.25, 0)) for x in (-w / 2, w / 2)]
    with D.at(0, h, -d / 2, rx=-.42): D.tiled((-w / 2, 0, 0), (1, 0, 0), (0, 1, 0), w, d, 't_wicker', .16, gloss=.25, two=True); D.tube([(-w / 2, 0, 0), (-w / 2, d, 0), (w / 2, d, 0), (w / 2, 0, 0)], e, 6, c, uv=(.25, 0)); D.tiled((-w / 2 + .02, .02, .004), (1, 0, 0), (0, 1, 0), w - .04, d - .04, 't_gingham', .11)
    D.tiled((-w / 2, h * .70, d / 2), (1, 0, 0), (0, 0, -1), w, d, 't_straw', .2)
    for x, z, ry, c, l, t in ((-.17, -.06, .3, (.03, .012, .02), 0, .15), (-.075, -.09, -.2, (.30, .010, .025), 1, -.05), (.02, -.08, .1, (.02, .07, .03), 2, .06)):
        with D.at(x, h * .42, z, ry=ry, rz=t): bottle(c, .29, l)
    with D.at(.15, h * .78, -.05, rx=1.05, ry=-.3): D.lathe([(.075, 0), (.078, .004), (.078, .045), (.075, .048)], 20, RED, METAL, (.4, .1)); a = np.arange(20) / 20 * TAU; D.add([(0, .049, 0)] + [(math.sin(t) * .076, .049, math.cos(t) * .076) for t in a], [(0, i + 1, (i + 1) % 20 + 1) for i in range(20)], ART, (0, 1, 0), D.uv('lid', [.5] + [.5 + .47 * math.sin(t) for t in a], [.5] + [.5 + .47 * math.cos(t) for t in a]), gloss=.7)
    with D.at(-.10, h * .72, .09, ry=.15, rx=.5): D.box(.17, .025, .125, (.10, .016, .06), .4); D.quad((-.085, .0255, .0625), (.085, .0255, .0625), (.085, .0255, -.0625), (-.085, .0255, -.0625), 'choc', gloss=.55)
    with D.at(.06, h * .74, .09): D.lathe([(.032, 0), (.034, .004), (.034, .062), (.030, .070)], 12, (.55, .16, .012), PLAIN, (.95, 0)); D.lathe([(.034, .07), (.045, .064), (.036, .082), (.0004, .086)], 12, (.60, .02, .03), CLOTH, (.9, 0), wob=lambda j, k: .003 * (k % 2) * (j == 1))
    with D.at(.155, h * .72, .085, ry=.6): D.cracker(.17, .017, 2)
    D.bow((0, h * .62, d / 2 + .012), .075, (0, 0, 1), RED, 1.1); D.rope([(-w / 2, h + .012, d / 2), (0, h + .006, d / 2 + .004), (w / 2, h + .012, d / 2)], .028, 60, bulbs=0, balls=(9, (.011, .014), ((GLASS, RED), (GLASS, GOLD))))
def drum():      # (what the tickets go round in)
    c, m = (.34, .15, .055), GOLD; D.box(.36, .018, .20, pic='t_wood', gloss=.35)
    for s in (-1, 1): D.box; [D.tube([(s * .155, .018, z), (s * .155, .185, 0)], .009, 6, c, uv=(.35, 0)) for z in (-.075, .075)]
    with D.at(0, .19, 0, rx=.3):
        n = 8; r = .115; L = .125; a = (np.arange(n + 1) + .5) / n * TAU
        for i in range(n):
            p = [V(x, math.cos(t) * r, math.sin(t) * r) for x, t in ((-L, a[i]), (L, a[i]), (L, a[i + 1]), (-L, a[i + 1]))]; nn = V(0, math.cos((a[i] + a[i + 1]) / 2), math.sin((a[i] + a[i + 1]) / 2)); D.quad(*p, 't_wood', gloss=.5, n=nn, uvs=((0, 0), (1, 0), (1, 1), (0, 1))); D.tube([(-L, math.cos(a[i]) * r, math.sin(a[i]) * r), (L, math.cos(a[i]) * r, math.sin(a[i]) * r)], .004, 5, m, METAL, (.15, 0), caps=False)
        for s in (-1, 1): D.add([(s * L, 0, 0)] + [(s * L, math.cos(t) * r, math.sin(t) * r) for t in a[:-1]], [(0, i + 1, (i + 1) % n + 1) for i in range(n)], PLAIN, (s, 0, 0), (.4, 0), c)
        D.tube([(L, 0, 0), (.19, 0, 0), (.195, 0, 0), (.195, -.075, 0), (.20, -.075, 0), (.245, -.075, 0)], .0065, 6, m, METAL, (.15, 0)); D.tube([(.205, -.075, 0), (.245, -.075, 0)], .012, 8, (.45, .012, .018), uv=(.6, 0))
def raffle(x, z):
    w, d, h = 1.70, .62, .76
    with D.at(x, FL + h, z, ry=NX):
        tied(w, d, h, .03, None, (.008, .088, .032), .020)
        for i in range(4): D.tinsel(swag(V(-.85 + i * .425, -.05, .345), V(-.425 + i * .425, -.05, .345), .09, 7), .044, (.80, .04, .05)); D.bow((-.85 + i * .425, -.045, .365), .045, (0, 0, 1), GOLD)
        D.bow((.85, -.045, .365), .045, (0, 0, 1), GOLD)
        with D.at(-.02, -.40, .372, rx=-.035): D.quad((-.27, -.19, 0), (.27, -.19, 0), (.27, .19, 0), (-.27, .19, 0), 'raffle', gloss=.3)
        D.small = 1
        with D.at(-.52, .003, -.08, ry=.12): hamper()
        with D.at(.03, .003, .03, ry=-.2): drum()
        with D.at(.42, .003, -.17, ry=-.25): bear(.23)
        with D.at(.66, .003, -.10, ry=-.35): D.present(.20, .16, .17, 3, GOLD, .055)
        with D.at(.66, .163 + .003, -.10, ry=.1): D.present(.13, .09, .12, 5, RED, .04)
        with D.at(.36, .003, .14, ry=.3):
            for i in range(3):
                with D.at(i * .012, i * .004, -i * .01, ry=i * .3): D.quad((-.09, .004, .039), (.09, .004, .039), (.09, .004, -.039), (-.09, .004, -.039), 'tickets', two=True)
        with D.at(.58, .003, .16, ry=-.2): D.box(.17, .06, .11, (.40, .012, .018), .6, b=.006); D.box(.030, .004, .006, GOLD, kind=METAL, y=.061)
        with D.at(.20, .003, -.20): bottle((.02, .06, .03), .31, None, (.70, .02, .03)); D.bow((0, .22, .02), .035, (0, 0, 1), GOLD, .9)
        with D.at(-.16, .003, .20): D.candle(.032, .085)
        with D.at(.79, .003, .19): D.candle(.032, .085)
        D.small = 0
    for px, pz, ry, w2, h2, d2, pic, rib in ((x - .12, z + 1.10, .3, .32, .30, .30, 4, GREEN), (x + .10, z + 1.42, -.2, .24, .20, .24, 6, GOLD)):
        with D.at(px, FL, pz, ry=ry): D.present(w2, h2, d2, pic, rib, .08)
        D.shadow(px, pz, w2, d2, ry, FL + .005, .55, .06)
    D.solid(x, z, d, w, 0, FL + h); D.solid(x - .02, z + 1.22, .40, .60, 0, .32); D.shadow(x, z, d - .04, w - .04, 0, FL + .004, .62, .14)

# ---------------------------------------------------------------- Father Christmas's chair
def puff(rx, ry, rz, e=.45, seg=18, col=RED, kind=CLOTH, uv=(.72, 0), **k):
    """a cushion: a box with its corners gone round"""
    f = lambda c: np.sign(c) * abs(c) ** e; n = seg // 2; P, N, T = [], [], []
    for j in range(n + 1):
        b = (j / n - .5) * math.pi
        for i in range(seg + 1): a = i / seg * TAU + math.pi / 4; x, y, z = f(math.cos(b)) * f(math.cos(a)), f(math.sin(b)), f(math.cos(b)) * f(math.sin(a)); P.append((x * rx, y * ry, z * rz)); g = 2 - e; h = lambda c: np.sign(c) * abs(c) ** g; N.append(norm(V(h(math.cos(b)) * h(math.cos(a)) / rx, h(math.sin(b)) / ry, h(math.cos(b)) * h(math.sin(a)) / rz) + 1e-9))
    for j in range(n):
        for i in range(seg): q = j * (seg + 1) + i; T += [(q, q + 1, q + seg + 2), (q, q + seg + 2, q + seg + 1)]
    D.add(P, T, kind, N, uv, col, **k)
def nutcracker(h=.92):
    k = h / .92; G, K_ = GOLD, (.014, .014, .018); red, white, skin, blue = (.46, .012, .018), (.80, .79, .76), (.62, .36, .22), (.018, .05, .22)
    with D.at(k=k):
        D.lathe([(.12, 0), (.12, .05), (.112, .058), (.0004, .058)], 20, (.012, .12, .045), PLAIN, (.5, 0)); D.lathe([(.121, .018), (.123, .025), (.121, .032)], 20, G, METAL, (.2, 0))
        for s in (-1, 1):
            with D.at(s * .042, .058, 0): D.lathe([(.030, 0), (.033, .004), (.030, .03), (.027, .13), (.031, .135), (.029, .14)], 12, K_, PLAIN, (.85, 0)); D.lathe([(.027, .14), (.030, .30)], 12, white, PLAIN, (.4, 0))
            with D.at(s * .042, .070, .026): D.blob(.026, .020, .036, 10, K_, uv=(.85, 0), y0=-.6)
        D.lathe([(.088, .345), (.082, .40), (.072, .47), (.082, .56), (.088, .60), (.060, .625), (.035, .635)], 18, red, PLAIN, (.5, 0)); D.lathe([(.076, .455), (.077, .485)], 18, white, PLAIN, (.4, 0)); D.lathe([(.088, .345), (.0004, .345)], 18, red, PLAIN)
        [D.ball((s * .024, y, .083 - abs(y - .52) * .10), .0085, GLASS, G) for s in (-1, 1) for y in (.515, .55, .585)]
        for s in (-1, 1):
            with D.at(s * .098, .60, 0): D.blob(.034, .018, .034, 10, G, METAL, (.25, 0)); D.lathe([(.030, -.012), (.031, -.035)], 12, G, METAL, (.4, .2), wob=lambda j, q: .003 * (q % 2))
            D.tube([(s * .100, .59, 0), (s * .112, .48, .012), (s * .106, .39, .040)], .024, 10, red, uv=(.5, 0), k=[1, 1, .85]); D.blob
            with D.at(s * .105, .375, .045): D.blob(.022, seg=8, col=white)
        with D.at(0, .70, 0): D.lathe([(.050, -.06), (.060, -.03), (.062, .03), (.056, .055)], 16, skin, PLAIN, (.45, 0)); D.box(.05, .022, .012, (.80, .79, .76), y=-.040) if 0 else None
        with D.at(0, .668, .058): D.box(.050, .016, .012, white, b=.003); D.box(.056, .010, .012, (.35, .012, .02), y=-.012)
        for s in (-1, 1):
            with D.at(s * .023, .712, .060): D.blob(.0085, seg=6, col=(.012, .012, .014), uv=(.8, 0))
            with D.at(s * .036, .692, .050): D.blob(.012, .009, .008, 6, (.70, .12, .10))
            D.tube([(s * .004, .688, .066), (s * .028, .685, .066), (s * .046, .698, .054)], .006, 5, white, k=[1, 1, .3])
            with D.at(s * .054, .68, -.004): D.blob(.022, .055, .040, 8, white, CLOTH, (1, 0))
        with D.at(0, .636, .052): D.blob(.036, .042, .022, 10, white, CLOTH, (1, 0))
        D.tube([(0, .70, .06), (0, .692, .080)], .008, 6, skin); D.lathe([(.062, .752), (.064, .756), (.066, .88), (.0004, .885)], 18, K_, CLOTH, (.75, 0)); D.lathe([(.0635, .755), (.066, .762), (.0645, .772)], 18, G, METAL, (.2, 0)); D.lathe([(.067, .868), (.069, .876), (.066, .884)], 18, G, METAL, (.2, 0)); D.star((0, .82, .068), .022, (0, 0, 1), G); D.ball((0, .905, 0), .018, GLASS, (.50, .010, .016))
def sack():
    c = (.40, .010, .016); w = lambda j, k: (.012 * math.sin(k * 1.7 + j) + .008 * math.sin(k * 3.1)) * (1 if j < 6 else .8); D.lathe([(.16, 0), (.215, .03), (.24, .14), (.225, .28), (.175, .40), (.14, .45), (.18, .50), (.195, .525), (.17, .52), (.12, .46)], 24, c, CLOTH, (1.0, 0), wob=w, two=True); a = np.linspace(0, TAU, 19); D.tube(np.stack([np.cos(a) * .150, .452 + .004 * np.sin(a * 3), np.sin(a) * .150], 1), .009, 6, GOLD, CLOTH, (.4, 0), caps=False); D.bow((0, .452, .160), .055, (0, 0, 1), GOLD, 1.3, .5, False)
    with D.at(-.055, .47, .02, rz=.22, ry=.3): D.present(.16, .16, .14, 0, GOLD, .05)
    with D.at(.075, .47, -.03, rz=-.25, ry=-.2): D.present(.13, .20, .12, 3, (.8, .79, .76), .045)
    with D.at(.01, .43, .085, rx=.15): bear(.17)
    D.tube(smooth([(.10, .42, .05), (.125, .66, .06), (.13, .72, .06), (.11, .755, .06), (.075, .75, .06), (.066, .715, .06)], 4), .0095, 8, pic='t_stripes', m=.05, gloss=.6)
def chair(x, z):
    gold, vel = (.62, .33, .075), (.30, .006, .012)
    with D.at(x, FL, z, ry=NX):
        # the rug, with a gold edge
        for w, d, y, c in ((1.62, 1.16, .006, (.40, .25, .075)), (1.55, 1.09, .009, (.24, .007, .012)), (1.36, .90, .010, (.40, .25, .075)), (1.33, .87, .011, (.19, .005, .010))): D.quad((-w / 2, y, d / 2 + .20), (w / 2, y, d / 2 + .20), (w / 2, y, -d / 2 + .20), (-w / 2, y, -d / 2 + .20), None, c, .0, CLOTH)
        for sx in (-1, 1): [D.quad((sx * .81, .004, z0 + .20), (sx * .85, .003, z0 + .20), (sx * .85, .003, z0 + .185), (sx * .81, .004, z0 + .185), None, (.70, .62, .46), kind=CLOTH) for z0 in np.arange(-.57, .58, .03)]
        with D.at(0, .012, -.06):
            for sx in (-1, 1):
                D.tube(smooth([(sx * .33, .30, .30), (sx * .345, .20, .325), (sx * .33, .09, .30), (sx * .35, .02, .32), (sx * .36, 0, .335)], 3), .028, 8, gold, METAL, (.38, .05), k=np.r_[np.linspace(1.35, .6, 12), 1.0]); D.tube([(sx * .31, .30, -.26), (sx * .33, .12, -.30), (sx * .34, 0, -.33)], .026, 8, gold, METAL, (.38, .05), k=[1.2, .9, .7])
            with D.at(0, .335, .02): D.box(.74, .085, .66, gold, kind=METAL, b=.016, uv=(.38, .05), y=-.0425)
            with D.at(0, .43, .045): puff(.335, .075, .32, .42, 24, vel)
            D.tube([(-.32, .425, .362), (0, .432, .372), (.32, .425, .362)], .006, 6, gold, METAL, (.35, .05))
            for sx in (-1, 1):
                with D.at(sx * .365, .52, .02): puff(.052, .17, .30, .5, 18, vel)
                D.tube(smooth([(sx * .37, .685, -.28), (sx * .372, .70, .05), (sx * .375, .70, .28), (sx * .375, .675, .345), (sx * .375, .625, .355), (sx * .375, .610, .325)], 4), .034, 10, gold, METAL, (.36, .05), k=np.r_[np.full(15, 1.0), np.linspace(1.0, .55, 6)]); D.tube([(sx * .375, .66, .335), (sx * .372, .36, .335)], .024, 8, gold, METAL, (.36, .05), k=[1, 1.25])
            # the back: buttoned velvet, in a gold frame that comes to a point
            top = lambda u: 1.30 + .20 * math.cos(u * math.pi / 2) ** 1.6; B0 = .46; lean = -.10; zb = lambda y: -.27 + lean * (y - .4); bt = [(-.18, .72), (.18, .72), (0, .84), (-.18, .96), (.18, .96), (0, 1.08), (-.18, 1.20), (.18, 1.20), (0, 1.32)]
            def f(u, v): a = u * 2 - 1; y = B0 + (top(a) - .035 - B0) * v; x = a * (.315 - .015 * math.cos(v * 9)); p = .085 * (1 - abs(a) ** 5) * (1 - abs(2 * v - 1) ** 7); p -= sum(.034 * math.exp(-((x - bx) ** 2 + (y - by) ** 2) / .0022) for bx, by in bt); return V(x, y, zb(y) + p)
            D.sheet(f, 26, 30, None, vel, CLOTH, (.72, 0), two=False); [D.ball((bx, by, zb(by) + .052), .013, GLASS, GOLD) for bx, by in bt]
            pr = [(-.34, B0 - .04, zb(B0))] + [(a * .345, top(a) if abs(a) < 1 else y, zb(y)) for a, y in [(-1, .8), (-1, 1.25)]] + [(a * .345, top(a) + .012, zb(top(a))) for a in np.linspace(-.92, .92, 13)] + [(.345, 1.25, zb(1.25)), (.345, .8, zb(.8)), (.34, B0 - .04, zb(B0))]; D.tube(smooth(pr, 2), .030, 10, gold, METAL, (.36, .05)); D.sheet(lambda u, v: V((1 - 2 * u) * .335, B0 - .1 + (top(1 - 2 * u) - B0 + .1) * v, zb(B0 + v) - .012), 12, 2, None, (.16, .008, .010), CLOTH, (1, 0), two=False)
            D.star((0, 1.585, zb(1.5) + .01), .085, (0, 0, 1), GOLD, METAL, (.25, .1), .25); [D.blob for _ in ()]
            for sx in (-1, 1):
                with D.at(sx * .345, 1.325, zb(1.3)): D.lathe([(.030, -.02), (.024, 0), (.014, .015), (.034, .035), (.036, .055), (.022, .085), (.0004, .105)], 12, gold, METAL, (.34, .05))
            D.rope([(a * .345, top(a) + .05, zb(1.4) + .02) for a in np.linspace(-1, -.24, 6)], .050, 44, bulbs=12, hue=(WARM,), balls=(7, (.018, .014), ((GLASS, RED), (GLASS, GOLD)))); D.rope([(a * .345, top(a) + .05, zb(1.4) + .02) for a in np.linspace(.24, 1, 6)], .050, 44, bulbs=12, hue=(WARM,), balls=(7, (.018, .014), ((GLASS, GOLD), (GLASS, RED))))
            with D.at(0, .507, -.10, rx=-.36): D.box(.36, .15, .014, pic='t_dark', gloss=.3, b=.003); D.quad((-.172, .008, .0145), (.172, .008, .0145), (.172, .142, .0145), (-.172, .142, .0145), 'chairsign', gloss=.3)
            # a white fur rug thrown over one arm
            def fur(u, v): t = v * 1.0; a = -.95 + t * 1.95; y = .735 - (abs(a) ** 2.4) * .20; return V(-.375 + math.copysign(min(1, abs(a) ** .8), a) * .070, y + .006 * math.sin(u * 19 + v * 8), .20 + (u - .5) * .26 + .012 * math.sin(v * 7))
            D.sheet(fur, 12, 14, 't_snow', (1.0, .98, .95), m=(2, 3), gloss=.0)
    for sx, h in ((-1, .92), (1, .92)):
        with D.at(x + .08, FL, z + sx * .70, ry=NX): nutcracker(h)
        D.shadow(x + .08, z + sx * .70, .16, .16, 0, FL + .013, .55, .08)
    with D.at(x - .30, FL, z + .64, ry=NX + .35): sack()
    D.shadow(x - .30, z + .64, .32, .32, 0, FL + .013, .6, .12); D.shadow(x + .03, z, .66, .72, 0, FL + .013, .66, .12)
    for px, pz, ry, w, h, d, pic, rib, bw in ((-.36, -.62, .4, .30, .24, .26, 1, GOLD, .075), (-.14, -.98, -.3, .26, .34, .24, 0, (.8, .79, .76), .07), (-.36, -.62, .1, .20, .13, .18, 6, RED, .05), (-.52, -.92, .8, .22, .12, .16, 5, GREEN, .05)):
        up = .243 if (px, pz, h) == (-.36, -.62, .13) else 0
        with D.at(x + px, FL + .012 + up, z + pz, ry=ry): D.present(w, h, d, pic, rib, bw)
        up or D.shadow(x + px, z + pz, w, d, ry, FL + .0135, .55, .06)
    D.solid(x + .03, z, .72, .84, 0, .47); D.solid(x + .34, z, .16, .74, 0, 1.5); [D.solid(x + .03, z + s * .375, .66, .10, 0, .74) for s in (-1, 1)]; [D.solid(x + .08, z + s * .70, .24, .24, 0, .95) for s in (-1, 1)]; D.solid(x - .30, z + .64, .42, .42, 0, .56); D.solid(x - .34, z - .78, .44, .56, 0, .34)

# ---------------------------------------------------------------- the jumper contest, on its easel
def easel(x, z, ry):
    c = 't_wood'
    with D.at(x, FL, z, ry=ry):
        for sx in (-1, 1): D.tube([(sx * .40, 0, .16), (sx * .27, 1.92, -.10)], .017, 4, (.36, .18, .07), uv=(.3, 0))
        D.tube([(0, 0, -.30), (0, 1.80, -.10)], .015, 4, (.36, .18, .07), uv=(.3, 0)); D.tube([(-.36, .55, .085), (.36, .55, .085)], .014, 4, (.36, .18, .07), uv=(.3, 0))
        with D.at(0, .90, .058, rx=-.135):
            W, H = 1.00, .732; D.box(W + .06, .045, .055, pic=c, gloss=.3, y=-.045); D.box(W, H, .012, (.30, .16, .07)); D.quad((-W / 2, 0, .0125), (W / 2, 0, .0125), (W / 2, H, .0125), (-W / 2, H, .0125), 'contest', gloss=.12)
            for a, b, w, h in ((0, -.004, W + .05, .034), (0, H - .03, W + .05, .034)): D.box; D.R.append((D.R[-1][0], D.to((a, b, .010)))); D.box(w, h, .026, pic='t_dark', gloss=.35, b=.005); D.R.pop()
            for sx in (-1, 1): D.R.append((D.R[-1][0], D.to((sx * (W / 2 + .008), 0, .010)))); D.box(.034, H, .026, pic='t_dark', gloss=.35, b=.005); D.R.pop()
            D.rope([(-W / 2 - .02, H - .05, .03), (-W * .25, H + .045, .035), (0, H + .055, .035), (W * .25, H + .045, .035), (W / 2 + .02, H - .05, .03)], .050, 40, back=(0, 0, -1), bulbs=9, hue=(WARM,), balls=(5, (.018, .022), ((GLASS, RED), (SATIN, GOLD)))); D.bow((0, H + .05, .09), .075, (0, 0, 1), RED)
            for i in range(2): D.tube([(.40 + i * .02, .012, .03), (.41 + i * .02, .10, .02)], .0035, 6, ((.5, .02, .03), (.03, .08, .4))[i])
        D.solid(0, .0, .86, .44, 0, 1.7)
    D.shadow(x, z, .10, .10, ry, FL + .004, .25, .35)

# ---------------------------------------------------------------- the nativity, on a shelf of its own
def folk(h, robe, cloth_, skin=(.50, .28, .17), crown=None, crook=False, gift=None, arms=True, kneel=0):
    k = h; D.lathe([(k * .19, 0), (k * .20, k * .02), (k * .155, k * .32), (k * .13, k * .58), (k * .115, k * .70), (k * .06, k * .77)], 11, robe, CLOTH, (.95, 0), wob=lambda j, q: k * .012 * math.sin(q * 2.6) * (1 if j < 3 else .2))
    with D.at(0, k * .865, k * .010): D.blob(k * .085, k * .10, k * .088, 10, skin, uv=(.12, 0))
    with D.at(0, k * .865, -k * .012): D.blob(k * .102, k * .118, k * .100, 10, cloth_, CLOTH, (.95, 0)) if not crown else D.blob(k * .092, k * .105, k * .09, 10, (.05, .028, .018), CLOTH, (1, 0))
    if not crown: D.sheet(lambda u, v: V(math.sin((u - .5) * 3.6) * k * (.105 + .07 * (1 - v)), k * (.60 + .30 * v), -math.cos((u - .5) * 3.6) * k * (.10 + .05 * (1 - v)) + k * .01), 8, 3, None, cloth_, CLOTH, (1, 0))
    if crown: D.R.append((D.R[-1][0], D.to((0, k * .945, 0)))); D.lathe([(k * .088, 0), (k * .095, k * .045), (k * .098, k * .085)], 12, GOLD, METAL, (.25, .1), wob=lambda j, q: (.0), two=True); D.R.pop()
    if crook: D.tube(smooth([(k * .20, 0, k * .10), (k * .20, k * .80, k * .10), (k * .20, k * .98, k * .10), (k * .235, k * 1.04, k * .10), (k * .275, k * .98, k * .10)], 3), k * .014, 5, (.22, .12, .05))
    if arms:
        for s in (-1, 1): D.tube([(s * k * .11, k * .66, 0), (s * k * .16, k * .52, k * .07), (s * k * .04, k * .50, k * .17)], k * .045, 6, robe, CLOTH, (.95, 0), k=[1, 1.05, .8])
        with D.at(0, k * .505, k * .185): D.blob(k * .035, seg=6, col=skin)
    if gift: D.R.append((D.R[-1][0], D.to((0, k * .53, k * .20)))); D.box(k * .12, k * .09, k * .09, gift, kind=METAL, uv=(.25, .1), b=k * .01); D.R.pop()
def beast(L, c, head, ears=1, wool=False):
    k = L; D.blob
    with D.at(0, k * .52, 0): D.blob(k * .20, k * .21, k * .40, 10, c, CLOTH, (1, 0))
    for sx in (-1, 1):
        for sz in (-1, 1): D.tube([(sx * k * .11, k * .42, sz * k * .27), (sx * k * .115, 0, sz * k * .28)], k * .045, 5, head if wool else c, CLOTH, (.9, 0), k=[1.2, .8])
    D.tube([(0, k * .60, k * .30), (0, k * .80, k * .47)], k * .11, 7, c, CLOTH, (1, 0), k=[1.1, .85])
    with D.at(0, k * .84, k * .58, rx=.55): D.blob(k * .085, k * .085, k * .155, 8, head, CLOTH, (.9, 0))
    for s in (-1, 1): D.tube([(s * k * .06, k * .90, k * .50), (s * k * (.10 if ears > 1 else .16), k * (.90 + .13 * ears), k * .47)], k * .03, 5, head, CLOTH, (.9, 0), k=[1, .5])
def nativity(x, z, y, shelf=True):
    with D.at(x, y, z, ry=PZ):
        shelf and D.box(.98, .032, .27, pic='t_wood', gloss=.3, y=-.032, b=.004)
        for sx in (-1, 1) if shelf else (): D.tube([(sx * .36, -.032, .22 - .27 / 2), (sx * .36, -.20, -.125)], .013, 4, (.30, .15, .06), uv=(.3, 0))
        D.lit = 1.0; D.quad((-.46, .001, .125), (.46, .001, .125), (.46, .001, -.13), (-.46, .001, -.13), 't_straw', uvs=((0, .30), (1, .30), (1, .0), (0, .0))); wd = (.20, .11, .055)
        # the stable
        for i in range(9): a = -.20 + i * .05; h = .225 + .085 * (1 - abs(a) / .22); D.R.append((D.R[-1][0], D.to((a, 0, -.118)))); D.box(.047, h, .008, tuple(v * (.85 + .3 * ((i * 7) % 5) / 5) for v in wd), .05, b=.001); D.R.pop()
        for sx in (-1, 1):
            [D.quad(*[V(sx * .225, a, b) for a, b in (((k_ * .058), -.12), ((k_ * .058), .05), ((k_ * .058 + .054), .05), ((k_ * .058 + .054), -.12))], None, tuple(v * (.8 + .1 * k_) for v in wd), .05, n=(sx, 0, 0), two=True) for k_ in range(4)]; D.R.append((D.R[-1][0], D.to((sx * .225, 0, .055)))); D.box(.016, .235, .016, wd, .05, b=.002); D.R.pop()
            P = [V(0, .345, .085), V(0, .345, -.13), V(sx * .285, .205, -.13), V(sx * .285, .205, .085)]; D.quad(P[3], P[0], P[1], P[2], 't_straw', n=norm(V(sx * .44, .9, 0)), two=True); D.quad(P[3] - UP * .010, P[0] - UP * .010, P[0], P[3], None, (.42, .27, .10), n=(0, 0, 1))
        D.star((0, .405, .05), .040, (0, 0, 1), GOLD, METAL, (.2, .1), .25); D.tube([(0, .34, .05), (0, .38, .05)], .003, 4, GOLD, METAL, (.2, 0)); D.bulb((0, .403, .066), 0xffe6b0, .010, 5); D.bulb((0, .255, -.04), 0xffc070, .008, 5)
        with D.at(0, .001, .015):      # the crib
            D.box(.085, .034, .046, (.24, .13, .06), .05, y=.018, b=.003); [D.tube([(sx * .034, 0, -.018 * s), (sx * .034, .02, .018 * s)], .004, 4, (.24, .13, .06)) for sx in (-1, 1) for s in (-1, 1)]
            with D.at(0, .054, 0): D.blob(.040, .011, .021, 9, (.62, .42, .14), CLOTH, (1, 0), y0=0)
            with D.at(-.006, .064, 0): D.blob(.026, .0095, .012, 8, (.80, .79, .74), CLOTH, (1, 0))
            with D.at(.027, .068, 0): D.blob(.0092, seg=8, col=(.62, .38, .25))
        for px, pz, ry, a in ((-.085, .010, .9, dict(h=.125, robe=(.030, .11, .42), cloth_=(.74, .74, .74))), (.085, -.005, -.9, dict(h=.150, robe=(.20, .10, .045), cloth_=(.42, .30, .16), crook=True)), (-.315, .050, .8, dict(h=.150, robe=(.22, .018, .24), cloth_=GOLD, crown=1, gift=GOLD)), (-.385, .000, .9, dict(h=.155, robe=(.45, .020, .025), cloth_=GOLD, crown=1, gift=SILVER, skin=(.12, .055, .03))), (-.430, .070, .9, dict(h=.148, robe=(.015, .20, .09), cloth_=GOLD, crown=1, gift=(.5, .2, .5), skin=(.34, .18, .10))), (.315, .045, -.8, dict(h=.148, robe=(.34, .22, .11), cloth_=(.55, .12, .06), crook=True)), (.405, .010, -.9, dict(h=.130, robe=(.16, .20, .24), cloth_=(.62, .55, .42)))):
            with D.at(px, .001, pz, ry=ry): folk(**a)
        for px, pz, ry, L, c, hd, e, w in ((-.155, -.075, .7, .125, (.20, .10, .05), (.17, .085, .045), 1, False), (.155, -.075, -.7, .118, (.26, .25, .24), (.22, .21, .20), 2.0, False), (.235, .085, -.5, .070, (.76, .74, .68), (.05, .04, .04), .4, True), (.345, .095, -1.2, .066, (.76, .74, .68), (.05, .04, .04), .4, True), (.275, .015, -2.0, .062, (.76, .74, .68), (.05, .04, .04), .4, True)):
            with D.at(px, .001, pz, ry=ry): beast(L, c, hd, e, w)
        if not shelf: return
        D.rope([(-.49, -.012, .137), (0, -.018, .142), (.49, -.012, .137)], .030, 60, back=(0, .4, -1), bulbs=10, hue=(WARM,), balls=(7, (.011, .014), ((GLASS, RED), (GLASS, GOLD))))
        for sx in (-1, 1):
            with D.at(sx * .455, .0, .095 if sx > 0 else -.08): D.candle(.022, .058)

# ---------------------------------------------------------------- what hangs up
def bunches(x, y, z, ribbon=.10, size=1.45):
    """mistletoe: a ball of forked twigs, pale paired leaves, white berries, on a red ribbon"""
    with D.at(x, y - ribbon, z, k=size):
        D.tube([(0, ribbon / size, 0), (0, -.01, 0)], .006, 4, RED, CLOTH, (.4, 0)); D.bow((0, .0, .02), .055, (0, 0, 1), RED); D.bow((0, .0, -.02), .055, (0, 0, -1), RED); st, lf = (.16, .20, .045), ((.20, .30, .055), (.26, .35, .08), (.16, .25, .05))
        def grow(p, d, L, n):
            q = p + d * L; D.tube([p, q], .0022, 3, st, caps=False)
            if n == 0:
                sd = norm(np.cross(d, R.normal(size=3)))
                for s in (-1, 1):
                    a = norm(d * .75 + sd * s * .8 - UP * .15); w = norm(np.cross(a, d + .01)); m = R.uniform(.030, .040); c = lf[int(R.integers(3))]; nn = norm(np.cross(a, w)); D.add([q, q + a * m * .45 + w * m * .19 + nn * .002, q + a * m, q + a * m * .45 - w * m * .19 + nn * .002, q + a * m * .5 - nn * .002], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], PLAIN, nn, (.45, 0), c, two=True)
                if R.random() < .75: [D.ball(q + norm(R.normal(size=3)) * .006, .0052, SATIN, (.80, .82, .70)) for _ in range(2 if R.random() < .5 else 1)]
                return
            sd = norm(np.cross(d, R.normal(size=3)))
            for s in (-1, 1): grow(q, norm(d + sd * s * .72 - UP * .10), L * .82, n - 1)
        for i in range(9): a = i / 9 * TAU; grow(V(0, 0, 0), norm(V(math.cos(a), R.uniform(-1.5, .15), math.sin(a))), .040, 2)
def lantern(x, z, y, r, cols):
    with D.at(x, y, z):
        for i in range(16):
            a0, a1 = i / 16 * TAU, (i + 1) / 16 * TAU; P, N = [], []; T = []
            for j, (rr, yy) in enumerate(((.35, r * 1.1), (1.0, 0), (.35, -r * 1.1))): [(P.append((math.cos(a) * r * rr, yy, math.sin(a) * r * rr)), N.append((math.cos(a), .4 * (1 - j), math.sin(a)))) for a in (a0, a1 - .10)]
            D.add(P, [(0, 1, 3), (0, 3, 2), (2, 3, 5), (2, 5, 4)], METAL, N, (.40, .15), cols[i % len(cols)], two=True)
        for s in (-1, 1): D.lathe([(r * .36, s * r * 1.08), (r * .37, s * r * 1.22)], 12, GOLD, METAL, (.4, .1), two=True)
        D.tube([(0, r * 1.1, 0), (0, max(.02, over(x, z) - y), 0)], .0012, 3, (.6, .6, .6), METAL, caps=False)
def hanging():
    """baubles, stars and paper balls at all heights over the tables, where nobody walks"""
    kinds = [(GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD), (GLASS, SILVER), (SATIN, GREEN), (GLASS, BLUE), (BANDS, RED), (GLITTER, RED)]; k = 0
    for i, zc in enumerate(TABLES):
        for j in range(9):
            x, z = 9.85 + (j % 3) * .42 + R.uniform(-.13, .13), zc + ((j // 3) - 1) * .46 + R.uniform(-.13, .13); y1 = over(x, z); r = (.034, .046, .028, .058, .038, .030, .048, .032, .040)[j]; y = 1.94 + R.uniform(0, .36); kd, c = kinds[(k * 5 + j) % 8]; k += 1
            if j == 4: continue
            D.ball((x, y, z), r, kd, c, thread=max(.01, y1 - y - r * 1.35))
        if i % 3 == 0: D.R.append((D.R[-1][0], D.to((10.28, 2.10, zc)))); D.honey(.105, ((.46, .010, .016), (.012, .17, .055), (.70, .36, .04))[i // 3 % 3]); D.tube([(0, .1, 0), (0, over(10.28, zc) - 2.10, 0)], .0012, 3, (.6, .6, .6), METAL, caps=False); D.R.pop()
        elif i % 3 == 1: lantern(10.28, zc, 2.12, .085, (RED, GOLD))
        else: D.star((10.28, 2.10, zc), .115, (1, 0, .3), SILVER, METAL, (.35, .15), .30); D.star((10.28, 2.10, zc), .115, (-1, 0, -.3), SILVER, METAL, (.35, .15), .30); D.tube([(10.28, 2.2, zc), (10.28, over(10.28, zc), zc)], .0012, 3, (.6, .6, .6), METAL, caps=False)
def ceiling():
    b, w = 7.99, 13.18; Zb, Zw = (-9.4, -4.75, -.85, 3.95, 8.35, 13.0), (-7.1, -2.45, 1.8, 6.05, 10.7); y = lambda x, z: min(over(x, z), over(x + .1, z), over(x - .1, z)) - .035
    legs = [((b, Zb[i]), (w, Zw[i])) for i in range(5)] + [((w, Zw[i]), (b, Zb[i + 1])) for i in range(5)]
    for i, (p, q) in enumerate(legs): A, B = V(p[0], y(p[0] + (.12 if p[0] == b else -.12), p[1]), p[1]), V(q[0], y(q[0] + (.12 if q[0] == b else -.12), q[1]), q[1]); D.foil(swag(A, B, .15, 14), .15, ((RED, GOLD), (GREEN, SILVER), (BLUE, SILVER), (RED, GREEN))[i % 4])
    Yb, Yw = (-7.1, -2.45, 1.8, 6.05, 10.7), (-9.4, -4.75, -.2, 3.75, 8.35, 13.0); k = 0
    for i in range(5):
        for z in (Yw[i], Yw[i + 1]):
            k += 1; zb = Yb[i] if i != 2 else -.80 if z < 1 else 3.90      # (none of them in front of the banner)
            if i == 2 or k % 2: A, B = V(b, y(b + .12, zb), zb), V(w, y(w - .12, z), z); D.chain(swag(A, B, .20, 14))
            else: A, B = V(b, y(b + .12, zb), zb), V(w, y(w - .12, z), z); D.string(swag(A, B, .14, 18), 5, (WARM, REDL, AMB, GRNL, WARM, BLUL), .0085, 1, hang=.02)
    for z in Zb[1:-1]: D.star((b + .03, 2.36, z), .10, (1, 0, 0), GOLD, METAL, (.3, .15), .22) if 0 else None
    for x, z in ((10.55, -9.2), (10.6, .0), (10.6, 3.55), (9.2, 1.8), (11.95, 1.8)): lantern(x, z, over(x, z) - .20, .080, ((GREEN, GOLD), (RED, GOLD), (BLUE, SILVER))[int(z * 3) % 3])
def banner():
    t = 'MERRY CHRISTMAS'; w, h, p = .200, .234, .232; z = 1.32 + p * (len(t) - 1) / 2 + .06; y = 2.228; pts = []; i = 0
    for ch in t:
        if ch != ' ':
            q = 'L' + ch; yy = y + .004 * math.sin(z * 5); tl = R.uniform(-.025, .025)
            with D.at(7.972, yy, z, ry=PX, rz=tl): D.quad((-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, h, 0), (-w / 2, h, 0), q, gloss=.7); D.quad((-w / 2, 0, -.004), (-w / 2, h, -.004), (-w / 2, h, 0), (-w / 2, 0, 0), None, (.6, .4, .15), n=(-1, 0, 0))
        else: D.star((7.985, y + h / 2, z), .085, (1, 0, 0), GOLD, METAL, (.25, .1), .22)
        z -= p
def ropes():
    mix = ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD), (SATIN, RED), (GLASS, SILVER), (BANDS, RED)); L4 = (WARM, WARM, WARM, REDL, WARM, WARM, GRNL)
    for z0, z1, n in ((-1.93, 3.50, 4), (4.07, 7.63, 3), (8.20, 12.79, 4)):      # along the beam, over the thin one that's there
        P = np.concatenate([swag((8.015, 2.232, z0 + (z1 - z0) * i / n), (8.015, 2.232, z0 + (z1 - z0) * (i + 1) / n), .105, 10)[(1 if i else 0):] for i in range(n)]); D.rope(P, .078, 38, back=(-1, 0, 0), bulbs=9, hue=L4, balls=(3.4, (.030, .024, .036, .021), mix), wrap=GOLD)
        for i in range(n + 1): D.bow((8.105, 2.245, z0 + (z1 - z0) * i / n), .105, (1, 0, 0), RED, 1.15)
        for i in range(n): D.ball((8.05, 2.232 - .105 - .115, z0 + (z1 - z0) * (i + .5) / n), .042, *mix[i % 6], thread=.05)
    for z0, z1, n in ((-9.70, -.22, 5), (3.82, 13.30, 5)):      # over the windows
        P = np.concatenate([swag((13.13, 2.31, z0 + (z1 - z0) * i / n), (13.13, 2.31, z0 + (z1 - z0) * (i + 1) / n), .125, 10)[(1 if i else 0):] for i in range(n)]); D.rope(P, .070, 34, back=(1, 0, 0), bulbs=8, hue=(WARM,), balls=(2.6, (.026, .032, .020), mix))
        for i in range(n + 1): D.bow((13.045, 2.32, z0 + (z1 - z0) * i / n), .088, (-1, 0, 0), RED, 1.2)
    n = 8; z0, z1 = -8.22, 2.72      # along the bar, from its brass rail
    P = np.concatenate([swag((6.335, 1.000, z0 + (z1 - z0) * i / n), (6.335, 1.000, z0 + (z1 - z0) * (i + 1) / n), .085, 10)[(1 if i else 0):] for i in range(n)]); D.rope(P, .052, 40, back=(-1, .3, 0), bulbs=8, hue=(WARM,), balls=(3, (.020, .026, .016), mix))
    for i in range(n + 1): D.bow((6.392, 1.0, z0 + (z1 - z0) * i / n), .070, (1, 0, 0), RED, 1.1)
    a = 13.20; D.rope(smooth([(a, .95, -.045), (a, 1.7, -.03), (a, 2.16, .06), (a, 2.27, .30), (a, 2.20, 1.05), (a, 2.27, 1.8), (a, 2.20, 2.55), (a, 2.27, 3.30), (a, 2.16, 3.54), (a, 1.7, 3.63), (a, .95, 3.645)], 3), .068, 36, back=(1, 0, 0), bulbs=10, hue=(WARM,), balls=(3, (.026, .032, .020), mix), wrap=(.78, .04, .05))      # round the way in
    for z in (.30, 3.30): D.bow((13.12, 2.25, z), .11, (-1, 0, 0), RED, 1.4)
def wreaths():
    b = (3, (.018, .022, .014), ((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD)))
    for m in (3, 4.92, 6.9, 8.88, 10.86):      # one in the middle of every window, on a ribbon, to be seen from both sides
        for s in (-1, 1):
            z = 1.8 + s * m
            if (m, s) in ((3, -1), (4.92, 1), (6.9, 1)): continue      # (the tree, the chair and the board are in front of these)
            D.tube([(13.10, 2.25, z), (13.10, 1.80, z)], .010, 4, RED, CLOTH, (.35, 0), caps=False)
            with D.at(13.10, 1.62, z, ry=NX): D.wreath(.150, .062, (WARM,), RED, b, 46)
    for x, z, y in DOORS:
        with D.at(x, y, z, ry=PX): D.wreath(.175, .068, (WARM, REDL), RED, b, 48)
def poinsettia(k=1.0):
    D.lathe([(.055 * k, 0), (.075 * k, .10 * k), (.080 * k, .105 * k), (.078 * k, .115 * k), (.066 * k, .10 * k)], 16, GOLD, METAL, (.40, .12), wob=lambda j, q: .002 * (q % 2), two=True); r = AT
    for i in range(20): a = i * 2.39996; el = .55 - .5 * (i / 20); d = norm(V(math.sin(a), el, math.cos(a))); q = norm(np.cross(d, UP)); L = .13 * k; b = UP * .13 * k; P = [b + d * .02, b + d * L * .5 + q * L * .27, b + d * L - UP * .03 * k, b + d * L * .5 - q * L * .27]; D.add(P, [(0, 1, 2), (0, 2, 3)], PLAIN, norm(UP + d * .3), (.35, 0), (.014, .085, .022), two=True)
    for i in range(7):
        a = i * TAU / 6 * (i > 0); o = norm(V(math.sin(a) * .75 * (i > 0), 1, math.cos(a) * .75 * (i > 0))); p = UP * (.165 if i else .20) * k + V(math.sin(a), 0, math.cos(a)) * .078 * k * (i > 0); s = norm(np.cross((0, .01, 1), o)); u = np.cross(o, s)
        for n, Rr, ti, z in ((6, 1.0, .12, 0), (5, .66, .5, .008)):
            for j in range(n):
                b = (j + .5 * (n == 5) + R.uniform(-.1, .1)) / n * TAU; d = s * math.sin(b) + u * math.cos(b); q = s * math.cos(b) - u * math.sin(b); L = .078 * k * Rr * R.uniform(.88, 1.1); wd = L * .36; e = r[f'leaf{j % 2}']['r']; Q, U, N = [], [], []
                for t, hf in ((0, .34), (.42, 1.0), (1, .36)):
                    for v in (-1, 0, 1): Q.append(p + d * L * t + q * wd * hf * v + o * (z * k + L * (ti * t - .30 * t * t + .12 * abs(v) * hf))); U.append([e[0] + e[2] * (.5 + .5 * hf * v), e[1] + e[3] * (1 - t)]); N.append(norm(o - q * .5 * v - d * (ti - .4 * t)))
                D.add(Q, [t for g in (0, 3) for h in (0, 1) for t in ((g + h, g + h + 1, g + h + 4), (g + h, g + h + 4, g + h + 3))], LEAF, N, U, (.80, .80, .80), ax=d * 0 + UP, sd=(0, 0, 0), lit=1.0)
        e = r['knobs']['r']; g = .015 * k; c = p + o * .012 * k; D.add([c - s * g - u * g, c + s * g - u * g, c + s * g + u * g, c - s * g + u * g], [(0, 1, 2), (0, 2, 3)], LEAF, o, [[e[0], e[1] + e[3]], [e[0] + e[2], e[1] + e[3]], [e[0] + e[2], e[1]], [e[0], e[1]]], (.8, .8, .8), ax=UP, sd=(0, 0, 0))
def centres():
    D.small = 1
    for i, z in enumerate(TABLES):
        x = 10.26; y = under(x, z, 1.2) + .001
        with D.at(x, y, z, ry=i * .7):
            for j in range(11): a = j / 11 * TAU; D.sprig(('s2', 'b2', 's2')[j % 3], (math.sin(a) * .055, .012, math.cos(a) * .055), (math.sin(a + 1.0), .12, math.cos(a + 1.0)), UP, .34)
            for j in range(6): a = j / 6 * TAU + .3; D.ball((math.sin(a) * .082, .018, math.cos(a) * .082), (.015, .012, .017)[j % 3], *((GLASS, RED), (GLASS, GOLD), (GLITTER, GOLD))[j % 3])
            D.candle(.034, .092)
        for j, (dx, dz) in enumerate(((-.36, .12), (.38, -.14), (-.32, -.20), (.34, .20))):
            if (i + j) % 4 == 3: continue
            with D.at(x + dx, y, z + dz, ry=R.uniform(-.7, .7) + (j % 2) * 1.2): D.cracker(.20, .018, i + j)
    for x, z, ry in ((7.62, -3.05, 0), (12.02, 9.92, .4)): y = under(x, z, 1.5) + .001; D.R.append((turn(ry), V(x, y, z))); D.candle(.034, .09); D.R.pop()
    for x, z in POINS: y = under(x, z, 1.5) + .001; D.R.append((turn(x * 3), V(x, y, z))); poinsettia(1.05); D.R.pop(); D.shadow(x, z, .06, .06, 0, y + .001, .5, .05)
    D.small = 0
def stockings():
    """six along the pool room's high shelf"""
    out = [(-.055, 0), (-.058, -.10), (-.060, -.20), (-.050, -.262), (-.015, -.292), (.045, -.300), (.098, -.292), (.122, -.262), (.112, -.226), (.074, -.205), (.056, -.180), (.055, -.10), (.055, 0)]; cen = (0, -.15); n = len(out)
    for i in range(6):
        x = 5.42 + i * .33
        with D.at(x, 1.035, 13.40 - .10, ry=NZ, rz=R.uniform(-.05, .05)):
            c = ((.50, .014, .022), (.016, .20, .065), (.80, .78, .72), (.50, .014, .022), (.03, .08, .30), (.016, .20, .065))[i]; P, N, T, U = [], [], [], []
            for z, s in ((.030, 1),):
                for k in (.0, .62, 1.0):
                    for a, b in out: q = V(cen[0] + (a - cen[0]) * k, cen[1] + (b - cen[1]) * k, z * (1 - k ** 3)); P.append(q); N.append(norm(V((a - cen[0]) * k ** 2 * 14, (b - cen[1]) * k ** 2 * 5, 1))); U.append(((q[0] / .062) % 1, (q[1] / .062) % 1))
            for k in range(2):
                for j in range(n): a = k * n + j; b = k * n + (j + 1) % n; T += [(a, b, b + n), (a, b + n, a + n)]
            Q = np.array(P); F = np.array(T); q = Q[F.reshape(-1)]; nn = np.array(N)[F.reshape(-1)]; m = .062; uv = q[:, :2] / m; fl = np.repeat(np.floor(uv.reshape(-1, 3, 2).mean(1)), 3, 0); D.add(q, np.arange(len(q)).reshape(-1, 3), ART, nn, D.uv('t_knit', *np.clip(uv - fl, 0, 1).T), c, .02)
            D.lathe([(.062, -.052), (.070, -.045), (.071, .004), (.063, .012), (.052, .006)], 14, (.82, .81, .78), CLOTH, (1.0, 0), two=True); D.tube([(-.05, .0, -.0), (-.05, .03, -.02)], .003, 4, RED, CLOTH); D.bow((.0, -.055, .066), .03, (0, 0, 1), GOLD, .8) if i % 2 else D.star((0, -.10, .034), .024, (0, 0, 1), GOLD, METAL, (.3, .2), .12)
            [D.R.append((D.R[-1][0], D.to((-.012, .0, 0)))), D.present(.055, .06, .05, i % 7, GOLD, .02), D.R.pop()] if i % 2 == 0 else D.tube(smooth([(.01, -.02, 0), (.012, .055, 0), (.0, .085, 0), (-.024, .080, 0), (-.030, .062, 0)], 3), .006, 7, pic='t_stripes', m=.03, gloss=.6)
def cards():
    """the Christmas cards, on a string over the pool table's end of the room"""
    A, B = V(3.335, 2.36, 12.35), V(3.335, 2.36, 7.72); P = np.concatenate([swag(A + (B - A) * i / 3, A + (B - A) * (i + 1) / 3, .045, 8)[(1 if i else 0):] for i in range(3)]); D.tube(P, .0018, 3, RED, CLOTH, caps=False); Q = evenly(P, .185)
    for i, q in enumerate(Q[1:-1]):
        w, h = (.115, .145) if i % 3 else (.10, .125); o = .035
        with D.at(q[0] + .008, q[1] + .004, q[2], ry=PX, rz=R.uniform(-.06, .06)): D.quad((-w / 2, -h, o), (w / 2, -h, o), (w / 2, 0, 0), (-w / 2, 0, 0), f'card{(i * 5 + i // 6) % 6}', gloss=.2, two=True); D.quad((-w / 2, -h, 0), (w / 2, -h, 0), (w / 2, 0, 0), (-w / 2, 0, 0), None, (.7, .69, .66)); D.box(.012, .026, .008, ((.5, .02, .03), (.02, .2, .07))[i % 2], y=-.012, b=.001)
def tinsels():
    for P, w, c in TINS: D.tinsel(evenly(P, .05), w, c)

TABLES = (-7.62, -5.70, -3.95, -1.86, 4.20, 6.05, 7.90); DOORS = ((3.345, 3.20, 1.55), (3.345, 12.62, 1.55)); POINS = ((5.86, 2.50),)
BB = 3.67      # (the front of the shelves behind the bar)
TINS = [(swag((3.348, 2.085, -1.68 - i * .515), (3.348, 2.085, -2.195 - i * .515), .055, 8), .055, GOLD) for i in range(4)] + [(np.array([(3.350, 2.085, z), (3.352, 1.98, z + s * .03), (3.352, 1.84, z + s * .035)]), .055, GOLD) for z, s in ((-1.68, 1), (-3.74, -1))] + [(swag((BB + .02, 2.19, -8.17 + i * .60), (BB + .02, 2.19, -7.57 + i * .60), .07, 8), .055, (GOLD, (.78, .04, .05))[i % 2]) for i in range(5)] + [
    (np.array([(4.115, 1.19, -4.93), (4.10, 1.33, -4.935), (4.068, 1.440, -4.92), (4.066, 1.448, -4.75), (4.068, 1.440, -4.57), (4.10, 1.33, -4.555), (4.115, 1.19, -4.56)]), .045, (.78, .04, .05))]
if __name__ == '__main__':
    tree(12.36, -1.15); buffet(12.79, -6.85); raffle(12.80, -3.85); chair(12.66, 6.55); easel(12.80, 8.35, NX + .10); nativity(12.35, -9.66, 1.22); hanging(); ceiling(); banner(); ropes(); wreaths(); centres(); stockings(); cards(); tinsels(); bunches(13.25, 2.32, 1.8, .07); bunches(7.6, 2.20, 5.85, .03, 1.2)
    # snow out of a can in the corners of the windows (two panes to each)
    for m, w in ((3, 1.52), (4.92, 1.66), (6.9, 1.7), (8.88, 1.7), (10.86, 1.6)):
        for s in (-1, 1):
            z = 1.8 + s * m; X = 13.435
            for a, b in ((z - w / 2 + .05, z - .03), (z + .03, z + w / 2 - .05)):
                c = (a + b) / 2; hw = (b - a) / 2
                for sg in (-1, 1): D.patch((X, .075 + .17, c + sg * hw * .56), (0, 0, sg), (0, 1, 0), hw * .44, .17, .0, (.92, .95, .98, .88), 2)
    L, G = bake(D, near, (Rp, Rt)); o = 0
    for b in D.B:      # (the tree's own fairy lights were worked out with the tree)
        n = len(b['p'])
        if 'glow' in b: G[o:o + n] = b['glow']
        o += n
    ex = dict(tree=D.tree, core=AT['core']['r']); ex['tree']['drop'] = 1; save(f'{OUT}/clubdeck.tex', D, L, G, [('tree', lambda b: b['part'] == 'tree')] + [(n, lambda b, a=a, c=c: b['part'] != 'tree' and a <= b['p'][:, 2].mean() < c) for n, a, c in (('by the buffet', -99, -4.75), ('the middle', -4.75, 3.75), ('by the darts', 3.75, 99))], ex); prints(OUT)
