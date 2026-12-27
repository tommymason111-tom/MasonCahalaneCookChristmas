# The two trees, each as it stands in its house (tree.py): how far its needles reach at each height, where the bulbs and what can be taken off it are (the same sums as the house's own file), and what else hangs there
import math; import numpy as np; from bits import scatter, out_, UP, norm, V, TAU
hexs = (0xff3030, 0x30ff50, 0x3080ff, 0xffd030, 0xff40ff); GOLD = (0.83, 0.47, 0.095); RED = (0.55, 0.010, 0.014)
def spiral(E, y0, y1, turns, ph, seg, clear, room, over=0.004, sag=0.010, puff=0.0):
    """round and round the outside, hanging a little between branches, up or down out of the way of what's there already"""
    n = int(turns * seg); Q = []
    for i in range(n + 1): u = i / n; a = ph + u * TAU * turns; y = y0 + (y1 - y0) * u + sag * math.sin(a * 5) + sag * 0.6 * math.sin(a * 8 + 1); Q.append(out_(a) * (E(y) + over) + UP * y)
    Q = np.array(Q)
    for _ in range(30):
        d = Q[:, None] - np.array(clear)[None]; l = np.linalg.norm(d, axis=-1); k = np.where(l < room, (room - l) * np.sign(d[..., 1] + 1e-6), 0).sum(1) * 0.4; k = np.convolve(np.pad(k, 4, 'edge'), np.hanning(11)[1:-1] / 5, 'valid') * 1.7; Q[:, 1] += k; Q[1:-1, 1] = Q[1:-1, 1] * 0.7 + (Q[:-2, 1] + Q[2:, 1]) * 0.15; r = np.hypot(Q[:, 0], Q[:, 2]); e = np.array([E(y) + over for y in Q[:, 1]]); Q[:, [0, 2]] *= (e / r)[:, None]
    if puff: k = np.arange(n + 1); r = np.hypot(Q[:, 0], Q[:, 2]); b = puff * (np.sin(k * 51.3 / seg) + 0.6 * np.sin(k * 31.5 / seg + 1)); Q[:, [0, 2]] *= ((r + b) / r)[:, None]; Q[:, 1] += puff * 0.5 * np.sin(k * 51.3 / seg + 1.4)      # (a ribbon doesn't lie flat: it stands off a bit between where it's tucked in)
    return Q
# ---------------- Tewkes Road: slim, in the corner by the front window, bulbs of five colours, purple chocolates, old-fashioned baubles in red, gold and cream
SC = 1.1      # (the house was made that much bigger afterwards, so what's on the tree is that much further out)
def tw_R(y): f = (y - 0.46) / (2.13 - 0.25 - 0.46); return max(0.08, 0.4 * (1 - f * 0.88) + 0.05) * 0.95 + 0.015
def tw_bulbs():
    L = []
    for i in range(110): u = i / 110; y = 0.46 + u * (2.13 - 0.46 - 0.3); a = u * TAU * 5.5 + 1; R = tw_R(y); L.append((math.cos(a) * R * SC, y - R * 0.12, math.sin(a) * R * SC, hexs[i % 5]))
    return L
def tw_others():
    L = []
    for i in range(34): f = 0.08 + ((i * 7) % 34) / 34 * 0.8; y = 0.46 + 1.22 * f; R = (0.4 * (1 - f * 0.9) + 0.05) * 1.02 * SC; a = i * 2.39996; L.append((V(math.cos(a) * R, y + 0.012, math.sin(a) * R), 0.034))
    return L
def tw_reach(y): R = tw_R(y + 0.05) * SC + 0.012; k = min(max((y - 1.80) / 0.32, 0), 1); return R * (1 - k) + 0.035 * k
def tw_hang(rng, E, K):
    front = norm(V(0.75, 0, -0.65)); L = []; choc = [(p, 0.034) for p, _ in tw_others()]; bul = [(np.array(b[:3]), 0.012) for b in tw_bulbs()]; taken = choc + bul
    big = lambda i: (0.043, 0.036, 0.040, 0.031, 0.035)[i % 5]
    kinds = [('GLASS', (0.56, 0.010, 0.014)), ('GLASS', (0.86, 0.47, 0.085)), ('SATIN', (0.80, 0.70, 0.55)), ('GLITTER', (0.80, 0.44, 0.085)), ('BANDS', (0.52, 0.012, 0.016)), ('GLASS', (0.33, 0.006, 0.012)), ('GLASS', (0.86, 0.47, 0.085)), ('GLITTER', (0.42, 0.010, 0.014)), ('SATIN', (0.80, 0.44, 0.09))]
    for i, (p, a, r) in enumerate(scatter(rng, E, 6, 0.62, 1.7, 0.045, taken, front, -0.1, 0.1)): L.append(dict(what='bow', p=p, r=0.05, size=0.056 - 0.012 * (p[1] - 0.6), col=GOLD))
    for i, (p, a, r) in enumerate(scatter(rng, E, 36, 0.50, 1.86, big, taken, front, -0.45, 0.35)): r *= 1 - 0.22 * (p[1] - 0.5) / 1.36; k = kinds[i % 9]; L.append(dict(what='ball', p=p, r=r, size=r, kind=K[k[0]], col=k[1]))
    for i, (p, a, r) in enumerate(scatter(rng, E, 7, 0.60, 1.80, 0.034, taken, front, -0.2, 0.1)): L.append(dict(what='drop', p=p, r=0.030, size=1.0, kind=K['METAL'], col=(GOLD, RED, (0.72, 0.72, 0.74))[i % 3]))
    for i, (p, a, r) in enumerate(scatter(rng, E, 7, 0.60, 1.75, 0.034, taken, front, -0.2, 0.0)): L.append(dict(what='star', p=p, r=0.034, size=0.036, kind=K['PLAIN'], col=(0.42, 0.24, 0.11), uv=(0.1, 0), turn=rng.uniform(-0.3, 0.3), deep=0.10))
    for p, a, r in scatter(rng, E, 7, 0.60, 1.70, 0.034, taken, front, 0.05, -0.3): L.append(dict(what='spare', p=p, r=0.036))      # (room for the ones that swing when they're touched: xmas/details_more2.js)
    L.append(dict(what='band', p=V(0, -5, 0), r=0, way=spiral(E, 0.56, 1.88, 3.4, 2.2, 22, [p for p, _ in choc] + [np.array(h['p']) for h in L], 0.050), size=0.044, kind=K['TINSEL'], col=(0.95, 0.60, 0.16)))
    L.append(dict(what='star', p=norm(front) * 0.012 + UP * 2.222, r=0.1, size=0.118, kind=K['METAL'], col=(0.92, 0.55, 0.12), uv=(0.35, 0.35), deep=0.22)); L.append(dict(what='bow', p=norm(front) * 0.075 + UP * 2.045, r=0.07, size=0.098, col=GOLD, tails=1.35, wide=0.9))
    # (a red pot in gold foil, crimped round the top; the trunk; the moss it stands in)
    L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.0, 0.002), (0.186, 0.002), (0.194, 0.012), (0.205, 0.09), (0.219, 0.17), (0.231, 0.238)], kind=K['PLAIN'], col=(0.46, 0.012, 0.016), uv=(0.75, 0), seg=24)); L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.229, 0.205), (0.238, 0.215), (0.240, 0.245), (0.262, 0.290), (0.250, 0.292), (0.222, 0.262)], kind=K['METAL'], col=GOLD, uv=(0.45, 0.9), seg=36, wob=lambda j, k: (0.007 if j in (3, 4) else 0.002) * (1 if k % 2 else -1)))
    L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.225, 0.258), (0.12, 0.268), (0.0, 0.272)], kind=K['PLAIN'], col=(0.035, 0.045, 0.014), uv=(0, 0), seg=12)); L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.032, 0.262), (0.026, 0.45), (0.022, 0.70)], kind=K['PLAIN'], col=(0.13, 0.075, 0.038), uv=(0, 0), seg=7))
    return L
# ---------------- Sandy Bay: tall and slim by the French doors, warm white lights with a few coloured ones among them, red poinsettias, silver and red baubles, a red ribbon round and round it
def sb_bulbs():
    L = []
    for i in range(80): f = 0.02 + i / 80 * 0.9; a = i * 2.9; r = 0.46 * (1 - f * 0.88) * 1.03; L.append((math.cos(a) * r, 0.42 + f * 1.83, math.sin(a) * r, 0xfff0c8))
    for i in range(70): f = i / 70 * 0.92; a = i * 2.4; r = 0.415 * (1 - f * 0.88); L.append((math.cos(a) * r, 0.47 + f * 1.83, math.sin(a) * r, (0xffd070, 0xff4040, 0x60a0ff, 0xffd070, 0x70ff90)[i % 5]))
    return L
def sb_reach(y): f = (y - 0.42) / 1.83; R = max(0.085, 0.474 * (1 - f * 0.88)) + 0.012; k = min(max((y - 2.10) / 0.30, 0), 1); return R * (1 - k) + 0.035 * k
def sb_hang(rng, E, K):
    front = norm(V(-0.70, 0, 0.72)); L = []; bul = [(np.array(b[:3]), 0.010) for b in sb_bulbs()]; taken = list(bul); silver = (0.80, 0.81, 0.84)
    way = spiral(E, 0.56, 2.08, 3.9, 1.0, 50, [V(0, -5, 0)], 0.01, 0.016, 0.012, 0.006); L.append(dict(what='band', p=V(0, -5, 0), r=0, way=way, size=0.044, kind=K['CLOTH'], col=(0.46, 0.008, 0.014), edged=True, press=True)); taken += [(q, 0.027) for q in way]      # (the ribbon first, and everything else hung clear of it)
    big = lambda i: (0.044, 0.036, 0.040, 0.032, 0.037)[i % 5]
    kinds = [('GLASS', silver), ('GLASS', (0.56, 0.010, 0.014)), ('GLITTER', silver), ('SATIN', (0.50, 0.012, 0.018)), ('GLASS', silver), ('GLITTER', (0.50, 0.010, 0.014)), ('SATIN', (0.74, 0.75, 0.78)), ('BANDS', (0.52, 0.012, 0.016))]
    for i, (p, a, r) in enumerate(scatter(rng, E, 20, 0.52, 2.0, 0.062, taken, front, -0.35, 0.0)): L.append(dict(what='flower', p=p, r=0.055, size=0.074 - 0.020 * (p[1] - 0.52) / 1.5, col=(0.95, 0.95, 0.95), turn=rng.random()))
    for i, (p, a, r) in enumerate(scatter(rng, E, 38, 0.48, 2.06, big, taken, front, -0.45, 0.35)): r *= 1 - 0.24 * (p[1] - 0.5) / 1.6; k = kinds[i % 8]; L.append(dict(what='ball', p=p, r=r, size=r, kind=K[k[0]], col=k[1]))
    for i, (p, a, r) in enumerate(scatter(rng, E, 11, 1.35, 2.16, 0.026, taken, front, -0.35, 0.35)): k = kinds[(i * 3 + 1) % 8]; L.append(dict(what='ball', p=p, r=r, size=r, kind=K[k[0]], col=k[1]))      # (little ones towards the top)
    for p, a, r in scatter(rng, E, 7, 0.60, 1.80, 0.034, taken, front, 0.05, -0.3): L.append(dict(what='spare', p=p, r=0.036))      # (room for the ones that swing when they're touched: xmas/details_more2.js)
    L.append(dict(what='star', p=norm(front) * 0.012 + UP * 2.50, r=0.1, size=0.130, kind=K['METAL'], col=(0.92, 0.55, 0.12), uv=(0.35, 0.35), deep=0.22)); L.append(dict(what='bow', p=norm(front) * 0.080 + UP * 2.305, r=0.07, size=0.115, col=(0.46, 0.008, 0.014), tails=1.5, wide=0.95, edged=True))
    L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.0, 0.002), (0.186, 0.002), (0.195, 0.012), (0.208, 0.11), (0.222, 0.20), (0.232, 0.275)], kind=K['PLAIN'], col=(0.46, 0.012, 0.016), uv=(0.75, 0), seg=24)); L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.229, 0.240), (0.238, 0.250), (0.240, 0.282), (0.262, 0.328), (0.250, 0.330), (0.222, 0.300)], kind=K['METAL'], col=GOLD, uv=(0.45, 0.9), seg=36, wob=lambda j, k: (0.007 if j in (3, 4) else 0.002) * (1 if k % 2 else -1)))
    L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.225, 0.296), (0.12, 0.306), (0.0, 0.310)], kind=K['PLAIN'], col=(0.035, 0.045, 0.014), uv=(0, 0), seg=12)); L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.034, 0.300), (0.028, 0.50), (0.023, 0.80)], kind=K['PLAIN'], col=(0.13, 0.075, 0.038), uv=(0, 0), seg=7))
    return L
# ---------------- the clubhouse at Sandy Bay (js/xmas/club_deck.js): a broad one in the window by the doors, under a low ceiling; bulbs of every colour among warm white ones, old glass baubles in red, gold, green and blue, two lots of gold tinsel, red bows
def cb_reach(y): f = (y - 0.40) / 1.74; R = max(0.080, 0.655 * (1 - f * 0.90)) + 0.012; k = min(max((y - 1.98) / 0.22, 0), 1); return R * (1 - k) + 0.035 * k
def cb_bulbs():
    L = []
    for i in range(190): u = ((i + 0.5) / 190) ** 0.80 ; y = 0.44 + u * 1.66; a = i * 2.39996 + 0.4; R = cb_reach(y) - 0.022 + 0.018 * math.sin(i * 1.7); L.append((math.cos(a) * R, y - R * 0.10, math.sin(a) * R, 0xffe0a8 if i % 2 else hexs[(i // 2) % 5]))
    return L
def cb_hang(rng, E, K):
    front = norm(V(-0.95, 0, 0.30)); L = []; taken = [(np.array(b[:3]), 0.010) for b in cb_bulbs()]; silver = (0.80, 0.81, 0.84); BLUE = (0.020, 0.080, 0.42); GREEN = (0.012, 0.20, 0.050)
    for k, (t, ph) in enumerate(((3.1, 0.6), (3.1, 0.6 + math.pi))): way = spiral(E, 0.58, 1.96, t, ph, 34, [V(0, -5, 0)], 0.01, 0.014, 0.022); L.append(dict(what='band', p=V(0, -5, 0), r=0, way=way, size=0.052, kind=K['TINSEL'], col=((0.95, 0.58, 0.14), (0.86, 0.88, 0.92))[k])); taken += [(q, 0.022) for q in way[::2]]
    big = lambda i: (0.052, 0.040, 0.046, 0.034, 0.043)[i % 5]
    kinds = [('GLASS', (0.58, 0.010, 0.014)), ('GLASS', (0.86, 0.47, 0.085)), ('SATIN', GREEN), ('GLITTER', (0.52, 0.010, 0.014)), ('BANDS', (0.52, 0.012, 0.016)), ('GLASS', BLUE), ('GLITTER', (0.80, 0.44, 0.085)), ('SATIN', (0.60, 0.012, 0.020)), ('GLASS', silver), ('GLASS', GREEN), ('BANDS', BLUE)]
    for i, (p, a, r) in enumerate(scatter(rng, E, 13, 0.60, 1.86, 0.050, taken, front, -0.5, 0.1)): L.append(dict(what='bow', p=p, r=0.055, size=0.070 - 0.016 * (p[1] - 0.6), col=(0.50, 0.008, 0.012), edged=True))
    for i, (p, a, r) in enumerate(scatter(rng, E, 74, 0.46, 1.98, big, taken, front, -0.60, 0.35)): r *= 1 - 0.24 * (p[1] - 0.5) / 1.5; k = kinds[i % 11]; L.append(dict(what='ball', p=p, r=r, size=r, kind=K[k[0]], col=k[1]))
    for i, (p, a, r) in enumerate(scatter(rng, E, 12, 0.60, 1.90, 0.034, taken, front, -0.4, 0.1)): L.append(dict(what='drop', p=p, r=0.030, size=1.15, kind=K['METAL'], col=(GOLD, (0.55, 0.010, 0.014), (0.72, 0.72, 0.74))[i % 3]))
    for i, (p, a, r) in enumerate(scatter(rng, E, 10, 0.60, 1.80, 0.034, taken, front, -0.4, 0.0)): L.append(dict(what='star', p=p, r=0.036, size=0.042, kind=K['PLAIN'], col=(0.42, 0.24, 0.11), uv=(0.1, 0), turn=rng.uniform(-0.3, 0.3), deep=0.10))
    L.append(dict(what='star', p=norm(front) * 0.012 + UP * 2.315, r=0.1, size=0.135, kind=K['METAL'], col=(0.92, 0.55, 0.12), uv=(0.35, 0.35), deep=0.22)); L.append(dict(what='bow', p=norm(front) * 0.085 + UP * 2.125, r=0.07, size=0.120, col=(0.50, 0.008, 0.012), tails=1.5, wide=0.95, edged=True))
    L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.0, 0.002), (0.206, 0.002), (0.214, 0.012), (0.226, 0.10), (0.240, 0.18), (0.252, 0.250)], kind=K['PLAIN'], col=(0.46, 0.012, 0.016), uv=(0.75, 0), seg=26)); L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.249, 0.216), (0.258, 0.226), (0.260, 0.258), (0.284, 0.304), (0.271, 0.306), (0.242, 0.276)], kind=K['METAL'], col=GOLD, uv=(0.45, 0.9), seg=38, wob=lambda j, k: (0.007 if j in (3, 4) else 0.002) * (1 if k % 2 else -1)))
    L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.244, 0.270), (0.12, 0.282), (0.0, 0.286)], kind=K['PLAIN'], col=(0.035, 0.045, 0.014), uv=(0, 0), seg=12)); L.append(dict(what='turned', p=V(0, 0, 0), r=0, prof=[(0.040, 0.276), (0.032, 0.46), (0.026, 0.76)], kind=K['PLAIN'], col=(0.13, 0.075, 0.038), uv=(0, 0), seg=7))
    return L
HOUSES = dict(club=dict(seed=33, needles=(0.36, 2.02), top=2.24, reach=cb_reach, boughs=430, shoots=360, size=1.0, bulbs=cb_bulbs, others=lambda: [], hang=cb_hang, bright=0.0016, walls=[], floor=0.0), sandybay=dict(seed=21, needles=(0.38, 2.20), top=2.42, reach=sb_reach, boughs=320, shoots=280, size=0.94, bulbs=sb_bulbs, others=lambda: [], hang=sb_hang, bright=0.0016, walls=[(1, 0, 0.575), (0, -1, 0.640)], floor=0.014, shades=[(1, 0, 0.575, -0.62, 0.8, 0.0, 2.45), (0, -1, 0.641, -0.44, 0.35, 0.10, 2.09), (0, -1, 0.658, 0.35, 0.56, 0.10, 2.45), (0, -1, 0.658, -0.44, 0.35, 2.09, 2.45)])      # (shades: what its shadow falls on. That way there's a tall window with blinds, nearer than the wall round it)
 , tewkes=dict(seed=7, needles=(0.36, 1.94), top=2.15, reach=tw_reach, boughs=285, shoots=250, size=0.92, bulbs=tw_bulbs, others=tw_others, hang=tw_hang, bright=0.0022, walls=[(-1, 0, 0.36), (0, 1, 0.492)], floor=0.012))
