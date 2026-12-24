import gzip,struct,json,numpy as np,sys,io
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
R=S+'t/bmw/assets/things/'
d=gzip.open(R+'cars.geo.tex').read(); n=struct.unpack('<I',d[:4])[0]; H=json.loads(d[4:4+n]); B=d[4+n:]; print(H['w'],H['h'],list(H['things']))
C=Image.open(R+'cars_c.webp').convert('RGB'); N=Image.open(R+'cars_n.webp').convert('RGB'); print(C.size)
for i,t in H['things'].items():
    p=S+'bl/out/'+i
    try: z=np.load(p+'.npz')
    except Exception as e: print(i,'none'); continue
    s=t['s']; u=np.frombuffer(B,'<u2',s['n']*2,s['u']).reshape(-1,2)/65535*[H['w'],H['h']]
    v=z['v']; same=len(v)==s['n'] and len(z['i'].reshape(-1,3))==s['t']; q=np.frombuffer(B,'<u2',s['n']*3,s['p']).reshape(-1,3)/65535*np.array(s['d'])+np.array(s['lo'])
    err=abs(q-v[:,:3]).max() if same else None
    img=Image.open(p+'_c.png').convert('RGB'); T=img.size[0]; off=u-v[:,6:8]*T if same else None; o=np.round(np.median(off,0)) if same else None
    dc=dn=None
    if same: a=np.asarray(C.crop((int(o[0]),int(o[1]),int(o[0])+T,int(o[1])+T)),int); dc=abs(a-np.asarray(img,int)).mean(); a=np.asarray(N.crop((int(o[0]),int(o[1]),int(o[0])+T,int(o[1])+T)),int); dn=abs(a-np.asarray(Image.open(p+'_n.png').convert('RGB'),int)).mean()
    print(i,T,same,err,o,dc,dn)
