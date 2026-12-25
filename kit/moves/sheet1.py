# sheet1.py OUT how trick,trick.. : the pictures mv_all.js has left, one trick a row
import sys, os
from PIL import Image
S='/tmp/claude-0/-home-user-masoncahalanecookchristmas/c7e1a543-27ef-5cd9-9ea0-0f12f7e30781/scratchpad'; out,how,ks=sys.argv[1:]; rows=[]
for k in ks.split(','):
    r=[Image.open(p).convert('RGB').resize((450,350)) for p in (f'{S}/jc/pics/mva_{how}_{k}_{i}.jpg' for i in range(12)) if os.path.exists(p)]
    if r: rows.append(r)
n=max(map(len,rows)); W=Image.new('RGB',(450*n,350*len(rows)))
for j,r in enumerate(rows):
    for i,m in enumerate(r): W.paste(m,(i*450,j*350))
W.save(out,quality=86); print(W.size)
