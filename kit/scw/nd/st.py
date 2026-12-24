import json,numpy as np,sys
from PIL import Image
S=sys.argv[1]; d=json.load(open('st.json')); P=np.array(d['p']).reshape(-1,3)[:,:2]; U=np.array(d['u']).reshape(-1,2); A=np.array(d['a']).reshape(-1,4); B=np.array(d['b']).reshape(-1,4)[:,:2]; C=np.array(d['c']).reshape(-1,3); I=np.array(d['i']).reshape(-1,3)
D=np.array(Image.open(S+'/t/xpark/assets/stars/dogs.webp').convert('RGBA')).astype(float)/255; W,H=1240,860; k=H/2/0.7; img=np.ones((H,W,3))*np.array([.35,.6,.92]); uT=14.2
Q=P+B; X=np.stack([W/2+Q[:,0]*k,H/2-Q[:,1]*k],1)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
for t in I:
    p=X[t]; x0,y0=np.maximum(np.floor(p.min(0)).astype(int),0); x1,y1=np.minimum(np.ceil(p.max(0)).astype(int)+1,[W,H])
    if x1<=x0 or y1<=y0: continue
    yy,xx=np.mgrid[y0:y1,x0:x1]; xx=xx+.5; yy=yy+.5; d0=(p[1,1]-p[2,1])*(p[0,0]-p[2,0])+(p[2,0]-p[1,0])*(p[0,1]-p[2,1])
    if abs(d0)<1e-9: continue
    a=((p[1,1]-p[2,1])*(xx-p[2,0])+(p[2,0]-p[1,0])*(yy-p[2,1]))/d0; b=((p[2,1]-p[0,1])*(xx-p[2,0])+(p[0,0]-p[2,0])*(yy-p[2,1]))/d0; c=1-a-b; m=(a>=0)&(b>=0)&(c>=0)
    if not m.any(): continue
    w=np.stack([a[m],b[m],c[m]],1); kind=A[t[0],0]; u=w@U[t]; at=w@A[t]; col=w@C[t]
    if kind<.5: al=at[:,1]; rgb=col*al[:,None]
    elif kind<1.5: q=D[np.clip(((1-u[:,1])*512).astype(int),0,511),np.clip((u[:,0]*1024).astype(int),0,1023)]; rgb=q[:,:3]*.95; al=q[:,3]*.74
    elif kind<2.5: e=1-abs(u[:,1]); rgb=np.array([.52,.72,1])*(.62*ss(.45,.85,e)+.2*e*e)[:,None]; al=np.zeros(len(e))
    else:
        r2=(u**2).sum(1); big=1 if at[0,1]<-.5 else .55; ax=abs(u[:,0]); ay=abs(u[:,1]); v=np.exp(-r2*60)*1.5+.17/(1+r2*60)*np.maximum(0,1-r2)+big*.5*(np.exp(-ax*26)*np.exp(-ay*4.5)+np.exp(-ay*26)*np.exp(-ax*4.5))*np.maximum(0,1-r2); rgb=col*v[:,None]*.9; al=np.zeros(len(v))
    s=img[y0:y1,x0:x1]; s[m]=np.clip(s[m]*(1-al)[:,None]+rgb,0,1)
Image.fromarray((img*255).astype(np.uint8)).save(S+'/scw/v.png')
