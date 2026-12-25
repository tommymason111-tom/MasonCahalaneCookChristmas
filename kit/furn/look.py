# look.py out.png name... : bits of the sheet, lit from the side, three dots to one
import sys, json, os, numpy as np
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/furn/w'; J=json.load(open(S+'/softsheet.json')); C=np.asarray(Image.open(S+'/out/softsheet_c.png'))/255.; N=np.asarray(Image.open(S+'/out/softsheet_n.png'))/255.; W=Image.new('RGB',(1600,0+520*((len(sys.argv)-2+2)//3)))
L=np.array([-0.55,-0.45,0.70]); L=L/np.linalg.norm(L)
for i,n in enumerate(sys.argv[2:]):
    tint=None
    if ':' in n: n,tint=n.split(':')
    x,y,w,h=[round(v*2048) for v in J[n]['at']]; w2,h2=min(w,266),min(h,256); c=C[y:y+h2,x:x+w2]; q=N[y:y+h2,x:x+w2]; nx,ny=q[...,0]*2-1,q[...,1]*2-1; nz=np.sqrt(np.clip(1-nx*nx-ny*ny,0,1)); li=0.35+0.95*np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1); a=c**2.2
    if tint: a=a/np.array(J[n]['mean'])*(np.array([int(tint[k:k+2],16) for k in (0,2,4)])/255.)**2.2
    o=np.clip(a*li[...,None],0,1)**(1/2.2); W.paste(Image.fromarray((o*255).astype('u1')).resize((w2*2,h2*2),Image.LANCZOS),(i%3*534,i//3*520))
W.save(sys.argv[1])
