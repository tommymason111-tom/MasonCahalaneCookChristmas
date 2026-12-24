exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/clubin/at.py').read())
import numpy as np
c3=lambda x,y:(900+x/1.4545,660+y/1.4545)
for n,l,r in [('1',(85,178),(478,200)),('2',(556,205),(1165,232)),('2b',(518,155),(945,165)),('3',(965,172),(1548,185)),('4',(1025,122),(1390,130)),('5',(1142,110),(1458,118)),('6',(1270,85),(1600,90))]:
    A=on(*c3(*l),y=.93); B=on(*c3(*r),y=.93); w=np.hypot(A[0]-B[0],A[2]-B[2]); out=[]
    for h in (.91,.915,.92): k=(1.09-h)/.16; out.append((h,round(w*k,3),(A[[0,2]]*k).round(2).tolist(),(B[[0,2]]*k).round(2).tolist()))
    print(n,*out)
for n,p in [('box b side start',(170,300)),('box b corner',(345,300)),('box b right',(527,300))]: print(n,on(*c3(*p),w=3.45),on(*c3(*p),w=3.55),on(*c3(*p),w=4.2))
print('counter c',[on(*c3(*p),w=3.45) for p in ((968,8),(1298,8))],[on(*c3(*p),w=3.62) for p in ((1040,60),(1235,60))])
print('right end of the front top',on(1319,655,w=3.34),on(1319,655,w=3.5))
print('floor under counter c', [on(*c3(*p),w=3.62) for p in ((1040,200),(1235,240))])
c1=lambda x,y:(330+x/2,640+y/2)
for n,a in [('stool1',((275,60),(577,60),(200,425),(545,400),(40,380))),('stool2',((860,70),(1102,70),(800,380),(1060,375),(655,320))),('stool3',((1305,70),(1510,70),(1260,280),(1480,280)))]: print(n,[on(*c1(*p),w=3.46)[:2].tolist() for p in a],[on(*c1(*p),w=3.56)[:2].tolist() for p in a])
