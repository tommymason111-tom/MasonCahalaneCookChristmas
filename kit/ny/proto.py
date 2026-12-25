import numpy as np, sys
from PIL import Image
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/'
lin=lambda s: np.where(s<=.04045,s/12.92,((s+.055)/1.055)**2.4)
srgb=lambda l: np.where(l<=.0031308,l*12.92,1.055*np.clip(l,1e-9,None)**(1/2.4)-.055)
hx=lambda h: lin(np.array([int(h[i:i+2],16)/255 for i in (1,3,5)]))
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,k:a*(1-k)+b*k
tw=lin(np.asarray(Image.open(R+'t/night/assets/light/tewkes_sky.webp').convert('RGB').resize((2048,426)),float)/255)
sbp=[p for p in __import__('glob').glob(R+'t/night/assets/park/*loud*')][0]
sb=np.asarray(Image.open(sbp).convert('RGBA'),float)/255; sb=np.concatenate([lin(sb[...,:3]),sb[...,3:]],2)
# t: name: zenith, mid, horizon, low, glow(colour, how strong), glow spread, belt, cloud lit, cloud shade, cloud amount, sun el
K={
'day':   dict(Z='#3f74b4',M='#7fb0dc',H='#dfe6ea',G=(1.0,.80,.52,.25),B=(0,0,0),L='#ffffff',D='#b9c6d6',A=1.0,E=23.5),
'gold':  dict(Z='#3a66a4',M='#8fa9c4',H='#f2cf9c',G=(1.0,.62,.24,.75),B=(.03,.01,.0),L='#ffe6bd',D='#a49bb0',A=1.0,E=11),
'sunset':dict(Z='#2b4a86',M='#7d7ca6',H='#f0a374',G=(1.0,.42,.10,1.0),B=(.06,.015,.03),L='#ffb27c',D='#7a688e',A=1.0,E=1.5),
'after': dict(Z='#1b2f62',M='#4d5488',H='#d08474',G=(.9,.32,.10,.7),B=(.05,.015,.035),L='#e08a86',D='#4c4a78',A=.95,E=-4),
'dusk':  dict(Z='#111f49',M='#273c72',H='#6d6590',G=(.45,.20,.12,.5),B=(.01,.004,.012),L='#5c5c92',D='#2a3462',A=.85,E=-9),
'night': dict(Z='#0a1433',M='#13244f',H='#2b4272',G=(.0,.0,.0,0),B=(0,0,0),L='#41578c',D='#1a2a56',A=.7,E=-30),
'dawn':  dict(Z='#2a4580',M='#7f86b4',H='#f2b9a4',G=(1.0,.55,.32,.7),B=(.05,.015,.035),L='#ffc4b4',D='#6f6c98',A=.95,E=2),
}
def sky(d,place,k,moonk=0):
    c=K[k]; h=d[...,1]; Z,M,H=hx(c['Z']),hx(c['M']),hx(c['H'])
    v=lambda x:x[...,None]
    col=mix(mix(H,M,v(ss(-.02,.26,h))),Z,v(ss(.12,.85,h)))
    az0=np.radians(-138) if place=='tw' else np.arctan2(.56,-.80)
    sd=np.array([np.sin(az0),0,np.cos(az0)]); hz=np.sqrt(np.clip(1-h*h,1e-6,1)); ca=(d[...,0]*sd[0]+d[...,2]*sd[2])/hz
    side=.5+.5*ca; low=np.exp(-np.clip(h,0,1)*5.5)
    g=np.array(c['G'][:3]); gw=c['G'][3]
    col=mix(col,g,v(gw*low*side**3*.8))
    col=col+v((1-side)**2*np.exp(-((h-.17)/.10)**2))*np.array(c['B'])*2
    e=np.radians(c['E']); s=sd*np.cos(e)+np.array([0,np.sin(e),0]); sdot=np.clip((d*s).sum(-1),0,1)
    # clouds
    if place=='tw':
        u=np.arctan2(d[...,0],d[...,2])/2/np.pi%1; vv=np.clip((np.arcsin(h)+.1047198)*.5968310,0,1)**.7692308
        m=np.array([-.62,.40,-.68]); m/=np.linalg.norm(m); an=np.degrees(np.arccos(np.clip((d*m).sum(-1),-1,1))); el=np.degrees(np.arcsin(h))
        w0=.36+.6*np.exp(-np.clip(an-9,0,99)/14); w1=.25+.8*np.exp(-np.clip(el,0,90)/9); w=np.minimum(np.maximum(w0,w1),.97)
        t=samp(tw,u,1-vv); l=t@np.array([.27,.6,.13]); a=ss(.22,.80,(t[...,0]/np.maximum(t[...,2],1e-3)-w)/(1-w))*ss(.92,.80,w0)*ss(.01,.09,h); shade=ss(.42,1.0,l)
    else:
        u=np.arctan2(d[...,2],-d[...,0])/2/np.pi%1; vv=1-np.arccos(np.clip(h,-1,1))/(.52*np.pi)
        t=samp(sb,u,1-np.clip(vv,0,1)); a=t[...,3]*(vv>0); l=t[...,:3]@np.array([.3,.6,.1]); shade=ss(.3,1.0,l)
        m=np.array([.56,.41,-.80]); m/=np.linalg.norm(m)
    a=a*c['A']
    near=side**3*np.exp(-np.clip(h,0,1)*1.6); lit=mix(hx(c['L']),g*1.15+.05,v(c['G'][3]*.55*near)); cl=mix(hx(c['D']),lit,v(np.clip(shade*(.55+.45*side)+.25*near*c['G'][3],0,1)))
    hzk=np.exp(-np.clip(h,0,1)*9); cl=mix(cl,col,v(.65*hzk))
    col=mix(col,cl,v(a))
    # the sun
    if c['E']>-6:
        r=np.degrees(np.arccos(np.clip(sdot,0,1))); disc=ss(1.25,.9,r) if False else 1-ss(.9,1.25,r); halo=np.exp(-r/3.2)*.55+np.exp(-r/11)*.22
        sc=np.array([1,.86,.62]) if c['E']>5 else np.array([1,.62,.30]); vis=ss(-3,1,c['E'])
        col=col*(1-v(disc*vis))+v(disc*vis)*np.array([1,.93,.78])+v(halo*vis*(1-disc))*sc
    if k=='night':
        r=np.degrees(np.arccos(np.clip((d*m).sum(-1),0,1))); disc=1-ss(1.05,1.2,r); halo=np.exp(-r/2.2)*.20+np.exp(-r/9)*.07
        col=col*(1-v(disc))+v(disc)*np.array([.93,.95,.98])+v(halo*(1-disc))*np.array([.55,.68,1.0])
    return col
def samp(im,u,v):
    H,W=im.shape[:2]; x=u*W-.5; y=np.clip(v*H-.5,0,H-1.001); x0=np.floor(x).astype(int); y0=np.floor(y).astype(int); fx=(x-x0)[...,None]; fy=(y-y0)[...,None]
    g=lambda i,j:im[np.clip(j,0,H-1),i%W]
    return (g(x0,y0)*(1-fx)+g(x0+1,y0)*fx)*(1-fy)+(g(x0,y0+1)*(1-fx)+g(x0+1,y0+1)*fx)*fy
def view(az,el,fov,w,h):
    f=np.array([np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)]); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); t=np.tan(np.radians(fov/2))
    X,Y=np.meshgrid((np.arange(w)+.5)/w*2-1,1-(np.arange(h)+.5)/h*2); d=f+X[...,None]*r*t*w/h+Y[...,None]*u*t; return d/np.linalg.norm(d,axis=-1,keepdims=True)
if __name__=='__main__':
    place=sys.argv[1]; az=np.radians(float(sys.argv[2])); ks=sys.argv[3].split(',') if len(sys.argv)>3 else list(K); W,H=520,330; out=Image.new('RGB',(W*3,H*((len(ks)+2)//3)))
    d=view(az,np.radians(24),75,W,H)
    for i,k in enumerate(ks):
        c=sky(d,place,k); out.paste(Image.fromarray((srgb(np.clip(c,0,1))*255).astype('uint8')),(i%3*W,i//3*H))
    out.save(R+f'ny/p_{place}_{sys.argv[2]}.jpg',quality=92)
