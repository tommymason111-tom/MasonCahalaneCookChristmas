import gzip,json,struct,math,sys
b=gzip.open(sys.argv[1]).read(); n=struct.unpack('<I',b[:4])[0]; H=json.loads(b[4:4+n]); hs=H['homes']; print(len(hs), hs[0])
SZ={'blue':17.1,'yellow':18.5,'red':19.7,'green':23.6,'pink':0}
near=sorted(hs,key=lambda h:math.hypot(h[0],h[1]))[:6]; print(near)
L=[]
for h in hs:
    k=h[4] if isinstance(h[4],str) else None; w=SZ.get(k,17.1) or 17.1; L.append((h[0],h[1],h[2],w/2-.1,3.965-.1))
def hit(e,t):
    tot=0
    for (x,z,ry,hw,hd) in L:
        c,s=math.cos(ry),math.sin(ry)
        def loc(p): dx,dz=p[0]-x,p[2]-z; return (dx*c-dz*s,p[1],dx*s+dz*c)
        a,b_=loc(e),loc(t); t0,t1=0,1
        for i,(lo,hi) in enumerate(((-hw,hw),(.7,2.8),(-hd,hd))):
            d=b_[i]-a[i]
            if abs(d)<1e-9:
                if a[i]<lo or a[i]>hi: t0=2;break
                continue
            u,v=(lo-a[i])/d,(hi-a[i])/d
            if u>v:u,v=v,u
            t0=max(t0,u);t1=min(t1,v)
        if t0<t1: return True
    return False
for name,e in dict(wave=(-185,1.65,66),club=(0,0,0)).items():
    if name=='club': continue
    g=[(x,y,z) for x in [-7+i*1.0 for i in range(15)] for y in (.3,1.2,2.2,3.4) for z in (-3,0,3)]
    print(name,sum(hit(e,p) for p in g)/len(g))
import random
random.seed(1)
r=[]
for h in hs:
    e=(h[0]+math.sin(h[2])*9,1.65,h[1]+math.cos(h[2])*9)
    if math.hypot(e[0],e[2])<40: continue
    g=[(x,y,z) for x in (-7,-3,1,6) for y in (.3,1.2,2.2,3.4) for z in (-3,3)]
    r.append(sum(hit(e,p) for p in g)/len(g))
print('spots',len(r),'all hid',sum(q==1 for q in r)/len(r),'avg',sum(r)/len(r))
