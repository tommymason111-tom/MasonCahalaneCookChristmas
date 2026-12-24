# THE LIE OF THE LAND: the park's flat, but for the dike (its banks go down to the water, and the roads carry straight on over the top of it, the
# water going under in a pipe) and the grass bank that goes up to the sea wall. Everything that's drawn or stood on takes its height from here.
#   G = Land(bounds, step)      heights every so many metres. G.make(...) works them out; G.y(x, z) the height, G.n(x, z) which way it faces
#   cells(x0, z0, x1, z1)       the squares (a metre; a quarter by the pipes) where the ground isn't flat, to cut what lies there up by
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter
from shapely import intersects, box as boxes, set_precision, intersection, is_empty, get_coordinates
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union, nearest_points
from lay import polys

DEEP_, BANK = 1.75, 3.9      # (the dike: how deep, how wide its banks)
CREST, HILL, PATH = 2.3, 12.0, 2.75      # (the bank by the sea wall: how high, how far its foot is from the wall, how wide it is along the top)
# how the grass looks, from the family's photos: lawns a warm yellowy green, the rough and the dike's banks a mid green going pale straw, no orange in it (pool3: summer; from the air it's autumn and golden, and the owner's picture is pool3) ('t:' a picture, and how much more red, green and blue)
LOOK = {'lawn': 't:lawn:2.05:1.3:1.15', 'rough': 't:lawn:1.78:1.36:1.2', 'meadow': 't:rough:1.42:1.46:1.3', 'future': 't:rough:1.36:1.44:1.3', 'reeds': 't:rough:1.82:1.58:1.35'}
WATER = -1.42; LIP = -0.42      # (the water; the top of the wall round a pipe)

class Land:
    def __init__(s, bounds, step):
        s.x0, s.z0, x1, z1 = bounds; s.step = step; s.w, s.d = int(round((x1 - s.x0) / step)) + 1, int(round((z1 - s.z0) / step)) + 1; s.h = np.zeros((s.d, s.w), np.float32); s.fine = []
    def mask(s, *gs):
        im = Image.new('L', (s.w, s.d), 0); d = ImageDraw.Draw(im); T = lambda c: [((x - s.x0) / s.step, (z - s.z0) / s.step) for x, z in c]
        for g in gs:
            for p in polys(g):
                if not p.interiors: d.polygon(T(p.exterior.coords), fill=255); continue
                b = p.bounds; X, Z = int(max(0, (b[0] - s.x0) / s.step - 1)), int(max(0, (b[1] - s.z0) / s.step - 1)); X1, Z1 = int(min(s.w, (b[2] - s.x0) / s.step + 2)), int(min(s.d, (b[3] - s.z0) / s.step + 2))
                if X1 <= X or Z1 <= Z: continue
                q = Image.new('L', (X1 - X, Z1 - Z), 0); e = ImageDraw.Draw(q); U = lambda c: [(x - X, z - Z) for x, z in T(c)]; e.polygon(U(p.exterior.coords), fill=255)
                for r in p.interiors: e.polygon(U(r.coords), fill=0)
                im.paste(255, (X, Z), q)
        return np.asarray(im) > 127
    def make(s, wet, stop, wall, land, foot, heads=()):      # stop: what stays flat (roads, drives, homes); foot: and what the bank by the wall stops at besides
        far = lambda m: (edt(~m) * s.step).astype(np.float32) if m.any() else np.full(m.shape, 999, np.float32)
        S = s.mask(stop); dw, ds = far(s.mask(wet)), far(S); wide = np.minimum(BANK, np.maximum(0.6, dw + ds - 0.4)); t = np.clip(dw / wide, 0, 1); dike = -DEEP_ * (1 - t) ** 1.35
        line = s.mask(wall.buffer(max(0.25, s.step * 0.6), cap_style='flat')); a = far(line); side = s.mask(wall.buffer(land * (HILL + 3), single_sided=True, join_style='mitre').buffer(0.3)); sea = s.mask(wall.buffer(-land * 1.7, single_sided=True, join_style='mitre').buffer(0.2))
        df = np.minimum(ds, far(s.mask(foot))); wide = np.clip(a + df - 0.5, PATH + 1.4, HILL); f = np.clip((a - PATH) / (wide - PATH), 0, 1); hill = CREST * (0.5 + 0.5 * np.cos(math.pi * f)) * side; hill = np.where(S, 0, hill) * np.clip(dw / (BANK + 1), 0, 1); hill = np.where(sea | line, CREST, hill)
        h = gaussian_filter(np.where(sea | line, 0, dike) + hill, 0.45 / s.step); h = np.where(S, 0, h)
        for c, n, hw in heads:      # by a pipe the grass comes down from the road only as far as the top of the wall round it
            u = np.array([-n[1], n[0]]); r = hw + 6; i0, i1 = (int((c[0] + v - s.x0) / s.step) for v in (-r, r)); j0, j1 = (int((c[1] + v - s.z0) / s.step) for v in (-r, r)); X, Z = np.meshgrid(np.arange(i0, i1) * s.step + s.x0, np.arange(j0, j1) * s.step + s.z0); A = np.abs((X - c[0]) * u[0] + (Z - c[1]) * u[1]); B = (X - c[0]) * n[0] + (Z - c[1]) * n[1]
            up = LIP - 0.06 - 1.6 * np.maximum(0, A - hw); q = h[j0:j1, i0:i1]; h[j0:j1, i0:i1] = np.where((B > 0) & (B < 4), np.maximum(q, up), q); s.fine.append((c, hw + 1.6))
        s.h = h.astype(np.float32)
    def y(s, x, z):
        u = np.clip((np.asarray(x) - s.x0) / s.step, 0, s.w - 1.001); v = np.clip((np.asarray(z) - s.z0) / s.step, 0, s.d - 1.001); a, b = u.astype(int), v.astype(int); p, q = u - a, v - b; h = s.h
        return (h[b, a] * (1 - p) + h[b, a + 1] * p) * (1 - q) + (h[b + 1, a] * (1 - p) + h[b + 1, a + 1] * p) * q
    def n(s, x, z, e=0.45):
        x, z = np.asarray(x), np.asarray(z); a = -(s.y(x + e, z) - s.y(x - e, z)) / (2 * e); b = -(s.y(x, z + e) - s.y(x, z - e)) / (2 * e); l = np.sqrt(a * a + b * b + 1); return np.stack([a / l, 1 / l, b / l], -1)
    def cells(s, x0, z0, x1, z1, size=1.0):
        k = max(1, int(round(size / s.step))); i0, j0 = int(round((x0 - s.x0) / s.step)), int(round((z0 - s.z0) / s.step)); nx, nz = int(round((x1 - x0) / size)), int(round((z1 - z0) / size))
        h = np.abs(s.h[max(0, j0):j0 + nz * k + 1, max(0, i0):i0 + nx * k + 1]); full = np.zeros((nz * k + 1, nx * k + 1), np.float32); full[max(0, -j0):max(0, -j0) + h.shape[0], max(0, -i0):max(0, -i0) + h.shape[1]] = h; on = np.zeros((nz, nx), bool)
        for a in range(k + 1):
            for b in range(k + 1): on |= full[a:a + nz * k:k, b:b + nx * k:k] > 0.004
        out = []
        for j, i in zip(*np.nonzero(on)):
            X, Z = x0 + i * size, z0 + j * size; m = 4 if any(math.hypot(X + 0.5 - c[0], Z + 0.5 - c[1]) < r for c, r in s.fine) and size == 1.0 else 1; e = size / m
            for a in range(m):
                for b in range(m): out.append((X + a * e, Z + b * e, X + (a + 1) * e, Z + (b + 1) * e))
        if not out: return None, None
        o = np.array(out); B = boxes(o[:, 0], o[:, 1], o[:, 2], o[:, 3]); return B, unary_union(B)
    def under(s, CZ, x0, z0, x1, z1, size=2.0):      # a plain sheet a little below all of it: where two pieces of it meet at a slope there's a hair's breadth between them here and there, and you'd see the sky through it. (squares, how high it is at a spot)
        Z = CZ.buffer(0.3, join_style='mitre'); X, Y = np.meshgrid(np.arange(x0, x1, size), np.arange(z0, z1, size)); B = boxes(X.ravel(), Y.ravel(), X.ravel() + size, Y.ravel() + size); B = [b for b, k in zip(B, intersects(B, Z)) if k]
        def y(x, z): return np.min([s.y(np.asarray(x) + a, np.asarray(z) + b) for a in np.arange(-size, size + 0.1, 0.5) for b in np.arange(-size, size + 0.1, 0.5)], 0) - 0.05
        return B, y
    def drape(s, g, B):      # g cut up by the squares B: the pieces of it
        g = set_precision(g, 0.01); q = intersection(B, g); return [p for x in q[~is_empty(q)] for p in polys(set_precision(x, 0.01)) if p.area > 0.0008]

def joined(P, road, wall):      # (the map's water stops a little short of some of the roads and of the sea wall: brought right up to them)
    out = list(P)
    for i, a in enumerate(P):
        for b in P[i + 1:]:
            if 0.5 < a.distance(b) < 20: p, q = (np.array(v.coords[0]) for v in nearest_points(a.buffer(-1.5), b.buffer(-1.5))); out.append(LineString([p, q]).buffer(2.7, cap_style='flat'))
        d = a.distance(wall)
        if d < 30:      # (straight on, the way it's already going)
            r = np.array(a.minimum_rotated_rectangle.exterior.coords)[:4]; e = r[1] - r[0], r[2] - r[1]; u = max(e, key=lambda v: v @ v); wide = min(np.linalg.norm(v) for v in e); u = u / np.linalg.norm(u); c = np.array(a.centroid.coords[0]); u = u if wall.distance(Point(c + u * 20)) < wall.distance(Point(c - u * 20)) else -u
            q = LineString([c, c + u * 200]).intersection(wall); L_ = Point(c).distance(q) if not q.is_empty else a.length / 4 + d; out.append(LineString([c, c + u * (L_ - HILL + 4)]).buffer(wide / 2, cap_style='flat'))
    return unary_union(out).difference(road)

def dike(streams, road, wall):      # the water at the bottom of it: narrower than the map's, stopping short of the roads and the sea wall. And where a pipe takes it on: [(middle, which way under, half how wide)]
    wet = unary_union([g for g in polys(streams.buffer(-0.7).buffer(-0.5).buffer(0.5)) if g.area > 6]); near = road.buffer(1.95); bank = wall.buffer(HILL + 0.5, cap_style='flat'); cut = near.union(bank); out = unary_union([g for g in polys(wet.difference(cut)) if g.area > 12]).simplify(0.05); H = []
    for what in (near, bank):
        e = out.buffer(0.03).boundary.intersection(what.buffer(0.02).boundary) if False else out.boundary.intersection(what.buffer(0.08))
        for g in polysline(e):
            if g.length < 1.5: continue
            c = np.array(g.interpolate(0.5, normalized=True).coords[0]); a, b = np.array(g.coords[0]), np.array(g.coords[-1]); u = (b - a) / (np.linalg.norm(b - a) + 1e-9); n = np.array([-u[1], u[0]]); n = -n if out.contains(Point(c + n * 0.4)) else n
            if streams.distance(Point(c + n * 0.4)) < 0.9: H.append((c, n, min(3.7, float(np.linalg.norm(b - a) / 2 + 1.1))))
    return out, H
def polysline(e):
    from shapely.ops import linemerge
    L = [g for g in getattr(e, 'geoms', [e]) if g.geom_type == 'LineString']; m = linemerge(L) if len(L) > 1 else (L[0] if L else None); return [] if m is None else list(getattr(m, 'geoms', [m]))
