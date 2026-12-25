# Paper, print and games on the table: the Monopoly board half way through a game, a red book, the paper, a jigsaw on its tray, a game of rummy,
# Nan's bingo book and her dabbers, and her word search with her glasses on it
from base import *
MM = 0.001


# ------------------------------------------------------------------ bits these share
def rr(w, h, r, n=4, cx=0.0, cy=0.0):
    """a rounded rectangle's outline, anticlockwise from above"""
    o = []
    for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(n + 1): a = (k + i / n) * TAU / 4; o.append((cx + sx * (w / 2 - r) + math.cos(a) * r, cy + sy * (h / 2 - r) + math.sin(a) * r))
    return o
def turn(P, at=(0, 0), rot=0.0): c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); return [(at[0] + x * c - y * s, at[1] + x * s + y * c) for x, y in P]
def plate(name, O, z0, z1, top, side, at=(0, 0), rot=0.0, box=None, lo=False, bevel=0.0):
    """a flat piece lying on the table: O its outline (x, y) anticlockwise, from z0 up to z1; `top` is its printed face (u, v 0..1 over box = (x0, y0, x1, y1), its own size if not said), `side` its edge.
    No underside. bevel: a slope round the top edge. lo: 'same' unless this is somebody else's light one (True)"""
    X = [p[0] for p in O]; Y = [p[1] for p in O]; x0, y0, x1, y1 = box or (min(X), min(Y), max(X), max(Y)); n = len(O); q = turn(O, at, rot); V = [(x, y, z0) for x, y in q]; F, U, MI = [], [], []; k = n
    if bevel:
        c = np.array(O); d = np.roll(c, -1, 0) - np.roll(c, 1, 0); d /= np.linalg.norm(d, axis=1)[:, None]; inn = c - np.c_[d[:, 1], -d[:, 0]] * bevel; V += [(x, y, z1 - bevel) for x, y in q] + [(x, y, z1) for x, y in turn(inn, at, rot)]; T = [tuple(p) for p in inn]; k = 2 * n
    else: V += [(x, y, z1) for x, y in q]; T = O
    F.append(list(range(k, k + n))); U += [((x - x0) / (x1 - x0), (y - y0) / (y1 - y0)) for x, y in T]; MI.append(0)
    for lay in range(k // n):
        for i in range(n): j = (i + 1) % n; F.append([lay * n + i, lay * n + j, (lay + 1) * n + j, (lay + 1) * n + i]); U += [(i / n, lay * 0.5), ((i + 1) / n, lay * 0.5), ((i + 1) / n, lay * 0.5 + 0.5), (i / n, lay * 0.5 + 0.5)]; MI.append(1)
    o = mesh(name, V, F, [top, side], None, U); o.data.polygons.foreach_set('material_index', MI); shade(o, 30)
    return o if lo else same(o)
def outline(polys, step=0.0003, tol=0.00035):
    """the outline round several flat pieces lying across each other, with as few corners as will do"""
    from skimage.draw import polygon
    from skimage.measure import find_contours, approximate_polygon
    A = np.concatenate([np.array(p) for p in polys]); lo = A.min(0) - step * 4; n = np.ceil((A.max(0) - lo) / step).astype(int) + 5; G = np.zeros(n)
    for p in polys: q = (np.array(p) - lo) / step; r, c = polygon(q[:, 0], q[:, 1], G.shape); G[r, c] = 1
    out = []
    for c in find_contours(G, 0.5):
        q = approximate_polygon(c, tol / step)[:-1] * step + lo; a = np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1]) / 2
        if abs(a) > 1e-5: out.append([tuple(p) for p in (q if a > 0 else q[::-1])])
    return sorted(out, key=lambda o: -abs(sum(o[i][0] * o[i - 1][1] - o[i - 1][0] * o[i][1] for i in range(len(o)))))
def heap(name, parts, polys, z0, z1, top, side, tol=0.0004):
    """several thin pieces lying across each other: all detail, on one light plate the shape of the lot"""
    onto(*parts); q = plate(name + '_lo', outline(polys, tol=tol)[0], z0, z1, top, side, lo=True); LOW[parts[0].name] = q; return q
def printed(name, path, gloss=0.35, texel=1.0, bump=None, more=None):
    """a printed face: the picture over its u, v"""
    def f(n):
        c = n.img(path)[0]; d = dict(col=c, gloss=gloss)
        if more: d.update(more(n, c))
        if bump: d['bump'] = bump(n)
        return d
    return mat(name, make=f, texel=texel)
def grey(n, path, uv=None):
    """a picture used as a height, not a colour"""
    q = n.new('ShaderNodeTexImage', extension='EXTEND', interpolation='Cubic'); q.image = bpy.data.images.load(path, check_existing=True); q.image.colorspace_settings.name = 'Non-Color'; n.put(q.inputs[0], uv or n.uv()); return q.outputs[0]
def tx(x, y, s, size, font='Montserrat', w=600, fill='#17150f', mid='middle', more=''): return f'<text x="{x:.1f}" y="{y:.1f}" text-anchor="{mid}" font-family="{font}" font-weight="{w}" font-size="{size}" fill="{fill}" {more}>{s}</text>'
def bars(x, y, w, n, step, h=2.0, fill='#555', last=0.6, r=None):
    """lines of small print, too small to read"""
    return ''.join(f'<rect x="{x}" y="{y + i * step:.1f}" width="{w * (last if i == n - 1 else 1 - (0.0 if not r else r.random() * 0.12)):.1f}" height="{h}" fill="{fill}"/>' for i in range(n))


# ------------------------------------------------------------------ laying the printed faces out in the picture
# (Blender's own way of packing them never finishes on a few of these: long thin edges beside one big page. So here it's done with plain rectangles, each turned square to the picture first,
# which keeps the print crisp too. It takes the place of bpy.ops.uv.pack_islands while this file's things are being made.)
def pack_rects(rects, m):
    """rects: [(w, h)] into a 1 x 1 page, m between them: the biggest they'll go -> (scale, [(x, y, turned)])"""
    order = sorted(range(len(rects)), key=lambda i: -max(rects[i]) * 1000 - min(rects[i]))
    def fit(k):
        free = [(m / 2, m / 2, 1 - m, 1 - m)]; out = {}
        for i in order:
            w, h = rects[i][0] * k + m, rects[i][1] * k + m; best = None
            for x, y, a, b in free:
                for t, (p, q) in enumerate(((w, h), (h, w))):
                    if p <= a and q <= b and (best is None or (min(a - p, b - q), y, x) < best[0]): best = ((min(a - p, b - q), y, x), x, y, p, q, t)
            if best is None: return None
            _, x, y, p, q, t = best; out[i] = (x, y, t); new = []
            for r in free:
                X, Y, a, b = r
                if x >= X + a - 1e-9 or x + p <= X + 1e-9 or y >= Y + b - 1e-9 or y + q <= Y + 1e-9: new.append(r); continue
                if x > X + 1e-9: new.append((X, Y, x - X, b))
                if x + p < X + a - 1e-9: new.append((x + p, Y, X + a - x - p, b))
                if y > Y + 1e-9: new.append((X, Y, a, y - Y))
                if y + q < Y + b - 1e-9: new.append((X, y + q, a, Y + b - y - q))
            new = [r for r in set(new) if min(r[2], r[3]) > m * 1.2]; free = [r for r in new if not any(o is not r and o[0] <= r[0] + 1e-9 and o[1] <= r[1] + 1e-9 and o[0] + o[2] >= r[0] + r[2] - 1e-9 and o[1] + o[3] >= r[1] + r[3] - 1e-9 for o in new)]
        return out
    lo, hi = 0.0, 1.2 / math.sqrt(sum(w * h for w, h in rects)); good = None
    for _ in range(13):
        k = (lo + hi) / 2; o = fit(k)
        if o: lo, good = k, o
        else: hi = k
    return lo, good
def pack_uv(margin=0.01, **k):
    bpy.ops.object.mode_set(mode='OBJECT'); me = bpy.context.view_layer.objects.active.data; n = len(me.loops); U = me.uv_layers['bake'].data; uv = np.empty(n * 2, 'f'); U.foreach_get('uv', uv); uv = uv.reshape(-1, 2).astype('f8'); vi = np.empty(n, 'i4'); me.loops.foreach_get('vertex_index', vi); par = {}
    def find(a):
        while par.setdefault(a, a) != a: par[a] = par[par[a]]; a = par[a]
        return a
    key = [(int(v), round(float(u[0]) * 1e5), round(float(u[1]) * 1e5)) for v, u in zip(vi, uv)]; G = {}
    for p in me.polygons:
        a = find(key[p.loop_start])
        for l in list(p.loop_indices)[1:]: par[find(key[l])] = a
    for p in me.polygons: G.setdefault(find(key[p.loop_start]), []).extend(p.loop_indices)
    L = list(G.values()); R = []
    for ls in L:      # turned to the smallest box it fits in (a rectangle: square on)
        q = uv[ls]; q = q - q.mean(0); best = None
        from scipy.spatial import ConvexHull
        try: h = q[ConvexHull(q).vertices]
        except Exception: h = q
        for i in range(len(h)):
            d = h[(i + 1) % len(h)] - h[i]; e = np.hypot(*d)
            if e < 1e-9: continue
            c, s = d / e; M = np.array([[c, -s], [s, c]]); w = h @ M; w = w.max(0) - w.min(0)
            if best is None or w[0] * w[1] < best[0] - 1e-9: best = (w[0] * w[1], M)
        if best: q = q @ best[1]
        q = q - q.min(0); uv[ls] = q; R.append(tuple(np.maximum(q.max(0), 1e-6)))
    k, at = pack_rects(R, margin)
    for i, ls in enumerate(L):
        x, y, t = at[i]; q = uv[ls] * k
        if t: q = np.c_[q[:, 1], R[i][0] * k - q[:, 0]]
        uv[ls] = q + (x + margin / 2, y + margin / 2)
    U.foreach_set('uv', uv.astype('f').ravel()); bpy.ops.object.mode_set(mode='EDIT')
class _Ops:
    def __init__(s, o, **mine): s._o = o; s.__dict__.update(mine)
    def __getattr__(s, k): return getattr(s._o, k)
_bake = bpy.ops.object.bake
def bake_tight(**k): k['margin'] = 1; return _bake(**k)      # (six dots of margin run over the next picture along, which may have been baked already; finish() fills in round everything after)
bpy.ops.uv = _Ops(bpy.ops.uv, pack_islands=pack_uv); bpy.ops.object = _Ops(bpy.ops.object, bake=bake_tight)


# ------------------------------------------------------------------ Monopoly
MB = 0.0040      # how high the board's face is
def mono_board():
    """the printed board, 1000 to the half metre"""
    K = '#17140f'; C, W = 136.0, (1000 - 272) / 9; g = []; A = lambda s: s.replace('&', '&amp;')
    bar = dict(brown='#8f2222', blue='#5b97e0', pink='#c93a80', orange='#ee8a1e', red='#df3a22', yellow='#f3e21a', green='#109a48', purple='#46309c')
    name = lambda x, y, L, sz, p: ''.join(tx(x, y + i * sz * 1.0, A(l), sz, w=700, fill=K, more='' if len(l) * sz * 0.72 < 75 else 'textLength="75" lengthAdjust="spacingAndGlyphs"') for i, l in enumerate(L)) + (tx(x, y + len(L) * sz * 1.02 + 0.5, '£' + str(p), sz, w=700, fill=K) if p else '')
    train = lambda x, y, s=1.0: f'<g transform="translate({x} {y}) scale({s})"><path d="M-36 9 V-15 H-18 V-7 H8 V-14 H16 V-7 H27 L34 1 V9Z" fill="#14843c" stroke="{K}" stroke-width="2.4"/><path d="M-39 -15 H-15 M8 -15 H17 M-30 -9 H-23 M28 -7 V-13 H33 V-5 M34 9 L41 13 H30" stroke="{K}" stroke-width="3" fill="none"/>' + ''.join(f'<circle cx="{a}" cy="12" r="{r}" fill="{K}"/><circle cx="{a}" cy="12" r="{r * 0.35}" fill="#14843c"/>' for a, r in ((-28, 5.5), (-15, 5.5), (-2, 5.5), (11, 5.5), (24, 5))) + '</g>'
    ask = lambda x, y, c: f'<g transform="translate({x} {y})"><path d="M-17 -17 C-19 -44 21 -46 20 -19 C19 -2 -4 -2 -2 16" fill="none" stroke="{K}" stroke-width="15" stroke-linecap="round"/><circle cy="35" cx="-1" r="8.6" fill="{K}"/><path d="M-17 -17 C-19 -44 21 -46 20 -19 C19 -2 -4 -2 -2 16" fill="none" stroke="{c}" stroke-width="10" stroke-linecap="round"/><circle cy="35" cx="-1" r="6.2" fill="{c}"/></g>'
    P = lambda col, L, p: lambda x: f'<rect x="{x - W / 2}" y="864" width="{W}" height="25" fill="{bar[col]}"/><path d="M{x - W / 2} 889 H{x + W / 2}" stroke="{K}" stroke-width="2.4"/>' + name(x, 903, L, 12.6, p) + f'<g transform="rotate(180 {x} 965)">' + name(x, 957 - (0 if len(L) < 2 else 6), L, 12.6, p) + '</g>'
    St = lambda L: lambda x: name(x, 878, L, 12, None) + tx(x, 903.5, '£200', 11.5, w=700) + train(x, 930, 0.86) + f'<g transform="rotate(180 {x} 931)">' + name(x, 882, L, 12, None) + '</g>'
    Ch = lambda c: lambda x: tx(x, 880, 'CHANCE', 11.5, w=700) + ask(x, 936, c)
    CC = lambda x: tx(x, 880, 'COMMUNITY', 11, w=700, more='textLength="72" lengthAdjust="spacingAndGlyphs"') + tx(x, 892, 'CHEST', 11, w=700) + f'<g transform="translate({x} 945)"><path d="M-25 20 V-6 H25 V20Z" fill="#e2a53a" stroke="{K}" stroke-width="2.4"/><path d="M-25 -6 C-23 -23 23 -23 25 -6Z" fill="#c88428" stroke="{K}" stroke-width="2.4"/><path d="M-15 -5 V19 M15 -5 V19 M-25 2 H25" stroke="{K}" stroke-width="2.6"/><rect x="-5" y="-3" width="10" height="11" fill="#f6eeda" stroke="{K}" stroke-width="2"/></g>'
    Tax = lambda L, p: lambda x: ''.join(tx(x, 898 + i * 17, l, 15, w=600) for i, l in enumerate(L)) + f'<rect x="{x - 4}" y="{x * 0 + 925}" width="8" height="8" transform="rotate(45 {x} 929)" fill="{K}"/>' + tx(x, 955, 'PAY £%d' % p, 14, w=600)
    bulb = lambda x: tx(x, 878, 'ELECTRIC', 11, w=700) + tx(x, 890, 'COMPANY', 11, w=700) + f'<g transform="translate({x} 930)"><path d="M-7 20 C-7 11 -17 7 -17 -7 C-17 -27 17 -27 17 -7 C17 7 7 11 7 20Z" fill="#efe51d" stroke="{K}" stroke-width="2.6"/><path d="M-5 14 L-7 -4 L0 3 L7 -4 L5 14 M-7 23 H7 M-6 27 H6 M-4 31 H4" stroke="{K}" stroke-width="2.6" fill="none"/><path d="M-25 -9 H-32 M25 -9 H32 M-20 -24 L-26 -29 M20 -24 L26 -29 M-21 7 L-28 11 M21 7 L28 11" stroke="{K}" stroke-width="2.4"/></g>' + tx(x, 984, '£150', 11, w=700)
    tap = lambda x: tx(x, 878, 'WATER', 11, w=700) + tx(x, 890, 'WORKS', 11, w=700) + f'<g transform="translate({x} 932)"><path d="M32 -9 H-14 C-28 -9 -31 0 -31 13 H-19 C-19 7 -17 5 -10 5 H32Z" fill="#f4f6f6" stroke="{K}" stroke-width="2.8"/><path d="M4 -9 V-19 M-9 -22 C-9 -16 17 -16 17 -22 C17 -27 -9 -27 -9 -22Z" fill="#e9eef0" stroke="{K}" stroke-width="2.8"/><ellipse cx="32" cy="-2" rx="4.5" ry="9" fill="#fff" stroke="{K}" stroke-width="2.6"/><path d="M-25 19 V25" stroke="#4a90d0" stroke-width="5" stroke-linecap="round"/></g>' + tx(x, 984, '£150', 11, w=700)
    row = [
        [P('brown', ['OLD KENT', 'ROAD'], 60), CC, P('brown', ['WHITECHAPEL', 'ROAD'], 60), Tax(['INCOME', 'TAX'], 200), St(['KINGS CROSS', 'STATION']), P('blue', ['THE ANGEL', 'ISLINGTON'], 100), Ch('#df2f7c'), P('blue', ['EUSTON', 'ROAD'], 100), P('blue', ['PENTONVILLE', 'ROAD'], 120)],
        [P('pink', ['PALL MALL'], 140), bulb, P('pink', ['WHITEHALL'], 140), P('pink', ['NORTHUMBER', 'LAND AVENUE'], 160), St(['MARYLEBONE', 'STATION']), P('orange', ['BOW STREET'], 180), CC, P('orange', ['MARLBOROUGH', 'STREET'], 180), P('orange', ['VINE STREET'], 200)],
        [P('red', ['STRAND'], 220), Ch('#3f86d8'), P('red', ['FLEET STREET'], 220), P('red', ['TRAFALGAR', 'SQUARE'], 240), St(['FENCHURCH ST', 'STATION']), P('yellow', ['LEICESTER', 'SQUARE'], 260), P('yellow', ['COVENTRY', 'STREET'], 260), tap, P('yellow', ['PICCADILLY'], 280)],
        [P('green', ['REGENT', 'STREET'], 300), P('green', ['OXFORD', 'STREET'], 300), CC, P('green', ['BOND STREET'], 320), St(['LIVERPOOL ST', 'STATION']), Ch('#e5391f'), P('purple', ['PARK LANE'], 350), Tax(['SUPER', 'TAX'], 100), P('purple', ['MAYFAIR'], 400)]]
    for s in range(4):
        q = ''.join(f(1000 - C - W * (i + 0.5)) for i, f in enumerate(row[s])) + ''.join(f'<path d="M{1000 - C - W * i:.1f} 864 V1000" stroke="{K}" stroke-width="2.6"/>' for i in range(10)); g.append(f'<g transform="rotate({s * 90} 500 500)">{q}</g>')
    g.append(f'<rect x="{C}" y="{C}" width="{1000 - 2 * C}" height="{1000 - 2 * C}" fill="none" stroke="{K}" stroke-width="2.8"/>')
    # GO
    g.append(f'<g transform="translate(934 934)"><g transform="rotate(-45)">' + ''.join(tx(0, -42 + i * 14, l, 13, w=600) for i, l in enumerate(('COLLECT', '£200 SALARY', 'AS YOU PASS'))) + f'<g fill="none" stroke-linejoin="miter"><path d="M-7 -1 H-37 V27 H-9 V13 H-22 M5 -1 V27 H35 V-1Z" stroke="{K}" stroke-width="11.5" transform="translate(1 1)"/><path d="M-7 -1 H-37 V27 H-9 V13 H-22 M5 -1 V27 H35 V-1Z" stroke="#e5391f" stroke-width="7.6" transform="translate(1 1)"/></g></g><path d="M-54 45 L-32 35 L-34 42 H36 L32 36 H50 L56 45 L50 54 H32 L36 48 H-34 L-32 55Z" fill="#e5391f" stroke="{K}" stroke-width="2.4"/></g>')
    # in jail, just visiting
    g.append(f'<rect x="42" y="864" width="94" height="94" fill="#ee8a1e" stroke="{K}" stroke-width="2.6"/><g transform="translate(88 912) rotate(-40)"><rect x="-29" y="-26" width="58" height="52" fill="#f3f3ee" stroke="{K}" stroke-width="2.6"/><circle cx="0" cy="-3" r="13" fill="#f1cfae" stroke="{K}" stroke-width="2"/><path d="M-13 -6 C-12 -20 12 -20 13 -6Z M-9 6 Q0 1 9 6" fill="{K}"/><path d="M-21 26 C-19 9 19 9 21 26Z" fill="#c9cdd2" stroke="{K}" stroke-width="2"/><path d="M-17 -26 V26 M-6 -26 V26 M6 -26 V26 M17 -26 V26" stroke="{K}" stroke-width="2.6"/></g>' + tx(0, 0, 'IN', 15, w=700, more='transform="translate(121 884) rotate(45)"') + tx(0, 0, 'JAIL', 15, w=700, more='transform="translate(58 940) rotate(45)"') + tx(82, 984, 'VISITING', 15, w=700) + tx(0, 0, 'JUST', 15, w=700, more='transform="translate(17 912) rotate(90)"'))
    # free parking
    g.append(f'<g transform="translate(66 66) rotate(135)">' + tx(0, -32, 'FREE', 16, w=700) + tx(0, 47, 'PARKING', 16, w=700) + f'<path d="M-29 21 V4 L-21 0 L-15 -21 H15 L21 0 L29 4 V21 H20 V27 H12 V21 H-12 V27 H-20 V21Z" fill="#e5391f" stroke="{K}" stroke-width="2.6"/><path d="M-12 -16 H12 L16 -1 H-16Z" fill="#dfeaf2" stroke="{K}" stroke-width="2"/><circle cx="-19" cy="10" r="5.4" fill="#fff" stroke="{K}" stroke-width="2.2"/><circle cx="19" cy="10" r="5.4" fill="#fff" stroke="{K}" stroke-width="2.2"/><path d="M-10 7 H10 M-10 12 H10" stroke="{K}" stroke-width="2.4"/></g>')
    # go to jail
    g.append(f'<g transform="translate(934 66) rotate(-135)">' + tx(0, -32, 'GO TO', 16, w=700) + tx(0, 47, 'JAIL', 16, w=700) + f'<g transform="translate(4 6)"><path d="M-10 4 C-26 8 -30 20 -30 27 H26 C26 12 20 6 8 4Z" fill="#4a3aa8" stroke="{K}" stroke-width="2.4"/><path d="M-20 14 L-42 4 L-46 -6 L-38 -3 L-15 4Z" fill="#f4f4ef" stroke="{K}" stroke-width="2.2"/><circle cx="-1" cy="-6" r="12" fill="#f1cfae" stroke="{K}" stroke-width="2.2"/><path d="M-15 -11 C-14 -30 13 -30 13 -11Z" fill="#4a3aa8" stroke="{K}" stroke-width="2.4"/><path d="M-10 -1 Q-2 -5 6 -1" stroke="{K}" stroke-width="3.4" fill="none"/><path d="M-19 -11 H15" stroke="{K}" stroke-width="3"/></g></g>')
    # where the cards go, and the name across the middle
    def deck(x, y, r, s): return f'<g transform="translate({x} {y}) rotate({r})"><rect x="-92" y="-66" width="184" height="132" fill="none" stroke="{K}" stroke-width="4" stroke-dasharray="2.4 6.4"/>' + ''.join(f'<circle cx="{a * 92}" cy="{b * 66}" r="5" fill="{K}"/>' for a in (-1, 1) for b in (-1, 1)) + tx(0, -76, s, 19, w=600, more='letter-spacing="1.5"') + '</g>'
    g += [deck(690, 688, -45, 'CHANCE'), deck(296, 284, 135, 'COMMUNITY CHEST')]
    g.append(f'<text x="502" y="540" text-anchor="middle" font-family="Montserrat" font-weight="600" font-size="101" textLength="482" lengthAdjust="spacingAndGlyphs" fill="#c9e2c9" stroke="{K}" stroke-width="5.6" paint-order="stroke">MONOPOLY</text><path d="M330 509 H700" stroke="{K}" stroke-width="2"/>')
    fold = ''.join(f'<rect x="{x - 9}" y="0" width="18" height="1000" fill="url(#fd)"/>' for x in (329, 668)) + '<path d="M0 504.5 H1000" stroke="#8fa58f" stroke-width="1.6"/>'
    return svg('mono_board', 1000, 1000, f'<defs><linearGradient id="fd"><stop offset="0" stop-color="#6f8a72" stop-opacity="0"/><stop offset=".3" stop-color="#6f8a72" stop-opacity=".45"/><stop offset=".46" stop-color="#f3fff0" stop-opacity=".75"/><stop offset=".58" stop-color="#5f7a62" stop-opacity=".55"/><stop offset=".8" stop-color="#f3fff0" stop-opacity=".4"/><stop offset="1" stop-color="#f3fff0" stop-opacity="0"/></linearGradient></defs><rect width="1000" height="1000" fill="{K}"/><rect x="3" y="3" width="994" height="994" fill="#c9e2c9"/>' + ''.join(g) + fold)
def mono_note(v, c):
    """a note, 200 x 104"""
    return f'<rect width="200" height="104" fill="{c}"/><rect x="9" y="8" width="182" height="88" fill="#4a463c" fill-opacity=".38"/><rect x="13" y="12" width="174" height="80" fill="none" stroke="#3a362d" stroke-opacity=".75" stroke-width="2.4" stroke-dasharray="3 2"/><ellipse cx="68" cy="53" rx="45" ry="29" fill="{c}" stroke="#2a261e" stroke-width="2.4"/>' + tx(68, 68, v, 42, 'Playfair Display', 900, '#1d1a14') + f'<g fill="{c}" stroke="#2a261e" stroke-width="1.6"><rect x="124" y="26" width="46" height="17"/><rect x="124" y="58" width="46" height="19"/></g>' + tx(147, 73.5, v, 17, 'Playfair Display', 900, '#1d1a14') + '<path d="M133 39 V31 H141 V34 H153 V30 H157 V34 H161 V39Z" fill="#1d1a14"/>'
def mono_deed(s, c, rents):
    """a title deed, 124 x 156"""
    return f'<rect width="124" height="156" rx="7" fill="#fbfaf5"/><rect x="6" y="6" width="112" height="144" fill="none" stroke="#222" stroke-width="2"/><rect x="10" y="10" width="104" height="33" fill="{c}"/>' + tx(62, 33, s, 17, w=800, fill='#fff', more='textLength="92" lengthAdjust="spacingAndGlyphs"') + ''.join(tx(13, 60 + i * 15, a, 13, w=700, mid='start') + tx(111, 60 + i * 15, b, 13, w=700, mid='end') for i, (a, b) in enumerate(zip(('RENT', '1 house', '2 houses', 'HOTEL'), rents))) + '<path d="M10 113 H114" stroke="#222" stroke-width="2"/>' + bars(13, 121, 98, 3, 8.5, 3, '#77746b')


@thing('monopoly', tex=768, tris=2000, ref='monopoly', view=(0, 40), cage=0.0016, origin=(0, 0, 0), ao=0.62, unwrap=40)
def monopoly():
    H = 0.5; R = random.Random(4); X = lambda u: (u - 500) / 2000; Y = lambda v: (500 - v) / 2000      # (the board drawing's own numbers -> metres)
    def face(n):
        x, y, z = n.xyz(); c = n.img(mono_board())[0]; h = None
        for a in (329, 668): d = n.math('ABSOLUTE', n.math('SUBTRACT', x, X(a))); r = n.math('MAXIMUM', n.map(d, 0.0, 0.0045, 1, 0), 0.0); h = r if h is None else n.add(h, r)
        return dict(col=c, gloss=0.42, bump=n.bump(n.add(n.mul(h, 0.8), n.mul(n.noise(0.0009, 3), 0.03)), 0.0009))
    blk = mat('board edge', '#15130f', 0.3, texel=0.5); plate('board', [(-H / 2, -H / 2), (H / 2, -H / 2), (H / 2, H / 2), (-H / 2, H / 2)], 0.0, MB, mat('board', make=face, texel=1.55), blk)
    # the cards: Chance and Community Chest, squared up nearly
    for nm, c, u, v, r, s in (('ch', '#f3b06d', 690, 688, 45, 'CHANCE'), ('cc', '#eb98a8', 296, 284, 225, 'COMMUNITY CHEST')):
        art = svg('mono_' + nm, 340, 240, f'<rect width="340" height="240" fill="{c}"/>' + tx(170, 132, s, 31, w=700, more='letter-spacing="1"'))
        edge = mat('edge ' + nm, make=lambda n, c=c: dict(col=n.mix('#f4ede2', c, n.map(n.wave(0.0011, 'Z', 0.4), 0.45, 0.9, 0.05, 0.5)), gloss=0.12, bump=n.bump(n.wave(0.0011, 'Z', 0.4), 0.0003)), texel=0.8)
        plate('deck ' + nm, rr(0.088, 0.062, 0.004, 3), MB, MB + 0.0072, printed('top ' + nm, art, 0.35, 1.2), edge, (X(u), Y(v)), r, bevel=0.0003)
    # the money: a hand of notes fanned out, and what's owed in the middle
    NC = {'500': '#eda9ca', '100': '#f2aa2b', '50': '#e7edf6', '20': '#acd98c', '10': '#97c1f1', '5': '#97dbe1', '1': '#efe3a0'}; note = {k: svg('mono_n' + k, 300, 156, '<g transform="scale(1.5)">' + mono_note(k, c) + '</g>') for k, c in NC.items()}; white = mat('note edge', '#efeadd', 0.1, texel=0.4)
    def fan(nm, L, texel=0.95):
        P, Q = [], []
        for i, (k, x, y, r) in enumerate(L): O = rr(0.100, 0.052, 0.0006, 1); P.append(plate(f'{nm}{i}', O, MB + i * 0.00022, MB + 0.0004 + i * 0.00022, printed('note ' + k, note[k], 0.12, texel), white, (x, y), r)); Q.append(turn(O, (x, y), r))
        heap(nm, P, Q, MB, MB + 0.0004 + len(L) * 0.00016, printed('note ' + L[0][0], note[L[0][0]], 0.12, texel), white)
    fan('mine', [('10', -0.122, -0.108, 32), ('20', -0.117, -0.114, 20), ('50', -0.112, -0.121, 8), ('100', -0.108, -0.129, -4), ('500', -0.104, -0.138, -15)]); fan('pot', [('1', 0.062, 0.123, -8), ('5', 0.066, 0.113, 5), ('10', 0.060, 0.106, -3)])
    # what's been bought: two deeds by the money, one across the board
    for i, (s, c, q, x, y, r) in enumerate((('MAYFAIR', '#46309c', ('£50', '£200', '£600', '£2000'), 0.008, -0.118, 7), ('BOND STREET', '#109a48', ('£28', '£150', '£450', '£1400'), 0.143, 0.092, -14))):
        plate('deed%d' % i, rr(0.058, 0.073, 0.0033, 2), MB, MB + 0.0006, printed('deed %d' % i, svg('mono_d%d' % i, 248, 312, '<g transform="scale(2)">' + mono_deed(s, c, q) + '</g>'), 0.3, 1.5), white, (x, y), r)
    # houses and hotels on the coloured bars
    green = mat('house', '#0f6a43', 0.5, texel=0.45); red = mat('hotel', '#dd1f2e', 0.5, texel=0.45); BAR = 0.5 / 2 - 0.0617
    def build(nm, side, i, hotel=False, off=0.0, tw=0.0):
        """i: which space along that side (0 the first after the corner)"""
        w, d, h1, h2, m = (0.0165, 0.0115, 0.0088, 0.0142, red) if hotel else (0.0118, 0.0106, 0.0070, 0.0118, green); O = [(-d / 2, 0), (d / 2, 0), (d / 2, h1), (0, h2), (-d / 2, h1)]
        if hotel: O = [(-d / 2, 0), (d / 2, 0), (d / 2, h1), (d / 2 + 0.0010, h1 - 0.0002), (d / 2 + 0.0010, h1 + 0.0010), (0, h2 + 0.0008), (-d / 2 - 0.0010, h1 + 0.0010), (-d / 2 - 0.0010, h1 - 0.0002), (-d / 2, h1)]
        n = len(O); V = [(s * w / 2, y, z) for s in (-1, 1) for y, z in O]; F = [list(range(n))[::-1], [n + k for k in range(n)]] + [[k, (k + 1) % n, n + (k + 1) % n, n + k] for k in range(n) if k]; o = same(mesh(nm, V, F, m, 20)); t = 0.5 - 0.136 / 2 - 0.0404 * (i + 0.5) - 0.25 + off
        place(o, (t, -BAR, MB), (0, 0, tw)); place(o, rot=(0, 0, -90 * side)); return o
    k = 0
    for side, i, ho, off, tw in ((0, 5, 0, -0.003, 6), (0, 7, 0, 0.004, -8), (0, 8, 0, 0.001, 3), (1, 5, 0, 0, -5), (1, 7, 0, -0.008, 4), (1, 8, 0, 0.008, -3), (1, 8, 0, -0.007, 5), (2, 5, 1, 0, 3), (2, 6, 1, -0.003, -4), (2, 8, 1, 0.002, 4), (3, 0, 0, 0.004, -6), (3, 1, 0, 0.006, 5), (3, 1, 0, -0.008, -3), (3, 3, 0, 0, 8), (3, 6, 1, 0.0, -4)): build('b%d' % k, side, i, ho, off, tw); k += 1
    # the pieces: pewter
    def pewter(n): g = n.noise(0.0035, 4, 0.6); return dict(col=n.ramp(g, [(0.3, '#6e7073'), (0.6, '#9b9da0'), (0.8, '#c3c5c7')]), gloss=0.42, bump=n.bump(n.noise(0.0011, 3), 0.00012))
    M = mat('pewter', make=pewter, metal=True, texel=0.8)
    lathe('hat', [(0.0092, 0), (0.0101, 0.0004), (0.0104, 0.0014), (0.0094, 0.0021), (0.0070, 0.0020), (0.0063, 0.0030), (0.0061, 0.0085), (0.0066, 0.0146), (0.0062, 0.0153), (0, 0.0156)], M, 64, 14, squash=(1, 0.92)); place(bpy.data.objects['hat'], (X(52), Y(338), MB))
    def car(P):
        q = P.copy(); y = np.abs(q[:, 1]); b = S.box(q, (0, 0, 0.0050), (0.0180, 0.0052, 0.0022), 0.0018); hood = S.rod(q, (-0.0165, 0, 0.0066), (-0.004, 0, 0.0082), 0.0028, 0.0036); cab = S.join(0.002, S.egg(q, (0.0035, 0, 0.0080), (0.0095, 0.0050, 0.0052)), S.egg(q, (0.0110, 0, 0.0062), (0.0085, 0.0048, 0.0040))); m = q.copy(); m[:, 1] = y; f1 = S.egg(m, (-0.0112, 0.0056, 0.0050), (0.0066, 0.0026, 0.0040)); f2 = S.egg(m, (0.0112, 0.0056, 0.0050), (0.0066, 0.0026, 0.0040)); lamp = np.linalg.norm(m - np.array((-0.0165, 0.0046, 0.0074)), axis=1) - 0.0014; wh = np.minimum(*[np.maximum(np.hypot(m[:, 0] - x, m[:, 2] - 0.0034) - 0.0034, np.abs(m[:, 1] - 0.0066) - 0.0013) for x in (-0.0108, 0.0112)])
        d = S.join(0.0012, b, hood, cab, f1, f2, lamp); gl = np.maximum(S.egg(q, (0.0035, 0, 0.0086), (0.0076, 0.02, 0.0030)), 0.0044 - y); d = np.maximum(d, -(np.maximum(gl, 0.0002 - gl * 0) + 0) if False else -1.0); return S.join(0.0004, d, wh)
    c = sdf('car', car, (-0.022, -0.010, -0.001), (0.023, 0.010, 0.016), M, 130, tris=330); warp(c, lambda P: np.c_[P[:, :2], np.maximum(P[:, 2], 0)]); g = mat('glass', '#4a4c50', 0.6, True); place(c, (X(581), Y(972), MB), (0, 0, 8))
    def dog(P):
        m = P.copy(); m[:, 1] = np.abs(m[:, 1]); b = S.rod(P, (-0.0060, 0, 0.0088), (0.0066, 0, 0.0092), 0.0036, 0.0034); nk = S.rod(P, (-0.0060, 0, 0.0100), (-0.0092, 0, 0.0142), 0.0030, 0.0026); hd = S.rod(P, (-0.0088, 0, 0.0152), (-0.0150, 0, 0.0136), 0.0027, 0.0018); be = S.egg(P, (-0.0140, 0, 0.0118), (0.0020, 0.0016, 0.0026)); ear = S.rod(m, (-0.0086, 0.0016, 0.0168), (-0.0084, 0.0020, 0.0202), 0.0013, 0.0005); lg = np.minimum(S.rod(m, (-0.0066, 0.0021, 0.0080), (-0.0072, 0.0024, 0.0010), 0.0017, 0.0015), S.rod(m, (0.0066, 0.0021, 0.0086), (0.0080, 0.0024, 0.0010), 0.0019, 0.0015)); tl = S.rod(P, (0.0092, 0, 0.0112), (0.0122, 0, 0.0172), 0.0014, 0.0006); return S.join(0.0012, b, nk, hd, be, ear, lg, tl)
    d = sdf('dog', dog, (-0.019, -0.007, -0.001), (0.015, 0.007, 0.022), M, 120, tris=330); puff(d, lambda P, K: noise(P * (1, 1, 0.6), 0.0016, 3) * 0.00022); warp(d, lambda P: np.c_[P[:, :2], np.maximum(P[:, 2], 0)]); place(d, (X(938), Y(392), MB), (0, 0, 68))
    def boot(P):
        sh = S.rod(P, (0.0062, 0, 0.0040), (0.0072, 0, 0.0165), 0.0040, 0.0044); ft = S.join(0.002, S.egg(P, (-0.0040, 0, 0.0038), (0.0085, 0.0042, 0.0032)), S.egg(P, (-0.0092, 0, 0.0036), (0.0048, 0.0042, 0.0032))); sole = S.box(P, (-0.0035, 0, 0.0008), (0.0100, 0.0040, 0.0008), 0.0006); heel = S.box(P, (0.0072, 0, 0.0014), (0.0034, 0.0038, 0.0016), 0.0006); o = S.join(0.0016, sh, ft); o = S.cut(0.0006, o, S.rod(P, (0.0072, 0, 0.0140), (0.0076, 0, 0.0250), 0.0032)); o = np.maximum(o, P[:, 2] - 0.0180); return S.join(0.0005, o, sole, heel)
    b = sdf('boot', boot, (-0.016, -0.007, -0.001), (0.013, 0.007, 0.022), M, 110, tris=300); warp(b, lambda P: np.c_[P[:, :2], np.maximum(P[:, 2], 0)]); place(b, (X(440), Y(66), MB), (0, 0, -28))



# ------------------------------------------------------------------ the red book
@thing('book', tex=256, tris=420, ref='book', view=(50, 34), cage=0.0014, origin=(0, 0, 0), ao=0.8)
def book():
    W, D, H, T = 0.150, 0.210, 0.030, 0.0026
    def cloth(n):
        x, y, z = n.xyz(); wv = n.add(n.wave(0.0011, 'X', 1.2), n.wave(0.0011, 'Y', 1.2)); big = n.noise(0.045, 3); fine = n.noise(0.0030, 4, 0.75); c = n.ramp(n.add(n.mul(big, 0.4), n.mul(fine, 0.6)), [(0.32, '#8f1f2d'), (0.5, '#ab2a39'), (0.66, '#bd3a4a')])
        ex = n.math('MAXIMUM', n.math('ABSOLUTE', n.mul(x, 2 / W)), n.math('ABSOLUTE', n.mul(y, 2 / D))); ez = n.math('ABSOLUTE', n.math('SUBTRACT', n.mul(z, 2 / H), 1.0)); rub = n.mul(n.mul(n.map(ex, 0.978, 1.0), n.map(ez, 0.86, 0.97)), n.map(n.noise(0.006, 3), 0.42, 0.66)); return dict(col=n.mix(c, '#d77a80', n.mul(rub, 0.5)), gloss=0.17, bump=n.bump(n.add(n.mul(wv, 0.2), n.mul(fine, 0.8)), 0.0006))
    def leaves(n):      # the edges of the pages: hundreds of thin lines, cream, yellower with age here and there
        a = n.noise(0.0011, 3, 0.7, at=n.scale(n.obj(), (0.012, 0.012, 1))); b = n.noise(0.0032, 2, at=n.scale(n.obj(), (0.02, 0.02, 1))); c = n.ramp(n.add(n.mul(a, 0.6), n.mul(b, 0.4)), [(0.28, '#c9b48e'), (0.5, '#ecdcba'), (0.7, '#f7ecd2')]); return dict(col=c, gloss=0.08, bump=n.bump(a, 0.0006))
    C = mat('cloth', make=cloth); P = mat('leaves', make=leaves, texel=0.95); C2 = mat('cloth2', make=cloth, texel=0.32)
    # its cover all in one: over the top, round the spine (a groove each side of it), and back underneath
    def cover(nm, m, k, bev):
        x0, x1 = -W / 2, W / 2; g = x0 + 0.0115; sp = [(x0 + 0.0034 + 0.0034 * math.cos(a) * 1.0, H / 2 + (H / 2 - 0.0004) * math.sin(a)) for a in np.linspace(math.pi * 0.5, math.pi * 1.5, k)]; sp = [(x0 + 0.0040 - 0.0040 * math.cos((i / (k - 1) - 0.5) * math.pi) ** 0.6, H - 0.0004 - (H - 0.0008) * i / (k - 1)) for i in range(k)]
        out = [(x1, H), (g + 0.0030, H), (g, H - 0.0009), (g - 0.0032, H - 0.0001)] + sp + [(g - 0.0032, 0.0001), (g, 0.0009), (g + 0.0030, 0), (x1, 0)]; n = len(out); inn = []
        for i, (x, z) in enumerate(out):
            if i < 4: inn.append((x, H - T))
            elif i >= n - 4: inn.append((x, T))
            else: inn.append((x0 + T + 0.0008, min(max(z, T), H - T)))
        O = out + inn[::-1]; N_ = len(O); V = [(x, s * D / 2, z) for s in (-1, 1) for x, z in O]; F = [[i, N_ + i, N_ + (i + 1) % N_, (i + 1) % N_] for i in range(N_)]
        for s in (0, 1):      # the ends of it: how thick the boards are
            for i in range(n - 1): q = [s * N_ + i, s * N_ + i + 1, s * N_ + N_ - 2 - i, s * N_ + N_ - 1 - i]; F.append(q if s == 0 else q[::-1])
        o = mesh(nm, V, F, m, 40); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-6); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); shade(o, 40)
        for p in o.data.polygons: p.material_index = int(p.normal.z < -0.7 or (abs(p.normal.y) < 0.5 and 0.001 < p.center.z < H - 0.001 and p.center.x > x0 + 0.004))      # (underneath and inside: less of the picture)
        if bev: q = o.modifiers.new('b', 'BEVEL'); q.width = 0.0007; q.segments = 3; q.limit_method = 'ANGLE'; q.angle_limit = math.radians(50); q.harden_normals = False
        return o
    c = cover('cover', [C, C2], 15, True); LOW['cover'] = cover('cover_lo', [C, C2], 6, False)
    # the pages, their fore-edge hollowed a touch
    def block(nm, k, z0, z1):
        xs = [-W / 2 + 0.0042] + [W / 2 - 0.0042] * k; Z = np.linspace(z0, z1, k); a = [(W / 2 - 0.0040 - 0.0022 * math.sin(math.pi * i / (k - 1)), z) for i, z in enumerate(Z)]; O = [(-W / 2 + 0.0036, z0)] + a + [(-W / 2 + 0.0036, z1)]; n = len(O); yy = D / 2 - 0.0036; V = [(x, s * yy, z) for s in (-1, 1) for x, z in O]; F = [list(range(n)), list(range(n, 2 * n))[::-1]] + [[i, n + i, n + i + 1, i + 1] for i in range(1, n - 2)]
        return mesh(nm, V, F, P, 60)
    b = block('pages', 9, T - 0.0002, H - T + 0.0002); b.data.flip_normals() if b.data.polygons[2].normal.x < 0 else None; LOW['pages'] = block('pages_lo', 4, T - 0.0002, H - T + 0.0002); q = LOW['pages']; q.data.flip_normals() if q.data.polygons[2].normal.x < 0 else None
    band = mat('headband', make=lambda n: dict(col=n.mix('#f2e9d2', '#a92d3b', n.map(n.wave(0.0022, 'Z'), 0.4, 0.6)), gloss=0.2))
    for s in (-1, 1): onto(tube('band%d' % s, [(-W / 2 + 0.0046, s * (D / 2 - 0.0031), z) for z in (T, H / 2, H - T)], 0.0010, band, 8))


# ------------------------------------------------------------------ the paper
def news_art():
    """the top half of the front page, 1000 x 720 to 250 x 180 mm"""
    K, G = '#2a1a10', '#8d8a86'; R = random.Random(9); W_ = 'the lights along the sea front go on at four and there is hot chocolate for all who come down to see them with carols at the bandstand mince pies from the bakers and a brass band playing on the green all are welcome bring a hat and gloves a flask and someone who would like the company the tide will be out so the children can run about on the sand before tea snow is hoped for but nobody is promising the ducks on the lake have had their breakfast and the robins are doing nicely thank you'.split()
    def col(x, y, w, n, step=11.6, sz=10.4, indent=0):
        o, i = [], R.randrange(len(W_))
        for k in range(n):
            L = []; c = 0
            while c < w / (sz * 0.475) - 5: L.append(W_[i % len(W_)]); c += len(L[-1]) + 1; i += 1
            s = ' '.join(L); s = s[0].upper() + s[1:] if k == 0 else s; o.append(f'<text x="{x}" y="{y + k * step:.1f}" font-family="Liberation Serif" font-size="{sz}" font-weight="600" fill="#5b5752"' + (f' textLength="{w}" lengthAdjust="spacingAndGlyphs"' if k < n - 1 else '') + f'>{s}</text>')
        return ''.join(o)
    g = [f'<rect width="1000" height="720" fill="#efeeeb"/>', f'<text x="500" y="134" text-anchor="middle" font-family="Oswald" font-weight="700" font-size="124" fill="{K}" textLength="940" lengthAdjust="spacingAndGlyphs">THE CANVEY CHRONICLE</text>', f'<rect x="30" y="158" width="940" height="6" fill="{K}"/>', tx(30, 187, 'Christmas Day', 23, 'Liberation Serif', 400, '#3a332c', 'start'), tx(970, 187, 'Free, with a mince pie', 23, 'Liberation Serif', 400, '#3a332c', 'end')]
    # left: the sprouts; the middle: Father Christmas over the island; right: the weather and the snowman
    g += [tx(30, 232, 'BUMPER SPROUTS', 33, 'Oswald', 500, '#2a2623', 'start', 'textLength="240" lengthAdjust="spacingAndGlyphs"'), tx(30, 262, 'Best crop in years, say growers', 19, 'Liberation Serif', 600, '#3a3632', 'start', 'textLength="240" lengthAdjust="spacingAndGlyphs"'), col(30, 284, 112, 17), col(158, 284, 112, 17)]
    g += [tx(300, 246, 'SLEIGH SEEN OVER ISLAND', 50, 'Oswald', 600, K, 'start', 'textLength="430" lengthAdjust="spacingAndGlyphs"')]
    isle = 'M310 376 L318 356 L338 350 L334 336 L362 326 L384 330 L396 316 L420 318 L428 332 L440 312 L472 300 L494 294 L508 306 L522 292 L560 290 L590 300 L600 316 L612 300 L648 300 L664 312 L688 310 L700 330 L720 340 L728 362 L716 378 L724 390 L700 402 L684 416 L660 414 L640 426 L608 428 L590 440 L560 436 L530 446 L496 442 L470 450 L444 442 L420 444 L392 430 L366 432 L350 416 L326 408 L322 392Z'
    g += [f'<path d="{isle}" fill="#3a2212"/><path d="M330 372 C380 356 420 372 470 350 S600 350 706 366 M430 322 C440 360 432 400 440 440 M560 304 C548 350 570 390 560 434" stroke="#efeeeb" stroke-width="3" fill="none" opacity=".55"/>'] + [f'<circle cx="{x}" cy="{y}" r="9.5" fill="#fff" opacity=".9"/><circle cx="{x}" cy="{y}" r="6.5" fill="#d8262c"/>' for x, y in ((372, 384), (450, 334), (508, 410), (588, 336), (655, 372))] + ['<path d="M318 348 Q500 236 716 322" stroke="#d8262c" stroke-width="3" stroke-dasharray="7 7" fill="none"/>']
    g += [col(300, 476, 205, 14), col(525, 476, 205, 14)]
    g += [tx(760, 238, 'Snow on the', 38, 'Playfair Display', 800, K, 'start', 'textLength="210" lengthAdjust="spacingAndGlyphs"'), tx(760, 276, 'sea wall?', 38, 'Playfair Display', 800, K, 'start'), '<svg x="760" y="292" width="210" height="150" viewBox="0 0 210 150"><rect width="210" height="150" fill="#5fb0e6"/><rect y="70" width="210" height="80" fill="#a8d4ec"/><path d="M0 92 H210 V104 H0Z" fill="#2f7fae"/><path d="M0 104 C60 94 140 112 210 100 V150 H0Z" fill="#f4f7fa"/><circle cx="104" cy="112" r="28" fill="#fff"/><circle cx="104" cy="72" r="20" fill="#fff"/><path d="M84 58 H124 V52 H116 V32 H92 V52 H84Z" fill="#26262c"/><path d="M84 84 Q104 98 126 84 L130 108 L120 106 L118 92 Q104 98 88 92Z" fill="#d42a34"/><path d="M104 70 L124 76 L104 78Z" fill="#ee8420"/><circle cx="97" cy="66" r="2.8"/><circle cx="111" cy="66" r="2.8"/><path d="M78 104 L52 84 M130 104 L158 82" stroke="#6b4a2c" stroke-width="4"/></svg>', col(760, 462, 98, 15), col(872, 462, 98, 15)]
    g += [tx(30, 512, 'CAROLS AT THREE', 29, 'Oswald', 500, '#2a2623', 'start', 'textLength="240" lengthAdjust="spacingAndGlyphs"'), col(30, 534, 112, 16), col(158, 534, 112, 16), '<path d="M285 206 V720 M745 206 V720" stroke="#b9b6b0" stroke-width="1.6"/>', col(300, 648, 205, 6), col(525, 648, 205, 6), col(760, 648, 98, 6), col(872, 648, 98, 6)]
    return svg('news', 1000, 720, ''.join(g))
@thing('newspaper', tex=512, tris=900, ref='newspaper', view=(44, 40), cage=0.0016, origin=(0, 0, 0), ao=0.75)
def newspaper():
    W, D = 0.250, 0.180; art = news_art(); s01 = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
    def pulp(n): g = n.noise(0.0012, 4, 0.7); return n.add(n.mul(g, 0.35), n.mul(n.noise(0.03, 3), 0.9))
    def front(n): c = n.img(art)[0]; return dict(col=n.mix(c, '#cfcbc3', n.map(n.noise(0.0012, 3, 0.7), 0.45, 0.8, 0, 0.22)), gloss=0.1, bump=n.bump(pulp(n), 0.0009))
    blank = lambda n: dict(col=n.ramp(n.noise(0.02, 4), [(0.3, '#e0deda'), (0.7, '#eeece8')]), gloss=0.08, bump=n.bump(pulp(n), 0.0009))
    small = svg('news_in', 500, 360, '<rect width="500" height="360" fill="#e9e7e3"/>' + ''.join(bars(18 + k * 96, 26 + (34 if k % 2 else 0), 82, 36 if k % 2 == 0 else 32, 9, 4.2, '#a9a6a1', r=random.Random(k)) for k in range(5)) + '<rect x="114" y="24" width="178" height="24" fill="#6a655f"/><rect x="306" y="24" width="82" height="22" fill="#6a655f"/>')
    A1, A2, IN = mat('front', make=front, texel=1.7), mat('front2', make=front, texel=0.5), mat('blank', make=blank, texel=0.2); B1 = mat('inside', make=lambda n: dict(col=n.img(small)[0], gloss=0.08, bump=n.bump(pulp(n), 0.0009)), texel=0.35)
    def edge(n): u, v, _ = n.xyz(n.uv()); q = n.noise(0.0010, 3, 0.7, at=n.scale(n.obj(), (0.05, 0.05, 1.6))); return dict(col=n.ramp(q, [(0.3, '#8f8b85'), (0.45, '#cfccc7'), (0.65, '#ebe9e5')]), gloss=0.05, bump=n.bump(q, 0.0004))
    ED = mat('edges', make=edge, texel=0.8)
    def bundle(nm, t, g0, gap, zb, at, rot, mats, us, vs):
        """a folded half of the paper: its fold to the front. t: how thick each half is; gap(x, y): how far they stand apart; zb(x, y): how high it lies. us, vs: where its points are, across it and along (0 the top of the page, 1 the fold, 2 underneath)"""
        R = t + g0 / 2; yb, yf = D / 2, -D / 2; yc = yf + R; Lf = D - R; U, Vv = np.meshgrid(np.asarray(us), np.asarray(vs)); x = (U - 0.5) * W; fold = np.clip((Vv - 0.955) / 0.09, 0, 1) * math.pi; flat = np.where(Vv < 0.955, Vv / 0.955, np.where(Vv > 1.045, (2 - Vv) / 0.955, 1)); y0 = yb - flat * Lf; g = gap(x, y0); z0 = zb(x, y0); h = t + g / 2; top = Vv <= 1
        yo = np.where((fold > 0) & (fold < math.pi), yc - np.sin(fold) * R, y0); zo = z0 + h + np.where(fold <= 0, h, np.where(fold >= math.pi, -h, np.cos(fold) * h)); yi = np.where((fold > 0) & (fold < math.pi), yc - np.sin(fold) * g0 / 2, y0); zi = z0 + h + np.where(fold <= 0, g / 2, np.where(fold >= math.pi, -g / 2, np.cos(fold) * g / 2)); zo = np.maximum(zo, 0); zi = np.maximum(zi, zo * 0 + t * 0.4)
        nu, nv = len(us), len(vs); P = np.concatenate([np.stack([x, yo, zo], -1).reshape(-1, 3), np.stack([x, yi, zi], -1).reshape(-1, 3)]); k = nu * nv; F, UV, MI = [], [], []; c, s = math.cos(math.radians(rot)), math.sin(math.radians(rot)); P = np.c_[at[0] + P[:, 0] * c - P[:, 1] * s, at[1] + P[:, 0] * s + P[:, 1] * c, P[:, 2]]
        art_v = lambda v: 1 - v if v <= 1.0001 else v - 1
        for j in range(nv - 1):
            mid = (vs[j] + vs[j + 1]) / 2
            for i in range(nu - 1): a, b_, c_, d = j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i; F.append((d, c_, b_, a)); f = (lambda v: 1 - v) if mid < 1 else (lambda v: v - 1); UV += [(us[i], f(vs[j + 1])), (us[i + 1], f(vs[j + 1])), (us[i + 1], f(vs[j])), (us[i], f(vs[j]))]; MI.append(0 if mid < 1 else 1); F.append((k + a, k + b_, k + c_, k + d)); UV += [(us[i], f(vs[j])), (us[i + 1], f(vs[j])), (us[i + 1], f(vs[j + 1])), (us[i], f(vs[j + 1]))]; MI.append(2)
            for i, fl in ((0, 0), (nu - 1, 1)): a, d = j * nu + i, (j + 1) * nu + i; q = (a, k + a, k + d, d); F.append(q if fl == 0 else q[::-1]); UV += [(0, 0), (0, 1), (1, 1), (1, 0)]; MI.append(3)
        for j, fl in ((0, 0), (nv - 1, 1)):
            for i in range(nu - 1): a, b_ = j * nu + i, j * nu + i + 1; q = (a, b_, k + b_, k + a); F.append(q if fl == 0 else q[::-1]); UV += [(0, 0), (1, 0), (1, 1), (0, 1)]; MI.append(3)
        o = mesh(nm, P, F, mats, 50, UV); o.data.polygons.foreach_set('material_index', MI); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); shade(o, 50); return o
    drop = lambda y, P, lo, ln: lo + (P - lo) * (1 - (1 - np.clip((y + D / 2) / ln, 0, 1)) ** 2.8); ripple = lambda x, y, k: 0.00045 * np.sin(x * 31 + k) * np.cos(y * 23 + k * 2) + 0.0002 * np.sin(x * 88 + y * 40 + k)
    r_ = lambda x: np.clip(x / W + 0.5, 0, 1); gC = lambda x, y: 0.0010 + 0.0030 * r_(x) ** 1.5; zC = lambda x, y: x * 0 + 0.0; gB = lambda x, y: 0.0006 + 0.0011 * r_(x) * s01(y, -0.04, 0.09); gA = lambda x, y: 0.0006 + 0.0010 * r_(x) ** 2 * s01(y, -0.05, 0.09)
    zB = lambda x, y: drop(y, 0.0016 + gC(x, y) + 0.0002, 0.0012, 0.05) + ripple(x, y, 1) * 0.5; zA = lambda x, y: drop(y, 0.0016 + gC(x, y) + 0.0026 + gB(x, y) + 0.0006, 0.0012, 0.052) + ripple(x, y, 4) * s01(y, -0.09, -0.06)
    hu, hv = np.linspace(0, 1, 49), np.r_[np.linspace(0, 0.955, 60), np.linspace(0.96, 1.04, 16), np.linspace(1.045, 2, 40)]; lu = [0, 0.33, 0.67, 1]; lv = [0, 0.45, 0.74, 0.82, 0.89, 0.93, 0.955, 0.98, 1.0, 1.02, 1.045, 1.12, 1.3, 2]
    dx, dy = -0.0125, -0.0065
    for nm, t, g0, gp, zb, at, rot, m in (('A', 0.0015, 0.0006, gA, zA, (dx, dy), 0.6, [A1, IN, IN, ED]), ('B', 0.0013, 0.0006, gB, zB, (dx + 0.0125, dy + 0.0075), -0.8, [A2, IN, IN, ED]), ('C', 0.0008, 0.0010, gC, zC, (dx + 0.0245, dy + 0.0125), -2.2, [IN, B1, IN, ED])):
        o = bundle(nm, t, g0, gp, zb, at, rot, m, hu, hv); puff(o, lambda P, K, nm=nm: noise(P, 0.035, len(nm) + ord(nm), 3) * 0.0003); LOW[nm] = bundle(nm + '_lo', t, g0, gp, zb, at, rot, m, lu, lv)
    # a bit of the colour supplement showing between them
    sup = svg('news_sup', 400, 60, '<rect width="400" height="60" fill="#efe6d8"/><rect x="232" width="150" height="46" fill="#c9604e"/><circle cx="300" cy="20" r="17" fill="#e8d2a4"/><rect x="14" y="14" width="190" height="14" fill="#8a4a3c"/><rect x="14" y="36" width="150" height="6" fill="#a59a8c"/>'); O = [(-0.11, 0), (0.11, 0), (0.11, 0.03), (-0.11, 0.03)]
    q = plate('sup', O, 0.0084, 0.0088, printed('sup', sup, 0.4, 0.6), IN, (dx + 0.016, dy + D / 2 - 0.0225), -3.0, lo=True); same(q)


# ------------------------------------------------------------------ the jigsaw
JP, JX, JY = 0.033, 11, 8      # (a piece, and how many across and up)
def jig_art():
    """a snowy cottage at night, two to the millimetre"""
    R = random.Random(12); w, h = JP * JX * 2000, JP * JY * 2000; f = lambda *a: a
    star = ''.join(f'<circle cx="{R.random() * w:.0f}" cy="{R.random() * 250:.0f}" r="{R.choice((1.1, 1.5, 2.3))}" fill="#fff" opacity="{0.5 + R.random() * 0.5:.2f}"/>' for _ in range(90))
    def fir(x, y, s, c='#1f4a3c'): return f'<g transform="translate({x} {y}) scale({s})"><rect x="-5" y="-6" width="10" height="16" fill="#4a3326"/>' + ''.join(f'<path d="M0 {-120 + i * 26} L{-16 - i * 9} {-82 + i * 26} Q0 {-74 + i * 26} {16 + i * 9} {-82 + i * 26}Z" fill="{c}"/><path d="M0 {-120 + i * 26} L{-16 - i * 9} {-82 + i * 26} Q{-9 - i * 5} {-88 + i * 26} {-6 - i * 3} {-94 + i * 26} Q0 {-88 + i * 26} {5 + i * 3} {-96 + i * 26}Z" fill="#eaf3fb"/>' for i in (3, 2, 1, 0)) + '</g>'
    win = lambda x, y, a, b: f'<rect x="{x - 4}" y="{y - 4}" width="{a + 8}" height="{b + 8}" fill="#5a3a26"/><rect x="{x}" y="{y}" width="{a}" height="{b}" fill="url(#lit)"/><path d="M{x + a / 2} {y} v{b} M{x} {y + b / 2} h{a}" stroke="#5a3a26" stroke-width="4"/><path d="M{x - 8} {y + b + 4} h{a + 16} v-6 q{-a / 2 - 8} -7 {-a - 16} 0Z" fill="#f4f9ff"/>'
    brick = ''.join(f'<path d="M206 {y} H520" stroke="#8f3527" stroke-width="1.6"/>' for y in range(262, 400, 12)) + ''.join(f'<path d="M{206 + (k * 26 + (13 if j % 2 else 0))} {262 + j * 12} v12" stroke="#8f3527" stroke-width="1.6"/>' for j in range(12) for k in range(13) if 206 + k * 26 + 13 < 520)
    return svg('jig', int(w), int(h), f"""<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14235c"/><stop offset=".55" stop-color="#3b5fae"/><stop offset=".8" stop-color="#8fb0e0"/></linearGradient><radialGradient id="lit"><stop offset="0" stop-color="#fff2a8"/><stop offset="1" stop-color="#f7b83a"/></radialGradient><radialGradient id="m"><stop offset=".25" stop-color="#fffbe2" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe2" stop-opacity="0"/></radialGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffd76a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd76a" stop-opacity="0"/></radialGradient></defs>
<rect width="{w}" height="{h}" fill="url(#s)"/>{star}<circle cx="604" cy="96" r="104" fill="url(#m)"/><circle cx="604" cy="96" r="42" fill="#fff8d8"/><circle cx="592" cy="86" r="8" fill="#ece0b4"/><circle cx="617" cy="108" r="11" fill="#ece0b4"/>
<path d="M0 330 Q90 240 210 300 T430 270 T620 290 T{w} 250 V{h} H0Z" fill="#a9c3ea"/><path d="M0 372 Q140 300 300 350 T560 330 T{w} 330 V{h} H0Z" fill="#d3e2f6"/>{fir(60, 372, 1.15, '#27503f')}{fir(136, 388, 0.8)}{fir(690, 366, 1.2, '#27503f')}{fir(618, 384, 0.85)}
<path d="M0 408 Q180 372 380 398 T{w} 384 V{h} H0Z" fill="#f3f8ff"/><path d="M430 142 h44 v70 h-44Z" fill="#9c3f2e"/><path d="M424 134 q28 -14 56 0 v14 h-56Z" fill="#fbfdff"/><path d="M452 126 C440 104 476 96 462 72 C452 54 486 44 478 22" stroke="#cdd9ee" stroke-width="13" fill="none" stroke-linecap="round" opacity=".75"/>
<rect x="206" y="250" width="314" height="152" fill="#bd4a36"/>{brick}<path d="M176 262 L242 150 H486 L550 262Z" fill="#e8eefa"/><path d="M176 262 L242 150 H486 L550 262 Q530 278 512 262 Q490 282 464 264 Q440 280 414 264 Q384 282 356 264 Q330 280 304 264 Q276 282 250 264 Q226 282 206 264 Q190 276 176 262Z" fill="#fbfdff"/><path d="M242 156 H486" stroke="#c9d8ef" stroke-width="5"/><path d="M212 230 Q300 214 400 228 T528 232" stroke="#d5e1f4" stroke-width="6" fill="none"/>
{win(232, 296, 58, 52)}{win(436, 296, 58, 52)}<path d="M334 402 V318 Q363 288 392 318 V402Z" fill="#2c6a48" stroke="#5a3a26" stroke-width="6"/><circle cx="363" cy="336" r="14" fill="none" stroke="#1d8a3c" stroke-width="9"/><circle cx="363" cy="351" r="5" fill="#e02a30"/><circle cx="383" cy="366" r="3.6" fill="#f3cf5a"/><ellipse cx="261" cy="410" rx="74" ry="24" fill="url(#gl)"/><ellipse cx="465" cy="410" rx="74" ry="24" fill="url(#gl)"/>
<path d="M336 402 H392 Q410 450 380 480 T350 {h} H250 Q300 480 326 450 T336 402Z" fill="#c9d9f0"/>{''.join(f'<path d="M{x} 474 v-50 l8 -9 l8 9 v50Z" fill="#8a5f40"/><path d="M{x - 2} 426 l10 -12 l10 12 q-10 -5 -20 0Z" fill="#fff"/>' for x in list(range(20, 250, 34)) + list(range(440, 720, 34)))}<path d="M14 440 H250 M434 440 H726 M14 458 H250 M434 458 H726" stroke="#8a5f40" stroke-width="7"/><path d="M14 436 H250 M434 436 H726" stroke="#fff" stroke-width="4"/>
<g transform="translate(566 396)"><circle cy="34" r="33" fill="#fff" stroke="#c4d4ec" stroke-width="3"/><circle cy="-14" r="22" fill="#fff" stroke="#c4d4ec" stroke-width="3"/><path d="M-22 -28 H22 V-34 H13 V-58 H-13 V-34 H-22Z" fill="#23232b"/><path d="M-21 -2 Q0 14 22 -2 L26 26 L14 24 L12 8 Q0 12 -18 6Z" fill="#d8262c"/><path d="M0 -14 L22 -8 L0 -6Z" fill="#ee8420"/><circle cx="-8" cy="-18" r="3"/><circle cx="7" cy="-18" r="3"/></g>
<path d="M0 492 Q200 470 {w / 2} 494 T{w} 486 V{h} H0Z" fill="#ffffff"/>{''.join(f'<circle cx="{R.random() * w:.0f}" cy="{R.random() * h:.0f}" r="{R.choice((1.8, 2.4, 3.2))}" fill="#fff" opacity=".85"/>' for _ in range(110))}""")
@thing('jigsaw', tex=512, tris=2300, ref='jigsaw', view=(0, 50), cage=0.0014, origin=(0, 0, 0), ao=0.75, unwrap=50)
def jigsaw():
    W, D, ZT, RW, RH = 0.480, 0.340, 0.0080, 0.011, 0.0200; R = random.Random(7); T = 0.0020; art = jig_art()
    def wood(a, b, c, ax, seed, gl):
        def f(n):
            k = (0.06, 1, 1) if ax == 'x' else (1, 0.06, 1); q = n.add(n.scale(n.obj(), k), 0) if False else n.scale(n.obj(), k); g = n.noise(0.0045, 4, 0.6, at=q); fine = n.noise(0.0011, 3, 0.7, at=q); big = n.noise(0.028, 3, at=q, distort=0.8); t = n.add(n.mul(big, 0.5), n.add(n.mul(g, 0.32), n.mul(fine, 0.18))); return dict(col=n.ramp(t, [(0.32, a), (0.5, b), (0.68, c)]), gloss=gl, bump=n.bump(n.add(n.mul(g, 0.5), n.mul(fine, 0.6)), 0.00035))
        return f
    BASE = mat('tray', make=wood('#83542c', '#a06b3b', '#b78150', 'x', 1, 0.3), texel=0.62); RX = mat('rim x', make=wood('#5f381a', '#7c4c26', '#946036', 'x', 2, 0.4), texel=0.8); RY = mat('rim y', make=wood('#5f381a', '#7c4c26', '#946036', 'y', 2, 0.4), texel=0.8)
    same(mesh('floor', [(-W / 2 + 0.004, -D / 2 + 0.004, ZT), (W / 2 - 0.004, -D / 2 + 0.004, ZT), (W / 2 - 0.004, D / 2 - 0.004, ZT), (-W / 2 + 0.004, D / 2 - 0.004, ZT)], [(0, 1, 2, 3)], BASE))
    # its four sides, mitred at the corners, their edges rounded
    def rim(nm, L, m, bev, k):
        V = []; r = bev; prof = [(0, 0), (0, RH - r)] + ([(r * 0.3, RH - r * 0.3)] if k else []) + [(r, RH), (RW - r, RH)] + ([(RW - r * 0.3, RH - r * 0.3)] if k else []) + [(RW, RH - r), (RW, ZT - 0.0005)]; n = len(prof)
        for s in (-1, 1): V += [(s * (L / 2 - d), d, z) for d, z in prof]
        return mesh(nm, V, [[i, n + i, n + i + 1, i + 1] for i in range(n - 1)], m, 60)
    for i, (L, m, at, rot) in enumerate(((W, RX, (0, -D / 2, 0), 0), (D, RY, (W / 2, 0, 0), 90), (W, RX, (0, D / 2, 0), 180), (D, RY, (-W / 2, 0, 0), 270))):
        o = rim('rim%d' % i, L, m, 0.0022, 1); LOW[o.name] = rim('rim%d_lo' % i, L, m, 0.0020, 0); place(o, at, (0, 0, rot))
        if o.data.polygons[0].normal.length and o.data.polygons[0].normal.dot(Vector((math.sin(math.radians(rot)), -math.cos(math.radians(rot)), 0))) < 0: o.data.flip_normals(); LOW[o.name].data.flip_normals()
    # how the pieces are cut: a knob on every side but the straight ones
    KN = [(0, 0), (0.20, -0.035), (0.37, -0.010), (0.405, 0.045), (0.355, 0.130), (0.400, 0.225), (0.5, 0.262), (0.600, 0.225), (0.645, 0.130), (0.595, 0.045), (0.63, -0.010), (0.80, -0.035), (1, 0)]; KL = [(0, 0), (0.405, 0.01), (0.352, 0.150), (0.42, 0.250), (0.58, 0.250), (0.648, 0.150), (0.595, 0.01), (1, 0)]
    ox, oy = -0.0365 - JP * JX / 2, 0.0 - JP * JY / 2; E = {}
    def side(a, b, low):
        """the cut from corner a to corner b (columns, rows), always the same whichever piece asks"""
        fl = a > b; a, b = (b, a) if fl else (a, b); out = (a[0] == b[0] and a[0] in (0, JX)) or (a[1] == b[1] and a[1] in (0, JY))
        if (a, b) not in E: q = random.Random(a[0] * 100 + a[1] * 7 + (b[0] - a[0]) * 1000); E[a, b] = (q.choice((-1, 1)), q.uniform(-0.05, 0.05), q.uniform(0.9, 1.08))
        s, sh, k = E[a, b]; dx, dy = b[0] - a[0], b[1] - a[1]
        P = [(0, 0), (1, 0)] if out else [(t + sh * math.sin(t * math.pi), d * s * k) for t, d in (KL if low else [tuple(p) for p in curve(KN, 4)])]; P = [(a[0] + dx * t - dy * d, a[1] + dy * t + dx * d) for t, d in P]; return P[::-1] if fl else P
    def piece(c, r, low=False):
        k = [(c, r), (c + 1, r), (c + 1, r + 1), (c, r + 1)]; o = []
        for i in range(4): o += side(k[i], k[(i + 1) % 4], low)[:-1]
        return o
    pic = lambda P: [(ox + x * JP, oy + y * JP) for x, y in P]; box = (ox, oy, ox + JP * JX, oy + JP * JY)
    gone = {(5, 4), (6, 4), (4, 4), (6, 3), (7, 3), (7, 4), (5, 5), (6, 5), (8, 4), (6, 2), (9, 4), (10, 4), (10, 5), (10, 3), (10, 2), (9, 7), (10, 7), (8, 7), (10, 6), (9, 6)}
    PIC = mat('picture', make=lambda n: dict(col=n.img(art)[0], gloss=0.45, bump=n.bump(n.noise(0.0016, 3), 0.00008)), texel=1.45); PL = mat('picture2', make=lambda n: dict(col=n.img(art)[0], gloss=0.45), texel=1.1); CARD = mat('card', make=lambda n: dict(col=n.ramp(n.noise(0.0011, 4, 0.7), [(0.3, '#8d877e'), (0.7, '#b0aaa0')]), gloss=0.06, bump=n.bump(n.noise(0.0011, 3), 0.0001)), texel=0.9); ce = mat('cut', '#a39c90', 0.06, texel=0.45); dark = mat('under', '#2a241d', 0.05)
    have = [(c, r) for c in range(JX) for r in range(JY) if (c, r) not in gone]
    P = [plate('p%d_%d' % q, pic(piece(*q)), ZT + 0.0002, ZT + T, PIC, ce, box=box, bevel=0.00042) for q in have]; onto(*P)
    # (the light one: the shape of the lot, its hole and all)
    nx = {}
    for c, r in have:
        k = [(c, r), (c + 1, r), (c + 1, r + 1), (c, r + 1)]
        for i in range(4): nx[k[i], k[(i + 1) % 4]] = 1
    nx = {e: 1 for e in nx if (e[1], e[0]) not in nx}; loops = []
    while nx:
        a, b = next(iter(nx)); del nx[a, b]; L = [a, b]; prev = a
        while L[-1] != L[0]:
            z = L[-1]; d = (z[0] - L[-2][0], z[1] - L[-2][1]); o = [e for e in nx if e[0] == z]; o.sort(key=lambda e: -(d[0] * (e[1][1] - z[1]) - d[1] * (e[1][0] - z[0]))); del nx[o[0]]; L.append(o[0][1])
        q = []
        for i in range(len(L) - 1): q += side(L[i], L[i + 1], True)[:-1]
        q = pic(q); n = len(q); q = [q[i] for i in range(n) if abs((q[i][0] - q[i - 1][0]) * (q[(i + 1) % n][1] - q[i][1]) - (q[i][1] - q[i - 1][1]) * (q[(i + 1) % n][0] - q[i][0])) > 1e-9]; loops.append(q)
    loops.sort(key=lambda q: -max(p[0] for p in q) + min(p[0] for p in q)); lo = slab('jig_lo', loops[0], T, PIC, lo=0, holes=loops[1:]); LOW.pop('jig_lo'); lo.data.transform(Matrix.Rotation(-math.pi / 2, 4, 'X')); lo.data.transform(Matrix.Translation((0, 0, ZT + T / 2))); b = bmesh.new(); b.from_mesh(lo.data); bmesh.ops.delete(b, geom=[f for f in b.faces if f.normal.z < -0.9], context='FACES'); b.to_mesh(lo.data); b.free(); LOW[P[0].name] = lo
    u = bpy.data.objects.new('under', lo.data.copy()); bpy.context.scene.collection.objects.link(u); u.data.materials.clear(); u.data.materials.append(dark); u.data.transform(Matrix.Translation((0, 0, 0.0004 - T))); onto(u)      # (the dark down the cuts)
    # the loose ones: some face up, some still face down
    for i, (q, x, y, rot, dn, z, tilt) in enumerate(((((5, 5)), 0.178, 0.112, 32, 0, 0, (0, 0)), ((6, 3), 0.205, 0.062, -64, 0, 0, (0, 0)), ((4, 4), 0.170, 0.050, 112, 1, 0, (0, 0)), ((10, 4), 0.186, -0.004, 14, 0, 0, (0, 0)), ((6, 5), 0.199, -0.053, 205, 1, 0, (0, 0)), ((7, 4), 0.166, -0.086, 78, 0, 0, (0, 0)), ((9, 7), 0.204, -0.112, -20, 0, 0, (0, 0)), ((5, 4), -0.0010, 0.0230, 47, 0, 0, (0, 0)), ((8, 4), 0.034, -0.012, -35, 1, 0, (0, 0)), ((10, 6), 0.084, 0.123, 160, 0, 1, (3, -2)), ((7, 3), 0.141, -0.139, 66, 0, 1, (0, 4)), ((9, 4), 0.196, 0.137, 100, 1, 1, (-5, 3)))):
        c, r = q; mid = (c + 0.5, r + 0.5); f = lambda P: [((a - mid[0]) * JP * (-1 if dn else 1), (b_ - mid[1]) * JP) for a, b_ in P][::-1 if dn else 1]; bx = ((-mid[0]) * JP, -mid[1] * JP, (JX - mid[0]) * JP, (JY - mid[1]) * JP); z0 = ZT + 0.0001 + (T + 0.0008 if z else 0); o = plate('l%d' % i, f(piece(c, r)), 0, T - 0.0001, CARD if dn else PL, ce, box=bx, bevel=0.0004, lo=True); LOW[o.name] = plate('l%d_lo' % i, f(piece(c, r, True)), 0, T - 0.0001, CARD if dn else PL, ce, box=bx, lo=True); place(o, (x, y, z0), (tilt[0], tilt[1], rot))



# ------------------------------------------------------------------ a game of rummy
SUIT = dict(h=('#d2132a', 'M0 38 C-12 18 -40 4 -40 -16 C-40 -42 -8 -44 0 -20 C8 -44 40 -42 40 -16 C40 4 12 18 0 38Z'), d=('#d2132a', 'M0 -43 L31 0 L0 43 L-31 0Z'), s=('#16161a', 'M0 -42 C10 -22 40 -8 40 14 C40 36 12 38 4 18 C5 30 9 36 16 40 H-16 C-9 36 -5 30 -4 18 C-12 38 -40 36 -40 14 C-40 -8 -10 -22 0 -42Z'),
            c=('#16161a', 'M0 -42 C24 -42 24 -14 11 -6 C24 -16 42 -6 40 12 C38 32 12 32 4 16 C5 30 9 36 16 40 H-16 C-9 36 -5 30 -4 16 C-12 32 -38 32 -40 12 C-42 -6 -24 -16 -11 -6 C-24 -14 -24 -42 0 -42Z'))
def card_face(v, k):
    """a playing card, 252 x 352"""
    c, d = SUIT[k]; pip = lambda x, y, s=0.62, up=True: f'<path d="{d}" fill="{c}" transform="translate({x} {y}) scale({s if up else -s})"/>'
    ix = f'<text x="27" y="55" text-anchor="middle" font-family="Libre Baskerville" font-weight="700" font-size="50" fill="{c}"' + (' textLength="40" lengthAdjust="spacingAndGlyphs"' if v == '10' else '') + f'>{v}</text>' + pip(27, 83, 0.42); g = ix + f'<g transform="rotate(180 126 176)">{ix}</g>'
    L, M, Q = 82, 126, 170; n = {'A': [(M, 176)], '2': [(M, 74), (M, 278)], '3': [(M, 74), (M, 176), (M, 278)], '4': [(L, 74), (Q, 74), (L, 278), (Q, 278)], '5': [(L, 74), (Q, 74), (L, 278), (Q, 278), (M, 176)], '6': [(a, b) for a in (L, Q) for b in (74, 176, 278)]}
    n['7'] = n['6'] + [(M, 125)]; n['8'] = n['7'] + [(M, 227)]; q = [(a, b) for a in (L, Q) for b in (68, 140, 212, 284)]; n['9'] = q + [(M, 176)]; n['10'] = q + [(M, 104), (M, 248)]
    if v in n: return g + ''.join(pip(a, b, 1.5 if v == 'A' else 0.6, b <= 176) for a, b in n[v])
    # a court card: half of them, and the other half the other way up
    R, Y, B, K = '#d2132a', '#f3c23a', '#2b4aa0', '#1b1b20'; hair = {'K': '#e9e4d6', 'Q': '#c98a35', 'J': '#d9a848'}[v]; ln = f'stroke="{K}" stroke-width="2.6" stroke-linejoin="round"'
    robe = f'<path d="M50 176 V152 C60 130 92 120 126 120 C160 120 192 130 202 152 V176Z" fill="{R}" {ln}/><path d="M50 176 V152 C54 144 62 138 72 133 L88 176Z M202 176 V152 C198 144 190 138 180 133 L164 176Z" fill="{B}" {ln}/><path d="M104 121 L126 176 L148 121Z" fill="{Y}" {ln}/><path d="M116 121 L126 150 L136 121Z" fill="#fff" {ln}/>' + ''.join(f'<circle cx="{a}" cy="{b}" r="4.6" fill="{Y}" stroke="{K}" stroke-width="1.6"/>' for a, b in ((60, 160), (70, 148), (192, 160), (182, 148), (100, 146), (152, 146), (106, 164), (146, 164)))
    face = f'<path d="M100 80 C96 112 100 124 92 128 C86 116 88 92 100 72Z M152 80 C156 112 152 124 160 128 C166 116 164 92 152 72Z" fill="{hair}" {ln}/><path d="M104 74 H148 V98 C148 116 136 124 126 124 C116 124 104 116 104 98Z" fill="#fbe3cd" {ln}/><path d="M111 87 h9 M132 87 h9" stroke="{K}" stroke-width="2.6"/><circle cx="116" cy="92" r="2.5" fill="{K}"/><circle cx="136" cy="92" r="2.5" fill="{K}"/><path d="M126 91 v10 h-4" stroke="{K}" stroke-width="2.2" fill="none"/><path d="M119 109 q7 5 14 0" stroke="{R}" stroke-width="3.4" fill="none"/>'
    if v == 'K': face += f'<path d="M104 98 C104 134 118 140 126 142 C134 140 148 134 148 98 C144 108 136 104 126 105 C116 104 108 108 104 98Z" fill="{hair}" {ln}/><path d="M119 112 q7 4 14 0" stroke="{R}" stroke-width="3.4" fill="none"/>'; hat = f'<path d="M98 76 L92 44 L110 60 L126 38 L142 60 L160 44 L154 76Z" fill="{Y}" {ln}/><rect x="98" y="68" width="56" height="10" fill="{R}" {ln}/><circle cx="126" cy="37" r="4.6" fill="{B}"/><circle cx="92" cy="43" r="4" fill="{B}"/><circle cx="160" cy="43" r="4" fill="{B}"/>'
    elif v == 'Q': hat = f'<path d="M102 74 L98 52 L112 62 L126 46 L140 62 L154 52 L150 74Z" fill="{Y}" {ln}/><path d="M102 74 Q126 62 150 74 L150 80 Q126 68 102 80Z" fill="{B}" {ln}/><g transform="translate(176 118)"><path d="M0 8 V34" stroke="#2f7d3a" stroke-width="4"/><circle r="9" fill="{R}" {ln}/><circle r="3.6" fill="{Y}"/></g>'
    else: hat = f'<path d="M98 78 C96 56 112 46 134 48 C152 50 158 62 154 78Z" fill="{B}" {ln}/><path d="M98 78 H154 V70 H98Z" fill="{Y}" {ln}/><path d="M146 58 C164 52 172 40 168 30 C154 34 144 44 142 56Z" fill="{R}" {ln}/>'
    half = f'<clipPath id="hf"><rect x="48" y="28" width="156" height="148"/></clipPath><g clip-path="url(#hf)">{robe}{face}{hat}{pip(68, 58, 0.52)}</g>'
    return g + f'<rect x="48" y="28" width="156" height="296" fill="#fffdf4"/>{half}<g transform="rotate(180 126 176)">{half}</g><path d="M48 176 H204" stroke="{K}" stroke-width="2.6"/><rect x="48" y="28" width="156" height="296" fill="none" stroke="{B}" stroke-width="3"/>'
def card_art(v, k): return svg('card_%s%s' % (v, k), 189, 264, f'<g transform="scale(.75)"><rect width="252" height="352" fill="#fdfcf7"/>{card_face(v, k)}</g>')
def card_back(): return svg('card_back', 189, 264, '<defs><pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#b8172b"/><path d="M0 0 L18 18 M18 0 L0 18" stroke="#fbe9e4" stroke-width="2.5"/><circle cx="9" cy="0" r="2.4" fill="#fbe9e4"/><circle cx="9" cy="18" r="2.4" fill="#fbe9e4"/></pattern></defs><rect width="189" height="264" fill="#fdfcf7"/><rect x="10" y="10" width="169" height="244" rx="7" fill="url(#p)" stroke="#b8172b" stroke-width="4"/><rect x="18" y="18" width="153" height="228" rx="4" fill="none" stroke="#fbe9e4" stroke-width="3.4"/><g transform="translate(94.5 132)"><circle r="37" fill="#b8172b" stroke="#fbe9e4" stroke-width="4"/>' + ''.join(f'<path d="M0 0 C-13 -12 -10 -28 0 -32 C10 -28 13 -12 0 0Z" fill="#fbe9e4" transform="rotate({a})"/>' for a in range(0, 360, 60)) + '<circle r="6" fill="#b8172b"/></g>')
@thing('playing-cards', tex=384, tris=900, ref='playing-cards', view=(0, 50), cage=0.0011, origin=(0, 0, 0), ao=0.6, unwrap=50)
def playing_cards():
    w, h, r, t = 0.0630, 0.0880, 0.0034, 0.00032; R = random.Random(5); edge = mat('card edge', make=lambda n: dict(col=n.ramp(n.noise(0.0007, 3, 0.7, at=n.scale(n.obj(), (0.08, 0.08, 1))), [(0.35, '#c9c5ba'), (0.6, '#f3f0e7')]), gloss=0.1), texel=0.6)
    linen = lambda n: n.bump(n.add(n.wave(0.0009, 'X'), n.wave(0.0009, 'Y')), 0.00005); back = printed('back', card_back(), 0.5, 1.15, bump=linen); F = lambda v, k: printed('face %s%s' % (v, k), card_art(v, k), 0.5, 1.3, bump=linen); O, OL = rr(w, h, r, 6), rr(w, h, r, 2)
    def lay(nm, L, tol=0.0005):
        """cards across each other, the first at the bottom: (which, x, y, turned)"""
        P, Q = [], []
        for i, (m, x, y, a) in enumerate(L): P.append(plate('%s%d' % (nm, i), O, i * (t + 0.00004) + 0.00005, i * (t + 0.00004) + t, m, edge, (x, y), a)); Q.append(turn(O, (x, y), a))
        return heap(nm, P, Q, 0, len(L) * (t + 0.00004), L[-1][0], edge, tol)
    # what's left of the pack, not quite square: three lifts of it
    z = 0
    for k, (n, x, y, a) in enumerate(((9, -0.1355, 0.0415, 2.0), (8, -0.1342, 0.0422, -1.2), (6, -0.1360, 0.0428, 3.8))):
        P, Q = [], []
        for i in range(n): x_, y_, a_ = x + R.uniform(-1, 1) * 0.0005, y + R.uniform(-1, 1) * 0.0005, a + R.uniform(-0.7, 0.7); P.append(plate('s%d_%d' % (k, i), O, z, z + t, back, edge, (x_, y_), a_)); z += t + 0.00005
        onto(*P); q = plate('stock%d_lo' % k, turn(OL, (x, y), a), z - n * (t + 0.00005), z, back if k == 2 else edge, edge, lo=True); LOW[P[0].name] = q
    lay('thrown', [(F('9', 'c'), -0.0610, 0.0440, 9), (F('J', 'd'), -0.0590, 0.0405, -13), (F('2', 's'), -0.0635, 0.0420, 4), (F('4', 'd'), -0.0600, 0.0415, -6)])
    # two runs laid down
    def run(nm, L, x, y, dx, a0, da, sag): lay(nm, [(F(*q), x + i * dx + R.uniform(-1, 1) * 0.0008, y - sag * (i - (len(L) - 1) / 2) ** 2 + R.uniform(-1, 1) * 0.0008, a0 - i * da + R.uniform(-0.8, 0.8)) for i, q in enumerate(L)])
    run('hearts', [('6', 'h'), ('7', 'h'), ('8', 'h'), ('9', 'h')], 0.0300, 0.0760, 0.0265, 5, 3.0, 0.0011); run('spades', [('10', 's'), ('J', 's'), ('Q', 's'), ('K', 's')], 0.0400, -0.0760, 0.0265, 2, 2.2, 0.0009)
    # somebody's hand, put down for a minute
    lay('hand', [(back, -0.1180 + i * 0.0125, -0.0700 - 0.0016 * (i - 2) ** 2, 20 - i * 9.5) for i in range(5)])


# ------------------------------------------------------------------ Nan's bingo
def bingo_card(R, used=()):
    """a proper one: 9 columns (1-9, 10-19 ... 80-90), five numbers in each row"""
    while True:
        rows = [sorted(R.sample(range(9), 5)) for _ in range(3)]; n = [sum(c in r for r in rows) for c in range(9)]
        if min(n) > 0: break
    G = [[None] * 9 for _ in range(3)]
    for c in range(9):
        k = [r for r in range(3) if c in rows[r]]; lo, hi = max(1, c * 10), (90 if c == 8 else c * 10 + 9); v = sorted(R.sample([x for x in range(lo, hi + 1) if x not in used], len(k)))
        for r, x in zip(k, v): G[r][c] = x
    return G
def bingo_art():
    """the page, 1000 x 760 to 170 x 129 mm"""
    R = random.Random(31); K = '#1d1b17'; g = ['<rect width="1000" height="760" fill="#ffee7d"/><rect x="26" y="24" width="948" height="78" rx="8" fill="#cf142b"/>' + tx(500, 82, 'SANDY BAY BINGO · WEDS', 58, 'Montserrat', 800, '#fff', more='textLength="860" lengthAdjust="spacingAndGlyphs"')]; dabs = []
    used = []
    for t, y in enumerate((124, 446)):
        G = bingo_card(R, used); used += [x for r in G for x in r if x]; cw, ch = 948 / 9, 92; g.append(f'<rect x="26" y="{y}" width="948" height="{ch * 3}" fill="#fffbd8"/>')
        for r in range(3):
            for c in range(9):
                x, yy = 26 + c * cw, y + r * ch
                if G[r][c] is None: g.append(f'<rect x="{x:.1f}" y="{yy}" width="{cw:.1f}" height="{ch}" fill="#f7dc4e"/>'); continue
                g.append(tx(x + cw / 2, yy + 69, G[r][c], 66, 'Liberation Sans', 700, K))
                if (t == 0 and R.random() < 0.62) or (t == 1 and R.random() < 0.4): dabs.append((x + cw / 2 + R.uniform(-9, 9), yy + ch / 2 + R.uniform(-7, 7)))
        g.append(''.join(f'<path d="M{26 + c * cw:.1f} {y} v{ch * 3}" stroke="{K}" stroke-width="4.5"/>' for c in range(10)) + ''.join(f'<path d="M26 {y + r * ch} h948" stroke="{K}" stroke-width="4.5"/>' for r in range(4)))
    for x, y in dabs: q = [(x + math.cos(a / 14 * TAU) * (41 + R.uniform(-2.5, 2.5)), y + math.sin(a / 14 * TAU) * (41 + R.uniform(-2.5, 2.5))) for a in range(14)]; g.append('<path d="M' + ' L'.join('%.1f %.1f' % p for p in q) + 'Z" fill="#f0219a" stroke="#f0219a" stroke-width="7" stroke-linejoin="round" opacity=".56"/>' + f'<circle cx="{x + R.uniform(-9, 9):.1f}" cy="{y + R.uniform(-9, 9):.1f}" r="25" fill="#ff7ac4" opacity=".3"/>')
    g.append(tx(26, 744, 'Game 5: any line, then a full house', 25, 'Montserrat', 600, '#5a4a10', 'start') + tx(974, 744, 'No. 0412', 25, 'Montserrat', 700, '#cf142b', 'end')); return svg('bingo', 1000, 760, ''.join(g))
@thing('bingo', tex=384, tris=1500, ref='bingo', view=(12, 32), cage=0.0014, origin=(0, 0, 0), ao=0.75)
def bingo():
    W, D, T, cx, cy = 0.170, 0.1292, 0.0052, -0.0245, 0.0235; paper_ = lambda n: n.bump(n.add(n.noise(0.0012, 3), n.mul(n.noise(0.03, 2), 1.5)), 0.0002)
    PG = printed('bingo page', bingo_art(), 0.14, 1.5, bump=paper_); cols = ['#ffee7d', '#f5a6c6', '#9fd0f2', '#f8b765', '#a9dd9a', '#ffee7d', '#d3b4ea']
    def edges(n): x, y, z = n.xyz(); u = n.map(z, 0, T, 0, 1, False); q = n.new('ShaderNodeValToRGB'); q.color_ramp.interpolation = 'CONSTANT'; e = q.color_ramp.elements; n.put(q.inputs[0], u); [e.new(0.5) for _ in range(len(cols) - 2)]; [(setattr(k, 'position', i / len(cols)), setattr(k, 'color', rgb(c))) for i, (k, c) in enumerate(zip(e, cols[::-1]))]; f = n.noise(0.0006, 3, 0.7, at=n.scale(n.obj(), (0.05, 0.05, 1))); return dict(col=n.mix(q.outputs[0], '#8a7a4a', n.map(f, 0.5, 0.75, 0, 0.35)), gloss=0.08, bump=n.bump(f, 0.0004))
    ED = mat('bingo edge', make=edges, texel=0.8); PINK = mat('next page', make=lambda n: dict(col=n.mix('#f5a6c6', '#f8b6d0', n.noise(0.01, 2)), gloss=0.12), texel=0.4)
    # the pad under it, and the top page with its corner curling up where she turns them
    plate('pad', [(-W / 2, -D / 2), (W / 2, -D / 2), (W / 2, D / 2), (-W / 2, D / 2)], 0, T - 0.0004, PINK, ED, (cx, cy))
    def page(U, V): x, y = (U - 0.5) * W, (V - 0.5) * D; k = np.clip((x / W + 0.5) * 1.0 + (0.5 - y / D) * 0.8 - 1.28, 0, None); lift = k ** 1.75 * 0.055; e = np.clip((0.5 - y / D - 0.06), 0, 1); return cx + x * 1.0 - k ** 1.6 * 0.012, cy + y + k ** 1.6 * 0.012, T + lift + e * 0.0006 + 0.0003 * np.sin(x * 60) * e
    kn = lambda A: (lambda q: np.interp(q, np.linspace(0, 1, len(A)), A)); fu, fv = kn([0, 0.5, 0.68, 0.80, 0.90, 1]), kn([0, 0.10, 0.22, 0.36, 0.6, 1]); o = grid('page', page, 60, 50, PG); LOW['page'] = grid('page_lo', lambda U, V: page(fu(U), fv(V)), 5, 5, PG)
    # gummed along the top: a strip of red tape over the back
    same(box('gum', (W + 0.0006, 0.0075, T + 0.0007), mat('gum', '#b51427', 0.35, texel=0.6), (cx, cy + D / 2 - 0.0033, (T + 0.0007) / 2)))
    def dabber(nm, c, dark, word, capped):
        """standing up, its foot at nought: a fat bottle, printed round, a white collar, and the cap or the sponge"""
        art = svg('dab_' + nm, 700, 420, f'<rect width="700" height="420" fill="{c}"/>' + ''.join(f'<g transform="translate({x} 0)"><rect x="8" y="34" width="334" height="352" rx="26" fill="#fff"/><rect x="20" y="46" width="310" height="328" rx="18" fill="none" stroke="{dark}" stroke-width="6"/>' + tx(175, 150, 'BINGO', 94, 'Fredoka', 700, dark, more='textLength="270" lengthAdjust="spacingAndGlyphs"') + tx(175, 226, 'DABBER', 66, 'Fredoka', 700, '#23232a', more='textLength="250" lengthAdjust="spacingAndGlyphs"') + f'<circle cx="82" cy="306" r="40" fill="{c}"/><circle cx="175" cy="306" r="40" fill="{c}"/><circle cx="268" cy="306" r="40" fill="{c}"/>' + ''.join(tx(a, 322, q, 44, 'Liberation Sans', 700, '#fff') for a, q in ((82, 7), (175, 22), (268, 88))) + '</g>' for x in (0, 350)))
        body = mat('dab ' + nm, make=lambda n: dict(col=n.img(art, n.vec(n.add(n.xyz(n.uv())[0], 0.25), n.map(n.xyz(n.uv())[1], 0.10, 0.86, 0, 1, False), 0), 'REPEAT')[0], gloss=0.62), texel=1.15); r = 0.0165; G = []
        G.append(lathe(nm + ' barrel', [(0, 0.0012), (r - 0.0035, 0.0010), (r - 0.0022, 0), (r - 0.0006, 0.0007), (r, 0.0026), (r, 0.0700), (r - 0.0006, 0.0730), (r - 0.0030, 0.0765), (r - 0.0052, 0.0785), (r - 0.0056, 0.0800)], body, 64, 18))
        if capped:
            ribs = mat('cap ' + nm, make=lambda n: dict(col=c, gloss=0.6, bump=n.bump(n.wave(1 / 30, 'X', at=n.scale(n.uv(), (1, 0, 0))), 0.0006)), texel=0.7); G.append(lathe(nm + ' cap', [(r - 0.0050, 0.0792), (r - 0.0024, 0.0790), (r - 0.0020, 0.0798), (r - 0.0026, 0.1085), (r - 0.0036, 0.1112), (r - 0.0060, 0.1120), (0, 0.1122)], ribs, 90, 16))
        else:
            G.append(lathe(nm + ' collar', [(r - 0.0058, 0.0792), (r - 0.0052, 0.0798), (r - 0.0052, 0.0845), (r - 0.0062, 0.0855), (r - 0.0074, 0.0900), (r - 0.0082, 0.0904)], mat('collar', make=lambda n: dict(col='#f4f3ef', gloss=0.55, bump=n.bump(n.wave(0.0016, 'Y'), 0.0003)), texel=0.7), 64, 16))
            sponge = mat('sponge', make=lambda n: dict(col=n.ramp(n.voronoi(0.0016), [(0.15, '#b3106c'), (0.5, '#e3228f'), (0.8, '#f24aa8')]), gloss=0.42, bump=n.bump(n.voronoi(0.0014), 0.0007)), texel=0.8); G.append(lathe(nm + ' sponge', [(r - 0.0082, 0.0900), (r - 0.0076, 0.0910), (r - 0.0074, 0.0945), (r - 0.0082, 0.0968), (r - 0.0106, 0.0984), (0, 0.0990)], sponge, 48, 16))
        return G, r
    G, r = dabber('teal', '#12b5b0', '#0a8a88', 'TURQUOISE', True)
    for o in G: place(o, rot=(0, 0, 14)); place(o, (0.0880, 0.0460, 0))
    G, r = dabber('pink', '#ec2a93', '#c4116f', 'PINK', False)
    for o in G: place(o, rot=(0, 0, 8)); place(o, rot=(0, 90, 0)); place(o, (-0.0480, -0.0650, r), (0, 0, -3))
    # its cap, stood on its open end beside it
    ribs = mat('cap pink', make=lambda n: dict(col='#ec2a93', gloss=0.6, bump=n.bump(n.wave(1 / 30, 'X', at=n.scale(n.uv(), (1, 0, 0))), 0.0006)), texel=0.7); place(lathe('loose cap', [(r - 0.0030, 0), (r - 0.0020, 0), (r - 0.0020, 0.0008), (r - 0.0026, 0.0288), (r - 0.0036, 0.0314), (r - 0.0060, 0.0322), (0, 0.0324)], ribs, 90, 16), (0.0860, -0.0560, 0))


# ------------------------------------------------------------------ Nan's word search
WORDS = ['SPROUTS', 'GRAVY', 'TINSEL', 'CRACKER', 'MINCEPIE', 'STAR', 'TREE', 'TURKEY', 'CAROLS', 'ROBIN', 'SNOWMAN', 'NAN']
def wordsearch():
    """a real one: every word's in there -> the letters, and where each one is"""
    N_, R = 13, random.Random(3)
    while True:
        G = [[''] * N_ for _ in range(N_)]; at = {}; ok = True
        for w in sorted(WORDS, key=lambda w: -len(w)):
            for _ in range(400):
                dx, dy = {'SPROUTS': (1, 0), 'GRAVY': (0, 1), 'TINSEL': (1, 1), 'STAR': (1, -1)}.get(w) or R.choice([(1, 0), (0, 1), (1, 1)]); x, y = R.randrange(N_), R.randrange(N_); L = len(w) - 1
                if not (0 <= x + dx * L < N_ and 0 <= y + dy * L < N_): continue
                if w in ('SPROUTS', 'GRAVY', 'TINSEL', 'STAR') and max(y, y + dy * L) > 8: continue      # (the ones she's found: not under her glasses)
                if all(G[y + dy * i][x + dx * i] in ('', c) for i, c in enumerate(w)):
                    for i, c in enumerate(w): G[y + dy * i][x + dx * i] = c
                    at[w] = (x, y, x + dx * L, y + dy * L); break
            else: ok = False; break
        if ok: break
    return [[c or R.choice('BDHJLMNPRVWXZQGK') for c in r] for r in G], at
def ws_art():
    """the page, 1000 x 1200 to 150 x 180 mm"""
    G, at = wordsearch(); K = '#1c1b1a'; s = 68; x0, y0 = 500 - 6 * s, 196; g = ['<rect width="1000" height="1200" fill="#faf7ee"/><rect x="40" y="34" width="920" height="96" rx="14" fill="#cf142b"/>' + tx(500, 104, 'CHRISTMAS WORD SEARCH', 62, 'Montserrat', 800, '#fff', more='textLength="840" lengthAdjust="spacingAndGlyphs"')]
    g.append(f'<rect x="{x0 - 50}" y="{y0 - 50}" width="{12 * s + 100}" height="{12 * s + 100}" rx="12" fill="#fff" stroke="{K}" stroke-width="5"/>' + ''.join(tx(x0 + c * s, y0 + r * s + 18, G[r][c], 52, 'Liberation Sans', 700, K) for r in range(13) for c in range(13)))
    R = random.Random(2)
    for w in ('SPROUTS', 'GRAVY', 'TINSEL', 'STAR'):      # ringed in biro, a bit wobbly, the ends crossing over
        a, b, c, d = at[w]; a, c = x0 + a * s, x0 + c * s; b, d = y0 + b * s, y0 + d * s; L = math.hypot(c - a, d - b); t = math.degrees(math.atan2(d - b, c - a)); e = 33; P = []
        for i in range(43): q = -0.6 + i / 40 * TAU; q = min(q, 5.95); P.append((L / 2 + math.copysign(abs(math.cos(q)) ** 0.45, math.cos(q)) * (L / 2 + e + 4) + R.uniform(-1.6, 1.6), math.copysign(abs(math.sin(q)) ** 0.6, math.sin(q)) * (e + i * 0.09) + R.uniform(-1.4, 1.4)))
        g.append(f'<path d="M' + ' '.join(('L' if i else '') + '%.1f %.1f' % p for i, p in enumerate(P)) + f'" transform="translate({a} {b}) rotate({t:.1f})" fill="none" stroke="#2443b4" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>')
    for i, w in enumerate(WORDS): x, y = 60 + (i % 4) * 232, 1100 + (i // 4) * 36; g.append(tx(x, y, w, 31, 'Montserrat', 700, K, 'start') + (f'<path d="M{x - 6} {y - 9} L{x + len(w) * 23} {y - 13}" stroke="#2443b4" stroke-width="6" stroke-linecap="round"/>' if w in ('SPROUTS', 'GRAVY', 'TINSEL', 'STAR') else ''))
    return svg('wordsearch', 1000, 1200, ''.join(g))
@thing('word-search', tex=512, tris=1500, ref='word-search', view=(0, 48), cage=0.0014, origin=(0, 0, 0), ao=0.7)
def word_search():
    W, D, T, cx = 0.150, 0.1785, 0.0058, -0.0235; bow = lambda n: n.bump(n.add(n.noise(0.0012, 3), n.mul(n.noise(0.035, 2), 1.2)), 0.00022)
    PG = printed('puzzle', ws_art(), 0.16, 1.6, bump=bow)
    def edge(n): f = n.noise(0.0007, 3, 0.7, at=n.scale(n.obj(), (0.05, 0.05, 1))); return dict(col=n.ramp(f, [(0.3, '#b3aa98'), (0.5, '#e4ddcd'), (0.7, '#f4efe2')]), gloss=0.06, bump=n.bump(f, 0.0005))
    ED = mat('book edge', make=edge, texel=0.7); CV = mat('cover', '#c5162c', 0.5, texel=0.4)
    # folded back on itself: the pages roll over at the left, and the cover's come round underneath
    def shape(nu, nv, nm):
        x0, x1 = cx - W / 2, cx + W / 2; r = T / 2; top = [(x1, T), (x1 - 0.004, T + 0.0001), (cx + 0.02, T + 0.0005), (cx - 0.045, T + 0.0009), (x0 + 0.010, T + 0.0005)] + [(x0 + r - math.sin(a) * r, r + math.cos(a) * (r + (0.0001 if a < 0.1 else 0))) for a in np.linspace(0, math.pi, nv)]; top = [(x, z) for x, z in top] + [(x1 - 0.0012, 0.0)]; n = len(top); V = [(x, s * D / 2, max(z, 0)) for s in (-1, 1) for x, z in top]; L = np.r_[0, np.cumsum([math.dist(a, b) for a, b in zip(top, top[1:])])]; F, U, MI = [], [], []; full = L[4 + nv // 2]
        for i in range(n - 1): F.append((i, i + 1, n + i + 1, n + i)); u = lambda k: 1 - (x1 - top[k][0]) / W; U += [(u(i), 0), (u(i + 1), 0), (u(i + 1), 1), (u(i), 1)]; MI.append(0 if i < 4 + (nv - 1) // 2 else 2)
        F.append((n - 1, 0, n, 2 * n - 1)); U += [(0, 0)] * 4; MI.append(1); F += [tuple(range(n))[::-1], tuple(range(n, 2 * n))]; U += [(0, 0)] * (2 * n); MI += [1, 1]
        o = mesh(nm, V, F, [PG, ED, CV], 50, U); o.data.polygons.foreach_set('material_index', MI); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); shade(o, 50); return o
    o = shape(1, 17, 'book'); LOW['book'] = shape(1, 5, 'book_lo')
    # her glasses, folded, lying on their arms: pink tortoiseshell
    def tort(n): big = n.noise(0.0075, 3, 0.6, distort=1.2); c = n.ramp(big, [(0.30, '#7c2b48'), (0.44, '#b04a72'), (0.56, '#df86a6'), (0.72, '#f3b9c9')]); return dict(col=c, gloss=0.85)
    TS = mat('tortoiseshell', make=tort, texel=0.8); metal = mat('hinge', '#c9b078', 0.6, True); G = []; lw, lh, bx = 0.0245, 0.0178, 0.0335
    def rimP(sg, k):
        o = []
        for i in range(k): a = i / k * TAU; c_, s_ = math.cos(a), math.sin(a); o.append((sg * (bx + math.copysign(abs(c_) ** 0.80, c_) * lw + 0.0012 * s_), math.copysign(abs(s_) ** 0.80, s_) * lh * (1.0 if s_ > 0 else 1.03) , -0.0022 * ((bx + c_ * lw) / 0.058) ** 2))
        return o
    for sg in (-1, 1):
        G.append(tube('rim%d' % sg, rimP(sg, 20), 0.0020, TS, 12, 5, 4, 1, closed=True)); LOW[G[-1].name].data.materials[0] = TS
        L = rimP(sg, 20); l = mesh('lens%d' % sg, L, [list(range(20))[::sg]], mat('lens', glass=('#f4f8fb', 0.16)), 60); G.append(same(l)); onto(cyl('pin%d' % sg, 0.0009, 0.0009, 0.0006, metal, (sg * 0.0585, 0.0098, 0.0006), seg=16)); G.append(bpy.data.objects['pin%d' % sg])
        G.append(tube('lug%d' % sg, [(sg * 0.0560, 0.0092, -0.0020), (sg * 0.0595, 0.0098, -0.0022), (sg * 0.0625, 0.0098, -0.0036), (sg * 0.0632, 0.0098, -0.0062)], [0.0024, 0.0027, 0.0025, 0.0021], TS, 12, 5, 5, 1))
        z = -0.0072 - (0.0042 if sg > 0 else 0); G.append(tube('arm%d' % sg, [(sg * 0.0632, 0.0098, z + 0.0014), (sg * 0.0610, 0.0098, z), (sg * 0.0400, 0.0102, z), (sg * -0.0150, 0.0104, z), (sg * -0.0400, 0.0085, z), (sg * -0.0540, 0.0010, z), (sg * -0.0615, -0.0110, z)], [0.0021, 0.0022, 0.0020, 0.0019, 0.0021, 0.0025, 0.0022], TS, 12, 5, 6, 1))
        G.append(tube('pad%d' % sg, [(sg * 0.0095, 0.0010, -0.0025), (sg * 0.0085, -0.0040, -0.0045), (sg * 0.0100, -0.0085, -0.0040)], [0.0010, 0.0022, 0.0012], mat('pad', '#f1dfe0', 0.6, texel=0.5), 10, 4, 5, 1))
    G.append(tube('bridge', [(-0.0105, 0.0052, -0.0002), (-0.0050, 0.0082, 0.0008), (0.0050, 0.0082, 0.0008), (0.0105, 0.0052, -0.0002)], [0.0021, 0.0019, 0.0019, 0.0021], TS, 12, 5, 6, 1))
    tilt = 15
    for o in G: place(o, rot=(tilt, 0, 0))
    low = min(pts(o)[:, 2].min() for o in G)
    for o in G: place(o, (0.0040, -0.0520, T + 0.0006 - low), (0, 0, 9))
    # a biro: see-through barrel (as good as), blue cap on the end of it
    barrel = mat('barrel', make=lambda n: (lambda u, v, w: dict(col=n.mix('#e3ebf0', '#7d93cf', n.map(n.math('ABSOLUTE', n.math('SUBTRACT', n.math('FRACT', n.mul(v, 2)), 0.5)), 0.05, 0.22, 1, 0)), gloss=0.8))(*n.xyz(n.uv())), texel=0.8); blue = mat('biro cap', '#1f3fae', 0.7, texel=0.8); B = []; r = 0.0040
    B.append(tube('biro', [(0, y, 0) for y in (0.018, 0.05, 0.10, 0.132)], r, barrel, 6, 6, 1, 1)); shade(B[-1], 40); shade(LOW['biro'], 40); q = LOW['biro']
    B.append(lathe('nib', [(0.0004, 0), (0.0007, 0.0016), (0.0012, 0.0022), (0.0021, 0.0090), (0.0026, 0.0094), (0.0033, 0.0170), (0.0036, 0.0184)], mat('nib', '#c79a4a', 0.6, True), 32, 8)); place(B[-1], rot=(-90, 0, 0)); B.append(lathe('bcap', [(0.0044, 0.100), (0.0049, 0.1005), (0.0049, 0.137), (0.0043, 0.1395), (0, 0.140)], blue, 48, 10)); place(B[-1], rot=(-90, 0, 0)); B.append(box('clip', (0.0026, 0.036, 0.0014), blue, (0, 0.117, 0.0062), r=0.0005)); B.append(same(box('clip2', (0.0026, 0.004, 0.003), blue, (0, 0.135, 0.0050))))
    for o in B: place(o, (0.0905, -0.0690, 0.0049), (0, 0, 9))


if __name__ == '__main__': make()
