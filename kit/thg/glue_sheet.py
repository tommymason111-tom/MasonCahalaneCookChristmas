import sys,os
from PIL import Image
os.chdir('/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad/jc/pics'); P,out,h,*N=sys.argv[1:]; h=int(h); ims=[Image.open(P+n+'.jpg') for n in N if os.path.exists(P+n+'.jpg')]
ims=[i.resize((int(i.width*h/i.height),h)) for i in ims]; W=2000; rows=[[]]; w=0
for i in ims:
    if w+i.width>W and rows[-1]: rows.append([]); w=0
    rows[-1].append(i); w+=i.width
m=Image.new('RGB',(max(sum(i.width for i in r) for r in rows),h*len(rows)))
for y,r in enumerate(rows):
    x=0
    for i in r: m.paste(i,(x,y*h)); x+=i.width
m.save(out,quality=82); print(m.size)
