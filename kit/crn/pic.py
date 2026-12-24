import json,sys
from PIL import Image,ImageDraw
o=sys.argv[1]; J=json.load(open(o+'.json')); n=J['n']; k=max(1,int(sys.argv[2]) if len(sys.argv)>2 else 1); im=Image.frombytes('RGB',(n,n),open(o+'.raw','rb').read()).resize((n*k,n*k),0); d=ImageDraw.Draw(im); f=lambda x,z:((x-J['cx']+J['r'])/J['H']*k,(z-J['cz']+J['r'])/J['H']*k)
for e in J['edges']:
    L=e['L']; d.line([f(L[i],L[i+1]) for i in range(0,len(L),2)],fill=(0,90,255),width=2); j=(len(L)//4)*2; x,y=f((L[j]+L[max(0,j-2)])/2,(L[j+1]+L[max(1,j-1)])/2); d.text((x+4,y),str(e['i']),fill=(0,0,120))
    for i in range(0,len(L),2): x,y=f(L[i],L[i+1]); d.ellipse([x-2,y-2,x+2,y+2],fill=(0,0,0))
for i,(x,z) in enumerate(J['nodes']): x,y=f(x,z); d.text((x+4,y-12),'n%d'%i,fill=(200,0,200))
s=10
for g in range(int(J['cx']-J['r'])//s*s,int(J['cx']+J['r'])+1,s): x,_=f(g,0); d.text((x,0),str(g),fill=(0,0,0)); d.line([(x,0),(x,6)],fill=(0,0,0))
for g in range(int(J['cz']-J['r'])//s*s,int(J['cz']+J['r'])+1,s): _,y=f(0,g); d.text((0,y),str(g),fill=(0,0,0))
im.save(o+'.png')
