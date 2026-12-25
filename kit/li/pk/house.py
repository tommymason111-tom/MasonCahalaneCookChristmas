# The house as tools/light/dump.js wrote it down, and where its light's to be worked out. Used by bake.py, pack.py. Everything here is in the game's own metres and directions (x, y up, z)
import gzip, json, glob, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); WORK = HERE + '/work'
# how each house is measured up: the block of little boxes of light (cell: how big; box: what it covers), the light pictures (dot: metres to a dot; least: the smallest patch that has one, in square metres)
PLACES = {'tewkes': dict(box=(-8.70, 5.22, -0.06, 2.70, -17.70, 0.30), cell=0.12, dot=0.02, least=0.10, eave=2.46, mix=dict(sky=1.6, sun=2.4, lamps=2.0, tables=1.25, glow=[0.9, 0.93, 1.1]), balance=0.5, tame=0.55, bleed=0.7, rooms=[(-1.40, -11.14, 0.33, -8.085, 0.52), (-8.45, -17.5, -4.4, -14.12, 0.85), (-1.40, -8.085, 0.33, -6.79, 1.4), (-1.40, -6.79, -0.44, -5.68, 1.4)], lights={1: dict(w=4.0), 2: dict(up=0.04, r=0.08), 3: dict(up=0.04, r=0.08), 9: dict(up=0.04, r=0.08), 10: dict(up=0.04, r=0.08), 13: dict(up=0.04, r=0.08), 16: dict(up=0.04, r=0.08), 8: dict(c=(1, 0.77, 0.58), r=0.1), 14: dict(r=0.16), 4: dict(w=0.7, r=0.08), 5: dict(w=0.5, r=0.1), 6: dict(c=(1, 0.95, 0.85), line=[(-3.45, 2.3, -8.8), (-2.39, 2.3, -8.8), 6], r=0.03), 12: dict(c=(1, 0.95, 0.85), line=[(-6.6, 2.3, -8.21), (-6.11, 2.3, -8.21), 4], r=0.03), 7: dict(p=(-0.51, 2.27, -9.57), r=0.08), 11: dict(p=(3.06, 2.27, -1.32), r=0.08)},
    # (night: what's different once it's dark. The sky's a small part of what it was and blue, the sun's the moon, the table lamps and the fairy lights are what you notice, and more of a lamp's own warm colour is left.
    # moon, outside: what the sun's light, and the light out of doors, are multiplied by at night in the game: js/daylight.js, and js/evening.js's last three for the street)
    night=dict(mix=dict(sky=[0.10, 0.13, 0.21], sun=0, lamps=2.0, tables=2.2, glow=[1.7, 1.76, 2.1]), tame=0.75, moon=(0.045, 0.07, 0.125), outside=(0.62, 0.70, 1.08)),
    # (lights: what's different about one of the house's own lamps: the chandelier's five bulbs are one light here, so it's as big as the five of them; the tubes in the kitchen and the utility room are lit all along; the round ones are up at the ceiling where they are. The oven's and the fridge's hardly get out of the door)
    # (rooms: x0, z0, x1, z1, and how much of its light a room's left with, or given: the en suite's all white tiles and came out dazzling, the little inner hall has no light of its own)
    # (balance: how much of a lamp's own colour is left, as a camera would have it: 1 all, 0 none. bleed: how much colour goes from one thing to the next)
    # (thin: what lets most of the light through: lampshades, the glass drops of the chandeliers, the front door that stands open; and hang: the paper chains and tinsel, which are little bits higher than this)
    thin=[(x - 0.3, x + 0.3, 1.8, 2.44, z - 0.3, z + 0.3) for x, z in ((-3.19, -4.51), (-3.19, -2.09), (0, -1.32), (2.55, -4.65), (-6.51, -5.29), (-6.55, -16.63), (2.2, -8.91), (-6.39, -12.08))] + [(0.36, 0.78, 0.0, 2.2, -1.15, -0.3)], hang=1.95,
    # (shade: lampshades that are lit up from inside, so their own cloth glows: the middle, from how low to how high, how wide, how brightly. The two by the spare bed, and the ones that hang from the ceilings)
    shade=[(x, 0.885, 1.057, -6.37, 0.13, (2.75, 2.25, 1.55)) for x in (1.86, 4.30)] + [(x, 1.925, 2.10, z, 0.15, (2.6, 2.2, 1.6)) for x, z in ((-3.19, -4.51), (-3.19, -2.09), (2.55, -4.65), (0, -1.32), (-6.51, -5.29), (-6.55, -16.63))],
    # (tall: where a room goes up into the roof, and how high)
    tall=[(-8.6, -4.2, -14.4, -9.3, 3.22)],
    # (milk: roofs that let the daylight through without being clear. ways: where it comes in besides the windows the house has a list of: a corner, two edges, which way in)
    milk=[(-8.6, -4.2, 2.2, 3.3, -14.4, -9.3)], ways=[((-8.51, 3.25, -14.26), (4.24, 0, 0), (0, 0, 4.83)), ((-8.45, 1.75, -14.1), (0, 0, 4.6), (0, 0.6, 0))]),
    # (Nan's home at Sandy Bay. floor: it's up on its chassis. vault: the kitchen's and the living room's ceiling slopes up to a ridge: from x, to x, the ridge's z, how far down it each side, how high at the bottom and the top)
    'sandybay': dict(box=(-9.42, 9.14, 0.59, 4.19, -5.08, 2.88), floor=0.65, shut=[(-0.54, 0.68, 0.65, 2.74, 2.79, 2.79), (-0.13, 0.99, 0.65, 2.74, -4.99, -4.99)], cell=0.12, dot=0.02, least=0.10, eave=2.97, vault=(0.03, 9.14, -1.1, 3.865, 2.97, 4.17), mix=dict(sky=4.4, sun=2.4, lamps=4.4, tables=1.0, glow=[0.9, 0.93, 1.1]), balance=0.35, tame=0.45, bleed=0.6,
    # (at night the living room, which is nearly all windows, needs its own lamps to go further)
    night=dict(mix=dict(sky=[0.27, 0.35, 0.57], sun=0, lamps=4.2, tables=1.6, glow=[1.7, 1.76, 2.1]), tame=0.65, rooms=[(0.35, -6.0, 4.07, 4.0, 1.35, 0.9), (4.07, -6.0, 10.0, 4.0, 1.85, 0.3), (-4.31, -6.0, -0.81, -2.86, 1.3), (-2.56, -2.86, -0.81, -1.1, 1.3)], moon=(0.045, 0.07, 0.125), outside=(0.62, 0.70, 1.08)),
    # (rooms: as Tewkes Road's, and how softly it changes where there's no wall. The kitchen's nearly all black units, and the en suite's grey tiles, so what light there is goes nowhere: a bit more in both, and in the living room, where faces were dim. x0 and x1 are in the thickness of a wall, or out past the end of the house)
    rooms=[(0.35, -6.0, 4.07, 4.0, 1.35, 0.9), (4.07, -6.0, 10.0, 4.0, 1.12, 0.3), (-4.31, -6.0, -0.81, -2.86, 1.3), (-2.56, -2.86, -0.81, -1.1, 1.3)],
    # (shut: the front door and the back door)
    # (rects: its rooms, as it has no list of its own: the lounge, the kitchen, the red and the yellow bedroom, and the hall with the two bathrooms)
    rects=[('lounge', 4.07, -4.925, 8.98, 2.725), ('kitchen', 0.03, -4.925, 4.07, 2.725), ('red', -9.26, -4.925, -4.313, -1.1), ('yellow', -9.26, -1.1, -4.313, 2.725), ('hall', -4.313, -4.925, 0.03, 2.725)],
    # (down: the little lights in the ceilings are what really lights it, so the four the game has in mid-air are left out: each shines down in a wide soft-edged cone)
    down=dict(s=0.026, w=14.0, angle=125, blend=0.9, c=(1, 0.9, 0.76), r=0.035), lights={2: dict(w=0), 3: dict(w=0), 4: dict(w=0), 5: dict(w=0)}, lamps={8: dict(w=14.0), 9: dict(w=13.0), 10: dict(w=13.0), 11: dict(w=13.0), **{i: dict(w=11.5) for i in (13, 14, 15, 16, 47)}, **{i: dict(w=9.5) for i in (17, 18, 19, 20)}, 29: dict(w=19.0), 31: dict(w=19.0), 33: dict(w=19.0), 30: dict(w=24.0), 32: dict(w=24.0), 34: dict(w=24.0), 50: dict(w=1.5), 54: dict(w=0.5), 55: dict(w=0.4), 56: dict(w=18.0), 57: dict(w=18.0)},
    # (tint: the flat ceilings are painted a touch pink, to look white in the greenish light there was before: in this light they'd look pink, so theirs is the other way by as much. Which way it faces, from how high to how high)
    tint=[(1, -1, 2.90, 3.0, (0.925, 1.062, 1.022))], tintup=(2.97, (0.925, 1.062, 1.022)),      # (tintup: the same for the vaulted ceiling, which has its light from the air under it: how high it starts)
    # (joins: its long walls and floors are in pieces, end to end)
    joins=True,
    # (halos: its fairy lights are told by their glows. more: the fire's flames)
    halos=(0.05, 0.095), more=[dict(p=[8.6, 1.5, -1.308 + z], c=[1, 0.42, 0.12], w=0.7, r=0.07, lot='glow') for z in (-0.25, 0, 0.25)],
    # (panes: things that are bright as the sky: the skylight over the island)
    panes=[[(1.97, 3.265, -3.86), (2.88, 3.265, -3.86), (2.88, 3.555, -2.94), (1.97, 3.555, -2.94)]],
    thin=[(x - 0.27, x + 0.27, y - 0.3, y + 0.3, z - 0.27, z + 0.27) for x, y, z in ((8.21, 2.31, 1.98), (2.55, 2.57, 0.85), (2.55, 2.57, 1.3), (2.55, 2.57, 1.75), (1.23, 2.4, -2.76), (2.03, 2.4, -2.76), (-7.81, 1.56, -1.4), (-5.41, 1.56, -1.4), (-7.82, 1.56, -0.8), (-5.52, 1.56, -0.8), (6.11, 1.18, -1.26))], hang=2.6,
    shade=[(x, 1.47, 1.68, z, 0.14, (2.7, 2.25, 1.6)) for x, z in ((-7.81, -1.4), (-5.41, -1.4), (-7.82, -0.8), (-5.52, -0.8))] + [(x, 2.29, 2.51, -2.76, 0.12, (2.6, 2.3, 1.8)) for x in (1.225, 2.025)],
    # (ways: the French doors, and the glass up in the gable over them)
    ways=[((9.05, 0.68, 0.395), (0, 0, 1.625), (0, 2.05, 0)), ((9.07, 2.97, -4.05), (0, 0, 5.9), (0, 1.18, 0))])}
CUT, BASIC, CLEAR, TWO, HOLE = 1, 2, 4, 8, 16
def load(place):
    m = json.load(open(f'{WORK}/{place}.json')); raw = gzip.decompress(b''.join(open(f'{WORK}/{place}.{k}.bin', 'rb').read() for k in range(len(glob.glob(f'{WORK}/{place}.[0-9]*.bin')))))
    a = np.frombuffer(raw, 'u2').reshape(-1, 12); u = np.frombuffer(raw, 'u1').reshape(-1, 24); b = m['box']; lo = np.array([b['x0'], b['y0'], b['z0']], 'f4'); hi = np.array([b['x1'], b['y1'], b['z1']], 'f4')
    m['rects'] = m.get('rects') or PLACES[place].get('rects'); P = a[:, :9].reshape(-1, 3, 3).astype('f4') / 65535 * (hi - lo) + lo; C = (u[:, 18:21].astype('f4') / 255) ** 2; what, mesh = u[:, 21], a[:, 11].astype(int)
    for x0, x1, y0, y1, z0, z1 in PLACES[place].get('shut', []):      # (doors that are usually shut: anything that opens is left out of what's written down)
        c = [(x0, y0, z0), (x1, y0, z1), (x1, y1, z1), (x0, y1, z0)]; P = np.concatenate([P, np.array([[c[0], c[1], c[2]], [c[0], c[2], c[3]]], 'f4')]); C = np.concatenate([C, np.full((2, 3), 0.7, 'f4')]); what = np.concatenate([what, np.full(2, TWO, 'u1')]); mesh = np.concatenate([mesh, np.full(2, len(m['meshes']))]); m['meshes'].append(dict(name='shut', mat=''))
    return m, P, C, what, mesh
def rooms(m):
    """the rooms' rectangles in the world: (name, x0, z0, x1, z1)"""
    s = m['scale']; return [(r[0], *(v * s for v in r[1:])) for r in m['rects']]
def milky(P, what, place):
    o = np.zeros(len(P), bool)
    for x0, x1, y0, y1, z0, z1 in PLACES[place].get('milk', []): o |= (P[:, :, 0].min(1) > x0) & (P[:, :, 0].max(1) < x1) & (P[:, :, 1].min(1) > y0) & (P[:, :, 1].max(1) < y1) & (P[:, :, 2].min(1) > z0) & (P[:, :, 2].max(1) < z1)
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); return o & ((what & CLEAR) > 0) & (np.linalg.norm(n, axis=1) > 0.2)
def apart(P):
    """two flat things in exactly the same place shut each other's light out: each goes back a hair's breadth of its own"""
    n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); l = np.linalg.norm(n, axis=1); n = n / np.maximum(l, 1e-12)[:, None]; big = (np.abs(n).max(1) > 0.9999) & (l > 0.01); k = (np.arange(len(P)) // 2) % 7; return P - (n * (k * 0.0002 * big)[:, None])[:, None]
def thin(P, m, mesh, place):
    H = PLACES[place]; o = np.zeros(len(P), bool)
    for x0, x1, y0, y1, z0, z1 in H.get('thin', []): o |= (P[:, :, 0].min(1) > x0) & (P[:, :, 0].max(1) < x1) & (P[:, :, 1].min(1) > y0) & (P[:, :, 1].max(1) < y1) & (P[:, :, 2].min(1) > z0) & (P[:, :, 2].max(1) < z1)
    st = np.array(['stood' in x['name'] for x in m['meshes']])[mesh]; a = np.linalg.norm(np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]), axis=1) / 2; o |= fir(m, mesh); return o | (st & (a < 0.0015) & (P[:, :, 1].min(1) > H.get('hang', 9)) & (P[:, :, 1].max(1) < H['eave'] + 0.3))
def fir(m, mesh):
    """the thick tree's sprigs: they shade the walls by it, but what's seen of a wall is seen between them, and the tree's own shade in itself is its own (js/firs.js)"""
    return np.array([x['name'] == 'the tree' for x in m['meshes']])[mesh]
def aside(m, mesh):
    """what's in the way of the light, but isn't on the light pictures itself"""
    return fir(m, mesh) | np.array([x['name'] == 'shut' for x in m['meshes']])[mesh]
def solid(m, P, C, what, mesh):
    """what light can land on: not the see-through things, the lamps themselves, the sky"""
    bad = np.array([bool(x.get('shader')) for x in m['meshes']]); ok = (what & (BASIC | CLEAR | HOLE)) == 0; ok &= ~bad[mesh]; n = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); ok &= np.linalg.norm(n, axis=1) > 1e-9; return ok
def inside(m, x, z, pad=0.0):
    o = np.zeros(np.shape(x), bool)
    for _, x0, z0, x1, z1 in rooms(m): o |= (x > x0 - pad) & (x < x1 + pad) & (z > z0 - pad) & (z < z1 + pad)
    return o
def eave(place, x, z):
    """how high up it's still indoors"""
    H = PLACES[place]; o = np.full(np.shape(x), H['eave'], float)
    for x0, x1, z0, z1, y in H.get('tall', []): o = np.where((x > x0) & (x < x1) & (z > z0) & (z < z1), y, o)
    if 'vault' in H: x0, x1, zc, half, lo, hi = H['vault']; o = np.where((x > x0) & (x < x1), lo + (hi - lo) * (1 - np.minimum(1, np.abs(np.asarray(z) - zc) / half)), o)
    return o
def charts(m, P, place, ok):
    """the big flat things (walls, floors, ceilings, tops): each a rectangle on one of the six ways a thing can face. -> list of dicts: ax (which way: 0 x, 1 y, 2 z), sg, at (where the plane is), u0, v0, u1, v1 (the other two axes, in order)"""
    from scipy import ndimage
    H = PLACES[place]; dot = H['dot']; N = np.cross(P[:, 1] - P[:, 0], P[:, 2] - P[:, 0]); L = np.linalg.norm(N, axis=1); N = N / np.maximum(L, 1e-12)[:, None]; out = []; x0, x1, y0, y1, z0, z1 = H['box']; mid = P.mean(1)
    near = ok & (P[:, :, 0].max(1) > x0) & (P[:, :, 0].min(1) < x1) & (P[:, :, 2].max(1) > z0) & (P[:, :, 2].min(1) < z1) & (P[:, :, 1].max(1) > y0) & (P[:, :, 1].min(1) < eave(place, mid[:, 0], mid[:, 2]) + 0.02)
    g = 0.05
    for ax in range(3):
        a, b = [i for i in range(3) if i != ax]
        for sg in (1, -1):
            S = np.nonzero(near & (N[:, ax] * sg > 0.9999))[0]; at = P[S, :, ax].mean(1); k = np.round(at / 0.0015).astype(int); order = np.argsort(k, kind='stable'); S = S[order]; k = k[order]; at = at[order]
            for grp in np.split(np.arange(len(S)), np.nonzero(np.diff(k) > 1)[0] + 1):
                if not len(grp): continue
                T = P[S[grp]][:, :, [a, b]]; area = (L[S[grp]] / 2).sum()
                if area < H['least']: continue
                lo = T.reshape(-1, 2).min(0) - g; nx, ny = (np.ceil((T.reshape(-1, 2).max(0) + g - lo) / g).astype(int) + 1); G = np.zeros((ny, nx), bool)
                for t in T:      # (which 5 cm squares it covers, a touch over)
                    i0, j0 = np.maximum(0, np.floor((t.min(0) - lo) / g).astype(int)); i1, j1 = np.floor((t.max(0) - lo) / g).astype(int) + 1; X, Y = np.meshgrid((np.arange(i0, i1) + 0.5) * g + lo[0], (np.arange(j0, j1) + 0.5) * g + lo[1]); e = [t[(q + 1) % 3] - t[q] for q in range(3)]; w = [e[q][0] * (Y - t[q][1]) - e[q][1] * (X - t[q][0]) for q in range(3)]; s = 1 if e[0][0] * (t[2] - t[0])[1] - e[0][1] * (t[2] - t[0])[0] > 0 else -1; r = [g * 0.72 * np.hypot(*q) for q in e]
                    G[j0:j1, i0:i1] |= np.all([s * w[q] > -r[q] for q in range(3)], 0)
                lab, n = ndimage.label(G, np.ones((3, 3)))
                B = [[(s[1].start) * g + lo[0], s[0].start * g + lo[1], s[1].stop * g + lo[0], s[0].stop * g + lo[1]] for s in ndimage.find_objects(lab)]
                def meet(p, q): return p[0] < q[2] and q[0] < p[2] and p[1] < q[3] and q[1] < p[3]
                go = True
                while go:      # (rectangles that overlap are one)
                    go = False
                    for i in range(len(B)):
                        for j in range(i + 1, len(B)):
                            if meet(B[i], B[j]): B[i] = [min(B[i][0], B[j][0]), min(B[i][1], B[j][1]), max(B[i][2], B[j][2]), max(B[i][3], B[j][3])]; del B[j]; go = True; break
                        if go: break
                c = T.mean(1); ar = L[S[grp]] / 2; pos = float((at[grp] * ar).sum() / ar.sum())
                for r in B:
                    s = np.nonzero((c[:, 0] > r[0]) & (c[:, 0] < r[2]) & (c[:, 1] > r[1]) & (c[:, 1] < r[3]))[0]
                    if ar[s].sum() < H['least']: continue
                    for q0, q1, q2, q3, who in pieces(T[s], ar[s]): out.append(dict(ax=ax, sg=sg, at=pos, u0=q0, v0=q1, u1=q2, v1=q3, area=float(ar[s[who]].sum()), tris=S[grp][s[who]]))
    return out
def pieces(T, ar):
    """a flat thing's triangles in as few well-filled rectangles as will do (every triangle wholly in one): [(u0, v0, u1, v1, which)]"""
    R = [(float(t[:, 0].min()), float(t[:, 1].min()), float(t[:, 0].max()), float(t[:, 1].max()), a, [i]) for i, (t, a) in enumerate(zip(T, ar))]; e = lambda v: round(v * 500)
    def join(p, q): return (min(p[0], q[0]), min(p[1], q[1]), max(p[2], q[2]), max(p[3], q[3]), p[4] + q[4], p[5] + q[5])
    size = lambda p: max(1e-9, (p[2] - p[0]) * (p[3] - p[1])); D = {}
    for r in R: k = tuple(e(v) for v in r[:4]); D[k] = join(D[k], r) if k in D else r      # (the two halves of a square)
    R = list(D.values()); go = True
    while go:      # (side by side, the same height; or one on another, the same width)
        go = False
        for a, b in ((0, 1), (1, 0)):
            G = {}
            for r in R: G.setdefault((e(r[b]), e(r[b + 2])), []).append(r)
            R = []
            for L in G.values():
                L.sort(key=lambda r: r[a]); o = [L[0]]
                for r in L[1:]:
                    if r[a] <= o[-1][a + 2] + 0.003: o[-1] = join(o[-1], r); go = True
                    else: o.append(r)
                R += o
    if len(R) > 300: 
        r = R[0]
        for q in R[1:]: r = join(r, q)
        return [(*r[:4], r[5])]
    while len(R) > 1:      # (then whatever leaves least empty)
        A = np.array([r[:5] for r in R]); lo = np.minimum(A[:, None, :2], A[None, :, :2]); hi = np.maximum(A[:, None, 2:4], A[None, :, 2:4]); w = (hi - lo).prod(2); s = (A[:, 2:4] - A[:, :2]).prod(1); waste = w - s[:, None] - s[None] + np.maximum(0, np.minimum(A[:, None, 2:4], A[None, :, 2:4]) - np.maximum(A[:, None, :2], A[None, :, :2])).prod(2); np.fill_diagonal(waste, 9e9); i, j = np.unravel_index(np.argmin(waste), waste.shape)
        if waste[i, j] > 0.06 + 0.12 * min(s[i], s[j]): break
        r = join(R[i], R[j]); R = [q for k, q in enumerate(R) if k not in (i, j)] + [r]
    return [(*r[:4], r[5]) for r in R]
def keep(f, a):
    """light, written down small: a brightness and three bytes a dot (a third the size: they come back from other computers)"""
    a = np.maximum(np.nan_to_num(a.astype('f4')), 0); m = np.maximum(a.max(-1), 1e-6); e = np.clip(np.ceil(np.log2(m) * 8), -127, 127); np.savez_compressed(f, e=e.astype('i1'), c=np.round(a / np.exp2(e / 8)[..., None] * 255).clip(0, 255).astype('u1'))
def kept(f):
    if f.endswith('.npy'): return np.nan_to_num(np.load(f).astype('f4'))
    z = np.load(f); return z['c'].astype('f4') / 255 * np.exp2(z['e'].astype('f4') / 8)[..., None]
