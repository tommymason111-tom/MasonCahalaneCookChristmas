import sys; sys.path.insert(0, sys.argv[1]); import mh, numpy as np
b=mh.Base(); print(b.V.shape,b.VT.shape,{k:len(v) for k,v in b.groups.items() if not k.startswith('joint')})
p=dict(gender=1,age=.6,muscle=.6,weight=.6,height=.55,race=dict(caucasian=1,african=0,asian=0))
V=mh.mix(b,p); F,FT=b.faces('body'); u=np.unique(F); print(V[u].min(0),V[u].max(0)); r=mh.Rig()
for n in ['clavicle.L','upperarm01.L','lowerarm01.L','wrist.L','finger3-3.L','upperleg01.L','lowerleg01.L','foot.L','neck01','head']: print(n,*[np.round(x,2) for x in r.ends(V,n)])
