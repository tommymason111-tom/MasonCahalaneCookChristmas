import pickle,numpy as np
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
import sys; sys.path[:0]=[S+'sw/all/tools/parkmap',S+'sw/all/tools/park']
from shapely.geometry import Point
D=pickle.load(open(S+'map/shapes.pkl','rb')); L=D['L']; print(list(D.keys()),{k:round(v.area) for k,v in L.items()})
print('      '+''.join('%-10d'%x for x in range(-26,30,5)))
for z in np.arange(0,16.1,.5):
    r=''
    for x in np.arange(-26,30,.5):
        p=Point(x,z); ch='.'
        for k,q in (('road','R'),('drive','d'),('lawn','l'),('path','p'),('cars','c')):
            if k in L and L[k].contains(p): ch=q; break
        for h in D['H']:
            if h['foot'].contains(p): ch='H'
        r+=ch
    print('%5.1f'%z,r)
for h in D['H']:
    if abs(h['x'])<32 and abs(h['z'])<32: print(h['key'],round(h['x'],1),round(h['z'],1),round(h['ry'],2),h['L'],h['des'])
