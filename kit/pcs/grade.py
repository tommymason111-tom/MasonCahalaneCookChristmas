# crop + a photographer's gentle edit: grade.py in.jpg out.png x0 y0 w(px of the picture) [lift sat]
import sys, numpy as np; from PIL import Image; from scipy import ndimage as nd
i,o=sys.argv[1:3]; x0,y0,w=map(float,sys.argv[3:6]); lift=float(sys.argv[6]) if len(sys.argv)>6 else 0.35; sat=float(sys.argv[7]) if len(sys.argv)>7 else 1.08
a=Image.open(i).convert('RGB'); h=w/1.5; W,H=a.size; assert x0+w<=W and y0+h<=H,(x0+w,W,y0+h,H); a=a.crop((round(x0),round(y0),round(x0+w),round(y0+h))); p=np.asarray(a).astype('f4')/255; y=p@[0.299,0.587,0.114]
# the shade lifted by how dark it is round about (so the walls in shade come up and nothing goes flat), the brights left alone
s=w/1536; m=nd.gaussian_filter(y,38*s); m=0.6*m+0.4*nd.gaussian_filter(y,8*s); g=1+lift*np.clip(1-m/0.62,0,1)**0.8; q=p*g[...,None]; k=q@[0.299,0.587,0.114]; q=k[...,None]+(q-k[...,None])*sat
# a soft shoulder, and a whiter white
q=np.where(q>0.8,0.8+0.2*np.tanh((q-0.8)/0.2*0.95)/np.tanh(1.6)*1.0,q); q=np.clip(q*1.03,0,1)
Image.fromarray((q*255+0.5).astype('u1')).save(o); print(a.size)
