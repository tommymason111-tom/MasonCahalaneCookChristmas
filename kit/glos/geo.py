# what a thing is made up of: its separate pieces, how high each is, how big; and how shiny its bit of the picture is
import sys, gzip, json, struct, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/gloss/assets/things/'
files, want = sys.argv[1].split(','), sys.argv[2:]
for f in files:
    d = gzip.decompress(open(R+f+'.geo.tex','rb').read()); n = struct.unpack('<I', d[:4])[0]; j = json.loads(d[4:4+n]); at=4+n; N=np.array(Image.open(R+f+'_n.webp').convert('RGB'))
    if not want:
        tot=[];
        for id,r in j['things'].items():
            q=r['s']; 
            if 'u' not in q: continue
            U=np.frombuffer(d,'<u2',q['n']*2,at+q['u']).reshape(-1,2)/65535.; I=np.frombuffer(d,'<u2' if q['n']<65536 else '<u4',q['t']*3,at+q['i']).reshape(-1,3); c=U[I].mean(1); g=N[np.minimum((c[:,1]*N.shape[0]).astype(int),N.shape[0]-1),np.minimum((c[:,0]*N.shape[1]).astype(int),N.shape[1]-1),2]/255.; tot.append((id,q['t'],round(float((g/.45<.14).mean()),2),round(float(np.median(g)/.45),2)))
        t=sum(x[1] for x in tot); print(f,len(tot),'dull share by triangles',round(sum(x[1]*x[2] for x in tot)/t,3)); print(' '.join(f'{a}:{c}/{m}' for a,b,c,m in tot)[:6000]); continue
    for id in want:
        r=j['things'].get(id)
        if not r: continue
        q=r['s']; P=np.frombuffer(d,'<u2',q['n']*3,at+q['p']).reshape(-1,3)/65535.*np.array(q['d'])+np.array(q['lo']); I=np.frombuffer(d,'<u2' if q['n']<65536 else '<u4',q['t']*3,at+q['i']).reshape(-1,3)
        key={}; m=np.array([key.setdefault(tuple(np.round(p,4)),len(key)) for p in P]); par=list(range(len(key)))
        def fd(a):
            while par[a]!=a: par[a]=par[par[a]]; a=par[a]
            return a
        for t in I: a,b,c=(fd(m[v]) for v in t); par[b]=a; par[fd(c)]=a
        comp={}
        for t in I: comp.setdefault(fd(m[t[0]]),[]).append(t)
        U=np.frombuffer(d,'<u2',q['n']*2,at+q['u']).reshape(-1,2)/65535. if 'u' in q else None; C=np.array(Image.open(R+f+'_c.webp').convert('RGB')) if U is not None else None
        print('==',f,id,'size',np.round(r['size'],3) if 'size' in r else '',q['t'],'pieces',len(comp),'glass' if r.get('g') else '')
        for k,T in sorted(comp.items(),key=lambda x:-len(x[1]))[:14]:
            T=np.array(T); p=P[T.ravel()]; s=''
            if U is not None: c=U[T].mean(1); y=np.minimum((c[:,1]*C.shape[0]).astype(int),C.shape[0]-1); x=np.minimum((c[:,0]*C.shape[1]).astype(int),C.shape[1]-1); s=' colour %s shine %.2f'%(C[y,x].mean(0).astype(int),N[np.minimum((c[:,1]*N.shape[0]).astype(int),N.shape[0]-1),np.minimum((c[:,0]*N.shape[1]).astype(int),N.shape[1]-1),2].mean()/255/.45)
            print('  ',len(T),'x %.2f..%.2f y %.3f..%.3f z %.2f..%.2f'%(p[:,0].min(),p[:,0].max(),p[:,1].min(),p[:,1].max(),p[:,2].min(),p[:,2].max())+s)
