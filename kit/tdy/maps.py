# where every dot of the picture is on him: position, normal (4096 x 2048), only for the triangles asked for
from rd import *; import time
H,b,s=shape(A+'teddy.bin'); T=s['tri'][0]; P=s['pos']; w=s['ww']; wi=s['wi']; names=[x[0] for x in H['bones']]
def W(*pre): ids=[i for i,n in enumerate(names) if any(n.startswith(p) for p in pre)]; return (w*np.isin(wi,ids)).sum(1)
white=np.ptp(s['uv'][T],axis=1).max(1)<1e-4      # (his mouth, teeth, collar: they bring their own colour)
head=W('head','eye','lid','brow','jaw','nose'); paw=W('wrist','ftoe','hock','htoe')
c=P[T].mean(1); use=~white&(((head[T].min(1)>.5)&(c[:,2]>.27)&(c[:,1]>.35)&(c[:,1]<.45))|((c[:,1]<.05)&(paw[T].min(1)>.3)))
print(use.sum(),'triangles'); X,Y=4096,2048; pos=np.zeros((Y,X,3),np.float32); nor=np.zeros((Y,X,3),np.float32); hit=np.zeros((Y,X),np.uint8); tr=np.full((Y,X),-1,np.int32); clash=0
uv=s['uv']*[X,Y]-.5
for i in np.nonzero(use)[0]:
    t=T[i]; (a,e),(b_,f),(c_,g)=uv[t]; x0,x1=int(np.floor(min(a,b_,c_)-1.5)),int(np.ceil(max(a,b_,c_)+1.5)); y0,y1=int(np.floor(min(e,f,g)-1.5)),int(np.ceil(max(e,f,g)+1.5)); x0=max(x0,0);y0=max(y0,0);x1=min(x1,X-1);y1=min(y1,Y-1)
    D=(f-g)*(a-c_)+(c_-b_)*(e-g)
    if abs(D)<1e-9: continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1)); l0=((f-g)*(gx-c_)+(c_-b_)*(gy-g))/D; l1=((g-e)*(gx-c_)+(a-c_)*(gy-g))/D; l2=1-l0-l1; ins=np.minimum(np.minimum(l0,l1),l2); L=np.stack([l0,l1,l2],-1)
    # inside, or the edge dots just outside it that the smoothing reaches
    ar=abs(D); e0=np.hypot(b_-c_,f-g); e1=np.hypot(a-c_,e-g); e2=np.hypot(a-b_,e-f); far=np.maximum(np.maximum(-l0*ar/max(e0,1e-6),-l1*ar/max(e1,1e-6)),-l2*ar/max(e2,1e-6)); h=hit[y0:y1+1,x0:x1+1]; m=(ins>=0)|((far<1.6)&(h==0)); m2=m&~((h==2)&(ins<0))
    if (m2&(h==2)&(ins>1e-3)).any():
        q=m2&(h==2)&(ins>.02); 
        if q.any(): d=np.linalg.norm(L[q]@P[t]-pos[y0:y1+1,x0:x1+1][q],axis=1); clash+=(d>.004).sum()
    k=np.clip(L[m2],0,1); k/=k.sum(1,keepdims=True); pos[y0:y1+1,x0:x1+1][m2]=k@P[t]; nor[y0:y1+1,x0:x1+1][m2]=k@s['nor'][t]; h[m2]=np.where(ins[m2]>=0,2,1); tr[y0:y1+1,x0:x1+1][m2]=i
print('dots',(hit>0).sum(),'used twice by far apart places',clash); np.savez('maps.npz',pos=pos,nor=nor,hit=hit)
