import numpy as np
from PIL import Image; Image.MAX_IMAGE_PIXELS=None
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.csgraph import connected_components, maximum_flow, breadth_first_order
L='/path/to/work/lisa/'
COL=dict(charli='charli_atlas_col.png',joan='joan_new_col.png',karen='karen_atlas_col.png',paul='paul_new_col.png',michael='michael_new_col.png',jimmy='jimmy_new_col.png',tommy='tommy_new_col.png',sophie='sophie_new_col.png',lisa='lisa_new_col.png')
class M: pass
def load(i,d=None):
    m=M();d=d or L+f'p_{i}/';r=lambda f,t,k:np.fromfile(d+f+'.bin',t).reshape(-1,k)
    m.id=i;m.P0=r('pos','f4',3).astype(float);m.N=r('nrm','f4',3).astype(float);m.U=r('uv','f4',2).astype(float);m.I=r('idx','u4',3).astype(int)
    m.hw=r('hw','f4',1)[:,0].astype(float);m.kn=r('kn','f4',1)[:,0].astype(float)
    m.k=1.7/np.ptp(m.P0[:,1]);m.y0=m.P0[:,1].min();m.P=m.P0*m.k;m.P[:,1]-=m.y0*m.k
    m.img=np.asarray(Image.open(L+COL[i]).convert('RGB')).astype(np.float32)/255
    weld(m); return m
def weld(m):
    _,w=np.unique(np.round(m.P*4000).astype(int),axis=0,return_inverse=True);m.w=w.ravel();m.n=m.w.max()+1;m.T=m.w[m.I];m.PW=np.zeros((m.n,3));m.PW[m.w]=m.P
    a=m.PW[m.T];m.C=a.mean(1);f=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);ar=np.linalg.norm(f,axis=1);m.A=ar/2;m.F=f/np.maximum(ar,1e-12)[:,None]
    # (faces out: by the points' own normals)
    vn=m.N[m.I].sum(1);s=np.sign((vn*m.F).sum(1));s[s==0]=1;m.FN=m.F*s[:,None]
def samp(m,uv):
    H,W=m.img.shape[:2];x=np.clip((uv[...,0]%1.0000001*W).astype(int),0,W-1);y=np.clip((uv[...,1]%1.0000001*H).astype(int),0,H-1);return m.img[y,x]
B=np.array([[a/6+1/18*1.0,b/6+1/18,1-a/6-b/6-1/9] for a in range(6) for b in range(6-a)]);B=B/B.sum(1,keepdims=True)
def tricol(m,sel=None):
    I=m.I if sel is None else m.I[sel];c=samp(m,np.einsum('bk,tkc->tbc',B,m.U[I]));return c.mean(1),c.std(1).mean(1)
def adj(m,sel):
    # pairs of triangles sharing an edge, within sel (bool); returns a,b (tri ids), edge length, concavity
    ids=np.where(sel)[0];T=m.T[ids];e=np.sort(np.stack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1),2).reshape(-1,2);t=np.repeat(ids,3);key=e[:,0]*m.n+e[:,1];o=np.argsort(key,kind='stable');key=key[o];t=t[o];e=e[o]
    a=[];b=[];ed=[];i=0;same=key[1:]==key[:-1];ix=np.where(same)[0];return t[ix],t[ix+1],e[ix]
