from lib import *; import json
Z=2; rng=np.random.default_rng(11); im=cv2.imread(PH+'grandad.jpg'); g=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)[...,0].astype(np.float32)/255; H,W=g.shape
OUT='219 218 219 200 222 180 228 160 238 142 250 126 264 116 280 108 292 98 300 92 316 87 332 84 346 88 358 94 366 102 378 108 390 115 402 126 414 139 424 152 430 166 433 182 432 198 433 207'
HL='240 228 243 210 240 190 243 172 248 158 258 140 272 128 290 122 304 118 316 109 330 104 346 103 362 108 376 118 388 130 398 142 408 152 416 166 420 184 424 204 426 222'
EARL='240 224 232 221 222 220 213 225 210 235 212 247 217 258 224 272 230 285 235 297 241 298 246 292 249 290'
JAWR='428 268 429 282 424 300 418 316 412 332 409 350 407 368'
NECKL='249 292 250 304 253 318 256 334 259 350 260 360'
face=poly((H,W),nums(HL)+nums('427 240 428 268 429 282 424 300 418 316 412 332 409 350 406 372 398 392 372 402 350 400 330 380 300 366 260 358 256 334 250 304 249 292 246 262 241 240'))
earl=poly((H,W),nums(EARL+' 246 262 241 240')); earr=poly((H,W),nums('428 214 433 207 437 214 436 228 433 246 428 266 426 240'))
cl=cv2.createCLAHE(2.2,(6,6)).apply((g*255).astype(np.uint8)).astype(np.float32)/255; s=lambda a,r:cv2.GaussianBlur(a,(0,0),r)
base=s(g,46); t=0.55*(g/base*0.62)+0.45*cl; t=s(t,0.8); fine=np.clip((s(g,1.0)-s(g,5))*5,-.5,.5); t=t+fine
skin=face|earl|earr; lo,hi=np.percentile(t[skin],[8,97]); T=np.clip((t-lo)/(hi-lo),0,1); gl=s(g,1.1); lo,hi=np.percentile(gl[skin],[4,96]); gl=np.clip((gl-lo)/(hi-lo),0,1); T=np.clip(.44*gl+.64*T+.6*fine+.02,0,1); ck=lambda x,y,a,b,k:k*np.exp(-(((np.mgrid[0:H,0:W][1]-x)/a)**2+((np.mgrid[0:H,0:W][0]-y)/b)**2)); T=np.clip(T+ck(288,248,20,11,.34)+ck(398,246,16,13,.12)+ck(300,150,30,22,.12)+ck(344,340,22,10,.14),0,1)      # (his cheeks, lifted by the smile, a bit more than the shade lets you see)
# ---- the drawn lines:  [how bright 0..1, dots apart, how much of a line under it, points]
LN=[
 # eyes: the lids, the folds under them, the lines at the corners
 [.95,2.2,.6,'279 223 285 216 292 212 300 210 307 210 313 211.5 319 216 325 221'],[.2,3,0,'281 224 289 224 297 225 306 224.5 315 222.5 325 221'],[.42,2.8,.14,'284 231 291 234 298 235 306 234 314 231 321 228'],[.5,3,.2,'279 223 272 227 264 226 256 223'],[.42,3,.15,'276 229 268 232 260 233'],[.36,3,.1,'276 218 267 215 259 211'],
 [.95,2.2,.6,'366 214 371 208.5 378 205 386 203.5 393 204.5 400 207.5 405 212 410 218'],[.2,3,0,'367 215.5 375 217 384 217 393 216.5 401 215 407 215'],[.42,2.8,.14,'371 222 377 226.5 384 229.5 392 230.5 399 229 405 226'],[.5,3,.2,'410 218 415 222 420 228'],[.42,3,.15,'409 214 415 213 421 211'],
 [.42,3,.12,'287 207 295 204.5 304 204 313 205.5 321 209'],[.42,3,.12,'371 202 379 199 388 198 397 200'],
 # the frown lines, the nose
 [.4,3,.12,'344 184 343 190 344 195'],[.45,3,.15,'352 182 351 188 353 194'],
 [.62,2.6,.28,'325 237 321 243 321 250 325 256 331 259 338 257.5 345 258 351 261 358 262 364 261.5 370 257.5 376 257'],[.66,2.6,.3,'371 235 377 241 380 248 379.5 254 376 257'],[.5,3,.15,'341 206 340 216 337 226 333 235'],
 # the smile and the lines round it
 [.6,2.8,.26,'318 256 309 262 300 269 294 277 291 286 292 297 296 308 302 319'],[.6,2.8,.26,'382 252 389 261 397 270 402 279 404 289 402 300 397 311'],[.5,3,.2,'409 268 413 281 412 295 407 309 401 321'],[.42,3,.15,'275 258 270 270 270 284 274 298 281 312'],
 [.48,2.6,.16,'302 288 305 291 312 288 321 286.5 332 285 344 284 356 283 367 282.5 377 283.5 385 286 392 288'],[.8,2.3,.5,'302 288 306 293 312 298 320 301.5 331 303 344 302 356 300.5 368 299.5 378 296 387 291 393 286'],
 [.3,3,.08,'318 309 323 310 334 314 346 315 358 312 369 307 379 300'],[.35,3,.1,'320 281 333 279 341 276 348 278 354 276 366 277 378 280'],
 [.5,3,.2,'326 330 336 326 347 325 358 327 366 331'],[.42,2.9,.14,'315 348 324 356 336 361 349 363 362 360 373 354 381 345'],[.4,3,.12,'264 318 272 334 285 348 300 360 318 369'],[.36,3,.1,'284 326 295 343 309 356'],
 # ears, jaw, neck
 [.95,2.6,.7,EARL],[.5,3,.25,'225 229 219 234 219 244 223 256 229 268 234 281'],[.4,3,.15,'233 236 229 244 232 254 237 262'],[.9,2.6,.6,'433 207 437 213 437 225 435 239 432 253 428 268'],[.9,2.6,.6,JAWR],[.8,2.7,.5,NECKL],
 [.35,3,.1,'396 372 392 384 386 396'],
 # his collar and his jumper
 [.95,2.8,.7,'249 361 244 372 240 390 240 411 252 402 262 386 274 374 288 369 303 369 320 374 336 386 350 402'],[.6,3,.3,'249 361 262 358 280 361 300 366'],[.95,2.8,.7,'407 369 420 370 434 375 448 386 460 404 469 430 452 424 436 414 422 400 412 384 407 369'],
 [.7,3,.4,'253 404 268 408 290 409 320 408 350 405 378 408 402 414 424 420'],[.7,3,.4,'256 416 280 424 310 431 340 436 372 440 402 441 432 434'],[.5,3,.25,'402 441 415 452 425 462 431 448 434 435'],
 [.95,3,.7,'240 411 214 416 184 420 158 427 136 438 118 455 106 474'],[.95,3,.7,'469 430 496 432 522 436 546 444 568 458 586 477'],[.45,3.4,.2,'258 418 266 440 266 464 258 490 250 512'],[.45,3.4,.2,'452 430 484 440 516 456 542 476 560 500'],[.35,3.6,.1,'286 432 306 452 322 478 330 508'],[.35,3.6,.1,'396 446 392 470 394 494 400 516'],
]
near=np.full((H,W),9e9,np.float32); m=np.ones((H,W),np.uint8)
for b,_,_,q in LN: cv2.polylines(m,[np.round(bend(nums(q))*8).astype(np.int32)],False,0,1,cv2.LINE_8,3)
near=cv2.distanceTransform(m,cv2.DIST_L2,5)
out=[]; add=lambda x,y,b:out.append((int(round(x*Z)),int(round(y*Z)),int(np.clip(b*35,0,35))))
for b,st,_,q in LN:
    P,e=along(bend(nums(q)),st)
    for (x,y),k in zip(P,e): add(x,y,b*(.62+.38*np.sin(np.pi*(.08+.84*k))**.5)*(.86+.14*rng.random()))
yy0,xx0=np.mgrid[0:H,0:W]
# ---- the shading: where the light falls on his face
eye=poly((H,W),nums('281 223 287 215 297 211 308 211 316 214 324 221 315 222 306 224 297 224 288 223'))|poly((H,W),nums('367 215 373 208 382 204 391 205 400 209 407 215 400 215 392 216 383 216'))
mouth=poly((H,W),nums('306 291 321 287 344 284 367 283 384 286 391 288 384 292 377 296 368 299 343 301 330 302 319 301 311 297'))
teeth=poly((H,W),nums('313 291 324 288 340 286.5 356 285.5 370 285 379 287 376 292 368 295.5 350 296.5 332 298 320 297'))
hair=poly((H,W),nums(OUT)+nums(HL)[::-1]); brow=np.zeros((H,W),np.uint8)
tone=T**1.15*skin; tone[eye|mouth]=0; tone*=np.clip((near-.7)/1.3,0,1); tone[hair]=0; tone*=np.clip((400-np.mgrid[0:H,0:W][0])/40,0,1)
tone[tone<.05]=0; gap=1.95+3.9*(1-np.clip(tone,0,1))**1.2; D=stipple(tone,gap,rng,Z)
for x,y in D: v=tone[int(round(y)),int(round(x))]; add(x,y,.07+.60*v**1.45*(.8+.2*rng.random()))
nf=len(D)
up=bend(nums('311 291 318 289 328 288 340 287 352 286.2 364 285.6 374 286.2 381 288')); dn=bend(nums('314 294 321 297 331 298.4 343 297.6 355 296.4 366 295.4 374 293 380 290')); tt=[]
for r in range(5):
    P=up+(dn-up)*r/4; C,e=along(P,2.5,1.25*(r%2))
    for (x,y),k in zip(C,e): tt.append(1); add(x,y,(.50+.22*k)*np.sin(np.pi*(.12+.76*k))**.5)
for ex,ey,x0,x1 in ((303,217,283,322),(387.5,211,369,405)):      # (the whites, dim; the grey-blue of them dark, with a soft light low down in it)
    d=np.hypot(xx0-ex,(yy0-ey)); I=stipple(np.where(eye&(d>5.6)&(xx0>x0)&(xx0<x1),1.,0.),np.full((H,W),2.0),rng,Z)
    for x,y in I: add(x,y,.17)
    for q in np.radians(np.arange(20,161,28)): add(ex+4*np.cos(q),ey+3.4*np.sin(q),.22)
    for dx,dy,b in ((1.2,-2.2,.95),(2.6,-1.6,.5),(1.0,-.7,.4)): add(ex+dx,ey+dy,b)      # (just a glint)
# brows, hair by hair
def tuft(C,n,l,ang,b,sp):
    P,e=along(bend(nums(C)),.5)
    for i in range(n):
        k=(i+rng.random())/n; j=int(k*(len(P)-1)); x,y=P[j]+rng.normal(0,sp,2)*np.array([.6,1]); a=np.radians(ang[0]+(ang[1]-ang[0])*k+rng.normal(0,7))
        for q in range(int(l/1.9)+1): add(x+np.cos(a)*q*1.9,y-np.sin(a)*q*1.9,b*(1-.12*q)*(.8+.2*rng.random()))
tuft('326 200 318 197 308 196 298 197 288 201 279 206',34,6.5,(160,205),.6,1.5); tuft('362 196 370 193 379 189 389 186 398 185 406 187',34,6.5,(25,-15),.6,1.4)
# hair: short, brushed the way it lies
O,_=along(bend(nums(OUT)),1); I,_=along(bend(nums(HL)),1)
for i in range(150):
    k=(i+rng.random())/150; o=O[int(k*(len(O)-1))]; n=I[int(np.clip(k+rng.normal(0,.008),0,1)*(len(I)-1))]; f0=rng.random()*.45; l=rng.uniform(.4,.75); lean=np.array([-1,.15]) if k<.42 else np.array([1,.1]); 
    if .42<k<.62: lean=np.array([rng.normal(0,.6),-.2])
    P=[n+(o-n)*(f0+l*q/5)+lean*(q/5)**2*3.4 for q in range(6)]; C,e=along(np.array(P),2.4)
    for (x,y),q in zip(C,e): add(x,y,(.34+.4*np.sin(np.pi*(.15+.8*q)))*(.75+.25*rng.random()))
P,_=along(bend(nums(OUT)),2.7)
for x,y in P: x,y=np.array([x,y])+rng.normal(0,.5,2); add(x,y,.62+.25*rng.random())
# his jumper: the light along the folds
yy,xx=np.mgrid[0:H,0:W]; jum=poly((H,W),nums('240 414 214 419 184 423 158 430 136 441 118 458 105 477 94 501 90 530 610 530 602 506 588 482 568 462 546 448 522 440 496 436 469 434 434 440 425 466 402 446 340 440 280 428'))
j=s(g,2)-s(g,16); j=np.clip(j/np.percentile(j[jum],96),0,1)*jum*np.clip((528-yy)/90,0,1)*np.clip((near-2)/3,0,1); j[j<.22]=0; Dj=stipple(j,4.2+7*(1-j),rng,Z)
for x,y in Dj: add(x,y,.08+.34*j[int(y),int(x)])
col=poly((H,W),nums('249 362 262 359 285 363 302 367 288 369 272 374 262 386 252 402 241 410 241 390 245 372'))|poly((H,W),nums('408 370 422 371 436 376 449 388 460 405 468 428 452 423 436 413 422 399 412 383'))
c=np.where(col,.3+.7*np.clip((s(g,1.5)-.12)/.3,0,1),0)*np.clip((near-1.5)/1.5,0,1); Dc=stipple(c,np.full((H,W),4.4),rng,Z)
for x,y in Dc: add(x,y,.22)
seen=set(); L=[]
for q in out:
    if q[:2] in seen or not(0<=q[0]<1296 and 0<=q[1]<1296): continue
    seen.add(q[:2]); L.append(q)
f=lambda q:' '.join(f'{v*Z:g}' for p in nums(q) for v in p)
js=dict(fur=enc(L),lines=[[l,f(q)] for b,_,l,q in LN if l>=.1]); json.dump(js,open('gran.json','w')); print('grandad',len(L),'dots: face',nf,'teeth',len(tt),'jumper',len(Dj))
