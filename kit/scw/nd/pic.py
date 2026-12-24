import json,sys,numpy as np
from PIL import Image,ImageDraw
N=sys.argv[1]; W=520; sh=Image.new('RGB',(W*4,W*2),(120,160,190))
for k,n in enumerate('abcd'):
    d=json.load(open(f'{N}/{n}.json')); V=np.array(d['v']); C=np.array(d['c']).reshape(-1,3); I=np.array(d['i']).reshape(-1,3)
    for r,(az,el) in enumerate([(0.0,0.2),(0.9,0.55)]):
        im=Image.new('RGB',(W*2,W*2),(130,170,200)); dr=ImageDraw.Draw(im); ca,sa=np.cos(az),np.sin(az); R=np.array([[ca,0,-sa],[0,1,0],[sa,0,ca]]); ce,se=np.cos(el),np.sin(el); E=np.array([[1,0,0],[0,ce,-se],[0,se,ce]]); Q=(V-[0,.42,0])@R.T@E.T; s=W*2/2.5; X=np.stack([W+Q[:,0]*s,W-Q[:,1]*s],1)
        # floor plate: cut below 0
        ok=V[I][:,:,1].mean(1)>-0.005; T=I[ok]; nrm=np.cross(Q[T[:,1]]-Q[T[:,0]],Q[T[:,2]]-Q[T[:,0]]); nrm/=np.linalg.norm(nrm,axis=1)[:,None]+1e-9; z=Q[T].mean(1)[:,2]; o=np.argsort(z); c=C[T].mean(1)*(0.45+0.55*np.clip(nrm@np.array([.4,.7,.6]),0,1))[:,None]
        for j in o:
            if nrm[j,2]>0: dr.polygon([tuple(p) for p in X[T[j]]],fill=tuple((np.clip(c[j],0,1)*255).astype(int)))
        sh.paste(im.resize((W,W),Image.LANCZOS),(k*W,r*W))
sh.save(N+'/../v.png')
