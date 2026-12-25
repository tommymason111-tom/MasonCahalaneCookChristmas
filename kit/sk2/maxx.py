from lib import *; import json
Z=2; rng=np.random.default_rng(5); im=cv2.imread(PH+'max.jpg'); g=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)/255; H,W=g.shape; s=lambda a,r:cv2.GaussianBlur(a,(0,0),r); yy,xx=np.mgrid[0:H,0:W]
HEAD=[(128,548),(96,520),(66,490),(50,450),(48,400),(56,345),(76,308),(104,290),(98,272),(130,250),(150,222),(176,200),(200,178),(232,150),(252,128),(290,118),(330,108),(372,120),(410,132),(440,150),(470,170),(520,205),(556,240),(584,290),(602,340),(608,390),(612,430),(604,462),(584,480),(560,492),(548,470),(540,520),(520,556),(490,580),(440,586),(390,582),(350,590),(300,588),(250,584),(200,580),(160,562)]
BODY=[(330,112),(352,88),(390,76),(430,76),(470,92),(505,130),(530,170),(545,215),(584,290),(560,492),(574,520),(568,580),(552,640),(528,690),(510,715),(486,748),(462,764),(430,752),(404,722),(385,690),(362,695),(330,672),(304,668),(290,712),(262,740),(226,760),(180,764),(150,744),(146,712),(160,660),(156,610),(140,552)]
head=poly((H,W),HEAD); body=poly((H,W),BODY)&~head; every=head|body
EYES=[(217,407,26,30),(405,385,38,34)]; eye=np.zeros((H,W),bool)
for x,y,a,b in EYES: eye|=((xx-x)/a)**2+((yy-y)/b)**2<1
nose=poly((H,W),nums('274 478 280 462 296 454 312 451 330 453 344 462 351 480 340 498 332 514 318 521 300 520 288 508 280 496')); mth=poly((H,W),nums('280 560 292 550 306 540 336 536 362 538 378 552 366 566 334 572 300 570'))
hi=np.clip(s(g,1.1)-s(g,4.5),0,None); hi/=np.percentile(hi[every],97); base=s(g,40); t=g/base*.55; tn=np.clip((s(g,2.5)-.24)/.52,0,1)
w=np.clip(hi,0,1.15)*(.35+.65*tn)*every; w[body]*=.62; keep=~cv2.dilate((eye|nose|mth).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))).astype(bool); w*=keep
# (the white blaze up between his eyes, and the white over his nose: him all over)
bl=np.exp(-(((xx-292+(yy-250)*.02)/(8+np.clip(350-yy,0,140)*.17))**2))*((yy>205)&(yy<352)); w*=1+.7*bl; w*=1+.55*np.exp(-(((xx-312)/40)**2+((yy-428)/20)**2)); 
G2=s(g,2.0)*255; gx,gy=nd.sobel(G2,1),nd.sobel(G2,0); r=4; J=[s(q,r) for q in (gx*gx,gy*gy,gx*gy)]; th=.5*np.arctan2(2*J[2],J[0]-J[1])+np.pi/2; dx,dy=np.cos(th),np.sin(th)
out=[]; add=lambda x,y,b:out.append((int(round(x*Z)),int(round(y*Z)),int(np.clip(b*35,0,35))))
# strand by strand, the way his hair lies
taken=np.zeros((H,W),bool); order=np.argsort(-(w+rng.random(w.shape)*.10*(w>0)).ravel())[:90000]; N=int(sys.argv[1]) if len(sys.argv)>1 else 3600; ST=3.3; n=0
for q in order:
    y,x=divmod(int(q),W)
    if taken[y,x] or w[y,x]<.06: continue
    pts=[(float(x),float(y))]; LEN=9 if head[y,x] else 6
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
    n+=1
    if len(out)>=N: break
nf=len(out)
el=lambda x,y,a,b,t=0,u=0,v=360,m=40:' '.join(f'{x+a*np.cos(q)*np.cos(t)-b*np.sin(q)*np.sin(t):.1f} {y+a*np.cos(q)*np.sin(t)+b*np.sin(q)*np.cos(t):.1f}' for q in np.radians(np.linspace(u,v,m)))
LN=[ # his eyes: big and round, looking two ways at once
 [1,2.6,.8,el(217,408,22,27,-.1)],[.55,3,.3,el(219,408,14.5,17,-.1)],[1,2.6,.8,el(410,384,32,30,.1)],[.55,3,.3,el(413,386,19,19)],[.6,3,.25,'186 420 184 400 190 384 202 374 218 370 232 376 242 390'],[.6,3,.25,'366 398 364 376 374 358 392 346 414 343 434 350 448 366 452 388'],
 # nose
 [1,2.6,.75,'276 480 282 464 298 455 314 452 332 455 346 464 351 481 341 498 332 514 318 521 300 519 288 508 280 496 276 480'],[.7,2.8,.4,'284 490 286 480 294 475 302 480 303 490 298 498'],[.7,2.8,.4,'344 488 340 478 332 474 324 480 322 490 328 498'],[.45,3,.2,'312 494 313 508 316 520'],[.55,3,.2,'298 468 306 463 318 463 328 467'],
 # mouth: the parting down the middle, the lips, the tip of his tongue
 [.7,2.8,.4,'318 522 320 530 322 538'],[.9,2.7,.55,'280 562 288 552 300 544 312 538 322 539 334 536 348 537 362 540 372 549 380 560'],[.6,3,.25,'288 566 304 571 324 574 344 572 362 567'],
]
RO=[[1,2.4,.7,'306 545 311 555 321 563 333 565 345 562 354 554 361 543 348 539 335 541 320 539 306 545'],[.6,3,.3,'332 543 332 551 331 559']]
for b,st,_,q in LN:
    P,e=along(bend(nums(q)),st)
    for x,y in P: add(x,y,b*(.8+.2*rng.random()))
for x,y,a,b,k in [(219,408,13,15.5,.3),(413,386,17.5,17.5,.3)]:      # (the shine in them)
    D=stipple(np.where(((xx-x)/a)**2+((yy-y)/b)**2<1,1.,0.),np.full((H,W),4.6),rng,Z)
    for u,v in D: add(u,v,k*(.35+.65*np.clip((v-y)/b*.5+.5,0,1)))
D=stipple(np.where(nose,np.clip((476-yy)/20,0,1),0.),np.full((H,W),3.6),rng,Z)
for u,v in D: add(u,v,.28)
# his tail: a plume, up and over his back
TAIL=[('468 112 474 78 470 48 448 30 420 32 402 50 398 74',8),('474 108 484 74 482 40 458 16 424 14 394 32 382 62 384 90',9),('480 112 496 78 498 40 474 6 432 -4 392 12 366 44 362 80',9),('486 118 508 86 516 48 500 14 470 -10',8),('492 124 520 98 534 62 526 30 508 6',7),('478 104 490 66 480 30 446 12 408 22 388 48',6),('472 110 480 70 470 38 440 22 412 40 396 66',6)]
for q,b in TAIL:
    P,e=along(bend(nums(q)),3.5)
    for (x,y),k in zip(P,e): add(x,y+34,b/11*(.45+.55*np.sin(np.pi*(.1+.8*k)))*(.7+.3*rng.random()))
seen=set(); L=[]
for q in out:
    if q[:2] in seen or not(0<=q[0]<1296 and 0<=q[1]<1296): continue
    seen.add(q[:2]); L.append(q)
f=lambda q:' '.join(f'{v*Z:g}' for p in nums(q) for v in p)
short=lambda q:' '.join(f'{round(v*Z):g}' for p in along(bend(nums(q)),9)[0] for v in p)
json.dump(dict(fur=enc(L),lines=[[l,short(q) if len(nums(q))>30 else f(q)] for b,_,l,q in LN],rose=[[l,f(q)] for b,_,l,q in RO]),open('max.json','w')); print('max',len(L),'dots',n,'strands',nf)
