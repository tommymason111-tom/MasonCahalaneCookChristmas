import sys, numpy as np, json, os
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
def mean(w,i):
    D=np.load(f'{w}/out/{i}.npz'); J=json.loads(str(D['meta'])); pic=J.get('pic') or i; im=Image.open(f'{w}/out/{pic}_c.png').convert('RGB'); c=(np.asarray(im)/255.)**2.2; v=D['v']; I=D['i'].reshape(-1,3); A=v[I]; ar=np.linalg.norm(np.cross(A[:,1,:3]-A[:,0,:3],A[:,2,:3]-A[:,0,:3]),axis=1); h,w_=c.shape[:2]; out=0; g=np.random.default_rng(1)
    k=24; r=g.dirichlet((1,1,1),(len(I),k)); uv=np.einsum('tkc,tcd->tkd',r,A[:,:,6:8]); X=np.clip((uv[...,0]*w_).astype(int),0,w_-1); Y=np.clip((uv[...,1]*h).astype(int),0,h-1); q=c[Y,X]
    if 'a' in D: a=(D['a'][I]/255.)**2.2; q=q*np.einsum('tkc,tcd->tkd',r,a)
    m=(q.mean(1)*ar[:,None]).sum(0)/ar.sum(); return '#%02x%02x%02x'%tuple(int(round(255*x**(1/2.2))) for x in m), J['tris'], [round(x,3) for x in J['size']]
for i in sys.argv[1:]:
    for nm,w in (('old',S+'/bl'),('new',S+'/furn/w')):
        try: print(i,nm,*mean(w,i))
        except FileNotFoundError: pass
