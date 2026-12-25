import json, numpy as np
from PIL import Image
for id in ['jimmy','joan']:
    d=json.load(open(id+'.json')); P=np.array(d['P']).reshape(-1,3); U=np.array(d['U']).reshape(-1,2); t=(d['tr'] or {}).get('KHR_texture_transform')
    if t: U=U*np.array(t.get('scale',[1,1]))+np.array(t.get('offset',[0,0]))
    I=np.asarray(Image.open(id+'.webp').convert('RGB')); h,w,_=I.shape; y0,y1=P[:,1].min(),P[:,1].max(); H=y1-y0; x=np.abs(P[:,0]-(P[:,0].min()+P[:,0].max())/2)/H; y=(P[:,1]-y0)/H; C=I[np.clip((U[:,1]*h).astype(int),0,h-1),np.clip((U[:,0]*w).astype(int),0,w-1)]; print(id,I.shape,'xmax',round(x.max(),3))
    zt=np.percentile(P[y>.87,2],70)
    for n,k in dict(face=(y>.87)&(y<.945)&(x<.03)&(P[:,2]>zt),hands=x>x.max()-.09,forearm=(x>x.max()-.2)&(x<x.max()-.11),shins=(y>.09)&(y<.22),neck=(y>.83)&(y<.86)&(x<.04)).items(): print('  ',n,k.sum(),np.median(C[k],0),'p25',np.percentile(C[k],25,0),'p75',np.percentile(C[k],75,0))
