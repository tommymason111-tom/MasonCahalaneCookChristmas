import sys; S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; sys.path.insert(0,S+'/t/title/tools/things')
import auto_bmw as m, numpy as np; f=m.solid(); z=np.arange(.9,1.16,.02); y=0*z+2.25; a=0*z+.79
print('W',f.W(y,z).round(3)); print('T',f.T(np.array([.7,.75,.79,.8]),np.full(4,2.25)).round(3)); w,ff,b,t=f.terms(a,y,z)
for n,q in zip('wfbt',(w,ff,b,t)): print(n,q.round(3))
