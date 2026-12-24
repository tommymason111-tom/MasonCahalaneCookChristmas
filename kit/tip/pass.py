import sys, numpy as np
from PIL import Image, ImageFilter
src,out,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); cx=float(sys.argv[5]) if len(sys.argv)>5 else .5
im=Image.open(src).convert('RGB'); s=max(W/im.width,H/im.height); im=im.resize((round(im.width*s),round(im.height*s)),3); x=int((im.width-W)*cx); im=im.crop((x,(im.height-H)//2,x+W,(im.height-H)//2+H))
mips=[np.asarray(im,float)/255]+[np.asarray(im.filter(ImageFilter.GaussianBlur(.55*2**i)),float)/255 for i in range(1,5)]
asp=W/H; Y,X=np.mgrid[0:H,0:W]; u=(X+.5)/W; v=1-(Y+.5)/H
def tex(uu,vv,b,ch):
    def m(a): a=np.mod(a,2); return np.where(a>1,2-a,a)
    xi=np.clip((m(uu)*W).astype(int),0,W-1); yi=np.clip(((1-m(vv))*H).astype(int),0,H-1); b=np.clip(b,0,3.999); lo=b.astype(int) if hasattr(b,'astype') else int(b); f=b-lo
    M=np.stack([m_[:,:,ch] for m_ in mips]); return M[lo,yi,xi]*(1-f)+M[lo+1,yi,xi]*f
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def draw(K,T,lid=0):
    small=min(1,asp); kk=K*K; mx=.5+.09*np.sin(T*.31); my=.5+.07*np.sin(T*.23+1.7)
    px=(.5+(u-.5)*(1-.05*K)-mx)*asp; py=.5+(v-.5)*(1-.05*K)-my; r=np.hypot(px,py)/small
    a=(.10*K+.42*kk)*np.sin(T*.47)*np.exp(-r*r*3.2); c,s=np.cos(a),np.sin(a); px,py=px*c-py*s,px*s+py*c
    am=small*(.007*K+.020*kk); px=px+am*(np.sin(py/small*5+T*1.1)+.5*np.sin(py/small*11-T*.83)); py=py+am*(.8*np.sin(px/small*4.3-T*.91)+.4*np.sin(px/small*9+T*1.27))
    uu=mx+px/asp; vv=my+py; dx=u-.5; dy=v-.5; e=(dx*dx+dy*dy)*2; soft=K*(.35+1.9*e)*(.75+.45*np.sin(T*.71)); ca=(.016*K+.030*kk)*(.15+e); cx_,cy_=dx*ca,dy*ca
    C=np.stack([tex(uu+cx_,vv+cy_,soft,0),tex(uu,vv,soft,1),tex(uu-cx_,vv-cy_,soft,2)],-1)
    two=.46*ss(.16,.5,K); apart=.35+.65*(.5+.5*np.sin(T*.62)); gx=(.018+.062*K)*apart*np.cos(T*.21); gy=(.018+.062*K)*apart*.45*np.sin(T*.33)
    if two>.003:
        gx/=max(1,asp); gy*=small; G=np.stack([tex(uu+gx+cx_,vv+gy+cy_,soft+.5,0),tex(uu+gx,vv+gy,soft+.5,1),tex(uu+gx,vv+gy,soft+.5,2)],-1); C=C*(1-two)+G*two
    l=(C@np.array([.299,.587,.114]))[...,None]; C=l+(C-l)*(1+.22*K)
    w=(ss(.12,.95,e)*(.16+.30*K)*ss(0,.1,K)*(.8+.2*np.sin(T*1.3)))[...,None]; q=(.5+.5*np.sin(T*.4+dx*5))[...,None]; tint=np.array([1,.66,.34])*(1-q)+np.array([.95,.45,.52])*q; C=C*(1-w)+tint*(.25+.85*l)*w
    if lid>0: yy=np.abs(dy)*2+.16*dx*dx*4; C*=(1-.93*ss(1.06-.62*lid,1.30-.62*lid,yy))[...,None]
    im2=Image.fromarray((np.clip(C,0,1)*255).astype('uint8')); roll=(.03*K+.15*kk)*(np.sin(T*.53)+.35*np.sin(T*.91+1)); return im2,roll
rows=[]
for K in (.11,.42,1.0):
    rows.append([draw(K,T,1 if (K==1 and T==14.0) else 0)[0] for T in (2.5,7.0,14.0)])
G=Image.new('RGB',((W+6)*4,(H+6)*3))
for j,R in enumerate(rows):
    G.paste(im,(0,j*(H+6)))
    for i,p in enumerate(R): G.paste(p,((i+1)*(W+6),j*(H+6)))
G.save(out,quality=88)
