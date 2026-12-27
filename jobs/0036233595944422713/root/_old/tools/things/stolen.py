# THE CARS YOU CAN STEAL (the dream): each of the neighbours' parked cars (parked.py) made again with its windows cut out, front doors that open, windows that
# break, an inside and a glove box, for js/xmas/dream/steal.js.
#   run.sh stolen.py [1 2 3 4]      -> assets/dream/car<n>.tex (one for each shape: only the one you're stealing is fetched)
# NOTHING IS PAINTED HERE: the outside wears the parked car's own picture (parked.py's three straight views fit a shape with any number of triangles, so when the parked one
# is swapped for this there's no jump in size, place or colour), and the inside is one of the family's (carsin.py, its shape and picture), moved and squeezed to fit under this
# car's glass, less its roof and pillars: those are the inside of this car's own shell, so they fit its windows to the millimetre. Both pictures are in the game already.
#   run.sh stolen.py finish        (only the last touches again, on the files that are there: its slopes and its daylight. Then seein.py)
#   the pieces, each its own shape:  body  door (its outside)  card (the door's inside)  in  lid (the glove box's)  steer  wheel  glass  win (the driver's window)
# (door / card / win are the driver's; the passenger's are the same ones the other way round: the holes in body and in are both there)
# Its parts are in the game's own axes about the car's middle on the road (x, up, front +z), but door / card / win about the door's hinge, and lid about its own.
import os, sys, json, math, re
import numpy as np
import parked as pk
from parked import cars, Tris, unit, rounded, side_glass, step
from carspec import CARS as SPEC
from shapely.geometry import Polygon, Point, LineString
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles as cdt
from pack import write
OUT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/dream')); WORK = pk.WORK
FROM = {1: 'juke', 2: 'captur', 3: 'ecosport', 4: 'ecosport'}      # (whose inside each has)
GLOVE = dict(captur=(.415, .735, .262, .079, .022), ecosport=(.415, .765, .262, .082, .030), juke=(.415, .752, .262, .080, .025))      # (the lid's outline on that one's dashboard, as carsin.py draws it: middle, half its size, its corners)

JS = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../js/xmas'))
def told(base):
    """where the game's own bits go in that one (its sat nav, the turbo, the switch, the speed), out of the game's own code: this car has them as far along as everything else has moved"""
    s, t, w, d = (open(os.path.join(JS, f + '.js')).read() for f in ('satnav', 'turbo', 'wheel', 'drive')); num = lambda m: [float(a) for a in m.group(1).split(',')]; one = lambda txt, after, key: (lambda m: num(m) if m else None)(re.search(after + r'.*?\b' + key + r'\s*\[([^\]]*)\]', txt, re.S)); D = d[d.index('export const CARS'):]; D = D[D.index(base + ': {'):]; D = D[:D.index('\n')]
    S = re.search(r'const SCREENS.*?\b' + base + r': \{ at: \[([^\]]*)\], tilt: ([\d.]+), yaw: ([\d.]+), w: ([\d.]+), h: ([\d.]+)', s, re.S); return dict(screen=num(S), turbo=one(t, 'const AT', base + ':'), switch=one(w, 'SWITCH =', base + ':'), dash=one(D, 'dash:', 'at:'), mph=one(D, 'hands:', 'mph:'), rpm=one(D, 'hands:', 'rpm:')), [float(S.group(k)) for k in (2, 3, 4, 5)]

# ---------------------------------------------------------------- triangles in a heap: (places, slopes, places on the picture), three to each
class Heap:
    def __init__(s, P, N, U): s.P, s.N, s.U = (np.asarray(a, float).reshape(-1, 3, k) for a, k in ((P, 3), (N, 3), (U, 2)))
    def __len__(s): return len(s.P)
    def at(s, m): return Heap(s.P[m], s.N[m], s.U[m])
    def add(s, *L): return Heap(*(np.concatenate([getattr(o, k) for o in (s, *L)]) for k in 'PNU'))
    def flat(s): n = np.cross(s.P[:, 1] - s.P[:, 0], s.P[:, 2] - s.P[:, 0]); return unit(n)
    def mirror(s): m = np.array([-1, 1, 1.]); return Heap((s.P * m)[:, ::-1], (s.N * m)[:, ::-1], s.U[:, ::-1])
    def back(s): return Heap(s.P[:, ::-1], -s.N[:, ::-1], s.U[:, ::-1])
across = lambda a, b: a[0] * b[1] - a[1] * b[0]
none = lambda: Heap(np.zeros((0, 3, 3)), np.zeros((0, 3, 3)), np.zeros((0, 3, 2)))
def cut(H, poly, proj, sel):
    """cut along an outline, like pastry. proj: which two of x, y, z it's drawn in; sel: which triangles it can reach. (what's inside it, what's left)"""
    inn, out = [], []; keep = np.ones(len(H), bool); got = np.zeros(len(H), bool); x0, y0, x1, y1 = poly.bounds; Q = H.P[:, :, proj]; lo, hi = Q.min(1), Q.max(1); near = sel & (lo[:, 0] < x1) & (hi[:, 0] > x0) & (lo[:, 1] < y1) & (hi[:, 1] > y0)
    for i in np.where(near)[0]:
        T = Polygon(Q[i]); a = T.area
        if a < 1e-9: got[i] = poly.contains(Point(Q[i].mean(0))); continue
        I = T.intersection(poly); q = I.area
        if q > a - 1e-9: got[i] = True; continue
        if q < 1e-9: continue
        keep[i] = False; A, B, C = Q[i]; d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); up = across(B - A, C - A) > 0
        for g, L in ((I, inn), (T.difference(poly), out)):
            for t in cdt(g).geoms:
                p = np.array(t.exterior.coords)[:3]
                if t.area < 1e-10: continue
                if (across(p[1] - p[0], p[2] - p[0]) > 0) != up: p = p[::-1]
                u = ((B[1] - C[1]) * (p[:, 0] - C[0]) + (C[0] - B[0]) * (p[:, 1] - C[1])) / d; v = ((C[1] - A[1]) * (p[:, 0] - C[0]) + (A[0] - C[0]) * (p[:, 1] - C[1])) / d; W = np.stack([u, v, 1 - u - v], 1); L.append((W @ H.P[i], unit(W @ H.N[i]), W @ H.U[i]))
    mk = lambda L: Heap(*(np.array([l[k] for l in L]) for k in range(3))) if L else none(); return H.at(got).add(mk(inn)), H.at(keep & ~got).add(mk(out))
KEY = lambda P: [tuple(k) for k in np.round(np.asarray(P).reshape(-1, 3) * 1e4).astype(int)]
def rim(H, poly, proj, sel, tol=4e-4):
    """the edges a cut has left along that outline: [(from, to)] with the piece to their left"""
    k = np.array(KEY(H.P)).reshape(-1, 3, 3); n = {}; E = []; ring = poly.exterior
    for i in np.where(sel)[0]:
        for a in range(3): e = (tuple(k[i, a]), tuple(k[i, (a + 1) % 3])); n[e] = n.get(e, 0) + 1; E.append((e, i, a))
    o = []
    for e, i, a in E:
        if e[::-1] in n or e[0] == e[1]: continue
        p, q = H.P[i, a], H.P[i, (a + 1) % 3]
        if ring.distance(Point(p[proj])) < tol and ring.distance(Point(q[proj])) < tol and ring.distance(Point(((p + q) / 2)[proj])) < tol * 6: o.append((p, q, H.N[i, a], H.N[i, (a + 1) % 3]))
    return o
def wall(E, inward, uv, flip=False):
    """a band from those edges to where inward() puts them"""
    P, N, U = [], [], []
    for p, q, n0, n1 in E:
        a, b = inward(p, n0), inward(q, n1); T = [[p, a, q], [q, a, b]]
        if flip: T = [t[::-1] for t in T]
        for t in T:
            n = np.cross(np.subtract(t[1], t[0]), np.subtract(t[2], t[0])); l = np.linalg.norm(n)
            if l < 1e-10: continue
            P.append(t); N.append([n / l] * 3); U.append([uv] * 3)
    return Heap(P, N, U) if P else none()
def quad(a, b, c, d, uv): n = unit(np.cross(np.subtract(b, a), np.subtract(d, a))); return Heap([[a, b, c], [a, c, d]], [[n] * 3] * 2, [[uv] * 3] * 2)
def joined(H, tol=2e4):
    """which bits of a heap hang together (its separate parts)"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, inv = np.unique(np.round(H.P.reshape(-1, 3) * tol).astype('i8'), axis=0, return_inverse=True); T = inv.reshape(-1, 3); n = inv.max() + 1; _, l = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), (n, n)), False); return l[T[:, 0]]
def load(id):      # (one of carsin.py's, turned back into the axes it's made in)
    z = np.load(os.path.join(WORK, 'out', id + '.npz'), allow_pickle=True); v = z['v'][z['i']].reshape(-1, 3, 8).astype(float); f = lambda a: np.stack([a[..., 0], -a[..., 2], a[..., 1]], -1); return Heap(f(v[..., :3]), f(v[..., 3:6]), v[..., 6:8])
def bounds(id): u = np.load(os.path.join(WORK, 'out', id + '.npz'), allow_pickle=True)['v'][:, 6:8]; return [round(float(x), 6) for x in (*u.min(0), *u.max(0))]


# ---------------------------------------------------------------- the shell: windows and the driver's door cut out of it
SEEN = {}
def listen():
    """parked.py's own drawings say where the glass is"""
    g, t = pk.glass, pk.top_glass
    def g2(d, id, P, *a, **k): SEEN[id] = list(P); return g(d, id, P, *a, **k)
    def t2(B, t_, id, *a, **k): P = t(B, t_, id, *a, **k); SEEN[id] = P; return P
    pk.glass, pk.top_glass = g2, t2
class Shell:
    def __init__(s, n):
        s.n = n; car, spokes, art, steer = pk.CARS_[f'pc-car-{n}'](); s.car, B = car, car.B; s.B, s.C, s.sp, s.o = B, car.C, car.sp, car.spots(B); SEEN.clear(); s.C['wipers'] = [(next((x, z + .004 * k) for k in range(15) if cars.onscreen(B, x, z + .004 * k, .018)[1] < -.8), *q) for (x, z), *q in s.C['wipers']]      # (one of the saloon's had its foot inside the car: you'd not have seen it through the parked one's black glass)
        art(car, B, s.o); s.spokes = spokes
        # (dress() asks which dots of the top's picture are really on top: the places it needs, without the painting)
        top0 = s.C['istop']; s.C['istop'] = lambda P, N: top0(P, N) & ~((np.abs(P[:, 2] - B.belt(P[:, 1])) < .075) & (P[:, 0] > B.belt_w(P[:, 1]) - .085) & (P[:, 1] > s.sp['screen'][0][0] + .35) & (P[:, 1] < max(q[0] for k in ('win_f', 'win_r', 'win_q') for q in s.o.get(k) or [(-9, 0)]) + .04))      # (the ledge along the bottom of the windows: its black strip's on the wall's picture)
        for k in ('front', 'back', 'top'): _, w, h = car.dots(k); car.view(k, (np.zeros((h, w)),) * 2)
        V, F = pk.fine(B); P, T, inw, fn = pk.light(car, V, F, int(os.environ.get('HALF', 1900)), 21); D = pk.dress(car, P, T, inw, fn); s.half = Heap(*D.all()); s.sw = lambda k: car.spot(k)
        s.wins(); s.doorway()
    def wins(s):
        """every window: its outline, the glass out of it"""
        H, o, B = s.half, s.o, s.B; s.G = {}; s.rims = none(); inset = .0075
        def one(k, poly, proj, sel):
            nonlocal H
            g, H = cut(H, poly, proj, sel(H)); s.G[k] = g; s.rims = s.rims.add(wall(rim(H, poly, proj, sel(H)), lambda p, n: p - n * .030, s.sw('gloss')))
        side = lambda H: (H.flat()[:, 0] > .3) & (H.P[:, :, 0].min(1) > .35); s.wf = {}
        for k in ('win_f', 'win_r', 'win_q'):
            if o.get(k): s.wf[k] = Polygon(rounded(side_glass(B, o[k]), .022, 4)).buffer(0); one(k, s.wf[k].buffer(-inset), [1, 2], side)
        P = [(a, y - pk.YT) for a, y in SEEN['ws']]; one('ws', Polygon(P).buffer(0).buffer(-inset).union(Polygon([(-.05, min(p[1] for p in P if p[0] < .02) + inset), (.02, min(p[1] for p in P if p[0] < .02) + inset), (.02, max(p[1] for p in P if p[0] < .02) - inset), (-.05, max(p[1] for p in P if p[0] < .02) - inset)])), [0, 1], lambda H: (H.flat()[:, 2] > .2) & (H.P[:, :, 1].max(1) < .1) & (H.P[:, :, 2].max(1) > .9))
        if 'bw' in SEEN: P = [(a, y - pk.YT) for a, y in SEEN['bw']]; y0, y1 = (f(p[1] for p in P if p[0] < .02) for f in (min, max)); one('bw', Polygon(P).buffer(0).buffer(-inset).union(Polygon([(-.05, y0 + inset), (.02, y0 + inset), (.02, y1 - inset), (-.05, y1 - inset)])), [0, 1], lambda H: (H.flat()[:, 2] > .2) & (H.P[:, :, 1].min(1) > .7) & (H.P[:, :, 2].max(1) > .9))
        else:
            P = [(0.0 if q > s.car.SM - 2e-3 else float(B.at(q, z)[0]), z) for q, z in SEEN['wb']]; z0, z1 = (f(p[1] for p in P if p[0] < .02) for f in (min, max)); one('bw', Polygon(P).buffer(0).buffer(-inset).union(Polygon([(-.05, z0 + inset), (.02, z0 + inset), (.02, z1 - inset), (-.05, z1 - inset)])), [0, 2], lambda H: (H.flat()[:, 1] > .2) & (H.P[:, :, 1].min(1) > .7) & (H.P[:, :, 2].max(1) > .9))
        s.half = H
    def doorway(s):
        """the driver's door (his side is -x): its outline is the shut lines the picture has, and round the window's frame above them"""
        o, B, st0 = s.o, s.B, cars.straight(0); f, m = ([(q - st0, z) for q, z in o[k]] for k in ('door_f', 'door_m')); zb = f[-1][1] + .022; low = Polygon([(y, z) for y, z in f if z > zb] + [(f[-1][0], zb), (m[-1][0], zb)] + [(y, z) for y, z in m[::-1] if z > zb]).buffer(0); fr = s.wf['win_f'].buffer(.031, join_style='round'); top = fr.intersection(Polygon([(-3, float(B.belt(0)) - .02), (3, float(B.belt(0)) - .02), (3, 2), (-3, 2)]))
        s.door = unary_union([low, top]).buffer(.012).buffer(-.024).buffer(.012); s.door = s.door if s.door.geom_type == 'Polygon' else max(s.door.geoms, key=lambda g: g.area); s.zb = zb
        side = lambda H: ((H.flat()[:, 0] < -.2) | (np.abs(H.P[:, :, 2].mean(1) - B.belt(H.P[:, :, 1].mean(1))) < .07)) & (H.P[:, :, 0].max(1) < -.35); L = s.half.mirror(); s.skin, L = cut(L, s.door, [1, 2], side(L)); r = s.rims.mirror(); c = r.P.mean(1); inn = np.array([s.door.contains(Point(q[1:])) for q in c]) & (c[:, 0] < -.35); s.skinrim, r2 = r.at(inn), r.at(~inn); s.L = L; s.R = L.mirror(); s.allrims = r2.mirror().add(r2)
        # .. the bodywork's own edge round the hole, folded in
        Lr = rim(L, s.door, [1, 2], side(L)); deep = lambda p, n: p + (.085 if p[2] < s.B.belt(p[1]) else .040) * np.array([1, 0, 0]); s.jamb = wall([e for e in Lr if e[0][2] < s.B.belt(e[0][1])], deep, s.sw('paint')).add(wall([e for e in Lr if e[0][2] >= s.B.belt(e[0][1])], deep, s.sw('gloss'))); s.jamb = s.jamb.add(s.jamb.mirror()); s.edge = rim(s.skin, s.door, [1, 2], side(s.skin))      # (the passenger's door is the driver's seen in a mirror: steal_car.js. So the hole for it is as well)
        yf = s.door.bounds[0]; q = s.B.bare.side(yf + .05, .75); s.hinge = np.array([-(q[0] - .055), yf + .035, 0.0])      # (it swings about a line just inside its front edge)
    def liner(s, uvf):
        """the inside of the shell above the belt line: its roof lining and pillars, 3 cm in. (one for the car, one for the frame of the driver's door)"""
        def of(H, off=.030):
            c = H.P.mean(1); n = H.flat(); m = (c[:, 2] > s.B.belt(c[:, 1]) - .035) & (c[:, 1] > s.sp['screen'][0][0] - .02) & (c[:, 1] < s.sp['backglass'][1][0] + .06) & ((n[:, 2] > -.2)) & ~((c[:, 1] < -.55) & (n[:, 2] > .93)); h = H.at(m); h = h.back(); h.P = h.P + h.N * off; h.U = uvf(h.P); return h
        return of(s.L).add(of(s.R)), of(s.skin, .028)


# ---------------------------------------------------------------- the inside: one of the family's, made to fit
class Cabin:
    def __init__(s, sh, base):
        s.sh, s.id, b, B = sh, base, SPEC[base], sh.B; H = load(base + '-in'); s.b = b; lab = joined(H); (y0, z0), (y1, z1) = b['screen']; (Y0, Z0), (Y1, Z1) = sh.sp['screen']; s.dz = Z0 - z0; s.dy = Y0 - y0
        # (the seat's moved up a little if the door's pillar would be level with your head)
        eye = b['eye'][1] + s.dy; back = max(p[0] for p in sh.o['win_f']); s.dq = min(0.0, back - .03 - eye) + s.dy; gb, gt = b['backglass'][1][0], sh.sp['backglass'][1][0]; dq, dy, dz = s.dq, s.dy, s.dz
        s.ymap = lambda y: np.interp(y, [-1.2, -.95, -.56, .50, gb, gb + .3], [-1.2 + dy, -.95 + dy, -.56 + dq, .50 + dq, gt - .015, gt + .285]); BWt, BWb = B.belt_w, b['belt_w']
        s.k = lambda y: (BWt(s.ymap(y)) - BWb(y))      # (how much wider this one is there)
        def xmap(x, y):      # (the wheel, the dials and the middle as they were; what's wider or narrower goes in beside the seats)
            a = np.abs(x); k = s.k(y); return np.sign(x) * (a + k * np.interp(a, [.10, .20, .52, .66], [0, .30, .30, 1.0]))
        s.xmap = xmap; o = []; card = []; steerside = -1; c = [H.at(lab == i) for i in range(lab.max() + 1)]; top = b['belt'](0); df = [q - cars.straight(0) for q, z in sh.o['door_f']]; dm = [q - cars.straight(0) for q, z in sh.o['door_m']]; f0, f1 = max(df) + .012, min(dm) - .012; s.kinds = {}
        for q in c:
            lo, hi = q.P.reshape(-1, 3).min(0), q.P.reshape(-1, 3).max(0); m = (lo + hi) / 2; ax = abs(m[0]); kind = 'mid'
            if lo[2] > top + .06 and lo[2] > 1.12: kind = 'roof' if ax < .5 and m[1] < .45 and hi[2] - lo[2] < .2 and hi[0] - lo[0] < .5 else 'gone'      # (visors, the lamp, the mirror; not the lining or its handles)
            if m[1] < .75 and m[1] > .1 and hi[2] < 1.42 and lo[2] > 1.1 and ax < .52: kind = 'mid'      # (head rests)
            if ax > .52 and hi[2] > top + .25 and lo[2] > .55 and hi[2] - lo[2] > .3: kind = 'gone'      # (pillars)
            if hi[1] - lo[1] > 2.3 and lo[0] * hi[0] > 0: kind = 'gone'      # (what's behind the doors' cards)
            if min(abs(lo[0]), abs(hi[0])) > .6 and max(abs(lo[0]), abs(hi[0])) > .655 and hi[2] < top + .08 and m[1] < .32 and hi[1] < .40 and lo[1] > -.95 and not (lo[1] < -.44 and hi[0] - lo[0] > .06 and hi[1] - lo[1] < .1): kind = 'door'
            if min(abs(lo[0]), abs(hi[0])) > .6 and hi[2] < top + .12 and m[1] >= .32 and lo[1] > .33 and hi[1] < 1.35: kind = 'rear'
            s.kinds[kind] = s.kinds.get(kind, 0) + 1
            if kind == 'gone': continue
            P = q.P.copy(); x, y, z = P[..., 0], P[..., 1], P[..., 2]
            if kind == 'roof':
                ym = float(m[1]); yt = ym - y1 + Y1; h = float(B.top(min(ax, .5), yt)[2]) - .034; e = h - hi[2] - .002; P = P + (0, yt - ym, e)
            elif kind in ('door', 'rear'):
                sg = np.sign(m[0]); a, b_ = (-.86, .305) if kind == 'door' else (.415, 1.20); t0, t1 = (f0, f1) if kind == 'door' else (f1 + .10, s.ymap(1.20)); r = (t1 - t0) / (b_ - a); small = hi[1] - lo[1] < .3; yn = t0 + (y - a) * r if not small else y + (t0 + (m[1] - a) * r - m[1]); w = step(z, .72, 1.0); P = np.stack([x + sg * (BWt(yn) - BWb(y)), yn, z + dz * (1 - w) + w * (B.belt(yn) + .006 - b['belt'](y))], -1)
            else: P = np.stack([xmap(x, y), s.ymap(y), z + dz], -1)
            h = Heap(P, q.N, q.U)
            if kind == 'door' and m[0] < 0: card.append(h)
            elif kind == 'door': pass      # (the passenger's: the driver's again, the other way round)
            else: o.append(h)
        main = max(card, key=len); fl = lambda p, n: np.array([-float(B.bare.side(p[1], max(p[2], sh.zb))[0]) + .070, p[1], max(p[2], sh.zb + .01)]); k = np.array(KEY(main.P)).reshape(-1, 3, 3); E = {(tuple(q[a]), tuple(q[(a + 1) % 3])): (main.P[i, a], main.P[i, (a + 1) % 3], None, None) for i, q in enumerate(k) for a in range(3)}; E = [e for q, e in E.items() if q[::-1] not in E and q[0] != q[1]]; s.uvdark_ = s.uvdark(); card.append(wall(E, fl, s.uvdark_, True)); card.append(wall(E, fl, s.uvdark_))      # (its edges, back to the door's own panel)
        s.H = o[0].add(*o[1:]); s.card = card[0].add(*card[1:]); s.eye = [float(xmap(np.array(b['eye'][0]), np.array(-.3))), b['eye'][1] + s.dq, b['eye'][2] + dz]; s.x = s.eye[0] - b['eye'][0]
        s.roofuv(H, lab); s.glove(); zf = b['belt'](0) * 0 + min(q.P[..., 2].min() for q in c if np.ptp(q.P[..., 0]) > 1.4 and np.ptp(q.P[..., 1]) > 1.5) + dz + .004; ys = np.linspace(-.93 + dy, s.ymap(1.30), 12)      # (the sills: what you'd see down the side of the seats, under the doors' cards)
        for sg in (-1, 1):
            for ya, yb in zip(ys, ys[1:]):
                X = [(.64 * sg, sg * (float(B.bare.side(y, .35)[0]) - (.080 if f0 - .3 < y < f1 + .3 else .045))) for y in (ya, yb)]; Q = [(X[0][0], ya, zf), (X[0][1], ya, zf), (X[1][1], yb, zf), (X[1][0], yb, zf)]; s.H = s.H.add(quad(*(Q if sg > 0 else Q[::-1]), s.dark))
                if f0 - .08 < (ya + yb) / 2 < f1 + .08: Q = [(X[0][1], ya, zf), (X[0][1], ya, sh.zb - .01), (X[1][1], yb, sh.zb - .01), (X[1][1], yb, zf)]; s.H = s.H.add(quad(*(Q if sg < 0 else Q[::-1]), s.dark))
    def move(s, p): return np.array([float(s.xmap(np.array(float(p[0])), np.array(float(p[1])))), float(s.ymap(p[1])), p[2] + s.dz])      # (where one of the old one's spots is now)
    def roofuv(s, H, lab):
        """a plain bit of that one's roof lining, for this one's to wear"""
        n = np.bincount(lab); best = max((i for i in range(len(n)) if H.P[lab == i].reshape(-1, 3)[:, 2].min() > 1.3 and np.ptp(H.P[lab == i].reshape(-1, 3)[:, 1]) > 1.2), key=lambda i: n[i]); q = H.at(lab == best); P, U = q.P.reshape(-1, 3), q.U.reshape(-1, 2); m = (np.abs(P[:, 0]) < .5) & (P[:, 1] > .1) & (P[:, 1] < 1.2); A = np.c_[P[m, :2], np.ones(m.sum())]; M = np.linalg.lstsq(A, U[m], rcond=None)[0]
        s.uvf = lambda P: (lambda x, y: np.stack([x, y, 1 + 0 * x], -1) @ M)(np.clip(P[..., 0] * .72, -.46, .46), np.clip(.15 + (P[..., 1] + .9) * .40, .15, 1.15))
    def glove(s):
        """the glove box: its lid cut out of the dashboard along the line that's drawn there, and the box behind"""
        x, z, w, h, r = GLOVE[s.id]; at = lambda a, b: s.move((x + a, -.45, z + b))[[0, 2]]; P = [tuple(at(a, b)) for a, b in rounded([(-w, -h), (w, -h), (w, h), (-w, h)], r, 4)]; poly = Polygon(P); f = s.H.flat(); c = s.H.P.mean(1); y0 = s.move((x, -.45, z))[1]; sel = (f[:, 1] > .35) & (np.abs(c[:, 1] - y0) < .10) & (c[:, 0] > 0); lid, rest = cut(s.H, poly, [0, 2], sel); f2 = rest.flat(); c2 = rest.P.mean(1); sel2 = (np.abs(c2[:, 1] - y0) < .12) & (c2[:, 0] > 0)
        E = rim(rest, poly, [0, 2], sel2); E2 = rim(lid, poly, [0, 2], np.ones(len(lid), bool)); d = np.interp(0, [0, 1], [0, 0]); xs = [p[0] for p in P]; zs = [p[1] for p in P]; x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs); s.dark = s.uvdark()
        # .. the box: straight back from the edge, its floor tipped so what's in it lies towards you
        yb = y0 - .20; back = lambda p, n: np.array([x0 + .006 + (p[0] - x0) * (x1 - x0 - .012) / (x1 - x0), yb, z0 + .008 + (p[2] - z0) * (z1 - z0 - .02) / (z1 - z0)]); box = wall(E, back, s.dark)
        B0 = [back(np.array(q), 0) for q in ((x0, 0, z0), (x1, 0, z0), (x1, 0, z1), (x0, 0, z1))]; box = box.add(quad(B0[0], B0[1], B0[2], B0[3], s.dark)); s.H = rest.add(box); lo = lid.P.reshape(-1, 3); s.lidhinge = np.array([(x0 + x1) / 2, float(lo[lo[:, 2] < z0 + .02][:, 1].mean()) - .012, z0 + .004]); s.boxat = np.array([(x0 + x1) / 2, y0 - .085, z0 + .012]); s.boxsize = [x1 - x0, z1 - z0]
        inner = lid.back(); inner.P = inner.P + np.array([0, -.016, 0]); inner.U = np.broadcast_to(s.dark, inner.U.shape).copy(); s.lid = lid.add(wall(E2, lambda p, n: p + np.array([0, -.016, 0]), s.dark), inner)
    def uvdark(s, tone=44):
        """a plain dark spot of the picture (the footwell's wall)"""
        f = os.path.join(WORK, 'out', s.id + '-in_c.png'); a = np.asarray(pk.Image.open(f).convert('L'), float); n = np.asarray(pk.Image.open(f.replace('_c', '_n')).convert('RGB'), float); k = 24; h = a.shape[0] // k; q = a[:h * k, :h * k].reshape(h, k, h, k); sd, mu = q.std((1, 3)), q.mean((1, 3)); b = n[:h * k, :h * k, 2].reshape(h, k, h, k).mean((1, 3)); e = sd + np.abs(mu - tone) * .6 + (b > 100) * 99; j, i = np.unravel_index(e.argmin(), e.shape); return np.array([(i + .5) * k / a.shape[1], (j + .5) * k / a.shape[0]])


# ---------------------------------------------------------------- putting one together, and writing it down
def steering(base):
    """that one's steering wheel with nobody's name on it: what's stuck on in the middle of its boss goes, and the boss itself is plain"""
    H = load(base + '-steer'); l = joined(H); P = H.P; gone = np.zeros(len(H), bool)
    for i in range(l.max() + 1): q = P[l == i].reshape(-1, 3); gone |= (l == i) if np.abs(q[:, [0, 2]]).max() < .037 and q[:, 1].min() > .012 else False
    boss = max((i for i in range(l.max() + 1) if np.abs(P[l == i][..., 0]).max() < .08), key=lambda i: (l == i).sum()); b = H.at(l == boss); c = b.P.mean(1); f = b.flat(); i = np.argmin(np.hypot(c[:, 0] - .040, c[:, 2] - .034) + (f[:, 1] < .8) * 9); uv = b.U[i].mean(0); y = b.P[(np.hypot(b.P[..., 0], b.P[..., 2]) < .03) & (b.P[..., 1] > 0)][:, 1].max(); out = H.at(~gone); a = np.arange(24) / 24 * 2 * math.pi; R = lambda r, d: np.stack([np.cos(a) * r, 0 * a + y + d, np.sin(a) * r + .002], 1); L = [R(.0305, -.004), R(.0295, .0018), R(.0265, .0026), R(.0245, .0012)]
    for p, q in zip(L, L[1:]):
        for k in range(24): j = (k + 1) % 24; out = out.add(quad(p[k], p[j], q[j], q[k], uv) if np.cross(p[j] - p[k], q[k] - p[k])[1] > 0 else quad(p[k], q[k], q[j], p[j], uv))
    m = np.array([0, y + .0012, .002])
    for k in range(24): j = (k + 1) % 24; T = [m, L[-1][k], L[-1][j]]; T = T if np.cross(T[1] - T[0], T[2] - T[0])[1] > 0 else T[::-1]; out = out.add(Heap([T], [[(0, 1, 0)] * 3], [[uv] * 3]))
    return out
def game(P): return np.stack([P[..., 0], P[..., 2], -P[..., 1]], -1)
def make(n):
    sh = Shell(n); cab = Cabin(sh, FROM[n]); sp, car = sh.sp, sh.car; sw = sh.sw; T3 = lambda T: Heap(*T.all()); near = True; out = {}
    side, one = pk.bits(car, True); hd = {}; S_ = T3(side); lab = joined(S_); y0, y1, z, k = sh.C['handles'][0]; c = S_.P.mean(1); isf = (np.abs(c[:, 1] - (y0 + y1) / 2) < .12) & (np.abs(c[:, 2] - z) < .04); fh = S_.at(isf).mirror(); mir = T3(pk.mirror(car, True)); mirL = mir.mirror()
    body = sh.L.add(sh.R, sh.allrims, sh.jamb, S_.at(~isf), S_.at(~isf).mirror(), T3(one), T3(pk.plates(car, True)))
    lin, dlin = sh.liner(cab.uvf); inn = cab.H.add(lin)
    # its own screen's off (what it said was for whoever's car it was made for: the sat nav's put over it once you're in)
    said, (tl, yw, w_, h_) = told(FROM[n])
    if FROM[n] != 'ecosport':
        a, b_ = -math.radians(tl), math.pi + math.radians(yw); at = cab.move((said['screen'][0], -said['screen'][2], said['screen'][1])); R = np.array([[math.cos(b_), 0, math.sin(b_)], [0, 1, 0], [-math.sin(b_), 0, math.cos(b_)]]) @ np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]]); q = [R @ np.array([x * w_ * .501, y * h_ * .501, .0009]) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; inn = inn.add(quad(*[at + (v[0], -v[2], v[1]) for v in q], cab.uvdark(12)))
    # the door: skin, its folded edge, handle and mirror; inside, the card in a panel of its own
    belt = sh.B.belt; inw = lambda p, n: p + np.array([.074 if p[2] < belt(p[1]) - .01 else .030, 0, 0]); up = lambda e: e[0][2] >= belt(e[0][1]); door = sh.skin.add(wall([e for e in sh.edge if not up(e)], inw, sw('paint')), wall([e for e in sh.edge if up(e)], inw, sw('gloss')), sh.skinrim, fh, mirL)
    pan = sh.skin.back(); w = pan.P[..., 2] < belt(pan.P[..., 1]) - .01; pan = pan.at(w.all(1)); pan.P = pan.P + np.array([.072, 0, 0]); pan.U = np.broadcast_to(cab.dark, pan.U.shape).copy(); card = cab.card.add(pan, dlin)
    G = [(sh.G[k], c) for k, c in (('win_r', '#1d2524'), ('win_q', '#1d2524'), ('ws', '#26302e'), ('bw', '#0c0e0f')) if k in sh.G]; AL = dict(win_r=.42, win_q=.46, ws=.22, bw=.62); gl = []
    for k in ('win_r', 'win_q', 'ws', 'bw'):
        if k not in sh.G: continue
        g = sh.G[k]; g = Heap(g.P - g.N * .006, g.N, g.U); col = dict(ws='#26302e', bw='#0c0e0f').get(k, '#1d2524'); al = AL[k]; gl.append((g.add(g.mirror()), col, al))
    win = sh.G['win_f'].mirror(); win = Heap(win.P - win.N * .006, win.N, win.U)
    W = T3(pk.wheel(car, True, sh.spokes)); W = Heap(W.P * (-1, -1, 1), W.N * (-1, -1, 1), W.U)      # (its face to -x, as drive.js turns them)
    h, lh = sh.hinge, cab.lidhinge; pic, base = f'pc-car-{n}', FROM[n]
    for k, H, o, p in (('body', body, 0, pic), ('door', door, h, pic), ('card', card, h, base + '-in'), ('in', inn, 0, base + '-in'), ('lid', cab.lid, lh, base + '-in'), ('steer', steering(base), 0, base + '-steer'), ('wheel', W, 0, pic)): out[k] = dict(H=H, off=o, pic=p)
    out['glass'] = dict(G=gl, off=0); out['win'] = dict(G=[(win, '#1d2524', .40)], off=h)
    b = SPEC[base]; g = lambda p: [round(float(x), 4) for x in (p[0], p[2], -p[1])]; hy = (y0 + y1) / 2; hq = sh.B.bare.side(hy, z); wc = np.array(sh.wf['win_f'].centroid.coords[0]); wq = sh.B.bare.side(*wc); mv = lambda p: g(cab.move((p[0], -p[2], p[1]))); st = b['steer']['at']
    info = dict(n=n, base=base, L=sp['L'], W=sp['W'], H=sp['H'], front=-sp['axle'][0], rear=-sp['axle'][1], track=sp['track'], r=sp['wheel_r'], eye=g(cab.eye), steer=g(cab.move((st[0], st[1], st[2]))), tilt=b['steer']['tilt'], dx=round(cab.x, 4), dy=round(cab.dz, 4), dz=round(-cab.dq, 4),
        hinge=g(h), handle=g((-hq[0] - .02, hy, z)), win=g((-wq[0], *wc)), lid=g(lh), box=g(cab.boxat), boxsize=[round(float(q), 4) for q in cab.boxsize], bonnet=round(float(sh.B.top(0, -1.35)[2]), 3), outline=[[round(-p[0], 4), round(p[1], 4)] for p in list(sh.wf['win_f'].buffer(-.0075).exterior.coords)[:-1]], edge=[[round(-p[0], 4), round(p[1], 4)] for p in list(sh.door.exterior.coords)[:-1]], uv={p: bounds(p) for p in {pic, base + '-in', base + '-steer'}})
    info['d'] = {k: [round(float(x), 4) for x in np.subtract(mv(v), v)] for k, v in said.items() if v}; X = game(win.P).reshape(-1, 3); info['plane'] = [round(float(v), 5) for v in np.linalg.lstsq(np.c_[np.ones(len(X)), X[:, 1:]], X[:, 0], rcond=None)[0]]      # (the driver's window, near enough flat: how far out it is, by how high and how far along)
    info['lamps'] = lamps(sh); info['top'] = tops(body.add(door)); return out, info, sh, cab
def lamps(sh):
    """where its flashing lights go: the four corners, on the skin (with which way each looks)"""
    B, o, L, c, n = sh.B, sh.o, [], sh.half.P.mean(1), sh.half.N.mean(1)
    def spot(q, z):
        try: return B.at(q, z)
        except ValueError: return None
    for k in ('lamp', 'tail'): P = np.mean([p for p in (spot(*q) for q in o[k]) if p is not None], 0); i = np.argmin(np.linalg.norm(c - P, axis=1)); nn = unit(n[i]); p = c[i] + nn * .02; L += [[round(float(v), 4) for v in (sx * p[0], p[2], -p[1], sx * nn[0], nn[2], -nn[1])] for sx in (-1, 1)]
    return L
def tops(H):
    """how high it is from above (js/levels/carshape.js: every 5 cm along, 10 cm out from its middle, a byte each in centimetres)"""
    import base64; P = game(H.P); L, W, HH = P[..., 2].max() * 2, P[..., 0].max() * 2, P[..., 1].max(); nz = int(np.ceil(L / .05)); nx = 9; zs = (np.arange(nz) + .5) * .05 - nz * .025; xs = (np.arange(nx) + .5) * .1; G = np.zeros((nz, nx))
    for a, b, c in P:
        d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
        if abs(d) < 1e-10: continue
        i = np.where((xs >= min(a[0], b[0], c[0])) & (xs <= max(a[0], b[0], c[0])))[0]; j = np.where((zs >= min(a[2], b[2], c[2])) & (zs <= max(a[2], b[2], c[2])))[0]
        for ix in i:
            u = ((b[2] - c[2]) * (xs[ix] - c[0]) + (c[0] - b[0]) * (zs[j] - c[2])) / d; w = ((c[2] - a[2]) * (xs[ix] - c[0]) + (a[0] - c[0]) * (zs[j] - c[2])) / d; m = (u >= -1e-6) & (w >= -1e-6) & (u + w <= 1 + 1e-6); G[j[m], ix] = np.maximum(G[j[m], ix], (u * a[1] + w * b[1] + (1 - u - w) * c[1])[m])
    return base64.b64encode(np.clip(np.round(G * 100), 0, 255).astype('u1').tobytes()).decode()
def save(n, out, info):
    """as pack.py writes a set, so js/things.js can read it"""
    blobs, o, things = [], 0, {}
    def put(a):
        nonlocal o
        b = a.tobytes(); b += b'\0' * ((4 - len(b) % 4) % 4); blobs.append(b); o += len(b); return o - len(b)
    def shape(P, N, X, col):
        W = np.concatenate([P, N, X], 1); Q = np.round(W * ([20000] * 3 + [60] * 3 + ([200] * 4 if col else [8000] * 2))).astype('i8'); _, first, inv = np.unique(Q, axis=0, return_index=True, return_inverse=True); od = np.argsort(first); rk = np.empty_like(od); rk[od] = np.arange(len(od)); v = W[first[od]]; i = rk[inv.ravel()].reshape(-1, 3); i = i[(i[:, 0] != i[:, 1]) & (i[:, 1] != i[:, 2]) & (i[:, 2] != i[:, 0])].ravel(); p = v[:, :3]; lo, hi = p.min(0), p.max(0); d = np.maximum(hi - lo, 1e-6)
        r = dict(n=len(v), t=len(i) // 3, lo=[round(float(x), 6) for x in lo], d=[round(float(x), 6) for x in d], p=put(np.round((p - lo) / d * 65535).astype('<u2')), k=put(np.round(v[:, 3:6] * 127).astype('i1')), i=put(i.astype('<u2')))
        r['c' if col else 'u'] = put(np.round(np.clip(v[:, 6:10], 0, 1) * 255).astype('u1')) if col else put(np.round(np.clip(v[:, 6:8], 0, 1) * 65535).astype('<u2')); return r
    for k, q in out.items():
        if 'H' in q: H = q['H']; P = game(H.P - q['off']).reshape(-1, 3); things[k] = dict(shape(P, game(H.N).reshape(-1, 3), H.U.reshape(-1, 2), False), pic=q['pic'])
        else:
            P, N, C = [], [], []
            for g, c, a in q['G']: P.append(game(g.P - q['off']).reshape(-1, 3)); N.append(game(g.N).reshape(-1, 3)); C.append(np.tile([*pk.rgb(c)[:3], a], (len(P[-1]), 1)))
            things[k] = shape(np.concatenate(P), np.concatenate(N), np.concatenate(C), True)
    os.makedirs(OUT, exist_ok=True); f = os.path.join(OUT, f'car{n}.tex'); size = write(f, dict(car=info, things=things), blobs); print(f, round(size / 1024), 'KB', {k: t['t'] for k, t in things.items()}, 'triangles in all', sum(t['t'] * (4 if k == 'wheel' else 1) for k, t in things.items()), flush=True)


# .. and two things done to what's in the files (stolen.py finish: does them to the files that are there)
def opened(f):
    import gzip, struct; d = bytearray(gzip.open(f).read()); k = struct.unpack('<I', d[:4])[0]; return json.loads(d[4:4 + k]), d[4 + k:]
def corners(r, d): g = lambda o, t, c: np.frombuffer(bytes(d[o:o + c * np.dtype(t).itemsize]), t); return np.array(r['lo']) + g(r['p'], '<u2', r['n'] * 3).reshape(-1, 3) / 65535 * np.array(r['d']), g(r['k'], 'i1', r['n'] * 3).reshape(-1, 3) / 127, g(r['i'], '<u2', r['t'] * 3).reshape(-1, 3).astype(int)
def smooth(n):
    """its bodywork's slopes, taken from the parked one's as it is in the house's set (the nearest spot that faces the same way): so its shine is the same to look at. (Worked out afresh at this many
    corners, some near a crease caught the crease, and shone brown from the road: smudges along the back of the roof, and over the wheels)"""
    from mathutils import Vector; from mathutils.bvhtree import BVHTree
    f = os.path.join(OUT, f'car{n}.tex'); S, d = opened(os.path.join(OUT, '../things/sandybay.geo.tex')); V, K, I = corners(S['things'][f'pc-car-{n}']['s'], d); P, N = V[I], K[I]; face = lambda p: unit(np.cross(p[:, 1] - p[:, 0], p[:, 2] - p[:, 0])); F = face(P); tree = BVHTree.FromPolygons(V.tolist(), I.tolist(), all_triangles=True); H, d = opened(f)
    for k, off in (('body', (0, 0, 0)), ('door', H['car']['hinge'])):
        r = H['things'][k]; v, q, i = corners(r, d); p = v[i] + np.array(off); fl = face(p); got = np.zeros_like(v); mid = p.mean(1)
        for t in range(len(i)):
            for j in range(3):
                best = None
                for co, _, ix, ds in tree.find_nearest_range(Vector(p[t, j] * .97 + mid[t] * .03), .008):
                    a = float(F[ix] @ fl[t])
                    if a > .6 and (best is None or ds + (1 - a) * .02 < best[0]): best = (ds + (1 - a) * .02, ix, np.array(co))
                if best:
                    A, B, C = P[best[1]]; u, w, e = B - A, C - A, best[2] - A; m = np.array([[u @ u, u @ w], [u @ w, w @ w]])
                    if abs(np.linalg.det(m)) > 1e-16: b, c = np.clip(np.linalg.solve(m, [e @ u, e @ w]), 0, 1); got[i[t, j]] += unit(N[best[1], 0] * (1 - b - c) + N[best[1], 1] * b + N[best[1], 2] * c)
        l = np.linalg.norm(got, axis=1); on = l > .5; q = q.copy(); q[on] = got[on] / l[on, None]; d[r['k']:r['k'] + r['n'] * 3] = np.round(q * 127).astype('i1').tobytes(); print('  ', k, 'slopes from the parked one:', int(on.sum()), 'of', len(on), flush=True)
    write(f, H, [bytes(d)])
def daylight(n):
    """how much daylight gets to each corner of its inside: how much it can see out of the windows (the sky's worth more than the road), and what's bounced about. The roof lining and the floor come out
    darkest, the tops of the seats and the dashboard lightest. things.js, inside() draws it by that, with no sun through the roof"""
    import seein; from mathutils import Vector; from mathutils.bvhtree import BVHTree
    f = os.path.join(OUT, f'car{n}.tex'); I, A = seein.read(f); P = np.concatenate([q['P'] for _, k, q in seein.whole(I, A)[0] if k != 'wheel']); tree = BVHTree.FromPolygons(P.reshape(-1, 3).tolist(), np.arange(len(P) * 3).reshape(-1, 3).tolist(), all_triangles=True); H, d = opened(f); t = math.radians(I['tilt'])
    m = 220; z = 1 - (np.arange(m) + .5) / m * 2; a = np.arange(m) * math.pi * (3 - math.sqrt(5)); D = np.stack([np.sqrt(1 - z * z) * np.cos(a), z, np.sqrt(1 - z * z) * np.sin(a)], 1); worth = np.where(z > 0, .85 + .15 * z, .38); tip = np.array([[1, 0, 0], [0, math.cos(t), -math.sin(t)], [0, math.sin(t), math.cos(t)]])
    for k, R, at in (('in', np.eye(3), (0, 0, 0)), ('card', np.eye(3), I['hinge']), ('lid', np.eye(3), I['lid']), ('steer', tip, I['steer'])):
        r = H['things'][k]; v, q, _ = corners(r, d); v, q = v @ R.T + np.array(at), unit(q @ R.T); out = np.empty(len(v))
        for i in range(len(v)):
            c = D @ q[i]; J = np.flatnonzero(c > .05); o = Vector(v[i] + q[i] * .006); s = sum(c[j] * worth[j] for j in J if tree.ray_cast(o, Vector(D[j]), 6)[0] is None); out[i] = s / c[J].sum()
        x = np.clip(.26 + .95 * out ** .62, 0, 1); b = np.round(x * 255).astype('u1').tobytes(); b += b'\0' * ((4 - len(b) % 4) % 4)
        if 'l' in r: d[r['l']:r['l'] + len(b)] = b
        else: r['l'] = len(d); d += b
        print('  ', k, 'daylight: darkest, middling, lightest', np.percentile(x, [5, 50, 95]).round(2), flush=True)
    write(f, H, [bytes(d)])
def finish(n): smooth(n); daylight(n)


def stamp():
    """the files' own fingerprint into the game's code, so a device only fetches them again if they've changed"""
    import hashlib, glob; h = hashlib.sha1(b''.join(open(f, 'rb').read() for f in sorted(glob.glob(os.path.join(OUT, 'car*.tex'))))).hexdigest()[:10]; p = os.path.join(JS, 'dream', 'steal_car.js'); t = open(p).read(); open(p, 'w').write(re.sub(r"const FILES = '[^']*'", f"const FILES = '{h}'", t))


if __name__ == '__main__':
    listen()
    if sys.argv[1:] == ['finish']: [finish(n) for n in (1, 2, 3, 4)]; stamp(); sys.exit()
    for n in [int(a) for a in sys.argv[1:]] or [1, 2, 3, 4]: pk.bpy.ops.wm.read_factory_settings(use_empty=True); out, info, *_ = make(n); save(n, out, info); finish(n); print({k: v for k, v in info.items() if k not in ('outline', 'edge', 'top')}, flush=True)
    stamp()
