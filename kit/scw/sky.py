# what it'll look like: numpy version of the shader
import sys, json; sys.path.append(sys.argv[1]+'/scw/py')
import numpy as np, cv2
from PIL import Image, ImageDraw
S=sys.argv[1]; D=np.array(Image.open(S+'/t/xpark/assets/stars/dogs.webp').convert('RGBA')).astype(np.float32)/255
W,H=1300,900; C=json.load(open(S+'/scw/dogs.json')); sc=640.0; cx,cy=W/2,H/2+10
yy,xx=np.mgrid[0:H,0:W]; r=np.hypot((xx-cx)/(1.05*sc),(yy-cy)/(0.8*sc)); day=np.array([.45,.68,.92]); nt=np.array([.035,.06,.17])+np.array([.10,.10,.17])*((yy/H)[...,None]**2); A=(1-np.clip((r-.45)/.5,0,1)**2*(3-2*np.clip((r-.45)/.5,0,1)))[...,None]*.95; I=day*(1-A)+nt*A
def P(d,x,y): q=C[d]; return cx+(q['x']+(x-330)*q['s'])*sc, cy-(q['y']+(q['base']-y)*q['s'])*sc
def quad(cell,pts):
    global I
    src=np.float32([[0,0],[1,0],[1,1],[0,1]]); x0,y0,x1,y1=cell; s=np.float32([[x0,y0],[x1,y0],[x1,y1],[x0,y1]]); M=cv2.getPerspectiveTransform(s,np.float32(pts)); q=D.copy(); m=np.zeros_like(q); m[y0:y1,x0:x1]=q[y0:y1,x0:x1]; o=cv2.warpPerspective(m,M,(W,H),flags=cv2.INTER_LINEAR); I=I*(1-.75*o[...,3:]*A)+o[...,:3]*A*.95
for i,d in enumerate(('max','archie')):
    t=C[d]['tail']; L=t['size']; x,y=t['at']; ox,oy=t['root']; X0=x-ox/512*L; Y0=y-oy/512*L; quad((768,i*256,1024,i*256+256),[P(d,X0,Y0),P(d,X0+L,Y0),P(d,X0+L,Y0+L),P(d,X0,Y0+L)]); quad((i*384,0,i*384+384,512),[P(d,0,0),P(d,660,0),P(d,660,880),P(d,0,880)])
G=np.zeros((H,W,3),np.float32)
def star(x,y,s,c=(1,1,1)):
    global G
    R=int(s*7)+3; x0,y0=int(x)-R,int(y)-R; Y,X=np.mgrid[y0:y0+2*R,x0:x0+2*R]; ok=(X>=0)&(X<W)&(Y>=0)&(Y<H); q=np.hypot(X-x,Y-y)/s; v=np.exp(-q*q*1.2)*1.4+.22/(1+q*q*1.2)*np.clip(1-q/7,0,1)+ (np.exp(-np.abs(X-x)/s*3)*np.exp(-np.abs(Y-y)/s*.55)+np.exp(-np.abs(Y-y)/s*3)*np.exp(-np.abs(X-x)/s*.55))*.35*(s>4); np.add.at(G,(Y[ok],X[ok]),v[ok][:,None]*np.array(c))
rg=np.random.default_rng(3)
for i in range(260):
    x,y=rg.uniform(0,W),rg.uniform(0,H); star(x,y,rg.uniform(.7,1.6),np.array([.8,.9,1])*rg.uniform(.3,.9))
ln=Image.new('L',(W*2,H*2)); dr=ImageDraw.Draw(ln)
for d in ('max','archie'):
    q=C[d]; pts=q['stars']+q['tail']['stars']
    for a,b in q['lines']+[[len(q['stars'])+k,len(q['stars'])+k+1] if k>=0 else [q['tail']['from'],len(q['stars'])] for k in range(-1,len(q['tail']['stars'])-1)]:
        A1,B1=np.array(P(d,*pts[a][:2])),np.array(P(d,*pts[b][:2])); v=B1-A1; l=np.hypot(*v); v/=l; dr.line([tuple((A1+v*7)*2),tuple((B1-v*7)*2)],fill=150,width=3)
    for p in pts: star(*P(d,*p[:2]),p[2],p[3] if len(p)>3 else (1,1,1))
l=np.array(ln.resize((W,H),Image.LANCZOS)).astype(np.float32)/255; l=l+cv2.GaussianBlur(l,(0,0),3)*.8
I=I+(l[...,None]*np.array([.6,.8,1])*.8+G)*A; Image.fromarray((np.clip(I,0,1)*255).astype(np.uint8)).save(S+'/scw/v.png')
