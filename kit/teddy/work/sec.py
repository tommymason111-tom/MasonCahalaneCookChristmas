import sys; sys.path.insert(0,sys.argv[1]); from rd import load; import numpy as np
from PIL import Image, ImageDraw
P,_=load(sys.argv[2]); T=[(q['p'],q['i'],c) for q,c in zip(P,((0,90,200),(210,40,0)))]
def sec(ax,v,u0,u1,v0,v1,W=520):
    A=[k for k in range(3) if k!=ax]; 
    if ax==2: A=[0,1]
    if ax==0: A=[2,1]
    if ax==1: A=[0,2]
    s=W/(u1-u0); H=int((v1-v0)*s); I=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(I)
    g=0.05
    for k in range(-20,21):
        x=(k*g-u0)*s; d.line((x,0,x,H),fill=(225,225,225)); d.text((x+1,0),'%.2f'%(k*g),fill=(120,120,120)); y=H-(k*g-v0)*s; d.line((0,y,W,y),fill=(225,225,225)); d.text((0,y),'%.2f'%(k*g),fill=(120,120,120))
    for p,i,c in T:
        t=p[i]; h=t[:,:,ax]-v; m=(h.min(1)<0)&(h.max(1)>0)
        for a,b in zip(t[m],h[m]):
            q=[]
            for j in range(3):
                k=(j+1)%3
                if (b[j]<0)!=(b[k]<0): f=b[j]/(b[j]-b[k]); q.append(a[j]+(a[k]-a[j])*f)
            if len(q)==2: d.line([((r[A[0]]-u0)*s,H-(r[A[1]]-v0)*s) for r in q],fill=c)
    d.text((200,2),'%s=%.3f'%('xyz'[ax],v),fill='black'); return I
R=[]
R.append([sec(2,v,0.12,0.52,0.42,0.76) for v in (0.0,0.02,0.04,0.055)])
R.append([sec(0,v,-0.18,0.18,0.42,0.76) for v in (0.22,0.27,0.31,0.35)])
R.append([sec(0,v,-0.18,0.18,0.42,0.76) for v in (0.38,0.40,0.42,0.45)])
R.append([sec(1,v,0.12,0.52,-0.17,0.17) for v in (0.52,0.55,0.60,0.62)])
R.append([sec(1,v,-0.5,-0.1,-0.17,0.17) for v in (0.25,0.35,0.42,0.47)])
R.append([sec(0,v,-0.17,0.17,0.0,0.6) for v in (-0.36,-0.33,-0.28,-0.2)])
for n,k in (('a',(0,1,2)),('b',(3,4,5))):
    rows=[]
    for r in k:
        h=max(x.size[1] for x in R[r]); o=Image.new('RGB',(2100,h),'white')
        for j,x in enumerate(R[r]): o.paste(x,(j*525,0))
        rows.append(o)
    H=sum(r.size[1] for r in rows); o=Image.new('RGB',(2100,H)); y=0
    for r in rows: o.paste(r,(0,y)); y+=r.size[1]
    o.save(sys.argv[1]+'/sec_%s.png'%n)
