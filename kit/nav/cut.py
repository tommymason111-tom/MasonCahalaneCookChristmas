import sys; S=sys.argv[1]; sys.path.insert(0,S+'/sw/satnav-263/tools/parkmap')
from lay import layout, polys; from shapely.geometry import *; import pickle; 
Q=layout(S+'/map/m.json',S+'/map/w/bbox.html'); L=Q['L']; l=LineString([(-110,-18),(-70,-18)])
for k,g in L.items():
    i=g.intersection(l)
    if not i.is_empty: print(k,[[round(v,1) for v in (p.bounds[0],p.bounds[2])] for p in getattr(i,'geoms',[i])])
print([round(p.area) for p in polys(L['road'])])
road = L['road'].buffer(0); print('L.road at -18', [round(v,1) for v in road.intersection(l).bounds])
import numpy as np
for nm in ('builds','whites'):
    for g in Q[nm]:
        if g.intersects(l.buffer(6)): print(nm, [round(v,1) for v in g.bounds], g.area)
