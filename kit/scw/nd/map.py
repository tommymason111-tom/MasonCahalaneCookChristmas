import json,sys,numpy as np
from PIL import Image,ImageDraw
S=sys.argv[1]; d=json.load(open(S+'/scw/nd/map.json')); out=[]
C,GR,NG=d['CELL'],d['GR'],d['NG']; lay=d['layers']; base={'lawn':(110,160,70),'rough':(150,150,90),'sand':(220,200,150),'gravel':(170,165,155),'tarmac':(90,92,96),'paving':(190,185,175),'slabs':(205,200,190),'kerb':(215,215,210),'hedge':(50,95,45),'water':(60,130,190),'paint':(250,250,250),'deck':(150,130,110)}
def col(n):
    if n.startswith('t:'): n=n.split(':')[1]
    if n.startswith('c:'): return tuple(int(n[2:][k:k+2],16) for k in (0,2,4))
    return base.get(n,(200,150,150))
W=900; P=[tuple(map(float,a.split(','))) for a in sys.argv[2:]]; sh=Image.new('RGB',(W*len(P),W))
for q,(cx,cz,sz) in enumerate(P):
    k=W/(2*sz); im=Image.new('RGB',(W,W),(30,30,30)); dr=ImageDraw.Draw(im); f=lambda x,z:((x-cx+sz)*k,(z-cz+sz)*k)
    for s in d['sq']:
        ox,oz=s['i']*C,s['j']*C; p=np.array(s['p']).reshape(-1,3); I=np.array(s['I']).reshape(-1,3); X=p[:,0]*.01+ox; Z=p[:,2]*.01+oz; Y=p[:,1]; o=np.argsort(Y[I].mean(1))
        for t in I[o]:
            x,z=X[t],Z[t]
            if x.max()<cx-sz or x.min()>cx+sz or z.max()<cz-sz or z.min()>cz+sz: continue
            dr.polygon([f(a,b) for a,b in zip(x,z)],fill=col(lay[s['L'][t[0]*2]]))
        w=np.array(s['walk']).reshape(NG,NG)*.05; r=np.array(s['drive']).reshape(NG,NG)*.05
        for a in range(0,NG-1):
            for b in range(0,NG-1):
                x,z=ox-C/2+b*GR,oz-C/2+a*GR
                if abs(x-cx)>sz or abs(z-cz)>sz: continue
                u,v=f(x,z); dr.point((u,v),fill=(0,255,0) if r[a,b]>.9 else (0,170,255) if w[a,b]>.75 else (255,40,40)); 
                if w[a,b]<=.3: dr.rectangle((u-1,v-1,u+1,v+1),fill=(255,40,40))
        for h in s['homes']: u,v=f(h[0],h[1]); dr.text((u,v),'HOME %s'%h[3],fill=(255,255,0)); dr.line((u,v,u+np.sin(h[2])*4*k,v+np.cos(h[2])*4*k),fill=(255,255,0))
        for t in s['t']:
            if abs(t[1]-cx)<sz and abs(t[2]-cz)<sz and ('car' in t[0]): u,v=f(t[1],t[2]); dr.text((u,v),'CAR',fill=(255,120,255))
    st=5 if sz>16 else 2
    for g in np.arange(np.ceil((cx-sz)/st)*st,cx+sz,st): dr.line((f(g,cz-sz),f(g,cz+sz)),fill=(255,255,120) if g%10==0 else (140,140,90)); dr.text((f(g,0)[0]+2,2),'%g'%g,fill=(255,255,255))
    for g in np.arange(np.ceil((cz-sz)/st)*st,cz+sz,st): dr.line((f(cx-sz,g),f(cx+sz,g)),fill=(255,255,120) if g%10==0 else (140,140,90)); dr.text((2,f(0,g)[1]+2),'%g'%g,fill=(255,255,255))
    sh.paste(im,(q*W,0))
sh.save(S+'/scw/v.png')
