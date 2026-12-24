import sys; sys.path.insert(0,sys.argv[1]); from rd import load; import numpy as np
from PIL import Image
P,_=load(sys.argv[2]); p=np.concatenate([P[0]['p'],P[1]['p']]); b=P[0]
t=b['p'][b['i']]; c=t.mean(1); A=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)/2
for nm,xr in (('front',(0.08,0.26)),('hind',(-0.40,-0.12))):
    for s in (-1,1):
        for y in np.arange(0.01,0.36,0.03):
            m=(abs(c[:,1]-y)<0.012)&(c[:,0]>xr[0])&(c[:,0]<xr[1])&(c[:,2]*s>0.02)
            if nm=='hind': m&=~((c[:,0]<-0.345)&(abs(c[:,2])<0.035))
            if m.sum()<5: continue
            q=c[m]; lo,hi=q.min(0),q.max(0); print(nm,'LR'[s>0],'y%.2f'%y,'x %.3f..%.3f mid %.3f'%(lo[0],hi[0],(lo[0]+hi[0])/2),'z %.3f..%.3f mid %.3f'%(lo[2],hi[2],(lo[2]+hi[2])/2))
# colours either side of the join
def key(q): return [tuple(k) for k in np.round(q*1e6).astype(int)]
K0={}; [K0.setdefault(k,j) for j,k in enumerate(key(P[0]['p']))]
im=[np.asarray(Image.open(sys.argv[1]+'/tex%d.png'%k)).astype(float) for k in (1,4)]
def samp(I,uv): x=np.clip((uv[:,0]*2048).astype(int),0,2047); y=np.clip((uv[:,1]*2048).astype(int),0,2047); return I[y,x]
a=[];d=[];pp=[]
for j,k in enumerate(key(P[1]['p'])):
    if k in K0: a.append(K0[k]); d.append(j); pp.append(P[1]['p'][j])
ca,cd=samp(im[0],P[0]['uv'][a]),samp(im[1],P[1]['uv'][d]); print(len(a),'body',ca.mean(0),'head',cd.mean(0),'mean diff',(cd-ca).mean(0),'abs',abs(cd-ca).mean(0),'normals dot',(P[0]['n'][a]*P[1]['n'][d]).sum(1).min())
# coverage
for k,q in enumerate(P):
    from PIL import ImageDraw
    I=Image.new('L',(2048,2048)); D=ImageDraw.Draw(I)
    for f in q['i']: D.polygon([tuple(q['uv'][v]*2048) for v in f],fill=255,outline=255)
    c=np.asarray(I)>0; print('cover',k,c.mean()); I.resize((700,700)).save(sys.argv[1]+'/cov%d.png'%k); np.save(sys.argv[1]+'/cov%d.npy'%k,c)
