exec(open('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/clubin/at.py').read())
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates
import sys
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'
A=np.asarray(Image.open(S+'/photos/club_bar.webp').convert('RGB')).astype('f4')
def proj(p):
    d,r=axes(); v=np.asarray(p,float)-np.array([0,C['h'],0]); a=v@r; b=v[...,1]; c=v@d; t=np.radians(C['pitch']); b,c=b*np.cos(t)-c*np.sin(t), c*np.cos(t)+b*np.sin(t); a,b=a/c,b/c; ro=np.radians(C['roll']); a,b=a*np.cos(ro)-b*np.sin(ro), b*np.cos(ro)+a*np.sin(ro); return 1000+a*C['f'], 666.5-b*C['f'], c
def flat(y,u0,u1,w0,w1,ppm):
    U,W=np.meshgrid(np.arange(u0,u1,1/ppm),np.arange(w1,w0,-1/ppm)); x,yy,c=proj(np.stack([U,np.full_like(U,y),W],-1)); o=np.stack([map_coordinates(A[...,k],[yy,x],order=1,cval=0) for k in range(3)],-1); o[(c<.1)|(x<0)|(x>1999)|(yy<0)|(yy>1332)]=(60,0,60); return Image.fromarray(o.astype('u1'))
if __name__=='__main__':
    print(proj(np.array([[.7,.75,.63]])), on(1040,1300,y=.75))
    a=flat(.75,.5,1.6,.45,2.2,560); b=flat(.75,2.2,5.2,.3,2.2,330); c=flat(.02,1.2,5.0,-.6,3.4,250); 
    for im,(u0,u1,w0,w1,p) in ((a,(.5,1.6,.45,2.2,560)),(b,(2.2,5.2,.3,2.2,330)),(c,(1.2,5,-.6,3.4,250))):
        d=ImageDraw.Draw(im); st=.1 if p>500 else .5
        for i in range(-50,200):
            v=i*st
            if u0<=v<=u1: x=(v-u0)*p; d.line([(x,0),(x,8)],fill=(255,0,0)); d.text((x+2,8),'%.1f'%v,fill=(255,0,0))
            if w0<=v<=w1: y=(w1-v)*p; d.line([(0,y),(8,y)],fill=(255,0,0)); d.text((10,y-5),'%.1f'%v,fill=(255,0,0))
    H=max(a.height,b.height+c.height); s=Image.new('RGB',(a.width+max(b.width,c.width)+10,H)); s.paste(a,(0,0)); s.paste(b,(a.width+10,0)); s.paste(c,(a.width+10,b.height+4)); s.save('rect.png'); print(s.size)
