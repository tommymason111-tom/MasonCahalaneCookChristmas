import json,glob,os,sys,gzip,struct,numpy as np
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; R=S+'/t/furnb/'
def head(f): b=gzip.decompress(open(R+f'assets/things/{f}.geo.tex','rb').read()); n=struct.unpack('<I',b[:4])[0]; return json.loads(b[4:4+n])
from PIL import Image
def sizes(ids):
    PX={}
    for i in ids:
        p=f'{S}/bl/out/{i}.npz'
        if not os.path.exists(p): print('no',i); continue
        D=np.load(p)
        if 'v' not in D.files: continue
        m=json.loads(str(D['meta']))
        for q in (m.get('pic') or i, m.get('pic2')):
            if q and q not in PX: PX[q]=Image.open(f'{S}/bl/out/{q}_c.png').size
    return PX
def pack(items,pages,u=32):
    for W,H in pages:
        G=np.zeros((H//u,W//u),bool); at={}
        for i,(w,h) in sorted(items,key=lambda t:(-t[1][1],-t[1][0],t[0])):
            nx,ny=-(-w//u),-(-h//u); st=2 if w%64==0 else 1; done=False
            I=np.pad(G.astype(np.int32).cumsum(0).cumsum(1),((1,0),(1,0))); F=I[ny:,nx:]-I[:-ny,nx:]-I[ny:,:-nx]+I[:-ny,:-nx]; F=F[::st,::st]; z=np.argwhere(F==0)
            if not len(z): break
            y,x=z[0]*st; G[y:y+ny,x:x+nx]=True; at[i]=(x*u,y*u)
        if len(at)==len(items): return W,H,at,G.mean()
    return None
if __name__=='__main__':
    P=[(2048,h) for h in (256,512,768,1024,1280,1536,1792,2048,2304,2560,3072)]+[(4096,h) for h in range(2048,5121,256)]
    for name,ids in (('fitsb',set(head('fitsb')['things'])),('sandybay',set(head('sandybay')['things'])),('sandybay+fitsb',set(head('fitsb')['things'])|set(head('sandybay')['things'])),('tewkes',set(head('tewkes')['things'])),('both',set(head('both')['things']))):
        X=sizes(ids); a=sum(w*h for w,h in X.values()); r=pack(list(X.items()),P); print(name,len(X),'area %.2fM'%(a/1e6),r and (r[0],r[1],'filled %.2f'%r[3]))
