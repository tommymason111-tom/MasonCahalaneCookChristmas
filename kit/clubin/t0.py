import sys; sys.path.insert(0,sys.argv[1]); import numpy as np, time
t=time.time(); import clubin_parts as P
P.build.__globals__['REGREADY']=1
import clubin_art; clubin_art.art()
for far in (False,True):
    h=P.build(far); g={}
    for b in h.B: q=g.setdefault(b['g'],[0,0]); q[0]+=len(b['I']); q[1]+=len(b['P'])
    print('far' if far else 'near',{k:tuple(v) for k,v in g.items()},'total',sum(v[0] for v in g.values()),'tris',sum(v[1] for v in g.values()),'corners; sheets',len(h.rects),'solids',len(h.solids),round(time.time()-t,1),'s'); print('  light sheet dots',round(sum(r[0]*r[1]*r[2]**2 for r in h.rects)/1e6,2),'M')
