import numpy as np, json
from PIL import Image, ImageDraw
W='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/teddy/work'
Z=np.load(W+'/shape.npz'); R=np.load(W+'/rig.npz'); B=json.load(open(W+'/bones.json')); names=[b[0] for b in B['bones']]; V,F=Z['V'],Z['F']; w=R['w']
im=[]
for s,z in (('L',-1),('R',1)):
    e=w[:,[names.index('ear%d%s'%(k,s)) for k in (1,2,3)]]
    for view in ('out','in'):
        I=Image.new('RGB',(700,620),(40,40,60)); D=ImageDraw.Draw(I); P=V[F]; c=P.mean(1); N=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); f=np.where((c[:,0]>.08)&(c[:,1]>.42)&(c[:,2]*z>0))[0]; sg=1 if view=='out' else -1; f=f[N[f,2]*z*sg>0]; f=f[np.argsort(c[f,2]*z*sg)]
        for t in f:
            q=[((p[0]-.08)*1700,(.74-p[1])*1800) for p in P[t]]; k=e[F[t]].mean(0); sh=.35+.65*abs(N[t,2])/ (np.linalg.norm(N[t])+1e-12); D.polygon(q,fill=tuple(int(255*sh*min(1,.35+.65*x)) if k.sum()>.02 else int(150*sh) for x in k))
        im.append(I)
S=Image.new('RGB',(1400,1240)); [S.paste(m,((i%2)*700,(i//2)*620)) for i,m in enumerate(im)]; S.save(W+'/ear.png')
