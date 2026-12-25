import json,re,math
from PIL import Image,ImageDraw
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; W=S+'/t/decor/'
H=json.load(open(S+'/decor/homes.json')); t=open(W+'js/levels/parkmap.js').read(); M=json.loads(t[t.index('export default')+15:].strip().rstrip(';'))
t=open(W+'js/levels/parkroads.js').read(); R=json.loads(t[t.index('export default')+15:].strip().rstrip(';'))
t=open(W+'js/levels/park_homes.js').read(); L=json.loads(re.sub(r',\s*\]',']',re.search(r'LIST = (\[.*?\n\]);/\*</homes>',t,re.S)[1])); D={h['id']:h for h in L}; K={}
for h in L: K.setdefault(h['key'],[]).append(h)
x0,z0,x1,z1=-320,-70,70,230; k=5; I=Image.new('RGB',(int((x1-x0)*k),int((z1-z0)*k)),(70,100,60)); d=ImageDraw.Draw(I); P=lambda x,z:((x-x0)*k,(z-z0)*k)
for a in R['areas']:
    p=a[1]; d.polygon([P(p[i],p[i+1]) for i in range(0,len(p),2)],outline=(200,200,120))
for e in R['edges']:
    A=[R['nodes'][e[0]]]+[e[4][i:i+2] for i in range(0,len(e[4]),2)]+[R['nodes'][e[1]]] if e[4] and e[4][:2]!=R['nodes'][e[0]] else [e[4][i:i+2] for i in range(0,len(e[4]),2)]
    d.line([P(*q) for q in A],fill=(120,120,125),width=int(e[3]*k))
out=[]
for h in H:
    x,z,ry,des,key,num,col,end,i=h; D0=D.get(des) or K[key][i%len(K[key])]; w,dd=D0['size']; c,s=math.cos(ry),math.sin(ry); T=lambda u,v:(x+u*c+v*s,z-u*s+v*c)
    if not(x0<x<x1 and z0<z<z1): continue
    lit=(i*37+11)%100<52; d.polygon([P(*T(a*w/2,b*dd/2)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))],fill=(235,235,230) if not lit else (255,215,120)); d.line([P(*T(-w/2,dd/2)),P(*T(w/2,dd/2))],fill=(200,30,30),width=3); q=P(x,z); d.text((q[0]-10,q[1]-6),str(i),fill=(0,0,0)); out.append((round(math.hypot(x,z)),i,des,num,round(x,1),round(z,1),round(ry,2),lit))
for x,z,_,y in M['lamps']:
    q=P(x,z); d.ellipse([q[0]-5,q[1]-5,q[0]+5,q[1]+5],fill=(255,0,255))
t=open(W+'js/levels/park_builds.js').read()
for m in re.finditer(r'\{"id":"(\w+)","x":([-\d.]+),"z":([-\d.]+),"ry":([-\d.]+),"r":([-\d.]+)',t):
    q=P(float(m[2]),float(m[3])); r=float(m[5])*k; d.ellipse([q[0]-r,q[1]-r,q[0]+r,q[1]+r],outline=(60,160,255)); d.text(q,m[1],fill=(255,255,255))
for x in range(-300,71,50): d.text((P(x,z0)[0],2),str(x),fill=(255,255,0)); d.line([P(x,z0),P(x,z1)],fill=(90,120,80))
for z in range(-50,231,50): d.text((2,P(x0,z)[1]),str(z),fill=(255,255,0)); d.line([P(x0,z),P(x1,z)],fill=(90,120,80))
I.save(S+'/decor/map.png'); print(I.size,len(out)); print(sorted(out)[:40])
