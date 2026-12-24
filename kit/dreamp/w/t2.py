import sys; sys.path.insert(0, sys.argv[1]); import mh, bl, numpy as np, os, person; from geo import *
DW=os.environ['DW']; b=mh.Base(); rig=mh.Rig()
sp=dict(body=dict(gender=1,age=.72,muscle=.55,weight=.62,height=.52,race=dict(caucasian=1,african=0,asian=0)))
p=person.Person(b,rig,sp); su,P=p.cloth('clothes/male_casualsuit01/male_casualsuit01.mhclo'); sh,Q=p.cloth('clothes/shoes01/shoes01.mhclo')
for k in ('neck01','head','upperarm01.L','lowerarm01.L','wrist.L','finger3-1.L','finger3-3.L','upperleg01.L','lowerleg01.L','foot.L','toe1-1.L','pelvis.L','root','spine05','spine04','spine03','spine02','spine01','clavicle.L','eye.L'):
    if k in p.J: print(k, p.J[k][0].round(2), p.J[k][1].round(2))
print('top',p.Vt[np.unique(p.F)].max(0),'low',p.Vt[np.unique(p.F)].min(0)); h,g=p.body(); print('head',len(h.F),'hands',len(g.F), h.P.min(0),h.P.max(0))
# where the belt is: its place in the jeans' own picture
T,U,ch,L=person.charted(P,su.F,su.FT,su.VT)
for l in np.unique(L): m=P[T[L==l]].reshape(-1,3); print('isle',l,(L==l).sum(),m.min(0).round(2),m.max(0).round(2),U[L==l].min((0,1)).round(2),U[L==l].max((0,1)).round(2))
from PIL import Image; im=np.asarray(Image.open(mh.MHX+'/clothes/male_casualsuit01/male_casualsuit01_diffuse.png').convert('L')).astype(float); c=U.mean(1); lum=im[((1-c[:,1])*2047).astype(int).clip(0,2047),(c[:,0]*2047).astype(int).clip(0,2047)]; mid=P[T].mean(1)
front=(np.abs(mid[:,0])<1)&(mid[:,2]>0.5)&(mid[:,1]>-1)&(mid[:,1]<3)
for y in np.arange(-1,3,.2): m=front&(np.abs(mid[:,1]-y)<.1); print(round(y,1),m.sum(),lum[m].mean().round() if m.any() else '')
