import json,re,math,sys
R='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/t/folk/js/levels/'
s=open(R+'parkroads.js').read(); D=json.loads(s[s.index('export default')+14:].strip().rstrip(';'))
print({k:(len(v) if hasattr(v,'__len__') else v) for k,v in D.items()}); print(D['homes'][:3])
from PIL import Image, ImageDraw
x0,x1,z0,z1=-300,80,-60,190; K=4; im=Image.new('RGB',(int((x1-x0)*K),int((z1-z0)*K)),'white'); d=ImageDraw.Draw(im); P=lambda x,z:((x-x0)*K,(z-z0)*K)
for e in D['edges']:
    L=D['nodes'][e[0]]+e[4]+D['nodes'][e[1]]; pts=[P(L[i],L[i+1]) for i in range(0,len(L),2)]; d.line(pts,fill=(170,170,175),width=int(e[3]*K))
for i,h in enumerate(D['homes']):
    x,z,ry,l=h[:4]
    if not(x0<x<x1 and z0<z<z1): continue
    c,sn=math.cos(ry),math.sin(ry); q=[(a*l/2,b*3.96) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; d.polygon([P(x+a*c+b*sn,z-a*sn+b*c) for a,b in q],fill=(235,200,160),outline=(80,60,40)); a,b=0,6; d.line([P(x,z),P(x+b*sn,z+b*c)],fill=(200,0,0),width=2); d.text(P(x,z),str(i),fill=(0,0,0))
d.ellipse([*P(-2,-2),*P(2,2)],fill=(0,0,255)); im.save(sys.argv[1])
