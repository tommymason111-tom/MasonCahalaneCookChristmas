from lib import *; import json
Z=1.6; rng=np.random.default_rng(5); im=cv2.imread(PH+'max.jpg'); g=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)/255; H,W=g.shape; s=lambda a,r:cv2.GaussianBlur(a,(0,0),r); yy,xx=np.mgrid[0:H,0:W]
HEAD=[(128,548),(96,520),(66,490),(50,450),(48,400),(56,345),(76,308),(104,290),(98,272),(130,250),(150,222),(176,200),(200,178),(232,150),(252,128),(290,118),(330,108),(372,120),(410,132),(440,150),(470,170),(520,205),(556,240),(584,290),(602,340),(608,390),(612,430),(604,462),(584,480),(560,492),(548,470),(540,520),(520,556),(490,580),(440,586),(390,582),(350,590),(300,588),(250,584),(200,580),(160,562)]
BODY=[(330,112),(352,88),(390,76),(430,76),(470,92),(505,130),(530,170),(545,215),(584,290),(560,492),(574,520),(568,580),(552,640),(528,690),(510,715),(486,748),(462,764),(430,752),(404,722),(385,690),(362,695),(330,672),(304,668),(290,712),(262,740),(226,760),(180,764),(150,744),(146,712),(160,660),(156,610),(140,552)]
head=poly((H,W),HEAD); body=poly((H,W),BODY)&~head; every=head|body
EYES=[(217,407,26,30),(405,385,38,34)]; eye=np.zeros((H,W),bool)
for x,y,a,b in EYES: eye|=((xx-x)/a)**2+((yy-y)/b)**2<1
nose=poly((H,W),nums('274 478 280 462 296 454 312 451 330 453 344 462 351 480 340 498 332 514 318 521 300 520 288 508 280 496')); mth=poly((H,W),nums('280 560 292 550 306 540 336 536 362 538 378 552 366 566 334 572 300 570'))
hi=np.clip(s(g,1.1)-s(g,4.5),0,None); hi/=np.percentile(hi[every],97); base=s(g,40); t=g/base*.55; tn=np.clip((s(g,2.5)-.24)/.52,0,1)
w=np.clip(hi,0,1.15)*(.35+.65*tn)*every; w[body]*=.62; keep=~cv2.dilate((eye|nose|mth).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))).astype(bool); w*=keep
# (the white blaze up between his eyes, and the white over his nose: him all over)
bl=np.exp(-(((xx-292+(yy-250)*.02)/(8+np.clip(350-yy,0,140)*.17))**2))*((yy>205)&(yy<352)); w*=1-bl*.85; w*=1+.55*np.exp(-(((xx-312)/40)**2+((yy-428)/20)**2)); w*=1+.45*((yy>440)&(yy<610)&(xx>150)&(xx<520)); w*=1-np.exp(-((((xx-312)/36)**2+((yy-430)/22)**2)**2)); 
# (his chest and legs: soft in the photograph, so looked at a bit wider)
hb=np.clip(s(g,1.8)-s(g,9),0,None); hb/=np.percentile(hb[body&keep],96); w=np.where(body,np.clip(hb,0,1.1)*np.clip(.55+.45*tn,0,1)*.62*keep,w)

G2=np.where(body,s(g,3.2),s(g,2.0))*255; gx,gy=nd.sobel(G2,1),nd.sobel(G2,0); r=5; J=[s(q,r) for q in (gx*gx,gy*gy,gx*gy)]; th=.5*np.arctan2(2*J[2],J[0]-J[1])+np.pi/2; dx,dy=np.cos(th),np.sin(th)
out=[]; add=lambda x,y,b:out.append((int(round(x*Z)),int(round(y*Z)),int(np.clip(b*35,0,35))))
# strand by strand, the way his hair lies
taken=np.zeros((H,W),bool); ST=3.3; n=0; NN={0:3100,1:0}; got={0:0,1:0}
ordr=lambda m,k:np.argsort(-((w+rng.random(w.shape)*.10*(w>0))*m).ravel())[:k]
for q in np.concatenate([ordr(head,80000),ordr(body,60000)]):
    y,x=divmod(int(q),W); wh=0 if head[y,x] else 1
    if got[wh]>=NN[wh]: continue
    if taken[y,x] or w[y,x]<.06: continue
    pts=[(float(x),float(y))]; LEN=9 if head[y,x] else 7
    for way in (1,-1):
        px,py,vx,vy=float(x),float(y),way*dx[y,x],way*dy[y,x]
        for i in range(LEN):
            ix,iy=int(round(px)),int(round(py)); ux,uy=dx[iy,ix],dy[iy,ix]; k=1 if ux*vx+uy*vy>=0 else -1; vx,vy=.5*vx+.5*k*ux,.5*vy+.5*k*uy; l=np.hypot(vx,vy) or 1; vx/=l; vy/=l; px+=vx*ST; py+=vy*ST; ix,iy=int(round(px)),int(round(py))
            if not(4<=ix<W-4 and 4<=iy<H-4) or not every[iy,ix] or not keep[iy,ix] or taken[iy,ix] or w[iy,ix]<=.004: break
            pts.append((px,py)) if way>0 else pts.insert(0,(px,py))
    if len(pts)<4: continue
    gp=3 if head[y,x] else 5
    for px,py in pts: ix,iy=int(px),int(py); taken[max(0,iy-gp):iy+gp+1,max(0,ix-gp):ix+gp+1]=True
    L=len(pts); top=min(1,w[y,x]/.9)
    for i,(px,py) in enumerate(pts): e=np.sin(np.pi*(i+.7)/(L+.4))**.6; tl=np.clip(tn[int(py),int(px)],0,1); add(px,py,(.10+.80*(.3+.7*top)*(.35+.65*tl))*e*(.72+.28*rng.random())*(1 if head[int(py),int(px)] else .7))
    n+=1; got[wh]+=len(pts)
nf=len(out)
occ=np.zeros((H,W),bool)
for q in out: occ[min(H-1,int(q[1]/Z)),min(W-1,int(q[0]/Z))]=True
def hair(P,b,st=3.2,gp=2,mask=None):
    C,e=along(bend(P),st)
    for (x,y),k in zip(C,e):
        iy,ix=int(y),int(x)
        if not(0<=iy<H and 0<=ix<W) or occ[max(0,iy-gp):iy+gp+1,max(0,ix-gp):ix+gp+1].any() or (mask is not None and not mask[iy,ix]): continue
        occ[iy,ix]=True; add(x,y,b*(.35+.65*np.sin(np.pi*(.1+.8*k)))*(.72+.28*rng.random()))
# the white blaze: up from between his eyes, spreading as it goes
for i in rng.permutation(60):
    k=(i+.5)/60*2-1; y0=348-34*abs(k)-rng.random()*18; x0=292+k*(5+(350-y0)*.12); y1=196+22*rng.random()+16*abs(k); x1=288+k*(44+6*rng.random()); a=rng.random()**.8*.62; b=min(1,a+.38+.25*rng.random()); L=lambda q:(x0+(x1-x0)*q**1.25,y0+(y1-y0)*q); hair([L(a),L((a+b)/2),L(b)],.92-.3*abs(k),3.2)
# the white tuft over his nose, up and out
for i in range(21):
    a=np.radians(166-i*7.6+rng.normal(0,2)); r0,r1=7+3*rng.random(),36+12*rng.random(); c=(312,452); d=np.array([np.cos(a),-np.sin(a)*.92]); s0=np.array([c[0]+d[0]*24,c[1]+d[1]*2.5]); p=lambda q:tuple(s0+d*(q-6)+np.array([0,(q/40)**2*5*abs(d[0])])); hair([p(r0),p((r0+r1)/2),p(r1)],.9,3,1)
el=lambda x,y,a,b,t=0,u=0,v=360,m=40:' '.join(f'{x+a*np.cos(q)*np.cos(t)-b*np.sin(q)*np.sin(t):.1f} {y+a*np.cos(q)*np.sin(t)+b*np.sin(q)*np.cos(t):.1f}' for q in np.radians(np.linspace(u,v,m)))
LN=[ # his eyes: big and round, looking two ways at once
 [.95,2.6,.65,el(217,408,22,27,-.1)],[.55,3,.3,el(219,408,14.5,17,-.1)],[.95,2.6,.65,el(410,384,32,30,.1)],[.55,3,.3,el(413,386,19,19)],[.6,3,.25,'186 420 184 400 190 384 202 374 218 370 232 376 242 390'],[.6,3,.25,'366 398 364 376 374 358 392 346 414 343 434 350 448 366 452 388'],
 # nose
 [.8,2.7,.45,'276 480 282 464 298 455 314 452 332 455 346 464 351 481 341 498 332 514 318 521 300 519 288 508 280 496 276 480'],[.7,2.8,.4,'284 490 286 480 294 475 302 480 303 490 298 498'],[.7,2.8,.4,'344 488 340 478 332 474 324 480 322 490 328 498'],[.45,3,.2,'312 494 313 508 316 520'],[.55,3,.2,'298 468 306 463 318 463 328 467'],
 # mouth: the parting down the middle, the lips, the tip of his tongue
 [.7,2.8,.4,'318 522 320 530 322 538'],[.72,2.8,.35,'280 562 288 552 300 544 312 538 322 539 334 536 348 537 362 540 372 549 380 560'],[.6,3,.25,'288 566 304 571 324 574 344 572 362 567'],
]
RO=[[.8,2.6,.5,'306 545 311 555 321 563 333 565 345 562 354 554 361 543 348 539 335 541 320 539 306 545'],[.6,3,.3,'332 543 332 551 331 559']]
for b,st,_,q in LN:
    P,e=along(bend(nums(q)),st)
    for x,y in P: add(x,y,b*(.8+.2*rng.random()))
for x,y,a,b,k in [(219,408,13,15.5,.3),(413,386,17.5,17.5,.3)]:      # (the shine in them)
    D=stipple(np.where(((xx-x)/a)**2+((yy-y)/b)**2<1,1.,0.),np.full((H,W),4.6),rng,Z)
    for u,v in D: add(u,v,k*(.35+.65*np.clip((v-y)/b*.5+.5,0,1)))
D=stipple(np.where(nose,np.clip((476-yy)/20,0,1),0.),np.full((H,W),3.6),rng,Z)
for u,v in D: add(u,v,.28)
# his tail: a plume, up and over his back
# (his forehead, up and out from between his eyes, wherever it's so white the photograph shows no hairs; and his beard, under his mouth)
for i in range(420):
    x,y=rng.uniform(90,560),rng.uniform(118,330); a=np.arctan2(y-372,(x-292)*1.12); l=rng.uniform(20,38); d=np.array([np.cos(a),np.sin(a)]); iy,ix=int(y),int(x)
    if not head[iy,ix] or occ[max(0,iy-6):iy+7,max(0,ix-6):ix+7].any(): continue
    p=np.array([x,y]); hair([tuple(p-d*l/2),tuple(p),tuple(p+d*l/2+np.array([np.sign(x-292)*3,1.5]))],.5*np.clip(tn[iy,ix]*1.2,.4,1),3.3,3,head&keep)
for i in range(30):
    a=np.radians(168-i*5.4+rng.normal(0,2)); d=np.array([np.cos(a),np.sin(a)]); r0,r1=26+8*rng.random(),52+16*rng.random(); c=np.array([330,540]); f=np.array([1.35,1]); p=lambda q:tuple(c+d*f*q+np.array([0,(q/50)**2*6])); hair([p(r0),p((r0+r1)/2),p(r1)],.58,3.2,2,head|body)
# his chest and legs: long soft hair, falling; and his back behind him
from_=np.where(body,.25+.75*np.clip((s(g,4)-.2)/.5,0,1),0); cand=stipple(from_,np.full((H,W),25.0),rng,Z)
for x,y in cand:
    if y<300 and x<560: a=np.arctan2(y-250,x-420)+rng.normal(0,.12); l=rng.uniform(18,30); b=.42
    else:
        leg=-1 if x<330 else 1; mid=np.exp(-((x-335)/70)**2); a=np.radians(90-(x-335)/(5.5 if y<640 else 14)+rng.normal(0,7)); l=rng.uniform(20,38)*(1 if y<650 else .7); b=.40+.28*mid*(y<690)
        if y>705: a=np.radians(90-leg*rng.uniform(0,28)); l=rng.uniform(12,20)
    b*=(.45+.75*from_[int(y),int(x)])*rng.uniform(.7,1.5); d=np.array([np.cos(a),np.sin(a)]); n=np.array([-d[1],d[0]])*rng.normal(0,.10)*l; p=np.array([x,y]); 
    for e in (-1,0,1):      # (in locks: three or four hairs together, coming to a point)
        o=n/np.hypot(*n)*e*6.5 if np.hypot(*n)>0 else 0; q0=p+o; q1=p+d*l*1.15; hair([tuple(q0),tuple((q0+q1)/2+n*1.6+o*.35),tuple(q1+o*.12)],b*(1 if e else .8)*1.15,3.3,2,body)
SP=bend([(494,132),(503,98),(496,62),(470,38),(436,32),(406,46),(392,72)]); SPP,_=along(SP,1)
for i in range(64):
    k=rng.random()*.93; j=int(k*(len(SPP)-8)); p=SPP[j]; t=SPP[j+6]-p; t/=np.hypot(*t); side=1 if rng.random()<.62 else -1; an=side*np.radians(rng.uniform(8,34)); d=np.array([t[0]*np.cos(an)-t[1]*np.sin(an),t[0]*np.sin(an)+t[1]*np.cos(an)]); l=rng.uniform(26,50)*(1-.25*k); dr=np.array([0,l*.34]); hair([tuple(p),tuple(p+d*l*.5+dr*.2),tuple(p+d*l+dr)],.66,3.3,1)
hair([tuple(q) for q in SPP[::12]],.85,3)
for q in ('178 732 185 746 183 761','208 733 216 746 214 760','232 730 240 742 240 754','436 732 444 746 442 758','462 734 469 748 467 761','488 726 495 738 494 748'): hair(nums(q),.95,2.6,0)
seen=set(); L=[]
for q in out:
    if q[:2] in seen or not(0<=q[0]<1296 and 0<=q[1]<1296): continue
    seen.add(q[:2]); L.append(q)
f=lambda q:' '.join(f'{v*Z:g}' for p in nums(q) for v in p)
short=lambda q:' '.join(f'{round(v*Z):g}' for p in along(bend(nums(q)),9)[0] for v in p)
json.dump(dict(fur=enc(L),lines=[[l,short(q) if len(nums(q))>30 else f(q)] for b,_,l,q in LN],rose=[[l,f(q)] for b,_,l,q in RO]),open('max.json','w')); print('max',len(L),'dots',n,'strands',nf)
