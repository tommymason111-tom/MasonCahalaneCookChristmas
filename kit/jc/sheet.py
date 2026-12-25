import sys
from PIL import Image
out=sys.argv[1]; L=sys.argv[3:]; cols=int(sys.argv[2]); ims=[]
for f in L:
    i=Image.open(f).convert('RGB'); ims.append(i)
rows=[ims[i:i+cols] for i in range(0,len(ims),cols)]; W=max(sum(i.width+8 for i in r) for r in rows); H=sum(max(i.height for i in r)+8 for r in rows); o=Image.new('RGB',(W,H),(255,0,255)); y=0
for r in rows:
    x=0
    for i in r: o.paste(i,(x,y)); x+=i.width+8
    y+=max(i.height for i in r)+8
o.save(out,quality=88); print(o.size)
