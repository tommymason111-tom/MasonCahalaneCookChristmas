# The clubhouse, its terrace and the pool, put into the park's map as they are in the family's photos (tools/park/clubland.py has the shapes).
import os, sys
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'park'))
import clubspec as cs, clubland as cl
at = lambda P: Polygon([cs.world(x, z) for x, z in P]); KEEP = at(cl.KEEP)
CARS = [(*cs.world(x, z), r + cs.RY, t) for x, z, r, t in cl.CARS]
def place(L, Q):
    """L: what the ground is; Q: the map's buildings. The map's own block for the clubhouse, the pool house, the changing rooms and the plant hut make way for what's in the photos"""
    old = [b for b in Q['builds'] + Q['whites'] if any(b.buffer(.5).contains(Point(*cs.world(*p))) for p in ((0, 0), (57.3, -28.2), (39.5, -27), (32.5, 18.7)))]; gone = unary_union(old)
    house, back, white = at(cl.HOUSE), at(cl.BACK), at(cl.WHITE); Q['solidclub'] = [back, white]; Q['driveclub'] = [house, white]
    for k in ('builds', 'whites'): Q[k] = [b for b in Q[k] if b not in old]
    Q['builds'] += [house, white]; pool = L['pool']; ter = at(cl.TERRACE).union(house); mat = at(cl.MATTING).difference(pool); spare = unary_union([gone, L['poolside'], KEEP]); mine = unary_union([ter, mat, white])
    for k in L:
        if k != 'pool': L[k] = L[k].difference(mine)
    L['building'] = L['building'].difference(gone).union(white); L['lawn'] = L['lawn'].union(spare.difference(unary_union([L[k] for k in L] + [mine]))); L['terrace'] = ter; L['poolside'] = mat
